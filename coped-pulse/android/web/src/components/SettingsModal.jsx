import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CaretRight,
  CheckCircle,
  Eye,
  EyeSlash,
  SignIn,
  SignOut,
  Trash,
} from '@phosphor-icons/react';
import { UserAvatar } from './AppTopBar';
import { LanguageToggle } from './LanguageToggle';
import { TopicSheet } from './TopicPicker';
import { ORGANIZATIONS } from '../data/curriculum';
import { getChosenTopics, getInterestGroup } from '../data/interestTopics';
import { useI18n } from '../i18n/I18nContext';

export function SettingsModal({
  isAuthenticated = true,
  user,
  verifyCurrentPassword,
  activeOrgId,
  onOpenSignIn,
  onUpdateProfile,
  onUpdatePassword,
  onCycleOrganization,
  appearance,
  onChangeAppearance,
  colorTheme = 'uum',
  onChangeColorTheme,
  playful = false,
  onChangePlayful,
  onReplayTutorial,
  onClearEnrollments,
  onSignOut,
  onClose,
  isInstructor = false,
  onSwitchRole,
  learnerPrefs = null,
  onChangeLearnerPrefs,
}) {
  const { t, lang } = useI18n();
  const [topicsOpen, setTopicsOpen] = useState(false);
  const topicCount = getChosenTopics(getInterestGroup(learnerPrefs), learnerPrefs?.interests).length;

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Photo crop state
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
    setProfileNotice(t('settings.noticePhotoUpdated'));
    setTimeout(() => setProfileNotice(''), 2500);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileError('');
    if (!name.trim()) {
      setProfileError(t('settings.errNameRequired'));
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setProfileError(t('settings.errEmailInvalid'));
      return;
    }
    onUpdateProfile({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    setProfileNotice(t('settings.noticeProfileSaved'));
    setTimeout(() => setProfileNotice(''), 2600);
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');

    if (!currentPassword) {
      setPasswordError(t('settings.errCurrentPassRequired'));
      return;
    }
    if (!(await verifyCurrentPassword(currentPassword))) {
      setPasswordError(t('settings.errCurrentPassMismatch'));
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(t('settings.errNewPassShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t('settings.errConfirmMismatch'));
      return;
    }

    await onUpdatePassword(newPassword);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordNotice(t('settings.noticePasswordUpdated'));
    setTimeout(() => setPasswordNotice(''), 2800);
  };

  const appearanceOptions = [
    { id: 'light', label: t('settings.themeLight'), desc: t('settings.themeLightDesc') },
    { id: 'dark', label: t('settings.themeDark'), desc: t('settings.themeDarkDesc') },
    { id: 'system', label: t('settings.themeSystem'), desc: t('settings.themeSystemDesc') },
  ];

  // Swatch hexes mirror the light-mode --accent-primary of each .theme-* class in index.css.
  const colorThemeOptions = [
    { id: 'uum', hex: '#003087', label: t('settings.themeUum') },
    { id: 'ocean', hex: '#0369a1', label: t('settings.themeOcean') },
    { id: 'candy', hex: '#be185d', label: t('settings.themeCandy') },
    { id: 'jungle', hex: '#15803d', label: t('settings.themeJungle') },
    { id: 'sunset', hex: '#c2410c', label: t('settings.themeSunset') },
  ];

  const cropDims = cropImageSize ? getCropDimensions() : null;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('settings.title')}
    >
      {/* Minimal Contextual Top Bar */}
      <header
        className="sticky top-0 z-30 bar-translucent border-b border-[var(--border-hairline)]/60 shrink-0"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-16 px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.back')}
            className="pressable w-10 h-10 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)]"
          >
            <ArrowLeft size={19} weight="bold" aria-hidden="true" />
          </button>
          <h1 className="font-display text-[17px] font-bold tracking-tight text-[var(--text-primary)]">
            {isAuthenticated ? t('settings.title') : t('settings.guestTitle')}
          </h1>
          <div className="w-10 h-10" aria-hidden="true" />
        </div>
      </header>

      {/* Scrollable Body */}
      <div
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-5 space-y-6"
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
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 p-4 space-y-3 card-elevated">
            <div className="space-y-1">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t('settings.notSignedInTitle')}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t('settings.notSignedInDesc')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSignIn?.();
              }}
              className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <SignIn size={17} weight="bold" aria-hidden="true" />
              <span>{t('myCourses.signInCta')}</span>
            </button>
          </section>
        )}

        {/* 1. Profile & Contact Section */}
        {isAuthenticated && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-[13px] font-display font-semibold text-[var(--text-secondary)]">
                {t('settings.profileSection')}
              </h2>
              {isInstructor && (
                <span
                  data-testid="settings-instructor-badge"
                  className="px-2.5 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[11.5px] font-display font-semibold"
                >
                  {t('instructor.roleBadge')}
                </span>
              )}
            </div>

            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
              {/* Avatar Row */}
              <div className="flex items-center gap-3.5">
                <UserAvatar user={user} isAuthenticated={true} size="lg" />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoPicked}
                  className="hidden"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="pressable px-3.5 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] font-display text-[13px] font-semibold hover:bg-[var(--bg-container)]"
                  >
                    {t('settings.changePhoto')}
                  </button>
                  {user?.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateProfile({ photoDataUrl: null });
                        setProfileNotice(t('settings.noticePhotoRemoved'));
                        setTimeout(() => setProfileNotice(''), 2200);
                      }}
                      className="px-2.5 py-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--danger)] text-[13px] font-medium"
                    >
                      {t('common.remove')}
                    </button>
                  )}
                </div>
              </div>

              {profileNotice && (
                <p role="status" className="px-3 py-2 rounded-xl bg-[var(--success-tint)] text-xs font-semibold text-[var(--success-text)]">
                  {profileNotice}
                </p>
              )}
              {profileError && (
                <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                  {profileError}
                </p>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label htmlFor="settings-name" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.fullName')}
                  </label>
                  <input
                    id="settings-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                  />
                </div>

                <div>
                  <label htmlFor="settings-email" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.email')}
                  </label>
                  <input
                    id="settings-email"
                    type="email"
                    autoCapitalize="none"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                  />
                </div>

                <div>
                  <label htmlFor="settings-phone" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.phone')}
                  </label>
                  <input
                    id="settings-phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+60 12-345 6789"
                    className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                  />
                </div>

                <button
                  type="submit"
                  className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold mt-1"
                >
                  {t('settings.saveChanges')}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* 2. Security Section */}
        {isAuthenticated && (
          <section className="space-y-2.5">
            <h2 className="text-[13px] font-display font-semibold text-[var(--text-secondary)] px-1">
              {t('settings.securitySection')}
            </h2>

            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-3.5">
              {passwordNotice && (
                <p role="status" className="px-3 py-2 rounded-xl bg-[var(--success-tint)] text-xs font-semibold text-[var(--success-text)]">
                  {passwordNotice}
                </p>
              )}
              {passwordError && (
                <p role="alert" className="text-xs font-semibold text-[var(--danger)]">
                  {passwordError}
                </p>
              )}

              <form onSubmit={handleSavePassword} className="space-y-3.5">
                <div>
                  <label htmlFor="settings-cur-pass" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.currentPassword')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="settings-cur-pass"
                      type={showCurrent ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={t('settings.currentPasswordPh')}
                      className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((v) => !v)}
                      aria-label={t('auth.showPassword')}
                      className="absolute right-2.5 text-[var(--text-outline)] hover:text-[var(--text-primary)] p-1"
                    >
                      {showCurrent ? <Eye size={18} /> : <EyeSlash size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="settings-new-pass" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.newPassword')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="settings-new-pass"
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={t('settings.newPasswordPh')}
                      className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={t('auth.showPassword')}
                      className="absolute right-2.5 text-[var(--text-outline)] hover:text-[var(--text-primary)] p-1"
                    >
                      {showNew ? <Eye size={18} /> : <EyeSlash size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="settings-confirm-pass" className="block text-[12.5px] font-medium text-[var(--text-secondary)] mb-1">
                    {t('settings.confirmPassword')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="settings-confirm-pass"
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('settings.confirmPasswordPh')}
                      className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={t('auth.showPassword')}
                      className="absolute right-2.5 text-[var(--text-outline)] hover:text-[var(--text-primary)] p-1"
                    >
                      {showConfirm ? <Eye size={18} /> : <EyeSlash size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--text-primary)] font-display text-[13.5px] font-semibold"
                >
                  {t('settings.updatePassword')}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* 3. Appearance Section */}
        <section className="space-y-2.5">
          <h2 className="text-[13px] font-display font-semibold text-[var(--text-secondary)] px-1">
            {t('settings.appearanceSection')}
          </h2>

          <div className="bg-[var(--bg-surface)] rounded-2xl card-elevated border border-[var(--border-hairline)]/60 divide-y divide-[var(--border-hairline)]/70 overflow-hidden">
            {appearanceOptions.map(({ id, label, desc }) => {
              const active = appearance === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeAppearance(id)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <div className="min-w-0">
                    <span
                      className={`block font-display text-[14px] text-[var(--text-primary)] ${
                        active ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {label}
                    </span>
                    <span className="block text-[12px] text-[var(--text-secondary)]">
                      {desc}
                    </span>
                  </div>
                  {active && (
                    <CheckCircle
                      size={21}
                      weight="fill"
                      className="text-[var(--accent-primary)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="bg-[var(--bg-surface)] rounded-2xl card-elevated border border-[var(--border-hairline)]/60 divide-y divide-[var(--border-hairline)]/70 overflow-hidden">
            <div className="p-4 space-y-3">
              <span id="color-theme-label" className="block font-display text-[14px] font-semibold text-[var(--text-primary)]">
                {t('settings.colorTheme')}
              </span>
              <div role="radiogroup" aria-labelledby="color-theme-label" className="flex justify-between gap-1">
                {colorThemeOptions.map(({ id, hex, label }) => {
                  const active = colorTheme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onChangeColorTheme?.(id)}
                      className="pressable flex flex-col items-center gap-1.5 min-w-[52px]"
                    >
                      <span
                        className={`w-11 h-11 rounded-full flex items-center justify-center ring-offset-2 ring-offset-[var(--bg-surface)] ${
                          active ? 'ring-2 ring-[var(--text-primary)]' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {active && <CheckCircle size={20} weight="fill" className="text-white" aria-hidden="true" />}
                      </span>
                      <span className={`text-[11.5px] text-[var(--text-secondary)] ${active ? 'font-semibold text-[var(--text-primary)]' : ''}`}>
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={playful}
              onClick={() => onChangePlayful?.(!playful)}
              className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
            >
              <div className="min-w-0">
                <span className="block font-display text-[14px] font-semibold text-[var(--text-primary)]">
                  {t('settings.playful')}
                </span>
                <span className="block text-[12px] text-[var(--text-secondary)]">{t('settings.playfulDesc')}</span>
              </div>
              <span
                aria-hidden="true"
                className={`relative w-11 h-6 rounded-full shrink-0 transition-colors ${
                  playful ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    playful ? 'translate-x-5' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </section>

        {/* 4. App Preferences Section (Language EN|BM + Learning Track + Org + Guide + Reset + Sign Out) */}
        {!isInstructor && onChangeLearnerPrefs && (
          <section className="space-y-2.5" data-testid="settings-learning-track">
            <h2 className="text-[13px] font-display font-semibold text-[var(--text-secondary)] px-1">
              {lang === 'ms' ? 'Laluan Pembelajaran' : 'Learning Purpose'}
            </h2>
            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'professional', label: lang === 'ms' ? 'Untuk kerja / universiti' : 'For work / university' },
                  { id: 'school', label: lang === 'ms' ? 'Untuk sekolah' : 'For school' },
                ].map((opt) => {
                  const active = (learnerPrefs?.track || 'professional') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`settings-track-${opt.id}`}
                      onClick={() => onChangeLearnerPrefs({ track: opt.id, onboarded: true })}
                      className={`pressable min-h-[44px] px-3 py-2 rounded-xl text-[12.5px] font-display font-semibold ${
                        active
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {learnerPrefs?.track === 'school' && (
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {[
                    { id: 'kids', label: t('intro.level.kids') },
                    { id: 'teen', label: 'Tingkatan 1/4/5' },
                    { id: 'addmath', label: 'Add Math' },
                  ].map((lvl) => {
                    const active = (learnerPrefs?.schoolLevel || 'kids') === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        data-testid={`settings-level-${lvl.id}`}
                        onClick={() => onChangeLearnerPrefs({ schoolLevel: lvl.id, onboarded: true })}
                        className={`pressable min-h-[40px] px-2 py-1.5 rounded-xl text-[12px] font-display font-semibold ${
                          active
                            ? 'bg-[var(--accent-tint)] border border-[var(--accent-primary)] text-[var(--accent-text)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                data-testid="settings-topics"
                onClick={() => setTopicsOpen(true)}
                className="pressable w-full min-h-[48px] pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3 text-left"
              >
                <span>
                  <span className="block font-display text-[14px] font-semibold text-[var(--text-primary)]">{t('intro.myTopics')}</span>
                  <span className="block text-[12.5px] text-[var(--text-secondary)]">
                    {topicCount ? t('intro.myTopicsCount', { count: topicCount }) : t('intro.myTopicsNone')}
                  </span>
                </span>
                <CaretRight size={17} weight="bold" className="shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
              <TopicSheet open={topicsOpen} onClose={() => setTopicsOpen(false)} prefs={learnerPrefs} onSave={onChangeLearnerPrefs} />
            </div>
          </section>
        )}

        <section className="space-y-2.5">
          <h2 className="text-[13px] font-display font-semibold text-[var(--text-secondary)] px-1">
            {t('settings.preferencesSection')}
          </h2>

          <div className="bg-[var(--bg-surface)] rounded-2xl card-elevated border border-[var(--border-hairline)]/60 divide-y divide-[var(--border-hairline)]/70 overflow-hidden">
            {/* Language Switcher Row */}
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex flex-col min-w-0">
                <span className="font-display text-[14px] font-semibold text-[var(--text-primary)]">
                  {t('settings.languageLabel')}
                </span>
                <span className="text-[12px] text-[var(--text-secondary)]">
                  English · Bahasa Melayu
                </span>
              </div>
              <LanguageToggle
                compact
                onChangeNotice={(nextLang) => {
                  setGeneralNotice(
                    nextLang === 'ms'
                      ? 'Bahasa ditukar kepada Bahasa Melayu.'
                      : 'Language switched to English.'
                  );
                  setTimeout(() => setGeneralNotice(''), 2200);
                }}
              />
            </div>

            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onCycleOrganization();
                    setGeneralNotice(t('settings.noticeOrgSwitched'));
                    setTimeout(() => setGeneralNotice(''), 2200);
                  }}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <div className="flex flex-col">
                    <span className="font-display text-[14px] font-semibold text-[var(--text-primary)]">
                      {t('settings.organization')}
                    </span>
                    <span className="text-[12px] text-[var(--accent-text)] font-medium">
                      {currentOrg.shortLabel}
                    </span>
                  </div>
                  <CaretRight size={18} className="text-[var(--text-outline)] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onReplayTutorial();
                    onClose();
                  }}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <span className="font-display text-[14px] text-[var(--text-primary)]">
                    {t('settings.replayGuide')}
                  </span>
                  <CaretRight size={18} className="text-[var(--text-outline)] shrink-0" />
                </button>

                {isInstructor ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSwitchRole?.();
                  }}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <span className="font-display text-[14px] text-[var(--text-primary)]">
                    {t('instructor.switchRole')}
                  </span>
                  <CaretRight size={18} className="text-[var(--text-outline)] shrink-0" />
                </button>
                ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClearEnrollments();
                    setGeneralNotice(t('settings.noticeResetDone'));
                    setTimeout(() => setGeneralNotice(''), 2200);
                  }}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                >
                  <span className="font-display text-[14px] text-[var(--text-primary)]">
                    {t('settings.resetEnrolled')}
                  </span>
                  <Trash size={18} className="text-[var(--text-outline)] shrink-0" />
                </button>
                )}

                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-[var(--danger-tint)]/40 transition-colors"
                >
                  <span className="font-display text-[14px] font-semibold text-[var(--danger)]">
                    {t('settings.signOut')}
                  </span>
                  <SignOut size={18} weight="bold" className="text-[var(--danger)] shrink-0" />
                </button>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Interactive Photo Cropper Modal */}
      {cropFile && (
        <div
          className="fixed inset-0 z-[70] max-w-[430px] mx-auto bg-[#283044]/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('settings.cropTitle')}
        >
          <div className="w-full rounded-3xl bg-[var(--bg-surface)] p-5 space-y-4 shadow-2xl">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('settings.cropTitle')}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {t('settings.cropDesc')}
              </p>
            </div>

            <div className="flex justify-center py-2">
              <div
                ref={cropFrameRef}
                className="relative aspect-square w-60 touch-none select-none overflow-hidden rounded-full bg-slate-800 ring-2 ring-[var(--accent-primary)]/40"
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
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {t('settings.cropZoom')}
              </span>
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
                className="w-full accent-[#1d4ed8]"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCropFile(null)}
                className="h-11 rounded-xl bg-[var(--bg-subtle)] font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={!cropDims}
                onClick={handleApplyCrop}
                className="h-11 rounded-xl bg-[var(--accent-primary)] font-display text-sm font-semibold text-white disabled:opacity-45"
              >
                {t('settings.cropApply')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
