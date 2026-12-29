# CoPED-PULSE — AI Handoff, Current Status & Remaining Plan

> **For any AI assistant or teammate picking up this repo:** Read this file first, together with [`GLOSSARY.md`](../GLOSSARY.md) and [`docs/agents/issue-tracker.md`](./agents/issue-tracker.md).

---

## START HERE

- **Date:** 2026-12-22
- **Current branch:** `release/v2.9.6` (branched from `chore/share-claude-tooling`; `.git` lives one directory above `coped-pulse/`, at `../.git`)
- **Latest commit:** Run `git -C .. log -1` (do not rely on a hardcoded hash in this doc)
- **Uncommitted files left intentionally in working tree:**
  - Modified: `coped-pulse.code-workspace`
  - Untracked: `docs/ANDROID_WEB_SYNC_PLAN.md`, `docs/coped_pulse_mvp_task_brief.md`
  - *(Outside `coped-pulse/` at repo root `..`: legacy deleted `vendor/` files from an earlier repo layout.)*
- **Current state:**
  - All `v2.9.6` Android learner-journey groups (1, 2, 2.5 Nano Banana mascots, 3, 4), the certificate-gating fix (`e0541c5`), and the 15-case certificate test suite live on `release/v2.9.6`.
  - No `v2.9.6` APK or git tag exists yet (`android/releases/CoPED-PULSE-latest.apk` is still `v2.9.4` / `copedpulse42.apk`; external deployment status is **UNVERIFIED**).
  - Quiz content drafts (`web-25` Q1–Q5, `web-16` Q1–Q5 in BM, School format samples) are in [`docs/content-review/DRAFT_QUIZ_CONTENT_REVIEW.md`](./content-review/DRAFT_QUIZ_CONTENT_REVIEW.md) awaiting sign-off.
  - `web-16` (3 Qs) and `web-25` (2 Qs) Final Assessments currently run as unscored `Latihan` and withhold certificates until approved content brings them to 5+ questions.

### Next Steps (In Order)
1. **Content approval (split):**
   - **1a. `BLOCKED` (waiting for Product Owner — blocks `v2.9.6`)** — Review and approve `web-25` and `web-16` drafts in [`docs/content-review/DRAFT_QUIZ_CONTENT_REVIEW.md`](./content-review/DRAFT_QUIZ_CONTENT_REVIEW.md), including all 4 items in *Decisions for Product Owner*.
   - **1b. `BLOCKED` (waiting for School subject teachers — does NOT block `v2.9.6`)** — Subject-teacher content reviews for School courses (`web-19`–`web-24`) go into a later release.
2. **`READY` (test build on real Android phone)** — Run the **Journey E** force-close test on a real Android phone using a test build (and upgrade check **Journey F** over `v2.9.4`). **Must be repeated on the final `v2.9.6` APK.**
3. **`BLOCKED` (waiting for Step 1a)** — Merge approved `web-25` and `web-16` questions, `conceptHint`s, and per-option explanations into `android/web/src/data/webCourses.json`, keeping each explanation attached to its option, add an in-app notice for learners who finished all modules without a certificate, and re-verify Journey D (`web-25` certificate issuance).
4. **`READY` (blocks `v2.9.6`)** — Keep certificates earned before `v2.9.6` exactly as they are (owner decision, 2026-12-29). Today `ProfileTab.jsx` redraws them with the new Malay headings and labels. Certificates from `v2.9.4` and earlier must keep their old text, and those from `v2.9.5` must keep their saved `heading` and `footerLabel`. Prove it with an upgrade test that compares the downloaded image before and after.
5. **`BLOCKED` (waiting for Steps 1a, 2, 3, 4)** — `android/app/build.gradle` is set to `versionCode 44` / `versionName "2.9.6"` (43 is taken by the 2.9.5 hotfix). Build the signed release APK, repeat Journey E on the final APK, publish to `android/releases/CoPED-PULSE-latest.apk`, and archive `copedpulse44.apk`.

### Essential Commands (run from `coped-pulse/`)
```bash
# 1. Build Android production WebView bundle (outputs to android/app/src/main/assets/)
npm --prefix android/web run build

# 2. Run the 15-case certificate-gating E2E test suite (against built assets)
node android/web/tests/certificate-gating.test.mjs

# 3. Build signed Android release APK & publish to android/releases/ (both commands run from coped-pulse/)
(cd android && JAVA_HOME=/home/abbas/jdk17 ANDROID_HOME=/home/abbas/Android/Sdk ./gradlew assembleRelease)
cp android/app/build/outputs/apk/release/app-release.apk android/releases/CoPED-PULSE-latest.apk

# 4. Run Laravel PHPUnit tests (backend web app)
php artisan test --compact

# 5. Check latest commit & git status (.git lives one level up in ../)
git -C .. log -1
git -C .. status -s coped-pulse/
```
- **Certificate test suite location:** [`android/web/tests/certificate-gating.test.mjs`](../android/web/tests/certificate-gating.test.mjs) (uses a synthetic `< 5`-question fixture for T01, independent of live `web-25` data)
- **Release signing configuration:** `android/app/build.gradle` expects a gitignored `android/keystore.properties` file defining `storeFile`, `storePassword`, `keyAlias`, and `keyPassword`, with the keystore file placed at the `storeFile` path relative to `android/`.

