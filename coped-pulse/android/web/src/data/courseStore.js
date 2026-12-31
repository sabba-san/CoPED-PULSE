import { useSyncExternalStore } from 'react';
import { COURSES, SEARCHABLE_TOPICS } from './curriculum';
import { CONTENT_VERSION, inferCategoryId, keepOwnLabel, refreshBundledContent } from './courseRefresh';
import { deleteFiles, materialError, saveFile } from './fileStore';
import { localizeCourse } from './kssrEnglish';
import { paperFromForm, paperToForm } from './paperScan';
import { cleanQuestion } from './quizForm';
import { replaceRetiredVideos } from './retiredVideos';
import { moduleVideoUrl, videoQuestionsFromForm, videoQuestionsToForm } from './videoQuestions';
import { LAB_KINDS } from '../config/learningConfig';

/**
 * Unified course store (single source of truth for courses + modules).
 *
 * Seeded once from the bundled webCourses.json, then persisted in localStorage as
 * full course objects, so seeded AND instructor-created courses can be created,
 * edited, published/unpublished and deleted the same way.
 *
 * Learner screens import the `COURSES` / `SEARCHABLE_TOPICS` arrays from
 * curriculum.js; every commit re-syncs those arrays *in place* (published courses
 * only), so Learner mode reflects instructor changes immediately. App.jsx
 * re-renders on every commit via `useCourseStoreVersion()`.
 */

const STORE_KEY = 'coped_pulse_courses_v3';
const PREV_STORE_KEY = 'coped_pulse_courses_v2';
const LEGACY_STORE_KEY = 'coped_pulse_course_store_v1';

// Pristine copy of bundled courses, captured before any in-place mutation.
const BASE_COURSES = COURSES.map((course) => ({ ...course }));

export const COURSE_MODES = ['self-paced', 'hybrid', 'live'];

export const COURSE_CATEGORIES = [
  { id: 'ai', labelKey: 'instructor.cat.ai', topic: 'AI & LLM', subjectKey: 'ai', colorKey: 'blue', audience: 'career', interactiveKind: 'python' },
  { id: 'security', labelKey: 'instructor.cat.security', topic: 'Cyber Security', subjectKey: 'security', colorKey: 'teal', audience: 'career', interactiveKind: 'none' },
  { id: 'business', labelKey: 'instructor.cat.business', topic: 'Leadership & Business', subjectKey: 'business', colorKey: 'amber', audience: 'career', interactiveKind: 'data' },
  { id: 'school', labelKey: 'instructor.cat.school', topic: 'KSSM Mathematics', subjectKey: 'linear', colorKey: 'emerald', audience: 'school', interactiveKind: 'balance' },
];

/** Instructor-named category: a general look and no lab; only the name (course.topic) is custom. */
export const CUSTOM_CATEGORY = { id: 'custom', labelKey: 'instructor.cat.custom', topic: '', subjectKey: 'ai', colorKey: 'indigo', audience: 'career', interactiveKind: 'none' };

const withOwnLabel = (course) => keepOwnLabel(course, BASE_COURSES.find((c) => c.id === course.id));

function withInstructorDefaults(course) {
  return withOwnLabel({
    published: true,
    mode: 'self-paced',
    ...course,
    categoryId: inferCategoryId(course),
  });
}

function parseMinutes(duration) {
  const text = String(duration || '').toLowerCase();
  const num = parseFloat(text);
  if (Number.isNaN(num)) return 0;
  return /hr|jam|hour/.test(text) ? Math.round(num * 60) : Math.round(num);
}

export function formatTotalDuration(modules) {
  const minutes = modules.reduce((sum, m) => sum + parseMinutes(m.duration), 0);
  if (minutes <= 0) return '0 min';
  return minutes >= 60 ? `${Math.round((minutes / 60) * 10) / 10} hrs` : `${minutes} min`;
}

