import React, { useState } from 'react';
import {
  Bell,
  Certificate,
  Check,
  CheckCircle,
  Copy,
  Flame,
  GearSix,
  Lightning,
  Phone,
  ShareNetwork,
  Target,
  Trophy,
  X,
} from '@phosphor-icons/react';
import { BrandMark } from '../../components/BrandMark';

const WEEKLY_GOALS = [
  { id: 'casual', title: 'Casual', subtitle: '1 day a week' },
  { id: 'regular', title: 'Regular', subtitle: '3 days a week' },
  { id: 'intense', title: 'Intense', subtitle: '5 days a week' },
];

export function ProfileTab({
  user,
  xp,
  streak,
  enrolledCount,
  certificates,
  dailyGoal,
  todayCount,
  weeklyGoal,
  goalReminder,
  onChangeDailyGoal,
  onChangeWeeklyGoal,
  onToggleGoalReminder,
  onOpenSettings,
  onGoCatalog,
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

  const dailyPct = Math.min(100, Math.round((todayCount / Math.max(1, dailyGoal)) * 100));

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 pb-24 space-y-5"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}
    >
      {/* Top Profile Header */}
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
          Profile
        </h1>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open Account Settings"
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-display font-semibold text-[var(--text-primary)] active:scale-[0.96] transition-transform"
        >
          <GearSix size={17} weight="regular" />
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

      {/* Learner Identity Card */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Edit profile picture in Settings"
            className="w-14 h-14 rounded-2xl overflow-hidden bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center font-display text-lg font-bold text-[var(--accent-primary)] shrink-0 active:scale-[0.96] transition-transform"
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

          <div className="min-w-0 flex-1">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)] truncate">
              {user.name}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] truncate">
              {user.roleLabel}
            </p>
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              {user.email}
            </p>
            {user.phone && (
              <p className="text-xs text-[var(--text-muted)] truncate mt-0.5 inline-flex items-center gap-1">
                <Phone size={12} />
                <span>{user.phone}</span>
              </p>
            )}
          </div>
        </div>

        {/* Clean 3-Stat Row */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--border-hairline)] tabular-nums">
          <div className="rounded-xl bg-[var(--bg-canvas)] p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[var(--warm)] font-display text-base font-bold">
              <Flame size={16} weight="fill" />
              <span>{streak}</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Day streak</p>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[var(--accent-primary)] font-display text-base font-bold">
              <Lightning size={16} weight="fill" />
              <span>{xp}</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Total XP</p>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] p-2.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[var(--success)] font-display text-base font-bold">
              <Trophy size={16} weight="duotone" />
              <span>{enrolledCount}</span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Courses</p>
          </div>
        </div>
      </section>

      {/* Global Learning Target (All Courses) */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Target size={19} weight="duotone" className="text-[var(--accent-primary)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Learning Target
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Tracked across all enrolled courses.
            </p>
          </div>
          {todayCount >= dailyGoal && (
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[11px] font-display font-semibold shrink-0">
              Goal reached
            </span>
          )}
        </div>

        {/* Today's Daily Target Bar + Stepper */}
        <div className="rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-display font-semibold text-[var(--accent-text)]">
                Today&apos;s goal (all courses)
              </p>
              <p className="font-display text-xl font-bold text-[var(--text-primary)] tabular-nums mt-0.5">
                {todayCount}{' '}
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  / {dailyGoal} {dailyGoal === 1 ? 'item' : 'items'}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeDailyGoal(Math.max(1, dailyGoal - 1))}
                aria-label="Decrease daily target"
                className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] font-display text-base font-bold text-[var(--accent-primary)] active:scale-95 transition-transform"
              >
                −
              </button>
              <span className="w-6 text-center font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
                {dailyGoal}
              </span>
              <button
                type="button"
                onClick={() => onChangeDailyGoal(Math.min(20, dailyGoal + 1))}
                aria-label="Increase daily target"
                className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] font-display text-base font-bold text-[var(--accent-primary)] active:scale-95 transition-transform"
              >
                +
              </button>
            </div>
          </div>

          <div
            className="w-full h-2 rounded-full bg-[var(--bg-surface)] overflow-hidden"
            role="progressbar"
            aria-valuenow={dailyPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily learning target progress"
          >
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        {/* Weekly Learning Pace (Casual / Regular / Intense) */}
        <div className="space-y-2">
          <p className="text-xs font-display font-semibold text-[var(--text-primary)]">
            Weekly learning pace
          </p>
          <div className="grid grid-cols-3 gap-2">
            {WEEKLY_GOALS.map((goal) => {
              const active = weeklyGoal === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeWeeklyGoal(goal.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all active:scale-[0.98] ${
                    active
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-xs font-bold">{goal.title}</span>
                    {active && <Check size={13} weight="bold" className="text-[var(--accent-primary)] shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    {goal.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border-hairline)] cursor-pointer">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
            <Bell size={16} className="text-[var(--accent-primary)]" />
            Set a daily study reminder
          </span>
          <input
            type="checkbox"
            checked={goalReminder}
            onChange={(e) => onToggleGoalReminder(e.target.checked)}
            className="w-4 h-4 accent-[#1D4ED8] rounded"
          />
        </label>
      </section>

      {/* Earned Certificates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            My Learner Records ({certificates.length})
          </h2>
        </div>

        {certificates.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 text-center space-y-3">
            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
              No records yet
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Course certificates unlock once you pass the final assessment with 100%.
            </p>
            <button
              type="button"
              onClick={onGoCatalog}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold"
            >
              Browse Course Catalog
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {certificates.map((cert) => (
              <article
                key={cert.id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] flex items-center justify-center text-[var(--success)] shrink-0">
                    <Certificate size={24} weight="duotone" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      {cert.issuer}
                    </p>
                    <h3 className="font-display text-sm font-bold text-[var(--text-primary)] leading-snug">
                      {cert.title}
                    </h3>
                    <p className="font-mono text-[11px] text-[var(--text-muted)] pt-0.5">
                      ID: {cert.verifyCode}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] font-semibold">
                    <CheckCircle size={14} weight="fill" />
                    Passed {cert.completedAt}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono font-semibold tabular-nums">
                    Score {cert.grade}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="min-h-[42px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold active:scale-[0.98] transition-transform"
                  >
                    View certificate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(cert)}
                    className="min-h-[42px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                  >
                    <ShareNetwork size={15} weight="bold" />
                    Share
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Certificate Preview Sheet */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/50 flex items-center justify-center p-4"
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
                  className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Copy size={14} weight="bold" />
                  Copy ID
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(previewCert)}
                  className="min-h-[42px] rounded-xl bg-[#1D4ED8] text-white font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <ShareNetwork size={14} weight="bold" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
