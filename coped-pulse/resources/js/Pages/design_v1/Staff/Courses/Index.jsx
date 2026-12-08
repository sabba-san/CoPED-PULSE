import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import CourseRow from './Partials/CourseRow';

export default function Index({
    courses,
    instructors = [],
    isCoordinator = false,
    selectedInstructorId = null,
}) {
    const allCourses = courses.data || [];
    const liveCount = allCourses.filter((course) => course.status === 'published').length;
    const draftCount = allCourses.length - liveCount;

    const [filterTab, setFilterTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeMenuCourseId, setActiveMenuCourseId] = useState(null);

    useEffect(() => {
        if (!activeMenuCourseId) return;
        const handleClickOutside = (event) => {
            if (!event.target.closest('[data-dropdown-container]')) {
                setActiveMenuCourseId(null);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [activeMenuCourseId]);

    const filteredCourses = allCourses.filter((course) => {
        if (filterTab === 'live' && course.status !== 'published') return false;
        if (filterTab === 'draft' && course.status === 'published') return false;

        const query = searchQuery.trim().toLowerCase();
        return !query || (course.title || '').toLowerCase().includes(query);
    });

    return (
        <StaffLayout>
            <Head title="My Courses" />

            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#111827] sm:text-3xl">
                        {isCoordinator ? 'Course Administration' : 'My Courses'}
                    </h1>
                    <p className="mt-1 text-xs text-gray-600 sm:text-sm">
                        {isCoordinator
                            ? 'Manage institutional courses, review publication status, and assign lecturers.'
                            : 'Manage your assigned courses, topics, and learning materials.'}
                    </p>
                </div>
                <Link
                    href={route('staff.courses.create')}
                    className="inline-flex w-full items-center justify-center rounded-md bg-[#111827] px-4 py-2.5 text-xs font-bold text-white transition-transform hover:bg-gray-800 active:scale-[0.98] sm:w-auto sm:text-sm"
                >
                    + Create new course
                </Link>
            </div>

            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border-2 border-[#E5E7EB] bg-white p-1">
                        {[
                            { id: 'all', label: `All (${courses.total ?? allCourses.length})` },
                            { id: 'live', label: `Published (${liveCount})` },
                            { id: 'draft', label: `Drafts (${draftCount})` },
                        ].map((filter) => (
                            <button
                                key={filter.id}
                                type="button"
                                onClick={() => setFilterTab(filter.id)}
                                aria-pressed={filterTab === filter.id}
                                className={`min-h-8 rounded px-3 py-1 text-xs font-bold transition-colors ${
                                    filterTab === filter.id
                                        ? 'bg-[#111827] text-white'
                                        : 'text-gray-600 hover:text-[#111827]'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>

                    {isCoordinator && instructors.length > 0 && (
                        <div className="flex items-center gap-1.5 sm:border-l sm:border-[#E2E8F0] sm:pl-3">
                            <label htmlFor="instructor-filter" className="whitespace-nowrap text-xs font-semibold text-gray-600">
                                Lecturer:
                            </label>
                            <select
                                id="instructor-filter"
                                value={selectedInstructorId || ''}
                                onChange={(event) => {
                                    const instructorId = event.target.value;
                                    router.get(
                                        route('staff.courses.index'),
                                        instructorId ? { instructor_id: instructorId } : {},
                                        { preserveState: true }
                                    );
                                }}
                                className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] focus:border-[#111827] focus:outline-none"
                            >
                                <option value="">All Lecturers ({instructors.length})</option>
                                {instructors.map((instructor) => (
                                    <option key={instructor.id} value={instructor.id}>
                                        {instructor.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                <label className="relative w-full sm:w-72">
                    <span className="sr-only">Search courses by title</span>
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Search courses by title..."
                        className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#111827] placeholder-gray-400 focus:border-[#111827] focus:outline-none"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold leading-none text-gray-400 hover:text-[#111827]"
                            aria-label="Clear search"
                        >
                            &times;
                        </button>
                    )}
                </label>
            </div>

            {allCourses.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-[#CBD5E1] bg-white px-4 py-16 text-center">
                    <h2 className="mb-1 font-display text-lg font-extrabold text-[#111827]">
                        No courses created yet
                    </h2>
                    <p className="mx-auto mb-6 max-w-sm text-sm text-gray-600">
                        Get started by creating your first course and authoring curriculum modules.
                    </p>
                    <Link
                        href={route('staff.courses.create')}
                        className="inline-flex items-center rounded-md bg-[#111827] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-gray-800"
                    >
                        + Create your first course
                    </Link>
                </div>
            ) : filteredCourses.length === 0 ? (
                <div className="rounded-lg border-2 border-dashed border-[#CBD5E1] bg-white px-4 py-12 text-center">
                    <p className="mb-1 text-sm font-bold text-[#111827]">
                        No courses match your filter or search.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setFilterTab('all');
                            setSearchQuery('');
                        }}
                        className="mt-3 rounded-md border-2 border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#111827] transition-colors hover:bg-[#F3F4F6]"
                    >
                        Clear filters and search
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredCourses.map((course) => (
                        <CourseRow
                            key={course.id}
                            course={course}
                            status={course.status === 'published' ? 'published' : 'draft'}
                            variant="dashboard"
                            activeMenuCourseId={activeMenuCourseId}
                            setActiveMenuCourseId={setActiveMenuCourseId}
                            isCoordinator={isCoordinator}
                            instructors={instructors}
                        />
                    ))}
                </div>
            )}

            {courses.links && courses.links.length > 3 && (
                <nav aria-label="Course pagination" className="mt-6 flex flex-wrap justify-center gap-2">
                    {courses.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                aria-current={link.active ? 'page' : undefined}
                                className={`inline-flex h-9 min-w-9 items-center justify-center whitespace-nowrap rounded-md border-2 px-3 text-xs font-bold transition-colors ${
                                    link.active
                                        ? 'border-[#111827] bg-[#111827] text-white'
                                        : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-[#F3F4F6]'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={index}
                                aria-disabled="true"
                                className="inline-flex h-9 min-w-9 items-center justify-center whitespace-nowrap rounded-md border-2 border-[#E5E7EB] bg-[#F3F4F6] px-3 text-xs font-bold text-gray-400"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        )
                    )}
                </nav>
            )}
        </StaffLayout>
    );
}
