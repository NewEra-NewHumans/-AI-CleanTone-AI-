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
  BatchQueueItem,
  DenoiseJobInfo,
  DenoisePreset,
  LocalVideoSelection,
  ProcessingMode,
} from './types';
import { readVideoFileMetadata } from './utils/format';
import {
  LocalDenoiseError,
  runLocalRnnoisePipeline,
} from './utils/localDenoise';

const MAX_FILE_SIZE_MB = 150;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_EXT_RE = /\.(mp4|mov|m4v|webm|mkv|avi|3gp)$/i;

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createLocalJobDraft(
  selection: LocalVideoSelection,
  t: Translations,
  mode: ProcessingMode,
  preset: DenoisePreset
): DenoiseJobInfo {
  return {
    jobId: `local-${selection.id}`,
    accessToken: '',
    processingMode: mode,
    preset,
    status: 'uploaded',
    stage: 'ready',
    stageLabel: t.stageReadyLocal,
    progress: 0,
    engineMode: mode === 'local' ? 'local_rnnoise' : 'ffmpeg_adaptive',
    engineLabel: mode === 'local' ? t.localEngineName : t.serverEngineName,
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
  const [selections, setSelections] = useState<LocalVideoSelection[]>([]);
  const [queueItems, setQueueItems] = useState<BatchQueueItem[]>([]);
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
  const [processingMode, setProcessingMode] = useState<ProcessingMode>('local');
  const [denoisePreset, setDenoisePreset] = useState<DenoisePreset>('standard');
  const [isQueueRunning, setIsQueueRunning] = useState(false);
  const [homeError, setHomeError] = useState<string | null>(null);

  const queueItemsRef = useRef<BatchQueueItem[]>([]);
  const selectionsRef = useRef<LocalVideoSelection[]>([]);
  const denoisedBlobUrlsRef = useRef<Set<string>>(new Set());
  const cancelQueueRef = useRef(false);

  queueItemsRef.current = queueItems;
  selectionsRef.current = selections;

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

  const revokeSelectionUrls = useCallback((items: LocalVideoSelection[]) => {
    for (const sel of items) {
      if (sel.previewUrl) {
        URL.revokeObjectURL(sel.previewUrl);
      }
    }
  }, []);

  const revokeAllDenoisedBlobUrls = useCallback(() => {
    for (const url of denoisedBlobUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    denoisedBlobUrlsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      cancelQueueRef.current = true;
      for (const sel of selectionsRef.current) {
        if (sel.previewUrl) {
          URL.revokeObjectURL(sel.previewUrl);
        }
      }
      for (const url of denoisedBlobUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      denoisedBlobUrlsRef.current.clear();
    };
  }, []);

  const cleanupServerJobs = useCallback(async (items: BatchQueueItem[]) => {
    const serverJobs = items
      .map((item) => item.job)
      .filter((job) => job.processingMode === 'server' && Boolean(job.accessToken));

    await Promise.all(
      serverJobs.map(async (job) => {
        try {
          await fetch(`/api/jobs/${job.jobId}`, {
            method: 'DELETE',
            headers: { 'x-job-token': job.accessToken },
          });
        } catch {
          // Best-effort cleanup
        }
      })
    );
  }, []);

  const handleAddFiles = async (incoming: FileList | File[]) => {
    setHomeError(null);
    const files = Array.from(incoming);
    if (files.length === 0) return;

    const existingKeys = new Set(
      selectionsRef.current.map(
        (item) => `${item.name}::${item.sizeBytes}::${item.file.lastModified}`
      )
    );

    const added: LocalVideoSelection[] = [];
    let skippedCount = 0;
    let singleRejectReason: string | null = null;

    for (const file of files) {
      const dedupKey = `${file.name}::${file.size}::${file.lastModified}`;
      if (existingKeys.has(dedupKey)) {
        continue;
      }

      if (file.size <= 0) {
        skippedCount += 1;
        singleRejectReason ??= t.errEmptyFile;
        continue;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        skippedCount += 1;
        singleRejectReason ??= t.errFileTooLarge(MAX_FILE_SIZE_MB);
        continue;
      }

      const isVideoMime = file.type.startsWith('video/');
      const hasAllowedExt = ALLOWED_EXT_RE.test(file.name);
      if (!isVideoMime && !hasAllowedExt) {
        skippedCount += 1;
        singleRejectReason ??= t.errInvalidFormat;
        continue;
      }

      const meta = await readVideoFileMetadata(file);
      if (meta.durationSec !== null && meta.durationSec > 600) {
        URL.revokeObjectURL(meta.previewUrl);
        skippedCount += 1;
        singleRejectReason ??= t.errDurationTooLong;
        continue;
      }

      existingKeys.add(dedupKey);
      added.push({
        id: makeId(),
        file,
        previewUrl: meta.previewUrl,
        name: file.name || 'video.mp4',
        sizeBytes: file.size,
        durationSec: meta.durationSec,
        width: meta.width,
        height: meta.height,
      });
    }

    if (added.length > 0) {
      setSelections((prev) => [...prev, ...added]);
    }

    if (skippedCount > 0) {
      setHomeError(
        files.length === 1 && singleRejectReason
          ? singleRejectReason
          : t.batchSkippedNotice(skippedCount)
      );
    }
  };

  const handleRemoveSelection = (id: string) => {
    setSelections((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleClearSelections = () => {
    revokeSelectionUrls(selectionsRef.current);
    setSelections([]);
    setHomeError(null);
  };

  const handleProceedToProcess = () => {
    if (selections.length === 0) return;
    const mode: ProcessingMode = 'local';
    setProcessingMode(mode);
    const drafts: BatchQueueItem[] = selections.map((sel) => ({
      id: sel.id,
      selection: sel,
      job: createLocalJobDraft(sel, t, mode, denoisePreset),
      localStageKey: null,
    }));
    setQueueItems(drafts);
    setActiveItemId(drafts[0]?.id ?? null);
    setSelectedResultId(null);
    setPage('processing');
  };

  const patchQueueItem = useCallback(
    (
      itemId: string,
      updater: (prev: BatchQueueItem) => BatchQueueItem
    ) => {
      setQueueItems((prev) =>
        prev.map((item) => (item.id === itemId ? updater(item) : item))
      );
    },
    []
  );

  const runServerItem = useCallback(
    async (
      item: BatchQueueItem,
      preset: DenoisePreset,
      curLang: LangCode
    ): Promise<boolean> => {
      const tr = TRANSLATIONS[curLang];
      const itemId = item.id;

      patchQueueItem(itemId, (prev) => ({
        ...prev,
        localStageKey: null,
        job: {
          ...prev.job,
          processingMode: 'server',
          preset,
          status: 'processing',
          stage: 'extracting',
          stageLabel: tr.stageUploadingServer(0),
          progress: 2,
          engineMode: 'ffmpeg_adaptive',
          engineLabel: tr.serverEngineName,
          errorMessage: null,
        },
      }));

      const uploadedJob = await new Promise<DenoiseJobInfo>((resolve, reject) => {
        const formData = new FormData();
        formData.append('video', item.selection.file, item.selection.name);

        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/videos/upload', true);

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable && event.total > 0) {
            const pct = Math.round((event.loaded / event.total) * 100);
            patchQueueItem(itemId, (prev) => ({
              ...prev,
              job: {
                ...prev.job,
                stageLabel: TRANSLATIONS[curLang].stageUploadingServer(pct),
                progress: Math.max(2, Math.round(pct * 0.2)),
              },
            }));
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              resolve(JSON.parse(xhr.responseText) as DenoiseJobInfo);
            } catch {
              reject(new Error(tr.errServerParse));
            }
          } else {
            try {
              const errBody = JSON.parse(xhr.responseText) as { error?: string };
              reject(new Error(errBody.error || tr.errServerUpload));
            } catch {
              reject(new Error(tr.errServerUpload));
            }
          }
        };

        xhr.onerror = () => {
          reject(new Error(tr.errNetwork));
        };

        xhr.send(formData);
      });

      const res = await fetch(`/api/jobs/${uploadedJob.jobId}/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-job-token': uploadedJob.accessToken,
        },
        body: JSON.stringify({ preset }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || tr.errServerStart);
      }

      const started = (await res.json()) as DenoiseJobInfo;
      patchQueueItem(itemId, (prev) => ({
        ...prev,
        job: { ...started, processingMode: 'server', preset },
      }));

      if (started.status === 'completed') {
        return true;
      }

      // Poll until completed or failed
      while (!cancelQueueRef.current) {
        await new Promise((r) => window.setTimeout(r, 450));
        const pollRes = await fetch(`/api/jobs/${started.jobId}`, {
          headers: { 'x-job-token': started.accessToken },
        });
        if (!pollRes.ok) {
          throw new Error(tr.errServerStart);
        }
        const latest = (await pollRes.json()) as DenoiseJobInfo;
        patchQueueItem(itemId, (prev) => ({
          ...prev,
          job: { ...latest, processingMode: 'server', preset },
        }));

        if (latest.status === 'completed') {
          return true;
        }
        if (latest.status === 'failed') {
          return false;
        }
      }

      return false;
    },
    [patchQueueItem]
  );

  const runQueue = useCallback(
    async (mode: ProcessingMode, preset: DenoisePreset) => {
      if (isQueueRunning) return;
      const snapshot = queueItemsRef.current;
      const targets = snapshot.filter((item) => item.job.status !== 'completed');
      if (targets.length === 0) return;

      cancelQueueRef.current = false;
      setIsQueueRunning(true);

      for (const item of targets) {
        if (cancelQueueRef.current) break;

        setActiveItemId(item.id);

        if (mode === 'local') {
          const prevDenoised = item.job.denoisedUrl;
          if (prevDenoised && denoisedBlobUrlsRef.current.has(prevDenoised)) {
            URL.revokeObjectURL(prevDenoised);
            denoisedBlobUrlsRef.current.delete(prevDenoised);
          }

          patchQueueItem(item.id, (prev) => ({
            ...prev,
            localStageKey: 'stageLoadingModel',
            job: {
              ...prev.job,
              processingMode: 'local',
              preset,
              status: 'processing',
              stage: 'extracting',
              stageLabel: TRANSLATIONS[lang].stageLoadingModel,
              progress: 2,
              engineMode: 'local_rnnoise',
              engineLabel: TRANSLATIONS[lang].localEngineName,
              errorMessage: null,
            },
          }));

          try {
            const result = await runLocalRnnoisePipeline(
              item.selection.file,
              (update) => {
                patchQueueItem(item.id, (prev) => ({
                  ...prev,
                  localStageKey: update.messageKey,
                  job: {
                    ...prev.job,
                    stage: update.stage,
                    stageLabel: TRANSLATIONS[lang][update.messageKey],
                    progress: update.progress,
                  },
                }));
              },
              preset
            );

            denoisedBlobUrlsRef.current.add(result.outputUrl);
            patchQueueItem(item.id, (prev) => ({
              ...prev,
              localStageKey: 'stageDoneLocal',
              job: {
                ...prev.job,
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
              },
            }));
          } catch (err) {
            patchQueueItem(item.id, (prev) => ({
              ...prev,
              localStageKey: null,
              job: {
                ...prev.job,
                status: 'failed',
                stage: 'error',
                stageLabel: TRANSLATIONS[lang].stageFailedLocal,
                errorMessage: mapLocalError(err, TRANSLATIONS[lang]),
              },
            }));
          }
        } else {
          try {
            await runServerItem(item, preset, lang);
          } catch (err) {
            const message =
              err instanceof Error && err.message
                ? err.message
                : TRANSLATIONS[lang].errNetwork;
            patchQueueItem(item.id, (prev) => ({
              ...prev,
              localStageKey: null,
              job: {
                ...prev.job,
                status: 'failed',
                stage: 'error',
                stageLabel: TRANSLATIONS[lang].processErrorTitle,
                errorMessage: message,
              },
            }));
          }
        }
      }

      setIsQueueRunning(false);

      // Evaluate post-queue completion
      const latestItems = queueItemsRef.current;
      const firstCompleted = latestItems.find((i) => i.job.status === 'completed');
      if (firstCompleted) {
        setSelectedResultId(firstCompleted.id);
        setPage('result');
      }
    },
    [isQueueRunning, lang, patchQueueItem, runServerItem]
  );

  const handleStopQueue = () => {
    cancelQueueRef.current = true;
  };

  const handleChangeMode = (nextMode: ProcessingMode) => {
    if (isQueueRunning) return;
    setProcessingMode(nextMode);
    setQueueItems((prev) =>
      prev.map((item) =>
        item.job.status === 'completed'
          ? item
          : {
              ...item,
              localStageKey: null,
              job: {
                ...item.job,
                processingMode: nextMode,
                status: 'uploaded',
                stage: 'ready',
                errorMessage: null,
                engineMode:
                  nextMode === 'local' ? 'local_rnnoise' : 'ffmpeg_adaptive',
                engineLabel:
                  nextMode === 'local' ? t.localEngineName : t.serverEngineName,
              },
            }
      )
    );
  };

  const handleChangePreset = (nextPreset: DenoisePreset) => {
    if (isQueueRunning) return;
    setDenoisePreset(nextPreset);
    setQueueItems((prev) =>
      prev.map((item) =>
        item.job.status === 'completed'
          ? item
          : {
              ...item,
              job: {
                ...item.job,
                preset: nextPreset,
                status: 'uploaded',
                stage: 'ready',
                errorMessage: null,
              },
            }
      )
    );
  };

  const handleRetryFailed = () => {
    const firstFailed = queueItemsRef.current.find(
      (item) => item.job.status === 'failed'
    );
    if (firstFailed) {
      setActiveItemId(firstFailed.id);
    }
    setPage('processing');
  };

  const handleBackOrReprocess = async () => {
    cancelQueueRef.current = true;
    const previousItems = queueItemsRef.current;
    setIsQueueRunning(false);
    setQueueItems([]);
    setActiveItemId(null);
    setSelectedResultId(null);
    revokeAllDenoisedBlobUrls();
    revokeSelectionUrls(selectionsRef.current);
    setSelections([]);
    setHomeError(null);
    setProcessingMode('local');
    setPage('home');
    await cleanupServerJobs(previousItems);
  };

  const localizedQueueItems: BatchQueueItem[] = queueItems.map((item) =>
    item.localStageKey
      ? {
          ...item,
          job: { ...item.job, stageLabel: t[item.localStageKey] },
        }
      : item
  );

  return (
    <div className="min-h-dvh flex flex-col bg-[#F5F7FA] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-slate-200/75 bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => {
              if (page !== 'home' && !isQueueRunning) {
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
                selections={selections}
                errorMessage={homeError}
                maxFileSizeMb={MAX_FILE_SIZE_MB}
                onAddFiles={(files) => void handleAddFiles(files)}
                onRemoveSelection={handleRemoveSelection}
                onClearSelections={handleClearSelections}
                onProceedToProcess={handleProceedToProcess}
              />
            </motion.div>
          )}

          {page === 'processing' && localizedQueueItems.length > 0 && (
            <motion.div
              key="page-processing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProcessingPage
                t={t}
                items={localizedQueueItems}
                activeItemId={activeItemId}
                processingMode={processingMode}
                denoisePreset={denoisePreset}
                isQueueRunning={isQueueRunning}
                onChangeMode={handleChangeMode}
                onChangePreset={handleChangePreset}
                onStartDenoise={() => void runQueue(processingMode, denoisePreset)}
                onStopQueue={handleStopQueue}
                onBackHome={() => void handleBackOrReprocess()}
              />
            </motion.div>
          )}

          {page === 'result' && localizedQueueItems.length > 0 && (
            <motion.div
              key="page-result"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <ResultPage
                t={t}
                items={localizedQueueItems}
                selectedItemId={selectedResultId}
                onSelectItem={setSelectedResultId}
                onRetryFailed={handleRetryFailed}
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
