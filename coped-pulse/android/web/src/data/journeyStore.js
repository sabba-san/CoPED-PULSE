import { useSyncExternalStore } from 'react';

/**
 * Persistent Learner Journey Store (v2.9.6):
 * 1. Learner track & school level preference (changeable anytime in Settings).
 * 2. Per-owner ('guest' or normalized user email) exact module/stage/quiz resume state.
 * 3. Non-destructive Guest -> Account merge: keeps the FURTHEST progress per module,
 *    never overwrites further account progress, and clears guest data immediately after merge.
 */

const PREFS_KEY = 'coped_pulse_learner_prefs_v1';
const JOURNEY_KEY = 'coped_pulse_journey_v1';

const DEFAULT_PREFS = {
  track: 'professional', // 'professional' | 'school'
  schoolLevel: 'kids',   // 'kids' (Tahun 1-3) | 'teen' (Tingkatan 1/4/5) | 'addmath'
  interests: [],         // topic ids from interestTopics.js, for every group
  onboarded: false,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

let prefsState = { ...DEFAULT_PREFS, ...readStorage(PREFS_KEY, DEFAULT_PREFS) };
let journeyMap = readStorage(JOURNEY_KEY, {});
let version = 0;
const listeners = new Set();

function emit() {
  version += 1;
  listeners.forEach((fn) => fn());
}

export function useJourneyVersion() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => version
  );
}

export function ownerKey(email) {
  const cleaned = String(email || '').trim().toLowerCase();
  return cleaned ? `user:${cleaned}` : 'guest';
}

export function getLearnerPrefs() {
  return prefsState;
}

export function updateLearnerPrefs(patch) {
  prefsState = { ...prefsState, ...patch };
  writeStorage(PREFS_KEY, prefsState);
  emit();
  return prefsState;
}

export function getOwnerJourney(email) {
  const key = ownerKey(email);
  return (
    journeyMap[key] || {
      lastActiveCourseId: null,
      completedModules: {},
      courses: {},
    }
  );
}

export function getCourseJourney(email, courseId) {
  const owner = getOwnerJourney(email);
  return (
    owner.courses?.[courseId] || {
      moduleId: null,
      stage: 0,
      updatedAt: null,
      completedStagesByModule: {},
      moduleScores: {},
      quizDraftByModule: {},
    }
  );
}

export function saveCoursePosition(email, courseId, { moduleId, stage, markCompletedStage = null }) {
  if (!courseId) return;
  const key = ownerKey(email);
  const owner = getOwnerJourney(email);
  const prevCourse = getCourseJourney(email, courseId);
  const modKey = moduleId || prevCourse.moduleId || 'm0';
  const prevStages = prevCourse.completedStagesByModule?.[modKey] || [];
  const nextStages =
    markCompletedStage !== null && markCompletedStage !== undefined
      ? Array.from(new Set([...prevStages, markCompletedStage]))
      : prevStages;

  const now = new Date().toISOString();
  journeyMap = {
    ...journeyMap,
    [key]: {
      ...owner,
      lastActiveCourseId: courseId,
      courses: {
        ...(owner.courses || {}),
        [courseId]: {
          ...prevCourse,
          moduleId: modKey,
          stage: typeof stage === 'number' ? stage : prevCourse.stage ?? 0,
          updatedAt: now,
          completedStagesByModule: {
            ...(prevCourse.completedStagesByModule || {}),
            [modKey]: nextStages,
          },
        },
      },
    },
  };
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();
}

export function markGuestModuleCompleted(courseId, moduleId) {
  if (!courseId || !moduleId) return;
  const owner = getOwnerJourney(null);
  const prev = owner.completedModules?.[courseId] || [];
  if (prev.includes(moduleId)) return;
  journeyMap = {
    ...journeyMap,
    guest: {
      ...owner,
      lastActiveCourseId: courseId,
      completedModules: {
        ...(owner.completedModules || {}),
        [courseId]: [...prev, moduleId],
      },
    },
  };
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();
}

