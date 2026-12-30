import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import LearnerDashboard from '@/Components/flat/LearnerDashboard';
import {
    BookOpenIcon,
    CircleCheckIcon,
    CheckIcon,
    ArrowRightIcon,
    GraduationCapIcon,
    CalendarIcon,
    TrophyIcon,
    LinkIcon,
    ClipboardCheckIcon,
    XMarkIcon,
} from '@/Components/flat/icons';

import VideoPlayer from './Partials/VideoPlayer';
import MathPlayground from './Partials/MathPlayground';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import FormattedGuide from '@/Components/FormattedGuide';
import ForumPanel from '@/Components/ForumPanel';
import AssignmentPanel from '@/Components/AssignmentPanel';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { safeUrl, formatEmbedUrl, getYouTubeId, isVideoUrl, isPdfFile, getOfficeFileKind } from '@/Utils/mediaUtils';
import { renderMathText } from '@/Utils/mathTypography';
import { useT, usePreferences } from '@/i18n/Preferences';

const CERT_CHAPTER_STEPS = [
    { key: 'watch', id: 'watch', labelKey: 'learn.step.watchMaterials', shortLabelKey: 'learn.step.watchShortCert' },
    { key: 'guide', id: 'guide', labelKey: 'learn.step.guideNotes', shortLabelKey: 'learn.step.guideShortCert' },
    { key: 'quiz', id: 'quiz', labelKey: 'learn.paperScan', shortLabelKey: 'learn.paperScan' },
];

const SCHOOL_CHAPTER_STEPS = [
    { key: 'watch', id: 'watch', labelKey: 'learn.step.video', shortLabelKey: 'learn.step.video' },
    { key: 'interact', id: 'interact', labelKey: 'learn.step.interactive', shortLabelKey: 'learn.step.interactiveShort' },
    { key: 'guide', id: 'guide', labelKey: 'learn.step.briefNotes', shortLabelKey: 'learn.step.briefNotesShort' },
    { key: 'quiz', id: 'quiz', labelKey: 'learn.step.paperQuiz', shortLabelKey: 'learn.step.paperQuizShort' },
];

