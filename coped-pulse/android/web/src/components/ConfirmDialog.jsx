import React from 'react';
import { Trash } from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet';
import { useI18n } from '../i18n/I18nContext';

/**
 * In-app confirmation (Android WebView blocks window.confirm/alert/prompt).
 * Built on BottomSheet so it inherits the hardware back-button stack and focus trap.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  destructive = true,
  onConfirm,
  onClose,
}) {
  const { t } = useI18n();

  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="space-y-4" data-testid="confirm-dialog">
        {message && (
          <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">{message}</p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="pressable flex-1 h-12 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            data-testid="confirm-dialog-confirm"
            onClick={() => {
              onConfirm?.();
              onClose?.();
            }}
            className={`pressable flex-1 h-12 rounded-xl font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${
              destructive
                ? 'bg-[var(--danger)] text-white'
                : 'bg-[var(--accent-primary)] text-white'
            }`}
          >
            {destructive && <Trash size={16} weight="bold" aria-hidden="true" />}
            <span>{confirmLabel || t('common.delete')}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
