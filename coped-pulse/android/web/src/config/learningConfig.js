// Central learning rules & domain classification for CoPED PULSE v2.9.6

export const PASS_MARK = 80;
export const MIN_SCORED_QUESTIONS = 5;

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

/**
 * Stage definitions by course level:
 * - kids (Tahun 1-3): Belajar -> Main -> Uji (3 stages; Notes & Paper-Scan hidden)
 * - teen & professional: Concept -> Lab -> Notes -> Quiz (4 stages)
 */
export function getStagesForCourse(course, lang = 'en', t = null) {
  const level = getCourseLevel(course);
  if (level === 'kids') {
    return [
      { key: 0, id: 'concept', label: lang === 'ms' ? 'Belajar' : 'Belajar' },
      { key: 1, id: 'lab', label: lang === 'ms' ? 'Main' : 'Main' },
      { key: 3, id: 'quiz', label: lang === 'ms' ? 'Uji' : 'Uji' },
    ];
  }
  return [
    { key: 0, id: 'concept', label: t ? t('lesson.stageConcept') : lang === 'ms' ? 'Konsep' : 'Concept' },
    { key: 1, id: 'lab', label: t ? t('lesson.stageLab') : lang === 'ms' ? 'Makmal' : 'Lab' },
    { key: 2, id: 'notes', label: t ? t('lesson.stageNotes') : lang === 'ms' ? 'Nota' : 'Notes' },
    { key: 3, id: 'quiz', label: t ? t('lesson.stageQuiz') : lang === 'ms' ? 'Kuiz' : 'Quiz' },
  ];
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