/** Re-number modules and rebuild nodes so syllabusModules/nodes always stay in step. */
function withSyncedModules(course, modules) {
  const prevNodes = new Map((course.nodes || []).map((n) => [n.id, n]));
  const syllabusModules = modules.map((mod, idx) => ({ ...mod, order: idx + 1 }));
  const nodes = syllabusModules.map((mod, idx) => ({
    xp: 40,
    kind: 'concept',
    stage: 0,
    ...(prevNodes.get(mod.id) || {}),
    id: mod.id,
    moduleIndex: idx,
    label: mod.title,
    duration: mod.duration,
  }));
  return {
    ...course,
    syllabusModules,
    nodes,
    duration: formatTotalDuration(syllabusModules),
    unitTitle: syllabusModules[0]?.title || course.unitTitle || course.title,
  };
}

function cleanModuleForm(form, mod = null) {
  return {
    title: String(form.title || '').trim(),
    summary: String(form.summary || '').trim(),
    duration: String(form.duration || '').trim() || '15 min',
    videoUrl: String(form.videoUrl || '').trim(),
    notes: String(form.notes || '').trim(),
    interactiveKind: LAB_KINDS.includes(form.interactiveKind) ? form.interactiveKind : null,
    takeaways: String(form.takeaways || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    quizzes: (form.quizzes || []).map((q) => cleanQuestion(q, mod?.quizzes?.find((s) => s.id === q.id))),
    worksheet: paperFromForm(form.paper),
  };
}

function newModuleFromForm(form, interactiveKind) {
  const f = cleanModuleForm(form);
  const stamp = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const body = f.notes || f.summary || f.title;
  return {
    id: `im-${stamp}`,
    order: 1,
    title: f.title,
    desc: f.summary || f.title,
    duration: f.duration,
    lessonsCount: 1,
    videoUrl: f.videoUrl || null,
    mediaUrl: f.videoUrl || null,
    transcript: f.summary || body,
    interactiveKind: f.interactiveKind || interactiveKind,
    takeaways: f.takeaways,
    lessons: [
      {
        id: `il-${stamp}`,
        title: f.title,
        contentType: f.videoUrl ? 'video' : 'article',
        contentUrl: f.videoUrl,
        bookRef: '',
        content: body,
        transcript: f.summary || body,
        duration: f.duration,
      },
    ],
    quizzes: f.quizzes,
    worksheet: f.worksheet,
    videoQuestions: videoQuestionsFromForm(form.videoQuestions, `il-${stamp}`),
  };
}

/** Apply a module form onto an existing module, keeping extra lessons/quizzes intact. */
function patchModuleFromForm(mod, form) {
  const f = cleanModuleForm(form, mod);
  const lessons = [...(mod.lessons || [])];
  const first = lessons[0] || { id: `il-${Date.now().toString(36)}`, bookRef: '' };
  lessons[0] = {
    ...first,
    title: lessons.length > 1 ? first.title : f.title,
    content: f.notes || f.summary || f.title,
    contentType: f.videoUrl ? 'video' : first.contentType === 'video' ? 'article' : first.contentType || 'article',
    contentUrl: f.videoUrl || (first.contentType === 'video' ? '' : first.contentUrl || ''),
    duration: f.duration,
  };
  return {
    ...mod,
    title: f.title,
    desc: f.summary || f.title,
    duration: f.duration,
    videoUrl: f.videoUrl || null,
    mediaUrl: f.videoUrl || null,
    lessons,
    lessonsCount: lessons.length,
    interactiveKind: f.interactiveKind || mod.interactiveKind,
    takeaways: f.takeaways,
    quizzes: f.quizzes,
    worksheet: f.worksheet,
    videoQuestions: videoQuestionsFromForm(form.videoQuestions, first.id),
  };
}

/** Read a module back into the editor form shape (works for seeded modules too). */
export function moduleToForm(mod, defaultKind = 'none') {
  return {
    title: mod?.title || '',
    summary: mod?.desc || '',
    duration: mod?.duration || '15 min',
    videoUrl: moduleVideoUrl(mod),
    notes: mod?.lessons?.[0]?.content || '',
    interactiveKind: mod?.interactiveKind || defaultKind,
    takeaways: (mod?.takeaways || []).join('\n'),
    quizzes: (mod?.quizzes || []).map((q) => ({ ...q, options: q.options.map((o) => ({ ...o })) })),
    paper: paperToForm(mod?.worksheet),
    videoQuestions: videoQuestionsToForm(mod?.videoQuestions),
  };
}

/** Fold a v31 (overrides + custom) store into full course objects, once. */
function migrateLegacy(baseCourses) {
  let legacy = null;
  try {
    const raw = localStorage.getItem(LEGACY_STORE_KEY);
    legacy = raw ? JSON.parse(raw) : null;
  } catch {
    legacy = null;
  }
  if (!legacy || typeof legacy !== 'object') return baseCourses;
  const overrides = legacy.overrides && typeof legacy.overrides === 'object' ? legacy.overrides : {};
  const custom = Array.isArray(legacy.custom) ? legacy.custom : [];
  const merged = baseCourses.map((base) => {
    const patch = overrides[base.id];
    if (!patch) return base;
    const { extraModules = [], ...fields } = patch;
    const modules = [...(base.syllabusModules || []), ...extraModules.map((m) => m.module).filter(Boolean)];
    return withSyncedModules({ ...base, ...fields }, modules);
  });
  return [...custom, ...merged];
}

function loadCourses() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.courses)) {
      const saved = parsed.courses.map(replaceRetiredVideos);
      if (parsed.contentVersion === CONTENT_VERSION) return saved.map(withInstructorDefaults);
      const refreshed = refreshBundledContent(saved, BASE_COURSES, parsed.contentVersion)
        .map((course) => (saved.includes(course) ? course : withSyncedModules(course, course.syllabusModules)))
        .map(withInstructorDefaults);
      persist(refreshed);
      return refreshed;
    }
  } catch {
    // fall through to seeding
  }
  const seeded = migrateLegacy(BASE_COURSES.map((c) => ({ ...c }))).map(withInstructorDefaults);
  persist(seeded);
  return seeded;
}

