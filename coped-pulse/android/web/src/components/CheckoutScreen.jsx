import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bank,
  CircleNotch,
  CreditCard,
  DotsThreeVertical,
  Info,
  SealCheck,
  Wallet,
  WarningCircle,
} from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

const DEMO_BANKS = [
  { id: 'bank_a', label: 'Bank Demo A' },
  { id: 'bank_b', label: 'Bank Demo B' },
  { id: 'bank_c', label: 'Bank Demo C' },
];

const DEMO_EWALLETS = [
  { id: 'wallet_a', label: 'eWallet Demo A' },
  { id: 'wallet_b', label: 'eWallet Demo B' },
];

// Read-only sample card display values — never stored, logged, or transmitted.
const DEMO_CARD = Object.freeze({
  name: 'PELAJAR DEMO',
  number: '4242 4242 4242 4242',
  expiry: '12/30',
  cvv: '123',
});

/**
 * CAPM RM 199 Demo Checkout (v2.9.6):
 * - Clearly labelled "Demo: tiada bayaran sebenar" at top & beside the pay button.
 * - Keeps Debit/Credit Card visual UI with prefilled READ-ONLY sample fields.
 * - Never stores, logs, or sends card fields anywhere.
 * - Keeps FPX, DuitNow & eWallet as demo options with NO real bank logos and NO scannable QR code.
 * - 2-second processing state -> success receipt ("RESIT DEMO") -> Module 1.
 * - Supports Cancel + discrete demo menu ("Simulasi Gagal") with Retry.
 */
