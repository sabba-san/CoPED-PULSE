import test from 'node:test';
import assert from 'node:assert/strict';

// Node has no localStorage, and the stores read it when they load.
const saved = {};
globalThis.localStorage = { getItem: (key) => saved[key] ?? null, setItem: (key, value) => { saved[key] = value; } };
const { getCourseJourney, getOwnerJourney, hasGuestProgress, markGuestModuleCompleted, resetGuestCourse, saveModuleScore } =
  await import('../src/data/journeyStore.js');

const PASS = { status: 'passed', scorePct: 100, passed: true, finalAssessmentPassed: true };

test('start over clears one course for the guest, and nothing else', () => {
  markGuestModuleCompleted('web-16', 'm-capm-1');
  markGuestModuleCompleted('web-19', 'm-1');
  saveModuleScore(null, 'web-16', 'm-capm-1', PASS);
  saveModuleScore('a@b.c', 'web-16', 'm-capm-1', PASS);
  assert.equal(hasGuestProgress('web-16'), true);

  resetGuestCourse('web-16');

  assert.equal(hasGuestProgress('web-16'), false);
  assert.deepEqual(getCourseJourney(null, 'web-16').moduleScores, {});
  assert.deepEqual(getOwnerJourney(null).completedModules, { 'web-19': ['m-1'] });
  assert.equal(getCourseJourney('a@b.c', 'web-16').moduleScores['m-capm-1'].passed, true);
  assert.deepEqual(JSON.parse(saved.coped_pulse_journey_v1).guest.completedModules, { 'web-19': ['m-1'] });
});

test('a worse second try keeps the best score, the pass and the final test result', () => {
  saveModuleScore('redo@b.c', 'web-16', 'm-capm-1', PASS);
  saveModuleScore('redo@b.c', 'web-16', 'm-capm-1', { status: 'failed', scorePct: 20, passed: false, finalAssessmentPassed: false });
  const { scorePct, passed, finalAssessmentPassed } = getCourseJourney('redo@b.c', 'web-16').moduleScores['m-capm-1'];
  assert.deepEqual({ scorePct, passed, finalAssessmentPassed }, { scorePct: 100, passed: true, finalAssessmentPassed: true });
});
