#!/usr/bin/env node
/**
 * Checkpoint quiz: questions that pause a lesson video.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/video-questions.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { localizeCourse } from '../src/data/kssrEnglish.js';
import {
  dueQuestion,
  formatVideoTime,
  MAX_VIDEO_QUESTIONS,
  moduleVideos,
  moduleVideoUrl,
  parseVideoTime,
  questionsForLesson,
  videoQuestionsFromForm,
  videoQuestionsToForm,
  videoTimeError,
} from '../src/data/videoQuestions.js';

const ID = 'KFNfQwmLnS8';
const OTHER = 'Nj0tn2qlT0s';
const CLIP = `https://www.youtube.com/embed/${ID}?start=67&end=205`;
const lesson = { id: 'l1', title: 'Satu', contentType: 'video', contentUrl: CLIP };
const question = (patch) => ({
  id: 'q1',
  lessonId: 'l1',
  videoId: ID,
  time: 90,
  question: 'Which one?',
  options: [{ key: 'a', text: 'A' }, { key: 'b', text: 'B' }],
  correctKey: 'a',
  ...patch,
});

test('a time can be typed as 1:30, 1:02:30 or 90', () => {
  assert.deepEqual(['1:30', ' 90 ', '1:02:30', '1:5'].map(parseVideoTime), [90, 90, 3750, 65]);
  for (const bad of ['', '0', '0:00', '1:75', '1.5', '-5', 'abc', '1:2:3:4', '90000', null]) assert.equal(parseVideoTime(bad), null, String(bad));
  assert.deepEqual([5, 90, 3750].map(formatVideoTime), ['0:05', '1:30', '1:02:30']);
});

test('each question is asked once, and jumping ahead asks the missed ones in order', () => {
  const list = [question({ id: 'q1', time: 90 }), question({ id: 'q2', time: 120 })];
  const asked = new Set();
  assert.equal(dueQuestion(list, asked, 89.9), null);
  assert.equal(dueQuestion(list, asked, 150).id, 'q1', 'first missed');
  asked.add('q1');
  assert.equal(dueQuestion(list, asked, 150).id, 'q2');
  asked.add('q2');
  assert.equal(dueQuestion(list, asked, 80), null, 'jumped back');
  assert.equal(dueQuestion(list, asked, 95), null, 'played again');
});

test('a question must be inside the part of the video that the lesson plays', () => {
  const videos = moduleVideos({ lessons: [lesson] }, { title: 'M', videoUrl: CLIP });
  assert.equal(videoTimeError(question({ time: '1:30' }), videos), null);
  assert.equal(videoTimeError(question({ time: '0:30' }), videos), 'clip');
  assert.equal(videoTimeError(question({ time: '205' }), videos), 'clip', 'the clip stops here');
  assert.equal(videoTimeError(question({ time: 'soon' }), videos), 'time');
  assert.equal(videoTimeError(question({ time: '0:30', videoId: OTHER }), videos), null, 'kept for the old video');
});

test('questions follow their video: a replaced one asks nothing', () => {
  const mod = { videoQuestions: [question()] };
  assert.equal(questionsForLesson(mod, lesson, CLIP).length, 1);
  assert.equal(questionsForLesson(mod, lesson, `https://youtu.be/${OTHER}`).length, 0);
  assert.equal(questionsForLesson(mod, { id: 'l2' }, CLIP).length, 0, 'same video in another lesson');
  assert.equal(questionsForLesson({}, lesson, CLIP).length, 0);
});

test('the form lists every YouTube video, and keeps one that is only on the first lesson', () => {
  const mod = { videoUrl: null, lessons: [lesson, { id: 'l2', title: 'Dua', contentType: 'article' }, { id: 'l3', title: 'Tiga', contentType: 'video', contentUrl: `https://youtu.be/${OTHER}` }] };
  assert.equal(moduleVideoUrl(mod), CLIP, 'saving the form must not wipe it');
  assert.deepEqual(moduleVideos(mod, { title: 'M', videoUrl: CLIP }).map((v) => [v.lessonId, v.videoId]), [['l1', ID], ['l3', OTHER]]);
  assert.deepEqual(moduleVideos(mod, { title: 'M', videoUrl: '' }).map((v) => v.lessonId), ['l3'], 'link removed');
  assert.deepEqual(moduleVideos(null, { title: 'New', videoUrl: `https://youtu.be/${ID}` }), [{ lessonId: null, videoId: ID, title: 'New', clip: {} }]);
  assert.deepEqual(moduleVideos(null, { title: 'New', videoUrl: 'https://vimeo.com/1' }), []);
});

test('saving sorts by time, drops empty answers and gives a new module its lesson', () => {
  const form = videoQuestionsToForm([question()]);
  assert.equal(form[0].time, '1:30');
  form.push({ ...question({ id: 'q2', lessonId: null, time: '1:10' }), options: [{ key: 'a', text: ' A ' }, { key: 'b', text: 'B' }, { key: 'c', text: ' ' }] });
  const saved = videoQuestionsFromForm(form, 'il-new');
  assert.deepEqual(saved.map((q) => [q.id, q.time, q.lessonId]), [['q2', 70, 'il-new'], ['q1', 90, 'l1']]);
  assert.deepEqual(saved[0].options, [{ key: 'a', text: 'A' }, { key: 'b', text: 'B' }]);
  assert.equal(videoQuestionsFromForm(Array(30).fill(form[0]), 'l1').length, MAX_VIDEO_QUESTIONS);
});

test('the instructor\'s words are not translated with the lesson', () => {
  const videoQuestions = [question({ question: 'Tahun 1' })];
  const english = localizeCourse({ id: 'web-19', syllabusModules: [{ id: 'm-26', videoQuestions }] }, 'en');
  assert.deepEqual(english.syllabusModules[0].videoQuestions, videoQuestions);
});
