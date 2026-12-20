import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

const getLessonPill = (lesson) => {
    const url = (lesson.content_url || '').toLowerCase();
    const type = (lesson.content_type || '').toLowerCase();
    if (type === 'forum') {
        return { label: 'Discussion Forum', shortLabel: 'FORUM', bg: 'bg-[#ECFDF5]', text: 'text-[#065F46]', border: 'border-[#6EE7B7]' };
    }
    if (type === 'file' || url.endsWith('.pdf') || url.includes('.pdf?')) {
        return { label: 'PDF Document', shortLabel: 'PDF', bg: 'bg-[#FFF1F2]', text: 'text-[#BE123C]', border: 'border-[#FECDD3]' };
    }
    if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com') || url.endsWith('.mp4') || type === 'video') {
        return { label: 'Video Lecture', shortLabel: 'VIDEO', bg: 'bg-[#EFF6FF]', text: 'text-[#1D4ED8]', border: 'border-[#93C5FD]' };
    }
    return { label: 'External Resource', shortLabel: 'LINK', bg: 'bg-[#F3F4F6]', text: 'text-gray-700', border: 'border-[#D1D5DB]' };
};

/**
 * Every material in a subtopic, in learner order, for the hover list.
 */
const getLessonMaterialList = (lesson) =>
    (lesson.content_type || '').toLowerCase() === 'forum'
        ? [{ key: 'forum', title: lesson.title, pill: getLessonPill(lesson) }]
        : [
              ...(lesson.content_url ? [{ key: 'primary', title: lesson.title, pill: getLessonPill(lesson) }] : []),
              ...(lesson.materials || []).map((m) => ({
                  key: `m-${m.id}`,
                  title: m.title || m.content_url,
                  pill: getLessonPill(m),
              })),
          ];

