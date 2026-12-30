import React from 'react';
import { useT } from '@/i18n/Preferences';

export const BookIcon = (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <line x1="9" y1="7" x2="16" y2="7" />
        <line x1="9" y1="11" x2="14" y2="11" />
    </svg>
);

export const COURSE_THEME_COLORS = [
    {
        key: 'blue',
        name: 'Royal Blue',
        hex: '#3B82F6',
        bg: 'bg-[#3B82F6]',
        text: 'text-white',
        border: 'border-[#3B82F6]',
        accent: '#3B82F6',
        badgeBg: 'bg-[#EFF6FF]',
        badgeText: 'text-[#1D4ED8]',
        badgeBorder: 'border-[#BFDBFE]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'emerald',
        name: 'Emerald Green',
        hex: '#10B981',
        bg: 'bg-[#10B981]',
        text: 'text-white',
        border: 'border-[#10B981]',
        accent: '#10B981',
        badgeBg: 'bg-[#ECFDF5]',
        badgeText: 'text-[#065F46]',
        badgeBorder: 'border-[#A7F3D0]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'amber',
        name: 'Warm Amber',
        hex: '#F59E0B',
        bg: 'bg-[#F59E0B]',
        text: 'text-[#111827]',
        border: 'border-[#F59E0B]',
        accent: '#F59E0B',
        badgeBg: 'bg-[#FFFBEB]',
        badgeText: 'text-[#92400E]',
        badgeBorder: 'border-[#FDE68A]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'navy',
        name: 'Deep Navy',
        hex: '#1E3A8A',
        bg: 'bg-[#1E3A8A]',
        text: 'text-white',
        border: 'border-[#1E3A8A]',
        accent: '#1E3A8A',
        badgeBg: 'bg-[#EFF6FF]',
        badgeText: 'text-[#1E3A8A]',
        badgeBorder: 'border-[#BFDBFE]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'rose',
        name: 'Crimson Rose',
        hex: '#E11D48',
        bg: 'bg-[#E11D48]',
        text: 'text-white',
        border: 'border-[#E11D48]',
        accent: '#E11D48',
        badgeBg: 'bg-[#FFF1F2]',
        badgeText: 'text-[#9F1239]',
        badgeBorder: 'border-[#FECDD3]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'charcoal',
        name: 'Classic Ink',
        hex: '#111827',
        bg: 'bg-[#111827]',
        text: 'text-white',
        border: 'border-[#111827]',
        accent: '#111827',
        badgeBg: 'bg-[#F3F4F6]',
        badgeText: 'text-[#111827]',
        badgeBorder: 'border-[#D1D5DB]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
    {
        key: 'white',
        name: 'Clean White',
        hex: '#FFFFFF',
        bg: 'bg-white',
        text: 'text-[#111827]',
        border: 'border-[#D1D5DB]',
        accent: '#9CA3AF',
        badgeBg: 'bg-white',
        badgeText: 'text-[#111827]',
        badgeBorder: 'border-[#D1D5DB]',
        label: 'UUM · CoPED',
        title: 'Applied Curriculum',
        agency: 'Universiti Utara Malaysia',
        icon: BookIcon,
    },
];

export const RANDOM_THEME_KEYS = COURSE_THEME_COLORS.filter((c) => c.key !== 'white').map((c) => c.key);
export const getRandomThemeKey = () =>
    RANDOM_THEME_KEYS[Math.floor(Math.random() * RANDOM_THEME_KEYS.length)];

// Build LOGO_CONFIG with color keys + legacy compatibility aliases
const colorMap = Object.fromEntries(COURSE_THEME_COLORS.map((c) => [c.key, c]));

export const LOGO_CONFIG = {
    ...colorMap,
    // Legacy industry aliases mapped cleanly to solid color themes
    maritime: colorMap.navy,
    capm: colorMap.amber,
    ai: colorMap.blue,
    cybersecurity: colorMap.emerald,
    child_protection: colorMap.charcoal,
    general: colorMap.charcoal,
};

const getCourseArtwork = (courseId, category) => {
    const id = Number(courseId);
    if (Number.isInteger(id) && id > 0) return `pattern-${((id - 1) % 8) + 1}`;

    const fallbackPatterns = {
        maritime: 3,
        ai: 2,
        child_protection: 6,
        cybersecurity: 5,
        capm: 4,
    };

    return `pattern-${fallbackPatterns[category] || 1}`;
};

export default function CourseLogoBadge({
    category = 'charcoal',
    size = 'tile', // 'tile' | 'badge' | 'icon'
    subtitle = null,
    courseId = null,
    coverImage = null,
    coverZoom = 1,
    coverX = 50,
    coverY = 50,
    artworkOnly = false,
    artworkCompact = false,
    className = '',
}) {
    const t = useT();
    const config = LOGO_CONFIG[category] || LOGO_CONFIG.charcoal || LOGO_CONFIG.general;
    const IconComponent = config.icon || BookIcon;
    const artwork = !coverImage && courseId ? getCourseArtwork(courseId, category) : null;

    if (size === 'badge') {
        return (
            <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-extrabold border ${config.badgeBg} ${config.badgeText} ${config.badgeBorder} ${className}`}
            >
                <IconComponent className="w-3.5 h-3.5 shrink-0" />
                <span>{config.label}</span>
            </span>
        );
    }

    if (size === 'icon') {
        return (
            <div className={`inline-flex items-center gap-2 ${className}`}>
                <div className={`p-1.5 rounded ${config.bg} ${config.text}`}>
                    <IconComponent className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-[#111827]">{config.label}</span>
            </div>
        );
    }

    // Default: 'tile' (Used on left of course cards & top banners)
    return (
        <div
            style={config.hex ? { backgroundColor: artwork ? config.hex : `${config.hex}99` } : undefined}
            className={`relative isolate overflow-hidden ${config.hex ? '' : config.bg} ${artwork || coverImage ? 'text-white' : config.text} p-5 flex flex-col justify-center items-center text-center w-full md:w-44 shrink-0 border-b-2 md:border-b-0 md:border-r-2 border-[#E5E7EB] ${className}`}
        >
            {coverImage && (
                <>
                    <img
                        src={coverImage}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                        style={{
                            objectPosition: `${coverX ?? 50}% ${coverY ?? 50}%`,
                            transform: `scale(${Number(coverZoom) || 1})`,
                            transformOrigin: `${coverX ?? 50}% ${coverY ?? 50}%`,
                        }}
                    />
                    {!artworkOnly && <div className="pointer-events-none absolute inset-0 bg-black/25" />}
                </>
            )}
            {artwork && (
                <>
                    <img
                        src={`/images/course-headers/${artwork}.svg`}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                    />
                    {!artworkOnly && <div className="pointer-events-none absolute inset-0 bg-black/25" />}
                </>
            )}
            {!artworkOnly && (
                artworkCompact ? (
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="mb-0.5 flex h-6 w-6 items-center justify-center rounded bg-white/10">
                            <IconComponent className="h-4 w-4" />
                        </div>
                        <span className="text-[6px] font-black uppercase tracking-wide">
                            {config.label}
                        </span>
                        <span className="text-[7px] font-bold leading-tight">
                            {subtitle || t('learner.appliedCurriculum')}
                        </span>
                    </div>
                ) : (
                    <>
                        <div className="relative z-10 w-12 h-12 rounded-md bg-white/10 flex items-center justify-center mb-2.5 border border-white/20">
                            <IconComponent className="w-6 h-6" />
                        </div>
                        <span className="relative z-10 text-[10px] font-black uppercase tracking-widest opacity-90">
                            {config.label}
                        </span>
                        <span className="relative z-10 text-[11px] font-bold mt-1 leading-tight line-clamp-1">
                            {subtitle || t('learner.appliedCurriculum')}
                        </span>
                    </>
                )
            )}
        </div>
    );
}
