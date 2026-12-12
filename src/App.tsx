import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandMark } from './components/BrandMark';
import { HomePage } from './components/HomePage';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ProcessingPage } from './components/ProcessingPage';
import { ResultPage } from './components/ResultPage';
import {
  LANGUAGES,
  TRANSLATIONS,
  detectDefaultLanguage,
  type LangCode,
  type Translations,
} from './i18n';
import type {
  AppPage,
  DenoiseJobInfo,
  LocalVideoSelection,
  ProcessingMode,
} from './types';
import { readVideoFileMetadata } from './utils/format';
import {
  LocalDenoiseError,
  runLocalRnnoisePipeline,
  type LocalStageMessageKey,
} from './utils/localDenoise';

const MAX_FILE_SIZE_MB = 150;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i;

function createLocalJobDraft(
  selection: LocalVideoSelection,
  t: Translations
): DenoiseJobInfo {
  return {
    jobId: 'local-device-job',
    accessToken: '',
    processingMode: 'local',
    status: 'uploaded',
    stage: 'ready',
    stageLabel: t.stageReadyLocal,
    progress: 0,
    engineMode: 'local_rnnoise',
    engineLabel: t.localEngineName,
    metadata: {
      originalName: selection.name,
      sizeBytes: selection.sizeBytes,
      durationSec: selection.durationSec ?? 0,
      width: selection.width ?? 0,
      height: selection.height ?? 0,
      fps: 30,
      videoCodec: 'local',
      audioCodec: 'local',
      sampleRate: 48000,
      channels: 1,
    },
    metrics: null,
    errorMessage: null,
    originalUrl: selection.previewUrl,
    denoisedUrl: null,
    downloadUrl: null,
  };
}

