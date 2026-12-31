import React, { useEffect, useState } from 'react';
import {
  ArrowCounterClockwise,
  CalendarBlank,
  DownloadSimple,
  FileArrowUp,
  Paperclip,
  PencilSimple,
  Plus,
  SealCheck,
  Trash,
} from '@phosphor-icons/react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { BackButton, formatForumStamp } from '../../components/ForumThreadView';
import {
  attemptNumber,
  bestScore,
  buildGradesCsv,
  countSubmissions,
  createAssignment,
  deleteAssignment,
  getAssignmentById,
  getAssignmentsForCourse,
  getSubmissionsForAssignment,
  gradeSubmission,
  isOverdue,
  maxAttemptsOf,
  reopenSubmission,
  saveTextFile,
  setAssignmentVisible,
  SUBMISSION_TYPES,
  updateAssignment,
  useAssignmentVersion,
} from '../../data/assignmentStore';
import { useI18n } from '../../i18n/I18nContext';
import { ChipGroup, FieldError, FilterPill, inputCls, labelCls, ToggleSwitch } from './instructorUi';

const TYPE_KEYS = { text: 'assign.typeText', file: 'assign.typeFile', both: 'assign.typeBoth' };

/** ISO -> value for <input type="datetime-local"> in local time. */
function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatFileSize(bytes) {
  const n = Number(bytes) || 0;
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

/** Shows an uploaded submission file: inline preview for images, a link otherwise. */
export function SubmissionFile({ submission }) {
  const { t } = useI18n();
  if (!submission?.fileDataUrl) return null;
  const isImage = String(submission.fileType).startsWith('image/');
  return (
    <div className="space-y-2">
      {isImage && (
        <img
          src={submission.fileDataUrl}
          alt={submission.fileName}
          className="w-full max-h-64 object-contain rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
        />
      )}
      <a
        href={submission.fileDataUrl}
        download={submission.fileName}
        className="pressable inline-flex items-center gap-1.5 max-w-full h-9 px-3 rounded-lg bg-[var(--bg-subtle)] text-[12px] font-display font-semibold text-[var(--accent-text)]"
        aria-label={t('assign.downloadFileAria', { name: submission.fileName })}
      >
        <Paperclip size={14} weight="bold" aria-hidden="true" />
        <span className="truncate">{submission.fileName}</span>
        <span className="text-[var(--text-muted)] font-medium shrink-0">· {formatFileSize(submission.fileSize)}</span>
      </a>
    </div>
  );
}

function AssignmentForm({ course, assignment, onDone, onCancel }) {
  const { t } = useI18n();
  const isEdit = Boolean(assignment);
  const modules = course.syllabusModules || [];
  const [form, setForm] = useState(() => ({
    title: assignment?.title || '',
    instructions: assignment?.instructions || '',
    moduleId: assignment?.moduleId || modules[0]?.id || '',
    submissionType: assignment?.submissionType || 'both',
    maxScore: String(assignment?.maxScore ?? 100),
    passingScore: String(assignment?.passingScore ?? 50),
    opensAt: toLocalInput(assignment?.opensAt),
    dueAt: toLocalInput(assignment?.dueAt),
    allowLate: assignment ? Boolean(assignment.allowLate) : true,
    maxAttempts: String(maxAttemptsOf(assignment)),
    visible: assignment ? assignment.visible !== false : true,
  }));
  const [errors, setErrors] = useState({});
  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    const max = Number(form.maxScore);
    const pass = Number(form.passingScore);
    if (form.title.trim().length < 3) next.title = t('assign.errTitle');
    if (form.instructions.trim().length < 10) next.instructions = t('assign.errInstructions');
    if (!form.moduleId) next.moduleId = t('assign.errModule');
    if (!Number.isInteger(max) || max < 1 || max > 1000) next.maxScore = t('assign.errMax');
    else if (!Number.isInteger(pass) || pass < 0 || pass > max) next.passingScore = t('assign.errPass');
    if (form.opensAt && form.dueAt && form.dueAt <= form.opensAt) next.dueAt = t('assign.errDue');
    setErrors(next);
    if (Object.keys(next).length) return;
    const ok = isEdit ? updateAssignment(assignment.id, form) : Boolean(createAssignment(course.id, form));
    if (!ok) {
      setErrors({ form: t('assign.errStorage') });
      return;
    }
    onDone?.(isEdit);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3.5" data-testid="assignment-form">
      <p className="font-display text-[14px] font-bold text-[var(--text-primary)]">
        {isEdit ? t('assign.edit') : t('assign.new')}
      </p>

      <div>
        <label htmlFor="asg-title" className={labelCls}>{t('assign.fieldTitle')}</label>
        <input id="asg-title" className={inputCls} value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder={t('assign.fieldTitlePh')} />
        <FieldError message={errors.title} />
      </div>

      <div>
        <label htmlFor="asg-instructions" className={labelCls}>{t('assign.fieldInstructions')}</label>
        <textarea
          id="asg-instructions"
          rows={4}
          className={`${inputCls} h-auto py-2.5 resize-none`}
          value={form.instructions}
          onChange={(e) => update({ instructions: e.target.value })}
          placeholder={t('assign.fieldInstructionsPh')}
        />
        <FieldError message={errors.instructions} />
      </div>

      <ChipGroup
        legend={t('assign.fieldModule')}
        value={form.moduleId}
        onChange={(moduleId) => update({ moduleId })}
        options={modules.map((m, idx) => ({ value: m.id, label: t('assign.moduleN', { n: idx + 1 }) }))}
      >
        {modules.length === 0 && <p className="text-[12.5px] text-[var(--text-muted)]">{t('assign.noModules')}</p>}
        <FieldError message={errors.moduleId} />
      </ChipGroup>

      <fieldset>
        <legend className={labelCls}>{t('assign.fieldType')}</legend>
        <div className="flex gap-2" role="radiogroup">
          {SUBMISSION_TYPES.map((type) => {
            const active = form.submissionType === type;
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={active}
                data-submission-type={type}
                onClick={() => update({ submissionType: type })}
                className={`pressable flex-1 h-10 rounded-xl text-[12.5px] font-display border transition-colors ${
                  active
                    ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-text)] font-semibold'
                    : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] font-medium'
                }`}
              >
                {t(TYPE_KEYS[type])}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="asg-max" className={labelCls}>{t('assign.fieldMax')}</label>
          <input id="asg-max" inputMode="numeric" className={inputCls} value={form.maxScore} onChange={(e) => update({ maxScore: e.target.value.replace(/[^\d]/g, '') })} />
          <FieldError message={errors.maxScore} />
        </div>
        <div>
          <label htmlFor="asg-pass" className={labelCls}>{t('assign.fieldPass')}</label>
          <input id="asg-pass" inputMode="numeric" className={inputCls} value={form.passingScore} onChange={(e) => update({ passingScore: e.target.value.replace(/[^\d]/g, '') })} />
          <FieldError message={errors.passingScore} />
        </div>
      </div>

      <ChipGroup
        legend={t('assign.fieldAttempts')}
        value={form.maxAttempts}
        onChange={(maxAttempts) => update({ maxAttempts })}
        options={['1', '2', '3', '5', '0'].map((n) => ({ value: n, label: n === '0' ? t('assign.attemptsUnlimited') : n }))}
      >
        <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">{t('assign.attemptsHint')}</p>
      </ChipGroup>

      <div>
        <label htmlFor="asg-opens" className={labelCls}>{t('assign.fieldOpens')}</label>
        <input id="asg-opens" type="datetime-local" className={inputCls} value={form.opensAt} onChange={(e) => update({ opensAt: e.target.value })} />
        <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">{t('assign.opensHint')}</p>
      </div>

      <div>
        <label htmlFor="asg-due" className={labelCls}>{t('assign.fieldDue')}</label>
        <input id="asg-due" type="datetime-local" className={inputCls} value={form.dueAt} onChange={(e) => update({ dueAt: e.target.value })} />
        <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">{t('assign.dueHint')}</p>
        <FieldError message={errors.dueAt} />
      </div>

      {[
        { key: 'allowLate', label: t('assign.fieldAllowLate'), hint: t('assign.allowLateHint') },
        { key: 'visible', label: t('forum.fieldVisible'), hint: t('assign.visibleHint') },
      ].map((row) => (
        <div key={row.key} className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)]">
          <div className="min-w-0">
            <label htmlFor={`asg-${row.key}`} className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">
              {row.label}
            </label>
            <p className="text-[11.5px] text-[var(--text-muted)]">{row.hint}</p>
          </div>
          <ToggleSwitch id={`asg-${row.key}`} checked={Boolean(form[row.key])} onChange={(v) => update({ [row.key]: v })} label={row.label} />
        </div>
      ))}

      <FieldError message={errors.form} />

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onCancel} className="pressable flex-1 h-12 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold">
          {t('common.cancel')}
        </button>
        <button type="submit" className="pressable flex-[2] h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold">
          {isEdit ? t('instructor.saveChanges') : t('assign.create')}
        </button>
      </div>
    </form>
  );
}

