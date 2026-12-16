import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  ShieldCheck,
  Sparkles,
  Square,
  Wand2,
} from 'lucide-react';
import type { Translations } from '../i18n';
import type {
  BatchQueueItem,
  DenoisePreset,
  ProcessingMode,
  ProcessingStage,
} from '../types';
import { formatBytes, formatDuration } from '../utils/format';

interface ProcessingPageProps {
  t: Translations;
  items: BatchQueueItem[];
  activeItemId: string | null;
  processingMode: ProcessingMode;
  denoisePreset: DenoisePreset;
  isQueueRunning: boolean;
  onChangeMode: (mode: ProcessingMode) => void;
  onChangePreset: (preset: DenoisePreset) => void;
  onStartDenoise: () => void;
  onStopQueue: () => void;
  onBackHome: () => void;
}

const PIPELINE_KEYS: ProcessingStage[] = [
  'extracting',
  'analyzing',
  'denoising',
  'muxing',
];

const STAGE_ORDER: Record<ProcessingStage, number> = {
  ready: -1,
  extracting: 0,
  analyzing: 1,
  denoising: 2,
  muxing: 3,
  done: 4,
  error: -1,
};

export function ProcessingPage({
  t,
  items,
  activeItemId,
  processingMode,
  denoisePreset,
  isQueueRunning,
  onChangeMode,
  onChangePreset,
  onStartDenoise,
  onStopQueue,
  onBackHome,
}: ProcessingPageProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  const activeItem =
    items.find((item) => item.id === activeItemId) ??
    items.find((item) => item.job.status === 'processing') ??
    items.find((item) => item.job.status === 'failed') ??
    items[0];

  const job = activeItem?.job;
  const isBatch = items.length > 1;
  const isProcessing = isQueueRunning || job?.status === 'processing';
  const hasFailed = items.some((item) => item.job.status === 'failed');
  const completedCount = items.filter((item) => item.job.status === 'completed').length;
  const currentOrder = job ? STAGE_ORDER[job.stage] : -1;

  useEffect(() => {
    if (!isProcessing) {
      setElapsedSec(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [isProcessing]);

  if (!job) return null;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="mb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          disabled={isProcessing}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 disabled:opacity-40 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backReselect}</span>
        </button>

        <span className="text-xs text-slate-400 font-mono-tabular">
          {t.stepOfTotal(2, 3)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Video Preview & Batch Queue Card */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.12)]">
            <div className="overflow-hidden rounded-2xl bg-slate-950 aspect-video">
              <video
                src={job.originalUrl}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="mt-4">
              <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                {job.metadata.originalName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-mono-tabular">
                <span>
                  {t.durationLabel} {formatDuration(job.metadata.durationSec)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.sizeLabel} {formatBytes(job.metadata.sizeBytes)}
                </span>
                {job.metadata.width > 0 && job.metadata.height > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {job.metadata.width}×{job.metadata.height}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {isBatch && (
            <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.1)]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 font-mono-tabular">
                  {t.batchProgressTitle(completedCount, items.length)}
                </h3>
                <span className="text-xs text-slate-400 font-mono-tabular">
                  {Math.round((completedCount / items.length) * 100)}%
                </span>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4F46E5] transition-transform duration-300 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0.02, completedCount / items.length)})`,
                  }}
                />
              </div>

              <ul className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-1">
                {items.map((item, idx) => {
                  const status = item.job.status;
                  const isCurrent = item.id === activeItem?.id && isProcessing;
                  return (
                    <li
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-2xl px-3 py-2 text-xs transition-colors ${
                        isCurrent
                          ? 'bg-indigo-50/90 ring-1 ring-indigo-200'
                          : 'bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-[11px] font-semibold text-slate-700 font-mono-tabular shadow-xs">
                          {status === 'completed' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : isCurrent || status === 'processing' ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-700" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <span className="truncate font-medium text-slate-800">
                          {item.selection.name}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 font-mono-tabular font-medium ${
                          status === 'completed'
                            ? 'text-emerald-700'
                            : status === 'failed'
                              ? 'text-rose-600'
                              : status === 'processing'
                                ? 'text-indigo-700'
                                : 'text-slate-400'
                        }`}
                      >
                        {status === 'completed'
                          ? t.itemStatusDone
                          : status === 'failed'
                            ? t.itemStatusFailed
                            : status === 'processing'
                              ? t.itemStatusProcessing(item.job.progress)
                              : t.itemStatusPending}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Right: AI Denoising Controls & Live Progress */}
        <div className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-3xl bg-white p-5 sm:p-6 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.12)]">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                {t.processTitle}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t.processDesc}
              </p>

              {/* Acoustic Denoise Preset Selector (Standard vs AI Video / Flow Lite) */}
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-semibold text-slate-600">
                  {t.presetLabel}
                </p>
                <div
                  role="tablist"
                  aria-label={t.presetLabel}
                  className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    disabled={isProcessing}
                    aria-selected={denoisePreset === 'standard'}
                    onClick={() => onChangePreset('standard')}
                    className={`min-h-[40px] rounded-xl px-2 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 cursor-pointer truncate ${
                      denoisePreset === 'standard'
                        ? 'bg-white text-indigo-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.presetStandardTitle}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    disabled={isProcessing}
                    aria-selected={denoisePreset === 'ai_video'}
                    onClick={() => onChangePreset('ai_video')}
                    className={`flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 cursor-pointer truncate ${
                      denoisePreset === 'ai_video'
                        ? 'bg-white text-indigo-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                    <span className="truncate">{t.presetAiVideoTitle}</span>
                  </button>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {denoisePreset === 'ai_video' ? t.presetAiVideoDesc : t.presetStandardDesc}
                </p>
              </div>

              {/* Mode Selector */}
              <div className="mt-4">
                <div
                  role="tablist"
                  aria-label={t.processTitle}
                  className="grid grid-cols-2 rounded-2xl bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    disabled={isProcessing}
                    aria-selected={processingMode === 'local'}
                    onClick={() => onChangeMode('local')}
                    className={`min-h-[40px] rounded-xl px-2 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 cursor-pointer truncate ${
                      processingMode === 'local'
                        ? 'bg-white text-indigo-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.modeLocalBtn}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    disabled={isProcessing}
                    aria-selected={processingMode === 'server'}
                    onClick={() => onChangeMode('server')}
                    className={`min-h-[40px] rounded-xl px-2 py-1.5 text-xs font-semibold transition-all disabled:opacity-60 cursor-pointer truncate ${
                      processingMode === 'server'
                        ? 'bg-white text-indigo-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {t.modeServerBtn}
                  </button>
                </div>

                {processingMode === 'local' ? (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-indigo-700">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.modeLocalNote}</span>
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">{t.modeServerNote}</p>
                )}
              </div>

              {isProcessing && (
                <div className="mt-5 rounded-2xl bg-indigo-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-indigo-950">
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-700" />
                      <span className="truncate">{job.stageLabel}</span>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-indigo-700 font-mono-tabular">
                      {job.progress}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4F46E5] transition-transform duration-200 origin-left"
                      style={{
                        transform: `scaleX(${Math.max(0.04, job.progress / 100)})`,
                      }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-indigo-800/75 font-mono-tabular">
                    <span>{t.elapsedLabel(elapsedSec)}</span>
                    <span>{t.keepPageOpen}</span>
                  </div>
                </div>
              )}

              {!isProcessing && hasFailed && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-medium">{t.processErrorTitle}</p>
                    <p className="mt-1 text-xs leading-relaxed text-rose-600">
                      {job.errorMessage || t.processErrorFallback}
                    </p>
                  </div>
                </div>
              )}

              <ol className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                {PIPELINE_KEYS.map((key, index) => {
                  const done = isProcessing ? currentOrder > index : false;
                  const active = isProcessing && currentOrder === index;
                  return (
                    <li key={key} className="flex items-center gap-3">
                      <div
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold font-mono-tabular transition-colors ${
                          done
                            ? 'bg-indigo-700 text-white'
                            : active
                              ? 'bg-indigo-100 text-indigo-800 ring-2 ring-indigo-600/30'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                      </div>
                      <span
                        className={`text-sm ${
                          active
                            ? 'font-semibold text-slate-900'
                            : done
                              ? 'text-slate-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {t.pipelineSteps[index]}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="mt-7 space-y-2.5">
              <button
                type="button"
                onClick={onStartDenoise}
                disabled={isProcessing}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="truncate">{t.processingBtn}</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-5 w-5 shrink-0" />
                    <span className="truncate">
                      {hasFailed ? t.retryDenoiseCta : t.startDenoiseCta}
                    </span>
                  </>
                )}
              </button>

              {isProcessing && isBatch && (
                <button
                  type="button"
                  onClick={onStopQueue}
                  className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5" />
                  <span>{t.stopQueueBtn}</span>
                </button>
              )}

              <p className="mt-2 text-center text-xs leading-relaxed text-slate-400">
                {t.currentEnginePrefix}
                {processingMode === 'local' ? t.localEngineName : t.serverEngineName}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
