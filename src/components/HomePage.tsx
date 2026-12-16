import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  CheckCircle2,
  Download,
  Film,
  FolderOpen,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n';
import type { LocalVideoSelection } from '../types';
import { formatBytes, formatDuration } from '../utils/format';

interface HomePageProps {
  t: Translations;
  selections: LocalVideoSelection[];
  errorMessage: string | null;
  maxFileSizeMb: number;
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveSelection: (id: string) => void;
  onClearSelections: () => void;
  onProceedToProcess: () => void;
}

export function HomePage({
  t,
  selections,
  errorMessage,
  maxFileSizeMb,
  onAddFiles,
  onRemoveSelection,
  onClearSelections,
  onProceedToProcess,
}: HomePageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const folderInput = folderInputRef.current;
    if (folderInput) {
      folderInput.setAttribute('webkitdirectory', '');
      folderInput.setAttribute('directory', '');
    }
  }, []);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const openReplacePicker = () => {
    replaceInputRef.current?.click();
  };

  const openFolderPicker = () => {
    folderInputRef.current?.click();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleReplaceFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onClearSelections();
      onAddFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files);
    }
  };

  const singleSelection = selections.length === 1 ? selections[0] : null;
  const totalBytes = selections.reduce((sum, item) => sum + item.sizeBytes, 0);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10 lg:py-12">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/*"
        className="hidden"
        onChange={handleFileChange}
        aria-label={t.chooseVideoCta}
      />
      <input
        ref={replaceInputRef}
        type="file"
        multiple
        accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/*"
        className="hidden"
        onChange={handleReplaceFileChange}
        aria-label={t.reselectVideo}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/*"
        className="hidden"
        onChange={handleFileChange}
        aria-label={t.chooseFolderCta}
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Brand Hero & Core Value */}
        <div className="lg:col-span-5">
          <p className="text-sm font-medium tracking-wide text-indigo-700">
            {t.heroEyebrow}
          </p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:leading-[1.22] [text-wrap:balance]">
            {t.heroTitle}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {t.heroSubtitle}
          </p>

          {/* Desktop Clean Feature List */}
          <div className="mt-8 hidden space-y-5 border-t border-slate-200/80 pt-7 lg:block">
            <FeatureRow
              icon={<AudioLines className="h-5 w-5 text-indigo-700" />}
              title={t.feature1Title}
              description={t.feature1Desc}
            />
            <FeatureRow
              icon={<Sparkles className="h-5 w-5 text-indigo-700" />}
              title={t.feature2Title}
              description={t.feature2Desc}
            />
            <FeatureRow
              icon={<Download className="h-5 w-5 text-indigo-700" />}
              title={t.feature3Title}
              description={t.feature3Desc}
            />
          </div>
        </div>

        {/* Right Column: Prominent Video Upload / Batch Queue Card */}
        <div className="lg:col-span-7">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-3xl bg-white p-5 sm:p-7 shadow-[0_14px_40px_-14px_rgba(30,27,75,0.12)] transition-colors duration-200 ${
              isDragging ? 'ring-2 ring-indigo-600 bg-indigo-50/40' : ''
            }`}
          >
            {selections.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-[#F8FAFC] px-5 py-10 text-center sm:px-8 sm:py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4F46E5] text-white shadow-md shadow-indigo-950/15">
                  <Upload className="h-7 w-7" />
                </div>

                <h2 className="mt-5 text-lg font-semibold text-slate-900 sm:text-xl">
                  {t.uploadTitle}
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                  {t.uploadSubtitle}
                </p>

                <div className="mt-7 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-5 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer whitespace-nowrap"
                  >
                    <Film className="h-5 w-5 shrink-0" />
                    <span className="truncate">{t.chooseVideoCta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={openFolderPicker}
                    className="hidden sm:inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:border-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="h-4 w-4 shrink-0 text-indigo-700" />
                    <span>{t.chooseFolderCta}</span>
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <ShieldCheck className="h-3.5 w-3.5 text-indigo-700" />
                    {t.localBadgeText}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.maxSizeLabel(maxFileSizeMb)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.maxDurationLabel}</span>
                </div>
              </div>
            ) : singleSelection ? (
              <div>
                <div className="relative overflow-hidden rounded-2xl bg-slate-950 aspect-video">
                  <video
                    src={singleSelection.previewUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="mt-5 flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-700" />
                      <p className="truncate text-base font-semibold text-slate-900">
                        {singleSelection.name}
                      </p>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-mono-tabular">
                      <span>
                        {t.durationLabel} {formatDuration(singleSelection.durationSec)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.sizeLabel} {formatBytes(singleSelection.sizeBytes)}
                      </span>
                      {singleSelection.width && singleSelection.height && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>
                            {singleSelection.width}×{singleSelection.height}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-50 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.addMoreVideosCta}</span>
                    </button>
                    <button
                      type="button"
                      onClick={openReplacePicker}
                      className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{t.reselectVideo}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={onProceedToProcess}
                    className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.enterDenoiseCta}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearSelections}
                    className="flex min-h-[48px] items-center justify-center rounded-2xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-700" />
                    <span className="text-sm font-semibold text-slate-900 font-mono-tabular">
                      {t.batchSelectedSummary(selections.length, formatBytes(totalBytes))}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.addMoreVideosCta}</span>
                    </button>
                    <button
                      type="button"
                      onClick={openFolderPicker}
                      className="hidden sm:inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>{t.chooseFolderCta}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onClearSelections}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.clearAllBtn}</span>
                    </button>
                  </div>
                </div>

                <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                  {selections.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-[#F8FAFC] px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100/80 text-xs font-semibold text-indigo-800 font-mono-tabular">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {item.name}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500 font-mono-tabular">
                            <span>{formatDuration(item.durationSec)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatBytes(item.sizeBytes)}</span>
                            {item.width && item.height && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {item.width}×{item.height}
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveSelection(item.id)}
                        aria-label={t.removeItemLabel}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={onProceedToProcess}
                    className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1E1B4B] via-[#312E81] to-[#4338CA] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/20 transition-transform duration-150 hover:opacity-95 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.startBatchCta(selections.length)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClearSelections}
                    className="flex min-h-[48px] items-center justify-center rounded-2xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 cursor-pointer whitespace-nowrap"
                  >
                    {t.cancelBtn}
                  </button>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700"
              >
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Feature Introduction */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 lg:hidden">
        <MobileFeatureCard
          icon={<AudioLines className="h-5 w-5 text-indigo-700" />}
          title={t.feature1Title}
          description={t.feature1Desc}
        />
        <MobileFeatureCard
          icon={<Sparkles className="h-5 w-5 text-indigo-700" />}
          title={t.feature2Title}
          description={t.feature2Desc}
        />
        <MobileFeatureCard
          icon={<Download className="h-5 w-5 text-indigo-700" />}
          title={t.feature3Title}
          description={t.feature3Desc}
        />
      </div>
    </div>
  );
}

function FeatureRow({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function MobileFeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-[0_8px_24px_-12px_rgba(30,27,75,0.08)]">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>
      </div>
    </div>
  );
}
