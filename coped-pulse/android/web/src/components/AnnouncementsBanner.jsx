import React from 'react';
import { CaretRight, Megaphone, PushPin } from '@phosphor-icons/react';
import { formatForumStamp } from './ForumThreadView';
import { getAnnouncements, useForumVersion } from '../data/forumStore';
import { useI18n } from '../i18n/I18nContext';

/** Pinned (or latest) course announcement, with a link to all announcements. */
export function AnnouncementsBanner({ courseId, onViewAll }) {
  const { t, lang } = useI18n();
  useForumVersion();
  const announcements = getAnnouncements(courseId);
  const latest = announcements[0];
  if (!latest) return null;

  return (
    <section
      data-testid="announcements-banner"
      aria-label={t('announce.title')}
      className="rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] p-4 flex flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-display text-[12px] font-bold text-[var(--accent-text)]">
          <Megaphone size={16} weight="duotone" aria-hidden="true" />
          {t('announce.title')}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
          {latest.pinned && <PushPin size={12} weight="fill" className="text-[var(--accent-text)]" aria-hidden="true" />}
          {formatForumStamp(latest.createdAt, lang)}
        </span>
      </div>
      <p className="font-display text-[14px] font-semibold text-[var(--text-primary)]">{latest.title}</p>
      <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)] line-clamp-3 whitespace-pre-line">{latest.body}</p>
      {onViewAll && (
        <button
          type="button"
          data-action="view-announcements"
          onClick={onViewAll}
          className="pressable self-start inline-flex items-center gap-1 h-8 -ml-1 px-1 text-[12px] font-display font-semibold text-[var(--accent-text)]"
        >
          <span>{t('announce.viewAll', { count: announcements.length })}</span>
          <CaretRight size={13} weight="bold" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
