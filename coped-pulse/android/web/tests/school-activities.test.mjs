#!/usr/bin/env node
/**
 * Every school module has a lab that fits it, and every activity can be solved.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/school-activities.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SCHOOL_ACTIVITIES, initActivity, isActivitySolved } from '../src/data/schoolActivities.js';

const courses = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const schoolModules = courses.filter((c) => c.audience === 'school').flatMap((c) => c.syllabusModules);
// These chapters are what the original labs teach.
const BUILT_IN_LABS = { 'm-40': 'balance', 'm-48': 'quadratic', 'm-49': 'bits' };

/** Fewest notes that make the amount, largest first. */
function payExactly(target, notes) {
  const tray = [];
  let rest = target;
  for (const note of [...notes].sort((a, b) => b - a)) {
    while (rest >= note) {
      tray.push(note);
      rest -= note;
    }
  }
  return tray;
}

function solutionFor(problem) {
  switch (problem.kind) {
    case 'blocks': return [Math.floor(problem.target / 10), problem.target % 10];
    case 'fraction': return Array.from({ length: problem.parts }, (_, i) => i < problem.target);
    case 'money': return payExactly(problem.target, problem.notes);
    case 'clock': return problem.target;
    case 'choices': return problem.items.map((item) => item.answer);
    case 'sequence': return problem.steps.map((_, i) => i);
    default: return problem.solution;
  }
}

test('every school module has its own activity or a built-in lab for its topic', () => {
  for (const mod of schoolModules) {
    if (BUILT_IN_LABS[mod.id]) assert.equal(mod.interactiveKind, BUILT_IN_LABS[mod.id], mod.id);
    else assert.ok(SCHOOL_ACTIVITIES[mod.id]?.length > 0, `${mod.id} ${mod.title}`);
  }
  const ids = new Set(schoolModules.map((mod) => mod.id));
  for (const id of Object.keys(SCHOOL_ACTIVITIES)) assert.ok(ids.has(id), `${id} is not a school module`);
});

for (const [id, problems] of Object.entries(SCHOOL_ACTIVITIES)) {
  test(`${id}: starts unsolved, accepts the right answer, and is reachable`, () => {
    for (const problem of problems) {
      assert.ok(problem.prompt && problem.hint, id);
      assert.equal(isActivitySolved(problem, initActivity(problem)), false, `${problem.prompt} starts solved`);
      assert.equal(isActivitySolved(problem, solutionFor(problem)), true, `${problem.prompt} cannot be solved`);

      if (problem.kind === 'clock') assert.ok(problem.target % 5 === 0 && problem.target <= 55);
      if (problem.kind === 'choices') {
        for (const item of problem.items) {
          assert.equal(new Set(item.options).size, item.options.length, item.label);
          assert.ok(item.options.includes(item.answer), item.label);
        }
      }
      if (problem.kind === 'sequence') {
        assert.deepEqual([...problem.shuffle].sort(), problem.steps.map((_, i) => i));
        assert.notDeepEqual(problem.shuffle, problem.steps.map((_, i) => i));
      }
      if (problem.kind === 'adjust') {
        for (const { key, min, max, start, step } of problem.params) {
          const target = problem.solution[key];
          assert.ok(target >= min && target <= max && (target - start) % step === 0, `${problem.prompt} ${key}`);
        }
      }
    }
  });
}
