import React, { useEffect, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { RateCourseModal, UnenrollConfirmModal } from './components/CourseActionModals';
import { SettingsModal } from './components/SettingsModal';
import {
  COURSES,
  DEFAULT_RECENT_SEARCHES,
  INITIAL_CERTIFICATES,
  ORGANIZATIONS,
  PATHWAY_ROLES,
} from './data/curriculum';
import { DEMO_ACCOUNTS } from './data/demoAccounts';
import { CourseFocusOnboardingScreen } from './screens/CourseFocusOnboardingScreen';
import { CourseIntroductionScreen } from './screens/CourseIntroductionScreen';
import { LessonPlayer } from './screens/LessonPlayer';
import { SplashScreen } from './screens/SplashScreen';
import { WelcomeLoginScreen } from './screens/WelcomeLoginScreen';
import { CareerTab } from './screens/tabs/CareerTab';
import { DiscoverTab } from './screens/tabs/DiscoverTab';
import { LearnTab } from './screens/tabs/LearnTab';
import { ProfileTab } from './screens/tabs/ProfileTab';
import { SearchTab } from './screens/tabs/SearchTab';

// TODO(security): Demo quick access is enabled by default for QA testing.
// Build with VITE_DEMO_MODE=false before production release to disable demo accounts.
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

const FTUE_STORAGE_KEY = 'coped_pulse_guide_v2_done';
const THEME_STORAGE_KEY = 'coped_pulse_appearance_v2';
const PROFILE_STORAGE_KEY = 'coped_pulse_profile_v2';
const SESSION_STORAGE_KEY = 'coped_pulse_session_v2';
const ACCOUNTS_STORAGE_KEY = 'coped_pulse_accounts_v2';
const RATINGS_STORAGE_KEY = 'coped_pulse_ratings_v2';
const LEARNER_STATE_STORAGE_KEY = 'coped_pulse_learner_state_v2';
const USER_SESSIONS_STORAGE_KEY = 'coped_pulse_user_sessions_v2';
const PATHWAY_STORAGE_KEY = 'coped_pulse_pathway_v2';
const RECENT_SEARCHES_STORAGE_KEY = 'coped_pulse_recent_searches_v2';

const DEFAULT_LEARNER_STATE = {
  enrolledIds: ['uum-cs-python', 'kssm-t1-math', 'uum-capm-prep'],
  completedNodeIds: {
    'uum-cs-python': ['n1', 'n2'],
    'kssm-t1-math': ['n1'],
    'uum-capm-prep': [],
  },
  xp: 240,
  streak: 5,
  certificates: INITIAL_CERTIFICATES,
  lastSession: {
    courseId: 'uum-cs-python',
    nodeId: 'n3',
    stage: 1,
    topicTitle: 'Interactive Python Runner',
    updatedAt: '2026-11-30T08:00:00.000Z',
  },
};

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

export default function App() {
  const [session, setSession] = useState(() => readJson(SESSION_STORAGE_KEY, null));
  const [phase, setPhase] = useState('splash');
  const [activeTab, setActiveTab] = useState('catalog');
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Dismissible Sign-In overlay + pending action resume for Explore-First guest mode
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [pendingAuthAction, setPendingAuthAction] = useState(null);
  const [initialFocusIds, setInitialFocusIds] = useState([]);

  const [appearance, setAppearance] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch {
      return 'light';
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );

  const [activeOrgId, setActiveOrgId] = useState(ORGANIZATIONS[0].id);

  // Selected pathway role & view mode (starts unselected so no chip is pre-highlighted)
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

  // Local registered accounts directory for offline email uniqueness and login check
  const [registeredAccounts, setRegisteredAccounts] = useState(() =>
    readJson(ACCOUNTS_STORAGE_KEY, [])
  );

  // Persisted active user profile
  const [user, setUser] = useState(() =>
    readJson(PROFILE_STORAGE_KEY, {
      name: 'Nadia Rahman',
      email: 'nadia.rahman@uum.edu.my',
      phone: '',
      photoDataUrl: null,
      roleLabel: 'Enrolled Learner · UUM CoPED',
      password: '',
    })
  );

  // Persisted per-account session store { [email]: { user, learnerState } }
  const [userSessions, setUserSessions] = useState(() =>
    readJson(USER_SESSIONS_STORAGE_KEY, {})
  );

  // Persisted learner progress (only surfaced when authenticated)
  const [learnerState, setLearnerState] = useState(() =>
    readJson(LEARNER_STATE_STORAGE_KEY, DEFAULT_LEARNER_STATE)
  );

  const enrolledIds = learnerState.enrolledIds || [];
  const completedNodeIds = learnerState.completedNodeIds || {};
  const xp = learnerState.xp ?? 0;
  const streak = learnerState.streak ?? 0;
  const certificates = learnerState.certificates || [];
  const lastSession = learnerState.lastSession || null;

  const [recentSearches, setRecentSearches] = useState(() =>
    readJson(RECENT_SEARCHES_STORAGE_KEY, DEFAULT_RECENT_SEARCHES)
  );

  // Persisted course ratings { [courseId]: { rating, review, updatedAt } }
  const [courseRatings, setCourseRatings] = useState(() =>
    readJson(RATINGS_STORAGE_KEY, {})
  );

  // Navigation overlays & shared modals
  const [introCourseId, setIntroCourseId] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [ftueActive, setFtueActive] = useState(false);
  const [ftueStep, setFtueStep] = useState(0);
  const [courseToRate, setCourseToRate] = useState(null);
  const [courseToUnenroll, setCourseToUnenroll] = useState(null);
  const [globalNotice, setGlobalNotice] = useState('');

  const isAuthenticated = Boolean(session?.authenticated);
  const isFocusOnboardingOpen = Boolean(
    isAuthenticated && session?.focusOnboardingPending
  );
  const visibleEnrolledIds = isAuthenticated ? enrolledIds : [];
  const visibleCompletedNodeIds = isAuthenticated ? completedNodeIds : {};
  const visibleXp = isAuthenticated ? xp : 0;
  const visibleStreak = isAuthenticated ? streak : 0;
  const visibleCertificates = isAuthenticated ? certificates : [];
  const visibleLastSession = isAuthenticated ? lastSession : null;

  const showNotice = (msg) => {
    setGlobalNotice(msg);
    setTimeout(() => setGlobalNotice(''), 2600);
  };

  const openSignIn = (action = null) => {
    setPendingAuthAction(action);
    setAuthModalOpen(true);
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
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
      meta.setAttribute('content', isDarkTheme ? '#0F172A' : '#F8FAFC');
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

  // Persist active user's full session snapshot per email so switching/reopening restores it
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

  // Android WebView hardware back-button handler
  useEffect(() => {
    window.__copedHandleBack = () => {
      if (authModalOpen) {
        setAuthModalOpen(false);
        setPendingAuthAction(null);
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
        setIntroCourseId(null);
        return true;
      }
      if (activeTab === 'pathways' && pathwayViewMode === 'detail') {
        setPathwayViewMode('picker');
        return true;
      }
      if (activeTab !== 'catalog') {
        setActiveTab('catalog');
        return true;
      }
      return false;
    };
    return () => {
      delete window.__copedHandleBack;
    };
  }, [
    authModalOpen,
    isFocusOnboardingOpen,
    courseToRate,
    courseToUnenroll,
    settingsOpen,
    activeLesson,
    introCourseId,
    activeTab,
    pathwayViewMode,
  ]);

  const executeEnrolledCourse = (courseId) => {
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: prev.enrolledIds.includes(courseId)
        ? prev.enrolledIds
        : [courseId, ...prev.enrolledIds],
    }));
    setIntroCourseId(null);
    setActiveTab('courses');
    showNotice('Enrolled in course.');
  };

  const executeEnrollTrack = (courseIds) => {
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: Array.from(new Set([...courseIds, ...prev.enrolledIds])),
    }));
    setActiveTab('courses');
    showNotice('Enrolled in pathway courses.');
  };

  const completeSessionEntry = (
    loggedUser,
    { isNewAccount = false, isDemoAccount = false } = {}
  ) => {
    const normalizedEmail = loggedUser.email.trim().toLowerCase();
    const savedSnapshot = !isNewAccount ? userSessions[normalizedEmail] : null;

    setUser((prev) => ({
      ...(savedSnapshot?.user || prev),
      name: loggedUser.name || savedSnapshot?.user?.name || prev.name,
      email: loggedUser.email,
      phone: savedSnapshot?.user?.phone ?? loggedUser.phone ?? '',
      roleLabel: savedSnapshot?.user?.roleLabel || loggedUser.roleLabel,
      password: loggedUser.password || savedSnapshot?.user?.password || prev.password || '',
    }));

    setSession({
      authenticated: true,
      email: loggedUser.email,
      signedInAt: new Date().toISOString(),
      focusOnboardingPending: Boolean(isNewAccount),
    });

    const action = pendingAuthAction;
    setPendingAuthAction(null);
    setAuthModalOpen(false);

    if (isNewAccount) {
      const preselectedIds =
        action?.type === 'enroll-course' || action?.type === 'enroll-topic'
          ? [action.courseId]
          : action?.type === 'enroll-track'
          ? action.courseIds
          : [];
      setInitialFocusIds(preselectedIds);
      setIntroCourseId(null);
      setActiveLesson(null);
      setLearnerState({
        enrolledIds: [],
        completedNodeIds: {},
        xp: loggedUser.xp ?? 50,
        streak: loggedUser.streak ?? 1,
        certificates: [],
        lastSession: null,
      });
      return;
    }

    const baseState = savedSnapshot?.learnerState
      ? savedSnapshot.learnerState
      : isDemoAccount
      ? {
          enrolledIds: loggedUser.defaultCourseId
            ? [loggedUser.defaultCourseId]
            : DEFAULT_LEARNER_STATE.enrolledIds,
          completedNodeIds: DEFAULT_LEARNER_STATE.completedNodeIds,
          xp: loggedUser.xp ?? 120,
          streak: loggedUser.streak ?? 1,
          certificates: INITIAL_CERTIFICATES,
          lastSession: loggedUser.defaultCourseId
            ? (() => {
                const c = COURSES.find((item) => item.id === loggedUser.defaultCourseId);
                const firstNode = c?.nodes?.[1] || c?.nodes?.[0];
                return c && firstNode
                  ? {
                      courseId: c.id,
                      nodeId: firstNode.id,
                      stage: firstNode.stage,
                      topicTitle: firstNode.label,
                      updatedAt: new Date().toISOString(),
                    }
                  : null;
              })()
            : DEFAULT_LEARNER_STATE.lastSession,
        }
      : learnerState;

    const extraIds =
      action?.type === 'enroll-course' || action?.type === 'enroll-topic'
        ? [action.courseId]
        : action?.type === 'enroll-track'
        ? action.courseIds
        : [];
    const defaultIds =
      baseState.enrolledIds.length === 0 && loggedUser.defaultCourseId
        ? [loggedUser.defaultCourseId]
        : [];

    const nextTopicSession =
      action?.type === 'enroll-topic'
        ? {
            courseId: action.courseId,
            nodeId: action.nodeId,
            stage: action.stage ?? 0,
            topicTitle: action.topicTitle,
            updatedAt: new Date().toISOString(),
          }
        : baseState.lastSession || null;

    setLearnerState({
      ...baseState,
      enrolledIds: Array.from(
        new Set([...extraIds, ...baseState.enrolledIds, ...defaultIds])
      ),
      xp: baseState.xp ?? loggedUser.xp ?? 120,
      streak: baseState.streak || loggedUser.streak || 1,
      lastSession: nextTopicSession,
    });

    if (action?.type === 'enroll-topic') {
      const targetCourse = COURSES.find((c) => c.id === action.courseId);
      const targetNode =
        targetCourse?.nodes.find((n) => n.id === action.nodeId) ||
        targetCourse?.nodes[0];
      if (targetCourse && targetNode) {
        setActiveLesson({
          course: targetCourse,
          node: targetNode,
          initialStage: action.stage ?? targetNode.stage,
          topicTitle: action.topicTitle || targetNode.label,
        });
      }
      showNotice('Signed in and enrolled. Progress is now saved.');
    } else if (action?.type === 'enroll-course') {
      setIntroCourseId(null);
      setActiveTab('courses');
      showNotice('Signed in and enrolled in course.');
    } else if (action?.type === 'enroll-track') {
      setActiveTab('courses');
      showNotice('Signed in and enrolled in pathway.');
    } else if (action?.type === 'rate-course') {
      const targetCourse = COURSES.find((c) => c.id === action.courseId);
      if (targetCourse) setCourseToRate(targetCourse);
    } else {
      showNotice(`Welcome back, ${loggedUser.name.split(' ')[0]}.`);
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
    showNotice('Courses added to My Courses.');
  };

  const handleSkipCourseFocus = () => {
    setSession((prev) =>
      prev ? { ...prev, focusOnboardingPending: false } : prev
    );
    setInitialFocusIds([]);
    setActiveTab('catalog');
  };

  const handleAuthenticate = async ({ email, password, demoAccount = null }) => {
    await delay(220);

    if (DEMO_MODE && demoAccount) {
      completeSessionEntry(demoAccount, { isDemoAccount: true });
      return { ok: true };
    }

    const normalized = email.trim().toLowerCase();

    // Check locally registered accounts first
    const savedAcc = registeredAccounts.find(
      (acc) => acc.email.toLowerCase() === normalized
    );
    if (savedAcc) {
      if (savedAcc.password && savedAcc.password !== password) {
        return { ok: false, message: 'Incorrect password for this account.' };
      }
      completeSessionEntry(savedAcc);
      return { ok: true };
    }

    // Check demo accounts only when VITE_DEMO_MODE is enabled
    if (DEMO_MODE) {
      const matchedDemo = DEMO_ACCOUNTS.find(
        (acc) => acc.email.toLowerCase() === normalized
      );
      if (matchedDemo) {
        if (matchedDemo.password !== password) {
          return { ok: false, message: 'Incorrect password for this demo account.' };
        }
        completeSessionEntry(matchedDemo);
        return { ok: true };
      }
    }

    const derivedName = normalized
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    completeSessionEntry({
      name: derivedName,
      email: email.trim(),
      phone: '',
      password,
      roleLabel: 'Enrolled Learner · UUM CoPED',
      defaultCourseId: 'uum-cs-python',
      xp: 120,
      streak: 1,
    });
    return { ok: true };
  };

  const handleRegister = async ({ name, email, password }) => {
    await delay(260);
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
        message: 'This email address is already registered. Try logging in instead.',
      };
    }

    const newAccount = {
      name,
      email: email.trim(),
      phone: '',
      password,
      roleLabel: 'Enrolled Learner · UUM CoPED',
      defaultCourseId: null,
      xp: 50,
      streak: 1,
    };

    setRegisteredAccounts((prev) => [newAccount, ...prev]);
    completeSessionEntry(newAccount, { isNewAccount: true });
    return { ok: true };
  };

  const handleEnrollCourse = (courseId) => {
    if (!isAuthenticated) {
      openSignIn({ type: 'enroll-course', courseId });
      return;
    }
    executeEnrolledCourse(courseId);
  };

  const handleEnterCourseFromIntro = (courseId) => {
    const course = COURSES.find((c) => c.id === courseId);
    setIntroCourseId(null);
    setActiveTab('courses');
    if (course && isAuthenticated) {
      const done = completedNodeIds[course.id] || [];
      const nextNode =
        course.nodes.find((n) => !done.includes(n.id)) ||
        course.nodes[course.nodes.length - 1];
      openLessonWithOptionalFtue(course, nextNode, false);
    }
  };

  const handleEnrollTrack = (courseIds) => {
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
    setLearnerState((prev) => ({
      ...prev,
      enrolledIds: prev.enrolledIds.filter((id) => id !== courseId),
      lastSession:
        prev.lastSession?.courseId === courseId ? null : prev.lastSession,
    }));
    showNotice('Unenrolled from course.');
  };

  const handleSaveCourseRating = (courseId, { rating, review }) => {
    setCourseRatings((prev) => ({
      ...prev,
      [courseId]: {
        rating,
        review,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    }));
    showNotice('Rating submitted.');
  };

  const handleShareCourse = async (course) => {
    const shareText = `${course.title} (${course.institution}) · Learn on CoPED PULSE`;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: course.title, text: shareText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        showNotice('Course link copied to clipboard.');
      } else {
        showNotice(`Ready to share: ${course.title}`);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        showNotice('Could not share right now. Please try again.');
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

    if (forceTutorial || !done) {
      setFtueStep(0);
      setFtueActive(true);
    } else {
      setFtueActive(false);
    }
  };

  const handleLessonStageChange = (nextStage) => {
    if (!activeLesson || !isAuthenticated) return;
    if (!enrolledIds.includes(activeLesson.course.id)) return;
    setLearnerState((prev) => ({
      ...prev,
      lastSession: {
        courseId: activeLesson.course.id,
        nodeId: activeLesson.node?.id || activeLesson.course.nodes[0].id,
        stage: nextStage,
        topicTitle: activeLesson.topicTitle || activeLesson.node?.label || activeLesson.course.unitTitle,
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

  const handleEnrollFromTopic = (course, node, currentStage) => {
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
    showNotice('Enrolled in course. Progress is now saved.');
  };

  const handleFtueNext = () => {
    if (ftueStep >= 2) {
      try {
        localStorage.setItem(FTUE_STORAGE_KEY, 'true');
      } catch {
        // ignore
      }
      setFtueActive(false);
      setFtueStep(0);
      return;
    }
    setFtueStep((prev) => prev + 1);
  };

  const handleFtueSkip = () => {
    try {
      localStorage.setItem(FTUE_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    setFtueActive(false);
    setFtueStep(0);
  };

  const handleCompleteNode = (courseId, nodeId, gainedXp, grantCertificate = false) => {
    const course = COURSES.find((c) => c.id === courseId);

    setLearnerState((prev) => {
      const existingNodes = prev.completedNodeIds[courseId] || [];
      const toAdd =
        grantCertificate && course ? course.nodes.map((n) => n.id) : [nodeId];
      const mergedNodes = Array.from(new Set([...existingNodes, ...toAdd]));

      let nextCertificates = prev.certificates || [];
      if (grantCertificate && course) {
        const alreadyEarned = nextCertificates.some(
          (c) => c.courseId === course.id || c.title === course.title
        );
        if (!alreadyEarned) {
          const shortTag = course.badgeCode
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
            .slice(0, 6);
          nextCertificates = [
            {
              id: `cert-${course.id}-${Date.now()}`,
              courseId: course.id,
              title: course.title,
              issuer: `${course.institution} · CoPED PULSE`,
              completedAt: new Date().toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              }),
              grade: '100%',
              verifyCode: `UUM-${shortTag}-${Math.floor(1000 + Math.random() * 9000)}`,
            },
            ...nextCertificates,
          ];
        }
      }

      return {
        ...prev,
        xp: (prev.xp || 0) + gainedXp,
        streak: Math.max(1, prev.streak || 0),
        completedNodeIds: {
          ...prev.completedNodeIds,
          [courseId]: mergedNodes,
        },
        certificates: nextCertificates,
      };
    });
  };

  const handleCycleOrganization = () => {
    setActiveOrgId((prev) => {
      const idx = ORGANIZATIONS.findIndex((o) => o.id === prev);
      const nextOrg = ORGANIZATIONS[(idx + 1) % ORGANIZATIONS.length];
      showNotice(`Workspace: ${nextOrg.shortLabel}`);
      return nextOrg.id;
    });
  };

  const handleResumeCourseDirect = (course) => {
    if (!course) return;
    const done = visibleCompletedNodeIds[course.id] || [];
    const nextNode =
      course.nodes.find((n) => !done.includes(n.id)) ||
      course.nodes[course.nodes.length - 1];
    openLessonWithOptionalFtue(course, nextNode, false);
  };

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
          introCourse.nodes.length) *
          100
      )
    : 0;

  return (
    <div
      className={`${
        isDarkTheme ? 'theme-dark' : ''
      } w-full h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] flex justify-center overflow-hidden`}
    >
      <div className="w-full max-w-[430px] h-full bg-[var(--bg-canvas)] relative overflow-hidden">
        {phase === 'splash' && (
          <SplashScreen onComplete={() => setPhase('shell')} />
        )}

        {phase === 'shell' && (
          <>
            {/* Transient Floating Notice (1px border, zero shadow) */}
            {globalNotice && (
              <div
                role="status"
                className="fixed top-3 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-[398px] px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] text-xs font-display font-semibold text-[var(--text-primary)] text-center"
                style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}
              >
                {globalNotice}
              </div>
            )}

            <main className="w-full h-full overflow-hidden">
              {activeTab === 'catalog' && (
                <DiscoverTab
                  isAuthenticated={isAuthenticated}
                  streak={visibleStreak}
                  xp={visibleXp}
                  enrolledIds={visibleEnrolledIds}
                  completedNodeIds={visibleCompletedNodeIds}
                  courseRatings={courseRatings}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onResumeCourse={handleResumeCourseDirect}
                  onRateCourse={handleRequestRateCourse}
                  onShareCourse={handleShareCourse}
                  onUnenrollCourse={(course) => setCourseToUnenroll(course)}
                />
              )}

              {activeTab === 'pathways' && (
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

              {activeTab === 'courses' && (
                <LearnTab
                  isAuthenticated={isAuthenticated}
                  streak={visibleStreak}
                  xp={visibleXp}
                  activeOrgId={activeOrgId}
                  enrolledIds={visibleEnrolledIds}
                  lastSession={visibleLastSession}
                  onOpenSignIn={() => openSignIn(null)}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onRateCourse={handleRequestRateCourse}
                  onShareCourse={handleShareCourse}
                  onUnenrollCourse={(course) => setCourseToUnenroll(course)}
                  completedNodeIds={visibleCompletedNodeIds}
                  onGoCatalog={() => setActiveTab('catalog')}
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

              {activeTab === 'search' && (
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
                  isAuthenticated={isAuthenticated}
                  user={user}
                  streak={visibleStreak}
                  xp={visibleXp}
                  enrolledCount={visibleEnrolledIds.length}
                  certificates={visibleCertificates}
                  onOpenSignIn={() => openSignIn(null)}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onGoCatalog={() => setActiveTab('catalog')}
                  onGoCourses={() => setActiveTab('courses')}
                />
              )}
            </main>

            <BottomDock activeTab={activeTab} onChangeTab={setActiveTab} />

            {/* Dedicated Course Introduction Screen */}
            {introCourse && (
              <CourseIntroductionScreen
                course={introCourse}
                isAuthenticated={isAuthenticated}
                isEnrolled={visibleEnrolledIds.includes(introCourse.id)}
                progressPct={introProgressPct}
                userRating={courseRatings[introCourse.id]}
                onBack={() => setIntroCourseId(null)}
                onEnroll={handleEnrollCourse}
                onEnterCourse={handleEnterCourseFromIntro}
                onSubmitRating={handleSaveCourseRating}
                onRateModal={handleRequestRateCourse}
                onShare={handleShareCourse}
                onUnenroll={(course) => setCourseToUnenroll(course)}
              />
            )}

            {/* Lesson Studio Player */}
            {activeLesson && (
              <LessonPlayer
                course={activeLesson.course}
                node={activeLesson.node}
                initialStage={activeLesson.initialStage}
                isAuthenticated={isAuthenticated}
                isEnrolled={visibleEnrolledIds.includes(activeLesson.course.id)}
                ftueActive={ftueActive}
                ftueStep={ftueStep}
                onFtueNext={handleFtueNext}
                onFtueSkip={handleFtueSkip}
                onReplayTutorial={() => {
                  setFtueStep(0);
                  setFtueActive(true);
                }}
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
              />
            )}

            {/* Account / App Settings Modal */}
            {settingsOpen && (
              <SettingsModal
                isAuthenticated={isAuthenticated}
                user={user}
                savedPassword={user.password}
                activeOrgId={activeOrgId}
                onOpenSignIn={() => openSignIn(null)}
                onUpdateProfile={(patch) =>
                  setUser((prev) => ({ ...prev, ...patch }))
                }
                onUpdatePassword={(newPass) => {
                  setUser((prev) => ({ ...prev, password: newPass }));
                  setRegisteredAccounts((prev) =>
                    prev.map((acc) =>
                      acc.email.toLowerCase() === user.email.toLowerCase()
                        ? { ...acc, password: newPass }
                        : acc
                    )
                  );
                }}
                onCycleOrganization={handleCycleOrganization}
                appearance={appearance}
                onChangeAppearance={setAppearance}
                onReplayTutorial={() => {
                  try {
                    localStorage.removeItem(FTUE_STORAGE_KEY);
                  } catch {
                    // ignore
                  }
                  const targetCourse =
                    COURSES.find((c) => c.id === visibleEnrolledIds[0]) || COURSES[0];
                  openLessonWithOptionalFtue(targetCourse, targetCourse.nodes[0], true);
                }}
                onClearEnrollments={() => {
                  setLearnerState((prev) => ({
                    ...prev,
                    enrolledIds: [],
                    lastSession: null,
                  }));
                  setActiveTab('courses');
                }}
                onSignOut={() => {
                  setSession(null);
                  setSettingsOpen(false);
                  setIntroCourseId(null);
                  setActiveLesson(null);
                  setActiveTab('profile');
                  showNotice('Signed out. You can still explore as a guest.');
                }}
                onClose={() => setSettingsOpen(false)}
              />
            )}

            {/* One-Time Post-Registration Course Focus Picker */}
            {isFocusOnboardingOpen && (
              <CourseFocusOnboardingScreen
                learnerName={user.name}
                initialSelectedIds={initialFocusIds}
                onComplete={handleCompleteCourseFocus}
                onSkip={handleSkipCourseFocus}
              />
            )}

            {/* Dismissible Sign-In / Create Account Overlay */}
            {authModalOpen && (
              <div className="fixed inset-0 z-[60] bg-[var(--bg-canvas)]">
                <WelcomeLoginScreen
                  onAuthenticate={handleAuthenticate}
                  onRegister={handleRegister}
                  onClose={() => {
                    setAuthModalOpen(false);
                    setPendingAuthAction(null);
                  }}
                />
              </div>
            )}

            {/* Shared Course Actions Modals (Rate & Unenroll) */}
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
              onConfirm={handleConfirmUnenroll}
              onClose={() => setCourseToUnenroll(null)}
            />
          </>
        )}
      </div>
    </div>
  );
}
