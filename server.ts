import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import type {
  AudioMetrics,
  DenoiseJobInfo,
  DenoisePreset,
  EngineMode,
  ProcessingStage,
  VideoMetadata,
} from './src/types.ts';

dotenv.config();

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3000);
const MAX_FILE_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB
const MAX_DURATION_SECONDS = 600; // 10 minutes
const JOB_TTL_MS = 30 * 60 * 1000; // 30 minutes auto-cleanup
const JOBS_ROOT = path.resolve(os.tmpdir(), 'cleanvoice-ai-jobs');
const INCOMING_DIR = path.resolve(JOBS_ROOT, '_incoming');

const MAX_ACTIVE_JOBS = 30;
const MAX_CONCURRENT_PIPELINES = 4;
const MAX_EXTERNAL_WAV_BYTES = 200 * 1024 * 1024; // 200 MB
const FFMPEG_STAGE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes per stage
const FFMPEG_PROBE_LEVEL_TIMEOUT_MS = 30 * 1000; // 30 seconds for volumedetect

const VIDEO_MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo',
  '.3gp': 'video/3gpp',
};

const ALLOWED_EXTENSIONS = new Set(Object.keys(VIDEO_MIME_BY_EXT));

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

fs.mkdirSync(JOBS_ROOT, { recursive: true, mode: 0o700 });
fs.mkdirSync(INCOMING_DIR, { recursive: true, mode: 0o700 });
try {
  fs.chmodSync(JOBS_ROOT, 0o700);
  fs.chmodSync(INCOMING_DIR, 0o700);
} catch {
  // Best-effort permission tightening on non-POSIX filesystems
}

interface InternalJob {
  jobId: string;
  accessToken: string;
  dirPath: string;
  inputPath: string;
  rawWavPath: string;
  cleanWavPath: string;
  outputPath: string;
  status: DenoiseJobInfo['status'];
  stage: ProcessingStage;
  stageLabel: string;
  progress: number;
  engineMode: EngineMode;
  engineLabel: string;
  preset: DenoisePreset;
  metadata: VideoMetadata;
  metrics: AudioMetrics | null;
  errorMessage: string | null;
  createdAt: number;
  updatedAt: number;
}

const jobs = new Map<string, InternalJob>();
let activePipelines = 0;

function isBlockedMetadataHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === '169.254.169.254' ||
    host === 'metadata.google.internal' ||
    host === 'metadata' ||
    host === '0.0.0.0' ||
    host === '::'
  ) {
    return true;
  }
  if (host.startsWith('169.254.') || host.startsWith('fe80:')) {
    return true;
  }
  return false;
}

function isValidExternalServiceUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    if (isBlockedMetadataHost(parsed.hostname)) {
      return null;
    }
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

const EXTERNAL_AI_URL = isValidExternalServiceUrl(
  process.env.AI_DENOISE_SERVICE_URL
);

function resolveJobDir(jobId: string): string | null {
  if (!UUID_REGEX.test(jobId)) return null;
  const resolved = path.resolve(JOBS_ROOT, jobId);
  if (!resolved.startsWith(JOBS_ROOT + path.sep)) return null;
  return resolved;
}

function safeRemoveDir(dirPath: string): void {
  try {
    if (dirPath.startsWith(JOBS_ROOT + path.sep)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
    }
  } catch {
    // Best-effort cleanup
  }
}

function safeUnlink(filePath: string): void {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    // Best-effort cleanup
  }
}

function verifyJobAccess(job: InternalJob, req: Request): boolean {
  const headerToken = req.header('x-job-token');
  const queryToken =
    typeof req.query.token === 'string' ? req.query.token : undefined;
  const provided = headerToken || queryToken;
  if (!provided || provided.length !== job.accessToken.length) {
    return false;
  }
  return crypto.timingSafeEqual(
    Buffer.from(provided, 'utf8'),
    Buffer.from(job.accessToken, 'utf8')
  );
}

