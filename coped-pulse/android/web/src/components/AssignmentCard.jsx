import React, { useEffect, useRef, useState } from 'react';
import { FileArrowUp, Paperclip, PaperPlaneRight, X } from '@phosphor-icons/react';
import { formatForumStamp } from './ForumThreadView';
import { formatFileSize, SubmissionFile } from '../screens/instructor/AssignmentManager';
import {
  ACCEPTED_FILE_TYPES,
  acceptsSubmissions,
  attemptNumber,
  bestScore,
  canEditSubmission,
  canRetry,
  getSubmission,
  hasPassed,
  isNotOpenYet,
  isOverdue,
  MAX_FILE_BYTES,
  maxAttemptsOf,
  submitAssignment,
  useAssignmentVersion,
} from '../data/assignmentStore';
import { useI18n } from '../i18n/I18nContext';

const DAY_MS = 86400000;
const HOUR_MS = 3600000;
const pad2 = (n) => String(n).padStart(2, '0');

/** "2 days 4 h left" / "1 h 23 m 05 s left" / "Overdue by 2 h 10 m". */
function timeRemaining(dueAt, now, t) {
  const ms = new Date(dueAt).getTime() - now;
  if (!Number.isFinite(ms)) return '';
  const abs = Math.abs(ms);
  const d = Math.floor(abs / DAY_MS);
  const h = Math.floor((abs % DAY_MS) / HOUR_MS);
  const m = Math.floor((abs % HOUR_MS) / 60000);
  const sec = Math.floor((abs % 60000) / 1000);
  if (ms < 0) {
    const span = d > 0 ? t('assign.spanDH', { d, h }) : t('assign.spanHM', { h, m });
    return t('assign.overdueBy', { span });
  }
  const span = d > 0 ? t('assign.spanDH', { d, h }) : t('assign.spanHMS', { h, m: pad2(m), s: pad2(sec) });
  return t('assign.remaining', { span });
}

function StatusRow({ label, children, tone }) {
  const toneCls =
    tone === 'success'
      ? 'bg-[var(--success-tint)] text-[var(--success-text)]'
      : tone === 'warm'
        ? 'bg-[var(--warm-tint)] text-[var(--warm-text)]'
        : 'text-[var(--text-primary)]';
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-2 py-2 border-b border-[var(--border-hairline)]/60 last:border-b-0">
      <dt className="text-[12px] font-display font-semibold text-[var(--text-secondary)]">{label}</dt>
      <dd className={`text-[12.5px] leading-snug rounded-md ${tone ? `${toneCls} px-2 py-0.5 self-start justify-self-start` : toneCls}`}>
        {children}
      </dd>
    </div>
  );
}

