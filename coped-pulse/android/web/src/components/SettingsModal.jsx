import React, { useEffect, useRef, useState } from 'react';
import {
  Buildings,
  Camera,
  CaretRight,
  Check,
  Compass,
  Eye,
  EyeSlash,
  LockKey,
  MoonStars,
  SignIn,
  SignOut,
  Sun,
  Trash,
  X,
} from '@phosphor-icons/react';
import { ORGANIZATIONS } from '../data/curriculum';

const APPEARANCE_OPTIONS = [
  { id: 'light', label: 'Warm Daylight (Default)', desc: 'Bright paper canvas with cobalt accents', Icon: Sun },
  { id: 'dark', label: 'Soft Slate Dark', desc: 'Low-glare slate surfaces for night study', Icon: MoonStars },
  { id: 'system', label: 'Match Device Settings', desc: 'Follow your Android display theme', Icon: Compass },
];

export function SettingsModal({
  isAuthenticated = true,
  user,
  savedPassword,
  activeOrgId,
  onOpenSignIn,
  onUpdateProfile,
  onUpdatePassword,
  onCycleOrganization,
  appearance,
  onChangeAppearance,
  onReplayTutorial,
  onClearEnrollments,
  onSignOut,
  onClose,
}) {
  // Personal info state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Photo crop state (matching website Profile/Edit.jsx)
  const [cropFile, setCropFile] = useState(null);
  const [cropImageUrl, setCropImageUrl] = useState(null);
  const [cropImageSize, setCropImageSize] = useState(null);
  const [cropFrameSize, setCropFrameSize] = useState(240);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const cropFrameRef = useRef(null);
  const cropImageRef = useRef(null);
  const cropDragRef = useRef(null);
  const fileInputRef = useRef(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [generalNotice, setGeneralNotice] = useState('');

  const currentOrg =
    ORGANIZATIONS.find((o) => o.id === activeOrgId) || ORGANIZATIONS[0];

  useEffect(() => {
    if (!cropFile) {
      setCropImageUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(cropFile);
    setCropImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [cropFile]);

  const getCropDimensions = (zoom = cropZoom) => {
    const img = cropImageRef.current;
    const frameSize = cropFrameRef.current?.clientWidth || cropFrameSize;
    if (!img?.naturalWidth || !img?.naturalHeight || !frameSize) return null;
    const scale = Math.max(frameSize / img.naturalWidth, frameSize / img.naturalHeight) * zoom;
    const width = img.naturalWidth * scale;
    const height = img.naturalHeight * scale;
    return {
      frameSize,
      scale,
      width,
      height,
      maxX: Math.max(0, (width - frameSize) / 2),
      maxY: Math.max(0, (height - frameSize) / 2),
    };
  };

  const clampCrop = (pos, zoom = cropZoom) => {
    const dims = getCropDimensions(zoom);
    if (!dims) return pos;
    return {
      x: Math.max(-dims.maxX, Math.min(dims.maxX, pos.x)),
      y: Math.max(-dims.maxY, Math.min(dims.maxY, pos.y)),
    };
  };

  const handlePhotoPicked = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCropZoom(1);
    setCropPosition({ x: 0, y: 0 });
    setCropImageSize(null);
    setCropFile(file);
  };

  const handleApplyCrop = () => {
    const img = cropImageRef.current;
    const dims = getCropDimensions();
    if (!img || !dims) return;

    const canvas = document.createElement('canvas');
    const out = 360;
    const sourceSize = dims.frameSize / dims.scale;
    const sourceX = (img.naturalWidth - sourceSize) / 2 - cropPosition.x / dims.scale;
    const sourceY = (img.naturalHeight - sourceSize) / 2 - cropPosition.y / dims.scale;
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, sourceX, sourceY, sourceSize, sourceSize, 0, 0, out, out);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    onUpdateProfile({ photoDataUrl: dataUrl });
    setCropFile(null);
    setProfileNotice('Profile picture updated.');
    setTimeout(() => setProfileNotice(''), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!name.trim()) {
      setProfileError('Full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setProfileError('Enter a valid email address.');
      return;
    }
    onUpdateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    setProfileNotice('Profile details updated successfully.');
    setTimeout(() => setProfileNotice(''), 2600);
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');

    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (savedPassword && currentPassword !== savedPassword) {
      setPasswordError('Current password does not match.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    onUpdatePassword(newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordNotice('Password updated successfully.');
    setTimeout(() => setPasswordNotice(''), 2800);
  };

  const initials = (name || user?.name || 'CP')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const cropDims = cropImageSize ? getCropDimensions() : null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Account Settings & Profile"
    >
      {/* Top Bar */}
      <header
        className="px-4 py-3.5 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] flex items-center justify-between shrink-0"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Settings"
          className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-[0.95] transition-transform"
        >
          <X size={18} weight="bold" />
        </button>
        <h1 className="font-display text-base font-bold text-[var(--text-primary)]">
          {isAuthenticated ? 'Account Settings' : 'App Settings'}
        </h1>
        <div className="w-10 h-10" aria-hidden="true" />
      </header>

      {/* Scrollable Body */}
      <div
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 py-5 space-y-6"
        style={{ paddingBottom: 'calc(2.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {generalNotice && (
          <div
            role="status"
            className="px-3.5 py-2.5 rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success-text)]"
          >
            {generalNotice}
          </div>
        )}

        {!isAuthenticated && (
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3">
            <div className="space-y-1">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Not signed in
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Sign in to edit your learner profile, sync course progress, and access certificates.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSignIn?.();
              }}
              className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <SignIn size={17} weight="bold" />
              <span>Sign in or create account</span>
            </button>
          </section>
        )}

        {/* 1. PROFILE PICTURE & PERSONAL INFO */}
        {isAuthenticated && (
        <section className="space-y-2.5">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)] px-1">
            Profile &amp; contact details
          </h2>

          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4"
          >
            {/* Avatar Picker */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-[var(--border-hairline)]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Change profile picture"
                className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] flex items-center justify-center font-display text-xl font-bold text-[var(--accent-primary)] shrink-0 active:scale-[0.96] transition-transform"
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
                <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 text-white text-[10px] font-display font-semibold py-0.5 text-center">
                  Edit
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoPicked}
                className="hidden"
              />

              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Profile picture
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[34px] px-3 rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-xs font-display font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5"
                  >
                    <Camera size={14} weight="bold" />
                    <span>Change photo</span>
                  </button>
                  {user?.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProfile({ photoDataUrl: null });
                        setProfileNotice('Profile picture removed.');
                        setTimeout(() => setProfileNotice(''), 2200);
                      }}
                      className="min-h-[34px] px-2.5 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {profileNotice && (
              <p
                role="status"
                className="px-3 py-2 rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success-text)]"
              >
                {profileNotice}
              </p>
            )}
            {profileError && (
              <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                {profileError}
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="settings-name" className="block text-xs font-semibold text-[var(--text-primary)]">
                Full name
              </label>
              <input
                id="settings-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nadia Rahman"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-email" className="block text-xs font-semibold text-[var(--text-primary)]">
                Email address
              </label>
              <input
                id="settings-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@uum.edu.my"
                autoCapitalize="none"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-phone" className="block text-xs font-semibold text-[var(--text-primary)]">
                Phone number
              </label>
              <input
                id="settings-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+60 12-345 6789"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
              />
              <p className="text-[11px] text-[var(--text-muted)]">
                Used for CoPED program verification and certificate records.
              </p>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              Save Changes
            </button>
          </form>
        </section>
        )}

        {/* 2. CHANGE PASSWORD */}
        {isAuthenticated && (
        <section className="space-y-2.5">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)] px-1">
            Security &amp; password
          </h2>

          <form
            onSubmit={handleSavePassword}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <LockKey size={18} weight="duotone" className="text-[var(--accent-primary)]" />
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Change Password
              </h3>
            </div>

            {passwordNotice && (
              <p
                role="status"
                className="px-3 py-2 rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] text-xs font-semibold text-[var(--success-text)]"
              >
                {passwordNotice}
              </p>
            )}
            {passwordError && (
              <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                {passwordError}
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="settings-cur-pass" className="block text-xs font-semibold text-[var(--text-primary)]">
                Current password
              </label>
              <div className="relative">
                <input
                  id="settings-cur-pass"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)]"
                >
                  {showCurrent ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-new-pass" className="block text-xs font-semibold text-[var(--text-primary)]">
                New password
              </label>
              <div className="relative">
                <input
                  id="settings-new-pass"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)]"
                >
                  {showNew ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="settings-confirm-pass" className="block text-xs font-semibold text-[var(--text-primary)]">
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="settings-confirm-pass"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-base text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)]"
                >
                  {showConfirm ? <EyeSlash size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              Update Password
            </button>
          </form>
        </section>
        )}

        {/* 3. APPEARANCE */}
        <section className="space-y-2.5">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)] px-1">
            Appearance
          </h2>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden">
            {APPEARANCE_OPTIONS.map(({ id, label, desc, Icon }) => {
              const active = appearance === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeAppearance(id)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 active:bg-[var(--bg-subtle)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[var(--accent-tint)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <Icon size={18} weight={active ? 'fill' : 'regular'} />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                        {label}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{desc}</p>
                    </div>
                  </div>
                  {active && (
                    <span className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0">
                      <Check size={13} weight="bold" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. ACCOUNT ACTIONS */}
        {isAuthenticated && (
        <section className="space-y-2.5">
          <h2 className="font-display text-xs font-semibold text-[var(--text-muted)] px-1">
            App preferences
          </h2>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] overflow-hidden">
            <button
              type="button"
              onClick={() => {
                onCycleOrganization();
                setGeneralNotice('Switched learning organization.');
                setTimeout(() => setGeneralNotice(''), 2200);
              }}
              className="w-full p-4 text-left flex items-center justify-between gap-3 active:bg-[var(--bg-subtle)] transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Buildings size={15} className="text-[var(--accent-primary)] shrink-0" />
                  <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Learning organization
                  </p>
                </div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-xs font-semibold text-[var(--accent-text)]">
                  Active: {currentOrg.shortLabel}
                </span>
              </div>
              <CaretRight size={16} className="text-[var(--text-muted)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                onReplayTutorial();
                onClose();
              }}
              className="w-full p-4 text-left flex items-center justify-between gap-3 active:bg-[var(--bg-subtle)] transition-colors"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[var(--accent-primary)]">
                  Replay lesson guide
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Show quick 3-step tips inside lessons
                </p>
              </div>
              <CaretRight size={16} className="text-[var(--accent-primary)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                onClearEnrollments();
                setGeneralNotice('Cleared enrolled courses.');
                setTimeout(() => setGeneralNotice(''), 2200);
              }}
              className="w-full p-4 text-left flex items-center justify-between gap-3 active:bg-[var(--bg-subtle)] transition-colors"
            >
              <div>
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Reset enrolled courses
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Clear local enrollments for testing
                </p>
              </div>
              <Trash size={16} className="text-[var(--text-muted)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full p-4 text-left flex items-center justify-between gap-3 active:bg-[var(--danger-tint)] transition-colors"
            >
              <span className="font-display text-sm font-semibold text-[var(--danger)] flex items-center gap-2">
                <SignOut size={16} weight="bold" />
                Sign out
              </span>
              <CaretRight size={16} className="text-[var(--danger)] shrink-0" />
            </button>
          </div>
        </section>
        )}
      </div>

      {/* Interactive Photo Move & Scale Crop Modal (matching website Profile/Edit.jsx) */}
      {cropFile && (
        <div
          className="fixed inset-0 z-[70] max-w-[460px] mx-auto bg-slate-900/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Move and scale profile picture"
        >
          <div className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Move and scale
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Drag photo to position it, then adjust the zoom slider.
              </p>
            </div>

            <div className="flex justify-center py-2">
              <div
                ref={cropFrameRef}
                className="relative aspect-square w-60 touch-none select-none overflow-hidden rounded-full bg-slate-800 ring-2 ring-[var(--border-strong)]"
                onPointerDown={(e) => {
                  if (!getCropDimensions()) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  cropDragRef.current = {
                    pointerId: e.pointerId,
                    startX: e.clientX,
                    startY: e.clientY,
                    position: cropPosition,
                  };
                }}
                onPointerMove={(e) => {
                  const drag = cropDragRef.current;
                  if (!drag || drag.pointerId !== e.pointerId) return;
                  setCropPosition(
                    clampCrop({
                      x: drag.position.x + e.clientX - drag.startX,
                      y: drag.position.y + e.clientY - drag.startY,
                    })
                  );
                }}
                onPointerUp={() => {
                  cropDragRef.current = null;
                }}
                onPointerCancel={() => {
                  cropDragRef.current = null;
                }}
              >
                {cropImageUrl && (
                  <img
                    ref={cropImageRef}
                    src={cropImageUrl}
                    alt="Crop preview"
                    draggable={false}
                    onLoad={(e) => {
                      setCropImageSize({
                        width: e.currentTarget.naturalWidth,
                        height: e.currentTarget.naturalHeight,
                      });
                      setCropFrameSize(cropFrameRef.current?.clientWidth || 240);
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
                    style={
                      cropDims
                        ? {
                            width: `${cropDims.width}px`,
                            height: `${cropDims.height}px`,
                            transform: `translate(-50%, -50%) translate(${cropPosition.x}px, ${cropPosition.y}px)`,
                          }
                        : { visibility: 'hidden' }
                    }
                  />
                )}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[var(--text-primary)]">Zoom</span>
              <input
                type="range"
                min="1"
                max="3"
                step="0.02"
                value={cropZoom}
                onChange={(e) => {
                  const z = Number(e.target.value);
                  setCropZoom(z);
                  setCropPosition((pos) => clampCrop(pos, z));
                }}
                className="w-full accent-[#1D4ED8]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCropFile(null)}
                className="min-h-[44px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!cropDims}
                onClick={handleApplyCrop}
                className="min-h-[44px] rounded-xl bg-[var(--accent-primary)] font-display text-sm font-semibold text-white disabled:opacity-45"
              >
                Use Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
