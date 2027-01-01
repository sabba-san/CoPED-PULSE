#!/usr/bin/env node
/**
 * Tahun 1-3 in English: nothing is left in Malay, no number changes, answers still work, and Malay is untouched.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/kssr-english.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isShippedLesson, localizeCourse, localizeKssr, toEnglish } from '../src/data/kssrEnglish.js';
import { LESSON_PICTURES, RULE_PICTURES, splitLessonCards } from '../src/data/lessonCards.js';
import { SCHOOL_ACTIVITIES, initActivity, isActivitySolved } from '../src/data/schoolActivities.js';

const all = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const courses = all.filter((course) => ['web-19', 'web-20', 'web-21'].includes(course.id));
const modules = courses.flatMap((course) => course.syllabusModules);
const numbers = (text) => (text.match(/\d+/g) || []).sort();
const bolds = (text) => text.split('**').length;

/** Every [Malay, English] pair of texts at the same place in two copies of the same thing. */
function pairs(ms, en, path = '') {
  if (typeof ms === 'string') return [[ms, en, path]];
  if (!ms || typeof ms !== 'object') return [];
  return Object.keys(ms).flatMap((key) => pairs(ms[key], en[key], `${path}.${key}`));
}

/** Words that only Malay uses. Names, food and money words are the same in both languages. */
const MALAY = /\b(yang|dan|ialah|ada|adalah|dengan|kepada|daripada|dalam|berapa|berapakah|manakah|apakah|satu|dua|tiga|empat|puluh|ratus|ribu|sa|tambah|tolak|darab|bahagi|bahagian|nombor|jumlah|jawapan|semak|baki|beza|sama|lebih|besar|kecil|panjang|pendek|jarum|minit|saat|jam|hari|bulan|minggu|tahun|unit \d+ - nombor|wang|harga|bayar|kertas|syiling|bentuk|segi|bulatan|bucu|tepi|sisi|permukaan|paksi|pecahan|murid|orang|buah|biji|keping|kotak|pilih|kira|bina|cari|lihat|susun|letak|tulis|warnakan|petak|untuk|setiap|semua|bukan|contoh|subtopik|nota|rujuk|buku|modul|sijil|matematik|kanan|kiri|atas|bawah|dahulu|kemudian|liter)\b/i;

test('every text of the lessons, quizzes and tests has an English version with the same numbers', () => {
  for (const course of courses) {
    const english = localizeCourse(course, 'en');
    for (const [ms, en, path] of pairs({ ...course, keywords: '' }, { ...english, keywords: '' })) {
      if (/\.(bookRef|instructor|name|id|duration|contentUrl|videoUrl|mediaUrl)$/.test(path)) continue;
      assert.deepEqual(numbers(en), numbers(ms), `${path}: ${ms} -> ${en}`);
      assert.equal(bolds(en), bolds(ms), `${path}: ${ms} -> ${en}`);
      assert.doesNotMatch(en, MALAY, path);
    }
    for (const mod of english.syllabusModules) for (const lesson of mod.lessons) assert.equal(lesson.lang, 'en', lesson.id);
  }
});

test('every activity and picture has an English version, and activities can still be solved', () => {
  for (const { id } of modules) {
    const english = localizeKssr(SCHOOL_ACTIVITIES[id], 'en');
    for (const [ms, en, path] of pairs(SCHOOL_ACTIVITIES[id], english, id)) {
      assert.deepEqual(numbers(en), numbers(ms), `${path}: ${ms} -> ${en}`);
      assert.doesNotMatch(en, MALAY, path);
    }
    for (const problem of english) {
      if (problem.read) assert.doesNotMatch(problem.read(initActivity(problem)), /Jumlah|Nombor|Lajur|baris/, id);
      if (problem.kind !== 'choices') continue;
      for (const item of problem.items) {
        assert.ok(item.options.includes(item.answer), item.label);
        assert.equal(new Set(item.options).size, item.options.length, item.label);
      }
      assert.equal(new Set(problem.items.map((item) => item.label)).size, problem.items.length, problem.prompt);
      assert.ok(isActivitySolved(problem, problem.items.map((item) => item.answer)), problem.prompt);
    }
  }
  for (const pictures of [LESSON_PICTURES, RULE_PICTURES]) {
    for (const [ms, en, path] of pairs(pictures, localizeKssr(pictures, 'en'))) {
      assert.deepEqual(numbers(en), numbers(ms), `${path}: ${ms} -> ${en}`);
      assert.doesNotMatch(en, MALAY, path);
    }
  }
});

test('quiz options stay different and the right answer keeps its letter', () => {
  for (const course of courses) {
    const english = localizeCourse(course, 'en');
    const quizzes = (c) => [...c.syllabusModules.flatMap((mod) => mod.quizzes), ...c.finalAssessments];
    quizzes(english).forEach((quiz, i) => {
      assert.equal(quiz.correctKey, quizzes(course)[i].correctKey);
      assert.equal(quiz.options.find((option) => option.key === quiz.correctKey).text, quiz.correctText, quiz.question);
      assert.equal(new Set(quiz.options.map((option) => option.text)).size, quiz.options.length, quiz.question);
    });
  }
});

test('an English lesson splits into the same cards', () => {
  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      const kinds = (text) => splitLessonCards(text).map((card) => [card.kind, card.steps?.length]);
      assert.deepEqual(kinds(toEnglish(lesson.content)), kinds(lesson.content), lesson.id);
    }
  }
});

test('Malay, and every other course, is returned untouched', () => {
  for (const course of all) assert.equal(localizeCourse(course, 'ms'), course);
  for (const course of all.filter((c) => !courses.includes(c))) assert.equal(localizeCourse(course, 'en'), course);
});

test('a lesson or question that was edited stays fully in Malay', () => {
  const course = structuredClone(courses[0]);
  const [mod] = course.syllabusModules;
  mod.lessons[0].content += '\n- Ayat baharu daripada cikgu.';
  mod.quizzes[0].options[0].text = 'Pilihan baharu';
  const english = localizeCourse(course, 'en').syllabusModules[0];
  assert.equal(english.lessons[0], mod.lessons[0]);
  assert.equal(isShippedLesson(english.lessons[0]), false);
  assert.equal(english.quizzes[0], mod.quizzes[0]);
  assert.equal(english.lessons[1].lang, 'en');
});
