#!/usr/bin/env node
/**
 * Devices with a saved course list get the replacement videos, and nothing else changes.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/retired-videos.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RETIRED_VIDEOS, replaceRetiredVideos } from '../src/data/retiredVideos.js';

const bundled = JSON.parse(fs.readFileSync(new URL('../src/data/webCourses.json', import.meta.url), 'utf8'));

/** The course list as a device saved it before the links were replaced. */
const savedBeforeUpdate = () => {
  let json = JSON.stringify(bundled);
  for (const [retired, replacement] of Object.values(RETIRED_VIDEOS)) json = json.replaceAll(replacement, retired);
  return JSON.parse(json);
};

test('an old saved course list ends up identical to the current bundle', () => {
  const saved = savedBeforeUpdate();
  assert.notDeepEqual(saved, bundled);
  assert.deepEqual(saved.map(replaceRetiredVideos), bundled);
});

test('instructor changes survive', () => {
  const course = savedBeforeUpdate().find((c) => c.id === 'web-19');
  const own = 'https://www.youtube.com/watch?v=instructor1';
  course.title = 'Edited title';
  Object.assign(course.syllabusModules[0], { videoUrl: own, mediaUrl: own });
  course.syllabusModules[0].lessons[0].contentUrl = own;
  course.syllabusModules[1].videoUrl = null;

  const result = replaceRetiredVideos(course);
  assert.equal(result.title, 'Edited title');
  assert.equal(result.syllabusModules[0].videoUrl, own);
  assert.equal(result.syllabusModules[0].lessons[0].contentUrl, own);
  assert.equal(result.syllabusModules[1].videoUrl, null);
});

test('a course an instructor created is untouched, even with a retired video', () => {
  const course = { id: 'ins-1', syllabusModules: [{ id: 'im-1', videoUrl: `https://youtu.be/${RETIRED_VIDEOS['m-26'][0]}` }] };
  assert.deepEqual(replaceRetiredVideos(course), course);
});
