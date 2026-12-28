import { isComingSoon } from '../config/learningConfig.js';

/**
 * Topics a learner can pick in the intro and in Settings, by learning group.
 * Every topic lists real module ids, so a choice always leads to lessons ("For you" in the Catalog).
 * `icon` is a name in components/TopicPicker.jsx.
 */
export const INTEREST_TOPICS = {
  professional: [
    { id: 'work-basics', icon: 'Flag', en: 'Project basics', ms: 'Asas projek', modules: ['m-capm-1'] },
    { id: 'work-schedule', icon: 'CalendarCheck', en: 'Schedules', ms: 'Jadual projek', modules: ['m-capm-2'] },
    { id: 'work-cost', icon: 'Coins', en: 'Budget & earned value', ms: 'Bajet & earned value', modules: ['m-capm-2', 'm-capm-5'] },
    { id: 'work-risk', icon: 'Warning', en: 'Risk', ms: 'Risiko', modules: ['m-capm-1', 'm-capm-2'] },
    { id: 'work-agile', icon: 'Kanban', en: 'Agile & Scrum', ms: 'Agile & Scrum', modules: ['m-capm-3'] },
    { id: 'work-analysis', icon: 'ListChecks', en: 'Business analysis', ms: 'Analisis perniagaan', modules: ['m-capm-4'] },
    { id: 'work-people', icon: 'UsersThree', en: 'Stakeholders', ms: 'Pihak berkepentingan', modules: ['m-capm-4', 'm-capm-1'] },
    { id: 'work-exam', icon: 'Exam', en: 'Exam practice', ms: 'Latihan peperiksaan', modules: ['m-capm-5'] },
  ],
  kids: [
    { id: 'kids-numbers', icon: 'Hash', en: 'Numbers', ms: 'Nombor', modules: ['m-26', 'm-74', 'm-77'] },
    { id: 'kids-add', icon: 'PlusMinus', en: 'Add & subtract', ms: 'Tambah & tolak', modules: ['m-27', 'm-28', 'm-75', 'm-78'] },
    { id: 'kids-multiply', icon: 'Divide', en: 'Multiply & divide', ms: 'Darab & bahagi', modules: ['m-76', 'm-79'] },
    { id: 'kids-fractions', icon: 'ChartPieSlice', en: 'Fractions', ms: 'Pecahan', modules: ['m-68', 'm-29', 'm-80'] },
    { id: 'kids-money', icon: 'Money', en: 'Money', ms: 'Wang', modules: ['m-69', 'm-29', 'm-32'] },
    { id: 'kids-time', icon: 'Clock', en: 'Time', ms: 'Masa', modules: ['m-70', 'm-30', 'm-33'] },
    { id: 'kids-measure', icon: 'Ruler', en: 'Measuring', ms: 'Ukuran', modules: ['m-71', 'm-30', 'm-33'] },
    { id: 'kids-shapes', icon: 'Shapes', en: 'Shapes', ms: 'Bentuk', modules: ['m-72', 'm-31', 'm-34'] },
    { id: 'kids-data', icon: 'ChartBar', en: 'Data', ms: 'Data', modules: ['m-73', 'm-31', 'm-34'] },
  ],
  teen: [
    { id: 'teen-numbers', icon: 'Hash', en: 'Numbers', ms: 'Nombor', modules: ['m-35', 'm-36', 'm-37', 'm-49'] },
    { id: 'teen-ratio', icon: 'Percent', en: 'Ratio & variation', ms: 'Nisbah & ubahan', modules: ['m-38', 'm-81'] },
    { id: 'teen-algebra', icon: 'MathOperations', en: 'Algebra', ms: 'Algebra', modules: ['m-39', 'm-40', 'm-48', 'm-41', 'm-53'] },
    { id: 'teen-geometry', icon: 'Polygon', en: 'Geometry', ms: 'Geometri', modules: ['m-42', 'm-43', 'm-85', 'm-44', 'm-47'] },
    { id: 'teen-sets', icon: 'Intersect', en: 'Sets & logic', ms: 'Set & logik', modules: ['m-45', 'm-50', 'm-51'] },
    { id: 'teen-statistics', icon: 'ChartBar', en: 'Statistics', ms: 'Statistik', modules: ['m-46', 'm-55', 'm-87'] },
    { id: 'teen-probability', icon: 'DiceFive', en: 'Probability', ms: 'Kebarangkalian', modules: ['m-56'] },
    { id: 'teen-graphs', icon: 'Graph', en: 'Graphs', ms: 'Graf', modules: ['m-54', 'm-52'] },
    { id: 'teen-money', icon: 'Money', en: 'Money & tax', ms: 'Wang & cukai', modules: ['m-57', 'm-83', 'm-84'] },
    { id: 'teen-trigonometry', icon: 'WaveSine', en: 'Trigonometry', ms: 'Trigonometri', modules: ['m-86'] },
    { id: 'teen-matrices', icon: 'GridNine', en: 'Matrices & modelling', ms: 'Matriks & pemodelan', modules: ['m-82', 'm-88'] },
  ],
  addmath: [
    { id: 'add-functions', icon: 'Function', en: 'Functions', ms: 'Fungsi', modules: ['m-58', 'm-59'] },
    { id: 'add-equations', icon: 'MathOperations', en: 'Equations', ms: 'Persamaan', modules: ['m-60', 'm-59'] },
    { id: 'add-indices', icon: 'Radical', en: 'Indices & logs', ms: 'Indeks & logaritma', modules: ['m-61', 'm-67'] },
    { id: 'add-progressions', icon: 'TrendUp', en: 'Progressions', ms: 'Janjang', modules: ['m-62'] },
    { id: 'add-linear', icon: 'ChartLine', en: 'Linear law', ms: 'Hukum linear', modules: ['m-63', 'm-95'] },
    { id: 'add-vectors', icon: 'ArrowUpRight', en: 'Vectors & coordinates', ms: 'Vektor & koordinat', modules: ['m-65', 'm-64'] },
    { id: 'add-circles', icon: 'Circle', en: 'Circles & triangles', ms: 'Bulatan & segi tiga', modules: ['m-89', 'm-66'] },
    { id: 'add-calculus', icon: 'Infinity', en: 'Calculus', ms: 'Kalkulus', modules: ['m-90', 'm-91'] },
    { id: 'add-probability', icon: 'DiceFive', en: 'Probability', ms: 'Kebarangkalian', modules: ['m-92', 'm-93'] },
    { id: 'add-trigonometry', icon: 'WaveSine', en: 'Trigonometry', ms: 'Trigonometri', modules: ['m-94', 'm-66'] },
    { id: 'add-motion', icon: 'Speedometer', en: 'Motion', ms: 'Gerakan', modules: ['m-96'] },
  ],
};

