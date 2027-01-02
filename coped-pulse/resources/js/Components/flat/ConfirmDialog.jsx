import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '@/i18n/Preferences';

const confirmTones = {
    danger: 'bg-[#DC2626] hover:bg-[#B91C1C] focus-visible:ring-[#DC2626]',
    primary: 'bg-[#1D4ED8] hover:bg-[#1E40AF] focus-visible:ring-[#1D4ED8]',
};

/**
 * Flat in-app replacement for window.confirm().
 * Escape, the backdrop and Cancel all call onCancel; focus starts on Cancel
 * so a stray Enter never confirms a destructive action.
 * Pass onCancelButton when that button does more than close the dialog.
 */
export default function ConfirmDialog({
    open,
    title,
    message,
    confirmLabel = 'Delete',
    cancelLabel = 'Cancel',
    tone = 'danger',
    processing = false,
    onConfirm,
    onCancel,
    onCancelButton = onCancel,
}) {
    const t = useT();
    const titleId = useId();
    const messageId = useId();
    const cancelRef = useRef(null);
    const latest = useRef({ onCancel, processing });
    latest.current = { onCancel, processing };

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const previouslyFocused = document.activeElement;
        cancelRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !latest.current.processing) {
                event.stopPropagation();
                latest.current.onCancel();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            previouslyFocused?.focus?.();
        };
    }, [open]);

    if (!open || typeof document === 'undefined') {
        return null;
    }

    return createPortal(
        <div
            className="motion-overlay fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-[#0F172A]/40 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !processing) {
                    onCancel();
                }
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={message ? messageId : undefined}
                className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6"
            >
                <h2 id={titleId} className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
                    {t(title)}
                </h2>
                {message && (
                    <p id={messageId} className="mt-2 text-[15px] leading-relaxed text-[#475569]">
                        {message}
                    </p>
                )}
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancelButton}
                        disabled={processing}
                        className="min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F1F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 disabled:opacity-60"
                    >
                        {t(cancelLabel)}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={`min-h-[44px] rounded-xl px-4 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60 ${confirmTones[tone] ?? confirmTones.danger}`}
                    >
                        {processing ? t('Working…') : t(confirmLabel)}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

/**
 * Imperative wrapper: const [ask, confirmDialog] = useConfirmDialog();
 * ask({ title, message, confirmLabel, onConfirm }) and render {confirmDialog} in the JSX.
 */
export function useConfirmDialog() {
    const t = useT();
    const [request, setRequest] = useState(null);

    const ask = useCallback((options) => setRequest(options), []);
    const close = useCallback(() => setRequest(null), []);

    const dialog = (
        <ConfirmDialog
            open={request !== null}
            title={request?.title || 'Are you sure?'}
            message={request?.message}
            confirmLabel={request?.confirmLabel}
            onCancel={close}
            onConfirm={() => {
                const run = request?.onConfirm;
                close();
                run?.();
            }}
        />
    );

    return [ask, dialog];
}
