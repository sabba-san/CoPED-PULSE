import React from 'react';
import {
  BookOpenText,
  Compass,
  GraduationCap,
  UserCircle,
} from '@phosphor-icons/react';

const TABS = [
  { id: 'catalog', label: 'Catalog', Icon: Compass },
  { id: 'courses', label: 'My Courses', Icon: BookOpenText },
  { id: 'pathways', label: 'Pathways', Icon: GraduationCap },
  { id: 'profile', label: 'Profile', Icon: UserCircle },
];

export function BottomDock({ activeTab, onChangeTab }) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-30 max-w-[460px] mx-auto bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-4 h-16 px-2">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-1 rounded-xl transition-transform duration-100 active:scale-[0.96]"
            >
              <span
                className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors duration-150 ${
                  active
                    ? 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Icon
                  size={20}
                  weight={active ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
              </span>
              <span
                className={`text-[11px] leading-none font-display ${
                  active
                    ? 'font-bold text-[var(--accent-primary)]'
                    : 'font-medium text-[var(--text-muted)]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
