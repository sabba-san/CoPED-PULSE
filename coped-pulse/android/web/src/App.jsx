import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle, ChalkboardTeacher } from '@phosphor-icons/react';
import { AppTopBar } from './components/AppTopBar';
import { BottomDock } from './components/BottomDock';
import { BottomSheet } from './components/BottomSheet';
import { RateCourseModal, UnenrollConfirmModal } from './components/CourseActionModals';
import { joinCourse, leaveCourse, needsPayment, paymentFor } from './utils/enrollment';
import { SettingsModal } from './components/SettingsModal';
import { Confetti } from './components/Confetti';
import { CertificateCelebration } from './components/CertificateCelebration';
import { OfflineBanner, ScreenErrorBoundary } from './components/ScreenStates';
import {
  COURSES,
  OLD_SAMPLE_SEARCHES,
  normalizeCourseId,
  ORGANIZATIONS,
  PATHWAY_ROLES,
} from './data/curriculum';
import {
  MIN_SCORED_QUESTIONS,
  computeModuleProgressPct,
  filterOutSeededCerts,
  getStagesForCourse,
  isComingSoon,
  isModCeria,
  isSchoolCourse,
} from './config/learningConfig';
import { mergeGuestCapmLabs } from './data/capmLabStore';
import {
  getCourseJourney,
  getLearnerPrefs,
  getOwnerJourney,
  markGuestModuleCompleted,
  mergeGuestIntoUserJourney,
  ownerKey,
  saveCoursePosition,
  updateLearnerPrefs,
  useJourneyVersion,
} from './data/journeyStore';
import { formatTotalDuration, getAllCourses, useCourseStoreVersion } from './data/courseStore';
import { deleteThreadsForCourse, getThreads, isThreadAnswered, useQnaVersion } from './data/qnaStore';
import { deleteForumsForCourse, getAllDiscussionTopics, topicNeedsAttention, useForumVersion } from './data/forumStore';
import {
  countSubmissions,
  deleteAssignmentsForCourse,
  getAssignmentsForCourse,
  hadRequiredAssignment,
  useAssignmentVersion,
} from './data/assignmentStore';
import { DEMO_ACCOUNTS, DEMO_MODE, isInstructorRole } from './data/demoAccounts';
import { moveAccountEmail } from './utils/accountEmail';
import { hashPassword, verifyAccountPassword } from './utils/passwordHash';
import { pushBackHandler } from './utils/backStack';
import { moveGuestSaved, readSavedCourses } from './utils/savedCourses';
import {
  buildEnrollmentRows,
  buildFeedbackThreads,
  computeInstructorStats,
  isCourseOwnedBy,
} from './data/instructorData';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { CourseFocusOnboardingScreen } from './screens/CourseFocusOnboardingScreen';
import { CourseIntroductionScreen } from './screens/CourseIntroductionScreen';
import { EnrollmentSuccessScreen } from './screens/EnrollmentSuccessScreen';
import { LaunchOnboardingScreen } from './screens/LaunchOnboardingScreen';
import { LessonPlayer } from './screens/LessonPlayer';
import { SplashScreen } from './screens/SplashScreen';
import { ScreenTransition } from './components/ScreenTransition';
import { WelcomeLoginScreen } from './screens/WelcomeLoginScreen';
import { InstructorCoursesTab } from './screens/instructor/InstructorCoursesTab';
import {
  buildInstructorActivity,
  InstructorActivityList,
  latestActivityTime,
} from './screens/instructor/InstructorActivity';
import { InstructorDashboardTab } from './screens/instructor/InstructorDashboardTab';
import { InstructorLearnersTab } from './screens/instructor/InstructorLearnersTab';
import { CareerTab } from './screens/tabs/CareerTab';
import { DiscoverTab } from './screens/tabs/DiscoverTab';
import { LearnTab } from './screens/tabs/LearnTab';
import { ProfileTab } from './screens/tabs/ProfileTab';
import { SearchTab } from './screens/tabs/SearchTab';

const ACTIVITY_SEEN_KEY = 'coped_pulse_ins_activity_seen_v1';

const FTUE_STORAGE_KEY = 'coped_pulse_guide_v2_done';
const THEME_STORAGE_KEY = 'coped_pulse_appearance_v2';
const COLOR_THEME_STORAGE_KEY = 'coped_pulse_color_theme_v1';
const PROFILE_STORAGE_KEY = 'coped_pulse_profile_v2';
const SESSION_STORAGE_KEY = 'coped_pulse_session_v2';
const ACCOUNTS_STORAGE_KEY = 'coped_pulse_accounts_v2';
const RATINGS_STORAGE_KEY = 'coped_pulse_ratings_v2';
const LEARNER_STATE_STORAGE_KEY = 'coped_pulse_learner_state_v2';
const USER_SESSIONS_STORAGE_KEY = 'coped_pulse_user_sessions_v2';
const PATHWAY_STORAGE_KEY = 'coped_pulse_pathway_v2';
const RECENT_SEARCHES_STORAGE_KEY = 'coped_pulse_recent_searches_v2';
const SAVED_COURSES_STORAGE_KEY = 'coped_pulse_saved_v2';
const NOTICE_AFTER_RELOAD_KEY = 'coped_pulse_notice_after_reload';

const DEFAULT_USER = {
  name: 'Nadia Rahman',
  email: 'nadia.rahman@uum.edu.my',
  phone: '',
  photoDataUrl: null,
  roleLabel: 'Enrolled Learner · UUM CoPED',
};

const EMPTY_LEARNER_STATE = {
  enrolledIds: [],
  completedNodeIds: {},
  streak: 0,
  certificates: [],
  lastSession: null,
};

/** Drops the plain-text password older builds kept on profile objects. */
function withoutPassword(profile) {
  if (!profile || !('password' in profile)) return profile;
  const { password: _password, ...rest } = profile;
  return rest;
}

const DEFAULT_LEARNER_STATE = EMPTY_LEARNER_STATE;

function migrateLearnerState(state) {
  if (!state || typeof state !== 'object') return EMPTY_LEARNER_STATE;
  const validSet = new Set(COURSES.map((c) => c.id));
  const migratedEnrolled = Array.from(
    new Set(
      (state.enrolledIds || [])
        .map((id) => normalizeCourseId(id))
        .filter((id) => validSet.has(id))
    )
  );
  const migratedCompleted = {};
  Object.entries(state.completedNodeIds || {}).forEach(([cid, nodes]) => {
    const nextId = normalizeCourseId(cid);
    if (validSet.has(nextId)) {
      migratedCompleted[nextId] = Array.from(new Set([...(migratedCompleted[nextId] || []), ...(nodes || [])]));
    }
  });
  const nextLastCourse = state.lastSession?.courseId
    ? normalizeCourseId(state.lastSession.courseId)
    : null;
  return {
    ...state,
    enrolledIds: migratedEnrolled,
    completedNodeIds: migratedCompleted,
    certificates: filterOutSeededCerts(state.certificates || []),
    lastSession:
      nextLastCourse && validSet.has(nextLastCourse)
        ? { ...state.lastSession, courseId: nextLastCourse }
        : null,
  };
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateReceiptRef() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#CP-2026-${num}`;
}

