import React from 'react';
import { SubjectIcon } from './SubjectVisual';
import { getPlanarTokens } from './PlanarCourseCard';

/**
 * Offline-safe geometric SVG artwork for spotlight banners and course thumbnails.
 * Replaces external CDN images from code_apk_21.md so APK renders crisply offline.
 */
export function CourseSpotlightBanner({ course, badgeText }) {
  const t = getPlanarTokens(course.colorKey);

  return (
    <div
      className="relative w-full h-40 rounded-xl overflow-hidden flex items-end p-3.5"
      style={{
        background: `linear-gradient(135deg, ${t.accent} 0%, #0f172a 140%)`,
      }}
    >
      {/* Subtle geometric pattern */}
      <svg
        className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
        viewBox="0 0 360 160"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="300" cy="36" r="78" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="300" cy="36" r="46" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="52" cy="145" r="54" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M18 110 H120 L145 78 L180 128 L212 90 H345" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Top-left subject pill */}
      {badgeText && (
        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-[11px] font-display font-semibold border border-white/20">
          {badgeText}
        </span>
      )}

      {/* Right floating subject icon tile */}
      <div className="relative z-10 ml-auto flex items-center gap-2.5">
        <div className="px-2.5 py-1 rounded-lg bg-black/25 backdrop-blur-sm border border-white/15 font-mono text-[11px] font-semibold text-white/95">
          {course.courseCode || course.badgeCode}
        </div>
        <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm border border-white/25 text-white flex items-center justify-center">
          <SubjectIcon subjectKey={course.subjectKey} size={23} weight="bold" />
        </div>
      </div>
    </div>
  );
}

export function CourseTileThumb({ course }) {
  const t = getPlanarTokens(course.colorKey);
  return (
    <div
      className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
      style={{
        backgroundColor: t.pillBg,
        color: t.text,
        border: `1px solid ${t.pillBorder}`,
      }}
    >
      <svg
        className="pointer-events-none absolute -right-3 -bottom-3 w-12 h-12 opacity-20"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="28" cy="28" r="18" stroke="currentColor" strokeWidth="5" />
      </svg>
      <SubjectIcon subjectKey={course.subjectKey} size={27} weight="duotone" className="relative z-10" />
    </div>
  );
}
