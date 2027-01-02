import { Head, Link, router, usePage } from '@inertiajs/react';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import QuestionCard from '../Partials/QuestionCard';
import QuestionEditForm from '../Partials/QuestionEditForm';
import QuestionForm from '../Partials/QuestionForm';
import { useEffect, useState } from 'react';
import OfficePreview from '@/Components/flat/OfficePreview';
import { formatEmbedUrl, getOfficeFileKind, isPdfFile, isVideoUrl, safeUrl } from '@/Utils/mediaUtils';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import ForumPanel from '@/Components/ForumPanel';
import VideoCheckpointEditor from '@/Components/flat/VideoCheckpointEditor';
import AssignmentSettingsForm from '@/Components/flat/AssignmentSettingsForm';
import AssignmentPanel from '@/Components/AssignmentPanel';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { fileTooLargeMessage, formatMegabytes } from '@/Utils/uploadLimit';
import { MANIPULATIVE_MODES, YEAR_LEVEL_LABELS } from '@/Utils/interactiveModes';
import { useT } from '@/i18n/Preferences';

export default function Edit({ course, module, assessments, quizzes: quizGroups = [] }) {
    const t = useT();
    const quizzes = assessments || [];
    const { maxUploadBytes } = usePage().props;
    const maxUploadLabel = formatMegabytes(maxUploadBytes);
    const [ask, confirmDialog] = useConfirmDialog();

    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const requestedTab = searchParams.get('tab');
    const initialTab = requestedTab === 'quizzes' && searchParams.get('subtab') === 'worksheet'
        ? 'paper'
        : ['materials', 'interactive', 'notes', 'quizzes', 'paper'].includes(requestedTab) ? requestedTab : 'materials';
    const initialSubtab = searchParams.get('subtab') || 'info';
    // Opened from a subtopic's "Edit subtopic" link: show only the subtopic list, without the chapter tabs.
    const focusedSubtopics = requestedTab === 'materials' && initialSubtab === 'subtopics';
    // Opened from "Edit topic": show just the topic details form, without the Chapter Overview / Subtopics buttons.
    // The subtopic list and add form only appear after choosing a type in the "Add an activity or resource" pop-up.
    const showAddSection = searchParams.has('type');
    // Opened from a subtopic's "Edit subtopic": show only that subtopic's own material and edit form.
    const targetLessonId = Number(searchParams.get('lesson')) || null;
    // Opened from "Optional Practice Quiz": show only the chapter quiz, without the tab bar or the on/off switch.
    const focusedQuiz = requestedTab === 'quizzes' && searchParams.get('subtab') !== 'worksheet';
    // Opened from the popup's "Optional Practice Quiz": show only the quiz that was just created.
    const requestedQuizId = Number(searchParams.get('quiz')) || null;
    const focusedDetails = requestedTab === 'materials' && initialSubtab === 'info' && searchParams.has('subtab');
    const requestedType = searchParams.get('type');
    const initialType = ['file', 'forum', 'assignment'].includes(requestedType) ? requestedType : 'link';

    // Active tab, in learner order: 'materials' | 'interactive' | 'notes' | 'quizzes' | 'paper'
    const [activeTab, setActiveTab] = useState(initialTab);

    // Materials Sub-Tab: 'info' | 'subtopics'
    const [materialsSubTab, setMaterialsSubTab] = useState(initialSubtab);
    const [previewMaterial, setPreviewMaterial] = useState(null);

    const [details, setDetails] = useState({
        title: module.title || '',
        description: module.description || '',
        duration_minutes: module.duration != null ? Math.round(module.duration / 60) : '',
    });
    const set = (key, value) => setDetails((prev) => ({ ...prev, [key]: value }));
    const [modErrors, setModErrors] = useState({});
    const [modSaving, setModSaving] = useState(false);
    const [fileAlert, setFileAlert] = useState(null);
    const [isDragging, setIsDragging] = useState(false);

    const [showAddQuiz, setShowAddQuiz] = useState(false);
    const [showQuizSection, setShowQuizSection] = useState(quizzes.length > 0 || initialTab === 'quizzes');
    const [editingId, setEditingId] = useState(null);
    const [editErrors, setEditErrors] = useState({});
    const [editSaving, setEditSaving] = useState(false);
    const [toast, setToast] = useState(null);

    // The course-wide final exam lives on its own page now; keep old ?tab=assessment links working.
    useEffect(() => {
        if (requestedTab === 'assessment') {
            router.visit(route('staff.courses.assessments.index', course.id), { replace: true });
        }
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 3500);
        return () => clearTimeout(timer);
    }, [toast]);

    // A file dropped just outside an upload box would otherwise open in the browser and close this page.
    useEffect(() => {
        const ignoreDrop = (event) => event.preventDefault();
        window.addEventListener('dragover', ignoreDrop);
        window.addEventListener('drop', ignoreDrop);
        return () => {
            window.removeEventListener('dragover', ignoreDrop);
            window.removeEventListener('drop', ignoreDrop);
        };
    }, []);

    const pop = (text) => setToast({ id: Date.now(), text });

    const handleFile = (file, apply, inputId = null) => {
        if (!file) return;
        if (file.size > maxUploadBytes) {
            setFileAlert(fileTooLargeMessage(file, maxUploadBytes));
            if (inputId) {
                const input = document.getElementById(inputId);
                if (input) input.value = '';
            }
            return;
        }
        setFileAlert(null);
        apply(file);
    };

    const saveDetails = (e, goToSubtopics = false) => {
        e?.preventDefault();
        setModSaving(true);
        setModErrors({});
        router.post(route('staff.courses.modules.update', [course, module.id]), {
            _method: 'put',
            title: details.title,
            description: details.description,
            duration_minutes: details.duration_minutes === '' ? null : details.duration_minutes,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page) => {
                const updated = page?.props?.module;
                if (updated) {
                    setDetails({
                        title: updated.title || '',
                        description: updated.description || '',
                        duration_minutes: updated.duration != null ? Math.round(updated.duration / 60) : '',
                    });
                }
                pop(t('Module details saved.'));
                if (goToSubtopics) {
                    setMaterialsSubTab('subtopics');
                }
            },
            onError: (errs) => setModErrors(errs),
            onFinish: () => setModSaving(false),
        });
    };

    const lessons = module.lessons || [];
    const isForumModule = module.content_type === 'forum';
    const [openForumLessonId, setOpenForumLessonId] = useState(null);

    // Latihan Kertas & Kuiz (learner tab 4): 'mini' = Kuiz Pantas, 'paper' = Imbasan Kertas
    const savedWorksheet = module.worksheet || null;
    const [worksheetMode, setWorksheetMode] = useState(!savedWorksheet ? 'auto' : savedWorksheet.enabled === false ? 'off' : 'custom');
    const [worksheetDraft, setWorksheetDraft] = useState({
        instruction: savedWorksheet?.instruction || '',
        placeholder: savedWorksheet?.placeholder || '',
        reference_url: savedWorksheet?.reference_url || '',
        accepted_answers: savedWorksheet?.accepted_answers?.length ? savedWorksheet.accepted_answers : [''],
    });
    const [worksheetSaving, setWorksheetSaving] = useState(false);
    const [worksheetErrors, setWorksheetErrors] = useState({});

    const setWorksheetField = (key, value) => setWorksheetDraft((prev) => ({ ...prev, [key]: value }));
    const setWorksheetAnswer = (index, value) =>
        setWorksheetDraft((prev) => ({
            ...prev,
            accepted_answers: prev.accepted_answers.map((answer, i) => (i === index ? value : answer)),
        }));

    const saveWorksheet = () => {
        setWorksheetSaving(true);
        setWorksheetErrors({});
        const worksheet =
            worksheetMode === 'auto'
                ? null
                : worksheetMode === 'off'
                ? { enabled: false }
                : {
                      enabled: true,
                      instruction: worksheetDraft.instruction,
                      placeholder: worksheetDraft.placeholder,
                      reference_url: worksheetDraft.reference_url,
                      accepted_answers: worksheetDraft.accepted_answers,
                  };
        router.post(route('staff.courses.modules.update', [course, module.id]), { _method: 'put', worksheet }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => pop(t('Paper scan saved.')),
            onError: (errs) => setWorksheetErrors(errs),
            onFinish: () => setWorksheetSaving(false),
        });
    };

    // Nota Ringkas (learner tab 3): per-subtopic notes live in lessons.content, chapter notes in modules.transcript
    const noteLessons = lessons.filter((l) => l.content_type !== 'forum');
    const [notesDraft, setNotesDraft] = useState(() => Object.fromEntries(lessons.map((l) => [l.id, l.content || ''])));
    const [chapterNotes, setChapterNotes] = useState(module.transcript || '');
    const [notesSavingId, setNotesSavingId] = useState(null);

    const saveLessonNotes = (lesson) => {
        setNotesSavingId(lesson.id);
        router.put(route('staff.courses.modules.lessons.update', [course, module.id, lesson.id]), {
            content: notesDraft[lesson.id] ?? '',
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => pop(t('Notes saved for ":title".', { title: lesson.title })),
            onFinish: () => setNotesSavingId(null),
        });
    };

    const saveChapterNotes = () => {
        setNotesSavingId('chapter');
        router.post(route('staff.courses.modules.update', [course, module.id]), {
            _method: 'put',
            transcript: chapterNotes,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => pop(t('Chapter notes saved.')),
            onFinish: () => setNotesSavingId(null),
        });
    };
    const [forumPostFirst, setForumPostFirst] = useState(false);
    const [forumSaving, setForumSaving] = useState(false);
    const [forumRefresh, setForumRefresh] = useState(0);

    // Aktiviti Interaktif: null = automatic for the course level, [] = off, [ids] = chosen activities
    const initialModes = Array.isArray(module.interactive_modes) ? module.interactive_modes : null;
    const [interactiveEnabled, setInteractiveEnabled] = useState(!(initialModes && initialModes.length === 0));
    const [interactiveSelected, setInteractiveSelected] = useState(initialModes || []);
    const [interactiveSaving, setInteractiveSaving] = useState(false);

    const toggleInteractiveMode = (id) =>
        setInteractiveSelected((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));

    const saveInteractive = () => {
        setInteractiveSaving(true);
        router.post(route('staff.courses.modules.update', [course, module.id]), {
            _method: 'put',
            interactive_modes: !interactiveEnabled ? [] : interactiveSelected.length > 0 ? interactiveSelected : null,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => pop(t('Interactive activities saved.')),
            onFinish: () => setInteractiveSaving(false),
        });
    };

    // Nota Ringkas and Latihan Kertas & Kuiz are optional tabs the instructor can hide from learners.
    const [notesEnabled, setNotesEnabled] = useState(module.notes_enabled !== false);
    const [quizzesEnabled, setQuizzesEnabled] = useState(module.quizzes_enabled !== false);

    const saveTabVisibility = (field, value, setter, label) => {
        setter(value);
        router.post(route('staff.courses.modules.update', [course, module.id]), {
            _method: 'put',
            [field]: value,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => pop(t(value ? 'topic.tabShown' : 'topic.tabHidden', { label })),
            onError: () => setter(!value),
        });
    };

    const renderTabVisibilityToggle = (field, value, setter, label, offHelp) => (
        <label className="flex items-center gap-3 p-4 rounded-md border-2 border-[#E5E7EB] cursor-pointer">
            <input
                type="checkbox"
                checked={value}
                onChange={(e) => saveTabVisibility(field, e.target.checked, setter, label)}
                className="h-5 w-5 accent-[#10B981]"
            />
            <span>
                <span className="block font-extrabold text-sm text-[#111827]">{t('Include :label in this chapter', { label })}</span>
                <span className="block text-xs text-gray-500 font-semibold">{offHelp}</span>
            </span>
        </label>
    );

    const interactiveSummary = !interactiveEnabled
        ? t('Hidden from learners')
        : interactiveSelected.length > 0
        ? t(interactiveSelected.length === 1 ? 'topic.activitiesChosenOne' : 'topic.activitiesChosenMany', { count: interactiveSelected.length })
        : t(module.activity_key ? 'Made for this topic' : 'Automatic for course level');
    const [newLesson, setNewLesson] = useState({
        title: '',
        content: '',
        content_type: initialType,
        content_url: '',
        file: null,
        post_first_message: false,
        checkpoints: [],
    });
    const [lessonErrors, setLessonErrors] = useState({});
    const [lessonSaving, setLessonSaving] = useState(false);
    const [editingLessonId, setEditingLessonId] = useState(null);
    const [showAddMaterialForm, setShowAddMaterialForm] = useState(false);
    // Assignments: adding one inside a subtopic, editing settings, and reviewing submissions.
    const [showAddAssignment, setShowAddAssignment] = useState(false);
    const [editingAssignmentId, setEditingAssignmentId] = useState(null);
    const [openAssignmentId, setOpenAssignmentId] = useState(null);
    const [assignmentSaving, setAssignmentSaving] = useState(false);
    const [assignmentErrors, setAssignmentErrors] = useState({});

    const assignmentOptions = (onDone) => ({
        preserveScroll: true,
        forceFormData: true,
        onSuccess: onDone,
        onError: (errs) => setAssignmentErrors(errs),
        onFinish: () => setAssignmentSaving(false),
    });

    const addAssignmentSubtopic = (values) => {
        setAssignmentSaving(true);
        setAssignmentErrors({});
        router.post(route('staff.courses.modules.assignments.store', [course.id, module.id]), values, assignmentOptions(() => {
            setNewLesson((p) => ({ ...p, content_type: 'link' }));
            pop(t('Assignment added.'));
        }));
    };

    const addAssignmentMaterial = (values) => {
        setAssignmentSaving(true);
        setAssignmentErrors({});
        router.post(route('staff.courses.modules.lessons.assignments.store', [course.id, module.id, targetLessonId]), values, assignmentOptions(() => {
            setShowAddAssignment(false);
            pop(t('Assignment added.'));
        }));
    };

    const saveAssignment = (assignment, values) => {
        setAssignmentSaving(true);
        setAssignmentErrors({});
        router.post(route('staff.courses.assignments.update', [course.id, assignment.id]), { ...values, _method: 'put' }, assignmentOptions(() => {
            setEditingAssignmentId(null);
            pop(t('Assignment updated.'));
        }));
    };
    const [materialDraft, setMaterialDraft] = useState({ title: '', content_type: 'link', content_url: '', file: null });
    const [materialErrors, setMaterialErrors] = useState({});
    const [materialSaving, setMaterialSaving] = useState(false);
    const [editingMaterialId, setEditingMaterialId] = useState(null);
    const [renamingSubtopic, setRenamingSubtopic] = useState(false);
    const [subtopicTitleDraft, setSubtopicTitleDraft] = useState('');
    const [subtopicTitleError, setSubtopicTitleError] = useState('');
    const [subtopicTitleSaving, setSubtopicTitleSaving] = useState(false);

    const [renamingQuizId, setRenamingQuizId] = useState(null);
    const [quizTitleDraft, setQuizTitleDraft] = useState('');
    const [quizTitleSaving, setQuizTitleSaving] = useState(false);
    const [addingToQuizId, setAddingToQuizId] = useState(requestedQuizId);

    const saveQuizTitle = (e, quizId) => {
        e.preventDefault();
        setQuizTitleSaving(true);
        router.put(route('staff.courses.modules.quizzes.update', [course.id, module.id, quizId]), { title: quizTitleDraft.trim() }, {
            preserveScroll: true,
            onSuccess: () => setRenamingQuizId(null),
            onFinish: () => setQuizTitleSaving(false),
        });
    };

    const deleteQuizGroup = (quiz) => {
        ask({
            title: t('Delete this quiz?'),
            message: t('The quiz and all of its questions will be removed.'),
            confirmLabel: t('Delete quiz'),
            onConfirm: () =>
                router.delete(route('staff.courses.modules.quizzes.destroy', [course.id, module.id, quiz.id]), {
                    preserveScroll: true,
                }),
        });
    };

    const saveSubtopicTitle = (e) => {
        e.preventDefault();
        setSubtopicTitleSaving(true);
        setSubtopicTitleError('');
        router.put(route('staff.courses.modules.lessons.update', [course.id, module.id, targetLessonId]), { title: subtopicTitleDraft.trim() }, {
            preserveScroll: true,
            onSuccess: () => setRenamingSubtopic(false),
            onError: (errs) => setSubtopicTitleError(errs.title || t('Could not rename the subtopic.')),
            onFinish: () => setSubtopicTitleSaving(false),
        });
    };

    const resetMaterialForm = () => {
        setMaterialDraft({ title: '', content_type: 'link', content_url: '', file: null });
        setEditingMaterialId(null);
        setShowAddMaterialForm(false);
        setMaterialErrors({});
    };

    const startMaterialEdit = (m) => {
        setMaterialDraft({
            title: m.title || '',
            content_type: String(m.content_url || '').startsWith('/storage/') ? 'file' : 'link',
            content_url: String(m.content_url || '').startsWith('/storage/') ? '' : m.content_url || '',
            file: null,
        });
        setEditingLessonId(null);
        setEditingMaterialId(m.id);
        setMaterialErrors({});
        setShowAddMaterialForm(true);
    };

    const submitMaterial = (e) => {
        e.preventDefault();
        setMaterialSaving(true);
        setMaterialErrors({});
        const payload = {
            title: materialDraft.title,
            content_url: materialDraft.content_type === 'link' ? materialDraft.content_url : '',
            file: materialDraft.content_type === 'file' ? materialDraft.file : null,
        };
        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: resetMaterialForm,
            onError: (errs) => setMaterialErrors(errs),
            onFinish: () => setMaterialSaving(false),
        };

        if (editingMaterialId) {
            router.post(
                route('staff.courses.modules.lessons.materials.update', [course.id, module.id, targetLessonId, editingMaterialId]),
                { ...payload, _method: 'put' },
                options
            );
        } else {
            router.post(route('staff.courses.modules.lessons.materials.store', [course.id, module.id, targetLessonId]), payload, options);
        }
    };

    const deleteTargetLesson = () => {
        ask({
            title: t('Delete subtopic?'),
            message: t('":title" and all its materials will be removed. This cannot be undone.', { title: targetLesson.title }),
            confirmLabel: t('Delete subtopic'),
            onConfirm: () =>
                router.delete(route('staff.courses.modules.lessons.destroy', [course, module.id, targetLesson.id]), {
                    onSuccess: () => router.visit(route('staff.courses.edit', course.id)),
                }),
        });
    };

    const removeMaterial = (m) => {
        ask({
            title: t('Delete material?'),
            message: t('This material will be removed from the subtopic. This cannot be undone.'),
            confirmLabel: t('Delete material'),
            onConfirm: () =>
                router.delete(route('staff.courses.modules.lessons.materials.destroy', [course.id, module.id, targetLessonId, m.id]), {
                    preserveScroll: true,
                }),
        });
    };
    const [lessonDraft, setLessonDraft] = useState({});
    const [lessonEditErrors, setLessonEditErrors] = useState({});
    const [lessonEditSaving, setLessonEditSaving] = useState(false);

    const submitLesson = (e) => {
        e?.preventDefault();
        setLessonSaving(true);
        setLessonErrors({});
        router.post(route('staff.courses.modules.lessons.store', [course, module.id]), {
            title: newLesson.title,
            content: newLesson.content,
            content_type: newLesson.content_type,
            content_url: newLesson.content_url,
            file: newLesson.file,
            post_first_message: newLesson.content_type === 'forum' && newLesson.post_first_message,
            checkpoints: newLesson.content_type === 'link' && isVideoUrl(newLesson.content_url) ? newLesson.checkpoints : [],
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setNewLesson({ title: '', content: '', content_type: 'link', content_url: '', file: null, post_first_message: false, checkpoints: [] });
                setFileAlert(null);
                pop(t('Subtopic added.'));
            },
            onError: (errs) => setLessonErrors(errs),
            onFinish: () => setLessonSaving(false),
        });
    };

    const startLessonEdit = (l) => {
        setEditingMaterialId(null);
        setShowAddMaterialForm(false);
        setEditingLessonId(l.id);
        setLessonEditErrors({});
        setLessonDraft({
            title: l.title || '',
            content: l.content || '',
            content_type: ['file', 'forum'].includes(l.content_type) ? l.content_type : 'link',
            content_url: l.content_url || '',
            file: null,
        });
    };

    const targetLesson = targetLessonId ? lessons.find((x) => x.id === targetLessonId) ?? null : null;


    const saveLessonEdit = (l) => {
        setLessonEditSaving(true);
        setLessonEditErrors({});
        router.put(route('staff.courses.modules.lessons.update', [course, module.id, l.id]), {
            title: lessonDraft.title,
            content: lessonDraft.content,
            content_type: lessonDraft.content_type,
            content_url: lessonDraft.content_url,
            file: lessonDraft.file,
            post_first_message: lessonDraft.content_type === 'forum' && Boolean(lessonDraft.post_first_message),
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { setEditingLessonId(null); pop(t('Subtopic updated.')); },
            onError: (errs) => setLessonEditErrors(errs),
            onFinish: () => setLessonEditSaving(false),
        });
    };

    const deleteLesson = (l) => {
        ask({
            title: t('Delete subtopic?'),
            message: t('":title" and its materials will be removed. This cannot be undone.', { title: l.title }),
            confirmLabel: t('Delete subtopic'),
            onConfirm: () =>
                router.delete(route('staff.courses.modules.lessons.destroy', [course, module.id, l.id]), {
                    preserveScroll: true,
                    preserveState: true,
                }),
        });
    };

    const saveEdit = (q, data) => {
        setEditSaving(true);
        setEditErrors({});
        router.put(route('staff.courses.assessments.update', [course, q.id]), {
            module_id: q.module_id ?? null,
            ...data,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setEditingId(null),
            onError: (errs) => setEditErrors(errs),
            onFinish: () => setEditSaving(false),
        });
    };

    const deleteQuiz = (q) => {
        ask({
            title: t('Delete question?'),
            message: t('This quiz question will be removed. This cannot be undone.'),
            confirmLabel: t('Delete question'),
            onConfirm: () =>
                router.delete(route('staff.courses.assessments.destroy', [course, q.id]), {
                    preserveScroll: true,
                    preserveState: true,
                }),
        });
    };

    const renderLessonEditForm = (l) => (
                                                    <div key={l.id} className="bg-white p-4 rounded-md border-2 border-amber-400 space-y-3">
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            <div className="sm:col-span-2">
                                                                <label className="block text-xs font-bold text-[#111827] mb-1">{t('Subtopic Title')}</label>
                                                                <input
                                                                    type="text"
                                                                    value={lessonDraft.title}
                                                                    onChange={(e) => setLessonDraft((p) => ({ ...p, title: e.target.value }))}
                                                                    className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                                />
                                                                {lessonEditErrors.title && <p className="mt-1 text-red-600 text-xs font-medium">{lessonEditErrors.title}</p>}
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs font-bold text-[#111827] mb-1">{t('Material')}</label>
                                                                <select
                                                                    value={lessonDraft.content_type}
                                                                    onChange={(e) => {
                                                                        setLessonDraft((p) => ({ ...p, content_type: e.target.value, file: e.target.value === 'link' ? null : p.file }));
                                                                        if (e.target.value === 'link') setFileAlert(null);
                                                                    }}
                                                                    className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                                >
                                                                    <option value="link">{t('External Link')}</option>
                                                                    <option value="file">{t('Upload Material')}</option>
                                                                    <option value="forum">{t('Discussion Forum')}</option>
                                                                </select>
                                                            </div>
                                                            <div className={`sm:col-span-2 ${lessonDraft.content_type === 'forum' ? '' : 'hidden'}`}>
                                                                <label className="block text-xs font-bold text-[#111827] mb-1">
                                                                    {lessonDraft.content_type === 'forum' ? t('Forum description (a question or instruction for learners)') : t('Quick Notes (study notes shown in tab 3)')}
                                                                </label>
                                                                <textarea
                                                                    rows={2}
                                                                    value={lessonDraft.content}
                                                                    onChange={(e) => setLessonDraft((p) => ({ ...p, content: e.target.value }))}
                                                                    className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none resize-y"
                                                                />
                                                                {lessonDraft.content_type === 'forum' && (
                                                                    <label className="mt-2 flex items-center gap-2 text-xs font-bold text-[#111827] cursor-pointer">
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={Boolean(lessonDraft.post_first_message)}
                                                                            onChange={(e) => setLessonDraft((p) => ({ ...p, post_first_message: e.target.checked }))}
                                                                            className="h-4 w-4 accent-[#10B981]"
                                                                        />
                                                                        {t('Also post this as the first message in the forum')}
                                                                    </label>
                                                                )}
                                                            </div>
                                                            {lessonDraft.content_type === 'forum' ? (
                                                            <div className="sm:col-span-2 p-3 rounded-md border-2 border-[#E5E7EB] bg-white text-xs font-semibold text-gray-600">
                                                                💬 {t('Learners will see a discussion board here where they can talk with each other. No link or file needed.')}
                                                            </div>
                                                            ) : lessonDraft.content_type === 'link' ? (
                                                            <div className="sm:col-span-2 space-y-2">
                                                                <label className="block text-xs font-bold text-[#111827] mb-1">{t('Media URL (YouTube, Vimeo, or direct video)')}</label>
                                                                <input
                                                                    type="text"
                                                                    value={lessonDraft.content_url}
                                                                    onChange={(e) => setLessonDraft((p) => ({ ...p, content_url: e.target.value }))}
                                                                    placeholder="https://www.youtube.com/watch?v=..."
                                                                    className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                                />
                                                                {safeUrl(lessonDraft.content_url) && formatEmbedUrl(lessonDraft.content_url) && isVideoUrl(lessonDraft.content_url) && (
                                                                    <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-[#111827] animate-fade-in mt-2">
                                                                        <div className="p-2 bg-[#1F2937] text-white flex items-center justify-between text-xs font-bold border-b border-gray-700">
                                                                            <div className="inline-flex items-center gap-1.5">
                                                                                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse-dot" />
                                                                                <span>{t('Live Subtopic Video Preview')}</span>
                                                                            </div>
                                                                            <span className="text-gray-400 text-[11px]">{t('Inline playback')}</span>
                                                                        </div>
                                                                        <div className="aspect-video w-full">
                                                                            <iframe
                                                                                src={formatEmbedUrl(lessonDraft.content_url)}
                                                                                title={t('Subtopic Preview')}
                                                                                className="w-full h-full border-0"
                                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                                                allowFullScreen
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            ) : (
                                                            <div className="sm:col-span-2">
                                                                <label className="block text-xs font-bold text-[#111827] mb-1">{t('Upload material (mp4, PDF, DOCX, PPTX up to :limit)', { limit: maxUploadLabel })}</label>
                                                                <input
                                                                    id="lesson-edit-file-input"
                                                                    type="file"
                                                                    className="hidden"
                                                                    accept=".mp4,.mov,.webm,.m4v,.pdf,.doc,.docx,.ppt,.pptx"
                                                                    onChange={(e) => {
                                                                        if (e.target.files?.[0]) handleFile(e.target.files[0], (f) => setLessonDraft((p) => ({ ...p, file: f })), 'lesson-edit-file-input');
                                                                    }}
                                                                />
                                                                <div
                                                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                                                    onDragLeave={() => setIsDragging(false)}
                                                                    onDrop={(e) => {
                                                                        e.preventDefault();
                                                                        setIsDragging(false);
                                                                        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0], (f) => setLessonDraft((p) => ({ ...p, file: f })), 'lesson-edit-file-input');
                                                                    }}
                                                                    onClick={() => document.getElementById('lesson-edit-file-input').click()}
                                                                    className={`border-2 border-dashed rounded-md p-4 text-center cursor-pointer transition-colors ${
                                                                        isDragging ? 'border-[#10B981] bg-emerald-50' : 'border-[#E5E7EB] hover:border-[#10B981] bg-[#F9FAFB]'
                                                                    }`}
                                                                >
                                                                    {lessonDraft.file ? (
                                                                        <div className="text-xs text-emerald-700 font-bold">{t('New file: :name', { name: lessonDraft.file.name })}</div>
                                                                    ) : (
                                                                        <p className="text-xs text-gray-600"><span className="font-bold text-[#10B981]">{t('Click to upload')}</span> {t('or drag and drop')}</p>
                                                                    )}
                                                                </div>
                                                                {lessonEditErrors.file && <p className="mt-1 text-red-600 text-xs font-medium">{lessonEditErrors.file}</p>}
                                                                {fileAlert && <p className="mt-1 text-xs font-bold text-red-600">{fileAlert}</p>}
                                                            </div>
                                                            )}
                                                        </div>
                                                        {isVideoUrl(lessonDraft.content_url) && (
                                                            <VideoCheckpointEditor
                                                                checkpoints={l.checkpoints}
                                                                saveUrl={route('staff.courses.modules.lessons.checkpoints.update', [course.id, module.id, l.id])}
                                                            />
                                                        )}
                                                        <div className="flex justify-end space-x-2 pt-1">
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditingLessonId(null)}
                                                                disabled={lessonEditSaving}
                                                                className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50"
                                                            >
                                                                {t('Cancel')}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => saveLessonEdit(l)}
                                                                disabled={lessonEditSaving}
                                                                className="px-4 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md transition-colors disabled:opacity-50"
                                                            >
                                                                {lessonEditSaving ? t('Saving...') : t('Save Changes')}
                                                            </button>
                                                        </div>
                                                    </div>
    );

    const currentMaterialUrl = editingMaterialId
        ? (targetLesson?.materials || []).find((m) => m.id === editingMaterialId)?.content_url ?? null
        : null;

    const renderMaterialForm = () => (
                                                <form onSubmit={submitMaterial} className="bg-white p-4 rounded-md border-2 border-amber-400 space-y-3">
                                                    <div>
                                                        <label className="block text-xs font-bold text-[#111827] mb-1">{t('Material Title (optional)')}</label>
                                                        <input
                                                            type="text"
                                                            value={materialDraft.title}
                                                            onChange={(e) => setMaterialDraft((p) => ({ ...p, title: e.target.value }))}
                                                            className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-bold text-[#111827] mb-1">{t('Material')}</label>
                                                        <select
                                                            value={materialDraft.content_type}
                                                            onChange={(e) => setMaterialDraft((p) => ({ ...p, content_type: e.target.value, file: null }))}
                                                            className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                        >
                                                            <option value="link">{t('External Link')}</option>
                                                            <option value="file">{t('Upload Material')}</option>
                                                        </select>
                                                    </div>
                                                    {materialDraft.content_type === 'link' ? (
                                                        <div className="space-y-2">
                                                            <label className="block text-xs font-bold text-[#111827] mb-1">{t('Media URL (YouTube, Vimeo, or direct video)')}</label>
                                                            <input
                                                                type="text"
                                                                value={materialDraft.content_url}
                                                                onChange={(e) => setMaterialDraft((p) => ({ ...p, content_url: e.target.value }))}
                                                                placeholder="https://www.youtube.com/watch?v=..."
                                                                className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                            />
                                                            {safeUrl(materialDraft.content_url) && formatEmbedUrl(materialDraft.content_url) && isVideoUrl(materialDraft.content_url) && (
                                                                <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-[#111827] animate-fade-in mt-2">
                                                                    <div className="p-2 bg-[#1F2937] text-white flex items-center justify-between text-xs font-bold border-b border-gray-700">
                                                                        <div className="inline-flex items-center gap-1.5">
                                                                            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse-dot" />
                                                                            <span>{t('Live Subtopic Video Preview')}</span>
                                                                        </div>
                                                                        <span className="text-gray-400 text-[11px]">{t('Inline playback')}</span>
                                                                    </div>
                                                                    <div className="aspect-video w-full">
                                                                        <iframe
                                                                            src={formatEmbedUrl(materialDraft.content_url)}
                                                                            title={t('Material Preview')}
                                                                            className="w-full h-full border-0"
                                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                                            allowFullScreen
                                                                        />
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div>
                                                            <label className="block text-xs font-bold text-[#111827] mb-1">{t('Upload material (mp4, PDF, DOCX, PPTX up to :limit)', { limit: maxUploadLabel })}</label>
                                                            <input
                                                                id="material-file-input"
                                                                type="file"
                                                                className="hidden"
                                                                accept=".mp4,.mov,.webm,.m4v,.pdf,.doc,.docx,.ppt,.pptx"
                                                                onChange={(e) => {
                                                                    if (e.target.files?.[0]) handleFile(e.target.files[0], (f) => setMaterialDraft((p) => ({ ...p, file: f })), 'material-file-input');
                                                                }}
                                                            />
                                                            <div
                                                                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                                                onDragLeave={() => setIsDragging(false)}
                                                                onDrop={(e) => {
                                                                    e.preventDefault();
                                                                    setIsDragging(false);
                                                                    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0], (f) => setMaterialDraft((p) => ({ ...p, file: f })), 'material-file-input');
                                                                }}
                                                                onClick={() => document.getElementById('material-file-input').click()}
                                                                className={`border-2 border-dashed rounded-md p-4 text-center cursor-pointer transition-colors ${
                                                                    isDragging ? 'border-[#10B981] bg-emerald-50' : 'border-[#E5E7EB] hover:border-[#10B981] bg-[#F9FAFB]'
                                                                }`}
                                                            >
                                                                {materialDraft.file ? (
                                                                    <div className="text-xs text-emerald-700 font-bold">{t('Selected: :name', { name: materialDraft.file.name })}</div>
                                                                ) : editingMaterialId && currentMaterialUrl ? (
                                                                    <div className="text-xs text-gray-700 font-bold">
                                                                        {t('Current file: :name', { name: currentMaterialUrl.split('/').pop() })}
                                                                        <span className="block font-medium text-gray-500 mt-0.5">{t('Click to replace it')}</span>
                                                                    </div>
                                                                ) : (
                                                                    <p className="text-xs text-gray-600"><span className="font-bold text-[#10B981]">{t('Click to upload')}</span> {t('or drag and drop')}</p>
                                                                )}
                                                            </div>
                                                            {fileAlert && <p className="mt-1 text-xs font-bold text-red-600">{fileAlert}</p>}
                                                        </div>
                                                    )}
                                                    {materialErrors.content_url && <p className="text-red-600 text-xs font-medium">{materialErrors.content_url}</p>}
                                                    {materialErrors.file && <p className="text-red-600 text-xs font-medium">{materialErrors.file}</p>}
                                                    {editingMaterialId && isVideoUrl(currentMaterialUrl) && (
                                                        <VideoCheckpointEditor
                                                            checkpoints={(targetLesson?.materials || []).find((m) => m.id === editingMaterialId)?.checkpoints}
                                                            saveUrl={route('staff.courses.modules.lessons.materials.checkpoints.update', [course.id, module.id, targetLessonId, editingMaterialId])}
                                                        />
                                                    )}
                                                    <div className="flex justify-end space-x-2 pt-1">
                                                        <button
                                                            type="button"
                                                            onClick={resetMaterialForm}
                                                            className="px-4 py-2 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md transition-colors"
                                                        >
                                                            {t('Cancel')}
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            disabled={materialSaving}
                                                            className="px-4 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md transition-colors disabled:opacity-50"
                                                        >
                                                            {materialSaving ? t('Saving...') : editingMaterialId ? t('Save Changes') : t('Add Material')}
                                                        </button>
                                                    </div>
                                                </form>
    );

    return (
        <StaffLayout>
            {confirmDialog}
            <Head title={t('Module: :title', { title: module.title })} />

            <div className="max-w-4xl mx-auto space-y-8">
                {/* Module Header Bar */}
                <div>
                    <CourseBackLink
                        href={route('staff.courses.edit', course)}
                        label={t('Back to Course')}
                    />

                    <div className="mt-4 mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold rounded bg-[#111827] px-2 py-0.5 text-white">{t('Topic :n', { n: module.order || 1 })}</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight font-display">
                        {details.title || module.title}
                    </h1>
                </div>

                {isForumModule && (
                    <div className="space-y-3">
                        <div className="bg-white rounded-md border-2 border-[#10B981] p-5 space-y-3">
                            <div>
                                <label htmlFor="forum-title" className="block text-sm font-extrabold text-[#111827] mb-1">{t('Forum title')}</label>
                                <input
                                    id="forum-title"
                                    type="text"
                                    value={details.title}
                                    onChange={(e) => set('title', e.target.value)}
                                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label htmlFor="forum-description" className="block text-sm font-extrabold text-[#111827]">
                                    {t('Forum description')}
                                </label>
                                <p className="text-xs font-semibold text-gray-500 mt-0.5">
                                    {t('A question or instruction learners see at the top of this forum, to get the discussion started.')}
                                </p>
                            </div>
                            <textarea
                                id="forum-description"
                                rows={3}
                                value={details.description}
                                onChange={(e) => set('description', e.target.value)}
                                placeholder={t('e.g. Share one real-life example of a fraction and explain it.')}
                                className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <label className="flex items-center gap-2 text-xs font-bold text-[#111827] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={forumPostFirst}
                                        onChange={(e) => setForumPostFirst(e.target.checked)}
                                        className="h-4 w-4 accent-[#10B981]"
                                    />
                                    {t('Also post this as the first message in the forum')}
                                </label>
                                <button
                                    type="button"
                                    disabled={forumSaving || !details.title?.trim()}
                                    onClick={() => {
                                        setForumSaving(true);
                                        router.post(route('staff.courses.modules.update', [course, module.id]), {
                                            _method: 'put',
                                            title: details.title,
                                            description: details.description,
                                            post_first_message: forumPostFirst && Boolean(details.description?.trim()),
                                        }, {
                                            preserveScroll: true,
                                            preserveState: true,
                                            onSuccess: () => {
                                                pop(t('Forum saved.'));
                                                setForumPostFirst(false);
                                                setForumRefresh((n) => n + 1);
                                            },
                                            onFinish: () => setForumSaving(false),
                                        });
                                    }}
                                    className="px-5 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-sm disabled:opacity-50"
                                >
                                    {forumSaving ? t('Saving...') : t('Save Forum')}
                                </button>
                            </div>
                        </div>
                        <ForumPanel
                            key={forumRefresh}
                            courseId={course.id}
                            coverImage={course.cover_image_url}
                            coverZoom={course.cover_zoom}
                            coverX={course.cover_x}
                            coverY={course.cover_y}
                            moduleId={module.id}
                            title={details.title || module.title}
                            description={details.description}
                        />
                    </div>
                )}

                {/* Tab bar: mirrors the 4 steps learners see for this chapter */}
                {!isForumModule && !focusedSubtopics && !focusedQuiz && (
                    <div
                        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
                        role="tablist"
                        aria-label={t('Chapter content, in the same order learners see it')}
                    >
                        {[
                            { key: 'materials', label: t('Chapter Setting'), hint: t(lessons.length === 1 ? 'topic.subtopicCountOne' : 'topic.subtopicCountMany', { count: lessons.length }) },
                            { key: 'interactive', label: t('Interactive Activities'), hint: interactiveSummary },
                            { key: 'notes', label: t('Quick Notes'), hint: notesEnabled ? t(':done of :total with notes', { done: lessons.filter((l) => l.content?.trim()).length, total: lessons.length }) : t('Hidden from learners') },
                            { key: 'paper', label: t('Paper Scan'), hint: quizzesEnabled ? t('Written task with photo upload') : t('Hidden from learners') },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                role="tab"
                                aria-selected={activeTab === tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`text-left px-4 py-3 rounded-md border-2 transition-colors ${
                                    activeTab === tab.key
                                        ? 'bg-[#111827] border-[#111827] text-white'
                                        : 'bg-white border-[#E5E7EB] text-[#111827] hover:border-[#10B981]'
                                }`}
                            >
                                <span className="block font-extrabold text-sm font-display">{tab.label}</span>
                                <span className={`block text-xs mt-0.5 font-semibold ${activeTab === tab.key ? 'text-gray-300' : 'text-gray-500'}`}>
                                    {tab.hint}
                                </span>
                            </button>
                        ))}
                    </div>
                )}

                {/* CARD 1: MODULE & LEARNING MATERIALS */}
                {!isForumModule && activeTab === 'materials' && (
                    <div className="space-y-6">
                        {/* 2-Step Sub-Tab Pill Switcher */}
                        <div className={`flex flex-wrap gap-2 ${focusedSubtopics || focusedDetails ? 'hidden' : ''}`}>
                            <button
                                type="button"
                                onClick={() => setMaterialsSubTab('info')}
                                className={`px-4 py-2 rounded-md text-xs font-extrabold border-2 transition-colors ${
                                    materialsSubTab === 'info'
                                        ? 'bg-[#10B981] border-[#10B981] text-white'
                                        : 'bg-white border-[#E5E7EB] text-gray-700 hover:border-[#10B981]'
                                }`}
                            >
                                {t('1. Chapter Overview Media')}
                            </button>
                            <button
                                type="button"
                                onClick={() => setMaterialsSubTab('subtopics')}
                                className={`px-4 py-2 rounded-md text-xs font-extrabold border-2 transition-colors ${
                                    materialsSubTab === 'subtopics'
                                        ? 'bg-[#10B981] border-[#10B981] text-white'
                                        : 'bg-white border-[#E5E7EB] text-gray-700 hover:border-[#10B981]'
                                }`}
                            >
                                {t('2. Subtopic Lessons & Materials (:count)', { count: lessons.length })}
                            </button>
                        </div>

                        {/* Sub-tab A: Module Info */}
                        {materialsSubTab === 'info' && (
                            <form onSubmit={(e) => saveDetails(e, false)} className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-5">
                                <div className="border-b-2 border-[#E5E7EB] pb-4">
                                    <div className="flex items-center gap-2.5">
                                        <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                            {t('1. Chapter Overview Media')}
                                        </h2>
                                        <span className="bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-bold uppercase px-2 py-0.5 rounded text-gray-700">
                                            {t('REQUIRED')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {t('Primary introductory video or reference link shown when a learner first opens this chapter.')}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-[#111827] mb-2">{t('Topic / Module Title')} <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        value={details.title}
                                        onChange={(e) => set('title', e.target.value)}
                                        required
                                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                    />
                                    {modErrors.title && <p className="mt-2 text-red-600 text-sm font-medium">{modErrors.title}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-[#111827] mb-2">{t('Description')}</label>
                                    <textarea
                                        rows={4}
                                        value={details.description}
                                        onChange={(e) => set('description', e.target.value)}
                                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors resize-none"
                                    />
                                    {modErrors.description && <p className="mt-2 text-red-600 text-sm font-medium">{modErrors.description}</p>}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-[#111827] mb-2">{t('Duration (minutes, optional)')}</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={1440}
                                            value={details.duration_minutes}
                                            onChange={(e) => set('duration_minutes', e.target.value)}
                                            placeholder={t('e.g. 12')}
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none transition-colors"
                                        />
                                        {modErrors.duration_minutes && <p className="mt-2 text-red-600 text-sm font-medium">{modErrors.duration_minutes}</p>}
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t-2 border-[#E5E7EB]">
                                    <button
                                        type="submit"
                                        disabled={modSaving}
                                        className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-gray-700 bg-[#F3F4F6] hover:bg-gray-200 border border-[#E5E7EB] rounded-md transition-colors disabled:opacity-50"
                                    >
                                        {modSaving ? t('Saving...') : t('Save Details')}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={modSaving}
                                        onClick={(e) => saveDetails(e, true)}
                                        className="w-full sm:w-auto px-6 py-2.5 text-xs font-bold text-white bg-[#10B981] hover:bg-emerald-600 rounded-md transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
                                    >
                                        <span>{modSaving ? t('Saving...') : t('Save Details & Next: Add Materials')}</span>
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Sub-tab B: Subtopics & Materials */}
                        {materialsSubTab === 'subtopics' && (
                            <div className="space-y-6">
                                {/* Current Unit Main Video Preview if attached */}
                                {!showAddSection && !targetLesson && module.media_url && safeUrl(module.media_url) && isVideoUrl(module.media_url) && (
                                    <div className="bg-white rounded-md border-2 border-[#E5E7EB] overflow-hidden animate-fade-in">
                                        <div className="p-4 bg-[#F9FAFB] border-b-2 border-[#E5E7EB] flex items-center justify-between">
                                            <div className="inline-flex items-center gap-2">
                                                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse-dot" />
                                                <span className="text-sm font-extrabold text-[#111827] font-display">{t('Unit Main Media Stage')}</span>
                                            </div>
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('Inline Playback Active')}</span>
                                        </div>
                                        <div className="aspect-video bg-[#111827]">
                                            <iframe
                                                src={formatEmbedUrl(module.media_url)}
                                                title={module.title}
                                                className="w-full h-full border-0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                allowFullScreen
                                            />
                                        </div>
                                    </div>
                                )}

                                {!showAddSection && !targetLesson && lessons.length > 0 && (
                                    <ul className="bg-white rounded-md border-2 border-[#E5E7EB] divide-y-2 divide-[#E5E7EB]">
                                        {lessons.map((lesson) => (
                                            <li key={lesson.id}>
                                                <a
                                                    href={`?tab=materials&subtab=subtopics&lesson=${lesson.id}`}
                                                    className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm font-bold text-[#111827] hover:bg-[#F9FAFB]"
                                                >
                                                    <span className="min-w-0">{lesson.title}</span>
                                                    <span className="shrink-0 text-xs text-[#047857]">{t('Edit')}</span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {!showAddSection && !targetLesson && (
                                    <div className="bg-white rounded-md border-2 border-dashed border-[#E5E7EB] p-8 text-center space-y-4">
                                        {lessons.length === 0 && (
                                            <div>
                                                <p className="text-base font-extrabold text-[#111827] font-display">{t('No subtopics yet')}</p>
                                                <p className="mt-1 text-sm text-gray-500">{t('Add the first activity for this topic.')}</p>
                                            </div>
                                        )}
                                        <div className="flex flex-wrap justify-center gap-2">
                                            {[['link', t('Add Video / Link')], ['file', t('Add File')], ['forum', t('Add Forum')], ['assignment', t('Add Assignment')]].map(([type, label]) => (
                                                <a
                                                    key={type}
                                                    href={`?tab=materials&subtab=subtopics&type=${type}`}
                                                    className="px-4 py-2 text-xs font-bold text-[#111827] bg-white border-2 border-[#E5E7EB] hover:border-[#10B981] rounded-md"
                                                >
                                                    {label}
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className={`bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 ${showAddSection || targetLesson ? '' : 'hidden'}`}>
                                    <div className="hidden">
                                        <div>
                                            <h2 className="text-xl font-extrabold text-[#111827] font-display">
                                                {t('2. Subtopic Lessons & Downloadable Materials (PDFs, Slides & Extra Videos)')}
                                            </h2>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {t('Add individual subtopics, downloadable PDF notes, or supplementary links inside this chapter.')}
                                            </p>
                                        </div>
                                        <span className="text-xs font-bold bg-[#111827] text-white px-2.5 py-1 rounded shrink-0">
                                            {t(lessons.length === 1 ? 'topic.itemOne' : 'topic.itemMany', { count: lessons.length })}
                                        </span>
                                    </div>

                                    {targetLesson && (() => {
                                        const typeLabel = (type, url) => {
                                            if (type === 'forum') return t('FORUM');
                                            if (type === 'assignment') return t('ASSIGNMENT');
                                            const officeKind = getOfficeFileKind(url);
                                            if (officeKind === 'ppt') return 'PPT';
                                            if (officeKind === 'doc') return 'DOC';
                                            if (type === 'pdf' || type === 'file' || isPdfFile(url, type)) return t('PDF');
                                            if (type === 'video' || isVideoUrl(url, type)) return t('VIDEO');
                                            return t('LINK');
                                        };
                                        const rows = [
                                            {
                                                key: `lesson-${targetLesson.id}`,
                                                primary: true,
                                                title: targetLesson.title,
                                                url: targetLesson.content_url,
                                                type: targetLesson.content_type,
                                                assignment: targetLesson.assignment,
                                            },
                                            ...(targetLesson.materials || []).map((m) => ({
                                                key: `material-${m.id}`,
                                                primary: false,
                                                material: m,
                                                title: m.title || m.content_url,
                                                url: m.content_url,
                                                type: m.content_type,
                                                assignment: m.assignment,
                                            })),
                                        ];
                                        return (
                                            <div className="mb-8">
                                                {renamingSubtopic ? (
                                                    <div className="mb-3">
                                                        <form onSubmit={saveSubtopicTitle} className="w-full space-y-2">
                                                                <input
                                                                    type="text"
                                                                    autoFocus
                                                                    value={subtopicTitleDraft}
                                                                    onChange={(e) => setSubtopicTitleDraft(e.target.value)}
                                                                    className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-lg font-bold text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                                />
                                                                {subtopicTitleError && <p className="text-red-600 text-xs font-medium">{subtopicTitleError}</p>}
                                                                <div className="flex items-center gap-2">
                                                                    <button
                                                                        type="submit"
                                                                        disabled={subtopicTitleSaving || !subtopicTitleDraft.trim()}
                                                                        className="px-3 py-1.5 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                                                                    >
                                                                        {subtopicTitleSaving ? t('Saving...') : t('Save')}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setRenamingSubtopic(false)}
                                                                        className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md"
                                                                    >
                                                                        {t('Cancel')}
                                                                    </button>
                                                                </div>
                                                            </form>
                                                    </div>
                                                ) : (
                                                    <div className="mb-3">
                                                        <p className="text-2xl sm:text-3xl font-extrabold text-[#111827] font-display">
                                                            {targetLesson.title}
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSubtopicTitleDraft(targetLesson.title);
                                                                    setSubtopicTitleError('');
                                                                    setRenamingSubtopic(true);
                                                                }}
                                                                className="relative -top-1 ml-3 align-middle px-2.5 py-1 text-xs font-semibold font-sans text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                                            >
                                                                {t('Rename')}
                                                            </button>
                                                        </p>
                                                    </div>
                                                )}
                                                <div className="flex items-start justify-between gap-3 mb-4">
                                                    <div>
                                                        <h2 className="text-base font-extrabold text-[#111827] font-display">
                                                            {t('Materials in this Subtopic')}
                                                        </h2>
                                                        <p className="text-xs text-gray-500 mt-0.5">
                                                            {t('Videos, PDFs and links learners will see, one after another, in this subtopic.')}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs font-bold bg-[#111827] text-white px-2.5 py-1 rounded shrink-0">
                                                        {t(rows.length === 1 ? 'topic.itemOne' : 'topic.itemMany', { count: rows.length })}
                                                    </span>
                                                </div>
                                                <div className="space-y-3">
                                                    {rows.map((row, rIdx) => (
                                                        <div key={row.key} className="space-y-3">
                                                        <div className="bg-[#F9FAFB] p-4 rounded-md border-2 border-[#E5E7EB]">
                                                            <div className="flex justify-between items-start gap-2">
                                                                <p className="text-sm font-bold text-[#111827]">
                                                                    {rIdx + 1}. {row.title}
                                                                </p>
                                                                <div className="flex items-center gap-2 shrink-0">
                                                                    {row.url && row.type !== 'forum' && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setPreviewMaterial({ title: row.title, url: row.url, contentType: row.type })}
                                                                            className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors text-gray-700"
                                                                        >
                                                                            {t('Preview')}
                                                                        </button>
                                                                    )}
                                                                    {row.assignment && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setOpenAssignmentId((cur) => (cur === row.assignment.id ? null : row.assignment.id))}
                                                                            className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors text-gray-700"
                                                                        >
                                                                            {openAssignmentId === row.assignment.id ? t('Hide submissions') : t('Submissions')}
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (row.assignment) {
                                                                                setAssignmentErrors({});
                                                                                setEditingAssignmentId((cur) => (cur === row.assignment.id ? null : row.assignment.id));
                                                                            } else if (row.primary) {
                                                                                startLessonEdit(targetLesson);
                                                                            } else {
                                                                                startMaterialEdit(row.material);
                                                                            }
                                                                        }}
                                                                        className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors text-[#111827]"
                                                                    >
                                                                        {t('Edit')}
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => (row.primary ? deleteTargetLesson() : removeMaterial(row.material))}
                                                                        className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors text-[#DC2626] hover:!bg-[#FEF2F2]"
                                                                    >
                                                                        {t('Delete')}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-gray-600">
                                                                <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB]">{typeLabel(row.type, row.url)}</span>
                                                            </div>
                                                        </div>
                                                        {row.assignment && editingAssignmentId === row.assignment.id && (
                                                            <div className="bg-white p-4 rounded-md border-2 border-[#F59E0B]">
                                                                <AssignmentSettingsForm
                                                                    initial={{ ...row.assignment, title: row.title }}
                                                                    onSubmit={(values) => saveAssignment(row.assignment, values)}
                                                                    onCancel={() => setEditingAssignmentId(null)}
                                                                    saving={assignmentSaving}
                                                                    errors={assignmentErrors}
                                                                    submitLabel={t('Save changes')}
                                                                />
                                                            </div>
                                                        )}
                                                        {row.assignment && openAssignmentId === row.assignment.id && (
                                                            <div className="bg-white p-4 rounded-md border-2 border-[#E5E7EB]">
                                                                <AssignmentPanel courseId={course.id} assignmentId={row.assignment.id} />
                                                            </div>
                                                        )}
                                                        {row.primary && editingLessonId === targetLesson.id && renderLessonEditForm(targetLesson)}
                                                        {!row.primary && editingMaterialId === row.material.id && renderMaterialForm()}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    <div className={targetLesson ? 'space-y-3 mb-8' : 'hidden'}>
                                        {lessons.length > 0 ? (
                                            (targetLesson ? lessons.filter((x) => x.id === targetLesson.id) : lessons).map((l, li) => (
                                                editingLessonId === l.id ? (
                                                    targetLesson ? null : renderLessonEditForm(l)
                                                ) : targetLesson ? null : (
                                                    <div key={l.id} className="bg-[#F9FAFB] p-4 rounded-md border-2 border-[#E5E7EB]">
                                                        <div className="flex justify-between items-start gap-2">
                                                            <p className="text-sm font-bold text-[#111827]">
                                                                <span className="text-[#10B981] mr-1">{li + 1}.</span> {l.title}
                                                            </p>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                {(l.content_url || l.file) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setPreviewMaterial({
                                                                            title: l.title,
                                                                            url: l.content_url,
                                                                            contentType: l.content_type,
                                                                        })}
                                                                        className="px-2.5 py-1 text-xs font-extrabold text-[#111827] bg-white border border-[#E5E7EB] hover:border-[#111827] rounded transition-colors"
                                                                    >
                                                                        {t('Preview')}
                                                                    </button>
                                                                )}
                                                                {l.content_type === 'forum' && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setOpenForumLessonId((cur) => (cur === l.id ? null : l.id))}
                                                                        className="px-2.5 py-1 text-xs font-extrabold text-[#111827] bg-white border border-[#E5E7EB] hover:border-[#111827] rounded transition-colors"
                                                                    >
                                                                        {openForumLessonId === l.id ? t('Hide discussion') : `💬 ${t('View discussion')}`}
                                                                    </button>
                                                                )}
                                                                <button onClick={() => startLessonEdit(l)} className="text-amber-700 hover:text-amber-800 text-xs font-bold">{t('Edit')}</button>
                                                                <button onClick={() => deleteLesson(l)} className="text-red-600 hover:text-red-700 text-xs font-bold">{t('Delete')}</button>
                                                            </div>
                                                        </div>
                                                        <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-bold text-gray-500">
                                                            {l.content_type && <span className="px-2 py-0.5 rounded-md bg-white border border-[#E5E7EB] uppercase">{l.content_type}</span>}
                                                        </div>
                                                        {l.content_type === 'forum' && openForumLessonId === l.id && (
                                                            <div className="mt-3">
                                                                <ForumPanel courseId={course.id} moduleId={module.id} lessonId={l.id} title={l.title} description={l.content} />
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            ))
                                        ) : (
                                            <div className="text-center py-10 bg-[#F9FAFB] rounded-md border-2 border-[#E5E7EB] border-dashed">
                                                <p className="text-gray-500 font-medium text-sm">{t('No subtopics yet. Add the first one below.')}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Add Subtopic Form */}
                                    {targetLesson && (
                                        <div className="space-y-4">
                                            {!showAddMaterialForm || editingMaterialId ? (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingLessonId(null);
                                                        setEditingMaterialId(null);
                                                        setMaterialDraft({ title: '', content_type: 'link', content_url: '', file: null });
                                                        setShowAddMaterialForm(true);
                                                    }}
                                                    className="px-4 py-2 text-xs font-bold text-white bg-[#111827] hover:bg-gray-800 rounded-md transition-colors"
                                                >
                                                    {t('Add Material')}
                                                </button>
                                            ) : (
                                                renderMaterialForm()
                                            )}
                                            {!showAddMaterialForm && !showAddAssignment && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setAssignmentErrors({}); setShowAddAssignment(true); }}
                                                    className="ml-2 px-4 py-2 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-md transition-colors"
                                                >
                                                    {t('Add Assignment')}
                                                </button>
                                            )}
                                            {showAddAssignment && (
                                                <div className="bg-white p-4 rounded-md border-2 border-[#F59E0B] space-y-3">
                                                    <h3 className="text-sm font-extrabold text-[#111827] font-display">{t('Add an assignment to this subtopic')}</h3>
                                                    <AssignmentSettingsForm
                                                        onSubmit={addAssignmentMaterial}
                                                        onCancel={() => setShowAddAssignment(false)}
                                                        saving={assignmentSaving}
                                                        errors={assignmentErrors}
                                                        submitLabel={t('Add assignment')}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!targetLesson && newLesson.content_type === 'assignment' && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-bold text-[#111827] font-display">{t('Add Assignment')}</h3>
                                            <p className="text-xs text-gray-500">
                                                {t('Learners upload their work for this subtopic. You can review and grade the submissions afterwards.')}
                                            </p>
                                            <AssignmentSettingsForm
                                                onSubmit={addAssignmentSubtopic}
                                                onCancel={() => setNewLesson((p) => ({ ...p, content_type: 'link' }))}
                                                saving={assignmentSaving}
                                                errors={assignmentErrors}
                                                submitLabel={t('Add assignment')}
                                            />
                                        </div>
                                    )}

                                    <form onSubmit={submitLesson} className={`space-y-4 ${targetLesson || newLesson.content_type === 'assignment' ? 'hidden' : ''}`}>
                                        <h3 className="text-lg font-bold text-[#111827] font-display">{t('Add Subtopic with Materials')}</h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-bold text-[#111827] mb-2">{t('Subtopic Title')} <span className="text-red-500">*</span></label>
                                                <input
                                                    type="text"
                                                    value={newLesson.title}
                                                    onChange={(e) => setNewLesson((p) => ({ ...p, title: e.target.value }))}
                                                    required
                                                    placeholder={t('e.g. What is phishing?')}
                                                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md sm:text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                />
                                                {lessonErrors.title && <p className="mt-2 text-red-600 text-sm font-medium">{lessonErrors.title}</p>}
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-bold text-[#111827] mb-2">
                                                    {newLesson.content_type === 'forum' ? t('Forum description (a question or instruction for learners)') : t('Quick Notes (study notes shown in tab 3)')}
                                                </label>
                                                <textarea
                                                    rows={newLesson.content_type === 'forum' ? 3 : 2}
                                                    value={newLesson.content}
                                                    onChange={(e) => setNewLesson((p) => ({ ...p, content: e.target.value }))}
                                                    placeholder={newLesson.content_type === 'forum' ? t('e.g. Share one real-life example of a fraction and explain it.') : t('Key points learners should remember (optional)')}
                                                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md sm:text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                />
                                                {newLesson.content_type === 'forum' && (
                                                    <label className="mt-2 flex items-center gap-2 text-xs font-bold text-[#111827] cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={Boolean(newLesson.post_first_message)}
                                                            onChange={(e) => setNewLesson((p) => ({ ...p, post_first_message: e.target.checked }))}
                                                            className="h-4 w-4 accent-[#10B981]"
                                                        />
                                                        {t('Also post this as the first message in the forum')}
                                                    </label>
                                                )}
                                            </div>
                                            {requestedType === 'link' ? (
                                                <div className="sm:col-span-2">
                                                    <div className="inline-flex rounded-md border-2 border-[#E5E7EB] p-0.5 bg-[#F3F4F6]" role="group" aria-label={t('Material Type')}>
                                                        {[
                                                            { id: 'link', label: t('Paste a video link') },
                                                            { id: 'file', label: t('Upload a video file') },
                                                        ].map((option) => (
                                                            <button
                                                                key={option.id}
                                                                type="button"
                                                                aria-pressed={newLesson.content_type === option.id}
                                                                onClick={() => {
                                                                    setNewLesson((p) => ({ ...p, content_type: option.id, file: option.id === 'link' ? null : p.file }));
                                                                    setFileAlert(null);
                                                                }}
                                                                className={`px-4 py-2 text-xs font-bold rounded transition-colors ${
                                                                    newLesson.content_type === option.id ? 'bg-[#111827] text-white' : 'text-[#111827] hover:bg-white'
                                                                }`}
                                                            >
                                                                {option.label}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : !['file', 'forum', 'assignment'].includes(requestedType) && (
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-bold text-[#111827] mb-2">{t('Material Type')}</label>
                                                <select
                                                    value={newLesson.content_type}
                                                    onChange={(e) => {
                                                        setNewLesson((p) => ({ ...p, content_type: e.target.value, file: e.target.value === 'link' ? null : p.file }));
                                                        if (e.target.value === 'link') setFileAlert(null);
                                                    }}
                                                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md sm:text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                >
                                                    <option value="link">{t('External Link (YouTube, Vimeo, mp4)')}</option>
                                                    <option value="file">{t('Upload Material (PDF, DOCX, Video)')}</option>
                                                    <option value="assignment">{t('Assignment (learners upload a file)')}</option>
                                                    {newLesson.content_type === 'forum' && (
                                                        <option value="forum">{t('Discussion Forum')}</option>
                                                    )}
                                                </select>
                                            </div>
                                            )}
                                            {newLesson.content_type === 'forum' ? (
                                            <div className="sm:col-span-2 p-3 rounded-md border-2 border-[#E5E7EB] bg-white text-xs font-semibold text-gray-600">
                                            💬 {t('Learners will see a discussion board here where they can talk with each other. No link or file needed.')}
                                                            </div>
                                                            ) : newLesson.content_type === 'link' ? (
                                            <div className="sm:col-span-2 space-y-2">
                                                <label className="block text-sm font-bold text-[#111827] mb-2">{t('Media URL (YouTube, Vimeo, or direct video)')}</label>
                                                <input
                                                    type="text"
                                                    value={newLesson.content_url}
                                                    onChange={(e) => setNewLesson((p) => ({ ...p, content_url: e.target.value }))}
                                                    placeholder={t('https://... (YouTube, Vimeo, or direct mp4)')}
                                                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md sm:text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                />
                                                {safeUrl(newLesson.content_url) && formatEmbedUrl(newLesson.content_url) && isVideoUrl(newLesson.content_url) && (
                                                    <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-[#111827] animate-fade-in mt-2">
                                                        <div className="p-2 bg-[#1F2937] text-white flex items-center justify-between text-xs font-bold border-b border-gray-700">
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse-dot" />
                                                                <span>{t('Live Subtopic Video Preview')}</span>
                                                            </div>
                                                            <span className="text-gray-400 text-[11px]">{t('Inline playback')}</span>
                                                        </div>
                                                        <div className="aspect-video w-full">
                                                            <iframe
                                                                src={formatEmbedUrl(newLesson.content_url)}
                                                                title={t('New Subtopic Preview')}
                                                                className="w-full h-full border-0"
                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                                allowFullScreen
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                                {newLesson.content_type === 'link' && isVideoUrl(newLesson.content_url) && (
                                                    <VideoCheckpointEditor
                                                        checkpoints={newLesson.checkpoints}
                                                        onSave={(checkpoints) => setNewLesson((p) => ({ ...p, checkpoints }))}
                                                    />
                                                )}
                                            </div>
                                            ) : (
                                            <div className="sm:col-span-2">
                                                <label className="block text-sm font-bold text-[#111827] mb-2">{t('Upload material (mp4, PDF, DOCX, PPTX up to :limit)', { limit: maxUploadLabel })}</label>
                                                <input
                                                    id="lesson-file-input"
                                                    type="file"
                                                    className="hidden"
                                                    accept={requestedType === 'link' ? '.mp4,.mov,.webm,.m4v' : requestedType === 'file' ? '.pdf,.doc,.docx,.ppt,.pptx' : '.mp4,.mov,.webm,.m4v,.pdf,.doc,.docx,.ppt,.pptx'}
                                                    onChange={(e) => {
                                                        if (e.target.files?.[0]) handleFile(e.target.files[0], (f) => setNewLesson((p) => ({ ...p, file: f })), 'lesson-file-input');
                                                    }}
                                                />
                                                <div
                                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                                    onDragLeave={() => setIsDragging(false)}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        setIsDragging(false);
                                                        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0], (f) => setNewLesson((p) => ({ ...p, file: f })), 'lesson-file-input');
                                                    }}
                                                    onClick={() => document.getElementById('lesson-file-input').click()}
                                                    className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${
                                                        isDragging ? 'border-[#10B981] bg-emerald-50' : 'border-[#E5E7EB] hover:border-[#10B981] bg-[#F9FAFB]'
                                                    }`}
                                                >
                                                    {newLesson.file ? (
                                                        <div className="text-sm text-emerald-700 font-bold">{t('Selected: :name', { name: newLesson.file.name })}</div>
                                                    ) : (
                                                        <div className="space-y-1 text-sm text-gray-600">
                                                            <p><span className="font-bold text-[#10B981]">{t('Click to upload')}</span> {t('or drag and drop')}</p>
                                                            <p className="text-xs text-gray-500">{t('mp4, PDF, DOC, DOCX, PPT, PPTX up to :limit', { limit: maxUploadLabel })}</p>
                                                        </div>
                                                    )}
                                                </div>
                                                {lessonErrors.file && <p className="mt-2 text-red-600 text-sm font-medium">{lessonErrors.file}</p>}
                                                {fileAlert && <p className="mt-2 text-sm font-bold text-red-600">{fileAlert}</p>}
                                            </div>
                                            )}
                                        </div>
                                        <div className="flex justify-end pt-2">
                                            <button
                                                type="submit"
                                                disabled={lessonSaving}
                                                className="px-6 py-3 text-sm font-bold text-white bg-[#111827] hover:bg-gray-800 rounded-md transition-colors disabled:opacity-50"
                                            >
                                                {lessonSaving ? t('Adding...') : t('Add Subtopic')}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* CARD: AKTIVITI INTERAKTIF */}
                {!isForumModule && activeTab === 'interactive' && (
                    <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-xl font-extrabold text-[#111827] font-display">{t('Interactive Activities')}</h2>
                                <span className="bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-bold uppercase px-2 py-0.5 rounded text-gray-700">
                                    {t('OPTIONAL')}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 font-semibold mt-1">
                                {t('Step 2 on the learner page. Choose whether this chapter has hands-on activities and which ones learners see.')}
                            </p>
                        </div>

                        <label className="flex items-center gap-3 p-4 rounded-md border-2 border-[#E5E7EB] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={interactiveEnabled}
                                onChange={(e) => setInteractiveEnabled(e.target.checked)}
                                className="h-5 w-5 accent-[#10B981]"
                            />
                            <span>
                                <span className="block font-extrabold text-sm text-[#111827]">{t('Include :label in this chapter', { label: t('Interactive Activities') })}</span>
                                <span className="block text-xs text-gray-500 font-semibold">
                                    {t('Turn off to hide step 2 completely. Learners go from Video straight to :notes.', { notes: t('Quick Notes') })}
                                </span>
                            </span>
                        </label>

                        {interactiveEnabled && (
                            <div className="space-y-5">
                                <p className="text-xs font-bold text-gray-500">
                                    {t(
                                        module.activity_key
                                            ? 'Learners get the activity made for this topic. Tick any below to add them as extra practice.'
                                            : 'Select the activities to offer. Leave all unticked to use the automatic activity for the course level.'
                                    )}
                                </p>
                                {Object.entries(YEAR_LEVEL_LABELS).map(([year, label]) => {
                                    const modes = MANIPULATIVE_MODES.filter((m) => String(m.year) === year);
                                    if (modes.length === 0) return null;
                                    return (
                                        <div key={year}>
                                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-500 mb-2">{label}</p>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {modes.map((mode) => {
                                                    const on = interactiveSelected.includes(mode.id);
                                                    return (
                                                        <label
                                                            key={mode.id}
                                                            className={`flex items-start gap-3 p-3 rounded-md border-2 cursor-pointer transition-colors ${
                                                                on ? 'border-[#10B981] bg-[#D1FAE5]' : 'border-[#E5E7EB] hover:border-[#111827]'
                                                            }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={on}
                                                                onChange={() => toggleInteractiveMode(mode.id)}
                                                                className="mt-1 h-4 w-4 accent-[#10B981]"
                                                            />
                                                            <span>
                                                                <span className="block font-extrabold text-sm text-[#111827]">{mode.shortLabel}</span>
                                                                <span className="block text-xs text-gray-600 font-semibold">{mode.title}</span>
                                                            </span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="flex justify-end pt-2 border-t-2 border-[#E5E7EB]">
                            <button
                                type="button"
                                onClick={saveInteractive}
                                disabled={interactiveSaving}
                                className="px-5 py-2.5 rounded-md bg-[#10B981] hover:bg-[#059669] text-white transition-colors font-extrabold text-sm disabled:opacity-50"
                            >
                                {interactiveSaving ? t('Saving...') : t('Save Activities')}
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB 3: NOTA RINGKAS */}
                {!isForumModule && activeTab === 'notes' && (
                    <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h2 className="text-xl font-extrabold text-[#111827] font-display">{t('Quick Notes')}</h2>
                                <span className="bg-[#F3F4F6] border border-[#E5E7EB] text-xs font-bold uppercase px-2 py-0.5 rounded text-gray-700">
                                    {t('OPTIONAL')}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500 font-semibold mt-1">
                                {t('Short study notes learners read after the video. Each subtopic has its own notes, shown when that subtopic is selected. Chapter notes appear when a subtopic has none.')}
                            </p>
                        </div>

                        {renderTabVisibilityToggle('notes_enabled', notesEnabled, setNotesEnabled, t('Quick Notes'), t('Turn off to hide this tab. Learners will not see the study notes step for this chapter.'))}

                        {noteLessons.length === 0 ? (
                            <div className="text-center py-8 bg-[#F9FAFB] rounded-md border-2 border-dashed border-[#E5E7EB]">
                                <p className="text-sm font-semibold text-gray-500">
                                    {t('No subtopics yet. Add one under Chapter Setting, then write its notes here.')}
                                </p>
                            </div>
                        ) : (
                            noteLessons.map((l, li) => {
                                const dirty = (notesDraft[l.id] ?? '') !== (l.content || '');
                                return (
                                    <div key={l.id} className="space-y-2">
                                        <label htmlFor={`notes-${l.id}`} className="block text-sm font-extrabold text-[#111827]">
                                            <span className="text-[#10B981] mr-1">{li + 1}.</span>{l.title}
                                        </label>
                                        <textarea
                                            id={`notes-${l.id}`}
                                            rows={5}
                                            value={notesDraft[l.id] ?? ''}
                                            onChange={(e) => setNotesDraft((prev) => ({ ...prev, [l.id]: e.target.value }))}
                                            placeholder={t('Key points learners should remember. Start a line with - for a bullet.')}
                                            className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                                        />
                                        <div className="flex justify-end">
                                            <button
                                                type="button"
                                                onClick={() => saveLessonNotes(l)}
                                                disabled={!dirty || notesSavingId === l.id}
                                                className="px-4 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-xs disabled:bg-[#9CA3AF]"
                                            >
                                                {notesSavingId === l.id ? t('Saving...') : t('Save Notes')}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}

                        <div className="space-y-2 pt-5 border-t-2 border-[#E5E7EB]">
                            <label htmlFor="chapter-notes" className="block text-sm font-extrabold text-[#111827]">
                                {t('Chapter notes (fallback)')}
                            </label>
                            <textarea
                                id="chapter-notes"
                                rows={4}
                                value={chapterNotes}
                                onChange={(e) => setChapterNotes(e.target.value)}
                                placeholder={t('Shown when the selected subtopic has no notes of its own.')}
                                className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                            />
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={saveChapterNotes}
                                    disabled={chapterNotes === (module.transcript || '') || notesSavingId === 'chapter'}
                                    className="px-4 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-xs disabled:bg-[#9CA3AF]"
                                >
                                    {notesSavingId === 'chapter' ? t('Saving...') : t('Save Chapter Notes')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {!isForumModule && !focusedQuiz && (activeTab === 'quizzes' || activeTab === 'paper') && (
                    <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8">
                        {renderTabVisibilityToggle('quizzes_enabled', quizzesEnabled, setQuizzesEnabled, t('Paper Scan'), t('Turn off to hide the Paper Scan tab. Chapter quizzes stay in the curriculum list.'))}
                    </div>
                )}

                {/* TAB 4b: IMBASAN KERTAS (PAPER WORKSHEET) */}
                {!isForumModule && activeTab === 'paper' && (
                    <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-[#111827] font-display">{t('Paper Scan')}</h2>
                            <p className="text-sm text-gray-500 font-semibold mt-1">
                                {t('A written task learners solve on paper, then type the final answer and upload a photo of their working. Shown on school courses under 4. :tab.', { tab: t('Worksheets & Quizzes') })}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label={t('Worksheet mode')}>
                            {[
                                { key: 'auto', title: t('Automatic'), hint: t('Use the built-in task for the course level.') },
                                { key: 'custom', title: t('My own task'), hint: t('Write the question and accepted answers.') },
                                { key: 'off', title: t('Off'), hint: t('Hide :tab in this chapter.', { tab: t('Paper Scan') }) },
                            ].map((opt) => (
                                <label
                                    key={opt.key}
                                    className={`p-3 rounded-md border-2 cursor-pointer transition-colors ${
                                        worksheetMode === opt.key ? 'border-[#10B981] bg-[#D1FAE5]' : 'border-[#E5E7EB] hover:border-[#111827]'
                                    }`}
                                >
                                    <span className="flex items-center gap-2 font-extrabold text-sm text-[#111827]">
                                        <input
                                            type="radio"
                                            name="worksheet-mode"
                                            checked={worksheetMode === opt.key}
                                            onChange={() => setWorksheetMode(opt.key)}
                                            className="accent-[#10B981]"
                                        />
                                        {opt.title}
                                    </span>
                                    <span className="block text-xs text-gray-600 font-semibold mt-1">{opt.hint}</span>
                                </label>
                            ))}
                        </div>

                        {worksheetMode === 'custom' && (
                            <div className="space-y-5">
                                <div>
                                    <label htmlFor="worksheet-instruction" className="block text-sm font-extrabold text-[#111827] mb-1">
                                        {t('Question for learners')}
                                    </label>
                                    <textarea
                                        id="worksheet-instruction"
                                        rows={3}
                                        maxLength={1000}
                                        value={worksheetDraft.instruction}
                                        onChange={(e) => setWorksheetField('instruction', e.target.value)}
                                        placeholder={t('e.g. Solve on paper: RM90.00 - RM54.60 - RM27.00 = ___')}
                                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                                    />
                                    {worksheetErrors['worksheet.instruction'] && (
                                        <p className="mt-1 text-xs font-bold text-red-600">{worksheetErrors['worksheet.instruction']}</p>
                                    )}
                                </div>

                                <div>
                                    <span className="block text-sm font-extrabold text-[#111827]">{t('Accepted answers')}</span>
                                    <p className="text-xs font-semibold text-gray-500 mb-2">
                                        {t("A learner's final answer is correct if it contains any of these (spaces and capital letters are ignored). Up to 5.")}
                                    </p>
                                    <div className="space-y-2">
                                        {worksheetDraft.accepted_answers.map((answer, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    maxLength={100}
                                                    value={answer}
                                                    aria-label={t('Accepted answer :n', { n: i + 1 })}
                                                    onChange={(e) => setWorksheetAnswer(i, e.target.value)}
                                                    placeholder={t('e.g. RM8.40')}
                                                    className="block w-full px-4 py-2.5 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                />
                                                {worksheetDraft.accepted_answers.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setWorksheetField('accepted_answers', worksheetDraft.accepted_answers.filter((_, idx) => idx !== i))
                                                        }
                                                        className="text-xs font-bold text-red-600 hover:text-red-700 shrink-0"
                                                    >
                                                        {t('Remove')}
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    {(worksheetErrors['worksheet.accepted_answers'] || worksheetErrors['worksheet.accepted_answers.0']) && (
                                        <p className="mt-1 text-xs font-bold text-red-600">
                                            {worksheetErrors['worksheet.accepted_answers'] || worksheetErrors['worksheet.accepted_answers.0']}
                                        </p>
                                    )}
                                    {worksheetDraft.accepted_answers.length < 5 && (
                                        <button
                                            type="button"
                                            onClick={() => setWorksheetField('accepted_answers', [...worksheetDraft.accepted_answers, ''])}
                                            className="mt-2 text-xs font-bold text-[#111827] hover:underline"
                                        >
                                            {t('+ Add another accepted answer')}
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="worksheet-placeholder" className="block text-sm font-extrabold text-[#111827] mb-1">
                                            {t('Answer box hint (optional)')}
                                        </label>
                                        <input
                                            id="worksheet-placeholder"
                                            type="text"
                                            maxLength={100}
                                            value={worksheetDraft.placeholder}
                                            onChange={(e) => setWorksheetField('placeholder', e.target.value)}
                                            placeholder={t('e.g. Example: RM8.40')}
                                            className="block w-full px-4 py-2.5 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="worksheet-reference" className="block text-sm font-extrabold text-[#111827] mb-1">
                                            {t('Reference worksheet link (optional)')}
                                        </label>
                                        <input
                                            id="worksheet-reference"
                                            type="text"
                                            value={worksheetDraft.reference_url}
                                            onChange={(e) => setWorksheetField('reference_url', e.target.value)}
                                            placeholder="https://..."
                                            className="block w-full px-4 py-2.5 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                        />
                                        {worksheetErrors['worksheet.reference_url'] && (
                                            <p className="mt-1 text-xs font-bold text-red-600">{worksheetErrors['worksheet.reference_url']}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end pt-2 border-t-2 border-[#E5E7EB]">
                            <button
                                type="button"
                                onClick={saveWorksheet}
                                disabled={worksheetSaving}
                                className="px-5 py-2.5 rounded-md bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-sm disabled:bg-[#9CA3AF]"
                            >
                                {worksheetSaving ? t('Saving...') : t('Save :tab', { tab: t('Paper Scan') })}
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB 4a: KUIZ PANTAS (MINI-QUIZ): one block per quiz */}
                {!isForumModule && activeTab === 'quizzes' && (
                    <div className="space-y-6">
                        {quizGroups.length === 0 && (
                            <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-8 text-center space-y-3">
                                <p className="text-[#111827] font-bold text-sm">{t('No Practice Quiz For This Module')}</p>
                                <button
                                    type="button"
                                    onClick={() => router.post(route('staff.courses.modules.quizzes.store', [course.id, module.id]))}
                                    className="px-5 py-2.5 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md"
                                >
                                    {t('+ Add Optional Practice Quiz for This Module')}
                                </button>
                            </div>
                        )}
                        {quizGroups.filter((quiz) => !requestedQuizId || quiz.id === requestedQuizId).map((quiz) => {
                            const questions = quiz.assessments || [];
                            const quizName = quiz.title || (quizGroups.length > 1 ? `${t('Module Practice Quiz')} ${quizGroups.findIndex((item) => item.id === quiz.id) + 1}` : t('Module Practice Quiz'));

                            return (
                                <div key={quiz.id} id={`quiz-${quiz.id}`} className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
                                        <div className="min-w-0 flex-1">
                                            {renamingQuizId === quiz.id ? (
                                                <form onSubmit={(e) => saveQuizTitle(e, quiz.id)} className="flex flex-wrap items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={quizTitleDraft}
                                                        onChange={(e) => setQuizTitleDraft(e.target.value)}
                                                        maxLength={255}
                                                        autoFocus
                                                        placeholder={t('Module Practice Quiz')}
                                                        className="min-w-[16rem] px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-base font-bold text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none"
                                                    />
                                                    <button
                                                        type="submit"
                                                        disabled={quizTitleSaving}
                                                        className="px-3 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                                                    >
                                                        {quizTitleSaving ? t('Saving...') : t('Save')}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setRenamingQuizId(null)}
                                                        className="px-3 py-2 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-md"
                                                    >
                                                        {t('Cancel')}
                                                    </button>
                                                </form>
                                            ) : (
                                                <h2 className="text-2xl font-extrabold text-[#111827] font-display">
                                                    {quizName}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setQuizTitleDraft(quiz.title || '');
                                                            setRenamingQuizId(quiz.id);
                                                        }}
                                                        className="relative -top-0.5 ml-3 align-middle px-2.5 py-1 text-xs font-semibold font-sans text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors"
                                                    >
                                                        {t('Rename')}
                                                    </button>
                                                </h2>
                                            )}
                                            <p className="text-sm text-gray-500 mt-1">{t('Optional · Leave empty for lecture-only or introductory modules. Questions provide instant self-test feedback to learners without blocking course progression.')}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => deleteQuizGroup(quiz)}
                                            className="shrink-0 px-3 py-1.5 text-xs font-bold text-red-600 bg-white border border-red-300 hover:bg-red-50 rounded-md"
                                        >
                                            {t('Delete quiz')}
                                        </button>
                                    </div>

                                    <div className="space-y-3 mb-6">
                                        {questions.length > 0 ? (
                                            questions.map((q, qIdx) => (
                                                editingId === q.id ? (
                                                    <QuestionEditForm
                                                        key={q.id}
                                                        initial={q}
                                                        saving={editSaving}
                                                        errors={editErrors}
                                                        onCancel={() => setEditingId(null)}
                                                        onSave={(data) => saveEdit(q, data)}
                                                    />
                                                ) : (
                                                    <QuestionCard
                                                        key={q.id}
                                                        q={q}
                                                        index={qIdx}
                                                        onEdit={() => { setEditingId(q.id); setEditErrors({}); }}
                                                        onDelete={() => deleteQuiz(q)}
                                                    />
                                                )
                                            ))
                                        ) : (
                                            <div className="text-center py-8 bg-[#F9FAFB] rounded-md border-2 border-[#E5E7EB] border-dashed">
                                                <p className="text-gray-500 font-medium text-xs">{t('No questions created yet. Click Add Question below to add the first one.')}</p>
                                            </div>
                                        )}
                                    </div>

                                    {addingToQuizId === quiz.id ? (
                                        <QuestionForm
                                            course={course}
                                            moduleId={module.id}
                                            quizId={quiz.id}
                                            allowAddAnother
                                            onDone={() => setAddingToQuizId(null)}
                                            onSaved={() => pop(t('Mini-quiz question saved.'))}
                                            title={t('Add Mini-Quiz Question (Optional)')}
                                        />
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setAddingToQuizId(quiz.id)}
                                            className="px-4 py-2 text-xs font-bold text-white bg-[#111827] hover:bg-gray-800 rounded-md transition-colors"
                                        >
                                            {t('+ Add Question')}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {previewMaterial && (
                <div className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
                    <div className="bg-white rounded-lg border-2 border-[#111827] w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
                        {/* Header */}
                        <div className="bg-[#111827] text-white p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <h3 className="font-extrabold text-sm truncate font-display">
                                    {previewMaterial.title}
                                </h3>
                                {(() => {
                                    const url = safeUrl(previewMaterial.url) || '';
                                    const isPdf = isPdfFile(url, previewMaterial.contentType);
                                    const isVid = isVideoUrl(url, previewMaterial.contentType);
                                    if (isPdf) {
                                        return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-rose-50 text-rose-700 border border-rose-200 shrink-0">{t('PDF DOCUMENT')}</span>;
                                    }
                                    if (isVid) {
                                        return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-blue-50 text-blue-700 border border-blue-200 shrink-0">{t('VIDEO EMBED')}</span>;
                                    }
                                    return <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-50 text-amber-700 border border-amber-200 shrink-0">{t('EXTERNAL LINK')}</span>;
                                })()}
                                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-white text-[#111827] border border-gray-300 shrink-0">
                                    {t('Preview')}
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
                        <div className="p-4 overflow-y-auto flex-1 bg-[#F9FAFB]">
                            {(() => {
                                const url = safeUrl(previewMaterial.url);
                                const isPdf = isPdfFile(url, previewMaterial.contentType);
                                const isVid = isVideoUrl(url, previewMaterial.contentType);

                                if (getOfficeFileKind(url)) {
                                    return <OfficePreview url={url} title={previewMaterial.title} kind={getOfficeFileKind(url)} />;
                                }

                                if (isPdf) {
                                    return (
                                        <div className="space-y-3">
                                            <div className="p-3 bg-white border-2 border-[#E5E7EB] rounded-md flex items-center justify-between gap-3">
                                                <span className="text-xs font-bold text-gray-700">{t('PDF Document Preview')}</span>
                                                <a
                                                    href={url}
                                                    download
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="px-4 py-2 bg-[#111827] hover:bg-gray-800 text-white font-extrabold text-xs rounded transition-colors inline-flex items-center gap-1.5"
                                                >
                                                    <span>⬇ {t('Download PDF Document')}</span>
                                                </a>
                                            </div>
                                            <div className="border-2 border-[#E5E7EB] rounded-md overflow-hidden bg-white">
                                                <iframe src={url} title={previewMaterial.title} className="w-full h-[500px] border-0" />
                                            </div>
                                        </div>
                                    );
                                }

                                if (isVid) {
                                    return (
                                        <div className="aspect-video w-full bg-[#111827] rounded-md overflow-hidden border-2 border-[#E5E7EB]">
                                            <iframe
                                                src={formatEmbedUrl(url)}
                                                title={previewMaterial.title}
                                                className="w-full h-full border-0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                allowFullScreen
                                            />
                                        </div>
                                    );
                                }

                                return (
                                    <div className="bg-white border-2 border-[#E5E7EB] rounded-md p-8 text-center space-y-4">
                                        <p className="text-sm font-bold text-[#111827]">{t('External Resource Link')}</p>
                                        <p className="text-xs text-gray-600 break-all">{url || t('No URL provided')}</p>
                                        {url && (
                                            <a
                                                href={url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block px-5 py-2.5 bg-[#111827] hover:bg-gray-800 text-white font-bold text-xs rounded transition-colors"
                                            >
                                                {t('Open Link in New Tab')} ↗
                                            </a>
                                        )}
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Footer */}
                        <div className="p-3 bg-white border-t-2 border-[#E5E7EB] flex justify-end">
                            <button
                                type="button"
                                onClick={() => setPreviewMaterial(null)}
                                className="px-4 py-2 bg-[#F3F4F6] hover:bg-gray-200 text-[#111827] font-bold text-xs rounded transition-colors"
                            >
                                {t('Close Preview')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div
                    key={toast.id}
                    role="status"
                    className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-md bg-[#111827] text-white text-sm font-bold border-2 border-gray-800"
                >
                    <span className="w-6 h-6 rounded-md bg-[#10B981] flex items-center justify-center text-xs">✓</span>
                    {toast.text}
                </div>
            )}
        </StaffLayout>
    );
}
