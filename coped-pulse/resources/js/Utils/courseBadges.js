/**
 * Course badge presets an instructor can pick. A null/empty badge means "Auto"
 * (the KSSR/Tahun courses show Mod Ceria); "none" hides the badge.
 */
export const COURSE_BADGES = {
    mod_ceria: { labelKey: 'badge.mod_ceria', className: 'bg-[#0284C7] text-white border-[#111827]' },
    new: { labelKey: 'badge.new', className: 'bg-[#10B981] text-white border-[#111827]' },
    popular: { labelKey: 'badge.popular', className: 'bg-[#F59E0B] text-[#111827] border-[#111827]' },
    featured: { labelKey: 'badge.featured', className: 'bg-[#7C3AED] text-white border-[#111827]' },
    beginner: { labelKey: 'badge.beginner', className: 'bg-[#DBEAFE] text-[#1E3A8A] border-[#93C5FD]' },
    advanced: { labelKey: 'badge.advanced', className: 'bg-[#111827] text-white border-[#111827]' },
};

export const resolveCourseBadge = (course, isKssrCourse) => {
    if (course?.badge === 'none') {
        return null;
    }
    if (course?.badge && COURSE_BADGES[course.badge]) {
        return COURSE_BADGES[course.badge];
    }
    return isKssrCourse ? COURSE_BADGES.mod_ceria : null;
};