export function CheckoutScreen({
  course,
  onClose,
  onConfirmPayment,
  initialMethod = 'card',
}) {
  const { t, lang } = useI18n();
  const [selectedMethod, setSelectedMethod] = useState(initialMethod || 'card');
  const [selectedBank, setSelectedBank] = useState('bank_a');
  const [selectedWallet, setSelectedWallet] = useState('wallet_a');
  const [isProcessing, setIsProcessing] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !isProcessing) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isProcessing, onClose]);

  if (!course) return null;

  const finalAmount = Math.max(0, Number(course.price || 0));
  const finalAmountFormatted = finalAmount.toFixed(2);
  const finalAmountCompact = Number.isInteger(finalAmount)
    ? String(finalAmount)
    : finalAmountFormatted;

  const handleSelectMethod = (method) => {
    if (isProcessing) return;
    setSelectedMethod(method);
    setPaymentFailed(false);
  };

  const buildSafeDemoPayload = () => {
    const methodLabel =
      selectedMethod === 'card'
        ? lang === 'ms'
          ? 'Kad Demo (Simulasi)'
          : 'Demo Card (Simulated)'
        : selectedMethod === 'fpx'
        ? `FPX · ${(DEMO_BANKS.find((b) => b.id === selectedBank) || DEMO_BANKS[0]).label}`
        : selectedMethod === 'duitnow'
        ? 'DuitNow Demo'
        : `eWallet · ${(DEMO_EWALLETS.find((w) => w.id === selectedWallet) || DEMO_EWALLETS[0]).label}`;

    // Never include card name, number, expiry, or CVV in any stored payload.
    return {
      method: `demo-${selectedMethod}`,
      detail: methodLabel,
      amount: finalAmount,
      isDemo: true,
    };
  };

  const handleConfirmPay = () => {
    if (isProcessing) return;
    setDemoMenuOpen(false);
    setPaymentFailed(false);
    setIsProcessing(true);

    const payload = buildSafeDemoPayload();

    timerRef.current = setTimeout(() => {
      setIsProcessing(false);
      onConfirmPayment(payload);
    }, 2000);
  };

  const handleSimulateFailure = () => {
    if (isProcessing) return;
    setDemoMenuOpen(false);
    setIsProcessing(true);
    timerRef.current = setTimeout(() => {
      setIsProcessing(false);
      setPaymentFailed(true);
    }, 600);
  };

  return (
    <div
      data-testid="demo-checkout-screen"
      className="fixed inset-0 z-[52] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('checkout.title')}
    >
      {/* Sticky Top Bar */}
      <header
        className="sticky top-0 z-30 bar-translucent border-b border-[var(--border-hairline)]/60 shrink-0"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-14 px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              disabled={isProcessing}
              onClick={onClose}
              aria-label={t('checkout.back')}
              data-testid="checkout-back-btn"
              className="pressable w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0 disabled:opacity-50"
            >
              <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            </button>
            <h1 className="font-display text-[17px] font-bold tracking-tight text-[var(--text-primary)] truncate">
              {t('checkout.title')}
            </h1>
          </div>

          {/* Discrete Demo Menu (contains "Simulasi Gagal" without distracting presentations) */}
          <div className="relative">
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => setDemoMenuOpen((v) => !v)}
              aria-label="Demo options"
              data-testid="checkout-demo-menu-btn"
              className="pressable w-9 h-9 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center shrink-0"
            >
              <DotsThreeVertical size={18} weight="bold" aria-hidden="true" />
            </button>
            {demoMenuOpen && (
              <div
                data-testid="checkout-demo-menu"
                className="absolute right-0 mt-1.5 w-48 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-xl p-1.5 z-40"
              >
                <button
                  type="button"
                  data-testid="checkout-simulate-fail-btn"
                  onClick={handleSimulateFailure}
                  className="w-full px-3 py-2.5 rounded-lg text-left text-[12.5px] font-display font-semibold text-[var(--danger)] hover:bg-[var(--danger-tint)] transition-colors"
                >
                  {lang === 'ms' ? 'Simulasi Gagal' : 'Simulate failure'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Prominent Top Demo Notice */}
        <div
          data-testid="checkout-top-demo-banner"
          className="px-4 py-2 bg-[var(--warm-tint)] border-t border-[var(--warm-border)] flex items-center justify-center gap-1.5 text-[12px] font-display font-bold text-[var(--warm-text)]"
        >
          <Info size={15} weight="fill" aria-hidden="true" />
          <span>{t('checkout.demoNotice')}</span>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 space-y-4"
        style={{ paddingBottom: 'calc(11.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {/* Failure Banner (when Simulasi Gagal triggered) */}
        {paymentFailed && (
          <div
            role="alert"
            data-testid="checkout-failure-banner"
            className="rounded-2xl bg-[var(--danger-tint)] border border-[var(--danger-border)] p-4 flex items-start gap-3 animate-card-rise"
          >
            <WarningCircle size={22} weight="fill" className="text-[var(--danger)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="flex-1 space-y-2">
              <p className="font-display text-[14px] font-bold text-[var(--danger)]">
                {lang === 'ms' ? 'Bayaran demo gagal' : 'Demo payment failed'}
              </p>
              <p className="text-[12.5px] text-[var(--text-primary)] leading-snug">
                {lang === 'ms'
                  ? 'Ini hanyalah simulasi kegagalan. Tiada bayaran sebenar dikenakan. Anda boleh cuba semula sekarang.'
                  : 'This is a simulated failure. No real charge was made. You can retry now.'}
              </p>
              <button
                type="button"
                data-testid="checkout-retry-btn"
                onClick={handleConfirmPay}
                className="pressable h-9 px-3.5 rounded-xl bg-[var(--accent-primary)] text-white font-display text-[12.5px] font-semibold"
              >
                {lang === 'ms' ? 'Cuba Semula' : 'Retry Payment'}
              </button>
            </div>
          </div>
        )}

        {/* Order Summary */}
        <section
          aria-labelledby="checkout-order-summary"
          className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-hairline)] p-4 card-elevated"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p
                id="checkout-order-summary"
                className="text-[11px] font-display font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1"
              >
                {t('checkout.orderSummary')}
              </p>
              <h2 className="font-display text-[15px] font-bold leading-snug text-[var(--text-primary)]">
                {course.title}
              </h2>
              <p className="text-[12px] font-medium text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
                <SealCheck size={15} weight="fill" className="text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                <span>{course.institution || 'UUM CoPED'}</span>
              </p>
            </div>
            <div className="text-right shrink-0 pt-4">
              <span className="font-display text-[16px] font-bold text-[var(--text-primary)] tabular-nums">
                RM {finalAmountFormatted}
              </span>
            </div>
          </div>
        </section>

        {/* Payment Method Radio List */}
        <section aria-labelledby="checkout-payment-method-heading" className="space-y-2.5">
          <h2
            id="checkout-payment-method-heading"
            className="font-display text-[14px] font-bold text-[var(--text-primary)] px-0.5"
          >
            {t('checkout.paymentMethod')}
          </h2>

          <div role="radiogroup" aria-label={t('checkout.paymentMethod')} className="space-y-2.5">
            {/* 1. Debit / Credit Card (Mock UI — prefilled & READ-ONLY) */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-colors overflow-hidden ${
                selectedMethod === 'card'
                  ? 'border-2 border-[var(--accent-primary)] card-elevated'
                  : 'border border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedMethod === 'card'}
                data-testid="checkout-method-card"
                onClick={() => handleSelectMethod('card')}
                className="w-full p-3.5 flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <CreditCard size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    {t('checkout.card')}
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {lang === 'ms' ? 'Data sampel baca-sahaja (Demo)' : 'Read-only sample details (Demo)'}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'card'} />
              </button>

              {selectedMethod === 'card' && (
                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--border-hairline)]/70 space-y-2.5">
                  <input
                    type="text"
                    readOnly
                    data-testid="checkout-card-name"
                    value={DEMO_CARD.name}
                    aria-label={t('checkout.cardholderName')}
                    className="w-full h-10 px-3 rounded-xl text-[13px] font-medium bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-default select-none"
                  />
                  <input
                    type="text"
                    readOnly
                    data-testid="checkout-card-number"
                    value={DEMO_CARD.number}
                    aria-label={t('checkout.cardNumber')}
                    className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-default select-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      readOnly
                      data-testid="checkout-card-expiry"
                      value={DEMO_CARD.expiry}
                      aria-label={t('checkout.expiry')}
                      className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-default select-none"
                    />
                    <input
                      type="text"
                      readOnly
                      data-testid="checkout-card-cvv"
                      value={DEMO_CARD.cvv}
                      aria-label={t('checkout.cvv')}
                      className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-default select-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 2. FPX Demo (No real bank logos) */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-colors overflow-hidden ${
                selectedMethod === 'fpx'
                  ? 'border-2 border-[var(--accent-primary)] card-elevated'
                  : 'border border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedMethod === 'fpx'}
                onClick={() => handleSelectMethod('fpx')}
                className="w-full p-3.5 flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Bank size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    FPX Demo
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {lang === 'ms' ? 'Perbankan dalam talian simulasi' : 'Simulated online banking'}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'fpx'} />
              </button>

              {selectedMethod === 'fpx' && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--border-hairline)]/70">
                  <div className="flex flex-wrap gap-1.5">
                    {DEMO_BANKS.map((bank) => {
                      const active = selectedBank === bank.id;
                      return (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`pressable px-3 py-2 rounded-lg text-[12px] font-display border transition-colors ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium'
                          }`}
                        >
                          {bank.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. DuitNow Demo (NO scannable QR code) */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-colors overflow-hidden ${
                selectedMethod === 'duitnow'
                  ? 'border-2 border-[var(--accent-primary)] card-elevated'
                  : 'border border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedMethod === 'duitnow'}
                onClick={() => handleSelectMethod('duitnow')}
                className="w-full p-3.5 flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Info size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    DuitNow Demo
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {lang === 'ms' ? 'Simulasi tanpa kod QR sebenar' : 'Simulated transfer (no live QR)'}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'duitnow'} />
              </button>

              {selectedMethod === 'duitnow' && (
                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--border-hairline)]/70">
                  <div className="rounded-xl bg-[var(--bg-subtle)] border border-dashed border-[var(--border-strong)] p-3 text-center">
                    <p className="font-display text-[12px] font-semibold text-[var(--text-primary)]">
                      {lang === 'ms'
                        ? 'Paparan Demo · Bukan Kod QR Sebenar'
                        : 'Demo Placeholder · Not a Scannable QR'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 4. eWallet Demo (No real brand logos) */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-colors overflow-hidden ${
                selectedMethod === 'ewallet'
                  ? 'border-2 border-[var(--accent-primary)] card-elevated'
                  : 'border border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedMethod === 'ewallet'}
                onClick={() => handleSelectMethod('ewallet')}
                className="w-full p-3.5 flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--success-tint)] text-[var(--success)] flex items-center justify-center shrink-0">
                  <Wallet size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    eWallet Demo
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {lang === 'ms' ? 'Dompet digital simulasi' : 'Simulated digital wallet'}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'ewallet'} />
              </button>

              {selectedMethod === 'ewallet' && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--border-hairline)]/70">
                  <div className="flex flex-wrap gap-1.5">
                    {DEMO_EWALLETS.map((wallet) => {
                      const active = selectedWallet === wallet.id;
                      return (
                        <button
                          key={wallet.id}
                          type="button"
                          onClick={() => setSelectedWallet(wallet.id)}
                          className={`pressable px-3 py-2 rounded-lg text-[12px] font-display border transition-colors ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium'
                          }`}
                        >
                          {wallet.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Bar */}
      <footer
        className="fixed bottom-0 inset-x-0 z-40 max-w-[430px] mx-auto footer-translucent border-t border-[var(--border-hairline)]/80 px-4 pt-3 space-y-2"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 1rem))' }}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            data-testid="checkout-bottom-demo-label"
            className="text-[12px] font-display font-semibold text-[var(--warm-text)]"
          >
            {t('checkout.demoNotice')}
          </span>
          <span className="font-display text-[17px] font-bold text-[var(--text-primary)] tabular-nums">
            RM {finalAmountFormatted}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            data-testid="checkout-cancel-btn"
            className="pressable h-12 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[14px] font-semibold disabled:opacity-50"
          >
            {lang === 'ms' ? 'Batal' : 'Cancel'}
          </button>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleConfirmPay}
            data-testid="checkout-pay-btn"
            className="pressable flex-1 h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-bold tracking-tight flex items-center justify-center gap-2 disabled:opacity-75"
          >
            {isProcessing ? (
              <>
                <CircleNotch size={18} weight="bold" className="animate-spin" aria-hidden="true" />
                <span>{t('checkout.processing')}</span>
              </>
            ) : (
              <>
                <span>
                  {lang === 'ms' ? 'Bayar' : 'Pay'} RM {finalAmountCompact}
                </span>
                <ArrowRight size={17} weight="bold" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}

function RadioIndicator({ checked }) {
  return (
    <span
      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
        checked ? 'border-[var(--accent-primary)]' : 'border-[var(--border-strong)]'
      }`}
    >
      {checked && <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-primary)]" />}
    </span>
  );
}
