import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Certificate,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Info,
  Lightning,
  LockSimple,
  Scan,
  SlidersHorizontal,
  User,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet';
import { BrandMark } from '../components/BrandMark';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../data/demoAccounts';

// TODO(security): Demo quick access is enabled by default for QA testing.
// Build with VITE_DEMO_MODE=false before production release to disable demo accounts.
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';
const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ABOUT_HIGHLIGHTS = [
  { Icon: SlidersHorizontal, text: 'KSSM Interactive 3D/2D Math' },
  { Icon: Certificate, text: 'UUM Career Certificates' },
  { Icon: Scan, text: 'Hybrid Paper Scan & Quiz' },
];

export function WelcomeLoginScreen({ onAuthenticate, onRegister, onClose }) {
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [aboutOpen, setAboutOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});
  const [loginStatus, setLoginStatus] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Streamlined Create account state (course focus picker opens right after registration)
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [signupErrors, setSignupErrors] = useState({});
  const [isCreating, setIsCreating] = useState(false);

  // Demo quick login state
  const [demoLoadingId, setDemoLoadingId] = useState(null);
  const [demoError, setDemoError] = useState('');

  const scrollRegionRef = useRef(null);

  // Keep focused input and primary CTA reachable when the Android soft keyboard resizes visualViewport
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
        active.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    };

    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, []);

  const handleFieldFocus = (event) => {
    const el = event.currentTarget;
    setTimeout(() => {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 120);
  };

  const handleSwitchTab = (nextTab) => {
    setTab(nextTab);
    setLoginErrors({});
    setLoginStatus('');
    setSignupErrors({});
  };

  const handleForgotPassword = () => {
    // TODO: connect backend password reset endpoint (e.g. POST /forgot-password) once live API auth is wired
    setLoginErrors({});
    setLoginStatus(
      'Password reset is not connected to a server yet. Contact UUM CoPED support to reset your account.'
    );
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginStatus('');
    const nextErrors = {};
    const trimmedEmail = loginEmail.trim();

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (loginPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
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
          form: result?.message || 'Unable to sign in. Check your credentials and try again.',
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
      nextErrors.name = 'Enter your full name.';
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (signupPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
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
      });

      if (!result?.ok) {
        const field = result?.field;
        if (field === 'name' || field === 'email' || field === 'password') {
          setSignupErrors({ [field]: result.message });
        } else {
          setSignupErrors({
            form: result?.message || 'Could not create your account. Please try again.',
          });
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
        setDemoError(result?.message || 'Demo sign in failed. Please try again.');
      }
    } catch {
      setDemoError('Demo sign in failed. Please try again.');
    } finally {
      setDemoLoadingId(null);
    }
  };

  return (
    <div className="h-[100dvh] max-w-[430px] mx-auto overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* 1. Compact Bordered Top Header */}
      <header
        className="px-4 pb-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-2.5 shrink-0"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))' }}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Continue exploring without signing in"
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-primary)] shrink-0 active:scale-[0.95] transition-transform"
            >
              <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            </button>
          )}
          <BrandMark size="sm" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
              CoPED PULSE
            </p>
            <p className="text-[11px] font-medium text-[var(--text-muted)] leading-tight truncate mt-0.5">
              One Stop Learn Center · KSSM &amp; UUM
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAboutOpen(true)}
          aria-label="About CoPED PULSE"
          className="relative shrink-0 min-h-[36px] px-3 rounded-full border border-[var(--accent-tint-border)] bg-[var(--accent-tint)] text-xs font-display font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5 active:translate-y-[2px] transition-transform before:content-[''] before:absolute before:-inset-1"
        >
          <Info size={14} weight="bold" aria-hidden="true" />
          <span>About</span>
        </button>
      </header>

      {/* Main Content Region (top-anchored rhythm, zero scroll at rest, scrolls cleanly when soft keyboard opens) */}
      <div
        ref={scrollRegionRef}
        className="flex-1 min-h-0 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 pb-2 flex flex-col"
      >
        <div className="w-full space-y-3">
          {/* Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => handleSwitchTab('login')}
              className={`min-h-[44px] rounded-lg font-display text-sm font-semibold transition-colors active:translate-y-[2px] ${
                tab === 'login'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] border border-transparent'
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => handleSwitchTab('register')}
              className={`min-h-[44px] rounded-lg font-display text-sm font-semibold transition-colors active:translate-y-[2px] ${
                tab === 'register'
                  ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] border border-transparent'
              }`}
            >
              Create account
            </button>
          </div>

          {/* Framed Surface Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4">
            {/* 2. STREAMLINED LOG IN TAB */}
            {tab === 'login' && (
              <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  Welcome back
                </h1>

                <div className="space-y-3.5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-email"
                      className="block font-display text-[13px] font-semibold text-[var(--text-primary)]"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <EnvelopeSimple
                        size={18}
                        className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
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
                        placeholder="you@uum.edu.my or moe-dl.edu.my"
                        className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                      />
                    </div>
                    {loginErrors.email && (
                      <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                        {loginErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="login-password"
                        className="block font-display text-[13px] font-semibold text-[var(--text-primary)]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-xs font-display font-semibold text-[var(--accent-primary)] active:translate-y-[2px] transition-transform"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <LockSimple
                        size={18}
                        className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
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
                        placeholder="Enter your password"
                        className="w-full min-h-[48px] pl-10 pr-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((prev) => !prev)}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] active:translate-y-[2px] transition-transform"
                      >
                        {showLoginPassword ? (
                          <EyeSlash size={18} aria-hidden="true" />
                        ) : (
                          <Eye size={18} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                        {loginErrors.password}
                      </p>
                    )}
                  </div>
                </div>

                {loginStatus && (
                  <p
                    role="status"
                    className="px-3 py-2.5 rounded-xl border border-[var(--accent-tint-border)] bg-[var(--accent-tint)] text-xs font-medium text-[var(--accent-text)] leading-relaxed"
                  >
                    {loginStatus}
                  </p>
                )}

                {loginErrors.form && (
                  <p
                    role="alert"
                    className="px-3 py-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
                  >
                    {loginErrors.form}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold inline-flex items-center justify-center gap-2 border border-[var(--accent-primary)] active:translate-y-[2px] transition-transform disabled:opacity-60"
                >
                  <span>{isLoggingIn ? 'Logging in...' : 'Log in'}</span>
                  {!isLoggingIn && <ArrowRight size={17} weight="bold" aria-hidden="true" />}
                </button>
              </form>
            )}

            {/* 3. STREAMLINED CREATE ACCOUNT FLOW */}
            {tab === 'register' && (
              <form onSubmit={handleSignupSubmit} noValidate className="space-y-3">
                <h1 className="font-display text-[22px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                  Create your account
                </h1>

                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <label
                      htmlFor="signup-name"
                      className="block font-display text-[13px] font-semibold text-[var(--text-primary)]"
                    >
                      Full name
                    </label>
                    <div className="relative">
                      <User
                        size={18}
                        className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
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
                        placeholder="Your full name"
                        className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                      />
                    </div>
                    {signupErrors.name && (
                      <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                        {signupErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="signup-email"
                      className="block font-display text-[13px] font-semibold text-[var(--text-primary)]"
                    >
                      Email address
                    </label>
                    <div className="relative">
                      <EnvelopeSimple
                        size={18}
                        className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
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
                        placeholder="you@uum.edu.my or moe-dl.edu.my"
                        className="w-full min-h-[48px] pl-10 pr-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                      />
                    </div>
                    {signupErrors.email && (
                      <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                        {signupErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="signup-password"
                      className="block font-display text-[13px] font-semibold text-[var(--text-primary)]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <LockSimple
                        size={18}
                        className="text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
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
                        placeholder="Minimum 6 characters"
                        className="w-full min-h-[48px] pl-10 pr-12 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSignupPassword((prev) => !prev)}
                        aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] active:translate-y-[2px] transition-transform"
                      >
                        {showSignupPassword ? (
                          <EyeSlash size={18} aria-hidden="true" />
                        ) : (
                          <Eye size={18} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {signupErrors.password && (
                      <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                        {signupErrors.password}
                      </p>
                    )}
                  </div>
                </div>

                {signupErrors.form && (
                  <p
                    role="alert"
                    className="px-3 py-2.5 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
                  >
                    {signupErrors.form}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold inline-flex items-center justify-center gap-2 border border-[var(--accent-primary)] active:translate-y-[2px] transition-transform disabled:opacity-60"
                >
                  <span>{isCreating ? 'Creating account...' : 'Create account'}</span>
                  {!isCreating && <ArrowRight size={17} weight="bold" aria-hidden="true" />}
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Bottom Quiet Institutional Anchor + Pinned Demo Trigger */}
        <footer
          className="mt-auto pt-3 flex flex-col items-center gap-1.5 shrink-0"
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0.5rem))' }}
        >
          {DEMO_MODE && (
            <button
              type="button"
              onClick={() => {
                setDemoError('');
                setDemoOpen(true);
              }}
              className="min-h-[44px] px-4 rounded-full border border-[var(--accent-tint-border)] bg-[var(--accent-tint)] text-xs font-display font-semibold text-[var(--accent-text)] inline-flex items-center justify-center gap-1.5 active:translate-y-[2px] transition-transform"
            >
              <Lightning size={14} weight="fill" className="text-[var(--warm)]" aria-hidden="true" />
              <span>Demo Quick Access</span>
            </button>
          )}
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            Universiti Utara Malaysia · CoPED
          </p>
        </footer>
      </div>

      {/* About CoPED PULSE Bottom Sheet */}
      <BottomSheet
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        title="About CoPED PULSE"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            <strong className="text-[var(--text-primary)]">
              UUM&apos;s Platform for Ubiquitous Learning &amp; Skills Enhancement
            </strong>{' '}
            brings KSSM school study and accredited career courses into one mobile app.
          </p>

          <ul className="space-y-2">
            {ABOUT_HIGHLIGHTS.map(({ Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-sm font-display font-semibold text-[var(--text-primary)]"
              >
                <span className="w-8 h-8 rounded-lg bg-[var(--accent-tint)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                  <Icon size={17} weight="duotone" aria-hidden="true" />
                </span>
                <span className="truncate">{text}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setAboutOpen(false)}
            className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold border border-[var(--accent-primary)] active:translate-y-[2px] transition-transform"
          >
            Got it
          </button>
        </div>
      </BottomSheet>

      {/* Demo Quick Access Bottom Sheet (excluded completely when VITE_DEMO_MODE is off) */}
      {DEMO_MODE && (
        <BottomSheet
          open={demoOpen}
          onClose={() => {
            if (!demoLoadingId) setDemoOpen(false);
          }}
          title="Demo Quick Access"
          headerExtra={
            <span className="px-2.5 py-0.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] font-mono text-[11px] font-medium text-[var(--text-secondary)]">
              Password: {DEMO_PASSWORD}
            </span>
          }
        >
          <div className="space-y-3">
            {demoError && (
              <p
                role="alert"
                className="px-3 py-2 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-tint)] text-xs font-semibold text-[var(--danger)]"
              >
                {demoError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((account) => {
                const loading = demoLoadingId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    disabled={Boolean(demoLoadingId)}
                    onClick={() => handleDemoTap(account)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-left flex items-center justify-between gap-3 active:translate-y-[2px] transition-transform disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                        {account.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {account.email}
                      </p>
                    </div>
                    <span className="text-xs font-display font-semibold text-[var(--accent-primary)] shrink-0">
                      {loading ? 'Signing in...' : 'Enter →'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}
