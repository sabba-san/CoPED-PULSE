import React from 'react';
import { SubjectIcon } from './SubjectVisual';
import { getPlanarTokens } from './PlanarCourseCard';

/**
 * Executive UUM institutional banners and crisp academic course thumbnails.
 * Replaces playful SVG circles/zig-zags with structured UUM Navy & Gold authority.
 */
export function CourseSpotlightBanner({ course, badgeText }) {
  return (
    <div
      className="relative w-full h-36 rounded-xl overflow-hidden flex flex-col justify-between p-4 border border-[#1E3A8A]/30"
      style={{
        backgroundColor: '#002870',
      }}
    >
      {/* Subtle architectural grid lines + UUM Gold top trim */}
      <div
        className="pointer-events-none absolute top-0 inset-x-0 h-1"
        style={{ backgroundColor: '#C59B27' }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Top bar: Institutional pill + Course code */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        {badgeText ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-white/15 text-white text-[11px] font-semibold tracking-wide border border-white/20">
            {badgeText}
          </span>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-widest text-[#E5C86A]">
            UUM · CoPED
          </span>
        )}
        <span className="px-2 py-0.5 rounded-md bg-black/25 border border-white/15 font-mono text-[11px] font-semibold text-white/95">
          {course.courseCode || course.badgeCode}
        </span>
      </div>

      {/* Bottom bar: Institution metadata + refined icon tile */}
      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#E5C86A] truncate">
            {course.institution || 'Universiti Utara Malaysia'}
          </p>
          <p className="text-[12px] text-white/80 truncate mt-0.5">
            {course.level || course.faculty || 'Micro-Credential Program'}
          </p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-white/12 border border-white/20 text-white flex items-center justify-center shrink-0">
          <SubjectIcon subjectKey={course.subjectKey} size={20} weight="regular" />
        </div>
      </div>
    </div>
  );
}

export function CourseTileThumb({ course }) {
  const t = getPlanarTokens(course.colorKey);
  return (
    <div
      className="relative w-14 h-14 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
      style={{
        color: t.accent,
      }}
    >
      <div
        className="absolute top-0 inset-x-0 h-[3px]"
        style={{ backgroundColor: t.accent }}
      />
      <SubjectIcon subjectKey={course.subjectKey} size={22} weight="regular" className="relative z-10" />
    </div>
  );
}
