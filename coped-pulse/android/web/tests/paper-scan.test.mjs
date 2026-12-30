// Run from coped-pulse/: node --test android/web/tests/paper-scan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { getStagesForCourse } from '../src/config/learningConfig.js';
import { localizeCourse } from '../src/data/kssrEnglish.js';
import { getPaperTask, paperFromForm, paperToForm } from '../src/data/paperScan.js';
import { containsAllAnswers, containsAnswer } from '../src/utils/paperAnswer.js';

test('accepts the right answer written in different ways', () => {
  for (const typed of ['8', ' 8 ', 'x = 8', 'RM8', '8 cm', '8.', '8.0', 'Jawapan: 8']) {
    assert.equal(containsAnswer(typed, '8'), true, typed);
  }
  assert.equal(containsAnswer('rm 8.40', 'RM8.4'), true);
  assert.equal(containsAnswer('RM8.4', 'RM8.40'), true);
  assert.equal(containsAnswer('1000', '1,000'), true);
  assert.equal(containsAnswer('FG(X) = 2X + 5', '2x+5'), true);
  assert.equal(containsAnswer('x = −5', '-5'), true);
});

test('rejects numbers that only contain the right digits', () => {
  for (const typed of ['18', '80', '-8', 'x = -8', '8.5', '1.8', '8/3', '3/8', '8,000', '', '   ']) {
    assert.equal(containsAnswer(typed, '8'), false, typed);
  }
});

test('an empty accepted answer never matches', () => {
  assert.equal(containsAnswer('anything', ''), false);
  assert.equal(containsAnswer('', ''), false);
});

test('two-part answers need both parts, in any order', () => {
  const parts = ['86', '56'];
  for (const typed of ['86 dan 56', '56, 86', '86 56', '86,56', '86 - 56', '39+47=86, 63-7=56']) {
    assert.equal(containsAllAnswers(typed, parts), true, typed);
  }
  for (const typed of ['86', '56', '186 dan 56', '86 dan 156']) {
    assert.equal(containsAllAnswers(typed, parts), false, typed);
  }
  assert.equal(containsAllAnswers('x = 3, x = -5', ['3', '-5']), true);
  assert.equal(containsAllAnswers('x = -3, x = 5', ['3', '-5']), false);
  assert.equal(containsAllAnswers('fg(x) = 2x + 5, f⁻¹(x) = (x + 3) / 2', ['2x+5', '(x+3)/2']), true);
});

test('each built-in task takes its right answer and refuses a near one', () => {
  const cases = {
    'm-28': ['56, 86', '86'],
    'm-29': ['RM 8.40', 'RM18.40'],
    'm-33': ['40 m 80 cm', '4 m 80 cm'],
    'm-40': ['x = 5, y = 8', 'x = 8, y = 5'],
    'm-48': ['x = 3, x = -5', 'x = 3, x = 5'],
    'm-58': ['fg(x) = 2x + 5, f⁻¹(x) = (x + 3)/2', '2x + 5'],
  };
  for (const [id, [right, wrong]] of Object.entries(cases)) {
    const task = getPaperTask({ id }, 'en');
    assert.equal(task.check(right), true, `${id} ${right}`);
    assert.equal(task.check(wrong), false, `${id} ${wrong}`);
    assert.equal(task.check(task.placeholder), false, `${id} must not show its own answer`);
  }
  assert.equal(getPaperTask({ id: 'm-26' }), null);
});

test('the instructor can write a task or turn it off, and the last step is named after it', () => {
  const own = paperFromForm({ mode: 'own', instruction: ' 2 x 4 ', placeholder: '', referenceUrl: '', answers: '8\n\n lapan ' });
  const quizLabel = (module) => getStagesForCourse({ id: 'web-16' }, 'en', module).at(-1).label;
  assert.deepEqual(own.acceptedAnswers, ['8', 'lapan']);
  assert.equal(getPaperTask({ id: 'm-26', worksheet: own }).check('Lapan'), true);
  assert.equal(quizLabel({ id: 'x', worksheet: own }), 'Worksheet & Quiz');
  const off = paperFromForm({ ...paperToForm(own), mode: 'off' });
  assert.equal(getPaperTask({ id: 'm-28', worksheet: off }), null);
  assert.equal(quizLabel({ id: 'm-28', worksheet: off }), 'Quiz');
  assert.deepEqual(paperFromForm({ ...paperToForm(off), mode: 'own' }), own);
  assert.equal(paperFromForm({ ...paperToForm(own), mode: 'auto' }), null);
});

test("an instructor's accepted answers are never translated", () => {
  const worksheet = { enabled: true, instruction: 'Bentuk apa?', acceptedAnswers: ['Tahun 1'] };
  const english = localizeCourse({ id: 'web-19', syllabusModules: [{ id: 'm-26', worksheet }] }, 'en');
  assert.deepEqual(english.syllabusModules[0].worksheet, worksheet);
});
