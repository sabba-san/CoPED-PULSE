import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Flame,
  SealCheck,
  Star,
} from '@phosphor-icons/react';
import { CatalogPlanarCard } from '../../components/PlanarCourseCard';
import { CATALOG_FILTERS, COURSES } from '../../data/curriculum';

export function getCourseRatingStats(course, userRating) {
  const all = [...(course.baseReviews || [])];
  if (userRating?.rating > 0) {
    all.unshift({
      author: 'You',
      rating: userRating.rating,
      review: userRating.review || '',
      date: userRating.updatedAt || new Date().toISOString().slice(0, 10),
      isMine: true,
    });
  }
  const count = all.length;
  const average = count
    ? all.reduce((sum, item) => sum + Number(item.rating || 0), 0) / count
    : 0;
  return { count, average, reviews: all };
}

export function DiscoverTab({
  isAuthenticated = false,
  streak = 0,
  xp = 0,
  enrolledIds = [],
  completedNodeIds = {},
  courseRatings = {},
  onOpenCourseIntro,
  onResumeCourse,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
}) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [showAllCourses, setShowAllCourses] = useState(false);

  const visibleFilters = useMemo(
    () =>
      isAuthenticated
        ? CATALOG_FILTERS
        : CATALOG_FILTERS.filter((filter) => filter.id !== 'enrolled'),
    [isAuthenticated]
  );

  const effectiveFilter = visibleFilters.some((f) => f.id === activeFilter)
    ? activeFilter
    : 'all';

  const spotlightCourse = useMemo(
    () => COURSES.find((c) => c.isSpotlight) || COURSES[0],
    []
  );

  const filteredCourses = useMemo(() => {
    return COURSES.filter((course) => {
      const enrolled = enrolledIds.includes(course.id);
      if (effectiveFilter === 'enrolled' && !enrolled) return false;
      if (effectiveFilter === 'school' && course.audience !== 'school') return false;
      if (effectiveFilter === 'career' && course.audience !== 'career') return false;
      if (effectiveFilter === 'professional') {
        return course.audience === 'career' && course.billingType !== 'free';
      }
      if (effectiveFilter === 'free' && Number(course.price || 0) > 0) return false;
      return true;
    });
  }, [enrolledIds, effectiveFilter]);

  const showSpotlight = effectiveFilter === 'all' && Boolean(spotlightCourse);

  const listCourses = useMemo(() => {
    if (showSpotlight && spotlightCourse) {
      return filteredCourses.filter((c) => c.id !== spotlightCourse.id);
    }
    return filteredCourses;
  }, [filteredCourses, showSpotlight, spotlightCourse]);

  const INITIAL_VISIBLE_COUNT = 4;
  const visibleListCourses =
    effectiveFilter === 'all' && !showAllCourses
      ? listCourses.slice(0, INITIAL_VISIBLE_COUNT)
      : listCourses;
  const hiddenCount = Math.max(0, listCourses.length - visibleListCourses.length);

  const spotlightStats = spotlightCourse
    ? getCourseRatingStats(spotlightCourse, courseRatings[spotlightCourse.id])
    : { average: 4.9, count: 3 };
  const isSpotlightEnrolled = spotlightCourse
    ? enrolledIds.includes(spotlightCourse.id)
    : false;

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-4 bg-[var(--bg-canvas)]"
      style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
    >
      {/* 1. Frameless Canvas Header & Vitality Pills */}
      <header className="flex items-center justify-between gap-2 flex-wrap">
        <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
          Catalog
        </h1>

        <div className="flex items-center gap-1.5 shrink-0">
          {isAuthenticated ? (
            <>
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-display font-semibold tabular-nums"
                style={{
                  backgroundColor: 'var(--streak-bg)',
                  color: 'var(--streak-text)',
                  border: '1px solid var(--streak-border)',
                }}
              >
                <Flame
                  size={13}
                  weight="fill"
                  style={{ color: 'var(--streak-icon)' }}
                  aria-hidden="true"
                />
                <span>{streak}d streak</span>
              </div>

              <div
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-xs font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--xp-bg)',
                  color: 'var(--xp-text)',
                  border: '1px solid var(--xp-border)',
                }}
              >
                <span>{xp}</span>
                <span className="text-[10.5px] font-medium opacity-85">XP</span>
              </div>
            </>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-display font-semibold tabular-nums bg-[var(--accent-tint)] text-[var(--accent-text)] border border-[var(--accent-tint-border)]">
              <BookOpenText size={14} weight="duotone" aria-hidden="true" />
              <span>{COURSES.length} Courses</span>
            </div>
          )}
        </div>
      </header>

        {/* 2. Horizontally Scrollable Filter Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4"
          role="tablist"
          aria-label="Course catalog filters"
        >
          {visibleFilters.map((filter) => {
            const active = effectiveFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveFilter(filter.id);
                  setShowAllCourses(false);
                }}
                className={`pressable shrink-0 min-h-[40px] px-4 py-2 rounded-full font-display text-xs font-semibold border ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* 3. Spotlight Hero Card (shown on All) */}
        {showSpotlight && spotlightCourse && (
          <section
            aria-label="Spotlight course"
            className="animate-card-rise hero-cobalt w-full rounded-2xl p-4 text-white flex flex-col relative overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="bg-white/20 px-2.5 py-0.5 rounded-full font-display text-[11px] font-bold uppercase tracking-wider text-white">
                  Spotlight
                </span>
                <span className="font-mono text-xs font-semibold text-white/85 truncate">
                  {spotlightCourse.courseCode}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-white tabular-nums shrink-0">
                <Star size={13} weight="fill" className="text-amber-300" aria-hidden="true" />
                <span>{spotlightStats.average.toFixed(1)}</span>
                <span className="text-white/75">({spotlightStats.count})</span>
              </span>
            </div>

            <h2 className="font-display text-[18px] font-bold leading-snug text-white mt-2.5">
              {spotlightCourse.title}
            </h2>
            <p className="text-xs text-white/85 mt-1">
              {spotlightCourse.faculty || spotlightCourse.institution}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {(spotlightCourse.metaPills || []).map((pill) => (
                <span
                  key={pill}
                  className="bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-medium text-white"
                >
                  {pill}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                isSpotlightEnrolled && onResumeCourse
                  ? onResumeCourse(spotlightCourse)
                  : onOpenCourseIntro(spotlightCourse.id)
              }
              className="pressable w-full min-h-[44px] mt-4 rounded-xl bg-white text-[#1D4ED8] font-display text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <span>
                {isSpotlightEnrolled ? 'Continue Spotlight Course' : 'View Details & Enroll'}
              </span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* 4. Section Header */}
        <div className="flex items-center justify-between pt-1">
          <h3 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
            {effectiveFilter === 'all'
              ? 'Explore Pathways & Courses'
              : `${visibleFilters.find((f) => f.id === effectiveFilter)?.label || 'Filtered'} Courses`}
          </h3>
          <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums bg-[var(--accent-tint)] text-[var(--accent-text)] border border-[var(--accent-tint-border)]">
            {filteredCourses.length} available
          </span>
        </div>

        {/* 5. Planar Tinted Course Cards */}
        {visibleListCourses.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
            <p className="font-display text-base font-bold text-[var(--text-primary)]">
              No courses in this category
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Switch to another category or view the full UUM CoPED catalog.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="pressable min-h-[44px] px-5 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
            >
              Show all courses
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {visibleListCourses.map((course, idx) => {
              const isEnrolled = enrolledIds.includes(course.id);
              const doneCount = (completedNodeIds[course.id] || []).length;
              const pct = Math.round((doneCount / course.nodes.length) * 100);

              return (
                <CatalogPlanarCard
                  key={course.id}
                  course={course}
                  isEnrolled={isEnrolled}
                  progressPct={pct}
                  animDelayMs={Math.min(idx * 45, 220)}
                  onOpenCourseIntro={onOpenCourseIntro}
                  onPrimaryAction={(target) =>
                    isEnrolled && onResumeCourse
                      ? onResumeCourse(target)
                      : onOpenCourseIntro(target.id)
                  }
                  onRateCourse={onRateCourse}
                  onShareCourse={onShareCourse}
                  onUnenrollCourse={onUnenrollCourse}
                />
              );
            })}

            {effectiveFilter === 'all' && (hiddenCount > 0 || showAllCourses) && (
              <button
                type="button"
                onClick={() => setShowAllCourses((prev) => !prev)}
                className="pressable w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-xs font-semibold text-center"
              >
                {showAllCourses ? 'Show fewer courses' : `Show ${hiddenCount} more`}
              </button>
            )}
          </div>
        )}

        {/* 6. Academic Credit Transfer Note */}
        <section
          aria-label="Academic Credit Transfer"
          className="w-full rounded-2xl p-3.5 flex items-center gap-3"
          style={{
            backgroundColor: 'var(--mqf-bg)',
            border: '1px solid var(--mqf-border)',
          }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--mqf-icon-bg)',
              color: 'var(--mqf-icon-color)',
            }}
          >
            <SealCheck size={20} weight="duotone" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-xs font-bold text-[var(--text-primary)]">
              Academic Credit Transfer
            </p>
            <p className="text-[11.5px] text-[var(--text-secondary)] leading-snug mt-0.5">
              CoPED micro-credentials align with the Malaysian Qualifications Framework (MQF).
            </p>
          </div>
        </section>
    </div>
  );
}