function getLocalDateKey(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function AppShell() {
  const { t, lang } = useI18n();
  const journeyVersion = useJourneyVersion();
  const learnerPrefs = getLearnerPrefs();

  const [session, setSession] = useState(() => readJson(SESSION_STORAGE_KEY, null));
  const [phase, setPhase] = useState('splash');
  const [activeTab, setActiveTab] = useState('catalog');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activitySeenAt, setActivitySeenAt] = useState(() => {
    try {
      return Number(localStorage.getItem(ACTIVITY_SEEN_KEY)) || 0;
    } catch {
      return 0;
    }
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState('login');
  const [pendingAuthAction, setPendingAuthAction] = useState(null);
  const [initialFocusIds, setInitialFocusIds] = useState([]);
  const [learnerPreview, setLearnerPreview] = useState(false);
  const [createCourseRequest, setCreateCourseRequest] = useState(0);
  // Bumped by the dashboard's "Submissions to grade" row; My Courses then shows only courses to grade.
  const [gradeFocusRequest, setGradeFocusRequest] = useState(0);
  const courseStoreVersion = useCourseStoreVersion();
  const qnaVersion = useQnaVersion();
  const forumVersion = useForumVersion();
  const assignmentVersion = useAssignmentVersion();
  const [learnersSubTab, setLearnersSubTab] = useState('enrolled');
  // A dashboard deep link opens one sub-tab once; the bottom nav always lands on Enrolled.
  useEffect(() => {
    if (activeTab !== 'ins-learners') setLearnersSubTab('enrolled');
  }, [activeTab]);

  const [appearance, setAppearance] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });
  const [colorTheme, setColorTheme] = useState(() => {
    try {
      return localStorage.getItem(COLOR_THEME_STORAGE_KEY) || 'uum';
    } catch {
      return 'uum';
    }
  });
  const [confettiBurst, setConfettiBurst] = useState(0);
  // { courseId, title } of a just-issued certificate; drives the congrats sheet.
  const [certCelebration, setCertCelebration] = useState(null);
  const [previewCertCourseId, setPreviewCertCourseId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, colorTheme);
    } catch {
      // ignore
    }
  }, [colorTheme]);

  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    // Android WebView reports the app theme (always light) to matchMedia, so ask the native shell.
    if (typeof window.CopedNative?.isSystemDark === 'function') return Boolean(window.CopedNative.isSystemDark());
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [activeOrgId, setActiveOrgId] = useState(ORGANIZATIONS[0].id);

  const [selectedPathwayId, setSelectedPathwayId] = useState(() => {
    try {
      const saved = localStorage.getItem(PATHWAY_STORAGE_KEY);
      if (saved && PATHWAY_ROLES.some((r) => r.id === saved)) return saved;
    } catch {
      // ignore
    }
    return null;
  });
  const [pathwayViewMode, setPathwayViewMode] = useState('picker');

  const [registeredAccounts, setRegisteredAccounts] = useState(() =>
    readJson(ACCOUNTS_STORAGE_KEY, [])
  );

  const [user, setUser] = useState(() =>
    withoutPassword(readJson(PROFILE_STORAGE_KEY, DEFAULT_USER))
  );

  const [userSessions, setUserSessions] = useState(() =>
    Object.fromEntries(
      Object.entries(readJson(USER_SESSIONS_STORAGE_KEY, {})).map(([key, snap]) => [
        key,
        snap
          ? {
              ...snap,
              user: snap.user ? withoutPassword(snap.user) : snap.user,
              learnerState: snap.learnerState ? migrateLearnerState(snap.learnerState) : snap.learnerState,
            }
          : snap,
      ])
    )
  );

  const [learnerState, setLearnerState] = useState(() =>
    migrateLearnerState(readJson(LEARNER_STATE_STORAGE_KEY, EMPTY_LEARNER_STATE))
  );

  const savedOwner = ownerKey(session?.authenticated ? session.email : null);
  const [savedByOwner, setSavedByOwner] = useState(() =>
    readSavedCourses(readJson(SAVED_COURSES_STORAGE_KEY, {}), session?.authenticated ? session.email : null, (ids) =>
      Array.from(new Set(ids.map((id) => normalizeCourseId(id)).filter((id) => COURSES.some((c) => c.id === id))))
    )
  );
  const savedIds = useMemo(() => savedByOwner[savedOwner] || [], [savedByOwner, savedOwner]);

  const enrolledIds = learnerState.enrolledIds || [];
  const completedNodeIds = learnerState.completedNodeIds || {};
  const streak = learnerState.streak ?? 0;
  const certificates = learnerState.certificates || [];
  const lastSession = learnerState.lastSession || null;

  const [recentSearches, setRecentSearches] = useState(() => {
    const saved = readJson(RECENT_SEARCHES_STORAGE_KEY, []);
    return String(saved) === String(OLD_SAMPLE_SEARCHES) ? [] : saved;
  });

  const [courseRatings, setCourseRatings] = useState(() =>
    readJson(RATINGS_STORAGE_KEY, {})
  );

  // Overlays & shared modals
  const [introCourseId, setIntroCourseId] = useState(null);
  const [autoOpenEnrollConfirm, setAutoOpenEnrollConfirm] = useState(false);
  const [enrollmentReceipt, setEnrollmentReceipt] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [ftueActive, setFtueActive] = useState(false);
  const [courseToRate, setCourseToRate] = useState(null);
  const [courseToUnenroll, setCourseToUnenroll] = useState(null);
  const [globalNotice, setGlobalNotice] = useState('');
  const introBackHandlerRef = useRef(null);
  const registerIntroBackHandler = useCallback((fn) => {
    introBackHandlerRef.current = fn;
  }, []);
  const consumeAutoOpenEnrollConfirm = useCallback(() => {
    setAutoOpenEnrollConfirm(false);
  }, []);

  const isAuthenticated = Boolean(session?.authenticated);
  const isInstructor = isAuthenticated && isInstructorRole(session?.role);
  const instructorMode = isInstructor && !learnerPreview;
  const isFocusOnboardingOpen = Boolean(
    isAuthenticated && !isInstructor && session?.focusOnboardingPending
  );
  const visibleEnrolledIds = isAuthenticated ? enrolledIds : [];
  const visibleCompletedNodeIds = isAuthenticated ? completedNodeIds : {};
  // Older builds seeded a streak with no activity behind it.
  const visibleStreak = isAuthenticated && learnerState.lastActivityDate ? streak : 0;
  const visibleCertificates = isAuthenticated ? certificates : [];
  const visibleLastSession = isAuthenticated ? lastSession : null;

  const instructorCourses = useMemo(
    () => (isInstructor ? getAllCourses().filter((c) => isCourseOwnedBy(c, user)) : []),
    // courseStoreVersion re-derives after instructor edits
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isInstructor, user.name, user.email, user.role, courseStoreVersion]
  );
  const instructorRows = useMemo(
    () => (isInstructor ? buildEnrollmentRows(instructorCourses, userSessions) : []),
    [isInstructor, instructorCourses, userSessions]
  );
  const instructorThreads = useMemo(
    () => (isInstructor ? buildFeedbackThreads(instructorCourses, courseRatings) : []),
    [isInstructor, instructorCourses, courseRatings]
  );
  const instructorQnaThreads = useMemo(() => {
    if (!isInstructor) return [];
    const ids = new Set(instructorCourses.map((c) => c.id));
    return getThreads().filter((th) => ids.has(th.courseId));
    // qnaVersion re-derives after any post
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInstructor, instructorCourses, qnaVersion]);
  const instructorStats = useMemo(
    () => computeInstructorStats(instructorCourses, instructorRows, instructorThreads),
    [instructorCourses, instructorRows, instructorThreads]
  );
  const instructorAttention = useMemo(() => {
    if (!instructorMode) return null;
    const ids = instructorCourses.map((c) => c.id);
    return {
      questions: instructorQnaThreads.filter((th) => !isThreadAnswered(th)).length,
      discussions: getAllDiscussionTopics(ids).filter((e) => topicNeedsAttention(e.topic)).length,
      toGrade: ids
        .flatMap((id) => getAssignmentsForCourse(id, { includeHidden: true }))
        .reduce((sum, a) => sum + countSubmissions(a.id).needsGrading, 0),
      drafts: instructorStats.drafts,
    };
    // forum/assignment versions re-derive after posts and grading
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instructorMode, instructorCourses, instructorQnaThreads, instructorStats, forumVersion, assignmentVersion]);
  const instructorActivity = useMemo(
    () =>
      instructorMode
        ? buildInstructorActivity({
            courses: instructorCourses,
            enrollmentRows: instructorRows,
            feedbackThreads: instructorThreads,
            qnaThreads: instructorQnaThreads,
            t,
          })
        : [],
    [instructorMode, instructorCourses, instructorRows, instructorThreads, instructorQnaThreads, t]
  );
  const showUnreadDot = instructorMode && latestActivityTime(instructorActivity) > activitySeenAt;

  const showNotice = (msg) => {
    setGlobalNotice(msg);
    setTimeout(() => setGlobalNotice(''), 2600);
  };

  useEffect(() => {
    const noticeKey = sessionStorage.getItem(NOTICE_AFTER_RELOAD_KEY);
    if (!noticeKey) return;
    sessionStorage.removeItem(NOTICE_AFTER_RELOAD_KEY);
    showNotice(t(noticeKey));
  }, []);

  const openSignIn = (action = null, initialTab = 'login') => {
    setPendingAuthAction(action);
    setAuthModalInitialTab(initialTab === 'register' ? 'register' : 'login');
    setAuthModalOpen(true);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.__copedSetSystemDark = (dark) => setSystemDark(Boolean(dark));
    if (typeof window.CopedNative?.isSystemDark === 'function') {
      return () => {
        delete window.__copedSetSystemDark;
      };
    }
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => {
      mq.removeEventListener('change', handler);
      delete window.__copedSetSystemDark;
    };
  }, []);

  const isDarkTheme = appearance === 'dark' || (appearance === 'system' && systemDark);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, appearance);
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDarkTheme ? '#0f172a' : '#faf8ff');
    }
    // Android WebView ignores theme-color; ask the native shell to recolour its status/nav bars.
    try {
      if (window.CopedNative && typeof window.CopedNative.setSystemBarTheme === 'function') {
        window.CopedNative.setSystemBarTheme(isDarkTheme);
      }
    } catch {
      // ignore: running outside the Android shell
    }
  }, [appearance, isDarkTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [session]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(registeredAccounts));
    } catch {
      // ignore
    }
  }, [registeredAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(courseRatings));
    } catch {
      // ignore
    }
  }, [courseRatings]);

  useEffect(() => {
    try {
      localStorage.setItem(LEARNER_STATE_STORAGE_KEY, JSON.stringify(learnerState));
    } catch {
      // ignore
    }
  }, [learnerState]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_COURSES_STORAGE_KEY, JSON.stringify(savedByOwner));
    } catch {
      // ignore
    }
  }, [savedByOwner]);

  useEffect(() => {
    if (!session?.authenticated || !session?.email) return;
    const key = session.email.trim().toLowerCase();
    setUserSessions((prev) => {
      const next = {
        ...prev,
        [key]: {
          user,
          learnerState,
          updatedAt: new Date().toISOString(),
        },
      };
      try {
        localStorage.setItem(USER_SESSIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [session?.authenticated, session?.email, user, learnerState]);

  useEffect(() => {
    try {
      if (selectedPathwayId) {
        localStorage.setItem(PATHWAY_STORAGE_KEY, selectedPathwayId);
      } else {
        localStorage.removeItem(PATHWAY_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [selectedPathwayId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(recentSearches)
      );
    } catch {
      // ignore
    }
  }, [recentSearches]);

  const handleToggleSaveCourse = (courseId) => {
    const exists = savedIds.includes(courseId);
    showNotice(exists ? t('toast.removedSaved') : t('toast.savedCourse'));
    setSavedByOwner((prev) => ({
      ...prev,
      [savedOwner]: exists ? savedIds.filter((id) => id !== courseId) : [courseId, ...savedIds],
    }));
  };

  const handleAddRecentSearch = (term) => {
    const cleaned = (term || '').trim();
    if (!cleaned) return;
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) => item.toLowerCase() !== cleaned.toLowerCase()
      );
      return [cleaned, ...filtered].slice(0, 6);
    });
  };

  const handleRemoveRecentSearch = (term) => {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
  };

  const handleClearRecentSearches = () => {
    setRecentSearches([]);
  };

  // Android hardware back: App's handler sits at the bottom of the shared back stack (registered once,
  // reading the latest state through a ref) so sheets and screens pushed later always win.
  const appBackHandlerRef = useRef(() => false);
  useEffect(() => pushBackHandler(() => appBackHandlerRef.current()), []);
  useEffect(() => {
    appBackHandlerRef.current = () => {
      if (authModalOpen) {
        setAuthModalOpen(false);
        setPendingAuthAction(null);
        return true;
      }
      if (notificationsOpen) {
        setNotificationsOpen(false);
        return true;
      }
      if (enrollmentReceipt) {
        setEnrollmentReceipt(null);
        return true;
      }
      if (isFocusOnboardingOpen) {
        setSession((prev) =>
          prev ? { ...prev, focusOnboardingPending: false } : prev
        );
        setInitialFocusIds([]);
        setActiveTab('catalog');
        return true;
      }
      if (courseToRate) {
        setCourseToRate(null);
        return true;
      }
      if (courseToUnenroll) {
        setCourseToUnenroll(null);
        return true;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (activeLesson) {
        setActiveLesson(null);
        setFtueActive(false);
        return true;
      }
      if (introCourseId) {
        if (introBackHandlerRef.current?.()) {
          return true;
        }
        setIntroCourseId(null);
        return true;
      }
      if (instructorMode) {
        if (activeTab !== 'ins-overview') {
          setActiveTab('ins-overview');
          return true;
        }
        return false;
      }
      if (activeTab === 'pathways' && pathwayViewMode === 'detail') {
        setPathwayViewMode('picker');
        return true;
      }
      if (learnerPreview && activeTab === 'catalog') {
        setLearnerPreview(false);
        setActiveTab('ins-overview');
        return true;
      }
      if (activeTab !== 'catalog') {
        setActiveTab('catalog');
        return true;
      }
      return false;
    };
  }, [
    authModalOpen,
    notificationsOpen,
    enrollmentReceipt,
    isFocusOnboardingOpen,
    courseToRate,
    courseToUnenroll,
    settingsOpen,
    activeLesson,
    introCourseId,
    activeTab,
    pathwayViewMode,
    instructorMode,
    learnerPreview,
  ]);

  const executeEnrolledCourse = (courseId, paymentInfo = null) => {
    const target = COURSES.find((c) => c.id === courseId) || null;
    const isNewPayment = Boolean(target && needsPayment(target, learnerState));
    setLearnerState((prev) => joinCourse(prev, courseId, paymentInfo));
    setIntroCourseId(null);
    if (isNewPayment) {
      setEnrollmentReceipt({
        course: target,
        refCode: generateReceiptRef(),
        paymentInfo,
      });
    } else if (target) {
      // Free course: one tap -> Module 1 (or saved resume position) directly
      handleResumeCourseDirect(target);
      showNotice(t('toast.enrolledCourse'));
    } else {
      setActiveTab('courses');
      showNotice(t('toast.enrolledCourse'));
    }
  };

  const executeEnrollTrack = (courseIds) => {
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: Array.from(new Set([...courseIds, ...prev.enrolledIds])),
    }));
    setPathwayViewMode('picker');
    setActiveTab('courses');
    showNotice(t('toast.enrolledPathway'));
  };

  const completeSessionEntry = (
    loggedUser,
    { isNewAccount = false, isDemoAccount = false } = {}
  ) => {
    const normalizedEmail = loggedUser.email.trim().toLowerCase();
    const savedSnapshot = !isNewAccount ? userSessions[normalizedEmail] : null;
    const role = isInstructorRole(loggedUser.role) ? loggedUser.role : 'learner';
    const signingInAsInstructor = isInstructorRole(role);

    // Never inherit the previous account's profile: start from the snapshot or defaults.
    const baseUser = withoutPassword(savedSnapshot?.user) || { ...DEFAULT_USER, photoDataUrl: null };
    // A name changed in Settings is kept in the snapshot, not in the account.
    const name = savedSnapshot?.user?.name || loggedUser.name || baseUser.name;
    setUser({
      ...baseUser,
      name,
      email: loggedUser.email,
      phone: savedSnapshot?.user?.phone ?? loggedUser.phone ?? '',
      roleLabel: savedSnapshot?.user?.roleLabel || loggedUser.roleLabel,
      role,
    });

    setSession({
      authenticated: true,
      email: loggedUser.email,
      role,
      signedInAt: new Date().toISOString(),
      focusOnboardingPending: false,
    });

    const action = pendingAuthAction;
    setPendingAuthAction(null);
    setAuthModalOpen(false);
    setLearnerPreview(false);

    if (signingInAsInstructor) {
      // Instructors skip learner onboarding and pending learner actions.
      setIntroCourseId(null);
      setActiveLesson(null);
      setEnrollmentReceipt(null);
      setLearnerState(savedSnapshot?.learnerState || EMPTY_LEARNER_STATE);
      setActiveTab('ins-overview');
      showNotice(t('toast.welcomeBack', { name: name.split(' ')[0] }));
      return;
    }

    setActiveTab((prev) => (prev.startsWith('ins-') ? 'catalog' : prev));

    const baseState = !isNewAccount && savedSnapshot?.learnerState
      ? migrateLearnerState(savedSnapshot.learnerState)
      : isDemoAccount
      ? {
          enrolledIds: loggedUser.defaultCourseId ? [loggedUser.defaultCourseId] : [],
          completedNodeIds: {},
          streak: 0,
          certificates: [],
          lastSession: null,
        }
      : EMPTY_LEARNER_STATE;

    // Merge guest preview progress non-destructively (keeps furthest progress per module & clears guest data)
    const { mergedCompletedNodeIds } = mergeGuestIntoUserJourney({
      email: loggedUser.email,
      allCourses: COURSES,
      accountCompletedNodeIds: baseState.completedNodeIds || {},
    });

    mergeGuestCapmLabs(loggedUser.email);
    setSavedByOwner((prev) => moveGuestSaved(prev, loggedUser.email));

    const pendingEnrollTarget =
      action?.type === 'enroll-course' || action?.type === 'enroll-topic'
        ? COURSES.find((c) => c.id === action.courseId) || null
        : null;
    const isPendingPaidEnroll = Boolean(
      pendingEnrollTarget && needsPayment(pendingEnrollTarget, baseState)
    );

    const extraIds =
      pendingEnrollTarget && !isPendingPaidEnroll
        ? [action.courseId]
        : action?.type === 'enroll-track'
        ? action.courseIds
        : [];
    const defaultIds =
      baseState.enrolledIds.length === 0 && loggedUser.defaultCourseId
        ? [loggedUser.defaultCourseId]
        : [];

    const mergedCoursePos = action?.courseId
      ? getCourseJourney(loggedUser.email, action.courseId)
      : null;

    const nextTopicSession =
      action?.type === 'enroll-topic' && !isPendingPaidEnroll
        ? {
            courseId: action.courseId,
            nodeId: mergedCoursePos?.moduleId || action.nodeId,
            stage: mergedCoursePos?.stage ?? action.stage ?? 0,
            topicTitle: action.topicTitle,
            updatedAt: new Date().toISOString(),
          }
        : baseState.lastSession || null;

    setLearnerState({
      ...baseState,
      completedNodeIds: mergedCompletedNodeIds,
      enrolledIds: Array.from(
        new Set([...extraIds, ...baseState.enrolledIds, ...defaultIds])
      ),
      streak: baseState.streak || 0,
      lastSession: nextTopicSession,
    });

    if (action?.type === 'enroll-topic') {
      const targetCourse = COURSES.find((c) => c.id === action.courseId);
      const targetNodeId = mergedCoursePos?.moduleId || action.nodeId;
      const targetNode =
        targetCourse?.nodes.find((n) => n.id === targetNodeId) ||
        targetCourse?.nodes[0];
      if (targetCourse && targetNode) {
        setIntroCourseId(null);
        setActiveLesson({
          course: targetCourse,
          node: targetNode,
          initialStage: mergedCoursePos?.stage ?? action.stage ?? targetNode.stage,
          topicTitle: action.topicTitle || targetNode.label,
        });
      }
      // Paid: back to the lesson, where Enroll opens the payment page.
      showNotice(
        isPendingPaidEnroll
          ? t('toast.welcomeBack', { name: name.split(' ')[0] })
          : t('toast.enrolledProgressSaved')
      );
    } else if (action?.type === 'enroll-course') {
      const target = pendingEnrollTarget;
      if (target && isPendingPaidEnroll) {
        setIntroCourseId(target.id);
        setAutoOpenEnrollConfirm(true);
      } else if (target) {
        // Free course: 1-tap enroll -> open Module 1 (or saved preview position) directly
        setIntroCourseId(null);
        const savedNodeId = mergedCoursePos?.moduleId;
        const targetNode =
          (savedNodeId && target.nodes.find((n) => n.id === savedNodeId)) ||
          target.nodes[0];
        const targetStage =
          typeof action.stage === 'number'
            ? action.stage
            : mergedCoursePos?.stage ?? 0;
        if (targetNode) {
          setActiveLesson({
            course: target,
            node: targetNode,
            initialStage: targetStage,
            topicTitle: targetNode.label,
          });
        }
        showNotice(t('toast.enrolledProgressSaved'));
      } else {
        setActiveTab('courses');
        showNotice(t('toast.enrolledCourse'));
      }
    } else if (action?.type === 'enroll-track') {
      setPathwayViewMode('picker');
      setActiveTab('courses');
      showNotice(t('toast.enrolledPathway'));
    } else if (action?.type === 'rate-course') {
      const targetCourse = COURSES.find((c) => c.id === action.courseId);
      if (targetCourse) setCourseToRate(targetCourse);
    } else {
      showNotice(t('toast.welcomeBack', { name: name.split(' ')[0] }));
    }
  };

  const handleCompleteCourseFocus = (selectedCourseIds) => {
    const selectedCourses = COURSES.filter((c) => selectedCourseIds.includes(c.id));
    const allSchool =
      selectedCourses.length > 0 &&
      selectedCourses.every((c) => c.audience === 'school');
    const derivedRoleLabel = allSchool
      ? 'Pelajar KSSM · UUM CoPED'
      : 'Enrolled Learner · UUM CoPED';

    setUser((prev) => ({
      ...prev,
      roleLabel: derivedRoleLabel,
    }));
    setRegisteredAccounts((prev) =>
      prev.map((acc) =>
        acc.email.toLowerCase() === user.email.toLowerCase()
          ? {
              ...acc,
              roleLabel: derivedRoleLabel,
              defaultCourseId: selectedCourseIds[0] || acc.defaultCourseId,
            }
          : acc
      )
    );
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: Array.from(new Set([...selectedCourseIds, ...prev.enrolledIds])),
    }));
    setSession((prev) =>
      prev ? { ...prev, focusOnboardingPending: false } : prev
    );
    setInitialFocusIds([]);
    setActiveTab('courses');
    showNotice(t('toast.coursesAdded'));
  };

  const handleSkipCourseFocus = () => {
    setSession((prev) =>
      prev ? { ...prev, focusOnboardingPending: false } : prev
    );
    setInitialFocusIds([]);
    setActiveTab('catalog');
  };

  const handleAuthenticate = async ({ email, password, demoAccount = null }) => {
    await delay(200);

    if (DEMO_MODE && demoAccount) {
      completeSessionEntry(demoAccount, { isDemoAccount: true });
      return { ok: true };
    }

    const normalized = email.trim().toLowerCase();

    const savedAcc = registeredAccounts.find(
      (acc) => acc.email.toLowerCase() === normalized
    );
    if (savedAcc) {
      if (!(await verifyAccountPassword(savedAcc, password))) {
        return { ok: false, messageKey: 'auth.errIncorrectCredentials' };
      }
      if (savedAcc.password) {
        // Migrate a legacy plain-text entry to a hash on first successful login.
        const passwordHash = await hashPassword(savedAcc.email, password);
        setRegisteredAccounts((prev) =>
          prev.map((acc) =>
            acc.email.toLowerCase() === normalized ? withoutPassword({ ...acc, passwordHash }) : acc
          )
        );
      }
      completeSessionEntry(withoutPassword(savedAcc));
      return { ok: true };
    }

    if (DEMO_MODE) {
      const matchedDemo = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === normalized
      );
      if (matchedDemo) {
        if (matchedDemo.password !== password) {
          return { ok: false, messageKey: 'auth.errIncorrectCredentials' };
        }
        completeSessionEntry(matchedDemo);
        return { ok: true };
      }
    }

    return { ok: false, messageKey: 'auth.errIncorrectCredentials' };
  };

  const handleRegister = async ({
    name,
    email,
    password,
    isGuardianEmail = false,
    learnerTrack = 'professional',
    schoolLevel = 'kids',
  }) => {
    await delay(220);
    const normalized = email.trim().toLowerCase();

    const existsInLocal = registeredAccounts.some(
      (acc) => acc.email.toLowerCase() === normalized
    );
    const existsInDemo =
      DEMO_MODE &&
      DEMO_ACCOUNTS.some((acc) => acc.email.toLowerCase() === normalized);

    if (existsInLocal || existsInDemo) {
      return {
        ok: false,
        field: 'email',
        messageKey: 'auth.errEmailExists',
      };
    }

    const newAccount = {
      name,
      email: email.trim(),
      phone: '',
      passwordHash: await hashPassword(email, password),
      isGuardianEmail: Boolean(isGuardianEmail),
      learnerTrack,
      schoolLevel,
      roleLabel: isGuardianEmail
        ? 'Murid Tahun 1–3 · Akaun Penjaga'
        : learnerTrack === 'school'
        ? 'Pelajar Sekolah · CoPED PULSE'
        : 'Enrolled Learner · UUM CoPED',
      defaultCourseId: null,
    };

    setRegisteredAccounts((prev) => [newAccount, ...prev]);
    completeSessionEntry(newAccount, { isNewAccount: true });
    return { ok: true };
  };

  const handleGoogleSignIn = async () => {
    const nativeBridge = typeof window !== 'undefined' ? window.CopedNative : null;
    if (!nativeBridge || typeof nativeBridge.signInWithGoogle !== 'function') {
      return {
        ok: false,
        code: 'WEB_UNSUPPORTED',
        message: 'Google One-Tap runs inside the Android APK. Use email sign-in in browser preview.',
      };
    }

    const result = await new Promise((resolve) => {
      const timer = setTimeout(() => {
        if (window.__onGoogleSignInResult) {
          delete window.__onGoogleSignInResult;
        }
        resolve({ ok: false, code: 'TIMEOUT', message: 'Google Sign-In timed out. Please try again.' });
      }, 45000);

      window.__onGoogleSignInResult = (payload) => {
        clearTimeout(timer);
        delete window.__onGoogleSignInResult;
        resolve(payload || { ok: false, code: 'EMPTY', message: 'No response from Google Sign-In.' });
      };

      try {
        nativeBridge.signInWithGoogle();
      } catch (err) {
        clearTimeout(timer);
        delete window.__onGoogleSignInResult;
        resolve({ ok: false, code: 'BRIDGE_ERROR', message: err?.message || 'Unable to open Google Sign-In.' });
      }
    });

    if (!result?.ok) {
      return result;
    }

    const email = String(result.email || '').trim();
    if (!email) {
      return { ok: false, code: 'NO_EMAIL', message: 'Google account did not return an email address.' };
    }

    const apiBase = import.meta.env.VITE_API_BASE_URL;
    if (apiBase && result.idToken) {
      try {
        const res = await fetch(`${apiBase.replace(/\/$/, '')}/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ id_token: result.idToken }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.token) {
            try {
              localStorage.setItem('coped_pulse_api_token_v1', data.token);
            } catch {
              // ignore storage errors
            }
          }
        }
      } catch {
        // Fallback smoothly to offline session if server is temporarily unreachable
      }
    }

    const normalized = email.toLowerCase();
    const isSchoolDomain = /@moe-dl\.edu\.my$/i.test(normalized);
    const isUumDomain = /@uum\.edu\.my$/i.test(normalized);
    const derivedName =
      String(result.name || '').trim() ||
      normalized
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const existingAcc = registeredAccounts.find((acc) => acc.email.toLowerCase() === normalized);
    const googleAccount = existingAcc || {
      name: derivedName,
      email,
      phone: '',
      avatarUrl: result.picture || '',
      authProvider: 'google',
      roleLabel: isUumDomain
        ? 'UUM Member · CoPED PULSE'
        : isSchoolDomain
        ? 'KPM Learner · School Track'
        : 'Enrolled Learner · UUM CoPED',
      defaultCourseId: null,
    };

    if (!existingAcc) {
      setRegisteredAccounts((prev) => [googleAccount, ...prev]);
    }
    completeSessionEntry(googleAccount, { isNewAccount: !existingAcc });
    return { ok: true };
  };

  const isDemoUser = DEMO_MODE && DEMO_ACCOUNTS.some((acc) => acc.email === session?.email);

  /** Save Settings changes. Returns the message key of an error, or nothing when saved. */
  const handleUpdateProfile = (patch) => {
    const from = session.email;
    const to = patch.email?.toLowerCase() ?? from.toLowerCase();
    if (to === from.toLowerCase()) {
      setUser((prev) => ({ ...prev, ...patch, email: from }));
      return undefined;
    }

    const hasEmail = (acc) => acc.email.toLowerCase() === to;
    const account = registeredAccounts.find((acc) => acc.email.toLowerCase() === from.toLowerCase());
    // Google always signs in with its own email, and demo accounts are fixed.
    if (!account || account.authProvider === 'google') return 'settings.errEmailFixed';
    if (registeredAccounts.some(hasEmail) || (DEMO_MODE && DEMO_ACCOUNTS.some(hasEmail))) return 'auth.errEmailExists';

    const moved = moveAccountEmail({
      accountsKey: ACCOUNTS_STORAGE_KEY,
      profileKey: PROFILE_STORAGE_KEY,
      from,
      to,
      profile: patch,
    });
    if (!moved) return 'settings.errEmailNotSaved';
    sessionStorage.setItem(NOTICE_AFTER_RELOAD_KEY, 'settings.noticeProfileSaved');
    window.location.reload();
    return undefined;
  };

  const handleEnrollCourse = (courseId, paymentInfo = null) => {
    if (isComingSoon(courseId)) return;
    if (!isAuthenticated) {
      openSignIn({ type: 'enroll-course', courseId });
      return;
    }
    executeEnrolledCourse(courseId, paymentInfo);
  };

  const handleEnterCourseFromIntro = (courseId) => {
    const course = COURSES.find((c) => c.id === courseId);
    setIntroCourseId(null);
    if (course) {
      handleResumeCourseDirect(course);
    } else {
      setActiveTab('courses');
    }
  };

  const handleEnrollTrack = (courseIds) => {
    // A paid course opens its own page, so a pathway never skips the payment.
    const paidCourse = COURSES.find(
      (c) => courseIds.includes(c.id) && !visibleEnrolledIds.includes(c.id) && needsPayment(c, learnerState)
    );
    if (paidCourse) {
      setIntroCourseId(paidCourse.id);
      setAutoOpenEnrollConfirm(isAuthenticated);
      return;
    }
    if (!isAuthenticated) {
      openSignIn({ type: 'enroll-track', courseIds });
      return;
    }
    executeEnrollTrack(courseIds);
  };

  const handleRequestRateCourse = (course) => {
    if (!isAuthenticated) {
      openSignIn({ type: 'rate-course', courseId: course.id });
      return;
    }
    setCourseToRate(course);
  };

  const handleConfirmUnenroll = (courseId) => {
    setLearnerState((prev) => leaveCourse(prev, courseId));
    showNotice(t('toast.unenrolled'));
  };

  const handleSaveCourseRating = (courseId, { rating, review }) => {
    setCourseRatings((prev) => ({
      ...prev,
      [courseId]: {
        rating,
        review,
        author: isAuthenticated ? user.name : null,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    }));
    showNotice(t('toast.ratingSubmitted'));
  };

  const handleShareCourse = async (course) => {
    const shareText = `${course.title} (${course.institution}) · CoPED PULSE`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: course.title, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showNotice(t('toast.linkCopied'));
      } else {
        showNotice(t('toast.readyShare', { title: course.title }));
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showNotice(t('toast.shareFailed'));
      }
    }
  };

  const openLessonWithOptionalFtue = (
    course,
    node,
    forceTutorial = false,
    initialStage = undefined,
    customTopicTitle = null
  ) => {
    if (!course?.nodes?.length) {
      showNotice(t('toast.noModulesYet'));
      return;
    }
    const resolvedStage = initialStage ?? node?.stage ?? 0;
    const topicTitle = customTopicTitle || node?.label || course.unitTitle;

    let done = false;
    try {
      done = localStorage.getItem(FTUE_STORAGE_KEY) === 'true';
    } catch {
      done = true;
    }

    setActiveLesson({
      course,
      node,
      initialStage: resolvedStage,
      topicTitle,
    });

    saveCoursePosition(isAuthenticated ? user.email : null, course.id, {
      moduleId: node?.id || course.nodes[0].id,
      stage: resolvedStage,
    });

    if (isAuthenticated && enrolledIds.includes(course.id)) {
      setLearnerState((prev) => ({
        ...prev,
        lastSession: {
          courseId: course.id,
          nodeId: node?.id || course.nodes[0].id,
          stage: resolvedStage,
          topicTitle,
          updatedAt: new Date().toISOString(),
        },
      }));
    }

    setFtueActive(Boolean(forceTutorial || !done));
  };

  const handleLessonStageChange = (nextStage, overrideModule = null, completedStage = null) => {
    if (!activeLesson) return;
    const resolvedNodeId =
      overrideModule?.id || activeLesson.node?.id || activeLesson.course.nodes[0].id;
    const resolvedTitle =
      overrideModule?.title ||
      activeLesson.topicTitle ||
      activeLesson.node?.label ||
      activeLesson.course.unitTitle;

    saveCoursePosition(isAuthenticated ? user.email : null, activeLesson.course.id, {
      moduleId: resolvedNodeId,
      stage: nextStage,
      markCompletedStage: completedStage,
    });

    if (overrideModule) {
      const matchedNode =
        activeLesson.course.nodes.find((n) => n.id === overrideModule.id) ||
        activeLesson.node;
      setActiveLesson((prev) =>
        prev
          ? { ...prev, node: matchedNode, topicTitle: resolvedTitle, initialStage: nextStage }
          : prev
      );
    }
    if (!isAuthenticated || !enrolledIds.includes(activeLesson.course.id)) return;
    setLearnerState((prev) => ({
      ...prev,
      lastSession: {
        courseId: activeLesson.course.id,
        nodeId: resolvedNodeId,
        stage: nextStage,
        topicTitle: resolvedTitle,
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleOpenTopicFromSearch = (topic) => {
    const course = COURSES.find((c) => c.id === topic.courseId);
    if (!course) return;
    const node =
      course.nodes.find((n) => n.id === topic.nodeId) || course.nodes[0];
    openLessonWithOptionalFtue(course, node, false, topic.stage, topic.title);
  };

  const handleEnrollFromTopic = (course, node, currentStage, paymentInfo = null) => {
    if (isComingSoon(course.id)) return;
    const resolvedNodeId = node?.id || course.nodes[0].id;
    const topicTitle =
      activeLesson?.topicTitle || node?.label || course.unitTitle;

    if (!isAuthenticated) {
      openSignIn({
        type: 'enroll-topic',
        courseId: course.id,
        nodeId: resolvedNodeId,
        stage: currentStage,
        topicTitle,
      });
      return;
    }

    if (paymentInfo) executeEnrolledCourse(course.id, paymentInfo);
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: prev.enrolledIds.includes(course.id)
        ? prev.enrolledIds
        : [course.id, ...prev.enrolledIds],
      lastSession: {
        courseId: course.id,
        nodeId: resolvedNodeId,
        stage: currentStage,
        topicTitle,
        updatedAt: new Date().toISOString(),
      },
    }));
    if (!paymentInfo) showNotice(t('toast.enrolledProgressSaved'));
  };

  const closeFtue = () => {
    try {
      localStorage.setItem(FTUE_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    setFtueActive(false);
  };

  // An assignment used to be able to hold back the certificate. Learners it left waiting get theirs here.
  useEffect(() => {
    if (!session?.authenticated || !user?.email) return;
    const earned = learnerState.certificates || [];
    const newlyEarned = COURSES.filter((course) => {
      const done = learnerState.completedNodeIds?.[course.id] || [];
      return (
        hadRequiredAssignment(course.id) &&
        canIssueCourseCertificate({
          course,
          completedNodeIds: done,
          courseJourney: getCourseJourney(user.email, course.id),
          existingCertificates: earned,
        })
      );
    });
    if (newlyEarned.length === 0) return;
    setLearnerState((prev) => {
      const prevCerts = prev.certificates || [];
      const toAdd = newlyEarned.filter(
        (course) => !prevCerts.some((c) => c.courseId === course.id || c.title === course.title)
      );
      if (toAdd.length === 0) return prev;
      return {
        ...prev,
        certificates: [...toAdd.map(buildCourseCertificate), ...prevCerts],
      };
    });
    if (newlyEarned.some(isModCeria)) setConfettiBurst((n) => n + 1);
    setCertCelebration({
      courseId: newlyEarned[0].id,
      title: newlyEarned[0].title,
      isSchool: isSchoolCourse(newlyEarned[0]),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.email]);

  const handleCompleteNode = (courseId, nodeId) => {
    const course = COURSES.find((c) => c.id === courseId);
    if (!course || !nodeId) return;

    const validNodeIds = new Set(course.nodes.map((n) => n.id));
    if (!validNodeIds.has(nodeId)) return;

    if (!isAuthenticated) {
      markGuestModuleCompleted(courseId, nodeId);
      return;
    }

    const prevNodes = learnerState.completedNodeIds[courseId] || [];
    const nextNodes = Array.from(new Set([...prevNodes, nodeId]));
    const courseJourney = getCourseJourney(user?.email, course.id);
    const shouldIssueCert = canIssueCourseCertificate({
      course,
      completedNodeIds: nextNodes,
      courseJourney,
      existingCertificates: learnerState.certificates || [],
    });
    if (shouldIssueCert && isModCeria(course)) setConfettiBurst((n) => n + 1);

    const allCompleted = course.nodes.every((n) => nextNodes.includes(n.id));
    const alreadyHasCert = (learnerState.certificates || []).some(
      (c) => c.courseId === course.id || c.title === course.title
    );

    setLearnerState((prev) => {
      const existingNodes = prev.completedNodeIds[courseId] || [];
      const mergedNodes = Array.from(new Set([...existingNodes, nodeId]));

      // Update streak at most once per calendar day (prevents duplicate quiz-resubmit farming)
      const todayKey = getLocalDateKey(0);
      const yesterdayKey = getLocalDateKey(-1);
      const prevDate = prev.lastActivityDate || null;
      let nextStreak = 1;
      if (prevDate === todayKey) {
        nextStreak = Math.max(1, prev.streak || 1);
      } else if (prevDate === yesterdayKey) {
        nextStreak = (prev.streak || 0) + 1;
      }

      let nextCertificates = prev.certificates || [];
      if (
        canIssueCourseCertificate({
          course,
          completedNodeIds: mergedNodes,
          courseJourney,
          existingCertificates: nextCertificates,
        })
      ) {
        nextCertificates = [buildCourseCertificate(course), ...nextCertificates];
      }

      return {
        ...prev,
        streak: nextStreak,
        lastActivityDate: todayKey,
        completedNodeIds: {
          ...prev.completedNodeIds,
          [courseId]: mergedNodes,
        },
        certificates: nextCertificates,
      };
    });

    if (shouldIssueCert) {
      setCertCelebration({
        courseId: course.id,
        title: course.title,
        isSchool: isSchoolCourse(course),
      });
    } else if (allCompleted && !alreadyHasCert && !courseMeetsCertificateQuizRequirement(course)) {
      showNotice(
        lang === 'ms'
          ? 'Semua modul selesai! Sijil memerlukan kuiz rasmi (5+ soalan).'
          : 'All modules completed! Certificate requires a 5+ question scored quiz.'
      );
    } else if (!prevNodes.includes(nodeId)) {
      showNotice(
        t('toast.chapterCompleted', {
          done: nextNodes.length,
          total: course.nodes.length,
        })
      );
    }
  };

  /** Strip a deleted course (or one of its modules) from a learner state snapshot. */
  const pruneLearnerState = (state, courseId, moduleId = null) => {
    if (!state) return state;
    if (moduleId) {
      const nodes = state.completedNodeIds?.[courseId];
      if (!nodes || !nodes.includes(moduleId)) return state;
      return {
        ...state,
        completedNodeIds: { ...state.completedNodeIds, [courseId]: nodes.filter((id) => id !== moduleId) },
        lastSession:
          state.lastSession?.courseId === courseId && state.lastSession?.nodeId === moduleId
            ? null
            : state.lastSession,
      };
    }
    const { [courseId]: _done, ...completedNodeIds } = state.completedNodeIds || {};
    const { [courseId]: _meta, ...enrollmentMeta } = state.enrollmentMeta || {};
    return {
      ...state,
      enrolledIds: (state.enrolledIds || []).filter((id) => id !== courseId),
      completedNodeIds,
      enrollmentMeta,
      lastSession: state.lastSession?.courseId === courseId ? null : state.lastSession,
    };
  };

  const pruneAllLearnerSnapshots = (courseId, moduleId = null) => {
    setLearnerState((prev) => pruneLearnerState(prev, courseId, moduleId));
    setUserSessions((prev) => {
      const next = {};
      Object.entries(prev || {}).forEach(([email, snap]) => {
        next[email] = snap?.learnerState
          ? { ...snap, learnerState: pruneLearnerState(snap.learnerState, courseId, moduleId) }
          : snap;
      });
      try {
        localStorage.setItem(USER_SESSIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCourseDeleted = (courseId) => {
    pruneAllLearnerSnapshots(courseId);
    setSavedByOwner((prev) =>
      Object.fromEntries(Object.entries(prev).map(([owner, ids]) => [owner, ids.filter((id) => id !== courseId)]))
    );
    setCourseRatings((prev) => {
      if (!prev[courseId]) return prev;
      const { [courseId]: _removed, ...rest } = prev;
      return rest;
    });
    deleteThreadsForCourse(courseId);
    deleteForumsForCourse(courseId);
    deleteAssignmentsForCourse(courseId);
    if (introCourseId === courseId) setIntroCourseId(null);
  };

  const handleModuleDeleted = (courseId, moduleId) => {
    pruneAllLearnerSnapshots(courseId, moduleId);
  };

  const handleSignOut = () => {
    setSession(null);
    setUser(DEFAULT_USER);
    setLearnerState(EMPTY_LEARNER_STATE);
    setSettingsOpen(false);
    setIntroCourseId(null);
    setEnrollmentReceipt(null);
    setActiveLesson(null);
    setLearnerPreview(false);
    setActiveTab('profile');
    showNotice(t('toast.signedOut'));
  };

  const handleSwitchRole = () => {
    handleSignOut();
    openSignIn(null);
  };

  const handlePreviewAsLearner = () => {
    setLearnerPreview(true);
    setActiveTab('catalog');
  };

  const handleExitLearnerPreview = () => {
    setIntroCourseId(null);
    setActiveLesson(null);
    setEnrollmentReceipt(null);
    setLearnerPreview(false);
    setActiveTab('ins-overview');
  };

  const handleCycleOrganization = () => {
    setActiveOrgId((prev) => {
      const idx = ORGANIZATIONS.findIndex((o) => o.id === prev);
      const nextOrg = ORGANIZATIONS[(idx + 1) % ORGANIZATIONS.length];
      showNotice(t('toast.workspaceSwitched', { name: nextOrg.shortLabel }));
      return nextOrg.id;
    });
  };

  const handleResumeCourseDirect = (course, overrideStage = undefined) => {
    if (!course) return;
    const ownerEmail = isAuthenticated ? user.email : null;
    const saved = getCourseJourney(ownerEmail, course.id);
    const done = visibleCompletedNodeIds[course.id] || [];
    const savedNode = saved?.moduleId
      ? course.nodes.find((n) => n.id === saved.moduleId)
      : null;
    const nextNode =
      savedNode ||
      course.nodes.find((n) => !done.includes(n.id)) ||
      course.nodes[course.nodes.length - 1];
    const targetStage =
      typeof overrideStage === 'number'
        ? overrideStage
        : savedNode && typeof saved.stage === 'number'
        ? saved.stage
        : 0;
    openLessonWithOptionalFtue(course, nextNode, false, targetStage, nextNode?.label);
  };

  // Step 2: Build "Sambung belajar" card for top of DiscoverTab when any course is in progress
  const catalogResumeCard = useMemo(() => {
    const ownerEmail = isAuthenticated ? user.email : null;
    const ownerJ = getOwnerJourney(ownerEmail);
    const candidateIds = Array.from(
      new Set([
        ownerJ.lastActiveCourseId,
        visibleLastSession?.courseId,
        ...visibleEnrolledIds,
      ].filter(Boolean))
    );
    for (const cid of candidateIds) {
      const course = COURSES.find((c) => c.id === cid);
      if (!course || !course.nodes?.length) continue;
      const doneNodes = isAuthenticated
        ? visibleCompletedNodeIds[cid] || []
        : ownerJ.completedModules?.[cid] || [];
      const saved = ownerJ.courses?.[cid];
      const allDone = doneNodes.length >= course.nodes.length;
      if (allDone) continue;
      if (!isAuthenticated && !saved && doneNodes.length === 0) continue;

      const mod =
        (saved?.moduleId && course.syllabusModules?.find((m) => m.id === saved.moduleId)) ||
        course.syllabusModules?.find((m) => !doneNodes.includes(m.id)) ||
        course.syllabusModules?.[0];
      const stages = getStagesForCourse(course, lang, mod);
      const stageObj = stages.find((s) => s.key === (saved?.stage ?? 0)) || stages[0];
      const modPct = computeModuleProgressPct({
        completedStageKeys: saved?.completedStagesByModule?.[mod?.id] || [],
        validStageKeys: stages.map((s) => s.key),
        modulePassed: doneNodes.includes(mod?.id),
      });
      const coursePct =
        doneNodes.length > 0
          ? Math.round((doneNodes.length / course.nodes.length) * 100)
          : Math.round(modPct / course.nodes.length);

      return {
        course,
        progressPct: coursePct,
        subtitle: mod ? `${mod.title} · ${stageObj.label}` : stageObj.label,
      };
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user.email, visibleLastSession, visibleEnrolledIds, visibleCompletedNodeIds, journeyVersion, lang]);

  const handleOpenPathwayFromSearch = (roleId) => {
    setSelectedPathwayId(roleId);
    setPathwayViewMode('detail');
    setActiveTab('pathways');
  };

  const introCourse = introCourseId
    ? COURSES.find((c) => c.id === introCourseId) || null
    : null;
  const introProgressPct = introCourse
    ? Math.round(
        ((visibleCompletedNodeIds[introCourse.id] || []).length /
          Math.max(1, introCourse.nodes.length)) *
          100
      )
    : 0;

  const showMainTopBar =
    !(activeTab === 'pathways' && pathwayViewMode === 'detail');

  return (
    <div
      className={`${
        isDarkTheme ? 'theme-dark' : ''
      } ${colorTheme !== 'uum' ? `theme-${colorTheme}` : ''} w-full h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] flex justify-center overflow-hidden`}
    >
      {confettiBurst > 0 && <Confetti key={confettiBurst} />}
      <OfflineBanner />
      <CertificateCelebration
        courseTitle={certCelebration?.title}
        isSchool={Boolean(certCelebration?.isSchool)}
        onClose={() => setCertCelebration(null)}
        onViewCertificate={() => {
          setPreviewCertCourseId(certCelebration?.courseId || null);
          setCertCelebration(null);
          setActiveLesson(null);
          setIntroCourseId(null);
          setActiveTab('profile');
        }}
      />
      <div className="w-full max-w-[430px] h-full bg-[var(--bg-canvas)] relative overflow-hidden">
        {phase === 'splash' && (
          <SplashScreen
            onComplete={() => {
              if (!isAuthenticated && !getLearnerPrefs().onboarded) {
                setPhase('launch');
              } else {
                setPhase('shell');
              }
            }}
          />
        )}

        {phase === 'launch' && (
          <LaunchOnboardingScreen
            onExploreGuest={(prefs) => {
              updateLearnerPrefs(prefs);
              setPhase('shell');
              setActiveTab('catalog');
            }}
            onOpenSignIn={(prefs) => {
              updateLearnerPrefs(prefs);
              setPhase('shell');
              setActiveTab('catalog');
              openSignIn(null, 'login');
            }}
            onOpenRegister={(prefs) => {
              updateLearnerPrefs(prefs);
              setPhase('shell');
              setActiveTab('catalog');
              openSignIn(null, 'register');
            }}
          />
        )}

        {phase === 'shell' && (
          <>
            {/* Compact Contextual Top Header on 5 Main Tabs */}
            {showMainTopBar && (
              <AppTopBar
                activeTab={activeTab}
                user={user}
                isAuthenticated={isAuthenticated}
                hasUnreadNotif={showUnreadDot}
                onOpenNotifications={() => {
                  if (instructorMode) {
                    const now = Date.now();
                    setActivitySeenAt(now);
                    try {
                      localStorage.setItem(ACTIVITY_SEEN_KEY, String(now));
                    } catch {
                      /* storage unavailable */
                    }
                  }
                  setNotificationsOpen(true);
                }}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {/* Floating Notice Toast */}
            {globalNotice && (
              <div
                role="status"
                className="pointer-events-none fixed bottom-20 left-1/2 -translate-x-1/2 z-[80] max-w-[390px] px-4 py-2 rounded-full bg-[var(--inverse-surface)] text-[var(--inverse-on-surface)] text-[13px] font-display font-medium shadow-lg flex items-center gap-2 whitespace-nowrap"
              >
                <CheckCircle size={16} weight="fill" className="text-[#68dba9] shrink-0" aria-hidden="true" />
                <span className="truncate">{globalNotice}</span>
              </div>
            )}

            <main key={activeTab} className="fade-in w-full h-full overflow-hidden">
              {instructorMode && activeTab === 'ins-overview' && (
                <InstructorDashboardTab
                  user={user}
                  stats={instructorStats}
                  attention={instructorAttention}
                  onCreateCourse={() => {
                    setCreateCourseRequest((n) => n + 1);
                    setActiveTab('ins-courses');
                  }}
                  onPreviewAsLearner={handlePreviewAsLearner}
                  onGoCourses={() => setActiveTab('ins-courses')}
                  onGoGrading={() => {
                    setGradeFocusRequest((n) => n + 1);
                    setActiveTab('ins-courses');
                  }}
                  onOpenLearners={(subTab) => {
                    setLearnersSubTab(subTab);
                    setActiveTab('ins-learners');
                  }}
                />
              )}

              {instructorMode && activeTab === 'ins-courses' && (
                <InstructorCoursesTab
                  user={user}
                  courses={instructorCourses}
                  enrollmentRows={instructorRows}
                  openCreateRequest={createCourseRequest}
                  gradeFocusRequest={gradeFocusRequest}
                  onNotify={showNotice}
                  onCourseDeleted={handleCourseDeleted}
                  onModuleDeleted={handleModuleDeleted}
                />
              )}

              {instructorMode && activeTab === 'ins-learners' && (
                <InstructorLearnersTab
                  initialSubTab={learnersSubTab}
                  user={user}
                  courses={instructorCourses}
                  enrollmentRows={instructorRows}
                  feedbackThreads={instructorThreads}
                />
              )}

              {!instructorMode && activeTab === 'catalog' && (
                <DiscoverTab
                  isAuthenticated={isAuthenticated}
                  user={session}
                  learnerPrefs={learnerPrefs}
                  onChangeLearnerPrefs={updateLearnerPrefs}
                  resumeCard={catalogResumeCard}
                  enrolledIds={visibleEnrolledIds}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onResumeCourse={handleResumeCourseDirect}
                  completedModules={isAuthenticated ? completedNodeIds : getOwnerJourney(null).completedModules}
                  onOpenTopic={handleOpenTopicFromSearch}
                />
              )}

              {!instructorMode && activeTab === 'pathways' && (
                <CareerTab
                  isAuthenticated={isAuthenticated}
                  enrolledIds={visibleEnrolledIds}
                  completedNodeIds={visibleCompletedNodeIds}
                  selectedPathwayId={selectedPathwayId}
                  viewMode={pathwayViewMode}
                  onChangeViewMode={setPathwayViewMode}
                  onSelectPathwayId={setSelectedPathwayId}
                  onEnrollTrack={handleEnrollTrack}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                />
              )}

              {!instructorMode && activeTab === 'courses' && (
                <LearnTab
                  isAuthenticated={isAuthenticated}
                  enrolledIds={visibleEnrolledIds}
                  savedIds={savedIds}
                  lastSession={visibleLastSession}
                  onOpenSignIn={() => openSignIn(null)}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onToggleSaveCourse={handleToggleSaveCourse}
                  onRateCourse={handleRequestRateCourse}
                  onShareCourse={handleShareCourse}
                  onUnenrollCourse={(course) => setCourseToUnenroll(course)}
                  completedNodeIds={visibleCompletedNodeIds}
                  onGoCatalog={() => setActiveTab('catalog')}
                  onGoProfile={() => setActiveTab('profile')}
                  onStartNode={(course, node, initialStage, topicTitle) =>
                    openLessonWithOptionalFtue(
                      course,
                      node,
                      false,
                      initialStage,
                      topicTitle
                    )
                  }
                  onReplayTutorial={(course) =>
                    openLessonWithOptionalFtue(course, course.nodes[0], true)
                  }
                />
              )}

              {!instructorMode && activeTab === 'search' && (
                <SearchTab
                  enrolledIds={visibleEnrolledIds}
                  courseRatings={courseRatings}
                  recentSearches={recentSearches}
                  onAddRecentSearch={handleAddRecentSearch}
                  onRemoveRecentSearch={handleRemoveRecentSearch}
                  onClearRecentSearches={handleClearRecentSearches}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onOpenTopic={handleOpenTopicFromSearch}
                  onOpenPathway={handleOpenPathwayFromSearch}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  previewCertCourseId={previewCertCourseId}
                  onPreviewCertShown={() => setPreviewCertCourseId(null)}
                  isAuthenticated={isAuthenticated}
                  user={user}
                  streak={visibleStreak}
                  studyTime={formatTotalDuration(
                    COURSES.flatMap((c) =>
                      (c.syllabusModules || []).filter((m) => visibleCompletedNodeIds[c.id]?.includes(m.id))
                    )
                  )}
                  enrolledCount={visibleEnrolledIds.length}
                  certificates={visibleCertificates}
                  onOpenSignIn={() => openSignIn(null)}
                  onGoCatalog={() => setActiveTab('catalog')}
                  onGoCourses={() => setActiveTab('courses')}
                  isInstructor={instructorMode}
                  instructorStats={instructorStats}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onPreviewAsLearner={handlePreviewAsLearner}
                  onSwitchRole={handleSwitchRole}
                  onSignOut={handleSignOut}
                />
              )}
            </main>

            <BottomDock
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              variant={instructorMode ? 'instructor' : 'learner'}
            />

            {learnerPreview && isInstructor && (
              <button
                type="button"
                onClick={handleExitLearnerPreview}
                data-testid="exit-learner-preview"
                className="pressable fixed right-3 z-30 h-9 pl-3 pr-3.5 rounded-full bg-[var(--inverse-surface)] text-[var(--inverse-on-surface)] text-[12px] font-display font-semibold shadow-lg inline-flex items-center gap-1.5"
                style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))' }}
              >
                <ChalkboardTeacher size={15} weight="bold" aria-hidden="true" />
                <span>{t('instructor.exitPreview')}</span>
              </button>
            )}

            {/* Notifications Bottom Sheet */}
            <BottomSheet
              open={notificationsOpen}
              onClose={() => setNotificationsOpen(false)}
              title={instructorMode ? t('instructor.recentActivity') : t('notif.title')}
            >
              {instructorMode ? (
                <div className="max-h-[65dvh] overflow-y-auto scroll-contain no-scrollbar">
                  <InstructorActivityList items={instructorActivity} />
                </div>
              ) : (
              <div className="space-y-2.5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="p-3.5 rounded-2xl bg-[var(--bg-subtle)] flex items-start gap-3"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                      <Bell size={18} weight="duotone" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">
                        {t(`notif.item${n}.title`)}
                      </p>
                      <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed">
                        {t(`notif.item${n}.body`)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              )}
            </BottomSheet>

            {/* Course Detail Screen */}
            <ScreenTransition covered={Boolean(activeLesson || enrollmentReceipt || authModalOpen)}>
              {introCourse && (
                <CourseIntroductionScreen
                  course={introCourse}
                  isAuthenticated={isAuthenticated}
                  isEnrolled={visibleEnrolledIds.includes(introCourse.id)}
                  hasPaid={isAuthenticated && Boolean(paymentFor(learnerState, introCourse.id))}
                  hasFullAccess={isInstructor || visibleEnrolledIds.includes(introCourse.id)}
                  isSaved={savedIds.includes(introCourse.id)}
                  progressPct={introProgressPct}
                  completedNodeIds={
                    isAuthenticated
                      ? visibleCompletedNodeIds[introCourse.id] || []
                      : getOwnerJourney(null).completedModules?.[introCourse.id] || []
                  }
                  userRating={courseRatings[introCourse.id]}
                  initialOpenEnrollConfirm={autoOpenEnrollConfirm}
                  onConsumeInitialEnrollConfirm={consumeAutoOpenEnrollConfirm}
                  onRegisterBackHandler={registerIntroBackHandler}
                  onBack={() => setIntroCourseId(null)}
                  onToggleSave={handleToggleSaveCourse}
                  onEnroll={handleEnrollCourse}
                  onEnterCourse={handleEnterCourseFromIntro}
                  onOpenModule={(courseObj, modIdx) => {
                    const targetNode = courseObj.nodes[modIdx] || courseObj.nodes[0];
                    setIntroCourseId(null);
                    openLessonWithOptionalFtue(courseObj, targetNode, false, 0, targetNode?.label);
                  }}
                  onOpenModuleAtStage={(courseObj, modIdx, stageKey) => {
                    const targetNode = courseObj.nodes[modIdx] || courseObj.nodes[0];
                    setIntroCourseId(null);
                    openLessonWithOptionalFtue(courseObj, targetNode, false, stageKey, targetNode?.label);
                  }}
                  onSubmitRating={handleSaveCourseRating}
                  user={user}
                  onRequireSignIn={() => openSignIn(null)}
                />
              )}
            </ScreenTransition>

            {/* Enrollment Success Receipt Screen */}
            <ScreenTransition layer="z-[55]">
              {enrollmentReceipt && (
                <EnrollmentSuccessScreen
                  course={enrollmentReceipt.course}
                  refCode={enrollmentReceipt.refCode}
                  paymentInfo={enrollmentReceipt.paymentInfo}
                  inLesson={Boolean(activeLesson)}
                  onStartLearning={() => {
                    const target = enrollmentReceipt.course;
                    setEnrollmentReceipt(null);
                    if (activeLesson) return;
                    openLessonWithOptionalFtue(target, target.nodes[0], false, 0, target.nodes[0]?.label);
                  }}
                  onViewMyCourses={() => {
                    setEnrollmentReceipt(null);
                    setActiveLesson(null);
                    setActiveTab('courses');
                  }}
                  onClose={() => {
                    setEnrollmentReceipt(null);
                    if (!activeLesson) setActiveTab('courses');
                  }}
                />
              )}
            </ScreenTransition>

            {/* 4-Stage Lesson Player */}
            <ScreenTransition covered={Boolean(enrollmentReceipt || authModalOpen)}>
              {activeLesson && (
                <LessonPlayer
                  // Looked up again, so an open lesson follows a language change.
                  course={COURSES.find((c) => c.id === activeLesson.course.id) || activeLesson.course}
                  node={activeLesson.node}
                  initialStage={activeLesson.initialStage}
                  completedNodeIds={
                    isAuthenticated
                      ? visibleCompletedNodeIds[activeLesson.course.id] || []
                      : getOwnerJourney(null).completedModules?.[activeLesson.course.id] || []
                  }
                  isAuthenticated={isAuthenticated}
                  isEnrolled={visibleEnrolledIds.includes(activeLesson.course.id)}
                  hasPaid={isAuthenticated && Boolean(paymentFor(learnerState, activeLesson.course.id))}
                  hasFullAccess={isInstructor || visibleEnrolledIds.includes(activeLesson.course.id)}
                  ftueActive={ftueActive}
                  onFtueNext={closeFtue}
                  onFtueSkip={closeFtue}
                  onReplayTutorial={() => setFtueActive(true)}
                  onStageChange={handleLessonStageChange}
                  onEnrollFromTopic={handleEnrollFromTopic}
                  onOpenCourseIntro={(courseId) => {
                    setActiveLesson(null);
                    setFtueActive(false);
                    setIntroCourseId(courseId);
                  }}
                  onClose={() => {
                    setActiveLesson(null);
                    setFtueActive(false);
                  }}
                  onCompleteNode={handleCompleteNode}
                  onOpenProfileCerts={() => setActiveTab('profile')}
                  user={user}
                />
              )}
            </ScreenTransition>

            {/* Account Settings Modal */}
            <ScreenTransition layer="z-50" covered={authModalOpen}>
              {settingsOpen && (
                <SettingsModal
                  isAuthenticated={isAuthenticated}
                  user={user}
                  verifyCurrentPassword={async (currentPass) => {
                    const normalizedEmail = user.email.toLowerCase();
                    const account =
                      registeredAccounts.find((acc) => acc.email.toLowerCase() === normalizedEmail) ||
                      (DEMO_MODE && DEMO_ACCOUNTS.find((acc) => acc.email.toLowerCase() === normalizedEmail));
                    // Google-only accounts have no password yet, so any current value is accepted.
                    if (!account || (!account.password && !account.passwordHash)) return true;
                    return verifyAccountPassword(account, currentPass);
                  }}
                  activeOrgId={activeOrgId}
                  onOpenSignIn={() => openSignIn(null)}
                  onUpdateProfile={handleUpdateProfile}
                  onUpdatePassword={async (newPass) => {
                    const passwordHash = await hashPassword(user.email, newPass);
                    setRegisteredAccounts((prev) =>
                      prev.map((acc) =>
                        acc.email.toLowerCase() === user.email.toLowerCase()
                          ? withoutPassword({ ...acc, passwordHash, passwordSalt: undefined })
                          : acc
                      )
                    );
                  }}
                  onCycleOrganization={handleCycleOrganization}
                  appearance={appearance}
                  onChangeAppearance={setAppearance}
                  colorTheme={colorTheme}
                  onChangeColorTheme={setColorTheme}
                  onReplayTutorial={() => {
                    try {
                      localStorage.removeItem(FTUE_STORAGE_KEY);
                    } catch {
                      // ignore
                    }
                    const targetCourse =
                      COURSES.find((c) => c.id === visibleEnrolledIds[0]) || COURSES.find((c) => !isComingSoon(c.id));
                    openLessonWithOptionalFtue(targetCourse, targetCourse.nodes[0], true);
                  }}
                  // Only for testing with the demo accounts: one tap clears the courses, without asking.
                  onClearEnrollments={isDemoUser ? () => {
                    setLearnerState((prev) => ({
                      ...prev,
                      enrolledIds: [],
                      lastSession: null,
                    }));
                    setActiveTab(instructorMode ? 'ins-overview' : 'courses');
                  } : undefined}
                  onSignOut={handleSignOut}
                  isInstructor={isInstructor}
                  onSwitchRole={handleSwitchRole}
                  learnerPrefs={learnerPrefs}
                  onChangeLearnerPrefs={updateLearnerPrefs}
                  onClose={() => setSettingsOpen(false)}
                />
              )}
            </ScreenTransition>

            {/* Course Focus Onboarding */}
            {isFocusOnboardingOpen && (
              <CourseFocusOnboardingScreen
                learnerName={user.name}
                initialSelectedIds={initialFocusIds}
                onComplete={handleCompleteCourseFocus}
                onSkip={handleSkipCourseFocus}
              />
            )}

            {/* Sign In / Create Account Overlay */}
            <ScreenTransition layer="z-[60]">
              {authModalOpen && (
                <div className="h-full bg-[var(--bg-canvas)]">
                  <WelcomeLoginScreen
                    initialTab={authModalInitialTab}
                    learnerPrefs={learnerPrefs}
                    onChangeLearnerPrefs={updateLearnerPrefs}
                    onAuthenticate={handleAuthenticate}
                    onRegister={handleRegister}
                    onGoogleSignIn={handleGoogleSignIn}
                    onClose={() => {
                      setAuthModalOpen(false);
                      setPendingAuthAction(null);
                    }}
                  />
                </div>
              )}
            </ScreenTransition>

            {/* Shared Course Actions Modals */}
            <RateCourseModal
              course={courseToRate}
              isEnrolled={
                courseToRate ? visibleEnrolledIds.includes(courseToRate.id) : false
              }
              existingRating={
                courseToRate ? courseRatings[courseToRate.id] : null
              }
              onSubmit={handleSaveCourseRating}
              onEnrollFirst={(course) => setIntroCourseId(course.id)}
              onClose={() => setCourseToRate(null)}
            />

            <UnenrollConfirmModal
              course={courseToUnenroll}
              payment={courseToUnenroll ? paymentFor(learnerState, courseToUnenroll.id) : null}
              onConfirm={handleConfirmUnenroll}
              onClose={() => setCourseToUnenroll(null)}
            />
          </>
        )}
      </div>
    </div>
  );
}

/** The lesson player never runs a final that is too short, so the modules' own quizzes decide instead. */
const hasScoredFinal = (course) => (course.finalAssessments || []).length >= MIN_SCORED_QUESTIONS;

function courseMeetsCertificateQuizRequirement(course) {
  if (!course) return false;
  if (hasScoredFinal(course)) return true;
  const modsWithQuiz = (course.syllabusModules || []).filter((m) => (m.quizzes || []).length > 0);
  return modsWithQuiz.length > 0 && modsWithQuiz.every((m) => m.quizzes.length >= MIN_SCORED_QUESTIONS);
}

function getFinalAssessmentHostModuleId(course, completedNodeIds = []) {
  const validIds = new Set((course?.nodes || []).map((n) => n.id));
  for (let i = completedNodeIds.length - 1; i >= 0; i -= 1) {
    if (validIds.has(completedNodeIds[i])) return completedNodeIds[i];
  }
  const syllabus = course?.syllabusModules || [];
  if (syllabus.length > 0) return syllabus[syllabus.length - 1].id;
  const nodes = course?.nodes || [];
  return nodes.length > 0 ? nodes[nodes.length - 1].id : null;
}

function hasPassedCourseFinalAssessment(course, courseJourney, completedNodeIds = []) {
  if (!course) return false;
  const moduleScores = courseJourney?.moduleScores || {};
  if (hasScoredFinal(course)) {
    const scoreRecords = Object.values(moduleScores);
    if (scoreRecords.some((record) => record?.finalAssessmentPassed === true)) {
      return true;
    }
    const hostModuleId = getFinalAssessmentHostModuleId(course, completedNodeIds);
    const hostRecord = hostModuleId ? moduleScores[hostModuleId] : null;
    if (hostRecord && !Object.prototype.hasOwnProperty.call(hostRecord, 'finalAssessmentPassed')) {
      return hostRecord.passed === true;
    }
    return false;
  }
  const modsWithQuiz = (course.syllabusModules || []).filter((m) => (m.quizzes || []).length > 0);
  return modsWithQuiz.length > 0 && modsWithQuiz.every((m) => moduleScores[m.id]?.passed === true);
}

function canIssueCourseCertificate({
  course,
  completedNodeIds = [],
  courseJourney = null,
  existingCertificates = [],
}) {
  // Like the website's test version: no certificate until the course opens.
  if (!course || isComingSoon(course.id)) return false;
  const alreadyHasCert = existingCertificates.some(
    (c) => c.courseId === course.id || c.title === course.title
  );
  if (alreadyHasCert) return false;

  const allDone =
    Array.isArray(course.nodes) &&
    course.nodes.length > 0 &&
    course.nodes.every((n) => completedNodeIds.includes(n.id));
  if (!allDone) return false;

  if (!courseMeetsCertificateQuizRequirement(course)) return false;
  if (!hasPassedCourseFinalAssessment(course, courseJourney, completedNodeIds)) return false;

  return true;
}

/**
 * Build certificate record for a completed course (Group 4 rules):
 * - School courses: "Sijil Tamat Kursus" (never called a verified UUM certificate).
 * - Professional courses: UUM CoPED certificate with device-generated "ID Sijil" (no "verified" claim until web LMS checks it).
 */
function buildCourseCertificate(course) {
  const school = isSchoolCourse(course);
  const shortTag = String(course.badgeCode || course.courseCode || 'COPED')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  return {
    id: `cert-${course.id}-${Date.now()}`,
    courseId: course.id,
    certKind: school ? 'school_completion' : 'professional_uum',
    certLabel: school ? 'Sijil Tamat Kursus' : 'Sijil UUM CoPED',
    title: course.title,
    issuer: school
      ? 'Program Matematik Sekolah · CoPED PULSE'
      : `${course.institution || 'Universiti Utara Malaysia · CoPED'} · CoPED PULSE`,
    completedAt: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    grade: 'Lulus',
    verifyCode: `${school ? 'STK' : 'CP'}-${shortTag}-${Math.floor(1000 + Math.random() * 9000)}`,
  };
}

export default function App() {
  return (
    <ScreenErrorBoundary>
      <I18nProvider>
        <AppShell />
      </I18nProvider>
    </ScreenErrorBoundary>
  );
}
