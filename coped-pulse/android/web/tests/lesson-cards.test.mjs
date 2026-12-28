#!/usr/bin/env node
/**
 * Tahun 1-3 lesson cards: no lesson words are lost, pictures match their example, and the voice text has no symbols.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/lesson-cards.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LESSON_PICTURES, keepNumbers, solveColumn, splitLessonCards, spokenCard, toSpokenMalay } from '../src/data/lessonCards.js';

const raw = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const courses = Array.isArray(raw) ? raw : raw.courses;
const lessons = courses
  .filter((course) => ['web-19', 'web-20', 'web-21'].includes(course.id))
  .flatMap((course) => course.syllabusModules)
  .flatMap((mod) => mod.lessons);
const teaching = lessons.filter((lesson) => lesson.contentType !== 'textbook_summary');
const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));

test('every teaching lesson becomes rule cards and an example, with every word kept', () => {
  assert.equal(teaching.length, 51);
  for (const { id, content } of teaching) {
    const cards = splitLessonCards(content);
    const rules = cards.filter((card) => card.kind === 'rule');
    const last = cards.at(-1);
    assert.ok(rules.length > 0, id);
    assert.equal(last.kind, 'example', id);
    assert.equal(last.solved, true, id);
    assert.equal(cards.filter((card) => card.solved).length, 1, id);
    const words = (text) => text.replace(/^\s*[-•]\s+/gm, '').replace(/#+ Contoh/, '').split(/\s+/).filter(Boolean);
    assert.deepEqual(words([...rules.map((card) => card.text), last.text, ...last.steps].join('\n')), words(content), id);
  }
});

test('text in another shape stays on one card', () => {
  for (const text of ['Rujuk Unit 1.', '# Tajuk\n\n- satu', 'Ayat biasa.\n\n- satu\n- dua', '- satu\n\n### Contoh\n\n- tiada soalan', '']) {
    assert.deepEqual(splitLessonCards(text), [{ kind: 'text', text }]);
  }
});

test('a big number stays on one line, and a sign stays with the number after it', () => {
  assert.equal(keepNumbers('5 048 - 3 = 5 045'), '5\u00A0048 -\u2060\u00A03 =\u2060\u00A05\u00A0045');
  assert.equal(keepNumbers('Ada 9 pasu'), 'Ada 9 pasu');
});

test('the voice text has no symbols left', () => {
  for (const { id, content } of lessons) {
    for (const card of splitLessonCards(content)) assert.doesNotMatch(spokenCard(card), /[*`#+×÷=%/]|\s[-−]\s|\bRM\d|\d\.\d|\d:\d/, id);
  }
  assert.equal(toSpokenMalay('- 8'), '- 8');
  assert.equal(toSpokenMalay('41 + 26 = ?'), '41 tambah 26 sama dengan berapa?');
  assert.equal(toSpokenMalay('RM50 - RM48.70 = **RM1.30**.'), '50 ringgit tolak 48 ringgit 70 sen sama dengan 1 ringgit 30 sen.');
  assert.equal(toSpokenMalay('5 048 = **5 000 + 40 + 8**.'), '5048 sama dengan 5000 tambah 40 tambah 8.');
  assert.equal(toSpokenMalay('1/100 = **0.01**.'), '1 per 100 sama dengan 0 perpuluhan 0 1.');
});

test('column sums carry and borrow the way the lessons say', () => {
  assert.deepEqual(solveColumn({ a: 37, op: '+', b: 25 }), { top: [3, 7], bottom: [2, 5], marks: [1, null], answer: [6, 2] });
  assert.deepEqual(solveColumn({ a: 64, op: '-', b: 28 }), { top: [6, 4], bottom: [2, 8], marks: [5, 14], answer: [3, 6] });
  assert.deepEqual(solveColumn({ a: 520, op: '-', b: 183 }).marks, [4, 11, 10]);
  assert.deepEqual(solveColumn({ a: 326, op: '×', b: 4 }), { top: [null, 3, 2, 6], bottom: [null, null, null, 4], marks: [null, 1, 2, null], answer: [1, 3, 0, 4] });
});

/** Every number a picture shows, and whether its parts add up. */
const numbersIn = {
  groups: (p) => p.rows.flatMap(([, , count, crossed]) => (crossed ? [count, crossed] : [count])),
  sets: (p) => [p.sets, p.each, p.sets * p.each + (p.rest || 0)],
  place: (p) => [p.value],
  column: (p) => [p.a, p.b, Number(solveColumn(p).answer.join(''))],
  numberline: (p) => [...p.marks, ...(p.answer ? [p.answer] : [])],
  fraction: (p) => [...p.bars, ...(p.answer ? [p.answer] : [])].flatMap(([shaded, parts]) => {
    assert.ok(shaded > 0 && shaded <= parts);
    return p.look === 'round' && parts === 4 ? [`${shaded}/${parts}`] : [shaded, parts];
  }),
  clock: (p) => [p.hour],
  money: (p) => {
    const sum = (notes) => notes.reduce((a, b) => a + b, 0);
    assert.equal(sum(p.notes), sum(p.answer));
    return [...p.notes, ...p.answer].map((sen) => (sen < 100 ? sen : `RM${sen / 100}`));
  },
  strip: (p) => p.cells.map(([, text]) => text),
  pattern: () => [],
  shape: (p) => (p.axes ? [p.axes] : []),
  solid: () => [],
  bars: (p) => p.rows.map(([, count]) => count),
  parts: (p) => {
    const total = Number(p.total.replace(/[^\d.]/g, ''));
    assert.ok(Math.abs(p.parts.reduce((sum, [, size]) => sum + size, 0) - total) < 0.001);
    for (const [label, size] of p.parts) assert.equal(Number(label.replace(/[^\d.]/g, '')), size);
    return [total, ...p.parts.map(([, size]) => size)];
  },
};

test('every picture belongs to a lesson and shows only numbers from it', () => {
  const missing = teaching.filter(({ id }) => !LESSON_PICTURES[id]).map(({ id }) => id);
  assert.deepEqual(missing.sort(), ['l-131', 'l-142', 'l-25']);
  for (const [id, picture] of Object.entries(LESSON_PICTURES)) {
    const lesson = byId.get(id);
    assert.ok(lesson, `${id} is not a Tahun 1-3 lesson`);
    assert.ok(picture.alt, id);
    const example = lesson.content.split('### Contoh')[1].replace(/(\d) (?=\d{3})/g, '$1');
    for (const number of numbersIn[picture.kind](picture)) {
      const written = String(number);
      const found = typeof number === 'number'
        ? new RegExp(`(?<![\\d.])${written.replace('.', '\\.')}0?(?!\\d|\\.\\d)`).test(example)
        : example.includes(written);
      assert.ok(found, `${id}: ${written} is not in the example`);
    }
  }
});
