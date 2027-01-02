import { COURSE_BADGES } from '@/Utils/courseBadges';
import { Head, Link, useForm, router, usePage } from '@inertiajs/react';
import OfficePreview from '@/Components/flat/OfficePreview';
import CourseDatesPanel from './Partials/CourseDatesPanel';
import { useState, useMemo, useEffect, useRef } from 'react';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import { useT, usePreferences } from '@/i18n/Preferences';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import ModuleCard from './Partials/ModuleCard';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import {
    ClipboardCheckIcon,
    CreditCardIcon,
    DicesIcon,
    EyeIcon,
    FileTextIcon,
    FilmIcon,
    GamepadIcon,
    GiftIcon,
    GraduationCapIcon,
    MagnifyingGlassIcon,
    MegaphoneIcon,
    MessageCircleIcon,
    PenLineIcon,
} from '@/Components/flat/icons';
import {
    formatEmbedUrl,
    getYouTubeId,
    isPdfFile,
    getOfficeFileKind,
    isVideoFile,
    isVideoUrl,
    safeUrl,
} from '@/Utils/mediaUtils';
import { isModCeria } from '@/Utils/courseGroups';
import { focusField } from '@/Utils/focusField';
import { fileTooLargeMessage, formatMegabytes } from '@/Utils/uploadLimit';
import CourseLogoBadge, { LOGO_CONFIG, COURSE_THEME_COLORS, RANDOM_THEME_KEYS } from '@/Components/flat/CourseLogoBadge';
import { scrollBehavior } from '@/Utils/motion';