export function saveModuleScore(email, courseId, moduleId, scoreRecord) {
  if (!courseId || !moduleId) return;
  const key = ownerKey(email);
  const owner = getOwnerJourney(email);
  const prevCourse = getCourseJourney(email, courseId);
  const existing = prevCourse.moduleScores?.[moduleId];

  const mergedScore = existing
    ? {
        ...existing,
        ...scoreRecord,
        scorePct: Math.max(existing.scorePct ?? 0, scoreRecord.scorePct ?? 0),
        passed: Boolean(existing.passed || scoreRecord.passed),
        finalAssessmentPassed: Boolean(
          existing.finalAssessmentPassed || scoreRecord.finalAssessmentPassed
        ),
        extraStar: Boolean(existing.extraStar || scoreRecord.extraStar),
      }
    : {
        ...scoreRecord,
        finalAssessmentPassed: Boolean(scoreRecord.finalAssessmentPassed),
      };

  journeyMap = {
    ...journeyMap,
    [key]: {
      ...owner,
      lastActiveCourseId: courseId,
      courses: {
        ...(owner.courses || {}),
        [courseId]: {
          ...prevCourse,
          updatedAt: new Date().toISOString(),
          moduleScores: {
            ...(prevCourse.moduleScores || {}),
            [moduleId]: mergedScore,
          },
        },
      },
    },
  };
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();
}

export function saveQuizDraft(email, courseId, moduleId, draft) {
  if (!courseId || !moduleId) return;
  const key = ownerKey(email);
  const owner = getOwnerJourney(email);
  const prevCourse = getCourseJourney(email, courseId);
  const nextDrafts = { ...(prevCourse.quizDraftByModule || {}) };
  if (draft === null) {
    delete nextDrafts[moduleId];
  } else {
    nextDrafts[moduleId] = { ...draft, updatedAt: new Date().toISOString() };
  }

  journeyMap = {
    ...journeyMap,
    [key]: {
      ...owner,
      lastActiveCourseId: courseId,
      courses: {
        ...(owner.courses || {}),
        [courseId]: {
          ...prevCourse,
          updatedAt: new Date().toISOString(),
          quizDraftByModule: nextDrafts,
        },
      },
    },
  };
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();
}

/** True once a guest has opened a lesson, or finished a module, in this course. */
export function hasGuestProgress(courseId) {
  const { courses, completedModules } = getOwnerJourney(null);
  return Boolean(courses?.[courseId] || completedModules?.[courseId]);
}

/** "Start over": forgets one course for the guest. Accounts and the guest's other courses are not touched. */
export function resetGuestCourse(courseId) {
  const { guest } = journeyMap;
  if (!guest) return;
  const { [courseId]: _modules, ...completedModules } = guest.completedModules || {};
  const { [courseId]: _course, ...courses } = guest.courses || {};
  const lastActiveCourseId = guest.lastActiveCourseId === courseId ? null : guest.lastActiveCourseId;
  journeyMap = { ...journeyMap, guest: { ...guest, lastActiveCourseId, completedModules, courses } };
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();
}

/**
 * Merges guest preview progress into the authenticated user's journey & completedNodeIds.
 * Rule: NEVER overwrite account progress. Keep the furthest progress per module,
 * then clear guest data so the next guest starts fresh.
 */
