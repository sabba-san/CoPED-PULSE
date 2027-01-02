#!/usr/bin/env node
/**
 * Certificate-gating end-to-end test suite (17 cases / 18 assertions).
 * Runs against the built Android WebView bundle in android/app/src/main/assets.
 * Uses synthetic test data only (no real emails, passwords, or learner records).
 *
 * Run from coped-pulse/:
 *   node android/web/tests/certificate-gating.test.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_DIR = path.resolve(__dirname, '../../..');
// The bundle inside the APK, or a fresh build: CERT_TEST_ASSETS=<vite outDir>.
const ASSET_DIR = process.env.CERT_TEST_ASSETS || path.join(REPO_DIR, 'android/app/src/main/assets');
const COURSES_PATH = path.join(REPO_DIR, 'android/web/src/data/webCourses.json');

function resolveChromeBinary() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }
  const pwCache = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(pwCache)) {
    const dirs = fs.readdirSync(pwCache).filter((d) => d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      const candidate = path.join(pwCache, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  for (const bin of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      const resolved = execFileSync('which', [bin], { encoding: 'utf8' }).trim();
      if (resolved) return resolved;
    } catch {
      // continue searching
    }
  }
  throw new Error('No Chromium/Chrome binary found. Set CHROME_BIN to a valid binary path.');
}

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

const COURSES = JSON.parse(fs.readFileSync(COURSES_PATH, 'utf8'));
const web20 = COURSES.find((c) => c.id === 'web-20'); // 5 Final Assessment questions (>= 5)
const web23 = COURSES.find((c) => c.id === 'web-23'); // Tingkatan 4: has an Assignments tab

// Synthetic <5-question fixture course so T01 stays independent of live web-25 content
const testLt5Course = {
  ...web20,
  id: 'test-lt5-fixture',
  title: 'Synthetic Fixture (<5 Final Assessment Qs)',
  audience: 'career',
  syllabusModules: [
    { id: 'tf-m1', order: 1, title: 'Fixture Module 1', duration: '10 min', quizzes: [] },
    { id: 'tf-m2', order: 2, title: 'Fixture Module 2', duration: '10 min', quizzes: [] },
  ],
  nodes: [
    { id: 'tf-m1', moduleIndex: 0, label: 'Fixture Module 1', duration: '10 min', xp: 40, kind: 'concept', stage: 0 },
    { id: 'tf-m2', moduleIndex: 1, label: 'Fixture Module 2', duration: '10 min', xp: 40, kind: 'concept', stage: 0 },
  ],
  finalAssessments: web20.finalAssessments.slice(0, 2),
};

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];
  let filePath = path.join(ASSET_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(ASSET_DIR, 'index.html');
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const EMAIL = 'test.learner@example.test';

(async () => {
  const chromeBin = resolveChromeBinary();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const cdpPort = 9370 + Math.floor(Math.random() * 100);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'coped-cert-suite-'));

  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      '--window-size=412,915',
      `http://127.0.0.1:${port}/`,
    ],
    { stdio: 'ignore' }
  );

  let ws;
  try {
    let wsUrl = null;
    for (let i = 0; i < 40; i += 1) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        const page = list.find((t) => t.type === 'page');
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {
        // retry while Chrome boots
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    if (!wsUrl) throw new Error('Chrome CDP failed to start');

    ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });

    let msgId = 0;
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        const onMsg = (ev) => {
          const data = JSON.parse(ev.data);
          if (data.id === id) {
            ws.removeEventListener('message', onMsg);
            if (data.error) reject(new Error(data.error.message));
            else resolve(data.result);
          }
        };
        ws.addEventListener('message', onMsg);
        ws.send(JSON.stringify({ id, method, params }));
      });

    const waitLoadAndReact = async () => {
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, 2500);
        const onEv = (ev) => {
          const d = JSON.parse(ev.data);
          if (d.method === 'Page.loadEventFired') {
            ws.removeEventListener('message', onEv);
            clearTimeout(timer);
            resolve();
          }
        };
        ws.addEventListener('message', onEv);
        send('Page.reload', { ignoreCache: true });
      });
      // The splash screen comes first; wait for the real tabs.
      for (let i = 0; i < 50 && !(await evalJs(`Boolean(document.querySelector('[aria-label="Primary Navigation"]'))`)); i += 1) {
        await new Promise((r) => setTimeout(r, 100));
      }
      await new Promise((r) => setTimeout(r, 200));
    };

    await send('Emulation.setDeviceMetricsOverride', {
      width: 412,
      height: 915,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send('Page.enable');

    const evalJs = async (expression) => {
      const res = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
      }
      return res.result?.value;
    };

    // Chrome can still be on about:blank here, where localStorage throws.
    const pageReady = `location.port === '${port}' && document.readyState === 'complete'`;
    for (let i = 0; i < 50 && !(await evalJs(pageReady)); i += 1) {
      await new Promise((r) => setTimeout(r, 200));
    }

    async function seedAndBoot({
      course,
      completedNodeIds,
      moduleScores,
      resumeModId = undefined,
      hasAssignment = true,
      assignmentPassed = true,
      existingCerts = [],
      extraCourses = [],
    }) {
      const allDone = completedNodeIds.length >= course.nodes.length;
      const effectiveResume =
        resumeModId !== undefined
          ? resumeModId
          : allDone
          ? course.nodes[course.nodes.length - 1].id
          : null;
      const payload = {
        email: EMAIL,
        courseId: course.id,
        completedNodeIds,
        moduleScores,
        resumeModId: effectiveResume,
        hasAssignment,
        assignmentPassed,
        existingCerts,
        customCoursesList: extraCourses.length > 0 ? [...COURSES, ...extraCourses] : null,
      };
      await evalJs(`((p) => {
        localStorage.clear();
        // The seeded courses are in Malay, and the steps below look for their Malay titles.
        localStorage.setItem('coped_pulse_lang_v2', 'ms');
        if (p.customCoursesList) {
          localStorage.setItem('coped_pulse_courses_v3', JSON.stringify({ courses: p.customCoursesList }));
        }
        localStorage.setItem('coped_pulse_learner_prefs_v1', JSON.stringify({ track: 'school', schoolLevel: 'kids', onboarded: true }));
        localStorage.setItem('coped_pulse_guide_v2_done', 'true');
        localStorage.setItem('coped_pulse_profile_v2', JSON.stringify({ name: 'Test Learner', email: p.email, role: 'learner' }));
        localStorage.setItem('coped_pulse_session_v2', JSON.stringify({ authenticated: true, email: p.email, role: 'learner' }));
        localStorage.setItem('coped_pulse_learner_state_v2', JSON.stringify({
          enrolledIds: [p.courseId],
          completedNodeIds: { [p.courseId]: p.completedNodeIds },
          certificates: p.existingCerts,
          streak: 1,
          lastActivityDate: '2026-12-22',
        }));
        if (Object.keys(p.moduleScores).length > 0 || p.resumeModId) {
          localStorage.setItem('coped_pulse_journey_v1', JSON.stringify({
            ['user:' + p.email]: {
              lastActiveCourseId: p.courseId,
              completedModules: {},
              courses: {
                [p.courseId]: {
                  moduleId: p.resumeModId,
                  stage: 3,
                  completedStagesByModule: {},
                  moduleScores: p.moduleScores,
                  quizDraftByModule: {},
                },
              },
            },
          }));
        }
        if (p.hasAssignment) {
          const asg = {
            id: 'asg-req-1', courseId: p.courseId, moduleId: null, title: 'Required Project', instructions: 'Submit',
            submissionType: 'text', maxScore: 100, passingScore: 50, dueAt: null, allowLate: true,
            visible: true, requiredForCompletion: true, createdAt: '2026-12-22T00:00:00Z',
          };
          const subs = [{
            id: 'sub-req-1', assignmentId: 'asg-req-1', courseId: p.courseId, userEmail: p.email,
            userName: 'Test Learner', text: 'Done', status: p.assignmentPassed ? 'graded' : 'submitted',
            score: p.assignmentPassed ? 90 : null, submittedAt: '2026-12-22T00:00:00Z',
            gradedAt: p.assignmentPassed ? '2026-12-22T00:05:00Z' : null,
          }];
          localStorage.setItem('coped_pulse_assignments_v1', JSON.stringify({ assignments: [asg], submissions: subs }));
        } else {
          localStorage.setItem('coped_pulse_assignments_v1', JSON.stringify({ assignments: [], submissions: [] }));
        }
      })(${JSON.stringify(payload)})`);

      await waitLoadAndReact();
      return evalJs(`(() => {
        const s = JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2') || '{}');
        return (s.certificates || []).filter(c => c.courseId === ${JSON.stringify(course.id)});
      })()`);
    }

    async function takeFinalQuiz({ course = web20, questions = course.finalAssessments, shouldPass, clickTileText = null, fromCompletedTab = false }) {
      const title = JSON.stringify(course.title.split(':')[0]);
      if (fromCompletedTab) {
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Courses' || b.textContent.trim() === 'Kursus')?.click();
        })()`);
        await new Promise((r) => setTimeout(r, 350));
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('button')).find(b => /Completed|Selesai/i.test(b.textContent))?.click();
        })()`);
        await new Promise((r) => setTimeout(r, 350));
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('h4')).find(el => el.textContent.includes(${title}))?.click();
        })()`);
      } else {
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('article[role="button"], div[role="button"], button')).find(
            el => el.textContent && el.textContent.includes(${title}) && el.textContent.length < 240
          )?.click();
        })()`);
      }
      await new Promise((r) => setTimeout(r, 450));

      if (clickTileText) {
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('button')).find(b => /Show all topics|Lihat semua topik/i.test(b.textContent))?.click();
        })()`);
        await new Promise((r) => setTimeout(r, 300));
        await evalJs(`((txt) => {
          Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes(txt))?.click();
        })(${JSON.stringify(clickTileText)})`);
      } else {
        await evalJs(`(() => {
          Array.from(document.querySelectorAll('button')).find(b => /Continue|Sambung|Take quiz|Uji Minda|Start learning|Mula Belajar|Review|Semak/i.test(b.textContent))?.click();
        })()`);
      }
      await new Promise((r) => setTimeout(r, 450));

      await evalJs(`(() => {
        Array.from(document.querySelectorAll('button')).find(b => /^(Uji|(Latihan & )?Kuiz|(Worksheet & )?Quiz)$/.test(b.textContent.trim()))?.click();
      })()`);
      await new Promise((r) => setTimeout(r, 300));

      for (const q of questions) {
        const pickKey = shouldPass
          ? q.correctKey
          : q.options.find((o) => o.key !== q.correctKey)?.key || q.correctKey;
        await evalJs(`(() => { document.querySelector('[data-option-key="${pickKey}"]')?.click(); })()`);
        await new Promise((r) => setTimeout(r, 120));
        await evalJs(`(() => {
          const footerBtns = Array.from(document.querySelectorAll('button')).filter(b => /Next|Check Answer|Submit|Semak|Seterusnya|Hantar|Finish/i.test(b.textContent) && !b.disabled);
          footerBtns[footerBtns.length - 1]?.click();
        })()`);
        await new Promise((r) => setTimeout(r, 220));
      }
      if (shouldPass) {
        await evalJs(`(() => {
          document.querySelector('[data-testid="lesson-primary-cta"]')?.click();
        })()`);
        await new Promise((r) => setTimeout(r, 450));
      }
      return evalJs(`(() => {
        const s = JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2') || '{}');
        return (s.certificates || []).filter(c => c.courseId === '${course.id}');
      })()`);
    }

    const web20All = web20.nodes.map((n) => n.id);
    const [mFirst, mMid, mLast] = web20All.slice(-3); // Unit 3 & 4, Unit 5 & 6, Unit 7 & 8
    const web23All = web23.nodes.map((n) => n.id);
    const web20Prior = web20All.slice(0, -1);
    const results = [];
    const record = (id, pass, detail) => {
      results.push({ id, pass, detail });
      console.log(`${id}: ${pass ? 'PASS' : 'FAIL'} (${detail})`);
    };

    // 1. Final Assessment < 5 questions (synthetic 2-Q fixture) + assignment passed = no certificate
    const r1 = await seedAndBoot({
      course: testLt5Course,
      completedNodeIds: testLt5Course.nodes.map((n) => n.id),
      moduleScores: {
        'tf-m2': {
          status: 'completed', isPractice: true, hasQuiz: true, scorePct: null, passed: false, finalAssessmentPassed: false,
        },
      },
      hasAssignment: true,
      assignmentPassed: true,
      extraCourses: [testLt5Course],
    });
    record('T01_LT5_ASG_PASSED', r1.length === 0, `certs=${r1.length}`);

    // 2. 5 questions, failed + assignment passed = no certificate
    const r2 = await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: {
        [mLast]: { status: 'failed', isPractice: false, hasQuiz: true, scorePct: 40, passed: false, finalAssessmentPassed: false },
      },
      hasAssignment: true,
      assignmentPassed: true,
    });
    record('T02_5Q_FAILED_ASG_PASSED', r2.length === 0, `certs=${r2.length}`);

    // 3. 5 questions, passed + left waiting by an old required assignment = the certificate comes when the app opens
    const r3 = await seedAndBoot({
      course: web23,
      completedNodeIds: web23All,
      moduleScores: {
        [web23All.at(-1)]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true, finalAssessmentPassed: true },
      },
      hasAssignment: true,
      assignmentPassed: false,
    });
    record('T03_5Q_PASSED_ASG_PENDING', r3.length === 1, `certs=${r3.length}`);

    // 4a. 5 questions, passed + assignment passed LAST (useEffect path) = 1 certificate
    const r4a = await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: {
        [mLast]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true, finalAssessmentPassed: true },
      },
      hasAssignment: true,
      assignmentPassed: true,
    });
    record('T04A_5Q_PASSED_ASG_LAST', r4a.length === 1, `certs=${r4a.length}`);

    // 4b. 5 questions, assignment passed FIRST + quiz passed LAST (handleCompleteNode path) = 1 certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20Prior, moduleScores: {}, hasAssignment: true, assignmentPassed: true });
    const r4b = await takeFinalQuiz({ shouldPass: true });
    record('T04B_5Q_PASSED_QUIZ_LAST', r4b.length === 1, `certs=${r4b.length}`);

    // 5. Existing certificate = kept, no duplicate
    const r5 = await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: {
        [mLast]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true, finalAssessmentPassed: true },
      },
      hasAssignment: true,
      assignmentPassed: true,
      existingCerts: [{
        id: 'cert-user-existing-1', courseId: 'web-20', certKind: 'school_completion',
        certLabel: 'Sijil Tamat Kursus', title: web20.title, issuer: 'CoPED PULSE', issuedAt: '2026-12-01',
      }],
    });
    record('T05_EXISTING_NO_DUPE', r5.length === 1 && r5[0].id === 'cert-user-existing-1', `certs=${r5.length}`);

    // 6. No required assignment + 5 questions passed = 1 certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20Prior, moduleScores: {}, hasAssignment: false });
    const r6 = await takeFinalQuiz({ shouldPass: true });
    record('T06_NO_ASG_5Q_PASSED', r6.length === 1, `certs=${r6.length}`);

    // 10. Reload app after earning certificate = still 1 certificate
    await waitLoadAndReact();
    const r10 = await evalJs(`(() => {
      const s = JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2') || '{}');
      return (s.certificates || []).filter(c => c.courseId === 'web-20');
    })()`);
    record('T10_RELOAD_AFTER_CERT', r10.length === 1, `certs=${r10.length}`);

    // 7. No required assignment + 5 questions failed = no certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20Prior, moduleScores: {}, hasAssignment: false });
    const r7 = await takeFinalQuiz({ shouldPass: false });
    record('T07_NO_ASG_5Q_FAILED', r7.length === 0, `certs=${r7.length}`);

    // 8. Passed, then retook and failed, then assignment passed = 1 certificate
    await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: {
        [mLast]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true, finalAssessmentPassed: true },
      },
      hasAssignment: true,
      assignmentPassed: false,
    });
    await takeFinalQuiz({ shouldPass: false, clickTileText: 'Unit 7 & 8', fromCompletedTab: true });
    const r8Flags = await evalJs(`(() => {
      const j = JSON.parse(localStorage.getItem('coped_pulse_journey_v1') || '{}');
      const rec = j['user:${EMAIL}']?.courses?.['web-20']?.moduleScores?.['${mLast}'];
      return { passed: rec?.passed, finalAssessmentPassed: rec?.finalAssessmentPassed };
    })()`);
    await evalJs(`(() => {
      const st = JSON.parse(localStorage.getItem('coped_pulse_assignments_v1') || '{}');
      st.submissions[0].status = 'graded'; st.submissions[0].score = 95; st.submissions[0].gradedAt = '2026-12-22T01:00:00Z';
      localStorage.setItem('coped_pulse_assignments_v1', JSON.stringify(st));
    })()`);
    await waitLoadAndReact();
    const r8 = await evalJs(`(() => {
      const s = JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2') || '{}');
      return (s.certificates || []).filter(c => c.courseId === 'web-20');
    })()`);
    record(
      'T08_PASSED_RETAKE_FAIL_ASG_PASS',
      r8Flags.passed === true && r8Flags.finalAssessmentPassed === true && r8.length === 1,
      `passed=${r8Flags.passed}, finalAssessmentPassed=${r8Flags.finalAssessmentPassed}, certs=${r8.length}`
    );

    // 9. Normal module has passed: true, Final Assessment not passed = no certificate
    const r9 = await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: {
        [mFirst]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true, finalAssessmentPassed: false },
        [mLast]: { status: 'failed', isPractice: false, hasQuiz: true, scorePct: 40, passed: false, finalAssessmentPassed: false },
      },
      hasAssignment: true,
      assignmentPassed: true,
    });
    record('T09_NORMAL_MOD_PASS_FA_FAIL', r9.length === 0, `certs=${r9.length}`);

    // 11–13: All modules completed earlier as Latihan, no certificate, course now has 5 questions
    const latihanScores = {
      [mFirst]: { status: 'completed', isPractice: true, hasQuiz: true, scorePct: null, passed: false, finalAssessmentPassed: false },
      [mMid]: { status: 'completed', isPractice: true, hasQuiz: true, scorePct: null, passed: false, finalAssessmentPassed: false },
      [mLast]: { status: 'completed', isPractice: true, hasQuiz: true, scorePct: null, passed: false, finalAssessmentPassed: false },
    };

    // 11. Reopen last completed module (m-31 / Unit 7 & 8) and pass = 1 certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20All, moduleScores: latihanScores, resumeModId: mLast, hasAssignment: false });
    const r11 = await takeFinalQuiz({ shouldPass: true, clickTileText: 'Unit 7 & 8', fromCompletedTab: true });
    const r11Flag = await evalJs(`(() => {
      const j = JSON.parse(localStorage.getItem('coped_pulse_journey_v1') || '{}');
      return j['user:${EMAIL}']?.courses?.['web-20']?.moduleScores?.['${mLast}']?.finalAssessmentPassed;
    })()`);
    record('T11_LATIHAN_REOPEN_LAST_PASS', r11.length === 1 && r11Flag === true, `flag=${r11Flag}, certs=${r11.length}`);

    // 12. Reopen different module (m-29 / Unit 3 & 4) that shows Final Assessment and pass = 1 certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20All, moduleScores: latihanScores, resumeModId: mFirst, hasAssignment: false });
    const r12 = await takeFinalQuiz({ shouldPass: true, clickTileText: 'Unit 3 & 4', fromCompletedTab: true });
    const r12Flag = await evalJs(`(() => {
      const j = JSON.parse(localStorage.getItem('coped_pulse_journey_v1') || '{}');
      return j['user:${EMAIL}']?.courses?.['web-20']?.moduleScores?.['${mFirst}']?.finalAssessmentPassed;
    })()`);
    record('T12_LATIHAN_REOPEN_OTHER_PASS', r12.length === 1 && r12Flag === true, `flag=${r12Flag}, certs=${r12.length}`);

    // 13. Reopen and fail = no certificate
    await seedAndBoot({ course: web20, completedNodeIds: web20All, moduleScores: latihanScores, resumeModId: mLast, hasAssignment: false });
    const r13 = await takeFinalQuiz({ shouldPass: false, clickTileText: 'Unit 7 & 8', fromCompletedTab: true });
    const r13Pct = await evalJs(`JSON.parse(localStorage.getItem('coped_pulse_journey_v1') || '{}')['user:${EMAIL}']?.courses?.['web-20']?.moduleScores?.['${mLast}']?.scorePct`);
    record('T13_LATIHAN_REOPEN_FAIL', r13.length === 0 && r13Pct === 0, `score=${r13Pct}, certs=${r13.length}`);

    // 14. Modules completed out of order, Final Assessment passed = 1 certificate
    await seedAndBoot({ course: web20, completedNodeIds: [mLast, ...web20All.filter((id) => id !== mLast && id !== mMid)], moduleScores: {}, resumeModId: null, hasAssignment: false });
    const r14 = await takeFinalQuiz({ shouldPass: true });
    const r14Flag = await evalJs(`(() => {
      const j = JSON.parse(localStorage.getItem('coped_pulse_journey_v1') || '{}');
      return j['user:${EMAIL}']?.courses?.['web-20']?.moduleScores?.['${mMid}']?.finalAssessmentPassed;
    })()`);
    record('T14_OUT_OF_ORDER_PASS', r14.length === 1 && r14Flag === true, `flag=${r14Flag}, certs=${r14.length}`);

    // 15. Old saved score without finalAssessmentPassed field, passed on host module, then assignment passed = 1 certificate
    const r15 = await seedAndBoot({
      course: web20,
      completedNodeIds: web20All,
      moduleScores: { [mLast]: { status: 'passed', isPractice: false, hasQuiz: true, scorePct: 100, passed: true } },
      hasAssignment: true,
      assignmentPassed: true,
    });
    record('T15_LEGACY_NO_FIELD_HOST_PASS', r15.length === 1, `certs=${r15.length}`);

    // 16. Signed-in learner finishes a module that is not the last one = the next module opens on its lesson, not its quiz,
    // and does not inherit the finished module's answers
    const web19 = COURSES.find((c) => c.id === 'web-19');
    const [unit1, unit2] = web19.syllabusModules;
    await seedAndBoot({ course: web19, completedNodeIds: [], moduleScores: {}, resumeModId: unit1.id, hasAssignment: false });
    const clickButton = async (matcher) => {
      await evalJs(`(() => { Array.from(document.querySelectorAll('article[role="button"], div[role="button"], button')).find(${matcher})?.click(); })()`);
      await new Promise((r) => setTimeout(r, 400));
    };
    await clickButton(`(el) => el.textContent.includes('Matematik Tahun 1 KSSR') && el.textContent.length < 240`);
    await clickButton(`(el) => /Continue|Sambung|Take quiz|Uji Minda|Start learning|Mula Belajar/i.test(el.textContent)`);
    await clickButton(`(el) => ['Uji', 'Quiz'].includes(el.textContent.trim())`);
    for (const q of unit1.quizzes) {
      await clickButton(`(el) => el.dataset.optionKey === '${q.correctKey}'`);
      await clickButton(`(el) => el.dataset.testid === 'lesson-primary-cta'`);
    }
    await clickButton(`(el) => el.dataset.testid === 'lesson-primary-cta'`);
    const r16 = await evalJs(`(() => {
      const done = JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2')).completedNodeIds['web-19'] || [];
      const { moduleId: at, quizDraftByModule } = JSON.parse(localStorage.getItem('coped_pulse_journey_v1'))['user:${EMAIL}'].courses['web-19'];
      return { done, at, drafts: Object.keys(quizDraftByModule), titleShown: document.body.innerText.includes(${JSON.stringify(unit2.title)}), onQuiz: Boolean(document.querySelector('[data-option-key]')) };
    })()`);
    record('T16_NEXT_MODULE_OPENS', r16.done.includes(unit1.id) && r16.at === unit2.id && r16.titleShown && !r16.onQuiz && r16.drafts.length === 0, JSON.stringify(r16));

    // 17. Last module passed while an old required assignment is pending = 1 certificate
    await seedAndBoot({ course: web23, completedNodeIds: web23All.slice(0, -1), moduleScores: {}, hasAssignment: true, assignmentPassed: false });
    const r17 = await takeFinalQuiz({ course: web23, shouldPass: true });
    record('T17_LAST_MODULE_ASG_PENDING', r17.length === 1, `certs=${r17.length}`);

    // 19. The same in Tahun 1-3, which has no Assignments tab
    await seedAndBoot({ course: web20, completedNodeIds: web20Prior, moduleScores: {}, hasAssignment: true, assignmentPassed: false });
    const r19 = await takeFinalQuiz({ shouldPass: true });
    record('T19_KIDS_ASG_NEVER_BLOCKS', r19.length === 1, `certs=${r19.length}`);

    // 20-21. Vibe Coding: its 2-question final is too short to run, so its 5-question module quizzes decide.
    // No certificate while the course is coming soon; the same course once it is open gives one.
    const web25 = COURSES.find((c) => c.id === 'web-25');
    const web25Open = { ...web25, id: 'test-web25-open' };
    const quizzes = Object.fromEntries(web25.syllabusModules.map((m) => [m.id, m.quizzes]));
    const passed = { status: 'passed', scorePct: 100, passed: true, finalAssessmentPassed: false };
    for (const [id, course, expected] of [['T20_SHORT_FINAL_MODULES_PASSED', web25Open, 1], ['T21_COMING_SOON_NO_CERT', web25, 0]]) {
      const ids = course.nodes.map((n) => n.id);
      const last = ids.at(-1);
      await seedAndBoot({
        course,
        completedNodeIds: ids.slice(0, -1),
        moduleScores: Object.fromEntries(ids.slice(0, -1).map((moduleId) => [moduleId, passed])),
        extraCourses: course === web25 ? [] : [course],
      });
      const certs = await takeFinalQuiz({ course, questions: quizzes[last], shouldPass: true });
      const finished = await evalJs(`JSON.parse(localStorage.getItem('coped_pulse_learner_state_v2')).completedNodeIds['${course.id}'].includes('${last}')`);
      record(id, finished && certs.length === expected, `finished=${finished}, certs=${certs.length}`);
    }

    // 18. A saved streak only shows when there is real activity behind it
    const shownStreak = async (hasActivity) => {
      await evalJs(`(() => {
        const key = 'coped_pulse_learner_state_v2';
        const s = { ...JSON.parse(localStorage.getItem(key)), streak: 5, lastActivityDate: '2026-12-22' };
        if (!${hasActivity}) delete s.lastActivityDate;
        localStorage.setItem(key, JSON.stringify(s));
      })()`);
      await waitLoadAndReact();
      await clickButton(`(el) => ['Profile', 'Profil'].includes(el.textContent.trim())`);
      return evalJs(`document.body.innerText.match(/(\\d+) (Days?|Hari)/)?.[1]`);
    };
    const r18 = [await shownStreak(false), await shownStreak(true)];
    record('T18_STREAK_NEEDS_ACTIVITY', r18[0] === '0' && r18[1] === '5', JSON.stringify(r18));

    const failed = results.filter((r) => !r.pass);
    console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} PASSED`);
    if (failed.length > 0) process.exitCode = 1;
  } finally {
    if (ws) ws.close();
    chrome.kill('SIGKILL');
    server.close();
    await new Promise((r) => setTimeout(r, 250));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // ignore temp dir cleanup race
    }
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
