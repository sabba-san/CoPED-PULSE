import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanQuestion } from '../src/data/quizForm.js';

const saved = {
  id: 'q1',
  question: 'Which one?',
  conceptHint: 'Think of scope.',
  options: [
    { key: 'a', text: 'Scope', explanation: 'Right.' },
    { key: 'b', text: 'Cost', explanation: 'Wrong.' },
  ],
  correctKey: 'a',
};
const form = () => ({ ...structuredClone(saved), options: [...structuredClone(saved.options), { key: 'c', text: '' }] });

test('saving a question without changes keeps its hint and explanations', () => {
  assert.deepEqual(cleanQuestion(form(), saved), saved);
});

test('a changed option loses its old explanation, the others keep theirs', () => {
  const edited = form();
  edited.options[1].text = 'Time';
  const result = cleanQuestion(edited, saved);
  assert.deepEqual(result.options, [saved.options[0], { key: 'b', text: 'Time' }]);
  assert.equal(result.conceptHint, saved.conceptHint);
});

test('a new right answer drops explanations written for the old one', () => {
  const result = cleanQuestion({ ...form(), correctKey: 'b' }, saved);
  assert.equal(result.correctKey, 'b');
  assert.ok(result.options.every((o) => !o.explanation));
});

test('a new question saves only what the instructor typed', () => {
  assert.deepEqual(cleanQuestion({ id: 'n', question: ' New? ', options: [{ key: 'a', text: ' Yes ' }, { key: 'b', text: '' }], correctKey: 'a' }), {
    id: 'n',
    question: 'New?',
    options: [{ key: 'a', text: 'Yes' }],
    correctKey: 'a',
  });
});

test('a typed hint is saved, and an emptied one is removed', () => {
  const edited = { ...form(), conceptHint: '  Think of the work.  ' };
  assert.equal(cleanQuestion(edited, saved).conceptHint, 'Think of the work.');
  assert.equal('conceptHint' in cleanQuestion({ ...form(), conceptHint: ' ' }, saved), false);
});
