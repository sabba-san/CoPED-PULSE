import { resolveCourseBadge } from '@/Utils/courseBadges';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useState, useMemo, useEffect, useRef } from 'react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import { ArrowRightIcon, TrophyIcon } from '@/Components/flat/icons';
import CourseActionsMenu from '@/Components/flat/CourseActionsMenu';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import SortMenu from '@/Components/flat/SortMenu';
import { useT, usePreferences } from '@/i18n/Preferences';

export default function Portal({ enrollments, lastSession, courseRatings = [] }) {
    const t = useT();
    const { lang } = usePreferences();
    const locale = lang === 'ms' ? 'ms-MY' : 'en-US';
    const pageLabel = (label) => label.replace('Previous', t('learner.previous')).replace('Next', t('learner.next'));
    const { unreadChatSummary } = usePage().props;
    const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'in-progress', 'not-started', 'completed', 'free', 'subscription'
    const [sortBy, setSortBy] = useState('recent'); // 'recent', 'az', 'za'
    const [hoveredCourseId, setHoveredCourseId] = useState(null);
    const [viewMode, setViewMode] = useState(() => {
        if (typeof window === 'undefined') return 'list';
        const queryView = new URLSearchParams(window.location.search).get('view');
        if (queryView === 'grid' || queryView === 'list') return queryView;
        return window.localStorage.getItem('coped_courses_view') === 'grid' ? 'grid' : 'list';
    });
    const shouldSyncGridPagination = useRef(
        typeof window !== 'undefined' &&
            viewMode === 'grid' &&
            new URLSearchParams(window.location.search).get('view') !== 'grid'
    );
    const [courseToRate, setCourseToRate] = useState(null);
    const [courseToUnenroll, setCourseToUnenroll] = useState(null);
    const [isUnenrolling, setIsUnenrolling] = useState(false);
    const [actionNotice, setActionNotice] = useState('');
    const ratingForm = useForm({ rating: 0, review: '' });

    useEffect(() => {
        if (!shouldSyncGridPagination.current) return;
        shouldSyncGridPagination.current = false;

        const query = Object.fromEntries(new URLSearchParams(window.location.search));
        router.get(route('portal'), { ...query, view: 'grid' }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }, []);

    const changeViewMode = (mode) => {
        setViewMode(mode);
        window.localStorage.setItem('coped_courses_view', mode);
        router.get(route('portal'), { view: mode }, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const getCourseRating = (courseId) =>
        courseRatings.find((item) => Number(item.course_id) === Number(courseId));

    const openRating = (course) => {
        ratingForm.clearErrors();
        const savedRating = getCourseRating(course.id);
        ratingForm.setData({
            rating: Number(savedRating?.rating || 0),
            review: savedRating?.review || '',
        });
        setCourseToRate(course);
    };

    const saveRating = (event) => {
        event.preventDefault();
        if (!courseToRate) return;

        ratingForm.post(route('learner.course.ratings.store', courseToRate.id), {
            preserveScroll: true,
            onSuccess: () => setCourseToRate(null),
        });
    };

    const shareCourse = async (course) => {
        const courseUrl = new URL(route('learner.catalog.show', course.id), window.location.origin).toString();

        try {
            if (typeof navigator.share === 'function') {
                await navigator.share({ title: course.title, url: courseUrl });
            } else {
                await navigator.clipboard.writeText(courseUrl);
                setActionNotice(t('learner.linkCopied'));
            }
        } catch (error) {
            if (error?.name !== 'AbortError') {
                setActionNotice(t('learner.shareFailed'));
            }
        }
    };

    const confirmUnenroll = () => {
        if (!courseToUnenroll) return;

        router.delete(route('learner.course.unenroll', courseToUnenroll.id), {
            preserveScroll: true,
            onStart: () => setIsUnenrolling(true),
            onFinish: () => setIsUnenrolling(false),
            onSuccess: () => setCourseToUnenroll(null),
            onError: () => setActionNotice(t('learner.unenrollFailed')),
        });
    };

    const filteredEnrollments = useMemo(() => {
        const raw = enrollments?.data || [];
        let result = [...raw];

        // Filter
        if (activeFilter === 'in-progress') {
            result = result.filter((e) => !e.completed_at && (e.progress ?? 0) > 0);
        } else if (activeFilter === 'not-started') {
            result = result.filter((e) => !e.completed_at && (e.progress ?? 0) === 0);
        } else if (activeFilter === 'completed') {
            result = result.filter((e) => Boolean(e.completed_at));
        } else if (activeFilter === 'free') {
            result = result.filter((e) => !(e.course?.billing_type !== 'free' && Number(e.course?.price || 0) > 0));
        } else if (activeFilter === 'subscription') {
            result = result.filter((e) => e.course?.billing_type === 'subscription');
        }

        // Sort
        if (sortBy === 'az' || sortBy === 'za') {
            result.sort((a, b) => (a.course?.title || '').localeCompare(b.course?.title || ''));
            if (sortBy === 'za') result.reverse();
        } else {
            result.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
        }

        return result;
    }, [enrollments?.data, activeFilter, sortBy]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString(locale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getStatusBadge = (enrollment) => {
        if (enrollment.completed_at) {
            return {
                label: t('portal.completed'),
                bg: 'bg-emerald-50',
                text: 'text-[#10B981]',
                border: 'border-[#10B981]',
            };
        }
        if ((enrollment.progress ?? 0) > 0) {
            return {
                label: t('portal.inProgress'),
                bg: 'bg-blue-50',
                text: 'text-[#3B82F6]',
                border: 'border-[#3B82F6]',
            };
        }
        return {
            label: t('portal.notStarted'),
            bg: 'bg-gray-100',
            text: 'text-gray-700',
            border: 'border-gray-300',
        };
    };

    const getCTAText = (enrollment) => {
        if (enrollment.completed_at) return t('portal.review');
        if ((enrollment.progress ?? 0) > 0) return t('portal.resume');
        return t('portal.begin');
    };

    const progressPct = (enrollment) =>
        Math.min(100, Math.max(0, Math.round(Number(enrollment.progress ?? 0))));

    return (
        <LearnerLayout>
            <Head title={t('nav.myCourses')} />

            <div className="space-y-6">
                {actionNotice && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 text-sm text-[#334155]" role="status">
                        <span>{actionNotice}</span>
                        <button
                            type="button"
                            onClick={() => setActionNotice('')}
                            className="rounded px-2 py-1 font-bold hover:bg-[#F1F5F9]"
                            aria-label={t('common.dismiss')}
                        >
                            {t('common.dismiss')}
                        </button>
                    </div>
                )}

                {/* Course list */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 gap-y-6">
                    <div className="lg:col-span-12 space-y-6">
                        {lastSession?.course && (
                            <div>
                                <h2 className="text-sm uppercase font-extrabold tracking-wider text-gray-600 mb-2">
                                    {t('portal.lastSession')}
                                </h2>
                                <div className="bg-[#111827] text-white rounded-lg border-2 border-[#111827] overflow-hidden flex flex-col md:flex-row">
                                    <CourseLogoBadge
                                        category={lastSession.course.category_logo}
                                        size="tile"
                                        subtitle={t('portal.completedPct', { pct: progressPct(lastSession) })}
                                        courseId={lastSession.course.id}
                                        coverImage={lastSession.course.cover_image_url}
                                        coverZoom={lastSession.course.cover_zoom}
                                        coverX={lastSession.course.cover_x}
                                        coverY={lastSession.course.cover_y}
                                        className="md:!border-r-0"
                                    />
                                    <div className="min-w-0 flex-1 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded bg-[#10B981] text-white">
                                                    {t('portal.continue')}
                                                </span>
                                                <span className="text-xs text-gray-400 font-semibold truncate">
                                                    {t('portal.completedPct', { pct: progressPct(lastSession) })}
                                                </span>
                                            </div>
                                            <h2 className="text-base sm:text-lg font-extrabold text-white truncate font-display">
                                                {lastSession.course.title}
                                            </h2>
                                            <div className="w-full max-w-xs bg-gray-700 h-2 rounded-full overflow-hidden mt-2">
                                                <div
                                                    className="bg-[#10B981] h-full rounded-full transition-all duration-300"
                                                    style={{ width: `${progressPct(lastSession)}%` }}
                                                />
                                            </div>
                                        </div>
                                        <Link
                                            href={route('learner.course.learn', lastSession.course.id)}
                                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#10B981] hover:bg-emerald-600 text-white font-extrabold text-xs rounded-md shrink-0 transition-transform active:scale-[0.98]"
                                        >
                                            <span>{t('portal.resume')}</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Course list */}
                        <div>
                            <div className="flex min-h-10 items-center justify-between gap-4 mb-2">
                                <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                                    {t('nav.courses')}
                                </h2>
                                <div className="flex items-center gap-2">
                                    <SortMenu
                                        groups={[
                                            {
                                                id: 'order',
                                                label: t('portal.order'),
                                                value: sortBy,
                                                defaultValue: 'recent',
                                                onChange: setSortBy,
                                                options: [
                                                    { value: 'recent', label: t('portal.lastEnrolled') },
                                                    { value: 'az', label: t('portal.titleAZ') },
                                                    { value: 'za', label: t('portal.titleZA') },
                                                ],
                                            },
                                            {
                                                id: 'show',
                                                label: t('portal.show'),
                                                value: activeFilter,
                                                defaultValue: 'all',
                                                onChange: setActiveFilter,
                                                options: [
                                                    { value: 'all', label: t('common.all') },
                                                    { value: 'in-progress', label: t('portal.filterInProgress') },
                                                    { value: 'not-started', label: t('portal.filterNotStarted') },
                                                    { value: 'completed', label: t('portal.filterCompleted') },
                                                    { value: 'free', label: t('portal.filterFree') },
                                                    { value: 'subscription', label: t('portal.filterSubscription') },
                                                ],
                                            },
                                        ]}
                                    />
                                    <SortMenu
                                        label={t('learner.view')}
                                        groups={[
                                            {
                                                id: 'layout',
                                                label: t('portal.layout'),
                                                value: viewMode,
                                                defaultValue: 'list',
                                                onChange: changeViewMode,
                                                options: [
                                                    { value: 'list', label: t('portal.list') },
                                                    { value: 'grid', label: t('portal.grid') },
                                                ],
                                            },
                                        ]}
                                    />
                                </div>
                            </div>
                            <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 items-start gap-4' : 'space-y-6'}>
                                {filteredEnrollments.length === 0 ? (
                                    <div className={`bg-white border-2 border-dashed border-[#E5E7EB] rounded-lg py-16 px-6 text-center ${
                                        viewMode === 'grid' ? 'sm:col-span-2 xl:col-span-3' : ''
                                    }`}>
                                        <TrophyIcon className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                                        <h2 className="font-display font-bold text-lg text-[#111827] mb-1">
                                            {activeFilter !== 'all'
                                                ? t('portal.noneFilter')
                                                : t('portal.noneEnrolled')}
                                        </h2>
                                        <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                                            {activeFilter !== 'all'
                                                ? t('portal.tryFilter')
                                                : t('portal.explore')}
                                        </p>
                                        <Link
                                            href={route('learner.catalog')}
                                            className="inline-flex items-center bg-[#111827] hover:bg-gray-800 text-white font-bold text-xs px-5 py-2.5 rounded transition-transform active:scale-[0.98]"
                                        >
                                            Browse Course Catalog
                                        </Link>
                                    </div>
                                ) : (
                                    filteredEnrollments.map((enrollment) => {
                                        const course = enrollment.course;
                                        const status = getStatusBadge(enrollment);
                                        const pct = progressPct(enrollment);
                                        const enrolledAt = formatDate(enrollment.created_at);
                                        const unreadCount = unreadChatSummary?.by_course?.[course?.id] || 0;
                                        const isKssrCourse = Boolean(
                                            course?.title?.includes('Tahun') ||
                                                course?.title?.includes('KSSR') ||
                                                course?.academic_year?.includes('KSSR')
                                        );

                                        const courseBadge = resolveCourseBadge(course, isKssrCourse);

                                        return (
                                            <div
                                                key={enrollment.id}
                                                onMouseEnter={() => setHoveredCourseId(enrollment.id)}
                                                onMouseLeave={() => setHoveredCourseId(null)}
                                                onClick={(e) => {
                                                    if (e.target.closest('button, a, input, select')) return;
                                                    router.visit(route('learner.course.learn', course.id));
                                                }}
                                                className={`rounded-lg overflow-hidden border-2 border-[#E5E7EB] bg-white transition-all duration-200 hover:border-[#111827] cursor-pointer ${
                                                    viewMode === 'grid' ? 'relative' : ''
                                                }`}
                                            >
                                                {/* Mobile View (< sm): Ultra-compact horizontal header + bottom progress row */}
                                                <div className={`block sm:hidden p-3.5 space-y-2.5 ${
                                                    viewMode === 'grid' ? 'relative' : ''
                                                }`}>
                                                    <div className="flex items-start gap-3">
                                                        {/* 56x56px Compact Emblem Badge */}
                                                        <CourseLogoBadge
                                                            category={course?.category_logo}
                                                            size="tile"
                                                            subtitle={t('portal.completedPct', { pct })}
                                                            courseId={course?.id}
                                                            coverImage={course?.cover_image_url}
                                                            coverZoom={course?.cover_zoom}
                                                            coverX={course?.cover_x}
                                                            coverY={course?.cover_y}
                                                            artworkCompact
                                                            className="!h-14 !w-14 !rounded-md !border-0 !p-0"
                                                        />

                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                                                <span
                                                                    className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-black border ${status.border} ${status.bg} ${status.text}`}
                                                                >
                                                                    {status.label}
                                                                </span>
                                                                <span className="text-[10px] font-bold text-gray-500">
                                                                    {course?.academic_year || '2026/2027'}
                                                                </span>
                                                                {unreadCount > 0 && (
                                                                    <Link
                                                                        href={route('learner.course.learn', course.id) + '?tab=chat'}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        className="bg-[#D1FAE5] border border-[#10B981] text-[#065F46] text-[9px] font-black px-1.5 py-0.2 rounded flex items-center gap-1 shrink-0"
                                                                    >
                                                                        <span>💬</span>
                                                                        <span>{t('alerts.new', { count: unreadCount })}</span>
                                                                    </Link>
                                                                )}
                                                            </div>
                                                            <h2 className="font-display text-sm font-black text-[#111827] line-clamp-2 leading-snug">
                                                                {course?.title}
                                                            </h2>
                                                            <p className="text-[11px] text-gray-500 truncate mt-0.5">
                                                                {course?.instructor?.name || t('learner.facultyInstructor')}
                                                            </p>
                                                        </div>
                                                        {viewMode === 'grid' && (
                                                            <CourseActionsMenu
                                                                course={course}
                                                                placement="mobile"
                                                                onRate={openRating}
                                                                onShare={shareCourse}
                                                                onUnenroll={setCourseToUnenroll}
                                                            />
                                                        )}
                                                    </div>

                                                    {/* Compact Bottom Action & Progress Row */}
                                                    <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2 min-w-0">
                                                            <div
                                                                className="w-20 bg-[#F3F4F6] border border-[#E5E7EB] h-2 rounded-full overflow-hidden shrink-0"
                                                                role="progressbar"
                                                                aria-valuenow={pct}
                                                                aria-valuemin={0}
                                                                aria-valuemax={100}
                                                                aria-label={t('learner.progressFor', { title: course?.title })}
                                                            >
                                                                <div
                                                                    className="h-full bg-[#10B981] rounded-full transition-all"
                                                                    style={{ width: `${pct}%` }}
                                                                />
                                                            </div>
                                                            <span className="text-xs font-black text-[#111827] shrink-0">{pct}%</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <Link
                                                                href={route('learner.course.learn', course.id)}
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="bg-[#111827] hover:bg-gray-800 text-white font-bold text-xs py-1.5 px-3 rounded inline-flex items-center gap-1 active:scale-95"
                                                            >
                                                                <span>{getCTAText(enrollment)}</span>
                                                                <ArrowRightIcon className="w-3 h-3" />
                                                            </Link>
                                                            {viewMode !== 'grid' && (
                                                                <CourseActionsMenu
                                                                    course={course}
                                                                    placement="mobile"
                                                                    onRate={openRating}
                                                                    onShare={shareCourse}
                                                                    onUnenroll={setCourseToUnenroll}
                                                                />
                                                            )}
                                                            {enrollment.completed_at && (
                                                                <Link
                                                                    href={route('learner.course.certificate', course.id)}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="border border-[#10B981] text-[#065F46] hover:bg-emerald-50 font-bold text-xs py-1.5 px-2 rounded"
                                                                    title={t('learner.certificatePdf')}
                                                                >
                                                                    🎓
                                                                </Link>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Desktop View (sm:): Full Poster Row & Passing Grade Strip */}
                                                <div className="hidden sm:block">
                                                    <div className={`flex items-stretch ${viewMode === 'grid' ? 'flex-col' : 'flex-row'}`}>
                                                        {/* Left Flat Graphic Block: CourseLogoBadge */}
                                                        <CourseLogoBadge
                                                            category={course?.category_logo}
                                                            size="tile"
                                                            subtitle={t('portal.completedPct', { pct })}
                                                            courseId={course?.id}
                                                            coverImage={course?.cover_image_url}
                                                            coverZoom={course?.cover_zoom}
                                                            coverX={course?.cover_x}
                                                            coverY={course?.cover_y}
                                                            className={viewMode === 'grid'
                                                                ? '!w-full !aspect-video !border-r-0 !border-b-2 !p-0'
                                                                : '!w-44 shrink-0'}
                                                        />
                                                        {viewMode === 'grid' && (
                                                            <div className="absolute right-3 top-3 z-20">
                                                                <CourseActionsMenu
                                                                    course={course}
                                                                    placement="desktop"
                                                                    onRate={openRating}
                                                                    onShare={shareCourse}
                                                                    onUnenroll={setCourseToUnenroll}
                                                                />
                                                            </div>
                                                        )}

                                                        {/* Center Course Details */}
                                                        <div className="flex-1 p-6 flex flex-col justify-between min-w-0 space-y-3">
                                                            <div>
                                                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                                                        {t('learner.enrolledOn', { date: enrolledAt })}
                                                                    </span>
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold border ${status.border} ${status.bg} ${status.text}`}
                                                                    >
                                                                        {status.label}
                                                                    </span>
                                                                    {unreadCount > 0 && (
                                                                        <Link
                                                                            href={route('learner.course.learn', course.id) + '?tab=chat'}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            className="bg-[#D1FAE5] border border-[#10B981] text-[#065F46] hover:bg-[#10B981] hover:text-white transition-colors text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1 shrink-0"
                                                                            title={t('learner.unreadMessages', { count: unreadCount })}
                                                                        >
                                                                            <span>💬</span>
                                                                            <span>{t('alerts.new', { count: unreadCount })}</span>
                                                                        </Link>
                                                                    )}
                                                                </div>
                                                                <div
                                                                    className={`flex flex-wrap items-center gap-2 mb-2 sm:transition-all sm:duration-200 ${
                                                                        viewMode === 'grid' && hoveredCourseId !== enrollment.id
                                                                            ? 'sm:max-h-0 sm:opacity-0 sm:overflow-hidden'
                                                                            : 'sm:max-h-64 sm:opacity-100'
                                                                    }`}
                                                                >
                                                                    <span className="inline-flex items-center gap-1 bg-[#F3F4F6] border border-[#E5E7EB] text-[10px] font-bold text-gray-700 px-2 py-0.5 rounded">
                                                                        📅 {course?.academic_year || '2026 / 2027'}
                                                                    </span>
                                                                    {courseBadge && (
                                                                        <span className={`inline-flex items-center gap-1 border text-[10px] font-black px-2 py-0.5 rounded ${courseBadge.className}`}>
                                                                            {t(courseBadge.labelKey)}
                                                                        </span>
                                                                    )}
                                                                    {course?.cert_title && (
                                                                        <span className="inline-flex items-center gap-1 bg-[#FFFBEB] border border-[#FDE68A] text-[10px] font-bold text-[#92400E] px-2 py-0.5 rounded">
                                                                            🎓 {course.cert_title}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <h2 className="font-display text-xl font-bold text-[#111827] truncate">
                                                                    {course?.title}
                                                                </h2>
                                                                <p className="text-sm text-gray-600 mt-0.5">
                                                                    {course?.instructor?.name || t('learner.facultyInstructor')}
                                                                </p>
                                                            </div>

                                                            {viewMode !== 'grid' && (
                                                                <div className="text-xs text-gray-500">
                                                                    {t('learner.selfPacedRequired')}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Right Primary CTA Button */}
                                                        <div className={`p-6 flex flex-col items-center justify-center gap-2 shrink-0 bg-[#F9FAFB] ${
                                                            viewMode === 'grid'
                                                                ? 'border-t-2 border-[#E5E7EB]'
                                                                : 'border-l-2 border-[#E5E7EB]'
                                                        }`}>
                                                            <div className={`grid w-full items-center gap-2 ${
                                                                viewMode === 'grid' ? 'grid-cols-1' : 'grid-cols-[minmax(0,1fr)_auto]'
                                                            }`}>
                                                                <Link
                                                                    href={route('learner.course.learn', course.id)}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="w-full min-w-0 min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-gray-800 text-white font-bold py-3 px-5 rounded text-sm transition-transform active:scale-[0.98]"
                                                                >
                                                                    <span>{getCTAText(enrollment)}</span>
                                                                    <ArrowRightIcon className="w-4 h-4" />
                                                                </Link>
                                                                {viewMode !== 'grid' && (
                                                                    <div className={enrollment.completed_at ? 'row-span-2 self-center' : 'self-center'}>
                                                                        <CourseActionsMenu
                                                                            course={course}
                                                                            placement="desktop"
                                                                            onRate={openRating}
                                                                            onShare={shareCourse}
                                                                            onUnenroll={setCourseToUnenroll}
                                                                        />
                                                                    </div>
                                                                )}
                                                                {enrollment.completed_at && (
                                                                    <Link
                                                                        href={route('learner.course.certificate', course.id)}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 bg-white border-2 border-[#10B981] text-[#065F46] hover:bg-[#10B981] hover:text-white font-bold py-2.5 px-4 rounded text-xs transition-colors duration-200"
                                                                    >
                                                                        <span>{t('portal.viewCertificate')}</span>
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Bottom Passing-Grade Strip */}
                                                    <div className="bg-[#F3F4F6] border-t-2 border-[#E5E7EB] px-5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#111827]">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-gray-500">ⓘ</span>
                                                            <span>{t('portal.gradeRequired')}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div
                                                                className="w-40 bg-white border border-[#E5E7EB] h-2.5 rounded-full overflow-hidden"
                                                                role="progressbar"
                                                                aria-valuenow={pct}
                                                                aria-valuemin={0}
                                                                aria-valuemax={100}
                                                                aria-label={t('learner.progressFor', { title: course?.title })}
                                                            >
                                                                <div
                                                                    className="h-full bg-[#10B981] rounded-full transition-all"
                                                                    style={{ width: `${pct}%` }}
                                                                />
                                                            </div>
                                                            <span className="font-bold text-[#111827] min-w-[3ch] text-right">
                                                                {pct}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}

                                {/* Pagination Links */}
                                {enrollments.last_page > 1 && enrollments.links && (
                                    <nav
                                        aria-label={t('learner.pagination')}
                                        className={`mt-8 flex flex-wrap items-center justify-center gap-2 ${
                                            viewMode === 'grid' ? 'sm:col-span-2 xl:col-span-3' : ''
                                        }`}
                                    >
                                        {enrollments.links.map((link, i) =>
                                            link.url ? (
                                                <Link
                                                    key={i}
                                                    href={link.url}
                                                    aria-current={link.active ? 'page' : undefined}
                                                    className={`inline-flex h-9 min-w-9 items-center justify-center whitespace-nowrap rounded-md border-2 px-3 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] ${
                                                        link.active
                                                            ? 'bg-[#111827] text-white border-[#111827]'
                                                            : 'bg-white text-gray-700 border-[#E5E7EB] hover:bg-[#F3F4F6] hover:text-[#111827]'
                                                    }`}
                                                    dangerouslySetInnerHTML={{ __html: pageLabel(link.label) }}
                                                />
                                            ) : (
                                                <span
                                                    key={i}
                                                    aria-disabled="true"
                                                    className="inline-flex h-9 min-w-9 items-center justify-center whitespace-nowrap rounded-md border-2 border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs font-bold text-gray-400"
                                                    dangerouslySetInnerHTML={{ __html: pageLabel(link.label) }}
                                                />
                                            )
                                        )}
                                    </nav>
                                )}
                            </div>
                        </div>
                    </div>

                {courseToRate && (
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/50 p-4"
                        role="presentation"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) setCourseToRate(null);
                        }}
                    >
                        <form
                            onSubmit={saveRating}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="course-rating-title"
                            className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
                        >
                            <h2 id="course-rating-title" className="font-display text-xl font-extrabold text-[#0F172A]">
                                {t('learner.rateTitle')}
                            </h2>
                            <p className="mt-1 text-sm font-semibold text-[#334155]">
                                {courseToRate.title}
                            </p>
                            <p className="mt-3 text-xs text-[#64748B]">
                                {t('learner.rateHint')}
                            </p>

                            <label htmlFor="portal-course-review" className="mt-4 block text-xs font-bold text-[#334155]">
                                {t('learner.reviewLabel')}
                            </label>
                            <textarea
                                id="portal-course-review"
                                value={ratingForm.data.review}
                                onChange={(event) => ratingForm.setData('review', event.target.value)}
                                maxLength={500}
                                rows={3}
                                placeholder={t('learner.reviewPlaceholder')}
                                className="mt-1 w-full resize-y rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                            />
                            <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                                {ratingForm.errors.review ? (
                                    <span className="font-semibold text-[#B91C1C]" role="alert">
                                        {ratingForm.errors.review}
                                    </span>
                                ) : <span>{t('learner.reviewMax')}</span>}
                                <span>{ratingForm.data.review.length}/500</span>
                            </div>

                            <div className="mt-4 flex items-center gap-2" role="radiogroup" aria-label={t('learner.ratingAria')}>
                                {[1, 2, 3, 4, 5].map((rating) => (
                                    <button
                                        key={rating}
                                        type="button"
                                        role="radio"
                                        aria-checked={Number(ratingForm.data.rating) === rating}
                                        aria-label={rating === 1 ? t('learner.starOne', { count: rating }) : t('learner.starMany', { count: rating })}
                                        onClick={() => ratingForm.setData('rating', rating)}
                                        className={`rounded-md p-1 text-3xl leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                                            Number(ratingForm.data.rating) >= rating
                                                ? 'text-amber-400'
                                                : 'text-[#CBD5E1] hover:text-amber-300'
                                        }`}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                            {ratingForm.errors.rating && (
                                <p className="mt-2 text-xs font-semibold text-[#B91C1C]" role="alert">
                                    {ratingForm.errors.rating}
                                </p>
                            )}

                            <div className="mt-6 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setCourseToRate(null)}
                                    className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-bold text-[#334155] hover:bg-[#F8FAFC]"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={Number(ratingForm.data.rating) < 1 || ratingForm.processing}
                                    className="rounded-lg bg-[#111827] px-4 py-2 text-sm font-bold text-white hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {ratingForm.processing ? t('learner.saving') : t('learner.saveRating')}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {courseToUnenroll && (
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/50 p-4"
                        role="presentation"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget && !isUnenrolling) {
                                setCourseToUnenroll(null);
                            }
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="course-unenroll-title"
                            className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-2xl"
                        >
                            <h2 id="course-unenroll-title" className="font-display text-xl font-extrabold text-[#0F172A]">
                                {t('learner.unenrollTitle')}
                            </h2>
                            <p className="mt-2 text-sm font-semibold text-[#334155]">
                                {courseToUnenroll.title}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                                {t('learner.unenrollText')}
                            </p>
                            <div className="mt-6 flex justify-end gap-2">
                                <button
                                    type="button"
                                    disabled={isUnenrolling}
                                    onClick={() => setCourseToUnenroll(null)}
                                    className="rounded-lg border border-[#CBD5E1] px-4 py-2 text-sm font-bold text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="button"
                                    disabled={isUnenrolling}
                                    onClick={confirmUnenroll}
                                    className="rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-bold text-white hover:bg-[#991B1B] disabled:cursor-wait disabled:opacity-60"
                                >
                                    {isUnenrolling ? t('learner.unenrolling') : t('learner.unenroll')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                </div>
            </div>
        </LearnerLayout>
    );
}