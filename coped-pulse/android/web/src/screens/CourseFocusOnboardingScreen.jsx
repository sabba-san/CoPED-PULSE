import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  GraduationCap,
} from '@phosphor-icons/react';
import { BrandMark } from '../components/BrandMark';
import { SubjectIcon } from '../components/SubjectVisual';
import { COURSES } from '../data/curriculum';

const COURSE_GROUPS = [
  {
    id: 'school',
    title: 'School & Exam Mastery (KSSM / KSSR)',
    Icon: BookOpen,
  },
  {
    id: 'career',
    title: 'Career & University Certificates',
    Icon: GraduationCap,
  },
];

export function CourseFocusOnboardingScreen({
  learnerName = '',
  initialSelectedIds = [],
  onComplete,
  onSkip,
}) {
  const [selectedIds, setSelectedIds] = useState(() =>
    Array.from(
      new Set(
        (initialSelectedIds || []).filter((id) =>
          COURSES.some((course) => course.id === id)
        )
      )
    )
  );

  const groupedCourses = useMemo(
    () =>
      COURSE_GROUPS.map((group) => ({
        ...group,
        courses: COURSES.filter((course) => course.audience === group.id),
      })),
    []
  );

  const toggleCourse = (courseId) => {
    setSelectedIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const firstName = learnerName.trim().split(' ')[0];

  return (
    <div
      className="fixed inset-0 z-[65] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Choose courses to focus on"
    >
      {/* Compact Header with Skip */}
      <header
        className="px-4 pb-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandMark size="sm" />
          <span className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
            Personalize CoPED PULSE
          </span>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="min-h-[38px] px-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-display font-semibold text-[var(--text-secondary)] active:scale-[0.97] transition-transform shrink-0"
        >
          Skip for now
        </button>
      </header>

      {/* Scrollable Multi-Select Course List */}
      <div className="flex-1 min-h-0 overflow-y-auto scroll-contain no-scrollbar px-4 pt-5 pb-6 space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            {firstName
              ? `Hi ${firstName}, which courses do you want to focus on?`
              : 'Which courses do you want to focus on?'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Pick one or more to add straight to My Courses. You can add or change courses anytime.
          </p>
        </div>

        <div className="space-y-5">
          {groupedCourses.map(({ id, title, Icon, courses }) => (
            <section key={id} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Icon
                  size={16}
                  weight="duotone"
                  className="text-[var(--accent-primary)] shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {title}
                </h2>
              </div>

              <div className="space-y-2.5">
                {courses.map((course) => {
                  const selected = selectedIds.includes(course.id);
                  const isCommercial =
                    course.billingType !== 'free' && Number(course.price || 0) > 0;

                  return (
                    <button
                      key={course.id}
                      type="button"
                      role="checkbox"
                      aria-checked={selected}
                      onClick={() => toggleCourse(course.id)}
                      className={`w-full min-h-[64px] p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] ${
                        selected
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: course.surfaceTint,
                            borderColor: course.borderTint,
                            color: course.solidColor,
                          }}
                        >
                          <SubjectIcon subjectKey={course.subjectKey} size={20} />
                        </span>

                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[var(--text-primary)] leading-snug line-clamp-2">
                            {course.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)] mt-1 tabular-nums">
                            <span>{course.level}</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} aria-hidden="true" />
                              {course.duration}
                            </span>
                            <span>·</span>
                            <span className="font-semibold text-[var(--text-secondary)]">
                              {isCommercial ? `RM ${course.price}` : 'Free'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-strong)]'
                        }`}
                      >
                        {selected && <Check size={14} weight="bold" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Pinned Bottom Action Bar */}
      <footer
        className="px-4 pt-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] space-y-2 shrink-0"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
      >
        <button
          type="button"
          disabled={selectedIds.length === 0}
          onClick={() => onComplete(selectedIds)}
          className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-45"
        >
          <span>
            {selectedIds.length > 0
              ? `Start with ${selectedIds.length} ${
                  selectedIds.length === 1 ? 'course' : 'courses'
                }`
              : 'Select at least 1 course'}
          </span>
          {selectedIds.length > 0 && <ArrowRight size={16} weight="bold" aria-hidden="true" />}
        </button>

        {selectedIds.length === 0 && (
          <button
            type="button"
            onClick={onSkip}
            className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-display font-semibold text-[var(--text-secondary)] active:scale-[0.98] transition-transform"
          >
            Skip for now, explore catalog first
          </button>
        )}
      </footer>
    </div>
  );
}