export default function ModuleCard({
    course,
    module,
    index,
    quizCount = 0,
    enrolledCount = 0,
    editMode = false,
    onAddActivity = null,
    onPreviewChapter = null,
    onQuickRename = null,
    onPreviewMaterial = null,
}) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleDraft, setTitleDraft] = useState(module.title || '');
    const [isSavingTitle, setIsSavingTitle] = useState(false);
    // Topics start collapsed so a long outline is easy to scan; the chevron opens one.
    const [collapsed, setCollapsed] = useState(true);
    const [ask, confirmDialog] = useConfirmDialog();

    const lessons = module.lessons || [];
    const completionsCount = module.completions_count ?? 0;

    const handleSaveTitle = (e) => {
        e?.preventDefault();
        const trimmed = titleDraft.trim();
        if (!trimmed || trimmed === module.title) {
            setIsEditingTitle(false);
            return;
        }

        if (onQuickRename) {
            onQuickRename(module, trimmed);
            setIsEditingTitle(false);
            return;
        }

        setIsSavingTitle(true);
        router.put(
            route('staff.courses.modules.update', [course.id, module.id]),
            {
                title: trimmed,
                description: module.description || '',
                duration_minutes: module.duration != null ? Math.round(module.duration / 60) : null,
                content_type: module.content_type || 'link',
                media_url: module.media_url || null,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => setIsEditingTitle(false),
                onFinish: () => setIsSavingTitle(false),
            }
        );
    };

    const handleCancelTitle = () => {
        setTitleDraft(module.title || '');
        setIsEditingTitle(false);
    };

    const destroy = () => {
        ask({
            title: 'Delete topic?',
            message: `"${module.title}" and all of its activities and its practice quiz will be removed. This cannot be undone.`,
            confirmLabel: 'Delete topic',
            onConfirm: () =>
                router.delete(route('staff.courses.modules.destroy', [course.id, module.id]), {
                    preserveScroll: true,
                }),
        });
    };

    const toggleModuleHidden = () => {
        router.put(route('staff.courses.modules.update', [course.id, module.id]), { is_hidden: !module.is_hidden }, { preserveScroll: true });
    };

    const toggleLessonHidden = (lesson) => {
        router.put(route('staff.courses.modules.lessons.update', [course.id, module.id, lesson.id]), { is_hidden: !lesson.is_hidden }, { preserveScroll: true });
    };

    const quizHidden = module.quizzes_enabled === false;

    const toggleQuizHidden = () => {
        router.put(route('staff.courses.modules.update', [course.id, module.id]), { quizzes_enabled: quizHidden }, { preserveScroll: true });
    };

    const destroyQuiz = () => {
        ask({
            title: 'Delete topic quiz?',
            message: `All ${quizCount} practice quiz question${quizCount === 1 ? '' : 's'} in this topic will be removed. This cannot be undone.`,
            confirmLabel: 'Delete quiz',
            onConfirm: () =>
                router.delete(route('staff.courses.modules.assessments.destroy-all', [course.id, module.id]), {
                    preserveScroll: true,
                }),
        });
    };

    const destroyLesson = (lesson) => {
        ask({
            title: 'Delete subtopic?',
            message: `"${lesson.title}" and its materials will be removed. This cannot be undone.`,
            confirmLabel: 'Delete subtopic',
            onConfirm: () =>
                router.delete(route('staff.courses.modules.lessons.destroy', [course.id, module.id, lesson.id]), {
                    preserveScroll: true,
                }),
        });
    };

    return (
        <div
            id={`module-${module.id}`}
            className="bg-[#F8FAFC] rounded border border-[#CBD5E1] scroll-mt-24 overflow-hidden"
        >
            {confirmDialog}
            {/* Moodle 4 Collapsible Topic Header Bar */}
            <div onClick={() => setCollapsed(!collapsed)} className="px-4 sm:px-5 py-3.5 bg-[#EDF1F7] border-b border-[#CBD5E1] flex items-start justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setCollapsed(!collapsed); }}
                        aria-label={collapsed ? 'Expand topic' : 'Collapse topic'}
                        aria-expanded={!collapsed}
                        className="mt-0.5 w-8 h-8 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#BFDBFE] hover:bg-[#EFF6FF] flex items-center justify-center shrink-0 transition-colors"
                    >
                        <svg
                            className={`w-4 h-4 text-[#64748B] transition-transform ${collapsed ? '' : 'rotate-180'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                            <span>Topic {index + 1}</span>
                            {module.is_hidden && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold border bg-[#F3F4F6] text-gray-600 border-[#D1D5DB]">
                                    HIDDEN
                                </span>
                            )}
                            {enrolledCount > 0 && (
                                <>
                                    <span>·</span>
                                    <span>{completionsCount} of {enrolledCount} completed</span>
                                </>
                            )}
                        </div>

                        {isEditingTitle && editMode ? (
                            <form onSubmit={handleSaveTitle} className="flex items-center gap-2 max-w-lg mt-1">
                                <input
                                    type="text"
                                    value={titleDraft}
                                    onChange={(e) => setTitleDraft(e.target.value)}
                                    autoFocus
                                    disabled={isSavingTitle}
                                    className="px-3 py-1 bg-white border border-[#111827] rounded text-sm font-semibold text-[#111827] w-full focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={isSavingTitle}
                                    className="px-2.5 py-1 bg-[#111827] text-white font-semibold text-xs rounded"
                                >
                                    Save
                                </button>
                                <button
                                    type="button"
                                    onClick={handleCancelTitle}
                                    className="px-2.5 py-1 bg-white border border-[#D1D5DB] text-gray-700 font-semibold text-xs rounded"
                                >
                                    Cancel
                                </button>
                            </form>
                        ) : (
                            <div className="flex flex-wrap items-center gap-2 mt-0.5">
                                <span className={`font-display font-bold text-base truncate ${module.is_hidden ? 'text-gray-400' : 'text-[#111827]'}`}>
                                    {module.title}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-1.5 shrink-0 cursor-default" onClick={(e) => e.stopPropagation()}>
                    <button
                        type="button"
                        onClick={() => onPreviewChapter && onPreviewChapter(module)}
                        className="px-2.5 py-1 text-xs font-semibold text-gray-700 bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                    >
                        Preview
                    </button>

                    {editMode && (
                        <Link
                            href={`${route('staff.courses.modules.edit', [course.id, module.id])}?tab=materials&subtab=info`}
                            className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-[#F3F4F6] text-[#111827] border border-[#D1D5DB] rounded transition-colors"
                        >
                            Edit topic
                        </Link>
                    )}

                    {editMode && (
                        <button
                            type="button"
                            onClick={destroy}
                            title={`Delete ${module.title}`}
                            aria-label={`Delete ${module.title}`}
                            className="px-2 py-1 text-xs font-semibold text-red-600 bg-white border border-[#D1D5DB] hover:bg-red-50 rounded transition-colors"
                        >
                            Delete
                        </button>
                    )}
                    {editMode && (
                        <button
                            type="button"
                            role="switch"
                            aria-checked={!module.is_hidden}
                            onClick={toggleModuleHidden}
                            title={module.is_hidden ? 'Hidden from learners - click to show' : 'Visible to learners - click to hide'}
                            aria-label={`Toggle visibility of ${module.title}`}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${module.is_hidden ? 'bg-[#D1D5DB]' : 'bg-[#10B981]'}`}
                        >
                            <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${module.is_hidden ? 'translate-x-0.5' : 'translate-x-[18px]'}`} />
                        </button>
                    )}
                </div>
            </div>

            {/* Collapsible Topic Body */}
            {!collapsed && (
                <div className="p-4 sm:p-5 space-y-3">
                    {module.description && (
                        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed pb-1">
                            {module.description}
                        </p>
                    )}

                    {/* Moodle Activity & Resource List */}
                    <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded bg-white">
                        {lessons.length > 0 ? (
                            lessons.map((lesson, lIdx) => {
                                const materialList = getLessonMaterialList(lesson);
                                return (
                                    <div
                                        key={lesson.id}
                                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F9FAFB] text-xs transition-colors"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="group relative min-w-0 cursor-default">
                                                {materialList.length > 0 && (
                                                    <span
                                                        role="tooltip"
                                                        className="hidden group-hover:block absolute left-0 bottom-full z-30 mb-1.5 w-72 rounded-md border-2 border-[#E5E7EB] bg-white p-2 space-y-1"
                                                    >
                                                        <span className="block px-1 pb-1 text-[10px] font-extrabold uppercase tracking-wide text-gray-500">
                                                            {materialList.length} material{materialList.length === 1 ? '' : 's'} in this subtopic
                                                        </span>
                                                        {materialList.map((item, itemIdx) => (
                                                            <span key={item.key} className="flex items-center gap-2 px-1 py-1 text-xs font-semibold text-[#111827]">
                                                                <span className="text-[#10B981] shrink-0">{itemIdx + 1}.</span>
                                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border shrink-0 ${item.pill.bg} ${item.pill.text} ${item.pill.border}`}>
                                                                    {item.pill.shortLabel}
                                                                </span>
                                                                <span className="truncate normal-case">{item.title}</span>
                                                            </span>
                                                        ))}
                                                    </span>
                                                )}
                                                <span className={`flex items-center gap-2 font-semibold truncate ${lesson.is_hidden || module.is_hidden ? 'text-gray-400' : 'text-[#111827]'}`}>
                                                    <span className="truncate">{lIdx + 1}. {lesson.title}</span>
                                                    {lesson.is_hidden && (
                                                        <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold border bg-[#F3F4F6] text-gray-600 border-[#D1D5DB]">HIDDEN</span>
                                                    )}
                                                </span>
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {(lesson.content_url || lesson.file || (lesson.materials || []).length > 0) && lesson.content_type !== 'forum' && onPreviewMaterial && (
                                                <button
                                                    type="button"
                                                    onClick={() => onPreviewMaterial({
                                                        title: lesson.title,
                                                        items: [
                                                            ...(lesson.content_url
                                                                ? [{ title: lesson.title, url: lesson.content_url, contentType: lesson.content_type }]
                                                                : []),
                                                            ...(lesson.materials || []).map((m) => ({
                                                                title: m.title || m.content_url,
                                                                url: m.content_url,
                                                                contentType: m.content_type,
                                                            })),
                                                        ],
                                                    })}
                                                    className="px-2 py-0.5 text-xs font-semibold text-gray-700 bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                                >
                                                    Preview
                                                </button>
                                            )}
                                            {editMode && (
                                                <Link
                                                    href={`${route('staff.courses.modules.edit', [course.id, module.id])}?tab=materials&subtab=subtopics&lesson=${lesson.id}`}
                                                    className="px-2 py-0.5 text-xs font-semibold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                                >
                                                    Edit subtopic
                                                </Link>
                                            )}
                                            {editMode && (
                                                <button
                                                    type="button"
                                                    onClick={() => destroyLesson(lesson)}
                                                    aria-label={`Delete ${lesson.title}`}
                                                    className="px-2 py-0.5 text-xs font-semibold text-red-600 bg-white border border-[#D1D5DB] hover:bg-red-50 rounded transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                            {editMode && (
                                                <button
                                                    type="button"
                                                    role="switch"
                                                    aria-checked={!lesson.is_hidden}
                                                    onClick={() => toggleLessonHidden(lesson)}
                                                    title={lesson.is_hidden ? 'Hidden from learners - click to show' : 'Visible to learners - click to hide'}
                                                    aria-label={`Toggle visibility of ${lesson.title}`}
                                                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${lesson.is_hidden ? 'bg-[#D1D5DB]' : 'bg-[#10B981]'}`}
                                                >
                                                    <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${lesson.is_hidden ? 'translate-x-0.5' : 'translate-x-[18px]'}`} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="px-3.5 py-3 text-xs text-gray-500">
                                No learning activities or resources added to this topic yet.
                            </div>
                        )}

                        {quizCount > 0 && (
                            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F8FAFC] text-xs">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="group relative min-w-0 cursor-default">
                                        <span
                                            role="tooltip"
                                            className="hidden group-hover:flex items-center gap-2 absolute left-0 bottom-full z-30 mb-1.5 whitespace-nowrap rounded-md border-2 border-[#E5E7EB] bg-white px-3 py-2 text-xs font-semibold text-[#111827]"
                                        >
                                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border bg-purple-50 text-[#6D28D9] border-[#DDD6FE]">
                                                QUIZ
                                            </span>
                                            <span>{quizCount} Question{quizCount === 1 ? '' : 's'}</span>
                                        </span>
                                        <span className={`block font-semibold truncate ${quizHidden ? 'text-gray-400' : 'text-[#111827]'}`}>
                                            Topic Practice Quiz
                                        </span>
                                    </span>
                                </div>
                                {editMode && (
                                    <div className="flex items-center gap-2 shrink-0">
                                        <Link
                                            href={`${route('staff.courses.modules.edit', [course.id, module.id])}?tab=quizzes`}
                                            className="px-2 py-0.5 text-xs font-semibold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                        >
                                            Edit quiz
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={destroyQuiz}
                                            className="px-2 py-0.5 text-xs font-semibold text-[#DC2626] bg-white border border-[#D1D5DB] hover:bg-[#FEF2F2] rounded transition-colors"
                                        >
                                            Delete
                                        </button>
                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={!quizHidden}
                                            onClick={toggleQuizHidden}
                                            title={quizHidden ? 'Hidden from learners - click to show' : 'Visible to learners - click to hide'}
                                            aria-label="Toggle visibility of practice quiz"
                                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${quizHidden ? 'bg-[#D1D5DB]' : 'bg-[#10B981]'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${quizHidden ? 'translate-x-0.5' : 'translate-x-[18px]'}`} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Moodle "+ Add an activity or resource" Footer */}
                    {editMode && (
                        <div className="pt-1 flex items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={() => onAddActivity && onAddActivity(module)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-white hover:bg-[#F3F4F6] text-[#2563EB] border border-dashed border-[#93C5FD] rounded transition-colors"
                            >
                                <span>+ Add an activity or resource</span>
                            </button>

                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
