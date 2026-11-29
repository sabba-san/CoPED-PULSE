import React, { useEffect, useState } from 'react';
import { BrandMark } from '../components/BrandMark';

export function SplashScreen({ onComplete }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 420);
    const doneTimer = setTimeout(() => onComplete(), 650);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <button
      type="button"
      onClick={onComplete}
      className={`w-full h-full bg-[var(--bg-canvas)] flex flex-col items-center justify-center px-6 text-center transition-opacity duration-200 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
      aria-label="CoPED PULSE Splash Screen"
    >
      <div className="flex flex-col items-center gap-4">
        <BrandMark size="lg" />
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            CoPED PULSE
          </h1>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            Learn at your own pace, anywhere.
          </p>
        </div>
      </div>

      <p className="mt-10 text-xs font-medium text-[var(--text-muted)]">
        Universiti Utara Malaysia · KSSM, KSSR &amp; Professional Certificates
      </p>
    </button>
  );
}
