export type AppPage = 'home' | 'processing' | 'result';

export type ProcessingMode = 'local' | 'server';

export type DenoisePreset = 'standard' | 'ai_video';

export type JobStatus = 'uploaded' | 'processing' | 'completed' | 'failed';

export type ProcessingStage =
  | 'ready'
  | 'extracting'
  | 'analyzing'
  | 'denoising'
  | 'muxing'
  | 'done'
  | 'error';

export type EngineMode = 'local_rnnoise' | 'ffmpeg_adaptive' | 'external_ai';

export type LocalStageMessageKey =
  | 'stageLoadingModel'
  | 'stageLoadingWasm'
  | 'stageReadingVideo'
  | 'stageExtractingAudio'
  | 'stageFilteringLowEnd'
  | 'stageRunningRnnoise'
  | 'stageDenoisingFrames'
  | 'stageMuxingAudio'
  | 'stageMuxingMp4'
  | 'stageDoneLocal';

export interface VideoMetadata {
  originalName: string;
  sizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  fps: number;
  videoCodec: string;
  audioCodec: string;
  sampleRate: number;
  channels: number;
}

export interface AudioMetrics {
  rawMeanDb: number | null;
  rawMaxDb: number | null;
  cleanMeanDb: number | null;
  cleanMaxDb: number | null;
  videoStreamCopied: boolean;
  outputSizeBytes: number;
  processingDurationMs: number;
}

export interface DenoiseJobInfo {
  jobId: string;
  accessToken: string;
  processingMode?: ProcessingMode;
  preset?: DenoisePreset;
  status: JobStatus;
  stage: ProcessingStage;
  stageLabel: string;
  progress: number;
  engineMode: EngineMode;
  engineLabel: string;
  metadata: VideoMetadata;
  metrics: AudioMetrics | null;
  errorMessage: string | null;
  originalUrl: string;
  denoisedUrl: string | null;
  downloadUrl: string | null;
}

export interface LocalVideoSelection {
  id: string;
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
  durationSec: number | null;
  width: number | null;
  height: number | null;
}

export interface BatchQueueItem {
  id: string;
  selection: LocalVideoSelection;
  job: DenoiseJobInfo;
  localStageKey?: LocalStageMessageKey | null;
}
