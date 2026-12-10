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

export function SubjectIcon({ subjectKey, size = 20, weight = 'regular', className = '' }) {
  const Icon = SUBJECT_ICONS[subjectKey] || TerminalWindow;
  return <Icon size={size} weight={weight} className={className} aria-hidden="true" />;
}

/**
 * Clean executive UUM academic header banner for course overview screens
 */
export function SubjectBanner({ course, compact = false }) {
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-between ${
        compact ? 'h-16 px-4' : 'h-20 px-4'
      } bg-[#002870] border-b-2 border-[#C59B27]`}
    >
      <div className="relative z-10 flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-lg bg-white/12 border border-white/20 flex items-center justify-center text-white shrink-0">
          <SubjectIcon subjectKey={course.subjectKey} size={20} weight="regular" />
        </div>
        <div className="min-w-0">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#E5C86A] truncate">
            {course.institution}
          </span>
          <p className="text-xs font-medium text-white/85 truncate">{course.level}</p>
        </div>
      </div>

      <span className="relative z-10 px-2.5 py-1 rounded-md bg-black/25 border border-white/20 font-mono text-[11px] font-semibold text-white shrink-0">
        {course.courseCode || course.badgeCode}
      </span>
    </div>
  );
}
