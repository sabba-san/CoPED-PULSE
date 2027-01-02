import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@inertiajs/react';
import { useT } from '@/i18n/Preferences';

const MENU_WIDTH = 176;
const MENU_HEIGHT = 176;
const VIEWPORT_GAP = 8;

export default function CourseActionsMenu({ course, placement, receiptId, onRate, onShare, onUnenroll }) {
    const t = useT();
    const [isOpen, setIsOpen] = useState(false);
    const [position, setPosition] = useState(null);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const menuId = `course-actions-${course.id}-${placement}`;

    useEffect(() => {
        if (!isOpen) return undefined;

        const updatePosition = () => {
            const rect = triggerRef.current?.getBoundingClientRect();
            if (!rect) return;

            const left = Math.max(
                VIEWPORT_GAP,
                Math.min(rect.right - MENU_WIDTH, window.innerWidth - MENU_WIDTH - VIEWPORT_GAP)
            );
            let top = rect.bottom + VIEWPORT_GAP;

            if (top + MENU_HEIGHT > window.innerHeight - VIEWPORT_GAP) {
                top = Math.max(VIEWPORT_GAP, rect.top - MENU_HEIGHT - VIEWPORT_GAP);
            }

            setPosition({ top, left });
        };

        const closeOnOutsideClick = (event) => {
            if (
                !triggerRef.current?.contains(event.target) &&
                !menuRef.current?.contains(event.target)
            ) {
                setIsOpen(false);
            }
        };
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        updatePosition();
        document.addEventListener('pointerdown', closeOnOutsideClick);
        document.addEventListener('keydown', closeOnEscape);
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideClick);
            document.removeEventListener('keydown', closeOnEscape);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [isOpen]);

    const selectAction = (action) => {
        setIsOpen(false);
        action(course);
    };

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                aria-label={t('Options for :title', { title: course.title })}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={menuId}
                onClick={(event) => {
                    event.stopPropagation();
                    setIsOpen((open) => !open);
                }}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#CBD5E1] bg-white text-[#334155] transition-colors hover:border-[#94A3B8] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2"
            >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <circle cx="5" cy="12" r="1.8" />
                    <circle cx="12" cy="12" r="1.8" />
                    <circle cx="19" cy="12" r="1.8" />
                </svg>
            </button>
            {isOpen && position && typeof document !== 'undefined' && createPortal(
                <div
                    ref={menuRef}
                    id={menuId}
                    role="menu"
                    aria-label={t('Actions for :title', { title: course.title })}
                    style={{
                        position: 'fixed',
                        top: `${position.top}px`,
                        left: `${position.left}px`,
                        width: `${MENU_WIDTH}px`,
                        zIndex: 100,
                    }}
                    className="motion-menu rounded-lg border border-[#E2E8F0] bg-white p-1.5 shadow-xl"
                >
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => selectAction(onRate)}
                        className="w-full rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                    >
                        {t('Rate')}
                    </button>
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => selectAction(onShare)}
                        className="w-full rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                    >
                        {t('Share')}
                    </button>
                    {receiptId && (
                        <Link
                            href={route('learner.payment.show', receiptId)}
                            role="menuitem"
                            className="block w-full rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#1F2937] transition-colors hover:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                        >
                            {t('View receipt')}
                        </Link>
                    )}
                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => selectAction(onUnenroll)}
                        className="w-full rounded-md px-3 py-2.5 text-left text-sm font-medium text-[#B91C1C] transition-colors hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EF4444]"
                    >
                        {t('Leave course')}
                    </button>
                </div>,
                document.body
            )}
        </>
    );
}
