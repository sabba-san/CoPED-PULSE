import React, { useEffect, useRef, useState } from 'react';
import { X } from '@phosphor-icons/react';
import { pushBackHandler } from '../utils/backStack';
import { useI18n } from '../i18n/I18nContext';
import { EXIT_MS } from './ScreenTransition';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function BottomSheet({
  open,
  onClose,
  title,
  headerExtra = null,
  ariaLabel,
  children,
}) {
  const { t } = useI18n();
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
      setRendered(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timer = setTimeout(() => {
      setRendered(false);
      const prev = previousFocusRef.current;
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
        prev.focus();
      }
      previousFocusRef.current = null;
    }, EXIT_MS);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const focusTimer = setTimeout(() => {
      const firstFocusable =
        sheetRef.current?.querySelector(FOCUSABLE_SELECTOR) || closeBtnRef.current;
      firstFocusable?.focus();
    }, 20);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key === 'Tab' && sheetRef.current) {
        const focusables = Array.from(
          sheetRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const unregisterBack = pushBackHandler(() => {
      onCloseRef.current?.();
    });

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      unregisterBack();
    };
  }, [open]);

  if (!rendered) return null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[430px] mx-auto flex items-end"
      role="presentation"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 bg-[#283044]/45 transition-opacity motion-reduce:transition-none ${
          visible ? 'opacity-100 duration-[var(--motion-enter)]' : 'opacity-0 duration-[var(--motion-exit)]'
        }`}
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title}
        className={`relative z-10 w-full rounded-t-3xl bg-[var(--bg-surface)] px-5 pt-3 transition-[translate] ease-[var(--ease-screen)] motion-reduce:transition-none ${
          visible ? 'translate-y-0 duration-[var(--motion-enter)]' : 'translate-y-full duration-[var(--motion-exit)]'
        }`}
        style={{
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))',
          boxShadow: 'var(--sheet-shadow)',
        }}
      >
        <div
          className="w-10 h-1 rounded-full bg-[var(--border-strong)]/60 mx-auto mb-3"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-2 min-w-0 flex-wrap">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] truncate">
              {title}
            </h2>
            {headerExtra}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            <X size={17} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
}
