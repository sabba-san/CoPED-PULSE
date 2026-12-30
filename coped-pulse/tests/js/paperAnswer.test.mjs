// Run with: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { containsAnswer, containsAllAnswers } from '../../resources/js/Utils/paperAnswer.js';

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
