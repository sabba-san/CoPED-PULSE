---
name: verify
description: Launch and drive CoPED PULSE the way a user does, with isolated headless Chrome, and save screenshots, logs and data as proof. Two surfaces. (1) The Android app UI, the Vite + React SPA in android/web that the APK's WebView loads, at phone size with demo accounts. (2) The Laravel + Inertia website, on a throwaway seeded SQLite database with a Vite dev server. Use it to prove a change under android/web/src, resources/js, app/ or routes/ works in the real app before telling the user it is done. It goes alongside `php artisan test`, not instead of it.
---

# Verify CoPED PULSE

There are two surfaces, and each has its own launch script. Both share the same driver, doctor, cleanup and evidence folder, and only one run can exist at a time (`.verify-run/state`).

| Surface | Launch | What it is |
|---|---|---|
| Android app UI | `$S/launch.sh` | `android/web` SPA, demo mode, 412×915 phone viewport |
| Website | `$S/launch-web.sh` | Laravel + Inertia site, throwaway DB, 1280×800 viewport |

The website section is further down. Everything below up to it is about the app surface.

## App surface (Android app UI)

The APK is a thin Java WebView (`android/app/.../MainActivity.java`) around the SPA in `android/web`. Everything except the native bridge (`window.CopedNative`: PDF/study-guide saving, Google sign-in, system dark mode) runs unchanged in Chrome, so drive it there.

All app data lives in the browser's localStorage (keys `coped_pulse_*`); there is no backend call except Google sign-in. Each run uses its own Chrome profile, so it starts as a fresh device and never touches the user's browser or phone.

All paths are relative to the repo root. Scripts: `S=.claude/skills/verify/scripts`. Feature journeys: `features/` for the app, `features/web/` for the website.

## Launch

```bash
$S/launch.sh
```

