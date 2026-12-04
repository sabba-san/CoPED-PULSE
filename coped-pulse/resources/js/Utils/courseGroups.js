export const COURSE_GROUPS = [
    { value: 'professional', label: 'Professional Certificate' },
    { value: 'primary', label: 'Primary School' },
    { value: 'secondary', label: 'Secondary School' },
    { value: 'all', label: 'All' },
];

export const COURSE_GROUP_VALUES = COURSE_GROUPS.map(({ value }) => value);

export function getCourseGroup(course) {
    const courseText = `${course.title || ''} ${course.academic_year || ''}`.toLowerCase();

    if (course.course_mode === 'certification') {
        return 'professional';
    }

    if (
        /\bkssr\b|primary|sekolah rendah|tahun\s*[1-6]|darjah\s*[1-6]/.test(courseText)
    ) {
        return 'primary';
    }

    if (
        /\bkssm\b|secondary|sekolah menengah|tingkatan\s*[1-5]|form\s*[1-5]/.test(courseText)
    ) {
        return 'secondary';
    }

    return course.course_mode === 'school' ? 'secondary' : 'professional';
}
