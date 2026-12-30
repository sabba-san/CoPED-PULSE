import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canOpenModule, getStagesForCourse, isModCeria, trialModuleCount } from '../src/config/learningConfig.js';

const courses = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const course = (id) => courses.find((c) => c.id === id);

test('every school course opens 3 modules and CAPM opens 2', () => {
  for (const c of courses.filter((entry) => entry.id !== 'web-25')) {
    assert.equal(trialModuleCount(c), c.audience === 'school' ? 3 : 2, c.id);
  }
});

test('Vibe Coding opens nothing to visitors until its lessons are approved', () => {
  assert.equal(trialModuleCount(course('web-25')), 0);
  assert.equal(canOpenModule(course('web-25'), 0, false), false);
  assert.equal(canOpenModule(course('web-25'), 0, true), true);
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

test('the instructor can choose the number of free modules, and 0 closes the trial', () => {
  const capm = course('web-16');
  assert.equal(trialModuleCount({ ...capm, freeModules: 4 }), 4);
  assert.equal(trialModuleCount({ ...capm, freeModules: 99 }), 5);
  assert.equal(trialModuleCount({ ...capm, freeModules: 0 }), 0);
  assert.equal(canOpenModule({ ...capm, freeModules: 0 }, 0, false), false);
  assert.equal(trialModuleCount({ ...course('web-25'), freeModules: 3 }), 0);
});

test('Mod Ceria starts on in school courses only, and the choice of the instructor wins', () => {
  for (const c of courses) assert.equal(isModCeria(c), c.audience === 'school', c.id);
  assert.equal(isModCeria({ ...course('web-16'), modCeria: true }), true);
  assert.equal(isModCeria({ ...course('web-19'), modCeria: false }), false);
});

test('lesson steps use the names of the website', () => {
  const labels = (id, lang) => getStagesForCourse(course(id), lang, course(id).syllabusModules[0]).map((stage) => stage.label);
  assert.deepEqual(labels('web-23', 'en'), ['Video', 'Activity', 'Notes', 'Worksheet & Quiz']);
  assert.deepEqual(labels('web-19', 'ms'), ['Video', 'Aktiviti', 'Kuiz']);
  assert.deepEqual(labels('web-16', 'ms'), ['Panduan', 'Aktiviti', 'Nota', 'Kuiz']);
});
