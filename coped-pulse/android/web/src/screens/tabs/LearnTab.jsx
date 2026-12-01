import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CaretDown,
  CaretRight,
  CaretUp,
  Check,
  CheckCircle,
  FileText,
  Flame,
  Info,
  ListChecks,
  Play,
  Question,
  SignIn,
  SlidersHorizontal,
  Trophy,
} from '@phosphor-icons/react';
import { CourseActionsMenu } from '../../components/CourseActionsMenu';
import { getPlanarTokens } from '../../components/PlanarCourseCard';
import { SubjectIcon } from '../../components/SubjectVisual';
import { COURSES, ORGANIZATIONS } from '../../data/curriculum';

function NodeKindIcon({ kind, completed }) {
  if (completed) return <Check size={15} weight="bold" />;
  if (kind === 'concept') return <Play size={14} weight="fill" />;
  if (kind === 'sandbox') return <SlidersHorizontal size={15} weight="bold" />;
  if (kind === 'notes') return <FileText size={15} weight="regular" />;
  if (kind === 'quiz') return <ListChecks size={15} weight="bold" />;
  return <Trophy size={15} weight="duotone" />;
}

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

export function LearnTab({
  isAuthenticated = false,
  streak = 0,
  xp = 0,
  activeOrgId = 'uum',
  enrolledIds = [],
  lastSession = null,
  onOpenSignIn,
  onOpenCourseIntro,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
  completedNodeIds = {},
  onGoCatalog,
  onStartNode,
  onReplayTutorial,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedCourses, setExpandedCourses] = useState({});

  const currentOrg =
    ORGANIZATIONS.find((o) => o.id === activeOrgId) || ORGANIZATIONS[0];

  const enrolledCourses = useMemo(
    () =>
      enrolledIds
        .map((id) => COURSES.find((c) => c.id === id))
        .filter(Boolean),
    [enrolledIds]
  );

  const filteredCourses = useMemo(() => {
    return enrolledCourses.filter((course) => {
      const doneCount = (completedNodeIds[course.id] || []).length;
      const isDone = doneCount >= course.nodes.length;
      if (statusFilter === 'completed') return isDone;
      if (statusFilter === 'in_progress') return !isDone;
      return true;
    });
  }, [enrolledCourses, completedNodeIds, statusFilter]);

  const toggleExpanded = (courseId) => {
    setExpandedCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  /* Guest Prompt State */
  if (!isAuthenticated) {
    return (
      <div
        className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-5 bg-[var(--bg-canvas)]"
        style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
      >
        <header>
          <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
            My Courses
          </h1>
        </header>

        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-primary)] flex items-center justify-center">
            <BookOpen size={28} weight="duotone" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Sign in to track your courses
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Save enrolled courses, track your learning streak and weekly milestone ring, and earn official UUM CoPED certificates.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenSignIn}
              className="pressable w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <SignIn size={18} weight="bold" aria-hidden="true" />
              <span>Sign in or create account</span>
            </button>
            <button
              type="button"
              onClick={onGoCatalog}
              className="pressable w-full min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-display text-sm font-semibold"
            >
              Explore Course Catalog
            </button>
          </div>
        </section>
      </div>
    );
  }

  /* Authenticated but 0 Enrolled Courses */
  if (enrolledCourses.length === 0) {
    const starterCourses = [COURSES[1], COURSES[2]];
    return (
      <div
        className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-5 bg-[var(--bg-canvas)]"
        style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
      >
        <header className="flex items-center justify-between">
          <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
            My Courses
          </h1>
          <span className="font-mono text-xs font-medium text-[var(--text-muted)]">
            0 enrolled
          </span>
        </header>

        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-primary)] flex items-center justify-center">
            <BookOpen size={28} weight="duotone" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              No enrolled courses yet
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Browse the catalog to preview interactive labs and pick your first course.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoCatalog}
            className="pressable w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold"
          >
            Browse Course Catalog
          </button>
        </div>

        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Popular starting courses
          </h3>
          {starterCourses.map((course) => {
            const t = getPlanarTokens(course.colorKey);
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
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
                    style={{ backgroundColor: t.accent }}
                  >
                    <SubjectIcon subjectKey={course.subjectKey} size={22} weight="bold" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[var(--text-primary)] line-clamp-1">
                      {course.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {course.level} · {course.duration}
                    </p>
                  </div>
                </div>
                <ArrowRight size={16} weight="bold" style={{ color: t.accent }} className="shrink-0" />
              </button>
            );
          })}
        </section>
      </div>
    );
  }

  /* Authenticated Polished My Courses View */
  const heroCourse =
    (lastSession && enrolledCourses.find((c) => c.id === lastSession.courseId)) ||
    enrolledCourses[0];
  const heroDoneNodes = completedNodeIds[heroCourse.id] || [];
  const heroNode =
    (lastSession?.courseId === heroCourse.id &&
      heroCourse.nodes.find((n) => n.id === lastSession.nodeId)) ||
    heroCourse.nodes.find((n) => !heroDoneNodes.includes(n.id)) ||
    heroCourse.nodes[0];
  const heroNodeIndex = Math.max(
    0,
    heroCourse.nodes.findIndex((n) => n.id === heroNode.id)
  );
  const heroPct = Math.round((heroDoneNodes.length / heroCourse.nodes.length) * 100);
  const remainingSteps = Math.max(0, heroCourse.nodes.length - heroDoneNodes.length);
  const estRemainingMins = Math.max(5, remainingSteps * 6);

  // Real weekly milestone progress (target: 5 completed lessons)
  const weeklyTarget = 5;
  const completedLessonsCount = enrolledCourses.reduce(
    (sum, c) => sum + (completedNodeIds[c.id] || []).length,
    0
  );
  const weeklyDone = Math.min(weeklyTarget, completedLessonsCount);
  const weeklyPct = Math.round((weeklyDone / weeklyTarget) * 100);

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-5 bg-[var(--bg-canvas)]"
      style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
    >
      {/* 1. Frameless Header & Learner Vitality Badges */}
      <header className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
            My Courses
          </h1>
          <p className="text-xs font-medium text-[var(--text-secondary)] truncate mt-1.5">
            {currentOrg.semesterLabel}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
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
            <span>{streak}-day streak</span>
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
        </div>
      </header>

        {/* 2. Primary Active Lesson Hero Card ("Continue Learning") */}
        <section
          aria-label="Active lesson"
          className="animate-card-rise hero-cobalt w-full rounded-2xl p-4 flex flex-col gap-3.5 text-white relative overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[10.5px] font-semibold tracking-wider bg-white/20 text-white uppercase">
                Active Lesson
              </span>
              <span className="font-mono text-xs text-blue-100 truncate">
                {heroCourse.courseCode || heroCourse.badgeCode}
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-white tabular-nums shrink-0">
              {heroPct}%
            </span>
          </div>

          <div>
            <h2 className="font-display text-[18px] font-bold text-white leading-snug">
              {heroCourse.title}
            </h2>
            <p className="text-xs text-blue-100 mt-0.5 truncate">
              {heroCourse.unitCode} · {lastSession?.courseId === heroCourse.id && lastSession.topicTitle ? lastSession.topicTitle : heroNode.label}
            </p>
          </div>

          <div className="w-full">
            <div
              className="w-full h-1.5 rounded-full overflow-hidden bg-white/25"
              role="progressbar"
              aria-valuenow={heroPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${heroCourse.title} progress`}
            >
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${Math.max(heroPct, 4)}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 font-mono text-[11px] text-blue-100 tabular-nums">
              <span>
                Step {heroNodeIndex + 1} of {heroCourse.nodes.length}
              </span>
              <span>
                {heroPct >= 100 ? 'Completed' : `Est. ${estRemainingMins} min remaining`}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onStartNode(
                heroCourse,
                heroNode,
                lastSession?.courseId === heroCourse.id
                  ? lastSession.stage ?? heroNode.stage
                  : heroNode.stage,
                lastSession?.courseId === heroCourse.id
                  ? lastSession.topicTitle || heroNode.label
                  : heroNode.label
              )
            }
            className="pressable w-full min-h-[44px] rounded-xl bg-white text-[#1D4ED8] font-display text-sm font-bold flex items-center justify-center gap-2"
          >
            <span>{heroPct >= 100 ? 'Review Lesson' : 'Continue Lesson'}</span>
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </button>
        </section>

        {/* 3. Section Header + Optional Filter Chips */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
              Enrolled Pathways &amp; Courses
            </h3>
            <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums bg-[var(--accent-tint)] text-[var(--accent-text)] border border-[var(--accent-tint-border)]">
              {enrolledCourses.length} active
            </span>
          </div>

          {enrolledCourses.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {STATUS_FILTERS.map((item) => {
                const active = statusFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStatusFilter(item.id)}
                    className={`pressable shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full border font-display text-xs font-semibold ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Vertical Enrolled Courses List (Tinted Planar Cards with 4px Left Accent Border) */}
        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
              No {statusFilter === 'completed' ? 'completed' : 'in-progress'} courses yet
            </p>
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className="pressable min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
            >
              Show all enrolled
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {filteredCourses.map((course, idx) => {
              const t = getPlanarTokens(course.colorKey);
              const doneIds = completedNodeIds[course.id] || [];
              const totalNodes = course.nodes.length;
              const pct = Math.round((doneIds.length / totalNodes) * 100);
              const nextNode =
                course.nodes.find((n) => !doneIds.includes(n.id)) ||
                course.nodes[totalNodes - 1];
              const isExpanded = Boolean(expandedCourses[course.id]);
              const isNotStarted = pct === 0;

              return (
                <article
                  key={course.id}
                  className="animate-card-rise w-full rounded-2xl overflow-hidden flex flex-col"
                  style={{
                    backgroundColor: t.bg,
                    border: `1px solid ${t.border}`,
                    borderLeft: `4px solid ${t.accent}`,
                    animationDelay: `${Math.min(idx * 50, 200)}ms`,
                  }}
                >
                  <div className="p-4 flex flex-col gap-3">
                    {/* Card Top Row */}
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenCourseIntro(course.id)}
                        className="pressable w-12 h-12 rounded-xl shrink-0 flex items-center justify-center text-white"
                        style={{ backgroundColor: t.accent }}
                        aria-label={`Open ${course.title} overview`}
                      >
                        <SubjectIcon subjectKey={course.subjectKey} size={23} weight="bold" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenCourseIntro(course.id)}
                            className="text-left min-w-0 flex-1"
                          >
                            <h4
                              className="font-display text-[15px] font-bold leading-snug line-clamp-2"
                              style={{ color: t.title }}
                            >
                              {course.title}
                            </h4>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isNotStarted ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[10.5px] font-semibold bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-hairline)]">
                                Not started
                              </span>
                            ) : (
                              <span
                                className="font-mono text-xs font-bold tabular-nums"
                                style={{ color: t.text }}
                              >
                                {pct}%
                              </span>
                            )}

                            <CourseActionsMenu
                              course={course}
                              isEnrolled={true}
                              onRate={onRateCourse}
                              onShare={onShareCourse}
                              onUnenroll={onUnenrollCourse}
                              compact
                            />
                          </div>
                        </div>

                        <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                          {course.instructor}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--text-muted)] mt-1 tabular-nums truncate">
                          {course.academicYear} · {totalNodes} steps ·{' '}
                          {isNotStarted
                            ? 'Just enrolled'
                            : `${doneIds.length} of ${totalNodes} complete`}
                        </p>
                      </div>
                    </div>

                    {/* Progress Track */}
                    <div
                      className="w-full h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: t.track }}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${course.title} progress`}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: t.accent,
                        }}
                      />
                    </div>

                    {/* Action CTA */}
                    {isNotStarted ? (
                      <button
                        type="button"
                        onClick={() => onStartNode(course, nextNode)}
                        className="pressable w-full min-h-[40px] rounded-xl font-display text-xs font-semibold flex items-center justify-center gap-1.5 bg-[var(--bg-surface)]"
                        style={{
                          border: `1.5px solid ${t.accent}`,
                          color: t.text,
                        }}
                      >
                        <span>Start Course</span>
                        <Play size={12} weight="fill" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onStartNode(course, nextNode)}
                        className="pressable w-full min-h-[40px] rounded-xl text-white font-display text-xs font-semibold flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: t.accent }}
                      >
                        <span>{pct >= 100 ? 'Review Module' : 'Resume Module'}</span>
                        <CaretRight size={14} weight="bold" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Collapsible Lesson Steps Drawer */}
                  <div className="border-t" style={{ borderColor: t.border }}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleExpanded(course.id)}
                      className="w-full min-h-[40px] px-4 py-2 flex items-center justify-center gap-1.5 font-display text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {isExpanded ? (
                        <>
                          <CaretUp size={14} weight="bold" aria-hidden="true" />
                          <span>Hide steps</span>
                        </>
                      ) : (
                        <>
                          <CaretDown size={14} weight="bold" aria-hidden="true" />
                          <span>Show all {totalNodes} steps</span>
                        </>
                      )}
                    </button>

                    {isExpanded && (
                      <div
                        className="border-t bg-[var(--bg-surface)]"
                        style={{ borderColor: t.border }}
                      >
                        <div className="divide-y divide-[var(--border-hairline)]">
                          {course.nodes.map((node, stepIdx) => {
                            const completed = doneIds.includes(node.id);
                            const isCurrent = !completed && node.id === nextNode.id;

                            return (
                              <button
                                key={node.id}
                                type="button"
                                onClick={() => onStartNode(course, node)}
                                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left active:bg-[var(--bg-subtle)] transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                      completed
                                        ? 'bg-[var(--success-tint)] text-[var(--success)] border border-[var(--success-border)]'
                                        : isCurrent
                                        ? 'bg-[var(--accent-primary)] text-white'
                                        : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                                    }`}
                                  >
                                    <NodeKindIcon kind={node.kind} completed={completed} />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-mono text-[10.5px] text-[var(--text-muted)] tabular-nums">
                                      Step {stepIdx + 1} · {node.duration} · +{node.xp} XP
                                    </p>
                                    <p className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
                                      {node.label}
                                    </p>
                                  </div>
                                </div>

                                {completed ? (
                                  <CheckCircle
                                    size={18}
                                    weight="fill"
                                    className="text-[var(--success)] shrink-0"
                                  />
                                ) : isCurrent ? (
                                  <span className="px-2 py-0.5 rounded-md bg-[var(--accent-tint)] text-[var(--accent-text)] font-display text-[11px] font-semibold shrink-0">
                                    Next
                                  </span>
                                ) : (
                                  <ArrowRight
                                    size={14}
                                    className="text-[var(--text-muted)] shrink-0"
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 bg-[var(--bg-canvas)]">
                          <button
                            type="button"
                            onClick={() => onOpenCourseIntro(course.id)}
                            className="pressable min-h-[38px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-display font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5"
                          >
                            <Info size={14} className="text-[var(--accent-primary)]" />
                            <span>Course intro</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onReplayTutorial(course)}
                            className="pressable min-h-[38px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-display font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5"
                          >
                            <Question size={14} className="text-[var(--accent-primary)]" />
                            <span>Lesson guide</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 5. Weekly Milestone Goal Card (SVG Radial Progress Ring) */}
        <section
          aria-label="Weekly milestone goal"
          className="w-full rounded-2xl p-4 flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--mqf-bg)',
            border: '1px solid var(--mqf-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center">
              <svg className="w-11 h-11 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--planar-emerald-track)"
                  strokeWidth="3.5"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--success)"
                  strokeDasharray={`${weeklyPct}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
              </svg>
              <span
                className="absolute font-mono text-[10.5px] font-bold tabular-nums"
                style={{ color: 'var(--success)' }}
              >
                {weeklyPct}%
              </span>
            </div>

            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                Weekly Milestone Goal
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 tabular-nums">
                {weeklyDone} of {weeklyTarget} lessons completed this week
              </p>
            </div>
          </div>

          <span
            className="font-mono text-xs font-bold tabular-nums shrink-0"
            style={{ color: 'var(--success)' }}
          >
            {weeklyPct}%
          </span>
        </section>
    </div>
  );
}
