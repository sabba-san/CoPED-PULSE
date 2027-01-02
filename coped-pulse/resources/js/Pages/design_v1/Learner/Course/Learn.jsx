import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { Fragment, useState, useEffect, useMemo, useRef } from 'react';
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
    CameraIcon,
    FileTextIcon,
    LightbulbIcon,
    LockIcon,
    MagnifyingGlassIcon,
    MegaphoneIcon,
    MessageCircleIcon,
    PaperclipIcon,
    PenLineIcon,
    PlayCircleIcon,
    PresentationIcon,
    SchoolIcon,
    SparklesIcon,
    TriangleAlertIcon,
    ZapIcon,
} from '@/Components/flat/icons';

import VideoPlayer from './Partials/VideoPlayer';
import MathPlayground from './Partials/MathPlayground';
import TopicActivity, { hasTopicActivity } from './Partials/TopicActivity';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import FormattedGuide from '@/Components/FormattedGuide';
import ModCeriaBadge from '@/Components/flat/ModCeriaBadge';
import Confetti from '@/Components/flat/Confetti';
import TestVersionNote from '@/Components/flat/TestVersionNote';
import ForumPanel from '@/Components/ForumPanel';
import AssignmentPanel from '@/Components/AssignmentPanel';
import { describeCourseDate } from '@/Utils/courseDates';
import ConfirmDialog, { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { safeUrl, formatEmbedUrl, getYouTubeId, isVideoUrl, isPdfFile, getOfficeFileKind } from '@/Utils/mediaUtils';
import { renderMathText } from '@/Utils/mathTypography';
import { containsAnswer, containsAllAnswers } from '@/Utils/paperAnswer';
import { isModCeria } from '@/Utils/courseGroups';
import { useT } from '@/i18n/Preferences';
import { scrollBehavior } from '@/Utils/motion';

const CERT_CHAPTER_STEPS = [
    { key: 'watch', label: 'Video' },
    { key: 'guide', label: 'Notes' },
    { key: 'interact', label: 'Interactive Activity', shortLabel: 'Activity' },
    { key: 'quiz', label: 'Mini quiz' },
];

const SCHOOL_CHAPTER_STEPS = [
    { key: 'watch', label: 'Video' },
    { key: 'interact', label: 'Interactive Activity', shortLabel: 'Activity' },
    { key: 'guide', label: 'Brief Notes', shortLabel: 'Notes' },
    { key: 'quiz', label: 'Paper Practice & Quiz', shortLabel: 'Quiz' },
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
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
});

