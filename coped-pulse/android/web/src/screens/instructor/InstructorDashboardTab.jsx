import React from 'react';
import {
  CaretRight,
  ChatCircleText,
  ChatsCircle,
  CheckCircle,
  ClipboardText,
  Eye,
  NotePencil,
  Plus,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/I18nContext';
import { SCREEN_PADDING_STYLE } from './instructorUi';

function StatCard({ value, label, sub, emoji, accent = false, testId, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button', onClick } : {})}
      data-testid={testId}
      className={`bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5 min-w-0 text-left ${
        onClick ? 'pressable' : ''
      }`}
    >
      <span
        className={`font-display text-[22px] leading-7 font-bold tabular-nums ${
          accent ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {emoji && <span className="playful-only mr-1.5" aria-hidden="true">{emoji}</span>}
        {value}
      </span>
      <span className="text-[12.5px] font-medium text-[var(--text-secondary)] truncate">{label}</span>
      {sub && <span className="text-[11px] text-[var(--text-muted)] truncate">{sub}</span>}
    </Tag>
  );
}

export function InstructorDashboardTab({
  user,
  stats,
  attention,
  onCreateCourse,
  onPreviewAsLearner,
  onGoCourses,
  onGoGrading,
  onOpenLearners,
}) {
  const { t } = useI18n();
  const firstName = (user?.name || '').split(' ')[0];
  const todo = [
    { id: 'questions', count: attention?.questions, Icon: ChatCircleText, cls: 'bg-[var(--accent-tint)] text-[var(--accent-text)]', label: t('instructor.attnQuestions'), onClick: () => onOpenLearners('qna') },
    { id: 'discussions', count: attention?.discussions, Icon: ChatsCircle, cls: 'bg-[var(--accent-tint)] text-[var(--accent-text)]', label: t('instructor.attnDiscussions'), onClick: () => onOpenLearners('forums') },
    { id: 'grade', count: attention?.toGrade, Icon: ClipboardText, cls: 'bg-[var(--warm-tint)] text-[var(--warm-text)]', label: t('instructor.attnToGrade'), onClick: onGoGrading || onGoCourses },
    { id: 'drafts', count: attention?.drafts, Icon: NotePencil, cls: 'bg-[var(--bg-container)] text-[var(--text-primary)]', label: t('instructor.attnDrafts'), onClick: onGoCourses },
  ].filter((item) => item.count > 0);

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
          <button
            type="button"
            data-action="create-course"
            onClick={onCreateCourse}
            className="pressable h-10 px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>{t('instructor.newCourseShort')}</span>
          </button>
        </section>

        {/* KPI grid */}
        <section aria-label={t('instructor.kpiAria')} className="grid grid-cols-2 gap-3">
          <StatCard
            testId="kpi-published"
            emoji="📚"
            value={stats.published}
            label={t('instructor.kpiPublished')}
            accent
            onClick={onGoCourses}
          />
          <StatCard
            testId="kpi-learners"
            emoji="👥"
            value={stats.uniqueLearners}
            label={t('instructor.kpiLearners')}
            sub={
              stats.enrollmentCount === stats.uniqueLearners
                ? null
                : t(stats.enrollmentCount === 1 ? 'instructor.kpiEnrollmentSingle' : 'instructor.kpiEnrollments', { count: stats.enrollmentCount })
            }
            onClick={() => onOpenLearners('enrolled')}
          />
          <StatCard
            testId="kpi-rating"
            emoji="⭐"
            value={stats.ratingCount ? stats.avgRating.toFixed(1) : '–'}
            label={t('instructor.kpiRating')}
            sub={t(stats.ratingCount === 1 ? 'instructor.kpiRatingSingle' : 'instructor.kpiRatingCount', { count: stats.ratingCount })}
          />
          <StatCard testId="kpi-completion" emoji="🎯" value={`${stats.completionRate}%`} label={t('instructor.kpiCompletion')} />
        </section>

        {/* Needs attention */}
        <section className="flex flex-col gap-2.5">
          <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{t('instructor.needsAttention')}</h2>
          {todo.length === 0 ? (
            <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated flex items-center gap-3 p-3.5">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-[var(--success-tint)] text-[var(--success-text)]">
                <CheckCircle size={18} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">{t('instructor.allCaughtUp')}</p>
                <p className="text-[12px] text-[var(--text-secondary)]">{t('instructor.allCaughtUpSub')}</p>
              </div>
            </div>
          ) : (
            <ul className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated divide-y divide-[var(--border-hairline)] overflow-hidden">
              {todo.map(({ id, count, Icon, cls, label, onClick }) => (
                <li key={id}>
                  <button
                    type="button"
                    data-attention={id}
                    onClick={onClick}
                    className="pressable w-full min-h-[56px] flex items-center gap-3 px-3.5 py-2.5 text-left"
                  >
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
                      <Icon size={18} weight="duotone" aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0 text-[13.5px] font-medium text-[var(--text-primary)] leading-snug">{label}</span>
                    <span className="min-w-[26px] h-6 px-2 rounded-full bg-[var(--accent-primary)] text-white font-display text-[12px] font-bold tabular-nums inline-flex items-center justify-center shrink-0">
                      {count}
                    </span>
                    <CaretRight size={14} weight="bold" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <button
          type="button"
          onClick={onPreviewAsLearner}
          className="pressable w-full h-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-[13.5px] font-semibold inline-flex items-center justify-center gap-2"
        >
          <Eye size={17} weight="duotone" className="text-[var(--accent-text)]" aria-hidden="true" />
          <span>{t('instructor.previewLearner')}</span>
        </button>
      </div>
    </div>
  );
}
