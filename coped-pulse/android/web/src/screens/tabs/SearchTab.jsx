import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowsDownUp,
  Certificate,
  Clock,
  FileText,
  ListChecks,
  MagnifyingGlass,
  Play,
  SlidersHorizontal,
  TrendUp,
  X,
} from '@phosphor-icons/react';
import {
  getPlanarTokens,
  SearchPathwayPlanarCard,
  SearchResultPlanarCard,
} from '../../components/PlanarCourseCard';
import {
  COURSES,
  PATHWAY_ROLES,
  POPULAR_SEARCH_TERMS,
  SEARCHABLE_TOPICS,
} from '../../data/curriculum';
import { getCourseRatingStats } from './DiscoverTab';

function TopicMediaIcon({ mediaKind }) {
  if (mediaKind === 'sandbox') return <SlidersHorizontal size={18} weight="bold" />;
  if (mediaKind === 'notes') return <FileText size={18} weight="regular" />;
  if (mediaKind === 'quiz') return <ListChecks size={18} weight="bold" />;
  return <Play size={16} weight="fill" />;
}

const SORT_MODES = [
  { id: 'relevant', label: 'Relevant' },
  { id: 'free', label: 'Free first' },
  { id: 'rated', label: 'Top rated' },
];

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
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [scope, setScope] = useState('all'); // 'all' | 'courses' | 'pathways' | 'topics' | 'certificates'
  const [sortMode, setSortMode] = useState('relevant');
  const inputRef = useRef(null);

  const normalized = query.trim().toLowerCase();

  const matchingCourses = useMemo(() => {
    if (!normalized) return [];
    const list = COURSES.filter((course) => {
      const haystack =
        `${course.title} ${course.unitTitle} ${course.topic} ${course.institution} ${course.faculty || ''} ${course.instructor} ${course.shortDesc} ${course.keywords} ${course.academicYear} ${course.courseCode || ''} ${course.badgeCode} ${course.certTitle || ''}`.toLowerCase();
      return haystack.includes(normalized);
    });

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
  }, [normalized, sortMode, courseRatings]);

  const matchingPathways = useMemo(() => {
    if (!normalized) return [];
    return PATHWAY_ROLES.filter((role) => {
      const haystack =
        `${role.title} ${role.summary} ${role.credentialLabel} ${role.keywords}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [normalized]);

  const matchingTopics = useMemo(() => {
    if (!normalized) return [];
    return SEARCHABLE_TOPICS.filter((topic) => topic.keywords.includes(normalized));
  }, [normalized]);

  const matchingCertificates = useMemo(() => {
    if (!normalized) return [];
    return COURSES.filter((course) => {
      const haystack =
        `${course.certTitle || ''} ${course.title} ${course.institution} ${course.courseCode || ''} ${course.keywords}`.toLowerCase();
      return Boolean(course.certTitle) && haystack.includes(normalized);
    });
  }, [normalized]);

  const scopeTabs = [
    {
      id: 'all',
      label: 'All',
      count:
        matchingCourses.length +
        matchingPathways.length +
        matchingTopics.length,
    },
    { id: 'courses', label: 'Courses', count: matchingCourses.length },
    { id: 'pathways', label: 'Pathways', count: matchingPathways.length },
    { id: 'topics', label: 'Topics', count: matchingTopics.length },
    { id: 'certificates', label: 'Certificates', count: matchingCertificates.length },
  ];

  const showCourses = scope === 'all' || scope === 'courses';
  const showPathways = scope === 'all' || scope === 'pathways';
  const showTopics = scope === 'all' || scope === 'topics';
  const showCertificates = scope === 'certificates';

  const visibleCount =
    (showCourses ? matchingCourses.length : 0) +
    (showPathways ? matchingPathways.length : 0) +
    (showTopics ? matchingTopics.length : 0) +
    (showCertificates ? matchingCertificates.length : 0);

  const currentSortLabel =
    SORT_MODES.find((s) => s.id === sortMode)?.label || 'Relevant';

  const cycleSort = () => {
    const idx = SORT_MODES.findIndex((s) => s.id === sortMode);
    setSortMode(SORT_MODES[(idx + 1) % SORT_MODES.length].id);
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
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-4 bg-[var(--bg-canvas)]"
      style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
    >
      {/* Frameless Canvas Header */}
      <header>
        <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
          Search
        </h1>
      </header>

      {/* Search Input Row (Frame A Focused & Frame B Active) */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div
            className={`relative flex-1 flex items-center h-12 rounded-xl bg-[var(--bg-surface)] transition-all ${
              isFocused
                ? 'border-2 border-[var(--accent-primary)] ring-4 ring-[var(--accent-tint)]'
                : 'border border-[var(--border-strong)]'
            }`}
          >
            <MagnifyingGlass
              size={19}
              weight="bold"
              className={`ml-3.5 mr-2 shrink-0 pointer-events-none transition-colors ${
                isFocused ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
              }`}
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              inputMode="search"
              enterKeyHint="search"
              value={query}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, pathways, certificates"
              aria-label="Search courses, pathways, and certificates"
              className="w-full h-full bg-transparent pr-10 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search query"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="pressable absolute right-2 w-8 h-8 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
              >
                <X size={15} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>

          {(isFocused || Boolean(query)) && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery('');
                setScope('all');
                setIsFocused(false);
                inputRef.current?.blur();
              }}
              className="pressable shrink-0 min-h-[44px] px-2 font-display text-sm font-semibold text-[var(--accent-primary)]"
            >
              Cancel
            </button>
          )}
        </form>

        {/* FRAME A: Empty / Focused Discovery State */}
        {!normalized ? (
          <div className="space-y-6 pt-1">
            {/* Section 1: Recent Searches */}
            <section className="space-y-2.5" aria-label="Recent searches">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                  Recent searches
                </h2>
                {recentSearches.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecentSearches}
                    className="pressable min-h-[32px] px-1 text-xs font-display font-semibold text-[var(--accent-primary)]"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
                {recentSearches.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                    No recent searches
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="flex items-center justify-between min-h-[48px] pl-4 pr-2"
                      >
                        <button
                          type="button"
                          onClick={() => applySearchTerm(term)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left py-2.5"
                        >
                          <Clock
                            size={18}
                            weight="regular"
                            className="text-[var(--text-muted)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                            {term}
                          </span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${term} from recent searches`}
                          onClick={() => onRemoveRecentSearch?.(term)}
                          className="pressable w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] shrink-0"
                        >
                          <X size={16} weight="bold" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Section 2: Trending Chips */}
            <section className="space-y-2.5" aria-label="Trending searches">
              <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                Trending
              </h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCH_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => applySearchTerm(term)}
                    className="pressable inline-flex items-center min-h-[40px] px-3.5 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                  >
                    <TrendUp
                      size={16}
                      weight="bold"
                      className="text-[var(--accent-primary)] mr-1.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-display font-semibold">{term}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* FRAME B: Search Results State */
          <div className="space-y-3.5">
            {/* Horizontally Scrollable Filter Tabs with Live Counts */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 -mx-4 px-4"
              role="tablist"
              aria-label="Search result filters"
            >
              {scopeTabs.map((tab) => {
                const active = scope === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setScope(tab.id)}
                    className={`pressable shrink-0 flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full font-display text-xs font-semibold border tabular-nums ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`font-mono text-[10.5px] px-1.5 py-0.5 rounded-full leading-none ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Results Count & Sort Line */}
            <div className="flex items-center justify-between px-0.5">
              <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                {visibleCount} {visibleCount === 1 ? 'result' : 'results'} for &lsquo;
                <span className="font-display font-semibold text-[var(--text-primary)]">
                  {query.trim()}
                </span>
                &rsquo;
              </p>
              <button
                type="button"
                onClick={cycleSort}
                aria-label={`Sort results, currently ${currentSortLabel}`}
                className="pressable inline-flex items-center gap-1 min-h-[32px] px-2 rounded-lg font-mono text-[11px] font-medium text-[var(--text-secondary)]"
              >
                <ArrowsDownUp size={13} weight="bold" aria-hidden="true" />
                <span>{currentSortLabel}</span>
              </button>
            </div>

            {/* Zero Results State */}
            {visibleCount === 0 ? (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
                <p className="font-display text-base font-bold text-[var(--text-primary)]">
                  No matches for &ldquo;{query.trim()}&rdquo;
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Try searching for Python, LLM, CAPM, KSSM, Kuadratik, or switch back to All.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  {scope !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setScope('all')}
                      className="pressable min-h-[42px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-display text-xs font-semibold"
                    >
                      Show All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className="pressable min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
                  >
                    Clear search
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* Courses Results */}
                {showCourses &&
                  matchingCourses.map((course, idx) => (
                    <SearchResultPlanarCard
                      key={course.id}
                      course={course}
                      isEnrolled={enrolledIds.includes(course.id)}
                      animDelayMs={Math.min(idx * 40, 200)}
                      onClick={() => {
                        onAddRecentSearch?.(query.trim());
                        onOpenCourseIntro(course.id);
                      }}
                    />
                  ))}

                {/* Pathways Results */}
                {showPathways &&
                  matchingPathways.map((role, idx) => (
                    <SearchPathwayPlanarCard
                      key={role.id}
                      role={role}
                      animDelayMs={Math.min(idx * 40, 200)}
                      onClick={() => {
                        onAddRecentSearch?.(query.trim());
                        onOpenPathway?.(role.id);
                      }}
                    />
                  ))}

                {/* Certificates Results (when Certificates tab is active) */}
                {showCertificates &&
                  matchingCertificates.map((course, idx) => {
                    const t = getPlanarTokens(course.colorKey);
                    return (
                      <button
                        key={`cert-${course.id}`}
                        type="button"
                        onClick={() => {
                          onAddRecentSearch?.(query.trim());
                          onOpenCourseIntro(course.id);
                        }}
                        className="animate-card-rise pressable w-full p-3.5 rounded-[14px] flex flex-col text-left"
                        style={{
                          backgroundColor: t.bg,
                          border: `1px solid ${t.border}`,
                          borderLeft: `4px solid ${t.accent}`,
                          animationDelay: `${Math.min(idx * 40, 200)}ms`,
                        }}
                      >
                        <div className="flex items-start justify-between gap-2.5 w-full">
                          <div
                            className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
                            style={{ backgroundColor: t.accent }}
                          >
                            <Certificate size={20} weight="bold" aria-hidden="true" />
                          </div>
                          <div className="flex-1 min-w-0 pr-1">
                            <h3
                              className="font-display text-[15px] font-bold leading-snug line-clamp-2"
                              style={{ color: t.title }}
                            >
                              {course.certTitle}
                            </h3>
                          </div>
                          <span
                            className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-display font-semibold"
                            style={{
                              backgroundColor: t.pillBg,
                              color: t.text,
                              border: `1px solid ${t.pillBorder}`,
                            }}
                          >
                            Certificate
                          </span>
                        </div>

                        <div className="flex items-center justify-between w-full mt-2.5 pt-0.5 pl-[50px] gap-2">
                          <p className="text-[12px] text-[var(--text-secondary)] truncate">
                            {course.institution} · {course.courseCode}
                          </p>
                          <span
                            className="inline-flex items-center gap-0.5 font-display text-[12px] font-semibold shrink-0"
                            style={{ color: t.text }}
                          >
                            <span>View</span>
                            <ArrowRight size={14} weight="bold" aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    );
                  })}

                {/* Direct Lesson Topics Results */}
                {showTopics && matchingTopics.length > 0 && (
                  <div className="space-y-2.5 pt-1">
                    {scope === 'all' && (
                      <div className="flex items-center justify-between px-0.5">
                        <h3 className="font-display text-xs font-bold text-[var(--text-secondary)]">
                          Direct lessons &amp; labs ({matchingTopics.length})
                        </h3>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Opens lesson directly
                        </span>
                      </div>
                    )}
                    {matchingTopics.slice(0, scope === 'all' ? 4 : 20).map((topic, idx) => {
                      const t = getPlanarTokens(topic.colorKey);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => {
                            onAddRecentSearch?.(query.trim());
                            onOpenTopic(topic);
                          }}
                          className="animate-card-rise pressable w-full p-3.5 rounded-[14px] flex items-center justify-between gap-3 text-left"
                          style={{
                            backgroundColor: t.bg,
                            border: `1px solid ${t.border}`,
                            borderLeft: `4px solid ${t.accent}`,
                            animationDelay: `${Math.min(idx * 35, 180)}ms`,
                          }}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white"
                              style={{ backgroundColor: t.accent }}
                            >
                              <TopicMediaIcon mediaKind={topic.mediaKind} />
                            </span>
                            <div className="min-w-0">
                              <span
                                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-display font-semibold mb-1"
                                style={{
                                  backgroundColor: t.pillBg,
                                  color: t.text,
                                  border: `1px solid ${t.pillBorder}`,
                                }}
                              >
                                {topic.mediaLabel}
                              </span>
                              <p
                                className="font-display text-sm font-bold leading-snug line-clamp-2"
                                style={{ color: t.title }}
                              >
                                {topic.title}
                              </p>
                              <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                                {topic.courseTitle} · {topic.duration}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            size={15}
                            weight="bold"
                            style={{ color: t.accent }}
                            className="shrink-0"
                            aria-hidden="true"
                          />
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
  );
}
