import React, { Component, useEffect, useState } from 'react';
import { ArrowClockwise, WarningCircle, WifiSlash } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

/**
 * Calm non-blocking Offline Status Banner shown whenever the device loses network.
 */
export function OfflineBanner() {
  const { lang } = useI18n();
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      data-testid="global-offline-banner"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[85] max-w-[390px] w-[calc(100%-24px)] px-3.5 py-2 rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] text-[var(--warm-text)] shadow-md flex items-center gap-2 text-[12px] font-display font-semibold"
    >
      <WifiSlash size={16} weight="bold" className="shrink-0" aria-hidden="true" />
      <span className="truncate">
        {lang === 'ms'
          ? 'Mod luar talian · Kemajuan disimpan pada peranti'
          : 'Offline mode · Progress saved on device'}
      </span>
    </div>
  );
}

/**
 * Top-level Error Boundary so unexpected runtime errors show a clean recovery state.
 */
export class ScreenErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        role="alert"
        data-testid="global-error-boundary"
        className="h-[100dvh] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col items-center justify-center p-6 text-center gap-4"
      >
        <span className="w-14 h-14 rounded-2xl bg-[var(--danger-tint)] text-[var(--danger)] flex items-center justify-center">
          <WarningCircle size={30} weight="fill" aria-hidden="true" />
        </span>
        <div className="space-y-1 max-w-xs">
          <h1 className="font-display text-[18px] font-bold">
            Ralat sementara / Temporary error
          </h1>
          <p className="text-[13px] text-[var(--text-secondary)]">
            Kemajuan anda masih selamat. Tekan butang di bawah untuk muat semula.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            this.setState({ hasError: false });
            window.location.reload();
          }}
          className="pressable h-11 px-5 rounded-xl bg-[var(--accent-primary)] text-white font-display text-[13.5px] font-semibold inline-flex items-center gap-2"
        >
          <ArrowClockwise size={17} weight="bold" aria-hidden="true" />
          <span>Cuba Semula · Retry</span>
        </button>
      </div>
    );
  }
}
