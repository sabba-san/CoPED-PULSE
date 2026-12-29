#!/usr/bin/env node
/**
 * No accreditation claim comes back, and this version installs over 2.9.5 (version code 43).
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/release-wording.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TRANSLATIONS } from '../src/i18n/translations.js';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('no accreditation claim in English or Malay', () => {
  for (const texts of Object.values(TRANSLATIONS)) {
    for (const [key, text] of Object.entries(texts)) {
      assert.doesNotMatch(String(text), /accredit|senate|\bMQA\b|\bMQF\b|akredit|senat |bertauliah|diiktiraf/i, key);
    }
  }
  assert.doesNotMatch(read('../src/screens/CourseIntroductionScreen.jsx'), /accredit/i);
});

test('the version code is 44 or higher', () => {
  assert.ok(Number(read('../../app/build.gradle').match(/versionCode (\d+)/)[1]) >= 44);
});
