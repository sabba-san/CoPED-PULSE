import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Certificate,
  CheckCircle,
  Clock,
  GraduationCap,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { getPlanarTokens } from '../../components/PlanarCourseCard';
import { SubjectIcon } from '../../components/SubjectVisual';
import {
  COURSES,
  PATHWAY_CATEGORIES,
  PATHWAY_ROLES,
} from '../../data/curriculum';

export function CareerTab({
  isAuthenticated = false,
  enrolledIds = [],
  completedNodeIds = {},
  selectedPathwayId,
  viewMode = 'picker',
  onChangeViewMode,
  onSelectPathwayId,
  onEnrollTrack,
  onOpenCourseIntro,
}) {
  const activeRole = useMemo(
    () =>
      selectedPathwayId
        ? PATHWAY_ROLES.find((role) => role.id === selectedPathwayId) || null
        : null,
    [selectedPathwayId]
  );

  const includedCourses = useMemo(
    () =>
      activeRole
        ? activeRole.courseIds
            .map((id) => COURSES.find((c) => c.id === id))
            .filter(Boolean)
        : [],
    [activeRole]
  );

  const starterCourse = activeRole
    ? COURSES.find((c) => c.id === activeRole.starterCourseId) || includedCourses[0]
    : null;

  const allEnrolled =
    Boolean(activeRole) &&
    isAuthenticated &&
    activeRole.courseIds.length > 0 &&
    activeRole.courseIds.every((id) => enrolledIds.includes(id));

  const anyEnrolled =
    Boolean(activeRole) &&
    isAuthenticated &&
    activeRole.courseIds.some((id) => enrolledIds.includes(id));

  const completedCoursesCount = isAuthenticated
    ? includedCourses.filter((c) => {
        const done = completedNodeIds[c.id] || [];
        return done.length >= c.nodes.length;
      }).length
    : 0;

  const pct =
    includedCourses.length > 0
      ? Math.round((completedCoursesCount / includedCourses.length) * 100)
      : 0;

  /* Pathway Detail Screen */
  if (viewMode === 'detail' && activeRole) {
    const starterTokens = starterCourse
      ? getPlanarTokens(starterCourse.colorKey)
      : null;

    return (
      <div
        className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-5 bg-[var(--bg-canvas)]"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
      >
        {/* Frameless Back Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onChangeViewMode('picker')}
            className="pressable inline-flex items-center gap-2 min-h-[40px] pr-2 text-sm font-display font-bold text-[var(--text-primary)]"
          >
            <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            <span>Pathways</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode('picker')}
            className="pressable min-h-[36px] px-3 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-display font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5"
          >
            <SlidersHorizontal size={14} weight="bold" aria-hidden="true" />
            <span>Change goal</span>
          </button>
        </div>

        {/* Cobalt Role Overview Hero Card */}
        <section className="animate-card-rise hero-cobalt rounded-2xl p-4 text-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-display font-semibold text-white">
              <GraduationCap size={14} weight="duotone" aria-hidden="true" />
              <span>{activeRole.credentialLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-blue-100 tabular-nums shrink-0">
              <Clock size={14} aria-hidden="true" />
              <span>{activeRole.durationLabel}</span>
            </span>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold tracking-tight text-white leading-snug">
              {activeRole.title}
            </h1>
            <p className="text-[13px] text-blue-50 leading-relaxed">
              {activeRole.summary}
            </p>
          </div>

          {anyEnrolled && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-blue-100 font-medium">Pathway progress</span>
                <span className="font-mono font-bold text-white">
                  {completedCoursesCount} of {includedCourses.length}{' '}
                  {includedCourses.length === 1 ? 'course' : 'courses'}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                <div
                  className="h-full rounded-full bg-white transition-all duration-300"
                  style={{ width: `${Math.max(pct, 6)}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => onEnrollTrack(activeRole.courseIds)}
            className="pressable w-full min-h-[44px] rounded-xl bg-white text-[#1D4ED8] font-display text-sm font-bold flex items-center justify-center gap-2"
          >
            {allEnrolled ? (
              <>
                <CheckCircle
                  size={17}
                  weight="fill"
                  className="text-[#059669]"
                  aria-hidden="true"
                />
                <span>Open in My Courses</span>
              </>
            ) : (
              <>
                <Certificate size={17} weight="duotone" aria-hidden="true" />
                <span>
                  {isAuthenticated ? 'Enroll in Pathway' : 'Sign in to Enroll'}
                </span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </>
            )}
          </button>
        </section>

        {/* Recommended First Course */}
        {starterCourse && starterTokens && (
          <section className="space-y-2.5">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Recommended first course
            </h2>
            <button
              type="button"
              onClick={() => onOpenCourseIntro(starterCourse.id)}
              className="pressable w-full rounded-2xl p-4 flex items-center justify-between gap-3 text-left"
              style={{
                backgroundColor: starterTokens.bg,
                border: `1px solid ${starterTokens.border}`,
                borderLeft: `4px solid ${starterTokens.accent}`,
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: starterTokens.accent }}
                >
                  <SubjectIcon subjectKey={starterCourse.subjectKey} size={22} weight="bold" />
                </span>
                <div className="min-w-0">
                  <p
                    className="text-[11px] font-display font-semibold"
                    style={{ color: starterTokens.text }}
                  >
                    Start here · {starterCourse.institution}
                  </p>
                  <p
                    className="font-display text-sm font-bold leading-snug line-clamp-2 mt-0.5"
                    style={{ color: starterTokens.title }}
                  >
                    {starterCourse.title}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {starterCourse.courseCode} · {starterCourse.duration}
                  </p>
                </div>
              </div>
              <ArrowRight
                size={17}
                weight="bold"
                style={{ color: starterTokens.accent }}
                className="shrink-0"
                aria-hidden="true"
              />
            </button>
          </section>
        )}

        {/* Full Structured Curriculum */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Suggested courses ({includedCourses.length})
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Tap a course to preview
            </span>
          </div>

          <div className="space-y-3">
            {includedCourses.map((course, idx) => {
              const t = getPlanarTokens(course.colorKey);
              const isCourseEnrolled = isAuthenticated && enrolledIds.includes(course.id);
              const isDone =
                isAuthenticated &&
                (completedNodeIds[course.id] || []).length >= course.nodes.length;

              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onOpenCourseIntro(course.id)}
                  className="pressable w-full p-4 rounded-2xl flex items-center justify-between gap-3 text-left"
                  style={{
                    backgroundColor: t.bg,
                    border: `1px solid ${t.border}`,
                    borderLeft: `4px solid ${t.accent}`,
                  }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 text-white"
                      style={{ backgroundColor: t.accent }}
                    >
                      <SubjectIcon subjectKey={course.subjectKey} size={20} weight="bold" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                          Course {idx + 1}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">·</span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {course.duration}
                        </span>
                        {isCourseEnrolled && (
                          <span className="px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] border border-[var(--success-border)] text-[10px] font-display font-semibold">
                            Enrolled
                          </span>
                        )}
                      </div>
                      <p
                        className="font-display text-sm font-bold leading-snug line-clamp-2 mt-0.5"
                        style={{ color: t.title }}
                      >
                        {course.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                        {course.institution} ·{' '}
                        {course.billingType === 'free' ? 'Free' : `RM ${course.price}`}
                      </p>
                    </div>
                  </div>

                  {isDone ? (
                    <CheckCircle
                      size={20}
                      weight="fill"
                      className="text-[var(--success)] shrink-0"
                    />
                  ) : (
                    <ArrowRight
                      size={16}
                      weight="bold"
                      style={{ color: t.accent }}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  /* Picker View — Coursera Career Top Style (Frameless Wordmark + Multi-Chip Rows) */
  return (
    <div className="h-full relative bg-[var(--bg-canvas)] overflow-hidden">
      {/* Subtle Coursera-style topographic contour lines in top-right background */}
      <svg
        className="pointer-events-none absolute -top-6 -right-8 w-64 h-64 text-[var(--text-primary)] opacity-[0.055]"
        viewBox="0 0 260 260"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M90 -20 C 130 45, 210 65, 280 50"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M62 -10 C 115 72, 205 98, 285 84"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M35 8 C 98 102, 198 134, 290 122"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M12 32 C 82 132, 192 170, 295 162"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>

      <div
        className={`relative z-10 h-full overflow-y-auto scroll-contain no-scrollbar px-4 space-y-6 ${
          activeRole ? 'pb-64' : 'pb-28'
        }`}
        style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
      >
        {/* Coursera-Style Frameless Top Identity + Prompt */}
        <header className="space-y-3.5">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
              CoPED PULSE
            </span>
            <span className="font-display text-[13px] font-semibold text-[var(--text-secondary)] leading-none">
              Pathways
            </span>
          </div>

          <div className="space-y-2 pt-0.5">
            <h1 className="font-display text-[22px] font-bold tracking-tight text-[var(--text-primary)] leading-[1.24]">
              What role or study goal interests you?
            </h1>
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] max-w-[36ch]">
              Pick one below, and we&apos;ll suggest a learning path to get you started. (You can update this at any time.)
            </p>
          </div>
        </header>

        {/* Grouped Interest Role Chips (Compact 2-per-row wrapping like Coursera) */}
        <section className="space-y-5" aria-label="Role and study goal options">
          {PATHWAY_CATEGORIES.map((category) => {
            const roles = PATHWAY_ROLES.filter((r) => r.categoryId === category.id);
            return (
              <div key={category.id} className="space-y-2.5">
                <h2 className="font-display text-[13px] font-bold text-[var(--text-primary)]">
                  {category.label}{' '}
                  <span className="font-medium text-[var(--text-muted)] tabular-nums">
                    ({roles.length})
                  </span>
                </h2>

                <div className="flex flex-wrap gap-2">
                  {roles.map((role) => {
                    const selected = activeRole?.id === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectPathwayId(selected ? null : role.id)}
                        className={`pressable min-h-[40px] px-3.5 py-2 rounded-lg border text-left font-display text-[12.5px] font-semibold ${
                          selected
                            ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover-lift'
                        }`}
                      >
                        {role.chipLabel || role.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Pinned Cobalt Active Pathway Preview Card */}
      {activeRole && (
        <div
          className="fixed left-1/2 -translate-x-1/2 z-20 w-full max-w-[430px] px-4 pointer-events-none"
          style={{
            bottom: 'calc(4.75rem + env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div
            role="button"
            tabIndex={0}
            aria-label={`Explore ${activeRole.title} pathway`}
            onClick={() => onChangeViewMode('detail')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onChangeViewMode('detail');
              }
            }}
            className="animate-card-rise pressable pointer-events-auto hero-cobalt relative rounded-2xl p-4 text-white cursor-pointer overflow-hidden"
          >
            <div className="flex justify-between items-start gap-3 mb-2">
              <h3 className="font-display text-[15.5px] font-bold tracking-tight text-white leading-snug">
                {activeRole.title}
              </h3>
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0"
              >
                <ArrowRight size={17} weight="bold" />
              </span>
            </div>

            <p className="text-[12.5px] leading-relaxed text-blue-50 line-clamp-2 mb-3">
              {activeRole.summary}
            </p>

            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-[11.5px] font-medium text-blue-100 pt-2.5 border-t border-white/15 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <BookOpen size={13} weight="bold" aria-hidden="true" />
                <span>
                  {activeRole.courseIds.length}{' '}
                  {activeRole.courseIds.length === 1 ? 'course' : 'courses'}
                </span>
              </span>
              <span className="opacity-45">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock size={13} weight="bold" aria-hidden="true" />
                <span>{activeRole.durationLabel}</span>
              </span>
              <span className="opacity-45">·</span>
              <span className="font-display font-semibold text-white">
                {activeRole.credentialLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
