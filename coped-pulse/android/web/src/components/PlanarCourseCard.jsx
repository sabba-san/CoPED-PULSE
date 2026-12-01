import React from 'react';
import { ArrowRight, CaretRight, Play } from '@phosphor-icons/react';
import { CourseActionsMenu } from './CourseActionsMenu';
import { SubjectIcon } from './SubjectVisual';

const VALID_KEYS = new Set(['blue', 'emerald', 'amber', 'indigo', 'teal']);

export function getPlanarTokens(colorKey) {
  const k = VALID_KEYS.has(colorKey) ? colorKey : 'blue';
  return {
    bg: `var(--planar-${k}-bg)`,
    border: `var(--planar-${k}-border)`,
    accent: `var(--planar-${k}-accent)`,
    pillBg: `var(--planar-${k}-pill-bg)`,
    pillBorder: `var(--planar-${k}-pill-border)`,
    text: `var(--planar-${k}-text)`,
    title: `var(--planar-${k}-title)`,
    track: `var(--planar-${k}-track)`,
  };
}

export function CatalogPlanarCard({
  course,
  isEnrolled = false,
  progressPct = 0,
  onOpenCourseIntro,
  onPrimaryAction,
  onRateCourse,
  onShareCourse,
  onUnenrollCourse,
  animDelayMs = 0,
}) {
  const t = getPlanarTokens(course.colorKey);
  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const ctaLabel = isEnrolled
    ? progressPct >= 100
      ? 'Review Module'
      : 'Resume Module'
    : isCommercial
    ? 'Enroll Now'
    : 'Start Learning';

  const handleCardKeyDown = (e) => {
    if (e.target.closest('button, a')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpenCourseIntro(course.id);
    }
  };

  return (
    <article
      onClick={() => onOpenCourseIntro(course.id)}
      role="button"
      tabIndex={0}
      onKeyDown={handleCardKeyDown}
      className="animate-card-rise pressable w-full rounded-2xl p-4 flex flex-col cursor-pointer"
      style={{
        backgroundColor: t.bg,
        border: `1px solid ${t.border}`,
        borderLeft: `4px solid ${t.accent}`,
        animationDelay: `${animDelayMs}ms`,
      }}
    >
      {/* Top row: Icon tile + Course identity + Status/Menu */}
      <div className="flex items-start gap-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white"
          style={{ backgroundColor: t.accent }}
        >
          <SubjectIcon subjectKey={course.subjectKey} size={22} weight="bold" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4
              className="font-display text-[15px] font-bold leading-snug line-clamp-2"
              style={{ color: t.title }}
            >
              {course.title}
            </h4>
            <CourseActionsMenu
              course={course}
              isEnrolled={isEnrolled}
              onRate={onRateCourse}
              onShare={onShareCourse}
              onUnenroll={onUnenrollCourse}
              compact
            />
          </div>

          <p className="text-[12.5px] text-[var(--text-secondary)] leading-tight mt-0.5 truncate">
            {course.instructor}
            {course.faculty ? ` · ${course.faculty}` : ''}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="font-mono text-[11px] tracking-wide text-[var(--text-muted)]">
              {course.courseCode || course.badgeCode}
            </span>
            {isEnrolled && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-display font-semibold tabular-nums bg-[var(--success-tint)] text-[var(--success-text)] border border-[var(--success-border)]">
                Enrolled · {progressPct}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Meta pills row */}
      {course.metaPills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {course.metaPills.slice(0, 3).map((pill) => (
            <span
              key={pill}
              className="px-2.5 py-0.5 rounded-full text-[11px] font-medium"
              style={{
                backgroundColor: t.pillBg,
                color: t.text,
                border: `1px solid ${t.pillBorder}`,
              }}
            >
              {pill}
            </span>
          ))}
        </div>
      )}

      {/* Bottom row: Price / Free pill + Primary Action */}
      <div
        className="flex items-center justify-between gap-2 mt-3.5 pt-3 border-t"
        style={{ borderColor: t.border }}
      >
        {isCommercial ? (
          <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
            RM {Number(course.price).toFixed(2)}
          </span>
        ) : (
          <span
            className="px-2.5 py-1 rounded-full text-xs font-display font-semibold"
            style={{
              backgroundColor: 'var(--success-tint)',
              color: 'var(--success-text)',
              border: '1px solid var(--success-border)',
            }}
          >
            Free
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onPrimaryAction) {
              onPrimaryAction(course);
            } else {
              onOpenCourseIntro(course.id);
            }
          }}
          className="pressable min-h-[38px] px-4 rounded-xl text-xs font-display font-semibold text-white inline-flex items-center justify-center gap-1.5 shrink-0"
          style={{ backgroundColor: t.accent }}
        >
          <span>{ctaLabel}</span>
          {isEnrolled ? (
            <CaretRight size={13} weight="bold" aria-hidden="true" />
          ) : (
            <Play size={11} weight="fill" aria-hidden="true" />
          )}
        </button>
      </div>
    </article>
  );
}