/** One assignment for the signed-in learner: status table, feedback and the submission form. */
export function AssignmentCard({ assignment, user }) {
  const { t, lang } = useI18n();
  useAssignmentVersion();
  const viewer = { name: user?.name || user?.email || 'CoPED learner', email: user?.email || '', role: 'learner' };
  const submission = getSubmission(assignment.id, viewer.email);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);
  const [now, setNow] = useState(() => Date.now());

  // Live clock until it opens, then until it is due: every second inside the last day, every minute before that.
  const notOpenYet = isNotOpenYet(assignment);
  const dueMs = assignment.dueAt ? new Date(assignment.dueAt).getTime() : NaN;
  const nextMs = notOpenYet ? new Date(assignment.opensAt).getTime() : dueMs;
  const retry = canRetry(assignment, submission);
  const countdownActive = Number.isFinite(nextMs) && (submission?.status !== 'graded' || retry);
  const tickMs = countdownActive && Math.abs(nextMs - now) < DAY_MS ? 1000 : 60000;
  useEffect(() => {
    if (!countdownActive) return undefined;
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [countdownActive, tickMs]);

  useEffect(() => {
    setEditing(false);
    setError('');
  }, [assignment.id]);

  const open = acceptsSubmissions(assignment);
  const editable = canEditSubmission(assignment, submission) || retry;
  const allowText = assignment.submissionType !== 'file';
  const allowFile = assignment.submissionType !== 'text';
  const graded = submission?.status === 'graded';
  const passed = hasPassed(assignment, submission);
  const best = bestScore(submission);
  const maxAttempts = maxAttemptsOf(assignment);
  const attempt = attemptNumber(submission);
  const history = submission?.history || [];
  const outOfAttempts = graded && !passed && !retry && open && maxAttempts !== 1;
  const showForm = editable && (editing || !submission);

  const startEditing = () => {
    setText(submission?.text || '');
    setFile(null);
    setRemoveFile(false);
    setError('');
    setEditing(true);
  };

  const pickFile = (e) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    if (picked.size > MAX_FILE_BYTES) {
      setError(t('assign.errTooLarge', { size: formatFileSize(MAX_FILE_BYTES) }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile({ name: picked.name, type: picked.type, size: picked.size, dataUrl: String(reader.result || '') });
      setRemoveFile(false);
      setError('');
    };
    reader.onerror = () => setError(t('assign.errRead'));
    reader.readAsDataURL(picked);
  };

  const submit = (e) => {
    e.preventDefault();
    setBusy(true);
    const result = submitAssignment(assignment.id, viewer, { text, file, removeFile });
    setBusy(false);
    if (!result.ok) {
      const key = {
        empty: allowText && allowFile ? 'assign.errEmptyBoth' : allowFile ? 'assign.errEmptyFile' : 'assign.errEmptyText',
        tooLarge: 'assign.errTooLarge',
        fileType: 'assign.errFileType',
        closed: 'assign.errClosed',
        notOpen: 'assign.errNotOpen',
        graded: 'assign.errGraded',
        storage: 'assign.errStorageLearner',
      }[result.error] || 'assign.errStorageLearner';
      setError(t(key, { size: formatFileSize(MAX_FILE_BYTES) }));
      return;
    }
    setEditing(false);
    setFile(null);
    setError('');
  };

  const submissionStatus = !submission
    ? t('assign.statusNone')
    : submission.late
      ? t('assign.statusSubmittedLate')
      : t('assign.statusSubmitted');
  const keptFileName = !removeFile && submission?.fileName && !file ? submission.fileName : '';

  return (
    <article
      data-testid="assignment-card"
      data-assignment-id={assignment.id}
      className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3"
    >
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
          <FileArrowUp size={20} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <p className="text-[11px] font-display font-semibold text-[var(--accent-text)] uppercase">
            {t('assign.label')}
          </p>
          <h3 className="font-display text-[15.5px] leading-6 font-bold text-[var(--text-primary)]">{assignment.title}</h3>
        </div>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{assignment.instructions}</p>

      <dl className="rounded-xl bg-[var(--bg-subtle)] px-3 py-1" aria-label={t('assign.statusTable')}>
        <StatusRow label={t('assign.rowSubmission')} tone={submission ? (submission.late ? 'warm' : 'success') : undefined}>
          {submissionStatus}
        </StatusRow>
        <StatusRow label={t('assign.rowGrading')} tone={graded ? 'success' : undefined}>
          {graded ? t('assign.statusGraded') : submission ? t('assign.statusAwaitingGrade') : t('assign.statusNotGraded')}
        </StatusRow>
        {assignment.opensAt && (
          <StatusRow label={t('assign.rowOpens')} tone={notOpenYet ? 'warm' : undefined}>{formatForumStamp(assignment.opensAt, lang)}</StatusRow>
        )}
        <StatusRow label={t('assign.rowDue')}>{assignment.dueAt ? formatForumStamp(assignment.dueAt, lang) : t('assign.noDue')}</StatusRow>
        {maxAttempts !== 1 && (
          <StatusRow label={t('assign.rowAttempts')}>
            {submission
              ? t(maxAttempts ? 'assign.attemptOf' : 'assign.attemptN', { n: attempt, max: maxAttempts })
              : maxAttempts
                ? String(maxAttempts)
                : t('assign.attemptsUnlimited')}
          </StatusRow>
        )}
        {assignment.dueAt && !notOpenYet && (!graded || retry) && (
          <StatusRow label={t('assign.rowRemaining')} tone={dueMs - now < HOUR_MS ? 'warm' : undefined}>
            <span className="tabular-nums">{timeRemaining(assignment.dueAt, now, t)}</span>
            {isOverdue(assignment) && !assignment.allowLate ? ` · ${t('assign.closed')}` : ''}
          </StatusRow>
        )}
        {best !== null && (
          <StatusRow label={history.length ? t('assign.bestScore') : t('assign.rowGrade')} tone={passed ? 'success' : 'warm'}>
            {`${best} / ${assignment.maxScore}`} · {passed ? t('assign.passed') : t('assign.notPassed', { pass: assignment.passingScore })}
          </StatusRow>
        )}
        {submission && (
          <StatusRow label={t('assign.rowLastModified')}>{formatForumStamp(submission.submittedAt, lang)}</StatusRow>
        )}
      </dl>

      {graded && submission.feedback && (
        <div className="rounded-xl border border-[var(--success-border)] bg-[var(--success-tint)] p-3 space-y-1">
          <p className="text-[11.5px] font-display font-bold text-[var(--success-text)]">
            {t('assign.feedbackFrom', { name: submission.gradedBy || t('qna.roleInstructor') })}
          </p>
          <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{submission.feedback}</p>
        </div>
      )}

      {history.length > 0 && (
        <details className="rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-[12.5px]">
          <summary className="cursor-pointer font-display font-semibold text-[var(--text-secondary)]">
            {t('assign.historyTitle', { count: history.length })}
          </summary>
          <ul className="mt-2 space-y-2">
            {history.map((h) => (
              <li key={h.attempt} className="space-y-0.5">
                <p className="text-[var(--text-primary)]">
                  {t('assign.attemptN', { n: h.attempt })} · <span className="tabular-nums">{`${h.score} / ${assignment.maxScore}`}</span> ·{' '}
                  <span className="text-[var(--text-muted)]">{formatForumStamp(h.submittedAt, lang)}</span>
                </p>
                {h.feedback && <p className="text-[12px] text-[var(--text-muted)] whitespace-pre-line">{h.feedback}</p>}
              </li>
            ))}
          </ul>
        </details>
      )}

      {submission && !showForm && (
        <div className="space-y-2">
          <p className="font-display text-[12.5px] font-semibold text-[var(--text-secondary)]">{t('assign.yourSubmission')}</p>
          {submission.text && (
            <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line rounded-xl bg-[var(--bg-subtle)] p-3">{submission.text}</p>
          )}
          <SubmissionFile submission={submission} />
        </div>
      )}

      {showForm ? (
        <form onSubmit={submit} noValidate className="space-y-2.5" data-testid="assignment-submit-form">
          {allowText && (
            <>
              <label htmlFor={`asg-text-${assignment.id}`} className="block font-display text-[12.5px] font-semibold text-[var(--text-secondary)]">
                {t('assign.onlineText')}
              </label>
              <textarea
                id={`asg-text-${assignment.id}`}
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('assign.onlineTextPh')}
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35"
              />
            </>
          )}
          {allowFile && (
            <div className="space-y-2">
              <input ref={fileRef} type="file" accept={ACCEPTED_FILE_TYPES} onChange={pickFile} className="hidden" />
              {(file || keptFileName) && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--bg-subtle)]">
                  <Paperclip size={15} weight="bold" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 text-[12.5px] text-[var(--text-primary)] truncate">{file ? file.name : keptFileName}</span>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">{formatFileSize(file ? file.size : submission?.fileSize)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (file) setFile(null);
                      else setRemoveFile(true);
                    }}
                    aria-label={t('assign.removeFile')}
                    className="pressable w-8 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
                  >
                    <X size={14} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              )}
              <button
                type="button"
                data-action="pick-assignment-file"
                onClick={() => fileRef.current?.click()}
                className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-container-high)] text-[var(--accent-text)] font-display text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Paperclip size={16} weight="bold" aria-hidden="true" />
                <span>{file || keptFileName ? t('assign.replaceFile') : t('assign.attachFile')}</span>
              </button>
              <p className="text-[11px] text-[var(--text-muted)]">{t('assign.fileHint', { size: formatFileSize(MAX_FILE_BYTES) })}</p>
            </div>
          )}
          {error && (
            <p role="alert" className="text-[11.5px] font-semibold text-[var(--danger)]">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            {submission && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="pressable flex-1 h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
              >
                {t('common.cancel')}
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              data-action="submit-assignment"
              className="pressable flex-[2] h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <PaperPlaneRight size={16} weight="fill" aria-hidden="true" />
              <span>{submission ? t('assign.resubmit') : t('assign.submit')}</span>
            </button>
          </div>
        </form>
      ) : submission && editable ? (
        <button
          type="button"
          data-action={retry ? 'retry-assignment' : 'edit-submission'}
          onClick={startEditing}
          className={`pressable w-full h-11 rounded-xl font-display text-sm font-semibold ${
            retry ? 'bg-[var(--warm-tint)] text-[var(--warm-text)]' : 'bg-[var(--bg-subtle)] text-[var(--accent-text)]'
          }`}
        >
          {retry
            ? t(maxAttempts ? 'assign.tryAgain' : 'assign.tryAgainUnlimited', { n: attempt + 1, max: maxAttempts })
            : t('assign.editSubmission')}
        </button>
      ) : outOfAttempts ? (
        <p className="text-[12px] text-[var(--text-muted)]">{t('assign.noAttemptsLeft')}</p>
      ) : notOpenYet ? (
        <p data-testid="assignment-not-open" className="text-[12.5px] text-[var(--text-secondary)]">
          {t('assign.notOpenYet', { date: formatForumStamp(assignment.opensAt, lang) })}
        </p>
      ) : (
        !submission &&
        !open && <p className="text-[12px] text-[var(--text-muted)]">{t('assign.closedNoSubmission')}</p>
      )}
    </article>
  );
}
