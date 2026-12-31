#!/usr/bin/env node
/**
 * Each discussion type does what its explanation in the form says.
 *
 * Run from coped-pulse/:
 *   node --test android/web/tests/discussion-types.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';

const saved = new Map();
globalThis.localStorage = { getItem: (key) => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
const store = await import('../src/data/forumStore.js');

const instructor = { name: 'Irdina', email: 'i@example.com', role: 'instructor' };
const ali = { name: 'Ali', email: 'ali@example.com', role: 'learner' };
const siti = { name: 'Siti', email: 'siti@example.com', role: 'learner' };
const make = (type) => {
  const id = store.createForum('web-16', { type, title: 'Risk or issue', description: 'Is this a risk?' }, instructor);
  return () => store.getForumById(id);
};

test('standard: learners start topics and see every reply', () => {
  const forum = make('standard');
  assert.equal(forum().topics.length, 0);
  const topicId = store.startTopic(forum().id, { title: 'Study tips', body: 'Share yours' }, ali);
  store.replyToTopic(forum().id, topicId, { body: 'Read daily' }, ali);
  assert.equal(store.getVisiblePosts(forum(), forum().topics[0], siti).length, 1);
});

test('Q&A: the question is posted, learners cannot start topics, and must answer before they see answers', () => {
  const forum = make('qanda');
  const [question] = forum().topics;
  assert.equal(question.body, 'Is this a risk?');
  assert.equal(store.canStartTopic(forum(), ali), false);
  store.replyToTopic(forum().id, question.id, { body: 'A risk' }, ali);
  store.replyToTopic(forum().id, question.id, { body: 'Think of time' }, instructor);
  assert.deepEqual(store.getVisiblePosts(forum(), forum().topics[0], siti).map((p) => p.body), ['Think of time']);
  store.replyToTopic(forum().id, question.id, { body: 'An issue' }, siti);
  assert.equal(store.getVisiblePosts(forum(), forum().topics[0], siti).length, 3);
});

test('Q&A: editing the form changes its own question, not the others', () => {
  const forum = make('qanda');
  store.startTopic(forum().id, { title: 'Second', body: 'Another question' }, instructor);
  store.updateForum(forum().id, { title: 'New title', description: 'New question?', visible: true });
  assert.deepEqual(forum().topics.map((t) => t.body), ['Another question', 'New question?']);
});

test('single: one discussion, and nobody can start another', () => {
  const forum = make('single');
  assert.equal(forum().topics.length, 1);
  assert.equal(store.canStartTopic(forum(), ali), false);
  assert.equal(store.canStartTopic(forum(), instructor), false);
  assert.equal(store.canReply(forum(), forum().topics[0], ali), true);
});