function GradeForm({ assignment, submission, grader, onSaved }) {
  const { t } = useI18n();
  const [score, setScore] = useState(submission.score === null ? '' : String(submission.score));
  const [feedback, setFeedback] = useState(submission.feedback || '');
  const [error, setError] = useState('');

  useEffect(() => {
    setScore(submission.score === null ? '' : String(submission.score));
    setFeedback(submission.feedback || '');
    setError('');
  }, [submission.id, submission.score, submission.feedback]);

  const save = (e) => {
    e.preventDefault();
    const value = Number(score);
    if (score === '' || !Number.isFinite(value) || value < 0 || value > assignment.maxScore) {
      setError(t('assign.errScore', { max: assignment.maxScore }));
      return;
    }
    if (!gradeSubmission(submission.id, { score: value, feedback }, grader)) {
      setError(t('assign.errStorage'));
      return;
    }
    setError('');
    onSaved?.();
  };

  return (
    <form onSubmit={save} noValidate className="space-y-2 pt-2 border-t border-[var(--border-hairline)]/60">
      <div className="flex items-end gap-2">
        <div className="w-28">
          <label htmlFor={`score-${submission.id}`} className={labelCls}>{t('assign.score', { max: assignment.maxScore })}</label>
          <input
            id={`score-${submission.id}`}
            inputMode="decimal"
            className={inputCls}
            value={score}
            onChange={(e) => setScore(e.target.value.replace(/[^\d.]/g, ''))}
          />
        </div>
        <p className="flex-1 pb-3 text-[11.5px] text-[var(--text-muted)]">{t('assign.passMark', { pass: assignment.passingScore })}</p>
      </div>
      <label htmlFor={`feedback-${submission.id}`} className={labelCls}>{t('assign.feedback')}</label>
      <textarea
        id={`feedback-${submission.id}`}
        rows={3}
        className={`${inputCls} h-auto py-2.5 resize-none`}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder={t('assign.feedbackPh')}
      />
      <FieldError message={error} />
      <button
        type="submit"
        data-action="save-grade"
        className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <SealCheck size={16} weight="bold" aria-hidden="true" />
        <span>{submission.status === 'graded' ? t('assign.updateGrade') : t('assign.saveGrade')}</span>
      </button>
    </form>
  );
}

