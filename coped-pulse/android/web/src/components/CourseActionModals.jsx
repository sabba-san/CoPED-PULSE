import React, { useEffect, useState } from 'react';
import { Star, Warning, X } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

export function RateCourseModal({
  course,
  isEnrolled,
  existingRating,
  onSubmit,
  onEnrollFirst,
  onClose,
}) {
  const { t } = useI18n();
  const [rating, setRating] = useState(existingRating?.rating || 0);
  const [review, setReview] = useState(existingRating?.review || '');

  useEffect(() => {
    setRating(existingRating?.rating || 0);
    setReview(existingRating?.review || '');
  }, [course?.id, existingRating]);

  if (!course) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (rating < 1) return;
    onSubmit(course.id, { rating, review: review.trim() });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#283044]/45 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={t('rate.title')}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl bg-[var(--bg-surface)] px-5 pt-3 flex flex-col gap-4"
        style={{
          paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 1.5rem))',
          boxShadow: 'var(--sheet-shadow)',
        }}
      >
        <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]/60 mx-auto" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex flex-col gap-0.5">
            <h2 className="font-display text-[18px] font-bold text-[var(--text-primary)]">
              {existingRating ? t('rate.updateTitle') : t('rate.title')}
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] truncate">
              {course.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] shrink-0"
          >
            <X size={17} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {!isEnrolled ? (
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 space-y-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              {t('rate.enrollFirst')}
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-xs font-semibold"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnrollFirst?.(course);
                }}
                className="flex-1 h-11 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
              >
                {t('rate.viewIntro')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-1.5 py-1">
              <div className="flex items-center justify-center gap-2" role="radiogroup" aria-label={t('rate.title')}>
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = rating >= value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value}★`}
                      onClick={() => setRating(value)}
                      className="p-1 active:scale-95 transition-transform"
                    >
                      <Star
                        size={32}
                        weight={active ? 'fill' : 'regular'}
                        className={active ? 'text-[#f59e0b]' : 'text-[var(--border-strong)]'}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                {rating > 0 ? t('rate.outOf5', { count: rating }) : t('rate.tapStar')}
              </span>
            </div>

            <textarea
              rows={3}
              maxLength={500}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder={t('rate.placeholder')}
              className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-strong)]/40 p-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)]"
            />

            <button
              type="submit"
              disabled={rating < 1}
              className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14px] font-semibold disabled:opacity-45"
            >
              {existingRating ? t('rate.update') : t('rate.submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function UnenrollConfirmModal({ course, onConfirm, onClose }) {
  const { t } = useI18n();
  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#283044]/45 flex items-center justify-center px-5"
      role="dialog"
      aria-modal="true"
      aria-label={t('unenroll.title')}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-[var(--bg-surface)] rounded-3xl p-5 shadow-2xl flex flex-col gap-4 text-center"
      >
        <div className="w-12 h-12 rounded-full bg-[var(--danger-tint)] text-[var(--danger)] flex items-center justify-center mx-auto">
          <Warning size={24} weight="fill" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[18px] font-bold text-[var(--text-primary)]">
            {t('unenroll.title')}
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            {t('unenroll.body', { course: course.title })}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="pressable h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium"
          >
            {t('unenroll.keep')}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(course.id);
              onClose();
            }}
            className="pressable h-11 rounded-xl bg-[var(--danger)] text-white font-display text-[13px] font-semibold"
          >
            {t('unenroll.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
