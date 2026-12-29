import test from 'node:test';
import assert from 'node:assert/strict';
import { PASS_MARK, coursePriceLabel, isComingSoon, passMarkFor } from '../src/config/learningConfig.js';
import { TRANSLATIONS } from '../src/i18n/translations.js';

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

test('only Vibe Coding passes with 4 out of 5', () => {
  assert.equal(passMarkFor({ id: 'web-25' }), 80);
  for (const id of ['web-16', 'web-19', 'web-20', 'web-21', 'web-22', 'web-23', 'web-24']) assert.equal(passMarkFor({ id }), 100, id);
});

test('texts shown for every course do not promise a fixed 100% pass mark', () => {
  for (const texts of Object.values(TRANSLATIONS)) {
    for (const key of ['myCourses.gradeLabel', 'profile.emptyCertsDesc', 'notif.item3.body', 'detail.passingValue']) assert.doesNotMatch(texts[key], /100%/, key);
  }
});

test('the pass mark matches the website', () => assert.equal(PASS_MARK, 100));
