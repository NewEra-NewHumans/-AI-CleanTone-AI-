import { FFmpeg } from '@ffmpeg/ffmpeg';
import { Rnnoise } from '@shiguredo/rnnoise-wasm';
import type {
  DenoisePreset,
  LocalStageMessageKey,
  ProcessingStage,
} from '../types';

export type { LocalStageMessageKey };

let cachedFFmpeg: FFmpeg | null = null;
let cachedRnnoise: Rnnoise | null = null;

export type LocalDenoiseErrorCode =
  | 'NO_AUDIO_TRACK'
  | 'EXTRACT_FAILED'
  | 'NO_VALID_AUDIO'
  | 'MUX_FAILED'
  | 'EMPTY_OUTPUT';

export class LocalDenoiseError extends Error {
  code: LocalDenoiseErrorCode;
  constructor(code: LocalDenoiseErrorCode) {
    super(code);
    this.code = code;
  }
}

export interface LocalDenoiseProgress {
  stage: ProcessingStage;
  messageKey: LocalStageMessageKey;
  progress: number;
}

export interface LocalDenoiseResult {
  outputBlob: Blob;
  outputUrl: string;
  outputSizeBytes: number;
  videoStreamCopied: boolean;
  processingDurationMs: number;
  rawMeanDb: number | null;
  cleanMeanDb: number | null;
}

async function ensureLocalEngines(
  onProgress: (update: LocalDenoiseProgress) => void
): Promise<{ ffmpeg: FFmpeg; rnnoise: Rnnoise }> {
  if (!cachedRnnoise) {
    onProgress({
      stage: 'extracting',
      messageKey: 'stageLoadingModel',
      progress: 4,
    });
    cachedRnnoise = await Rnnoise.load();
  }

  if (!cachedFFmpeg) {
    cachedFFmpeg = new FFmpeg();
  }

  if (!cachedFFmpeg.loaded) {
    onProgress({
      stage: 'extracting',
      messageKey: 'stageLoadingWasm',
      progress: 8,
    });

    const baseUrl = new URL(import.meta.env.BASE_URL, window.location.href).href;
    await cachedFFmpeg.load({
      coreURL: `${baseUrl}ffmpeg-core/ffmpeg-core.js`,
      wasmURL: `${baseUrl}ffmpeg-core/ffmpeg-core.wasm`,
    });
  }

  return { ffmpeg: cachedFFmpeg, rnnoise: cachedRnnoise };
}

function getSafeExtension(filename: string): string {
  const match = filename.toLowerCase().match(/\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/);
  return match ? match[0] : '.mp4';
}

function buildWavFromInt16(samples: Int16Array, sampleRate = 48000): Uint8Array {
  const dataByteLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  const outBytes = new Uint8Array(buffer);
  const pcmBytes = new Uint8Array(
    samples.buffer,
    samples.byteOffset,
    samples.byteLength
  );
  outBytes.set(pcmBytes, 44);
  return outBytes;
}

function computeRmsDb(samples: Float32Array): number | null {
  if (samples.length === 0) return null;
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i] / 32768;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / samples.length);
  if (rms <= 1e-7) return -70;
  return Math.round(20 * Math.log10(rms) * 10) / 10;
}

