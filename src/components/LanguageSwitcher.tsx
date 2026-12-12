import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGES, type LangCode } from '../i18n';

interface LanguageSwitcherProps {
  value: LangCode;
  onChange: (lang: LangCode) => void;
}

export function LanguageSwitcher({ value, onChange }: LanguageSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const current = LANGUAGES.find((l) => l.code === value) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-600 cursor-pointer whitespace-nowrap sm:px-3 sm:text-sm"
      >
        <Globe className="h-4 w-4 shrink-0 text-indigo-700" />
        <span className="sm:hidden">{current.shortLabel}</span>
        <span className="hidden sm:inline">{current.nativeLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select language"
          className="absolute right-0 mt-2 w-44 origin-top-right rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_14px_36px_-10px_rgba(30,27,75,0.18)] z-50"
        >
          {LANGUAGES.map((lang) => {
            const active = lang.code === value;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(lang.code);
                  setOpen(false);
                }}
                className={`flex min-h-[40px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-50 font-semibold text-indigo-800'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{lang.nativeLabel}</span>
                {active && <Check className="h-4 w-4 shrink-0 text-indigo-700" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
