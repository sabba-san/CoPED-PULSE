import React, { useState } from 'react';
import {
  Certificate,
  CheckCircle,
  Copy,
  Flame,
  GearSix,
  Lightning,
  Phone,
  ShareNetwork,
  SignIn,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { BrandMark } from '../../components/BrandMark';
import { getPlanarTokens } from '../../components/PlanarCourseCard';

export function ProfileTab({
  isAuthenticated = false,
  user = null,
  streak = 0,
  xp = 0,
  enrolledCount = 0,
  certificates = [],
  onOpenSignIn,
  onOpenSettings,
  onGoCatalog,
  onGoCourses,
}) {
  const [previewCert, setPreviewCert] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleShare = async (cert) => {
    const shareText = `Verified Certificate: ${cert.title} (${cert.issuer}) · Verify ID: ${cert.verifyCode}`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({
          title: cert.title,
          text: shareText,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast('Certificate link copied to clipboard.');
      } else {
        showToast(`Verification ID: ${cert.verifyCode}`);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast(`Verification ID: ${cert.verifyCode}`);
      }
    }
  };

  const initials = (user?.name || 'CP')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const certTokens = getPlanarTokens('emerald');

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-28 space-y-5 bg-[var(--bg-canvas)]"
      style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top, 1.25rem))' }}
    >
      {/* Frameless Top Profile Header + Clean Settings Pill */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[23px] font-extrabold tracking-tight text-[var(--text-primary)] leading-none">
          Profile
        </h1>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={isAuthenticated ? 'Open Account Settings' : 'Open App Settings'}
          className="pressable inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-display font-semibold text-[var(--text-primary)]"
        >
          <GearSix size={16} weight="regular" aria-hidden="true" />
          <span>Settings</span>
        </button>
      </header>

      {toast && (
          <div
            role="status"
            className="px-3.5 py-2.5 rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success-text)]"
          >
            {toast}
          </div>
        )}

        {!isAuthenticated ? (
          /* Guest Profile */
          <>
            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                  <UserCircle size={32} weight="duotone" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Sign in to CoPED PULSE
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-0.5">
                    Save your day streak, continue enrolled courses, and unlock official UUM CoPED certificates.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenSignIn}
                className="pressable w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <SignIn size={18} weight="bold" aria-hidden="true" />
                <span>Sign in or create account</span>
              </button>
            </section>

            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-muted)] flex items-center justify-center">
                <Certificate size={28} weight="duotone" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Your credentials live here
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Completed courses and verifiable UUM CoPED certificates will appear here once you sign in and finish a course.
                </p>
              </div>
              <button
                type="button"
                onClick={onGoCatalog}
                className="pressable min-h-[44px] px-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-display text-xs font-semibold"
              >
                Explore Course Catalog
              </button>
            </section>
          </>
        ) : (
          /* Signed-In Profile */
          <>
            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
              <div className="flex items-center justify-between gap-3.5">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)] truncate">
                    {user.name}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">
                    {user.email}
                  </p>
                  {user.roleLabel && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {user.roleLabel}
                    </p>
                  )}
                  {user.phone && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5 inline-flex items-center gap-1">
                      <Phone size={12} aria-hidden="true" />
                      <span>{user.phone}</span>
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="Edit profile picture in Settings"
                  className="pressable w-14 h-14 rounded-full overflow-hidden bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center font-display text-lg font-bold text-[var(--accent-primary)] shrink-0"
                >
                  {user?.photoDataUrl ? (
                    <img
                      src={user.photoDataUrl}
                      alt={`${user.name} profile`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </button>
              </div>

              {/* 3-Metric Vitality Strip: Streak, XP, Certificates */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-hairline)] tabular-nums">
                <div
                  className="rounded-xl p-2.5 flex flex-col gap-1"
                  style={{
                    backgroundColor: 'var(--streak-bg)',
                    border: '1px solid var(--streak-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Flame
                      size={15}
                      weight="fill"
                      style={{ color: 'var(--streak-icon)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-mono text-base font-bold leading-none"
                      style={{ color: 'var(--streak-text)' }}
                    >
                      {streak}d
                    </span>
                  </div>
                  <p className="text-[10.5px] font-medium text-[var(--text-secondary)]">
                    Streak
                  </p>
                </div>

                <div
                  className="rounded-xl p-2.5 flex flex-col gap-1"
                  style={{
                    backgroundColor: 'var(--xp-bg)',
                    border: '1px solid var(--xp-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Lightning
                      size={15}
                      weight="fill"
                      style={{ color: 'var(--xp-text)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-mono text-base font-bold leading-none"
                      style={{ color: 'var(--xp-text)' }}
                    >
                      {xp}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-medium text-[var(--text-secondary)]">
                    Total XP
                  </p>
                </div>

                <div
                  className="rounded-xl p-2.5 flex flex-col gap-1"
                  style={{
                    backgroundColor: 'var(--success-tint)',
                    border: '1px solid var(--success-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <Certificate
                      size={15}
                      weight="duotone"
                      style={{ color: 'var(--success)' }}
                      aria-hidden="true"
                    />
                    <span
                      className="font-mono text-base font-bold leading-none"
                      style={{ color: 'var(--success-text)' }}
                    >
                      {certificates.length}
                    </span>
                  </div>
                  <p className="text-[10.5px] font-medium text-[var(--text-secondary)]">
                    {certificates.length === 1 ? 'Cert' : 'Certs'}
                  </p>
                </div>
              </div>
            </section>

            {/* Earned Certificates / Achievements */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[15px] font-bold text-[var(--text-primary)]">
                  Verified Certificates
                </h2>
                <span className="px-2.5 py-0.5 rounded-full font-mono text-xs font-semibold tabular-nums bg-[var(--accent-tint)] text-[var(--accent-text)] border border-[var(--accent-tint-border)]">
                  {certificates.length} earned
                </span>
              </div>

              {certificates.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3.5">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-primary)] flex items-center justify-center">
                    <Certificate size={28} weight="duotone" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      Your first certificate is within reach
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Finish any course assessment with 100% to unlock a shareable UUM CoPED credential.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={enrolledCount > 0 ? onGoCourses : onGoCatalog}
                    className="pressable w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold"
                  >
                    Start learning now
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.map((cert) => (
                    <article
                      key={cert.id}
                      className="rounded-2xl p-4 space-y-3"
                      style={{
                        backgroundColor: certTokens.bg,
                        border: `1px solid ${certTokens.border}`,
                        borderLeft: `4px solid ${certTokens.accent}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <h3
                            className="font-display text-sm font-bold leading-snug"
                            style={{ color: certTokens.title }}
                          >
                            {cert.title}
                          </h3>
                          <p className="text-xs font-medium text-[var(--text-secondary)]">
                            {cert.issuer}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--text-muted)] pt-0.5">
                            ID: {cert.verifyCode}
                          </p>
                        </div>
                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: certTokens.accent }}
                        >
                          <Certificate size={22} weight="bold" aria-hidden="true" />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--success-text)] border border-[var(--success-border)] font-semibold">
                          <CheckCircle size={14} weight="fill" aria-hidden="true" />
                          <span>Completed {cert.completedAt}</span>
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-mono font-semibold tabular-nums">
                          Grade: {cert.grade}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          className="pressable min-h-[42px] rounded-xl text-white font-display text-xs font-semibold"
                          style={{ backgroundColor: certTokens.accent }}
                        >
                          View certificate
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(cert)}
                          className="pressable min-h-[42px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                        >
                          <ShareNetwork size={15} weight="bold" aria-hidden="true" />
                          <span>Share</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      {/* Certificate Preview Sheet */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Certificate Preview"
        >
          <div className="w-full rounded-2xl bg-[#FFFFFF] text-[#0F172A] border border-[#CBD5E1] overflow-hidden">
            <div className="bg-[#EFF6FF] border-b border-[#BFDBFE] p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BrandMark size="sm" />
                <div>
                  <p className="font-display text-xs font-bold text-[#1E40AF]">
                    Certificate of Completion
                  </p>
                  <p className="text-[11px] text-[#475569]">{previewCert.issuer}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]"
              >
                <X size={15} weight="bold" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-center">
              <p className="text-xs text-[#64748B]">This certifies that</p>
              <h3 className="font-display text-2xl font-bold text-[#0F172A]">
                {user.name}
              </h3>
              <p className="text-xs text-[#475569]">
                has successfully completed all modules and final assessment for
              </p>
              <p className="font-display text-base font-bold text-[#1D4ED8] leading-snug">
                {previewCert.title}
              </p>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-left text-xs">
                <div>
                  <p className="text-[#64748B]">Issued</p>
                  <p className="font-semibold text-[#0F172A]">{previewCert.completedAt}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#64748B]">Verification ID</p>
                  <p className="font-mono font-semibold text-[#0F172A]">
                    {previewCert.verifyCode}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(previewCert.verifyCode);
                    showToast(`Copied ID: ${previewCert.verifyCode}`);
                  }}
                  className="pressable min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Copy size={14} weight="bold" />
                  <span>Copy ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(previewCert)}
                  className="pressable min-h-[42px] rounded-xl bg-[#1D4ED8] text-white font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <ShareNetwork size={14} weight="bold" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
