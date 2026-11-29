import React, { useEffect, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { RateCourseModal, UnenrollConfirmModal } from './components/CourseActionModals';
import { SettingsModal } from './components/SettingsModal';
import { COURSES, INITIAL_CERTIFICATES, ORGANIZATIONS } from './data/curriculum';
import { CourseIntroductionScreen } from './screens/CourseIntroductionScreen';
import { LessonPlayer } from './screens/LessonPlayer';
import { SplashScreen } from './screens/SplashScreen';
import { WelcomeLoginScreen } from './screens/WelcomeLoginScreen';
import { CareerTab } from './screens/tabs/CareerTab';
import { DiscoverTab } from './screens/tabs/DiscoverTab';
import { LearnTab } from './screens/tabs/LearnTab';
import { ProfileTab } from './screens/tabs/ProfileTab';

const FTUE_STORAGE_KEY = 'coped_pulse_guide_v2_done';
const THEME_STORAGE_KEY = 'coped_pulse_appearance_v2';
const PROFILE_STORAGE_KEY = 'coped_pulse_profile_v2';
const RATINGS_STORAGE_KEY = 'coped_pulse_ratings_v2';
const TARGET_STORAGE_KEY = 'coped_pulse_target_v2';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [phase, setPhase] = useState('splash');
  const [activeTab, setActiveTab] = useState('catalog');
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  // Persisted user profile (name, email, phone, photoDataUrl, password)
  const [user, setUser] = useState(() =>
    readJson(PROFILE_STORAGE_KEY, {
      name: 'Nadia Rahman',
      email: 'nadia.rahman@uum.edu.my',
      phone: '+60 12-482 9104',
      photoDataUrl: null,
      roleLabel: 'Enrolled Learner · UUM CoPED',
      password: 'coped2026',
    })
  );

  // Course state
  const [enrolledIds, setEnrolledIds] = useState(['uum-cs-python', 'kssm-t1-math']);
  const [activeCourseId, setActiveCourseId] = useState('uum-cs-python');
  const [completedNodeIds, setCompletedNodeIds] = useState({
    'uum-cs-python': ['n1'],
    'kssm-t1-math': ['n1'],
  });
  const [xp, setXp] = useState(240);
  const [streak, setStreak] = useState(5);
  const [certificates, setCertificates] = useState(INITIAL_CERTIFICATES);

  // Persisted course ratings { [courseId]: { rating, review, updatedAt } }
  const [courseRatings, setCourseRatings] = useState(() =>
    readJson(RATINGS_STORAGE_KEY, {})
  );

  // Persisted Global Learning Target (all courses)
  const [targetState, setTargetState] = useState(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const saved = readJson(TARGET_STORAGE_KEY, null);
    if (saved && saved.dateKey === todayKey) return saved;
    return {
      dailyGoal: saved?.dailyGoal ?? 3,
      todayCount: 1,
      weeklyGoal: saved?.weeklyGoal ?? 'regular',
      goalReminder: saved?.goalReminder ?? false,
      dateKey: todayKey,
    };
  });

  // Navigation overlays & shared modals
  const [introCourseId, setIntroCourseId] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [ftueActive, setFtueActive] = useState(false);
  const [ftueStep, setFtueStep] = useState(0);
  const [courseToRate, setCourseToRate] = useState(null);
  const [courseToUnenroll, setCourseToUnenroll] = useState(null);
  const [globalNotice, setGlobalNotice] = useState('');

  const showNotice = (msg) => {
    setGlobalNotice(msg);
    setTimeout(() => setGlobalNotice(''), 2600);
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
      // ignore quota errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(courseRatings));
    } catch {
      // ignore
    }
  }, [courseRatings]);

  useEffect(() => {
    try {
      localStorage.setItem(TARGET_STORAGE_KEY, JSON.stringify(targetState));
    } catch {
      // ignore
    }
  }, [targetState]);

  const handleLogin = (loggedUser) => {
    setUser((prev) => ({
      ...prev,
      name: loggedUser.name,
      email: loggedUser.email,
      phone: loggedUser.phone ?? prev.phone ?? '',
      roleLabel: loggedUser.roleLabel,
      password: loggedUser.password || prev.password || 'coped2026',
    }));
    setXp(loggedUser.xp ?? 120);
    setStreak(loggedUser.streak ?? 1);

    if (loggedUser.defaultCourseId) {
      setEnrolledIds((prev) =>
        prev.includes(loggedUser.defaultCourseId)
          ? prev
          : [loggedUser.defaultCourseId, ...prev]
      );
      setActiveCourseId(loggedUser.defaultCourseId);
      setActiveTab('courses');
    } else {
      setActiveTab('catalog');
    }
    setPhase('shell');
  };

  const handleEnrollCourse = (courseId) => {
    setEnrolledIds((prev) => (prev.includes(courseId) ? prev : [courseId, ...prev]));
    setActiveCourseId(courseId);
    setIntroCourseId(null);
    setActiveTab('courses');
    showNotice('Enrolled in course.');
  };

  const handleEnterCourseFromIntro = (courseId) => {
    setActiveCourseId(courseId);
    setIntroCourseId(null);
    setActiveTab('courses');
  };

  const handleEnrollTrack = (courseIds) => {
    setEnrolledIds((prev) => Array.from(new Set([...courseIds, ...prev])));
    if (courseIds.length > 0) {
      setActiveCourseId(courseIds[0]);
    }
    setActiveTab('courses');
    showNotice('Enrolled in pathway courses.');
  };

  const handleConfirmUnenroll = (courseId) => {
    setEnrolledIds((prev) => {
      const next = prev.filter((id) => id !== courseId);
      if (activeCourseId === courseId) {
        setActiveCourseId(next[0] || null);
      }
      return next;
    });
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

  const openLessonWithOptionalFtue = (course, node, forceTutorial = false) => {
    let done = false;
    try {
      done = localStorage.getItem(FTUE_STORAGE_KEY) === 'true';
    } catch {
      done = true;
    }
    setActiveLesson({ course, node });
    if (forceTutorial || !done) {
      setFtueStep(0);
      setFtueActive(true);
    } else {
      setFtueActive(false);
    }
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
    setXp((prev) => prev + gainedXp);
    setTargetState((prev) => ({
      ...prev,
      todayCount: prev.todayCount + 1,
    }));

    const course = COURSES.find((c) => c.id === courseId);

    setCompletedNodeIds((prev) => {
      const existing = prev[courseId] || [];
      const toAdd = grantCertificate && course ? course.nodes.map((n) => n.id) : [nodeId];
      const merged = Array.from(new Set([...existing, ...toAdd]));
      return { ...prev, [courseId]: merged };
    });

    if (grantCertificate && course) {
      setCertificates((prev) => {
        if (prev.some((c) => c.courseId === course.id || c.title === course.title)) {
          return prev;
        }
        const shortTag = course.badgeCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        return [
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
          ...prev,
        ];
      });
    }
  };

  const handleCycleOrganization = () => {
    setActiveOrgId((prev) => {
      const idx = ORGANIZATIONS.findIndex((o) => o.id === prev);
      return ORGANIZATIONS[(idx + 1) % ORGANIZATIONS.length].id;
    });
  };

  const introCourse = introCourseId
    ? COURSES.find((c) => c.id === introCourseId) || null
    : null;
  const introProgressPct = introCourse
    ? Math.round(
        ((completedNodeIds[introCourse.id] || []).length / introCourse.nodes.length) * 100
      )
    : 0;

  return (
    <div
      className={`${
        isDarkTheme ? 'theme-dark' : ''
      } w-full h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] flex justify-center overflow-hidden`}
    >
      <div className="w-full max-w-[460px] h-full bg-[var(--bg-canvas)] relative overflow-hidden">
        {phase === 'splash' && (
          <SplashScreen onComplete={() => setPhase('login')} />
        )}

        {phase === 'login' && <WelcomeLoginScreen onLogin={handleLogin} />}

        {phase === 'shell' && (
          <>
            {/* Transient Floating Notice */}
            {globalNotice && (
              <div
                role="status"
                className="fixed top-3 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-[420px] px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] text-xs font-display font-semibold text-[var(--text-primary)] shadow-md text-center"
                style={{ marginTop: 'env(safe-area-inset-top, 0px)' }}
              >
                {globalNotice}
              </div>
            )}

            <main className="w-full h-full overflow-hidden">
              {activeTab === 'catalog' && (
                <DiscoverTab
                  enrolledIds={enrolledIds}
                  courseRatings={courseRatings}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onRateCourse={(course) => setCourseToRate(course)}
                  onShareCourse={handleShareCourse}
                  onUnenrollCourse={(course) => setCourseToUnenroll(course)}
                />
              )}

              {activeTab === 'courses' && (
                <LearnTab
                  enrolledIds={enrolledIds}
                  activeCourseId={activeCourseId}
                  onSelectCourse={setActiveCourseId}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                  onRateCourse={(course) => setCourseToRate(course)}
                  onShareCourse={handleShareCourse}
                  onUnenrollCourse={(course) => setCourseToUnenroll(course)}
                  completedNodeIds={completedNodeIds}
                  xp={xp}
                  streak={streak}
                  onGoCatalog={() => setActiveTab('catalog')}
                  onStartNode={(course, node) =>
                    openLessonWithOptionalFtue(course, node, false)
                  }
                  onReplayTutorial={(course) =>
                    openLessonWithOptionalFtue(course, course.nodes[0], true)
                  }
                />
              )}

              {activeTab === 'pathways' && (
                <CareerTab
                  enrolledIds={enrolledIds}
                  completedNodeIds={completedNodeIds}
                  onEnrollTrack={handleEnrollTrack}
                  onOpenCourseIntro={(courseId) => setIntroCourseId(courseId)}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  user={user}
                  xp={xp}
                  streak={streak}
                  enrolledCount={enrolledIds.length}
                  certificates={certificates}
                  dailyGoal={targetState.dailyGoal}
                  todayCount={targetState.todayCount}
                  weeklyGoal={targetState.weeklyGoal}
                  goalReminder={targetState.goalReminder}
                  onChangeDailyGoal={(dailyGoal) =>
                    setTargetState((prev) => ({ ...prev, dailyGoal }))
                  }
                  onChangeWeeklyGoal={(weeklyGoal) =>
                    setTargetState((prev) => ({ ...prev, weeklyGoal }))
                  }
                  onToggleGoalReminder={(goalReminder) =>
                    setTargetState((prev) => ({ ...prev, goalReminder }))
                  }
                  onOpenSettings={() => setSettingsOpen(true)}
                  onGoCatalog={() => setActiveTab('catalog')}
                />
              )}
            </main>

            <BottomDock activeTab={activeTab} onChangeTab={setActiveTab} />

            {/* Dedicated Course Introduction Screen */}
            {introCourse && (
              <CourseIntroductionScreen
                course={introCourse}
                isEnrolled={enrolledIds.includes(introCourse.id)}
                progressPct={introProgressPct}
                userRating={courseRatings[introCourse.id]}
                onBack={() => setIntroCourseId(null)}
                onEnroll={handleEnrollCourse}
                onEnterCourse={handleEnterCourseFromIntro}
                onSubmitRating={handleSaveCourseRating}
                onRateModal={(course) => setCourseToRate(course)}
                onShare={handleShareCourse}
                onUnenroll={(course) => setCourseToUnenroll(course)}
              />
            )}

            {/* Lesson Studio Player */}
            {activeLesson && (
              <LessonPlayer
                course={activeLesson.course}
                node={activeLesson.node}
                ftueActive={ftueActive}
                ftueStep={ftueStep}
                onFtueNext={handleFtueNext}
                onFtueSkip={handleFtueSkip}
                onReplayTutorial={() => {
                  setFtueStep(0);
                  setFtueActive(true);
                }}
                onClose={() => {
                  setActiveLesson(null);
                  setFtueActive(false);
                }}
                onCompleteNode={handleCompleteNode}
                onOpenProfileCerts={() => setActiveTab('profile')}
              />
            )}

            {/* Account Settings (Photo, Phone, Password, Appearance) */}
            {settingsOpen && (
              <SettingsModal
                user={user}
                savedPassword={user.password}
                activeOrgId={activeOrgId}
                onUpdateProfile={(patch) =>
                  setUser((prev) => ({ ...prev, ...patch }))
                }
                onUpdatePassword={(newPass) =>
                  setUser((prev) => ({ ...prev, password: newPass }))
                }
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
                    COURSES.find((c) => c.id === activeCourseId) || COURSES[0];
                  openLessonWithOptionalFtue(targetCourse, targetCourse.nodes[0], true);
                }}
                onClearEnrollments={() => {
                  setEnrolledIds([]);
                  setActiveCourseId(null);
                  setActiveTab('courses');
                }}
                onSignOut={() => {
                  setSettingsOpen(false);
                  setIntroCourseId(null);
                  setActiveLesson(null);
                  setPhase('login');
                }}
                onClose={() => setSettingsOpen(false)}
              />
            )}

            {/* Shared Course Actions Modals (Rate & Unenroll) */}
            <RateCourseModal
              course={courseToRate}
              isEnrolled={
                courseToRate ? enrolledIds.includes(courseToRate.id) : false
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
