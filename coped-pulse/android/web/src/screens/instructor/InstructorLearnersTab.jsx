import React, { useMemo, useState } from 'react';
import { ArrowBendUpLeft, ChatCircleText, PaperPlaneRight, Star, UsersThree } from '@phosphor-icons/react';
import { QnaThreadCard } from '../../components/CourseQnaPanel';
import { ForumStateChips, ForumThreadView, ForumTypeBadge, formatForumStamp } from '../../components/ForumThreadView';
import { getAllDiscussionTopics, topicNeedsAttention, topicUpdatedAt, useForumVersion } from '../../data/forumStore';
import { PAYMENT_METHOD_KEYS, readReplies, writeReplies } from '../../data/instructorData';
import { getThreads, isThreadAnswered, useQnaVersion } from '../../data/qnaStore';
import { useI18n } from '../../i18n/I18nContext';
import {
  FilterPill,
  formatShortDate,
  initialsOf,
  SCREEN_PADDING_STYLE,
  SegmentedTabs,
} from './instructorUi';

function PaymentChip({ payment, t }) {
  if (!payment) {
    return (
      <span className="px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[11px] font-display font-semibold text-[var(--text-secondary)]">
        {t('common.free')}
      </span>
    );
  }
  const methodKey = payment.method ? PAYMENT_METHOD_KEYS[payment.method] : null;
  return (
    <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[11px] font-display font-semibold text-[var(--accent-text)]">
      {methodKey ? t('instructor.paidVia', { method: t(methodKey) }) : t('instructor.paid')}
    </span>
  );
}

