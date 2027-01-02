import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import CourseRow from './Courses/Partials/CourseRow';
import { useT, usePreferences } from '@/i18n/Preferences';

export default function Dashboard({
    stats = {},
    courses = [],
    breakdown = [],
    recentActivity = [],
    instructors = [],
    isCoordinator = false,
}) {
    const t = useT();
    const { lang } = usePreferences();
    const s = {
        total_courses: stats.total_courses ?? 0,
        total_modules: stats.total_modules ?? 0,
        active_learners: stats.active_learners ?? 0,
        total_enrollments: stats.total_enrollments ?? 0,
        completed: stats.completed ?? 0,
        in_progress: stats.in_progress ?? 0,
        avg_completion: stats.avg_completion ?? 0,
    };

    // Use courses prop or fallback to breakdown for backward compatibility
    const myCourses = courses.length > 0 ? courses : breakdown;
    const liveCourses = myCourses.filter((c) => c.status === 'published');
    const draftCourses = myCourses.filter((c) => c.status !== 'published');

    // Main workspace filter pill: 'all' | 'live' | 'draft' | 'activity'
    const [activeTab, setActiveTab] = useState('all');
    const [coursePage, setCoursePage] = useState(1);
    const [courseSearch, setCourseSearch] = useState('');
    const [appliedCourseSearch, setAppliedCourseSearch] = useState('');
    const [sortField, setSortField] = useState('created');
    const [sortDirection, setSortDirection] = useState('desc');
    const [activeMenuCourseId, setActiveMenuCourseId] = useState(null);

    // Filter state for Activity Feed
    const [activityFilter, setActivityFilter] = useState('all'); // 'all' | 'pending' | 'completed'

    // Close any open row dropdown when clicking outside
    useEffect(() => {
        if (!activeMenuCourseId) return;
        const handleClickOutside = (e) => {
            if (!e.target.closest('[data-dropdown-container]')) {
                setActiveMenuCourseId(null);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [activeMenuCourseId]);

    const formatActivityTime = (dateString) => {
        if (!dateString) return t('sd.justNow');
        const date = new Date(dateString);
        const diffMs = Date.now() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 2) return t('sd.justNow');
        if (diffMins < 60) return t('sd.minsAgo', { n: diffMins });
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return t('sd.hoursAgo', { n: diffHours });
        return date.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Deduplicate so the same student never appears twice in a row with identical timestamp or course
    const dedupedActivity = recentActivity.reduce((acc, curr) => {
        if (acc.length === 0) {
            acc.push(curr);
            return acc;
        }
        const prev = acc[acc.length - 1];
        const prevTime = prev.updated_at || prev.created_at;
        const currTime = curr.updated_at || curr.created_at;
        const prevUserId = prev.user_id ?? prev.user?.id;
        const currUserId = curr.user_id ?? curr.user?.id;
        const prevName = prev.user?.name;
        const currName = curr.user?.name;

        const isSameLearner =
            (prevUserId && currUserId && prevUserId === currUserId) ||
            (prevName && currName && prevName === currName);
        const isSameTime = prevTime === currTime;
        const isSameCourse = prev.course_id === curr.course_id;

        if (isSameLearner && (isSameTime || isSameCourse)) {
            return acc;
        }
        acc.push(curr);
        return acc;
    }, []);

    // Pending quizzes count for feed header
    const pendingCount = dedupedActivity.filter((act) => {
        const progressVal = Math.min(100, Math.max(0, Math.round(Number(act.progress ?? 0))));
        const isDone = Boolean(act.completed_at) || progressVal >= 100 || act.assessment_status === 'certified';
        return !isDone;
    }).length;

    // Filter activities by active filter pill
    const filteredActivity = dedupedActivity.filter((act) => {
        const progressVal = Math.min(100, Math.max(0, Math.round(Number(act.progress ?? 0))));
        const isDone = Boolean(act.completed_at) || progressVal >= 100 || act.assessment_status === 'certified';

        if (activityFilter === 'pending') return !isDone;
        if (activityFilter === 'completed') return isDone;
        return true;
    });

    const tabCourses =
        activeTab === 'live'
            ? liveCourses
            : activeTab === 'draft'
            ? draftCourses
            : myCourses;

    const filteredCourses = tabCourses.filter((course) => {
        const query = appliedCourseSearch.toLowerCase();
        return !query || (course.title || '').toLowerCase().includes(query);
    });
    const sortedCourses = [...filteredCourses].sort((a, b) => {
        let comparison = 0;
        if (sortField === 'title') {
            comparison = (a.title || '').localeCompare(b.title || '');
        } else if (sortField === 'status') {
            comparison = (a.status || '').localeCompare(b.status || '');
        } else if (sortField === 'students') {
            comparison = Number(a.enrollments_count ?? 0) - Number(b.enrollments_count ?? 0);
        } else if (sortField === 'created') {
            comparison = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        }
        return sortDirection === 'asc' ? comparison : -comparison;
    });

    const coursesPerPage = 10;
    const totalCoursePages = Math.ceil(sortedCourses.length / coursesPerPage);
    const currentCoursePage = Math.min(coursePage, totalCoursePages || 1);
    const displayedCourses = sortedCourses.slice(
        (currentCoursePage - 1) * coursesPerPage,
        currentCoursePage * coursesPerPage
    );
    const sortCoursesBy = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection(field === 'created' ? 'desc' : 'asc');
        }
        setCoursePage(1);
    };
    const sortIndicator = (field) => (
        <span className={sortField === field ? 'text-[#111827]' : 'text-gray-400'}>
            {sortField === field ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
        </span>
    );

    return (
        <StaffLayout>
            <Head title={isCoordinator ? t('courses.administration') : t('nav.dashboard')} />

            <div className="space-y-6">
                {/* Top Heading & Quick Action */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="font-display text-3xl font-extrabold text-[#111827]">
                            {isCoordinator ? t('courses.administration') : t('nav.dashboard')}
                        </h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {isCoordinator
                                ? t('sd.coordSubtitle')
                                : t('sd.staffSubtitle')}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href={route('staff.courses.create')}
                            className="inline-flex items-center justify-center rounded-md bg-[#111827] px-4 py-2.5 text-xs font-bold text-white transition-transform hover:bg-gray-800 active:scale-[0.98] sm:text-sm"
                        >
                            {t('courses.create')}
                        </Link>
                    </div>
                </div>

                {/* KPI Metrics Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-4 sm:p-5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block">
                            {t('sd.totalCourses')}
                        </span>
                        <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">
                            {myCourses.length}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            {t('sd.pubDrafts', { published: liveCourses.length, drafts: draftCourses.length })}
                        </p>
                    </div>

                    <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-4 sm:p-5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block">
                            {t('sd.enrolledLearners')}
                        </span>
                        <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">
                            {s.active_learners}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                            {t('sd.totalRegs', { n: s.total_enrollments })}
                        </p>
                    </div>

                    <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-4 sm:p-5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block">
                            {t('sd.certGrads')}
                        </span>
                        <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#065F46] mt-1">
                            {s.completed}
                        </p>
                        <p className="text-xs text-emerald-600 font-semibold mt-1">
                            {t('sd.curriculumPassed')}
                        </p>
                    </div>

                    <div className="bg-white border-2 border-[#E5E7EB] rounded-lg p-4 sm:p-5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block">
                            {t('sd.avgCompletion')}
                        </span>
                        <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">
                            {s.avg_completion}%
                        </p>
                        <div className="w-full bg-[#F3F4F6] h-1.5 rounded-full overflow-hidden mt-2">
                            <div
                                className="motion-bar bg-[#10B981] h-full rounded-full"
                                style={{ width: `${Math.min(100, Math.max(0, s.avg_completion))}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Filter Pills Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('sd.filters')}>
                        {[
                            { id: 'all', label: t('sd.allCourses', { count: myCourses.length }) },
                            { id: 'live', label: t('courses.published', { count: liveCourses.length }) },
                            { id: 'draft', label: t('courses.drafts', { count: draftCourses.length }) },
                            { id: 'activity', label: t('sd.recentActivity', { count: dedupedActivity.length }) },
                        ].map((filter) => {
                            const active = activeTab === filter.id;
                            return (
                                <button
                                    key={filter.id}
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => {
                                        setActiveTab(filter.id);
                                        setCoursePage(1);
                                    }}
                                    className={`px-3.5 py-1.5 text-xs font-bold rounded-md border-2 transition-colors min-h-[40px] flex items-center ${
                                        active
                                            ? 'bg-[#111827] text-white border-[#111827]'
                                            : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#111827]'
                                    }`}
                                >
                                    {filter.label}
                                </button>
                            );
                        })}
                    </div>

                </div>

                {/* VIEW 1: COURSE MANAGEMENT TABLE */}
                {activeTab !== 'activity' && (
                    <div className="space-y-4">
                        <div className="rounded-t-lg border-2 border-b-0 border-[#E5E7EB] bg-white p-3 sm:px-5 sm:py-4">
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    setAppliedCourseSearch(courseSearch.trim().toLowerCase());
                                    setCoursePage(1);
                                }}
                                className="flex flex-col gap-3 sm:flex-row"
                            >
                                <label className="sr-only" htmlFor="dashboard-course-search">
                                    {t('courses.searchLabel')}
                                </label>
                                <input
                                    id="dashboard-course-search"
                                    type="text"
                                    value={courseSearch}
                                    onChange={(event) => setCourseSearch(event.target.value)}
                                    placeholder={t('courses.searchPlaceholder')}
                                    className="min-w-0 flex-1 rounded-md border-0 bg-[#F3F4F6] px-4 py-3 text-xs font-medium text-[#111827] placeholder-gray-400 focus:outline-2 focus:outline-offset-2 focus:outline-[#111827]"
                                />
                                <button
                                    type="submit"
                                    className="h-11 shrink-0 rounded-md bg-[#111827] px-6 text-xs font-bold text-white transition-colors hover:bg-gray-800"
                                >
                                    {t('sd.search')}
                                </button>
                            </form>
                        </div>

                        <div className="overflow-x-auto rounded-b-lg border-2 border-[#E5E7EB] bg-white">
                            {myCourses.length === 0 ? (
                                <div className="px-4 py-16 text-center">
                                    <h2 className="mb-1 font-display text-lg font-extrabold text-[#111827]">
                                        {t('courses.noneTitle')}
                                    </h2>
                                    <p className="mx-auto mb-6 max-w-sm text-sm text-gray-600">
                                        {t('sd.createFirstHint')}
                                    </p>
                                    <Link
                                        href={route('staff.courses.create')}
                                        className="inline-flex items-center rounded-md bg-[#111827] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-800"
                                    >
                                        {t('courses.create')}
                                    </Link>
                                </div>
                            ) : sortedCourses.length === 0 ? (
                                <div className="px-4 py-12 text-center">
                                    <p className="mb-1 text-sm font-bold text-[#111827]">
                                        {t('courses.noMatch')}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveTab('all');
                                            setCourseSearch('');
                                            setAppliedCourseSearch('');
                                            setCoursePage(1);
                                        }}
                                        className="mt-3 rounded-md border-2 border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-[#F3F4F6]"
                                    >
                                        {t('courses.clearFilters')}
                                    </button>
                                </div>
                            ) : (
                                <table className="min-w-full divide-y divide-[#E5E7EB]">
                                    <thead className="border-b-2 border-[#E5E7EB] bg-[#F8FAFC]">
                                        <tr>
                                            {[
                                                { field: 'title', label: t('sd.colCourse') },
                                                { field: 'status', label: t('sd.colStatus') },
                                                { field: 'students', label: t('sd.colStudents') },
                                                { field: null, label: t('sd.colAvgProgress') },
                                                { field: 'created', label: t('sd.colCreated') },
                                            ].map(({ field, label }) => (
                                                <th
                                                    key={label}
                                                    scope="col"
                                                    className={`whitespace-nowrap px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-gray-600 ${
                                                        field ? 'cursor-pointer select-none hover:text-[#111827]' : ''
                                                    }`}
                                                    onClick={field ? () => sortCoursesBy(field) : undefined}
                                                >
                                                    <span className="inline-flex items-center gap-1.5">
                                                        {label}
                                                        {field && sortIndicator(field)}
                                                    </span>
                                                </th>
                                            ))}
                                            <th
                                                scope="col"
                                                className="whitespace-nowrap px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-gray-600"
                                            >
                                                {t('sd.actions')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E7EB] bg-white">
                                        {displayedCourses.map((course) => (
                                            <CourseRow
                                                key={course.id}
                                                course={course}
                                                status={course.status === 'published' ? 'published' : 'draft'}
                                                variant="table"
                                                activeMenuCourseId={activeMenuCourseId}
                                                setActiveMenuCourseId={setActiveMenuCourseId}
                                                isCoordinator={isCoordinator}
                                                instructors={instructors}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {totalCoursePages > 1 && (
                            <nav
                                aria-label={t('courses.pagination')}
                                className="flex flex-wrap items-center justify-center gap-2 pt-2"
                            >
                                <button
                                    type="button"
                                    onClick={() => setCoursePage(currentCoursePage - 1)}
                                    disabled={currentCoursePage === 1}
                                    className={`inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md border-2 px-3 text-xs font-bold transition-colors ${
                                        currentCoursePage === 1
                                            ? 'cursor-not-allowed border-[#E5E7EB] bg-[#F3F4F6] text-gray-400'
                                            : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-[#F3F4F6]'
                                    }`}
                                >
                                    {t('sd.previous')}
                                </button>
                                {Array.from({ length: totalCoursePages }, (_, index) => {
                                    const page = index + 1;
                                    const isCurrentPage = page === currentCoursePage;

                                    return (
                                        <button
                                            key={page}
                                            type="button"
                                            onClick={() => setCoursePage(page)}
                                            aria-current={isCurrentPage ? 'page' : undefined}
                                            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md border-2 px-3 text-xs font-bold transition-colors ${
                                                isCurrentPage
                                                    ? 'border-[#111827] bg-[#111827] text-white'
                                                    : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-[#F3F4F6]'
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    onClick={() => setCoursePage(currentCoursePage + 1)}
                                    disabled={currentCoursePage === totalCoursePages}
                                    className={`inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md border-2 px-3 text-xs font-bold transition-colors ${
                                        currentCoursePage === totalCoursePages
                                            ? 'cursor-not-allowed border-[#E5E7EB] bg-[#F3F4F6] text-gray-400'
                                            : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-[#F3F4F6]'
                                    }`}
                                >
                                    {t('sd.next')}
                                </button>
                            </nav>
                        )}
                    </div>
                )}

                {/* VIEW 2: RECENT LEARNER ACTIVITY FEED */}
                {activeTab === 'activity' && (
                    <div className="bg-white border-2 border-[#E5E7EB] rounded-lg overflow-hidden p-5 sm:p-6 space-y-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-[#E5E7EB]">
                            <div>
                                <h3 className="font-display font-bold text-lg text-[#111827]">
                                    {t('sd.telemetry')}
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {t('sd.telemetryHint')}
                                </p>
                            </div>

                            <div className="flex items-center gap-1.5">
                                {[
                                    { id: 'all', label: t('sd.actAll', { count: dedupedActivity.length }) },
                                    { id: 'pending', label: t('sd.actPending', { count: pendingCount }) },
                                    { id: 'completed', label: t('sd.actCertified', { count: dedupedActivity.length - pendingCount }) },
                                ].map((pill) => (
                                    <button
                                        key={pill.id}
                                        type="button"
                                        onClick={() => setActivityFilter(pill.id)}
                                        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                                            activityFilter === pill.id
                                                ? 'bg-[#111827] text-white'
                                                : 'text-gray-600 hover:bg-[#F3F4F6] hover:text-[#111827]'
                                        }`}
                                    >
                                        {pill.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredActivity.length > 0 ? (
                            <ul className="divide-y-2 divide-[#E5E7EB] border-2 border-[#E5E7EB] rounded-lg bg-white overflow-hidden">
                                {filteredActivity.map((activity) => {
                                    const progressVal = Math.min(100, Math.max(0, Math.round(Number(activity.progress ?? 0))));
                                    const isDone = Boolean(activity.completed_at) || progressVal >= 100 || activity.assessment_status === 'certified';
                                    const learnerName = activity.user?.name || t('profile.roleLearner');
                                    const learnerEmail = activity.user?.email || '';
                                    const when = formatActivityTime(activity.updated_at || activity.created_at);

                                    return (
                                        <li
                                            key={activity.id}
                                            className="px-4 py-3.5 hover:bg-[#F9FAFB] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span title={learnerEmail} className="font-bold text-sm text-[#111827]">
                                                        {learnerName}
                                                    </span>
                                                    <span className="text-gray-400">·</span>
                                                    <span className="text-xs font-semibold text-gray-700">
                                                        {activity.course?.title || t('sd.colCourse')}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    {activity.latest_module_title || t('sd.enrolledInCourse')}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0 text-xs">
                                                <span className="text-gray-500">{when}</span>
                                                <span className="font-bold text-[#111827] w-9 text-right">{progressVal}%</span>
                                                {isDone ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#D1FAE5] text-[#065F46] border border-[#10B981]">
                                                        {t('sd.certified')}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                                                        {t('sd.inProgress')}
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <div className="py-12 px-6 text-center bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-lg">
                                <p className="text-sm font-semibold text-gray-600">
                                    {t('sd.noActivity')}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </StaffLayout>
    );
}
