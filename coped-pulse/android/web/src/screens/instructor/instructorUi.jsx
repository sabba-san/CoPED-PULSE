import React from 'react';
import { useTabInView } from '../../utils/useTabInView';

export const SCREEN_PADDING_STYLE = {
  paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
  paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
};

export function formatFee(course, t) {
  const price = Number(course?.price || 0);
  return course?.billingType === 'free' || price <= 0 ? t('common.free') : `RM ${price}`;
}

export function formatShortDate(value, lang) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'short' });
}

export function StatusBadge({ published, t }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-display font-semibold border ${
        published
          ? 'bg-[var(--success-tint)] text-[var(--success-text)] border-[var(--success-border)]'
          : 'bg-[var(--warm-tint)] text-[var(--warm-text)] border-[var(--warm-border)]'
      }`}
    >
      {published ? t('instructor.statusPublished') : t('instructor.statusDraft')}
    </span>
  );
}

export function FilterPill({ active, onClick, children, ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`pressable shrink-0 h-8 px-3.5 rounded-full text-[12.5px] font-display transition-colors border max-w-[220px] truncate ${
        active
          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white font-semibold'
          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)]'
      }`}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Equal tabs when they fit. When the labels are longer than the screen, the bar scrolls sideways instead of cutting them. */
export function SegmentedTabs({ items, value, onChange, ariaLabel }) {
  const barRef = useTabInView(value);
  return (
    <div ref={barRef} role="tablist" aria-label={ariaLabel} className="relative shrink-0 flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl overflow-x-auto no-scrollbar">
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`flex-1 min-w-max py-2 px-2.5 rounded-lg text-[12.5px] font-display text-center whitespace-nowrap transition-colors ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function ToggleSwitch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        checked ? 'bg-[var(--success)]' : 'bg-[var(--border-strong)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function initialsOf(name) {
  return String(name || '?')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export const inputCls =
  'w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35';

export const labelCls = 'block text-[12.5px] font-display font-semibold text-[var(--text-secondary)] mb-1.5';

export function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-[11.5px] font-semibold text-[var(--danger)]">
      {message}
    </p>
  );
}

/**
 * Single-choice picker drawn in-app. Used instead of a native <select>, which Android shows as a system popup.
 * `stacked` lays options out as full-width rows (for long labels such as module titles).
 * @param {{ legend: string, options: Array<{ value: string, label: string }>, value: string, onChange: (value: string) => void, stacked?: boolean, children?: React.ReactNode }} props
 */
export function ChipGroup({ legend, options, value, onChange, stacked = false, children }) {
  return (
    <fieldset>
      <legend className={labelCls}>{legend}</legend>
      <div className={stacked ? 'flex flex-col gap-1.5' : 'flex flex-wrap gap-2'} role="radiogroup" aria-label={legend}>
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`pressable font-display text-[12.5px] border transition-colors ${
                stacked ? 'w-full min-h-10 px-3.5 py-2 rounded-xl text-left truncate' : 'h-9 px-3.5 rounded-full'
              } ${
                active
                  ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-text)] font-semibold'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] font-medium'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {children}
    </fieldset>
  );
}
