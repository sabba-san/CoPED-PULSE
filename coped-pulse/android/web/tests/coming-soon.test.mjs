import test from 'node:test';
import assert from 'node:assert/strict';
import { PASS_MARK, coursePriceLabel, isComingSoon } from '../src/config/learningConfig.js';

const t = (key) => key;

test('Vibe Coding is coming soon and never shows a price', () => {
  assert.equal(isComingSoon('web-25'), true);
  assert.equal(coursePriceLabel({ id: 'web-25', billingType: 'subscription', price: 199 }, t), 'common.comingSoon');
});

test('CAPM is open for enrolment and shows its price', () => {
  assert.equal(isComingSoon('web-16'), false);
  assert.equal(coursePriceLabel({ id: 'web-16', billingType: 'subscription', price: 199 }, t), 'RM 199');
});

test('other courses keep their price', () => {
  assert.equal(isComingSoon('web-19'), false);
  assert.equal(coursePriceLabel({ id: 'web-19', billingType: 'free', price: 0 }, t), 'common.free');
  assert.equal(coursePriceLabel({ id: 'ins-1', billingType: 'subscription', price: 50 }, t), 'RM 50');
});

test('the pass mark matches the website', () => assert.equal(PASS_MARK, 100));
