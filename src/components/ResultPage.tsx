import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { Translations } from '../i18n';
import type { BatchQueueItem, DenoiseJobInfo } from '../types';
import { formatBytes, formatDuration, formatSecondsDecimal } from '../utils/format';

interface ResultPageProps {
  t: Translations;
  items: BatchQueueItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  onRetryFailed: () => void;
  onReprocess: () => void;
}

type AudioMode = 'denoised' | 'original';

function buildSafeExportFilename(originalName: string, suffix: string): string {
  const baseName = originalName
    .replace(/\.[^/.]+$/, '')
    .replace(/[^\w\u4e00-\u9fa5\-_. ]+/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 60);
  return `${baseName || 'video'}_${suffix}.mp4`;
}

async function triggerJobDownload(
  job: DenoiseJobInfo,
  suffix: string
): Promise<'local' | 'fallback'> {
  const targetUrl = job.downloadUrl || job.denoisedUrl;
  if (
    !targetUrl ||
    (!targetUrl.startsWith('blob:') && !targetUrl.startsWith('/api/jobs/'))
  ) {
    throw new Error('INVALID_URL');
  }

  const filename = buildSafeExportFilename(job.metadata.originalName, suffix);

  if (targetUrl.startsWith('blob:')) {
    const anchor = document.createElement('a');
    anchor.href = targetUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return 'local';
  }

  try {
    const response = await fetch(targetUrl);
    if (!response.ok) {
      throw new Error('DOWNLOAD_FAILED');
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 10000);
    return 'local';
  } catch {
    const anchor = document.createElement('a');
    anchor.href = targetUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return 'fallback';
  }
}

