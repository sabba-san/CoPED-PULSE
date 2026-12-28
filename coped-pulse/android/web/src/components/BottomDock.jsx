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
  { id: 'search', key: 'nav.search', Icon: MagnifyingGlass },
  { id: 'courses', key: 'nav.courses', Icon: BookOpen },
  { id: 'pathways', key: 'nav.pathways', Icon: GraduationCap },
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
  const activeIndex = tabs.findIndex((tab) => tab.id === activeTab);

  return (
    <nav
      aria-label={t('nav.aria')}
      className="fixed bottom-0 inset-x-0 z-30 max-w-[430px] mx-auto bg-[var(--bg-footer)] border-t border-[var(--border-hairline)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="relative grid items-center h-16 mx-1.5" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 px-3 transition-transform duration-[var(--motion-enter)] ease-[var(--ease-screen)] motion-reduce:transition-none"
            style={{ width: `${100 / tabs.length}%`, transform: `translateX(${activeIndex * 100}%)` }}
          >
            <span className="block h-[2.5px] rounded-b-full bg-[var(--accent-primary)]" />
          </span>
        )}
        {tabs.map(({ id, key, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`pressable flex flex-col items-center justify-center min-w-0 h-full px-1 transition-colors gap-1 ${
                active
                  ? 'text-[var(--accent-text)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                size={21}
                weight={active ? 'fill' : 'regular'}
                aria-hidden="true"
              />
              <span className="font-sans text-[11px] leading-tight whitespace-nowrap tracking-tight">
                {t(key)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
