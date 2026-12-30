import test from 'node:test';
import assert from 'node:assert/strict';
import { joinCourse, leaveCourse, needsPayment, paymentFor } from '../src/utils/enrollment.js';

const CAPM = { id: 'web-16', billingType: 'subscription', price: 199 };
const FREE = { id: 'web-19', billingType: 'free', price: 0 };
const START = { enrolledIds: ['web-19'], completedNodeIds: {}, lastSession: null };

test('a learner who paid can leave and rejoin without paying again', () => {
  assert.equal(needsPayment(CAPM, START), true);
  const paid = joinCourse(START, 'web-16', { method: 'fpx', amount: 199, isDemo: true });
  const learning = { ...paid, completedNodeIds: { 'web-16': ['m-capm-1'] }, lastSession: { courseId: 'web-16' } };

  const left = leaveCourse(learning, 'web-16');
  assert.deepEqual(left.enrolledIds, ['web-19']);
  assert.equal(left.lastSession, null);
  assert.equal(needsPayment(CAPM, left), false);

  const rejoined = joinCourse(left, 'web-16');
  assert.deepEqual(rejoined.enrolledIds, ['web-16', 'web-19']);
  assert.deepEqual(rejoined.completedNodeIds, { 'web-16': ['m-capm-1'] });
  assert.deepEqual(paymentFor(rejoined, 'web-16'), { method: 'fpx', amount: 199, isDemo: true });
});

test('leaving a paid course that was never paid for still asks for payment', () => {
  const left = leaveCourse({ ...START, enrolledIds: ['web-16'] }, 'web-16');
  assert.equal(needsPayment(CAPM, left), true);
});

test('a free course never needs payment', () => {
  assert.equal(needsPayment(FREE, leaveCourse(START, 'web-19')), false);
});
