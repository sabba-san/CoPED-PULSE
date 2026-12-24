import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkSimple,
  BookOpen,
  CaretDown,
  CaretRight,
  CaretUp,
  Check,
  CheckCircle,
  DownloadSimple,
  FileText,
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
import { getRequiredAssignmentStatus, useAssignmentVersion } from '../../data/assignmentStore';
import { COURSES } from '../../data/curriculum';
import { coursePriceLabel } from '../../config/learningConfig';
import { useI18n } from '../../i18n/I18nContext';

function NodeKindIcon({ kind, completed }) {
  if (completed) return <Check size={14} weight="bold" />;
  if (kind === 'concept') return <Play size={13} weight="fill" />;
  if (kind === 'sandbox') return <SlidersHorizontal size={14} weight="bold" />;
  if (kind === 'notes') return <FileText size={14} weight="regular" />;
  if (kind === 'quiz') return <ListChecks size={14} weight="bold" />;
  return <Trophy size={14} weight="duotone" />;
}

// shortcut: falls back to the stored profile because App.jsx does not pass `user` yet; drop once it does
function readStoredEmail() {
  try {
    return JSON.parse(localStorage.getItem('coped_pulse_profile_v2'))?.email || '';
  } catch {
    return '';
  }
}

/** Chapters all done but required assignments not passed yet: certificate is still locked. */
function PendingCertNote({ course, status, onOpenTask }) {
  const { t } = useI18n();
  const task = status.pendingAssignments[0];
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[11px] font-display font-semibold tabular-nums">
          {t('myCourses.chaptersPill', { done: course.nodes.length, total: course.nodes.length })}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[var(--uum-gold-tint)] border border-[var(--uum-gold-border)] text-[var(--uum-gold-text)] text-[11px] font-display font-semibold">
          {t('myCourses.assignPending', { count: status.pending })}
        </span>
      </div>
      <div className="rounded-xl bg-[var(--uum-gold-tint)] p-3 flex items-start justify-between gap-2">
        <p className="text-[12.5px] text-[var(--uum-gold-text)] leading-relaxed">
          {task?.title
            ? t('myCourses.certUnlocksOn', { title: task.title })
            : t('assign.pendingForCert', { count: status.pending })}
        </p>
        <button
          type="button"
          onClick={() => onOpenTask(task)}
          className="shrink-0 text-[12.5px] font-display font-semibold text-[var(--accent-text)] inline-flex items-center gap-0.5"
        >
          <span>{t('myCourses.viewTask')}</span>
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function LearnTab({
  isAuthenticated = false,
  enrolledIds = [],
  savedIds = [],
  lastSession = null,
  onOpenSignIn,
  onOpenCourseIntro,
  onToggleSaveCourse,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
  completedNodeIds = {},
  onGoCatalog,
  onGoProfile,
  onStartNode,
  onReplayTutorial,
  user = null,
}) {
  const { t, len } = useI18n();
  const assignmentVersion = useAssignmentVersion();
  const learnerEmail = user?.email || readStoredEmail();
  const chaptersDone = (course) =>
    course.nodes.length > 0 && (completedNodeIds[course.id] || []).length >= course.nodes.length;
  // Opens the lesson's Tasks section for the assignment's module
  const openTask = (course, task) =>
    onStartNode(course, course.nodes.find((n) => n.id === task?.moduleId) || course.nodes[0], 2, undefined, 'tasks');
  const [subTab, setSubTab] = useState('active'); // 'active' | 'completed' | 'saved'
  const [expandedCourses, setExpandedCourses] = useState({});

  const enrolledCourses = useMemo(
    () =>
      enrolledIds
        .map((id) => COURSES.find((c) => c.id === id))
        .filter(Boolean),
    [enrolledIds]
  );

  const activeCourses = useMemo(
    () =>
      enrolledCourses.filter(
        (course) => !chaptersDone(course) || !getRequiredAssignmentStatus(course.id, learnerEmail).passed
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enrolledCourses, completedNodeIds, learnerEmail, assignmentVersion]
  );

  const completedCourses = useMemo(
    () =>
      enrolledCourses.filter(
        (course) => chaptersDone(course) && getRequiredAssignmentStatus(course.id, learnerEmail).passed
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enrolledCourses, completedNodeIds, learnerEmail, assignmentVersion]
  );

  const savedCourses = useMemo(
    () =>
      savedIds
        .map((id) => COURSES.find((c) => c.id === id))
        .filter(Boolean),
    [savedIds]
  );

  const toggleExpanded = (courseId) => {
    setExpandedCourses((prev) => ({
      ...prev,
      [courseId]: !prev[courseId],
    }));
  };

  // Spotlight active course
  const heroCourse =
    (lastSession && activeCourses.find((c) => c.id === lastSession.courseId)) ||
    activeCourses[0] ||
    null;

  const otherActiveCourses = heroCourse
    ? activeCourses.filter((c) => c.id !== heroCourse.id)
    : [];

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]"
      style={{
        paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col w-full space-y-5">
        {/* Clean 3-Tab Segmented Switcher */}
        <div
          role="tablist"
          aria-label={t('myCourses.title')}
          className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl"
        >
          {[
            { id: 'active', label: t('myCourses.tabActive', { count: activeCourses.length }) },
            { id: 'completed', label: t('myCourses.tabCompleted', { count: completedCourses.length }) },
            { id: 'saved', label: t('myCourses.tabSaved', { count: savedCourses.length }) },
          ].map((tabItem) => {
            const active = subTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tabItem.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-[12.5px] font-display text-center transition-colors truncate ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                    : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                }`}
              >
                {tabItem.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ACTIVE */}
        {subTab === 'active' && (
          <div className="flex flex-col gap-5">
            {!isAuthenticated ? (
              <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-6 text-center space-y-4 card-elevated">
                <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center">
                  <BookOpen size={24} weight="duotone" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                    {t('myCourses.guestTitle')}
                  </h2>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {t('myCourses.guestDesc')}
                  </p>
                </div>
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onOpenSignIn}
                    className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <SignIn size={17} weight="bold" aria-hidden="true" />
                    <span>{t('myCourses.signInCta')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onGoCatalog}
                    className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
                  >
                    {t('myCourses.browseCatalog')}
                  </button>
                </div>
              </section>
            ) : activeCourses.length === 0 ? (
              <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-3 card-elevated">
                <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center">
                  <BookOpen size={24} weight="duotone" aria-hidden="true" />
                </div>
                <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                  {t('myCourses.emptyActiveTitle')}
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-xs mx-auto leading-relaxed">
                  {t('myCourses.emptyActiveDesc')}
                </p>
                <button
                  type="button"
                  onClick={onGoCatalog}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <span>{t('myCourses.browseCatalog')}</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </section>
            ) : (
              <>
                {/* Continue Learning Spotlight Card */}
                {heroCourse && (() => {
                  const tok = getPlanarTokens(heroCourse.colorKey);
                  const doneNodes = completedNodeIds[heroCourse.id] || [];
                  const pct = Math.round((doneNodes.length / Math.max(1, heroCourse.nodes.length)) * 100);
                  const nextNode =
                    (lastSession?.courseId === heroCourse.id &&
                      heroCourse.nodes.find((n) => n.id === lastSession.nodeId)) ||
                    heroCourse.nodes.find((n) => !doneNodes.includes(n.id)) ||
                    heroCourse.nodes[0];
                  const nextTitle =
                    lastSession?.courseId === heroCourse.id && lastSession.topicTitle
                      ? lastSession.topicTitle
                      : nextNode.label;

                  return (
                    <article
                      className="flex flex-col rounded-2xl p-5 card-elevated gap-4"
                      style={{
                        backgroundColor: tok.bg,
                        border: `1px solid ${tok.border}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-display font-semibold"
                          style={{
                            backgroundColor: tok.pillBg,
                            color: tok.text,
                          }}
                        >
                          {heroCourse.topic || heroCourse.badgeCode} · {t('myCourses.inProgressPill')}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[12px] font-display font-bold tabular-nums"
                            style={{ color: tok.text }}
                          >
                            {pct}%
                          </span>
                          <CourseActionsMenu
                            course={heroCourse}
                            isEnrolled={true}
                            isSaved={savedIds.includes(heroCourse.id)}
                            onToggleSave={onToggleSaveCourse}
                            onRate={onRateCourse}
                            onShare={onShareCourse}
                            onUnenroll={onUnenrollCourse}
                            compact
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <h2
                          onClick={() => onOpenCourseIntro(heroCourse.id)}
                          className="font-display text-[18px] leading-6 font-bold tracking-tight cursor-pointer"
                          style={{ color: tok.title }}
                        >
                          {heroCourse.title}
                        </h2>
                        <p className="text-[13px] text-[var(--text-secondary)] truncate">
                          {t('myCourses.upNext', { topic: nextTitle })}
                        </p>
                      </div>

                      {chaptersDone(heroCourse) && (
                        <PendingCertNote
                          course={heroCourse}
                          status={getRequiredAssignmentStatus(heroCourse.id, learnerEmail)}
                          onOpenTask={(task) => openTask(heroCourse, task)}
                        />
                      )}

                      <div
                        className="w-full h-2 rounded-full overflow-hidden"
                        style={{ backgroundColor: tok.track }}
                      >
                        <div
                          className="w-full h-full rounded-full transition-transform duration-300 motion-reduce:transition-none"
                          style={{
                            transform: `translateX(${(pct > 0 ? Math.max(pct, 6) : 0) - 100}%)`,
                            backgroundColor: tok.accent,
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onStartNode(
                            heroCourse,
                            nextNode,
                            lastSession?.courseId === heroCourse.id
                              ? lastSession.stage ?? nextNode.stage
                              : nextNode.stage,
                            nextTitle
                          )
                        }
                        className="pressable w-full h-11 text-white font-display text-[13.5px] font-semibold rounded-xl flex items-center justify-center gap-1.5"
                        style={{ backgroundColor: tok.accent }}
                      >
                        <span>{t('myCourses.continueLearning')}</span>
                        <ArrowRight size={16} weight="bold" aria-hidden="true" />
                      </button>
                    </article>
                  );
                })()}

                {/* Other Active Courses */}
                {otherActiveCourses.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <h3 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)]">
                      {t('myCourses.otherCourses')}
                    </h3>

                    {otherActiveCourses.map((course) => {
                      const tok = getPlanarTokens(course.colorKey);
                      const doneIds = completedNodeIds[course.id] || [];
                      const totalNodes = course.nodes.length;
                      const pct = Math.round((doneIds.length / Math.max(1, totalNodes)) * 100);
                      const nextNode =
                        course.nodes.find((n) => !doneIds.includes(n.id)) ||
                        course.nodes[totalNodes - 1];
                      const isExpanded = Boolean(expandedCourses[course.id]);

                      return (
                        <article
                          key={course.id}
                          className="flex flex-col rounded-2xl overflow-hidden card-elevated"
                          style={{
                            backgroundColor: tok.bg,
                            border: `1px solid ${tok.border}`,
                          }}
                        >
                          <div className="p-4 flex flex-col gap-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div
                                onClick={() => onOpenCourseIntro(course.id)}
                                className="flex flex-col gap-1 min-w-0 flex-1 cursor-pointer"
                              >
                                <span
                                  className="self-start px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                                  style={{ backgroundColor: tok.pillBg, color: tok.text }}
                                >
                                  {course.topic || course.badgeCode}
                                </span>
                                <h4
                                  className="font-display text-[15px] font-semibold leading-snug"
                                  style={{ color: tok.title }}
                                >
                                  {course.title}
                                </h4>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className="text-[12px] font-display font-bold tabular-nums"
                                  style={{ color: tok.text }}
                                >
                                  {pct}%
                                </span>
                                <CourseActionsMenu
                                  course={course}
                                  isEnrolled={true}
                                  isSaved={savedIds.includes(course.id)}
                                  onToggleSave={onToggleSaveCourse}
                                  onRate={onRateCourse}
                                  onShare={onShareCourse}
                                  onUnenroll={onUnenrollCourse}
                                  compact
                                />
                              </div>
                            </div>

                            <div
                              className="w-full h-1.5 rounded-full overflow-hidden"
                              style={{ backgroundColor: tok.track }}
                            >
                              <div
                                className="w-full h-full rounded-full transition-transform duration-300 motion-reduce:transition-none"
                                style={{ transform: `translateX(${pct - 100}%)`, backgroundColor: tok.accent }}
                              />
                            </div>

                            {chaptersDone(course) && (
                              <PendingCertNote
                                course={course}
                                status={getRequiredAssignmentStatus(course.id, learnerEmail)}
                                onOpenTask={(task) => openTask(course, task)}
                              />
                            )}

                            <div className="flex items-center justify-between pt-0.5">
                              <span className="text-[13px] text-[var(--text-secondary)] tabular-nums">
                                {t('myCourses.lessonProgress', { done: doneIds.length, total: totalNodes })}
                              </span>
                              <button
                                type="button"
                                onClick={() => onStartNode(course, nextNode)}
                                className="text-[13px] font-display font-semibold flex items-center gap-0.5"
                                style={{ color: tok.text }}
                              >
                                <span>{pct === 0 ? t('myCourses.start') : t('myCourses.resume')}</span>
                                <CaretRight size={15} weight="bold" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {/* Expandable Steps Drawer */}
                          <div className="border-t" style={{ borderColor: tok.border }}>
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpanded(course.id)}
                              className="w-full h-9 px-4 flex items-center justify-center gap-1.5 font-display text-[11.5px] font-semibold text-[var(--text-secondary)]"
                            >
                              {isExpanded ? (
                                <>
                                  <CaretUp size={13} weight="bold" aria-hidden="true" />
                                  <span>{t('myCourses.hideSteps')}</span>
                                </>
                              ) : (
                                <>
                                  <CaretDown size={13} weight="bold" aria-hidden="true" />
                                  <span>{t('myCourses.showSteps', { count: totalNodes })}</span>
                                </>
                              )}
                            </button>

                            {isExpanded && (
                              <div className="border-t bg-[var(--bg-surface)]" style={{ borderColor: tok.border }}>
                                <div className="divide-y divide-[var(--border-hairline)]">
                                  {course.nodes.map((node, stepIdx) => {
                                    const completed = doneIds.includes(node.id);
                                    const isCurrent = !completed && node.id === nextNode.id;

                                    return (
                                      <button
                                        key={node.id}
                                        type="button"
                                        onClick={() => onStartNode(course, node)}
                                        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left active:bg-[var(--bg-subtle)]"
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <span
                                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                                              completed
                                                ? 'bg-[var(--success-tint)] text-[var(--success)]'
                                                : isCurrent
                                                ? 'bg-[var(--accent-primary)] text-white'
                                                : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                                            }`}
                                          >
                                            <NodeKindIcon kind={node.kind} completed={completed} />
                                          </span>
                                          <div className="min-w-0">
                                            <p className="font-display text-[10.5px] text-[var(--text-muted)] tabular-nums">
                                              {t('myCourses.stepLabel', { num: stepIdx + 1 })} · {node.duration}
                                            </p>
                                            <p className="font-display text-xs font-semibold text-[var(--text-primary)] truncate">
                                              {node.label}
                                            </p>
                                          </div>
                                        </div>

                                        {completed ? (
                                          <CheckCircle size={17} weight="fill" className="text-[var(--success)] shrink-0" />
                                        ) : isCurrent ? (
                                          <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--accent-text)] font-display text-[10.5px] font-semibold shrink-0">
                                            {t('myCourses.next')}
                                          </span>
                                        ) : (
                                          <CaretRight size={14} className="text-[var(--text-muted)] shrink-0" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>

                                <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 bg-[var(--bg-canvas)]">
                                  <button
                                    type="button"
                                    onClick={() => onOpenCourseIntro(course.id)}
                                    className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-display font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5"
                                  >
                                    <Info size={14} className="text-[var(--accent-primary)]" />
                                    <span>{t('myCourses.courseInfo')}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onReplayTutorial(course)}
                                    className="h-9 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-display font-semibold text-[var(--text-secondary)] inline-flex items-center gap-1.5"
                                  >
                                    <Question size={14} className="text-[var(--accent-primary)]" />
                                    <span>{t('myCourses.lessonGuide')}</span>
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
              </>
            )}
          </div>
        )}

        {/* TAB 2: COMPLETED */}
        {subTab === 'completed' && (
          <div className="flex flex-col gap-3">
            {completedCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 bg-[var(--bg-surface)] rounded-2xl text-center card-elevated border border-[var(--border-hairline)]/60">
                <div className="w-12 h-12 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--success)] mb-3">
                  <CheckCircle size={24} weight="duotone" aria-hidden="true" />
                </div>
                <h4 className="font-display text-[17px] font-bold text-[var(--text-primary)] mb-1">
                  {t('myCourses.emptyCompletedTitle')}
                </h4>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-xs mb-4 leading-relaxed">
                  {t('myCourses.emptyCompletedDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => setSubTab('active')}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <span>{t('myCourses.continueLearning')}</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            ) : (
              completedCourses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 gap-2"
                >
                  <span className="self-start px-2.5 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[11px] font-display font-semibold">
                    {t('common.completed')}
                  </span>
                  <h4
                    onClick={() => onOpenCourseIntro(course.id)}
                    className="font-display text-[15px] font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    {course.title}
                  </h4>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[13px] text-[var(--text-secondary)]">
                      {t('myCourses.gradeLabel')}
                    </span>
                    <button
                      type="button"
                      onClick={onGoProfile}
                      className="text-[var(--accent-text)] text-[13px] font-display font-semibold flex items-center gap-1"
                    >
                      <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                      <span>{t('myCourses.certificateBtn')}</span>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SAVED / BOOKMARKED */}
        {subTab === 'saved' && (
          <div className="flex flex-col gap-3">
            {savedCourses.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 bg-[var(--bg-surface)] rounded-2xl text-center card-elevated border border-[var(--border-hairline)]/60">
                <div className="w-12 h-12 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--accent-text)] mb-3">
                  <BookmarkSimple size={24} weight="duotone" aria-hidden="true" />
                </div>
                <h4 className="font-display text-[17px] font-bold text-[var(--text-primary)] mb-1">
                  {t('myCourses.emptySavedTitle')}
                </h4>
                <p className="text-[13px] text-[var(--text-secondary)] max-w-xs mb-4 leading-relaxed">
                  {t('myCourses.emptySavedDesc')}
                </p>
                <button
                  type="button"
                  onClick={onGoCatalog}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-[13px] font-medium inline-flex items-center gap-1.5"
                >
                  <span>{t('myCourses.browseCatalog')}</span>
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </button>
              </div>
            ) : (
              savedCourses.map((course) => {
                const tok = getPlanarTokens(course.colorKey);

                return (
                  <article
                    key={course.id}
                    onClick={() => onOpenCourseIntro(course.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.target.closest('button')) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenCourseIntro(course.id);
                      }
                    }}
                    className="pressable flex items-center justify-between gap-3 rounded-2xl p-4 card-elevated cursor-pointer"
                    style={{
                      backgroundColor: tok.bg,
                      border: `1px solid ${tok.border}`,
                    }}
                  >
                    <div className="flex flex-col gap-1 min-w-0 flex-1">
                      <span
                        className="self-start px-2 py-0.5 rounded-full text-[10px] font-display font-semibold"
                        style={{ backgroundColor: tok.pillBg, color: tok.text }}
                      >
                        {course.topic || course.badgeCode}
                      </span>
                      <h4
                        className="font-display text-[15px] font-semibold truncate"
                        style={{ color: tok.title }}
                      >
                        {course.title}
                      </h4>
                      <p className="text-[12.5px] text-[var(--text-secondary)] truncate">
                        {course.instructor} · {len(course.duration)} ·{' '}
                        <span className="font-semibold" style={{ color: tok.text }}>
                          {coursePriceLabel(course, t)}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={t('myCourses.unsave')}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveCourse?.(course.id);
                      }}
                      className="pressable w-9 h-9 rounded-xl bg-[var(--bg-surface)]/80 text-[var(--accent-primary)] flex items-center justify-center shrink-0"
                    >
                      <BookmarkSimple size={18} weight="fill" aria-hidden="true" />
                    </button>
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
