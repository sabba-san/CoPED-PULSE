import React from 'react';
import {
  Briefcase,
  ChartBar,
  ChartLineUp,
  Cpu,
  Database,
  Function as FunctionIcon,
  MathOperations,
  ShieldCheck,
  TerminalWindow,
} from '@phosphor-icons/react';

const SUBJECT_ICONS = {
  ai: Cpu,
  python: TerminalWindow,
  linear: FunctionIcon,
  quadratic: ChartLineUp,
  fractions: MathOperations,
  data: ChartBar,
  security: ShieldCheck,
  analytics: Database,
  business: Briefcase,
};

export function SubjectIcon({ subjectKey, size = 20, weight = 'duotone', className = '' }) {
  const Icon = SUBJECT_ICONS[subjectKey] || TerminalWindow;
  return <Icon size={size} weight={weight} className={className} aria-hidden="true" />;
}

/**
 * Subtle geometric subject header banner for course overview screens
 */
export function SubjectBanner({ course, compact = false }) {
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-between ${
        compact ? 'h-20 px-4' : 'h-24 px-4'
      } border-b border-[var(--border-hairline)]`}
      style={{ backgroundColor: course.surfaceTint }}
    >
      <svg
        className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 opacity-20"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="72" cy="72" r="44" stroke={course.solidColor} strokeWidth="14" />
        <circle cx="72" cy="72" r="22" stroke={course.solidColor} strokeWidth="8" />
      </svg>

      <div className="relative z-10 flex items-center gap-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
          style={{ backgroundColor: course.solidColor }}
        >
          <SubjectIcon subjectKey={course.subjectKey} size={22} weight="bold" />
        </div>
        <div className="min-w-0">
          <span
            className="inline-block text-[11px] font-display font-semibold"
            style={{ color: course.accentText }}
          >
            {course.institution}
          </span>
          <p className="text-xs font-medium text-[#475569]">{course.level}</p>
        </div>
      </div>

      <span
        className="relative z-10 px-2.5 py-1 rounded-lg bg-white/90 border font-mono text-[11px] font-semibold"
        style={{ borderColor: course.borderTint, color: course.accentText }}
      >
        {course.courseCode || course.badgeCode}
      </span>
    </div>
  );
}
