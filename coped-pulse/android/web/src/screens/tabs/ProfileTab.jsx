import React, { useEffect, useState } from 'react';
import {
  ArrowsLeftRight,
  Certificate,
  ChalkboardTeacher,
  Eye,
  GearSix,
  CheckCircle,
  Copy,
  DownloadSimple,
  GraduationCap,
  SealCheck,
  ShareNetwork,
  SignIn,
  SignOut,
  UserCircle,
} from '@phosphor-icons/react';
import { UserAvatar } from '../../components/AppTopBar';
import { COURSES } from '../../data/curriculum';
import { isSchoolCourse } from '../../config/learningConfig';
import { useI18n } from '../../i18n/I18nContext';

function isSchoolCertRecord(cert) {
  if (!cert) return false;
  if (cert.certKind === 'school_completion') return true;
  const matchedCourse = COURSES.find((c) => c.id === cert.courseId);
  if (matchedCourse && isSchoolCourse(matchedCourse)) return true;
  return /kssr|kssm|tahun\s*[123]|tingkatan|matematik/i.test(
    `${cert.title || ''} ${cert.issuer || ''}`
  );
}

/** The certificate as { dataUrl, fileName }: the PNG that Android puts on one A4 page. */
function drawCertificate(cert, learnerName) {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');

  // Background & double-line official UUM Navy + Gold border
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#003087';
  ctx.lineWidth = 14;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  ctx.strokeStyle = '#c59b27';
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 68, canvas.width - 136, canvas.height - 136);

  // Top accent ribbon (UUM Navy + Gold underline)
  ctx.fillStyle = '#003087';
  ctx.fillRect(68, 68, canvas.width - 136, 12);
  ctx.fillStyle = '#c59b27';
  ctx.fillRect(68, 80, canvas.width - 136, 3);

  const isSchoolCert = isSchoolCertRecord(cert);

  // Header institution
  ctx.textAlign = 'center';
  ctx.fillStyle = '#003087';
  ctx.font = '700 32px sans-serif';
  ctx.fillText(
    isSchoolCert ? 'CoPED PULSE · PROGRAM MATEMATIK SEKOLAH' : 'UNIVERSITI UTARA MALAYSIA · CoPED PULSE',
    800,
    175
  );

  ctx.fillStyle = '#475569';
  ctx.font = '600 22px sans-serif';
  ctx.fillText(
    isSchoolCert ? 'SIJIL TAMAT KURSUS' : 'SIJIL PENYERTAAN & TAMAT KURSUS',
    800,
    222
  );

  // Divider (UUM Heritage Gold)
  ctx.fillStyle = '#c59b27';
  ctx.fillRect(680, 255, 240, 4);

  // Awarded to
  ctx.fillStyle = '#64748b';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('This certifies that', 800, 340);

  ctx.fillStyle = '#131b2e';
  ctx.font = '700 56px sans-serif';
  ctx.fillText(learnerName || 'CoPED PULSE Learner', 800, 420);

  ctx.fillStyle = '#64748b';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('has successfully completed all required modules and assessments for', 800, 495);

  // Wrap course title neatly up to 2 lines
  ctx.fillStyle = '#003087';
  ctx.font = '700 40px sans-serif';
  const words = String(cert.title || '').split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > 1220 && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  const displayLines = lines.slice(0, 2);
  displayLines.forEach((line, idx) => {
    ctx.fillText(line, 800, 575 + idx * 54);
  });

  // Metadata card box
  const boxY = 740;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(220, boxY, 1160, 150);
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(220, boxY, 1160, 150);

  const cols = [
    { label: 'ID SIJIL', value: cert.verifyCode || 'CP-LOCAL' },
    { label: 'TARIKH TAMAT', value: cert.completedAt || '' },
    { label: 'STATUS', value: cert.grade || 'Lulus' },
  ];
  cols.forEach((col, i) => {
    const cx = 413 + i * 387;
    ctx.fillStyle = '#64748b';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(col.label, cx, boxY + 55);
    ctx.fillStyle = i === 2 ? '#006948' : '#131b2e';
    ctx.font = '700 26px monospace';
    ctx.fillText(col.value, cx, boxY + 102);
  });

  // Footer (no "Verified Digital Credential" claim until web LMS verifies IDs)
  ctx.fillStyle = '#434655';
  ctx.font = '500 20px sans-serif';
  ctx.fillText(
    isSchoolCert
      ? 'Sijil Tamat Kursus · CoPED PULSE'
      : `${cert.issuer || 'Universiti Utara Malaysia · CoPED PULSE'} · ID Sijil Dijana Peranti`,
    800,
    990
  );

  const safeCode = String(cert.verifyCode || 'certificate').replace(/[^A-Za-z0-9_-]/g, '_');
  return { dataUrl: canvas.toDataURL('image/png'), fileName: `CoPED_PULSE_${safeCode}.pdf` };
}

