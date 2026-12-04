import React, { useEffect, useRef, useState } from 'react';
import { X } from '@phosphor-icons/react';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Global LIFO stack that chains cleanly with App.jsx's window.__copedHandleBack
const backHandlers = [];
let previousGlobalBack = null;

function registerBackHandler(fn) {
  if (typeof window !== 'undefined' && backHandlers.length === 0) {
    previousGlobalBack = window.__copedHandleBack || null;
  }
  backHandlers.push(fn);
  if (typeof window !== 'undefined') {
    window.__copedHandleBack = () => {
      const top = backHandlers[backHandlers.length - 1];
      if (top) {
        top();
        return true;
      }
      return previousGlobalBack ? previousGlobalBack() : false;
    };
  }
  return () => {
    const idx = backHandlers.lastIndexOf(fn);
    if (idx !== -1) backHandlers.splice(idx, 1);
    if (typeof window !== 'undefined' && backHandlers.length === 0) {
      if (previousGlobalBack) {
        window.__copedHandleBack = previousGlobalBack;
      } else {
        delete window.__copedHandleBack;
      }
      previousGlobalBack = null;
    }
  };
}

export function BottomSheet({
  open,
  onClose,
  title,
  headerExtra = null,
  ariaLabel,
  children,
}) {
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
    }, 200);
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

    const unregisterBack = registerBackHandler(() => {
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
        className={`fixed inset-0 bg-[#283044]/45 transition-opacity duration-200 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || title}
        className={`relative z-10 w-full rounded-t-3xl bg-[var(--bg-surface)] px-5 pt-3 transition-transform duration-200 ease-out ${
          visible ? 'translate-y-0' : 'translate-y-full'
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
            aria-label={`Close ${title}`}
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