function EnrolledList({ rows, courseTitleOf, t, lang }) {
  if (rows.length === 0) {
    return (
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-2 card-elevated">
        <UsersThree size={28} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[13px] text-[var(--text-secondary)]">{t('instructor.emptyLearners')}</p>
      </section>
    );
  }
  return (
    <ul className="flex flex-col gap-2.5" data-testid="enrolled-list">
      {rows.map((row) => (
        <li key={row.id} className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] font-display text-[12px] font-bold flex items-center justify-center shrink-0" aria-hidden="true">
              {initialsOf(row.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-[14px] font-semibold text-[var(--text-primary)] truncate">{row.name}</p>
                {row.completed ? (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--success-tint)] text-[11px] font-display font-semibold text-[var(--success-text)] shrink-0">
                    {t('common.completed')}
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--bg-subtle)] text-[11px] font-display font-semibold text-[var(--text-secondary)] shrink-0">
                    {t('instructor.inProgress')}
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[var(--text-secondary)] truncate">{courseTitleOf(row.courseId)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex-1 h-1.5 rounded-full bg-[var(--bg-container)] overflow-hidden"
              role="progressbar"
              aria-valuenow={row.progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t('instructor.progressAria', { name: row.name })}
            >
              <div
                className={`h-full rounded-full ${row.completed ? 'bg-[var(--success)]' : 'bg-[var(--accent-primary)]'}`}
                style={{ width: `${row.progressPct}%` }}
              />
            </div>
            <span className="font-mono text-[11.5px] font-semibold text-[var(--text-primary)] tabular-nums w-9 text-right">{row.progressPct}%</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <PaymentChip payment={row.payment} t={t} />
            <span className="text-[11px] text-[var(--text-muted)]">
              {row.source === 'device' ? t('instructor.sourceDevice') : t('instructor.sourceDemo')}
              {row.enrolledAt ? ` · ${formatShortDate(row.enrolledAt, lang)}` : ''}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function FeedbackList({ threads, courseTitleOf, user, t, lang }) {
  const [replies, setReplies] = useState(() => readReplies());
  const [openThreadId, setOpenThreadId] = useState(null);
  const [draft, setDraft] = useState('');

  const handleSend = (threadId) => {
    const text = draft.trim();
    if (!text) return;
    const next = {
      ...replies,
      [threadId]: [
        ...(replies[threadId] || []),
        { id: `r-${Date.now()}`, text, author: user?.name || 'Instructor', at: new Date().toISOString() },
      ],
    };
    setReplies(next);
    writeReplies(next);
    setDraft('');
    setOpenThreadId(null);
  };

  if (threads.length === 0) {
    return (
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-2 card-elevated">
        <ChatCircleText size={28} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
        <p className="text-[13px] text-[var(--text-secondary)]">{t('instructor.emptyFeedback')}</p>
      </section>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5" data-testid="feedback-list">
      {threads.map((thread) => {
        const threadReplies = replies[thread.id] || [];
        const isOpen = openThreadId === thread.id;
        return (
          <li key={thread.id} data-thread-id={thread.id} className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-display font-semibold shrink-0 ${
                    thread.kind === 'review'
                      ? 'bg-[var(--warm-tint)] text-[var(--warm-text)]'
                      : 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                  }`}
                >
                  {t('instructor.kindReview')}
                </span>
                <p className="font-display text-[13px] font-semibold text-[var(--text-primary)] truncate">
                  {thread.author || t('instructor.anonLearner')}
                </p>
              </div>
              <span className="text-[11px] text-[var(--text-muted)] shrink-0">{formatShortDate(thread.date, lang)}</span>
            </div>
            {thread.kind === 'review' && (
              <div className="flex items-center gap-0.5" aria-label={t('instructor.ratingAria', { rating: thread.rating })}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={13}
                    weight={n <= thread.rating ? 'fill' : 'regular'}
                    className={n <= thread.rating ? 'text-[var(--warm)]' : 'text-[var(--border-strong)]'}
                    aria-hidden="true"
                  />
                ))}
              </div>
            )}
            {thread.text && <p className="text-[13px] leading-relaxed text-[var(--text-primary)]">{thread.text}</p>}
            <p className="text-[11.5px] text-[var(--text-muted)] truncate">{courseTitleOf(thread.courseId)}</p>

            {threadReplies.length > 0 && (
              <ul className="space-y-1.5 pl-3 border-l-2 border-[var(--accent-tint-border)]">
                {threadReplies.map((reply) => (
                  <li key={reply.id} className="text-[12.5px] leading-relaxed">
                    <span className="font-display font-semibold text-[var(--accent-text)]">{reply.author}</span>
                    <span className="text-[var(--text-muted)]"> · {t('instructor.roleBadge')}</span>
                    <p className="text-[var(--text-primary)]">{reply.text}</p>
                  </li>
                ))}
              </ul>
            )}

            {isOpen ? (
              <form
                className="flex items-end gap-2 pt-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(thread.id);
                }}
              >
                <label htmlFor={`reply-${thread.id}`} className="sr-only">{t('instructor.replyPh')}</label>
                <textarea
                  id={`reply-${thread.id}`}
                  rows={2}
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t('instructor.replyPh')}
                  className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label={t('instructor.sendReply')}
                  className="pressable w-10 h-10 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0 disabled:opacity-50"
                >
                  <PaperPlaneRight size={17} weight="fill" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpenThreadId(thread.id);
                  setDraft('');
                }}
                className="pressable inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[var(--bg-subtle)] text-[12px] font-display font-semibold text-[var(--accent-text)]"
              >
                <ArrowBendUpLeft size={14} weight="bold" aria-hidden="true" />
                <span>{t('instructor.reply')}</span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function InstructorQnaList({ threads, user, courseFilter }) {
  const { t } = useI18n();
  const [status, setStatus] = useState('needs');
  const counts = useMemo(() => {
    const answered = threads.filter(isThreadAnswered).length;
    return { all: threads.length, answered, needs: threads.length - answered };
  }, [threads]);
  const visible = threads.filter((th) =>
    status === 'all' ? true : status === 'answered' ? isThreadAnswered(th) : !isThreadAnswered(th)
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t('qna.statusFilterAria')}>
        {[
          { id: 'all', label: t('qna.filterAll', { count: counts.all }) },
          { id: 'needs', label: t('qna.filterNeedsReply', { count: counts.needs }) },
          { id: 'answered', label: t('qna.filterAnswered', { count: counts.answered }) },
        ].map((p) => (
          <FilterPill key={p.id} active={status === p.id} onClick={() => setStatus(p.id)} data-qna-filter={p.id}>
            {p.label}
          </FilterPill>
        ))}
      </div>
      {visible.length === 0 ? (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-2 card-elevated">
          <ChatCircleText size={28} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[13px] text-[var(--text-secondary)]">
            {status === 'needs' ? t('qna.emptyNeedsReply') : t('qna.emptyInstructor')}
          </p>
        </section>
      ) : (
        <ul className="flex flex-col gap-2.5" data-testid="instructor-qna-list">
          {visible.map((thread) => (
            <QnaThreadCard
              key={thread.id}
              thread={thread}
              canReply
              instructorView
              showCourse={courseFilter === 'all'}
              replyAuthor={{ authorName: user?.name, authorRole: 'instructor' }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function InstructorDiscussionList({ entries, user, courseFilter }) {
  const { t, lang } = useI18n();
  const [status, setStatus] = useState('needs');
  const [open, setOpen] = useState(null);
  const viewer = { name: user?.name || 'Instructor', email: user?.email || '', role: 'instructor' };

  if (open) {
    return <ForumThreadView forumId={open.forumId} topicId={open.topicId} viewer={viewer} onBack={() => setOpen(null)} />;
  }

  const needs = entries.filter(({ topic }) => topicNeedsAttention(topic));
  const visible = status === 'needs' ? needs : entries;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t('forum.statusFilterAria')}>
        <FilterPill active={status === 'needs'} onClick={() => setStatus('needs')} data-forum-filter="needs">
          {t('forum.filterNeedsLook', { count: needs.length })}
        </FilterPill>
        <FilterPill active={status === 'all'} onClick={() => setStatus('all')} data-forum-filter="all">
          {t('qna.filterAll', { count: entries.length })}
        </FilterPill>
      </div>
      {visible.length === 0 ? (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-2 card-elevated">
          <ChatCircleText size={28} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[13px] text-[var(--text-secondary)]">
            {status === 'needs' ? t('forum.emptyNeedsLook') : t('forum.emptyInstructor')}
          </p>
        </section>
      ) : (
        <ul className="flex flex-col gap-2.5" data-testid="instructor-discussion-list">
          {visible.map(({ forum, topic }) => (
            <li key={topic.id}>
              <button
                type="button"
                data-topic-id={topic.id}
                onClick={() => setOpen({ forumId: forum.id, topicId: topic.id })}
                className="pressable w-full text-left p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-1.5"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <ForumTypeBadge type={forum.type} />
                  <ForumStateChips pinned={topic.pinned} locked={topic.locked} />
                </div>
                <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] line-clamp-2">{topic.title}</p>
                <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                  {forum.title} · {t('forum.repliesCount', { count: (topic.posts || []).length })} · {formatForumStamp(topicUpdatedAt(topic), lang)}
                </p>
                {courseFilter === 'all' && <p className="text-[11.5px] text-[var(--text-muted)] truncate">{forum.courseTitle}</p>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function InstructorLearnersTab({ user, courses, enrollmentRows, feedbackThreads, initialSubTab = 'enrolled' }) {
  const { t, lang } = useI18n();
  const [courseFilter, setCourseFilter] = useState('all');
  const [subTab, setSubTab] = useState(initialSubTab);

  const courseTitleOf = (id) => courses.find((c) => c.id === id)?.title || '';

  const rows = useMemo(
    () => (courseFilter === 'all' ? enrollmentRows : enrollmentRows.filter((r) => r.courseId === courseFilter)),
    [courseFilter, enrollmentRows]
  );
  const threads = useMemo(
    () => (courseFilter === 'all' ? feedbackThreads : feedbackThreads.filter((r) => r.courseId === courseFilter)),
    [courseFilter, feedbackThreads]
  );
  const qnaVersion = useQnaVersion();
  const qnaThreads = useMemo(() => {
    const ids = new Set(courses.map((c) => c.id));
    return getThreads().filter((th) => ids.has(th.courseId) && (courseFilter === 'all' || th.courseId === courseFilter));
    // qnaVersion re-derives after any learner/instructor post
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, courseFilter, qnaVersion]);
  const forumVersion = useForumVersion();
  const discussionEntries = useMemo(() => {
    const ids = courses.filter((c) => courseFilter === 'all' || c.id === courseFilter).map((c) => c.id);
    return getAllDiscussionTopics(ids).map((entry) => ({
      ...entry,
      forum: { ...entry.forum, courseTitle: courseTitleOf(entry.forum.courseId) },
    }));
    // forumVersion re-derives after any forum post or moderation action
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, courseFilter, forumVersion]);

  return (
    <div className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]" style={SCREEN_PADDING_STYLE}>
      <div className="flex flex-col w-full space-y-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4" role="group" aria-label={t('instructor.courseFilterAria')}>
          <FilterPill active={courseFilter === 'all'} onClick={() => setCourseFilter('all')}>
            {t('instructor.allCourses')}
          </FilterPill>
          {courses.map((c) => (
            <FilterPill key={c.id} active={courseFilter === c.id} onClick={() => setCourseFilter(c.id)}>
              {c.title}
            </FilterPill>
          ))}
        </div>

        <SegmentedTabs
          ariaLabel={t('instructor.learnersTitle')}
          value={subTab}
          onChange={setSubTab}
          items={[
            { id: 'enrolled', label: t('instructor.tabEnrolled', { count: rows.length }) },
            { id: 'qna', label: t('instructor.tabQna', { count: qnaThreads.length }) },
            { id: 'forums', label: t('forum.tabForumsShort', { count: discussionEntries.length }) },
            { id: 'reviews', label: t('instructor.tabReviews', { count: threads.length }) },
          ]}
        />

        {subTab === 'enrolled' && <EnrolledList rows={rows} courseTitleOf={courseTitleOf} t={t} lang={lang} />}
        {subTab === 'qna' && <InstructorQnaList threads={qnaThreads} user={user} courseFilter={courseFilter} />}
        {subTab === 'forums' && (
          <InstructorDiscussionList entries={discussionEntries} user={user} courseFilter={courseFilter} />
        )}
        {subTab === 'reviews' && (
          <FeedbackList threads={threads} courseTitleOf={courseTitleOf} user={user} t={t} lang={lang} />
        )}
      </div>
    </div>
  );
}
