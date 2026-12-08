import React from 'react';
import {
  BookOpen,
  ChalkboardTeacher,
  ChartBar,
  Compass,
  GraduationCap,
  MagnifyingGlass,
  User,
  UsersThree,
} from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

const TABS = [
  { id: 'catalog', key: 'nav.catalog', Icon: Compass },
  { id: 'pathways', key: 'nav.pathways', Icon: GraduationCap },
  { id: 'courses', key: 'nav.courses', Icon: BookOpen },
  { id: 'search', key: 'nav.search', Icon: MagnifyingGlass },
  { id: 'profile', key: 'nav.profile', Icon: User },
];

const INSTRUCTOR_TABS = [
  { id: 'ins-overview', key: 'nav.insOverview', Icon: ChartBar },
  { id: 'ins-courses', key: 'nav.insCourses', Icon: ChalkboardTeacher },
  { id: 'ins-learners', key: 'nav.insLearners', Icon: UsersThree },
  { id: 'profile', key: 'nav.profile', Icon: User },
];

export function BottomDock({ activeTab, onChangeTab, variant = 'learner' }) {
  const { t } = useI18n();
  const tabs = variant === 'instructor' ? INSTRUCTOR_TABS : TABS;

  return (
    <nav
      aria-label={t('nav.aria')}
      className="fixed bottom-0 inset-x-0 z-30 max-w-[430px] mx-auto bar-translucent border-t border-[var(--border-hairline)]/70"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex justify-around items-center h-16 px-1.5">
        {tabs.map(({ id, key, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`pressable flex flex-col items-center justify-center ${variant === 'instructor' ? 'min-w-[72px]' : 'min-w-[60px]'} h-12 px-2 rounded-xl transition-all gap-0.5 ${
                active
                  ? 'bg-[var(--bg-container-high)] text-[var(--accent-text)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                size={21}
                weight={active ? 'fill' : 'regular'}
                aria-hidden="true"
              />
              <span className="font-mono text-[10.5px] leading-tight whitespace-nowrap">
                {t(key)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
