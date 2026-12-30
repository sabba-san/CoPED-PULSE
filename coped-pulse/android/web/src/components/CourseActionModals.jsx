import React, { useEffect, useRef, useState } from 'react';
import { Star, Warning } from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet';
import { useI18n } from '../i18n/I18nContext';

export function RateCourseModal({ onSubmit, onEnrollFirst, onClose, ...current }) {
  const { t } = useI18n();
  // Keep the last course on screen while the sheet slides away.
  const shown = useRef(current);
  if (current.course) shown.current = current;
  const { course, isEnrolled, existingRating } = shown.current;
  const [rating, setRating] = useState(existingRating?.rating || 0);
  const [review, setReview] = useState(existingRating?.review || '');

  const isOpen = Boolean(current.course);
  useEffect(() => {
    if (!isOpen) return;
    setRating(existingRating?.rating || 0);
    setReview(existingRating?.review || '');
  }, [isOpen, course?.id, existingRating]);

  if (!course) return null;

  const handleSave = (e) => {
    e.preventDefault();
    if (rating < 1) return;
    onSubmit(course.id, { rating, review: review.trim() });
    onClose();
  };

  return (
    <BottomSheet
      open={isOpen}
      onClose={onClose}
      title={existingRating ? t('rate.updateTitle') : t('rate.title')}
    >
      <div className="flex flex-col gap-4">
        <p className="text-[13px] text-[var(--text-secondary)] truncate">{course.title}</p>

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
    </BottomSheet>
  );
}

export function UnenrollConfirmModal({ course, payment = null, onConfirm, onClose }) {
  const { t } = useI18n();
  if (!course) return null;

  const isPaidCourse = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const bodyKey = payment ? 'unenroll.bodyPaid' : isPaidCourse ? 'unenroll.bodyUnpaid' : 'unenroll.body';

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
        className="w-full max-w-sm bg-[var(--bg-surface)] rounded-3xl p-5 shadow-2xl flex flex-col gap-4 text-center animate-card-rise"
      >
        <div className="w-12 h-12 rounded-full bg-[var(--danger-tint)] text-[var(--danger)] flex items-center justify-center mx-auto">
          <Warning size={24} weight="fill" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[18px] font-bold text-[var(--text-primary)]">
            {t('unenroll.title')}
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
            {t(bodyKey, { course: course.title, price: payment?.amount ?? course.price })}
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