export function ResultPage({
  t,
  items,
  selectedItemId,
  onSelectItem,
  onRetryFailed,
  onReprocess,
}: ResultPageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pendingSeekRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);

  const [audioMode, setAudioMode] = useState<AudioMode>('denoised');
  const [isPlaying, setIsPlaying] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  const completedItems = items.filter((item) => item.job.status === 'completed');
  const failedItems = items.filter((item) => item.job.status === 'failed');
  const isBatch = items.length > 1;

  const activeItem =
    items.find(
      (item) => item.id === selectedItemId && item.job.status === 'completed'
    ) ??
    completedItems[0] ??
    items[0];

  const job = activeItem?.job;

  const activeSrc =
    audioMode === 'denoised' && job?.denoisedUrl
      ? job.denoisedUrl
      : job?.originalUrl ?? '';

  const switchAudioMode = (nextMode: AudioMode) => {
    if (nextMode === audioMode) return;
    const video = videoRef.current;
    if (video) {
      pendingSeekRef.current = {
        time: video.currentTime || 0,
        shouldPlay: !video.paused,
      };
    }
    setAudioMode(nextMode);
  };

  useEffect(() => {
    setIsPlaying(false);
  }, [activeItem?.id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => {
      const pending = pendingSeekRef.current;
      if (!pending) return;
      pendingSeekRef.current = null;
      if (Number.isFinite(pending.time) && pending.time > 0) {
        try {
          video.currentTime = Math.min(
            pending.time,
            Number.isFinite(video.duration) ? video.duration : pending.time
          );
        } catch {
          // Ignore seek errors on unready streams
        }
      }
      if (pending.shouldPlay) {
        void video.play().catch(() => {
          setIsPlaying(false);
        });
      }
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [activeSrc]);

  if (!job) return null;

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const handleSaveSingle = async (targetJob: DenoiseJobInfo) => {
    if (isDownloading) return;
    setIsDownloading(true);
    setSaveFeedback(null);

    try {
      const kind = await triggerJobDownload(targetJob, t.downloadSuffix);
      setSaveFeedback(
        kind === 'local' ? t.saveSuccessLocal : t.saveSuccessFallback
      );
    } catch {
      setSaveFeedback(t.saveSuccessFallback);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSaveAll = async () => {
    if (isDownloading || completedItems.length === 0) return;
    setIsDownloading(true);
    setSaveFeedback(null);

    try {
      for (let i = 0; i < completedItems.length; i++) {
        setBatchProgress({ current: i + 1, total: completedItems.length });
        await triggerJobDownload(completedItems[i].job, t.downloadSuffix);
        if (i < completedItems.length - 1) {
          await new Promise((r) => window.setTimeout(r, 350));
        }
      }
      setSaveFeedback(t.batchSaveSuccess(completedItems.length));
    } catch {
      setSaveFeedback(t.saveSuccessFallback);
    } finally {
      setBatchProgress(null);
      setIsDownloading(false);
    }
  };

  const engineDisplay =
    job.engineMode === 'local_rnnoise'
      ? t.localEngineName
      : job.engineMode === 'external_ai'
        ? t.externalEngineName
        : t.serverEngineName;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="text-sm font-semibold">{t.resultDoneBanner}</span>
        </div>
        <span className="text-xs text-slate-400 font-mono-tabular">
          {t.stepOfTotal(3, 3)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Video Player & A/B Comparison Controls */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.12)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={t.resultDesc}
                className="grid w-full grid-cols-2 rounded-2xl bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={audioMode === 'denoised'}
                  onClick={() => switchAudioMode('denoised')}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold transition-all cursor-pointer truncate ${
                    audioMode === 'denoised'
                      ? 'bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.tabDenoised}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={audioMode === 'original'}
                  onClick={() => switchAudioMode('original')}
                  className={`min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold transition-all cursor-pointer truncate ${
                    audioMode === 'original'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.tabOriginal}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl bg-slate-950 aspect-video">
              <video
                ref={videoRef}
                src={activeSrc}
                controls
                playsInline
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={togglePlayback}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>{t.pausePlayback}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>{t.playCompare}</span>
                  </>
                )}
              </button>

              <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                <Volume2 className="h-4 w-4 shrink-0 text-indigo-700" />
                <span className="truncate">
                  {t.nowPlayingLabel}
                  <strong className="font-semibold text-slate-800">
                    {audioMode === 'denoised' ? t.modeLabelDenoised : t.modeLabelOriginal}
                  </strong>
                  {isBatch ? ` · ${job.metadata.originalName}` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Completion Summary & Export Actions */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-3xl bg-white p-5 sm:p-6 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.12)]">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                {isBatch
                  ? t.batchResultTitle(completedItems.length, items.length)
                  : t.resultTitle}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {isBatch ? t.batchResultDesc : t.resultDesc}
              </p>

              {!isBatch ? (
                <dl className="mt-6 divide-y divide-slate-100 border-y border-slate-100 text-sm">
                  <div className="flex items-center justify-between gap-2 py-3">
                    <dt className="text-slate-500">{t.specFormat}</dt>
                    <dd className="font-medium text-slate-900 font-mono-tabular">
                      MP4
                      {job.metadata.width > 0 && job.metadata.height > 0
                        ? ` · ${job.metadata.width}×${job.metadata.height}`
                        : ''}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-3">
                    <dt className="text-slate-500">{t.specVideoSync}</dt>
                    <dd className="text-right font-medium text-slate-900">
                      {job.metrics?.videoStreamCopied
                        ? t.specVideoCopied
                        : t.specVideoReencoded}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-3">
                    <dt className="text-slate-500">{t.specOutputSize}</dt>
                    <dd className="font-medium text-slate-900 font-mono-tabular">
                      {formatBytes(job.metrics?.outputSizeBytes ?? job.metadata.sizeBytes)}
                      {' · '}
                      {formatDuration(job.metadata.durationSec)}
                    </dd>
                  </div>
                  {job.metrics && (
                    <div className="flex items-center justify-between gap-2 py-3">
                      <dt className="text-slate-500">{t.specDuration}</dt>
                      <dd className="font-medium text-slate-900 font-mono-tabular">
                        {formatSecondsDecimal(job.metrics.processingDurationMs, t.secondsUnit)}
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
                  {items.map((item) => {
                    const completed = item.job.status === 'completed';
                    const isSelected = item.id === activeItem?.id;
                    return (
                      <li
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition-colors ${
                          isSelected
                            ? 'border-indigo-300 bg-indigo-50/70'
                            : 'border-slate-100 bg-[#F8FAFC]'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={!completed}
                          onClick={() => onSelectItem(item.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer disabled:cursor-default"
                        >
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {item.selection.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 font-mono-tabular">
                            {completed ? (
                              <>
                                {formatBytes(
                                  item.job.metrics?.outputSizeBytes ??
                                    item.selection.sizeBytes
                                )}
                                {' · '}
                                {isSelected
                                  ? t.modeLabelDenoised
                                  : t.batchItemPreview}
                              </>
                            ) : (
                              <span className="text-rose-600">{t.itemStatusFailed}</span>
                            )}
                          </p>
                        </button>

                        {completed ? (
                          <button
                            type="button"
                            disabled={isDownloading}
                            onClick={() => void handleSaveSingle(item.job)}
                            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 shadow-xs transition-colors hover:bg-indigo-100 disabled:opacity-50 cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>{t.batchItemDownload}</span>
                          </button>
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {isBatch && failedItems.length > 0 && (
                <div
                  role="alert"
                  className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800"
                >
                  {t.batchPartialFailedNotice(failedItems.length)}
                </div>
              )}

              {saveFeedback && (
                <div
                  role="status"
                  className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-800"
                >
                  {saveFeedback}
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-col gap-3">
              {isBatch ? (
                <button
                  type="button"
                  onClick={() => void handleSaveAll()}
                  disabled={isDownloading || completedItems.length === 0}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-5 w-5 shrink-0" />
                  <span>
                    {batchProgress
                      ? t.downloadingAllBtn(batchProgress.current, batchProgress.total)
                      : t.downloadAllBtn(completedItems.length)}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSaveSingle(job)}
                  disabled={isDownloading}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-5 w-5 shrink-0" />
                  <span>{isDownloading ? t.savingVideoBtn : t.saveVideoBtn}</span>
                </button>
              )}

              {isBatch && failedItems.length > 0 && (
                <button
                  type="button"
                  onClick={onRetryFailed}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-50 px-6 py-2.5 text-sm font-semibold text-indigo-800 transition-colors hover:bg-indigo-100 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" />
                  <span>{t.retryFailedBtn}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onReprocess}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 px-6 py-3 text-base font-medium text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" />
                <span>{t.reprocessBtn}</span>
              </button>

              <p className="mt-1 text-center text-xs text-slate-400">
                {t.engineFooterPrefix}
                {engineDisplay}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
