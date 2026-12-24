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
import { fingerprint, moduleContent, refreshBundledContent } from '../src/data/courseRefresh.js';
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

test('courses with no retired content are untouched', () => {
  const saved = [{ id: 'ins-1', syllabusModules: [] }, find(bundled, 'web-16')];
  assert.deepEqual(refreshBundledContent(saved, bundled).slice(0, 2), saved);
});
