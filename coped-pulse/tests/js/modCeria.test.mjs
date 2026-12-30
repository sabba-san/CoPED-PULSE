// Run with: node --test tests/js/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { isModCeria } from '../../resources/js/Utils/courseGroups.js';

test('Mod Ceria starts on for school courses only', () => {
    assert.equal(isModCeria({ course_mode: 'school', mod_ceria: null }), true);
    assert.equal(isModCeria({ course_mode: 'certification', mod_ceria: null }), false);
    assert.equal(isModCeria(null), false);
});

test("the instructor's choice wins", () => {
    assert.equal(isModCeria({ course_mode: 'school', mod_ceria: false }), false);
    assert.equal(isModCeria({ course_mode: 'certification', mod_ceria: true }), true);
});