- Picks two free ports, then starts both processes:
  - `VITE_DEMO_MODE=true npx vite` in `android/web` (it installs `node_modules` first if they're missing);
  - headless Chrome with a temporary `--user-data-dir`.
- Writes `.verify-run/state` with these values: `APP_URL`, `VITE_PID`, `CHROME_PID`, `CDP_PORT`, `PROFILE_DIR`, `EVIDENCE_DIR`.
- **Ready** when it prints `READY app=… cdp=… evidence=…`. At that point the app's HTML is served and CDP answers. The app itself is usable after `drive.mjs goto /`, once `[aria-label="Primary Navigation"]` exists.
- **One run at a time.** It refuses to start if `.verify-run/state` exists. Run cleanup first, but never against a run someone else is still using.
- **Demo mode is required.** Without `VITE_DEMO_MODE=true`, there are no demo accounts, and sign-in needs Google or a self-registered account.

## Doctor

```bash
$S/doctor.sh
```

A read-only check that prints `ok`/`FAIL` for each item:
- both pids are alive;
- the port serves "CoPED PULSE";
- Vite was started with `VITE_DEMO_MODE=true`;
- CDP answers;
- the evidence dir exists.

Run it first whenever anything looks off.

## Drive

```bash
D="node $S/drive.mjs"
$D goto /                                   # open the app
$D click-text '/^(Profile|Profil)$/'        # bottom tab; EN|BM because language persists per profile
$D click '[data-demo-account="t1"]'         # CSS selector, real mouse events at the element centre
$D type '#login-email' 'someone@example.com'
$D upload 'input[type=file]' /abs/path/file.pdf   # what the file picker would return
$D wait '[data-testid="assignment-card"]' 10000
$D wait-text '/Below pass mark|Di bawah markah lulus/'
$D wait-js "JSON.parse(localStorage.coped_pulse_session_v2||'{}').authenticated"
$D text '[data-testid="grading-panel"]'
$D eval 'location.href'
$D shot 01-name            # → $EVIDENCE_DIR/01-name.png
$D storage 02-name         # → $EVIDENCE_DIR/02-name.json (all localStorage)
$D reset                   # clear cookies + storage, tab to about:blank = brand-new device; then goto
```

How the driver behaves:
- **One command per call.** Each call exits 0 or 1 and appends a line to `$EVIDENCE_DIR/steps.jsonl`.
- **Viewport:** 412×915 at device scale factor 2, mobile.
- **Click and typing use real input events.** `click-text` matches the smallest visible button, link, tab, radio, summary or label whose text (or `aria-label`) matches. Wrap a regex in `/…/`; plain text matches case-insensitively.
- **Clicks only go where a user could click.** `click` and `click-text` skip matches covered by a sheet or modal (checked with `elementFromPoint`), and they keep waiting while the target's centre is still off-screen, for example in a list that is mid-animation.

### Selectors, most stable first
1. `data-testid` / `data-action` / `data-demo-account`.
   - Examples: `data-action="submit-assignment"`, `retry-assignment`, `save-grade`, `grade-course`, `grade-assignment`, `reopen-submission`, `export-grades`.
   - List them all: `grep -rhoE 'data-(testid|action)="[^"]+"' android/web/src | sort -u`
2. Ids on form fields: `#login-email`, `#login-password`, `#asg-max`, `#asg-pass`, `#asg-due`, `score-<submissionId>`, `feedback-<submissionId>`.
3. `aria-label` and visible text, matched as `/English|Malay/`. Look up the labels in `android/web/src/i18n/translations.js`: English starts around line 1, Malay around line 1000.

### Demo accounts
Defined in `android/web/src/data/demoAccounts.js`; the password is `coped2026`.

| `data-demo-account` | Who | Role |
|---|---|---|
| `t1` | Ahmad Abbas | learner (KSSM Form 1) |
| `t4` | Aisyah Nur | learner (KSSM Form 4) |
| `ai` | Nadia Rahman | learner (Generative AI) |
| `capm` | Faizal Rosli | learner (CAPM) |
| `instructor` | Irdina Athielia | instructor |

**Sign in:** go to the Profile tab, then "Sign in or create account", then "Demo Quick Access", then `[data-demo-account=…]`. See `features/sign-in.md`.

**Switching user** on the same device: run `$D click-text '/^(Profile|Profil)$/'` (the avatar button only exists on the Profile tab), then `$D click '[aria-label="Account Settings"], [aria-label="Tetapan Akaun"]'` (the avatar at the top right), then `$D click-text '/^(Sign out|Log keluar)$/'`, then sign in again. `coped_pulse_session_v2` is removed, while courses, submissions and other data stay because it is the same localStorage. This is how one run does a learner→instructor→learner hand-off (proven 2026-12-19, and again 2026-12-20 across five switches).

**Coming soon:** `web-25` (Vibe Coding) has no enrolment (`isComingSoon` in `android/web/src/config/learningConfig.js`), and visitors cannot open its modules until the lessons are approved (see `trial-coming-soon` in `features/lesson-player.md`). `web-16` (CAPM) is open at RM 199, so use it to see checkout: guest (first launch: `/^Work or university/` → `/^Continue$/` → `/^Skip for now$/` → `/^Explore as guest$/`) → `/^View Course$/` → `/^Enroll Now$/` → sign in as `t4` → `/^Pay & Enroll/` → `/^Pay RM 199$/`. Proof: `web-16` is in `coped_pulse_learner_state_v2.enrolledIds`. Proven 2026-12-24 in `.verify-evidence/20261224-123159/` (o01 to o10). No course page shows accreditation text, including a new instructor-made course (UUM Senate & MQA is not confirmed). Proven on 2026-12-29 in `.verify-evidence/20261229-110948/` (i-current-page).

**Course ownership:** the demo instructor owns `web-14`…`web-21`. Her courses have the learners `ai` (`web-18`) and `capm` (`web-16`); `t1` (`web-22`) and `t4` (`web-23`) are in courses she doesn't own. Use `ai` for any instructor↔learner journey.

### What can't be driven here
These need the APK on a device:
- `window.CopedNative`: certificate PDF save, study-guide save, Google sign-in, following the system dark theme, the Android back button.

Checked by hand on a real phone on 2026-12-24 with test APK v7 (demo build of `aebc1d4`): certificate PDF save, the back button, and Google sign-in opening its sheet. Offline CAPM lessons and quizzes work too. Not checked there: study-guide save and following the system dark theme.

When a phone is connected (`~/Android/Sdk/platform-tools/adb devices`):
- build the APK as described in the project notes;
- install it with `adb install -r android/CoPED-PULSE-audit-test.apk`;
- capture proof with `adb exec-out screencap -p > $EVIDENCE_DIR/device.png`.

Otherwise, say that it is unproven.

## Evidence

- **Where:** `.verify-evidence/<timestamp>/`, which is gitignored and survives cleanup. It holds the screenshots, the `steps.jsonl` log and localStorage dumps.
- **Use the real user path:** tabs, buttons, forms. Never call store functions through `eval`, and never seed localStorage by hand to skip a step. `eval`, `storage` and `wait-js` are for reading state only.
- **Capture the action and the result:** a screenshot before and after the key step, plus a storage dump that shows the side effect. For example:
  - a submission in `coped_pulse_assignments_v1`;
  - the session in `coped_pulse_session_v2`.
- **A toast alone is not proof.** Reopen the view, or reload with `$D goto /`, and confirm the state persisted.

## Cleanup

```bash
$S/cleanup.sh
```

- Kills only the process groups recorded in `.verify-run/state`, never by name.
- Deletes the temporary Chrome profile and `.verify-run/`.
- Keeps `.verify-evidence/`.
- Run it after every attempt, including failed ones.

## Helpers

| Script | Does |
|---|---|
| `scripts/launch.sh` | Starts Vite in demo mode plus headless Chrome, and writes the state file. |
| `scripts/doctor.sh` | Read-only health check. |
| `scripts/drive.mjs` | Driver over CDP with no dependencies (Node ≥ 22 built-in WebSocket). The commands are listed in its header. |
| `scripts/cleanup.sh` | Stops what launch started and keeps the evidence. |

| `scripts/launch-web.sh` | Starts the website: throwaway DB, `php -S`, Vite, Chrome. |
| `scripts/db.sh "<sql>"` | Read-only SQL against the website run's DB, printed as JSON. |

Feature journeys: `features/README.md` (app) and `features/web/README.md` (website).

## Website surface (Laravel + Inertia)

### Launch

```bash
$S/launch-web.sh     # prints READY site=… vite=… cdp=… db=… evidence=…   (about 15 s; up to 90 s on a cold Vite cache)
```

What it does, and why:
- **Throwaway database.** Creates a new SQLite file in a temp dir and runs `php artisan migrate --seed` on it. The run's env vars (`DB_DATABASE`, `APP_URL`, `SESSION_DRIVER=database`, `QUEUE_CONNECTION=sync`, `MAIL_MAILER=log`) override `.env`, because Laravel never overwrites real env vars. Your `database/database.sqlite` is never opened.
- **PHP server:** `php -S` with Laravel's `server.php`, started **inside `public/`**. `php artisan serve` isn't used because it filters env vars and would drop `DB_DATABASE`.
- **Assets: a Vite dev server, not `public/build`.**
  - `public/build` and `node_modules/.vite/deps` are owned by root on this machine, so they can't be rebuilt.
  - `public/build` is also older than the current `resources/js`.
  - Vite runs through a wrapper config (`.verify-run/vite.verify.config.mjs`) that keeps its dependency cache in the temp dir.
  - It writes `public/hot`, which cleanup removes.
- **Refuses to start** if `public/hot` already exists, because your own `npm run dev` / `composer run dev` would be fighting over it. Stop yours first.

### Doctor

`$S/doctor.sh` checks:
- the PHP, Vite and Chrome processes are alive;
- `/login` answers;
- `public/hot` points at our Vite;
- the PHP server runs on the throwaway DB, not yours;
- the seeded users exist.

### Seeded accounts

These come from `database/seeders/DatabaseSeeder.php`. The password for all of them is `password`.

| Email | Role | Lands on after login |
|---|---|---|
| `learner@coped.org` | learner | `/learner/course-group-preference` (until a group is chosen), then `/portal`. Seeded as enrolled in courses 4–6 |
| `instructor@coped.org` | staff (shown as Instructor) | `/dashboard`. Owns course 4; course 3 belongs to another instructor |
| `coordinator@coped.org` | coordinator | not yet driven |

### Drive

Use the same `drive.mjs`, at a 1280×800 desktop viewport:

```bash
$D goto /login
$D type '#email' 'learner@coped.org'; $D type '#password' 'password'; $D click 'button[type=submit]'
$D wait-js "!location.pathname.startsWith('/login')" 15000
$D click-text '/Browse Catalog/'
$S/db.sh "select s.user_id, u.email from sessions s join users u on u.id = s.user_id"   # proof: a real session row
```

- **Switch user:** `$D reset`, then `$D goto /login`. `reset` clears cookies too (the session cookie is HttpOnly) and leaves the tab on about:blank.
- **Logging out through the UI:** the account menu at the top right has a "Log Out" item.
- **Proof** for any write (enrol, complete a module, grade) is a row in the run's DB from `db.sh`, plus before/after screenshots. A flash message alone isn't proof.

### Gotchas (all hit while building this)

- **Chrome's "password found in a data breach" dialog.** It is tab-modal, and after a login with the seed password `password` it silently swallows **all** mouse input in that tab, even after reloads. Both launch scripts switch off the password manager and its breach check in the temp profile. If clicks ever stop registering after a login, check that preference first.
- **Laravel's intended URL.** Opening a protected page while logged out makes Laravel remember it, and the next login redirects there. If that page belongs to another role, the result is a 403. This is why `reset` doesn't reload the page. It is also a real website issue: see `features/web/auth.md`.
- **Inertia v3 page props** are in `<script data-page type="application/json">`. Read them with `JSON.parse(document.querySelector('script[data-page]').textContent).props`, not from `#app`'s `data-page` attribute.
- **Don't write `curl | grep -q` in scripts that use `pipefail`.** grep exits early, curl gets SIGPIPE, and the check fails at random. Save the output to a variable first.
