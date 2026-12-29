// Run from coped-pulse/: node --test android/web/tests/capm-labs.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  BURNDOWN,
  CAPM_LABS,
  computeEvm,
  computeNetwork,
  EVM_PRESETS,
  getLabItems,
  isLabSolved,
  NETWORK,
  scoreLab,
} from '../src/data/capmLabs.js';
import { getLabForModule, getStagesForCourse } from '../src/config/learningConfig.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

const stored = JSON.parse(readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const courses = Array.isArray(stored) ? stored : Object.values(stored);
const capm = courses.find((course) => course.id === 'web-16');
const item = (id) => Object.values(CAPM_LABS).flatMap(getLabItems).find((entry) => entry.id === id);
const stageKeys = (course, module) => getStagesForCourse(course, 'en', null, module).map((stage) => stage.key);

test('every CAPM module has its own lab, and none is the profit calculator', () => {
  const labs = capm.syllabusModules.map((module) => {
    assert.equal(getLabForModule(capm, module), 'capm', module.id);
    return CAPM_LABS[module.id].id;
  });
  assert.equal(labs.length, 5);
  assert.equal(new Set(labs).size, 5);
});

test('a module added to CAPM later gets no lab instead of the profit calculator', () => {
  const added = { id: 'im-new', interactiveKind: 'data' };
  assert.equal(getLabForModule(capm, added), null);
  assert.deepEqual(stageKeys(capm, added), [0, 2, 3]);
});

test('other courses keep a matching lab or hide the Lab stage', () => {
  const course = { id: 'ic-1', title: 'Project Management for Bakers', audience: 'career' };
  assert.equal(getLabForModule({ ...course, interactiveKind: 'data' }, { id: 'im-1' }), 'data');
  assert.equal(getLabForModule(course, { id: 'im-1', interactiveKind: 'bits' }), 'bits');
  for (const kind of [undefined, null, 'none', 'nonsense']) {
    assert.equal(getLabForModule(course, { id: 'im-1', interactiveKind: kind }), null, String(kind));
  }
  assert.equal(getLabForModule({ ...course, interactiveKind: 'data' }, { id: 'im-1', interactiveKind: 'none' }), null);
  assert.deepEqual(stageKeys(course, { id: 'im-1' }), [0, 2, 3]);
});

test('Vibe Coding never shows the Python simulator, and every written module has 2 scenarios and a project task', () => {
  const vibe = courses.find((course) => course.id === 'web-25');
  for (const module of vibe.syllabusModules) assert.notEqual(getLabForModule(vibe, module), 'python', module.id);
  const written = vibe.syllabusModules.filter((module) => module.quizzes.length > 0);
  for (const module of written) {
    assert.equal(getLabForModule(vibe, module), 'capm', module.id);
    const { parts } = CAPM_LABS[module.id];
    assert.equal(parts[0].items.length, 2, module.id);
    assert.ok(parts.some((part) => part.kind === 'task' && part.prompt && part.done.length), module.id);
  }
});

test('every bundled module of every other course still has its lab', () => {
  for (const course of courses.filter((entry) => !['web-16', 'web-25'].includes(entry.id))) {
    for (const module of course.syllabusModules) {
      assert.ok(stageKeys(course, module).includes(1), `${course.id} ${module.id}`);
    }
  }
});

test('every item has a unique id, an answer among its options, and an explanation for each option', () => {
  const ids = new Set();
  for (const lab of Object.values(CAPM_LABS)) {
    for (const entry of getLabItems(lab)) {
      assert.ok(!ids.has(entry.id), `duplicate ${entry.id}`);
      ids.add(entry.id);
      assert.ok(entry.why, `${entry.id} has no explanation`);
      if (entry.kind === 'path') continue;
      assert.equal(new Set(entry.options).size, entry.options.length, entry.id);
      assert.ok(entry.options.includes(entry.answer), `${entry.id} answer is not an option`);
      for (const option of entry.options.filter((o) => o !== entry.answer)) {
        assert.ok(entry.notes?.[option], `${entry.id} does not explain "${option}"`);
      }
    }
  }
});

test('a lab is solved only when every item is right', () => {
  for (const lab of Object.values(CAPM_LABS)) {
    const items = getLabItems(lab);
    const right = Object.fromEntries(items.map((entry) => [entry.id, entry.answer]));
    assert.equal(isLabSolved(lab, {}), false);
    assert.deepEqual(scoreLab(lab, right), { score: items.length, total: items.length });
    assert.equal(isLabSolved(lab, right), true);
    assert.equal(isLabSolved(lab, { ...right, [items[0].id]: 'wrong' }), false);
  }
});

test('critical path answers match the computed network', () => {
  const { duration, critical, nodes } = computeNetwork(NETWORK);
  assert.equal(critical.join(','), item('path').answer);
  assert.equal(`${duration} days`, item('duration').answer);
  assert.deepEqual(nodes.C, { es: 3, ef: 5, ls: 5, lf: 7, tf: 2 });
  assert.equal(`${nodes.C.tf} days`, item('float-c').answer);
  assert.equal(`${12 - 4} days`, item('float-drill').answer);
  assert.equal(28 - 20, 12 - 4);
});

test('burndown answers match the chart', () => {
  const day = BURNDOWN.actual.findIndex((hours, i) => hours > BURNDOWN.ideal[i]);
  assert.equal(`D${day}`, item('first-behind').answer);
  assert.equal(BURNDOWN.actual[3], BURNDOWN.actual[4]);
  assert.equal(`${Math.ceil(110 / 20)} sprints`, item('velocity').answer);
});

test('EVM presets give the expected results', () => {
  const [campus, fence] = EVM_PRESETS.map((preset) => computeEvm(preset.values));
  assert.deepEqual([campus.sv, campus.cv, campus.spi.toFixed(2), campus.cpi.toFixed(2), Math.round(campus.eac)], [-1440, -740, '0.85', '0.92', 16360]);
  assert.deepEqual([fence.sv, fence.cv, fence.spi.toFixed(2), fence.cpi.toFixed(2), Math.round(fence.eac)], [-500, -300, '0.83', '0.89', 4480]);
  assert.equal(campus.schedule, 'behind');
  assert.equal(campus.cost, 'over');
  const good = computeEvm({ bac: 10000, pv: 5000, ev: 5500, ac: 4000 });
  assert.deepEqual([good.sv, good.cv, good.schedule, good.cost], [500, 1500, 'ahead', 'under']);
  assert.equal((0.5 / (5 / 12)).toFixed(2), '1.20');
});

test('EVM never divides by zero', () => {
  const zero = computeEvm({ bac: 4000, pv: 0, ev: 0, ac: 0 });
  assert.deepEqual([zero.spi, zero.cpi, zero.eac], [null, null, null]);
  assert.deepEqual([zero.schedule, zero.cost], ['on', 'on']);
  assert.equal(computeEvm({ bac: 4000, pv: 100, ev: 0, ac: 100 }).eac, null);
});

test('one more stakeholder adds the stated number of channels', () => {
  const channels = (n) => (n * (n - 1)) / 2;
  assert.equal(`${channels(9) - channels(8)} new channels`, item('channels').answer);
});

test('English and Malay have the same keys, including every lab label', () => {
  const [en, ms] = [TRANSLATIONS.en, TRANSLATIONS.ms].map((dictionary) => Object.keys(dictionary).sort());
  assert.deepEqual(en, ms);
  for (const lab of Object.values(CAPM_LABS)) {
    for (const key of [`capmLab.${lab.id}`, ...lab.parts.flatMap((part) => [`capmLab.${part.id}`, `capmLab.${part.id}.help`])]) {
      assert.ok(TRANSLATIONS.en[key], `missing ${key}`);
    }
  }
});
