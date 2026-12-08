import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChatCircleText,
  CheckCircle,
  Eye,
  Plus,
  Star,
  UserPlus,
  UsersThree,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/I18nContext';
import { formatShortDate, SCREEN_PADDING_STYLE } from './instructorUi';

function StatCard({ value, label, sub, accent = false, testId }) {
  return (
    <div
      data-testid={testId}
      className="bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5 min-w-0"
    >
      <span
        className={`font-display text-[22px] leading-7 font-bold tabular-nums ${
          accent ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {value}
      </span>
      <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">{label}</span>
      {sub && <span className="text-[11px] text-[var(--text-muted)] truncate">{sub}</span>}
    </div>
  );
}

const ACTIVITY_ICONS = {
  enroll: { Icon: UserPlus, cls: 'bg-[var(--accent-tint)] text-[var(--accent-text)]' },
  complete: { Icon: CheckCircle, cls: 'bg-[var(--success-tint)] text-[var(--success-text)]' },
  review: { Icon: Star, cls: 'bg-[var(--warm-tint)] text-[var(--warm-text)]' },
  question: { Icon: ChatCircleText, cls: 'bg-[var(--bg-container)] text-[var(--text-primary)]' },
};

export function InstructorDashboardTab({
  user,
  courses,
  enrollmentRows,
  feedbackThreads,
  qnaThreads = [],
  stats,
  onCreateCourse,
  onPreviewAsLearner,
  onGoCourses,
  onGoLearners,
}) {
  const { t, lang } = useI18n();
  const firstName = (user?.name || '').split(' ')[0];

  const activity = useMemo(() => {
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
      .slice(0, 6);
  }, [courses, enrollmentRows, feedbackThreads, qnaThreads, t]);

  return (
    <div className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]" style={SCREEN_PADDING_STYLE}>
      <div className="flex flex-col w-full space-y-5">
        {/* Greeting */}
        <section className="w-full rounded-2xl p-4 bg-[var(--bg-surface)] card-elevated border border-[var(--border-hairline)]/60 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium text-[var(--text-muted)]">{t('instructor.greeting')}</p>
            <h2 className="font-display text-[20px] leading-7 font-bold text-[var(--text-primary)] truncate">
              {firstName}
            </h2>
            <p className="text-[12.5px] text-[var(--text-secondary)] truncate">UUM CoPED · {t('instructor.roleBadge')}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] font-mono text-[11px] font-semibold shrink-0">
            {t(stats.drafts === 1 ? 'instructor.draftCountSingle' : 'instructor.draftCount', { count: stats.drafts })}
          </span>
        </section>

        {/* KPI grid */}
        <section aria-label={t('instructor.kpiAria')} className="grid grid-cols-2 gap-3">
          <StatCard testId="kpi-published" value={stats.published} label={t('instructor.kpiPublished')} accent />
          <StatCard
            testId="kpi-learners"
            value={stats.uniqueLearners}
            label={t('instructor.kpiLearners')}
            sub={t(stats.enrollmentCount === 1 ? 'instructor.kpiEnrollmentSingle' : 'instructor.kpiEnrollments', { count: stats.enrollmentCount })}
          />
          <StatCard
            testId="kpi-rating"
            value={stats.ratingCount ? stats.avgRating.toFixed(1) : '–'}
            label={t('instructor.kpiRating')}
            sub={t(stats.ratingCount === 1 ? 'instructor.kpiRatingSingle' : 'instructor.kpiRatingCount', { count: stats.ratingCount })}
          />
          <StatCard testId="kpi-completion" value={`${stats.completionRate}%`} label={t('instructor.kpiCompletion')} />
        </section>

        {/* Quick actions */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{t('instructor.quickActions')}</h2>
          <button
            type="button"
            onClick={onCreateCourse}
            className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14.5px] font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus size={18} weight="bold" aria-hidden="true" />
            <span>{t('instructor.createCourse')}</span>
          </button>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'preview', Icon: Eye, label: t('instructor.previewLearner'), onClick: onPreviewAsLearner },
              { id: 'courses', Icon: BookOpen, label: t('instructor.manageCourses'), onClick: onGoCourses },
              { id: 'learners', Icon: UsersThree, label: t('instructor.viewLearners'), onClick: onGoLearners },
            ].map(({ id, Icon, label, onClick }) => (
              <button
                key={id}
                type="button"
                onClick={onClick}
                className="pressable min-h-[72px] px-2 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 card-elevated flex flex-col items-center justify-center gap-1.5 text-center"
              >
                <Icon size={20} weight="duotone" className="text-[var(--accent-text)]" aria-hidden="true" />
                <span className="text-[11.5px] font-display font-semibold text-[var(--text-primary)] leading-tight">{label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Activity */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{t('instructor.recentActivity')}</h2>
            <button
              type="button"
              onClick={onGoLearners}
              className="pressable text-[12.5px] font-display font-semibold text-[var(--accent-text)] inline-flex items-center gap-1"
            >
              <span>{t('instructor.seeAll')}</span>
              <ArrowRight size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>
          {activity.length === 0 ? (
            <p className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 p-5 text-center text-[13px] text-[var(--text-secondary)]">
              {t('instructor.noActivity')}
            </p>
          ) : (
            <ul className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated divide-y divide-[var(--border-hairline)]">
              {activity.map((item) => {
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
          )}
        </section>
      </div>
    </div>
  );
}
