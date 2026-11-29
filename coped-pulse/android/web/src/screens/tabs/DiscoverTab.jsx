import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle,
  Clock,
  MagnifyingGlass,
  Star,
  X,
} from '@phosphor-icons/react';
import { BrandMark } from '../../components/BrandMark';
import { CourseActionsMenu } from '../../components/CourseActionsMenu';
import { SubjectIcon } from '../../components/SubjectVisual';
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
  enrolledIds,
  courseRatings,
  onOpenCourseIntro,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
}) {
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const normalized = query.trim().toLowerCase();

  const filteredCourses = useMemo(() => {
    return COURSES.filter((course) => {
      const enrolled = enrolledIds.includes(course.id);
      if (activeFilter === 'available' && enrolled) return false;
      if (activeFilter === 'enrolled' && !enrolled) return false;
      if (activeFilter === 'school' && course.audience !== 'school') return false;
      if (activeFilter === 'career' && course.audience !== 'career') return false;
      if (activeFilter === 'free' && Number(course.price || 0) > 0) return false;

      if (normalized) {
        const haystack =
          `${course.title} ${course.unitTitle} ${course.topic} ${course.institution} ${course.shortDesc} ${course.keywords} ${course.academicYear} ${course.certTitle || ''}`.toLowerCase();
        if (!haystack.includes(normalized)) return false;
      }
      return true;
    });
  }, [enrolledIds, activeFilter, normalized]);

  const hasFilters = Boolean(normalized) || activeFilter !== 'all';

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-24 space-y-4"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
    >
      {/* Compact Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] truncate">
            Browse Catalog
          </h1>
          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums shrink-0">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
          </span>
        </div>
        <BrandMark size="sm" />
      </header>

      {/* Clean Search Bar (type="text" prevents Android WebView duplicate native 'X') */}
      <div className="relative">
        <MagnifyingGlass
          size={18}
          weight="bold"
          className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search courses, CAPM, KSSM, Python..."
          aria-label="Search course catalog"
          className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] active:scale-95 transition-transform"
          >
            <X size={14} weight="bold" />
          </button>
        )}
      </div>

      {/* Single Calm Filter Row */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {CATALOG_FILTERS.map((filter) => {
          const active = activeFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => setActiveFilter(filter.id)}
              className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-display font-semibold transition-all active:scale-[0.97] ${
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

      {/* Course Cards */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
          <p className="font-display text-base font-bold text-[var(--text-primary)]">
            No courses match your search
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            Try another keyword like Python, KSSM, CAPM, or reset your filter.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('all');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold active:scale-[0.98] transition-transform"
            >
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCourses.map((course) => {
            const isEnrolled = enrolledIds.includes(course.id);
            const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
            const stats = getCourseRatingStats(course, courseRatings[course.id]);

            return (
              <article
                key={course.id}
                onClick={() => onOpenCourseIntro(course.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.target.closest('button, a')) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenCourseIntro(course.id);
                  }
                }}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3 transition-transform duration-100 active:scale-[0.99] cursor-pointer"
              >
                {/* Top Row: Subject Icon + Meta + 3-Dots Menu */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: course.surfaceTint,
                        borderColor: course.borderTint,
                        color: course.solidColor,
                      }}
                    >
                      <SubjectIcon subjectKey={course.subjectKey} size={22} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                        <span className="text-[11px] font-display font-semibold text-[var(--text-muted)]">
                          {course.institution}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">·</span>
                        <span className="text-[11px] font-medium text-[var(--text-muted)]">
                          {course.badgeCode}
                        </span>
                        {isEnrolled && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[10px] font-display font-semibold">
                            <CheckCircle size={11} weight="fill" />
                            Enrolled
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)] leading-snug line-clamp-2">
                        {course.title}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                        {course.instructor}
                      </p>
                    </div>
                  </div>

                  <CourseActionsMenu
                    course={course}
                    isEnrolled={isEnrolled}
                    onRate={onRateCourse}
                    onShare={onShareCourse}
                    onUnenroll={onUnenrollCourse}
                    compact
                  />
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                  {course.shortDesc}
                </p>

                {/* Bottom Row: Rating, Duration, Price/Intro CTA */}
                <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                      <Star size={14} weight="fill" className="text-[#D97706]" />
                      {stats.count > 0 ? stats.average.toFixed(1) : 'New'}
                      {stats.count > 0 && (
                        <span className="font-normal text-[var(--text-muted)]">
                          ({stats.count})
                        </span>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <Clock size={14} />
                      {course.duration}
                    </span>
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {isCommercial ? `RM ${course.price}` : 'Free'}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-display font-semibold text-[var(--accent-primary)] shrink-0">
                    <span>{isEnrolled ? 'View course' : 'Course intro'}</span>
                    <ArrowRight size={13} weight="bold" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
