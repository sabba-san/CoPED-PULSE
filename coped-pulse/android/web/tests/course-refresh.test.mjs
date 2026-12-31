#!/usr/bin/env node
/**
 * Devices with a saved course list get the new lessons, and instructor changes survive.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/course-refresh.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fingerprint, inferCategoryId, keepOwnLabel, moduleContent, refreshBundledContent } from '../src/data/courseRefresh.js';
import { ADDED_COURSE_IDS, RETIRED_CONTENT } from '../src/data/retiredContent.js';

const bundled = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const find = (courses, id) => courses.find((c) => c.id === id);

/** Stands in for a module exactly as an old release shipped it. */
const shipped = { id: 'm-26', title: 'Lama', desc: 'Lama', videoUrl: null, lessons: [], quizzes: [] };

function withShippedModule(run) {
  const { modules } = RETIRED_CONTENT['web-19'];
  const real = modules['m-26'];
  modules['m-26'] = fingerprint(moduleContent(shipped));
  try {
    run();
  } finally {
    modules['m-26'] = real;
  }
}

test('an unedited module gets the new lessons, and new units and courses appear', () => {
  withShippedModule(() => {
    const saved = [{ id: 'web-19', title: 'Tajuk guru', published: false, syllabusModules: [shipped] }];
    const result = refreshBundledContent(saved, bundled);
    const course = find(result, 'web-19');
    const fresh = find(bundled, 'web-19').syllabusModules;
    assert.deepEqual(course.syllabusModules.find((m) => m.id === 'm-26'), fresh.find((m) => m.id === 'm-26'));
    assert.ok(course.syllabusModules.some((m) => m.id === 'm-68'));
    assert.equal(course.title, 'Tajuk guru');
    assert.equal(course.published, false);
    for (const id of ADDED_COURSE_IDS) assert.ok(find(result, id), id);
  });
});

test('a refreshed module keeps the Paper Scan task and materials of the instructor', () => {
  withShippedModule(() => {
    const extras = { worksheet: { enabled: false }, materials: [{ id: 'f1', title: 'Nota' }], videoQuestions: [{ id: 'q1' }] };
    const saved = [{ id: 'web-19', title: 'x', syllabusModules: [{ ...shipped, ...extras }] }];
    const module = find(refreshBundledContent(saved, bundled), 'web-19').syllabusModules.find((m) => m.id === 'm-26');
    assert.deepEqual(module, { ...find(bundled, 'web-19').syllabusModules.find((m) => m.id === 'm-26'), ...extras });
  });
});

test('modules an instructor edited, added or deleted stay that way', () => {
  withShippedModule(() => {
    const edited = { ...shipped, title: 'Diubah oleh guru' };
    const own = { id: 'im-1', title: 'Modul guru', lessons: [] };
    const saved = [{ id: 'web-19', title: 'x', syllabusModules: [edited, own] }];
    const modules = find(refreshBundledContent(saved, bundled), 'web-19').syllabusModules;
    assert.deepEqual(modules.find((m) => m.id === 'm-26'), edited);
    assert.deepEqual(modules.at(-1), own);
    assert.ok(!modules.some((m) => m.id === 'm-27'), 'm-27 was deleted by the instructor');
  });
});

test('a device on version 1 gets the CAPM content, and maths it already refreshed stays as it is', () => {
  const placeholder = { ...shipped, id: 'm-capm-1' };
  const [{ modules }] = RETIRED_CONTENT['web-16'];
  const real = modules['m-capm-1'];
  modules['m-capm-1'] = fingerprint(moduleContent(placeholder));
  try {
    const maths = { id: 'web-19', syllabusModules: [find(bundled, 'web-19').syllabusModules[0]] };
    const result = refreshBundledContent([{ id: 'web-16', syllabusModules: [placeholder] }, maths], bundled, 1);
    const fresh = find(bundled, 'web-16').syllabusModules;
    assert.deepEqual(find(result, 'web-16').syllabusModules[0], fresh[0]);
    assert.ok(find(result, 'web-16').syllabusModules.some((m) => m.id === 'm-capm-5'));
    assert.equal(find(result, 'web-19'), maths, 'units the instructor deleted stay deleted');
    assert.equal(result.length, 2, 'courses the instructor deleted stay deleted');
  } finally {
    modules['m-capm-1'] = real;
  }
});

/** The CAPM course as releases 2.9.5 and 2.9.6 shipped it, when its four topics were called domains. */
function capmWithDomains() {
  const back = (text) =>
    text
      .replace(/\bTopic ([1-4])(:|,| ·)/g, 'Domain $1$2')
      .replace('Covers the four topics of the 2023 PMI exam content outline (PMI calls them domains), with', 'Covers the four domains of the 2023 PMI exam content outline, with')
      .replace('study one topic a week', 'study one domain a week');
  const course = JSON.parse(JSON.stringify(find(bundled, 'web-16')), (key, value) => (typeof value === 'string' ? back(value) : value));
  return { ...course, keywords: [course.title, course.shortDesc, course.topic, course.badgeCode, course.courseCode, ...course.syllabusModules.map((m) => m.title)].join(' ').toLowerCase() };
}