const timeAgo = (dateStr, t, lang) => {
    if (!dateStr) return t('studio.time.never');
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return t('studio.time.justNow');
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return t('studio.time.minAgo', { n: diffMin });
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return t('studio.time.hourAgo', { n: diffHours });
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) return t('studio.time.dayAgo', { n: diffDays });
    return date.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function Edit({
    course,
    initialMode = 'editor',
    enrolledCount = 0,
    moduleCompletions = {},
    instructors = [],
    isCoordinator = false,
    chatMessages = [],
    reviews = [],
    courseDates = [],
}) {
    const t = useT();
    const { lang } = usePreferences();
    const { flash, maxUploadBytes } = usePage().props;
    const modules = course.modules || [];
    const enrollments = course.enrollments || [];
    const instructor = course.instructor;
    const assessments = course.assessments || [];
    const finalAssessments = assessments.filter((q) => !q.module_id);

    // Workspace Mode: 'editor' (Curriculum & Studio Editor) | 'preview' (Learner Preview Mode)
    const [mode, setMode] = useState(initialMode);

    // Course workspace tabs
    const { url: pageUrl } = usePage();
    const [courseTab, setCourseTab] = useState(() => {
        const requested = new URLSearchParams(pageUrl.split('?')[1] || '').get('tab');

        return ['curriculum', 'settings', 'participants', 'grades', 'dates', 'chat', 'reviews'].includes(requested)
            ? requested
            : 'curriculum';
    });

    // Chat State
    const [messages, setMessages] = useState(chatMessages || []);
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [chatSearch, setChatSearch] = useState('');
    const [newMessage, setNewMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const chatContainerRef = useRef(null);
    const prevLastMessageIdRef = useRef(null);
    const prevThreadKeyRef = useRef(null);
    const prevCourseTabRef = useRef(null);

    // Mobile Responsive Viewport States
    const [mobileIndexOpen, setMobileIndexOpen] = useState(false);
    const [expandedCourseIndexModuleId, setExpandedCourseIndexModuleId] = useState(modules[0]?.id ?? null);
    const [mobileChatView, setMobileChatView] = useState('list'); // 'list' | 'thread'

    // Participants and Grades are opened from the dashboard's course menu, so they have no tab on this page.
    const focusedPeopleTab = typeof window !== 'undefined'
        && ['participants', 'grades'].includes(new URLSearchParams(window.location.search).get('tab'));

    // Dashboard links open the course with an explicit tab; My Courses links have none, so remember where we came from.
    const [cameFromDashboard] = useState(() =>
        ['settings', 'participants', 'grades'].includes(new URLSearchParams(pageUrl.split('?')[1] || '').get('tab'))
    );

    // Read ?tab=... query parameter from URL on load
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        if (tabParam && ['curriculum', 'settings', 'participants', 'grades', 'dates', 'chat', 'reviews'].includes(tabParam)) {
            setCourseTab(tabParam);
        }
    }, []);

    // Silent mark-read fetch when chat tab is active
    useEffect(() => {
        if (courseTab === 'chat') {
            fetch(route('courses.chat.mark-read', course.id), {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                },
            }).catch(() => {});
        }
    }, [courseTab, course.id]);

    useEffect(() => {
        if (chatMessages) {
            setMessages(chatMessages);
        }
    }, [chatMessages]);

    useEffect(() => {
        if (courseTab !== 'chat') return;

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
                // ignore
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [courseTab, course.id]);

    const handleSendMessage = (e) => {
        e?.preventDefault();
        if (!newMessage.trim() || isSending) return;

        const bodyText = newMessage.trim();
        setIsSending(true);
        router.post(route('courses.chat.messages.store', course.id), {
            body: bodyText,
            recipient_id: selectedStudentId,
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

    const enrolledStudents = useMemo(() => {
        return (enrollments || []).map((e) => {
            const user = e.user || {};
            const progress = Math.min(100, Math.max(0, Math.round(Number(e.progress ?? 0))));
            return {
                id: user.id || e.user_id,
                name: user.name || t('studio.enrolledStudent'),
                email: user.email || t('studio.na'),
                role: user.role || 'learner',
                progress,
                isCertified: Boolean(e.completed_at),
            };
        });
    }, [enrollments, t]);

    const filteredChatStudents = useMemo(() => {
        if (!chatSearch.trim()) return enrolledStudents;
        const q = chatSearch.toLowerCase();
        return enrolledStudents.filter(
            (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q)
        );
    }, [enrolledStudents, chatSearch]);

    const groupMessages = useMemo(() => {
        return (messages || []).filter((m) => m.recipient_id === null);
    }, [messages]);

    const lastGroupMessage = groupMessages[groupMessages.length - 1];

    const getStudentDMs = (studentId) => {
        const sId = Number(studentId);
        return (messages || []).filter(
            (m) => m.recipient_id !== null && (Number(m.sender_id) === sId || Number(m.recipient_id) === sId)
        );
    };

    const activeThreadMessages = useMemo(() => {
        if (selectedStudentId === null) {
            return (messages || []).filter((m) => m.recipient_id === null);
        }
        const sId = Number(selectedStudentId);
        return (messages || []).filter(
            (m) => m.recipient_id !== null && (Number(m.sender_id) === sId || Number(m.recipient_id) === sId)
        );
    }, [messages, selectedStudentId]);

    const selectedStudent = useMemo(() => {
        if (selectedStudentId === null) return null;
        return enrolledStudents.find((s) => Number(s.id) === Number(selectedStudentId)) || null;
    }, [enrolledStudents, selectedStudentId]);

    useEffect(() => {
        if (courseTab !== 'chat') {
            prevCourseTabRef.current = courseTab;
            return;
        }

        const isTabJustSwitched = prevCourseTabRef.current !== 'chat';
        const isThreadSwitched = prevThreadKeyRef.current !== selectedStudentId;
        prevCourseTabRef.current = courseTab;
        prevThreadKeyRef.current = selectedStudentId;

        const lastMsg = activeThreadMessages[activeThreadMessages.length - 1];
        const lastMsgId = lastMsg?.id;
        const hasNewMessage = lastMsgId && lastMsgId !== prevLastMessageIdRef.current;
        prevLastMessageIdRef.current = lastMsgId;

        if (isTabJustSwitched || isThreadSwitched || hasNewMessage) {
            if (chatContainerRef.current) {
                chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
            }
        }
    }, [courseTab, selectedStudentId, activeThreadMessages]);

    // Edit Mode Toggle: true (interactive builder) | false (read-only canvas)
    const [editMode, setEditMode] = useState(true);
    const [previewMaterial, setPreviewMaterial] = useState(null);
    const [previewChapter, setPreviewChapter] = useState(null);
    const [coverFit, setCoverFit] = useState({
        zoom: Number(course.cover_zoom) || 1,
        x: course.cover_x ?? 50,
        y: course.cover_y ?? 50,
    });
    const [showCoverEditor, setShowCoverEditor] = useState(false);
    const [coverDraft, setCoverDraft] = useState({ zoom: 1, x: 50, y: 50 });
    const coverDrag = useRef(null);
    const isPresetCover = (course.cover_image_url || '').startsWith('/images/course-headers/');
    const [ask, confirmDialog] = useConfirmDialog();

    const deleteAllFinalQuestions = () => {
        ask({
            title: t('studio.deleteAllFinalTitle'),
            message: t('studio.deleteAllFinalMsg'),
            confirmLabel: t('studio.deleteAll'),
            onConfirm: () => router.delete(route('staff.courses.assessments.destroy-all', course.id), { preserveScroll: true }),
        });
    };

    // Settings sub-tab: 'identity' | 'pricing' | 'cert'
    const [settingsTab, setSettingsTab] = useState('identity');

    // 4-Tile Activity/Resource Modal
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [activityModalModule, setActivityModalModule] = useState(null);

    // Participants filter state
    const [participantSearch, setParticipantSearch] = useState('');
    const [letterFilter, setLetterFilter] = useState('ALL');

    // Reassign lecturer modal state
    const [showReassignModal, setShowReassignModal] = useState(false);
    const [selectedReassignInstructorId, setSelectedReassignInstructorId] = useState(course.instructor_id || '');
    const [isReassigning, setIsReassigning] = useState(false);

    const handleReassign = (e) => {
        e.preventDefault();
        if (!selectedReassignInstructorId) return;
        setIsReassigning(true);
        router.post(route('staff.courses.assign-instructor', course.id), {
            instructor_id: selectedReassignInstructorId,
        }, {
            preserveScroll: true,
            onFinish: () => {
                setIsReassigning(false);
                setShowReassignModal(false);
            },
        });
    };

    // Active module in preview mode
    const [activeModuleId, setActiveModuleId] = useState(modules[0]?.id ?? null);
    const [selectedMediaUrl, setSelectedMediaUrl] = useState(null);
    const [selectedMediaTitle, setSelectedMediaTitle] = useState(null);

    const activeIndex = Math.max(0, modules.findIndex((m) => m.id === activeModuleId));
    const activeModule = modules[activeIndex] || modules[0] || null;
    const prevModule = activeIndex > 0 ? modules[activeIndex - 1] : null;
    const nextModule = activeIndex < modules.length - 1 ? modules[activeIndex + 1] : null;

    // Expand transcript drawer in preview
    const [showTranscript, setShowTranscript] = useState(false);

    // Course Details form
    const { data, setData, put, processing, errors } = useForm({
        title: course.title || '',
        description: course.description || '',
        status: course.status || 'draft',
        course_mode:
            course.course_mode ||
            (course.title?.includes('KSSR') || course.academic_year?.includes('KSSR') ? 'school' : 'certification'),
        mod_ceria: course.mod_ceria ?? null,
        free_modules: course.free_modules ?? null,
        academic_year: course.academic_year || '2026 / 2027',
        badge: course.badge || '',
        category_logo: course.category_logo || 'general',
        billing_type: course.billing_type || 'free',
        price: course.price ? String(course.price) : '0.00',
        cert_title: course.cert_title || '',
        cert_url: course.cert_url || '',
        instructor_id: course.instructor_id || '',
    });
    const modCeriaOn = isModCeria(data);
    const bundleUploadForm = useForm({ bundle_file: null });
    const bundleFileInputRef = useRef(null);

    const pickRandomColor = () => {
        const others = RANDOM_THEME_KEYS.filter((k) => k !== data.category_logo);
        const next = others[Math.floor(Math.random() * others.length)] || RANDOM_THEME_KEYS[0];
        setData('category_logo', next);
        router.put(route('staff.courses.cover.update', course.id), { category_logo: next }, { preserveScroll: true });
    };

    const submitCourse = (e) => {
        e.preventDefault();
        put(route('staff.courses.update', course), {
            preserveScroll: true,
            // Open the tab with the problem, so a failed save is never silent.
            onError: (failed) => {
                setSettingsTab(
                    failed.title ? 'identity' : failed.cert_title || failed.cert_url ? 'cert' : failed.billing_type || failed.price || failed.free_modules ? 'pricing' : 'identity'
                );
                requestAnimationFrame(() => focusField(failed.title ? 'title' : Object.keys(failed)[0]));
            },
        });
    };

    const submitBundleUpload = (e) => {
        e.preventDefault();
        bundleUploadForm.post(route('staff.courses.bundle.upload', course.id), {
            preserveScroll: true,
            onSuccess: () => {
                bundleUploadForm.reset();
                if (bundleFileInputRef.current) {
                    bundleFileInputRef.current.value = '';
                }
            },
        });
    };

    const removeBundle = () => {
        if (!window.confirm(t('studio.removeTextbookConfirm'))) {
            return;
        }
        router.delete(route('staff.courses.bundle.remove', course.id), { preserveScroll: true });
    };

    const addModule = (kind = 'link') => {
        const isForum = kind === 'forum';
        router.post(route('staff.courses.modules.store', course.id), {
            title: isForum ? t('studio.discussionForum') : t('studio.untitledTopic'),
            content_type: isForum ? 'forum' : 'link',
        });
    };

    const handleQuickRename = (targetModule, newTitle) => {
        if (!newTitle.trim()) return;
        router.put(
            route('staff.courses.modules.update', [course.id, targetModule.id]),
            {
                title: newTitle.trim(),
                description: targetModule.description || '',
                duration_minutes: targetModule.duration != null ? Math.round(targetModule.duration / 60) : null,
                content_type: targetModule.content_type || 'link',
                media_url: targetModule.media_url || null,
            },
            {
                preserveScroll: true,
                preserveState: true,
            }
        );
    };

    const openAddActivityModal = (targetModule) => {
        setActivityModalModule(targetModule);
        setShowActivityModal(true);
    };

    const handleSelectModule = (modId) => {
        setActiveModuleId(modId);
        setSelectedMediaUrl(null);
        setSelectedMediaTitle(null);
    };

    const activeSafeUrl = selectedMediaUrl
        ? safeUrl(selectedMediaUrl)
        : safeUrl(activeModule?.media_url) || safeUrl((activeModule?.lessons || []).find((l) => l.content_url)?.content_url);
    const activeEmbedUrl = formatEmbedUrl(activeSafeUrl);
    const isVideo = isVideoUrl(activeSafeUrl);

    // Compute participants list with instructor at top (Safeguard #2)
    const allParticipants = useMemo(() => {
        const list = [];
        if (instructor) {
            list.push({
                id: `instructor-${instructor.id}`,
                name: instructor.name || t('studio.courseInstructor'),
                email: instructor.email || t('studio.na'),
                role: 'Instructor',
                progress: 100,
                lastAccess: t('studio.live'),
                status: 'Active',
                isInstructor: true,
            });
        }
        (enrollments || []).forEach((e) => {
            const user = e.user || {};
            list.push({
                id: `learner-${e.id}`,
                userId: user.id || e.user_id,
                name: user.name || t('studio.enrolledStudent'),
                email: user.email || t('studio.na'),
                role: 'Learner',
                progress: Math.min(100, Math.max(0, Math.round(Number(e.progress ?? 0)))),
                lastAccess: timeAgo(e.updated_at || e.created_at, t, lang),
                status: e.completed_at ? 'Certified' : 'Active',
                completedAt: e.completed_at,
                isInstructor: false,
            });
        });
        return list;
    }, [instructor, enrollments, t, lang]);

    // Filter participants by search and alphabet
    const filteredParticipants = useMemo(() => {
        return allParticipants.filter((p) => {
            const q = participantSearch.trim().toLowerCase();
            const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q);
            if (!matchesSearch) return false;

            if (letterFilter === 'ALL') return true;
            return p.name.trim().toUpperCase().startsWith(letterFilter);
        });
    }, [allParticipants, participantSearch, letterFilter]);

    // Compute Grade Matrix records
    const gradeLearners = useMemo(() => {
        return (enrollments || []).map((e) => {
            const user = e.user || {};
            const uid = user.id || e.user_id;
            const comps = moduleCompletions[uid] || [];
            const completedModIds = new Set(comps.map((c) => c.module_id));

            return {
                id: e.id,
                userId: uid,
                name: user.name || t('studio.enrolledStudent'),
                email: user.email || t('studio.na'),
                progress: Math.min(100, Math.max(0, Math.round(Number(e.progress ?? 0)))),
                completedModIds,
                completedAt: e.completed_at,
            };
        });
    }, [enrollments, moduleCompletions]);

    const certifiedCount = gradeLearners.filter((g) => Boolean(g.completedAt)).length;
    const avgProgress = gradeLearners.length > 0
        ? Math.round(gradeLearners.reduce((sum, g) => sum + g.progress, 0) / gradeLearners.length)
        : 0;

    return (
        <StaffLayout>
            {confirmDialog}
            <Head title={`${course.title} · ${t('studio.courseManagement')}`} />

            <div className="mb-6 space-y-4">
                <CourseBackLink
                    href={cameFromDashboard ? route('dashboard') : route('staff.courses.index')}
                    label={cameFromDashboard ? t('studio.backDashboard') : t('studio.backMyCourses')}
                />

                {/* Course Header */}
                <div className="overflow-hidden rounded-lg border-2 border-[#E5E7EB] bg-white">
                    <div
                        className="p-4 sm:p-5"
                        style={{ backgroundColor: `${COURSE_THEME_COLORS.find((c) => c.key === data.category_logo)?.hex || '#111827'}99` }}
                    >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex min-w-0 flex-1 items-start gap-3">
                                <CourseLogoBadge
                                    category={data.category_logo || 'general'}
                                    size="tile"
                                    courseId={course.id}
                                    coverImage={course.cover_image_url}
                                    coverZoom={course.cover_zoom}
                                    coverX={course.cover_x}
                                    coverY={course.cover_y}
                                    className="hidden !h-28 !w-28 !shrink-0 !rounded-lg !border-0 !p-0 md:flex"
                                />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h1 className="break-words font-display text-xl font-extrabold leading-snug text-[#111827] sm:text-2xl">
                                            {course.title}
                                        </h1>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[11px] font-bold text-[#374151]">
                                            {course.instructor?.name
                                                ? t('studio.instructedBy', { name: course.instructor.name })
                                                : t('studio.instructedByFaculty')}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                            course.status === 'published'
                                                ? 'border-[#10B981] bg-[#ECFDF5] text-[#065F46]'
                                                : 'border-[#D1D5DB] bg-[#F3F4F6] text-gray-700'
                                        }`}>
                                            {course.status === 'published' ? t('studio.published') : t('studio.draft')}
                                        </span>
                                        <span className="inline-flex items-center rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                                            {data.academic_year || '2026 / 2027'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                        {/* Right Controls */}
                        <div className="flex shrink-0 flex-col items-start gap-2">
                            {course.status === 'draft' && (
                                <button
                                    type="button"
                                    onClick={() => router.post(route('staff.courses.deploy', course.id), {}, { preserveScroll: true })}
                                    className="shrink-0 rounded-md bg-[#10B981] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                                >
                                    {t('studio.publishCourse')}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={() => setMode(mode === 'editor' ? 'preview' : 'editor')}
                                className={`shrink-0 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${
                                    mode === 'preview'
                                        ? 'bg-[#111827] text-white border-[#111827]'
                                        : 'bg-white text-gray-700 border-[#D1D5DB] hover:bg-[#F3F4F6]'
                                }`}
                            >
                                {mode === 'preview' ? t('studio.exitPreview') : t('studio.switchLearner')}
                            </button>

                            {mode === 'editor' && (
                                <div className="flex shrink-0 items-center justify-between gap-3 rounded-md border border-[#D1D5DB] bg-[#F8FAFC] px-3 py-1.5">
                                    <span className="text-xs font-semibold text-[#111827]">{t('studio.editMode')}</span>
                                    <button
                                        type="button"
                                        onClick={() => setEditMode((v) => !v)}
                                        aria-pressed={editMode}
                                        title={editMode ? t('studio.editOff') : t('studio.editOn')}
                                        className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                                            editMode ? 'bg-[#2563EB] justify-end' : 'bg-gray-300 justify-start'
                                        }`}
                                    >
                                        <span className="bg-white w-4 h-4 rounded-full block border border-black/10" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Moodle 4 Contextual Secondary Navigation Bar (Underline Tabs, Zero Emojis) */}
                {mode === 'editor' && !focusedPeopleTab && (
                    <div className="px-4 sm:px-5 border-t border-[#E5E7EB] bg-[#F8FAFC] flex overflow-x-auto whitespace-nowrap items-center gap-1" role="tablist">
                        {[
                            { id: 'settings', label: t('studio.tabSettings') },
                            { id: 'curriculum', label: t('studio.tabOutline') },
                            { id: 'dates', label: `${t('studio.tabDates')} (${courseDates.length})` },
                            { id: 'participants', label: t('studio.tabParticipants', { count: enrollments.length }) },
                            { id: 'grades', label: t('studio.tabGrades') },
                            { id: 'chat', label: t('studio.tabChat') },
                            { id: 'reviews', label: t('studio.tabReviews', { count: reviews.length }) },
                        ].map((tab) => {
                            const active = courseTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => setCourseTab(tab.id)}
                                    className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors shrink-0 ${
                                        active
                                            ? 'border-[#111827] text-[#111827] bg-white'
                                            : 'border-transparent text-gray-600 hover:text-[#111827] hover:border-gray-300'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
            </div>

            {/* MODE 1: MOODLE 4 COURSE WORKSPACE */}
            {mode === 'editor' && (
                <div className="motion-tabs space-y-6">
                    {!editMode && courseTab === 'curriculum' && (
                        <div className="bg-white border border-[#D1D5DB] rounded px-4 py-3 flex items-center justify-between gap-3 text-xs text-gray-600">
                            <span>
                                {t('studio.readOnly1')} <strong className="text-[#111827]">{t('studio.editMode')}</strong> {t('studio.readOnly2')}
                            </span>
                            <button
                                type="button"
                                onClick={() => setEditMode(true)}
                                className="px-3 py-1 rounded bg-[#111827] text-white font-semibold shrink-0"
                            >
                                {t('studio.editOn')}
                            </button>
                        </div>
                    )}

                    {/* TAB 1: COURSE OUTLINE (Moodle 4 Left Course Index + Right Collapsible Topics) */}
                    {courseTab === 'curriculum' && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left Column: Moodle Course Index Drawer */}
                            <div className="lg:col-span-3 space-y-3 lg:sticky lg:top-20">
                                <div className="lg:hidden">
                                    <button
                                        type="button"
                                        onClick={() => setMobileIndexOpen((v) => !v)}
                                        className="w-full flex items-center justify-between px-4 py-2.5 bg-white border border-[#D1D5DB] rounded text-xs font-semibold text-[#111827]"
                                    >
                                        <span>{t('studio.courseIndexN', { count: modules.length })}</span>
                                        <span className="text-gray-500">{mobileIndexOpen ? t('studio.hide') : t('studio.show')}</span>
                                    </button>
                                </div>

                                <div className={`${mobileIndexOpen ? 'block' : 'hidden'} lg:block bg-white rounded-xl border border-[#E2E8F0] p-3 space-y-3`}>
                                    <div className="flex items-center justify-between gap-2 px-1 pb-2.5 border-b border-[#E2E8F0]">
                                        <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-[#64748B]">
                                            {t('studio.courseIndex')}
                                        </h3>
                                        <span className="text-[11px] font-medium text-[#64748B]">
                                            {modules.length === 1 ? t('studio.topicOne') : t('studio.topicMany', { count: modules.length })}
                                        </span>
                                    </div>

                                    {modules.length === 0 ? (
                                        <p className="text-xs text-[#64748B] py-2">
                                            {t('studio.noTopicsYet')}
                                        </p>
                                    ) : (
                                        <nav className="space-y-2 max-h-[55vh] overflow-y-auto pr-1" aria-label={t('studio.courseTopics')}>
                                            {modules.map((m, idx) => {
                                                const hasLessons = (m.lessons?.length || 0) > 0;
                                                const isExpanded = expandedCourseIndexModuleId === m.id;

                                                return (
                                                    <div key={m.id} className="space-y-1">
                                                        <button
                                                            type="button"
                                                            aria-expanded={hasLessons ? isExpanded : undefined}
                                                            aria-controls={hasLessons ? `course-index-subtopics-${m.id}` : undefined}
                                                            onClick={() => {
                                                                const el = document.getElementById(`module-${m.id}`);
                                                                if (el) el.scrollIntoView({ behavior: scrollBehavior() });
                                                                setExpandedCourseIndexModuleId((current) => current === m.id ? null : m.id);
                                                            }}
                                                            className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs font-bold flex items-center justify-between gap-2 transition-colors ${
                                                                isExpanded
                                                                    ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]'
                                                                    : 'border-[#E2E8F0] text-[#0F172A] hover:border-[#BFDBFE] hover:bg-[#EFF6FF]'
                                                            }`}
                                                        >
                                                            <span className="min-w-0 truncate">
                                                                {/^(Topi[ck]|Module?|Bab|Unit) \d+\b/i.test(m.title) ? m.title : t('studio.topicNTitle', { n: idx + 1, title: m.title })}
                                                            </span>
                                                            <span className="flex items-center gap-1.5 shrink-0">
                                                                <span className="text-[10px] text-[#64748B]">
                                                                    {m.lessons?.length || 0}
                                                                </span>
                                                                {hasLessons && (
                                                                    <svg
                                                                        className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                                        fill="none"
                                                                        stroke="currentColor"
                                                                        viewBox="0 0 24 24"
                                                                        aria-hidden="true"
                                                                    >
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                                    </svg>
                                                                )}
                                                            </span>
                                                        </button>

                                                        {isExpanded && hasLessons && (
                                                            <div id={`course-index-subtopics-${m.id}`} className="ml-3 pl-3 space-y-1 border-l border-[#CBD5E1]">
                                                                {m.lessons.map((lesson, lessonIndex) => (
                                                                    <div
                                                                        key={lesson.id}
                                                                        className="text-[11px] text-[#475569] truncate py-1"
                                                                        title={lesson.title}
                                                                    >
                                                                        {idx + 1}.{lessonIndex + 1} {lesson.title}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </nav>
                                    )}

                                    {course.bundle_url && (
                                        <a
                                            href={course.bundle_url}
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-between gap-2 rounded-lg border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2.5 text-[#166534] transition-colors hover:border-[#4ADE80] hover:bg-[#DCFCE7]"
                                        >
                                            <span className="min-w-0">
                                                <span className="block truncate text-xs font-extrabold">
                                                    {course.bundle_title || t('studio.textbookPdf')}
                                                </span>
                                                <span className="mt-0.5 block text-[10px] font-semibold text-[#15803D]">
                                                    {t('studio.textbookPdf')}
                                                </span>
                                            </span>
                                            <span className="shrink-0 rounded-md bg-[#16A34A] px-2 py-1 text-[10px] font-extrabold text-white">
                                                PDF
                                            </span>
                                        </a>
                                    )}

                                    {editMode && (
                                        <form onSubmit={submitBundleUpload} className="space-y-2 border-t border-[#E2E8F0] pt-3">
                                            <label htmlFor="course-bundle-file" className="block text-xs font-bold text-[#0F172A]">
                                                {course.bundle_url ? t('studio.replaceTextbook') : t('studio.uploadTextbook')}
                                            </label>
                                            <input
                                                ref={bundleFileInputRef}
                                                id="course-bundle-file"
                                                type="file"
                                                accept=".pdf,application/pdf"
                                                onChange={(event) => {
                                                    const file = event.target.files?.[0] || null;
                                                    const tooLarge = file && file.size > maxUploadBytes;
                                                    bundleUploadForm.setData('bundle_file', tooLarge ? null : file);
                                                    if (tooLarge) {
                                                        bundleUploadForm.setError('bundle_file', fileTooLargeMessage(file, maxUploadBytes));
                                                        event.target.value = '';
                                                    } else {
                                                        bundleUploadForm.clearErrors('bundle_file');
                                                    }
                                                }}
                                                className="block w-full text-[11px] text-[#475569] file:mr-2 file:rounded-md file:border file:border-[#CBD5E1] file:bg-white file:px-2 file:py-1.5 file:text-[10px] file:font-bold file:text-[#334155]"
                                            />
                                            {bundleUploadForm.errors.bundle_file && (
                                                <p className="text-[11px] font-semibold text-red-600">
                                                    {bundleUploadForm.errors.bundle_file}
                                                </p>
                                            )}
                                            <button
                                                type="submit"
                                                disabled={!bundleUploadForm.data.bundle_file || bundleUploadForm.processing}
                                                className="w-full rounded-md bg-[#16A34A] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {bundleUploadForm.processing ? t('studio.uploading') : t('studio.uploadPdf')}
                                            </button>
                                        </form>
                                    )}

                                    {editMode && course.bundle_url && (
                                        <button
                                            type="button"
                                            onClick={removeBundle}
                                            className="w-full rounded-md border border-red-300 bg-white px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            {t('studio.removeTextbook')}
                                        </button>
                                    )}

                                    <div className="pt-2 border-t border-[#E5E7EB]">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const el = document.getElementById('final-exam-section');
                                                if (el) el.scrollIntoView({ behavior: scrollBehavior() });
                                            }}
                                            className="w-full text-left px-2.5 py-1.5 rounded hover:bg-[#F3F4F6] text-xs font-semibold text-[#111827] flex items-center justify-between transition-colors"
                                        >
                                            <span>{t('studio.finalAssessment')}</span>
                                            <span className="text-[10px] text-gray-500">{t('studio.nQs', { count: finalAssessments.length })}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Moodle Course Sections */}
                            <div className="lg:col-span-9 space-y-4">
                                {/* General / Course Summary Section */}
                                <div className="bg-white rounded border border-[#D1D5DB] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                                            {t('studio.general')}
                                        </span>
                                        <h2 className="text-base sm:text-lg font-bold text-[#111827] font-display">
                                            {t('studio.outlineTopics')}
                                        </h2>
                                        {course.description && (
                                            <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">
                                                {course.description}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Topic Sections List */}
                                <div className="space-y-3">
                                    {modules.length > 0 ? (
                                        modules.map((module, index) => (
                                            <ModuleCard
                                                key={module.id}
                                                course={course}
                                                module={module}
                                                index={index}
                                                quizCount={assessments.filter((q) => q.module_id === module.id).length}
                                                enrolledCount={enrolledCount}
                                                editMode={editMode}
                                                onAddActivity={openAddActivityModal}
                                                onPreviewChapter={setPreviewChapter}
                                                onQuickRename={handleQuickRename}
                                                onPreviewMaterial={setPreviewMaterial}
                                            />
                                        ))
                                    ) : (
                                        <div className="text-center py-12 bg-white rounded border border-dashed border-[#D1D5DB]">
                                            <p className="text-[#111827] font-semibold text-sm mb-1">{t('studio.noTopicsCourse')}</p>
                                            <p className="text-xs text-gray-500 mb-4">{t('studio.addFirstTopicHint')}</p>
                                            {editMode && (
                                                <button
                                                    type="button"
                                                    onClick={() => addModule()}
                                                    className="px-4 py-2 text-xs font-semibold text-white bg-[#111827] hover:bg-gray-800 rounded"
                                                >
                                                    {t('studio.addFirstTopic')}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Final Assessment Section Card */}
                                {finalAssessments.length > 0 && (
                                <div id="final-exam-section" className="bg-[#F8FAFC] rounded border border-[#CBD5E1] scroll-mt-24 overflow-hidden">
                                    <div className="px-4 sm:px-5 py-3.5 bg-[#EDF1F7] border-b border-[#CBD5E1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div>
                                            <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 block">
                                                {t('studio.certRequirement')}
                                            </span>
                                            <h3 className="font-display font-bold text-base text-[#111827]">
                                                {finalAssessments.length === 1 ? t('studio.finalAssessmentOne') : t('studio.finalAssessmentMany', { count: finalAssessments.length })}
                                            </h3>
                                        </div>
                                        {modules.length > 0 && editMode ? (
                                            <div className="flex items-center gap-1.5 shrink-0">
                                            <Link
                                                href={route('staff.courses.assessments.index', course.id)}
                                                className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-[#F3F4F6] text-[#111827] border border-[#D1D5DB] rounded shrink-0 transition-colors"
                                            >
                                                {t('studio.editFinal')}
                                            </Link>
                                            {finalAssessments.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={deleteAllFinalQuestions}
                                                    className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-[#FEF2F2] text-[#DC2626] border border-[#D1D5DB] rounded transition-colors"
                                                >
                                                    {t('studio.delete')}
                                                </button>
                                            )}
                                            </div>
                                        ) : (
                                            <span className="text-xs font-medium text-gray-500 shrink-0">
                                                {t('studio.score100')}
                                            </span>
                                        )}
                                    </div>
                                    <div className="px-4 sm:px-5 py-3 text-xs text-gray-600">
                                        {t('studio.finalNote')}
                                    </div>
                                </div>
                                )}

                                {editMode && modules.length > 0 && (
                                    <div className="pt-2">
                                        <button
                                            type="button"
                                            onClick={() => addModule()}
                                            className="w-full py-2.5 text-xs font-semibold text-white bg-[#111827] hover:bg-gray-800 rounded transition-colors"
                                        >
                                            {t('studio.addTopicSection')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => addModule('forum')}
                                            className="mt-2 w-full py-2.5 text-xs font-semibold text-white bg-[#111827] hover:bg-gray-800 rounded transition-colors"
                                        >
                                            {t('studio.addForumChapter')}
                                        </button>
                                        {finalAssessments.length === 0 && (
                                            <Link
                                                href={route('staff.courses.assessments.index', course.id)}
                                                className="mt-2 block w-full py-2.5 text-center text-xs font-semibold text-white bg-[#111827] hover:bg-gray-800 rounded transition-colors"
                                            >
                                                {t('studio.createFinal')}
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* TAB 2: COURSE SETTINGS */}
                    {courseTab === 'settings' && (
                        <form onSubmit={submitCourse} noValidate className="flex flex-col gap-6">
                            {/* Settings Sub-Tabs */}
                            <div className="-mb-6 grid grid-cols-1 sm:grid-cols-3 bg-[#F8FAFC] border-2 border-b-0 border-[#E5E7EB] rounded-t-md overflow-hidden divide-x divide-[#E2E8F0]">
                                {[
                                    { key: 'identity', label: t('studio.stIdentity') },
                                    { key: 'pricing', label: t('studio.stPricing') },
                                    { key: 'cert', label: t('studio.stCert') },
                                ].map((sTab, sIdx) => (
                                    <button
                                        key={sTab.key}
                                        type="button"
                                        onClick={() => setSettingsTab(sTab.key)}
                                        className={`px-3 py-3 transition-colors flex items-center justify-center gap-2 text-sm ${
                                            settingsTab === sTab.key
                                                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-b-2 border-b-[#2563EB] font-extrabold'
                                                : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] font-bold'
                                        }`}
                                    >
                                        <span
                                            className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 border ${
                                                settingsTab === sTab.key
                                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                                    : 'bg-white text-[#475569] border-[#CBD5E1]'
                                            }`}
                                        >
                                            {sIdx + 1}
                                        </span>
                                        {sTab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Section 1: Course Identity, Year & Theme Color */}
                            <div className={`animate-fade-in bg-white rounded-b-md rounded-t-none border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6 ${settingsTab === 'identity' ? '' : 'hidden'}`}>
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('studio.id.title')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('studio.id.sub')}
                                        </p>
                                    </div>
                                </div>

                                {/* Course Experience Template / Mode Selector */}
                                <div>
                                    <label className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('studio.id.template')} <span className="text-red-500">*</span>
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {[
                                            {
                                                id: 'certification',
                                                icon: GraduationCapIcon,
                                                label: t('studio.mode.certLabel'),
                                                description:
                                                    t('studio.mode.certDesc'),
                                            },
                                            {
                                                id: 'school',
                                                icon: GamepadIcon,
                                                label: t('studio.mode.schoolLabel'),
                                                description:
                                                    t('studio.mode.schoolDesc'),
                                            },
                                        ].map((mOpt) => {
                                            const selected = data.course_mode === mOpt.id;
                                            return (
                                                <button
                                                    key={mOpt.id}
                                                    type="button"
                                                    onClick={() => setData('course_mode', mOpt.id)}
                                                    className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                                                        selected
                                                            ? 'border-2 border-[#2563EB] bg-[#EFF6FF]'
                                                            : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#111827]">
                                                            <mOpt.icon className="h-4 w-4 shrink-0 text-[#1D4ED8]" />
                                                            {mOpt.label}
                                                        </span>
                                                        <span
                                                            className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] font-black shrink-0 ${
                                                                selected
                                                                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                                                                    : 'bg-white border-gray-300'
                                                            }`}
                                                        >
                                                            {selected ? '✓' : ''}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-600 leading-relaxed">
                                                        {mOpt.description}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.course_mode && (
                                        <p className="mt-2 text-red-600 text-sm font-medium">{errors.course_mode}</p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-4">
                                    <div>
                                        <p id="mod-ceria-label" className="text-sm font-bold text-[#111827]">
                                            Mod Ceria
                                        </p>
                                        <p id="mod-ceria-help" className="mt-0.5 text-xs text-gray-600 leading-relaxed">
                                            {t('Fun look with a badge, rounder cards and confetti. Every learner in this course gets it automatically.')}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={modCeriaOn}
                                        aria-labelledby="mod-ceria-label"
                                        aria-describedby="mod-ceria-help"
                                        onClick={() => setData('mod_ceria', !modCeriaOn)}
                                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 ${modCeriaOn ? 'bg-[#10B981]' : 'bg-[#9CA3AF]'}`}
                                    >
                                        <span className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${modCeriaOn ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </div>

                                <div>
                                    <label htmlFor="title" className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('studio.id.courseTitle')} <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id="title"
                                        name="title"
                                        type="text"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        required
                                        aria-invalid={Boolean(errors.title)}
                                        aria-describedby={errors.title ? 'title-error' : undefined}
                                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors aria-invalid:border-red-600!"
                                    />
                                    {errors.title && (
                                        <p id="title-error" className="mt-2 text-red-600 text-sm font-medium">{errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label htmlFor="description" className="block text-sm font-bold text-[#111827] mb-2">
                                        {t('studio.id.curriculum')}
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows={4}
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder={t('studio.id.curriculumPh')}
                                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                    />
                                    {errors.description && (
                                        <p className="mt-2 text-red-600 text-sm font-medium">{errors.description}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="academic_year" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('studio.id.year')}
                                        </label>
                                        <input
                                            id="academic_year"
                                            name="academic_year"
                                            type="text"
                                            value={data.academic_year}
                                            onChange={(e) => setData('academic_year', e.target.value)}
                                            placeholder={t('studio.id.yearPh')}
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                        />
                                        {errors.academic_year && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.academic_year}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="status" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('studio.id.status')}
                                        </label>
                                        <select
                                            id="status"
                                            name="status"
                                            value={data.status}
                                            onChange={(e) => setData('status', e.target.value)}
                                            required
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                        >
                                            <option value="draft">{t('studio.id.optDraft')}</option>
                                            <option value="published">{t('studio.id.optPub')}</option>
                                            <option value="archived">{t('studio.id.optArch')}</option>
                                        </select>
                                        {errors.status && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.status}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <span className="block text-sm font-bold text-[#111827]">{t('studio.id.courseBadge')}</span>
                                    <p className="text-xs text-gray-500 mt-0.5 mb-2">{t('studio.id.badgeHint')}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {[
                                            { value: '', label: t('studio.id.badgeAuto') },
                                            { value: 'none', label: t('studio.id.badgeNone') },
                                            ...Object.entries(COURSE_BADGES).map(([value, b]) => ({ value, label: t(b.labelKey) })),
                                        ].map((opt) => (
                                            <button
                                                key={opt.value || 'auto'}
                                                type="button"
                                                onClick={() => setData('badge', opt.value)}
                                                className={`px-3.5 py-1.5 text-xs font-bold rounded-md border-2 transition-colors ${
                                                    data.badge === opt.value
                                                        ? 'border-[#111827] bg-[#111827] text-white'
                                                        : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#111827]'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                    {errors.badge && <p className="mt-2 text-red-600 text-sm font-medium">{errors.badge}</p>}
                                </div>

                                {isCoordinator && (
                                    <div className="bg-[#FEF3C7] border-2 border-[#F59E0B] rounded-md p-4 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="settings_instructor_id" className="block text-sm font-extrabold text-[#111827]">
                                                {t('studio.id.assigned')}
                                            </label>
                                            <span className="text-[10px] uppercase font-black px-2 py-0.5 bg-amber-600 text-white rounded">
                                                {t('studio.id.coordCtl')}
                                            </span>
                                        </div>
                                        <select
                                            id="settings_instructor_id"
                                            name="instructor_id"
                                            value={data.instructor_id}
                                            onChange={(e) => setData('instructor_id', e.target.value)}
                                            className="block w-full px-4 py-2.5 bg-white border-2 border-amber-300 rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#111827] focus:outline-none transition-colors"
                                        >
                                            <option value="">{t('studio.id.unassigned')}</option>
                                            {instructors.map((ins) => (
                                                <option key={ins.id} value={ins.id}>
                                                    {ins.name} ({ins.email})
                                                </option>
                                            ))}
                                        </select>
                                        <p className="text-xs text-amber-900 font-medium">
                                            {t('studio.id.coordNote')}
                                        </p>
                                        {errors.instructor_id && (
                                            <p className="text-red-600 text-xs font-bold">{errors.instructor_id}</p>
                                        )}
                                    </div>
                                )}

                                {/* Theme Color Swatches */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <label className="block text-sm font-bold text-[#111827]">
                                            {t('studio.id.themeColor')}
                                        </label>
                                        <button
                                            type="button"
                                            onClick={pickRandomColor}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-[#F3F4F6] hover:bg-gray-200 border border-[#E5E7EB] px-2.5 py-1 rounded transition-colors"
                                        >
                                            <DicesIcon className="h-3.5 w-3.5" />
                                            <span>{t('studio.id.randomColor')}</span>
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-3">
                                        {t('studio.id.themeHint')}
                                    </p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                                        {COURSE_THEME_COLORS.map((color) => {
                                            const isSelected = data.category_logo === color.key;
                                            return (
                                                <button
                                                    key={color.key}
                                                    type="button"
                                                    onClick={() => {
                                                        setData('category_logo', color.key);
                                                        router.put(route('staff.courses.cover.update', course.id), { category_logo: color.key }, { preserveScroll: true });
                                                    }}
                                                    className={`flex items-center gap-2.5 p-3 rounded-md border-2 text-left transition-all ${
                                                        isSelected
                                                            ? 'border-[#111827] bg-[#F9FAFB] ring-2 ring-[#111827]'
                                                            : 'border-[#E5E7EB] bg-white hover:border-gray-400'
                                                    }`}
                                                >
                                                    <span
                                                        className={`w-5 h-5 rounded-full shrink-0 border border-black/15 flex items-center justify-center text-[10px] font-black ${color.key === 'white' ? 'text-[#111827]' : 'text-white'}`}
                                                        style={{ backgroundColor: color.hex }}
                                                    >
                                                        {isSelected && '✓'}
                                                    </span>
                                                    <span className="text-xs font-bold text-[#111827] truncate">
                                                        {color.name}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Header Picture (left badge) */}
                                <div>
                                    <label className="block text-sm font-bold text-[#111827] mb-1">{t('studio.hp.title')}</label>
                                    <p className="text-xs text-gray-500 mb-3">
                                        {t('studio.hp.hint')}
                                    </p>

                                    <div className="@container">
                                    <div className="grid grid-cols-9 gap-2 max-h-[calc((100cqw-4rem)/9+6px)] overflow-y-auto overflow-x-hidden p-0.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const options = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].filter((n) => course.cover_image_url !== `/images/course-headers/pattern-${n}.svg`);
                                                const pick = options[Math.floor(Math.random() * options.length)];
                                                router.put(route('staff.courses.cover.update', course.id), { pattern: pick }, { preserveScroll: true });
                                            }}
                                            title={t('studio.hp.randomPattern')}
                                            className={`aspect-square rounded-md border-2 text-[10px] font-bold text-gray-600 flex items-center justify-center text-center px-1 transition-all ${
                                                !course.cover_image_url ? 'border-[#111827] ring-2 ring-[#111827]' : 'border-[#E5E7EB] hover:border-gray-400'
                                            }`}
                                        >
                                            {t('studio.hp.automatic')}
                                        </button>
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => {
                                            const url = `/images/course-headers/pattern-${n}.svg`;
                                            const isChosen = course.cover_image_url === url;
                                            return (
                                                <button
                                                    key={n}
                                                    type="button"
                                                    onClick={() => router.put(route('staff.courses.cover.update', course.id), { pattern: n }, { preserveScroll: true })}
                                                    aria-label={t('studio.hp.patternN', { n })}
                                                    className={`relative aspect-square rounded-md border-2 overflow-hidden transition-all ${
                                                        isChosen ? 'border-[#111827] ring-2 ring-[#111827]' : 'border-[#E5E7EB] hover:border-gray-400'
                                                    }`}
                                                    style={{ backgroundColor: `${COURSE_THEME_COLORS.find((c) => c.key === data.category_logo)?.hex || '#111827'}99` }}
                                                >
                                                    <img src={url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                                                </button>
                                            );
                                        })}
                                    </div>
                                    </div>

                                    <div className="mt-3 flex items-center gap-4 p-3 rounded-md border-2 border-[#E5E7EB]">
                                        <div className="relative w-24 h-24 rounded-md overflow-hidden border border-[#E5E7EB] bg-[#F3F4F6] shrink-0">
                                            {course.cover_image_url && !isPresetCover ? (
                                                <img
                                                    src={course.cover_image_url}
                                                    alt=""
                                                    className="absolute inset-0 w-full h-full object-cover"
                                                    style={{
                                                        objectPosition: `${coverFit.x}% ${coverFit.y}%`,
                                                        transform: `scale(${coverFit.zoom})`,
                                                        transformOrigin: `${coverFit.x}% ${coverFit.y}%`,
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500 text-center px-2">
                                                    {t('studio.hp.noPicture')}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <label className="px-3 py-1.5 text-xs font-bold bg-[#111827] hover:bg-black text-white rounded cursor-pointer transition-colors">
                                                {course.cover_image_url && !isPresetCover ? t('studio.hp.change') : t('studio.hp.upload')}
                                                <input
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    className="hidden"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            router.post(route('staff.courses.cover.upload', course.id), { cover_image: file }, {
                                                                forceFormData: true,
                                                                preserveScroll: true,
                                                                onSuccess: () => setCoverFit({ zoom: 1, x: 50, y: 50 }),
                                                            });
                                                        }
                                                        e.target.value = '';
                                                    }}
                                                />
                                            </label>
                                            {course.cover_image_url && !isPresetCover && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setCoverDraft(coverFit); setShowCoverEditor(true); }}
                                                    className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                                >
                                                    {t('studio.hp.adjust')}
                                                </button>
                                            )}
                                            {course.cover_image_url && !isPresetCover && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(route('staff.courses.cover.remove', course.id), { preserveScroll: true })}
                                                    className="px-3 py-1.5 text-xs font-bold text-red-600 bg-white border border-[#D1D5DB] hover:bg-red-50 rounded transition-colors"
                                                >
                                                    {t('studio.remove')}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                </div>
                            </div>

                            {/* Section 2: Subscription Model */}
                            <div className={`animate-fade-in bg-white rounded-b-md rounded-t-none border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6 ${settingsTab === 'pricing' ? '' : 'hidden'}`}>
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('studio.pr.title')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('studio.pr.sub')}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setData((prev) => ({ ...prev, billing_type: 'free', price: '0.00' }));
                                        }}
                                        className={`p-5 rounded-md border-2 text-left transition-all ${
                                            data.billing_type === 'free'
                                                ? 'border-[#10B981] bg-emerald-50/40 ring-2 ring-[#10B981]'
                                                : 'border-[#E5E7EB] bg-white hover:border-gray-400'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <GiftIcon className="h-6 w-6 text-[#475569]" />
                                            <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                                                data.billing_type === 'free' ? 'bg-[#10B981] text-white' : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {t('studio.pr.free')}
                                            </span>
                                        </div>
                                        <p className="font-extrabold text-sm text-[#111827]">{t('studio.pr.freeEnroll')}</p>
                                        <p className="text-xs text-gray-500 mt-1">{t('studio.pr.freeDesc')}</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setData((prev) => ({
                                                ...prev,
                                                billing_type: 'one_time',
                                                price: prev.price && Number(prev.price) > 0 ? prev.price : '49.00',
                                            }));
                                        }}
                                        className={`p-5 rounded-md border-2 text-left transition-all ${
                                            data.billing_type !== 'free'
                                                ? 'border-[#10B981] bg-emerald-50/40 ring-2 ring-[#10B981]'
                                                : 'border-[#E5E7EB] bg-white hover:border-gray-400'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <CreditCardIcon className="h-6 w-6 text-[#475569]" />
                                            <span className={`text-xs font-extrabold px-2 py-0.5 rounded ${
                                                data.billing_type !== 'free' ? 'bg-[#10B981] text-white' : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {t('studio.pr.paid')}
                                            </span>
                                        </div>
                                        <p className="font-extrabold text-sm text-[#111827]">{t('studio.pr.paidCourse')}</p>
                                        <p className="text-xs text-gray-500 mt-1">{t('studio.pr.paidDesc')}</p>
                                    </button>
                                </div>

                                {data.billing_type !== 'free' && (
                                    <div className="bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md p-5 space-y-3">
                                        <label htmlFor="price" className="block text-sm font-bold text-[#111827]">
                                            {t('studio.pr.fee')} <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex items-center gap-2 max-w-xs">
                                            <span className="px-3 py-2.5 bg-gray-200 border-2 border-gray-300 rounded-md text-xs font-black text-gray-700">
                                                RM
                                            </span>
                                            <input
                                                id="price"
                                                name="price"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={data.price}
                                                onChange={(e) => setData('price', e.target.value)}
                                                placeholder="49.00"
                                                required
                                                className="block w-full px-4 py-2.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm text-[#111827] font-bold focus:border-[#10B981] focus:outline-none"
                                            />
                                        </div>
                                        {errors.price && (
                                            <p className="text-red-600 text-sm font-medium">{errors.price}</p>
                                        )}
                                        <div className="text-xs text-gray-600 flex items-center gap-2">
                                            <span className="text-[#10B981] font-bold">{t('studio.pr.catalogDisplay')}</span>
                                            <span>
                                                {t('studio.pr.learnersSee')} <span className="font-extrabold text-[#111827]">RM {Number(data.price || 0).toFixed(2)}</span>
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Free modules sit in the Enrollment & Access tab, under the price. A free course starts at 0, a paid one at 2 or 3 (Course::freeModuleCount). */}
                            <div className={`animate-fade-in bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-2 ${settingsTab === 'pricing' ? '' : 'hidden'}`}>
                                <label htmlFor="free_modules" className="block text-sm font-bold text-[#111827]">
                                    {t('studio.pr.freeModules')}
                                </label>
                                <input
                                    id="free_modules"
                                    name="free_modules"
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="1"
                                    value={data.free_modules ?? (data.billing_type === 'free' || !(Number(data.price) > 0) ? 0 : data.course_mode === 'school' ? 3 : 2)}
                                    onChange={(e) => setData('free_modules', e.target.value)}
                                    aria-describedby="free_modules_help"
                                    className="block w-28 px-4 py-2.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm text-[#111827] font-bold focus:border-[#10B981] focus:outline-none"
                                />
                                <p id="free_modules_help" className="text-xs text-gray-600">
                                    {t('Modules in this course: :count. Set 0 for no free preview. Progress is saved only after a learner enrolls.', { count: modules.length })}
                                </p>
                                {errors.free_modules && (
                                    <p className="text-red-600 text-sm font-medium">{errors.free_modules}</p>
                                )}
                            </div>

                            {/* Section 3: Industry Certification Link */}
                            <div className={`animate-fade-in bg-white rounded-b-md rounded-t-none border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6 ${settingsTab === 'cert' ? '' : 'hidden'}`}>
                                <div className="border-b-2 border-[#E5E7EB] pb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('studio.ce.title')}
                                        </h2>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {t('studio.ce.sub')}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setData((prev) => ({
                                                ...prev,
                                                cert_title: prev.title,
                                            }));
                                        }}
                                        className="text-[11px] font-bold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] px-2.5 py-1 rounded hover:bg-amber-200 transition-colors"
                                    >
                                        {t('studio.ce.prefill')}
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="cert_title" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('studio.ce.name')}
                                        </label>
                                        <input
                                            id="cert_title"
                                            name="cert_title"
                                            type="text"
                                            value={data.cert_title}
                                            onChange={(e) => setData('cert_title', e.target.value)}
                                            placeholder={t('studio.ce.namePh')}
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="cert_url" className="block text-sm font-bold text-[#111827] mb-2">
                                            {t('studio.ce.url')}
                                        </label>
                                        <input
                                            id="cert_url"
                                            name="cert_url"
                                            type="url"
                                            value={data.cert_url}
                                            onChange={(e) => setData('cert_url', e.target.value)}
                                            placeholder="https://www.pmi.org/certifications/certified-associate-capm"
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                        />
                                        {errors.cert_url && (
                                            <p className="mt-2 text-red-600 text-sm font-medium">{errors.cert_url}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Save Button */}
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-5 flex items-center justify-end">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-8 py-3 text-sm font-bold text-white bg-[#10B981] rounded-md hover:bg-emerald-600 transition-colors disabled:opacity-50"
                                >
                                    {processing ? t('studio.saving') : t('studio.saveAll')}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* TAB 3: PARTICIPANTS */}
                    {courseTab === 'participants' && (
                        <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#E5E7EB]">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-[#111827] font-display">
                                        {t('studio.pa.title', { count: allParticipants.length })}
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {t('studio.pa.sub')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="text-xs font-bold text-gray-600 bg-[#F9FAFB] border border-[#E5E7EB] px-3 py-1.5 rounded-md">
                                        {t('studio.pa.total', { count: enrollments.length })}
                                    </div>
                                    {isCoordinator && (
                                        <button
                                            type="button"
                                            onClick={() => setShowReassignModal(true)}
                                            className="px-3 py-1.5 text-xs font-bold bg-[#FEF3C7] text-[#92400E] border-2 border-[#F59E0B] rounded-md hover:bg-amber-100 transition-colors"
                                        >
                                            {t('studio.pa.reassign')}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Search & Filter Controls */}
                            <div className="space-y-3">
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            value={participantSearch}
                                            onChange={(e) => setParticipantSearch(e.target.value)}
                                            placeholder={t('studio.pa.searchPh')}
                                            className="w-full pl-9 pr-4 py-2 bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md text-xs text-[#111827] font-semibold focus:bg-white focus:border-[#111827] focus:outline-none"
                                        />
                                        <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-3.5 w-3.5 text-gray-400" />
                                    </div>
                                    {participantSearch && (
                                        <button
                                            type="button"
                                            onClick={() => setParticipantSearch('')}
                                            className="px-3 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-md shrink-0"
                                        >
                                            {t('studio.pa.clearSearch')}
                                        </button>
                                    )}
                                </div>

                                {/* A-Z Alphabet Filter Pills (Scrollable on Mobile) */}
                                <div className="flex overflow-x-auto whitespace-nowrap items-center gap-1 pt-1 pb-1">
                                    <span className="text-[10px] font-extrabold uppercase text-gray-400 mr-1">{t('studio.pa.filter')}</span>
                                    {['ALL', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')].map((letter) => {
                                        const active = letterFilter === letter;
                                        return (
                                            <button
                                                key={letter}
                                                type="button"
                                                onClick={() => setLetterFilter(letter)}
                                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold transition-colors border ${
                                                    active
                                                        ? 'bg-[#111827] text-white border-[#111827]'
                                                        : 'bg-white text-gray-600 border-[#E5E7EB] hover:border-gray-400'
                                                }`}
                                            >
                                                {letter === 'ALL' ? t('studio.pa.all') : letter}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Participants Table */}
                            <div className="overflow-x-auto border-2 border-[#E5E7EB] rounded-md">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#F9FAFB] border-b-2 border-[#E5E7EB] text-gray-700 font-extrabold uppercase text-[10px] tracking-wider">
                                        <tr>
                                            <th className="py-3 px-4">{t('studio.pa.thName')}</th>
                                            <th className="py-3 px-4">{t('studio.pa.thEmail')}</th>
                                            <th className="py-3 px-4">{t('studio.pa.thRole')}</th>
                                            <th className="py-3 px-4">{t('studio.pa.thProgress')}</th>
                                            <th className="py-3 px-4">{t('studio.pa.thLast')}</th>
                                            <th className="py-3 px-4 text-center">{t('studio.pa.thStatus')}</th>
                                            <th className="py-3 px-4 text-right">{t('studio.pa.thActions')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E7EB]">
                                        {filteredParticipants.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="py-8 text-center text-gray-500 italic">
                                                    {t('studio.pa.none')}
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredParticipants.map((p) => (
                                                <tr key={p.id} className="hover:bg-[#F9FAFB] transition-colors">
                                                    <td className="py-3 px-4 font-bold text-[#111827]">
                                                        <div className="flex items-center gap-2.5">
                                                            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                                                p.isInstructor ? 'bg-purple-700 text-white' : 'bg-[#111827] text-white'
                                                            }`}>
                                                                {p.name.charAt(0).toUpperCase()}
                                                            </span>
                                                            <span className="truncate">{p.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-600 font-medium">{p.email}</td>
                                                    <td className="py-3 px-4">
                                                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                                                            p.isInstructor
                                                                ? 'bg-purple-100 text-purple-800 border-purple-300'
                                                                : 'bg-blue-100 text-blue-800 border-blue-300'
                                                        }`}>
                                                            {p.role === 'Instructor' ? t('studio.pa.lecturer') : t('studio.pa.student')}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-extrabold text-[#111827] w-9 text-right">
                                                                {p.progress}%
                                                            </span>
                                                            <div className="w-20 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                                                <div
                                                                    className="motion-bar bg-[#10B981] h-full rounded-full"
                                                                    style={{ width: `${p.progress}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-500 font-medium">
                                                        {p.lastAccess}
                                                    </td>
                                                    <td className="py-3 px-4 text-center">
                                                        {p.isInstructor && isCoordinator ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowReassignModal(true)}
                                                                className="px-2.5 py-1 text-[10px] font-extrabold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B] rounded hover:bg-amber-100 transition-colors"
                                                            >
                                                                {t('studio.pa.reassign')}
                                                            </button>
                                                        ) : (
                                                            <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                                                                p.status === 'Certified'
                                                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                                            }`}>
                                                                {p.status === 'Certified' ? t('studio.pa.certified') : t('studio.pa.active')}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-4 text-right">
                                                        {!p.isInstructor ? (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedStudentId(p.userId);
                                                                    setMobileChatView('thread');
                                                                    setCourseTab('chat');
                                                                }}
                                                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-extrabold bg-white text-[#111827] border-2 border-[#111827] rounded hover:bg-[#111827] hover:text-white transition-colors"
                                                            >
                                                                <MessageCircleIcon className="h-3 w-3" />
                                                                {t('studio.pa.chat')}
                                                            </button>
                                                        ) : (
                                                            <span className="text-[10px] font-bold text-gray-400">{t('studio.pa.instructor')}</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 4: GRADES */}
                    {courseTab === 'grades' && (
                        <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-[#E5E7EB]">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-[#111827] font-display">
                                        {t('studio.gr.title')}
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {t('studio.gr.sub')}
                                    </p>
                                </div>
                            </div>

                            {/* Summary Metrics */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="p-4 bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md">
                                    <span className="text-[10px] font-extrabold uppercase text-gray-500 tracking-wider block">
                                        {t('studio.gr.enrolled')}
                                    </span>
                                    <span className="text-2xl font-extrabold text-[#111827]">
                                        {gradeLearners.length}
                                    </span>
                                </div>
                                <div className="p-4 bg-emerald-50 border-2 border-emerald-200 rounded-md">
                                    <span className="text-[10px] font-extrabold uppercase text-emerald-800 tracking-wider block">
                                        {t('studio.gr.certified')}
                                    </span>
                                    <span className="text-2xl font-extrabold text-[#10B981]">
                                        {certifiedCount}
                                    </span>
                                </div>
                                <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-md">
                                    <span className="text-[10px] font-extrabold uppercase text-blue-800 tracking-wider block">
                                        {t('studio.gr.avg')}
                                    </span>
                                    <span className="text-2xl font-extrabold text-[#1D4ED8]">
                                        {avgProgress}%
                                    </span>
                                </div>
                            </div>

                            {/* Grader Matrix Table */}
                            <div className="overflow-x-auto border-2 border-[#E5E7EB] rounded-md">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#F9FAFB] border-b-2 border-[#E5E7EB] text-gray-700 font-extrabold uppercase text-[10px] tracking-wider">
                                        <tr>
                                            <th className="py-3 px-4 sticky left-0 bg-[#F9FAFB] z-10">{t('studio.gr.thLearner')}</th>
                                            {modules.map((m, idx) => (
                                                <th key={m.id} className="py-3 px-3 text-center whitespace-nowrap">
                                                    {t('studio.gr.unitN', { n: idx + 1 })}
                                                </th>
                                            ))}
                                            <th className="py-3 px-4 text-center">{t('studio.finalAssessment')}</th>
                                            <th className="py-3 px-4 text-right">{t('studio.gr.thOverall')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E5E7EB]">
                                        {gradeLearners.length === 0 ? (
                                            <tr>
                                                <td colSpan={modules.length + 3} className="py-8 text-center text-gray-500 italic">
                                                    {t('studio.gr.none')}
                                                </td>
                                            </tr>
                                        ) : (
                                            gradeLearners.map((learner) => (
                                                <tr key={learner.id} className="hover:bg-[#F9FAFB] transition-colors">
                                                    <td className="py-3 px-4 font-bold text-[#111827] sticky left-0 bg-white z-10">
                                                        <div className="min-w-[160px]">
                                                            <p className="truncate">{learner.name}</p>
                                                            <p className="text-[11px] text-gray-500 font-normal truncate">{learner.email}</p>
                                                        </div>
                                                    </td>

                                                    {modules.map((m) => {
                                                        const isDone = learner.completedModIds.has(m.id);
                                                        return (
                                                            <td key={m.id} className="py-3 px-3 text-center">
                                                                {isDone ? (
                                                                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-[#10B981] font-black text-xs">
                                                                        ✓
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-gray-400 font-bold">-</span>
                                                                )}
                                                            </td>
                                                        );
                                                    })}

                                                    <td className="py-3 px-4 text-center">
                                                        {learner.completedAt ? (
                                                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                                                {t('studio.gr.passed')}
                                                            </span>
                                                        ) : (
                                                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-300">
                                                                {t('studio.gr.pending')}
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="py-3 px-4 text-right">
                                                        <div className="inline-flex items-center gap-2">
                                                            <span className="font-extrabold text-[#111827]">
                                                                {learner.progress}%
                                                            </span>
                                                            <div className="w-16 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                                                <div
                                                                    className="motion-bar bg-[#10B981] h-full rounded-full"
                                                                    style={{ width: `${learner.progress}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: STUDENT CHAT */}
                    {courseTab === 'chat' && (
                        <div className="space-y-6">
                            {/* Course Discussions Header */}
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-extrabold text-[#111827] uppercase tracking-wider">
                                        {t('studio.ch.title')}
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {t('studio.ch.sub')}
                                    </p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F0FDF4] text-[#166534] border border-[#BBF7D0] text-xs font-bold self-start sm:self-auto">
                                    <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>
                                    {t('studio.ch.active')}
                                </span>
                            </div>

                            {/* Split-Pane Course Chat Interface */}
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] overflow-hidden flex flex-col lg:flex-row min-h-[580px]">
                                {/* Left Pane: Student Threads & Group Chat */}
                                <div className={`w-full lg:w-80 xl:w-96 border-b-2 lg:border-b-0 lg:border-r-2 border-[#E5E7EB] bg-[#F9FAFB] flex flex-col ${
                                    mobileChatView === 'thread' ? 'hidden lg:flex' : 'flex'
                                }`}>
                                    {/* Sidebar Header & Search */}
                                    <div className="p-3.5 border-b-2 border-[#E5E7EB] bg-white space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-black uppercase tracking-wider text-[#111827]">
                                                {t('studio.ch.conversations')}
                                            </span>
                                            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                                {t('studio.ch.studentsN', { count: enrolledStudents.length })}
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={chatSearch}
                                                onChange={(e) => setChatSearch(e.target.value)}
                                                placeholder={t('studio.ch.searchPh')}
                                                className="w-full pl-8 pr-3 py-1.5 bg-[#F9FAFB] border border-[#E5E7EB] rounded text-xs text-[#111827] focus:bg-white focus:border-[#111827] focus:outline-none"
                                            />
                                            <MagnifyingGlassIcon className="absolute left-2.5 top-2 h-3.5 w-3.5 text-gray-400" />
                                        </div>
                                    </div>

                                    {/* Thread List */}
                                    <div className="flex-1 overflow-y-auto divide-y divide-[#E5E7EB] max-h-[500px]">
                                        {/* Pinned: Course Group Chat */}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedStudentId(null);
                                                setMobileChatView('thread');
                                            }}
                                            className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                                                selectedStudentId === null
                                                    ? 'bg-[#111827] text-white'
                                                    : 'hover:bg-gray-100 text-[#111827]'
                                            }`}
                                        >
                                            <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${
                                                selectedStudentId === null ? 'bg-white text-[#111827]' : 'bg-[#111827] text-white'
                                            }`}>
                                                <MegaphoneIcon className="h-4 w-4" />
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-1">
                                                    <span className="text-xs font-extrabold truncate">
                                                        {t('studio.ch.group')}
                                                    </span>
                                                    {lastGroupMessage && (
                                                        <span className={`text-[10px] shrink-0 ${
                                                            selectedStudentId === null ? 'text-gray-300' : 'text-gray-400'
                                                        }`}>
                                                            {timeAgo(lastGroupMessage.created_at, t, lang)}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className={`text-[11px] truncate mt-0.5 ${
                                                    selectedStudentId === null ? 'text-gray-300' : 'text-gray-500'
                                                }`}>
                                                    {lastGroupMessage
                                                        ? `${lastGroupMessage.sender?.name || t('studio.ch.someone')}: ${lastGroupMessage.body}`
                                                        : t('studio.ch.broadcastAll')}
                                                </p>
                                                <span className={`inline-block mt-1 text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border ${
                                                    selectedStudentId === null
                                                        ? 'bg-gray-800 text-gray-200 border-gray-700'
                                                        : 'bg-blue-50 text-blue-700 border-blue-200'
                                                }`}>
                                                    {t('studio.ch.classBroadcast')}
                                                </span>
                                            </div>
                                        </button>

                                        {/* Direct 1-on-1 Student Threads */}
                                        <div className="px-3.5 py-2 bg-gray-100 text-[10px] font-black uppercase tracking-wider text-gray-500">
                                            {t('studio.ch.dms')}
                                        </div>

                                        {filteredChatStudents.length === 0 ? (
                                            <div className="p-4 text-center text-xs text-gray-400 italic">
                                                {t('studio.ch.noStudents')}
                                            </div>
                                        ) : (
                                            filteredChatStudents.map((student) => {
                                                const isSelected = selectedStudentId === student.id;
                                                const dms = getStudentDMs(student.id);
                                                const lastDM = dms[dms.length - 1];

                                                return (
                                                    <button
                                                        key={student.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedStudentId(student.id);
                                                            setMobileChatView('thread');
                                                        }}
                                                        className={`w-full text-left p-3.5 transition-colors flex items-start gap-3 ${
                                                            isSelected
                                                                ? 'bg-[#111827] text-white'
                                                                : 'hover:bg-gray-100 text-[#111827]'
                                                        }`}
                                                    >
                                                        <span className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                                            isSelected ? 'bg-white text-[#111827]' : 'bg-gray-200 text-gray-800'
                                                        }`}>
                                                            {student.name.charAt(0).toUpperCase()}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center justify-between gap-1">
                                                                <span className="text-xs font-bold truncate">
                                                                    {student.name}
                                                                </span>
                                                                {lastDM && (
                                                                    <span className={`text-[10px] shrink-0 ${
                                                                        isSelected ? 'text-gray-300' : 'text-gray-400'
                                                                    }`}>
                                                                        {timeAgo(lastDM.created_at, t, lang)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center justify-between gap-1.5 mt-0.5">
                                                                <span className={`text-[10px] truncate ${
                                                                    isSelected ? 'text-gray-300' : 'text-gray-500'
                                                                }`}>
                                                                    {student.email}
                                                                </span>
                                                                <span className={`shrink-0 px-1.5 py-0.2 rounded text-[9px] font-extrabold border ${
                                                                    isSelected
                                                                        ? 'bg-gray-800 text-emerald-300 border-gray-700'
                                                                        : student.isCertified
                                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                                        : 'bg-gray-100 text-gray-700 border-gray-200'
                                                                }`}>
                                                                    {student.isCertified ? t('studio.ch.certifiedTick') : `${student.progress}%`}
                                                                </span>
                                                            </div>
                                                            <p className={`text-[11px] truncate mt-0.5 ${
                                                                isSelected ? 'text-gray-300' : 'text-gray-500'
                                                            }`}>
                                                                {lastDM ? lastDM.body : t('studio.ch.noDms')}
                                                            </p>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>

                                {/* Right Pane: Active Thread Chat Feed & Composer */}
                                <div className={`flex-1 flex flex-col bg-white ${
                                    mobileChatView === 'list' ? 'hidden lg:flex' : 'flex'
                                }`}>
                                    {/* Active Thread Header */}
                                    <div className="p-3.5 sm:p-4 border-b-2 border-[#E5E7EB] bg-white flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-2 sm:gap-3">
                                            {/* Mobile Back Button to Conversation List */}
                                            <button
                                                type="button"
                                                onClick={() => setMobileChatView('list')}
                                                className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-extrabold bg-[#111827] text-white rounded hover:bg-black transition-colors min-h-[36px] shrink-0"
                                                title={t('studio.ch.backAll')}
                                            >
                                                <span>←</span>
                                                <span className="hidden xs:inline">{t('studio.ch.conversations')}</span>
                                            </button>
                                            {selectedStudentId === null ? (
                                                <>
                                                    <span className="w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center text-base font-bold shrink-0">
                                                        <MegaphoneIcon className="h-4 w-4" />
                                                    </span>
                                                    <div>
                                                        <h4 className="text-sm font-extrabold text-[#111827]">
                                                            {t('studio.ch.group')}
                                                        </h4>
                                                        <p className="text-[11px] text-gray-500">
                                                            {t('studio.ch.publicThread')}
                                                        </p>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <span className="w-9 h-9 rounded-full bg-[#111827] text-white flex items-center justify-center text-xs font-black shrink-0">
                                                        {selectedStudent?.name?.charAt(0).toUpperCase() || t('studio.ch.sInitial')}
                                                    </span>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <h4 className="text-sm font-extrabold text-[#111827]">
                                                                {selectedStudent?.name || t('studio.pa.student')}
                                                            </h4>
                                                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-300">
                                                                {t('studio.ch.direct')}
                                                            </span>
                                                            {selectedStudent && (
                                                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                                                                    selectedStudent.isCertified
                                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                                                        : 'bg-gray-100 text-gray-700 border-gray-300'
                                                                }`}>
                                                                    {selectedStudent.isCertified ? t('studio.ch.certified100') : t('studio.ch.progressPct', { n: selectedStudent.progress })}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-[11px] text-gray-500">
                                                            {selectedStudent?.email || t('studio.na')} · {t('studio.ch.private')}
                                                        </p>
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {selectedStudentId !== null && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedStudentId(null)}
                                                    className="px-2.5 py-1 text-xs font-bold bg-[#F9FAFB] text-gray-700 border border-[#E5E7EB] rounded hover:bg-gray-100 transition-colors"
                                                >
                                                    {t('studio.ch.backGroup')}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Message History Feed */}
                                    <div ref={chatContainerRef} className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#F9FAFB] min-h-[380px] max-h-[440px]">
                                        {activeThreadMessages.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2">
                                                <MessageCircleIcon className="h-8 w-8 text-gray-400" />
                                                <h5 className="text-sm font-bold text-gray-700">
                                                    {t('studio.ch.noMsgs')}
                                                </h5>
                                                <p className="text-xs text-gray-500 max-w-sm">
                                                    {selectedStudentId === null
                                                        ? t('studio.ch.sendAnn')
                                                        : t('studio.ch.sendDirect', { name: selectedStudent?.name || t('studio.ch.thisStudent') })}
                                                </p>
                                            </div>
                                        ) : (
                                            activeThreadMessages.map((msg) => {
                                                const isInstructorMsg = msg.sender?.role === 'staff' || msg.sender?.role === 'coordinator';
                                                const isMine = msg.sender_id === instructor?.id;

                                                return (
                                                    <div
                                                        key={msg.id}
                                                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                                    >
                                                        <div className="flex items-center gap-1.5 mb-1 px-1">
                                                            <span className="text-[11px] font-extrabold text-gray-800">
                                                                {isMine ? t('studio.ch.you') : msg.sender?.name || t('studio.ch.member')}
                                                            </span>
                                                            {isInstructorMsg && (
                                                                <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-purple-100 text-purple-800 border border-purple-300">
                                                                    {t('studio.pa.lecturer')}
                                                                </span>
                                                            )}
                                                            <span className="text-[10px] text-gray-400">
                                                                {timeAgo(msg.created_at, t, lang)}
                                                            </span>
                                                        </div>
                                                        <div
                                                            className={`max-w-md sm:max-w-lg p-3 rounded-lg border-2 text-xs leading-relaxed ${
                                                                isMine
                                                                    ? 'bg-[#111827] text-white border-[#111827]'
                                                                    : 'bg-white text-[#111827] border-[#E5E7EB]'
                                                            }`}
                                                        >
                                                            <p className="whitespace-pre-wrap break-words">{msg.body}</p>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Composer */}
                                    <form onSubmit={handleSendMessage} className="p-3.5 sm:p-4 border-t-2 border-[#E5E7EB] bg-white flex items-end gap-2.5">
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
                                                    selectedStudentId === null
                                                        ? t('studio.ch.phGroup')
                                                        : t('studio.ch.phDirect', { name: selectedStudent?.name || t('studio.ch.studentLower') })
                                                }
                                                className="w-full p-2.5 bg-[#F9FAFB] border-2 border-[#E5E7EB] rounded-md text-xs text-[#111827] focus:bg-white focus:border-[#111827] focus:outline-none resize-none"
                                            />
                                        </div>
                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim() || isSending}
                                            className="px-4 py-2.5 bg-[#111827] text-white text-xs font-extrabold rounded-md hover:bg-black transition-colors disabled:opacity-40 shrink-0 h-[46px] flex items-center gap-1.5"
                                        >
                                            <span>{isSending ? t('studio.ch.sending') : t('studio.ch.send')}</span>
                                            <span>→</span>
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {courseTab === 'dates' && <CourseDatesPanel course={course} dates={courseDates} />}

                    {courseTab === 'reviews' && (
                        <section className="space-y-4" aria-labelledby="course-reviews-heading">
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-4 sm:p-5">
                                <h2 id="course-reviews-heading" className="text-lg font-extrabold text-[#111827]">
                                    {t('studio.rv.title')}
                                </h2>
                                <p className="mt-1 text-sm text-gray-600">
                                    {reviews.length === 0
                                        ? t('studio.rv.none')
                                        : reviews.length === 1 ? t('studio.rv.one') : t('studio.rv.many', { count: reviews.length })}
                                </p>
                            </div>

                            {reviews.length === 0 ? (
                                <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 text-center text-sm text-gray-600">
                                    {t('studio.rv.empty')}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {reviews.map((review) => (
                                        <article
                                            key={review.id}
                                            className="bg-white rounded-md border-2 border-[#E5E7EB] p-4 sm:p-5"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                                <div>
                                                    <h3 className="text-sm font-bold text-[#111827]">
                                                        {review.user?.name || t('studio.rv.learner')}
                                                    </h3>
                                                    <time
                                                        className="text-xs text-gray-500"
                                                        dateTime={review.created_at}
                                                    >
                                                        {new Date(review.created_at).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                    </time>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="tracking-wide text-amber-500"
                                                        aria-label={t('studio.rv.stars', { n: review.rating })}
                                                    >
                                                        {'★'.repeat(review.rating)}
                                                        <span className="text-[#CBD5E1]">
                                                            {'★'.repeat(5 - review.rating)}
                                                        </span>
                                                    </span>
                                                    <span className="text-sm font-bold text-[#111827]">
                                                        {review.rating}/5
                                                    </span>
                                                </div>
                                            </div>
                                            <p className="mt-3 whitespace-pre-wrap break-words text-sm text-gray-700">
                                                {review.review || t('studio.rv.noFeedback')}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}
                </div>
            )}

            {/* MODE 2: LEARNER PREVIEW MODE */}
            {mode === 'preview' && (
                <div className="space-y-8">
                    {/* Instructor Overlay Banner */}
                    <div className="bg-[#111827] text-white border-2 border-gray-900 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-md bg-[#10B981] text-white flex items-center justify-center text-sm font-extrabold shrink-0">
                                <EyeIcon className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-bold">
                                    {t('studio.pv.banner')} <span className="text-[#10B981]">{activeModule?.title || t('studio.pv.noUnit')}</span>
                                </p>
                                <p className="text-xs text-gray-400">
                                    {t('studio.pv.sub')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {activeModule ? (
                        <iframe
                            title={t('studio.pv.learnerView')}
                            src={`${route('staff.courses.modules.preview', [course.id, activeModule.id])}?embed=course`}
                            className="w-full h-[85vh] border-2 border-[#E5E7EB] rounded-lg bg-white"
                        />
                    ) : (
                        <div className="bg-white rounded-lg border-2 border-[#E5E7EB] p-8 text-center text-sm font-semibold text-gray-500">
                            {t('studio.pv.addTopic')}
                        </div>
                    )}
                </div>
            )}

            {showCoverEditor && course.cover_image_url && (
                <div className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" role="dialog" aria-modal="true">
                    <div className="bg-white rounded-lg border-2 border-[#111827] w-full max-w-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-[#E5E7EB]">
                            <h3 className="font-display font-extrabold text-[#111827]">{t('studio.hp.adjust')}</h3>
                            <p className="text-xs text-gray-500">{t('studio.hp.dragHint')}</p>
                        </div>
                        <div className="p-5 space-y-4">
                            <div
                                className="relative mx-auto w-64 h-64 rounded-lg overflow-hidden border-2 border-[#111827] bg-[#F3F4F6] cursor-grab active:cursor-grabbing touch-none select-none"
                                onPointerDown={(e) => {
                                    e.currentTarget.setPointerCapture(e.pointerId);
                                    coverDrag.current = { px: e.clientX, py: e.clientY, x: coverDraft.x, y: coverDraft.y };
                                }}
                                onPointerMove={(e) => {
                                    const d = coverDrag.current;
                                    if (!d) return;
                                    const size = e.currentTarget.clientWidth;
                                    const clamp = (v) => Math.min(100, Math.max(0, v));
                                    setCoverDraft((c) => ({
                                        ...c,
                                        x: clamp(Math.round(d.x - ((e.clientX - d.px) / size) * 100)),
                                        y: clamp(Math.round(d.y - ((e.clientY - d.py) / size) * 100)),
                                    }));
                                }}
                                onPointerUp={() => { coverDrag.current = null; }}
                                onPointerCancel={() => { coverDrag.current = null; }}
                                onWheel={(e) => {
                                    setCoverDraft((c) => ({ ...c, zoom: Math.min(3, Math.max(1, Number((c.zoom - e.deltaY * 0.002).toFixed(2)))) }));
                                }}
                            >
                                <img
                                    src={course.cover_image_url}
                                    alt=""
                                    draggable={false}
                                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                                    style={{
                                        objectPosition: `${coverDraft.x}% ${coverDraft.y}%`,
                                        transform: `scale(${coverDraft.zoom})`,
                                        transformOrigin: `${coverDraft.x}% ${coverDraft.y}%`,
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-3 text-gray-600">
                                <span className="text-lg font-bold leading-none">&minus;</span>
                                <input
                                    type="range"
                                    min={1}
                                    max={3}
                                    step={0.05}
                                    value={coverDraft.zoom}
                                    onChange={(e) => setCoverDraft({ ...coverDraft, zoom: Number(e.target.value) })}
                                    className="flex-1 accent-[#10B981]"
                                    aria-label={t('studio.hp.zoom')}
                                />
                                <span className="text-lg font-bold leading-none">+</span>
                            </div>
                        </div>
                        <div className="px-5 py-3 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => setCoverDraft({ zoom: 1, x: 50, y: 50 })}
                                className="px-3 py-1.5 text-xs font-bold text-gray-700 bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                            >
                                {t('studio.reset')}
                            </button>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCoverEditor(false)}
                                    className="px-3 py-1.5 text-xs font-bold text-gray-700 bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCoverFit(coverDraft);
                                        router.put(route('staff.courses.cover.update', course.id), {
                                            cover_zoom: coverDraft.zoom,
                                            cover_x: coverDraft.x,
                                            cover_y: coverDraft.y,
                                        }, { preserveScroll: true, onSuccess: () => setShowCoverEditor(false) });
                                    }}
                                    className="px-3 py-1.5 text-xs font-bold bg-[#10B981] hover:bg-[#059669] text-white rounded transition-colors"
                                >
                                    {t('common.save')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 4-Tile Add Activity or Resource Modal */}
            {showActivityModal && activityModalModule && (
                <div className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
                    <div className="bg-white rounded-lg border-2 border-[#111827] w-full max-w-2xl overflow-hidden">
                        {/* Modal Header */}
                        <div className="bg-[#111827] text-white p-5 flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#10B981] block">
                                    {t('studio.am.title')}
                                </span>
                                <h3 className="text-lg font-extrabold font-display">
                                    {t('studio.am.target', { title: activityModalModule.title })}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowActivityModal(false)}
                                className="text-gray-400 hover:text-white text-lg font-bold p-1 rounded transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* 4 Tiles Grid (Safeguard #1 Deep-Linking) */}
                        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Tile 1: Video / URL */}
                            <Link
                                href={`${route('staff.courses.modules.edit', [course.id, activityModalModule.id])}?tab=materials&subtab=subtopics&type=link`}
                                className="p-4 rounded-md border-2 border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#F8FAFC] text-left transition-all group"
                            >
                                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]"><FilmIcon className="h-5 w-5" /></span>
                                <h4 className="font-extrabold text-sm text-[#0F172A] group-hover:text-[#1D4ED8]">
                                    {t('studio.am.videoT')}
                                </h4>
                                <p className="text-xs text-[#475569] mt-1">
                                    {t('studio.am.videoD')}
                                </p>
                                <span className="inline-block mt-3 text-[11px] font-bold text-[#1D4ED8]">
                                    {t('studio.am.videoB')}
                                </span>
                            </Link>

                            {/* Tile 2: Slide / File */}
                            <Link
                                href={`${route('staff.courses.modules.edit', [course.id, activityModalModule.id])}?tab=materials&subtab=subtopics&type=file`}
                                className="p-4 rounded-md border-2 border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#F8FAFC] text-left transition-all group"
                            >
                                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]"><FileTextIcon className="h-5 w-5" /></span>
                                <h4 className="font-extrabold text-sm text-[#0F172A] group-hover:text-[#1D4ED8]">
                                    {t('studio.am.fileT')}
                                </h4>
                                <p className="text-xs text-[#475569] mt-1">
                                    {t('Upload lecture slides, PDF handbooks, or doc worksheets (up to :limit).', { limit: formatMegabytes(maxUploadBytes) })}
                                </p>
                                <span className="inline-block mt-3 text-[11px] font-bold text-[#1D4ED8]">
                                    {t('studio.am.fileB')}
                                </span>
                            </Link>

                            {/* Tile: Discussion Forum subtopic */}
                            <Link
                                href={`${route('staff.courses.modules.edit', [course.id, activityModalModule.id])}?tab=materials&subtab=subtopics&type=forum`}
                                className="p-4 rounded-md border-2 border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#F8FAFC] text-left transition-all group"
                            >
                                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]"><MessageCircleIcon className="h-5 w-5" /></span>
                                <h4 className="font-extrabold text-sm text-[#0F172A] group-hover:text-[#1D4ED8]">
                                    {t('studio.discussionForum')}
                                </h4>
                                <p className="text-xs text-[#475569] mt-1">
                                    {t('studio.am.forumD')}
                                </p>
                                <span className="inline-block mt-3 text-[11px] font-bold text-[#1D4ED8]">
                                    {t('studio.am.forumB')}
                                </span>
                            </Link>

                            {/* Tile: Assignment subtopic */}
                            <Link
                                href={`${route('staff.courses.modules.edit', [course.id, activityModalModule.id])}?tab=materials&subtab=subtopics&type=assignment`}
                                className="p-4 rounded-md border-2 border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#F8FAFC] text-left transition-all group"
                            >
                                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]"><ClipboardCheckIcon className="h-5 w-5" /></span>
                                <h4 className="font-extrabold text-sm text-[#0F172A] group-hover:text-[#1D4ED8]">
                                    {t('studio.am.assignT')}
                                </h4>
                                <p className="text-xs text-[#475569] mt-1">
                                    {t('studio.am.assignD')}
                                </p>
                                <span className="inline-block mt-3 text-[11px] font-bold text-[#1D4ED8]">
                                    {t('studio.am.assignB')}
                                </span>
                            </Link>

                            {/* Tile 3: Optional Practice Quiz */}
                            <button
                                type="button"
                                onClick={() => router.post(route('staff.courses.modules.quizzes.store', [course.id, activityModalModule.id]))}
                                className="p-4 rounded-md border-2 border-[#E5E7EB] hover:border-[#1D4ED8] hover:bg-[#F8FAFC] text-left transition-all group"
                            >
                                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]"><PenLineIcon className="h-5 w-5" /></span>
                                <h4 className="font-extrabold text-sm text-[#0F172A] group-hover:text-[#1D4ED8]">
                                    {t('studio.am.quizT')}
                                </h4>
                                <p className="text-xs text-[#475569] mt-1">
                                    {t('studio.am.quizD')}
                                </p>
                                <span className="inline-block mt-3 text-[11px] font-bold text-[#1D4ED8]">
                                    {t('studio.am.quizB')}
                                </span>
                            </button>

                            {/* Tile 3: Optional Practice Quiz */}
                        </div>

                        {/* Modal Footer */}
                        <div className="bg-[#F9FAFB] border-t-2 border-[#E5E7EB] p-4 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowActivityModal(false)}
                                className="px-4 py-2 bg-white border-2 border-[#E5E7EB] hover:border-[#111827] text-[#111827] text-xs font-bold rounded-md transition-colors"
                            >
                                {t('common.close')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reassign Lecturer Flat Modal */}
            {showReassignModal && (
                <div
                    className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="bg-white border-2 border-[#111827] rounded-lg p-6 max-w-md w-full space-y-4 text-left">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[10px] uppercase font-black px-2 py-0.5 bg-amber-500 text-white rounded">
                                    {t('studio.ra.badge')}
                                </span>
                                <h3 className="font-display text-lg font-extrabold text-[#111827] leading-snug mt-1">
                                    {t('studio.ra.title')}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowReassignModal(false)}
                                className="text-gray-400 hover:text-[#111827] font-bold text-lg leading-none"
                            >
                                &times;
                            </button>
                        </div>

                        <p className="text-xs text-gray-600">
                            {t('studio.ra.subject')} <span className="font-bold text-[#111827]">&ldquo;{course.title}&rdquo;</span>
                            <br />
                            {t('studio.ra.current')} <span className="font-bold text-[#111827]">{instructor?.name || t('studio.ra.unassigned')}</span>
                        </p>

                        <form onSubmit={handleReassign} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-[#111827] mb-1">
                                    {t('studio.ra.select')}
                                </label>
                                <select
                                    value={selectedReassignInstructorId}
                                    onChange={(e) => setSelectedReassignInstructorId(e.target.value)}
                                    required
                                    className="block w-full px-3 py-2 bg-white border-2 border-gray-300 rounded-md text-sm text-[#111827] focus:border-[#111827] focus:outline-none"
                                >
                                    <option value="">{t('studio.ra.choose')}</option>
                                    {instructors.map((ins) => (
                                        <option key={ins.id} value={ins.id}>
                                            {ins.name} ({ins.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
                                <button
                                    type="button"
                                    onClick={() => setShowReassignModal(false)}
                                    disabled={isReassigning}
                                    className="border-2 border-[#E5E7EB] hover:bg-[#F3F4F6] text-[#111827] font-bold text-xs px-4 py-2 rounded transition-colors"
                                >
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={isReassigning || !selectedReassignInstructorId}
                                    className="bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded transition-colors disabled:opacity-50"
                                >
                                    {isReassigning ? t('studio.ra.reassigning') : t('studio.ra.confirm')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {previewChapter && (
                <div
                    className="motion-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setPreviewChapter(null)}
                >
                    <div
                        className="bg-white rounded-xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden border border-[#E5E7EB]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="px-5 py-3 border-b border-[#E5E7EB] flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">{t('studio.pv.learnerPreview')}</p>
                                <h3 className="font-display font-extrabold text-[#111827] truncate">{previewChapter.title}</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewChapter(null)}
                                aria-label={t('studio.pv.closePreview')}
                                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-[#111827] hover:bg-[#F3F4F6] rounded-md transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <iframe
                            title={t('studio.pv.learnerPreview')}
                            src={`${route('staff.courses.modules.preview', [course.id, previewChapter.id])}?embed=1`}
                            className="flex-1 w-full border-0"
                        />
                    </div>
                </div>
            )}

            {previewMaterial && (
                <div className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
                    <div className="bg-white rounded-lg border-2 border-[#111827] w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="bg-[#111827] text-white p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <h3 className="font-extrabold text-sm truncate font-display">
                                    {previewMaterial.title}
                                </h3>
                                {previewMaterial.items ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                        {previewMaterial.items.length === 1 ? t('studio.pm.one') : t('studio.pm.many', { count: previewMaterial.items.length })}
                                    </span>
                                ) : (() => {
                                    const url = safeUrl(previewMaterial.url) || '';
                                    const isPdf = isPdfFile(url, previewMaterial.contentType);
                                    const isVid = isVideoUrl(url, previewMaterial.contentType);
                                    if (getOfficeFileKind(url)) {
                                        return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-orange-50 text-orange-700 border border-orange-200 shrink-0">{getOfficeFileKind(url) === 'ppt' ? 'PPT' : 'DOC'}</span>;
                                    }
                                    if (isPdf) {
                                        return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-50 text-rose-700 border border-rose-200 shrink-0">{t('studio.pm.pdfDoc')}</span>;
                                    }
                                    if (isVid) {
                                        return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-50 text-blue-700 border border-blue-200 shrink-0">{t('studio.pm.videoEmbed')}</span>;
                                    }
                                    return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-50 text-amber-700 border border-amber-200 shrink-0">{t('studio.pm.extLink')}</span>;
                                })()}
                                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-white text-[#111827] border border-gray-300 shrink-0">
                                    {t('studio.mc.preview')}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewMaterial(null)}
                                className="text-gray-400 hover:text-white text-lg font-bold p-1 leading-none transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-4 overflow-y-auto flex-1 bg-[#F9FAFB] space-y-6">
                            {(previewMaterial.items || [previewMaterial]).map((item, itemIdx) => (
                                <div key={itemIdx} className="space-y-2">
                                    {previewMaterial.items && (
                                        <p className="text-sm font-bold text-[#111827]">
                                            {itemIdx + 1}. {item.title}
                                        </p>
                                    )}
                                    {(() => {
                                const url = safeUrl(item.url);
                                const isPdf = isPdfFile(url, item.contentType);
                                const isVid = isVideoUrl(url, item.contentType);

                                if (getOfficeFileKind(url)) {
                                    return <OfficePreview url={url} title={item.title} kind={getOfficeFileKind(url)} />;
                                }

                                if (isPdf) {
                                    return (
                                        <div className="space-y-3">
                                            <div className="p-3 bg-white border-2 border-[#E5E7EB] rounded-md flex items-center justify-between gap-3">
                                                <span className="text-xs font-bold text-gray-700">{t('studio.pm.pdfPreview')}</span>
                                                <a
                                                    href={url}
                                                    download
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-4 py-2 bg-[#111827] hover:bg-gray-800 text-white font-extrabold text-xs rounded transition-colors inline-flex items-center gap-1.5"
                                                >
                                                    <span>⬇ {t('studio.pm.download')}</span>
                                                </a>
                                            </div>
                                            <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-white">
                                                <iframe src={url} title={item.title} className="w-full h-[500px] border-0" />
                                            </div>
                                        </div>
                                    );
                                }

                                if (isVid) {
                                    return (
                                        <div className="aspect-video w-full bg-[#111827] rounded-md overflow-hidden border-2 border-[#E5E7EB]">
                                            <iframe
                                                src={formatEmbedUrl(url)}
                                                title={item.title}
                                                className="w-full h-full border-0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                allowFullScreen
                                            />
                                        </div>
                                    );
                                }

                                return (
                                    <div className="bg-white border-2 border-[#E5E7EB] rounded-md p-8 text-center space-y-4">
                                        <p className="text-sm font-bold text-[#111827]">{t('studio.pm.extRes')}</p>
                                        <p className="text-xs text-gray-600 break-all">{url || t('studio.pm.noUrl')}</p>
                                        {url && (
                                            <a
                                                href={url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block px-5 py-2.5 bg-[#111827] hover:bg-gray-800 text-white font-bold text-xs rounded transition-colors"
                                            >
                                                {t('studio.pm.openLink')}
                                            </a>
                                        )}
                                    </div>
                                );
                                                                })()}
                                </div>
                            ))}
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-white border-t-2 border-[#E5E7EB] flex justify-end">
                            <button
                                type="button"
                                onClick={() => setPreviewMaterial(null)}
                                className="px-4 py-2 bg-[#F3F4F6] hover:bg-gray-200 text-[#111827] font-bold text-xs rounded transition-colors"
                            >
                                {t('studio.pm.closeBtn')}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </StaffLayout>
    );
}