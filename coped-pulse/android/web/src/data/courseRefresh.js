import { ADDED_COURSE_IDS, RETIRED_CONTENT } from './retiredContent.js';

/** Raise this and regenerate retiredContent.js whenever bundled lessons change. */
export const CONTENT_VERSION = 4;

/** Short stable hash (FNV-1a), only used to tell "still as shipped" from "edited". */
export function fingerprint(value) {
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify(value) ?? '') hash = Math.imul(hash ^ char.codePointAt(0), 0x01000193);
  return (hash >>> 0).toString(36);
}

export function inferCategoryId(course) {
  if (course.categoryId) return course.categoryId;
  if (course.audience === 'school') return 'school';
  if (course.subjectKey === 'security') return 'security';
  if (course.subjectKey === 'business') return 'business';
  return 'ai';
}

/**
 * A bundled course in its own category keeps its own label and look ("KSSR Tahun 3"), because the
 * category only has a general one ("KSSM Mathematics"). Also corrects courses saved with that one.
 */
export function keepOwnLabel(course, bundled) {
  if (!bundled || course.categoryId !== inferCategoryId(bundled)) return course;
  const { topic, badgeCode, subjectKey, colorKey, audience } = bundled;
  const keywords = String(course.keywords || '').replace(String(course.topic).toLowerCase(), topic.toLowerCase());
  return { ...course, topic, badgeCode, subjectKey, colorKey, audience, keywords };
}

/** The parts of a module an instructor can edit. */
export const moduleContent = ({ title, desc, videoUrl, lessons, quizzes }) => [title, desc, videoUrl, lessons, quizzes];

/**
 * Devices keep the course list saved on first launch, so new bundled lessons never reach them by themselves.
 * Replaces what is still as shipped and adds new units and courses. Keeps anything an instructor
 * edited, added or deleted, and the Paper Scan task, materials and checkpoint quiz they put on a module. Skips what the device already received at `savedVersion`.
 * Callers must rebuild `nodes` afterwards.
 */
export function refreshBundledContent(savedCourses, bundledCourses, savedVersion = 0) {
  const bundled = new Map(bundledCourses.map((course) => [course.id, course]));
  const refreshed = savedCourses.map((course) => {
    const retired = [RETIRED_CONTENT[course.id]].flat().find((step) => step && savedVersion < (step.version ?? 1));
    const fresh = bundled.get(course.id);
    if (!retired || !fresh) return course;

    const mine = new Map((course.syllabusModules || []).map((mod) => [mod.id, mod]));
    const modules = fresh.syllabusModules.flatMap((mod) => {
      const saved = mine.get(mod.id);
      mine.delete(mod.id);
      if (!saved) return retired.modules[mod.id] ? [] : [mod];
      if (fingerprint(moduleContent(saved)) !== retired.modules[mod.id]) return [saved];
      const { worksheet, materials, videoQuestions } = saved;
      return [{ ...mod, ...(worksheet && { worksheet }), ...(materials && { materials }), ...(videoQuestions && { videoQuestions }) }];
    });
    const fields = Object.keys(retired.fields)
      .filter((key) => fingerprint(course[key]) === retired.fields[key])
      .map((key) => [key, fresh[key]]);
    return { ...course, ...Object.fromEntries(fields), syllabusModules: [...modules, ...mine.values()] };
  });
  const added = savedVersion >= 1 ? [] : ADDED_COURSE_IDS.filter((id) => bundled.has(id) && !savedCourses.some((course) => course.id === id));
  return [...refreshed, ...added.map((id) => bundled.get(id))];
}