function applyHighPass(samples: Float32Array, cutoffHz: number): Float32Array {
  const fs = 48000;
  const omega = (2 * Math.PI * cutoffHz) / fs;
  const sinW = Math.sin(omega);
  const cosW = Math.cos(omega);
  const alpha = sinW / (2 * Math.SQRT1_2);

  const b0 = (1 + cosW) / 2;
  const b1 = -(1 + cosW);
  const b2 = (1 + cosW) / 2;
  const a0 = 1 + alpha;
  const a1 = -2 * cosW;
  const a2 = 1 - alpha;

  const nb0 = b0 / a0;
  const nb1 = b1 / a0;
  const nb2 = b2 / a0;
  const na1 = a1 / a0;
  const na2 = a2 / a0;

  const out = new Float32Array(samples.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

function applyLowPass(samples: Float32Array, cutoffHz: number): Float32Array {
  const fs = 48000;
  const omega = (2 * Math.PI * cutoffHz) / fs;
  const sinW = Math.sin(omega);
  const cosW = Math.cos(omega);
  const alpha = sinW / (2 * Math.SQRT1_2);

  const b0 = (1 - cosW) / 2;
  const b1 = 1 - cosW;
  const b2 = (1 - cosW) / 2;
  const a0 = 1 + alpha;
  const a1 = -2 * cosW;
  const a2 = 1 - alpha;

  const nb0 = b0 / a0;
  const nb1 = b1 / a0;
  const nb2 = b2 / a0;
  const na1 = a1 / a0;
  const na2 = a2 / a0;

  const out = new Float32Array(samples.length);
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;

  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = nb0 * x0 + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    out[i] = y0;
  }
  return out;
}

export async function runLocalRnnoisePipeline(
  file: File,
  onProgress: (update: LocalDenoiseProgress) => void,
  preset: DenoisePreset = 'standard'
): Promise<LocalDenoiseResult> {
  const startedAt = performance.now();
  const { ffmpeg, rnnoise } = await ensureLocalEngines(onProgress);

  const ext = getSafeExtension(file.name);
  const inputName = `input${ext}`;
  const rawPcmName = 'raw.pcm';
  const cleanWavName = 'clean.wav';
  const outputName = 'output.mp4';

  let lastStageProgressRatio = 0;
  const progressHandler = ({ progress }: { progress: number }) => {
    if (Number.isFinite(progress)) {
      lastStageProgressRatio = Math.max(0, Math.min(1, progress));
    }
  };
  ffmpeg.on('progress', progressHandler);

  let logs: string[] = [];
  const logHandler = ({ message }: { message: string }) => {
    logs.push(message);
    if (logs.length > 60) logs = logs.slice(-60);
  };
  ffmpeg.on('log', logHandler);

  try {
    onProgress({
      stage: 'extracting',
      messageKey: 'stageReadingVideo',
      progress: 14,
    });

    const inputBytes = new Uint8Array(await file.arrayBuffer());
    await ffmpeg.writeFile(inputName, inputBytes);

    lastStageProgressRatio = 0;
    const extractTimer = window.setInterval(() => {
      onProgress({
        stage: 'extracting',
        messageKey: 'stageExtractingAudio',
        progress: Math.round(15 + lastStageProgressRatio * 18),
      });
    }, 150);

    let extractExit = 1;
    try {
      extractExit = await ffmpeg.exec([
        '-i',
        inputName,
        '-vn',
        '-ac',
        '1',
        '-ar',
        '48000',
        '-f',
        's16le',
        rawPcmName,
      ]);
    } finally {
      window.clearInterval(extractTimer);
    }

    if (extractExit !== 0) {
      const joined = logs.join('\n');
      if (
        joined.includes('does not contain any stream') ||
        joined.includes('matches no streams')
      ) {
        throw new LocalDenoiseError('NO_AUDIO_TRACK');
      }
      throw new LocalDenoiseError('EXTRACT_FAILED');
    }

    const rawPcmBytes = (await ffmpeg.readFile(rawPcmName)) as Uint8Array;
    await ffmpeg.deleteFile(rawPcmName).catch(() => {});

    if (!rawPcmBytes || rawPcmBytes.byteLength < 960) {
      throw new LocalDenoiseError('NO_VALID_AUDIO');
    }

    const sampleCount = Math.floor(rawPcmBytes.byteLength / 2);
    const rawInt16 = new Int16Array(
      rawPcmBytes.buffer,
      rawPcmBytes.byteOffset,
      sampleCount
    );

    const rawFloat = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      rawFloat[i] = rawInt16[i];
    }
    const rawMeanDb = computeRmsDb(rawFloat);

    onProgress({
      stage: 'analyzing',
      messageKey: 'stageFilteringLowEnd',
      progress: 36,
    });

    const hpCutoff = preset === 'ai_video' ? 95 : 80;
    const highPassed = applyHighPass(rawFloat, hpCutoff);

    onProgress({
      stage: 'denoising',
      messageKey: 'stageRunningRnnoise',
      progress: 40,
    });

    const frameSize = rnnoise.frameSize;
    const totalFrames = Math.ceil(sampleCount / frameSize);
    let denoisedFloat: Float32Array = new Float32Array(sampleCount);
    const frameBuf = new Float32Array(frameSize);
    let envGain = 1;

    const denoiseState = rnnoise.createDenoiseState();
    try {
      for (let f = 0; f < totalFrames; f++) {
        const start = f * frameSize;
        const len = Math.min(frameSize, sampleCount - start);

        frameBuf.fill(0);
        for (let i = 0; i < len; i++) {
          frameBuf[i] = highPassed[start + i];
        }

        const vad = denoiseState.processFrame(frameBuf);
        const dryMix =
          preset === 'ai_video'
            ? vad > 0.35
              ? 0.03
              : 0.0
            : vad > 0.2
              ? 0.08
              : 0.03;
        const wetMix = 1 - dryMix;

        if (preset === 'ai_video') {
          const targetGain = vad >= 0.22 ? 1.0 : 0.25;
          const coeff = targetGain > envGain ? 0.65 : 0.16;
          const nextGain = envGain + (targetGain - envGain) * coeff;
          const denom = Math.max(1, len);
          for (let i = 0; i < len; i++) {
            const g = envGain + ((nextGain - envGain) * i) / denom;
            denoisedFloat[start + i] =
              (frameBuf[i] * wetMix + highPassed[start + i] * dryMix) * g;
          }
          envGain = nextGain;
        } else {
          for (let i = 0; i < len; i++) {
            denoisedFloat[start + i] =
              frameBuf[i] * wetMix + highPassed[start + i] * dryMix;
          }
        }

        if (f % 400 === 0) {
          const pct = Math.round(40 + (f / Math.max(1, totalFrames)) * 28);
          onProgress({
            stage: 'denoising',
            messageKey: 'stageDenoisingFrames',
            progress: pct,
          });
          await new Promise((r) => setTimeout(r, 0));
        }
      }
    } finally {
      denoiseState.destroy();
    }

    if (preset === 'ai_video') {
      // Soft high-frequency roll-off at 9.2 kHz to suppress synthetic digital hiss from AI videos (e.g. Flow Lite)
      denoisedFloat = applyLowPass(denoisedFloat, 9200);
    }

    const denoisedRmsDb = computeRmsDb(denoisedFloat);
    let gain = 1;
    if (denoisedRmsDb !== null && denoisedRmsDb > -55) {
      const targetGainDb = Math.max(-6, Math.min(9, -16 - denoisedRmsDb));
      gain = Math.pow(10, targetGainDb / 20);
    }

    let peak = 0;
    for (let i = 0; i < sampleCount; i++) {
      const abs = Math.abs(denoisedFloat[i] * gain);
      if (abs > peak) peak = abs;
    }
    if (peak > 31500) {
      gain = gain * (31500 / peak);
    }

    const finalInt16 = new Int16Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      const scaled = denoisedFloat[i] * gain;
      denoisedFloat[i] = scaled;
      finalInt16[i] = Math.max(-32768, Math.min(32767, Math.round(scaled)));
    }
    const cleanMeanDb = computeRmsDb(denoisedFloat);

    onProgress({
      stage: 'muxing',
      messageKey: 'stageMuxingAudio',
      progress: 72,
    });

    const cleanWavBytes = buildWavFromInt16(finalInt16, 48000);
    await ffmpeg.writeFile(cleanWavName, cleanWavBytes);

    lastStageProgressRatio = 0;
    const muxTimer = window.setInterval(() => {
      onProgress({
        stage: 'muxing',
        messageKey: 'stageMuxingMp4',
        progress: Math.round(73 + lastStageProgressRatio * 25),
      });
    }, 150);

    let videoStreamCopied = true;
    let muxExit = 1;
    try {
      muxExit = await ffmpeg.exec([
        '-i',
        inputName,
        '-i',
        cleanWavName,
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
        outputName,
      ]);

      if (muxExit !== 0) {
        videoStreamCopied = false;
        lastStageProgressRatio = 0;
        muxExit = await ffmpeg.exec([
          '-i',
          inputName,
          '-i',
          cleanWavName,
          '-map',
          '0:v:0',
          '-map',
          '1:a:0',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '20',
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
          outputName,
        ]);
      }
    } finally {
      window.clearInterval(muxTimer);
    }

    if (muxExit !== 0) {
      throw new LocalDenoiseError('MUX_FAILED');
    }

    const outData = (await ffmpeg.readFile(outputName)) as Uint8Array;
    if (!outData || outData.byteLength === 0) {
      throw new LocalDenoiseError('EMPTY_OUTPUT');
    }

    const exactBytes = new Uint8Array(outData.byteLength);
    exactBytes.set(outData);
    const outputBlob = new Blob([exactBytes.buffer], { type: 'video/mp4' });
    const outputUrl = URL.createObjectURL(outputBlob);

    onProgress({
      stage: 'done',
      messageKey: 'stageDoneLocal',
      progress: 100,
    });

    return {
      outputBlob,
      outputUrl,
      outputSizeBytes: outputBlob.size,
      videoStreamCopied,
      processingDurationMs: Math.round(performance.now() - startedAt),
      rawMeanDb,
      cleanMeanDb,
    };
  } finally {
    ffmpeg.off('progress', progressHandler);
    ffmpeg.off('log', logHandler);
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(rawPcmName).catch(() => {});
    await ffmpeg.deleteFile(cleanWavName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
