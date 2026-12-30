import { useCallback, useEffect, useRef, useState } from 'react';
import { useT } from '@/i18n/Preferences';

/**
 * Flat, centered confirmation dialog (replaces the browser's confirm() popup).
 *
 * const [ask, confirmDialog] = useConfirmDialog();
 * ask({ title, message, confirmLabel, onConfirm: () => {...} });
 * ...render {confirmDialog} anywhere in the component's JSX.
 */
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }) {
    const t = useT();
    const cancelRef = useRef(null);

    useEffect(() => {
        cancelRef.current?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape') onCancel();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onCancel]);

    return (
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50"
            role="presentation"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onCancel();
            }}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-message"
                className="w-full max-w-md bg-white rounded-md border-2 border-[#111827] overflow-hidden"
            >
                <div className="px-6 pt-6 pb-4 space-y-2">
                    <h2 id="confirm-dialog-title" className="text-lg font-extrabold text-[#111827] font-display">
                        {title}
                    </h2>
                    <p id="confirm-dialog-message" className="text-sm font-semibold text-gray-600">
                        {message}
                    </p>
                </div>
                <div className="px-6 py-4 bg-[#F9FAFB] border-t-2 border-[#E5E7EB] flex justify-end gap-2">
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 rounded-md bg-white border-2 border-[#E5E7EB] hover:border-[#111827] text-[#111827] text-sm font-bold transition-colors"
                    >
                        {t('common.cancel')}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="px-4 py-2 rounded-md bg-[#DC2626] hover:bg-[#B91C1C] text-white text-sm font-extrabold transition-colors"
                    >
                        {confirmLabel ?? t('learner.delete')}
                    </button>
                </div>
            </div>
        </div>
    );
}

export function useConfirmDialog() {
    const t = useT();
    const [request, setRequest] = useState(null);

    const ask = useCallback((options) => setRequest(options), []);
    const close = useCallback(() => setRequest(null), []);

    const dialog = request ? (
        <ConfirmDialog
            title={request.title || t('learner.areYouSure')}
            message={request.message}
            confirmLabel={request.confirmLabel}
            onCancel={close}
            onConfirm={() => {
                const run = request.onConfirm;
                close();
                run?.();
            }}
        />
    ) : null;

    return [ask, dialog];
}
