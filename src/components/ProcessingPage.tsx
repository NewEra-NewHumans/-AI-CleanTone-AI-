import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, Loader2, ShieldCheck, Wand2 } from 'lucide-react';
import type { Translations } from '../i18n';
import type { DenoiseJobInfo, ProcessingMode, ProcessingStage } from '../types';
import { formatBytes, formatDuration } from '../utils/format';

interface ProcessingPageProps {
  t: Translations;
  job: DenoiseJobInfo;
  processingMode: ProcessingMode;
  onChangeMode: (mode: ProcessingMode) => void;
  onStartDenoise: () => void;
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
  job,
  processingMode,
  onChangeMode,
  onStartDenoise,
  onBackHome,
}: ProcessingPageProps) {
  const [elapsedSec, setElapsedSec] = useState(0);

  const isProcessing = job.status === 'processing';
  const isFailed = job.status === 'failed';
  const currentOrder = STAGE_ORDER[job.stage];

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
        {/* Left: Video Preview Card */}
        <div className="lg:col-span-7">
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
                    <div className="flex items-center gap-2 text-sm font-semibold text-indigo-950">
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-indigo-700" />
                      <span>{job.stageLabel}</span>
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

              {isFailed && (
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

            <div className="mt-7">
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
                      {isFailed ? t.retryDenoiseCta : t.startDenoiseCta}
                    </span>
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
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
