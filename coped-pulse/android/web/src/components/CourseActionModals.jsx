import React, { useEffect, useState } from 'react';
import { Star, X } from '@phosphor-icons/react';

export function RateCourseModal({
  course,
  isEnrolled,
  existingRating,
  onSubmit,
  onEnrollFirst,
  onClose,
}) {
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
      className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Rate Course"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] p-5 space-y-4"
        style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {existingRating ? 'Update your rating' : 'Rate this course'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mt-0.5">
              {course.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating dialog"
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {!isEnrolled ? (
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-3">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Enroll in this course first to submit a verified learner rating.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-display text-xs font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnrollFirst?.(course);
                }}
                className="flex-1 min-h-[44px] rounded-xl bg-[var(--accent-primary)] font-display text-xs font-semibold text-white"
              >
                View Course Intro
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Course star rating">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = rating >= value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value === 1 ? '' : 's'}`}
                      onClick={() => setRating(value)}
                      className="p-1.5 rounded-lg active:scale-95 transition-transform"
                    >
                      <Star
                        size={30}
                        weight={active ? 'fill' : 'regular'}
                        className={active ? 'text-[#D97706]' : 'text-[var(--border-strong)]'}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-semibold text-[var(--text-secondary)]">
                  {rating > 0 ? `${rating} out of 5` : 'Tap a star'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-course-review"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Write a short review (optional)
              </label>
              <textarea
                id="modal-course-review"
                rows={3}
                maxLength={500}
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="What helped you most in this course?"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
              />
              <p className="text-right text-[11px] text-[var(--text-muted)] tabular-nums">
                {review.length}/500
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rating < 1}
                className="min-h-[46px] rounded-xl bg-[var(--accent-primary)] font-display text-sm font-semibold text-white disabled:opacity-45 active:scale-[0.98] transition-transform"
              >
                {existingRating ? 'Update review' : 'Submit review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function UnenrollConfirmModal({ course, onConfirm, onClose }) {
  if (!course) return null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Unenroll"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] p-5 space-y-4"
        style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="space-y-1">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Unenroll from this course?
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            You will remove <span className="font-semibold text-[var(--text-primary)]">{course.title}</span> from My Courses. You can always enroll again later from Catalog.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-display text-sm font-semibold text-[var(--text-primary)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(course.id);
              onClose();
            }}
            className="min-h-[46px] rounded-xl bg-[var(--danger)] font-display text-sm font-semibold text-white active:scale-[0.98] transition-transform"
          >
            Unenroll
          </button>
        </div>
      </div>
    </div>
  );
}
