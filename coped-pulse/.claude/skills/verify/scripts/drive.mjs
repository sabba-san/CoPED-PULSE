#!/usr/bin/env node
// Drive the running CoPED PULSE app (started by launch.sh) through Chrome DevTools Protocol.
// No dependencies: Node's built-in WebSocket + fetch. One command per call; every call is logged
// to <EVIDENCE_DIR>/steps.jsonl. Clicks and typing go through real Input.* events, not el.click().
//
//   drive.mjs goto [path]                 open APP_URL + path (default /), wait for load
//   drive.mjs click <css>                 click the centre of the first visible match
//   drive.mjs click-text <text|regex>     click the smallest visible button/link/tab whose text matches
//   drive.mjs type <css> <text>           focus the field, select all, insert text
//   drive.mjs upload <css> <file>         put a file (absolute path) in a file input, as the file picker does
//   drive.mjs wait <css> [ms]             wait until a visible match exists (default 10000)
//   drive.mjs wait-text <text|regex> [ms] wait until the page text matches
//   drive.mjs wait-js <expr> [ms]         wait until a page expression is truthy (e.g. app state in localStorage)
//   drive.mjs text [css]                  print innerText (default body)
//   drive.mjs eval <js>                   print the JSON result of an expression
//   drive.mjs shot <name>                 save <EVIDENCE_DIR>/<name>.png
//   drive.mjs storage <name>              save localStorage as <EVIDENCE_DIR>/<name>.json
//   drive.mjs reset                       clear cookies + storage, go to about:blank (fresh device); then goto
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../../..');
const state = Object.fromEntries(
  readFileSync(join(root, '.verify-run/state'), 'utf8')
    .trim()
    .split('\n')
    .map((l) => l.split(/=(.*)/s).slice(0, 2))
);
const [cmd, ...args] = process.argv.slice(2);
const log = (entry) => appendFileSync(join(state.EVIDENCE_DIR, 'steps.jsonl'), JSON.stringify({ at: new Date().toISOString(), cmd, args, ...entry }) + '\n');

