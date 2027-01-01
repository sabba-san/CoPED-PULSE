import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowsDownUp,
  CaretRight,
  Clock,
  FileText,
  ListChecks,
  MagnifyingGlass,
  Play,
  SlidersHorizontal,
  TrendUp,
  X,
} from '@phosphor-icons/react';
import { CourseTileThumb } from '../../components/CourseThumb';
import { getPlanarTokens } from '../../components/PlanarCourseCard';
import {
  COURSES,
  PATHWAY_ROLES,
  POPULAR_SEARCH_TERMS,
  SEARCHABLE_TOPICS,
  localizeRole,
} from '../../data/curriculum';
import { coursePriceLabel, isComingSoon } from '../../config/learningConfig';
import { useI18n } from '../../i18n/I18nContext';
import { getCourseRatingStats } from './DiscoverTab';

function TopicMediaIcon({ mediaKind }) {
  if (mediaKind === 'sandbox') return <SlidersHorizontal size={17} weight="bold" />;
  if (mediaKind === 'notes') return <FileText size={17} weight="regular" />;
  if (mediaKind === 'quiz') return <ListChecks size={17} weight="bold" />;
  return <Play size={15} weight="fill" />;
}

const SORT_IDS = ['relevant', 'free', 'rated'];

export function SearchTab({
  enrolledIds = [],
  courseRatings = {},
  recentSearches = [],
  onAddRecentSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
  onOpenCourseIntro,
  onOpenTopic,
  onOpenPathway,
}) {
  const { t, lang, len } = useI18n();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('all'); // 'all' | 'courses' | 'free' | 'pathways' | 'topics'
  const [sortMode, setSortMode] = useState('relevant');
  const inputRef = useRef(null);

  const normalized = query.trim().toLowerCase();

  const matchingCourses = useMemo(() => {
    if (!normalized) return [];
    let list = COURSES.filter((course) => {
      const haystack =
        `${course.title} ${course.unitTitle} ${course.topic} ${course.institution} ${course.faculty || ''} ${course.instructor} ${course.shortDesc} ${course.keywords} ${course.academicYear} ${course.courseCode || ''} ${course.badgeCode} ${course.certTitle || ''}`.toLowerCase();
      return haystack.includes(normalized);
    });
    if (scope === 'free') {
      list = list.filter((c) => Number(c.price || 0) === 0);
    }

    if (sortMode === 'free') {
      return [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortMode === 'rated') {
      return [...list].sort((a, b) => {
        const ra = getCourseRatingStats(a, courseRatings[a.id]).average;
        const rb = getCourseRatingStats(b, courseRatings[b.id]).average;
        return rb - ra;
      });
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- COURSES changes with the language
  }, [normalized, scope, sortMode, courseRatings, lang]);

  const matchingPathways = useMemo(() => {
    if (!normalized) return [];
    return PATHWAY_ROLES.filter((role) => {
      const haystack =
        `${role.title} ${role.summary} ${role.en.title} ${role.en.summary} ${role.credentialLabel} ${role.keywords}`.toLowerCase();
      return haystack.includes(normalized);
    }).map((role) => localizeRole(role, lang));
  }, [normalized, lang]);

  const matchingTopics = useMemo(() => {
    if (!normalized) return [];
    return SEARCHABLE_TOPICS.filter((topic) => !isComingSoon(topic.courseId) && topic.keywords.includes(normalized));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalized, lang]);

  const scopeTabs = [
    { id: 'all', label: t('search.filterAll') },
    { id: 'courses', label: t('search.filterCourses') },
    { id: 'free', label: t('search.filterFree') },
    { id: 'pathways', label: t('search.filterPathways') },
    { id: 'topics', label: t('search.filterTopics') },
  ];

  const showCourses = scope === 'all' || scope === 'courses' || scope === 'free';
  const showPathways = scope === 'all' || scope === 'pathways';
  const showTopics = scope === 'all' || scope === 'topics';

  const visibleCount =
    (showCourses ? matchingCourses.length : 0) +
    (showPathways ? matchingPathways.length : 0) +
    (showTopics ? matchingTopics.length : 0);

  const sortLabelMap = {
    relevant: t('search.sortRelevant'),
    free: t('search.sortFree'),
    rated: t('search.sortRated'),
  };

  const cycleSort = () => {
    const idx = SORT_IDS.indexOf(sortMode);
    setSortMode(SORT_IDS[(idx + 1) % SORT_IDS.length]);
  };

  const applySearchTerm = (term) => {
    setQuery(term);
    onAddRecentSearch?.(term);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onAddRecentSearch?.(query.trim());
    }
    inputRef.current?.blur();
  };

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]"
      style={{
        paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col w-full space-y-5">
        {/* Clean Search Input */}
        <form onSubmit={handleSubmit} className="w-full">
          <div className="relative flex items-center w-full h-12 bg-[var(--bg-surface)] rounded-xl card-elevated border border-[var(--border-hairline)]/70 focus-within:ring-2 focus-within:ring-[var(--accent-primary)]/20 transition-colors">
            <MagnifyingGlass
              size={19}
              weight="bold"
              className="text-[var(--text-muted)] ml-3.5 mr-2 shrink-0 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.placeholder')}
              className="w-full h-full bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none pr-10"
            />
            {query && (
              <button
                type="button"
                aria-label={t('search.clear')}
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="absolute right-2.5 w-7 h-7 flex items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <X size={15} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        {/* Empty State: Recent & Popular Searches */}
        {!normalized ? (
          <div className="space-y-6">
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">
                  {t('search.recentTitle')}
                </h2>
                {recentSearches.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecentSearches}
                    className="text-xs font-display font-semibold text-[var(--accent-text)]"
                  >
                    {t('search.clearAll')}
                  </button>
                )}
              </div>

              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated overflow-hidden">
                {recentSearches.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    {t('search.noRecent')}
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]/70">
                    {recentSearches.map((term) => (
                      <div key={term} className="flex items-center justify-between min-h-[46px] pl-4 pr-2">
                        <button
                          type="button"
                          onClick={() => applySearchTerm(term)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left py-2.5"
                        >
                          <Clock size={17} className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {term}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={t('common.remove')}
                          onClick={() => onRemoveRecentSearch?.(term)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] shrink-0"
                        >
                          <X size={14} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">
                {t('search.popularTitle')}
              </h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCH_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applySearchTerm(term)}
                    className="pressable inline-flex items-center h-9 px-3.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 card-elevated text-[var(--text-primary)]"
                  >
                    <TrendUp size={15} weight="bold" className="text-[var(--accent-primary)] mr-1.5 shrink-0" aria-hidden="true" />
                    <span className="text-xs font-display font-medium">{term}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* Active Search Results */
          <div className="space-y-4">
            {/* Clean Filter Chips */}
            <div className="w-full overflow-x-auto no-scrollbar -mx-4 px-4 flex items-center gap-2 py-0.5">
              {scopeTabs.map((tab) => {
                const active = scope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setScope(tab.id)}
                    className={`pressable px-4 h-9 rounded-full font-display text-[13px] font-medium shrink-0 ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-hairline)]/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Result Count & Sort */}
            <div className="flex items-center justify-between">
              <p className="text-[13px] text-[var(--text-secondary)] tabular-nums">
                {t(visibleCount === 1 ? 'search.resultSingle' : 'search.resultsCount', {
                  count: visibleCount,
                  query: query.trim(),
                })}
              </p>
              <button
                type="button"
                onClick={cycleSort}
                className="pressable inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[var(--bg-subtle)] font-mono text-[11px] font-medium text-[var(--text-secondary)]"
              >
                <ArrowsDownUp size={13} weight="bold" aria-hidden="true" />
                <span>{sortLabelMap[sortMode]}</span>
              </button>
            </div>

            {/* Zero Results */}
            {visibleCount === 0 ? (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-6 text-center space-y-3 card-elevated">
                <p className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t('search.noMatchesTitle', { query: query.trim() })}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {t('search.noMatchesDesc')}
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  {scope !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setScope('all')}
                      className="h-10 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-xs font-semibold"
                    >
                      {t('search.showAll')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className="h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
                  >
                    {t('search.clear')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* Course Results */}
                {showCourses &&
                  matchingCourses.map((course) => {
                    const tok = getPlanarTokens(course.colorKey);
                    const isEnrolled = enrolledIds.includes(course.id);
                    const modCount = course.syllabusModules?.length || 3;

                    return (
                      <article
                        key={course.id}
                        onClick={() => {
                          onAddRecentSearch?.(query.trim());
                          onOpenCourseIntro(course.id);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onAddRecentSearch?.(query.trim());
                            onOpenCourseIntro(course.id);
                          }
                        }}
                        className="pressable flex items-center gap-3.5 rounded-2xl p-3.5 card-elevated cursor-pointer"
                        style={{
                          backgroundColor: tok.bg,
                          border: `1px solid ${tok.border}`,
                        }}
                      >
                        <CourseTileThumb course={course} />
                        <div className="flex flex-col min-w-0 flex-1 gap-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                              style={{ backgroundColor: tok.pillBg, color: tok.text }}
                            >
                              {course.topic || course.badgeCode}
                            </span>
                            {isEnrolled && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-display font-semibold bg-[var(--success-tint)] text-[var(--success-text)]">
                                {t('common.enrolled')}
                              </span>
                            )}
                          </div>
                          <h3
                            className="font-display text-[15px] leading-snug font-semibold line-clamp-2"
                            style={{ color: tok.title }}
                          >
                            {course.title}
                          </h3>
                          <p className="text-[12.5px] text-[var(--text-secondary)] truncate">
                            {t(modCount === 1 ? 'common.moduleSingle' : 'common.modules', { count: modCount })} · {len(course.duration)} ·{' '}
                            <span className="font-semibold" style={{ color: tok.text }}>
                              {coursePriceLabel(course, t)}
                            </span>
                          </p>
                        </div>
                        <CaretRight size={18} weight="bold" style={{ color: tok.accent }} className="shrink-0" />
                      </article>
                    );
                  })}

                {/* Pathway Results */}
                {showPathways &&
                  matchingPathways.map((role) => {
                    const tok = getPlanarTokens('teal');
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => {
                          onAddRecentSearch?.(query.trim());
                          onOpenPathway?.(role.id);
                        }}
                        className="pressable w-full rounded-2xl p-4 card-elevated flex items-center justify-between gap-3 text-left"
                        style={{
                          backgroundColor: tok.bg,
                          border: `1px solid ${tok.border}`,
                        }}
                      >
                        <div className="flex flex-col gap-1 min-w-0">
                          <span
                            className="self-start px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                            style={{ backgroundColor: tok.pillBg, color: tok.text }}
                          >
                            {t('search.pathwayBadge')}
                          </span>
                          <h3 className="font-display text-[15px] font-semibold truncate" style={{ color: tok.title }}>
                            {role.title}
                          </h3>
                          <p className="text-[12.5px] text-[var(--text-secondary)] truncate">
                            {role.credentialLabel} ·{' '}
                            {t(role.courseIds.length === 1 ? 'common.courseSingle' : 'common.courses', {
                              count: role.courseIds.length,
                            })}
                          </p>
                        </div>
                        <CaretRight size={18} weight="bold" style={{ color: tok.accent }} className="shrink-0" />
                      </button>
                    );
                  })}

                {/* Direct Lesson Topics */}
                {showTopics && matchingTopics.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {scope === 'all' && (
                      <div className="flex items-center justify-between px-0.5">
                        <h3 className="font-display text-xs font-bold text-[var(--text-secondary)]">
                          {t('search.directLessons', { count: matchingTopics.length })}
                        </h3>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {t('search.opensDirectly')}
                        </span>
                      </div>
                    )}
                    {matchingTopics.slice(0, scope === 'all' ? 4 : 20).map((topic) => {
                      const tok = getPlanarTokens(topic.colorKey);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            onAddRecentSearch?.(query.trim());
                            onOpenTopic(topic);
                          }}
                          className="pressable w-full p-3.5 rounded-2xl flex items-center justify-between gap-3 text-left card-elevated"
                          style={{
                            backgroundColor: tok.bg,
                            border: `1px solid ${tok.border}`,
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                              style={{ backgroundColor: tok.accent }}
                            >
                              <TopicMediaIcon mediaKind={topic.mediaKind} />
                            </span>
                            <div className="min-w-0">
                              <p className="font-display text-sm font-semibold truncate" style={{ color: tok.title }}>
                                {topic.title}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)] truncate">
                                {topic.courseTitle} · {topic.duration}
                              </p>
                            </div>
                          </div>
                          <CaretRight size={17} weight="bold" style={{ color: tok.accent }} className="shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
