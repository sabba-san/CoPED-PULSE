// Run from coped-pulse/: node --test android/web/tests/interest-topics.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getSchoolCatalogGroup, isComingSoon, isSchoolCourse } from '../src/config/learningConfig.js';
import {
  FOR_YOU_LIMIT,
  getForYouModules,
  getInterestGroup,
  INTEREST_TOPICS,
  MIN_INTERESTS,
  replaceGroupInterests,
} from '../src/data/interestTopics.js';

const stored = JSON.parse(readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));
const courses = Array.isArray(stored) ? stored : Object.values(stored);
const openCourses = courses.filter((course) => !isComingSoon(course.id));
const groupOf = (course) => (isSchoolCourse(course) ? getSchoolCatalogGroup(course) : 'professional');
const topicIds = (group) => INTEREST_TOPICS[group].map((topic) => topic.id);

test('each group has enough topics, with unique ids and both languages', () => {
  const ids = Object.values(INTEREST_TOPICS).flat().map((topic) => topic.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [group, topics] of Object.entries(INTEREST_TOPICS)) {
    assert.ok(topics.length >= MIN_INTERESTS, group);
    for (const topic of topics) assert.ok(topic.en && topic.ms && topic.icon && topic.modules.length, topic.id);
  }
});

test('topics and open modules match both ways, inside their own group', () => {
  for (const [group, topics] of Object.entries(INTEREST_TOPICS)) {
    const open = openCourses.filter((course) => groupOf(course) === group).flatMap((course) => course.syllabusModules.map((module) => module.id));
    assert.deepEqual([...new Set(topics.flatMap((topic) => topic.modules))].sort(), open.sort(), group);
  }
});

test('For you takes one module from each topic in turn', () => {
  const prefs = { track: 'school', schoolLevel: 'kids', interests: ['kids-numbers', 'kids-fractions', 'kids-shapes'] };
  const ids = getForYouModules({ prefs, courses }).map((entry) => entry.module.id);
  assert.deepEqual(ids, ['m-26', 'm-68', 'm-72', 'm-74', 'm-29', 'm-31']);
});

test('For you never repeats, never passes the limit, and skips finished modules', () => {
  for (const group of Object.keys(INTEREST_TOPICS)) {
    const prefs = { track: group === 'professional' ? 'professional' : 'school', schoolLevel: group, interests: topicIds(group) };
    const ids = getForYouModules({ prefs, courses }).map((entry) => entry.module.id);
    assert.ok(ids.length > 0 && ids.length <= FOR_YOU_LIMIT, group);
    assert.equal(new Set(ids).size, ids.length, group);
    const [first] = getForYouModules({ prefs, courses });
    const rest = getForYouModules({ prefs, courses, completed: { [first.course.id]: [first.module.id] } });
    assert.ok(!rest.some((entry) => entry.module.id === first.module.id), group);
  }
});

test('For you hides modules whose course is gone, closed or deleted', () => {
  const prefs = { track: 'professional', interests: topicIds('professional') };
  assert.deepEqual(getForYouModules({ prefs, courses: [] }), []);
  const vibe = courses.find((course) => isComingSoon(course.id));
  const moved = [{ ...vibe, syllabusModules: [{ id: 'm-capm-1', title: 'x' }] }];
  assert.deepEqual(getForYouModules({ prefs, courses: moved }), []);
});

test('old saved prefs without interests still work', () => {
  for (const interests of [undefined, null, [], ['gone-topic']]) {
    assert.deepEqual(getForYouModules({ prefs: { track: 'professional', schoolLevel: 'kids', interests }, courses }), []);
  }
  assert.equal(getInterestGroup(null), 'professional');
  assert.equal(getInterestGroup({ track: 'school' }), 'kids');
});

test('changing one group keeps the topics of the others', () => {
  const next = replaceGroupInterests(['work-agile', 'kids-money'], 'kids', ['kids-time']);
  assert.deepEqual(next, ['work-agile', 'kids-time']);
  assert.deepEqual(replaceGroupInterests(undefined, 'kids', ['kids-time']), ['kids-time']);
});