const targets = await (await fetch(`http://127.0.0.1:${state.CDP_PORT}/json`)).json();
const page = targets.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) {
    const { res, rej } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? rej(new Error(msg.error.message)) : res(msg.result);
  }
};
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
// Viewport is forced here (headless Chrome won't go below 500px wide via --window-size). Re-applied per call
// because the override lasts only as long as this CDP session.
// VIEWPORT=<w>x<h>[m] from the state file; a trailing m means a phone (mobile + 2x).
const [, vw, vh, phone] = (state.VIEWPORT || '412x915m').match(/^(\d+)x(\d+)(m?)$/);
await send('Emulation.setDeviceMetricsOverride', { width: +vw, height: +vh, deviceScaleFactor: phone ? 2 : 1, mobile: Boolean(phone) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const toMatcher = (s) => (s.startsWith('/') && s.lastIndexOf('/') > 0 ? s : `/${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/i`);

// In-page: centre of the first visible element for a CSS selector, or of the smallest clickable whose text matches.
const locate = (mode, needle) => `(() => {
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  let candidates;
  if (${JSON.stringify(mode)} === 'css') {
    candidates = [...document.querySelectorAll(${JSON.stringify(needle)})].filter(visible);
  } else {
    const re = ${toMatcher(needle)};
    candidates = [...document.querySelectorAll('button, a, [role=button], [role=tab], [role=radio], [role=menuitem], summary, label')]
      .filter((e) => visible(e) && re.test((e.innerText || e.getAttribute('aria-label') || '').trim()))
      .sort((a, b) => a.innerText.length - b.innerText.length);
  }
  // Skip matches covered by a modal or sheet: a click at their centre would land on the overlay instead.
  const onTop = (e) => {
    e.scrollIntoView({ block: 'center', inline: 'center' });
    const r = e.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === e || e.contains(hit));
  };
  const el = candidates.find(onTop) ?? candidates[0];
  if (!el) return null;
  el.scrollIntoView({ block: 'center', inline: 'center' });
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  // Still off-screen (e.g. a list mid-expand): not ready yet, so waitFor polls again instead of clicking nothing.
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
  return { x, y, tag: el.tagName, text: (el.innerText || '').trim().slice(0, 60) };
})()`;

async function clickAt({ x, y }) {
  // Move with no button held (a held button turns this into a drag), then press and release.
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
}
async function waitFor(fn, ms, what) {
  const end = Date.now() + ms;
  while (Date.now() < end) { const v = await fn(); if (v) return v; await sleep(150); }
  throw new Error(`timed out after ${ms}ms waiting for ${what}`);
}

try {
  let out;
  switch (cmd) {
    case 'goto': {
      await send('Page.enable');
      await send('Page.navigate', { url: new URL(args[0] || '/', state.APP_URL).href });
      await waitFor(() => evaluate('document.readyState === "complete"'), 15000, 'load');
      out = await evaluate('location.href');
      break;
    }
    case 'reset':
      // A brand-new device: storage plus cookies (the website's session cookie is HttpOnly).
      // Ends on about:blank, not a reload: reloading a protected page while logged out makes Laravel
      // remember it as the "intended" URL and redirect the next login there. Follow with `goto`.
      await send('Network.clearBrowserCookies');
      await evaluate('localStorage.clear(); sessionStorage.clear(); true');
      await send('Page.navigate', { url: 'about:blank' });
      out = 'cookies and storage cleared; tab on about:blank';
      break;
    case 'click':
    case 'click-text': {
      const mode = cmd === 'click' ? 'css' : 'text';
      const found = await waitFor(() => evaluate(locate(mode, args[0])), 5000, `${mode} ${args[0]}`);
      await sleep(80); // let scrollIntoView settle before reading coordinates again
      await clickAt((await evaluate(locate(mode, args[0]))) || found);
      out = found;
      break;
    }
    case 'type': {
      const found = await waitFor(() => evaluate(locate('css', args[0])), 5000, args[0]);
      await clickAt(found);
      await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(args[0])}); el.focus(); el.select?.(); return true; })()`);
      await send('Input.insertText', { text: args[1] ?? '' });
      out = await evaluate(`document.querySelector(${JSON.stringify(args[0])}).value`);
      break;
    }
    case 'upload': {
      const { result } = await send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(args[0])})` });
      if (!result.objectId) throw new Error(`no element for ${args[0]}`);
      await send('DOM.setFileInputFiles', { files: [args[1]], objectId: result.objectId });
      out = args[1];
      break;
    }
    case 'wait':
      out = await waitFor(() => evaluate(locate('css', args[0])), Number(args[1] || 10000), args[0]);
      break;
    case 'wait-text':
      await waitFor(() => evaluate(`${toMatcher(args[0])}.test(document.body.innerText)`), Number(args[1] || 10000), `text ${args[0]}`);
      out = true;
      break;
    case 'wait-js':
      await waitFor(() => evaluate(`Boolean(${args[0]})`), Number(args[1] || 10000), `js ${args[0]}`);
      out = true;
      break;
    case 'text':
      out = await evaluate(`document.querySelector(${JSON.stringify(args[0] || 'body')})?.innerText ?? null`);
      break;
    case 'eval':
      out = await evaluate(args[0]);
      break;
    case 'shot': {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      out = join(state.EVIDENCE_DIR, `${args[0] || 'shot'}.png`);
      writeFileSync(out, Buffer.from(data, 'base64'));
      break;
    }
    case 'storage': {
      out = join(state.EVIDENCE_DIR, `${args[0] || 'storage'}.json`);
      writeFileSync(out, await evaluate('JSON.stringify(Object.fromEntries(Object.entries(localStorage)), null, 2)'));
      break;
    }
    default:
      throw new Error(`unknown command ${cmd}; see the header of drive.mjs`);
  }
  log({ ok: true, out });
  console.log(typeof out === 'string' ? out : JSON.stringify(out));
  process.exitCode = 0;
} catch (err) {
  // Failures are evidence: keep what the page looked like.
  const shot = join(state.EVIDENCE_DIR, `fail-${Date.now()}-${cmd}.png`);
  try { writeFileSync(shot, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); } catch {}
  log({ ok: false, error: err.message, shot });
  console.error(`FAIL ${cmd}: ${err.message}`);
  process.exitCode = 1;
} finally {
  ws.close();
}
