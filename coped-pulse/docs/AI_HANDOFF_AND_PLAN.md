# CoPED-PULSE — AI Handoff, Current Status & Remaining Plan

> **For any AI assistant or teammate picking up this repo:** Read this file first, together with [`GLOSSARY.md`](../GLOSSARY.md) and [`docs/agents/issue-tracker.md`](./agents/issue-tracker.md). It captures everything already completed, the exact file layout, build/verify commands, and what remains before the RMC & UMIT demo.

---

## 1. Current Status Snapshot (as of 2026-12-22)

- **Active Branch:** `chore/share-claude-tooling` (note: `.git` lives one directory above `coped-pulse/`, at `../.git`).
- **Issue Tracker:** GitHub repo `sabba-san/CoPED-PULSE` (parent spec: **#4** `Spec: CoPED-PULSE Demo & Pilot MVP (Web + Android)`).
- **Strict MVP Catalog Lock (8 Courses Only):**
  1. **CAPM® Exam Preparation** (`web-16`) — RM 199 with Sandbox Checkout, 4 clean placeholder Modules aligned to the 4 official PMI CAPM® exam domains.
  2. **Vibe Coding: Build Apps Faster with AI** (`web-25`) — Free, 4 clean placeholder Modules.
  3–8. **6 Free Public Math Courses** (`web-19`–`web-21` KSSR Tahun 1–3; `web-22`–`web-24` KSSM Tingkatan 1, 4 & Add Math 4).

### Completed Work (Android + Docs + Reorganization)
| Ticket / Commit | Status | Summary |
| --- | --- | --- |
| **#8** (`8e22271`) | **Closed** | Locked Android offline catalog (`android/web/src/data/webCourses.json`, `curriculum.js`, stores, tabs) to the exact 8 MVP Courses. Bumped `localStorage` course store to `coped_pulse_courses_v3`. |
| **#9** (`3225608`) | **Closed** | Verified production Android bundle (`DEMO_MODE === false`, `coped2026` stripped) end-to-end (`Register → Catalog → Free Math + CAPM® Sandbox Checkout → Lesson Player → Final Quiz 100% → Certificate`) and verified on a real Android phone. |
| **Repo Cleanup** (`ee5db99`, `41b6ede`) | **Done** | Consolidated APKs into `android/releases/` (`CoPED-PULSE-latest.apk` + `archive/`), grouped docs under `docs/` (`design/`, `proposal/`, `testing/`, `archive/`), added `coped-pulse.code-workspace`. |
| **#12** (`1f8c808`, `23c138a`) | **Built, ready to close after phone QA** | Added interactive **Pulse & Owie** Fun School Theme (`.theme-kids` in `android/web`) for **all 6 School Math Courses (KSSR Primary + KSSM High School)** — tap-to-talk + bounce, offline Read Aloud (`speechSynthesis`), live Lab/Quiz reactions, 3-badge `Lencana Anda` shelf, tiered `Tahukah Anda? / Quick Math Hack` cards, and fixed LessonPlayer's top progress bar so it turns **100% green ONLY after passing the quiz**. Rebuilt signed APK **`v2.9.2` (`versionCode 40`)**. Created Web handoff spec for `dinosdilia`: [`docs/design/KIDS_THEME_WEB_HANDOFF.md`](./design/KIDS_THEME_WEB_HANDOFF.md). |
| **#13** (`1f8c808`, `23c138a`) | **Built, ready to close after review** | Created Bilingual (BM + EN) step-by-step Pilot Testing Guide & Feedback Form ([`docs/testing/PILOT_TESTING_FORM_MVP.md`](./testing/PILOT_TESTING_FORM_MVP.md)) and 1-click Google Form Apps Script ([`docs/testing/create_pilot_mvp_gform.gs`](./testing/create_pilot_mvp_gform.gs)). |
| **v2.9.6 Group 1 (Steps 1–2)** | **Done & Verified (`412×915`)** | Added `src/config/learningConfig.js` (`PASS_MARK = 80`, `MIN_SCORED_QUESTIONS = 5`, `getCourseLevel` `'kids'|'teen'|'professional'`), `src/data/journeyStore.js` (per-user & guest progress persistence + non-destructive furthest-progress guest merge that clears guest data), `LaunchOnboardingScreen.jsx` (`Untuk kerja/universiti` vs `Untuk sekolah` + `Tahun 1–3` / `Tingkatan 1/4` / `Add Math`), Parent/Guardian Email prompt for `Tahun 1–3` in `WelcomeLoginScreen.jsx`, Track/Level switcher in `SettingsModal.jsx`, `"Sambung belajar"` resume card & track-synced tabs in `DiscoverTab.jsx`, and surgical removal of known seeded reviews/Q&A/certs by ID only. |
| **v2.9.6 Group 2 (Steps 3–4)** | **Done & Verified (`412×915`)** | Implemented Concept 2 School Course Details layout (`KidsConceptCourseHome` for `level="kids"` & `level="teen"`): animated Pulse & Owie banner + speech bubble (user-theme coloured), 2-column topic tiles (current unfinished + next 3 + `"Lihat semua topik"`), `"Tahukah Anda?"` tip strip, **Badges only (no Gear)**, `"Maklumat kursus"` BottomSheet (Q&A & Forum hidden for `kids`), and 2 bottom pills (`Mula Belajar`, `Uji Minda`). Implemented 1-tap free enroll → Module 1, and CAPM® RM 199 Demo Checkout with prefilled `readOnly` sample card (`PELAJAR DEMO / 4242... / 12/30 / 123`), `"Demo: tiada bayaran sebenar"`, Cancel + discrete `"Simulasi Gagal"` menu, 2s processing → `"RESIT DEMO"` → `"Mula Module 1"`, and no real bank logos / no scannable QR. |
| **v2.9.6 Group 2.5 (Official SVG Mascots)** | **Done & Verified (Light & Dark)** | Built exact multi-scale `<PulseMascot />` (`viewBox="0 0 424 520"`, `#465A8F` outlines, `#74F3D2` mint heartbeat eyes & chest pulse, exact pivot animations) and `<OwieMascot />` (`viewBox="0 0 300 380"`, `#5B3420` outlines, tilted mortarboard cap + `#F5B82E` tassel, amber eyes with 2 highlights, waving left wing) in `PulseOwieAvatar.jsx`; archived official spec sheet to `docs/design/concepts/pulse_owie_official_spec.jpg`. |
| **v2.9.6 Group 3 (Steps 5–6)** | **Done & Built** | Implemented 3-stage Kids LessonPlayer (`Belajar → Main → Uji`, hiding Notes, Paper-Scan, Q&A & Forum) vs 4-stage Pro/Teen (`Concept → Lab → Notes → Quiz`), `0%`-start progress formula (`completedStages / totalStages`), `PASS_MARK = 80` & `MIN_SCORED_QUESTIONS = 5` (`< 5` labelled `Latihan` with no score/star/pass badge), strict authored `conceptHint` only (never derived) + per-option `explanation` display, School wrong-only retry (`score = correctAfterRetry / totalQuestions`) vs Pro full retry with no answer removal, first-try 100% Extra Star rule, exact mid-quiz persistence across Back/reopen, and drafted missing content in [`docs/content-review/DRAFT_QUIZ_CONTENT_REVIEW.md`](./content-review/DRAFT_QUIZ_CONTENT_REVIEW.md) as `DRAFT`. |
| **v2.9.6 Group 4 (Step 7, States & Tests A–F)** | **Done & Verified (`412×915`) · APK Held Pending Content Approval & Phone Force-Close E** | Added `ScreenStates.jsx` (`OfflineBanner` + `ScreenErrorBoundary`), enforced `>= 5`-question certificate gate (`courseMeetsCertificateQuizRequirement`), relabelled device IDs to `"ID Sijil"` (removed `"verified"` claims), enforced `"Sijil Tamat Kursus"` for all new & existing School certificates, and ran live `412×915` Chrome E2E suite for Journeys A–F. **Next before APK `v2.9.6` release:** (1) product owner approval of `docs/content-review/DRAFT_QUIZ_CONTENT_REVIEW.md` (to bring Vibe Coding & CAPM® Final Assessments to 5+ questions and add hints/explanations), (2) real Android phone/emulator force-close check for Journey E. |

---

## 2. Remaining Work (What To Do Next)

### Phase 1 — Web Track (Startable Immediately)
1. **Issue #5 — `[Web] Clean MVP Seeder, Pending Migrations & Safe DB Cleanup Command`**
   - Run/verify pending Laravel migrations, build a repeatable MVP seeder + idempotent Artisan cleanup command so Web exposes the exact same **8 locked MVP Courses** and **3 clean role accounts** (Coordinator, Instructor, Learner) with zero dummy data or broken FK integrity.
2. **Issue #6 — `[Web] Fix Hidden-Module Certificate Unlock & Verify Math + CAPM Flows`**
   - Align Web Course completion eligibility with **visible Modules only** so hidden Modules never block the Final Assessment or Certificate unlock. Add PHPUnit regression tests and verify Free Math + CAPM® Sandbox Checkout flows live.
3. **Issue #7 — `[Web] UUMIT Production Deployment Readiness (PostgreSQL 17 & Proxy HTTPS)`**
   - Configure reverse-proxy trust for HTTPS behind Nginx SSL termination, provide PostgreSQL 17 `.env` production template, and write concise UUMIT handoff checklist (`Ticket#2026121344000591`).
4. **Web Kids Theme Mirroring (for `dinosdilia`):**
   - Apply [`docs/design/KIDS_THEME_WEB_HANDOFF.md`](./design/KIDS_THEME_WEB_HANDOFF.md) (Pulse & Owie + `.theme-kids` tokens + Quiz green-line rule) to Laravel Web (`resources/css/app.css` and `resources/js/Pages/design_v1/Learner/Course/`).

### Phase 2 — Pre-Demo Sprint (After Real CAPM® Content Arrives)
5. **Issue #10 — `[Web + Android] Populate Real CAPM® Content & Practice Question Bank`**
   - Upload real PMI CAPM® slides, notes, and question bank into the 4 clean CAPM® Modules on Web and sync into `android/web/src/data/webCourses.json`, then rebuild APK.
6. **Issue #11 — `[QA + Docs] Pre-Demo E2E QA & Bilingual End-User Guides (BM + BI)`**
   - Run full E2E QA across Web + Android, capture screenshots, produce BM & EN user guides, and observe a 24-hour code freeze before the RMC/UMIT demo.

---

## 3. Key Paths & Build/Verification Commands

### Directory Map
- `app/`, `routes/`, `resources/js/Pages/design_v1/`, `database/`, `tests/` — **Laravel Web Application**
- `android/web/` — **Android WebView React SPA** (builds into `android/app/src/main/assets/`)
- `android/app/` — **Android Gradle wrapper** (`versionCode 40`, `versionName "2.9.2"`)
- `android/releases/CoPED-PULSE-latest.apk` — **Latest signed release APK** (gitignored; archived builds in `android/releases/archive/`)
- `docs/design/` — Design standards, `KIDS_THEME_WEB_HANDOFF.md`, `concepts/` (mascot art & `pulse_owie_avatar.jpg`), `stitch/`
- `docs/testing/` — Pilot testing forms (`PILOT_TESTING_FORM_MVP.md`, `create_pilot_mvp_gform.gs`)
- `docs/agents/` — `domain.md`, `issue-tracker.md`, `triage-labels.md`

### Essential Commands (run from `coped-pulse/`)
```bash
# 1. Build Android production WebView bundle (strips demo accounts)
npm --prefix android/web run build

# 2. Build signed Android release APK & publish to android/releases/
cd android && JAVA_HOME=/home/abbas/jdk17 ANDROID_HOME=/home/abbas/Android/Sdk ./gradlew assembleRelease
cp android/app/build/outputs/apk/release/app-release.apk android/releases/CoPED-PULSE-latest.apk

# 3. Run Laravel PHPUnit tests
php artisan test --compact
# Note: 2 image-upload tests require PHP GD extension if not installed locally.

# 4. Run live headless Chrome verification (.claude/skills/verify)
bash .claude/skills/verify/scripts/launch.sh
# Drive via: node .claude/skills/verify/scripts/drive.mjs ...
bash .claude/skills/verify/scripts/cleanup.sh

# 5. Git & GitHub CLI (.git lives one level up in ../)
git -C .. status -s coped-pulse/
gh issue list -R sabba-san/CoPED-PULSE --state open
```

---

## 4. Guardrails for Any Future AI Session

- **Do NOT add new Courses** beyond the 8 locked MVP Courses (CAPM®, Vibe Coding, 6 Free Math).
- **Do NOT build** iOS, live payment gateways, or live Android↔Laravel API sync before the demo (all deferred to Post-Demo).
- **Keep the general UI clean & executive (UUM Royal Navy)** — apply `.theme-kids` + **Pulse & Owie** strictly inside the 6 School Math Courses (`audience === 'school'`).
- **Use project Glossary vocabulary** (`Course`, `Module`, `Lesson`, `Enrollment`, `Sandbox Checkout`) from [`GLOSSARY.md`](../GLOSSARY.md).
- **Always verify in the running app** (not just "it compiles") before declaring done.
