import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import CurriculumSidebar from './Partials/CurriculumSidebar';
import RightSidebar from './Partials/RightSidebar';
import VideoPlayer from './Partials/VideoPlayer';
import DiveDeeper from './Partials/DiveDeeper';
import FeedbackBar from './Partials/FeedbackBar';
import FormattedGuide from '@/Components/FormattedGuide';
import { useT } from '@/i18n/Preferences';

import { safeUrl, isPdfFile } from '@/Utils/mediaUtils';
import { scrollBehavior } from '@/Utils/motion';

const OPTION_KEYS = ['a', 'b', 'c', 'd'];

export default function Module({
    course,
    module,
    enrollment,
    completedModuleIds = [],
    completedLessonIds = [],
    todayCount = 0,
    dailyGoal = 3,
    notes = {},
    feedback = {},
}) {
    const t = useT();
    const modules = course.modules || [];
    const allAssessments = course.assessments || [];
    const moduleQuizzes = allAssessments.filter((q) => q.module_id === module.id);
    const { flash } = usePage().props;

    const doneSet = new Set(completedModuleIds || []);
    const isModuleDone = doneSet.has(module.id);

    const activeIndex = Math.max(0, modules.findIndex((m) => m.id === module.id));
    const prev = modules[activeIndex - 1] || null;
    const next = modules[activeIndex + 1] || null;

    const [selectedMediaUrl, setSelectedMediaUrl] = useState(null);
    const [selectedMediaTitle, setSelectedMediaTitle] = useState(null);
    const [selectedLesson, setSelectedLesson] = useState(null);

    const activeMediaUrl = selectedMediaUrl
        ?? safeUrl(module.media_url)
        ?? safeUrl((module.lessons || []).find((l) => l.content_url)?.content_url);
    const activeMediaTitle = selectedMediaTitle || module.title;
    const activeContentType = selectedLesson
        ? (isPdfFile(selectedLesson.content_url) ? 'pdf' : selectedLesson.content_type)
        : (isPdfFile(activeMediaUrl) ? 'pdf' : module.content_type);
    const deepTranscript = module.transcript
        ?? (module.lessons || []).find((l) => l.transcript)?.transcript
        ?? null;
    const activeArticleContent = selectedLesson
        ? (selectedLesson.content || selectedLesson.transcript || module.transcript || module.description)
        : (module.transcript || module.description);

    const [sidebarTab, setSidebarTab] = useState('notes');
    const [deepOpen, setDeepOpen] = useState(false);
    const [miniAnswers, setMiniAnswers] = useState({});
    const [miniChecked, setMiniChecked] = useState(null);

    const goToNotes = () => {
        setSidebarTab('notes');
        requestAnimationFrame(() => {
            document.getElementById('study-sidebar')?.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' });
            document.getElementById('module-note-textarea')?.focus({ preventScroll: true });
        });
    };

    const [autoCompletedNotice, setAutoCompletedNotice] = useState(null);

    const onVideoEnd = () => {
        if (isModuleDone) return;
        const hasSubtopics = Array.isArray(module.lessons) && module.lessons.length > 0;
        if (moduleQuizzes.length > 0 || hasSubtopics) return;
        setAutoCompletedNotice(true);
        router.post(route('learner.course.module.complete', [course.id, module.id]), {}, {
            preserveScroll: true,
        });
    };

    const toggleComplete = () => {
        if (isModuleDone) {
            router.delete(route('learner.course.module.uncomplete', [course.id, module.id]), {
                preserveScroll: true,
            });
            setAutoCompletedNotice(null);
        } else {
            setAutoCompletedNotice(true);
            router.post(route('learner.course.module.complete', [course.id, module.id]), {}, {
                preserveScroll: true,
            });
        }
    };

    const setMiniAnswer = (assessmentId, value) => {
        setMiniAnswers((prev) => ({ ...prev, [assessmentId]: value }));
        setMiniChecked(null);
    };

    const checkMiniQuiz = () => {
        const correct = moduleQuizzes.filter(
            (q) => (miniAnswers[q.id] || '').toLowerCase() === String(q.correct_option || '').toLowerCase()
        ).length;
        setMiniChecked({
            correct,
            total: moduleQuizzes.length,
            score: moduleQuizzes.length > 0 ? Math.round((correct / moduleQuizzes.length) * 100) : 0,
        });
        if (!isModuleDone) {
            setAutoCompletedNotice(true);
            router.post(route('learner.course.module.complete', [course.id, module.id]), {}, {
                preserveScroll: true,
            });
        }
    };

    const resetMiniQuiz = () => {
        setMiniAnswers({});
        setMiniChecked(null);
    };

    return (
        <LearnerLayout wide>
            <Head title={module.title} />

            <div className="w-full space-y-6">
                <div>
                    <CourseBackLink />
                    <p className="mt-2 text-xs font-bold text-[#3B82F6] uppercase tracking-wider">
                        {t('lp.mod.topicOf', { n: activeIndex + 1, total: modules.length })}
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_320px]">
                    <CurriculumSidebar
                        course={course}
                        modules={modules}
                        activeId={module.id}
                        onSelect={() => {}}
                        completedModuleIds={completedModuleIds}
                        completedLessonIds={completedLessonIds}
                        todayCount={todayCount}
                        dailyGoal={dailyGoal}
                    />

                    <article className="bg-white rounded-md border-2 border-[#E5E7EB] p-6">
                        <h1 className="text-2xl font-black text-[#111827] font-display break-words">
                            {module.title}
                        </h1>
                        {module.description && (
                            <p className="mt-2 text-gray-600 leading-relaxed whitespace-pre-line break-words text-sm sm:text-base">
                                {module.description}
                            </p>
                        )}
                        {module.duration != null && (
                            <p className="mt-1 text-xs font-semibold text-gray-500">
                                {Math.floor(module.duration / 60)}:{String(module.duration % 60).padStart(2, '0')} {t('lp.mod.minShort')}
                            </p>
                        )}

                        {autoCompletedNotice && (
                            <div className="mb-4 bg-[#10B981] text-white p-4 rounded-md font-bold text-sm flex items-center justify-between gap-3 animate-fade-in border-2 border-[#10B981]">
                                <div className="flex items-center gap-3">
                                    <span className="w-7 h-7 rounded-full bg-white text-[#10B981] flex items-center justify-center font-black text-sm shrink-0">
                                        ✓
                                    </span>
                                    <div>
                                        <p className="font-extrabold text-sm text-white">
                                            {t('lp.mod.completedTitle')}
                                        </p>
                                        <p className="text-xs text-emerald-100 font-medium">
                                            {t('lp.mod.completedMsg', { title: module.title })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div id="module-player-stage" className="scroll-mt-6">
                            <VideoPlayer
                                key={`${activeMediaUrl}_${activeContentType}`}
                                module={{ ...module, content_type: activeContentType }}
                                mediaUrl={activeMediaUrl}
                                activeTitle={activeMediaTitle}
                                contentType={activeContentType}
                                onEnded={onVideoEnd}
                            />
                        </div>

                        {/* Lesson Article & Reading Guide */}
                        {activeArticleContent && (
                            <div className="mt-4 bg-[#FAFBFD] border-2 border-[#E5E7EB] rounded-lg p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200 px-2 py-0.5 rounded">
                                            📖 {t('lp.mod.article')}
                                        </span>
                                        <span className="text-xs font-bold text-gray-500">
                                            {t('lp.mod.minRead', { n: Math.max(1, Math.ceil(activeArticleContent.split(/\s+/).length / 180)) })}
                                        </span>
                                    </div>
                                    <span className="text-[11px] font-semibold text-gray-500">
                                        {t('lp.mod.reading')}
                                    </span>
                                </div>
                                <h3 className="font-display font-extrabold text-base text-[#111827]">
                                    {selectedLesson ? t('lp.mod.articleOf', { title: selectedLesson.title }) : t('lp.mod.guideOf', { title: module.title })}
                                </h3>
                                <FormattedGuide text={activeArticleContent} />
                            </div>
                        )}

                        {/* Quick Module Completion Action */}
                        <div className="mt-3 pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t-2 border-[#E5E7EB]">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                                <span className={`w-2 h-2 rounded-full ${isModuleDone ? 'bg-[#10B981]' : 'bg-gray-400'}`} />
                                <span>{t('lp.mod.status', { status: isModuleDone ? t('portal.filterCompleted') : t('lp.mod.inProgress') })}</span>
                            </div>
                            {isModuleDone ? (
                                <button
                                    type="button"
                                    disabled
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#10B981] text-white font-bold text-xs px-5 py-2.5 rounded-md cursor-default transition-all duration-200"
                                >
                                    <span>✓ {t('portal.filterCompleted')}</span>
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={toggleComplete}
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs px-5 py-2.5 rounded-md transition-transform active:scale-[0.98]"
                                >
                                    <span>✓ {t('lp.mod.markComplete')}</span>
                                </button>
                            )}
                        </div>

                        {/* Subtopics / Lessons in this Unit */}
                        {module.lessons && module.lessons.length > 0 && (
                            <div className="mt-4 pt-3 border-t-2 border-[#E5E7EB] space-y-2">
                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    {t('lp.mod.subtopics')}
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {module.lessons.map((lesson, lIdx) => {
                                        const lessonSafe = safeUrl(lesson.content_url);
                                        const isCurrent = activeMediaUrl === lessonSafe;
                                        return (
                                            <button
                                                key={lesson.id}
                                                type="button"
                                                onClick={() => {
                                                    if (lessonSafe) {
                                                        setSelectedMediaUrl(lessonSafe);
                                                        setSelectedMediaTitle(`${module.title} · ${lesson.title}`);
                                                        setSelectedLesson(lesson);
                                                        document.getElementById('module-player-stage')?.scrollIntoView({ behavior: scrollBehavior() });
                                                    }
                                                }}
                                                className={`text-left p-3 rounded-md border-2 transition-all flex items-center justify-between gap-2 ${
                                                    isCurrent
                                                        ? 'border-[#3B82F6] bg-blue-50 text-[#111827] font-bold'
                                                        : 'border-[#E5E7EB] bg-[#F9FAFB] hover:border-gray-400 text-gray-700'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <span className="text-[10px] uppercase font-bold text-gray-500 block">{t('lp.mod.lessonN', { n: lIdx + 1 })}</span>
                                                    <span className="text-xs truncate block">{lesson.title}</span>
                                                </div>
                                                {lessonSafe && (
                                                    <span className="shrink-0 text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#3B82F6]">
                                                        ▶ {t('lp.rs.play')}
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={goToNotes}
                                className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors"
                            >
                                {t('lp.mod.saveNote')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setDeepOpen((v) => !v)}
                                aria-expanded={deepOpen}
                                className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors"
                            >
                                {t('lp.dive.title')} {deepOpen ? '▴' : '▾'}
                            </button>
                            <span className="flex-1" />
                            <FeedbackBar
                                key={`fb-${module.id}`}
                                course={course}
                                module={module}
                                initial={feedback?.[module.id] ?? null}
                            />
                        </div>

                        <DiveDeeper
                            key={`dd-${module.id}`}
                            module={module}
                            transcript={deepTranscript}
                            open={deepOpen}
                            onToggle={setDeepOpen}
                        />

                        {/* Mini-quiz practice */}
                        {moduleQuizzes.length > 0 && (
                            <div className="mt-5 rounded-md border-2 border-[#E5E7EB] bg-emerald-50/50 p-4">
                                <p className="text-xs font-bold text-[#10B981] uppercase tracking-wider">
                                    {t(moduleQuizzes.length === 1 ? 'lp.mod.miniOne' : 'lp.mod.miniMany', { count: moduleQuizzes.length })}
                                </p>
                                <div className="mt-3 space-y-3">
                                    {moduleQuizzes.map((q, qIdx) => {
                                        const picked = miniAnswers[q.id] || null;
                                        const isCorrect = miniChecked && picked?.toLowerCase() === String(q.correct_option || '').toLowerCase();
                                        return (
                                            <div key={q.id} className="bg-white rounded-md border-2 border-[#E5E7EB] p-4">
                                                <p className="text-sm sm:text-base font-extrabold text-[#111827] leading-snug">
                                                    <span className="text-[#10B981] mr-1">{t('lp.mod.q', { n: qIdx + 1 })}</span>
                                                    {q.question}
                                                </p>
                                                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                    {OPTION_KEYS.map((key) => {
                                                        if (!q[`option_${key}`]) return null;
                                                        const selected = picked === key;
                                                        let cls = 'bg-[#F9FAFB] border-[#E5E7EB] text-gray-700 hover:border-gray-400';
                                                        if (miniChecked && selected && isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                                                        else if (miniChecked && selected && !isCorrect) cls = 'bg-red-50 border-red-500 text-red-800';
                                                        else if (selected) cls = 'bg-blue-50 border-[#3B82F6] text-blue-900';
                                                        return (
                                                            <label
                                                                key={key}
                                                                className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-semibold border-2 cursor-pointer transition-colors ${cls}`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={`mini-${q.id}`}
                                                                    value={key}
                                                                    checked={selected}
                                                                    onChange={() => setMiniAnswer(q.id, key)}
                                                                    className="accent-[#10B981]"
                                                                />
                                                                <span className="uppercase font-bold">{key}.</span>
                                                                <span>{q[`option_${key}`]}</span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                                {miniChecked && (
                                                    <p className={`mt-2 text-xs font-bold ${isCorrect ? 'text-emerald-700' : 'text-red-600'}`}>
                                                        {isCorrect ? `✓ ${t('lp.mod.correct')}` : `✕ ${t('lp.mod.tryAgain')}`}
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    {miniChecked ? (
                                        <>
                                            <span className="text-xs font-bold text-emerald-800">
                                                {t('lp.mod.score', { correct: miniChecked.correct, total: miniChecked.total, pct: miniChecked.score })}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={resetMiniQuiz}
                                                className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-white border-2 border-[#E5E7EB] hover:bg-[#F3F4F6] rounded-md transition-colors"
                                            >
                                                {t('lp.mod.retry')}
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            disabled={!moduleQuizzes.every((q) => miniAnswers[q.id])}
                                            onClick={checkMiniQuiz}
                                            className="px-4 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-emerald-600 rounded-md transition-colors disabled:opacity-40"
                                        >
                                            {t('lp.mod.check')}
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                            {prev ? (
                                <Link
                                    href={route('learner.course.module.learn', [course.id, prev.id])}
                                    className="px-4 py-2.5 rounded-md bg-[#F3F4F6] font-bold text-sm text-[#111827] text-center hover:bg-gray-200 transition-colors"
                                >
                                    ← {t('lp.mod.previous')}
                                </Link>
                            ) : (
                                <span className="px-4 py-2.5 rounded-md bg-[#F9FAFB] font-bold text-sm text-gray-400 text-center">← {t('lp.mod.previous')}</span>
                            )}
                            {isModuleDone ? (
                                <button
                                    type="button"
                                    disabled
                                    className="px-5 py-2.5 rounded-md font-bold text-sm bg-[#10B981] text-white cursor-default transition-all"
                                >
                                    ✓ {t('portal.filterCompleted')}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={toggleComplete}
                                    className="px-5 py-2.5 rounded-md font-bold text-sm bg-[#10B981] hover:bg-emerald-600 text-white transition-transform active:scale-[0.98]"
                                >
                                    ✓ {t('lp.mod.markComplete')}
                                </button>
                            )}
                            {next ? (
                                <Link
                                    href={route('learner.course.module.learn', [course.id, next.id])}
                                    className="px-4 py-2.5 rounded-md bg-[#111827] text-white font-bold text-sm text-center hover:bg-gray-800 transition-colors"
                                >
                                    {t('lp.mod.next')} →
                                </Link>
                            ) : (
                                <Link
                                    href={route('learner.course.learn', course.id)}
                                    className="px-5 py-2.5 rounded-md bg-[#3B82F6] text-white font-bold text-sm text-center hover:bg-blue-600 transition-colors"
                                >
                                    {t('lp.mod.finish')} →
                                </Link>
                            )}
                        </div>
                    </article>

                    <RightSidebar
                        key={module.id}
                        course={course}
                        module={module}
                        modules={modules}
                        initialNote={notes?.[module.id]?.content ?? ''}
                        savedAt={notes?.[module.id]?.updated_at ?? null}
                        tab={sidebarTab}
                        onTabChange={setSidebarTab}
                        onSelectResource={(url, title) => {
                            setSelectedMediaUrl(url);
                            setSelectedMediaTitle(title);
                            document.getElementById('module-player-stage')?.scrollIntoView({ behavior: scrollBehavior() });
                        }}
                    />
                </div>
            </div>
        </LearnerLayout>
    );
}