function GradingPanel({ assignmentId, grader, onBack, onNotify }) {
  const { t, lang } = useI18n();
  useAssignmentVersion();
  const [filter, setFilter] = useState('needs');
  const assignment = getAssignmentById(assignmentId);
  if (!assignment) {
    return <BackButton onClick={onBack} label={t('assign.title')} />;
  }
  const all = getSubmissionsForAssignment(assignment.id);
  const needs = all.filter((s) => s.status !== 'graded');
  const visible = filter === 'needs' ? needs : filter === 'graded' ? all.filter((s) => s.status === 'graded') : all;

  return (
    <div className="flex flex-col gap-3" data-testid="grading-panel">
      <BackButton onClick={onBack} label={t('assign.title')} />
      <div className="space-y-1">
        <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{assignment.title}</h3>
        <p className="text-[12px] text-[var(--text-muted)]">
          {t('assign.maxPass', { max: assignment.maxScore, pass: assignment.passingScore })}
          {assignment.dueAt ? ` · ${t('assign.dueOn', { date: formatForumStamp(assignment.dueAt, lang) })}` : ''}
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t('assign.filterAria')}>
        <FilterPill active={filter === 'needs'} onClick={() => setFilter('needs')}>{t('assign.filterNeeds', { count: needs.length })}</FilterPill>
        <FilterPill active={filter === 'graded'} onClick={() => setFilter('graded')}>{t('assign.filterGraded', { count: all.length - needs.length })}</FilterPill>
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')}>{t('qna.filterAll', { count: all.length })}</FilterPill>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
          <FileArrowUp size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[13px] text-[var(--text-secondary)]">
            {all.length === 0 ? t('assign.noSubmissions') : t('assign.emptyFilter')}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {visible.map((sub) => (
            <li key={sub.id} data-submission-id={sub.id} className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] truncate">{sub.userName}</p>
                  <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                    {t('assign.submittedOn', { date: formatForumStamp(sub.submittedAt, lang) })}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {maxAttemptsOf(assignment) !== 1 && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] text-[11px] font-display font-semibold">
                      {t(maxAttemptsOf(assignment) ? 'assign.attemptOf' : 'assign.attemptN', { n: attemptNumber(sub), max: maxAttemptsOf(assignment) })}
                    </span>
                  )}
                  {sub.late && (
                    <span className="px-2 py-0.5 rounded-full bg-[var(--warm-tint)] text-[var(--warm-text)] text-[11px] font-display font-semibold">{t('assign.late')}</span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-display font-semibold ${
                      sub.status === 'graded' ? 'bg-[var(--success-tint)] text-[var(--success-text)]' : 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                    }`}
                  >
                    {sub.status === 'graded' ? `${sub.score} / ${assignment.maxScore}` : t('assign.needsGrading')}
                  </span>
                </div>
              </div>
              {sub.history?.length > 0 && (
                <p className="text-[11.5px] text-[var(--text-muted)]">
                  {t('assign.historyTitle', { count: sub.history.length })}:{' '}
                  {sub.history.map((h) => `#${h.attempt} ${h.score}`).join(' · ')}
                  {bestScore(sub) !== null && ` · ${t('assign.bestScore')} ${bestScore(sub)} / ${assignment.maxScore}`}
                </p>
              )}
              {sub.text && <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line rounded-xl bg-[var(--bg-subtle)] p-3">{sub.text}</p>}
              <SubmissionFile submission={sub} />
              <GradeForm assignment={assignment} submission={sub} grader={grader} onSaved={() => onNotify?.(t('assign.toastGraded', { name: sub.userName }))} />
              {sub.status === 'graded' && (
                <button
                  type="button"
                  data-action="reopen-submission"
                  onClick={() => reopenSubmission(sub.id)}
                  className="pressable inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-subtle)] text-[12px] font-display font-semibold text-[var(--accent-text)]"
                >
                  <ArrowCounterClockwise size={14} weight="bold" aria-hidden="true" />
                  <span>{t('assign.reopen')}</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Tasks tab of the course editor: create assignments, grade submissions, export grades. */
export function AssignmentManager({ course, user, onNotify }) {
  const { t, lang } = useI18n();
  useAssignmentVersion();
  const [view, setView] = useState({ kind: 'list' });
  const [pendingDelete, setPendingDelete] = useState(null);
  const grader = { name: user?.name || 'Instructor', email: user?.email || '', role: 'instructor' };

  if (view.kind === 'form') {
    return (
      <AssignmentForm
        course={course}
        assignment={view.assignment}
        onCancel={() => setView({ kind: 'list' })}
        onDone={(wasEdit) => {
          setView({ kind: 'list' });
          onNotify?.(wasEdit ? t('assign.toastUpdated') : t('assign.toastCreated'));
        }}
      />
    );
  }

  if (view.kind === 'grade') {
    return <GradingPanel assignmentId={view.assignmentId} grader={grader} onBack={() => setView({ kind: 'list' })} onNotify={onNotify} />;
  }

  const assignments = getAssignmentsForCourse(course.id, { includeHidden: true });
  const moduleTitleOf = (id) => (course.syllabusModules || []).find((m) => m.id === id)?.title || '';

  const exportCsv = () => {
    const safeCode = String(course.courseCode || course.id).replace(/[^A-Za-z0-9-]/g, '');
    const ok = saveTextFile(buildGradesCsv(course.id), `CoPED-PULSE-${safeCode}-grades.csv`, 'text/csv');
    onNotify?.(ok ? t('assign.toastExported') : t('assign.errExport'));
  };

  return (
    <div className="space-y-3" data-testid="assignment-manager">
      {assignments.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
          <FileArrowUp size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">{t('assign.emptyTitle')}</p>
          <p className="text-[12px] text-[var(--text-secondary)]">{t('assign.emptyDesc')}</p>
        </div>
      ) : (
        <ul className="space-y-2" data-testid="assignment-list">
          {assignments.map((a) => {
            const counts = countSubmissions(a.id);
            return (
              <li key={a.id} data-assignment-id={a.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
                <div className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                    <FileArrowUp size={15} weight="bold" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-display text-[13px] font-semibold text-[var(--text-primary)] line-clamp-2">{a.title}</p>
                    <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                      {moduleTitleOf(a.moduleId) || t('forum.courseWide')} · {t(TYPE_KEYS[a.submissionType])}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap text-[11px] font-display font-semibold">
                      {a.opensAt && (
                        <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                          <CalendarBlank size={12} weight="bold" aria-hidden="true" />
                          {t('assign.opensOn', { date: formatForumStamp(a.opensAt, lang) })}
                        </span>
                      )}
                      {a.dueAt && (
                        <span className={`inline-flex items-center gap-1 ${isOverdue(a) ? 'text-[var(--warm-text)]' : 'text-[var(--text-secondary)]'}`}>
                          <CalendarBlank size={12} weight="bold" aria-hidden="true" />
                          {t('assign.dueOn', { date: formatForumStamp(a.dueAt, lang) })}
                        </span>
                      )}
                      {a.visible === false && <span className="text-[var(--warm-text)]">{t('forum.hidden')}</span>}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  data-action="grade-assignment"
                  onClick={() => setView({ kind: 'grade', assignmentId: a.id })}
                  className="pressable w-full h-10 rounded-xl bg-[var(--bg-surface)] text-[12.5px] font-display font-semibold text-[var(--accent-text)] inline-flex items-center justify-center gap-1.5"
                >
                  <SealCheck size={15} weight="bold" aria-hidden="true" />
                  <span>{t('assign.gradeCta', { submitted: counts.submitted, needs: counts.needsGrading })}</span>
                </button>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-display font-semibold text-[var(--text-secondary)]">
                    <ToggleSwitch checked={a.visible !== false} onChange={(v) => setAssignmentVisible(a.id, v)} label={t('forum.fieldVisible')} />
                    {t('forum.visibleShort')}
                  </span>
                  <span className="flex-1" />
                  <button
                    type="button"
                    data-action="edit-assignment"
                    onClick={() => setView({ kind: 'form', assignment: a })}
                    aria-label={t('assign.editAria', { title: a.title })}
                    className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
                  >
                    <PencilSimple size={16} weight="bold" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-action="delete-assignment"
                    onClick={() => setPendingDelete(a)}
                    aria-label={t('assign.deleteAria', { title: a.title })}
                    className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
                  >
                    <Trash size={16} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        data-action="add-assignment"
        onClick={() => setView({ kind: 'form', assignment: null })}
        className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-container-high)] text-[var(--accent-text)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <Plus size={16} weight="bold" aria-hidden="true" />
        <span>{t('assign.new')}</span>
      </button>

      {assignments.length > 0 && (
        <button
          type="button"
          data-action="export-grades"
          onClick={exportCsv}
          className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <DownloadSimple size={16} weight="bold" aria-hidden="true" />
          <span>{t('assign.exportCsv')}</span>
        </button>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('assign.deleteAria', { title: pendingDelete?.title || '' })}
        message={t('assign.deleteMsg', { title: pendingDelete?.title || '' })}
        confirmLabel={t('common.delete')}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteAssignment(pendingDelete.id);
          onNotify?.(t('assign.toastDeleted'));
        }}
      />
    </div>
  );
}
