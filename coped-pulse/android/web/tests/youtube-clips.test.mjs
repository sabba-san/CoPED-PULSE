// Run from coped-pulse/: node --test android/web/tests/youtube-clips.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { buildYouTubeEmbedUrl, buildYouTubeWatchUrl, extractYouTubeClip, isClipEnded } from '../src/utils/youtube.js';

const ID = 'KFNfQwmLnS8';
globalThis.window = { location: { origin: 'https://app.example' } };

test('a link to part of a video plays that part, in the app and in YouTube', () => {
  const clip = extractYouTubeClip(`https://www.youtube.com/embed/${ID}?start=67&end=205`);
  const embed = new URL(buildYouTubeEmbedUrl(ID, { autoplay: true, ...clip }));
  assert.equal(embed.searchParams.get('start'), '67');
  // YouTube's own end time makes Play restart the whole video, so the app pauses through the player API.
  assert.equal(embed.searchParams.get('end'), null);
  assert.equal(embed.searchParams.get('enablejsapi'), '1');
  assert.equal(embed.searchParams.get('origin'), 'https://app.example');
  assert.equal(new URL(buildYouTubeWatchUrl(ID, clip)).searchParams.get('t'), '67s');
});

test('a normal link still plays the whole video', () => {
  for (const url of [`https://youtu.be/${ID}`, `https://www.youtube.com/watch?v=${ID}`, `https://www.youtube.com/embed/${ID}?start=abc&end=`, null]) {
    const clip = extractYouTubeClip(url);
    assert.deepEqual(clip, {}, String(url));
    assert.equal(buildYouTubeWatchUrl(ID, clip), `https://www.youtube.com/watch?v=${ID}`);
    assert.doesNotMatch(buildYouTubeEmbedUrl(ID, clip), /start|end=|enablejsapi/);
  }
});

/** How often the player is paused while its time moves through `times`. */
function countPauses(times, end) {
  let ended = false;
  let pauses = 0;
  for (const time of times) {
    const nowEnded = isClipEnded(ended, time, end);
    if (nowEnded && !ended) pauses += 1;
    ended = nowEnded;
  }
  return { pauses, ended };
}

test('a clip pauses once at its end, whether it played there or was dragged past it', () => {
  assert.deepEqual(countPauses([67, 120, 204.9], 205), { pauses: 0, ended: false });
  assert.deepEqual(countPauses([204.9, 205.1, 205.4, 230], 205), { pauses: 1, ended: true }, 'played on');
  assert.deepEqual(countPauses([80, 400, 400.2, 410, 300], 205), { pauses: 1, ended: true }, 'dragged past');
  assert.deepEqual(countPauses([205.1, 204.8, 205.3], 205), { pauses: 1, ended: true }, 'resumed a little earlier');
});

test('a replayed clip pauses at its end again', () => {
  assert.deepEqual(countPauses([205.1, 67, 150], 205), { pauses: 1, ended: false });
  assert.deepEqual(countPauses([205.1, 67, 150, 205.2], 205), { pauses: 2, ended: true });
});

test('a whole video with checkpoint questions gets the player API too', () => {
  assert.match(buildYouTubeEmbedUrl(ID, { withApi: true }), /enablejsapi=1/);
});
