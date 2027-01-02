import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle, Play } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

/** One checkpoint question, shown under the paused video. Practice only: nothing is saved. */
export function VideoQuestion({ question, onContinue }) {
  const { t } = useI18n();
  const [picked, setPicked] = useState(null);
  const panelRef = useRef(null);
  const isCorrect = picked === question.correctKey;

  useEffect(() => {
    const show = () => panelRef.current?.scrollIntoView({ block: 'nearest' });
    panelRef.current?.focus({ preventScroll: true });
    show();
    // Closing full screen puts the page back at the top.
    document.addEventListener('fullscreenchange', show);
    return () => document.removeEventListener('fullscreenchange', show);
  }, []);

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      aria-labelledby={`video-question-${question.id}`}
      data-testid="video-question"
      className="scroll-mb-24 px-4 pt-3 flex flex-col gap-2.5 focus:outline-none"
    >
      <p className="text-[11.5px] font-display font-semibold text-[var(--accent-text)]">{t('checkpoint.title')}</p>
      <p id={`video-question-${question.id}`} className="font-display text-[14.5px] font-semibold leading-snug text-[var(--text-primary)]">
        {question.question}
      </p>
      {question.options.map((option) => {
        const active = picked === option.key;
        return (
          <button
            key={option.key}
            type="button"
            data-option-key={option.key}
            aria-pressed={active}
            onClick={() => setPicked(option.key)}
            className={`pressable w-full min-h-[48px] p-3 rounded-xl flex items-center justify-between gap-2 text-left text-[13.5px] font-display text-[var(--text-primary)] ${
              !active
                ? 'bg-[var(--bg-subtle)] font-medium'
                : isCorrect
                ? 'bg-[var(--success-tint)] ring-2 ring-[var(--success)] font-semibold'
                : 'bg-[var(--danger-tint)] ring-2 ring-[var(--danger)] font-semibold'
            }`}
          >
            <span className="min-w-0 break-words">{option.key.toUpperCase()}. {option.text}</span>
            {active && isCorrect && <CheckCircle size={20} weight="fill" className="text-[var(--success)] shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
      <p role="status" className={`text-[13px] font-display font-semibold ${isCorrect ? 'text-[var(--success-text)]' : 'text-[var(--danger)]'}`}>
        {picked && t(isCorrect ? 'checkpoint.correct' : 'checkpoint.wrong')}
      </p>
      {picked && (
        <button
          type="button"
          data-action="continue-video"
          onClick={onContinue}
          className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-2"
        >
          <Play size={16} weight="fill" aria-hidden="true" />
          <span>{t('checkpoint.continue')}</span>
        </button>
      )}
    </section>
  );
}
