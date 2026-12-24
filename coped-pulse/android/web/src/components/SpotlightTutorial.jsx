import React from 'react';
import { X } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

export function SpotlightTutorial({ active, kids = false, onNext, onSkip }) {
  const { t } = useI18n();
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#283044]/60 flex items-center justify-center px-5"
      role="dialog"
      aria-modal="true"
      aria-label={t('lesson.guideBadge')}
      onClick={onSkip}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[var(--bg-surface)] rounded-2xl p-5 shadow-2xl flex flex-col gap-4 animate-card-rise"
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)]">
            {t(kids ? 'lesson.guideKidsTitle' : 'lesson.guideTitle')}
          </h3>
          <button
            type="button"
            onClick={onSkip}
            aria-label={t('common.close')}
            className="w-11 h-11 -m-1.5 shrink-0 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)]"
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {t(kids ? 'lesson.guideKidsBody' : 'lesson.guideBody')}
        </p>

        <button
          type="button"
          onClick={onNext || onSkip}
          className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold"
        >
          {t('lesson.guideCta')}
        </button>
      </div>
    </div>
  );
}
