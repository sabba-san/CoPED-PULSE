import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DotsThree,
  ShareNetwork,
  SignOut,
  Star,
} from '@phosphor-icons/react';

const MENU_WIDTH = 188;
const MENU_HEIGHT = 152;
const VIEWPORT_GAP = 10;

export function CourseActionsMenu({
  course,
  isEnrolled = false,
  onRate,
  onShare,
  onUnenroll,
  compact = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const left = Math.max(
        VIEWPORT_GAP,
        Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - VIEWPORT_GAP)
      );
      let top = rect.bottom + 6;
      if (top + MENU_HEIGHT > window.innerHeight - VIEWPORT_GAP) {
        top = Math.max(VIEWPORT_GAP, rect.top - MENU_HEIGHT - 6);
      }
      setPosition({ top, left });
    };

    const handleOutside = (event) => {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    updatePosition();
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  const runAction = (fn) => (event) => {
    event.stopPropagation();
    setIsOpen(false);
    fn?.(course);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={`More actions for ${course.title}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] active:scale-[0.94] transition-transform ${
          compact ? 'w-9 h-9' : 'w-10 h-10'
        }`}
      >
        <DotsThree size={20} weight="bold" aria-hidden="true" />
      </button>

      {isOpen &&
        position &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Actions for ${course.title}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${MENU_WIDTH}px`,
              zIndex: 90,
            }}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={runAction(onRate)}
              className="w-full min-h-[42px] rounded-lg px-3 py-2 text-left text-sm font-display font-medium text-[var(--text-primary)] flex items-center gap-2.5 active:bg-[var(--bg-subtle)] transition-colors"
            >
              <Star size={16} weight="duotone" className="text-[#D97706] shrink-0" />
              <span>Rate</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={runAction(onShare)}
              className="w-full min-h-[42px] rounded-lg px-3 py-2 text-left text-sm font-display font-medium text-[var(--text-primary)] flex items-center gap-2.5 active:bg-[var(--bg-subtle)] transition-colors"
            >
              <ShareNetwork size={16} weight="duotone" className="text-[var(--accent-primary)] shrink-0" />
              <span>Share</span>
            </button>

            <div className="my-1 border-t border-[var(--border-hairline)]" />

            <button
              type="button"
              role="menuitem"
              disabled={!isEnrolled}
              onClick={runAction(onUnenroll)}
              className={`w-full min-h-[42px] rounded-lg px-3 py-2 text-left text-sm font-display font-medium flex items-center justify-between gap-2 transition-colors ${
                isEnrolled
                  ? 'text-[var(--danger)] active:bg-[var(--danger-tint)]'
                  : 'text-[var(--text-muted)] opacity-55 cursor-not-allowed'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <SignOut size={16} weight="regular" className="shrink-0" />
                <span>Unenroll</span>
              </span>
              {!isEnrolled && (
                <span className="text-[10px] font-sans">Not enrolled</span>
              )}
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