function toPublicJobInfo(job: InternalJob): DenoiseJobInfo {
  const tokenQuery = `?token=${encodeURIComponent(job.accessToken)}`;
  return {
    jobId: job.jobId,
    accessToken: job.accessToken,
    status: job.status,
    stage: job.stage,
    stageLabel: job.stageLabel,
    progress: Math.round(job.progress),
    engineMode: job.engineMode,
    engineLabel: job.engineLabel,
    preset: job.preset,
    metadata: job.metadata,
    metrics: job.metrics,
    errorMessage: job.errorMessage,
    originalUrl: `/api/jobs/${job.jobId}/original${tokenQuery}`,
    denoisedUrl:
      job.status === 'completed'
        ? `/api/jobs/${job.jobId}/denoised${tokenQuery}`
        : null,
    downloadUrl:
      job.status === 'completed'
        ? `/api/jobs/${job.jobId}/download${tokenQuery}`
        : null,
  };
}

function parseFps(rateStr: string | undefined): number {
  if (!rateStr) return 30;
  const parts = rateStr.split('/');
  if (parts.length === 2) {
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (den > 0 && Number.isFinite(num / den)) {
      return Math.round((num / den) * 100) / 100;
    }
  }
  const val = Number(rateStr);
  return Number.isFinite(val) && val > 0 ? val : 30;
}

interface ProbeStream {
  codec_type?: string;
  codec_name?: string;
  width?: number;
  height?: number;
  r_frame_rate?: string;
  avg_frame_rate?: string;
  sample_rate?: string;
  channels?: number;
}

interface ProbeResult {
  streams?: ProbeStream[];
  format?: {
    duration?: string;
    size?: string;
  };
}

async function probeVideo(
  filePath: string,
  originalName: string,
  sizeBytes: number
): Promise<VideoMetadata> {
  const { stdout } = await execFileAsync(
    'ffprobe',
    [
      '-v',
      'quiet',
      '-print_format',
      'json',
      '-show_format',
      '-show_streams',
      filePath,
    ],
    { timeout: 15000 }
  );

  const parsed = JSON.parse(stdout) as ProbeResult;
  const streams = parsed.streams || [];
  const videoStream = streams.find((s) => s.codec_type === 'video');
  const audioStream = streams.find((s) => s.codec_type === 'audio');

  if (!videoStream) {
    throw new Error('NO_VIDEO_STREAM');
  }
  if (!audioStream) {
    throw new Error('NO_AUDIO_STREAM');
  }

  const durationSec = Number(parsed.format?.duration || 0);
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    throw new Error('INVALID_DURATION');
  }
  if (durationSec > MAX_DURATION_SECONDS) {
    throw new Error('DURATION_TOO_LONG');
  }

  return {
    originalName,
    sizeBytes,
    durationSec,
    width: Number(videoStream.width || 0),
    height: Number(videoStream.height || 0),
    fps: parseFps(videoStream.avg_frame_rate || videoStream.r_frame_rate),
    videoCodec: videoStream.codec_name || 'unknown',
    audioCodec: audioStream.codec_name || 'unknown',
    sampleRate: Number(audioStream.sample_rate || 48000),
    channels: Number(audioStream.channels || 1),
  };
}

