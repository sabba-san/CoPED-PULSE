import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Certificate,
  Eye,
  EyeSlash,
  Info,
  Lightning,
  Scan,
  SlidersHorizontal,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet';
import { LanguageToggle } from '../components/LanguageToggle';
import { DEMO_ACCOUNTS, DEMO_MODE, DEMO_PASSWORD, isInstructorRole } from '../data/demoAccounts';
import { useI18n } from '../i18n/I18nContext';

// Temporary support contact for the demo.
const SUPPORT_EMAIL = 'abbasabudzarr@gmail.com';
const SUPPORT_PHONE = '0123456789';

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WelcomeLoginScreen({
  onAuthenticate,
  onRegister,
  onGoogleSignIn,
  onClose,
  initialTab = 'login',
  learnerPrefs = null,
  onChangeLearnerPrefs,
}) {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState(initialTab === 'register' ? 'register' : 'login'); // 'login' | 'register'
  const isKidsTrack =
    learnerPrefs?.track === 'school' && learnerPrefs?.schoolLevel === 'kids';

  useEffect(() => {
    if (initialTab === 'register' || initialTab === 'login') {
      setTab(initialTab);
    }
  }, [initialTab]);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleNotice, setGoogleNotice] = useState('');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});
  const [loginStatus, setLoginStatus] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupErrors, setSignupErrors] = useState({});
  const [isCreating, setIsCreating] = useState(false);

  const [demoLoadingId, setDemoLoadingId] = useState(null);
  const [demoError, setDemoError] = useState('');

  const scrollRegionRef = useRef(null);

  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return undefined;

    const handleViewportResize = () => {
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') &&
        scrollRegionRef.current?.contains(active)
      ) {
        active.scrollIntoView({ block: 'center' });
      }
    };

    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  const handleFieldFocus = (event) => {
    const el = event.currentTarget;
    setTimeout(() => {
      el.scrollIntoView({ block: 'center' });
    }, 120);
  };

  const handleSwitchTab = (nextTab) => {
    setTab(nextTab);
    setLoginErrors({});
    setLoginStatus('');
    setSignupErrors({});
    setGoogleNotice('');
  };

  const handleGoogleTap = async () => {
    if (!onGoogleSignIn || isGoogleLoading) return;
    setGoogleNotice('');
    setLoginErrors({});
    setSignupErrors({});
    setIsGoogleLoading(true);
    try {
      const res = await onGoogleSignIn();
      if (!res?.ok && res?.code !== 'CANCELLED') {
        setGoogleNotice(
          res?.code === 'NOT_CONFIGURED'
            ? lang === 'ms'
              ? 'ID Klien Web Google belum dikonfigurasi dalam strings.xml.'
              : 'Google Web Client ID is not configured yet in strings.xml.'
            : res?.message || (lang === 'ms' ? 'Log masuk Google gagal.' : 'Google Sign-In failed.')
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setLoginErrors({});
    setLoginStatus(t('auth.forgotNotice'));
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginStatus('');
    const nextErrors = {};
    const trimmedEmail = loginEmail.trim();

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = t('auth.errEmail');
    }
    if (loginPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = t('auth.errPassword', { min: MIN_PASSWORD_LENGTH });
    }

    if (Object.keys(nextErrors).length > 0) {
      setLoginErrors(nextErrors);
      return;
    }

    setLoginErrors({});
    setIsLoggingIn(true);
    try {
      const result = await onAuthenticate({
        email: trimmedEmail,
        password: loginPassword,
      });
      if (!result?.ok) {
        setLoginErrors({
          form: result?.messageKey ? t(result.messageKey) : result?.message || t('auth.errGeneric'),
        });
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignupSubmit = async (event) => {
    event.preventDefault();
    if (isCreating) return;
    const nextErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = signupEmail.trim();

    if (!trimmedName) {
      nextErrors.name = t('auth.errName');
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = t('auth.errEmail');
    }
    if (signupPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = t('auth.errPassword', { min: MIN_PASSWORD_LENGTH });
    }

    if (Object.keys(nextErrors).length > 0) {
      setSignupErrors(nextErrors);
      return;
    }

    setSignupErrors({});
    setIsCreating(true);
    try {
      const result = await onRegister({
        name: trimmedName,
        email: trimmedEmail,
        password: signupPassword,
        isGuardianEmail: isKidsTrack,
        learnerTrack: learnerPrefs?.track || 'professional',
        schoolLevel: learnerPrefs?.schoolLevel || 'kids',
      });

      if (!result?.ok) {
        const msg = result?.messageKey ? t(result.messageKey) : result?.message || t('auth.errRegister');
        const field = result?.field;
        if (field === 'name' || field === 'email' || field === 'password') {
          setSignupErrors({ [field]: msg });
        } else {
          setSignupErrors({ form: msg });
        }
      }
    } finally {
      setIsCreating(false);
    }
  };

  const handleDemoTap = async (account) => {
    if (!DEMO_MODE || demoLoadingId) return;
    setDemoError('');
    setDemoLoadingId(account.id);
    try {
      const result = await onAuthenticate({
        email: account.email,
        password: account.password,
        demoAccount: account,
      });
      if (result?.ok) {
        setDemoOpen(false);
      } else {
        setDemoError(result?.message || t('auth.demoFailed'));
      }
    } catch {
      setDemoError(t('auth.demoFailed'));
    } finally {
      setDemoLoadingId(null);
    }
  };

  const aboutHighlights = [
    { Icon: SlidersHorizontal, text: t('auth.aboutHighlight1') },
    { Icon: Certificate, text: t('auth.aboutHighlight2') },
    { Icon: Scan, text: t('auth.aboutHighlight3') },
  ];

  return (
    <div className="h-[100dvh] max-w-[430px] mx-auto overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Action Row: Back + Language Toggle + About */}
      <header
        className="px-5 pb-2 flex items-center justify-between gap-2 shrink-0"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <div className="flex items-center gap-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('auth.continueGuest')}
              className="pressable w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
            >
              <ArrowLeft size={18} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            aria-label={t('auth.aboutTitle')}
            className="pressable h-9 px-3 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] text-xs font-display font-semibold inline-flex items-center gap-1.5"
          >
            <Info size={15} weight="bold" aria-hidden="true" />
            <span>{t('auth.aboutBtn')}</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div
        ref={scrollRegionRef}
        className="flex-1 min-h-0 overflow-y-auto scroll-contain no-scrollbar px-5 pt-4 pb-6 flex flex-col justify-between gap-6"
      >
        <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
          {/* Brand Header */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-[22px] font-bold tracking-tight text-[var(--accent-text)]">
                CoPED
              </span>
              <span className="font-display text-[22px] font-bold tracking-tight text-[var(--text-primary)]">
                PULSE
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] mb-3" />
            </div>
            <h1 className="font-display text-[24px] leading-8 font-bold tracking-tight text-[var(--text-primary)]">
              {t('auth.welcomeTitle')}
            </h1>
            <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
              {t('auth.welcomeSubtitle')}
            </p>
          </div>

          {/* Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 p-1 rounded-xl bg-[var(--bg-subtle)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => handleSwitchTab('login')}
              className={`py-2.5 rounded-lg text-[13px] font-display transition-colors ${
                tab === 'login'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                  : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
              }`}
            >
              {t('auth.signInTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => handleSwitchTab('register')}
              className={`py-2.5 rounded-lg text-[13px] font-display transition-colors ${
                tab === 'register'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                  : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
              }`}
            >
              {t('auth.signUpTab')}
            </button>
          </div>

          {/* Auth Form Card */}
          <section className="bg-[var(--bg-surface)] rounded-xl p-5 card-elevated border border-[var(--border-hairline)] flex flex-col gap-4">
            {/* Official Google Sign-In CTA */}
            {onGoogleSignIn && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={handleGoogleTap}
                  disabled={isGoogleLoading}
                  className="pressable w-full h-11 px-4 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-[13.5px] font-semibold flex items-center justify-center gap-2.5 disabled:opacity-60 transition-colors"
                >
                  <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                    <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
                    <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                    <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                  </svg>
                  <span>
                    {isGoogleLoading
                      ? lang === 'ms'
                        ? 'Menyambung ke Google…'
                        : 'Connecting to Google…'
                      : lang === 'ms'
                      ? 'Teruskan dengan Google'
                      : 'Continue with Google'}
                  </span>
                </button>
                <p className="text-[11px] text-center text-[var(--text-muted)]">
                  {lang === 'ms'
                    ? 'Sokongan @uum.edu.my, @moe-dl.edu.my & akaun Google'
                    : 'Supports @uum.edu.my, @moe-dl.edu.my & Google accounts'}
                </p>
                {googleNotice && (
                  <p role="status" className="text-[11.5px] text-center font-medium text-[var(--warm-text)] bg-[var(--warm-tint)] border border-[var(--warm-border)] rounded-lg px-3 py-2">
                    {googleNotice}
                  </p>
                )}
                <div className="flex items-center gap-3 pt-1">
                  <div className="flex-1 h-px bg-[var(--border-hairline)]" />
                  <span className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                    {lang === 'ms' ? 'atau e-mel' : 'or email'}
                  </span>
                  <div className="flex-1 h-px bg-[var(--border-hairline)]" />
                </div>
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLoginSubmit} noValidate className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="login-email" className="text-[13px] font-medium text-[var(--text-primary)]">
                    {t('auth.email')}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={loginEmail}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (loginErrors.email || loginErrors.form) setLoginErrors({});
                    }}
                    placeholder={t('auth.emailPlaceholder')}
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-strong)]/60 text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                  />
                  {loginErrors.email && (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                      {loginErrors.email}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="login-password" className="text-[13px] font-medium text-[var(--text-primary)]">
                      {t('auth.password')}
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[13px] font-medium text-[var(--accent-text)] hover:underline"
                    >
                      {t('auth.forgotPassword')}
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onFocus={handleFieldFocus}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginErrors.password || loginErrors.form) setLoginErrors({});
                      }}
                      placeholder={t('auth.passwordPlaceholder')}
                      className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-strong)]/60 text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((v) => !v)}
                      aria-label={showLoginPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      className="absolute right-2 w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showLoginPassword ? <Eye size={19} /> : <EyeSlash size={19} />}
                    </button>
                  </div>
                  {loginErrors.password && (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                      {loginErrors.password}
                    </p>
                  )}
                </div>

                {loginStatus && (
                  <div
                    role="status"
                    className="px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium text-[var(--accent-text)] leading-relaxed"
                  >
                    {loginStatus}
                    {loginStatus === t('auth.forgotNotice') && (
                      <span className="flex flex-col">
                        <a href={`mailto:${SUPPORT_EMAIL}`} className="py-3 underline font-semibold">
                          {SUPPORT_EMAIL}
                        </a>
                        <a href={`tel:${SUPPORT_PHONE}`} className="py-3 underline font-semibold">
                          {SUPPORT_PHONE}
                        </a>
                      </span>
                    )}
                  </div>
                )}

                {loginErrors.form && (
                  <p
                    role="alert"
                    className="px-3 py-2.5 rounded-xl bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
                  >
                    {loginErrors.form}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="pressable w-full h-12 mt-1 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{isLoggingIn ? t('auth.signingIn') : t('auth.signInCta')}</span>
                  {!isLoggingIn && <ArrowRight size={17} weight="bold" aria-hidden="true" />}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} noValidate className="flex flex-col gap-3.5">
                {onChangeLearnerPrefs && (
                  <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5 flex items-center justify-between gap-2">
                    <span className="text-[12px] font-display font-medium text-[var(--text-secondary)]">
                      {isKidsTrack
                        ? lang === 'ms'
                          ? 'Tahap: Tahun 1–3 (KSSR)'
                          : 'Level: Tahun 1–3 (Primary)'
                        : learnerPrefs?.track === 'school'
                        ? lang === 'ms'
                          ? 'Tahap: Sekolah Menengah (KSSM)'
                          : 'Level: Secondary School (KSSM)'
                        : lang === 'ms'
                        ? 'Laluan: Kerja / Universiti'
                        : 'Track: Work / University'}
                    </span>
                    <button
                      type="button"
                      data-testid="toggle-kids-guardian-mode"
                      onClick={() =>
                        onChangeLearnerPrefs(
                          isKidsTrack
                            ? { track: 'professional' }
                            : { track: 'school', schoolLevel: 'kids' }
                        )
                      }
                      className="text-[11.5px] font-display font-semibold text-[var(--accent-text)] underline shrink-0"
                    >
                      {isKidsTrack
                        ? lang === 'ms'
                          ? 'Bukan Tahun 1–3?'
                          : 'Not Tahun 1–3?'
                        : lang === 'ms'
                        ? 'Murid Tahun 1–3?'
                        : 'Tahun 1–3 child?'}
                    </button>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-name" className="text-[13px] font-medium text-[var(--text-primary)]">
                    {isKidsTrack
                      ? lang === 'ms'
                        ? 'Nama Murid'
                        : "Child's Name"
                      : t('auth.fullName')}
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (signupErrors.name || signupErrors.form) {
                        setSignupErrors((prev) => ({ ...prev, name: '', form: '' }));
                      }
                    }}
                    placeholder={t('auth.fullNamePlaceholder')}
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-strong)]/60 text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                  />
                  {signupErrors.name && (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                      {signupErrors.name}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-email" className="text-[13px] font-medium text-[var(--text-primary)]">
                    {isKidsTrack
                      ? lang === 'ms'
                        ? 'E-mel Ibu Bapa / Penjaga'
                        : "Parent or Guardian's Email"
                      : t('auth.email')}
                  </label>
                  <input
                    id="signup-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={signupEmail}
                    onFocus={handleFieldFocus}
                    onChange={(e) => {
                      setSignupEmail(e.target.value);
                      if (signupErrors.email || signupErrors.form) {
                        setSignupErrors((prev) => ({ ...prev, email: '', form: '' }));
                      }
                    }}
                    placeholder={
                      isKidsTrack
                        ? lang === 'ms'
                          ? 'ibubapa@contoh.com'
                          : 'parent@example.com'
                        : t('auth.emailPlaceholder')
                    }
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-strong)]/60 text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                  />
                  {isKidsTrack && (
                    <p
                      data-testid="guardian-email-note"
                      className="text-[11.5px] leading-snug text-[var(--accent-text)] font-medium"
                    >
                      {lang === 'ms'
                        ? 'Akaun Tahun 1–3 menggunakan e-mel ibu bapa atau penjaga, bukan e-mel anak.'
                        : "Tahun 1–3 accounts use a parent or guardian's email, not the child's."}
                    </p>
                  )}
                  {signupErrors.email && (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                      {signupErrors.email}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="signup-password" className="text-[13px] font-medium text-[var(--text-primary)]">
                    {t('auth.password')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="signup-password"
                      type={showSignupPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={signupPassword}
                      onFocus={handleFieldFocus}
                      onChange={(e) => {
                        setSignupPassword(e.target.value);
                        if (signupErrors.password || signupErrors.form) {
                          setSignupErrors((prev) => ({ ...prev, password: '', form: '' }));
                        }
                      }}
                      placeholder={t('auth.passwordMinPlaceholder')}
                      className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[var(--bg-subtle)]/80 border border-[var(--border-strong)]/60 text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((v) => !v)}
                      aria-label={showSignupPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      className="absolute right-2 w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {showSignupPassword ? <Eye size={19} /> : <EyeSlash size={19} />}
                    </button>
                  </div>
                  {signupErrors.password && (
                    <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                      {signupErrors.password}
                    </p>
                  )}
                </div>

                {signupErrors.form && (
                  <p
                    role="alert"
                    className="px-3 py-2.5 rounded-xl bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
                  >
                    {signupErrors.form}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isCreating}
                  className="pressable w-full h-12 mt-1 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{isCreating ? t('auth.creatingAccount') : t('auth.signUpCta')}</span>
                  {!isCreating && <ArrowRight size={17} weight="bold" aria-hidden="true" />}
                </button>
              </form>
            )}
          </section>

          {/* Demo Quick Access */}
          {DEMO_MODE && (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDemoError('');
                  setDemoOpen(true);
                }}
                className="pressable w-full h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)]/70 text-[var(--text-primary)] text-[13px] font-medium flex items-center justify-center gap-2 hover:bg-[var(--bg-subtle)] transition-colors"
              >
                <Lightning size={16} weight="fill" className="text-[var(--accent-primary)]" aria-hidden="true" />
                <span>{t('auth.demoQuickAccess')}</span>
              </button>
              <p className="text-[12.5px] text-[var(--text-secondary)] text-center">
                {t('auth.demoSubtext')}
              </p>
            </div>
          )}
        </div>

        <footer
          className="text-center pt-2"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <span className="font-display text-[11px] text-[var(--text-outline)]">
            {t('brand.footerFull')}
          </span>
        </footer>
      </div>

      {/* About CoPED PULSE Bottom Sheet */}
      <BottomSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title={t('auth.aboutTitle')}
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {t('auth.aboutDesc')}
          </p>

          <ul className="space-y-2">
            {aboutHighlights.map(({ Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] text-sm font-display font-semibold text-[var(--text-primary)]"
              >
                <span className="w-8 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                  <Icon size={17} weight="duotone" aria-hidden="true" />
                </span>
                <span className="truncate">{text}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setAboutOpen(false)}
            className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold"
          >
            {t('auth.gotIt')}
          </button>
        </div>
      </BottomSheet>

      {/* Demo Quick Access Bottom Sheet */}
      {DEMO_MODE && (
        <BottomSheet
          open={demoOpen}
          onClose={() => {
            if (!demoLoadingId) setDemoOpen(false);
          }}
          title={t('auth.demoSheetTitle')}
          headerExtra={
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--bg-subtle)] font-display text-[11px] font-medium text-[var(--text-secondary)]">
              {t('auth.demoPasswordLabel', { password: DEMO_PASSWORD })}
            </span>
          }
        >
          <div className="space-y-3">
            {demoError && (
              <p
                role="alert"
                className="px-3 py-2 rounded-xl bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
              >
                {demoError}
              </p>
            )}

            {[
              { id: 'learner', titleKey: 'auth.demoGroupLearner', accounts: DEMO_ACCOUNTS.filter((a) => !isInstructorRole(a.role)) },
              { id: 'instructor', titleKey: 'auth.demoGroupInstructor', accounts: DEMO_ACCOUNTS.filter((a) => isInstructorRole(a.role)) },
            ].map((group) => (
              <section key={group.id} className="space-y-2" aria-label={t(group.titleKey)}>
                <h3 className="font-display text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t(group.titleKey)}
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {group.accounts.map((account) => {
                    const loading = demoLoadingId === account.id;
                    const isInstructorAccount = isInstructorRole(account.role);
                    return (
                      <button
                        key={account.id}
                        type="button"
                        data-demo-account={account.id}
                        disabled={Boolean(demoLoadingId)}
                        onClick={() => handleDemoTap(account)}
                        className={`pressable w-full min-h-[52px] px-4 py-2.5 rounded-xl text-left flex items-center justify-between gap-3 disabled:opacity-60 ${
                          isInstructorAccount
                            ? 'bg-[var(--accent-tint)] hover:bg-[var(--bg-container-high)] border border-[var(--accent-tint-border)]'
                            : 'bg-[var(--bg-subtle)]/80 hover:bg-[var(--bg-container)]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`shrink-0 px-1.5 py-px rounded-md text-[10.5px] font-display font-bold ${
                                isInstructorAccount
                                  ? 'bg-[var(--accent-primary)] text-white'
                                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                              }`}
                            >
                              {isInstructorAccount ? t('auth.roleInstructor') : t('auth.roleLearner')}
                            </span>
                            <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                              {account.name}
                            </p>
                          </div>
                          <p className="text-[11.5px] text-[var(--text-secondary)] truncate mt-0.5">
                            {account.label} · {account.email}
                          </p>
                        </div>
                        <span className="text-xs font-display font-semibold text-[var(--accent-text)] shrink-0 inline-flex items-center gap-1">
                          <span>{loading ? t('auth.signingIn') : t('auth.demoEnter')}</span>
                          {!loading && <ArrowRight size={13} weight="bold" aria-hidden="true" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
