import React from 'react';
import {
  BookOpenText,
  Compass,
  GraduationCap,
  MagnifyingGlass,
  UserCircle,
} from '@phosphor-icons/react';

const TABS = [
  { id: 'catalog', label: 'Catalog', Icon: Compass },
  { id: 'pathways', label: 'Pathways', Icon: GraduationCap },
  { id: 'courses', label: 'My Courses', Icon: BookOpenText },
  { id: 'search', label: 'Search', Icon: MagnifyingGlass },
  { id: 'profile', label: 'Profile', Icon: UserCircle },
];

export function BottomDock({ activeTab, onChangeTab }) {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 inset-x-0 z-30 max-w-[430px] mx-auto bg-[var(--bg-surface)] border-t border-[var(--border-hairline)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-5 h-16 px-2">
        {TABS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className="pressable min-w-0 flex flex-col items-center justify-center gap-1 rounded-xl"
            >
              <span
                className={`flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-150 ${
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
                className={`text-[10.5px] leading-none font-display whitespace-nowrap ${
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