test('a device on version 3 sees CAPM topics instead of domains, except where an instructor edited', () => {
  const saved = capmWithDomains();
  assert.equal(saved.syllabusModules[0].title, 'Domain 1: Project Management Fundamentals & Core Concepts');
  const [updated] = refreshBundledContent([saved], bundled, 3);
  const { nodes: _nodes, ...withoutNodes } = updated;
  const { nodes: _fresh, ...expected } = find(bundled, 'web-16');
  assert.deepEqual(withoutNodes, expected, 'callers rebuild nodes');

  const edited = { ...saved.syllabusModules[1], title: 'Domain 2: My own title' };
  const withEdit = { ...saved, shortDesc: 'My description', syllabusModules: [saved.syllabusModules[0], edited] };
  const [kept] = refreshBundledContent([withEdit], bundled, 3);
  assert.equal(kept.shortDesc, 'My description');
  assert.match(kept.syllabusModules[0].title, /^Topic 1:/);
  assert.deepEqual(kept.syllabusModules[1], edited);
  assert.equal(kept.syllabusModules.length, 2, 'modules the instructor deleted stay deleted');
});

test('a device with the Vibe Coding placeholders gets Module 1 and loses the Python lab', () => {
  const placeholder = { ...shipped, id: 'm-vibe-1', interactiveKind: 'python' };
  const { modules } = RETIRED_CONTENT['web-25'];
  const real = modules['m-vibe-1'];
  modules['m-vibe-1'] = fingerprint(moduleContent(placeholder));
  try {
    const [course] = refreshBundledContent([{ id: 'web-25', interactiveKind: 'python', syllabusModules: [placeholder] }], bundled, 2);
    assert.deepEqual(course.syllabusModules[0], find(bundled, 'web-25').syllabusModules[0]);
    assert.equal(course.interactiveKind, 'none');
  } finally {
    modules['m-vibe-1'] = real;
  }
});

test('every written Vibe Coding quiz has 5 complete questions, and the final assessment waits for approval', () => {
  const course = find(bundled, 'web-25');
  const written = course.syllabusModules.filter((m) => m.quizzes.length > 0);
  assert.deepEqual(written.map((m) => [m.id, m.quizzes.length]), [['m-vibe-1', 5], ['m-vibe-2', 5], ['m-vibe-3', 5], ['m-vibe-4', 5]]);
  for (const q of written.flatMap((m) => m.quizzes)) {
    assert.ok(q.conceptHint, q.question);
    assert.equal(q.options.find((o) => o.key === q.correctKey).text, q.correctText);
    for (const o of q.options) assert.equal(o.explanation.startsWith('Correct.'), o.key === q.correctKey, q.question);
  }
  assert.equal(course.finalAssessments.length, 2);
});

test('every CAPM question is complete and its explanation matches the marked answer', () => {
  const course = find(bundled, 'web-16');
  const questions = [...course.syllabusModules.flatMap((m) => m.quizzes), ...course.finalAssessments];
  for (const mod of course.syllabusModules) assert.ok(mod.quizzes.length >= 5, mod.id);
  assert.ok(course.finalAssessments.length >= 5);
  for (const q of questions) {
    assert.ok(q.conceptHint, q.question);
    for (const o of q.options) assert.equal(o.explanation.startsWith('Correct.'), o.key === q.correctKey, q.question);
  }
});

test('courses with no retired content are untouched', () => {
  const saved = [{ id: 'ins-1', syllabusModules: [] }, find(bundled, 'web-22')];
  assert.deepEqual(refreshBundledContent(saved, bundled).slice(0, 2), saved);
});

test('a Tahun course saved with the general school label goes back to KSSR', () => {
  const base = find(bundled, 'web-21');
  const saved = {
    ...base,
    categoryId: 'school',
    price: 20,
    topic: 'KSSM Mathematics',
    badgeCode: 'KSSM Mathematics',
    subjectKey: 'linear',
    colorKey: 'emerald',
    keywords: 'tajuk guru kssm mathematics',
  };
  const fixed = keepOwnLabel(saved, base);
  assert.equal(fixed.topic, 'KSSR Tahun 3');
  assert.equal(fixed.badgeCode, 'KSSR THN 3');
  assert.equal(fixed.colorKey, base.colorKey);
  assert.equal(fixed.keywords, 'tajuk guru kssr tahun 3');
  assert.equal(fixed.price, 20);
});

test('no bundled course changes when it is saved as shipped', () => {
  for (const base of bundled) {
    const saved = { ...base, categoryId: inferCategoryId(base) };
    assert.deepEqual(keepOwnLabel(saved, base), saved, base.id);
  }
});

test('a course moved to another category, or made by an instructor, keeps the chosen label', () => {
  const moved = { id: 'web-21', categoryId: 'custom', topic: 'Kelab Matematik' };
  assert.equal(keepOwnLabel(moved, find(bundled, 'web-21')), moved);
  const own = { id: 'ins-1', categoryId: 'school', topic: 'KSSM Mathematics' };
  assert.equal(keepOwnLabel(own, undefined), own);
});
