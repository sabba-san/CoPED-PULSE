import React from 'react';
import { Bell, GearSix } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

export function UserAvatar({ user, isAuthenticated, size = 'sm', className = '' }) {
  const initials = isAuthenticated && user?.name
    ? user.name
        .split(' ')
        .map((w) => w[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'CP';

  const dim =
    size === 'lg'
      ? 'w-14 h-14 text-lg'
      : size === 'md'
      ? 'w-12 h-12 text-base'
      : 'w-8 h-8 text-[11px]';

  if (isAuthenticated && user?.photoDataUrl) {
    return (
      <img
        src={user.photoDataUrl}
        alt={user.name || 'Profile'}
        className={`${dim} rounded-full object-cover shrink-0 ring-1 ring-[var(--border-strong)]/50 ${className}`}
      />
    );
  }

  return (
    <span
      className={`${dim} rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] ring-1 ring-[var(--border-strong)]/40 font-display font-bold flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

const TAB_TITLE_KEYS = {
  catalog: 'catalog.title',
  pathways: 'pathways.title',
  courses: 'myCourses.title',
  search: 'search.title',
};

export function AppTopBar({
  activeTab = 'catalog',
  user,
  isAuthenticated,
  hasUnreadNotif = true,
  onOpenNotifications,
  onOpenProfile,
  onOpenSettings,
}) {
  const { t } = useI18n();
  const isProfileTab = activeTab === 'profile';
  const titleKey = TAB_TITLE_KEYS[activeTab] || 'catalog.title';

  return (
    <header
      className="fixed top-0 inset-x-0 z-30 max-w-[430px] mx-auto bar-translucent shadow-[0_1px_8px_rgba(0,0,0,0.04)]"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="h-14 px-4 flex items-center justify-between gap-3">
        {isProfileTab ? (
          <div className="flex items-center gap-1 min-w-0 select-none">
            <span className="font-display text-[18px] leading-none font-bold tracking-tight text-[var(--accent-text)]">
              CoPED
            </span>
            <span className="font-display text-[18px] leading-none font-bold tracking-tight text-[var(--text-primary)]">
              PULSE
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] ml-0.5" />
          </div>
        ) : (
          <h1 className="font-display text-[24px] leading-[32px] font-bold tracking-tight text-[var(--text-primary)] truncate">
            {t(titleKey)}
          </h1>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={t('header.notifications')}
            className="pressable relative w-10 h-10 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Bell size={21} weight="regular" aria-hidden="true" />
            {hasUnreadNotif && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[var(--accent-primary)] ring-2 ring-[var(--bg-canvas)]" />
            )}
          </button>

          {isProfileTab ? (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t('profile.settingsAria')}
              className="pressable relative shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40"
            >
              <UserAvatar user={user} isAuthenticated={isAuthenticated} size="sm" />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)]/70 shadow-sm flex items-center justify-center text-[var(--text-secondary)]"
              >
                <GearSix size={10} weight="bold" />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={t('header.profile')}
              className="pressable shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/40"
            >
              <UserAvatar user={user} isAuthenticated={isAuthenticated} size="sm" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
