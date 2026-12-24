import React from 'react';
import { ArrowRight, CheckCircle, X } from '@phosphor-icons/react';
import { getPlanarTokens } from '../components/PlanarCourseCard';
import { useI18n } from '../i18n/I18nContext';

export function EnrollmentSuccessScreen({
  course,
  refCode,
  paymentInfo = null,
  inLesson = false,
  onStartLearning,
  onViewMyCourses,
  onClose,
}) {
  const { t, lang, len } = useI18n();
  if (!course) return null;

  const tok = getPlanarTokens(course.colorKey);
  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const isDemoReceipt = Boolean(paymentInfo?.isDemo || isCommercial);
  const modCount = course.syllabusModules?.length || 3;
  const paidAmount =
    paymentInfo && typeof paymentInfo.amount === 'number'
      ? paymentInfo.amount
      : Number(course.price || 0);
  const paymentMethodLabel = paymentInfo?.detail || (isCommercial ? t('checkout.fpx') : t('enroll.freeAccess'));

  return (
    <div
      className="fixed inset-0 z-[55] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between overflow-y-auto scroll-contain no-scrollbar"
      role="dialog"
      aria-modal="true"
      aria-label={t('enroll.successTitle')}
    >
      {/* Minimal Top Bar */}
      <header
        className="w-full px-5 flex items-center justify-end shrink-0"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="pressable w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-muted)]"
        >
          <X size={19} weight="bold" aria-hidden="true" />
        </button>
      </header>

      {/* Main Success Content */}
      <main className="flex-1 w-full px-5 flex flex-col justify-center gap-6 py-6">
        {/* Hero Confirmation */}
        <section className="flex flex-col items-center text-center gap-3 animate-card-rise">
          <div className="w-16 h-16 rounded-2xl bg-[var(--success-tint)] border border-[var(--success-border)] text-[var(--success)] flex items-center justify-center">
            <CheckCircle size={36} weight="fill" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5 items-center">
            {isDemoReceipt && (
              <span
                data-testid="receipt-demo-badge"
                className="px-3 py-1 rounded-full bg-[var(--warm-tint)] border border-[var(--warm-border)] text-[var(--warm-text)] font-display text-[11.5px] font-bold tracking-wider uppercase"
              >
                {lang === 'ms' ? 'RESIT DEMO' : 'DEMO RECEIPT'}
              </span>
            )}
            <h1 className="font-display text-[22px] leading-7 font-bold tracking-tight text-[var(--text-primary)]">
              {t('enroll.successTitle')}
            </h1>
            <p className="text-[13px] leading-5 text-[var(--text-secondary)] max-w-[280px] mx-auto">
              {isDemoReceipt
                ? lang === 'ms'
                  ? 'Demo: tiada bayaran sebenar dikenakan. Akses kursus telah dibuka.'
                  : 'Demo: no real payment was charged. Course access is unlocked.'
                : t('enroll.successSubtitle')}
            </p>
          </div>
        </section>

        {/* Enrolled Course Summary Card */}
        <section className="bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)] flex flex-col gap-4 animate-card-rise">
          <div className="flex items-center justify-between gap-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-display font-semibold"
              style={{
                backgroundColor: tok.bg,
                border: `1px solid ${tok.border}`,
                color: tok.text,
              }}
            >
              {course.topic || course.badgeCode}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--success-tint)] border border-[var(--success-border)] text-[var(--success-text)] text-[11px] font-display font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--success)]" />
              {t('enroll.statusActive')}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[17px] font-bold leading-snug text-[var(--text-primary)]">
              {course.title}
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              {course.instructor} ·{' '}
              {t(modCount === 1 ? 'common.moduleSingle' : 'common.modules', { count: modCount })} ·{' '}
              {len(course.duration)}
            </p>
          </div>

          <div className="h-px bg-[var(--bg-subtle)]" />

          {/* Compact Receipt Details */}
          <div className="flex flex-col gap-2 text-[13px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-secondary)]">{t('enroll.refNo')}</span>
              <span className="font-mono text-[12px] font-semibold text-[var(--text-primary)] tabular-nums">
                {refCode}
              </span>
            </div>
            {(isCommercial || paymentInfo?.detail) && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t('enroll.paymentMethod')}</span>
                <span className="font-medium text-[var(--text-primary)] text-right truncate">
                  {paymentMethodLabel}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-secondary)]">
                {isCommercial ? t('enroll.amountPaid') : t('enroll.paymentDone')}
              </span>
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {isCommercial ? `RM ${paidAmount.toFixed(2)}` : t('enroll.freeAccess')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-secondary)]">{t('enroll.digitalCert')}</span>
              <span className="font-medium text-[var(--success-text)]">
                {t('enroll.certIncluded')}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Actions */}
      <footer
        className="w-full px-5 pt-2 flex flex-col gap-2.5 shrink-0"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 1.5rem))' }}
      >
        <button
          type="button"
          data-testid="receipt-start-module-1"
          onClick={onStartLearning}
          className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2"
        >
          <span>
            {inLesson ? t('myCourses.continueLearning') : lang === 'ms' ? 'Mula Modul 1' : 'Start Module 1'}
          </span>
          <ArrowRight size={17} weight="bold" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onViewMyCourses}
          className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--text-primary)] font-display text-[13.5px] font-medium"
        >
          {t('enroll.viewMyCourses')}
        </button>
      </footer>
    </div>
  );
}
