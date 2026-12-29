// Run from coped-pulse/: node --test android/web/tests/youtube-clips.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildYouTubeEmbedUrl, buildYouTubeWatchUrl, extractYouTubeClip } from '../src/utils/youtube.js';

const ID = 'KFNfQwmLnS8';

test('a link to part of a video plays that part, in the app and in YouTube', () => {
  const clip = extractYouTubeClip(`https://www.youtube.com/embed/${ID}?start=67&end=205`);
  const embed = new URL(buildYouTubeEmbedUrl(ID, { autoplay: true, ...clip }));
  assert.equal(embed.searchParams.get('start'), '67');
  assert.equal(embed.searchParams.get('end'), '205');
  assert.equal(new URL(buildYouTubeWatchUrl(ID, clip)).searchParams.get('t'), '67s');
});

test('a normal link still plays the whole video', () => {
  for (const url of [`https://youtu.be/${ID}`, `https://www.youtube.com/watch?v=${ID}`, `https://www.youtube.com/embed/${ID}?start=abc&end=`, null]) {
    const clip = extractYouTubeClip(url);
    assert.deepEqual(clip, {}, String(url));
    assert.equal(buildYouTubeWatchUrl(ID, clip), `https://www.youtube.com/watch?v=${ID}`);
    assert.doesNotMatch(buildYouTubeEmbedUrl(ID, clip), /start|end=/);
  }
});