export const MIN_INTERESTS = 3;
export const FOR_YOU_LIMIT = 6;

export function getInterestGroup(prefs) {
  if (prefs?.track !== 'school') return 'professional';
  return INTEREST_TOPICS[prefs.schoolLevel] ? prefs.schoolLevel : 'kids';
}

/** The chosen topics of one group, in the order they were picked. */
export function getChosenTopics(group, interests) {
  return (interests || []).map((id) => INTEREST_TOPICS[group].find((topic) => topic.id === id)).filter(Boolean);
}

export function replaceGroupInterests(interests, group, ids) {
  const own = new Set(INTEREST_TOPICS[group].map((topic) => topic.id));
  return [...(interests || []).filter((id) => !own.has(id)), ...ids];
}

/**
 * Lessons for the "For you" row: one module from each chosen topic in turn.
 * `completed` is { [courseId]: moduleId[] }. Returns [{ course, module }].
 */
export function getForYouModules({ prefs, courses, completed = {} }) {
  const lookup = new Map();
  for (const course of courses) {
    if (isComingSoon(course.id)) continue;
    for (const module of course.syllabusModules || []) {
      if (!completed[course.id]?.includes(module.id)) lookup.set(module.id, { course, module });
    }
  }
  const queues = getChosenTopics(getInterestGroup(prefs), prefs?.interests).map((topic) => topic.modules);
  const picked = new Set();
  for (let turn = 0; queues.some((queue) => turn < queue.length); turn += 1) {
    for (const queue of queues) if (lookup.has(queue[turn])) picked.add(queue[turn]);
  }
  return [...picked].slice(0, FOR_YOU_LIMIT).map((id) => lookup.get(id));
}
