import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CaretRight,
  Certificate,
  CheckCircle,
  Clock,
  GraduationCap,
} from '@phosphor-icons/react';
import { getPlanarTokens } from '../../components/PlanarCourseCard';
import { SubjectIcon } from '../../components/SubjectVisual';
import { COURSES, PATHWAY_ROLES, localizeRole } from '../../data/curriculum';
import { coursePriceLabel, isComingSoon } from '../../config/learningConfig';
import { useI18n } from '../../i18n/I18nContext';

function getRoleMeta(role) {
  if (role.categoryId === 'school-exam') {
    return { filter: 'kssm', colorKey: 'emerald', badgeKey: 'pathways.badgeKssm' };
  }
  if (role.categoryId === 'business-pm') {
    return { filter: 'biz', colorKey: 'amber', badgeKey: 'pathways.badgeManagement' };
  }
  if (role.id.includes('cyber') || role.id.includes('data')) {
    return { filter: 'ai', colorKey: 'teal', badgeKey: 'pathways.badgeSecurity' };
  }
  return { filter: 'ai', colorKey: 'blue', badgeKey: 'pathways.badgeTech' };
}

const DOMAIN_FILTERS = [
  { id: 'all', key: 'pathways.filterAll' },
  { id: 'ai', key: 'pathways.filterAi' },
  { id: 'biz', key: 'pathways.filterBiz' },
  { id: 'kssm', key: 'pathways.filterKssm' },
];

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
  const { t, lang, len } = useI18n();
  const [domainFilter, setDomainFilter] = useState('all');
  const roles = useMemo(() => PATHWAY_ROLES.map((role) => localizeRole(role, lang)), [lang]);

  const activeRole = useMemo(
    () =>
      selectedPathwayId
        ? roles.find((role) => role.id === selectedPathwayId) || null
        : null,
    [roles, selectedPathwayId]
  );

  const spotlightRole = useMemo(
    () => roles.find((r) => r.id === 'role-project-capm') || roles[0],
    [roles]
  );

  const visibleRoles = useMemo(() => {
    return roles.filter((role) => {
      if (domainFilter === 'all') return true;
      return getRoleMeta(role).filter === domainFilter;
    });
  }, [roles, domainFilter]);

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

  const openCourseIds = activeRole ? activeRole.courseIds.filter((id) => !isComingSoon(id)) : [];
  const trackClosed = openCourseIds.length === 0 && !allEnrolled;

  const completedCoursesCount = isAuthenticated
    ? includedCourses.filter((c) => {
        const done = completedNodeIds[c.id] || [];
        return c.nodes.length > 0 && done.length >= c.nodes.length;
      }).length
    : 0;

  const pct =
    includedCourses.length > 0
      ? Math.round((completedCoursesCount / includedCourses.length) * 100)
      : 0;

  const openPathway = (roleId) => {
    onSelectPathwayId(roleId);
    onChangeViewMode('detail');
  };

  /* Pathway Detail Screen */
  if (viewMode === 'detail' && activeRole) {
    const starterTokens = starterCourse
      ? getPlanarTokens(starterCourse.colorKey)
      : null;

    return (
      <div className="fixed inset-0 z-40 max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden">
        {/* Contextual Top Bar */}
        <header
          className="sticky top-0 z-30 bar-translucent border-b border-[var(--border-hairline)]/60 shrink-0"
          style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        >
          <div className="h-16 px-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onChangeViewMode('picker')}
              aria-label={t('common.back')}
              className="pressable w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
            >
              <ArrowLeft size={19} weight="bold" aria-hidden="true" />
            </button>
            <h1 className="font-display text-[17px] font-bold text-[var(--text-primary)] truncate">
              {t('pathways.detailTitle')}
            </h1>
            <div className="w-10 h-10" aria-hidden="true" />
          </div>
        </header>

        <div
          className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-5 space-y-5"
          style={{ paddingBottom: 'calc(2.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Pathway Overview Card */}
          <section className="animate-card-rise rounded-2xl bg-[var(--accent-primary)] p-5 text-white space-y-4 card-elevated">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-display font-semibold text-white">
                <GraduationCap size={14} weight="duotone" aria-hidden="true" />
                <span>{activeRole.credentialLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-display text-xs font-medium text-blue-100 tabular-nums shrink-0">
                <Clock size={14} aria-hidden="true" />
                <span>{len(activeRole.durationLabel)}</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-[20px] leading-snug font-bold tracking-tight text-white">
                {activeRole.title}
              </h2>
              <p className="text-[13px] text-blue-50 leading-relaxed">
                {activeRole.summary}
              </p>
            </div>

            {anyEnrolled && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-blue-100 font-medium">{t('pathways.progress')}</span>
                  <span className="font-display font-bold text-white">
                    {t('pathways.coursesCompleted', {
                      done: completedCoursesCount,
                      total: includedCourses.length,
                    })}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="w-full h-full rounded-full bg-white transition-transform duration-300 motion-reduce:transition-none"
                    style={{ transform: `translateX(${(pct > 0 ? Math.max(pct, 6) : 0) - 100}%)` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={trackClosed}
              onClick={() => onEnrollTrack(openCourseIds)}
              className="pressable w-full h-11 rounded-xl bg-white text-[#0037b0] font-display text-sm font-bold flex items-center justify-center gap-2"
            >
              {allEnrolled ? (
                <>
                  <CheckCircle size={17} weight="fill" className="text-[#006948]" aria-hidden="true" />
                  <span>{t('pathways.openMyCourses')}</span>
                </>
              ) : trackClosed ? (
                <span>{t('common.comingSoon')}</span>
              ) : (
                <>
                  <Certificate size={17} weight="duotone" aria-hidden="true" />
                  <span>
                    {isAuthenticated ? t('pathways.enrollPathway') : t('pathways.signInToEnroll')}
                  </span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </>
              )}
            </button>
          </section>

          {/* Recommended First Course */}
          {starterCourse && starterTokens && (
            <section className="space-y-2.5">
              <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">
                {t('pathways.recommendedFirst')}
              </h3>
              <button
                type="button"
                onClick={() => onOpenCourseIntro(starterCourse.id)}
                className="pressable w-full rounded-2xl p-4 flex items-center justify-between gap-3 text-left card-elevated"
                style={{
                  backgroundColor: starterTokens.bg,
                  border: `1px solid ${starterTokens.border}`,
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
                    <p className="text-[11px] font-display font-semibold" style={{ color: starterTokens.text }}>
                      {t('pathways.startHere')} · {starterCourse.institution}
                    </p>
                    <p
                      className="font-display text-sm font-bold leading-snug line-clamp-2 mt-0.5"
                      style={{ color: starterTokens.title }}
                    >
                      {starterCourse.title}
                    </p>
                    <p className="font-display text-[11px] text-[var(--text-secondary)] mt-0.5 tabular-nums">
                      {starterCourse.courseCode} · {len(starterCourse.duration)}
                    </p>
                  </div>
                </div>
                <CaretRight
                  size={18}
                  weight="bold"
                  style={{ color: starterTokens.accent }}
                  className="shrink-0"
                  aria-hidden="true"
                />
              </button>
            </section>
          )}

          {/* Suggested Courses in Pathway */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">
                {t('pathways.suggestedCourses', { count: includedCourses.length })}
              </h3>
              <span className="text-xs text-[var(--text-muted)]">{t('pathways.tapPreview')}</span>
            </div>

            <div className="flex flex-col gap-3">
              {includedCourses.map((course, idx) => {
                const tok = getPlanarTokens(course.colorKey);
                const isCourseEnrolled = isAuthenticated && enrolledIds.includes(course.id);
                const isDone =
                  isAuthenticated &&
                  course.nodes.length > 0 &&
                  (completedNodeIds[course.id] || []).length >= course.nodes.length;

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onOpenCourseIntro(course.id)}
                    className="pressable w-full p-4 rounded-2xl flex items-center justify-between gap-3 text-left card-elevated"
                    style={{
                      backgroundColor: tok.bg,
                      border: `1px solid ${tok.border}`,
                    }}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 text-white"
                        style={{ backgroundColor: tok.accent }}
                      >
                        <SubjectIcon subjectKey={course.subjectKey} size={20} weight="bold" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                            {t('pathways.courseNumber', { num: idx + 1 })}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)]">·</span>
                          <span className="font-display text-[11px] text-[var(--text-muted)]">
                            {len(course.duration)}
                          </span>
                          {isCourseEnrolled && (
                            <span className="px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[10px] font-display font-semibold">
                              {t('common.enrolled')}
                            </span>
                          )}
                        </div>
                        <p
                          className="font-display text-sm font-bold leading-snug line-clamp-2 mt-0.5"
                          style={{ color: tok.title }}
                        >
                          {course.title}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                          {course.institution} · {coursePriceLabel(course, t)}
                        </p>
                      </div>
                    </div>

                    {isDone ? (
                      <CheckCircle size={20} weight="fill" className="text-[var(--success)] shrink-0" />
                    ) : (
                      <CaretRight size={18} weight="bold" style={{ color: tok.accent }} className="shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    );
  }

  /* Pathways Main Picker View (Stitch APK 21 layout) */
  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]"
      style={{
        paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col w-full space-y-5">
        {/* Subtitle (Main heading lives in compact top header) */}
        <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
          {t('pathways.subtitle')}
        </p>

        {/* Clean Filter Pills */}
        <div className="w-full overflow-x-auto pb-1 -mx-4 px-4 no-scrollbar select-none">
          <div className="flex items-center gap-2 whitespace-nowrap" role="tablist">
            {DOMAIN_FILTERS.map((f) => {
              const active = domainFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDomainFilter(f.id)}
                  className={`pressable h-9 px-4 rounded-full font-display text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)]/70'
                  }`}
                >
                  {t(f.key)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Spotlight Card */}
        {spotlightRole && !spotlightRole.courseIds.every(isComingSoon) && (domainFilter === 'all' || domainFilter === 'ai') && (
          <section className="w-full">
            <div className="bg-[var(--bg-subtle)] rounded-2xl p-5 flex flex-col gap-3.5 border border-[var(--border-hairline)]/60">
              <span className="self-start px-2.5 py-0.5 rounded-full bg-[var(--bg-surface)] text-[var(--accent-text)] text-[11px] font-display font-semibold">
                {t('pathways.spotlightBadge')}
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-display text-[21px] leading-7 font-bold tracking-tight text-[var(--text-primary)]">
                  {spotlightRole.title}
                </h2>
                <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
                  {t(
                    spotlightRole.courseIds.length === 1 ? 'common.courseSingle' : 'common.courses',
                    { count: spotlightRole.courseIds.length }
                  )}{' '}
                  · {len(spotlightRole.durationLabel)} · {spotlightRole.credentialLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPathway(spotlightRole.id)}
                className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
              >
                <span>
                  {t('pathways.startPathway')}
                </span>
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* Clean Subject-Colored Pathway Cards */}
        <section className="flex flex-col gap-3 w-full">
          <h3 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)]">
            {t('pathways.chooseInterest')}
          </h3>

          <div className="flex flex-col gap-3">
            {visibleRoles.map((role) => {
              const meta = getRoleMeta(role);
              const tok = getPlanarTokens(meta.colorKey);
              return (
                <article
                  key={role.id}
                  onClick={() => openPathway(role.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openPathway(role.id);
                    }
                  }}
                  className="pressable w-full rounded-2xl p-4 card-elevated flex items-center justify-between gap-3 cursor-pointer select-none"
                  style={{
                    backgroundColor: tok.bg,
                    border: `1px solid ${tok.border}`,
                  }}
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <span
                      className="self-start px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                      style={{
                        backgroundColor: tok.pillBg,
                        color: tok.text,
                      }}
                    >
                      {t(meta.badgeKey)}
                    </span>
                    <h4
                      className="font-display text-[15px] leading-snug font-semibold truncate"
                      style={{ color: tok.title }}
                    >
                      {role.title}
                    </h4>
                    <p className="text-[13px] text-[var(--text-secondary)] tabular-nums">
                      {t(role.courseIds.length === 1 ? 'common.courseSingle' : 'common.courses', {
                        count: role.courseIds.length,
                      })}{' '}
                      · {len(role.durationLabel)}
                      {role.courseIds.every(isComingSoon) && ` · ${t('common.comingSoon')}`}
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
        </section>
      </div>
    </div>
  );
}