function persist(courses) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ courses, contentVersion: CONTENT_VERSION }));
    localStorage.removeItem(PREV_STORE_KEY);
    localStorage.removeItem(LEGACY_STORE_KEY);
    return true;
  } catch {
    // quota errors: keep in-memory state so the session still works
    return false;
  }
}

let allCourses = [];
let version = 0;
const listeners = new Set();
let contentLang = 'ms';

/** Only the learner's copy is translated; the saved courses, which instructors edit, stay in Malay. */
function syncLearnerArrays() {
  const original = allCourses.filter((c) => c.published !== false);
  const english = original.map((course) => localizeCourse(course, 'en'));
  // Search finds a course in both languages, whichever one is shown.
  const published = original.map((course, i) =>
    english[i] === course
      ? course
      : { ...(contentLang === 'ms' ? course : english[i]), keywords: `${course.keywords} ${course.title} ${english[i].title} ${english[i].shortDesc} ${english[i].topic}`.toLowerCase() }
  );
  COURSES.splice(0, COURSES.length, ...published);
  const topics = published.flatMap((course, i) =>
    (course.syllabusModules || []).map((mod, idx) => ({
      id: `${course.id}-${mod.id}`,
      courseId: course.id,
      courseTitle: course.title,
      nodeId: mod.id,
      moduleIndex: idx,
      stage: 0,
      title: mod.title,
      duration: mod.duration,
      colorKey: course.colorKey,
      mediaKind: mod.videoUrl ? 'video' : 'notes',
      keywords: [original[i], english[i]].map((c) => `${c.syllabusModules[idx].title} ${c.syllabusModules[idx].desc} ${c.title} ${c.topic}`).join(' ').toLowerCase(),
    }))
  );
  SEARCHABLE_TOPICS.splice(0, SEARCHABLE_TOPICS.length, ...topics);
}

function commit(nextCourses) {
  allCourses = nextCourses;
  const saved = persist(allCourses);
  syncLearnerArrays();
  version += 1;
  listeners.forEach((fn) => fn());
  return saved;
}

allCourses = loadCourses();
syncLearnerArrays();

