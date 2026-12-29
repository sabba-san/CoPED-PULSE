import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  CaretDown,
  CheckCircle,
  Lock,
  PlayCircle,
  SealCheck,
  Star,
  TerminalWindow,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CheckoutScreen } from '../components/CheckoutScreen';
import { AnnouncementsBanner } from '../components/AnnouncementsBanner';
import { CourseForumsPanel } from '../components/CourseForumsPanel';
import { CourseQnaPanel } from '../components/CourseQnaPanel';
import { getAnnouncementsForum } from '../data/forumStore';
import { clearGuestCapmLabs } from '../data/capmLabStore';
import { hasGuestProgress, resetGuestCourse } from '../data/journeyStore';
import { readReplies } from '../data/instructorData';
import { formatShortDate } from './instructor/instructorUi';
import { getPlanarTokens } from '../components/PlanarCourseCard';
import { canOpenModule, getCourseLevel, isComingSoon, trialModuleCount } from '../config/learningConfig';
import { PATHWAY_ROLES, localizeRole } from '../data/curriculum';
import { useI18n } from '../i18n/I18nContext';
import { getCourseRatingStats } from './tabs/DiscoverTab';
import { KidsConceptCourseHome } from '../components/KidsMascotBanner';


export function CourseIntroductionScreen({
  course,
  isAuthenticated = false,
  isEnrolled = false,
  hasFullAccess = isEnrolled,
  isSaved = false,
  progressPct = 0,
  completedNodeIds = [],
  userRating,
  initialOpenEnrollConfirm = false,
  onConsumeInitialEnrollConfirm,
  onRegisterBackHandler,
  onBack,
  onToggleSave,
  onEnroll,
  onEnterCourse,
  onOpenModule,
  onOpenModuleAtStage,
  onSubmitRating,
  user = null,
  onRequireSignIn,
}) {
  const { t, lang, len } = useI18n();
  const [activeSection, setActiveSection] = useState('about');
  const [courseInfoOpen, setCourseInfoOpen] = useState(false);
  const [expandedModuleIdx, setExpandedModuleIdx] = useState(0);
  const [showEnrollConfirm, setShowEnrollConfirm] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [confirmStartOver, setConfirmStartOver] = useState(false);
  const [inlineRating, setInlineRating] = useState(userRating?.rating || 0);
  const [inlineReview, setInlineReview] = useState(userRating?.review || '');
  const [reviewSavedNotice, setReviewSavedNotice] = useState(false);
  const [forumStartId, setForumStartId] = useState(null);

  const touchStartRef = useRef(null);

  useEffect(() => {
    if (initialOpenEnrollConfirm && isAuthenticated && !isEnrolled && course) {
      const commercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
      if (commercial) {
        setShowEnrollConfirm(true);
      }
      onConsumeInitialEnrollConfirm?.();
    }
  }, [initialOpenEnrollConfirm, isAuthenticated, isEnrolled, course, onConsumeInitialEnrollConfirm]);

  useEffect(() => {
    if (!onRegisterBackHandler) return undefined;
    const handler = () => {
      if (isCheckoutOpen) {
        setIsCheckoutOpen(false);
        return true;
      }
      if (courseInfoOpen) {
        setCourseInfoOpen(false);
        return true;
      }
      return false;
    };
    onRegisterBackHandler(handler);
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, isCheckoutOpen, courseInfoOpen]);

  const relatedPathways = useMemo(() => {
    if (!course) return [];
    const matches = PATHWAY_ROLES.filter((r) => r.courseIds.includes(course.id));
    return (matches.length > 0 ? matches.slice(0, 3) : PATHWAY_ROLES.slice(0, 2)).map((r) => localizeRole(r, lang));
  }, [course, lang]);

  if (!course) return null;

  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;
  const stats = getCourseRatingStats(course, userRating);
  const reviewReplies = readReplies();
  // Same thread ids as buildFeedbackThreads, so instructor replies line up with their review
  const replyThreadId = (rev) =>
    `rev-${course.id}-${rev.isMine ? 'device' : (course.baseReviews || []).indexOf(rev)}`;
  const tok = getPlanarTokens(course.colorKey);
  const modules = course.syllabusModules || [];
  const totalLessons = modules.reduce((acc, m) => acc + (m.lessonsCount || m.lessons?.length || 1), 0);

  const instructorInitials = (course.instructor || 'UUM')
    .replace(/^(Dr\.|Prof\.|Madya|Ir\.|Ts\.)\s*/gi, '')
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches?.[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const order = tabItems.map((tab) => tab.id);
    const idx = order.indexOf(activeSection);
    if (dx < 0 && idx < order.length - 1) {
      setActiveSection(order[idx + 1]);
    } else if (dx > 0 && idx > 0) {
      setActiveSection(order[idx - 1]);
    }
  };

  const learnerViewer = { name: user?.name || 'CoPED learner', email: user?.email || '', role: 'learner' };
  const openAnnouncements = () => {
    setForumStartId(getAnnouncementsForum(course.id)?.id || null);
    setActiveSection('forum');
  };

  const handleEnrollButtonClick = () => {
    if (!isAuthenticated) {
      onEnroll(course.id);
      return;
    }
    if (isCommercial) {
      setShowEnrollConfirm(true);
    } else {
      onEnroll(course.id);
    }
  };

  const handleInlineReviewSubmit = (e) => {
    e.preventDefault();
    if (inlineRating < 1) return;
    onSubmitRating(course.id, { rating: inlineRating, review: inlineReview.trim() });
    setReviewSavedNotice(true);
    setTimeout(() => setReviewSavedNotice(false), 2400);
  };

  const primaryCtaLabel = isEnrolled
    ? progressPct >= 100
      ? t('detail.reviewCta')
      : progressPct > 0
      ? t('detail.resumeCta')
      : t('detail.beginCta')
    : t('detail.enrollCta');

  const courseLevel = getCourseLevel(course); // 'kids' | 'teen' | 'professional'
  const isKidsCourse = courseLevel === 'kids' || courseLevel === 'teen';
  const hideQnaAndForum = courseLevel === 'kids';
  const isClosed = isComingSoon(course.id) && !isEnrolled;
  const showAccreditation = course.id !== 'web-16'; // CAPM: UUM Senate & MQA accreditation is not confirmed.

  const tabItems = [
    { id: 'about', label: t('detail.tabAbout') },
    { id: 'outcomes', label: t('detail.tabOutcomes') },
    ...(!isKidsCourse ? [{ id: 'modules', label: t('detail.tabModules') }] : []),
    { id: 'reviews', label: t('detail.tabReviews') },
    ...(!hideQnaAndForum ? [{ id: 'qna', label: t('detail.tabQna') }] : []),
    ...(!hideQnaAndForum && isEnrolled ? [{ id: 'forum', label: t('detail.tabForum') }] : []),
  ];

  const firstUnfinishedIdx = useMemo(() => {
    const doneSet = new Set(completedNodeIds || []);
    const idx = modules.findIndex((m) => !doneSet.has(m.id));
    return idx >= 0 ? idx : 0;
  }, [modules, completedNodeIds]);

  const trialCount = trialModuleCount(course);
  const trialDone = modules.slice(0, trialCount).filter((m) => completedNodeIds.includes(m.id)).length;
  const trialCard = !hasFullAccess && trialCount > 0 && (
    <section
      data-testid="trial-card"
      className="rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] p-4 flex flex-col gap-3"
    >
      <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">
        {t('trial.title', { count: trialCount, total: modules.length })}
      </h3>
      <ul className="flex flex-col gap-2 text-[13px] leading-snug text-[var(--text-primary)]">
        <li className="flex gap-2">
          <CheckCircle size={17} weight="fill" className="text-[var(--success)] shrink-0" aria-hidden="true" />
          {t('trial.open')}
          {!isAuthenticated && ` ${t('trial.noAccount')}`}
        </li>
        <li className="flex gap-2">
          <Lock size={17} weight="fill" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
          {isClosed
            ? t('trial.soon')
            : t(isCommercial ? 'trial.enrollPaid' : 'trial.enrollFree', { price: course.price, total: modules.length })}
        </li>
        {!isClosed && (
          <li className="flex gap-2">
            <SealCheck size={17} weight="fill" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
            {t('trial.kept')}
          </li>
        )}
      </ul>
      {trialDone < trialCount && (
        <button
          type="button"
          data-testid="start-trial"
          onClick={() => onOpenModule?.(course, firstUnfinishedIdx)}
          className="pressable h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-primary)] text-[var(--accent-text)] font-display text-[14px] font-semibold"
        >
          {t(trialDone > 0 ? 'trial.resume' : 'trial.start')}
        </button>
      )}
      {!isAuthenticated && hasGuestProgress(course.id) && (
        <button
          type="button"
          data-testid="trial-start-over"
          onClick={() => setConfirmStartOver(true)}
          className="pressable h-11 rounded-xl text-[var(--text-secondary)] font-display text-[13px] font-semibold"
        >
          {t('trial.startOver')}
        </button>
      )}
    </section>
  );

  return (
    <div
      className={`fixed inset-0 z-40 max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden ${
        isKidsCourse ? 'theme-kids' : ''
      }`}
    >
      {/* Minimal Contextual Top Bar */}
      <header
        className="sticky top-0 z-30 bar-translucent border-b border-[var(--border-hairline)]/60 shrink-0"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-16 px-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label={t('common.back')}
            className="pressable w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
          >
            <ArrowLeft size={19} weight="bold" aria-hidden="true" />
          </button>

          <h1 className="font-display text-[17px] font-bold text-[var(--text-primary)] truncate">
            {t('detail.topTitle')}
          </h1>

          <button
            type="button"
            onClick={() => onToggleSave?.(course.id)}
            aria-label={isSaved ? t('detail.bookmarkRemove') : t('detail.bookmarkAdd')}
            aria-pressed={isSaved}
            className={`pressable w-11 h-11 rounded-xl flex items-center justify-center transition-colors shrink-0 ${
              isSaved
                ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]'
            }`}
          >
            <BookmarkSimple size={20} weight={isSaved ? 'fill' : 'regular'} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div
        className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 pt-4 space-y-5"
        style={{ paddingBottom: 'calc(6.5rem + env(safe-area-inset-bottom, 0px))' }}
        onTouchStart={!isKidsCourse ? handleTouchStart : undefined}
        onTouchEnd={!isKidsCourse ? handleTouchEnd : undefined}
      >
        {trialCard}
        {isKidsCourse ? (
          <KidsConceptCourseHome
            course={course}
            lang={lang}
            completedNodeIds={completedNodeIds}
            hasFullAccess={hasFullAccess}
            onSelectModule={(modIdx) => onOpenModule?.(course, modIdx)}
            onOpenCourseInfo={() => {
              setActiveSection('about');
              setCourseInfoOpen(true);
            }}
          />
        ) : (
        <>
        {/* Executive UUM Hero (Professional courses unchanged) */}
        <section className="flex flex-col gap-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-display font-semibold"
                style={{ backgroundColor: tok.pillBg, color: tok.text }}
              >
                {course.topic || course.badgeCode}
              </span>
              {isEnrolled && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--success-tint)] text-[var(--success-text)] text-[11px] font-display font-semibold">
                  {t('common.enrolled')}
                </span>
              )}
            </div>

            {stats.count > 0 && (
              <div className="flex items-center gap-1 text-[13px] font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
                <Star size={15} weight="fill" className="text-[var(--uum-gold)]" aria-hidden="true" />
                <span>{stats.average.toFixed(1)}</span>
                <span className="text-[var(--text-secondary)] font-normal">({stats.count})</span>
              </div>
            )}
          </div>

          <h2 className="font-display text-[21px] leading-7 font-bold tracking-tight text-[var(--text-primary)]">
            {course.title}
          </h2>

          <div className="flex items-center gap-2">
            <span
              className="w-6 h-6 rounded-full font-display text-[10px] font-bold flex items-center justify-center shrink-0"
              style={{ backgroundColor: tok.pillBg, color: tok.text }}
              aria-hidden="true"
            >
              {instructorInitials}
            </span>
            <span className="text-[13px] text-[var(--text-secondary)] truncate">
              {course.instructor} · {len(course.duration)}
            </span>
          </div>
        </section>

        {/* Clean 5-Tab Bar */}
        <nav
          aria-label={t('detail.topTitle')}
          className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl sticky top-2 z-20"
        >
          {tabItems.map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-selected={active}
                onClick={() => {
                  if (tab.id === 'forum') setForumStartId(null);
                  setActiveSection(tab.id);
                }}
                className={`flex-1 min-w-0 px-0.5 truncate py-2 rounded-lg text-[12px] font-display text-center transition-colors ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                    : 'text-[var(--text-muted)] font-medium hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: ABOUT */}
        {activeSection === 'about' && (
          <div className="flex flex-col gap-4 animate-card-rise">
            {isEnrolled && <AnnouncementsBanner courseId={course.id} onViewAll={openAnnouncements} />}
            <section className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-2">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.aboutHeading')}
              </h3>
              <p className="text-[13.5px] text-[var(--text-secondary)] leading-relaxed">
                {course.shortDesc}
              </p>
            </section>

            <section className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-3">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.whatYouLearn')}
              </h3>
              <ul className="space-y-2.5">
                {(course.outcomes || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle
                      size={18}
                      weight="fill"
                      className="text-[var(--success)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="text-[13.5px] text-[var(--text-primary)] leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Details Grid */}
            <section className="grid grid-cols-2 gap-3">
              <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5">
                <span className="text-[12px] text-[var(--text-secondary)]">
                  {t('detail.passingStandard')}
                </span>
                <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                  {t('detail.passingValue')}
                </span>
              </div>
              <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5">
                <span className="text-[12px] text-[var(--text-secondary)]">
                  {t('detail.curriculum')}
                </span>
                <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                  {t(modules.length === 1 ? 'common.moduleSingle' : 'common.modules', { count: modules.length })} · {len(course.duration)}
                </span>
              </div>
              <div className={`bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5 ${showAccreditation ? '' : 'col-span-2'}`}>
                <span className="text-[12px] text-[var(--text-secondary)]">
                  {t('detail.certificate')}
                </span>
                <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                  {t('detail.certificateValue')}
                </span>
              </div>
              {showAccreditation && (
                <div className="bg-[var(--bg-surface)] rounded-2xl p-3.5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-0.5">
                  <span className="text-[12px] text-[var(--text-secondary)]">
                    {t('detail.accreditation')}
                  </span>
                  <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                    {t('detail.accreditationValue')}
                  </span>
                </div>
              )}
            </section>

            {/* Instructor Card */}
            <section className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-full font-display text-sm font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: tok.pillBg, color: tok.text }}
                aria-hidden="true"
              >
                {instructorInitials}
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="font-display text-[15px] font-semibold text-[var(--text-primary)] truncate">
                  {course.instructor}
                </h4>
                <p className="text-[13px] text-[var(--text-secondary)] truncate">
                  {t('detail.instructorRole', { institution: course.institution })}
                </p>
              </div>
            </section>

            {/* Before you enroll */}
            <section className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-1.5">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.beforeEnroll')}
              </h3>
              <p className="text-[13px] text-[var(--text-secondary)]">· {t('detail.prereq1')}</p>
              <p className="text-[13px] text-[var(--text-secondary)]">· {t('detail.prereq2')}</p>
            </section>
          </div>
        )}

        {/* TAB 2: OUTCOMES */}
        {activeSection === 'outcomes' && (
          <div className="flex flex-col gap-5 animate-card-rise">
            <section className="flex flex-col gap-3">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.outcomesHeading')}
              </h3>

              {modules.map((mod, idx) => (
                <article
                  key={mod.id}
                  className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center text-[12px] font-display font-bold shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h4 className="font-display text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
                      {mod.title}
                    </h4>
                  </div>
                  <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                    {mod.desc}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-0.5 bg-[var(--bg-subtle)] rounded-full text-[11px] text-[var(--text-secondary)] font-medium">
                      {course.topic}
                    </span>
                    <span className="px-2.5 py-0.5 bg-[var(--bg-subtle)] rounded-full text-[11px] text-[var(--text-secondary)] font-medium">
                      {mod.duration}
                    </span>
                  </div>
                </article>
              ))}
            </section>

            {/* Career Pathways */}
            <section className="flex flex-col gap-3">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.careerPathways')}
              </h3>
              <div className="bg-[var(--bg-surface)] rounded-2xl card-elevated border border-[var(--border-hairline)]/60 divide-y divide-[var(--border-hairline)]/70 overflow-hidden">
                {relatedPathways.map((role) => (
                  <div key={role.id} className="p-3.5 flex flex-col gap-0.5">
                    <span className="text-[13.5px] font-display font-semibold text-[var(--text-primary)]">
                      {role.title}
                    </span>
                    <span className="text-[12px] text-[var(--text-secondary)]">
                      {role.credentialLabel} · {len(role.durationLabel)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Accreditation Note */}
            {showAccreditation && (
              <div className="bg-[var(--bg-subtle)] rounded-2xl p-4 flex items-center gap-3">
                <SealCheck size={22} weight="fill" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-[13px] font-display font-semibold text-[var(--text-primary)]">
                    {t('detail.accreditationNoteTitle')}
                  </span>
                  <span className="text-[12px] text-[var(--text-secondary)]">
                    {t('detail.accreditationNoteSub')}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MODULES */}
        {activeSection === 'modules' && (
          <div className="flex flex-col gap-3 animate-card-rise">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-[17px] font-bold text-[var(--text-primary)]">
                {t('detail.modulesHeading')}
              </h3>
              <span className="text-[12.5px] text-[var(--text-secondary)] tabular-nums">
                {t(modules.length === 1 ? 'common.moduleSingle' : 'common.modules', { count: modules.length })} ·{' '}
                {t('common.lessons', { count: totalLessons })}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {modules.map((mod, idx) => {
                const expanded = expandedModuleIdx === idx;
                const modLessons = mod.lessons || [];

                return (
                  <div
                    key={mod.id}
                    className="bg-[var(--bg-surface)] rounded-2xl card-elevated border border-[var(--border-hairline)]/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setExpandedModuleIdx(expanded ? -1 : idx)}
                      className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-[var(--bg-subtle)]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center font-display font-bold text-[13px] shrink-0">
                          {idx + 1}
                        </span>
                        <div className="flex flex-col min-w-0">
                          <span className="font-display text-[14px] text-[var(--text-primary)] font-semibold truncate">
                            {mod.title}
                          </span>
                          <span className="text-[12px] text-[var(--text-secondary)]">
                            {t('common.lessons', { count: modLessons.length || 1 })} · {mod.duration}
                          </span>
                        </div>
                      </div>
                      {!canOpenModule(course, idx, hasFullAccess) && (
                        <Lock size={16} weight="fill" className="ml-auto text-[var(--text-muted)] shrink-0" aria-label={t('trial.locked')} />
                      )}
                      <CaretDown
                        size={18}
                        weight="bold"
                        className={`text-[var(--text-outline)] shrink-0 transition-transform duration-200 ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {expanded && (
                      <div className="px-4 pb-4 space-y-2">
                        {mod.desc && <p className="text-xs text-[var(--text-secondary)] pb-1">{mod.desc}</p>}
                        {modLessons.map((les) => {
                          const isVideo = les.contentType === 'video';
                          return (
                            <button
                              key={les.id}
                              type="button"
                              onClick={() => onOpenModule?.(course, idx)}
                              className="pressable w-full flex items-center justify-between p-2.5 rounded-xl gap-2 bg-[var(--bg-subtle)] hover:bg-[var(--bg-container)] text-left"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {isVideo ? (
                                  <PlayCircle size={17} weight="duotone" className="text-[var(--accent-text)] shrink-0" />
                                ) : (
                                  <TerminalWindow size={17} weight="duotone" className="text-[var(--accent-text)] shrink-0" />
                                )}
                                <span className="text-[13px] text-[var(--text-primary)] font-medium truncate">
                                  {les.title}
                                </span>
                              </div>
                              <span className="text-[12px] text-[var(--text-secondary)] shrink-0 tabular-nums">
                                {les.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: REVIEWS */}
        {activeSection === 'reviews' && (
          <div className="flex flex-col gap-4 animate-card-rise">
            {/* Rating Summary Card */}
            <div className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex items-center gap-5">
              <div className="text-center shrink-0">
                <p className="font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                  {stats.count > 0 ? stats.average.toFixed(1) : '-'}
                </p>
                <div className="flex items-center justify-center gap-0.5 mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      weight={s <= Math.round(stats.average) ? 'fill' : 'regular'}
                      className={
                        s <= Math.round(stats.average)
                          ? 'text-[var(--uum-gold)]'
                          : 'text-[var(--border-strong)]'
                      }
                    />
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  {t(stats.count === 1 ? 'detail.reviewSingle' : 'detail.reviewsCount', {
                    count: stats.count,
                  })}
                </p>
              </div>

              <div className="flex-1 space-y-1.5">
                {[5, 4, 3, 2, 1].map((starNum) => {
                  const c = stats.reviews.filter((r) => Math.round(r.rating) === starNum).length;
                  const w = stats.count ? (c / stats.count) * 100 : 0;
                  return (
                    <div key={starNum} className="flex items-center gap-2 text-[11px] tabular-nums">
                      <span className="w-6 text-[var(--text-secondary)] font-display">{starNum}★</span>
                      <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent-primary)]"
                          style={{ width: `${w}%` }}
                        />
                      </div>
                      <span className="w-4 text-right text-[var(--text-muted)]">{c}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Inline Review Form */}
            {isEnrolled ? (
              <form
                onSubmit={handleInlineReviewSubmit}
                className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-3"
              >
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {userRating ? t('detail.updateReview') : t('detail.shareExperience')}
                </h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setInlineRating(s)}
                      aria-label={`${s}★`}
                      className="p-1"
                    >
                      <Star
                        size={24}
                        weight={inlineRating >= s ? 'fill' : 'regular'}
                        className={
                          inlineRating >= s ? 'text-[var(--uum-gold)]' : 'text-[var(--border-strong)]'
                        }
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={inlineReview}
                  onChange={(e) => setInlineReview(e.target.value)}
                  placeholder={t('detail.reviewPlaceholder')}
                  className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-3 py-2 text-base text-[var(--text-primary)] placeholder:text-[var(--text-outline)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                {reviewSavedNotice && (
                  <p className="text-xs font-semibold text-[var(--success-text)]">
                    {t('detail.reviewSaved')}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={inlineRating < 1}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold disabled:opacity-45"
                >
                  {userRating ? t('detail.updateReview') : t('detail.submitReview')}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 p-4 text-[13px] text-[var(--text-secondary)] card-elevated">
                {t('detail.enrollToReview')}
              </div>
            )}

            {/* Reviews List */}
            <div className="space-y-3">
              {stats.reviews.map((rev, idx) => (
                <article
                  key={`${rev.author}-${idx}`}
                  className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[13px] font-semibold text-[var(--text-primary)]">
                      {rev.author}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        weight={s <= rev.rating ? 'fill' : 'regular'}
                        className={
                          s <= rev.rating ? 'text-[var(--uum-gold)]' : 'text-[var(--border-strong)]'
                        }
                      />
                    ))}
                  </div>
                  {rev.review && (
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                      {rev.review}
                    </p>
                  )}
                  {(reviewReplies[replyThreadId(rev)] || []).map((reply) => (
                    <div
                      key={reply.id}
                      className="ml-[18px] mt-2 rounded-xl bg-[var(--accent-tint)] border-l-[3px] border-[var(--accent-primary)] p-3 space-y-1"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-[var(--uum-gold-tint)] border border-[var(--uum-gold-border)] text-[var(--uum-gold-text)] text-[10.5px] font-display font-semibold">
                          {t('instructor.roleBadge')}
                        </span>
                        <span className="font-display text-[12.5px] font-semibold text-[var(--text-primary)]">{reply.author}</span>
                        <span className="text-[11px] text-[var(--text-muted)]">{formatShortDate(reply.at, lang)}</span>
                      </div>
                      <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{reply.text}</p>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Q&A (shared with Instructor) */}
        {activeSection === 'qna' && (
          <CourseQnaPanel
            course={course}
            user={user}
            isAuthenticated={isAuthenticated}
            onRequireSignIn={onRequireSignIn}
          />
        )}

        {/* TAB 6: Discussions (enrolled learners only) */}
        {activeSection === 'forum' && isEnrolled && !hideQnaAndForum && (
          <div className="animate-card-rise">
            <CourseForumsPanel
              course={course}
              viewer={learnerViewer}
              initialForumId={forumStartId}
              onExit={() => setForumStartId(null)}
            />
          </div>
        )}
        </>
        )}
      </div>

      {/* School Mode "Maklumat kursus" Sheet (About, Outcomes, Reviews; Q&A & Forum hidden for kids) */}
      {isKidsCourse && (
        <BottomSheet
          open={courseInfoOpen}
          onClose={() => setCourseInfoOpen(false)}
          title={lang === 'ms' ? 'Maklumat kursus' : 'Course info'}
        >
          <div className="max-h-[70dvh] overflow-y-auto scroll-contain no-scrollbar space-y-4 pb-2" data-testid="school-course-info-sheet">
            <nav
              aria-label="Course info tabs"
              className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-xl"
            >
              {tabItems.map((tab) => {
                const active = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`info-tab-${tab.id}`}
                    aria-selected={active}
                    onClick={() => {
                      if (tab.id === 'forum') setForumStartId(null);
                      setActiveSection(tab.id);
                    }}
                    className={`flex-1 min-w-0 px-1 truncate py-2 rounded-lg text-[12px] font-display text-center transition-colors ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-text)] font-semibold card-elevated'
                        : 'text-[var(--text-muted)] font-medium'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {activeSection === 'about' && (
              <div className="space-y-3 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                <p>{course.shortDesc}</p>
                <p className="text-[12px] font-medium text-[var(--text-primary)]">
                  {course.instructor} · {course.institution} · {len(course.duration)}
                </p>
              </div>
            )}

            {activeSection === 'outcomes' && (
              <ul className="space-y-2">
                {(course.outcomes || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[13px] text-[var(--text-primary)]">
                    <CheckCircle size={17} weight="fill" className="text-[var(--success)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeSection === 'reviews' && (
              <div className="space-y-3">
                {stats.reviews.length === 0 ? (
                  <p className="text-[13px] text-[var(--text-secondary)] text-center py-4">
                    {lang === 'ms' ? 'Belum ada ulasan lagi.' : 'No reviews yet.'}
                  </p>
                ) : (
                  stats.reviews.map((rev, idx) => (
                    <div key={idx} className="rounded-xl bg-[var(--bg-subtle)] p-3 space-y-1">
                      <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--text-primary)]">
                        <span>{rev.author}</span>
                        <span>★ {rev.rating}</span>
                      </div>
                      {rev.review && <p className="text-[12.5px] text-[var(--text-secondary)]">{rev.review}</p>}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeSection === 'qna' && !hideQnaAndForum && (
              <CourseQnaPanel
                course={course}
                user={user}
                isAuthenticated={isAuthenticated}
                onRequireSignIn={onRequireSignIn}
              />
            )}

            {activeSection === 'forum' && isEnrolled && !hideQnaAndForum && (
              <CourseForumsPanel
                course={course}
                viewer={learnerViewer}
                initialForumId={forumStartId}
                onExit={() => setForumStartId(null)}
              />
            )}
          </div>
        </BottomSheet>
      )}

      {/* Clean Sticky Bottom Bar */}
      <footer
        className="fixed bottom-0 inset-x-0 z-40 max-w-[430px] mx-auto footer-translucent px-4 pt-3 border-t border-[var(--border-hairline)]/60"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
      >
        {isKidsCourse ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="school-mula-belajar-btn"
              onClick={isEnrolled ? () => onEnterCourse(course.id) : handleEnrollButtonClick}
              className="pressable h-12 px-4 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14px] font-semibold flex items-center justify-center gap-1.5"
            >
              <span>
                {isEnrolled
                  ? lang === 'ms'
                    ? 'Sambung Belajar'
                    : 'Continue'
                  : t('detail.enrollCta')}
              </span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="school-uji-minda-btn"
              onClick={() =>
                onOpenModuleAtStage
                  ? onOpenModuleAtStage(course, firstUnfinishedIdx, 3)
                  : onOpenModule?.(course, firstUnfinishedIdx)
              }
              className="pressable h-12 px-4 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-primary)] text-[var(--accent-text)] font-display text-[14px] font-semibold flex items-center justify-center gap-1.5"
            >
              <span>{lang === 'ms' ? 'Uji Minda' : 'Take quiz'}</span>
            </button>
          </div>
        ) : isClosed ? (
          <div className="h-12 flex flex-col items-center justify-center text-center">
            <span className="font-display text-[15px] font-bold text-[var(--text-primary)]">{t('common.comingSoon')}</span>
            <span className="text-[12.5px] text-[var(--text-secondary)]">{t('detail.comingSoonNote')}</span>
          </div>
        ) : (
        <div className="flex items-center justify-between gap-4">
          {!isEnrolled && (
          <div className="flex flex-col shrink-0">
            <span className="text-[11px] text-[var(--text-secondary)] font-medium">
              {t('detail.courseFee')}
            </span>
            <span
              className={`font-display text-[18px] leading-6 font-bold tabular-nums ${
                isCommercial ? 'text-[var(--text-primary)]' : 'text-[var(--success)]'
              }`}
            >
              {isCommercial ? `RM ${Number(course.price).toFixed(0)}` : t('common.free')}
            </span>
          </div>
          )}

          <button
            type="button"
            onClick={isEnrolled ? () => onEnterCourse(course.id) : handleEnrollButtonClick}
            className={`pressable flex-1 h-12 px-5 rounded-xl text-white font-display text-[14px] font-semibold flex items-center justify-center gap-1.5 ${
              isEnrolled
                ? 'bg-[var(--success)] hover:bg-[var(--success-dark)]'
                : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)]'
            }`}
          >
            <span>{primaryCtaLabel}</span>
            <ArrowRight size={17} weight="bold" aria-hidden="true" />
          </button>
        </div>
        )}
      </footer>

      {/* Enrollment Confirmation Bottom Sheet (Matches code_apk_21.md) */}
      <BottomSheet
        open={showEnrollConfirm}
        onClose={() => setShowEnrollConfirm(false)}
        title={t('enroll.confirmTitle')}
      >
          <div className="flex flex-col gap-5">
            <p className="text-[13px] text-[var(--text-secondary)] truncate">{course.title}</p>

            <div className="bg-[var(--bg-subtle)] rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-[var(--text-secondary)]">
                  {t('enroll.feeLabel')}
                </span>
                <span
                  className={`font-display text-[18px] font-bold tabular-nums ${
                    isCommercial ? 'text-[var(--accent-text)]' : 'text-[var(--success)]'
                  }`}
                >
                  {isCommercial ? `RM ${Number(course.price).toFixed(2)}` : t('common.free')}
                </span>
              </div>
              <div className="h-px bg-[var(--border-hairline)]" />
              <ul className="flex flex-col gap-2">
                {[
                  t('enroll.benefit1', { count: modules.length || 3 }),
                  t('enroll.benefit2'),
                  t('enroll.benefit3'),
                ].map((line, i) => (
                  <li key={i} className="flex items-center gap-2 text-[13px] text-[var(--text-primary)]">
                    <CheckCircle size={17} weight="fill" className="text-[var(--success)] shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2.5">
              {isCommercial && (
                <p
                  data-testid="enroll-demo-label"
                  className="text-center text-[12px] font-display font-semibold text-[var(--warm-text)]"
                >
                  {t('checkout.demoNotice')}
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowEnrollConfirm(false);
                  if (isCommercial) {
                    setIsCheckoutOpen(true);
                  } else {
                    onEnroll(course.id);
                  }
                }}
                className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2"
              >
                <Lock size={16} weight="bold" aria-hidden="true" />
                <span>
                  {isCommercial
                    ? t('enroll.payAndEnroll', { price: course.price })
                    : t('enroll.confirmFree')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowEnrollConfirm(false)}
                className="pressable w-full h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13px] font-medium hover:bg-[var(--bg-container)]"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
      </BottomSheet>

      <ConfirmDialog
        open={confirmStartOver}
        title={t('trial.startOverTitle')}
        message={t('trial.startOverMsg')}
        confirmLabel={t('trial.startOver')}
        onConfirm={() => {
          resetGuestCourse(course.id);
          clearGuestCapmLabs(modules.map((m) => m.id));
        }}
        onClose={() => setConfirmStartOver(false)}
      />

      {/* Full-Screen Payment Checkout Overlay (Paid Courses) */}
      {isCheckoutOpen && (
        <CheckoutScreen
          course={course}
          onClose={() => setIsCheckoutOpen(false)}
          onConfirmPayment={(paymentInfo) => {
            setIsCheckoutOpen(false);
            onEnroll(course.id, paymentInfo);
          }}
        />
      )}
    </div>
  );
}
