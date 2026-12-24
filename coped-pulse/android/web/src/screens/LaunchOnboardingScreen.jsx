import React, { useState } from 'react';
import {
  ArrowRight,
  Backpack,
  Briefcase,
  CheckCircle,
  GraduationCap,
  SignIn,
  UserPlus,
} from '@phosphor-icons/react';
import { LanguageToggle } from '../components/LanguageToggle';
import { useI18n } from '../i18n/I18nContext';

const SCHOOL_LEVEL_OPTIONS = [
  {
    id: 'kids',
    labelMs: 'Tahun 1 – 3',
    labelEn: 'Tahun 1 – 3 (Primary)',
    subMs: 'Matematik KSSR · Akaun ibu bapa/penjaga',
    subEn: 'KSSR Primary Math · Parent/guardian email',
  },
  {
    id: 'teen',
    labelMs: 'Tingkatan 1 / 4 / 5',
    labelEn: 'Tingkatan 1 / 4 / 5 (Secondary)',
    subMs: 'Matematik Teras KSSM',
    subEn: 'KSSM Core Mathematics',
  },
  {
    id: 'addmath',
    labelMs: 'Add Math',
    labelEn: 'Add Math (Tingkatan 4 / 5)',
    subMs: 'Matematik Tambahan KSSM',
    subEn: 'KSSM Additional Mathematics',
  },
];

/**
 * Step 1 Launch Gate:
 * Asks ONE clear question ("Untuk kerja/universiti" or "Untuk sekolah" + school level),
 * then lets the user Explore as Guest, Sign In, or Register — landing on the matching Catalog tab.
 */