function mapLocalError(err: unknown, t: Translations): string {
  if (err instanceof LocalDenoiseError) {
    switch (err.code) {
      case 'NO_AUDIO_TRACK':
        return t.errNoAudioTrack;
      case 'EXTRACT_FAILED':
        return t.errLocalExtractFailed;
      case 'NO_VALID_AUDIO':
        return t.errNoValidAudio;
      case 'MUX_FAILED':
        return t.errLocalMuxFailed;
      case 'EMPTY_OUTPUT':
        return t.errLocalEmptyOutput;
    }
  }
  return t.errLocalGeneric;
}

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => detectDefaultLanguage());
  const [page, setPage] = useState<AppPage>('home');
  const [selection, setSelection] = useState<LocalVideoSelection | null>(null);
  const [processingMode, setProcessingMode] = useState<ProcessingMode>('local');
  const [homeError, setHomeError] = useState<string | null>(null);
  const [job, setJob] = useState<DenoiseJobInfo | null>(null);
  const [localStageKey, setLocalStageKey] = useState<LocalStageMessageKey | null>(null);

  const pollTimerRef = useRef<number | null>(null);
  const denoisedBlobUrlRef = useRef<string | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
    document.documentElement.lang = langMeta.htmlLang;
    document.title = t.docTitle;
    try {
      window.localStorage.setItem('voxpure_lang', lang);
    } catch {
      // Ignore storage access errors
    }
  }, [lang, t.docTitle]);

  const revokeSelectionUrl = useCallback((sel: LocalVideoSelection | null) => {
    if (sel?.previewUrl) {
      URL.revokeObjectURL(sel.previewUrl);
    }
  }, []);

  const revokeDenoisedBlobUrl = useCallback(() => {
    if (denoisedBlobUrlRef.current) {
      URL.revokeObjectURL(denoisedBlobUrlRef.current);
      denoisedBlobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearInterval(pollTimerRef.current);
      }
      if (selection?.previewUrl) {
        URL.revokeObjectURL(selection.previewUrl);
      }
      if (denoisedBlobUrlRef.current) {
        URL.revokeObjectURL(denoisedBlobUrlRef.current);
      }
    };
  }, [selection]);

  const cleanupServerJob = useCallback(async (targetJob: DenoiseJobInfo | null) => {
    if (!targetJob || targetJob.processingMode === 'local' || !targetJob.accessToken) {
      return;
    }
    try {
      await fetch(`/api/jobs/${targetJob.jobId}`, {
        method: 'DELETE',
        headers: { 'x-job-token': targetJob.accessToken },
      });
    } catch {
      // Best-effort cleanup
    }
  }, []);

  const handleSelectFile = async (file: File) => {
    setHomeError(null);

    if (file.size <= 0) {
      setHomeError(t.errEmptyFile);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setHomeError(t.errFileTooLarge(MAX_FILE_SIZE_MB));
      return;
    }

    const isVideoMime = file.type.startsWith('video/');
    const hasAllowedExt = ALLOWED_EXT_RE.test(file.name);
    if (!isVideoMime && !hasAllowedExt) {
      setHomeError(t.errInvalidFormat);
      return;
    }

    revokeSelectionUrl(selection);
    const meta = await readVideoFileMetadata(file);

    if (meta.durationSec !== null && meta.durationSec > 600) {
      URL.revokeObjectURL(meta.previewUrl);
      setHomeError(t.errDurationTooLong);
      return;
    }

    setSelection({
      file,
      previewUrl: meta.previewUrl,
      name: file.name || 'video.mp4',
      sizeBytes: file.size,
      durationSec: meta.durationSec,
      width: meta.width,
      height: meta.height,
    });
  };

  const handleClearSelection = () => {
    revokeSelectionUrl(selection);
    setSelection(null);
    setHomeError(null);
  };

  const handleProceedToProcess = () => {
    if (!selection) return;
    setProcessingMode('local');
    setLocalStageKey(null);
    setJob(createLocalJobDraft(selection, t));
    setPage('processing');
  };

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const startPollingJob = useCallback(
    (jobId: string, token: string) => {
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        try {
          const res = await fetch(`/api/jobs/${jobId}`, {
            headers: { 'x-job-token': token },
          });
          if (!res.ok) {
            stopPolling();
            return;
          }
          const latest = (await res.json()) as DenoiseJobInfo;
          setJob({ ...latest, processingMode: 'server' });

          if (latest.status === 'completed') {
            stopPolling();
            setPage('result');
          } else if (latest.status === 'failed') {
            stopPolling();
          }
        } catch {
          // Keep polling on transient hiccup
        }
      }, 450);
    },
    [stopPolling]
  );

  const runServerModeUploadAndProcess = async () => {
    if (!selection) return;

    setLocalStageKey(null);
    setJob((prev) =>
      prev
        ? {
            ...prev,
            processingMode: 'server',
            status: 'processing',
            stage: 'extracting',
            stageLabel: t.stageUploadingServer(0),
            progress: 2,
            engineMode: 'ffmpeg_adaptive',
            engineLabel: t.serverEngineName,
            errorMessage: null,
          }
        : null
    );

    const uploadedJob = await new Promise<DenoiseJobInfo>((resolve, reject) => {
      const formData = new FormData();
      formData.append('video', selection.file, selection.name);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/videos/upload', true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const pct = Math.round((event.loaded / event.total) * 100);
          setJob((prev) =>
            prev
              ? {
                  ...prev,
                  stageLabel: t.stageUploadingServer(pct),
                  progress: Math.max(2, Math.round(pct * 0.2)),
                }
              : null
          );
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText) as DenoiseJobInfo);
          } catch {
            reject(new Error(t.errServerParse));
          }
        } else {
          try {
            const errBody = JSON.parse(xhr.responseText) as { error?: string };
            reject(new Error(errBody.error || t.errServerUpload));
          } catch {
            reject(new Error(t.errServerUpload));
          }
        }
      };

      xhr.onerror = () => {
        reject(new Error(t.errNetwork));
      };

      xhr.send(formData);
    });

    const res = await fetch(`/api/jobs/${uploadedJob.jobId}/process`, {
      method: 'POST',
      headers: { 'x-job-token': uploadedJob.accessToken },
    });

    if (!res.ok) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error || t.errServerStart);
    }

    const started = (await res.json()) as DenoiseJobInfo;
    setJob({ ...started, processingMode: 'server' });

    if (started.status === 'completed') {
      setPage('result');
    } else {
      startPollingJob(started.jobId, started.accessToken);
    }
  };

  const handleStartDenoise = async () => {
    if (!job || !selection || job.status === 'processing') return;

    if (processingMode === 'local') {
      revokeDenoisedBlobUrl();
      setLocalStageKey('stageLoadingModel');
      setJob({
        ...job,
        processingMode: 'local',
        status: 'processing',
        stage: 'extracting',
        stageLabel: t.stageLoadingModel,
        progress: 2,
        engineMode: 'local_rnnoise',
        engineLabel: t.localEngineName,
        errorMessage: null,
      });

      try {
        const result = await runLocalRnnoisePipeline(selection.file, (update) => {
          setLocalStageKey(update.messageKey);
          setJob((prev) =>
            prev
              ? {
                  ...prev,
                  stage: update.stage,
                  stageLabel: TRANSLATIONS[lang][update.messageKey],
                  progress: update.progress,
                }
              : null
          );
        });

        denoisedBlobUrlRef.current = result.outputUrl;
        setLocalStageKey('stageDoneLocal');
        setJob((prev) =>
          prev
            ? {
                ...prev,
                status: 'completed',
                stage: 'done',
                stageLabel: TRANSLATIONS[lang].stageDoneLocal,
                progress: 100,
                engineMode: 'local_rnnoise',
                engineLabel: TRANSLATIONS[lang].localEngineName,
                denoisedUrl: result.outputUrl,
                downloadUrl: result.outputUrl,
                metrics: {
                  rawMeanDb: result.rawMeanDb,
                  rawMaxDb: null,
                  cleanMeanDb: result.cleanMeanDb,
                  cleanMaxDb: null,
                  videoStreamCopied: result.videoStreamCopied,
                  outputSizeBytes: result.outputSizeBytes,
                  processingDurationMs: result.processingDurationMs,
                },
              }
            : null
        );
        setPage('result');
      } catch (err) {
        setLocalStageKey(null);
        setJob((prev) =>
          prev
            ? {
                ...prev,
                status: 'failed',
                stage: 'error',
                stageLabel: TRANSLATIONS[lang].stageFailedLocal,
                errorMessage: mapLocalError(err, TRANSLATIONS[lang]),
              }
            : null
        );
      }
      return;
    }

    try {
      await runServerModeUploadAndProcess();
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : t.errNetwork;
      setJob((prev) =>
        prev
          ? {
              ...prev,
              status: 'failed',
              stage: 'error',
              stageLabel: t.processErrorTitle,
              errorMessage: message,
            }
          : null
      );
    }
  };

  const handleChangeMode = (nextMode: ProcessingMode) => {
    if (!selection || job?.status === 'processing') return;
    setProcessingMode(nextMode);
    setLocalStageKey(null);
    setJob((prev) =>
      prev
        ? {
            ...prev,
            processingMode: nextMode,
            status: 'uploaded',
            stage: 'ready',
            errorMessage: null,
            engineMode: nextMode === 'local' ? 'local_rnnoise' : 'ffmpeg_adaptive',
            engineLabel:
              nextMode === 'local' ? t.localEngineName : t.serverEngineName,
          }
        : null
    );
  };

  const handleBackOrReprocess = async () => {
    stopPolling();
    const previousJob = job;
    setJob(null);
    setLocalStageKey(null);
    revokeDenoisedBlobUrl();
    revokeSelectionUrl(selection);
    setSelection(null);
    setHomeError(null);
    setProcessingMode('local');
    setPage('home');
    await cleanupServerJob(previousJob);
  };

  const activeJob =
    job && localStageKey
      ? { ...job, stageLabel: t[localStageKey] }
      : job;

  return (
    <div className="min-h-dvh flex flex-col bg-[#F5F7FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (page !== 'home' && job?.status !== 'processing') {
                void handleBackOrReprocess();
              }
            }}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrandMark className="h-8 w-8 shrink-0" />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {t.brandName}
            </span>
          </button>

          <nav
            aria-label={t.stepNavLabel}
            className="hidden items-center gap-2 text-sm whitespace-nowrap shrink-0 sm:flex"
          >
            <span className={page === 'home' ? 'font-semibold text-indigo-700' : 'text-slate-400'}>
              {t.stepsShort[0]}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span
              className={
                page === 'processing' ? 'font-semibold text-indigo-700' : 'text-slate-400'
              }
            >
              {t.stepsShort[1]}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className={page === 'result' ? 'font-semibold text-indigo-700' : 'text-slate-400'}>
              {t.stepsShort[2]}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton lang={lang} />
            <LanguageSwitcher value={lang} onChange={setLang} />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div
              key="page-home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <HomePage
                t={t}
                selection={selection}
                errorMessage={homeError}
                maxFileSizeMb={MAX_FILE_SIZE_MB}
                onSelectFile={handleSelectFile}
                onClearSelection={handleClearSelection}
                onProceedToProcess={handleProceedToProcess}
              />
            </motion.div>
          )}

          {page === 'processing' && activeJob && (
            <motion.div
              key="page-processing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProcessingPage
                t={t}
                job={activeJob}
                processingMode={processingMode}
                onChangeMode={handleChangeMode}
                onStartDenoise={() => void handleStartDenoise()}
                onBackHome={() => void handleBackOrReprocess()}
              />
            </motion.div>
          )}

          {page === 'result' && activeJob && (
            <motion.div
              key="page-result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <ResultPage
                t={t}
                job={activeJob}
                onReprocess={() => void handleBackOrReprocess()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200/60 py-5 px-4 text-center text-xs text-slate-400">
        {t.footerText}
      </footer>

      <OfflineIndicator lang={lang} />
    </div>
  );
}