function runFfmpegWithProgress(
  args: string[],
  durationSec: number,
  onProgress: (ratio: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, {
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let settled = false;
    let stderrTail = '';
    let stdoutBuffer = '';

    const killTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill('SIGTERM');
      setTimeout(() => {
        if (!child.killed) child.kill('SIGKILL');
      }, 3000).unref();
      reject(new Error('FFmpeg timed out'));
    }, FFMPEG_STAGE_TIMEOUT_MS);
    killTimer.unref();

    child.stdout.on('data', (chunk: Buffer) => {
      stdoutBuffer += chunk.toString('utf8');
      const lines = stdoutBuffer.split('\n');
      stdoutBuffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('out_time_us=')) {
          const us = Number(trimmed.slice('out_time_us='.length));
          if (Number.isFinite(us) && durationSec > 0) {
            const ratio = Math.max(0, Math.min(1, us / 1_000_000 / durationSec));
            onProgress(ratio);
          }
        } else if (trimmed === 'progress=end') {
          onProgress(1);
        }
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      stderrTail += chunk.toString('utf8');
      if (stderrTail.length > 4000) {
        stderrTail = stderrTail.slice(-4000);
      }
    });

    child.on('error', (err) => {
      clearTimeout(killTimer);
      if (settled) return;
      settled = true;
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(killTimer);
      if (settled) return;
      settled = true;
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}: ${stderrTail}`));
      }
    });
  });
}

async function measureAudioLevels(
  wavPath: string
): Promise<{ meanDb: number | null; maxDb: number | null }> {
  try {
    const child = spawn(
      'ffmpeg',
      ['-i', wavPath, '-af', 'volumedetect', '-f', 'null', '-'],
      { shell: false, stdio: ['ignore', 'ignore', 'pipe'] }
    );
    let stderr = '';
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
      if (stderr.length > 8192) {
        stderr = stderr.slice(-8192);
      }
    });
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        resolve();
      }, FFMPEG_PROBE_LEVEL_TIMEOUT_MS);
      timer.unref();
      child.on('close', () => {
        clearTimeout(timer);
        resolve();
      });
      child.on('error', () => {
        clearTimeout(timer);
        resolve();
      });
    });
    const meanMatch = stderr.match(/mean_volume:\s*(-?[\d.]+)\s*dB/);
    const maxMatch = stderr.match(/max_volume:\s*(-?[\d.]+)\s*dB/);
    return {
      meanDb: meanMatch ? Number(meanMatch[1]) : null,
      maxDb: maxMatch ? Number(maxMatch[1]) : null,
    };
  } catch {
    return { meanDb: null, maxDb: null };
  }
}

function isValidWavBuffer(buf: Buffer): boolean {
  if (buf.byteLength < 44) return false;
  return (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WAVE'
  );
}

async function denoiseWithExternalService(
  serviceUrl: string,
  rawWavPath: string,
  cleanWavPath: string
): Promise<boolean> {
  try {
    const wavBytes = fs.readFileSync(rawWavPath);
    const form = new FormData();
    form.append(
      'audio',
      new Blob([wavBytes], { type: 'audio/wav' }),
      'raw.wav'
    );

    const response = await fetch(`${serviceUrl}/api/v1/denoise`, {
      method: 'POST',
      body: form,
      redirect: 'error',
      signal: AbortSignal.timeout(180000),
    });

    if (!response.ok) {
      return false;
    }

    const contentLengthHeader = Number(response.headers.get('content-length') || '0');
    if (
      Number.isFinite(contentLengthHeader) &&
      contentLengthHeader > MAX_EXTERNAL_WAV_BYTES
    ) {
      return false;
    }

    const arrayBuffer = await response.arrayBuffer();
    if (
      arrayBuffer.byteLength < 44 ||
      arrayBuffer.byteLength > MAX_EXTERNAL_WAV_BYTES
    ) {
      return false;
    }

    const outBuf = Buffer.from(arrayBuffer);
    if (!isValidWavBuffer(outBuf)) {
      return false;
    }

    fs.writeFileSync(cleanWavPath, outBuf);
    return true;
  } catch {
    return false;
  }
}

async function processJobPipeline(job: InternalJob): Promise<void> {
  activePipelines += 1;
  const startedAt = Date.now();
  const durationSec = job.metadata.durationSec;

  try {
    job.status = 'processing';
    job.stage = 'extracting';
    job.stageLabel = '正在从视频提取原始音频轨道';
    job.progress = 5;
    job.updatedAt = Date.now();

    const targetChannels = Math.min(2, Math.max(1, job.metadata.channels || 1));

    await runFfmpegWithProgress(
      [
        '-y',
        '-i',
        job.inputPath,
        '-vn',
        '-ac',
        String(targetChannels),
        '-ar',
        '48000',
        '-c:a',
        'pcm_s16le',
        '-progress',
        'pipe:1',
        '-nostats',
        job.rawWavPath,
      ],
      durationSec,
      (ratio) => {
        job.progress = 5 + ratio * 15;
        job.updatedAt = Date.now();
      }
    );

    job.stage = 'analyzing';
    job.stageLabel = '正在识别环境噪音与底噪特征';
    job.progress = 22;
    job.updatedAt = Date.now();

    const rawLevels = await measureAudioLevels(job.rawWavPath);

    job.stage = 'denoising';
    job.progress = 30;
    job.updatedAt = Date.now();

    let usedExternalAi = false;
    if (EXTERNAL_AI_URL) {
      job.stageLabel = '正在通过 DeepFilterNet 模型消除背景噪音并增强人声';
      usedExternalAi = await denoiseWithExternalService(
        EXTERNAL_AI_URL,
        job.rawWavPath,
        job.cleanWavPath
      );
      if (usedExternalAi) {
        job.engineMode = 'external_ai';
        job.engineLabel = 'DeepFilterNet 神经网络模型';
      }
    }

    if (!usedExternalAi) {
      job.engineMode = 'ffmpeg_adaptive';
      job.engineLabel = 'FFmpeg 自适应声学降噪引擎';
      job.stageLabel =
        job.preset === 'ai_video'
          ? '正在深度消除 Flow Lite 等 AI 视频的高频电流声与底噪'
          : '正在消除风声、空调与环境杂音，并增强人声清晰度';

      // Multi-stage speech-preserving enhancement:
      // - 'ai_video': targets synthetic high-frequency hiss (>9.2 kHz), low rumble (<95 Hz),
      //   digital buzz, and silent-gap static commonly present in AI-generated videos (e.g. Flow Lite).
      // - 'standard': gentle everyday speech enhancement for phone/camera recordings.
      const filterChain =
        job.preset === 'ai_video'
          ? 'highpass=f=95,lowpass=f=9200,afftdn=nr=18:nf=-22:tn=1,equalizer=f=2600:t=q:w=1.3:g=2.0,speechnorm=e=5:r=0.0004:l=1,loudnorm=I=-16:TP=-1.5:LRA=11'
          : 'highpass=f=80,afftdn=nr=12:nf=-25:tn=1,equalizer=f=2800:t=q:w=1.3:g=2.0,speechnorm=e=4:r=0.0003:l=1,loudnorm=I=-16:TP=-1.5:LRA=11';

      await runFfmpegWithProgress(
        [
          '-y',
          '-i',
          job.rawWavPath,
          '-af',
          filterChain,
          '-ar',
          '48000',
          '-c:a',
          'pcm_s16le',
          '-progress',
          'pipe:1',
          '-nostats',
          job.cleanWavPath,
        ],
        durationSec,
        (ratio) => {
          job.progress = 30 + ratio * 42;
          job.updatedAt = Date.now();
        }
      );
    }

    const cleanLevels = await measureAudioLevels(job.cleanWavPath);

    job.stage = 'muxing';
    job.stageLabel = '正在将清晰人声重新合成到原视频画面中';
    job.progress = 75;
    job.updatedAt = Date.now();

    const copyCompatibleCodecs = new Set(['h264', 'hevc', 'mpeg4']);
    const canCopyVideo = copyCompatibleCodecs.has(
      job.metadata.videoCodec.toLowerCase()
    );

    const muxArgs = canCopyVideo
      ? [
          '-y',
          '-i',
          job.inputPath,
          '-i',
          job.cleanWavPath,
          '-map',
          '0:v:0',
          '-map',
          '1:a:0',
          '-c:v',
          'copy',
          '-c:a',
          'aac',
          '-b:a',
          '192k',
          '-ar',
          '48000',
          '-shortest',
          '-movflags',
          '+faststart',
          '-progress',
          'pipe:1',
          '-nostats',
          job.outputPath,
        ]
      : [
          '-y',
          '-i',
          job.inputPath,
          '-i',
          job.cleanWavPath,
          '-map',
          '0:v:0',
          '-map',
          '1:a:0',
          '-c:v',
          'libx264',
          '-preset',
          'fast',
          '-crf',
          '18',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-b:a',
          '192k',
          '-ar',
          '48000',
          '-shortest',
          '-movflags',
          '+faststart',
          '-progress',
          'pipe:1',
          '-nostats',
          job.outputPath,
        ];

    await runFfmpegWithProgress(muxArgs, durationSec, (ratio) => {
      job.progress = 75 + ratio * 24;
      job.updatedAt = Date.now();
    });

    if (!fs.existsSync(job.outputPath)) {
      throw new Error('OUTPUT_MISSING');
    }

    const outputStat = fs.statSync(job.outputPath);
    if (outputStat.size <= 0) {
      throw new Error('OUTPUT_EMPTY');
    }

    // Clean intermediate WAV files immediately
    safeUnlink(job.rawWavPath);
    safeUnlink(job.cleanWavPath);

    job.metrics = {
      rawMeanDb: rawLevels.meanDb,
      rawMaxDb: rawLevels.maxDb,
      cleanMeanDb: cleanLevels.meanDb,
      cleanMaxDb: cleanLevels.maxDb,
      videoStreamCopied: canCopyVideo,
      outputSizeBytes: outputStat.size,
      processingDurationMs: Date.now() - startedAt,
    };
    job.status = 'completed';
    job.stage = 'done';
    job.stageLabel = '人声降噪处理已完成';
    job.progress = 100;
    job.updatedAt = Date.now();
  } catch (err) {
    safeUnlink(job.rawWavPath);
    safeUnlink(job.cleanWavPath);
    job.status = 'failed';
    job.stage = 'error';
    job.stageLabel = '视频降噪处理失败';
    job.errorMessage =
      err instanceof Error && err.message.includes('OUTPUT')
        ? '导出合成视频失败，请更换视频或重试。'
        : '音频提取或降噪过程中出现异常，请确认视频格式完整后重试。';
    job.updatedAt = Date.now();
  } finally {
    activePipelines = Math.max(0, activePipelines - 1);
  }
}

function evictExpiredOrFinishedJobs(): void {
  const now = Date.now();
  for (const [id, job] of jobs.entries()) {
    if (now - job.updatedAt > JOB_TTL_MS) {
      safeRemoveDir(job.dirPath);
      jobs.delete(id);
    }
  }
  if (jobs.size < MAX_ACTIVE_JOBS) return;

  const evictable = Array.from(jobs.values())
    .filter((j) => j.status === 'completed' || j.status === 'failed')
    .sort((a, b) => a.updatedAt - b.updatedAt);

  for (const oldJob of evictable) {
    if (jobs.size < MAX_ACTIVE_JOBS) break;
    safeRemoveDir(oldJob.dirPath);
    jobs.delete(oldJob.jobId);
  }
}

const upload = multer({
  dest: INCOMING_DIR,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isVideoMime =
      !file.mimetype ||
      file.mimetype.startsWith('video/') ||
      file.mimetype === 'application/octet-stream';
    if (!isVideoMime && !ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error('UNSUPPORTED_FORMAT'));
      return;
    }
    if (ext && !ALLOWED_EXTENSIONS.has(ext) && !file.mimetype.startsWith('video/')) {
      cb(new Error('UNSUPPORTED_FORMAT'));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use(express.json({ limit: '16kb' }));

  // Periodic cleanup of expired temporary video directories
  setInterval(() => {
    const now = Date.now();
    for (const [jobId, job] of jobs.entries()) {
      if (now - job.updatedAt > JOB_TTL_MS) {
        safeRemoveDir(job.dirPath);
        jobs.delete(jobId);
      }
    }
  }, 5 * 60 * 1000).unref();

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      engineMode: EXTERNAL_AI_URL ? 'external_ai' : 'ffmpeg_adaptive',
      engineLabel: EXTERNAL_AI_URL
        ? 'DeepFilterNet 神经网络模型（已配置）'
        : 'FFmpeg 自适应声学降噪引擎',
      maxFileSizeMb: MAX_FILE_SIZE_BYTES / (1024 * 1024),
      maxDurationSec: MAX_DURATION_SECONDS,
    });
  });

  // Serve @ffmpeg/core WASM assets locally for on-device browser processing
  const ffmpegCoreDir = path.resolve(
    process.cwd(),
    'node_modules/@ffmpeg/core/dist/esm'
  );
  if (fs.existsSync(ffmpegCoreDir)) {
    app.use(
      '/ffmpeg-core',
      express.static(ffmpegCoreDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.wasm')) {
            res.setHeader('Content-Type', 'application/wasm');
          } else if (filePath.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          }
        },
      })
    );
  }

  app.post(
    '/api/videos/upload',
    (req, res, next) => {
      upload.single('video')(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(413).json({
              error: '视频文件过大，请上传 150 MB 以内的视频。',
            });
            return;
          }
          res.status(400).json({ error: '视频上传失败，请重试。' });
          return;
        }
        if (err instanceof Error && err.message === 'UNSUPPORTED_FORMAT') {
          res.status(400).json({
            error: '暂不支持该文件格式，请上传 MP4、MOV 或 WebM 视频。',
          });
          return;
        }
        if (err) {
          res.status(400).json({ error: '无法读取上传文件，请重试。' });
          return;
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      const uploadedFile = req.file;
      if (!uploadedFile) {
        res.status(400).json({ error: '请选择要降噪的视频文件。' });
        return;
      }

      evictExpiredOrFinishedJobs();
      if (jobs.size >= MAX_ACTIVE_JOBS) {
        safeUnlink(uploadedFile.path);
        res.status(503).json({ error: '当前服务端处理队列已满，请稍后重试。' });
        return;
      }

      const jobId = crypto.randomUUID();
      const jobDir = resolveJobDir(jobId);
      if (!jobDir) {
        safeUnlink(uploadedFile.path);
        res.status(500).json({ error: '创建处理任务失败，请重试。' });
        return;
      }

      fs.mkdirSync(jobDir, { recursive: true, mode: 0o700 });
      const rawExt = path.extname(uploadedFile.originalname || '').toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(rawExt) ? rawExt : '.mp4';
      const inputPath = path.join(jobDir, `input${safeExt}`);

      try {
        try {
          fs.renameSync(uploadedFile.path, inputPath);
        } catch {
          fs.copyFileSync(uploadedFile.path, inputPath);
          safeUnlink(uploadedFile.path);
        }
      } catch {
        safeUnlink(uploadedFile.path);
        safeRemoveDir(jobDir);
        res.status(500).json({ error: '保存上传视频失败，请重试。' });
        return;
      }

      let originalName = 'video.mp4';
      try {
        // Handle latin1 -> utf8 encoding quirk in some multipart headers
        originalName = Buffer.from(
          uploadedFile.originalname || 'video.mp4',
          'latin1'
        ).toString('utf8');
      } catch {
        originalName = uploadedFile.originalname || 'video.mp4';
      }
      // Strip path separators from display filename
      originalName = path.basename(originalName).slice(0, 120) || 'video.mp4';

      try {
        const metadata = await probeVideo(
          inputPath,
          originalName,
          uploadedFile.size
        );

        const job: InternalJob = {
          jobId,
          accessToken: crypto.randomBytes(24).toString('hex'),
          dirPath: jobDir,
          inputPath,
          rawWavPath: path.join(jobDir, 'raw.wav'),
          cleanWavPath: path.join(jobDir, 'clean.wav'),
          outputPath: path.join(jobDir, 'output.mp4'),
          status: 'uploaded',
          stage: 'ready',
          stageLabel: '视频已就绪，点击「开始 AI 降噪」即可自动处理',
          progress: 0,
          engineMode: EXTERNAL_AI_URL ? 'external_ai' : 'ffmpeg_adaptive',
          engineLabel: EXTERNAL_AI_URL
            ? 'DeepFilterNet 神经网络模型'
            : 'FFmpeg 自适应声学降噪引擎',
          preset: 'standard',
          metadata,
          metrics: null,
          errorMessage: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        jobs.set(jobId, job);
        res.status(201).json(toPublicJobInfo(job));
      } catch (err) {
        safeRemoveDir(jobDir);
        const code = err instanceof Error ? err.message : '';
        if (code === 'NO_AUDIO_STREAM') {
          res.status(400).json({
            error: '该视频未检测到音轨，无法进行人声降噪处理。',
          });
          return;
        }
        if (code === 'DURATION_TOO_LONG') {
          res.status(400).json({
            error: '视频时长超过 10 分钟限制，请裁剪后重新上传。',
          });
          return;
        }
        res.status(400).json({
          error: '无法解析该视频文件，请确认文件未损坏且为 MP4/MOV/WebM 格式。',
        });
      }
    }
  );

  app.post('/api/jobs/:jobId/process', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (!job || !verifyJobAccess(job, req)) {
      res.status(404).json({ error: '未找到对应的视频任务或访问凭证已失效。' });
      return;
    }

    if (job.status === 'processing') {
      res.json(toPublicJobInfo(job));
      return;
    }

    if (job.status === 'completed') {
      res.json(toPublicJobInfo(job));
      return;
    }

    if (activePipelines >= MAX_CONCURRENT_PIPELINES) {
      res.status(503).json({ error: '服务端当前并发任务较多，请稍后再试。' });
      return;
    }

    const bodyPreset =
      req.body &&
      typeof req.body === 'object' &&
      (req.body as { preset?: unknown }).preset === 'ai_video'
        ? 'ai_video'
        : 'standard';

    // Reset failed state if retrying
    job.preset = bodyPreset;
    job.errorMessage = null;
    job.status = 'processing';
    job.stage = 'extracting';
    job.stageLabel = '正在初始化降噪引擎';
    job.progress = 2;
    job.updatedAt = Date.now();

    void processJobPipeline(job);
    res.json(toPublicJobInfo(job));
  });

  app.get('/api/jobs/:jobId', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (!job || !verifyJobAccess(job, req)) {
      res.status(404).json({ error: '未找到对应的视频任务。' });
      return;
    }
    res.json(toPublicJobInfo(job));
  });

  app.get('/api/jobs/:jobId/original', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (!job || !verifyJobAccess(job, req) || !fs.existsSync(job.inputPath)) {
      res.status(404).json({ error: '原始视频不存在或已清理。' });
      return;
    }
    const ext = path.extname(job.inputPath).toLowerCase();
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', VIDEO_MIME_BY_EXT[ext] || 'video/mp4');
    res.sendFile(job.inputPath);
  });

  app.get('/api/jobs/:jobId/denoised', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (
      !job ||
      !verifyJobAccess(job, req) ||
      job.status !== 'completed' ||
      !fs.existsSync(job.outputPath)
    ) {
      res.status(404).json({ error: '降噪后视频尚未生成或已清理。' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'video/mp4');
    res.sendFile(job.outputPath);
  });

  app.get('/api/jobs/:jobId/download', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (
      !job ||
      !verifyJobAccess(job, req) ||
      job.status !== 'completed' ||
      !fs.existsSync(job.outputPath)
    ) {
      res.status(404).json({ error: '导出的视频尚未就绪或已清理。' });
      return;
    }

    const baseName = path
      .basename(job.metadata.originalName, path.extname(job.metadata.originalName))
      .replace(/[^\w\u4e00-\u9fa5\-_. ]+/g, '_')
      .replace(/^\.+/, '')
      .slice(0, 60);
    const downloadFilename = `${baseName || 'video'}_净音降噪.mp4`;
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'video/mp4');
    res.download(job.outputPath, downloadFilename, (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: '导出的视频尚未就绪或已清理。' });
      }
    });
  });

  app.delete('/api/jobs/:jobId', (req, res) => {
    const { jobId } = req.params;
    if (!resolveJobDir(jobId)) {
      res.status(400).json({ error: '无效的任务标识。' });
      return;
    }
    const job = jobs.get(jobId);
    if (!job || !verifyJobAccess(job, req)) {
      res.status(404).json({ error: '未找到对应的任务。' });
      return;
    }
    safeRemoveDir(job.dirPath);
    jobs.delete(jobId);
    res.json({ ok: true });
  });

  // Error guard
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err) {
      res.status(500).json({ error: '服务器处理请求时出错，请稍后重试。' });
      return;
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    app.get('/api/dev/security-report.pdf', (_req, res) => {
      const reportPath = path.resolve(
        process.cwd(),
        'reports',
        'CleanTone-AI-Security-Audit-Report.pdf'
      );
      if (!fs.existsSync(reportPath)) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }
      res.setHeader('Cache-Control', 'private, no-store');
      res.setHeader('Content-Type', 'application/pdf');
      res.download(
        reportPath,
        'CleanTone-AI-Security-Audit-Report.pdf',
        (err) => {
          if (err && !res.headersSent) {
            res.status(404).json({ error: 'Report not found.' });
          }
        }
      );
    });
  }

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: '请求的接口不存在。' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CleanVoice AI server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