export function mergeGuestIntoUserJourney({ email, allCourses = [], accountCompletedNodeIds = {} }) {
  const userKey = ownerKey(email);
  if (userKey === 'guest') {
    return { mergedCompletedNodeIds: accountCompletedNodeIds, hadGuestData: false };
  }

  const guest = journeyMap.guest;
  const hasGuestCourses = guest && Object.keys(guest.courses || {}).length > 0;
  const hasGuestModules = guest && Object.keys(guest.completedModules || {}).length > 0;

  if (!hasGuestCourses && !hasGuestModules) {
    return { mergedCompletedNodeIds: accountCompletedNodeIds, hadGuestData: false };
  }

  const courseById = Object.fromEntries((allCourses || []).map((c) => [c.id, c]));
  const acctOwner = getOwnerJourney(email);
  const nextCourses = { ...(acctOwner.courses || {}) };

  const mergedCompletedNodeIds = { ...accountCompletedNodeIds };
  Object.entries(guest.completedModules || {}).forEach(([cid, modIds]) => {
    mergedCompletedNodeIds[cid] = Array.from(
      new Set([...(mergedCompletedNodeIds[cid] || []), ...(modIds || [])])
    );
  });

  Object.entries(guest.courses || {}).forEach(([cid, gCourse]) => {
    const aCourse = nextCourses[cid];
    const courseDef = courseById[cid];
    const modOrder = (modId) => {
      if (!courseDef?.syllabusModules) return 0;
      const idx = courseDef.syllabusModules.findIndex((m) => m.id === modId);
      return idx >= 0 ? idx : 0;
    };

    if (!aCourse) {
      nextCourses[cid] = { ...gCourse };
      return;
    }

    // Union completedStages per module
    const mergedStages = { ...(aCourse.completedStagesByModule || {}) };
    Object.entries(gCourse.completedStagesByModule || {}).forEach(([mid, gStg]) => {
      mergedStages[mid] = Array.from(new Set([...(mergedStages[mid] || []), ...(gStg || [])]));
    });

    // Keep highest / furthest score per module without overwriting passing account scores
    const mergedScores = { ...(aCourse.moduleScores || {}) };
    Object.entries(gCourse.moduleScores || {}).forEach(([mid, gSc]) => {
      const aSc = mergedScores[mid];
      if (!aSc) {
        mergedScores[mid] = gSc;
      } else {
        mergedScores[mid] = {
          ...gSc,
          ...aSc,
          scorePct: Math.max(aSc.scorePct ?? 0, gSc.scorePct ?? 0),
          passed: Boolean(aSc.passed || gSc.passed),
          finalAssessmentPassed: Boolean(aSc.finalAssessmentPassed || gSc.finalAssessmentPassed),
          extraStar: Boolean(aSc.extraStar || gSc.extraStar),
        };
      }
    });

    // Keep quiz draft with more answered questions (never overwrite an existing account draft that has progress)
    const mergedDrafts = { ...(aCourse.quizDraftByModule || {}) };
    Object.entries(gCourse.quizDraftByModule || {}).forEach(([mid, gDr]) => {
      const aDr = mergedDrafts[mid];
      const aCount = Object.keys(aDr?.answersByQId || {}).length;
      const gCount = Object.keys(gDr?.answersByQId || {}).length;
      if (!aDr || (aCount === 0 && gCount > 0) || (gCount > aCount && (gDr?.cursor ?? 0) > (aDr?.cursor ?? 0))) {
        mergedDrafts[mid] = gDr;
      }
    });

    // Keep whichever resume position (moduleOrder, stage) is further ahead
    const aOrder = modOrder(aCourse.moduleId);
    const gOrder = modOrder(gCourse.moduleId);
    const pickGuestPos =
      !aCourse.moduleId ||
      gOrder > aOrder ||
      (gOrder === aOrder && (gCourse.stage ?? 0) > (aCourse.stage ?? 0));

    nextCourses[cid] = {
      ...aCourse,
      moduleId: pickGuestPos ? gCourse.moduleId : aCourse.moduleId,
      stage: pickGuestPos ? gCourse.stage : aCourse.stage,
      updatedAt: pickGuestPos ? gCourse.updatedAt || aCourse.updatedAt : aCourse.updatedAt,
      completedStagesByModule: mergedStages,
      moduleScores: mergedScores,
      quizDraftByModule: mergedDrafts,
    };
  });

  const nextMap = {
    ...journeyMap,
    [userKey]: {
      ...acctOwner,
      lastActiveCourseId: acctOwner.lastActiveCourseId || guest.lastActiveCourseId || null,
      courses: nextCourses,
    },
  };
  delete nextMap.guest;
  journeyMap = nextMap;
  writeStorage(JOURNEY_KEY, journeyMap);
  emit();

  return { mergedCompletedNodeIds, hadGuestData: true };
}
