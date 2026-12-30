import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { usePreferences, useT } from '@/i18n/Preferences';

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content;

const request = async (url, options = {}) => {
    const res = await fetch(url, {
        credentials: 'same-origin',
        ...options,
        headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf(), 'X-Requested-With': 'XMLHttpRequest', ...(options.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : null;
        throw new Error(firstError || data.message || '');
    }
    return data;
};

const localeFor = (lang) => (lang === 'ms' ? 'ms-MY' : 'en-GB');

const formatDateTime = (iso, locale = 'en-GB') => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
};

const formatShort = (iso, locale = 'en-GB') => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(locale, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
};

const formatSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const spanText = (ms, t) => {
    const minutes = Math.floor(Math.abs(ms) / 60000);
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const mins = minutes % 60;
    const parts = [];
    if (days) parts.push(t(days === 1 ? 'assignment.span.dayOne' : 'assignment.span.dayMany', { count: days }));
    if (hours) parts.push(t(hours === 1 ? 'assignment.span.hourOne' : 'assignment.span.hourMany', { count: hours }));
    if (!days && mins) parts.push(t(mins === 1 ? 'assignment.span.minOne' : 'assignment.span.minMany', { count: mins }));
    return parts.join(' ') || t('assignment.span.lessThanMin');
};

const timeRemaining = (assignment, submission, t) => {
    const due = assignment.due_at ? new Date(assignment.due_at).getTime() : null;
    if (submission) {
        if (!due) return { text: t('assignment.time.submittedNoDue'), good: true };
        const diff = due - new Date(submission.submitted_at).getTime();
        return diff >= 0 ? { text: t('assignment.time.early', { span: spanText(diff, t) }), good: true } : { text: t('assignment.time.late', { span: spanText(diff, t) }), good: false };
    }
    if (!due) return { text: t('assignment.time.noDue'), good: true };
    const diff = due - Date.now();
    return diff >= 0 ? { text: t('assignment.time.remaining', { span: spanText(diff, t) }), good: true } : { text: t('assignment.time.overdue', { span: spanText(diff, t) }), good: false };
};

const Row = ({ label, children, tone = null, wide = false }) => (
    <div className={`px-4 py-3 rounded-md border-l-4 ${wide ? 'sm:col-span-2' : ''} ${tone === 'good' ? 'border-[#10B981] bg-[#F0FDF4]' : tone === 'bad' ? 'border-[#EF4444] bg-[#FEF2F2]' : 'border-[#D1D5DB] bg-[#F9FAFB]'}`}>
        <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">{label}</p>
        <div className="mt-1 text-sm font-semibold text-[#111827]">{children}</div>
    </div>
);

function FileLinks({ files }) {
    return (
        <ul className="space-y-1">
            {files.map((file) => (
                <li key={file.id} className="flex flex-wrap items-center gap-x-3">
                    <a href={file.url} className="font-semibold text-[#059669] hover:underline break-all">{file.name}</a>
                    <span className="text-xs text-gray-500">{formatSize(file.size)}</span>
                </li>
            ))}
        </ul>
    );
}

/** Learner view: hand in, replace or remove a submission and see the grade. */
function LearnerView({ courseId, assignment, submission, setSubmission, readOnly }) {
    const t = useT();
    const locale = localeFor(usePreferences().lang);
    const [editing, setEditing] = useState(false);
    const [files, setFiles] = useState([]);
    const [declared, setDeclared] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef(null);
    const [ask, confirmDialog] = useConfirmDialog();

    const graded = Boolean(submission?.graded_at);
    const canChange = assignment.accepts_submissions && !graded && !readOnly;
    const showForm = !submission ? canChange : editing;
    const remaining = timeRemaining(assignment, submission, t);
    const accepted = assignment.allowed_extensions.map((e) => `.${e}`).join(' ');

    const pickFiles = (list) => {
        setError('');
        setFiles(Array.from(list).slice(0, assignment.max_files));
        if (list.length > assignment.max_files) setError(t(assignment.max_files === 1 ? 'assignment.err.maxFilesOne' : 'assignment.err.maxFilesMany', { count: assignment.max_files }));
    };

    const save = async () => {
        if (files.length === 0) return setError(t('assignment.err.chooseFile'));
        if (assignment.require_declaration && !declared) return setError(t('assignment.err.declare'));
        const body = new FormData();
        files.forEach((file) => body.append('files[]', file));
        if (assignment.require_declaration) body.append('declaration', '1');
        setBusy(true);
        setError('');
        try {
            const data = await request(route('courses.assignments.submit', [courseId, assignment.id]), { method: 'POST', body });
            setSubmission(data.submission);
            setFiles([]);
            setDeclared(false);
            setEditing(false);
        } catch (e) {
            setError(e.message || t('assignment.err.generic'));
        } finally {
            setBusy(false);
        }
    };

    const remove = () =>
        ask({
            title: t('assignment.removeSubmission') + '?',
            message: t('assignment.removeConfirm'),
            confirmLabel: t('assignment.removeSubmission'),
            onConfirm: async () => {
                try {
                    await request(route('courses.assignments.remove', [courseId, assignment.id]), { method: 'DELETE' });
                    setSubmission(null);
                } catch (e) {
                    setError(e.message || t('assignment.err.generic'));
                }
            },
        });

    return (
        <div className="space-y-5">
            {confirmDialog}
            <div className="text-sm text-[#374151] space-y-0.5">
                {assignment.opens_at && <p><span className="font-bold text-[#111827]">{t('assignment.opened')}</span> {formatDateTime(assignment.opens_at, locale)}</p>}
                {assignment.due_at && <p><span className="font-bold text-[#111827]">{t('assignment.due')}</span> {formatDateTime(assignment.due_at, locale)}</p>}
            </div>

            {assignment.instructions && (
                <p className="text-sm text-[#111827] whitespace-pre-wrap leading-relaxed border-t border-[#E5E7EB] pt-4">{assignment.instructions}</p>
            )}

            {assignment.question_files?.length > 0 && (
                <div className="space-y-1">
                    <p className="text-xs font-bold text-[#111827]">{t('assignment.files')}</p>
                    <ul className="space-y-1">
                        {assignment.question_files.map((f) => (
                            <li key={f.index}>
                                <a
                                    href={route('courses.assignments.questions.download', [courseId, assignment.id, f.index])}
                                    download
                                    className="flex items-center justify-between gap-3 px-4 py-3 bg-white border-2 border-[#E5E7EB] hover:border-[#10B981] rounded-md transition-colors"
                                >
                                    <span className="min-w-0">
                                        <span className="block text-sm font-bold text-[#111827] truncate">{f.name}</span>
                                        <span className="block text-[11px] font-medium text-gray-500">{f.size >= 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`}</span>
                                    </span>
                                    <span className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#10B981] text-white text-xs font-bold rounded-md">
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16" /></svg>
                                        {t('assignment.download')}
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {!assignment.has_opened && (
                <p className="p-3 rounded-md bg-[#FEF3C7] border border-[#FCD34D] text-sm font-semibold text-[#92400E]">
                    {t('assignment.opensOn', { date: formatDateTime(assignment.opens_at, locale) })}
                </p>
            )}

            {readOnly && (
                <p className="p-3 rounded-md bg-[#F3F4F6] border border-[#E5E7EB] text-sm font-semibold text-gray-600">{t('assignment.previewOff')}</p>
            )}

            {showForm && (
                <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
                    <h4 className="text-base font-extrabold text-[#111827] font-display">{submission ? t('assignment.editSubmissionTitle') : t('assignment.addSubmission')}</h4>

                    {assignment.require_declaration && (
                        <label className="flex items-start gap-2 text-sm text-[#111827]">
                            <input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} className="mt-1 accent-[#10B981]" />
                            <span>{t('assignment.declaration')}</span>
                        </label>
                    )}

                    <input ref={inputRef} type="file" multiple={assignment.max_files > 1} accept={accepted.replaceAll(' ', ',')} className="hidden" onChange={(e) => pickFiles(e.target.files)} />
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(e) => { e.preventDefault(); setDragging(false); pickFiles(e.dataTransfer.files); }}
                        onClick={() => inputRef.current?.click()}
                        className={`border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition-colors ${dragging ? 'border-[#10B981] bg-emerald-50' : 'border-[#D1D5DB] hover:border-[#10B981] bg-[#FAFAFA]'}`}
                    >
                        {files.length > 0 ? (
                            <ul className="text-sm font-bold text-emerald-700 space-y-1">
                                {files.map((file) => <li key={file.name}>{file.name} <span className="font-medium text-gray-500">({formatSize(file.size)})</span></li>)}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-600"><span className="font-bold text-[#10B981]">{t('assignment.clickUpload')}</span> {t('assignment.orDrag')}</p>
                        )}
                    </div>
                    <p className="text-xs text-gray-500">
                        {t('assignment.limits', { size: assignment.max_file_mb, count: assignment.max_files, types: accepted })}
                    </p>
                    {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
                    <div className="flex gap-2">
                        <button type="button" onClick={save} disabled={busy} className="px-4 py-2 text-sm font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50">
                            {busy ? t('assignment.saving') : t('assignment.saveSubmission')}
                        </button>
                        {submission && (
                            <button type="button" onClick={() => { setEditing(false); setFiles([]); setError(''); }} className="px-4 py-2 text-sm font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md">
                                {t('common.cancel')}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {!showForm && (
                <div className="border-t border-[#E5E7EB] pt-4 space-y-4">
                    {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

                    <h4 className="text-lg font-extrabold text-[#111827] font-display">{t('assignment.statusTitle')}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Row label={t('assignment.submissionStatus')} tone={submission ? 'good' : null}>{submission ? t('assignment.submitted') : t('assignment.noSubmission')}</Row>
                                <Row label={t('assignment.gradingStatus')}>{graded ? t('assignment.graded') : t('assignment.notGraded')}</Row>
                                <Row label={t('assignment.timeRemaining')} tone={submission || assignment.due_at ? (remaining.good ? 'good' : 'bad') : null}>{remaining.text}</Row>
                                {submission && <Row label={t('assignment.lastModified')}>{formatDateTime(submission.submitted_at, locale)}</Row>}
                                {submission && <Row label={t('assignment.fileSubmissions')} wide><FileLinks files={submission.files} /></Row>}
                                {graded && <Row label={t('assignment.grade')}>{submission.grade} / {assignment.max_grade}</Row>}
                                {graded && submission.feedback_files?.length > 0 && <Row label={t('assignment.markedWork')} wide><FileLinks files={submission.feedback_files} /></Row>}
                                {graded && submission.feedback && <Row label={t('assignment.feedback')} wide><p className="whitespace-pre-wrap">{submission.feedback}</p></Row>}
                    </div>
                    {submission && canChange && (
                        <div className="flex flex-wrap gap-3">
                            <button type="button" onClick={() => setEditing(true)} className="px-5 py-2 text-sm font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md">{t('assignment.editSubmission')}</button>
                            <button type="button" onClick={remove} className="px-5 py-2 text-sm font-bold text-[#B91C1C] bg-white border-2 border-[#FCA5A5] hover:bg-[#FEF2F2] rounded-md">{t('assignment.removeSubmission')}</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/** Instructor view: every enrolled learner's hand-in with download links and a grading form. */
function StaffView({ courseId, assignment, roster, setRoster }) {
    const t = useT();
    const locale = localeFor(usePreferences().lang);
    const [drafts, setDrafts] = useState({});
    const [busyId, setBusyId] = useState(null);
    const [error, setError] = useState('');

    const draftFor = (row) => drafts[row.user.id] ?? { grade: row.submission?.grade ?? '', feedback: row.submission?.feedback ?? '', newFiles: [], removed: [] };
    const updateDraft = (row, patch) => setDrafts((current) => ({ ...current, [row.user.id]: { ...draftFor(row), ...patch } }));

    const saveGrade = async (row) => {
        const draft = draftFor(row);
        setBusyId(row.user.id);
        setError('');
        try {
            const body = new FormData();
            body.append('_method', 'PUT');
            body.append('grade', draft.grade);
            body.append('feedback', draft.feedback ?? '');
            draft.newFiles.forEach((file) => body.append('feedback_files[]', file));
            draft.removed.forEach((id) => body.append('remove_feedback_files[]', id));
            const data = await request(route('courses.assignments.grade', [courseId, assignment.id, row.submission.id]), { method: 'POST', body });
            setRoster((current) => current.map((r) => (r.user.id === row.user.id ? { ...r, submission: data.submission } : r)));
            setDrafts((current) => { const next = { ...current }; delete next[row.user.id]; return next; });
        } catch (e) {
            setError(e.message || t('assignment.err.generic'));
        } finally {
            setBusyId(null);
        }
    };

    const [listHidden, setListHidden] = useState(false);
    const submitted = roster.filter((r) => r.submission).length;

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <p className="font-bold text-[#111827]">{t(roster.length === 1 ? 'assignment.rosterOne' : 'assignment.rosterMany', { submitted, total: roster.length })}</p>
                <div className="flex items-center gap-3">
                    <p className="text-gray-600">
                        {assignment.due_at ? t('assignment.dueAt', { date: formatShort(assignment.due_at, locale) }) : t('assignment.time.noDue')} · {t('assignment.gradedOutOf', { max: assignment.max_grade })}
                    </p>
                    <button type="button" onClick={() => setListHidden((h) => !h)} className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-white border border-[#E5E7EB] hover:bg-[#F3F4F6] rounded-md">
                        {listHidden ? t('assignment.showLearners') : t('assignment.hideLearners')}
                    </button>
                </div>
            </div>
            {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            {roster.length === 0 && <p className="p-4 text-sm text-gray-600 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md">{t('assignment.noLearners')}</p>}
            <div className={`space-y-3 ${listHidden ? 'hidden' : ''}`}>
                {roster.map((row) => {
                    const draft = draftFor(row);
                    const graded = Boolean(row.submission?.graded_at);
                    return (
                        <div key={row.user.id} className="border-2 border-[#E5E7EB] rounded-md p-4 bg-white space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm font-extrabold text-[#111827]">{row.user.name}</p>
                                    <p className="text-xs text-gray-500">{row.user.email}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[11px] font-black uppercase ${row.submission ? (row.submission.is_late ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#D1FAE5] text-[#065F46]') : 'bg-[#F3F4F6] text-gray-600'}`}>
                                    {row.submission ? (graded ? t('assignment.graded') : row.submission.is_late ? t('assignment.badge.late') : t('assignment.badge.submitted')) : t('assignment.badge.notSubmitted')}
                                </span>
                            </div>
                            {row.submission && (
                                <>
                                    <div className="text-xs text-gray-600">{t('assignment.submittedAt', { date: formatShort(row.submission.submitted_at, locale) })}</div>
                                    <FileLinks files={row.submission.files} />
                                    <div className="grid grid-cols-1 sm:grid-cols-[8rem_1fr] gap-3 pt-2 border-t border-[#E5E7EB]">
                                        <div>
                                            <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.gradeOutOf', { max: assignment.max_grade })}</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max={assignment.max_grade}
                                                value={draft.grade}
                                                onChange={(e) => updateDraft(row, { grade: e.target.value })}
                                                className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm focus:bg-white focus:border-[#10B981] focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-[#111827] mb-1">{t('assignment.feedback')}</label>
                                            <textarea
                                                rows={2}
                                                value={draft.feedback}
                                                onChange={(e) => updateDraft(row, { feedback: e.target.value })}
                                                className="block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm focus:bg-white focus:border-[#10B981] focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-bold text-[#111827]">{t('assignment.returnMarked')}</label>
                                        {row.submission.feedback_files.filter((f) => !draft.removed.includes(f.id)).map((f) => (
                                            <div key={`saved-${f.id}`} className="flex items-center justify-between gap-2 px-3 py-2 bg-white border-2 border-[#E5E7EB] rounded-md text-xs font-semibold text-[#111827]">
                                                <a href={f.url} className="truncate text-[#059669] hover:underline">{f.name}</a>
                                                <button type="button" onClick={() => updateDraft(row, { removed: [...draft.removed, f.id] })} className="text-red-600 font-bold">{t('assignment.remove')}</button>
                                            </div>
                                        ))}
                                        {draft.newFiles.map((f, i) => (
                                            <div key={`new-${i}`} className="flex items-center justify-between gap-2 px-3 py-2 bg-white border-2 border-[#10B981] rounded-md text-xs font-semibold text-[#111827]">
                                                <span className="truncate">{f.name}</span>
                                                <button type="button" onClick={() => updateDraft(row, { newFiles: draft.newFiles.filter((_, n) => n !== i) })} className="text-red-600 font-bold">{t('assignment.remove')}</button>
                                            </div>
                                        ))}
                                        <input
                                            type="file"
                                            multiple
                                            className="block text-xs text-gray-600 file:mr-3 file:px-3 file:py-1.5 file:rounded-md file:border-0 file:bg-[#F3F4F6] file:text-xs file:font-bold file:text-[#111827]"
                                            onChange={(e) => { updateDraft(row, { newFiles: [...draft.newFiles, ...Array.from(e.target.files)].slice(0, 5) }); e.target.value = ''; }}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => saveGrade(row)}
                                        disabled={busyId === row.user.id || draft.grade === ''}
                                        className="px-3 py-1.5 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                                    >
                                        {busyId === row.user.id ? t('assignment.saving') : graded ? t('assignment.updateGrade') : t('assignment.saveGrade')}
                                    </button>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * File-upload assignment. Learners hand in work; instructors review and grade it.
 * Shared by the learner course page and the instructor module editor.
 */
export default function AssignmentPanel({ courseId, assignmentId, readOnly = false }) {
    const t = useT();
    const [state, setState] = useState(null);
    const [error, setError] = useState('');
    const [submission, setSubmission] = useState(null);
    const [roster, setRoster] = useState([]);

    const load = useCallback(async () => {
        try {
            const data = await request(route('courses.assignments.show', [courseId, assignmentId]));
            setState(data);
            setSubmission(data.submission);
            setRoster(data.submissions || []);
            setError('');
        } catch (e) {
            setError(e.message || t('assignment.err.generic'));
        }
    }, [courseId, assignmentId]);

    useEffect(() => {
        setState(null);
        load();
    }, [load]);

    if (error) return <p className="p-4 text-sm font-semibold text-red-600 bg-[#FEF2F2] border border-[#FECACA] rounded-md">{error}</p>;
    if (!state) return <div className="h-40 rounded-md bg-[#F3F4F6] animate-pulse" aria-label={t('assignment.loading')} />;

    return state.is_staff && !readOnly ? (
        <StaffView courseId={courseId} assignment={state.assignment} roster={roster} setRoster={setRoster} />
    ) : (
        <LearnerView courseId={courseId} assignment={state.assignment} submission={submission} setSubmission={setSubmission} readOnly={readOnly} />
    );
}
