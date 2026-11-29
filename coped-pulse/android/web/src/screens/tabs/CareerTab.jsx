import React from 'react';
import {
  ArrowRight,
  Certificate,
  CheckCircle,
  Clock,
  GraduationCap,
} from '@phosphor-icons/react';
import { SubjectIcon } from '../../components/SubjectVisual';
import { CAREER_TRACKS, COURSES } from '../../data/curriculum';

export function CareerTab({
  enrolledIds,
  completedNodeIds,
  onEnrollTrack,
  onOpenCourseIntro,
}) {
  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-24 space-y-5"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
    >
      <header className="space-y-1">
        <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Learning Pathways
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Structured certification and exam tracks curated by UUM CoPED.
        </p>
      </header>

      <div className="space-y-4">
        {CAREER_TRACKS.map((track) => {
          const includedCourses = COURSES.filter((c) => track.courseIds.includes(c.id));
          const allEnrolled = track.courseIds.every((id) => enrolledIds.includes(id));
          const completedCoursesCount = includedCourses.filter((c) => {
            const done = completedNodeIds[c.id] || [];
            return done.length >= c.nodes.length;
          }).length;
          const pct = Math.round((completedCoursesCount / includedCourses.length) * 100);

          return (
            <section
              key={track.id}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-xs font-display font-semibold text-[var(--accent-text)]">
                  <GraduationCap size={14} weight="duotone" />
                  {track.badge}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
                  <Clock size={14} />
                  {track.duration}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug">
                  {track.title}
                </h2>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {track.provider}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                  {track.outcomes}
                </p>
              </div>

              {/* Pathway Progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-[var(--text-secondary)] font-medium">
                    Pathway progress
                  </span>
                  <span className="font-display font-bold text-[var(--text-primary)]">
                    {completedCoursesCount} of {includedCourses.length} courses
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--success)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Included Courses — tapping opens Course Introduction first */}
              <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden">
                {includedCourses.map((course) => {
                  const isDone = (completedNodeIds[course.id] || []).length >= course.nodes.length;
                  return (
                    <button
                      key={course.id}
                      type="button"
                      onClick={() => onOpenCourseIntro(course.id)}
                      className="w-full p-3 flex items-center justify-between gap-2.5 text-left active:bg-[var(--bg-subtle)] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: course.surfaceTint,
                            color: course.solidColor,
                          }}
                        >
                          <SubjectIcon subjectKey={course.subjectKey} size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
                            {course.title}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {course.duration} · Tap to view intro
                          </p>
                        </div>
                      </div>
                      {isDone ? (
                        <CheckCircle size={18} weight="fill" className="text-[var(--success)] shrink-0" />
                      ) : (
                        <ArrowRight size={15} className="text-[var(--text-muted)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onEnrollTrack(track.courseIds)}
                className={`w-full min-h-[46px] rounded-xl font-display text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform ${
                  allEnrolled
                    ? 'bg-[var(--success-tint)] border border-[var(--success-border)] text-[var(--success-text)]'
                    : 'bg-[var(--accent-primary)] text-white'
                }`}
              >
                {allEnrolled ? (
                  <>
                    <CheckCircle size={17} weight="fill" />
                    <span>Open in My Courses</span>
                  </>
                ) : (
                  <>
                    <Certificate size={17} weight="duotone" />
                    <span>Enroll in Pathway</span>
                    <ArrowRight size={15} weight="bold" />
                  </>
                )}
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
