import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bank,
  CircleNotch,
  CreditCard,
  Lock,
  QrCode,
  SealCheck,
  Ticket,
  Wallet,
} from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

const FPX_BANKS = [
  { id: 'maybank', labelKey: 'checkout.maybank2u' },
  { id: 'cimb', labelKey: 'checkout.cimbClicks' },
  { id: 'bank_islam', labelKey: 'checkout.bankIslam' },
  { id: 'public_bank', labelKey: 'checkout.publicBank' },
  { id: 'rhb', labelKey: 'checkout.rhbNow' },
  { id: 'hong_leong', labelKey: 'checkout.hongLeong' },
];

const EWALLETS = [
  { id: 'tng', labelKey: 'checkout.touchGo' },
  { id: 'grabpay', labelKey: 'checkout.grabPay' },
  { id: 'boost', labelKey: 'checkout.boost' },
];

const VOUCHER_RULES = {
  UUM2026: 20,
  JLMFREE: 100,
};

function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// TODO(security): Sandbox checkout simulates payment client-side for QA/APK preview.
// Production payments must invoke a server-side gateway (e.g. ePay UUM / FPX) and verify webhooks.
export function CheckoutScreen({
  course,
  onClose,
  onConfirmPayment,
  initialMethod = 'fpx',
}) {
  const { t } = useI18n();
  const [selectedMethod, setSelectedMethod] = useState(initialMethod || 'fpx');
  const [selectedBank, setSelectedBank] = useState('maybank');
  const [selectedWallet, setSelectedWallet] = useState('tng');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardError, setCardError] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherFeedback, setVoucherFeedback] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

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

  const basePrice = Math.max(0, Number(course.price || 0));
  const discountPct = appliedVoucher?.percent || 0;
  const discountAmount = (basePrice * discountPct) / 100;
  const finalAmount = Math.max(0, basePrice - discountAmount);
  const finalAmountFormatted = finalAmount.toFixed(2);
  const finalAmountCompact = Number.isInteger(finalAmount)
    ? String(finalAmount)
    : finalAmountFormatted;

  const handleSelectMethod = (method) => {
    if (isProcessing) return;
    setSelectedMethod(method);
    setCardError('');
  };

  const handleApplyVoucher = (event) => {
    event.preventDefault();
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherFeedback({ type: 'error', text: t('checkout.voucherEmpty') });
      return;
    }
    const pct = VOUCHER_RULES[code];
    if (!pct) {
      setAppliedVoucher(null);
      setVoucherFeedback({ type: 'error', text: t('checkout.voucherInvalid') });
      return;
    }
    setAppliedVoucher({ code, percent: pct });
    setCardError('');
    setVoucherFeedback({
      type: 'success',
      text: t('checkout.voucherApplied', { code, percent: pct }),
    });
  };

  const buildPaymentDetail = () => {
    if (finalAmount === 0 && appliedVoucher) {
      return `${t('checkout.agencyVoucher')} (${appliedVoucher.code})`;
    }
    if (selectedMethod === 'fpx') {
      const bank = FPX_BANKS.find((b) => b.id === selectedBank) || FPX_BANKS[0];
      return `FPX · ${t(bank.labelKey)}`;
    }
    if (selectedMethod === 'duitnow') {
      return t('checkout.duitnowQR');
    }
    if (selectedMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      const last4 = digits.slice(-4) || '4242';
      return `${t('checkout.card')} · •••• ${last4}`;
    }
    if (selectedMethod === 'ewallet') {
      const wallet = EWALLETS.find((w) => w.id === selectedWallet) || EWALLETS[0];
      return `${t('checkout.ewallet')} · ${t(wallet.labelKey)}`;
    }
    return t('checkout.fpx');
  };

  const handleConfirmPay = () => {
    if (isProcessing) return;

    if (finalAmount > 0 && selectedMethod === 'card') {
      const cleanCard = cardNumber.replace(/\D/g, '');
      const cleanCvv = cvv.replace(/\D/g, '');
      if (
        !cardName.trim() ||
        cleanCard.length !== 16 ||
        !/^\d{2}\/\d{2}$/.test(expiry) ||
        cleanCvv.length !== 3
      ) {
        setCardError(t('checkout.cardIncomplete'));
        return;
      }
    }

    setCardError('');
    setIsProcessing(true);

    const payload = {
      method: finalAmount === 0 && appliedVoucher ? 'voucher' : selectedMethod,
      detail: buildPaymentDetail(),
      amount: finalAmount,
      voucher: appliedVoucher?.code || null,
    };

    timerRef.current = setTimeout(() => {
      setIsProcessing(false);
      onConfirmPayment(payload);
    }, 900);
  };

  return (
    <div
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
        <div className="h-14 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              disabled={isProcessing}
              onClick={onClose}
              aria-label={t('checkout.back')}
              className="pressable w-9 h-9 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0 disabled:opacity-50"
            >
              <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            </button>
            <h1 className="font-display text-[17px] font-bold tracking-tight text-[var(--text-primary)] truncate">
              {t('checkout.title')}
            </h1>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-display font-semibold tracking-wide bg-[var(--warm-tint)] text-[var(--warm-text)] border border-[var(--warm-border)] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--warm)]" />
            {t('checkout.sandbox')}
          </span>
        </div>
      </header>

      {/* Scrollable Main Content */}
      <main
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 space-y-4"
        style={{ paddingBottom: 'calc(9rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {/* Compact Order Summary Card */}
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
              {discountPct > 0 && (
                <p className="text-[11px] text-[var(--text-muted)] line-through tabular-nums">
                  RM {basePrice.toFixed(2)}
                </p>
              )}
              <span className="font-display text-[16px] font-bold text-[var(--text-primary)] tabular-nums">
                RM {finalAmountFormatted}
              </span>
            </div>
          </div>

          {discountPct > 0 && (
            <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)]/70 flex items-center justify-between text-[12px]">
              <span className="text-[var(--success-text)] font-medium">
                {t('checkout.voucherDiscount', { code: appliedVoucher.code })}
              </span>
              <span className="font-semibold text-[var(--success-text)] tabular-nums">
                - RM {discountAmount.toFixed(2)}
              </span>
            </div>
          )}

          {/* Apply Voucher Code Row */}
          <div className="mt-3.5 pt-3 border-t border-[var(--border-hairline)]/70">
            <form className="flex items-center gap-2" onSubmit={handleApplyVoucher}>
              <div className="relative flex-1 min-w-0">
                <Ticket
                  size={16}
                  weight="duotone"
                  className="text-[var(--text-outline)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder={t('checkout.voucherPlaceholder')}
                  aria-label={t('checkout.haveVoucher')}
                  className="w-full h-10 pl-9 pr-3 rounded-xl text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <button
                type="submit"
                disabled={isProcessing}
                className="pressable h-10 px-3.5 rounded-xl text-[13px] font-display font-semibold text-[var(--accent-text)] bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] shrink-0 disabled:opacity-50"
              >
                {t('checkout.apply')}
              </button>
            </form>
            {voucherFeedback && (
              <p
                className={`text-[11.5px] font-medium mt-1.5 ${
                  voucherFeedback.type === 'success'
                    ? 'text-[var(--success-text)]'
                    : 'text-[var(--danger)]'
                }`}
              >
                {voucherFeedback.text}
              </p>
            )}
          </div>
        </section>

        {/* Payment Method Radio List */}
        <section aria-labelledby="checkout-payment-method-heading" className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="checkout-payment-method-heading"
              className="font-display text-[14px] font-bold text-[var(--text-primary)]"
            >
              {t('checkout.paymentMethod')}
            </h2>
            <span className="text-[11px] font-medium text-[var(--text-secondary)] flex items-center gap-1">
              <Lock size={13} weight="fill" className="text-[var(--success)]" aria-hidden="true" />
              <span>{t('checkout.encrypted')}</span>
            </span>
          </div>

          <div role="radiogroup" aria-label={t('checkout.paymentMethod')} className="space-y-2.5">
            {/* 1. FPX Online Banking */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-all overflow-hidden ${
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display text-[14px] font-bold text-[var(--text-primary)]">
                      {t('checkout.fpx')}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-display font-semibold bg-[var(--accent-tint)] text-[var(--accent-text)]">
                      {t('checkout.popular')}
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {t('checkout.fpxSub')}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'fpx'} />
              </button>

              {selectedMethod === 'fpx' && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--border-hairline)]/70">
                  <p className="text-[11px] font-display font-semibold text-[var(--text-muted)] mb-2">
                    {t('checkout.selectBank')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {FPX_BANKS.map((bank) => {
                      const active = selectedBank === bank.id;
                      return (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`pressable px-2.5 py-1.5 rounded-lg text-[12px] font-display border transition-colors ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium'
                          }`}
                        >
                          {t(bank.labelKey)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 2. DuitNow QR */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-all overflow-hidden ${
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
                <div className="w-10 h-10 rounded-xl bg-[var(--danger-tint)] text-[var(--danger)] flex items-center justify-center shrink-0">
                  <QrCode size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    {t('checkout.duitnowQR')}
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {t('checkout.duitnowSub')}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'duitnow'} />
              </button>

              {selectedMethod === 'duitnow' && (
                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--border-hairline)]/70 flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center shrink-0 text-[var(--text-primary)]">
                    <QrCode size={32} weight="regular" aria-hidden="true" />
                  </div>
                  <div className="text-[12px] leading-relaxed min-w-0">
                    <p className="font-display font-semibold text-[var(--text-primary)]">
                      {t('checkout.duitnowSandboxTitle')}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-secondary)] mt-0.5">
                      {t('checkout.duitnowSandboxDesc')}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Debit / Credit Card */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-all overflow-hidden ${
                selectedMethod === 'card'
                  ? 'border-2 border-[var(--accent-primary)] card-elevated'
                  : 'border border-[var(--border-hairline)]'
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={selectedMethod === 'card'}
                onClick={() => handleSelectMethod('card')}
                className="w-full p-3.5 flex items-center gap-3 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <CreditCard size={20} weight="duotone" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-display text-[14px] font-bold text-[var(--text-primary)] block">
                    {t('checkout.card')}
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {t('checkout.cardSub')}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'card'} />
              </button>

              {selectedMethod === 'card' && (
                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[var(--border-hairline)]/70 space-y-2.5">
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      setCardError('');
                    }}
                    placeholder={t('checkout.cardholderName')}
                    aria-label={t('checkout.cardholderName')}
                    className="w-full h-10 px-3 rounded-xl text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(formatCardNumber(e.target.value));
                      setCardError('');
                    }}
                    placeholder={t('checkout.cardNumber')}
                    aria-label={t('checkout.cardNumber')}
                    className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => {
                        setExpiry(formatExpiry(e.target.value));
                        setCardError('');
                      }}
                      placeholder={t('checkout.expiry')}
                      aria-label={t('checkout.expiry')}
                      className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={3}
                      value={cvv}
                      onChange={(e) => {
                        setCvv(e.target.value.replace(/\D/g, '').slice(0, 3));
                        setCardError('');
                      }}
                      placeholder={t('checkout.cvv')}
                      aria-label={t('checkout.cvv')}
                      className="w-full h-10 px-3 rounded-xl font-mono text-[13px] bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  {cardError && (
                    <p role="alert" className="text-[11.5px] font-medium text-[var(--danger)]">
                      {cardError}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setCardName('Nadia Rahman');
                      setCardNumber('4242 4242 4242 4242');
                      setExpiry('12/28');
                      setCvv('123');
                      setCardError('');
                    }}
                    className="pressable w-full h-9 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--accent-text)] font-display text-[12px] font-semibold"
                  >
                    {t('checkout.fillTestCard')}
                  </button>
                </div>
              )}
            </div>

            {/* 4. e-Wallet */}
            <div
              className={`rounded-2xl bg-[var(--bg-surface)] transition-all overflow-hidden ${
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
                    {t('checkout.ewallet')}
                  </span>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    {t('checkout.ewalletSub')}
                  </p>
                </div>
                <RadioIndicator checked={selectedMethod === 'ewallet'} />
              </button>

              {selectedMethod === 'ewallet' && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--border-hairline)]/70">
                  <p className="text-[11px] font-display font-semibold text-[var(--text-muted)] mb-2">
                    {t('checkout.ewalletSelect')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {EWALLETS.map((wallet) => {
                      const active = selectedWallet === wallet.id;
                      return (
                        <button
                          key={wallet.id}
                          type="button"
                          onClick={() => setSelectedWallet(wallet.id)}
                          className={`pressable px-2.5 py-1.5 rounded-lg text-[12px] font-display border transition-colors ${
                            active
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium'
                          }`}
                        >
                          {t(wallet.labelKey)}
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
        className="fixed bottom-0 inset-x-0 z-40 max-w-[430px] mx-auto footer-translucent border-t border-[var(--border-hairline)]/80 px-4 pt-3"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom, 1rem))' }}
      >
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[13px] font-medium text-[var(--text-secondary)]">
            {t('checkout.totalPayable')}
          </span>
          <span className="font-display text-[17px] font-bold text-[var(--text-primary)] tabular-nums">
            RM {finalAmountFormatted}
          </span>
        </div>

        <p className="text-center text-[11.5px] text-[var(--text-secondary)] flex items-center justify-center gap-1.5 mb-2.5">
          <Lock size={13} weight="fill" className="text-[var(--success)] shrink-0" aria-hidden="true" />
          <span>{t('checkout.sslNote')}</span>
        </p>

        <button
          type="button"
          disabled={isProcessing}
          onClick={handleConfirmPay}
          className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-bold tracking-tight flex items-center justify-center gap-2 disabled:opacity-75"
        >
          {isProcessing ? (
            <>
              <CircleNotch size={18} weight="bold" className="animate-spin" aria-hidden="true" />
              <span>{t('checkout.processing')}</span>
            </>
          ) : (
            <>
              <span>
                {t('checkout.confirmPay')} · RM {finalAmountCompact}
              </span>
              <ArrowRight size={17} weight="bold" aria-hidden="true" />
            </>
          )}
        </button>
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
