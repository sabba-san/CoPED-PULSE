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
import { LESSON_PICTURES, RULE_PICTURES, keepNumbers, sentencesOf, solveColumn, splitLessonCards, spokenCard, toSpoken } from '../src/data/lessonCards.js';
import { toEnglish } from '../src/data/kssrEnglish.js';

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
  assert.equal(keepNumbers('5 048 - 3 = 5 045'), '5\u00A0048\u00A0-\u2060\u00A03 =\u2060\u00A05\u00A0045');
  assert.equal(keepNumbers('Ada 9 pasu'), 'Ada 9\u00A0pasu');
});

test('the voice text has no symbols left', () => {
  for (const { id, content } of lessons) {
    for (const [lang, text] of [['ms', content], ['en', toEnglish(content)]]) {
      for (const card of splitLessonCards(text)) assert.doesNotMatch(spokenCard(card, lang), /[*`#+×÷=%/]|\s[-−]\s|\bRM\d|\d\.\d|\d:\d/, id);
    }
  }
  assert.equal(toSpoken('- 8', 'ms'), '- 8');
  assert.equal(toSpoken('41 + 26 = ?', 'ms'), '41 tambah 26 sama dengan berapa?');
  assert.equal(toSpoken('RM50 - RM48.70 = **RM1.30**.', 'ms'), '50 ringgit tolak 48 ringgit 70 sen sama dengan 1 ringgit 30 sen.');
  assert.equal(toSpoken('5 048 = **5 000 + 40 + 8**.', 'ms'), '5048 sama dengan 5000 tambah 40 tambah 8.');
  assert.equal(toSpoken('1/100 = **0.01**.', 'ms'), '1 per 100 sama dengan 0 perpuluhan 0 1.');
  assert.equal(toSpoken('64 - 28 = ?', 'en'), '64 take away 28 equals what?');
  assert.equal(toSpoken('1/2 of 5 cm', 'en'), '1 over 2 of 5 centimetres');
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

test('a rule is written one sentence per line, with no words lost', () => {
  assert.deepEqual(sentencesOf('**1 minit = 60 saat**. **1 jam = 60 minit**.'), ['**1 minit = 60 saat**.', '**1 jam = 60 minit**.']);
  assert.deepEqual(sentencesOf('7/10 = 0.7.'), ['7/10 = 0.7.']);
});

const valueOf = (thing) => {
  const [type, a] = thing.split(':');
  const text = (type === 'digits' || type === 'frac' ? a : type === 'sen' ? String(a / 100) : thing).replace(/^RM| /g, '');
  if (/^\d+\/\d+$/.test(text)) return text.split('/').reduce((top, bottom) => top / bottom);
  if (/^\d+%$/.test(text)) return parseFloat(text) / 100;
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : null;
};
const DO = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };

test('every rule has its own picture, and every sum in the pictures is right', () => {
  assert.deepEqual(Object.keys(RULE_PICTURES).sort(), teaching.map(({ id }) => id).sort());
  let sums = 0;
  for (const { id, content } of teaching) {
    assert.equal(RULE_PICTURES[id].length, splitLessonCards(content).filter((card) => card.kind === 'rule').length, id);
    for (const picture of RULE_PICTURES[id]) {
      if (picture.kind === 'numberline') assert.equal(Math.round(picture.marks[0] / 10) * 10, picture.answer, id);
      if (picture.kind === 'column') assert.ok(solveColumn(picture).answer.every((digit) => digit >= 0), id);
      if (picture.kind === 'money') assert.equal(picture.notes.reduce((a, b) => a + b), picture.answer.reduce((a, b) => a + b), id);
      for (const row of picture.kind === 'tiles' ? picture.rows : []) {
        const items = row.map((item) => (typeof item === 'string' ? item : valueOf(item[0])));
        const at = items.findIndex((item) => item === '=' || item === '>');
        if (at < 0 || items.includes(null)) continue;
        // Children read a sum from left to right.
        const left = items.slice(1, at).reduce((total, item, i, rest) => (i % 2 ? DO[rest[i - 1]](total, item) : total), items[0]);
        sums += 1;
        if (items[at] === '>') assert.ok(left > items[at + 1], `${id}: ${items.join(' ')}`);
        else if (`${row[at + 1][1]}`.startsWith('baki')) assert.equal(Math.floor(left), items[at + 1], id);
        else for (const right of items.slice(at + 1).filter((item) => item !== '=')) assert.ok(Math.abs(left - right) < 1e-9, `${id}: ${items.join(' ')}`);
      }
    }
  }
  assert.ok(sums > 25, `only ${sums} sums were checked`);
});
