import React, { useState } from 'react';
import {
  BookmarkSimple,
  DotsThree,
  ShareNetwork,
  SignOut,
  Star,
} from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet';
import { useI18n } from '../i18n/I18nContext';

export function CourseActionsMenu({
  course,
  isEnrolled = false,
  isSaved = false,
  onToggleSave,
  onRate,
  onShare,
  onUnenroll,
  compact = false,
}) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  const runAction = (fn) => (event) => {
    event.stopPropagation();
    setIsOpen(false);
    fn?.(course);
  };

  return (
    <>
      <button
        type="button"
        aria-label={`${t('actions.title')} · ${course.title}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen(true);
        }}
        className={`pressable inline-flex shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)]/80 border border-[var(--border-hairline)]/80 text-[var(--text-secondary)] ${
          compact ? 'w-8 h-8' : 'w-10 h-10'
        }`}
      >
        <DotsThree size={20} weight="bold" aria-hidden="true" />
      </button>

      <BottomSheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={course.title}
        ariaLabel={t('actions.title')}
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={runAction(onRate)}
            className="pressable w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center gap-3 text-left"
          >
            <Star size={19} weight="duotone" className="text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
              {t('actions.rate')}
            </span>
          </button>

          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
                onToggleSave(course.id);
              }}
              className="pressable w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center gap-3 text-left"
            >
              <BookmarkSimple
                size={19}
                weight={isSaved ? 'fill' : 'regular'}
                className="text-[var(--accent-primary)] shrink-0"
                aria-hidden="true"
              />
              <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                {isSaved ? t('actions.unsave') : t('actions.save')}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={runAction(onShare)}
            className="pressable w-full p-3.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center gap-3 text-left"
          >
            <ShareNetwork size={19} weight="duotone" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
              {t('actions.share')}
            </span>
          </button>

          {isEnrolled && (
            <button
              type="button"
              onClick={runAction(onUnenroll)}
              className="pressable w-full p-3.5 rounded-xl bg-[var(--danger-tint)]/60 hover:bg-[var(--danger-tint)] flex items-center gap-3 text-left"
            >
              <SignOut size={19} weight="bold" className="text-[var(--danger)] shrink-0" aria-hidden="true" />
              <span className="text-[13.5px] font-display font-semibold text-[var(--danger)]">
                {t('actions.unenroll')}
              </span>
            </button>
          )}
        </div>
      </BottomSheet>
    </>
  );
}