export function ProfileTab({
  isAuthenticated = false,
  user = null,
  streak = 0,
  studyTime = '0 min',
  enrolledCount = 0,
  certificates = [],
  onOpenSignIn,
  onGoCatalog,
  onGoCourses,
  isInstructor = false,
  instructorStats = null,
  onOpenSettings,
  onPreviewAsLearner,
  onSwitchRole,
  onSignOut,
  previewCertCourseId = null,
  onPreviewCertShown,
}) {
  const { t, len } = useI18n();
  const [previewCert, setPreviewCert] = useState(null);

  // Opened from the "course completed" sheet: show that certificate straight away.
  useEffect(() => {
    if (!previewCertCourseId) return;
    const cert = (certificates || []).find((c) => c.courseId === previewCertCourseId);
    if (cert) setPreviewCert(cert);
    onPreviewCertShown?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewCertCourseId, certificates]);
  const [toast, setToast] = useState(null); // { msg, failed }

  const showToast = (msg, failed = false) => {
    setToast({ msg, failed });
    setTimeout(() => setToast(null), 2500);
  };

  const handleShare = async (cert) => {
    if (typeof window.CopedNative?.shareCertificatePdf === 'function') {
      let shared = false;
      try {
        const { dataUrl, fileName } = drawCertificate(cert, user?.name);
        shared = window.CopedNative.shareCertificatePdf(dataUrl, fileName);
      } catch {
        // falls through to the message below
      }
      if (!shared) showToast(t('profile.toastPdfFailed'), true);
      return;
    }
    const shareText = `${cert.title} (${cert.issuer}) · ID: ${cert.verifyCode}`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: cert.title, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showToast(t('profile.toastCopied'));
      } else {
        showToast(t('profile.toastIdCopied', { code: cert.verifyCode }));
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showToast(t('profile.toastIdCopied', { code: cert.verifyCode }));
      }
    }
  };

  const handleDownloadCertificate = (cert) => {
    try {
      const { dataUrl, fileName } = drawCertificate(cert, user?.name);
      if (typeof window.CopedNative?.saveCertificatePdf === 'function') {
        if (!window.CopedNative.saveCertificatePdf(dataUrl, fileName)) {
          showToast(t('profile.toastPdfFailed'), true);
          return;
        }
      } else {
        // shortcut: outside the APK (browser dev only) the certificate still downloads as PNG; add a PDF builder if the web build ships.
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = fileName.replace(/\.pdf$/, '.png');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      showToast(t('profile.toastPdf'));
      setTimeout(() => setPreviewCert(null), 900);
    } catch {
      showToast(t('profile.toastPdfFailed'), true);
    }
  };

  return (
    <div
      className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]"
      style={{
        paddingTop: 'calc(4.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex flex-col w-full space-y-5">
        {!isAuthenticated ? (
          /* Guest Profile */
          <>
            <section className="w-full bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <UserCircle size={32} weight="duotone" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-display text-[17px] font-bold text-[var(--text-primary)] truncate">
                    {t('profile.guestTitle')}
                  </h1>
                  <p className="text-[12.5px] text-[var(--text-secondary)] leading-snug mt-0.5">
                    {t('profile.guestDesc')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenSignIn}
                className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <SignIn size={17} weight="bold" aria-hidden="true" />
                <span>{t('myCourses.signInCta')}</span>
              </button>
            </section>

            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 p-6 text-center space-y-3 card-elevated">
              <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] flex items-center justify-center">
                <Certificate size={24} weight="duotone" aria-hidden="true" />
              </div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t('profile.guestCredsTitle')}
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {t('profile.guestCredsDesc')}
              </p>
              <button
                type="button"
                onClick={onGoCatalog}
                className="pressable h-10 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-xs font-semibold"
              >
                {t('myCourses.browseCatalog')}
              </button>
            </section>
          </>
        ) : (
          /* Signed-In Profile (Matches code_apk_21.md) */
          <>
            {/* Clean Profile Identity Card (Settings entry moved to top-right avatar) */}
            <section className="w-full bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex items-center gap-3.5">
              <UserAvatar user={user} isAuthenticated={true} size="lg" />
              <div className="min-w-0 flex flex-col">
                <h1 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)] truncate">
                  {user.name}
                </h1>
                <p className="text-[13px] text-[var(--text-secondary)] truncate">
                  {user.email}
                </p>
                {isInstructor && (
                  <span
                    data-testid="instructor-role-badge"
                    className="mt-1.5 self-start inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[11.5px] font-display font-semibold"
                  >
                    <ChalkboardTeacher size={13} weight="bold" aria-hidden="true" />
                    {t('instructor.roleBadge')}
                  </span>
                )}
              </div>
            </section>

            {isInstructor ? (
              <>
                {instructorStats && (
                  <section aria-label={t('instructor.kpiAria')} className="w-full grid grid-cols-3 gap-3 tabular-nums">
                    {[
                      { value: instructorStats.published, label: t('instructor.kpiPublished') },
                      { value: instructorStats.uniqueLearners, label: t('instructor.kpiLearners') },
                      {
                        value: instructorStats.ratingCount ? instructorStats.avgRating.toFixed(1) : '–',
                        label: t('instructor.kpiRating'),
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-[var(--bg-surface)] rounded-2xl p-3.5 flex flex-col items-center text-center card-elevated border border-[var(--border-hairline)]/60"
                      >
                        <span className="font-display text-[17px] font-bold text-[var(--text-primary)]">{stat.value}</span>
                        <span className="text-[12px] text-[var(--text-secondary)] leading-tight">{stat.label}</span>
                      </div>
                    ))}
                  </section>
                )}

                <section className="flex flex-col gap-2.5">
                  {[
                    { id: 'settings', Icon: GearSix, label: t('instructor.profileSettings'), onClick: onOpenSettings },
                    { id: 'preview', Icon: Eye, label: t('instructor.previewLearner'), onClick: onPreviewAsLearner },
                    { id: 'switch', Icon: ArrowsLeftRight, label: t('instructor.switchRole'), onClick: onSwitchRole },
                  ].map(({ id, Icon, label, onClick }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={onClick}
                      className="pressable w-full h-12 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 card-elevated flex items-center gap-3 text-left"
                    >
                      <Icon size={19} weight="duotone" className="text-[var(--accent-text)]" aria-hidden="true" />
                      <span className="font-display text-[14px] font-semibold text-[var(--text-primary)]">{label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="pressable w-full h-12 px-4 rounded-xl bg-[var(--danger-tint)] text-[var(--danger)] flex items-center justify-center gap-2 font-display text-[14px] font-semibold"
                  >
                    <SignOut size={18} weight="bold" aria-hidden="true" />
                    <span>{t('settings.signOut')}</span>
                  </button>
                </section>
              </>
            ) : (
            <>

            {/* Clean 3-Stat Row */}
            <section
              aria-label="Learning statistics"
              className="w-full grid grid-cols-3 gap-3 tabular-nums"
            >
              <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 flex flex-col items-center text-center card-elevated border border-[var(--border-hairline)]/60">
                <span className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                  {t(streak === 1 ? 'common.daySingle' : 'common.days', { count: streak })}
                </span>
                <span className="text-[12.5px] text-[var(--text-secondary)]">
                  {t('profile.statStreak')}
                </span>
              </div>
              <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 flex flex-col items-center text-center card-elevated border border-[var(--border-hairline)]/60">
                <span className="font-display text-[17px] font-bold text-[var(--accent-text)]">
                  {certificates.length}
                </span>
                <span className="text-[12.5px] text-[var(--text-secondary)]">
                  {t('profile.statCerts')}
                </span>
              </div>
              <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 flex flex-col items-center text-center card-elevated border border-[var(--border-hairline)]/60">
                <span className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                  {len(studyTime)}
                </span>
                <span className="text-[12.5px] text-[var(--text-secondary)]">
                  {t('profile.statHours')}
                </span>
              </div>
            </section>

            {/* Official Certificates Section */}
            <section className="flex flex-col gap-3">
              <h2 className="font-display text-[18px] leading-6 font-bold text-[var(--text-primary)]">
                {t('profile.certsHeading', { count: certificates.length })}
              </h2>

              {certificates.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 p-6 text-center space-y-3 card-elevated">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center">
                    <Certificate size={24} weight="duotone" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                    {t('profile.emptyCertsTitle')}
                  </h3>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {t('profile.emptyCertsDesc')}
                  </p>
                  <button
                    type="button"
                    onClick={enrolledCount > 0 ? onGoCourses : onGoCatalog}
                    className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] text-white font-display text-sm font-semibold"
                  >
                    {t('profile.startLearning')}
                  </button>
                </div>
              ) : (
                certificates.map((cert) => {
                  const schoolCert = isSchoolCertRecord(cert);
                  return (
                  <article
                    key={cert.id}
                    data-testid="profile-cert-card"
                    data-cert-kind={schoolCert ? 'school' : 'professional'}
                    className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="self-start px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[10.5px] font-display font-bold">
                        {t(schoolCert ? 'cert.schoolTitle' : 'cert.uumTitle')}
                      </span>
                      <h3 className="font-display text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
                        {cert.title}
                      </h3>
                      <p className="text-[13px] text-[var(--text-secondary)]">
                        {t('profile.completedOn', { date: cert.completedAt })} ·{' '}
                        <span className="text-[var(--success)] font-medium">{cert.grade}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewCert(cert)}
                        className="pressable flex-1 h-10 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13px] font-medium flex items-center justify-center gap-1.5"
                      >
                        <SealCheck size={17} weight="fill" aria-hidden="true" />
                        <span>{t('profile.viewCert')}</span>
                      </button>
                      <button
                        type="button"
                        data-action="share-certificate"
                        onClick={() => handleShare(cert)}
                        className="pressable h-10 px-3.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-[var(--text-primary)] font-display text-[13px] font-medium flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <ShareNetwork size={17} weight="bold" aria-hidden="true" />
                        <span>{t('profile.sharePdf')}</span>
                      </button>
                    </div>
                  </article>
                  );
                })
              )}
            </section>
            </>
            )}
          </>
        )}
      </div>

      {/* Interactive Certificate Viewer Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 max-w-[430px] mx-auto bg-[#283044]/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('profile.certModalBadge')}
          onClick={() => setPreviewCert(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] p-6 shadow-2xl flex flex-col items-center text-center space-y-4 animate-card-rise"
          >
            <div className="w-12 h-12 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--accent-text)]">
              <GraduationCap size={26} weight="fill" aria-hidden="true" />
            </div>

            <div>
              <span
                data-testid="cert-modal-kind-label"
                className="text-[11px] text-[var(--accent-text)] uppercase font-display font-bold tracking-wider"
              >
                {t(isSchoolCertRecord(previewCert) ? 'cert.schoolTitle' : 'cert.uumTitle')}
              </span>
              <h4 className="font-display text-[17px] font-bold text-[var(--text-primary)] mt-1 leading-snug">
                {previewCert.title}
              </h4>
              <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                {user?.name}
              </p>
            </div>

            <div className="w-full bg-[var(--bg-subtle)] rounded-xl p-3.5 flex flex-col space-y-2 text-[13px] text-left">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t('profile.certId')}</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {previewCert.verifyCode}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t('profile.certDate')}</span>
                <span className="text-[var(--text-primary)]">{previewCert.completedAt}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-secondary)]">{t('profile.certGrade')}</span>
                <span className="text-[var(--success)] font-semibold">{previewCert.grade}</span>
              </div>
            </div>

            <div className="w-full flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadCertificate(previewCert)}
                className="pressable h-11 w-full rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-medium flex items-center justify-center gap-1.5"
              >
                <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                <span>{t('profile.downloadPdf')}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(previewCert.verifyCode);
                    showToast(t('profile.toastIdCopied', { code: previewCert.verifyCode }));
                  }}
                  className="pressable h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium flex items-center justify-center gap-1.5"
                >
                  <Copy size={15} weight="bold" aria-hidden="true" />
                  <span>{t('profile.copyId')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewCert(null)}
                  className="pressable h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium flex items-center justify-center"
                >
                  {t('common.close')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[var(--inverse-surface)] text-[var(--inverse-on-surface)] text-[13px] px-4 py-2 rounded-full shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          {!toast.failed && <CheckCircle size={17} weight="fill" className="text-[#68dba9]" aria-hidden="true" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