---

## Certificate Gating Fix (`e0541c5`)

- Both certificate-issuing paths in [`android/web/src/App.jsx`](../android/web/src/App.jsx) (the assignment-grading `useEffect` — **bug fixed in `e0541c5`** — and `handleCompleteNode`) now call the single shared `canIssueCourseCertificate(...)` function.
- **Rule:** all modules done, Final Assessment has at least 5 questions (`MIN_SCORED_QUESTIONS = 5`) and was passed, required assignments passed (or none exist), and no existing certificate for that course.
- `finalAssessmentPassed` (`true`/`false`) is persisted in `moduleScores` ([`android/web/src/data/journeyStore.js`](../android/web/src/data/journeyStore.js), written from [`android/web/src/screens/LessonPlayer.jsx`](../android/web/src/screens/LessonPlayer.jsx)) and stays `true` once earned (including across failed retakes and `mergeGuestIntoUserJourney`).
- After all modules in a course are done, reopening **any** module shows the Final Assessment (`willCompleteCourse` is `true` for every module in `LessonPlayer.jsx`).
- **Known edge case & `copedpulse42.apk` check:** A legacy score saved before `finalAssessmentPassed` existed (no `finalAssessmentPassed` property) uses the host-module fallback, so it can lose its pass if the learner retakes and fails or if guest data is merged. Checked `android/releases/archive/copedpulse42.apk` (`v2.9.4`): it does **not** contain `coped_pulse_journey_v1`, so this edge case does **not** apply to `copedpulse42.apk`.

---

## Quiz Content Status

- **`web-25` (Vibe Coding) and `web-16` (CAPM®) drafts:** Waiting for Product Owner approval in [`docs/content-review/DRAFT_QUIZ_CONTENT_REVIEW.md`](./content-review/DRAFT_QUIZ_CONTENT_REVIEW.md), including the 4 open items in *Decisions for Product Owner*.
- **School courses (`web-19`–`web-24`):** Only the `conceptHint` and per-option explanation format is ready for approval; subject teachers must review the full content of each course (one checkbox per course in the draft).
- **After approval:** Add the approved content to `android/web/src/data/webCourses.json`, keep each explanation attached to its option object, and add an in-app notice for learners who already finished all modules without a certificate.

---

## Remaining Release Checks

- **Journey E (real device):** Force-close the app mid-quiz on a real Android phone (headless Chrome reload passed, but does not prove Android OS process death).
- **Release build version:** `android/app/build.gradle` is `versionCode 44` / `versionName "2.9.6"`. `versionCode 43` belongs to the 2.9.5 hotfix, so every other build must use 44 or higher.
- **Release hold:** APK `v2.9.6` (`versionCode 44`) stays on hold until the quiz content is approved, old certificates download unchanged (Step 4), and the real-device Journey E check passes.

---

## DO NOT

- **Do not** add draft content to `webCourses.json` before Product Owner approval.
- **Do not** tick approval checkboxes on anyone's behalf.
- **Do not** revoke existing certificates.
- **Do not** issue certificates outside `canIssueCourseCertificate`.

---

## Reference: Locked MVP Scope, Completed Commits & Web Backlog

- **Locked MVP Catalog (8 Courses Only):** CAPM® (`web-16`, RM 199 Sandbox Checkout), Vibe Coding (`web-25`, Free), and 6 Free Math Courses (`web-19`–`web-21` KSSR Tahun 1–3; `web-22`–`web-24` KSSM Tingkatan 1, 4 & Add Math 4). Do not add courses beyond these 8, and do not build iOS, live payment gateways, or live Android↔Laravel sync before the demo.
- **Key Commits on `release/v2.9.6`:**
  - `#8` (`8e22271`), `#9` (`3225608`), Repo Cleanup (`ee5db99`, `41b6ede`), `#12`/`#13` (`1f8c808`, `23c138a`) — Catalog lock, production bundle QA, Pulse & Owie school theme, pilot form ([`docs/testing/PILOT_TESTING_FORM_MVP.md`](./testing/PILOT_TESTING_FORM_MVP.md)), and Web handoff ([`docs/design/KIDS_THEME_WEB_HANDOFF.md`](./design/KIDS_THEME_WEB_HANDOFF.md)).
  - `v2.9.6` Groups 1–4 + Nano Banana Mascots + Cert Fix: `543b295`, `0bc1f3e`, `3af0e7f`, `643e593`, `ff1bab5`, `7678c2a`, `e0541c5`.
- **Web Track Backlog (separate from Android `v2.9.6`):** Issues `#5` (MVP seeder/cleanup), `#6` (hidden-module certificate unlock), `#7` (UUMIT PostgreSQL 17 & HTTPS proxy readiness), `#10` (real CAPM® content sync), `#11` (pre-demo E2E QA & guides), and Web Kids Theme mirroring (`dinosdilia`). See [`docs/agents/issue-tracker.md`](./agents/issue-tracker.md).
- **Key Paths:** Laravel Web (`app/`, `routes/`, `resources/js/Pages/design_v1/`, `tests/`), Android SPA (`android/web/`), Gradle shell (`android/app/`, currently `versionCode 44` / `versionName "2.9.6"`), Releases (`android/releases/CoPED-PULSE-latest.apk` + `archive/`).