export function SearchResultPlanarCard({
  course,
  isEnrolled = false,
  onClick,
  animDelayMs = 0,
}) {
  const t = getPlanarTokens(course.colorKey);
  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const moduleCount = course.syllabusModules?.length || course.nodes?.length || 4;
  const badgeText = isEnrolled ? 'Enrolled' : course.accreditationBadge || 'Verified';

  return (
    <button
      type="button"
      onClick={onClick}
      className="animate-card-rise pressable w-full p-3.5 rounded-[14px] flex flex-col text-left"
      style={{
        backgroundColor: t.bg,
        border: `1px solid ${t.border}`,
        borderLeft: `4px solid ${t.accent}`,
        animationDelay: `${animDelayMs}ms`,
      }}
    >
      <div className="flex items-start justify-between gap-2.5 w-full">
        <div
          className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
          style={{ backgroundColor: t.accent }}
        >
          <SubjectIcon subjectKey={course.subjectKey} size={20} weight="bold" />
        </div>

        <div className="flex-1 min-w-0 pr-1">
          <h3
            className="font-display text-[15px] font-bold leading-snug line-clamp-2"
            style={{ color: t.title }}
          >
            {course.title}
          </h3>
        </div>

        <span
          className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-display font-semibold"
          style={{
            backgroundColor: isEnrolled ? 'var(--success-tint)' : t.pillBg,
            color: isEnrolled ? 'var(--success-text)' : t.text,
            border: `1px solid ${isEnrolled ? 'var(--success-border)' : t.pillBorder}`,
          }}
        >
          {badgeText}
        </span>
      </div>

      <div className="flex items-center justify-between w-full mt-2.5 pt-0.5 pl-[50px] gap-2">
        <p className="text-[12px] text-[var(--text-secondary)] truncate">
          {course.instructor} · {moduleCount} modules
        </p>

        {isCommercial ? (
          <span className="font-mono text-[13px] font-bold text-[var(--text-primary)] tabular-nums shrink-0">
            RM {course.price}
          </span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-display text-[11px] font-bold bg-[var(--success-tint)] text-[var(--success-text)] border border-[var(--success-border)] shrink-0">
            Free
          </span>
        )}
      </div>
    </button>
  );
}

export function SearchPathwayPlanarCard({ role, onClick, animDelayMs = 0 }) {
  const t = getPlanarTokens('indigo');
  return (
    <button
      type="button"
      onClick={onClick}
      className="animate-card-rise pressable w-full p-3.5 rounded-[14px] flex flex-col text-left"
      style={{
        backgroundColor: t.bg,
        border: `1px solid ${t.border}`,
        borderLeft: `4px solid ${t.accent}`,
        animationDelay: `${animDelayMs}ms`,
      }}
    >
      <div className="flex items-start justify-between gap-2.5 w-full">
        <div
          className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0"
          style={{ backgroundColor: t.accent }}
        >
          <SubjectIcon subjectKey="analytics" size={20} weight="bold" />
        </div>

        <div className="flex-1 min-w-0 pr-1">
          <h3
            className="font-display text-[15px] font-bold leading-snug line-clamp-2"
            style={{ color: t.title }}
          >
            {role.title}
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
          Pathway
        </span>
      </div>

      <div className="flex items-center justify-between w-full mt-2.5 pt-0.5 pl-[50px] gap-2">
        <p className="text-[12px] text-[var(--text-secondary)] truncate">
          {role.credentialLabel} · {role.courseIds.length} courses
        </p>

        <span
          className="inline-flex items-center gap-0.5 font-display text-[12px] font-semibold shrink-0"
          style={{ color: t.text }}
        >
          <span>Explore</span>
          <ArrowRight size={14} weight="bold" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}
