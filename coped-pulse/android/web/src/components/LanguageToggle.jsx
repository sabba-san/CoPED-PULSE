import React from 'react';
import { useI18n } from '../i18n/I18nContext';

export function LanguageToggle({ compact = false, onChangeNotice }) {
  const { lang, setLang } = useI18n();

  const handleSelect = (next) => {
    if (next === lang) return;
    setLang(next);
    onChangeNotice?.(next);
  };

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shrink-0 ${
        compact ? 'h-9' : 'h-10'
      }`}
    >
      {[
        { id: 'en', label: 'EN' },
        { id: 'ms', label: 'BM' },
      ].map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => handleSelect(opt.id)}
            className={`px-2.5 h-full rounded-[10px] font-mono text-[11px] font-bold tracking-wide transition-all ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] card-elevated'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
