import React, { useState } from 'react';
import { ArrowBendUpLeft, ChatCircleText, PaperPlaneRight, SignIn } from '@phosphor-icons/react';
import {
  getThreadsForCourse,
  isThreadAnswered,
  postQuestion,
  postReply,
  useQnaVersion,
} from '../data/qnaStore';
import { useI18n } from '../i18n/I18nContext';

function formatStamp(value, lang) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RoleBadge({ role }) {
  const { t } = useI18n();
  const isInstructor = role === 'instructor';
  return (
    <span
      className={`px-1.5 py-px rounded-md text-[10.5px] font-display font-bold shrink-0 ${
        isInstructor ? 'bg-[var(--accent-primary)] text-white' : 'bg-[var(--bg-container)] text-[var(--text-secondary)]'
      }`}
    >
      {isInstructor ? t('qna.roleInstructor') : t('qna.roleLearner')}
    </span>
  );
}

export function StatusPill({ answered, instructorView = false }) {
  const { t } = useI18n();
  return (
    <span
      data-qna-status={answered ? 'answered' : 'awaiting'}
      className={`px-2 py-0.5 rounded-full text-[11px] font-display font-semibold shrink-0 ${
        answered
          ? 'bg-[var(--success-tint)] text-[var(--success-text)]'
          : 'bg-[var(--warm-tint)] text-[var(--warm-text)]'
      }`}
    >
      {answered ? t('qna.answered') : instructorView ? t('qna.needsReply') : t('qna.awaitingReply')}
    </span>
  );
}

/** One thread: question, replies, status and an inline reply box. */
export function QnaThreadCard({ thread, canReply, replyAuthor, instructorView = false, showCourse = false }) {
  const { t, lang } = useI18n();
  const [replyOpen, setReplyOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const answered = isThreadAnswered(thread);

  const send = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!postReply(thread.id, { ...replyAuthor, message: draft })) {
      setSendError(t('assign.errStorage'));
      return;
    }
    setSendError('');
    setDraft('');
    setReplyOpen(false);
  };

  return (
    <li data-qna-thread={thread.id} className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <RoleBadge role={thread.authorRole} />
            <p className="font-display text-[13px] font-semibold text-[var(--text-primary)] truncate">{thread.authorName}</p>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">{formatStamp(thread.createdAt, lang)}</p>
        </div>
        <StatusPill answered={answered} instructorView={instructorView} />
      </div>
      <p className="text-[13.5px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{thread.question}</p>
      {showCourse && <p className="text-[11.5px] text-[var(--text-muted)] truncate">{thread.courseTitle}</p>}

      {(thread.replies || []).length > 0 && (
        <ul className="space-y-2 pl-3 border-l-2 border-[var(--accent-tint-border)]">
          {thread.replies.map((reply) => (
            <li key={reply.id} data-qna-reply={reply.id} className="space-y-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <RoleBadge role={reply.authorRole} />
                <span className="font-display text-[12.5px] font-semibold text-[var(--text-primary)] truncate">{reply.authorName}</span>
                <span className="text-[11px] text-[var(--text-muted)] shrink-0">· {formatStamp(reply.createdAt, lang)}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{reply.message}</p>
            </li>
          ))}
        </ul>
      )}

      {canReply &&
        (replyOpen ? (
          <>
          <form className="flex items-end gap-2 pt-1" onSubmit={send}>
            <label htmlFor={`qna-reply-${thread.id}`} className="sr-only">{t('qna.replyPh')}</label>
            <textarea
              id={`qna-reply-${thread.id}`}
              rows={2}
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={instructorView ? t('qna.instructorReplyPh') : t('qna.replyPh')}
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label={instructorView ? t('qna.sendReply') : t('qna.postReply')}
              className="pressable h-10 px-3 rounded-xl bg-[var(--accent-primary)] text-white inline-flex items-center gap-1.5 text-[12.5px] font-display font-semibold shrink-0 disabled:opacity-50"
            >
              <PaperPlaneRight size={15} weight="fill" aria-hidden="true" />
              <span>{instructorView ? t('qna.sendReply') : t('qna.postReply')}</span>
            </button>
          </form>
          {sendError && (
            <p role="alert" className="text-[11.5px] font-semibold text-[var(--danger)]">
              {sendError}
            </p>
          )}
          </>
        ) : (
          <button
            type="button"
            data-action="open-reply"
            onClick={() => setReplyOpen(true)}
            className="pressable inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-subtle)] text-[12px] font-display font-semibold text-[var(--accent-text)]"
          >
            <ArrowBendUpLeft size={14} weight="bold" aria-hidden="true" />
            <span>{instructorView ? t('qna.reply') : t('qna.followUp')}</span>
          </button>
        ))}
    </li>
  );
}

/** Learner-facing course Q&A: ask a question, read answers, post follow-ups. */
export function CourseQnaPanel({ course, user, isAuthenticated, onRequireSignIn, compact = false }) {
  const { t } = useI18n();
  useQnaVersion();
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const threads = course ? getThreadsForCourse(course.id) : [];
  const author = { name: user?.name, email: user?.email, role: 'learner' };

  const submit = (e) => {
    e.preventDefault();
    if (question.trim().length < 5) {
      setError(t('qna.errQuestion'));
      return;
    }
    if (!postQuestion({ course, author, question })) {
      setError(t('assign.errStorage'));
      return;
    }
    setQuestion('');
    setError('');
  };

  return (
    <section className="flex flex-col gap-3" data-testid="course-qna" aria-label={t('qna.title')}>
      {!compact && (
        <div className="space-y-0.5">
          <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{t('qna.title')}</h3>
          <p className="text-[12.5px] text-[var(--text-secondary)]">{t('qna.subtitle')}</p>
        </div>
      )}

      {isAuthenticated ? (
        <form onSubmit={submit} noValidate className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5">
          <label htmlFor={`qna-ask-${course?.id}`} className="block font-display text-[13px] font-semibold text-[var(--text-primary)]">
            {t('qna.askLabel')}
          </label>
          <textarea
            id={`qna-ask-${course?.id}`}
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t('qna.askPh')}
            className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35"
          />
          {error && (
            <p role="alert" className="text-[11.5px] font-semibold text-[var(--danger)]">
              {error}
            </p>
          )}
          <button
            type="submit"
            data-action="post-question"
            className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <PaperPlaneRight size={16} weight="fill" aria-hidden="true" />
            <span>{t('qna.postQuestion')}</span>
          </button>
        </form>
      ) : (
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5 text-center">
          <p className="text-[13px] text-[var(--text-secondary)]">{t('qna.signInToAsk')}</p>
          <button
            type="button"
            onClick={onRequireSignIn}
            className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-[13px] font-semibold inline-flex items-center gap-1.5"
          >
            <SignIn size={16} weight="bold" aria-hidden="true" />
            <span>{t('myCourses.signInCta')}</span>
          </button>
        </div>
      )}

      {threads.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
          <ChatCircleText size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[13px] text-[var(--text-secondary)]">{t('qna.empty')}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5" data-testid="course-qna-list">
          {threads.map((thread) => (
            <QnaThreadCard
              key={thread.id}
              thread={thread}
              canReply={isAuthenticated}
              replyAuthor={{ authorName: user?.name, authorRole: 'learner' }}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