const buildDemoWorksheetSvg = (yearLevel) => {
    const lines =
        yearLevel === 'F4_ADD'
            ? [
                  'LATIHAN KERTAS MATEMATIK TAMBAHAN TINGKATAN 4 (FUNGSI)',
                  'Diberi f(x) = 2x - 3 dan g(x) = x + 4.',
                  'fg(x) = f(g(x)) = f(x + 4)',
                  '      = 2(x + 4) - 3',
                  '      = 2x + 5',
                  'Fungsi songsang: y = 2x - 3',
                  '                 x = (y + 3) / 2',
                  '                 f-1(x) = (x + 3) / 2',
                  'Jawapan Akhir: fg(x) = 2x + 5, f-1(x) = (x + 3) / 2   [Disemak Betul]',
              ]
            : yearLevel === 'F1'
            ? [
                  'LATIHAN KERTAS MATEMATIK TINGKATAN 1 (PERSAMAAN LINEAR)',
                  'Soalan: (a) 3x - 4 = 11    (b) (y / 2) + 3 = 7',
                  '(a) 3x - 4 = 11',
                  '    3x = 11 + 4',
                  '    3x = 15',
                  '     x = 15 / 3 = 5',
                  '(b) (y / 2) + 3 = 7',
                  '    y / 2 = 7 - 3 = 4',
                  '      y = 4 x 2 = 8',
                  'Jawapan Akhir: x = 5, y = 8   [Disemak Betul]',
              ]
            : yearLevel === 'F4'
            ? [
                  'LATIHAN KERTAS MATEMATIK TINGKATAN 4 (PERSAMAAN KUADRATIK)',
                  'Soalan: x² + 2x - 15 = 0 (pemfaktoran) dan lakaran f(x)',
                  'x² + 2x - 15 = 0',
                  '(x + 5)(x - 3) = 0',
                  'x + 5 = 0   atau   x - 3 = 0',
                  'x = -5   atau   x = 3',
                  'Lakaran: parabola senyum (a > 0), memotong paksi-x',
                  '         pada -5 dan 3, pintasan-y = -15, paksi x = -1',
                  'Jawapan Akhir: x = 3, x = -5   [Disemak Betul]',
              ]
            : yearLevel === 2
            ? [
                  'LATIHAN KERTAS MATEMATIK TAHUN 2 (BENTUK LAZIM)',
                  'Soalan: RM90.00 - RM54.60 - RM27.00 = ___',
                  'Langkah 1:   RM 90 . 00',
                  '           - RM 54 . 60',
                  '           ------------',
                  '             RM 35 . 40   (Pinjam RM1 = 100 sen)',
                  'Langkah 2:   RM 35 . 40',
                  '           - RM 27 . 00',
                  '           ------------',
                  'Jawapan:     RM  8 . 40   [Disemak Betul]',
              ]
            : yearLevel === 3
            ? [
                  'LATIHAN KERTAS MATEMATIK TAHUN 3 (BENTUK LAZIM)',
                  'Soalan: 6 x 6 m 80 cm = ___ m ___ cm',
                  'Langkah 1:    6 m   80 cm',
                  '           x            6',
                  '           --------------',
                  '             36 m  480 cm',
                  'Langkah 2 (Tukar Unit 1 m = 100 cm):',
                  '             480 cm = 4 m 80 cm',
                  '             36 m + 4 m 80 cm = 40 m 80 cm',
                  'Jawapan:     40 m 80 cm   [Disemak Betul]',
              ]
            : [
                  'LATIHAN KERTAS MATEMATIK TAHUN 1 (BENTUK LAZIM)',
                  'Soalan: (a) 39 + 47 = ___    (b) 63 - 7 = ___',
                  '(a) Kumpul Semula Puluh & Sa:   (b) Pinjam 1 Puluh = 10 Sa:',
                  '      +1                              5  13',
                  '      3 9 (3 puluh 9 sa)              6  3',
                  '    + 4 7 (4 puluh 7 sa)            -    7',
                  '    -----                           ------',
                  '      8 6 (16 sa -> 1P 6S)            5  6',
                  '',
                  'Jawapan Akhir: 86 dan 56   [Disemak Betul]',
              ];

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="220" viewBox="0 0 560 220">
        <rect width="560" height="220" fill="#FFFBEB" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="44" y1="0" x2="44" y2="220" stroke="#EF4444" stroke-width="1.5"/>
        ${lines
            .map(
                (txt, idx) =>
                    `<line x1="0" y1="${28 + idx * 19}" x2="560" y2="${28 + idx * 19}" stroke="#93C5FD" stroke-width="1"/>
                     <text x="54" y="${24 + idx * 19}" font-family="monospace" font-size="11" font-weight="bold" fill="#1E3A8A">${txt
                         .replace(/&/g, '&amp;')
                         .replace(/</g, '&lt;')
                         .replace(/>/g, '&gt;')}</text>`
            )
            .join('')}
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const BTN_SECONDARY = 'w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 bg-white border border-[#CBD5E1] hover:border-[#2563EB] text-[#0F172A] font-bold text-xs px-4 py-2 rounded-lg transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed';
const BTN_PRIMARY = 'w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs px-5 py-2 rounded-lg transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
const BTN_SUCCESS = 'w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs px-5 py-2 rounded-lg transition-transform active:scale-[0.98] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed';
const CURRICULUM_TOGGLE_CLASS = 'inline-flex items-center justify-center gap-2 min-h-8 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[#334155] text-[11px] font-bold shadow-sm transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2';

// Keeps the stage anchored near the viewport top after step / tab transitions.
const scrollToAnchor = (id) => requestAnimationFrame(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

const timeAgo = (dateStr, t, lang) => {
    if (!dateStr) return t('learn.time.never');
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return t('learn.time.justNow');
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return t('learn.time.minAgo', { count: diffMin });
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return t('learn.time.hourAgo', { count: diffHours });
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return t('learn.time.dayAgo', { count: diffDays });
    return date.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function Learn({
    course,
    enrollment,
    paywalledModuleIds = [],
    courseDates = [],
    initialTab = 'course',
    completedModuleIds = [],
    completedLessonIds = [],
    todayCount = 0,
    dailyGoal = 3,
    notes = {},
    feedback = {},
    chatMessages = [],
    stats = {},
    completedEnrollments = [],
    preview = false,
    previewModuleId = null,
}) {
    const t = useT();
    const { lang } = usePreferences();
    const modules = course.modules || [];
    const allAssessments = course.assessments || [];
    const assessments = allAssessments.filter((q) => !q.module_id);
    const { auth, flash } = usePage().props;
    // Instructor preview shown inside a modal iframe: only the learning stage, no page chrome.
    const embedParam = preview && typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('embed') : null;
    const embed = embedParam === '1';
    const coursePreview = embedParam === 'course';
    const [ask, confirmDialog] = useConfirmDialog();
    const currentUser = auth?.user;

    const isCompleted = Boolean(enrollment?.completed_at);
    const progressPct = Math.min(100, Math.max(0, Math.round(Number(enrollment?.progress ?? 0))));

    // Active Tab State: course material, learner dashboard, dates, assessment, notes, or chat
    const [activeTab, setActiveTab] = useState(initialTab);
    const [showQuizModal, setShowQuizModal] = useState(false);

    // Initial Resume Module calculation
    const doneSet = useMemo(() => new Set(completedModuleIds || []), [completedModuleIds]);
    const doneLessonSet = useMemo(() => new Set(completedLessonIds || []), [completedLessonIds]);

    const isModuleFullyDone = (m) => {
        if (!m) return false;
        if (Array.isArray(m.lessons) && m.lessons.length > 0) {
            return m.lessons.every((l) => doneLessonSet.has(l.id));
        }
        return doneSet.has(m.id);
    };

    const resumeModule = useMemo(() => {
        return modules.find((m) => !isModuleFullyDone(m)) ?? modules[0] ?? null;
    }, [modules, doneSet, doneLessonSet]);

    // Active selected module in the stage
    const [activeModuleId, setActiveModuleId] = useState(previewModuleId ?? resumeModule?.id ?? modules[0]?.id ?? null);
    const [expandedModuleId, setExpandedModuleId] = useState(previewModuleId ?? resumeModule?.id ?? modules[0]?.id ?? null);

    // State for instant automatic/manual completion banner
    const [autoCompletedNotice, setAutoCompletedNotice] = useState(null);

    // Course menu disclosure and desktop curriculum visibility
    const [courseMenuExpanded, setCourseMenuExpanded] = useState(true);
    const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

    // Chat State
    const [messages, setMessages] = useState(chatMessages || []);
    const [chatMode, setChatMode] = useState('direct'); // 'direct' | 'group'
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const chatContainerRef = useRef(null);
    const prevLastMessageIdRef = useRef(null);
    const prevChatModeRef = useRef(null);
    const prevTabRef = useRef(null);
    const sidebarScrollRef = useRef(null);
    const activeModuleRef = useRef(null);

    const activeChatMessages = useMemo(() => {
        if (chatMode === 'direct') {
            return (messages || []).filter((m) => m.recipient_id !== null);
        }
        return (messages || []).filter((m) => m.recipient_id === null);
    }, [messages, chatMode]);

    // Read ?tab=... from URL query on load
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        if (tabParam === 'progress') {
            setActiveTab('assessment');
        } else if (tabParam && ['course', 'dates', 'assessment', 'notes', 'chat'].includes(tabParam)) {
            setActiveTab(tabParam);
        }
    }, []);

    // Silent mark-read fetch when chat tab opens
    useEffect(() => {
        if (activeTab === 'chat') {
            fetch(route('courses.chat.mark-read', course.id), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
            }).catch(() => {});
        }
    }, [activeTab, course.id]);

    // Keep active chapter scrolled smoothly into view inside the sidebar container without window shifting
    useEffect(() => {
        if (activeModuleRef.current && sidebarScrollRef.current) {
            const container = sidebarScrollRef.current;
            const target = activeModuleRef.current;
            const targetRect = target.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();

            if (targetRect.top < containerRect.top) {
                container.scrollTop -= (containerRect.top - targetRect.top + 8);
            } else if (targetRect.bottom > containerRect.bottom) {
                container.scrollTop += (targetRect.bottom - containerRect.bottom + 8);
            }
        }
    }, [activeModuleId]);

    useEffect(() => {
        if (chatMessages) {
            setMessages(chatMessages);
        }
    }, [chatMessages]);

    useEffect(() => {
        if (activeTab !== 'chat') return;

        const interval = setInterval(async () => {
            try {
                const res = await fetch(route('courses.chat.messages.index', course.id), {
                    headers: { Accept: 'application/json' },
                });
                if (res.ok) {
                    const data = await res.json();
                    setMessages((prev) => {
                        if (
                            Array.isArray(data) &&
                            prev.length === data.length &&
                            prev[prev.length - 1]?.id === data[data.length - 1]?.id
                        ) {
                            return prev;
                        }
                        return data;
                    });
                }
            } catch (err) {
                // silent
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [activeTab, course.id]);

    useEffect(() => {
        if (activeTab !== 'chat') {
            prevTabRef.current = activeTab;
            return;
        }

        const isTabJustSwitched = prevTabRef.current !== 'chat';
        const isChatModeSwitched = prevChatModeRef.current !== chatMode;
        prevTabRef.current = activeTab;
        prevChatModeRef.current = chatMode;

        const lastMsg = activeChatMessages[activeChatMessages.length - 1];
        const lastMsgId = lastMsg?.id;
        const hasNewMessage = lastMsgId && lastMsgId !== prevLastMessageIdRef.current;
        prevLastMessageIdRef.current = lastMsgId;

        if (isTabJustSwitched || isChatModeSwitched || hasNewMessage) {
            if (chatContainerRef.current) {
                chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
            }
        }
    }, [activeTab, chatMode, activeChatMessages]);

    const handleSendMessage = (e) => {
        e?.preventDefault();
        if (!newMessage.trim() || isSending) return;

        const bodyText = newMessage.trim();
        setIsSending(true);

        const recipientId = chatMode === 'direct' ? (course.instructor_id || course.instructor?.id || null) : null;

        router.post(route('courses.chat.messages.store', course.id), {
            body: bodyText,
            recipient_id: recipientId,
        }, {
            preserveScroll: true,
            onSuccess: (page) => {
                setNewMessage('');
                setIsSending(false);
                if (page.props.chatMessages) {
                    setMessages(page.props.chatMessages);
                }
            },
            onError: () => {
                setIsSending(false);
            },
        });
    };

    const toggleModuleCheck = (moduleId, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (preview) return;
        const isDone = doneSet.has(moduleId);
        if (isDone) {
            router.delete(route('learner.course.module.uncomplete', [course.id, moduleId]), {
                preserveScroll: true,
            });
            setAutoCompletedNotice(null);
        } else {
            const m = modules.find((mod) => mod.id === moduleId);
            setAutoCompletedNotice({
                moduleId,
                title: m?.title || t('learn.fallbackModule'),
                manual: true,
            });
            router.post(route('learner.course.module.complete', [course.id, moduleId]), {}, {
                preserveScroll: true,
            });
        }
    };

    const toggleLessonCheck = (moduleId, lessonId, e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        if (preview) return;
        if (!moduleId || !lessonId) return;
        const isLessonDone = doneLessonSet.has(lessonId);
        const args = [course.id, moduleId, lessonId];
        if (isLessonDone) {
            router.delete(route('learner.course.module.lesson.uncomplete', args), {
                preserveScroll: true,
            });
            setAutoCompletedNotice(null);
        } else {
            const m = modules.find((mod) => mod.id === moduleId);
            const lessonObj = (m?.lessons || []).find((l) => l.id === lessonId);
            setAutoCompletedNotice({
                moduleId,
                title: lessonObj?.title || m?.title || t('learn.fallbackSubtopic'),
                manual: true,
            });
            router.post(route('learner.course.module.lesson.complete', args), {}, {
                preserveScroll: true,
            });
        }
    };

    const markCurrentSubtopicOrModuleComplete = (manual = false) => {
        // The instructor preview never records learner progress.
        if (!activeModule || preview) return;
        if (selectedLesson?.id) {
            if (!doneLessonSet.has(selectedLesson.id)) {
                setAutoCompletedNotice({
                    moduleId: activeModule.id,
                    title: selectedLesson.title,
                    manual,
                });
                router.post(
                    route('learner.course.module.lesson.complete', [course.id, activeModule.id, selectedLesson.id]),
                    {},
                    { preserveScroll: true, preserveState: true }
                );
            }
            return;
        }
        if (!doneSet.has(activeModule.id)) {
            setAutoCompletedNotice({
                moduleId: activeModule.id,
                title: activeModule.title,
                manual,
            });
            router.post(route('learner.course.module.complete', [course.id, activeModule.id]), {}, {
                preserveScroll: true,
                preserveState: true,
            });
        }
    };

    const toggleCurrentViewComplete = () => {
        if (!activeModule) return;
        if (selectedLesson?.id) {
            toggleLessonCheck(activeModule.id, selectedLesson.id);
        } else {
            toggleModuleCheck(activeModule.id);
        }
    };

    const handleAutoVideoComplete = (targetModule) => {
        if (!targetModule || preview || doneSet.has(targetModule.id)) return;
        const hasModuleMiniQuiz = allAssessments.some((a) => a.module_id === targetModule.id);
        const hasSubtopics = Array.isArray(targetModule.lessons) && targetModule.lessons.length > 0;
        // Only auto-tick on video end when the chapter is video-only (no mini-quiz and no subtopics)
        if (hasModuleMiniQuiz || hasSubtopics) return;

        setAutoCompletedNotice({
            moduleId: targetModule.id,
            title: targetModule.title,
            manual: false,
        });

        router.post(route('learner.course.module.complete', [course.id, targetModule.id]), {}, {
            preserveScroll: true,
        });
    };

    // Quick notes scratchpad (saved per course in localStorage & debounced cloud autosave)
    const [courseNotes, setCourseNotes] = useState('');
    const [isSavingNotes, setIsSavingNotes] = useState(false);
    const [autosaveStatus, setAutosaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'saved-local'
    const [lastSavedTime, setLastSavedTime] = useState(null);
    const autosaveTimerRef = useRef(null);

    useEffect(() => {
        try {
            const savedNotes = localStorage.getItem(`coped_notes_${course.id}`);
            if (savedNotes !== null) {
                setCourseNotes(savedNotes);
            } else if (notes && typeof notes === 'object') {
                const combined = Object.values(notes)
                    .map((n) => n?.content)
                    .filter(Boolean)
                    .join('\n\n');
                setCourseNotes(combined);
            }
        } catch {}

        return () => {
            if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        };
    }, [course.id, notes]);

    const handleNotesChange = (e) => {
        const val = e.target.value;
        setCourseNotes(val);
        setAutosaveStatus('saving');
        try {
            localStorage.setItem(`coped_notes_${course.id}`, val);
        } catch {}

        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = setTimeout(async () => {
            if (!activeModule?.id) {
                setAutosaveStatus('saved');
                setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
                return;
            }
            try {
                const token = document.querySelector('meta[name="csrf-token"]')?.content;
                const res = await fetch(route('learner.course.module.note.store', [course.id, activeModule.id]), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': token,
                    },
                    body: JSON.stringify({ content: val }),
                });
                if (res.ok) {
                    setAutosaveStatus('saved');
                    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
                } else {
                    setAutosaveStatus('saved-local');
                }
            } catch {
                setAutosaveStatus('saved-local');
            }
        }, 800);
    };

    // Active module entity & surrounding navigation
    const activeIndex = Math.max(0, modules.findIndex((m) => m.id === activeModuleId));
    const activeModule = modules[activeIndex] || modules[0] || null;
    const prevModule = activeIndex > 0 ? modules[activeIndex - 1] : null;
    const nextModule = activeIndex < modules.length - 1 ? modules[activeIndex + 1] : null;

    const saveNotesExplicit = async () => {
        setIsSavingNotes(true);
        setAutosaveStatus('saving');
        try {
            localStorage.setItem(`coped_notes_${course.id}`, courseNotes);
        } catch {}

        if (activeModule?.id) {
            try {
                const token = document.querySelector('meta[name="csrf-token"]')?.content;
                const res = await fetch(route('learner.course.module.note.store', [course.id, activeModule.id]), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': token,
                    },
                    body: JSON.stringify({ content: courseNotes }),
                });
                if (res.ok) {
                    setAutosaveStatus('saved');
                    setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
                } else {
                    setAutosaveStatus('saved-local');
                }
            } catch {
                setAutosaveStatus('saved-local');
            }
        } else {
            setAutosaveStatus('saved-local');
        }

        setIsSavingNotes(false);
    };

    // Final Assessment Form & Local Quiz State
    const [quizResult, setQuizResult] = useState(flash?.assessment_results ?? null);
    const [quizToast, setQuizToast] = useState(null);
    const quizToastTimerRef = useRef(null);

    const showQuizToast = (type, message) => {
        if (quizToastTimerRef.current) {
            clearTimeout(quizToastTimerRef.current);
        }
        setQuizToast({ type, message });
        quizToastTimerRef.current = setTimeout(() => {
            setQuizToast(null);
        }, 5000);
    };

    useEffect(() => {
        return () => {
            if (quizToastTimerRef.current) {
                clearTimeout(quizToastTimerRef.current);
            }
        };
    }, []);

    const form = useForm({
        answers: {},
    });
    const setSelectedAnswers = (nextAnswers) => form.setData('answers', nextAnswers);

    // Retain submitted answers from evaluation results
    useEffect(() => {
        if (flash?.assessment_results) {
            setQuizResult(flash.assessment_results);
            if (flash.assessment_results.submitted) {
                const currentAnswers =
                    form.data.answers && typeof form.data.answers === 'object' ? form.data.answers : {};
                form.setData('answers', {
                    ...currentAnswers,
                    ...flash.assessment_results.submitted,
                });
            }
        }
    }, [flash?.assessment_results]);

    const setAnswer = (assessmentId, value) => {
        const currentAnswers =
            form.data.answers && typeof form.data.answers === 'object' ? form.data.answers : {};
        form.setData('answers', {
            ...currentAnswers,
            [assessmentId]: value,
        });
    };

    // 1-question-at-a-time final assessment stepper
    const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
    const q = assessments?.[currentQuizIndex] || assessments?.[0] || null;
    const qIndex = q ? assessments.indexOf(q) : 0;
    const activeAnswers =
        form.data.answers && typeof form.data.answers === 'object' ? form.data.answers : {};
    const answeredCount = assessments.filter(
        (a) => Boolean(activeAnswers[a.id] || quizResult?.submitted?.[a.id])
    ).length;
    const allAnswered = assessments.length > 0 && answeredCount === assessments.length;
    const firstUnansweredIndex = assessments.findIndex(
        (a) => !activeAnswers[a.id] && !quizResult?.submitted?.[a.id]
    );

    const goToQuestion = (idx) => {
        setCurrentQuizIndex(Math.min(Math.max(idx, 0), Math.max(assessments.length - 1, 0)));
    };

    const handleRestartQuiz = () => {
        setQuizResult(null);
        setSelectedAnswers({});
        form.clearErrors();
        setCurrentQuizIndex(0);
        showQuizToast('restart', t('learn.quiz.reset'));
        scrollToAnchor('final-assessment-section');
    };

    const submitQuiz = (e) => {
        e.preventDefault();
        // Never submit an incomplete attempt: jump to the first gap instead.
        if (!allAnswered) {
            if (firstUnansweredIndex >= 0) goToQuestion(firstUnansweredIndex);
            showQuizToast('restart', t('learn.quiz.answerAll', { total: assessments.length, num: firstUnansweredIndex + 1 }));
            return;
        }
        form.post(route('learner.course.assess', course.id), {
            preserveScroll: true,
            onSuccess: (page) => {
                const res = page?.props?.flash?.assessment_results;
                const passed = Boolean(page?.props?.flash?.assessment_passed || res?.passed);
                if (res) {
                    setQuizResult(res);
                }
                if (passed) {
                    setShowQuizModal(false);
                    showQuizToast('pass', t('learn.quiz.passed'));
                } else {
                    const correct = res?.correct ?? 0;
                    const total = res?.total ?? assessments.length;
                    const correctIds = Array.isArray(res?.correct_ids) ? res.correct_ids : [];
                    const firstWrong = assessments.findIndex((a) => !correctIds.includes(a.id));
                    if (firstWrong >= 0) goToQuestion(firstWrong);
                    showQuizToast('fail', t('learn.quiz.failed', { correct, total, num: firstWrong + 1 }));
                }
                scrollToAnchor('final-assessment-section');
            },
        });
    };

    const totalQuestions = assessments.length;
    const hasSubmittedQuiz = Boolean(quizResult && Array.isArray(quizResult.correct_ids));
    const correctCount = hasSubmittedQuiz ? (quizResult.correct ?? quizResult.correct_ids.length) : 0;
    const isQuizPassed = Boolean(
        isCompleted ||
        enrollment?.passed_assessment ||
        (hasSubmittedQuiz && (quizResult?.passed || (totalQuestions > 0 && correctCount === totalQuestions)))
    );

    const formatDate = (dateString) => {
        if (!dateString) return t('learn.pending');
        return new Date(dateString).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const toLessonState = (lesson) =>
        lesson
            ? {
                  id: lesson.id,
                  title: lesson.title,
                  url: lesson.content_url,
                  contentType: lesson.content_type,
                  content: lesson.content,
                  transcript: lesson.transcript,
                  materials: lesson.materials || [],
                  checkpoints: lesson.checkpoints || [],
                  assignmentId: lesson.assignment?.id ?? null,
              }
            : null;

    const getDefaultLessonForModule = (mod) => {
        const list = mod?.lessons || [];
        if (list.length === 0) return null;
        const firstIncomplete = list.find((l) => !doneLessonSet.has(l.id)) || list[0];
        return toLessonState(firstIncomplete);
    };

    // Selected lesson / subtopic material state (defaults to first subtopic of active module)
    const [selectedLesson, setSelectedLesson] = useState(() => getDefaultLessonForModule(activeModule));

    const activeLessons = activeModule?.lessons || [];
    const activeLessonIndex = selectedLesson
        ? activeLessons.findIndex((l) => l.id === selectedLesson.id)
        : -1;
    const nextLesson =
        activeLessonIndex >= 0 && activeLessonIndex < activeLessons.length - 1
            ? activeLessons[activeLessonIndex + 1]
            : null;
    const isCurrentViewDone = selectedLesson?.id
        ? doneLessonSet.has(selectedLesson.id)
        : isModuleFullyDone(activeModule);

    // Detect School Interactive & Gamified Mode (course_mode === 'school' or KSSR fallback)
    const isKssrCourse = Boolean(
        course?.course_mode === 'school' ||
            course?.title?.includes('Tahun') ||
            course?.title?.includes('KSSR') ||
            course?.title?.includes('KSSM') ||
            course?.title?.includes('Tingkatan') ||
            course?.academic_year?.includes('KSSR') ||
            course?.academic_year?.includes('KSSM')
    );

    // Instructor opt-out: an empty interactive_modes list hides the Aktiviti Interaktif step for that chapter.
    const interactiveEnabled = !(
        Array.isArray(activeModule?.interactive_modes) && activeModule.interactive_modes.length === 0
    );
    const hasInteractiveStep = isKssrCourse && interactiveEnabled;
    // Forum chapters / subtopics replace the step-by-step stage with a shared discussion board.
    const forumViewBase =
        selectedLesson?.contentType === 'forum'
            ? { lessonId: selectedLesson.id, title: selectedLesson.title, description: selectedLesson.content }
            : selectedLesson?.contentType === 'assignment' && selectedLesson.assignmentId
            ? { kind: 'assignment', lessonId: selectedLesson.id, title: selectedLesson.title, assignmentId: selectedLesson.assignmentId }
            : activeModule?.content_type === 'forum'
            ? { lessonId: null, title: activeModule.title, description: activeModule.description }
            : null;
    // Subtopic switcher pills, shared by the chapter stage and the forum stage.
    const renderSubtopicPills = () => (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {activeLessons.map((lesson, lIdx) => {
                const isSelectedSub = selectedLesson?.id === lesson.id;
                const isSubDone = doneLessonSet.has(lesson.id);
                const lessonSafe = safeUrl(lesson.content_url);
                const isPdf = isPdfFile(lessonSafe, lesson.content_type);
                const isVideo = isVideoUrl(lessonSafe, lesson.content_type);
                const isForumPill = lesson.content_type === 'forum';
                const isAssignmentPill = lesson.content_type === 'assignment';
                const pillIcon = isForumPill ? '💬' : isAssignmentPill ? '📤' : isPdf ? '📄' : isVideo ? '▶' : '📖';
                const pillShortLabel = isForumPill
                    ? t(isKssrCourse ? 'learn.pill.forumKssr' : 'learn.pill.forum')
                    : isAssignmentPill
                    ? t('learn.pill.assignment')
                    : getOfficeFileKind(lessonSafe)
                    ? getOfficeFileKind(lessonSafe).toUpperCase()
                    : isPdf
                    ? t(isKssrCourse ? 'learn.pill.pdfKssr' : 'learn.pill.pdf')
                    : isVideo
                    ? t('learn.pill.video')
                    : t(isKssrCourse ? 'learn.pill.guideKssr' : 'learn.pill.guide');

                return (
                    <button
                        key={lesson.id}
                        type="button"
                        onClick={() => selectSubtopic(activeModule.id, lesson)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                            isSelectedSub
                                ? 'border-2 border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF] font-extrabold'
                                : 'border-2 border-[#CBD5E1] bg-white text-[#334155] hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#1E40AF]'
                        }`}
                    >
                        <span>{pillIcon}</span>
                        <span className="max-w-[10rem] sm:max-w-[13rem] truncate" title={lesson.title}>
                            {activeIndex + 1}.{lIdx + 1} {lesson.title || pillShortLabel}
                        </span>
                    </button>
                );
            })}
        </div>
    );

    // Notes and quiz tabs are optional: an instructor can hide them per chapter.
    // The last chapter tab is now Paper Scan only. It shows when the instructor keeps the on/off switch ticked,
    // and (outside school courses) only when they wrote their own task.
    const paperAllowed =
        activeModule?.quizzes_enabled !== false &&
        activeModule?.worksheet?.enabled !== false &&
        (isKssrCourse || Boolean(activeModule?.worksheet?.enabled));

    const isStepEnabled = (step) =>
        (step.id !== 'interact' || interactiveEnabled) &&
        (step.id !== 'guide' || activeModule?.notes_enabled !== false) &&
        (step.id !== 'quiz' || paperAllowed);

    const activeChapterSteps = (isKssrCourse ? SCHOOL_CHAPTER_STEPS : CERT_CHAPTER_STEPS)
        .filter(isStepEnabled)
        .map((s, i) => ({ ...s, label: `${i + 1}. ${t(s.labelKey)}`, shortLabel: t(s.shortLabelKey) }));

    const stepKeys = activeChapterSteps.map((st) => st.key);
    const stepAfter = (key) => stepKeys[stepKeys.indexOf(key) + 1] ?? null;
    const stepBefore = (key) => stepKeys[stepKeys.indexOf(key) - 1] ?? null;
    const stepName = (key) =>
        ({
            watch: t('learn.step.video'),
            interact: t('learn.step.interactive'),
            guide: isKssrCourse ? t('learn.step.briefNotes') : t('learn.step.guideNotes'),
            quiz: t('learn.paperScan'),
        })[key];
    const goToNextStep = (key) => {
        const next = stepAfter(key);
        if (next) {
            goToStep(next);
        } else {
            handleContinueFromChapter();
        }
    };
    const goToPreviousStep = (key) => goToStep(stepBefore(key) ?? 'watch');
    const continueLabel = nextLesson
        ? t('learn.continueSubtopic')
        : nextModule
        ? t('learn.continueChapter')
        : t('learn.proceedFinal');
    const nextStepLabel = (key) => (stepAfter(key) ? t('learn.nextStep', { name: stepName(stepAfter(key)) }) : continueLabel);

    // Step sequence: 'watch' | 'interact' (school) | 'guide' | 'quiz'
    const [chapterStep, setChapterStep] = useState('watch');
    const [selectedQuizId, setSelectedQuizId] = useState(null);
    const pendingQuizRef = useRef(null);
    const activeStepIndex = activeChapterSteps.findIndex((s) => s.id === chapterStep);

    // Collapsible Quick Notes drawer & Step 4 Quiz/Paper Sub-Toggle
    const [showNotesDrawer, setShowNotesDrawer] = useState(false);
    const [quizSubTab, setQuizSubTab] = useState('mini'); // 'mini' | 'paper'

    // A forum subtopic shows its board until the learner opens one of the chapter tabs.
    const forumView = forumViewBase && !(forumViewBase.lessonId && chapterStep !== 'watch') ? forumViewBase : null;

    const goToStep = (step) => {
        setSelectedQuizId(null);
        setChapterStep(step);
        scrollToAnchor('course-stage-top');
    };

    const goToModule = (moduleId, explicitLesson = null) => {
        if (paywalledModuleIds.includes(moduleId)) {
            router.visit(route('learner.payment.create', course.id));
            return;
        }
        const targetMod = modules.find((m) => m.id === moduleId);
        setSelectedQuizId(null);
        setActiveModuleId(moduleId);
        setExpandedModuleId(moduleId);
        setSelectedLesson(explicitLesson ? toLessonState(explicitLesson) : getDefaultLessonForModule(targetMod));
        setAutoCompletedNotice(null);
        setMiniChecked(null);
        setChapterStep('watch');
        scrollToAnchor('course-stage-top');
    };

    const handleModuleHeaderClick = (moduleId) => {
        if (moduleId === activeModuleId) {
            setExpandedModuleId((current) => current === moduleId ? null : moduleId);
            return;
        }

        goToModule(moduleId);
    };

    const selectSubtopic = (moduleId, lesson) => {
        if (moduleId !== activeModuleId) {
            setActiveModuleId(moduleId);
        }
        setSelectedQuizId(null);
        setSelectedLesson(toLessonState(lesson));
        setAutoCompletedNotice(null);
        setChapterStep('watch');
        scrollToAnchor('course-stage-top');
    };

    const selectQuiz = (moduleId, quizId) => {
        if (moduleId !== activeModuleId) {
            // The module-change effect below applies the quiz once the new chapter is active.
            pendingQuizRef.current = quizId;
            setActiveModuleId(moduleId);
            setExpandedModuleId(moduleId);
            return;
        }
        setSelectedQuizId(quizId);
        setMiniChecked(null);
        setChapterStep('miniquiz');
        scrollToAnchor('course-stage-top');
    };

    const proceedToFinalAssessment = () => {
        setActiveTab('assessment');
        scrollToAnchor('final-assessment-section');
    };

    const renderCourseMaterialButton = () => (
        <button
                type="button"
                onClick={() => {
                    if (activeTab !== 'course') {
                        setActiveTab('course');
                        setCourseMenuExpanded(true);
                        setDesktopSidebarOpen(true);
                    } else {
                        setCourseMenuExpanded((expanded) => !expanded);
                    }
                }}
                aria-expanded={courseMenuExpanded}
                aria-controls="course-curriculum-content"
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm transition-colors ${
                    activeTab === 'course'
                        ? 'bg-[#EFF6FF] text-[#1D4ED8] font-extrabold'
                        : 'text-[#334155] font-semibold hover:bg-[#F8FAFC]'
                }`}
            >
                <span className="min-w-0 truncate">{t('learn.nav.courseMaterial')}</span>
                <svg
                    className={`w-4 h-4 shrink-0 transition-transform ${courseMenuExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m19 9-7 7-7-7" />
                </svg>
        </button>
    );

    const renderSectionLinks = () => (
        <>
            {[
                { id: 'learner-dashboard', label: t('learn.nav.learnerDashboard') },
                { id: 'dates', label: t('learn.nav.dates') },
                { id: 'assessment', label: t('learn.nav.progress') },
                { id: 'notes', label: t('learn.nav.tools') },
                { id: 'chat', label: t('learn.nav.chat') },
            ].map((section) => (
                <button
                    key={section.id}
                    type="button"
                    onClick={() => {
                        setActiveTab(section.id);
                        setCourseMenuExpanded(false);
                    }}
                    aria-current={activeTab === section.id ? 'page' : undefined}
                    className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm transition-colors ${
                        activeTab === section.id
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] font-extrabold'
                            : 'text-[#334155] font-semibold hover:bg-[#F8FAFC]'
                    }`}
                >
                    <span className="truncate">{section.label}</span>
                </button>
            ))}
        </>
    );

    const renderSectionNavigation = (courseCurriculum = null) => (
        <nav className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-1" aria-label={t('learn.nav.courseSections')}>
            <div className="flex items-center justify-between gap-2 px-2.5 pb-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
                    {t('learn.nav.courseMenu')}
                </p>
                <button
                    type="button"
                    onClick={() => setDesktopSidebarOpen(false)}
                    aria-label={t('learn.nav.hideMenu')}
                    aria-controls="course-curriculum-sidebar"
                    aria-expanded={desktopSidebarOpen}
                    title={t('learn.nav.hideMenu')}
                    className={`hidden lg:inline-flex ${CURRICULUM_TOGGLE_CLASS}`}
                >
                    <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
                    <span>{t('learn.nav.hide')}</span>
                </button>
            </div>
            {renderCourseMaterialButton()}
            {courseMenuExpanded && activeTab !== 'course' && (
                <div id="course-curriculum-content" className="ml-4 border-l-2 border-[#E2E8F0] pl-2 py-1 space-y-0.5">
                    {modules.map((module, index) => (
                        <button
                            key={module.id}
                            type="button"
                            onClick={() => {
                                setActiveTab('course');
                                setDesktopSidebarOpen(true);
                                goToModule(module.id);
                            }}
                            className="w-full rounded-md px-2 py-2 text-left text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1D4ED8] truncate"
                        >
                            {index + 1}. {module.title}
                        </button>
                    ))}
                </div>
            )}
            {courseCurriculum}
            {!preview && renderSectionLinks()}
        </nav>
    );

    const renderShowCourseMenuButton = () => !desktopSidebarOpen && (
        <div className="hidden lg:flex">
            <button
                type="button"
                onClick={() => setDesktopSidebarOpen(true)}
                aria-label={t('learn.nav.showMenu')}
                aria-controls="course-curriculum-sidebar"
                aria-expanded={desktopSidebarOpen}
                title={t('learn.nav.showMenu')}
                className={CURRICULUM_TOGGLE_CLASS}
            >
                <ArrowRightIcon className="w-3.5 h-3.5" />
                <span>{t('learn.nav.showMenuShort')}</span>
            </button>
        </div>
    );

    const handleContinueFromChapter = () => {
        markCurrentSubtopicOrModuleComplete(false);
        if (nextLesson) {
            selectSubtopic(activeModule.id, nextLesson);
        } else if (nextModule) {
            goToModule(nextModule.id);
        } else if (!preview) {
            proceedToFinalAssessment();
        }
    };

    // Keep selectedLesson synchronized if activeModuleId changes via external state
    useEffect(() => {
        const targetMod = modules.find((m) => m.id === activeModuleId);
        if (!selectedLesson || !(targetMod?.lessons || []).some((l) => l.id === selectedLesson.id)) {
            setSelectedLesson(getDefaultLessonForModule(targetMod));
        }
        setAutoCompletedNotice(null);
        setMiniChecked(null);
        if (pendingQuizRef.current) {
            setSelectedQuizId(pendingQuizRef.current);
            setChapterStep('miniquiz');
            pendingQuizRef.current = null;
            scrollToAnchor('course-stage-top');
        } else {
            setChapterStep('watch');
        }
    }, [activeModuleId]);

    const activeContentType = selectedLesson
        ? (isPdfFile(selectedLesson.url) ? 'pdf' : (selectedLesson.contentType || (isVideoUrl(selectedLesson.url) ? 'video' : 'link')))
        : (isPdfFile(activeModule?.media_url) ? 'pdf' : (activeModule?.content_type || 'link'));

    const activeSafeUrl = selectedLesson
        ? safeUrl(selectedLesson.url)
        : (safeUrl(activeModule?.media_url) ?? safeUrl((activeModule?.lessons || []).find((l) => l.content_url)?.content_url));

    // Extra materials added to the selected subtopic, shown stacked under its primary material.
    const extraMaterials = (selectedLesson?.materials || [])
        .map((m) => ({
            ...m,
            safe: safeUrl(m.content_url),
            kind: isPdfFile(m.content_url) ? 'pdf' : (m.content_type === 'link' && isVideoUrl(m.content_url) ? 'video' : m.content_type),
        }))
        .filter((m) => m.safe || (m.content_type === 'assignment' && m.assignment));

    const activeMediaTitle = selectedLesson
        ? `${activeModule?.title || t('learn.chapter')} · ${selectedLesson.title}`
        : (activeModule?.title || t('learn.lessonUnit'));

    // Active reading article content (from selected lesson or active module)
    const activeArticleContent = selectedLesson
        ? (selectedLesson.content || selectedLesson.transcript || activeModule?.transcript || activeModule?.description)
        : (activeModule?.transcript || activeModule?.description);

    const activeArticleTitle = selectedLesson
        ? t('learn.articleTitle', { title: selectedLesson.title })
        : t('learn.readingGuide', { title: activeModule?.title || t('learn.unitOverview') });

    // Mini-quiz practice assessments for active chapter
    const activeModuleQuizzes = useMemo(() => {
        const quizOrder = (activeModule?.quizzes || []).map((quiz) => quiz.id);
        return allAssessments
            .filter((q) => q.module_id === activeModule?.id)
            .sort((a, b) => quizOrder.indexOf(a.module_quiz_id) - quizOrder.indexOf(b.module_quiz_id) || a.id - b.id);
    }, [allAssessments, activeModule?.id, activeModule?.quizzes]);

    const quizQuestions = selectedQuizId
        ? activeModuleQuizzes.filter((q) => q.module_quiz_id === selectedQuizId)
        : activeModuleQuizzes;
    const selectedQuiz = (activeModule?.quizzes || []).find((quiz) => quiz.id === selectedQuizId) || null;

    const [miniAnswers, setMiniAnswers] = useState({});
    const [miniChecked, setMiniChecked] = useState(null);

    const setMiniAnswer = (assessmentId, value) => {
        setMiniAnswers((prev) => ({ ...prev, [assessmentId]: value }));
    };

    const checkMiniQuiz = () => {
        const correct = quizQuestions.filter(
            (q) => (miniAnswers[q.id] || '').toLowerCase() === String(q.correct_option || '').toLowerCase()
        ).length;
        setMiniChecked({
            correct,
            total: quizQuestions.length,
            score: quizQuestions.length > 0 ? Math.round((correct / quizQuestions.length) * 100) : 0,
        });
        // Auto-tick only the currently viewed subtopic (or chapter if it has 0 subtopics)
        markCurrentSubtopicOrModuleComplete(false);
    };

    const resetMiniQuiz = () => {
        setMiniAnswers((prev) => {
            const next = { ...prev };
            quizQuestions.forEach((q) => delete next[q.id]);
            return next;
        });
        setMiniChecked(null);
    };

    const kssrYearLevel = useMemo(() => {
        const text = `${course?.title || ''} ${course?.academic_year || ''} ${course?.description || ''} ${course?.category || ''}`;
        // KSSM secondary levels return strings; keep them away from Number() coercion.
        if (/matematik\s*tambahan|add(itional)?\s*math/i.test(text)) return 'F4_ADD';
        if (/tingkatan\s*1\b|form\s*1\b/i.test(text)) return 'F1';
        if (/tingkatan\s*4\b|form\s*4\b/i.test(text)) return 'F4';
        if (/tahun\s*2|standard\s*2|darjah\s*2/i.test(text)) return 2;
        if (/tahun\s*3|standard\s*3|darjah\s*3/i.test(text)) return 3;
        return 1;
    }, [course?.title, course?.academic_year, course?.description, course?.category]);

    const isSecondaryMath = ['F1', 'F4', 'F4_ADD'].includes(kssrYearLevel);

    // Instructor-authored Imbasan Kertas task: null worksheet = built-in task, enabled:false = hidden
    const authoredWorksheet = activeModule?.worksheet?.enabled ? activeModule.worksheet : null;
    const showPaperTab = paperAllowed;

    // Penilaian Hibrid (Paper Worksheet & Scan/Photo Upload) State
    const hybridTask = useMemo(() => {
        if (authoredWorksheet) {
            const normalise = (value) => String(value || '').replace(/\s+/g, '').toLowerCase();
            return {
                badge: activeModule?.title || '',
                prompt: authoredWorksheet.instruction,
                placeholder: authoredWorksheet.placeholder || t('learn.paper.defaultPlaceholder'),
                demoAnswer: '',
                authored: true,
                referenceUrl: authoredWorksheet.reference_url || null,
                validate: (val) =>
                    (authoredWorksheet.accepted_answers || []).some((answer) => {
                        const expected = normalise(answer);
                        return expected !== '' && normalise(val).includes(expected);
                    }),
            };
        }
        if (kssrYearLevel === 'F4_ADD') {
            return {
                badge: 'Matematik Tambahan Tingkatan 4 · Fungsi (Bab 1)',
                prompt: 'Diberi f(x) = 2x - 3 dan g(x) = x + 4. Cari fg(x) dan f⁻¹(x) di atas kertas dengan menunjukkan semua langkah. Muat naik gambar kertas kerja anda.',
                placeholder: 'Contoh: fg(x) = 2x + 5, f⁻¹(x) = (x + 3) / 2',
                demoAnswer: 'fg(x) = 2x + 5, f⁻¹(x) = (x + 3) / 2',
                validate: (val) => {
                    const clean = String(val || '').replace(/\s+/g, '').toLowerCase();
                    return clean.includes('2x+5') && clean.includes('(x+3)/2');
                },
            };
        }
        if (kssrYearLevel === 'F1') {
            return {
                badge: 'Tingkatan 1 · Persamaan Linear (Bab 6)',
                prompt: 'Selesaikan persamaan berikut di atas kertas latihan dengan menunjukkan semua langkah pengiraan: (a) 3x - 4 = 11  (b) (y / 2) + 3 = 7. Tangkap gambar kertas kerja anda dan muat naik ke sistem.',
                placeholder: 'Contoh: x = 5, y = 8',
                demoAnswer: 'x = 5, y = 8',
                validate: (val) => {
                    const clean = String(val || '').replace(/\s+/g, '').toLowerCase();
                    return clean.includes('x=5') && clean.includes('y=8');
                },
            };
        }
        if (kssrYearLevel === 'F4') {
            return {
                badge: 'Tingkatan 4 · Persamaan Kuadratik (Bab 1)',
                prompt: 'Selesaikan persamaan kuadratik x² + 2x - 15 = 0 menggunakan kaedah pemfaktoran di atas kertas, dan lakarkan bentuk graf f(x) = x² + 2x - 15. Muat naik gambar jalan kerja dan lakaran anda.',
                placeholder: 'Contoh: x = 3, x = -5',
                demoAnswer: 'x = 3, x = -5',
                validate: (val) => {
                    const clean = String(val || '').replace(/\s+/g, '').toLowerCase();
                    return clean.includes('3') && clean.includes('-5');
                },
            };
        }
        if (kssrYearLevel === 2) {
            return {
                badge: 'Tahun 2 · Wang Hingga RM100',
                prompt: 'Tunjukkan jalan kerja pengiraan baki wang dalam bentuk lazim di atas kertas: RM90.00 - RM54.60 - RM27.00 = ___',
                placeholder: 'Contoh: RM8.40',
                demoAnswer: 'RM8.40',
                validate: (val) => String(val || '').replace(/\s+/g, '').toLowerCase().includes('8.4'),
            };
        }
        if (kssrYearLevel === 3) {
            return {
                badge: 'Tahun 3 · Pertukaran Unit & Darab Panjang',
                prompt: 'Tunjukkan langkah pertukaran unit dan jalan kerja darab di atas kertas: 6 x 6 m 80 cm = ___ m ___ cm',
                placeholder: 'Contoh: 40 m 80 cm',
                demoAnswer: '40 m 80 cm',
                validate: (val) => {
                    const clean = String(val || '').toLowerCase();
                    return (clean.includes('40') && clean.includes('80')) || clean.includes('4080');
                },
            };
        }
        return {
            badge: 'Tahun 1 · Bentuk Lazim (Kumpul Semula Puluh & Sa)',
            prompt: 'Selesaikan dalam bentuk lazim di atas kertas (tunjukkan langkah kumpul semula Puluh dan Sa): 39 + 47 = ___ dan 63 - 7 = ___',
            placeholder: 'Contoh: 86 dan 56',
            demoAnswer: '86 dan 56',
            validate: (val) => {
                const clean = String(val || '');
                return clean.includes('86') || clean.includes('56');
            },
        };
    }, [kssrYearLevel, authoredWorksheet]);

    const [hybridAnswer, setHybridAnswer] = useState('');
    const [hybridScanPreview, setHybridScanPreview] = useState(null);
    const [hybridScanName, setHybridScanName] = useState('');
    const [hybridError, setHybridError] = useState('');
    const [hybridSubmitted, setHybridSubmitted] = useState(false);
    const [hybridZoom, setHybridZoom] = useState(false);


    const handleHybridFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];
        if (!allowedTypes.includes(file.type) && !file.type.startsWith('image/')) {
            setHybridError(t('learn.paper.errFileType'));
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setHybridError(t('learn.paper.errFileSize'));
            return;
        }
        setHybridError('');
        setHybridSubmitted(false);
        setHybridScanName(file.name);
        if (file.type === 'application/pdf') {
            setHybridScanPreview(buildDemoWorksheetSvg(kssrYearLevel));
        } else {
            setHybridScanPreview(URL.createObjectURL(file));
        }
    };

    const handleLoadDemoWorksheet = () => {
        setHybridError('');
        setHybridSubmitted(false);
        setHybridAnswer(hybridTask.demoAnswer);
        setHybridScanName(
            `Imbasan_Kertas_Bentuk_Lazim_${typeof kssrYearLevel === 'string' ? `Tingkatan_${kssrYearLevel.slice(1)}` : `Tahun_${kssrYearLevel}`}.svg`
        );
        setHybridScanPreview(buildDemoWorksheetSvg(kssrYearLevel));
    };

    const handleVerifyHybridWorksheet = () => {
        if (!hybridAnswer.trim()) {
            setHybridError(t('learn.paper.errNoAnswer'));
            return;
        }
        if (!hybridScanPreview) {
            setHybridError(t('learn.paper.errNoScan'));
            return;
        }
        if (!hybridTask.validate(hybridAnswer)) {
            setHybridError(
                hybridTask.authored
                    ? t('learn.paper.errWrongAuthored')
                    : t('learn.paper.errWrongHint', { hint: hybridTask.demoAnswer })
            );
            setHybridSubmitted(false);
            return;
        }
        setHybridError('');
        setHybridSubmitted(true);
        markCurrentSubtopicOrModuleComplete(false);
    };

    const renderHybridPaperCard = () => (
        <div
            id="penilaian-hibrid-card"
            className="bg-[#FFFBEB] border border-[#FCD34D] rounded-xl p-3 sm:p-4 space-y-3 max-w-3xl"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#FDE68A]">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-lg bg-[#D97706] text-white text-[11px] font-black uppercase tracking-wider">
                        {t('learn.paper.badgeTask')}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-white text-[#92400E] border border-[#FCD34D] text-[11px] font-extrabold">
                        {t('learn.paper.badgeHybrid', { badge: hybridTask.badge })}
                    </span>
                </div>
                {!hybridTask.authored && (
                    <button
                        type="button"
                        onClick={handleLoadDemoWorksheet}
                        className="px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-black transition-colors"
                    >
                        {t('learn.paper.useDemo')}
                    </button>
                )}
            </div>

            {/* 1. Assigned Textbook Problem */}
            <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#D97706] block">
                    {t('learn.paper.problemLabel')}
                </span>
                <p className="text-sm font-extrabold text-[#0F172A] leading-snug">
                    {renderMathText(hybridTask.prompt, isSecondaryMath)}
                </p>
                {hybridTask.referenceUrl && safeUrl(hybridTask.referenceUrl) && (
                    <a
                        href={safeUrl(hybridTask.referenceUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-extrabold text-[#2563EB] hover:underline"
                    >
                        {t('learn.paper.openRef')}
                    </a>
                )}
            </div>

            {/* 2. Step-by-Step Hybrid Submission Flow */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {/* Input 1: Final Numerical Answer */}
                <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5">
                    <label
                        htmlFor="hybrid-final-answer"
                        className="text-xs font-extrabold text-[#0F172A] block"
                    >
                        {t('learn.paper.step1')}
                    </label>
                    <input
                        id="hybrid-final-answer"
                        type="text"
                        value={hybridAnswer}
                        onChange={(e) => {
                            setHybridAnswer(e.target.value);
                            setHybridSubmitted(false);
                        }}
                        placeholder={hybridTask.placeholder}
                        className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm font-extrabold text-[#0F172A] min-h-[36px] focus:outline-none focus:border-[#2563EB] focus:bg-white"
                    />
                    <p className="text-[11px] font-semibold text-gray-500">
                        {t('learn.paper.step1Hint')}
                    </p>
                </div>

                {/* Input 2: Upload Scan / Photo of Handwritten Working */}
                <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5 flex flex-col justify-between">
                    <div className="space-y-1.5">
                        <span className="text-xs font-extrabold text-[#0F172A] block">
                            {t('learn.paper.step2')}
                        </span>
                        <label className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#111827] hover:text-white border border-[#D97706] text-xs font-black cursor-pointer inline-flex items-center justify-center gap-2 transition-colors text-center">
                            <span>{t('learn.paper.capture')}</span>
                            <input
                                type="file"
                                accept="image/*,.pdf"
                                capture="environment"
                                onChange={handleHybridFileChange}
                                className="sr-only"
                            />
                        </label>
                    </div>
                    {hybridScanName && (
                        <p className="text-xs font-extrabold text-[#059669] truncate">
                            {t('learn.paper.fileChosen', { name: hybridScanName })}
                        </p>
                    )}
                </div>
            </div>

            {/* Instant Worksheet Preview */}
            {hybridScanPreview && (
                <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#0F172A]">
                            {t('learn.paper.previewTitle')}
                        </span>
                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setHybridZoom((prev) => !prev)}
                                className="text-[11px] font-extrabold text-[#2563EB] hover:underline"
                            >
                                {hybridZoom ? t('learn.paper.shrink') : t('learn.paper.enlarge')}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setHybridScanPreview(null);
                                    setHybridScanName('');
                                    setHybridSubmitted(false);
                                    setHybridZoom(false);
                                }}
                                className="text-[11px] font-extrabold text-red-600 hover:underline"
                            >
                                {t('learn.paper.deleteScan')}
                            </button>
                        </div>
                    </div>
                    <div className={`border border-[#CBD5E1] rounded-lg overflow-hidden bg-[#FFFBEB] flex items-center justify-center transition-all ${hybridZoom ? 'max-h-80' : 'max-h-36'}`}>
                        <img
                            src={hybridScanPreview}
                            alt={t('learn.paper.previewAlt')}
                            className={`${hybridZoom ? 'max-h-76' : 'max-h-32'} w-auto object-contain`}
                        />
                    </div>
                </div>
            )}

            {hybridError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm font-extrabold text-[#991B1B]">
                    ⚠ {hybridError}
                </div>
            )}

            {/* Submit & Verify Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-semibold text-gray-600">
                    {t('learn.paper.systemChecks')}
                </span>
                <button
                    type="button"
                    onClick={handleVerifyHybridWorksheet}
                    className="px-5 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-black transition-transform active:scale-[0.98]"
                >
                    {t('learn.paper.submitCheck')}
                </button>
            </div>

            {/* 3. Automated & Rubric Evaluation Result */}
            {hybridSubmitted && (
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#10B981] space-y-1">
                    <p className="text-xs font-black uppercase tracking-wider text-[#065F46]">
                        {t('learn.paper.resultTitle')}
                    </p>
                    <p className="text-sm font-extrabold text-[#065F46]">
                        {t('learn.paper.resultOk')}
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <LearnerLayout wide>
            <Head title={t('learn.headTitle', { title: course.title })} />
            {confirmDialog}

            {quizToast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-xl flex items-center gap-3 text-xs sm:text-sm font-extrabold max-w-md border ${
                        quizToast.type === 'pass'
                            ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                            : quizToast.type === 'fail'
                            ? 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]'
                            : 'bg-[#EFF6FF] border-[#2563EB] text-[#1E40AF]'
                    }`}
                >
                    <span className="flex-1">{quizToast.message}</span>
                    <button
                        type="button"
                        onClick={() => setQuizToast(null)}
                        aria-label={t('learn.dismissNotification')}
                        className="px-1.5 py-0.5 rounded hover:bg-black/5 font-black text-xs shrink-0"
                    >
                        ✕
                    </button>
                </div>
            )}

            <div className={embed || coursePreview ? 'space-y-4 fixed inset-0 z-[100] bg-white overflow-auto p-4' : 'space-y-4'}>
                {!embed && !coursePreview && <CourseBackLink />}

                {/* Compact Khan-Academy Style Top Header Bar */}
                <div className={`${embed || coursePreview ? 'hidden ' : ''}py-2.5 px-4 sm:px-5 bg-white border border-[#E2E8F0] rounded-xl space-y-3 w-full min-w-0 overflow-hidden`}>
                    <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5 w-full min-w-0">
                        {/* Left Column: Back Link, Course Title & KPM PDF Pill */}
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div className="hidden md:block shrink-0">
                                <CourseLogoBadge
                                    category={course.category_logo || 'general'}
                                    size="tile"
                                    courseId={course.id}
                                    coverImage={course.cover_image_url}
                                    coverZoom={course.cover_zoom}
                                    coverX={course.cover_x}
                                    coverY={course.cover_y}
                                    className="!w-28 !py-3 rounded-lg"
                                />
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                                {isKssrCourse ? (
                                    <div className="space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#64748B]">
                                            <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-[10px] font-extrabold uppercase tracking-wider">
                                                🏫 {kssrYearLevel === 'F1'
                                                    ? t('learn.level.f1')
                                                    : kssrYearLevel === 'F4'
                                                    ? t('learn.level.f4')
                                                    : kssrYearLevel === 'F4_ADD'
                                                    ? t('learn.level.f4add')
                                                    : t('learn.level.year', { year: kssrYearLevel })}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="font-display text-base sm:text-xl font-extrabold text-[#0F172A] break-words leading-snug">
                                                {course.title}
                                            </h1>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#64748B]">
                                            <span className="truncate">{t('learn.instructedBy', { name: course.instructor?.name || t('learn.facultyInstructor') })}</span>
                                            {course.academic_year && (
                                                <span className="text-[10px] font-bold text-[#1E40AF] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-md">
                                                    📅 {course.academic_year}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h1 className="font-display text-base sm:text-xl font-extrabold text-[#0F172A] break-words leading-snug">
                                                {course.title}
                                            </h1>
                                            {course.cert_title && (
                                                <a
                                                    href={course.cert_url || '#'}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] hover:bg-[#DBEAFE] px-2 py-0.5 rounded-lg transition-colors"
                                                >
                                                    <span className="truncate">{t('learn.leadsTo', { title: course.cert_title })}</span>
                                                    <span className="text-[10px] shrink-0">&#8599;</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Progress + Assessment / Certificate CTA */}
                        <div className="flex items-center gap-3 sm:gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5 shrink-0">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-28 sm:w-36 h-2 bg-[#E2E8F0] rounded-full overflow-hidden"
                                    role="progressbar"
                                    aria-valuenow={progressPct}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                >
                                    <div
                                        className="h-full bg-[#10B981] rounded-full transition-all duration-500"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <span className="text-sm font-extrabold text-[#111827]">{progressPct}%</span>
                            </div>

                            {assessments.length > 0 && !isCompleted && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('assessment')}
                                    className="bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shrink-0"
                                >
                                    {t('learn.takeFinal')}
                                </button>
                            )}
                            {isCompleted && (
                                <Link
                                    href={route('learner.course.certificate', course.id)}
                                    className="bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shrink-0 inline-flex items-center gap-1"
                                >
                                    {t('learn.viewCert')}
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Celebration Banner */}
                    {isCompleted && (
                        <div className="bg-[#10B981] text-white p-3 rounded-xl font-bold text-xs sm:text-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <CircleCheckIcon className="w-5 h-5 text-white shrink-0" />
                                <span>
                                    {t('learn.courseCompleted')}
                                </span>
                            </div>
                            <Link
                                href={route('learner.course.certificate', course.id)}
                                className="inline-flex items-center justify-center gap-1.5 bg-[#0F172A] hover:bg-white hover:text-[#0F172A] text-white font-bold text-xs px-3.5 py-1.5 rounded-lg shrink-0 transition-colors"
                            >
                                <span>{t('learn.viewDownloadCert')}</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Tab 1: Course (Single-Screen Workspace + Curriculum Sidebar) */}
                {activeTab === 'course' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                            {/* Left Curriculum Outline (order-2 lg:order-1 lg:col-span-3) */}
                            <div
                                id="course-curriculum-sidebar"
                                className={`${embed ? 'hidden ' : ''}order-1 lg:order-1 lg:col-span-3 space-y-3 ${
                                    desktopSidebarOpen ? '' : 'lg:hidden'
                                }`}
                            >
                                {renderSectionNavigation(courseMenuExpanded && (
                                <div id="course-curriculum-content" className="ml-4 border-l-2 border-[#E2E8F0] pl-2 py-1 space-y-2">
                                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0]">
                                        <h3 className="min-w-0 flex-1 truncate font-display font-extrabold text-xs text-[#0F172A] uppercase tracking-wider">
                                            {t('learn.curriculum', { count: modules.length, unit: t(isKssrCourse ? 'learn.unitBab' : 'learn.unitModules') })}
                                        </h3>
                                    </div>

                                    {modules.length === 0 ? (
                                        <p className="text-xs text-[#64748B] py-4 text-center">
                                            {t('learn.noModules')}
                                        </p>
                                    ) : (
                                        <div
                                            ref={sidebarScrollRef}
                                            className="max-h-[440px] lg:max-h-[490px] overflow-y-auto pr-1 space-y-1.5 focus:outline-none"
                                        >
                                            {modules.map((m, idx) => {
                                                const isActive = m.id === activeModuleId;
                                                const mLessons = m.lessons || [];
                                                const doneSubCount = mLessons.filter((l) => doneLessonSet.has(l.id)).length;
                                                const isChecked = isModuleFullyDone(m);
                                                const isExpanded = expandedModuleId === m.id;
                                                const isEmbed = m.content_type === 'embed';
                                                const cleanTitle = m.title.replace(/\s*\(Fokus Ujian Rintis\)/i, '');
                                                const moduleQuizRows = (m.quizzes || [])
                                                    .map((quiz, quizIndex) => ({
                                                        quiz,
                                                        quizIndex,
                                                        count: allAssessments.filter((q) => q.module_quiz_id === quiz.id).length,
                                                    }))
                                                    .filter((row) => row.count > 0);

                                                return (
                                                    <div
                                                        key={m.id}
                                                        ref={isActive ? activeModuleRef : null}
                                                        className="space-y-1"
                                                    >
                                                        {/* Parent Chapter Bar (1-Line Sleek Row) */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleModuleHeaderClick(m.id)}
                                                            aria-expanded={mLessons.length > 0 ? isExpanded : undefined}
                                                            aria-controls={mLessons.length > 0 ? `module-lessons-${m.id}` : undefined}
                                                            className={`py-2 px-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                                                isActive
                                                                    ? 'border-2 border-[#2563EB] bg-[#EFF6FF]/70 text-[#1E40AF]'
                                                                    : 'border border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                                                            }`}
                                                        >
                                                            <span className="flex items-center gap-2 min-w-0 flex-1">
                                                                {/* Completed tick */}
                                                                {isChecked && (
                                                                    <span className="w-4 h-4 rounded flex items-center justify-center shrink-0 text-[10px] font-black bg-[#10B981] text-white">
                                                                        ✓
                                                                    </span>
                                                                )}

                                                                {/* Single-line Chapter Title */}
                                                                <span
                                                                    className={`text-xs truncate ${
                                                                        isActive
                                                                            ? 'font-extrabold text-[#1E40AF]'
                                                                            : 'font-semibold text-[#111827]'
                                                                    }`}
                                                                    title={m.title}
                                                                >
                                                                    {cleanTitle}
                                                                </span>

                                                            </span>

                                                            {/* Right Status / Fraction */}
                                                            <span className="shrink-0 flex items-center gap-1">
                                                                {paywalledModuleIds.includes(m.id) ? (
                                                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase border bg-amber-50 text-amber-700 border-amber-200">
                                                                        {t('learn.tag.locked')}
                                                                    </span>
                                                                ) : mLessons.length > 0 ? (
                                                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
                                                                        {isChecked ? mLessons.length : doneSubCount}/{mLessons.length}
                                                                    </span>
                                                                ) : (
                                                                    <span
                                                                        className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${
                                                                            isEmbed
                                                                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                                                : 'bg-gray-100 text-gray-700 border-gray-200'
                                                                        }`}
                                                                    >
                                                                        {m.content_type === 'forum' ? t('learn.tag.forum') : isEmbed ? t('learn.tag.embed') : t('learn.tag.link')}
                                                                    </span>
                                                                )}
                                                                {(mLessons.length > 0 || moduleQuizRows.length > 0) && (
                                                                    <svg
                                                                        className={`w-4 h-4 transition-transform ${
                                                                            isActive ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                                                                        } ${isExpanded ? 'rotate-180' : ''}`}
                                                                        fill="none"
                                                                        stroke="currentColor"
                                                                        viewBox="0 0 24 24"
                                                                        aria-hidden="true"
                                                                    >
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m19 9-7 7-7-7" />
                                                                    </svg>
                                                                )}
                                                            </span>
                                                        </button>

                                                        {isExpanded && (mLessons.length > 0 || moduleQuizRows.length > 0) && (
                                                            <div id={`module-lessons-${m.id}`} className="ml-3 pl-2.5 border-l-2 border-[#BFDBFE] space-y-1 pt-0.5 pb-1">
                                                                {mLessons.map((lesson, lIdx) => {
                                                                    const isSubDone = doneLessonSet.has(lesson.id);
                                                                    const isCurrentLesson = selectedLesson?.id === lesson.id;
                                                                    const lessonSafe = safeUrl(lesson.content_url);
                                                                    const isPdf = isPdfFile(lessonSafe, lesson.content_type);
                                                                    const isVideo = isVideoUrl(lessonSafe, lesson.content_type);
                                                                    const isForumLesson = lesson.content_type === 'forum';
                                                                    const isAssignmentLesson = lesson.content_type === 'assignment';
                                                                    const icon = isForumLesson ? '💬' : isAssignmentLesson ? '📤' : isPdf ? '📄' : isVideo ? '▶' : '📖';
                                                                    const pillLabel = isForumLesson ? t('learn.tag.forum') : isAssignmentLesson ? t('learn.tag.assignment') : isPdf ? t('learn.tag.pdf') : isVideo ? t('learn.tag.video') : t('learn.tag.guide');

                                                                    const cleanSubTitle = lesson.title.replace(/^Subtopik\s*[\d.]+\s*[:\-]\s*/i, '');
                                                                    const displayTitle = `${idx + 1}.${lIdx + 1} ${cleanSubTitle}`;

                                                                    return (
                                                                        <div
                                                                            key={lesson.id}
                                                                            onClick={() => selectSubtopic(m.id, lesson)}
                                                                            className={`py-1.5 px-2 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                                                                isCurrentLesson
                                                                                    ? 'border border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF]'
                                                                                    : 'border border-[#E2E8F0] bg-white hover:border-[#CBD5E1] text-[#334155]'
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                                <span className="text-xs shrink-0">{icon}</span>
                                                                                <span
                                                                                    className={`text-[11px] truncate ${
                                                                                        isCurrentLesson
                                                                                            ? 'font-extrabold text-[#1E40AF]'
                                                                                            : 'font-medium text-[#334155]'
                                                                                    }`}
                                                                                    title={lesson.title}
                                                                                >
                                                                                    {displayTitle}
                                                                                </span>
                                                                            </div>

                                                                            <span
                                                                                className={`shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded border ${
                                                                                    isSubDone && !isForumLesson
                                                                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                                                                        : isPdf
                                                                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                                                        : isVideo
                                                                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                                                        : 'bg-gray-100 text-gray-700 border-gray-200'
                                                                                }`}
                                                                            >
                                                                                {isSubDone && !isForumLesson ? '✓' : pillLabel}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                                {moduleQuizRows.map(({ quiz, quizIndex, count }) => {
                                                                    const isCurrentQuiz = isActive && chapterStep === 'miniquiz' && selectedQuizId === quiz.id;
                                                                    const quizLabel = quiz.title || `${t('topic.practiceQuiz')}${(m.quizzes || []).length > 1 ? ` ${quizIndex + 1}` : ''}`;

                                                                    return (
                                                                        <div
                                                                            key={`quiz-${quiz.id}`}
                                                                            onClick={() => selectQuiz(m.id, quiz.id)}
                                                                            className={`py-1.5 px-2 rounded-lg transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                                                                isCurrentQuiz
                                                                                    ? 'border border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF]'
                                                                                    : 'border border-[#E2E8F0] bg-white hover:border-[#CBD5E1] text-[#334155]'
                                                                            }`}
                                                                        >
                                                                            <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                                <span className="text-xs shrink-0" aria-hidden="true">📝</span>
                                                                                <span className={`text-[11px] truncate ${isCurrentQuiz ? 'font-extrabold text-[#1E40AF]' : 'font-medium text-[#334155]'}`} title={quizLabel}>
                                                                                    {quizLabel}
                                                                                </span>
                                                                            </div>
                                                                            <span className="shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded border bg-emerald-50 text-emerald-700 border-emerald-200">
                                                                                {t('learn.tag.quiz', { count })}
                                                                            </span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {!preview && course.bundle_url && (
                                        <a
                                            href={course.bundle_url}
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-3 w-full rounded-lg border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2.5 text-[#166534] shadow-sm transition-colors hover:border-[#4ADE80] hover:bg-[#DCFCE7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 flex items-center justify-between gap-2"
                                        >
                                            <span className="flex min-w-0 items-center gap-2">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-base shadow-sm" aria-hidden="true">
                                                    📄
                                                </span>
                                                <span className="min-w-0">
                                                    <span className="block truncate text-xs font-extrabold">
                                                        {course.bundle_title || t('learn.textbookPdf')}
                                                    </span>
                                                    <span className="mt-0.5 block text-[10px] font-semibold text-[#15803D]">
                                                        {t('learn.downloadPdf')}
                                                    </span>
                                                </span>
                                            </span>
                                            <span className="shrink-0 rounded-md bg-[#16A34A] px-2 py-1 text-[10px] font-extrabold text-white">
                                                ↓ PDF
                                            </span>
                                        </a>
                                    )}

                                    {/* Bottom Assessment Jump Button */}
                                    {!preview && assessments.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('assessment')}
                                                className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs py-2.5 px-3 rounded-lg flex items-center justify-between transition-colors cursor-pointer"
                                            >
                                                <span>{t('learn.finalAssessmentCount', { count: assessments.length })}</span>
                                                <ArrowRightIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    )}

                                    {/* Official Certificate Tree Item */}
                                    {!preview && <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0]">
                                        {isCompleted ? (
                                            <Link
                                                href={route('learner.course.certificate', course.id)}
                                                className="w-full p-2.5 rounded-lg border border-[#10B981] bg-emerald-50 hover:bg-emerald-100 text-[#065F46] font-bold text-xs flex items-center justify-between transition-colors"
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="text-sm">🎓</span>
                                                    <span className="truncate">{t('learn.officialCert')}</span>
                                                </div>
                                                <span className="text-[10px] font-extrabold uppercase shrink-0">{t('learn.viewDownload1Page')}</span>
                                            </Link>
                                        ) : (
                                            <div className="w-full p-2.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] font-semibold text-xs flex items-center gap-2">
                                                <span className="text-sm">🔒</span>
                                                <span className="text-[11px] leading-tight">{t('learn.passToUnlock')}</span>
                                            </div>
                                        )}
                                    </div>}
                                </div>
                                ))}
                            </div>

                            {/* Center/Right Single-Screen Learning Stage */}
                            <div
                                className={`order-2 lg:order-2 ${
                                    desktopSidebarOpen && !embed ? 'lg:col-span-9' : 'lg:col-span-12'
                                } space-y-4`}
                            >
                                {!embed && renderShowCourseMenuButton()}
                                {activeModule ? (
                                    forumView ? (
                                        <div
                                            id="course-stage-top"
                                            className="scroll-mt-20 bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 space-y-4"
                                        >
                                            {forumView.lessonId && (
                                                <div
                                                    className={`grid ${
                                                        isKssrCourse ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'
                                                    } -mx-4 sm:-mx-5 -mt-4 sm:-mt-5 border-b border-[#E2E8F0] bg-[#F8FAFC] divide-x divide-[#E2E8F0] rounded-t-xl overflow-hidden`}
                                                    role="tablist"
                                                    aria-label={t('learn.chapterSteps')}
                                                >
                                                    {activeChapterSteps.filter((step) => step.key !== 'watch').map((step, sIdx) => (
                                                        <button
                                                            key={step.key}
                                                            type="button"
                                                            role="tab"
                                                            aria-selected={false}
                                                            onClick={() => goToStep(step.key)}
                                                            className="px-3 py-3 transition-colors flex items-center justify-center gap-2 bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] font-bold"
                                                        >
                                                            <span className="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 border bg-white text-[#475569] border-[#CBD5E1]">
                                                                {sIdx + 1}
                                                            </span>
                                                            <span className="text-xs sm:text-sm leading-tight truncate">
                                                                <span className="hidden sm:inline">{step.label.replace(/^\d+\.\s*/, '')}</span>
                                                                <span className="sm:hidden">{step.shortLabel.replace(/^\d+\.\s*/, '')}</span>
                                                            </span>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
                                                        {activeModule.title.replace(/\s*\(Fokus Ujian Rintis\)/i, '')}
                                                    </p>
                                                    <h2 className="font-display font-extrabold text-base sm:text-xl text-[#0F172A] truncate">
                                                        {forumView.title}
                                                    </h2>
                                                </div>
                                                {!preview && (
<button
                                                    type="button"
                                                    onClick={toggleCurrentViewComplete}
                                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                                                        isCurrentViewDone
                                                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#10B981] hover:bg-emerald-100'
                                                            : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]'
                                                    }`}
                                                >
                                                    <span>{isCurrentViewDone ? '✓' : '☐'}</span>
                                                    <span>
                                                        {isCurrentViewDone
                                                            ? t('learn.completed')
                                                            : t('learn.markComplete')}
                                                    </span>
                                                </button>
)}
                                            </div>
                                            {activeLessons.length > 0 && renderSubtopicPills()}
                                            {forumView.kind === 'assignment' ? (
                                                <AssignmentPanel courseId={course.id} assignmentId={forumView.assignmentId} readOnly={preview} />
                                            ) : (
                                            <ForumPanel
                                                courseId={course.id}
                                                coverImage={course.cover_image_url}
                                                coverZoom={course.cover_zoom}
                                                coverX={course.cover_x}
                                                coverY={course.cover_y}
                                                moduleId={activeModule.id}
                                                lessonId={forumView.lessonId}
                                                description={forumView.description}
                                                title={t(isKssrCourse ? 'learn.pill.forumKssr' : 'learn.pill.forum')}
                                            />
                                            )}
                                        </div>
                                    ) : (
                                    <div
                                        id="course-stage-top"
                                        className="scroll-mt-20 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden"
                                    >
                                        {/* Step Tab Bar (4 Steps for School Mode, 3 Steps for Certification Mode) */}
                                        <div
                                            className={`grid ${
                                                ({
                                                    1: 'grid-cols-1',
                                                    2: 'grid-cols-2',
                                                    3: 'grid-cols-1 sm:grid-cols-3',
                                                })[Math.min(3, Math.max(1, activeChapterSteps.filter((step) => step.key !== 'watch').length))]
                                            } border-b border-[#E2E8F0] bg-[#F8FAFC] divide-x divide-[#E2E8F0]`}
                                            role="tablist"
                                            aria-label={t('learn.chapterSteps')}
                                        >
                                            {activeChapterSteps.map((step, sIdx) => {
                                                const isActiveStep = chapterStep === step.key;
                                                const isPastStep = sIdx < activeStepIndex;

                                                if (step.key === 'watch') {
                                                    return null;
                                                }

                                                return (
                                                    <button
                                                        key={step.key}
                                                        type="button"
                                                        role="tab"
                                                        aria-selected={isActiveStep}
                                                        onClick={() => goToStep(step.key)}
                                                        className={`px-3 py-3 text-left sm:text-center transition-colors flex items-center justify-center gap-2 ${
                                                            isActiveStep
                                                                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-b-2 border-b-[#2563EB] font-extrabold'
                                                                : isPastStep
                                                                ? 'bg-[#ECFDF5]/60 text-[#065F46] hover:bg-[#ECFDF5] font-bold'
                                                                : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] font-bold'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 border ${
                                                                isActiveStep
                                                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                                                    : isPastStep
                                                                    ? 'bg-[#10B981] text-white border-[#10B981]'
                                                                    : 'bg-white text-[#475569] border-[#CBD5E1]'
                                                            }`}
                                                        >
                                                            {isPastStep ? '✓' : sIdx}
                                                        </span>
                                                        <span className="text-xs sm:text-sm leading-tight truncate">
                                                            <span className="hidden sm:inline">{step.label.replace(/^\d+\.\s*/, '')}</span>
                                                            <span className="sm:hidden">{step.shortLabel.replace(/^\d+\.\s*/, '')}</span>
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <div className="p-4 sm:p-6 space-y-4">
                                            {/* Compact 1-Line Module & Subtopic Header */}
                                            <div className="space-y-2 pb-3 border-b border-[#E2E8F0]">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                                                        <h2 className="font-display font-extrabold text-base sm:text-xl text-[#0F172A] truncate">
                                                            {activeModule.title.replace(/\s*\(Fokus Ujian Rintis\)/i, '')}
                                                        </h2>
                                                    </div>

                                                    <div className="flex items-center gap-2 shrink-0">
                                                        {!preview && (
<button
                                                            type="button"
                                                            onClick={toggleCurrentViewComplete}
                                                            title={
                                                                isCurrentViewDone
                                                                    ? t('learn.clickIncomplete')
                                                                    : t('learn.clickComplete')
                                                            }
                                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                                                                isCurrentViewDone
                                                                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#10B981] hover:bg-emerald-100'
                                                                    : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#2563EB]'
                                                            }`}
                                                        >
                                                            <span>{isCurrentViewDone ? '✓' : '☐'}</span>
                                                            <span>
                                                                {isCurrentViewDone
                                                                    ? selectedLesson ? t('learn.subtopicCompleted') : t('learn.chapterCompleted')
                                                                    : t('learn.markComplete')}
                                                            </span>
                                                        </button>
)}
                                                    </div>
                                                </div>

                                                {/* Quick Subtopic Switcher Pills (Tab 1 Video & Guides) */}
                                                {chapterStep !== 'interact' && activeLessons.length > 0 && renderSubtopicPills()}
                                            </div>

                                            {/* Auto-Completed Flat Toast Banner */}
                                            {autoCompletedNotice && autoCompletedNotice.moduleId === activeModule.id && (
                                                <div className="bg-[#ECFDF5] text-[#065F46] p-3 rounded-xl font-bold text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 border border-[#10B981]">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="w-6 h-6 rounded-full bg-[#10B981] text-white flex items-center justify-center font-black text-xs shrink-0">
                                                            ✓
                                                        </span>
                                                        <div>
                                                            <p className="font-extrabold text-xs text-[#065F46]">
                                                                {autoCompletedNotice.lessonId
                                                                    ? t('learn.subtopicMarked')
                                                                    : t('learn.chapterMarked')}
                                                            </p>
                                                            <p className="text-[11px] text-[#047857]">
                                                                {t('learn.tickedOff', { title: autoCompletedNotice.title })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    {(nextLesson || nextModule) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (nextLesson) {
                                                                    selectSubtopic(activeModule.id, nextLesson);
                                                                } else if (nextModule) {
                                                                    goToModule(nextModule.id);
                                                                }
                                                                setAutoCompletedNotice(null);
                                                            }}
                                                            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-[#10B981] hover:bg-[#059669] text-white rounded-lg text-xs font-extrabold shrink-0"
                                                        >
                                                            <span>
                                                                {nextLesson
                                                                    ? t('learn.nextSubtopic', { title: nextLesson.title })
                                                                    : t('learn.nextChapter', { title: nextModule.title })}
                                                            </span>
                                                            <span>→</span>
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            {/* STEP 1: WATCH & MATERIALS */}
                                            {chapterStep === 'watch' && (
                                                <div id="course-media-stage" className="scroll-mt-6 space-y-4">
                                                    {activeSafeUrl && (selectedLesson?.title || activeMediaTitle) && (
                                                        <h3 className="font-display font-bold text-base text-[#111827]">
                                                            {selectedLesson?.title || activeMediaTitle}
                                                        </h3>
                                                    )}
                                                    {activeSafeUrl ? (
                                                        <div className={coursePreview ? 'pointer-events-none select-none' : ''}>
                                                        <VideoPlayer
                                                            key={`${activeSafeUrl}_${activeContentType}`}
                                                            module={activeModule}
                                                            mediaUrl={activeSafeUrl}
                                                            activeTitle={activeMediaTitle}
                                                            contentType={activeContentType}
                                                            checkpoints={selectedLesson?.checkpoints || []}
                                                            isKidTheme={isKssrCourse}
                                                            onEnded={() => handleAutoVideoComplete(activeModule)}
                                                        />
                                                        </div>
                                                    ) : extraMaterials.length > 0 ? null : (
                                                        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-8 text-center space-y-2">
                                                            <BookOpenIcon className="w-10 h-10 text-gray-400 mx-auto" />
                                                            <h3 className="font-display font-bold text-base text-[#0F172A]">
                                                                {t('learn.lectureNotes')}
                                                            </h3>
                                                            <p className="text-xs text-[#64748B] max-w-md mx-auto">
                                                                {t('learn.noMedia')}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {extraMaterials.map((m) => (
                                                        <div key={`extra_${m.id}_${m.safe}`} className={`space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                        {m.title && (
                                                            <h3 className="font-display font-bold text-base text-[#111827]">{m.title}</h3>
                                                        )}
                                                        {m.content_type === 'assignment' ? (
                                                            <AssignmentPanel courseId={course.id} assignmentId={m.assignment.id} readOnly={preview} />
                                                        ) : (
                                                        <VideoPlayer
                                                            module={activeModule}
                                                            mediaUrl={m.safe}
                                                            activeTitle={m.title || `${activeModule?.title || t('learn.chapter')} · ${selectedLesson.title}`}
                                                            contentType={m.kind}
                                                            checkpoints={m.checkpoints || []}
                                                            onEnded={() => {}}
                                                        />
                                                        )}
                                                        </div>
                                                    ))}

                                                    {/* Step 1 Sticky Footer Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            disabled={!prevModule}
                                                            onClick={() => prevModule && goToModule(prevModule.id)}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>{t('learn.prevChapter')}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => goToNextStep('watch')}
                                                            className={BTN_PRIMARY}
                                                        >
                                                            <span>{nextStepLabel('watch')}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* STEP 2 (SCHOOL MODE): INTERACTIVE TEXTBOOK MANIPULATIVES */}
                                            {chapterStep === 'interact' && hasInteractiveStep && (
                                                <div className="space-y-4">
                                                    <div className={coursePreview ? 'pointer-events-none select-none' : ''}>
                                                    <MathPlayground
                                                        yearLevel={kssrYearLevel}
                                                        moduleIndex={activeIndex}
                                                        moduleTitle={activeModule?.title || ''}
                                                        allowedModes={activeModule?.interactive_modes}
                                                        onCompleteStep={() => goToNextStep('interact')}
                                                    />
                                                    </div>

                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => goToStep('watch')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>{t('learn.backToVideo')}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => goToNextStep('interact')}
                                                            className={BTN_PRIMARY}
                                                        >
                                                            <span>{nextStepLabel('interact')}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* STEP 3 (OR STEP 2 IN CERT MODE): SINGLE-SCREEN STUDY GUIDE + COLLAPSIBLE QUICK NOTES DRAWER */}
                                            {chapterStep === 'guide' && (
                                                <div className="space-y-4">
                                                    <div className={`rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-6 space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[11px] font-black uppercase tracking-wider bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-1 rounded-lg">
                                                                    📖 {t(isKssrCourse ? 'learn.articleBadgeKssr' : 'learn.articleBadge')}
                                                                </span>
                                                                {activeArticleContent && (
                                                                    <span className="text-xs font-bold text-[#64748B]">
                                                                        {t('learn.minRead', { count: Math.max(1, Math.ceil(activeArticleContent.split(/\s+/).length / 180)) })}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowNotesDrawer((v) => !v)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors inline-flex items-center gap-1.5 ${
                                                                    showNotesDrawer
                                                                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                                                        : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'
                                                                }`}
                                                            >
                                                                <span>📝</span>
                                                                <span>{showNotesDrawer ? t('learn.hideQuickNotes') : t('learn.quickNotes')}</span>
                                                            </button>
                                                        </div>

                                                        {/* Collapsible Quick Study Notes Drawer */}
                                                        {showNotesDrawer && (
                                                            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <h4 className="font-display font-extrabold text-sm text-[#0F172A]">
                                                                        {t('learn.quickNotes')}
                                                                    </h4>
                                                                    <div className="flex items-center gap-2">
                                                                        {autosaveStatus === 'saving' ? (
                                                                            <span className="text-xs text-amber-600 font-bold animate-pulse">
                                                                                {t('learn.saving')}
                                                                            </span>
                                                                        ) : autosaveStatus === 'saved' ? (
                                                                            <span className="text-xs text-[#10B981] font-bold">
                                                                                {lastSavedTime ? t('learn.autosavedCloudAt', { time: lastSavedTime }) : t('learn.autosavedCloud')}
                                                                            </span>
                                                                        ) : autosaveStatus === 'saved-local' ? (
                                                                            <span className="text-xs text-blue-600 font-bold">
                                                                                {t('learn.savedLocally')}
                                                                            </span>
                                                                        ) : null}
                                                                    </div>
                                                                </div>
                                                                <textarea
                                                                    rows={4}
                                                                    value={courseNotes}
                                                                    onChange={handleNotesChange}
                                                                    placeholder={t('learn.notesPlaceholder')}
                                                                    className="w-full p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] focus:bg-white"
                                                                />
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={saveNotesExplicit}
                                                                        disabled={isSavingNotes}
                                                                        className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-white font-extrabold text-xs rounded-lg transition-colors disabled:opacity-50"
                                                                    >
                                                                        {isSavingNotes ? t('learn.saving') : t('learn.saveNotesNow')}
                                                                    </button>
                                                                    <span className="text-[11px] text-[#64748B]">
                                                                        {t('learn.debounced')}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Single-Viewport Scrollable Study Guide Body */}
                                                        <div className="max-h-[54vh] overflow-y-auto pr-1 space-y-3">
                                                            <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0F172A]">
                                                                {activeArticleTitle}
                                                            </h3>
                                                            {activeArticleContent ? (
                                                                <FormattedGuide
                                                                    text={activeArticleContent}
                                                                    className={
                                                                        isKssrCourse
                                                                            ? '!text-base font-semibold text-[#0F172A]'
                                                                            : ''
                                                                    }
                                                                />
                                                            ) : (
                                                                <p className="text-sm text-[#475569] leading-relaxed">
                                                                    {activeModule.description || t('learn.reviewMaterials')}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Step Guide Bottom Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => goToPreviousStep('guide')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>{t('learn.backTo', { name: stepName(stepBefore('guide') ?? 'watch') })}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => goToNextStep('guide')}
                                                            className={BTN_PRIMARY}
                                                        >
                                                            <span>{nextStepLabel('guide')}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* STEP 4 (OR STEP 3 IN CERT MODE): PAPER SCAN (only tab left here; quizzes live in the curriculum list) */}
                                            {chapterStep === 'quiz' && (
                                                <div className="space-y-4">
                                                    {/* Sub-View B: Hybrid Paper Worksheet & Scan Upload (School Mode) */}
                                                    {showPaperTab && (
                                                        <div className={coursePreview ? 'pointer-events-none select-none' : ''}>{renderHybridPaperCard()}</div>
                                                    )}

                                                    {/* Step Footer Progression Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => goToPreviousStep('quiz')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>{t('learn.backTo', { name: stepName(stepBefore('quiz') ?? 'watch') })}</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={handleContinueFromChapter}
                                                            className={BTN_PRIMARY}
                                                        >
                                                            <span>
                                                                {continueLabel}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* CHAPTER QUIZ: opened from the curriculum list */}
                                            {chapterStep === 'miniquiz' && (
                                                <div className="space-y-4">
                                                    {/* Sub-View A: Mini-Quiz Practice */}
                                                    {true && (
                                                        quizQuestions.length > 0 ? (
                                                            <div className={`rounded-xl p-4 sm:p-5 bg-[#F8FAFC] border border-[#E2E8F0] space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                                                                    <div>
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="font-display text-sm sm:text-base font-extrabold text-[#0F172A]">
                                                                                {t('learn.miniQuizPractice')}
                                                                            </span>
                                                                            <span className="text-xs font-bold text-[#0F172A]">
                                                                                {quizQuestions.length === 1 ? t('learn.questionOne') : t('learn.questionsMany', { count: quizQuestions.length })}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-xs text-[#64748B] mt-1">
                                                                            {t('learn.formative', { title: activeModule?.title })}
                                                                        </p>
                                                                    </div>
                                                                    {miniChecked && (
                                                                        <div className="flex items-center gap-2">
                                                                            <span
                                                                                className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border ${
                                                                                    miniChecked.score === 100
                                                                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                                                                        : 'bg-amber-100 text-amber-800 border-amber-300'
                                                                                }`}
                                                                            >
                                                                                {t('learn.scoreLine', { correct: miniChecked.correct, total: miniChecked.total, score: miniChecked.score })}
                                                                            </span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={resetMiniQuiz}
                                                                                className="text-xs font-bold text-[#475569] hover:text-[#0F172A] underline"
                                                                            >
                                                                                {t('learn.tryAgain')}
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="space-y-3 max-h-[48vh] overflow-y-auto pr-1">
                                                                    {quizQuestions.map((mq, qIdx) => {
                                                                        const picked = miniAnswers[mq.id] || null;
                                                                        const isCorrect =
                                                                            miniChecked &&
                                                                            picked?.toLowerCase() === String(mq.correct_option || '').toLowerCase();

                                                                        const moduleQuizzes = activeModule?.quizzes || [];
                                                                        const startsNewQuiz = moduleQuizzes.length > 1 && (qIdx === 0 || quizQuestions[qIdx - 1].module_quiz_id !== mq.module_quiz_id);
                                                                        const quizPosition = moduleQuizzes.findIndex((quiz) => quiz.id === mq.module_quiz_id);
                                                                        const quizHeading = moduleQuizzes[quizPosition]?.title || `${t('topic.practiceQuiz')} ${quizPosition + 1}`;

                                                                        return (
                                                                            <React.Fragment key={mq.id}>
                                                                            {startsNewQuiz && (
                                                                                <p className="pt-2 text-xs font-black uppercase tracking-wider text-[#047857]">{quizHeading}</p>
                                                                            )}
                                                                            <div
                                                                                className={`p-4 rounded-xl border bg-white transition-colors ${
                                                                                    miniChecked
                                                                                        ? isCorrect
                                                                                            ? 'border-[#10B981] bg-emerald-50/30'
                                                                                            : 'border-rose-400 bg-rose-50/20'
                                                                                        : 'border-[#E2E8F0]'
                                                                                }`}
                                                                            >
                                                                                <div className="flex items-start justify-between gap-3 mb-2.5">
                                                                                    <p className="font-extrabold text-[#0F172A] leading-snug text-sm sm:text-base">
                                                                                        <span className="text-[#64748B] font-mono mr-1.5">{t('learn.qShort')}{qIdx + 1}.</span>{' '}
                                                                                        {renderMathText(mq.question, isSecondaryMath)}
                                                                                    </p>
                                                                                    {miniChecked && (
                                                                                        <span
                                                                                            className={`text-xs font-black uppercase px-2 py-0.5 rounded shrink-0 ${
                                                                                                isCorrect
                                                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                                                    : 'bg-rose-100 text-rose-800'
                                                                                            }`}
                                                                                        >
                                                                                            {isCorrect ? t('learn.correctMark') : t('learn.reviewMark')}
                                                                                        </span>
                                                                                    )}
                                                                                </div>

                                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                                    {['a', 'b', 'c', 'd'].map((optKey) => {
                                                                                        const optVal = mq[`option_${optKey}`];
                                                                                        if (!optVal) return null;
                                                                                        const isSelected = picked === optKey;
                                                                                        const isThisCorrect =
                                                                                            miniChecked &&
                                                                                            String(mq.correct_option || '').toLowerCase() === optKey;

                                                                                        let optStyle =
                                                                                            'border border-[#E2E8F0] bg-white text-[#334155] hover:border-[#CBD5E1]';
                                                                                        if (isSelected) {
                                                                                            optStyle =
                                                                                                'border-2 border-[#2563EB] bg-[#EFF6FF] text-[#0F172A] font-bold';
                                                                                        }
                                                                                        if (miniChecked) {
                                                                                            if (isThisCorrect) {
                                                                                                optStyle =
                                                                                                    'border-2 border-[#10B981] bg-emerald-100/70 text-[#065F46] font-bold';
                                                                                            } else if (isSelected && !isCorrect) {
                                                                                                optStyle =
                                                                                                    'border-2 border-rose-500 bg-rose-100/70 text-rose-900 font-bold';
                                                                                            }
                                                                                        }

                                                                                        return (
                                                                                            <label
                                                                                                key={optKey}
                                                                                                className={`flex items-start gap-2.5 p-3 rounded-xl cursor-pointer transition-colors text-xs sm:text-sm ${optStyle}`}
                                                                                            >
                                                                                                <input
                                                                                                    type="radio"
                                                                                                    name={`mini_quiz_${mq.id}`}
                                                                                                    value={optKey}
                                                                                                    checked={isSelected}
                                                                                                    onChange={() => setMiniAnswer(mq.id, optKey)}
                                                                                                    className="mt-0.5 text-[#2563EB] focus:ring-0"
                                                                                                />
                                                                                                <span className="flex-1 break-words leading-relaxed">
                                                                                                    <strong className="uppercase font-mono mr-1">
                                                                                                        {optKey}.
                                                                                                    </strong>{' '}
                                                                                                    {renderMathText(optVal, isSecondaryMath)}
                                                                                                </span>
                                                                                            </label>
                                                                                        );
                                                                                    })}
                                                                                </div>
                                                                            </div>
                                                                        </React.Fragment>
                                                                        );
                                                                    })}
                                                                </div>

                                                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                                                    <span className="text-[11px] text-[#64748B]">
                                                                        {miniChecked
                                                                            ? t('learn.reviewHighlighted')
                                                                            : t('learn.reviewAfter')}
                                                                    </span>
                                                                    <div className="flex items-center gap-2">
                                                                        {miniChecked ? (
                                                                            <button
                                                                                type="button"
                                                                                onClick={resetMiniQuiz}
                                                                                className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#0F172A] text-[#0F172A] text-xs font-bold rounded-lg transition-colors"
                                                                            >
                                                                                {t('learn.retryQuiz')}
                                                                            </button>
                                                                        ) : (
                                                                            <button
                                                                                type="button"
                                                                                disabled={!quizQuestions.every((mq) => miniAnswers[mq.id])}
                                                                                onClick={checkMiniQuiz}
                                                                                className="px-5 py-2 bg-[#10B981] hover:bg-emerald-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-extrabold rounded-lg transition-colors"
                                                                            >
                                                                                {t('learn.checkAnswers')}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 text-center space-y-1.5">
                                                                <p className="font-display font-extrabold text-sm text-[#0F172A]">
                                                                    {t('learn.readyComplete', { num: activeIndex + 1 })}
                                                                </p>
                                                                <p className="text-xs text-[#64748B]">
                                                                    {t('learn.noPractice')}
                                                                </p>
                                                            </div>
                                                        )
                                                    )}

                                                    {/* Step Footer Progression Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => goToStep('watch')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>{t('learn.backTo', { name: stepName('watch') })}</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={handleContinueFromChapter}
                                                            className={BTN_PRIMARY}
                                                        >
                                                            <span>
                                                                {continueLabel}
                                                            </span>
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    )
                                ) : (
                                    <div className="bg-white border border-dashed border-[#CBD5E1] rounded-xl p-12 text-center">
                                        <p className="text-[#64748B] font-medium text-sm">
                                            {t('learn.noModuleSelected')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'learner-dashboard' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-5`}>
                            {renderShowCourseMenuButton()}
                            <LearnerDashboard
                                stats={stats}
                                completedEnrollments={completedEnrollments}
                            />
                        </div>
                    </div>
                )}

                {/* Tab 2: Dates (Vertical Milestone Timeline) */}
                {activeTab === 'dates' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'}`}>
                            {renderShowCourseMenuButton()}
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 w-full space-y-6">
                        <div>
                            <h2 className="font-display font-extrabold text-2xl text-[#0F172A]">
                                {t('learn.dates.title')}
                            </h2>
                            <p className="text-xs text-[#64748B] mt-1">
                                {t('learn.dates.sub')}
                            </p>
                        </div>

                        {/* Vertical Timeline */}
                        <div className="relative border-l-2 border-[#CBD5E1] ml-4 pl-6 space-y-8 my-6">
                            {/* Milestone 1: Enrollment Date */}
                            <div className="relative">
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#2563EB] border-2 border-white" />
                                <div>
                                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                        {t('learn.dates.enrolled')}                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {formatDate(enrollment?.created_at)}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('learn.dates.enrolledSub')}
                                    </p>
                                </div>
                            </div>

                            {/* Milestone 2: Today Badge */}
                            <div className="relative">
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#F59E0B] border-2 border-white" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                            {t('learn.dates.current')}                                        </span>
                                        <span className="bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[10px] font-extrabold px-2 py-0.5 rounded">
                                            {t('learn.dates.today')}                                        </span>
                                    </div>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {new Date().toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('learn.dates.activeSession', { pct: progressPct })}
                                    </p>
                                </div>
                            </div>

                            {/* Instructor deadlines */}
                            {courseDates.map((item) => {
                                const dueDay = new Date(`${item.due_on}T00:00:00`);
                                const today = new Date();
                                today.setHours(0, 0, 0, 0);
                                const daysLeft = Math.round((dueDay - today) / 86400000);
                                const isOverdue = daysLeft < 0;

                                return (
                                    <div key={`course-date-${item.id}`} className="relative">
                                        <span
                                            className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                                isOverdue ? 'bg-gray-400' : 'bg-[#10B981]'
                                            }`}
                                        />
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                                    {t('learn.dates.deadline')}
                                                </span>
                                                <span
                                                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                                                        isOverdue
                                                            ? 'bg-gray-100 text-gray-600 border-gray-200'
                                                            : daysLeft <= 3
                                                            ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                                                            : 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                                    }`}
                                                >
                                                    {isOverdue
                                                        ? t('learn.dates.passed')
                                                        : daysLeft === 0
                                                        ? t('learn.dates.dueToday')
                                                        : t('learn.dates.dueIn', { count: daysLeft })}
                                                </span>
                                            </div>
                                            <h3 className="font-display font-bold text-base text-[#0F172A]">{item.title}</h3>
                                            <p className="text-xs font-semibold text-[#475569] mt-0.5">{formatDate(item.due_on)}</p>
                                            {item.description && <p className="text-xs text-[#64748B] mt-0.5">{item.description}</p>}
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Milestone 3: Final Assessment Gate */}
                            <div className="relative">
                                <span
                                    className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                        isCompleted ? 'bg-[#10B981]' : 'bg-[#3B82F6]'
                                    }`}
                                />
                                <div>
                                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                        {t('learn.dates.gate')}                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {t('learn.dates.gateTitle')}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {isCompleted
                                            ? t('learn.dates.gatePassed')
                                            : t('learn.dates.gatePending')}
                                    </p>
                                    {!isCompleted && assessments.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('assessment')}
                                            className="mt-2 text-xs font-bold text-[#2563EB] underline hover:text-[#1D4ED8]"
                                        >
                                            {t('learn.dates.goFinal')}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Milestone 4: Record Issued */}
                            <div className="relative">
                                <span
                                    className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                        isCompleted ? 'bg-[#10B981]' : 'bg-gray-300'
                                    }`}
                                />
                                <div>
                                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                        {t('learn.dates.certUnlocked')}
                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {t('learn.dates.verified')}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {isCompleted
                                            ? t('learn.dates.verifiedOn', { date: formatDate(enrollment?.completed_at) })
                                            : t('learn.dates.verifiedPending')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                        </div>
                    </div>
                )}

                {/* Tab 3: Progress & Assessment (Inline Final Quiz & Score Breakdown) */}
                {activeTab === 'assessment' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-5`}>
                        {renderShowCourseMenuButton()}
                        {/* Final Assessment Status Box */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
                                <div>
                                    <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
                                        {t('learn.as.title')}
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('learn.as.sub')}
                                    </p>
                                </div>
                                <div className="shrink-0">
                                    {isQuizPassed ? (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#ECFDF5] border border-[#10B981] text-[#047857]">
                                            {t('learn.as.passedBadge')}
                                        </span>
                                    ) : hasSubmittedQuiz ? (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#FEF2F2] border border-[#EF4444] text-[#B91C1C]">
                                            {t('learn.as.needsReview', { correct: correctCount, total: totalQuestions })}
                                        </span>
                                    ) : (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                                            {t('learn.as.pendingAttempt', { total: totalQuestions })}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Interactive Final Assessment Form (1-Question-at-a-Time Stepper) */}
                        <div id="final-assessment-section" className="scroll-mt-24 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="font-display font-extrabold text-lg text-[#0F172A]">
{t('learn.as.finalAssessment')}                                        </h3>
                                        <span className="bg-[#2563EB] text-white text-[11px] font-black px-2.5 py-0.5 rounded-md">
                                            {t('learn.as.mastery')}                                        </span>
                                        <span className="text-xs text-[#64748B] font-semibold">
                                            {assessments.length === 1 ? t('learn.as.qCount1') : t('learn.as.qCountMany', { count: assessments.length })}
                                        </span>
                                    </div>
                                    {assessments.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label={t('learn.as.stepper')}>
                                            {assessments.map((item, idx) => {
                                                const isActive = idx === qIndex;
                                                const isAnswered = Boolean(activeAnswers[item.id] || quizResult?.submitted?.[item.id]);
                                                const itemCorrect = hasSubmittedQuiz
                                                    ? quizResult?.correct_ids?.includes(item.id)
                                                    : null;

                                                let pillClass = 'bg-white border border-[#CBD5E1] text-[#0F172A] hover:border-[#2563EB]';
                                                if (hasSubmittedQuiz) {
                                                    if (itemCorrect) {
                                                        pillClass = isActive
                                                            ? 'bg-[#10B981] border-2 border-[#059669] text-white'
                                                            : 'bg-[#ECFDF5] border border-[#10B981] text-[#047857]';
                                                    } else {
                                                        pillClass = isActive
                                                            ? 'bg-[#EF4444] border-2 border-[#B91C1C] text-white'
                                                            : 'bg-[#FEF2F2] border border-[#EF4444] text-[#B91C1C]';
                                                    }
                                                } else if (isActive) {
                                                    pillClass = 'bg-[#2563EB] border-2 border-[#1D4ED8] text-white';
                                                } else if (isAnswered) {
                                                    pillClass = 'bg-[#EFF6FF] border border-[#2563EB] text-[#1D4ED8]';
                                                }

                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => goToQuestion(idx)}
                                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${pillClass}`}
                                                    >
                                                        <span>{t('learn.qShort')}{idx + 1}</span>
                                                        {hasSubmittedQuiz ? (
                                                            <span>{itemCorrect ? '✓' : '✗'}</span>
                                                        ) : (
                                                            isAnswered && (
                                                                <span
                                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                                        isActive ? 'bg-white' : 'bg-[#2563EB]'
                                                                    }`}
                                                                />
                                                            )
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                                {(answeredCount > 0 || hasSubmittedQuiz) && (
                                    <button
                                        type="button"
                                        onClick={handleRestartQuiz}
                                        className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-extrabold transition-colors shrink-0"
                                    >
                                        {t('learn.as.restart')}                                    </button>
                                )}
                            </div>

                            <div className="p-5 sm:p-6">
                                {!q ? (
                                    <div className="py-12 text-center border border-dashed border-[#CBD5E1] rounded-xl">
                                        <ClipboardCheckIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                        <p className="text-sm text-[#64748B] font-medium">
                                            {t('learn.as.none')}
                                        </p>
                                    </div>
                                ) : (
                                    <form onSubmit={submitQuiz} className="space-y-5">
                                        {(() => {
                                            const results = quizResult;
                                            const hasResult = hasSubmittedQuiz;
                                            const isCorrect = hasResult ? results.correct_ids.includes(q.id) : null;

                                            return (
                                                <fieldset
                                                    key={q.id}
                                                    className={`border rounded-xl p-5 space-y-4 transition-colors ${
                                                        hasResult
                                                            ? isCorrect
                                                                ? 'border-[#10B981] bg-[#F0FDF4]'
                                                                : 'border-[#EF4444] bg-[#FEF2F2]'
                                                            : 'border-[#E2E8F0] bg-[#F8FAFC]'
                                                    }`}
                                                >
                                                    <legend className="sr-only">{t('learn.as.questionSr', { num: qIndex + 1 })}</legend>
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-xs font-black text-white bg-[#2563EB] px-2.5 py-1 rounded-lg shrink-0 mt-0.5">
                                                                {t('learn.as.qOf', { num: qIndex + 1, total: assessments.length })}
                                                            </span>
                                                            <p className="font-extrabold text-base sm:text-lg text-[#0F172A] leading-snug">
                                                                {renderMathText(q.question, isSecondaryMath)}
                                                            </p>
                                                        </div>
                                                        {hasResult && (
                                                            <span
                                                                className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                                                                    isCorrect
                                                                        ? 'bg-[#ECFDF5] border-[#10B981] text-[#047857]'
                                                                        : 'bg-[#FEF2F2] border-[#EF4444] text-[#B91C1C]'
                                                                }`}
                                                            >
                                                                {isCorrect ? t('learn.correctMark') : t('learn.as.incorrectReview')}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2.5 pt-2">
                                                        {['a', 'b', 'c', 'd'].map((key) => {
                                                            if (!q[`option_${key}`]) return null;
                                                            const isChecked = activeAnswers[q.id] === key;
                                                            const isSubmittedChoice = results?.submitted && results.submitted[q.id] === key;
                                                            const is100PctPassed = isQuizPassed || (results?.passed === true);
                                                            const isActualCorrectAnswer = is100PctPassed && results?.correct_options && results.correct_options[q.id] === key;

                                                            let optionClass = 'border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1]';
                                                            let badge = null;

                                                            if (hasResult) {
                                                                if (isSubmittedChoice) {
                                                                    if (isCorrect) {
                                                                        optionClass = 'border border-[#10B981] bg-[#ECFDF5] text-[#047857] font-bold';
                                                                        badge = (
                                                                            <span className="text-xs font-extrabold text-[#047857] shrink-0">
                                                                                {t('learn.as.correctAnswer')}                                                                            </span>
                                                                        );
                                                                    } else {
                                                                        optionClass = 'border border-[#EF4444] bg-[#FEF2F2] text-[#B91C1C] font-bold';
                                                                        badge = (
                                                                            <span className="text-xs font-extrabold text-[#B91C1C] shrink-0">
                                                                                {t('learn.as.yourWrong')}
                                                                            </span>
                                                                        );
                                                                    }
                                                                } else if (isActualCorrectAnswer) {
                                                                    optionClass = 'border border-[#10B981] bg-[#ECFDF5] text-[#047857] font-bold';
                                                                    badge = (
                                                                        <span className="text-xs font-extrabold text-[#047857] shrink-0">
                                                                            {t('learn.as.correctAnswer')}                                                                        </span>
                                                                    );
                                                                }
                                                            } else if (isChecked && !hasResult) {
                                                                optionClass = 'border border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF] font-bold';
                                                            }

                                                            return (
                                                                <label
                                                                    key={key}
                                                                    className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors ${optionClass}`}
                                                                >
                                                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                                                        <input
                                                                            type="radio"
                                                                            name={`question-${q.id}`}
                                                                            value={key}
                                                                            checked={isChecked}
                                                                            onChange={() => setAnswer(q.id, key)}
                                                                            className="sr-only"
                                                                        />
                                                                        <span
                                                                            className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-black uppercase shrink-0 ${
                                                                                isChecked && !hasResult
                                                                                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                                                                                    : hasResult && isSubmittedChoice
                                                                                    ? isCorrect
                                                                                        ? 'border-[#10B981] bg-[#10B981] text-white'
                                                                                        : 'border-[#EF4444] bg-[#EF4444] text-white'
                                                                                    : hasResult && isActualCorrectAnswer
                                                                                    ? 'border-[#10B981] bg-[#10B981] text-white'
                                                                                    : 'border-[#CBD5E1] text-[#475569] bg-[#F8FAFC]'
                                                                            }`}
                                                                        >
                                                                            {key}
                                                                        </span>
                                                                        <span
                                                                            className={
                                                                                isKssrCourse
                                                                                    ? 'text-base sm:text-lg font-bold'
                                                                                    : 'text-sm sm:text-base font-semibold'
                                                                            }
                                                                        >
                                                                            {renderMathText(q[`option_${key}`], isSecondaryMath)}
                                                                        </span>
                                                                    </div>
                                                                    {badge}
                                                                </label>
                                                            );
                                                        })}
                                                    </div>

                                                    {hasResult && !isCorrect && (() => {
                                                        const hintMod = modules.find((m) => m.id === q.module_id) || modules[qIndex % modules.length] || modules[0];
                                                        const hintIdx = hintMod ? modules.findIndex((m) => m.id === hintMod.id) + 1 : (qIndex + 1);
                                                        return (
                                                            <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1E40AF] flex items-center gap-2.5">
                                                                <span className="text-base shrink-0">💡</span>
                                                                <span>
                                                                    <span className="font-extrabold">{t('learn.as.hintLabel')}</span>
                                                                    {t('learn.as.hintBody', { num: hintIdx, title: hintMod?.title || t('learn.nav.courseMaterial') })}
                                                                </span>
                                                            </div>
                                                        );
                                                    })()}

                                                    {form.errors[`answers.${q.id}`] && (
                                                        <p className="text-xs text-red-600 font-bold mt-1">
                                                            {form.errors[`answers.${q.id}`]}
                                                        </p>
                                                    )}
                                                </fieldset>
                                            );
                                        })()}

                                        {form.errors.answers && (
                                            <p className="text-xs text-red-600 font-bold">
                                                {form.errors.answers}
                                            </p>
                                        )}

                                        {/* Stepper Navigation Footer */}
                                        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                            <button
                                                type="button"
                                                disabled={qIndex === 0}
                                                onClick={() => goToQuestion(qIndex - 1)}
                                                className={BTN_SECONDARY}
                                            >
                                                {t('learn.as.prevQ')}
                                            </button>

                                            <div className="text-center text-xs font-extrabold text-[#0F172A] px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                                                {t('learn.as.answered', { done: answeredCount, total: assessments.length })}
                                            </div>

                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                                {qIndex < assessments.length - 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => goToQuestion(qIndex + 1)}
                                                        className={BTN_PRIMARY}
                                                    >
                                                        {t('learn.as.nextQ')}
                                                    </button>
                                                )}

                                                {isQuizPassed || isCompleted ? (
                                                    <Link
                                                        href={route('learner.course.certificate', course.id)}
                                                        className="w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 bg-[#0F172A] hover:bg-[#10B981] text-white font-extrabold text-xs sm:text-sm px-5 py-2 rounded-lg transition-colors"
                                                    >
                                                        {t('learn.as.viewCertArrow')}
                                                    </Link>
                                                ) : (
                                                    (qIndex === assessments.length - 1 || allAnswered) && (
                                                        <button
                                                            type="submit"
                                                            disabled={form.processing || !allAnswered}
                                                            title={!allAnswered ? t('learn.as.answerAllTitle') : t('learn.as.submitTitle')}
                                                            className={BTN_SUCCESS}
                                                        >
                                                            <span>
                                                                {form.processing ? t('learn.as.submitting') : t('learn.as.submit')}
                                                            </span>
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                        </div>
                )}

                {/* Tab 4: Course Tools & Notes */}
                {activeTab === 'notes' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-5`}>
                        {renderShowCourseMenuButton()}
                        {/* Course Study Notes Card */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                                <div>
                                    <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
                                        {t('learn.notes.title')}
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('learn.notes.sub')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {autosaveStatus === 'saving' ? (
                                        <span className="text-xs text-amber-600 font-bold animate-pulse">
                                            {t('learn.saving')}
                                        </span>
                                    ) : autosaveStatus === 'saved' ? (
                                        <span className="text-xs text-[#10B981] font-bold">
                                            {lastSavedTime ? t('learn.autosavedCloudAt', { time: lastSavedTime }) : t('learn.autosavedCloud')}
                                        </span>
                                    ) : autosaveStatus === 'saved-local' ? (
                                        <span className="text-xs text-blue-600 font-bold">
                                            {t('learn.savedLocally')}
                                        </span>
                                    ) : null}
                                </div>
                            </div>

                            <textarea
                                rows={10}
                                value={courseNotes}
                                onChange={handleNotesChange}
                                placeholder={t('learn.notes.placeholder')}
                                className="w-full p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] focus:bg-white"
                            />

                            <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={saveNotesExplicit}
                                        disabled={isSavingNotes}
                                        className="px-4 py-2 bg-[#0F172A] hover:bg-[#1E293B] text-white font-extrabold text-xs rounded-lg transition-colors disabled:opacity-50"
                                    >
                                        {isSavingNotes ? t('learn.saving') : t('learn.saveNotesNow')}
                                    </button>
                                    <span className="text-xs text-[#64748B]">
                                        {t('learn.debounced')}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        ask({
                                            title: t('learn.notes.clearTitle'),
                                            message: t('learn.notes.clearMsg'),
                                            confirmLabel: t('learn.notes.clearConfirm'),
                                            onConfirm: () => {
                                                setCourseNotes('');
                                                localStorage.removeItem(`coped_notes_${course.id}`);
                                            },
                                        });
                                    }}
                                    className="text-xs text-red-600 hover:underline font-bold"
                                >
{t('learn.notes.clear')}                                </button>
                            </div>
                        </div>
                        </div>
                    </div>
                )}

                {/* Tab 5: Chat with Instructor & Course Group */}
                {activeTab === 'chat' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-5`}>
                        {renderShowCourseMenuButton()}
                        {/* Course Discussion Header */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
{t('learn.nav.chat')}                                </h2>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                    {t('learn.chat.sub')}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] text-xs font-bold">
                                    <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></span>
                                    {t('learn.chat.active')}                                </span>
                            </div>
                        </div>

                        {/* Mode Selector: Direct Q&A vs Group Chat */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-1.5 sm:p-2 grid grid-cols-2 gap-2 w-full min-w-0">
                            <button
                                type="button"
                                onClick={() => setChatMode('direct')}
                                className={`w-full min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs font-extrabold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                                    chatMode === 'direct'
                                        ? 'bg-[#2563EB] text-white'
                                        : 'bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#CBD5E1]'
                                }`}
                            >
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="truncate">{t('learn.chat.qa')}</span>
                                </div>
                                <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                    chatMode === 'direct' ? 'bg-blue-700 text-blue-100' : 'bg-blue-50 text-blue-700'
                                }`}>
{t('learn.chat.private')}                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setChatMode('group')}
                                className={`w-full min-w-0 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs font-extrabold transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                                    chatMode === 'group'
                                        ? 'bg-[#2563EB] text-white'
                                        : 'bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#CBD5E1]'
                                }`}
                            >
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="truncate">{t('learn.chat.group')}</span>
                                </div>
                                <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                    chatMode === 'group' ? 'bg-blue-700 text-blue-100' : 'bg-gray-100 text-gray-700'
                                }`}>
{t('learn.chat.allStudents')}                                </span>
                            </button>
                        </div>

                        {/* Chat Feed Card */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
                            {/* Feed Header */}
                            <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <div>
                                        <h3 className="text-sm font-extrabold text-[#0F172A]">
                                            {chatMode === 'direct'
                                                ? t('learn.chat.dmWith', { name: course.instructor?.name || t('learn.chat.instructorFallback') })
                                                : t('learn.chat.groupTitle')}
                                        </h3>
                                        <p className="text-xs text-[#64748B]">
                                            {chatMode === 'direct'
                                                ? t('learn.chat.dmSub')
                                                : t('learn.chat.groupSub')}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-[#64748B] bg-white border border-[#E2E8F0] px-2.5 py-1 rounded-lg self-start sm:self-auto">
                                    {t('learn.chat.messages', { count: activeChatMessages.length })}
                                </span>
                            </div>

                            {/* Scrollable Message History */}
                            <div ref={chatContainerRef} className="p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#F8FAFC] min-h-[380px] max-h-[460px]">
                                {activeChatMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                                        <h4 className="text-sm font-bold text-[#334155]">
                                            {t('learn.chat.none')}
                                        </h4>
                                        <p className="text-xs text-[#64748B] max-w-sm">
                                            {chatMode === 'direct'
                                                ? t('learn.chat.noneDm')
                                                : t('learn.chat.noneGroup')}
                                        </p>
                                    </div>
                                ) : (
                                    activeChatMessages.map((msg) => {
                                        const isMine = msg.sender_id === currentUser?.id;
                                        const isStaff = msg.sender?.role === 'staff' || msg.sender?.role === 'coordinator';
                                        const cleanBody = msg.body?.replace('[WhatsApp] ', '')?.replace('automatic WhatsApp Cloud API reply', 'reply')?.replace('WhatsApp Cloud API ', '') || '';

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                            >
                                                <div className="flex items-center gap-1.5 mb-1 px-1">
                                                    <span className="text-[11px] font-extrabold text-[#334155]">
                                                        {isMine ? t('learn.chat.you') : msg.sender?.name || t('learn.chat.user')}
                                                    </span>
                                                    {isStaff && (
                                                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-purple-100 text-purple-800 border border-purple-200">
{t('learn.chat.lecturer')}                                                        </span>
                                                    )}
                                                    <span className="text-[10px] text-[#94A3B8]">
                                                        {timeAgo(msg.created_at, t, lang)}
                                                    </span>
                                                </div>
                                                <div
                                                    className={`max-w-md sm:max-w-lg p-3 rounded-xl border text-xs leading-relaxed ${
                                                        isMine
                                                            ? 'bg-[#2563EB] text-white border-[#1D4ED8]'
                                                            : 'bg-white text-[#0F172A] border-[#E2E8F0]'
                                                    }`}
                                                >
                                                    <p className="whitespace-pre-wrap break-words">{cleanBody}</p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Composer */}
                            <form onSubmit={handleSendMessage} className="p-3.5 sm:p-4 border-t border-[#E2E8F0] bg-white flex items-end gap-2.5">
                                <div className="flex-1">
                                    <textarea
                                        rows={2}
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendMessage();
                                            }
                                        }}
                                        placeholder={
                                            chatMode === 'direct'
                                                ? t('learn.chat.askPlaceholder', { name: course.instructor?.name || t('learn.chat.yourLecturer') })
                                                : t('learn.chat.writePlaceholder')
                                        }
                                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] focus:outline-none resize-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() || isSending}
                                    className="px-4 py-2.5 bg-[#2563EB] text-white text-xs font-extrabold rounded-xl hover:bg-[#1D4ED8] transition-colors disabled:opacity-40 shrink-0 h-[46px] flex items-center gap-1.5"
                                >
                                    <span>{isSending ? t('learn.chat.sending') : t('learn.chat.send')}</span>
                                    <span>→</span>
                                </button>
                            </form>
                        </div>
                        </div>
                    </div>
                )}
            </div>
        </LearnerLayout>
    );
}
