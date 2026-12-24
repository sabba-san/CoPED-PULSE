# Sign in

Guests start on the Catalog tab. Signing in unlocks enrolment, lessons, assignments and Profile.

## Sub-features

- `demo-sign-in`: one-tap demo accounts. Only appears when built with `VITE_DEMO_MODE=true`.
- `email-sign-in`: email and password for accounts registered on this device.
- `sign-up`: create a learner account (Create Account tab).
- `forgot`: "Forgot password?" shows a support email and phone link. There is no reset in the app.
- `streak`: Profile shows 0 days until a module is finished. Demo accounts no longer start with a streak.
- `guest`: "Continue exploring without signing in".

## How to get to it (user POV)

- Profile tab → "Sign in or create account".
- Or any action that needs an account (Enrol, rate a course), which opens the same screen.

## Driving it with drive.mjs

- **Open sign-in.**
  - Run `$D goto /`, then `$D click-text '/^(Profile|Profil)$/'`, then `$D click-text '/Sign in or create account|Log masuk atau daftar akaun/'`.
  - `$D wait '#login-email'` succeeds.
- **Demo learner.**
  - Run `$D click-text '/Demo Quick Access|Akses Pantas Demo/'`, then `$D click '[data-demo-account="t1"]'`.
- **Proof.**
  - Wait for the real end state: `$D wait-js "JSON.parse(localStorage.coped_pulse_session_v2||'{}').email==='ahmad.t1@moe-dl.edu.my' && !document.querySelector('#login-email')"`.
  - Run `$D shot signed-in` and `$D storage after-sign-in`.
  - The Profile screen shows "Ahmad Abbas" and the toast "Welcome back, Ahmad."
- **Sign out.** Run `$D click-text '/^(Profile|Profil)$/'` first (the avatar button only exists on the Profile tab), then `$D click '[aria-label="Account Settings"], [aria-label="Tetapan Akaun"]'`, then `$D click-text '/^(Sign out|Log keluar)$/'`. The key is removed: `$D wait-js "localStorage.getItem('coped_pulse_session_v2')===null"`.
- **Instructor:** the same steps with `[data-demo-account="instructor"]`. The bottom tabs become Overview / Courses / Learners / Profile.
- **Email sign-in:** `$D type '#login-email' …`, `$D type '#login-password' …`, then `$D click-text '/^(Sign In|Log Masuk)$/'`. This only works for accounts created on this device; demo accounts sign in through the sheet.

## Gotchas

- While the account is loading, the demo row says "Signing in…". If you wait for the user's name, it matches inside the sheet. Wait for `coped_pulse_session_v2` instead.
- Language and theme persist in localStorage. Match labels as `/EN|BM/`, or run `$D reset` for a clean device.
- Google sign-in needs the native bridge, so it can't be driven in Chrome.
- The Profile tab has its own "Sign out" button, which stays in the page behind the settings sheet. `drive.mjs` skips covered matches, so `click-text '/^Sign out$/'` hits the one in the sheet.
- `instructor` is the last demo row, and the list expands with an animation. `drive.mjs` waits until the row is on screen before clicking it.

Proven on 2026-12-20 (demo sign-in for `t1`, `ai` and `instructor`, sign-out, switching user) in `.verify-evidence/20261220-084835/`. Email sign-in and sign-up have not been driven yet.
