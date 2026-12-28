import React, { useEffect, useRef, useState } from 'react';
import { GraduationCap } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

export function SplashScreen({ onComplete }) {
  const { t } = useI18n();
  const [fading, setFading] = useState(false);

  // App passes a new callback on every render; the timers must start only once.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 950);
    const doneTimer = setTimeout(() => onCompleteRef.current(), 1200);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onComplete}
      className={`w-full h-full bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between items-center px-6 py-12 text-center transition-opacity duration-[250ms] ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      aria-label="CoPED PULSE Splash Screen"
    >
      <div className="h-8" />

      <main className="fade-in flex flex-col items-center text-center gap-5 max-w-xs" style={{ animationDuration: '450ms' }}>
        <div className="w-16 h-16 rounded-2xl bg-[var(--accent-primary)] text-white flex items-center justify-center shadow-[0_6px_20px_rgba(29,78,216,0.22)]">
          <GraduationCap size={34} weight="fill" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[24px] leading-8 tracking-tight font-bold text-[var(--accent-text)]">
              CoPED
            </span>
            <span className="font-display text-[24px] leading-8 tracking-tight font-bold text-[var(--text-primary)]">
              PULSE
            </span>
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] mb-3" />
          </div>
          <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
            {t('brand.tagline')}
          </p>
        </div>
      </main>

      <footer
        className="flex flex-col items-center gap-1 text-center"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <span className="text-[13px] font-medium text-[var(--text-primary)]">
          {t('brand.footer')}
        </span>
        <span className="font-mono text-[11px] tracking-wider text-[var(--text-outline)]">
          {t('brand.version')}
        </span>
      </footer>
    </button>
  );
}
