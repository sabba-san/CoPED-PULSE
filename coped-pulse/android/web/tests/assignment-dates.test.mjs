#!/usr/bin/env node
/**
 * An assignment takes work only between its opening and due dates, and never holds back a certificate.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/assignment-dates.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const saved = new Map();
globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
saved.set(
  'coped_pulse_assignments_v1',
  JSON.stringify({ assignments: [{ id: 'old', courseId: 'web-22', title: 'Old task', visible: false, requiredForCompletion: true, createdAt: '2026-12-01T00:00:00Z' }], submissions: [] })
);
const store = await import('../src/data/assignmentStore.js');

const at = (iso) => new Date(iso);
const window = { opensAt: '2027-01-05T00:00:00Z', dueAt: '2027-01-10T00:00:00Z', allowLate: false };
const hoursFromNow = (hours) => new Date(Date.now() + hours * 3600000).toISOString();
const form = (dates) => ({ title: 'Report', instructions: 'Write the report', submissionType: 'text', ...dates });
const learner = { name: 'Ali', email: 'ali@example.com' };

test('work is taken from the opening date until the due date', () => {
  assert.equal(store.acceptsSubmissions(window, at('2027-01-04T23:59:59Z')), false);
  assert.equal(store.isNotOpenYet(window, at('2027-01-04T23:59:59Z')), true);
  assert.equal(store.acceptsSubmissions(window, at('2027-01-05T00:00:00Z')), true);
  assert.equal(store.acceptsSubmissions(window, at('2027-01-10T00:00:01Z')), false);
  assert.equal(store.isNotOpenYet(window, at('2027-01-10T00:00:01Z')), false);
});

test('late work is taken after the due date, never before the opening date', () => {
  const late = { ...window, allowLate: true };
  assert.equal(store.acceptsSubmissions(late, at('2027-02-01T00:00:00Z')), true);
  assert.equal(store.acceptsSubmissions(late, at('2027-01-01T00:00:00Z')), false);
});

test('an assignment without an opening date, such as an older one, is open', () => {
  assert.equal(store.acceptsSubmissions({ dueAt: null }), true);
  const id = store.createAssignment('web-18', form({ opensAt: '' }));
  assert.equal(store.getAssignmentById(id).opensAt, null);
  assert.deepEqual(store.submitAssignment(id, learner, { text: 'Done' }), { ok: true });
});

test('a learner cannot submit early, and can once the instructor moves the opening date', () => {
  const id = store.createAssignment('web-18', form({ opensAt: hoursFromNow(1), dueAt: hoursFromNow(48) }));
  assert.deepEqual(store.submitAssignment(id, learner, { text: 'Early' }), { ok: false, error: 'notOpen' });
  assert.equal(store.getSubmission(id, learner.email), null);
  store.updateAssignment(id, form({ opensAt: hoursFromNow(-1), dueAt: hoursFromNow(48) }));
  assert.deepEqual(store.submitAssignment(id, learner, { text: 'On time' }), { ok: true });
});

test('new assignments are never required for the certificate; courses with an old required one are still found', () => {
  store.createAssignment('web-20', { ...form(), requiredForCompletion: true });
  assert.equal(store.hadRequiredAssignment('web-20'), false);
  assert.equal(store.hadRequiredAssignment('web-22'), true);
  store.updateAssignment('old', form());
  assert.equal(store.hadRequiredAssignment('web-22'), true, 'editing it keeps the learners it left waiting');
});
