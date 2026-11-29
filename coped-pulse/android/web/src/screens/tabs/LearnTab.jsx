import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle,
  FileText,
  Flame,
  Info,
  Lightning,
  ListChecks,
  Play,
  Question,
  SlidersHorizontal,
  Trophy,
  X,
} from '@phosphor-icons/react';
import { CourseActionsMenu } from '../../components/CourseActionsMenu';
import { SubjectIcon } from '../../components/SubjectVisual';
import { COURSES } from '../../data/curriculum';

function NodeKindIcon({ kind, completed }) {
  if (completed) return <Check size={18} weight="bold" />;
  if (kind === 'concept') return <Play size={17} weight="fill" />;
  if (kind === 'sandbox') return <SlidersHorizontal size={18} weight="bold" />;
  if (kind === 'notes') return <FileText size={18} weight="regular" />;
  if (kind === 'quiz') return <ListChecks size={18} weight="bold" />;
  return <Trophy size={18} weight="duotone" />;
}

function getCourseCta(pct) {
  if (pct >= 100) return 'Review Course';
  if (pct > 0) return 'Resume Course';
  return 'Begin Course';
}

export function LearnTab({
  enrolledIds,
  activeCourseId,
  onSelectCourse,
  onOpenCourseIntro,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
  completedNodeIds,
  xp,
  streak,
  onGoCatalog,
  onStartNode,
  onReplayTutorial,
}) {
  const [courseDrawerOpen, setCourseDrawerOpen] = useState(false);

  const enrolledCourses = COURSES.filter((c) => enrolledIds.includes(c.id));
  const activeCourse =
    enrolledCourses.find((c) => c.id === activeCourseId) || enrolledCourses[0];

  if (!activeCourse) {
    const starterCourses = [COURSES[0], COURSES[1]];
    return (
      <div
        className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-24 space-y-5"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
      >
        <header className="flex items-center justify-between">
          <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            My Courses
          </h1>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            0 enrolled
          </span>
        </header>

        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-tint)] text-[var(--accent-primary)] flex items-center justify-center">
            <BookOpen size={28} weight="duotone" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              You are not enrolled in any courses yet
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Explore the catalog to preview syllabus modules and enroll in your first course.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoCatalog}
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold active:scale-[0.98] transition-transform"
          >
            Browse Course Catalog
          </button>
        </div>

        <section className="space-y-2.5">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Popular starting courses
          </h3>
          {starterCourses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onOpenCourseIntro(course.id)}
              className="w-full p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between gap-3 text-left active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: course.surfaceTint,
                    color: course.solidColor,
                  }}
                >
                  <SubjectIcon subjectKey={course.subjectKey} size={22} />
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
              <ArrowRight size={16} weight="bold" className="text-[var(--accent-primary)] shrink-0" />
            </button>
          ))}
        </section>
      </div>
    );
  }

  const courseCompletedNodes = completedNodeIds[activeCourse.id] || [];
  const totalNodes = activeCourse.nodes.length;
  const pct = Math.round((courseCompletedNodes.length / totalNodes) * 100);
  const nextNode =
    activeCourse.nodes.find((n) => !courseCompletedNodes.includes(n.id)) ||
    activeCourse.nodes[activeCourse.nodes.length - 1];

  return (
    <div className="h-full flex flex-col bg-[var(--bg-canvas)] relative">
      {/* Top Status Strip */}
      <header
        className="px-4 pb-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 shrink-0"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-display text-lg font-bold text-[var(--text-primary)] truncate">
            My Courses
          </h1>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--warm-tint)] text-xs font-display font-bold text-[var(--warm-text)] tabular-nums">
            <Flame size={14} weight="fill" className="text-[var(--warm)]" />
            {streak}d
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-tint)] text-xs font-display font-bold text-[var(--accent-text)] tabular-nums">
            <Lightning size={14} weight="fill" className="text-[var(--accent-primary)]" />
            {xp} XP
          </span>
        </div>

        <button
          type="button"
          onClick={() => onReplayTutorial(activeCourse)}
          aria-label="Show lesson guide"
          className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5 active:scale-[0.97] transition-transform shrink-0"
        >
          <Question size={16} weight="bold" className="text-[var(--accent-primary)]" />
          <span>Guide</span>
        </button>
      </header>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 pb-28 space-y-5">
        {/* Enrolled Course Switcher Pills */}
        {enrolledCourses.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {enrolledCourses.map((course) => {
              const selected = course.id === activeCourse.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => onSelectCourse(course.id)}
                  className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-display font-semibold transition-all ${
                    selected
                      ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {course.badgeCode}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Course / Last Session Card with 3-Dots Menu */}
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] overflow-hidden">
          <div
            className="px-4 py-3 flex items-center justify-between gap-2 border-b border-[var(--border-hairline)]"
            style={{ backgroundColor: activeCourse.surfaceTint }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-xl bg-white/95 border flex items-center justify-center shrink-0"
                style={{
                  borderColor: activeCourse.borderTint,
                  color: activeCourse.solidColor,
                }}
              >
                <SubjectIcon subjectKey={activeCourse.subjectKey} size={19} />
              </div>
              <div className="min-w-0">
                <p
                  className="text-xs font-display font-semibold truncate"
                  style={{ color: activeCourse.accentText }}
                >
                  Last Session · {activeCourse.unitCode}
                </p>
                <p className="text-[11px] text-[#475569] truncate">
                  {activeCourse.title}
                </p>
              </div>
            </div>

            <CourseActionsMenu
              course={activeCourse}
              isEnrolled={true}
              onRate={onRateCourse}
              onShare={onShareCourse}
              onUnenroll={onUnenrollCourse}
              compact
            />
          </div>

          <div className="p-4 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug">
                {activeCourse.unitTitle}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Next up: <span className="font-semibold text-[var(--text-primary)]">{nextNode.label}</span>
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[var(--text-secondary)] font-medium">
                  {courseCompletedNodes.length} of {totalNodes} steps completed
                </span>
                <span className="font-display font-bold text-[var(--accent-primary)]">
                  {pct}%
                </span>
              </div>
              <div
                className="w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-[var(--success)] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onStartNode(activeCourse, nextNode)}
                className="flex-1 min-h-[46px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <span>{getCourseCta(pct)}</span>
                <ArrowRight size={16} weight="bold" />
              </button>

              <button
                type="button"
                onClick={() => onOpenCourseIntro(activeCourse.id)}
                aria-label="Course Introduction"
                className="min-h-[46px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-display font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 active:scale-[0.98] transition-transform shrink-0"
              >
                <Info size={16} className="text-[var(--accent-primary)]" />
                <span>Intro</span>
              </button>
            </div>
          </div>
        </section>

        {/* Chapter Steps */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Course modules
            </h3>
            <button
              type="button"
              onClick={() => setCourseDrawerOpen(true)}
              className="text-xs font-display font-semibold text-[var(--accent-primary)]"
            >
              All enrolled ({enrolledCourses.length})
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden">
            {activeCourse.nodes.map((node, index) => {
              const completed = courseCompletedNodes.includes(node.id);
              const isCurrent = !completed && node.id === nextNode.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => onStartNode(activeCourse, node)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left active:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 relative ${
                        completed
                          ? 'bg-[var(--success-tint)] text-[var(--success)] border border-[var(--success-border)]'
                          : isCurrent
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
                      }`}
                    >
                      {isCurrent && (
                        <span
                          className="absolute -inset-1 rounded-full border-2 border-[var(--accent-primary)]/40 animate-node-ring pointer-events-none"
                          aria-hidden="true"
                        />
                      )}
                      <NodeKindIcon kind={node.kind} completed={completed} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                        Step {index + 1} · {node.duration} · +{node.xp} XP
                      </p>
                      <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                        {node.label}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0">
                    {completed ? (
                      <CheckCircle size={20} weight="fill" className="text-[var(--success)]" />
                    ) : isCurrent ? (
                      <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-tint)] text-[var(--accent-text)] font-display text-xs font-semibold">
                        Open
                      </span>
                    ) : (
                      <ArrowRight size={16} className="text-[var(--text-muted)]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* All Enrolled Courses Sheet (with 3-Dots Menu per course) */}
      {courseDrawerOpen && (
        <div
          className="fixed inset-0 z-40 max-w-[460px] mx-auto bg-slate-900/45 flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="My Enrolled Courses"
          onClick={() => setCourseDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-[var(--bg-surface)] rounded-t-3xl border-t border-[var(--border-hairline)] p-5 space-y-4"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                My Courses ({enrolledCourses.length})
              </h2>
              <button
                type="button"
                onClick={() => setCourseDrawerOpen(false)}
                aria-label="Close enrolled courses"
                className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)]"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto scroll-contain">
              {enrolledCourses.map((course) => {
                const doneCount = (completedNodeIds[course.id] || []).length;
                const coursePct = Math.round((doneCount / course.nodes.length) * 100);
                const isSelected = course.id === activeCourse.id;
                return (
                  <div
                    key={course.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-tint-border)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCourse(course.id);
                        setCourseDrawerOpen(false);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="font-display text-sm font-bold text-[var(--text-primary)] line-clamp-1">
                        {course.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] tabular-nums mt-0.5">
                        {coursePct}% completed · {doneCount}/{course.nodes.length} steps
                      </p>
                    </button>

                    <CourseActionsMenu
                      course={course}
                      isEnrolled={true}
                      onRate={(c) => {
                        setCourseDrawerOpen(false);
                        onRateCourse(c);
                      }}
                      onShare={onShareCourse}
                      onUnenroll={(c) => {
                        setCourseDrawerOpen(false);
                        onUnenrollCourse(c);
                      }}
                      compact
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                setCourseDrawerOpen(false);
                onGoCatalog();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              Browse Course Catalog
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