export function LaunchOnboardingScreen({
  initialPrefs,
  onExploreGuest,
  onOpenSignIn,
  onOpenRegister,
}) {
  const { lang } = useI18n();
  const [track, setTrack] = useState(initialPrefs?.track || 'professional');
  const [schoolLevel, setSchoolLevel] = useState(initialPrefs?.schoolLevel || 'kids');

  const buildChoice = () => ({
    track,
    schoolLevel: track === 'school' ? schoolLevel : initialPrefs?.schoolLevel || 'kids',
    onboarded: true,
  });

  return (
    <div
      data-testid="launch-onboarding-screen"
      className="h-[100dvh] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between overflow-y-auto scroll-contain no-scrollbar px-5"
      style={{
        paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))',
        paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))',
      }}
    >
      {/* Top Row: Brand + EN/BM Switcher */}
      <header className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center">
            <GraduationCap size={20} weight="fill" aria-hidden="true" />
          </span>
          <div className="flex items-center gap-1">
            <span className="font-display text-[18px] font-bold tracking-tight text-[var(--accent-text)]">
              CoPED
            </span>
            <span className="font-display text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
              PULSE
            </span>
          </div>
        </div>
        <LanguageToggle compact />
      </header>

      {/* Center: Single Question + Level Picker */}
      <main className="my-auto py-5 flex flex-col gap-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-[23px] leading-8 font-bold tracking-tight text-[var(--text-primary)]">
            {lang === 'ms'
              ? 'Anda belajar untuk apa hari ini?'
              : 'What are you learning for today?'}
          </h1>
          <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
            {lang === 'ms'
              ? 'Pilihan ini membuka katalog yang sesuai dan boleh ditukar bila-bila masa dalam Tetapan.'
              : 'This opens the matching catalog tab and can be changed anytime in Settings.'}
          </p>
        </div>

        {/* 2 Primary Track Cards */}
        <div className="flex flex-col gap-3" role="radiogroup" aria-label={lang === 'ms' ? 'Tujuan belajar' : 'Learning purpose'}>
          <button
            type="button"
            role="radio"
            aria-checked={track === 'professional'}
            data-testid="launch-track-professional"
            onClick={() => setTrack('professional')}
            className={`pressable w-full p-4 rounded-2xl text-left flex items-center justify-between gap-3 ${
              track === 'professional'
                ? 'bg-[var(--bg-surface)] ring-2 ring-[var(--accent-primary)] card-elevated'
                : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                <Briefcase size={22} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-display text-[15px] font-bold text-[var(--text-primary)]">
                  {lang === 'ms' ? 'Untuk kerja / universiti' : 'For work / university'}
                </span>
                <span className="block text-[12.5px] text-[var(--text-secondary)] truncate">
                  {lang === 'ms'
                    ? 'CAPM® & Vibe Coding · Profesional UUM'
                    : 'CAPM® & Vibe Coding · UUM professional'}
                </span>
              </div>
            </div>
            {track === 'professional' && (
              <CheckCircle size={22} weight="fill" className="text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={track === 'school'}
            data-testid="launch-track-school"
            onClick={() => setTrack('school')}
            className={`pressable w-full p-4 rounded-2xl text-left flex items-center justify-between gap-3 ${
              track === 'school'
                ? 'bg-[var(--bg-surface)] ring-2 ring-[var(--accent-primary)] card-elevated'
                : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                <Backpack size={22} weight="duotone" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block font-display text-[15px] font-bold text-[var(--text-primary)]">
                  {lang === 'ms' ? 'Untuk sekolah' : 'For school'}
                </span>
                <span className="block text-[12.5px] text-[var(--text-secondary)] truncate">
                  {lang === 'ms'
                    ? 'Matematik KSSR & KSSM · Percuma'
                    : 'KSSR & KSSM Mathematics · Free'}
                </span>
              </div>
            </div>
            {track === 'school' && (
              <CheckCircle size={22} weight="fill" className="text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Inline School Level Selector */}
        {track === 'school' && (
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3.5 space-y-2.5 animate-card-rise">
            <p className="text-[12.5px] font-display font-semibold text-[var(--text-secondary)]">
              {lang === 'ms' ? 'Pilih tahap sekolah:' : 'Choose school level:'}
            </p>
            <div className="flex flex-col gap-2">
              {SCHOOL_LEVEL_OPTIONS.map((opt) => {
                const active = schoolLevel === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`launch-level-${opt.id}`}
                    onClick={() => setSchoolLevel(opt.id)}
                    className={`pressable w-full min-h-[46px] px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-[var(--accent-tint)] border border-[var(--accent-primary)] text-[var(--accent-text)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block font-display text-[13.5px] font-bold">
                        {lang === 'ms' ? opt.labelMs : opt.labelEn}
                      </span>
                      <span className="block text-[11.5px] text-[var(--text-secondary)]">
                        {lang === 'ms' ? opt.subMs : opt.subEn}
                      </span>
                    </div>
                    {active && <CheckCircle size={19} weight="fill" className="text-[var(--accent-primary)] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Bottom Entry CTAs: Explore as Guest, Sign In, Register */}
      <footer className="flex flex-col gap-2.5 shrink-0 pt-2">
        <button
          type="button"
          data-testid="launch-explore-guest"
          onClick={() => onExploreGuest(buildChoice())}
          className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14.5px] font-semibold flex items-center justify-center gap-2"
        >
          <span>{lang === 'ms' ? 'Teroka sebagai Tetamu' : 'Explore as guest'}</span>
          <ArrowRight size={17} weight="bold" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="launch-sign-in"
            onClick={() => onOpenSignIn(buildChoice())}
            className="pressable h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <SignIn size={16} weight="bold" aria-hidden="true" />
            <span>{lang === 'ms' ? 'Log Masuk' : 'Sign In'}</span>
          </button>
          <button
            type="button"
            data-testid="launch-register"
            onClick={() => onOpenRegister(buildChoice())}
            className="pressable h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-text)] font-display text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <UserPlus size={16} weight="bold" aria-hidden="true" />
            <span>{lang === 'ms' ? 'Daftar Akaun' : 'Register'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
