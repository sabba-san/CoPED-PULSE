import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canOpenModule, trialModuleCount } from '../src/config/learningConfig.js';

const courses = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const course = (id) => courses.find((c) => c.id === id);

test('every school course opens 3 modules, CAPM and Vibe Coding open 2', () => {
  for (const c of courses) assert.equal(trialModuleCount(c), c.audience === 'school' ? 3 : 2, c.id);
});

test('the module after the trial is locked until the learner enrols', () => {
  assert.equal(canOpenModule(course('web-19'), 2, false), true);
  assert.equal(canOpenModule(course('web-19'), 3, false), false);
  assert.equal(canOpenModule(course('web-16'), 1, false), true);
  assert.equal(canOpenModule(course('web-16'), 2, false), false);
  assert.equal(canOpenModule(course('web-16'), 4, true), true);
});

test('a course shorter than the trial never promises more modules than it has', () => {
  assert.equal(trialModuleCount({ id: 'ins-1', audience: 'school', syllabusModules: [{}, {}] }), 2);
  assert.equal(trialModuleCount({ id: 'ins-1', audience: 'career', syllabusModules: [] }), 0);
});
