// Central learning rules & domain classification for CoPED PULSE v2.9.6

import { CAPM_LABS } from '../data/capmLabs.js';
import { getPaperTask } from '../data/paperScan.js';
import { SCHOOL_ACTIVITIES } from '../data/schoolActivities.js';

export const PASS_MARK = 100;

/** Vibe Coding is for beginners, so 4 out of 5 passes. Every other course keeps PASS_MARK. */
export const passMarkFor = (course) => (course?.id === 'web-25' ? 80 : PASS_MARK);

export const MIN_SCORED_QUESTIONS = 5;

// Listed in the catalogue but closed to new learners until the real content arrives.
const COMING_SOON_COURSE_IDS = new Set(['web-25']);

// Lessons still being written or approved: visitors cannot open or list them. Remove the id to bring back the free trial.
const UNAPPROVED_COURSE_IDS = new Set(['web-25']);

export function isComingSoon(courseId) {
  return COMING_SOON_COURSE_IDS.has(courseId);
}

export function coursePriceLabel(course, t) {
  if (isComingSoon(course.id)) return t('common.comingSoon');
  return course.billingType !== 'free' && Number(course.price || 0) > 0 ? `RM ${course.price}` : t('common.free');
}

/** Free modules the instructor chose, or 3 in school courses and 2 in the others if they never chose. */
export const freeModuleSetting = (course) => course?.freeModules ?? (isSchoolCourse(course) ? 3 : 2);

/** Modules anyone can open before enrolling. None while the lessons are unapproved. */
export function trialModuleCount(course) {
  if (UNAPPROVED_COURSE_IDS.has(course?.id)) return 0;
  return Math.min(freeModuleSetting(course), course?.syllabusModules?.length || 0);
}

/** Mod Ceria, the fun look: the instructor's choice, or on in school courses if they never chose. */
export const isModCeria = (course) => course?.modCeria ?? isSchoolCourse(course);

export function canOpenModule(course, index, hasFullAccess) {
  return hasFullAccess || index < trialModuleCount(course);
}

const KIDS_COURSE_IDS = new Set(['web-19', 'web-20', 'web-21']);
const TEEN_COURSE_IDS = new Set(['web-22', 'web-23', 'web-24']);
const ADDMATH_COURSE_IDS = new Set(['web-24']);

/**
 * Canonical course level: 'kids' (Tahun 1-3) | 'teen' (Tingkatan 1/4/5 & Add Math) | 'professional'
 */
export function getCourseLevel(course) {
  if (!course) return 'professional';
  if (
    KIDS_COURSE_IDS.has(course.id) ||
    /kssr|tahun\s*[123]/i.test(`${course.badgeCode || ''} ${course.level || ''} ${course.title || ''}`)
  ) {
    return 'kids';
  }
  if (
    TEEN_COURSE_IDS.has(course.id) ||
    course.audience === 'school' ||
    /kssm|tingkatan/i.test(`${course.badgeCode || ''} ${course.level || ''} ${course.title || ''}`)
  ) {
    return 'teen';
  }
  return 'professional';
}

export function isSchoolCourse(course) {
  const lvl = getCourseLevel(course);
  return lvl === 'kids' || lvl === 'teen';
}

/**
 * Sub-track for School catalog filtering: 'kids' (Tahun 1-3) | 'teen' (Tingkatan 1/4/5) | 'addmath' (Add Math)
 */
export function getSchoolCatalogGroup(course) {
  if (!isSchoolCourse(course)) return null;
  if (getCourseLevel(course) === 'kids') return 'kids';
  if (ADDMATH_COURSE_IDS.has(course.id) || /tambahan|add\s*math/i.test(course.title || '')) {
    return 'addmath';
  }
  return 'teen';
}

/** Lab simulators an instructor can choose for a module. 'none' means the module has no Activity step. */
export const LAB_KINDS = ['python', 'balance', 'quadratic', 'bits', 'data', 'none'];

/**
 * The lab a module shows: 'school', 'capm', a simulator from LAB_KINDS, or null for no Activity step.
 * There is no default simulator, so a learner never sees a lab from another subject.
 */
export function getLabForModule(course, module) {
  if (SCHOOL_ACTIVITIES[module?.id]) return 'school';
  if (CAPM_LABS[module?.id]) return 'capm';
  if (course?.id === 'web-16') return null;
  const kind = module?.interactiveKind || course?.interactiveKind;
  return kind !== 'none' && LAB_KINDS.includes(kind) ? kind : null;
}

const STAGE_LABELS = {
  en: { video: 'Video', guide: 'Guide', activity: 'Activity', notes: 'Notes', paperQuiz: 'Worksheet & Quiz', quiz: 'Quiz' },
  ms: { video: 'Video', guide: 'Panduan', activity: 'Aktiviti', notes: 'Nota', paperQuiz: 'Latihan & Kuiz', quiz: 'Kuiz' },
};

/**
 * The steps of a module, named like the website: Video (or Guide) -> Activity -> Notes -> Quiz.
 * Tahun 1-3 has no Notes step, and a module without a lab has no Activity step. Paper Scan shares the last step.
 */
export function getStagesForCourse(course, lang = 'en', module = null) {
  const labels = STAGE_LABELS[lang] || STAGE_LABELS.en;
  const hasVideo = Boolean(module?.videoUrl || module?.lessons?.some((lesson) => lesson.contentType === 'video'));
  return [
    { key: 0, id: 'concept', label: hasVideo ? labels.video : labels.guide },
    getLabForModule(course, module) !== null && { key: 1, id: 'lab', label: labels.activity },
    getCourseLevel(course) !== 'kids' && { key: 2, id: 'notes', label: labels.notes },
    { key: 3, id: 'quiz', label: getPaperTask(module) ? labels.paperQuiz : labels.quiz },
  ].filter(Boolean);
}

/**
 * Progress = completed stages / total stages, starting at 0%.
 * Returns 100 ONLY when modulePassed is true.
 */
export function computeModuleProgressPct({ completedStageKeys = [], validStageKeys = [0, 1, 2, 3], modulePassed = false }) {
  if (modulePassed) return 100;
  const total = Math.max(1, validStageKeys.length);
  const nonQuizValid = new Set(validStageKeys.filter((k) => k !== 3));
  const doneCount = (completedStageKeys || []).filter((k) => nonQuizValid.has(k)).length;
  return Math.min(95, Math.round((doneCount / total) * 100));
}

// ============================================================================
// Known Seeded Fixture IDs ONLY (never delete anything a real user created)
// ============================================================================

export const KNOWN_SEEDED_CERT_IDS = new Set(['cert-kssm-22']);
export const KNOWN_SEEDED_QNA_IDS = new Set(['qna-seed-1', 'qna-seed-2', 'qna-seed-3']);

const KNOWN_SEEDED_REVIEW_SIGNATURES = new Set([
  'Aiman Syafiq|2026-11-26',
  'Nurul Izzah|2026-11-20',
]);

export function filterOutSeededBaseReviews(baseReviews = []) {
  if (!Array.isArray(baseReviews)) return [];
  return baseReviews.filter((rev) => {
    if (!rev) return false;
    const sig = `${rev.author || ''}|${rev.date || ''}`;
    return !KNOWN_SEEDED_REVIEW_SIGNATURES.has(sig);
  });
}

export function filterOutSeededCerts(certs = []) {
  if (!Array.isArray(certs)) return [];
  return certs.filter((c) => c && !KNOWN_SEEDED_CERT_IDS.has(c.id));
}
