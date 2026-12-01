import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Certificate,
  CheckCircle,
  Clock,
  GraduationCap,
  Star,
  X,
} from '@phosphor-icons/react';
import { CourseActionsMenu } from '../components/CourseActionsMenu';
import { getPlanarTokens } from '../components/PlanarCourseCard';
import { SubjectIcon } from '../components/SubjectVisual';
import { getCourseRatingStats } from './tabs/DiscoverTab';

const INTRO_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'outcomes', label: 'Outcomes' },
  { id: 'modules', label: 'Modules' },
  { id: 'reviews', label: 'Reviews' },
];

export function CourseIntroductionScreen({
  course,
  isAuthenticated = false,
  isEnrolled,
  progressPct = 0,
  userRating,
  onBack,
  onEnroll,
  onEnterCourse,
  onSubmitRating,
  onRateModal,
  onShare,
  onUnenroll,
}) {
  const [activeSection, setActiveSection] = useState('about');
  const [showCommercialConfirm, setShowCommercialConfirm] = useState(false);
  const [inlineRating, setInlineRating] = useState(userRating?.rating || 0);
  const [inlineReview, setInlineReview] = useState(userRating?.review || '');
  const [reviewSavedNotice, setReviewSavedNotice] = useState(false);

  if (!course) return null;

  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const stats = getCourseRatingStats(course, userRating);
  const t = getPlanarTokens(course.colorKey);

  const handleEnrollClick = () => {
    if (!isAuthenticated) {
      onEnroll(course.id);
      return;
    }
    if (isCommercial) {
      setShowCommercialConfirm(true);
      return;
    }
    onEnroll(course.id);
  };

  const handleInlineReviewSubmit = (e) => {
    e.preventDefault();
    if (inlineRating < 1) return;
    onSubmitRating(course.id, { rating: inlineRating, review: inlineReview.trim() });
    setReviewSavedNotice(true);
    setTimeout(() => setReviewSavedNotice(false), 2400);
  };

  const primaryCtaLabel = isEnrolled
    ? progressPct >= 100
      ? 'Review Course'
      : progressPct > 0
      ? 'Resume Course'
      : 'Begin Course'
    : 'Enroll in Course';

  return (
    <div className="fixed inset-0 z-40 max-w-[460px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header
        className="px-4 pb-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 shrink-0"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[40px] pr-2 text-sm font-display font-semibold text-[var(--text-primary)] active:opacity-70"
        >
          <ArrowLeft size={18} weight="bold" />
          <span>Back</span>
        </button>

        <CourseActionsMenu
          course={course}
          isEnrolled={isEnrolled}
          onRate={onRateModal}
          onShare={onShare}
          onUnenroll={onUnenroll}
          compact
        />
      </header>

      {/* Scrollable Course Intro Body */}
      <div className="flex-1 overflow-y-auto scroll-contain no-scrollbar">
        {/* Course Identity Header (Theme-Aware Planar Surface) */}
        <section
          className="px-4 py-5 border-b space-y-3"
          style={{
            backgroundColor: t.bg,
            borderColor: t.border,
            borderLeft: `4px solid ${t.accent}`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                style={{ backgroundColor: t.accent }}
              >
                <SubjectIcon subjectKey={course.subjectKey} size={22} weight="bold" />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: t.pillBg,
                    border: `1px solid ${t.pillBorder}`,
                    color: t.text,
                  }}
                >
                  {course.courseCode || course.academicYear}
                </span>
                {isEnrolled && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--success-tint)] border border-[var(--success-border)] text-[11px] font-display font-semibold text-[var(--success-text)]">
                    <CheckCircle size={12} weight="fill" />
                    Enrolled
                  </span>
                )}
              </div>
            </div>
          </div>

          <h1
            className="font-display text-xl font-bold leading-snug"
            style={{ color: t.title }}
          >
            {course.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
            <span>
              Instructor: <strong className="text-[var(--text-primary)]">{course.instructor}</strong>
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Star size={14} weight="fill" className="text-[#D97706]" />
              <strong className="text-[var(--text-primary)]">
                {stats.count > 0 ? stats.average.toFixed(1) : 'New'}
              </strong>
              <span>({stats.count} {stats.count === 1 ? 'review' : 'reviews'})</span>
            </span>
          </div>

          {course.metaPills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {course.metaPills.map((pill) => (
                <span
                  key={pill}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
                  style={{
                    backgroundColor: t.pillBg,
                    color: t.text,
                    border: `1px solid ${t.pillBorder}`,
                  }}
                >
                  {pill}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Sticky 4-Tab Bar (matching website Introduction.jsx) */}
        <nav
          aria-label="Course introduction sections"
          className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] px-4"
        >
          <div className="grid grid-cols-4 gap-1">
            {INTRO_SECTIONS.map((section) => {
              const active = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveSection(section.id)}
                  className={`min-h-[44px] border-b-2 text-xs font-display font-semibold transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'border-transparent text-[var(--text-muted)]'
                  }`}
                >
                  {section.label}
                  {section.id === 'reviews' && stats.count > 0 && (
                    <span className="ml-1 text-[11px] opacity-80">({stats.count})</span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Active Section Content */}
        <div className="px-4 py-5 space-y-5 pb-8">
          {activeSection === 'about' && (
            <div className="space-y-5">
              <section className="space-y-1.5">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  About this course
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {course.shortDesc}
                </p>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  What you&apos;ll learn
                </h2>
                <ul className="space-y-2">
                  {(course.outcomes || []).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 text-sm text-[var(--text-secondary)] leading-relaxed"
                    >
                      <CheckCircle
                        size={18}
                        weight="fill"
                        className="text-[var(--success)] shrink-0 mt-0.5"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="space-y-2.5">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Details to know
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 space-y-1">
                    <GraduationCap size={18} className="text-[var(--accent-primary)]" />
                    <p className="font-display text-xs font-bold text-[var(--text-primary)]">
                      Passing standard
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      100% on final assessment
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 space-y-1">
                    <BookOpen size={18} className="text-[var(--accent-primary)]" />
                    <p className="font-display text-xs font-bold text-[var(--text-primary)]">
                      Curriculum
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {(course.syllabusModules || []).length} modules · {course.duration}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 flex items-start gap-3">
                    <Certificate size={20} weight="duotone" className="text-[var(--success)] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-display text-xs font-bold text-[var(--text-primary)]">
                        Shareable Certificate
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {course.certTitle || 'Official UUM CoPED Certificate of Completion'}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeSection === 'outcomes' && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Learning outcomes
              </h2>
              <div className="space-y-2.5">
                {(course.syllabusModules || []).map((mod) => (
                  <div
                    key={mod.id}
                    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 flex items-start gap-3"
                  >
                    <CheckCircle
                      size={18}
                      weight="fill"
                      className="text-[var(--success)] shrink-0 mt-0.5"
                    />
                    <div className="space-y-1">
                      <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeSection === 'modules' && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Course contents
                </h2>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {(course.syllabusModules || []).length} modules
                </span>
              </div>
              <ol className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden">
                {(course.syllabusModules || []).map((mod, idx) => (
                  <li key={mod.id} className="p-4 flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] font-display text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {mod.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">{mod.desc}</p>
                      <p className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-2 pt-0.5">
                        <span>{mod.lessons} lessons</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {mod.duration}
                        </span>
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {activeSection === 'reviews' && (
            <section className="space-y-4">
              {/* Rating Summary Card */}
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 flex items-center gap-5">
                <div className="text-center shrink-0">
                  <p className="font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                    {stats.count > 0 ? stats.average.toFixed(1) : '-'}
                  </p>
                  <div className="flex items-center justify-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        weight={s <= Math.round(stats.average) ? 'fill' : 'regular'}
                        className={
                          s <= Math.round(stats.average)
                            ? 'text-[#D97706]'
                            : 'text-[var(--border-strong)]'
                        }
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                <div className="flex-1 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((starNum) => {
                    const c = stats.reviews.filter((r) => Math.round(r.rating) === starNum).length;
                    const w = stats.count ? (c / stats.count) * 100 : 0;
                    return (
                      <div key={starNum} className="flex items-center gap-2 text-[11px] tabular-nums">
                        <span className="w-8 text-[var(--text-secondary)]">{starNum}★</span>
                        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--accent-primary)]"
                            style={{ width: `${w}%` }}
                          />
                        </div>
                        <span className="w-4 text-right text-[var(--text-muted)]">{c}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Inline Review Form (when enrolled) */}
              {isEnrolled ? (
                <form
                  onSubmit={handleInlineReviewSubmit}
                  className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3"
                >
                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {userRating ? 'Update your review' : 'Share your experience'}
                  </h3>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setInlineRating(s)}
                        aria-label={`${s} star${s === 1 ? '' : 's'}`}
                        className="p-1"
                      >
                        <Star
                          size={24}
                          weight={inlineRating >= s ? 'fill' : 'regular'}
                          className={
                            inlineRating >= s ? 'text-[#D97706]' : 'text-[var(--border-strong)]'
                          }
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={inlineReview}
                    onChange={(e) => setInlineReview(e.target.value)}
                    placeholder="What did you like about this course?"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  {reviewSavedNotice && (
                    <p className="text-xs font-semibold text-[var(--success-text)]">
                      Review saved.
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={inlineRating < 1}
                    className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold disabled:opacity-45"
                  >
                    {userRating ? 'Update review' : 'Submit review'}
                  </button>
                </form>
              ) : (
                <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 text-xs text-[var(--text-secondary)]">
                  Enroll in this course to leave a star rating and review.
                </div>
              )}

              {/* Reviews List */}
              <div className="space-y-2.5">
                {stats.reviews.map((rev, idx) => (
                  <article
                    key={`${rev.author}-${idx}`}
                    className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-[var(--text-primary)]">
                        {rev.author}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          weight={s <= rev.rating ? 'fill' : 'regular'}
                          className={
                            s <= rev.rating ? 'text-[#D97706]' : 'text-[var(--border-strong)]'
                          }
                        />
                      ))}
                    </div>
                    {rev.review && (
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {rev.review}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Sticky Bottom Enroll / Resume Bar (matching website Introduction.jsx footer) */}
      <footer
        className="px-4 pt-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] flex items-center justify-between gap-4 shrink-0"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
      >
        <div>
          <p className="text-[11px] font-medium text-[var(--text-muted)]">Course fee</p>
          <p className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
            {isCommercial ? `RM ${Number(course.price).toFixed(2)}` : 'Free'}
          </p>
        </div>

        <button
          type="button"
          onClick={isEnrolled ? () => onEnterCourse(course.id) : handleEnrollClick}
          className={`flex-1 max-w-[240px] min-h-[48px] px-5 rounded-xl font-display text-sm font-semibold text-white inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform ${
            isEnrolled
              ? 'bg-[var(--success)]'
              : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]'
          }`}
        >
          <span>{primaryCtaLabel}</span>
          <ArrowRight size={16} weight="bold" />
        </button>
      </footer>

      {/* Paid Course Enrollment Confirmation Modal */}
      {showCommercialConfirm && isCommercial && (
        <div
          className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enrollment Confirmation"
        >
          <div
            className="w-full rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border-t sm:border border-[var(--border-hairline)] p-5 space-y-4"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-display font-semibold text-[var(--success)]">
                  Enrollment Confirmation
                </p>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)] mt-0.5">
                  {course.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCommercialConfirm(false)}
                className="w-8 h-8 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center"
              >
                <X size={15} weight="bold" />
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] text-sm">
              <div className="p-3 flex justify-between">
                <span className="text-[var(--text-secondary)]">Plan</span>
                <span className="font-display font-semibold text-[var(--text-primary)]">
                  One-time access
                </span>
              </div>
              <div className="p-3 flex justify-between bg-[var(--warm-tint)]">
                <span className="text-[var(--warm-text)] font-medium">Course fee</span>
                <span className="font-display font-bold text-[var(--warm-text)] tabular-nums">
                  RM {Number(course.price).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowCommercialConfirm(false)}
                className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCommercialConfirm(false);
                  onEnroll(course.id);
                }}
                className="min-h-[46px] rounded-xl bg-[var(--success)] text-white font-display text-sm font-semibold"
              >
                Confirm Enrollment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
