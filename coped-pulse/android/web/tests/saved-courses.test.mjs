import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const { moveGuestSaved, readSavedCourses } = await import('../src/utils/savedCourses.js');
const keep = (ids) => ids;

test('the old shared list goes to whoever is signed in', () => {
  assert.deepEqual(readSavedCourses(['web-16'], 'Ali@b.c', keep), { 'user:ali@b.c': ['web-16'] });
  assert.deepEqual(readSavedCourses(['web-16'], null, keep), { guest: ['web-16'] });
});

test('each person keeps their own list', () => {
  const stored = { 'user:ali@b.c': ['web-16'], 'user:siti@b.c': [] };
  assert.deepEqual(readSavedCourses(stored, 'siti@b.c', keep), stored);
});

test('a guest’s saved courses go to one person only', () => {
  const after = moveGuestSaved({ guest: ['web-19', 'web-16'], 'user:ali@b.c': ['web-16'] }, 'ali@b.c');
  assert.deepEqual(after, { 'user:ali@b.c': ['web-19', 'web-16'] });
  assert.equal(moveGuestSaved(after, 'siti@b.c'), after);
});
