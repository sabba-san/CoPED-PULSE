import React from 'react';
import { ChatCircleText, CheckCircle, Star, UserPlus } from '@phosphor-icons/react';
import { useI18n } from '../../i18n/I18nContext';
import { formatShortDate } from './instructorUi';

const ACTIVITY_ICONS = {
  enroll: { Icon: UserPlus, cls: 'bg-[var(--accent-tint)] text-[var(--accent-text)]' },
  complete: { Icon: CheckCircle, cls: 'bg-[var(--success-tint)] text-[var(--success-text)]' },
  review: { Icon: Star, cls: 'bg-[var(--warm-tint)] text-[var(--warm-text)]' },
  question: { Icon: ChatCircleText, cls: 'bg-[var(--bg-container)] text-[var(--text-primary)]' },
};

/** Recent learner activity across the instructor's courses, newest first. */
export function buildInstructorActivity({ courses, enrollmentRows, feedbackThreads, qnaThreads = [], t, limit = 20 }) {
  const titleOf = (courseId) => courses.find((c) => c.id === courseId)?.title || '';
  const items = [];
  enrollmentRows.forEach((row) => {
    if (row.enrolledAt) {
      items.push({ id: `e-${row.id}`, kind: 'enroll', date: row.enrolledAt, text: t('instructor.actEnrolled', { name: row.name, course: titleOf(row.courseId) }) });
    }
    if (row.completed && row.completedAt) {
      items.push({ id: `c-${row.id}`, kind: 'complete', date: row.completedAt, text: t('instructor.actCompleted', { name: row.name, course: titleOf(row.courseId) }) });
    }
  });
  feedbackThreads.forEach((thread) => {
    const name = thread.author || t('instructor.anonLearner');
    items.push({
      id: `f-${thread.id}`,
      kind: 'review',
      date: thread.date,
      text: t('instructor.actReviewed', { name, rating: thread.rating, course: titleOf(thread.courseId) }),
    });
  });
  qnaThreads.forEach((thread) => {
    items.push({
      id: `q-${thread.id}`,
      kind: 'question',
      date: thread.createdAt,
      text: t('instructor.actAsked', { name: thread.authorName, course: titleOf(thread.courseId) }),
    });
  });
  return items
    .filter((i) => i.date)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, limit);
}

/** Time of the newest activity item (ms), or 0 when there is none. */
export function latestActivityTime(items) {
  return items.reduce((max, item) => {
    const time = new Date(item.date).getTime();
    return Number.isFinite(time) && time > max ? time : max;
  }, 0);
}

export function InstructorActivityList({ items }) {
  const { t, lang } = useI18n();
  if (items.length === 0) {
    return (
      <p className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center text-[13px] text-[var(--text-secondary)]">
        {t('instructor.noActivity')}
      </p>
    );
  }
  return (
    <ul className="rounded-2xl bg-[var(--bg-subtle)] divide-y divide-[var(--border-hairline)]" data-testid="instructor-activity">
      {items.map((item) => {
        const { Icon, cls } = ACTIVITY_ICONS[item.kind] || ACTIVITY_ICONS.enroll;
        return (
          <li key={item.id} className="flex items-start gap-3 p-3.5">
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
              <Icon size={17} weight="duotone" aria-hidden="true" />
            </span>
            <p className="flex-1 min-w-0 text-[13px] leading-snug text-[var(--text-primary)] line-clamp-2">{item.text}</p>
            <span className="text-[11px] text-[var(--text-muted)] shrink-0 pt-0.5">{formatShortDate(item.date, lang)}</span>
          </li>
        );
      })}
    </ul>
  );
}