const timeAgo = (dateStr, t) => {
    if (!dateStr) return t('Never');
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return t('Just now');
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return t(':countm ago', { count: diffMin });
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return t(':counth ago', { count: diffHours });
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return t(':countd ago', { count: diffDays });
    return date.toLocaleDateString(t.isMalay ? 'ms-MY' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const INLINE_ICON = 'inline-block h-3.5 w-3.5 align-[-2px] mr-1 shrink-0';

export default function Learn({
    course,
    enrollment,
    finalUnlocked = true,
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
    courseDates = [],
    preview = false,
    previewModuleId = null,
    trial = null,
    openNotes = false,
}) {
    const t = useT();
    const modules = course.modules || [];
    const allAssessments = course.assessments || [];
    const assessments = allAssessments.filter((q) => !q.module_id);
    const { auth, flash } = usePage().props;
    // Instructor preview shown inside a modal iframe: only the learning stage, no page chrome.
    const embedParam = preview && !trial && typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('embed') : null;
    const embed = embedParam === '1';
    const coursePreview = embedParam === 'course';
    const [ask, confirmDialog] = useConfirmDialog();
    const [showEnrollPrompt, setShowEnrollPrompt] = useState(false);
    const currentUser = auth?.user;
    const guest = Boolean(trial) && !currentUser;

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
        // Previews and free trials only have the course tab: the others need an enrolment.
        if (preview) return;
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
                title: m?.title || t('Module'),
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
                lessonId,
                title: lessonObj?.title || m?.title || t('Subtopic'),
                manual: true,
            });
            router.post(route('learner.course.module.lesson.complete', args), {}, {
                preserveScroll: true,
            });
        }
    };

    const markCurrentSubtopicOrModuleComplete = (manual = false, showNotice = true) => {
        // The instructor preview never records learner progress.
        if (!activeModule || preview) return;
        if (selectedLesson?.id) {
            if (!doneLessonSet.has(selectedLesson.id)) {
                if (showNotice) setAutoCompletedNotice({
                    moduleId: activeModule.id,
                    lessonId: selectedLesson.id,
                    title: selectedLesson.title,
                    manual,
                });
                router.post(
                    route('learner.course.module.lesson.complete', [course.id, activeModule.id, selectedLesson.id]),
                    {},
                    { preserveScroll: true }
                );
            }
            return;
        }
        if (!doneSet.has(activeModule.id)) {
            if (showNotice) setAutoCompletedNotice({
                moduleId: activeModule.id,
                title: activeModule.title,
                manual,
            });
            router.post(route('learner.course.module.complete', [course.id, activeModule.id]), {}, {
                preserveScroll: true,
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

    // The player says "Topic 1.1 completed", so the topic is ticked off too, without a second notice.
    const handleVideoEnded = () => {
        finishStep('watch');
        markCurrentSubtopicOrModuleComplete(false, false);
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
                setLastSavedTime(new Date().toLocaleTimeString(t.isMalay ? 'ms-MY' : [], { hour: '2-digit', minute: '2-digit' }));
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
                    setLastSavedTime(new Date().toLocaleTimeString(t.isMalay ? 'ms-MY' : [], { hour: '2-digit', minute: '2-digit' }));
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
                    setLastSavedTime(new Date().toLocaleTimeString(t.isMalay ? 'ms-MY' : [], { hour: '2-digit', minute: '2-digit' }));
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

    // Mod Ceria is only the fun look; the school activities follow isKssrCourse.
    const modCeria = isModCeria(course);
    const [confettiRun, setConfettiRun] = useState(0);
    const celebrate = () => modCeria && setConfettiRun((run) => run + 1);

    const goToQuestion = (idx) => {
        setCurrentQuizIndex(Math.min(Math.max(idx, 0), Math.max(assessments.length - 1, 0)));
    };

    const handleRestartQuiz = () => {
        setQuizResult(null);
        setSelectedAnswers({});
        form.clearErrors();
        setCurrentQuizIndex(0);
        showQuizToast('restart', t('↻ Quiz reset. Select your answers and submit when ready.'));
        scrollToAnchor('final-assessment-section');
    };

    const submitQuiz = (e) => {
        e.preventDefault();
        // Never submit an incomplete attempt: jump to the first gap instead.
        if (!allAnswered) {
            if (firstUnansweredIndex >= 0) goToQuestion(firstUnansweredIndex);
            showQuizToast('restart', t('Answer all :total questions before submitting (Q:number is still blank).', { total: assessments.length, number: firstUnansweredIndex + 1 }));
            return;
        }
        form.post(route('learner.course.assess', course.id), {
            preserveScroll: true,
            onSuccess: (page) => {
                const res = page?.props?.flash?.assessment_results;
                // Not graded: a module was added or shown again, so the final is locked.
                if (!res) return;
                const passed = Boolean(res.passed);
                setQuizResult(res);
                if (passed) {
                    celebrate();
                    setShowQuizModal(false);
                    showQuizToast('pass', t('✓ Assessment Passed! All answers correct. Certificate unlocked.'));
                } else {
                    const correct = res?.correct ?? 0;
                    const total = res?.total ?? assessments.length;
                    const correctIds = Array.isArray(res?.correct_ids) ? res.correct_ids : [];
                    const firstWrong = assessments.findIndex((a) => !correctIds.includes(a.id));
                    if (firstWrong >= 0) goToQuestion(firstWrong);
                    showQuizToast('fail', t('✗ :correct of :total Correct. Showing Q:number: review it, then use the question pills to check the rest.', { correct, total, number: firstWrong + 1 }));
                }
                scrollToAnchor('final-assessment-section');
            },
        });
    };

    const totalQuestions = assessments.length;
    const hasSubmittedQuiz = Boolean(quizResult && Array.isArray(quizResult.correct_ids));
    // After a pass, Submit comes back once the learner restarts and answers again.
    const canSubmitQuiz = !isCompleted || (answeredCount > 0 && !hasSubmittedQuiz);
    const correctCount = hasSubmittedQuiz ? (quizResult.correct ?? quizResult.correct_ids.length) : 0;
    const unfinishedCount = modules.filter((m) => !doneSet.has(m.id)).length;
    const renderLockedFinalNotice = () => (
        <div className="py-10 px-4 text-center border border-dashed border-[#CBD5E1] rounded-xl space-y-3">
            <LockIcon className="w-10 h-10 text-[#64748B] mx-auto" />
            <p className="text-sm text-[#0F172A] font-bold">
                {course.is_test_version
                    ? t('The Final Assessment and certificate open after testing.')
                    : t('Finish every chapter to open the Final Assessment.')}
            </p>
            {unfinishedCount > 0 && !course.is_test_version && (
                <p className="text-xs text-[#64748B]">
                    {t(unfinishedCount === 1 ? ':count chapter left.' : ':count chapters left.', { count: unfinishedCount })}
                </p>
            )}
            <button type="button" onClick={() => setActiveTab('course')} className={BTN_PRIMARY}>
                {t('Back to chapters')}
            </button>
        </div>
    );

    const formatDate = (dateString) => {
        if (!dateString) return t('Pending');
        return new Date(dateString).toLocaleDateString(t.isMalay ? 'ms-MY' : 'en-US', {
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
    const hasOwnActivity = hasTopicActivity(activeModule);
    const hasInteractiveStep = interactiveEnabled && (isKssrCourse || hasOwnActivity);
    // The general maths tools fill in for topics without their own activity. An instructor can also add them as extra practice.
    const showMathTools = hasOwnActivity ? activeModule.interactive_modes?.length > 0 : isKssrCourse;
    // Forum chapters / subtopics replace the step-by-step stage with a shared discussion board.
    const forumViewBase =
        selectedLesson?.contentType === 'forum'
            ? { lessonId: selectedLesson.id, title: selectedLesson.title, description: selectedLesson.content }
            : selectedLesson?.contentType === 'assignment' && selectedLesson.assignmentId
            ? { lessonId: selectedLesson.id, title: selectedLesson.title, assignmentId: selectedLesson.assignmentId }
            : activeModule?.content_type === 'forum'
            ? { lessonId: null, title: activeModule.title, description: activeModule.description }
            : null;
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

    // Lessons with nothing to watch or open start on their notes instead of an empty first step.
    const hasWatchStep = Boolean(forumViewBase || activeSafeUrl || extraMaterials.length > 0);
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
                const PillIcon = isForumPill ? MessageCircleIcon : isAssignmentPill ? ClipboardCheckIcon : isPdf ? FileTextIcon : isVideo ? PlayCircleIcon : BookOpenIcon;
                const pillShortLabel = isForumPill
                    ? t('Discussion Forum')
                    : isAssignmentPill
                    ? t('Assignment')
                    : getOfficeFileKind(lessonSafe)
                    ? getOfficeFileKind(lessonSafe).toUpperCase()
                    : isPdf
                    ? t('Material PDF')
                    : isVideo
                    ? t('Topic Video')
                    : t('Study Guide');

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
                        <PillIcon className="h-3.5 w-3.5 shrink-0" />
                        <span className="max-w-[10rem] sm:max-w-[13rem] truncate" title={lesson.title}>
                            {activeIndex + 1}.{lIdx + 1} {lesson.title || pillShortLabel}
                        </span>
                    </button>
                );
            })}
        </div>
    );

    const kssrYearLevel = useMemo(() => {
        const text = `${course?.title || ''} ${course?.academic_year || ''} ${course?.description || ''} ${course?.category || ''}`;
        // KSSM secondary levels return strings; keep them away from Number() coercion.
        if (/tingkatan\s*5\b|form\s*5\b/i.test(text)) return 'F5';
        if (/matematik\s*tambahan|add(itional)?\s*math/i.test(text)) return 'F4_ADD';
        if (/tingkatan\s*1\b|form\s*1\b/i.test(text)) return 'F1';
        if (/tingkatan\s*4\b|form\s*4\b/i.test(text)) return 'F4';
        if (/tahun\s*2|standard\s*2|darjah\s*2/i.test(text)) return 2;
        if (/tahun\s*3|standard\s*3|darjah\s*3/i.test(text)) return 3;
        return 1;
    }, [course?.title, course?.academic_year, course?.description, course?.category]);

    // Instructor-authored Imbasan Kertas task: null worksheet = built-in task, enabled:false = hidden
    const authoredWorksheet = activeModule?.worksheet?.enabled ? activeModule.worksheet : null;
    // Tingkatan 5 has no built-in task, so the tab only shows when an instructor writes one.
    // Outside school courses it also needs a task the instructor wrote.
    const showPaperTab = Boolean(
        authoredWorksheet || (isKssrCourse && activeModule?.worksheet?.enabled !== false && kssrYearLevel !== 'F5')
    );

    // A step shows only when this topic has it. Notes and quiz can also be hidden per chapter.
    const hasStep = {
        watch: hasWatchStep,
        interact: hasInteractiveStep,
        guide:
            activeModule?.notes_enabled !== false &&
            Boolean(selectedLesson?.content || selectedLesson?.transcript || activeModule?.transcript || (!selectedLesson && activeModule?.description)),
        quiz:
            activeModule?.quizzes_enabled !== false &&
            Boolean(showPaperTab || allAssessments.some((a) => a.module_id === activeModule?.id)),
    };
    const firstStepIsVideo = selectedLesson
        ? isVideoUrl(activeSafeUrl, selectedLesson.contentType) || (!activeSafeUrl && extraMaterials.some((m) => m.kind === 'video'))
        : isVideoUrl(activeSafeUrl, activeModule?.content_type);
    const firstStepLabel = forumViewBase
        ? (forumViewBase.assignmentId ? 'Assignment' : 'Discussion')
        : firstStepIsVideo ? 'Video' : 'Materials';

    const activeChapterSteps = (isKssrCourse ? SCHOOL_CHAPTER_STEPS : CERT_CHAPTER_STEPS)
        .filter((step) => hasStep[step.key])
        .map((step) => (step.key === 'watch' ? { ...step, label: firstStepLabel } : step))
        .map((step) => ({ ...step, label: t(step.label), shortLabel: t(step.shortLabel ?? step.label) }));

    const stepKeys = activeChapterSteps.map((st) => st.key);
    const stepAfter = (key) => stepKeys[stepKeys.indexOf(key) + 1] ?? null;
    const stepBefore = (key) => stepKeys[stepKeys.indexOf(key) - 1] ?? null;
    const stepName = (key) => activeChapterSteps.find((step) => step.key === key)?.label;

    // Steps this learner finished, kept in the browser. Lesson completion itself is saved on the server.
    const finishedStepsKey = `coped_steps_${currentUser?.id}_${course.id}`;
    const [finishedSteps, setFinishedSteps] = useState(() => {
        if (preview) return [];
        try {
            return JSON.parse(localStorage.getItem(finishedStepsKey)) ?? [];
        } catch {
            return [];
        }
    });
    // The activity and the mini quiz belong to the chapter, so their ticks are shared by all topics in it.
    const isChapterStep = (key) => key === 'quiz' || key === 'interact';
    const stepId = (key) => (isChapterStep(key) || !selectedLesson?.id ? `m${activeModule?.id}:${key}` : `${selectedLesson.id}:${key}`);
    const isStepFinished = (key) =>
        finishedSteps.includes(stepId(key)) ||
        // Activity ticks saved before they were shared.
        (key === 'interact' && finishedSteps.includes(`${selectedLesson?.id}:interact`)) ||
        (isCurrentViewDone && !stepKeys.some((k) => !isChapterStep(k) && finishedSteps.includes(stepId(k))));
    const finishStep = (key) => {
        if (isStepFinished(key)) return;
        const next = [...finishedSteps, stepId(key)];
        setFinishedSteps(next);
        if (preview) return;
        try {
            localStorage.setItem(finishedStepsKey, JSON.stringify(next));
        } catch {}
    };
    const goToNextStep = (key) => {
        finishStep(key);
        const next = stepAfter(key);
        if (next) {
            goToStep(next);
        } else {
            handleContinueFromChapter();
        }
    };
    const previousLesson = activeLessonIndex > 0 ? activeLessons[activeLessonIndex - 1] : null;
    const canGoBackFrom = (key) => Boolean(stepBefore(key) || previousLesson || prevModule);
    const goToPreviousStep = (key) => {
        if (stepBefore(key)) {
            goToStep(stepBefore(key));
        } else if (previousLesson) {
            selectSubtopic(activeModule.id, previousLesson);
        } else if (prevModule) {
            goToModule(prevModule.id);
        }
    };
    const previousStepLabel = (key) =>
        stepBefore(key) ? t('Back to :step', { step: stepName(stepBefore(key)) }) : previousLesson ? t('Previous Subtopic') : t('Previous Chapter');
    const continueLabel = nextLesson
        ? t('Continue to Next Subtopic →')
        : nextModule
        ? t('Continue to Next Chapter →')
        : trial
        ? t(guest ? 'Sign in to continue →' : 'Enroll to continue →')
        : t('Proceed to Final Assessment →');
    const nextStepLabel = (key) => (stepAfter(key) ? t('Next: :step →', { step: stepName(stepAfter(key)) }) : continueLabel);

    // Step sequence: 'watch' | 'interact' | 'guide' | 'quiz'
    const [chosenStep, setChapterStep] = useState(() => (openNotes && !forumViewBase && stepKeys.includes('guide') ? 'guide' : 'watch'));
    const noWatchStep = stepKeys.includes('guide') ? 'guide' : (stepKeys[0] ?? 'watch');
    const chapterStep = chosenStep === 'watch' && !hasWatchStep ? noWatchStep : chosenStep;
    const topicNumber = activeLessonIndex >= 0 ? `${activeIndex + 1}.${activeLessonIndex + 1}` : `${activeIndex + 1}`;

    // Collapsible Quick Notes drawer & Step 4 Quiz/Paper Sub-Toggle
    const [showNotesDrawer, setShowNotesDrawer] = useState(false);
    const [quizSubTab, setQuizSubTab] = useState('mini'); // 'mini' | 'paper'

    // A forum subtopic shows its board until the learner opens one of the chapter tabs.
    const forumView = forumViewBase && !(forumViewBase.lessonId && chapterStep !== 'watch') ? forumViewBase : null;

    const goToStep = (step) => {
        setChapterStep(step);
        scrollToAnchor('course-stage-top');
    };

    const goToModule = (moduleId, explicitLesson = null) => {
        const targetMod = modules.find((m) => m.id === moduleId);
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
        setSelectedLesson(toLessonState(lesson));
        setAutoCompletedNotice(null);
        setChapterStep('watch');
        scrollToAnchor('course-stage-top');
    };

    // The quiz follows the module's last lesson, so "Continue" leads to the next module.
    const openModuleQuiz = (mod) => {
        goToModule(mod.id, mod.lessons.at(-1));
        setQuizSubTab('mini');
        setChapterStep('quiz');
    };

    const proceedToFinalAssessment = () => {
        setActiveTab('assessment');
        scrollToAnchor('final-assessment-section');
    };

    const renderStepTabs = (className = '') => activeChapterSteps.length > 0 && (
        <div
            className={`flex border-b border-[#E2E8F0] bg-[#F8FAFC] ${className}`}
            role="tablist"
            aria-label={t('Topic steps')}
        >
            {activeChapterSteps.map((step, index) => {
                const isCurrent = chapterStep === step.key;
                const isFinished = isStepFinished(step.key);

                return (
                    <button
                        key={step.key}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        onClick={() => goToStep(step.key)}
                        className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 border-b-2 px-2 py-2.5 transition-colors sm:flex-row sm:gap-2 sm:py-3 ${
                            isCurrent
                                ? 'border-b-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] font-extrabold'
                                : isFinished
                                ? 'border-b-transparent bg-[#ECFDF5]/60 text-[#065F46] hover:bg-[#ECFDF5] font-bold'
                                : 'border-b-transparent text-[#475569] hover:bg-[#F1F5F9] font-bold'
                        }`}
                    >
                        {index > 0 && (
                            <ArrowRightIcon className="absolute left-0 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 text-[#94A3B8]" />
                        )}
                        <span
                            className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 border ${
                                isFinished
                                    ? 'bg-[#10B981] text-white border-[#10B981]'
                                    : isCurrent
                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                    : 'bg-white text-[#475569] border-[#CBD5E1]'
                            }`}
                        >
                            {isFinished ? '✓' : index + 1}
                        </span>
                        <span className="max-w-full truncate text-xs leading-tight sm:text-sm">
                            <span className="hidden sm:inline">{step.label}</span>
                            <span className="sm:hidden">{step.shortLabel}</span>
                            {isFinished && <span className="sr-only">{` (${t('finished')})`}</span>}
                        </span>
                    </button>
                );
            })}
        </div>
    );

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
                <span className="min-w-0 truncate">{t('Course Material')}</span>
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
                { id: 'learner-dashboard', label: t('Learner Dashboard') },
                { id: 'dates', label: t('Dates') },
                { id: 'assessment', label: t('Progress & Assessment') },
                { id: 'notes', label: t('Course Tools & Notes') },
                { id: 'chat', label: t('Chat with Instructor') },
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
        <nav className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-1" aria-label={t('Course sections')}>
            <div className="flex items-center justify-between gap-2 px-2.5 pb-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
                    {t('Course Menu')}
                </p>
                <button
                    type="button"
                    onClick={() => setDesktopSidebarOpen(false)}
                    aria-label={t('Hide course menu')}
                    aria-controls="course-curriculum-sidebar"
                    aria-expanded={desktopSidebarOpen}
                    title={t('Hide course menu')}
                    className={`hidden lg:inline-flex ${CURRICULUM_TOGGLE_CLASS}`}
                >
                    <ArrowRightIcon className="w-3.5 h-3.5 rotate-180" />
                    <span>{t('Hide')}</span>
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
                aria-label={t('Show course menu')}
                aria-controls="course-curriculum-sidebar"
                aria-expanded={desktopSidebarOpen}
                title={t('Show course menu')}
                className={CURRICULUM_TOGGLE_CLASS}
            >
                <ArrowRightIcon className="w-3.5 h-3.5" />
                <span>{t('Show menu')}</span>
            </button>
        </div>
    );

    const handleContinueFromChapter = () => {
        markCurrentSubtopicOrModuleComplete(false);
        if (nextLesson) {
            selectSubtopic(activeModule.id, nextLesson);
        } else if (nextModule) {
            goToModule(nextModule.id);
        } else if (trial) {
            setShowEnrollPrompt(true);
        } else if (!preview) {
            proceedToFinalAssessment();
        }
    };

    // Keep selectedLesson synchronized if activeModuleId changes via external state
    const syncedModuleIdRef = useRef(activeModuleId);
    useEffect(() => {
        // The first render already has the right lesson and step.
        if (syncedModuleIdRef.current === activeModuleId) return;
        syncedModuleIdRef.current = activeModuleId;
        const targetMod = modules.find((m) => m.id === activeModuleId);
        if (!selectedLesson || !(targetMod?.lessons || []).some((l) => l.id === selectedLesson.id)) {
            setSelectedLesson(getDefaultLessonForModule(targetMod));
        }
        setAutoCompletedNotice(null);
        setMiniChecked(null);
        setChapterStep('watch');
    }, [activeModuleId]);

    const activeContentType = selectedLesson
        ? (isPdfFile(selectedLesson.url) ? 'pdf' : (selectedLesson.contentType || (isVideoUrl(selectedLesson.url) ? 'video' : 'link')))
        : (isPdfFile(activeModule?.media_url) ? 'pdf' : (activeModule?.content_type || 'link'));

    const activeMediaTitle = selectedLesson
        ? `${activeModule?.title || t('Chapter')} · ${selectedLesson.title}`
        : (activeModule?.title || t('Lesson Unit'));

    // Active reading article content (from selected lesson or active module)
    const activeArticleContent = selectedLesson
        ? (selectedLesson.content || selectedLesson.transcript || activeModule?.transcript || activeModule?.description)
        : (activeModule?.transcript || activeModule?.description);

    const activeArticleTitle = selectedLesson
        ? t('Article: :title', { title: selectedLesson.title })
        : t('Chapter Reading Guide: :title', { title: activeModule?.title || t('Unit Overview') });

    // Mini-quiz practice assessments for active chapter
    const activeModuleQuizzes = useMemo(() => {
        const quizOrder = (activeModule?.quizzes || []).map((quiz) => quiz.id);
        return allAssessments
            .filter((q) => q.module_id === activeModule?.id)
            .sort((a, b) => quizOrder.indexOf(a.module_quiz_id) - quizOrder.indexOf(b.module_quiz_id) || a.id - b.id);
    }, [allAssessments, activeModule?.id, activeModule?.quizzes]);

    // A topic with several quizzes shows each quiz's name above its first question.
    const quizHeadingFor = (question, previous) => {
        const quizzes = activeModule?.quizzes || [];
        const position = quizzes.findIndex((quiz) => quiz.id === question.module_quiz_id);
        if (quizzes.length < 2 || position < 0 || previous?.module_quiz_id === question.module_quiz_id) return null;
        return quizzes[position].title || t('Quiz :number', { number: position + 1 });
    };

    const [miniAnswers, setMiniAnswers] = useState({});
    const [miniChecked, setMiniChecked] = useState(null);

    const setMiniAnswer = (assessmentId, value) => {
        setMiniAnswers((prev) => ({ ...prev, [assessmentId]: value }));
    };

    const checkMiniQuiz = () => {
        const correct = activeModuleQuizzes.filter(
            (q) => (miniAnswers[q.id] || '').toLowerCase() === String(q.correct_option || '').toLowerCase()
        ).length;
        setMiniChecked({
            correct,
            total: activeModuleQuizzes.length,
            score: activeModuleQuizzes.length > 0 ? Math.round((correct / activeModuleQuizzes.length) * 100) : 0,
        });
        if (correct > 0 && correct === activeModuleQuizzes.length) {
            celebrate();
        }
        finishStep('quiz');
        // Auto-tick only the currently viewed subtopic (or chapter if it has 0 subtopics)
        markCurrentSubtopicOrModuleComplete(false);
    };

    const resetMiniQuiz = () => {
        setMiniAnswers((prev) => {
            const next = { ...prev };
            activeModuleQuizzes.forEach((q) => delete next[q.id]);
            return next;
        });
        setMiniChecked(null);
    };

    const isSecondaryMath = ['F1', 'F4', 'F4_ADD', 'F5'].includes(kssrYearLevel);

    // Penilaian Hibrid (Paper Worksheet & Scan/Photo Upload) State
    const hybridTask = useMemo(() => {
        if (authoredWorksheet) {
            return {
                badge: activeModule?.title || '',
                prompt: authoredWorksheet.instruction,
                placeholder: authoredWorksheet.placeholder || t('Type your final answer'),
                demoAnswer: '',
                authored: true,
                referenceUrl: authoredWorksheet.reference_url || null,
                validate: (val) => (authoredWorksheet.accepted_answers || []).some((answer) => containsAnswer(val, answer)),
            };
        }
        if (kssrYearLevel === 'F4_ADD') {
            return {
                badge: 'Matematik Tambahan Tingkatan 4 · Fungsi (Bab 1)',
                prompt: 'Diberi f(x) = 2x - 3 dan g(x) = x + 4. Cari fg(x) dan f⁻¹(x) di atas kertas dengan menunjukkan semua langkah. Muat naik gambar kertas kerja anda.',
                placeholder: 'Contoh: fg(x) = 2x + 5, f⁻¹(x) = (x + 3) / 2',
                demoAnswer: 'fg(x) = 2x + 5, f⁻¹(x) = (x + 3) / 2',
                validate: (val) => containsAllAnswers(val, ['2x+5', '(x+3)/2']),
            };
        }
        if (kssrYearLevel === 'F1') {
            return {
                badge: 'Tingkatan 1 · Persamaan Linear (Bab 6)',
                prompt: 'Selesaikan persamaan berikut di atas kertas latihan dengan menunjukkan semua langkah pengiraan: (a) 3x - 4 = 11  (b) (y / 2) + 3 = 7. Tangkap gambar kertas kerja anda dan muat naik ke sistem.',
                placeholder: 'Contoh: x = 5, y = 8',
                demoAnswer: 'x = 5, y = 8',
                validate: (val) => containsAllAnswers(val, ['x=5', 'y=8']),
            };
        }
        if (kssrYearLevel === 'F4') {
            return {
                badge: 'Tingkatan 4 · Persamaan Kuadratik (Bab 1)',
                prompt: 'Selesaikan persamaan kuadratik x² + 2x - 15 = 0 menggunakan kaedah pemfaktoran di atas kertas, dan lakarkan bentuk graf f(x) = x² + 2x - 15. Muat naik gambar jalan kerja dan lakaran anda.',
                placeholder: 'Contoh: x = 3, x = -5',
                demoAnswer: 'x = 3, x = -5',
                validate: (val) => containsAllAnswers(val, ['3', '-5']),
            };
        }
        if (kssrYearLevel === 2) {
            return {
                badge: 'Tahun 2 · Wang Hingga RM100',
                prompt: 'Tunjukkan jalan kerja pengiraan baki wang dalam bentuk lazim di atas kertas: RM90.00 - RM54.60 - RM27.00 = ___',
                placeholder: 'Contoh: RM8.40',
                demoAnswer: 'RM8.40',
                validate: (val) => containsAnswer(val, '8.4'),
            };
        }
        if (kssrYearLevel === 3) {
            return {
                badge: 'Tahun 3 · Pertukaran Unit & Darab Panjang',
                prompt: 'Tunjukkan langkah pertukaran unit dan jalan kerja darab di atas kertas: 6 x 6 m 80 cm = ___ m ___ cm',
                placeholder: 'Contoh: 40 m 80 cm',
                demoAnswer: '40 m 80 cm',
                validate: (val) => containsAllAnswers(val, ['40', '80']) || containsAnswer(val, '4080') || containsAnswer(val, '40.8'),
            };
        }
        return {
            badge: 'Tahun 1 · Bentuk Lazim (Kumpul Semula Puluh & Sa)',
            prompt: 'Selesaikan dalam bentuk lazim di atas kertas (tunjukkan langkah kumpul semula Puluh dan Sa): 39 + 47 = ___ dan 63 - 7 = ___',
            placeholder: 'Contoh: 86 dan 56',
            demoAnswer: '86 dan 56',
            validate: (val) => containsAllAnswers(val, ['86', '56']),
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
            setHybridError(t('Please upload an image file (JPG/PNG/WEBP) or a PDF only.'));
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setHybridError(t('File size exceeds the 5 MB limit. Please choose a smaller image.'));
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
            setHybridError(t('Please type the final answer from your worked paper in Input Box 1.'));
            return;
        }
        if (!hybridScanPreview) {
            setHybridError(t('Please upload a photo of your worked paper or click the Sample Student Paper Scan (Demo) button.'));
            return;
        }
        if (!hybridTask.validate(hybridAnswer)) {
            setHybridError(
                hybridTask.authored
                    ? t('The final answer is not correct yet. Check your working and try again.')
                    : t('The final answer is not correct yet. Check your standard-form working (Hint: :hint).', { hint: hybridTask.demoAnswer })
            );
            setHybridSubmitted(false);
            return;
        }
        setHybridError('');
        setHybridSubmitted(true);
        finishStep('quiz');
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
                        <PenLineIcon className={INLINE_ICON} />{t('Paper & Scan Assignment')}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-white text-[#92400E] border border-[#FCD34D] text-[11px] font-extrabold">
                        {t('Hybrid Assessment · :badge', { badge: hybridTask.badge })}
                    </span>
                </div>
                {!hybridTask.authored && (
                    <button
                        type="button"
                        onClick={handleLoadDemoWorksheet}
                        className="px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-black transition-colors"
                    >
                        <ZapIcon className={INLINE_ICON} />{t('Use Sample Student Paper Scan (Demo)')}
                    </button>
                )}
            </div>

            {/* 1. Assigned Textbook Problem */}
            <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#D97706] block">
                    {t('Standard-Form Working Question (Worksheet):')}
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
                        {t('Open reference worksheet')}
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
                        {t('Step 1: Type the Final Answer from Your Paper')}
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
                        {t('Work it out on your worksheet first, then enter the final answer here.')}
                    </p>
                </div>

                {/* Input 2: Upload Scan / Photo of Handwritten Working */}
                <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5 flex flex-col justify-between">
                    <div className="space-y-1.5">
                        <span className="text-xs font-extrabold text-[#0F172A] block">
                            {t('Step 2: Upload a Photo / Scan of Your Worked Paper')}
                        </span>
                        <label className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#111827] hover:text-white border border-[#D97706] text-xs font-black cursor-pointer inline-flex items-center justify-center gap-2 transition-colors text-center">
                            <span><CameraIcon className={INLINE_ICON} />{t('Take Photo / Upload Worked Paper')}</span>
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
                            <PaperclipIcon className={INLINE_ICON} />{t('File selected: :name', { name: hybridScanName })}
                        </p>
                    )}
                </div>
            </div>

            {/* Instant Worksheet Preview */}
            {hybridScanPreview && (
                <div className="p-2.5 sm:p-3 rounded-lg bg-white border border-[#E2E8F0] space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#0F172A]">
                            <MagnifyingGlassIcon className={INLINE_ICON} />{t('Paper Scan Preview:')}
                        </span>
                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setHybridZoom((prev) => !prev)}
                                className="text-[11px] font-extrabold text-[#2563EB] hover:underline"
                            >
                                {hybridZoom ? t('Shrink') : t('Enlarge')}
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
                                {t('Delete Scan')}
                            </button>
                        </div>
                    </div>
                    <div className={`border border-[#CBD5E1] rounded-lg overflow-hidden bg-[#FFFBEB] flex items-center justify-center transition-all ${hybridZoom ? 'max-h-80' : 'max-h-36'}`}>
                        <img
                            src={hybridScanPreview}
                            alt={t('Standard-form worked paper preview')}
                            className={`${hybridZoom ? 'max-h-76' : 'max-h-32'} w-auto object-contain`}
                        />
                    </div>
                </div>
            )}

            {hybridError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm font-extrabold text-[#991B1B]">
                    <TriangleAlertIcon className={INLINE_ICON} />{hybridError}
                </div>
            )}

            {/* Submit & Verify Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs font-semibold text-gray-600">
                    {t('The system checks the final answer you type. It does not check the photo.')}
                </span>
                <button
                    type="button"
                    onClick={handleVerifyHybridWorksheet}
                    className="px-5 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-black transition-transform active:scale-[0.98]"
                >
                    {t('✓ Submit & Check Working')}
                </button>
            </div>

            {/* 3. Automated & Rubric Evaluation Result */}
            {hybridSubmitted && (
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#10B981] space-y-1">
                    <p className="text-xs font-black uppercase tracking-wider text-[#065F46]">
                        <SparklesIcon className={INLINE_ICON} />{t('Result:')}
                    </p>
                    <p className="text-sm font-extrabold text-[#065F46]">
                        {t('✓ Your final answer is correct.')}
                    </p>
                </div>
            )}
        </div>
    );

    return (
        <LearnerLayout wide loginHref={guest ? route('learner.catalog.show', course.id) : undefined}>
            <Head title={t('Learn: :title', { title: course.title })} />
            {confirmDialog}
            <ConfirmDialog
                open={showEnrollPrompt}
                title={t(guest ? 'Sign in to continue' : 'Enroll to continue')}
                message={t(guest ? 'Log in or create a free account to enroll and save your progress.' : 'Pay for this course to open every topic and save your progress.')}
                confirmLabel={t(guest ? 'Log In' : 'Payment')}
                cancelLabel={t('Home')}
                tone="primary"
                // A guest is sent to log in first, then comes back to the course page.
                onConfirm={() => router.visit(route(guest ? 'learner.catalog.show' : 'learner.payment.create', course.id))}
                onCancelButton={() => router.visit(route(guest ? 'home' : 'portal'))}
                onCancel={() => setShowEnrollPrompt(false)}
            />
            {confettiRun > 0 && <Confetti key={confettiRun} />}

            {quizToast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`animate-fade-in fixed top-20 right-4 z-50 px-4 py-3 rounded-xl flex items-center gap-3 text-xs sm:text-sm font-extrabold max-w-md border ${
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
                        aria-label={t('Dismiss notification')}
                        className="px-1.5 py-0.5 rounded hover:bg-black/5 font-black text-xs shrink-0"
                    >
                        ✕
                    </button>
                </div>
            )}

            <div className={`${modCeria ? 'mod-ceria ' : ''}${embed || coursePreview ? 'space-y-4 fixed inset-0 z-[100] bg-white overflow-auto p-4' : 'space-y-4'}`}>
                {!embed && !coursePreview && (guest ? <CourseBackLink href={route('home')} label="Back to home" /> : trial ? <CourseBackLink href={route('learner.catalog.show', course.id)} label={t('Back to course page')} /> : <CourseBackLink />)}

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
                                                <SchoolIcon className={INLINE_ICON} />{kssrYearLevel === 'F1'
                                                    ? t('KSSM Secondary · Form 1')
                                                    : kssrYearLevel === 'F4'
                                                    ? t('KSSM Secondary · Form 4')
                                                    : kssrYearLevel === 'F4_ADD'
                                                    ? t('KSSM Upper Secondary · Form 4 Additional Mathematics')
                                                    : kssrYearLevel === 'F5'
                                                    ? course.academic_year
                                                    : t('KSSR Primary · Year :year', { year: kssrYearLevel })}
                                            </span>
                                            <ModCeriaBadge course={course} />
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
                                            <span className="truncate">{t('Instructed by :name', { name: course.instructor?.name || t('Faculty Instructor') })}</span>
                                            {course.academic_year && (
                                                <span className="text-[10px] font-bold text-[#1E40AF] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-md">
                                                    <CalendarIcon className={INLINE_ICON} />{course.academic_year}
                                                </span>
                                            )}
                                            <ModCeriaBadge course={course} />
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
                                                    <span className="truncate"><GraduationCapIcon className={INLINE_ICON} />{t('Leads to: :title', { title: course.cert_title })}</span>
                                                    <span className="text-[10px] shrink-0">&#8599;</span>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Progress + Assessment / Certificate CTA */}
                        {trial ? (
                            <div className="flex flex-wrap items-center gap-3 shrink-0">
                                <div>
                                    <p className="text-sm font-extrabold text-[#111827]">
                                        {t('Free modules: :open of :total', { open: modules.length, total: modules.length + trial.lockedModules.length })}
                                    </p>
                                    <p className="text-xs font-semibold text-[#64748B]">{t(guest ? 'Your progress is not saved until you sign in and enroll.' : 'Progress is saved after you enroll.')}</p>
                                </div>
                                <button type="button" onClick={() => setShowEnrollPrompt(true)} className={BTN_PRIMARY}>
                                    {t(guest ? 'Sign in to continue' : 'Enroll to continue')}
                                </button>
                            </div>
                        ) : (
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
                                        className="motion-bar h-full bg-[#10B981] rounded-full"
                                        style={{ width: `${progressPct}%` }}
                                    />
                                </div>
                                <span className="text-sm font-extrabold text-[#111827]">{progressPct}%</span>
                            </div>

                            {assessments.length > 0 && !isCompleted && finalUnlocked && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('assessment')}
                                    className="bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shrink-0"
                                >
                                    {t('Take Final Assessment')}
                                </button>
                            )}
                            {isCompleted && (
                                <Link
                                    href={route('learner.course.certificate', course.id)}
                                    className="bg-[#10B981] hover:bg-[#059669] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors shrink-0 inline-flex items-center gap-1"
                                >
                                    <GraduationCapIcon className={INLINE_ICON} />{t('View Certificate')}
                                </Link>
                            )}
                        </div>
                        )}
                    </div>

                    {/* Celebration Banner */}
                    {isCompleted && (
                        <div className="bg-[#10B981] text-white p-3 rounded-xl font-bold text-xs sm:text-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <CircleCheckIcon className="w-5 h-5 text-white shrink-0" />
                                <span>
                                    {t('Course Completed! You have passed the Final Assessment with 100%. Your verified record is issued.')}
                                </span>
                            </div>
                            <Link
                                href={route('learner.course.certificate', course.id)}
                                className="inline-flex items-center justify-center gap-1.5 bg-[#0F172A] hover:bg-white hover:text-[#0F172A] text-white font-bold text-xs px-3.5 py-1.5 rounded-lg shrink-0 transition-colors"
                            >
                                <span><GraduationCapIcon className={INLINE_ICON} />{t('View & Download Certificate PDF')}</span>
                            </Link>
                        </div>
                    )}
                </div>

                {course.is_test_version && <TestVersionNote onOpenChat={preview ? null : () => setActiveTab('chat')} />}

                {/* Tab 1: Course (Single-Screen Workspace + Curriculum Sidebar) */}
                {activeTab === 'course' && (
                    <div className="animate-fade-in space-y-4">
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
                                            {t('Curriculum (:count :unit)', { count: modules.length + (trial?.lockedModules.length ?? 0), unit: t(isKssrCourse ? 'Chapters' : 'Modules') })}
                                        </h3>
                                    </div>

                                    {modules.length === 0 ? (
                                        <p className="text-xs text-[#64748B] py-4 text-center">
                                            {t('No modules added to this course yet.')}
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
                                                const quizCount = m.quizzes_enabled === false ? 0 : allAssessments.filter((q) => q.module_id === m.id).length;
                                                const isQuizOpen = isActive && quizCount > 0 && chapterStep === 'quiz';
                                                const cleanTitle = m.title.replace(/\s*\(Fokus Ujian Rintis\)/i, '');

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
                                                            className={`w-full py-2 px-2.5 rounded-xl text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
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
                                                                {mLessons.length > 0 ? (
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
                                                                        {m.content_type === 'forum' ? 'FORUM' : isEmbed ? t('EMBED') : t('LINK')}
                                                                    </span>
                                                                )}
                                                                {mLessons.length > 0 && (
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

                                                        {isExpanded && mLessons.length > 0 && (
                                                            <div id={`module-lessons-${m.id}`} className="animate-fade-in ml-3 pl-2.5 border-l-2 border-[#BFDBFE] space-y-1 pt-0.5 pb-1">
                                                                {mLessons.map((lesson, lIdx) => {
                                                                    const isSubDone = doneLessonSet.has(lesson.id);
                                                                    const isCurrentLesson = !isQuizOpen && selectedLesson?.id === lesson.id;
                                                                    const lessonSafe = safeUrl(lesson.content_url);
                                                                    const isPdf = isPdfFile(lessonSafe, lesson.content_type);
                                                                    const isVideo = isVideoUrl(lessonSafe, lesson.content_type);
                                                                    const isForumLesson = lesson.content_type === 'forum';
                                                                    const isAssignmentLesson = lesson.content_type === 'assignment';
                                                                    const LessonIcon = isForumLesson ? MessageCircleIcon : isAssignmentLesson ? ClipboardCheckIcon : isPdf ? FileTextIcon : isVideo ? PlayCircleIcon : BookOpenIcon;
                                                                    const pillLabel = isForumLesson ? 'FORUM' : isAssignmentLesson ? t('ASSIGNMENT') : isPdf ? 'PDF' : isVideo ? 'VIDEO' : t('GUIDE');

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
                                                                                <LessonIcon className="h-3.5 w-3.5 shrink-0" />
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
                                                                {quizCount > 0 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openModuleQuiz(m)}
                                                                        aria-current={isQuizOpen ? 'step' : undefined}
                                                                        className={`w-full py-1.5 px-2 rounded-lg text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                                                            isQuizOpen
                                                                                ? 'border border-[#2563EB] bg-[#EFF6FF] text-[#1E40AF]'
                                                                                : 'border border-[#E2E8F0] bg-white hover:border-[#CBD5E1] text-[#334155]'
                                                                        }`}
                                                                    >
                                                                        <span className="flex items-center gap-1.5 min-w-0 flex-1">
                                                                            <PenLineIcon className="h-3.5 w-3.5 shrink-0" />
                                                                            <span className={`text-[11px] truncate ${isQuizOpen ? 'font-extrabold' : 'font-medium'}`}>
                                                                                {t(quizCount === 1 ? 'Mini-Quiz (:count question)' : 'Mini-Quiz (:count questions)', { count: quizCount })}
                                                                            </span>
                                                                        </span>
                                                                        <span className="shrink-0 text-[9px] font-black uppercase px-1.5 py-0.5 rounded border bg-amber-50 text-amber-800 border-amber-200">
                                                                            {t('Quiz')}
                                                                        </span>
                                                                    </button>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                            {trial?.lockedModules.map((title, index) => (
                                                <div
                                                    key={index}
                                                    className="flex w-full items-center gap-2 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#64748B]"
                                                >
                                                    <LockIcon className="h-3.5 w-3.5 shrink-0" />
                                                    <span className="min-w-0 flex-1 truncate" title={title}>{title}</span>
                                                    <span className="sr-only">{t(guest ? 'Locked. Sign in to open.' : 'Locked. Enroll to open.')}</span>
                                                </div>
                                            ))}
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
                                                    <FileTextIcon className="h-4 w-4 text-[#1D4ED8]" />
                                                </span>
                                                <span className="min-w-0">
                                                    <span className="block truncate text-xs font-extrabold">
                                                        {course.bundle_title || t('Textbook PDF')}
                                                    </span>
                                                    <span className="mt-0.5 block text-[10px] font-semibold text-[#15803D]">
                                                        {t('Download PDF')}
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
                                                <span>{t('Final Assessment (:count Questions)', { count: assessments.length })}</span>
                                                {finalUnlocked ? <ArrowRightIcon className="w-3.5 h-3.5" /> : <LockIcon className="w-3.5 h-3.5" />}
                                            </button>
                                        </div>
                                    )}

                                    {/* Certificate Tree Item */}
                                    {!preview && <div className="mt-2.5 pt-2.5 border-t border-[#E2E8F0]">
                                        {isCompleted ? (
                                            <Link
                                                href={route('learner.course.certificate', course.id)}
                                                className="w-full p-2.5 rounded-lg border border-[#10B981] bg-emerald-50 hover:bg-emerald-100 text-[#065F46] font-bold text-xs flex items-center justify-between transition-colors"
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <GraduationCapIcon className="h-4 w-4 shrink-0" />
                                                    <span className="truncate">{t('Certificate')}</span>
                                                </div>
                                                <span className="text-[10px] font-extrabold uppercase shrink-0">{t('View & Download 1-Page PDF →')}</span>
                                            </Link>
                                        ) : (
                                            <div className="w-full p-2.5 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] font-semibold text-xs flex items-center gap-2">
                                                <LockIcon className="h-4 w-4 shrink-0" />
                                                <span className="text-[11px] leading-tight">
                                                    {course.is_test_version
                                                        ? t('Certificate opens after testing')
                                                        : t('Finish every chapter and pass the Final Exam (100%) to unlock certificate')}
                                                </span>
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
                                            {forumView.lessonId && renderStepTabs('-mx-4 sm:-mx-5 -mt-4 sm:-mt-5 rounded-t-xl overflow-hidden')}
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
                                                            ? t('Completed')
                                                            : t('Mark Complete')}
                                                    </span>
                                                </button>
)}
                                            </div>
                                            {activeLessons.length > 0 && renderSubtopicPills()}
                                            {trial ? (
                                                <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-sm font-semibold text-[#64748B]">
                                                    {t(forumView.assignmentId ? 'Enroll to open this assignment.' : 'Enroll to read and join this discussion.')}
                                                </p>
                                            ) : forumView.assignmentId ? (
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
                                                title={t('Discussion Forum')}
                                            />
                                            )}
                                        </div>
                                    ) : (
                                    <div
                                        id="course-stage-top"
                                        className="scroll-mt-20 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden"
                                    >
                                        {renderStepTabs()}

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
                                                                    ? t('Click to mark incomplete')
                                                                    : t('Click to mark complete')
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
                                                                    ? t(selectedLesson ? 'Subtopic Completed' : 'Chapter Completed')
                                                                    : t('Mark Complete')}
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
                                                                    ? t('Subtopic Marked Complete!')
                                                                    : t('Chapter Marked Complete!')}
                                                            </p>
                                                            <p className="text-[11px] text-[#047857]">
                                                                {t('":title" has been ticked off.', { title: autoCompletedNotice.title })}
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
                                                                    ? t('Next Subtopic: :title', { title: nextLesson.title })
                                                                    : t('Next Chapter: :title', { title: nextModule.title })}
                                                            </span>
                                                            <span>→</span>
                                                        </button>
                                                    )}
                                                </div>
                                            )}

                                            {/* STEP 1: WATCH & MATERIALS */}
                                            {chapterStep === 'watch' && (
                                                <div id="course-media-stage" className="animate-fade-in scroll-mt-6 space-y-4">
                                                    {activeSafeUrl && (selectedLesson?.title || activeMediaTitle) && (
                                                        <h3 className="font-display font-bold text-base text-[#111827]">
                                                            {selectedLesson?.title || activeMediaTitle}
                                                        </h3>
                                                    )}
                                                    {activeSafeUrl ? (
                                                        <div className={`player-frame ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                        <VideoPlayer
                                                            key={`${activeSafeUrl}_${activeContentType}`}
                                                            module={activeModule}
                                                            mediaUrl={activeSafeUrl}
                                                            activeTitle={activeMediaTitle}
                                                            contentType={activeContentType}
                                                            popupQuiz={activeModuleQuizzes[0] || null}
                                                            checkpoints={selectedLesson?.checkpoints || []}
                                                            isKidTheme={isKssrCourse}
                                                            onEnded={handleVideoEnded}
                                                            endedText={t('Topic :number completed', { number: topicNumber })}
                                                            nextLabel={nextStepLabel('watch')}
                                                            onNext={() => goToNextStep('watch')}
                                                        />
                                                        </div>
                                                    ) : extraMaterials.length > 0 ? null : (
                                                        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-8 text-center space-y-2">
                                                            <BookOpenIcon className="w-10 h-10 text-gray-400 mx-auto" />
                                                            <h3 className="font-display font-bold text-base text-[#0F172A]">
                                                                {t('Lecture Notes & Content')}
                                                            </h3>
                                                            <p className="text-xs text-[#64748B] max-w-md mx-auto">
                                                                {t('No external media URL attached to this chapter. Proceed to the next step to continue learning.')}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {extraMaterials.map((m) => (
                                                        <div key={`extra_${m.id}_${m.safe}`} className={`player-frame space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                        {m.title && (
                                                            <h3 className="font-display font-bold text-base text-[#111827]">{m.title}</h3>
                                                        )}
                                                        {m.content_type !== 'assignment' ? (
                                                            <VideoPlayer
                                                                module={activeModule}
                                                                mediaUrl={m.safe}
                                                                activeTitle={m.title || `${activeModule?.title || t('Chapter')} · ${selectedLesson.title}`}
                                                                contentType={m.kind}
                                                                checkpoints={m.checkpoints || []}
                                                                isKidTheme={isKssrCourse}
                                                                onEnded={() => {}}
                                                            />
                                                        ) : trial ? (
                                                            <p className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-sm font-semibold text-[#64748B]">
                                                                {t('Enroll to open this assignment.')}
                                                            </p>
                                                        ) : (
                                                            <AssignmentPanel courseId={course.id} assignmentId={m.assignment.id} readOnly={preview} />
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
                                                            <span>{t('← Previous Chapter')}</span>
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

                                            {/* INTERACTIVE ACTIVITY: THE TOPIC'S OWN, THEN THE GENERAL MATHS TOOLS */}
                                            {chapterStep === 'interact' && hasInteractiveStep && (
                                                <div className="animate-fade-in space-y-4">
                                                    <div className={coursePreview ? 'pointer-events-none select-none' : ''}>
                                                    {hasOwnActivity && (
                                                        <TopicActivity
                                                            key={activeModule.id}
                                                            module={activeModule}
                                                            userId={preview ? null : currentUser?.id}
                                                            kids={isKssrCourse && typeof kssrYearLevel === 'number'}
                                                            modCeria={modCeria}
                                                            onSolved={() => finishStep('interact')}
                                                        />
                                                    )}
                                                    {hasOwnActivity && showMathTools && (
                                                        <h3 className="pt-6 pb-3 text-sm font-extrabold text-[#0F172A] font-display">{t('Extra practice')}</h3>
                                                    )}
                                                    {showMathTools && (
                                                        <MathPlayground
                                                            yearLevel={kssrYearLevel}
                                                            moduleIndex={activeIndex}
                                                            moduleTitle={activeModule?.title || ''}
                                                            allowedModes={activeModule?.interactive_modes}
                                                            onCompleteStep={() => goToNextStep('interact')}
                                                        />
                                                    )}
                                                    </div>

                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            disabled={!canGoBackFrom('interact')}
                                                            onClick={() => goToPreviousStep('interact')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>← {previousStepLabel('interact')}</span>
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
                                                <div className="animate-fade-in space-y-4">
                                                    <div className={`rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-6 space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-[11px] font-black uppercase tracking-wider bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] px-2.5 py-1 rounded-lg">
                                                                    <BookOpenIcon className={INLINE_ICON} />{t('ARTICLE & STUDY GUIDE')}
                                                                </span>
                                                                {activeArticleContent && (
                                                                    <span className="text-xs font-bold text-[#64748B]">
                                                                        {t('~:count min read', { count: Math.max(1, Math.ceil(activeArticleContent.split(/\s+/).length / 180)) })}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {!trial && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowNotesDrawer((v) => !v)}
                                                                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors inline-flex items-center gap-1.5 ${
                                                                    showNotesDrawer
                                                                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                                                        : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'
                                                                }`}
                                                            >
                                                                <PenLineIcon className="h-4 w-4" />
                                                                <span>{showNotesDrawer ? t('Hide Quick Notes') : t('Quick Study Notes')}</span>
                                                            </button>
                                                            )}
                                                        </div>

                                                        {/* Collapsible Quick Study Notes Drawer */}
                                                        {showNotesDrawer && (
                                                            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <h4 className="font-display font-extrabold text-sm text-[#0F172A]">
                                                                        {t('Quick Study Notes')}
                                                                    </h4>
                                                                    <div className="flex items-center gap-2">
                                                                        {autosaveStatus === 'saving' ? (
                                                                            <span className="text-xs text-amber-600 font-bold animate-pulse">
                                                                                {t('Saving...')}
                                                                            </span>
                                                                        ) : autosaveStatus === 'saved' ? (
                                                                            <span className="text-xs text-[#10B981] font-bold">
                                                                                {lastSavedTime ? t('✓ Autosaved to cloud at :time', { time: lastSavedTime }) : t('✓ Autosaved to cloud')}
                                                                            </span>
                                                                        ) : autosaveStatus === 'saved-local' ? (
                                                                            <span className="text-xs text-blue-600 font-bold">
                                                                                {t('✓ Saved locally')}
                                                                            </span>
                                                                        ) : null}
                                                                    </div>
                                                                </div>
                                                                <textarea
                                                                    rows={4}
                                                                    value={courseNotes}
                                                                    onChange={handleNotesChange}
                                                                    placeholder={t('Type your key takeaways here while reading the study guide...')}
                                                                    className="w-full p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-gray-400 focus:outline-none focus:border-[#2563EB] focus:bg-white"
                                                                />
                                                                <div className="flex items-center justify-between gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={saveNotesExplicit}
                                                                        disabled={isSavingNotes}
                                                                        className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-[#1E293B] text-white font-extrabold text-xs rounded-lg transition-colors disabled:opacity-50"
                                                                    >
                                                                        {isSavingNotes ? t('Saving...') : t('Save Notes Now')}
                                                                    </button>
                                                                    <span className="text-[11px] text-[#64748B]">
                                                                        {t('Debounced cloud autosave (800ms)')}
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
                                                                    {activeModule.description || t('Review the materials in Step 1 and record your key takeaways in Quick Study Notes.')}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Step Guide Bottom Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            disabled={!canGoBackFrom('guide')}
                                                            onClick={() => goToPreviousStep('guide')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>← {previousStepLabel('guide')}</span>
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

                                            {/* STEP 4 (OR STEP 3 IN CERT MODE): PRACTICE QUIZ & HYBRID PAPER SCAN */}
                                            {chapterStep === 'quiz' && (
                                                <div className="animate-fade-in space-y-4">
                                                    {/* Sub-Toggle for School Mode so Mini-Quiz and Paper Scan never stack vertically */}
                                                    {showPaperTab && (
                                                        <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                                                            <div className="grid grid-cols-2 gap-1.5 w-full sm:w-auto flex-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQuizSubTab('mini')}
                                                                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 ${
                                                                        quizSubTab === 'mini'
                                                                            ? 'bg-[#2563EB] text-white'
                                                                            : 'bg-white text-[#475569] border border-[#E2E8F0] hover:text-[#0F172A]'
                                                                    }`}
                                                                >
                                                                    <span><PenLineIcon className={INLINE_ICON} />{t('Mini-Quiz (:count questions)', { count: activeModuleQuizzes.length })}</span>
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setQuizSubTab('paper')}
                                                                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 ${
                                                                        quizSubTab === 'paper'
                                                                            ? 'bg-[#D97706] text-white'
                                                                            : 'bg-white text-[#475569] border border-[#E2E8F0] hover:text-[#0F172A]'
                                                                    }`}
                                                                >
                                                                    <span><CameraIcon className={INLINE_ICON} />{t('Paper Scan')}</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Sub-View A: Mini-Quiz Practice */}
                                                    {(!showPaperTab || quizSubTab === 'mini') && (
                                                        activeModuleQuizzes.length > 0 ? (
                                                            <div className={`rounded-xl p-4 sm:p-5 bg-[#F8FAFC] border border-[#E2E8F0] space-y-4 ${coursePreview ? 'pointer-events-none select-none' : ''}`}>
                                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                                                                    <div>
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="text-[10px] font-black uppercase tracking-wider bg-[#10B981] text-white px-2.5 py-0.5 rounded-md">
                                                                                {t('MINI-QUIZ PRACTICE')}
                                                                            </span>
                                                                            <span className="text-xs font-bold text-[#0F172A]">
                                                                                {t(activeModuleQuizzes.length === 1 ? ':count Question' : ':count Questions', { count: activeModuleQuizzes.length })}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-xs text-[#64748B] mt-1">
                                                                            {t('Formative self-check for :title. Select an answer for each question to test your understanding.', { title: activeModule?.title })}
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
                                                                                {t('Score: :correct / :total (:score%)', miniChecked)}
                                                                            </span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={resetMiniQuiz}
                                                                                className="text-xs font-bold text-[#475569] hover:text-[#0F172A] underline"
                                                                            >
                                                                                {t('↻ Try Again')}
                                                                            </button>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="space-y-3 max-h-[48vh] overflow-y-auto pr-1">
                                                                    {activeModuleQuizzes.map((mq, qIdx) => {
                                                                        const picked = miniAnswers[mq.id] || null;
                                                                        const isCorrect =
                                                                            miniChecked &&
                                                                            picked?.toLowerCase() === String(mq.correct_option || '').toLowerCase();

                                                                        const quizHeading = quizHeadingFor(mq, activeModuleQuizzes[qIdx - 1]);

                                                                        return (
                                                                            <Fragment key={mq.id}>
                                                                            {quizHeading && (
                                                                                <h4 className="pt-2 text-sm font-extrabold text-[#0F172A]">{quizHeading}</h4>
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
                                                                                        <span className="text-[#64748B] font-mono mr-1.5">{t('Q:number.', { number: qIdx + 1 })}</span>{' '}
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
                                                                                            {isCorrect ? t('✓ Correct') : t('✕ Review')}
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
                                                                            </Fragment>
                                                                        );
                                                                    })}
                                                                </div>

                                                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                                                    <span className="text-[11px] text-[#64748B]">
                                                                        {miniChecked
                                                                            ? t('Review the highlighted answers above, or click Retry to test again.')
                                                                            : t('Review the answers after submitting.')}
                                                                    </span>
                                                                    <div className="flex items-center gap-2">
                                                                        {miniChecked ? (
                                                                            <button
                                                                                type="button"
                                                                                onClick={resetMiniQuiz}
                                                                                className="px-4 py-2 bg-white border border-[#CBD5E1] hover:border-[#0F172A] text-[#0F172A] text-xs font-bold rounded-lg transition-colors"
                                                                            >
                                                                                {t('↻ Retry Quiz')}
                                                                            </button>
                                                                        ) : (
                                                                            <button
                                                                                type="button"
                                                                                disabled={!activeModuleQuizzes.every((mq) => miniAnswers[mq.id])}
                                                                                onClick={checkMiniQuiz}
                                                                                className="px-5 py-2 bg-[#10B981] hover:bg-emerald-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-extrabold rounded-lg transition-colors"
                                                                            >
                                                                                {t('Check Answers')}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 text-center space-y-1.5">
                                                                <p className="font-display font-extrabold text-sm text-[#0F172A]">
                                                                    {t('Ready to Complete Chapter :number', { number: activeIndex + 1 })}
                                                                </p>
                                                                <p className="text-xs text-[#64748B]">
                                                                    {t('No practice questions for this chapter. Mark this chapter as complete below and continue.')}
                                                                </p>
                                                            </div>
                                                        )
                                                    )}

                                                    {/* Sub-View B: Hybrid Paper Worksheet & Scan Upload (School Mode) */}
                                                    {showPaperTab && quizSubTab === 'paper' && (
                                                        <div className={coursePreview ? 'pointer-events-none select-none' : ''}>{renderHybridPaperCard()}</div>
                                                    )}

                                                    {/* Step Footer Progression Bar */}
                                                    <div className="pt-3 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            disabled={!canGoBackFrom('quiz')}
                                                            onClick={() => goToPreviousStep('quiz')}
                                                            className={BTN_SECONDARY}
                                                        >
                                                            <span>← {previousStepLabel('quiz')}</span>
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
                                            {t('No module selected. Choose a chapter from the curriculum on the left.')}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'learner-dashboard' && (
                    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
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
                    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'}`}>
                            {renderShowCourseMenuButton()}
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 w-full space-y-6">
                        <div>
                            <h2 className="font-display font-extrabold text-2xl text-[#0F172A]">
                                {t('Important Dates & Milestones')}
                            </h2>
                            <p className="text-xs text-[#64748B] mt-1">
                                {t('Self-paced timeline tracking your course enrollment, study progress, and assessment deadlines.')}
                            </p>
                        </div>

                        {/* Vertical Timeline */}
                        <div className="relative border-l-2 border-[#CBD5E1] ml-4 pl-6 space-y-8 my-6">
                            {/* Milestone 1: Enrollment Date */}
                            <div className="relative">
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#2563EB] border-2 border-white" />
                                <div>
                                    <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                        {t('Enrollment Confirmed')}
                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {formatDate(enrollment?.created_at)}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('Enrollment confirmed in CoPED PULSE. Self-paced course window activated.')}
                                    </p>
                                </div>
                            </div>

                            {/* Milestone 2: Today Badge */}
                            <div className="relative">
                                <span className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#F59E0B] border-2 border-white" />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                            {t('Current Date')}
                                        </span>
                                        <span className="bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[10px] font-extrabold px-2 py-0.5 rounded">
                                            {t('Today')}
                                        </span>
                                    </div>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {new Date().toLocaleDateString(t.isMalay ? 'ms-MY' : 'en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('Active study session. Current progress: :percent% completed.', { percent: progressPct })}
                                    </p>
                                </div>
                            </div>

                            {/* Instructor deadlines */}
                            {courseDates.map((item) => {
                                const { day, daysLeft, label, badgeClass } = describeCourseDate(item.due_on);
                                return (
                                    <div key={`course-date-${item.id}`} className="relative">
                                        <span
                                            className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                                                daysLeft < 0 ? 'bg-gray-400' : 'bg-[#10B981]'
                                            }`}
                                        />
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                                                    {t('Deadline')}
                                                </span>
                                                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${badgeClass}`}>{t(label)}</span>
                                            </div>
                                            <h3 className="font-display font-bold text-base text-[#0F172A]">{item.title}</h3>
                                            <p className="text-xs font-semibold text-[#475569] mt-0.5">{formatDate(day)}</p>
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
                                        {t('Grading Gate')}
                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {t('Final Assessment (100% Mastery Required)')}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {isCompleted
                                            ? t('Passed with 100% score. Requirement fulfilled.')
                                            : finalUnlocked
                                            ? t('Ready. You can take the assessment now.')
                                            : course.is_test_version
                                            ? t('Opens after testing.')
                                            : t('Locked. Finish every chapter to open it.')}
                                    </p>
                                    {!isCompleted && finalUnlocked && assessments.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('assessment')}
                                            className="mt-2 text-xs font-bold text-[#2563EB] underline hover:text-[#1D4ED8]"
                                        >
                                            {t('Go to Final Assessment →')}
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
                                        {t('Certificate Unlocked')}
                                    </span>
                                    <h3 className="font-display font-bold text-base text-[#0F172A]">
                                        {t('Verified Record')}
                                    </h3>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {isCompleted
                                            ? t('Verified record unlocked on :date.', { date: formatDate(enrollment?.completed_at) })
                                            : course.is_test_version
                                            ? t('Opens after testing.')
                                            : t('Complete all modules and pass the Final Assessment to unlock your record.')}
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
                    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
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
                                        {t('Final Assessment Mastery')}
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {course.is_test_version
                                            ? t('This part opens after testing.')
                                            : t('Answer all questions correctly (100% mastery) to unlock your verified certificate.')}
                                    </p>
                                </div>
                                <div className="shrink-0">
                                    {isCompleted ? (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#ECFDF5] border border-[#10B981] text-[#047857]">
                                            {t('✓ Passed 100% · Certificate Unlocked')}
                                        </span>
                                    ) : hasSubmittedQuiz ? (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#FEF2F2] border border-[#EF4444] text-[#B91C1C]">
                                            {t('Needs Review · :correct / :total Correct', { correct: correctCount, total: totalQuestions })}
                                        </span>
                                    ) : !finalUnlocked ? (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]">
                                            <LockIcon className={INLINE_ICON} />{t('Locked')}
                                        </span>
                                    ) : (
                                        <span className="px-3 py-1 rounded-lg text-xs font-black bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                                            {t('Pending Attempt (:total Questions)', { total: totalQuestions })}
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
                                            {t('Final Assessment')}
                                        </h3>
                                        <span className="bg-[#2563EB] text-white text-[11px] font-black px-2.5 py-0.5 rounded-md">
                                            {t('100% Mastery')}
                                        </span>
                                        <span className="text-xs text-[#64748B] font-semibold">
                                            {t(assessments.length === 1 ? ':count question · 1 question at a time' : ':count questions · 1 question at a time', { count: assessments.length })}
                                        </span>
                                    </div>
                                    {finalUnlocked && assessments.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label={t('Assessment question stepper')}>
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
                                                        <span>{t('Q:number', { number: idx + 1 })}</span>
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
                                {finalUnlocked && (answeredCount > 0 || hasSubmittedQuiz) && (
                                    <button
                                        type="button"
                                        onClick={handleRestartQuiz}
                                        className="px-3.5 py-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-extrabold transition-colors shrink-0"
                                    >
                                        {t('↻ Restart Quiz')}
                                    </button>
                                )}
                            </div>

                            <div className="p-5 sm:p-6">
                                {!q ? (
                                    <div className="py-12 text-center border border-dashed border-[#CBD5E1] rounded-xl">
                                        <ClipboardCheckIcon className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                                        <p className="text-sm text-[#64748B] font-medium">
                                            {t('No assessment questions available for this course yet.')}
                                        </p>
                                    </div>
                                ) : !finalUnlocked ? (
                                    renderLockedFinalNotice()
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
                                                    <legend className="sr-only">{t('Question :number', { number: qIndex + 1 })}</legend>
                                                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3">
                                                        <div className="flex items-start gap-3">
                                                            <span className="text-xs font-black text-white bg-[#2563EB] px-2.5 py-1 rounded-lg shrink-0 mt-0.5">
                                                                {t('Q:number of :total', { number: qIndex + 1, total: assessments.length })}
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
                                                                {isCorrect ? t('✓ Correct') : t('✗ Incorrect - Review this topic and try again')}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="space-y-2.5 pt-2">
                                                        {['a', 'b', 'c', 'd'].map((key) => {
                                                            const isChecked = activeAnswers[q.id] === key;
                                                            const isSubmittedChoice = results?.submitted && results.submitted[q.id] === key;
                                                            const is100PctPassed = isCompleted || (results?.passed === true);
                                                            const isActualCorrectAnswer = is100PctPassed && results?.correct_options && results.correct_options[q.id] === key;

                                                            let optionClass = 'border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#CBD5E1]';
                                                            let badge = null;

                                                            if (hasResult) {
                                                                if (isSubmittedChoice) {
                                                                    if (isCorrect) {
                                                                        optionClass = 'border border-[#10B981] bg-[#ECFDF5] text-[#047857] font-bold';
                                                                        badge = (
                                                                            <span className="text-xs font-extrabold text-[#047857] shrink-0">
                                                                                {t('✓ Correct Answer')}
                                                                            </span>
                                                                        );
                                                                    } else {
                                                                        optionClass = 'border border-[#EF4444] bg-[#FEF2F2] text-[#B91C1C] font-bold';
                                                                        badge = (
                                                                            <span className="text-xs font-extrabold text-[#B91C1C] shrink-0">
                                                                                {t('✗ Your Answer - Incorrect')}
                                                                            </span>
                                                                        );
                                                                    }
                                                                } else if (isActualCorrectAnswer) {
                                                                    optionClass = 'border border-[#10B981] bg-[#ECFDF5] text-[#047857] font-bold';
                                                                    badge = (
                                                                        <span className="text-xs font-extrabold text-[#047857] shrink-0">
                                                                            {t('✓ Correct Answer')}
                                                                        </span>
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
                                                                <LightbulbIcon className="h-4 w-4 shrink-0 mt-0.5" />
                                                                <span>
                                                                    <span className="font-extrabold">{t('Review Hint:')} </span>
                                                                    {t('Review Chapter :number: ":title" to master this concept before retrying.', { number: hintIdx, title: hintMod?.title || t('Course Material') })}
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
                                                <span>{t('← Previous Question')}</span>
                                            </button>

                                            <div className="text-center text-xs font-extrabold text-[#0F172A] px-3 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                                                {t('Answered :done of :total', { done: answeredCount, total: assessments.length })}
                                            </div>

                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                                {qIndex < assessments.length - 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => goToQuestion(qIndex + 1)}
                                                        className={BTN_PRIMARY}
                                                    >
                                                        <span>{t('Next Question →')}</span>
                                                    </button>
                                                )}

                                                {isCompleted && (
                                                    <Link
                                                        href={route('learner.course.certificate', course.id)}
                                                        className="w-full sm:w-auto min-h-[40px] inline-flex items-center justify-center gap-2 bg-[#0F172A] hover:bg-[#10B981] text-white font-extrabold text-xs sm:text-sm px-5 py-2 rounded-lg transition-colors"
                                                    >
                                                        <span><GraduationCapIcon className={INLINE_ICON} />{t('View & Download Certificate PDF →')}</span>
                                                    </Link>
                                                )}
                                                {canSubmitQuiz && (qIndex === assessments.length - 1 || allAnswered) && (
                                                    <button
                                                        type="submit"
                                                        disabled={form.processing || !allAnswered}
                                                        title={!allAnswered ? t('Answer all questions before submitting') : t('Submit Final Assessment')}
                                                        className={BTN_SUCCESS}
                                                    >
                                                        <span>
                                                            {form.processing ? t('Submitting...') : t('Submit Final Assessment ✓')}
                                                        </span>
                                                    </button>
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
                    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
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
                                        {t('Course Study Notes')}
                                    </h2>
                                    <p className="text-xs text-[#64748B] mt-0.5">
                                        {t('Personal scratchpad saved locally in your browser and synced to your account.')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {autosaveStatus === 'saving' ? (
                                        <span className="text-xs text-amber-600 font-bold animate-pulse">
                                            {t('Saving...')}
                                        </span>
                                    ) : autosaveStatus === 'saved' ? (
                                        <span className="text-xs text-[#10B981] font-bold">
                                            {lastSavedTime ? t('✓ Autosaved to cloud at :time', { time: lastSavedTime }) : t('✓ Autosaved to cloud')}
                                        </span>
                                    ) : autosaveStatus === 'saved-local' ? (
                                        <span className="text-xs text-blue-600 font-bold">
                                            {t('✓ Saved locally')}
                                        </span>
                                    ) : null}
                                </div>
                            </div>

                            <textarea
                                rows={10}
                                value={courseNotes}
                                onChange={handleNotesChange}
                                placeholder={t('Type your full study notes, lecture takeaways, and questions here...')}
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
                                        {isSavingNotes ? t('Saving...') : t('Save Notes Now')}
                                    </button>
                                    <span className="text-xs text-[#64748B]">
                                        {t('Debounced cloud autosave (800ms)')}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        ask({
                                            title: t('Clear all notes?'),
                                            message: t('All your study notes for this course will be removed. This cannot be undone.'),
                                            confirmLabel: t('Clear notes'),
                                            onConfirm: () => {
                                                setCourseNotes('');
                                                localStorage.removeItem(`coped_notes_${course.id}`);
                                            },
                                        });
                                    }}
                                    className="text-xs text-red-600 hover:underline font-bold"
                                >
                                    {t('Clear Notes')}
                                </button>
                            </div>
                        </div>
                        </div>
                    </div>
                )}

                {/* Tab 5: Chat with Instructor & Course Group */}
                {activeTab === 'chat' && (
                    <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <aside id="course-curriculum-sidebar" className={desktopSidebarOpen ? 'lg:col-span-3' : 'lg:hidden'}>
                            {renderSectionNavigation()}
                        </aside>
                        <div className={`w-full ${desktopSidebarOpen ? 'lg:col-span-9' : 'lg:col-span-12'} space-y-5`}>
                        {renderShowCourseMenuButton()}
                        {/* Course Discussion Header */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="font-display font-extrabold text-xl text-[#0F172A]">
                                    {t('Chat with Instructor')}
                                </h2>
                                <p className="text-xs text-[#64748B] mt-0.5">
                                    {t('Ask questions directly to your instructor or collaborate with classmates in the course group chat.')}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] text-xs font-bold">
                                    <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse-dot"></span>
                                    {t('Active Discussion')}
                                </span>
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
                                    <MessageCircleIcon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{t('Instructor Q&A')}</span>
                                </div>
                                <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                    chatMode === 'direct' ? 'bg-blue-700 text-blue-100' : 'bg-blue-50 text-blue-700'
                                }`}>
                                    {t('Private')}
                                </span>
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
                                    <MegaphoneIcon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{t('Class Group')}</span>
                                </div>
                                <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                                    chatMode === 'group' ? 'bg-blue-700 text-blue-100' : 'bg-gray-100 text-gray-700'
                                }`}>
                                    {t('All Students')}
                                </span>
                            </button>
                        </div>

                        {/* Chat Feed Card */}
                        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
                            {/* Feed Header */}
                            <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-3">
                                    <span className="w-9 h-9 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-sm font-bold shrink-0">
                                        {chatMode === 'direct' ? <PresentationIcon className="h-4 w-4" /> : <MegaphoneIcon className="h-4 w-4" />}
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-extrabold text-[#0F172A]">
                                            {chatMode === 'direct'
                                                ? t('Direct Message with :name', { name: course.instructor?.name || t('Instructor') })
                                                : t('Course Class Group Chat')}
                                        </h3>
                                        <p className="text-xs text-[#64748B]">
                                            {chatMode === 'direct'
                                                ? t('Private 1-on-1 discussion between you and your instructor.')
                                                : t('Classroom broadcast thread visible to all students and instructors.')}
                                        </p>
                                    </div>
                                </div>
                                <span className="text-[10px] font-bold text-[#64748B] bg-white border border-[#E2E8F0] px-2.5 py-1 rounded-lg self-start sm:self-auto">
                                    {t(':count Messages', { count: activeChatMessages.length })}
                                </span>
                            </div>

                            {/* Scrollable Message History */}
                            <div ref={chatContainerRef} className="p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#F8FAFC] min-h-[380px] max-h-[460px]">
                                {activeChatMessages.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                                        <MessageCircleIcon className="h-8 w-8 text-[#94A3B8]" />
                                        <h4 className="text-sm font-bold text-[#334155]">
                                            {t('No messages here yet.')}
                                        </h4>
                                        <p className="text-xs text-[#64748B] max-w-sm">
                                            {chatMode === 'direct'
                                                ? t('Have a question about a module or quiz? Send a message directly to your lecturer.')
                                                : t('Say hello to your fellow classmates and start the discussion!')}
                                        </p>
                                    </div>
                                ) : (
                                    activeChatMessages.map((msg) => {
                                        const isMine = msg.sender_id === currentUser?.id;
                                        const isStaff = msg.sender?.role === 'staff' || msg.sender?.role === 'coordinator';
                                        const cleanBody = msg.body || '';

                                        return (
                                            <div
                                                key={msg.id}
                                                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                            >
                                                <div className="flex items-center gap-1.5 mb-1 px-1">
                                                    <span className="text-[11px] font-extrabold text-[#334155]">
                                                        {isMine ? t('You') : msg.sender?.name || t('User')}
                                                    </span>
                                                    {isStaff && (
                                                        <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-purple-100 text-purple-800 border border-purple-200">
                                                            {t('Lecturer')}
                                                        </span>
                                                    )}
                                                    <span className="text-[10px] text-[#94A3B8]">
                                                        {timeAgo(msg.created_at, t)}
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
                                                ? t('Ask a question to :name (Press Enter to send)...', { name: course.instructor?.name || t('your lecturer') })
                                                : t('Write a message to the class (Press Enter to send)...')
                                        }
                                        className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] focus:outline-none resize-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim() || isSending}
                                    className="px-4 py-2.5 bg-[#2563EB] text-white text-xs font-extrabold rounded-xl hover:bg-[#1D4ED8] transition-colors disabled:opacity-40 shrink-0 h-[46px] flex items-center gap-1.5"
                                >
                                    <span>{isSending ? t('Sending...') : t('Send Message')}</span>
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
