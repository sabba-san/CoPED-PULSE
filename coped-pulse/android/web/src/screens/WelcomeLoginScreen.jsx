import React, { useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { BrandMark } from '../components/BrandMark';
import { DEMO_PERSONAS } from '../data/curriculum';

export function WelcomeLoginScreen({ onLogin }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedPersonaId, setSelectedPersonaId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDemoFill = (persona) => {
    setSelectedPersonaId(persona.id);
    setFullName(persona.name);
    setEmail(persona.email);
    setPassword('coped2026');
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Enter a valid email address to continue.');
      return;
    }

    const matchedPersona = DEMO_PERSONAS.find(
      (p) => p.id === selectedPersonaId || p.email.toLowerCase() === trimmedEmail.toLowerCase()
    );

    if (matchedPersona) {
      onLogin(matchedPersona);
      return;
    }

    const derivedName =
      fullName.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    onLogin({
      name: derivedName,
      email: trimmedEmail,
      roleLabel: 'CoPED PULSE Learner',
      defaultCourseId: null,
      xp: 60,
      streak: 1,
    });
  };

  const handleQuickGuest = () => {
    onLogin(DEMO_PERSONAS[0]);
  };

  return (
    <div
      className="h-full bg-[var(--bg-canvas)] flex flex-col justify-between px-5 pb-6 overflow-y-auto scroll-contain no-scrollbar"
      style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top, 1.5rem))' }}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark size="sm" />
            <span className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]">
              CoPED PULSE
            </span>
          </div>
          <span className="text-xs font-medium text-[var(--text-muted)]">
            UUM · KPM
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
            {isRegisterMode ? 'Create your learning account' : 'Welcome back'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Study for school exams or earn university-backed certificates at your own pace.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Try a sample learner profile
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_PERSONAS.map((persona) => {
              const active = selectedPersonaId === persona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => handleDemoFill(persona)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-display font-semibold border transition-all duration-100 active:scale-[0.97] ${
                    active
                      ? 'bg-[var(--accent-tint)] text-[var(--accent-text)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                  }`}
                >
                  {persona.label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          id="auth-form"
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4"
        >
          {isRegisterMode && (
            <div className="space-y-1.5">
              <label
                htmlFor="auth-fullname"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Full name
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Nadia Rahman"
                autoComplete="name"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedPersonaId(null);
                setErrorMsg('');
              }}
              placeholder="name@uum.edu.my or moe-dl.edu.my"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="auth-password"
              className="block text-xs font-semibold text-[var(--text-primary)]"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete={isRegisterMode ? 'new-password' : 'current-password'}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs font-semibold text-[var(--danger)]" role="alert">
              {errorMsg}
            </p>
          )}
        </form>
      </div>

      <div className="space-y-2.5 pt-5">
        <button
          type="submit"
          form="auth-form"
          className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98]"
        >
          <span>{isRegisterMode ? 'Create account' : 'Sign in'}</span>
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleQuickGuest}
          className="w-full min-h-[48px] rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-sm font-semibold border border-[var(--border-hairline)] flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.98]"
        >
          <span>Continue with demo account</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsRegisterMode((prev) => !prev);
            setSelectedPersonaId(null);
            setErrorMsg('');
          }}
          className="w-full py-2 text-center text-xs font-medium text-[var(--text-secondary)]"
        >
          {isRegisterMode
            ? 'Already have an account? Sign in'
            : 'New to CoPED PULSE? Create an account'}
        </button>
      </div>
    </div>
  );
}