/** The language learners read course text in. Tahun 1-3 courses have both; the others have one. */
export function setContentLanguage(lang) {
  if (lang === contentLang) return;
  contentLang = lang;
  syncLearnerArrays();
  version += 1;
  listeners.forEach((fn) => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getVersion() {
  return version;
}

/** Re-renders the caller whenever the course store changes; returns the store version. */
export function useCourseStoreVersion() {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

/** All courses including drafts (instructor view). */
export function getAllCourses() {
  return allCourses;
}

export function getCourseById(id) {
  return allCourses.find((c) => c.id === id) || null;
}

function mapCourse(id, fn) {
  return commit(allCourses.map((c) => (c.id === id ? fn(c) : c)));
}

function courseFieldsFromForm(form) {
  const category =
    form.categoryId === CUSTOM_CATEGORY.id
      ? CUSTOM_CATEGORY
      : COURSE_CATEGORIES.find((c) => c.id === form.categoryId) || COURSE_CATEGORIES[0];
  const topic = category === CUSTOM_CATEGORY ? String(form.customCategory || '').trim() : category.topic;
  const price = Math.max(0, Math.round(Number(form.fee) || 0));
  return {
    category,
    fields: {
      title: form.title.trim(),
      shortDesc: form.description.trim(),
      mode: COURSE_MODES.includes(form.mode) ? form.mode : 'self-paced',
      published: Boolean(form.published),
      categoryId: category.id,
      topic,
      badgeCode: topic,
      subjectKey: category.subjectKey,
      colorKey: category.colorKey,
      audience: category.audience,
      price,
      billingType: price > 0 ? 'subscription' : 'free',
      modCeria: form.modCeria,
      freeModules: form.freeModules === undefined ? undefined : Math.max(0, Math.round(Number(form.freeModules) || 0)),
    },
  };
}

/** Create a new course (no auto-created modules). @returns {string} the new id */
export function createCourse(form, { ownerName, ownerEmail } = {}) {
  const { category, fields } = courseFieldsFromForm(form);
  const id = `ins-${Date.now().toString(36)}`;
  const seq = allCourses.filter((c) => String(c.id).startsWith('ins-')).length + 1;
  const code = `COPED-N${100 + seq}`;
  const course = withInstructorDefaults({
    id,
    isSpotlight: false,
    courseCode: code,
    academicYear: '2026 / 2027 · CoPED PULSE',
    level: 'Beginner',
    duration: '0 min',
    accreditationBadge: 'Verified',
    certTitle: `UUM CoPED Certificate · ${fields.title}`,
    institution: 'Universiti Utara Malaysia · CoPED',
    faculty: 'Universiti Utara Malaysia · CoPED',
    instructor: ownerName || 'UUM CoPED',
    ownerEmail: ownerEmail || '',
    outcomes: [fields.shortDesc],
    interactiveKind: category.interactiveKind,
    unitCode: `Module 1 · ${code}`,
    unitTitle: fields.title,
    keywords: `${fields.title} ${fields.shortDesc} ${category.topic}`.toLowerCase(),
    syllabusModules: [],
    finalAssessments: [],
    totalQuizzes: 0,
    nodes: [],
    baseReviews: [],
    createdAt: new Date().toISOString(),
    ...fields,
  });
  commit([course, ...allCourses]);
  return id;
}

/** Update an existing course in place by id (never duplicates). */
export function updateCourse(id, form) {
  const { category, fields } = courseFieldsFromForm(form);
  mapCourse(id, (c) => {
    const next = withOwnLabel({
      ...c,
      ...fields,
      keywords: `${fields.title} ${fields.shortDesc} ${fields.topic}`.toLowerCase(),
      updatedAt: new Date().toISOString(),
    });
    if (c.categoryId === category.id) return next;
    // Category changed: the lab follows it, except on modules the instructor set to another lab.
    const oldKind = c.interactiveKind;
    next.interactiveKind = category.interactiveKind;
    next.syllabusModules = (c.syllabusModules || []).map((m) =>
      !m.interactiveKind || m.interactiveKind === oldKind ? { ...m, interactiveKind: category.interactiveKind } : m
    );
    return next;
  });
}

export function setCoursePublished(id, published) {
  mapCourse(id, (c) => ({ ...c, published }));
}

const materialIds = (modules) => (modules || []).flatMap((m) => m.materials || []).map((f) => f.id);

export function deleteCourse(id) {
  deleteFiles(materialIds(getCourseById(id)?.syllabusModules));
  commit(allCourses.filter((c) => c.id !== id));
}

/** @returns {string|null} the new module id */
export function addModule(courseId, form) {
  const course = getCourseById(courseId);
  if (!course || !String(form.title || '').trim()) return null;
  const mod = newModuleFromForm(form, course.interactiveKind || 'none');
  mapCourse(courseId, (c) => withSyncedModules(c, [...(c.syllabusModules || []), mod]));
  return mod.id;
}

export function updateModule(courseId, moduleId, form) {
  if (!String(form.title || '').trim()) return;
  mapCourse(courseId, (c) =>
    withSyncedModules(
      c,
      (c.syllabusModules || []).map((m) => (m.id === moduleId ? patchModuleFromForm(m, form) : m))
    )
  );
}

export function deleteModule(courseId, moduleId) {
  deleteFiles(materialIds(getCourseById(courseId)?.syllabusModules?.filter((m) => m.id === moduleId)));
  mapCourse(courseId, (c) =>
    withSyncedModules(c, (c.syllabusModules || []).filter((m) => m.id !== moduleId))
  );
}

function mapModuleLessons(courseId, moduleId, fn) {
  mapCourse(courseId, (c) =>
    withSyncedModules(
      c,
      (c.syllabusModules || []).map((m) => {
        if (m.id !== moduleId) return m;
        const lessons = fn([...(m.lessons || [])]);
        return { ...m, lessons, lessonsCount: lessons.length };
      })
    )
  );
}

function cleanPageForm(form) {
  return {
    title: String(form.title || '').trim(),
    content: String(form.content || '').trim(),
    duration: String(form.duration || '').trim() || '10 min',
  };
}

/** Moodle-style Reading Page: an extra Markdown lesson inside a module. @returns {string|null} */
export function addReadingPage(courseId, moduleId, form) {
  const f = cleanPageForm(form);
  if (!f.title || !f.content) return null;
  const id = `ip-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  mapModuleLessons(courseId, moduleId, (lessons) => [
    ...lessons,
    { id, title: f.title, contentType: 'page', contentUrl: '', bookRef: '', content: f.content, transcript: '', duration: f.duration },
  ]);
  return id;
}

export function updateReadingPage(courseId, moduleId, lessonId, form) {
  const f = cleanPageForm(form);
  if (!f.title || !f.content) return;
  mapModuleLessons(courseId, moduleId, (lessons) =>
    lessons.map((l) => (l.id === lessonId ? { ...l, title: f.title, content: f.content, duration: f.duration } : l))
  );
}

export function deleteReadingPage(courseId, moduleId, lessonId) {
  mapModuleLessons(courseId, moduleId, (lessons) => lessons.filter((l) => l.id !== lessonId));
}

function mapMaterials(courseId, moduleId, fn) {
  return mapCourse(courseId, (c) => ({
    ...c,
    syllabusModules: c.syllabusModules.map((m) => (m.id === moduleId ? { ...m, materials: fn(m.materials || []) } : m)),
  }));
}

/**
 * The file itself goes to fileStore; the module keeps its name and size.
 * @returns {Promise<'type'|'size'|'empty'|'storage'|null>} why it was not uploaded
 */
export async function uploadMaterial(courseId, moduleId, file) {
  const refused = materialError(file);
  if (refused) return refused;
  const id = `mat-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  try {
    await saveFile(id, file);
  } catch {
    return 'storage';
  }
  if (mapMaterials(courseId, moduleId, (list) => [...list, { id, fileName: file.name, size: file.size }])) return null;
  deleteMaterial(courseId, moduleId, id);
  return 'storage';
}

export function deleteMaterial(courseId, moduleId, materialId) {
  mapMaterials(courseId, moduleId, (list) => list.filter((f) => f.id !== materialId));
  deleteFiles([materialId]);
}

/** Reading Pages of a module (lessons added as contentType 'page'). */
export function getReadingPages(mod) {
  return (mod?.lessons || []).filter((l) => l.contentType === 'page');
}
