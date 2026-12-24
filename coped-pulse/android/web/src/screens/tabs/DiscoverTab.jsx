import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CaretRight,
  MagnifyingGlass,
  PlayCircle,
  X,
} from '@phosphor-icons/react';
import { CourseSpotlightBanner, CourseTileThumb } from '../../components/CourseThumb';
import { getPlanarTokens } from '../../components/PlanarCourseCard';
import {
  filterOutSeededBaseReviews,
  getSchoolCatalogGroup,
} from '../../config/learningConfig';
import { COURSES } from '../../data/curriculum';
import { useI18n } from '../../i18n/I18nContext';

export function getCourseRatingStats(course, userRating) {
  const all = [...filterOutSeededBaseReviews(course?.baseReviews || [])];
  if (userRating?.rating > 0) {
    all.unshift({
      author: userRating.author || 'You',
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

function getCourseCategory(course) {
  if (course.audience === 'school') return 'kssm';
  if (course.subjectKey === 'ai' || course.subjectKey === 'python') return 'ai';
  if (course.subjectKey === 'business') return 'lead';
  return 'data';
}

const PROFESSIONAL_CHIPS = [
  { id: 'all', key: 'catalog.filterAll' },
  { id: 'ai', key: 'catalog.filterAi' },
  { id: 'lead', key: 'catalog.filterLead' },
  { id: 'free', key: 'catalog.filterFree' },
];

const SCHOOL_CHIPS = [
  { id: 'all', labelMs: 'Semua Sekolah', labelEn: 'All School' },
  { id: 'kids', labelMs: 'Tahun 1–3', labelEn: 'Tahun 1–3' },
  { id: 'teen', labelMs: 'Tingkatan 1 / 4 / 5', labelEn: 'Tingkatan 1 / 4 / 5' },
  { id: 'addmath', labelMs: 'Add Math', labelEn: 'Add Math' },
];

export function DiscoverTab({
  isAuthenticated = false,
  user = null,
  learnerPrefs = null,
  onChangeLearnerPrefs,
  resumeCard = null,
  enrolledIds = [],
  onOpenCourseIntro,
  onResumeCourse,
}) {
  const { t, lang } = useI18n();
  const isSchoolUser = Boolean(user?.email && /@moe-dl\.edu\.my$/i.test(user.email));
  const preferredTrack =
    learnerPrefs?.track || (isSchoolUser ? 'school' : 'professional');

  const [audienceTrack, setAudienceTrack] = useState(preferredTrack);
  const [activeFilter, setActiveFilter] = useState('all');
  const [schoolFilter, setSchoolFilter] = useState(
    learnerPrefs?.track === 'school' && learnerPrefs?.schoolLevel
      ? learnerPrefs.schoolLevel
      : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (learnerPrefs?.track) {
      setAudienceTrack(learnerPrefs.track);
      if (learnerPrefs.track === 'school' && learnerPrefs.schoolLevel) {
        setSchoolFilter(learnerPrefs.schoolLevel);
      }
    }
  }, [learnerPrefs?.track, learnerPrefs?.schoolLevel]);

  const spotlightCourse = useMemo(
    () => COURSES.find((c) => c.isSpotlight) || COURSES[0],
    []
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCourses = useMemo(() => {
    return COURSES.filter((course) => {
      if (audienceTrack === 'professional' && course.audience === 'school') {
        return false;
      }
      if (audienceTrack === 'school' && course.audience !== 'school') {
        return false;
      }
      if (normalizedQuery) {
        const hay = `${course.title} ${course.topic} ${course.instructor} ${course.keywords} ${course.courseCode}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      if (audienceTrack === 'school') {
        if (schoolFilter === 'all') return true;
        return getSchoolCatalogGroup(course) === schoolFilter;
      }
      if (activeFilter === 'all') return true;
      if (activeFilter === 'free') return Number(course.price || 0) === 0;
      return getCourseCategory(course) === activeFilter;
    });
  }, [audienceTrack, activeFilter, schoolFilter, normalizedQuery]);

  const showSpotlight =
    audienceTrack === 'professional' &&
    !normalizedQuery &&
    Boolean(spotlightCourse) &&
    (activeFilter === 'all' || activeFilter === getCourseCategory(spotlightCourse)) &&
    filteredCourses.some((c) => c.id === spotlightCourse.id);

  const listCourses = useMemo(() => {
    if (showSpotlight && spotlightCourse) {
      return filteredCourses.filter((c) => c.id !== spotlightCourse.id);
    }
    return filteredCourses;
  }, [filteredCourses, showSpotlight, spotlightCourse]);

  const spotlightEnrolled =
    isAuthenticated && spotlightCourse && enrolledIds.includes(spotlightCourse.id);
  const spotlightTokens = getPlanarTokens(spotlightCourse?.colorKey || 'blue');

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]"
      style={{
        paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col w-full space-y-4">
        {/* Step 2: "Sambung belajar" at the top when a course is in progress */}
        {resumeCard?.course && (
          <section
            data-testid="catalog-sambung-belajar"
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 card-elevated flex flex-col gap-2.5 animate-card-rise"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-display font-bold text-[var(--accent-text)]">
                <PlayCircle size={16} weight="fill" aria-hidden="true" />
                <span>Sambung belajar</span>
              </span>
              {typeof resumeCard.progressPct === 'number' && (
                <span className="text-[11.5px] font-mono font-semibold text-[var(--text-secondary)] tabular-nums">
                  {resumeCard.progressPct}%
                </span>
              )}
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                {resumeCard.course.title}
              </h2>
              {resumeCard.subtitle && (
                <p className="text-[12px] text-[var(--text-secondary)] truncate mt-0.5">
                  {resumeCard.subtitle}
                </p>
              )}
            </div>

            <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                style={{ width: `${Math.min(100, Math.max(4, resumeCard.progressPct || 0))}%` }}
              />
            </div>

            <button
              type="button"
              data-testid="catalog-sambung-cta"
              onClick={() => onResumeCourse?.(resumeCard.course)}
              className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <span>{lang === 'ms' ? 'Sambung belajar' : 'Sambung belajar · Continue'}</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* Subtitle */}
        <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
          {t('catalog.subtitle')}
        </p>

        {/* Clean Search Input */}
        <div className="relative flex items-center w-full">
          <MagnifyingGlass
            size={19}
            weight="bold"
            className="absolute left-3.5 text-[var(--text-muted)] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('catalog.searchPlaceholder')}
            aria-label={t('catalog.searchPlaceholder')}
            className="w-full h-11 pl-11 pr-10 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] text-[15px] card-elevated border border-[var(--border-hairline)]/70 outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={t('search.clear')}
              className="absolute right-2.5 w-7 h-7 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Audience Track Switcher: Professional · UUM vs School · KPM */}
        <div
          role="tablist"
          aria-label="Program Track"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
        >
          {[
            {
              id: 'professional',
              label: lang === 'ms' ? 'Profesional · UUM' : 'Professional · UUM',
            },
            {
              id: 'school',
              label: lang === 'ms' ? 'Sekolah · KPM' : 'School · KPM',
            },
          ].map((track) => {
            const active = audienceTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                data-testid={`catalog-tab-${track.id}`}
                aria-selected={active}
                onClick={() => {
                  setAudienceTrack(track.id);
                  setActiveFilter('all');
                  onChangeLearnerPrefs?.({ track: track.id });
                }}
                className={`pressable h-10 px-3 rounded-lg text-[12.5px] font-semibold transition-all ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {track.label}
              </button>
            );
          })}
        </div>

        {/* Category Filter Chips */}
        {audienceTrack === 'professional' ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar select-none">
            {PROFESSIONAL_CHIPS.map((chip) => {
              const active = activeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(chip.id)}
                  className={`pressable shrink-0 px-3.5 h-9 rounded-lg border text-[12.5px] font-medium transition-all ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] font-semibold'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {t(chip.key)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar select-none">
            {SCHOOL_CHIPS.map((chip) => {
              const active = schoolFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`school-chip-${chip.id}`}
                  onClick={() => {
                    setSchoolFilter(chip.id);
                    if (chip.id !== 'all') {
                      onChangeLearnerPrefs?.({ track: 'school', schoolLevel: chip.id });
                    }
                  }}
                  className={`pressable shrink-0 px-3.5 h-9 rounded-lg border text-[12.5px] font-medium transition-all ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)] font-semibold'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {lang === 'ms' ? chip.labelMs : chip.labelEn}
                </button>
              );
            })}
          </div>
        )}

        {/* Spotlight Featured Course Card */}
        {showSpotlight && spotlightCourse && (
          <article
            onClick={() => onOpenCourseIntro(spotlightCourse.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.target.closest('button')) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenCourseIntro(spotlightCourse.id);
              }
            }}
            className="animate-card-rise pressable flex flex-col rounded-2xl p-4 gap-3.5 cursor-pointer card-elevated"
            style={{
              backgroundColor: spotlightTokens.bg,
              border: `1px solid ${spotlightTokens.border}`,
            }}
          >
            <CourseSpotlightBanner
              course={spotlightCourse}
              badgeText={`${spotlightCourse.badgeCode} · ${t('catalog.spotlightBadge')}`}
            />

            <div className="flex flex-col gap-1">
              <h2
                className="font-display text-[18px] leading-6 font-bold tracking-tight line-clamp-2"
                style={{ color: spotlightTokens.title }}
              >
                {spotlightCourse.title}
              </h2>
              <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
                {spotlightCourse.instructor} · {spotlightCourse.duration} ·{' '}
                <span className="font-semibold" style={{ color: spotlightTokens.text }}>
                  {Number(spotlightCourse.price || 0) > 0
                    ? `RM ${spotlightCourse.price}`
                    : t('common.free')}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (spotlightEnrolled && onResumeCourse) {
                  onResumeCourse(spotlightCourse);
                } else {
                  onOpenCourseIntro(spotlightCourse.id);
                }
              }}
              className="pressable w-full h-11 rounded-xl text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: spotlightTokens.accent }}
            >
              <span>
                {spotlightEnrolled ? t('catalog.continueCourse') : t('catalog.viewCourse')}
              </span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </article>
        )}

        {/* Courses List Section */}
        <section className="flex flex-col gap-3">
          <h3 className="font-display text-[18px] leading-6 font-bold tracking-tight text-[var(--text-primary)]">
            {audienceTrack === 'school'
              ? lang === 'ms'
                ? 'Kursus Matematik Sekolah (KSSR & KSSM)'
                : 'School Mathematics Courses (KSSR & KSSM)'
              : activeFilter === 'all' && !normalizedQuery
              ? t('catalog.popularTitle')
              : t('catalog.allCoursesTitle')}
          </h3>

          {listCourses.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3 card-elevated">
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t('catalog.emptyTitle')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setSchoolFilter('all');
                  setSearchQuery('');
                }}
                className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
              >
                {t('catalog.emptyCta')}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {listCourses.map((course, idx) => {
                const tok = getPlanarTokens(course.colorKey);
                const isEnrolled = isAuthenticated && enrolledIds.includes(course.id);
                const modCount = course.syllabusModules?.length || 3;
                const isCommercial =
                  course.billingType !== 'free' && Number(course.price || 0) > 0;

                return (
                  <article
                    key={course.id}
                    onClick={() => onOpenCourseIntro(course.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenCourseIntro(course.id);
                      }
                    }}
                    className="animate-card-rise pressable flex items-center gap-3.5 rounded-2xl p-3.5 cursor-pointer card-elevated"
                    style={{
                      backgroundColor: tok.bg,
                      border: `1px solid ${tok.border}`,
                      animationDelay: `${Math.min(idx * 35, 180)}ms`,
                    }}
                  >
                    <CourseTileThumb course={course} />

                    <div className="flex flex-col min-w-0 flex-1 gap-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                          style={{
                            backgroundColor: tok.pillBg,
                            color: tok.text,
                          }}
                        >
                          {course.topic || course.badgeCode}
                        </span>
                        {isEnrolled && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-display font-semibold bg-[var(--success-tint)] text-[var(--success-text)]">
                            {t('common.enrolled')}
                          </span>
                        )}
                      </div>

                      <h4
                        className="font-display text-[15px] leading-snug font-semibold truncate"
                        style={{ color: tok.title }}
                      >
                        {course.title}
                      </h4>

                      <p className="text-[12.5px] leading-5 text-[var(--text-secondary)] truncate tabular-nums">
                        {t(modCount === 1 ? 'common.moduleSingle' : 'common.modules', { count: modCount })} · {course.duration} ·{' '}
                        <span className="font-semibold" style={{ color: tok.text }}>
                          {isCommercial ? `RM ${course.price}` : t('common.free')}
                        </span>
                      </p>
                    </div>

                    <CaretRight
                      size={18}
                      weight="bold"
                      style={{ color: tok.accent }}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
