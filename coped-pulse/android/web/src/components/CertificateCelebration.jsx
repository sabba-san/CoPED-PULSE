import React from 'react';
import { SealCheck } from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet';
import { useI18n } from '../i18n/I18nContext';

/** Shown once when a course certificate is issued; built on BottomSheet for back-button and focus handling. */
export function CertificateCelebration({ courseTitle, isSchool = false, onViewCertificate, onClose }) {
  const { t, lang } = useI18n();

  return (
    <BottomSheet
      open={Boolean(courseTitle)}
      onClose={onClose}
      title={isSchool ? 'Sijil Tamat Kursus' : t('cert.congratsTitle')}
    >
      <div className="flex flex-col items-center text-center gap-4 pb-1" data-testid="cert-celebration">
        <span className="w-16 h-16 rounded-2xl bg-[var(--uum-gold-tint)] border border-[var(--uum-gold-border)] text-[var(--uum-gold)] flex items-center justify-center">
          <SealCheck size={34} weight="fill" aria-hidden="true" />
        </span>
        <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
          {isSchool
            ? lang === 'ms'
              ? `Tahniah! Sijil Tamat Kursus untuk "${courseTitle || ''}" sudah sedia.`
              : `Well done! Your Sijil Tamat Kursus for "${courseTitle || ''}" is ready.`
            : t('cert.congratsBody', { title: courseTitle || '' })}
        </p>
        <div className="flex gap-2 w-full">
          <button
            type="button"
            onClick={onClose}
            className="pressable flex-1 h-12 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
          >
            {t('cert.later')}
          </button>
          <button
            type="button"
            onClick={onViewCertificate}
            className="pressable flex-[2] h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <SealCheck size={16} weight="bold" aria-hidden="true" />
            <span>{t('cert.viewCert')}</span>
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
