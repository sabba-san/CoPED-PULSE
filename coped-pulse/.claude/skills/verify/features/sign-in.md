# Sign in

Guests start on the Catalog tab. Signing in unlocks enrolment, lessons, assignments and Profile.

## Sub-features

- `demo-sign-in`: one-tap demo accounts. Only appears when built with `VITE_DEMO_MODE=true`.
- `email-sign-in`: email and password for accounts registered on this device.
- `sign-up`: create a learner account (Register tab).
- `change-name-email`: Settings → name or email → "Save Changes". The name is kept at the next login. A new email becomes the login (same password), the app reloads with "Profile updated.", and everything stored under the old email moves with it (`moveAccountEmail`). A taken email is refused, and so is any email change on a Google or demo account.
- `saved-courses`: each person has their own saved list (`coped_pulse_saved_v2` = `{ "user:<email>" | "guest": [ids] }`). Save with the bookmark on a course page; Courses → "Saved (n)". Another account sees 0. What a guest saved moves to whoever signs in. An old single list goes to whoever is signed in at that moment. Proven 2027-01-02 in `.verify-evidence/20270102-124319/`.
- `forgot`: "Forgot password?" shows a support email link. There is no reset in the app.
- `streak`: Profile shows 0 days until a module is finished. Demo accounts no longer start with a streak.
- `guest`: "Continue exploring without signing in".

## How to get to it (user POV)

- Profile tab → "Log in or register".
- Or any action that needs an account (Enrol, rate a course), which opens the same screen.

## Driving it with drive.mjs

- **Open sign-in.**
  - Run `$D goto /`, then `$D click-text '/^(Profile|Profil)$/'`, then `$D click-text '/Log in or register|Log masuk atau daftar akaun/'`.
  - `$D wait '#login-email'` succeeds.
- **Demo learner.**
  - Run `$D click-text '/Demo Quick Access|Akses Pantas Demo/'`, then `$D click '[data-demo-account="t1"]'`.
- **Proof.**
  - Wait for the real end state: `$D wait-js "JSON.parse(localStorage.coped_pulse_session_v2||'{}').email==='ahmad.t1@moe-dl.edu.my' && !document.querySelector('#login-email')"`.
  - Run `$D shot signed-in` and `$D storage after-sign-in`.
  - The Profile screen shows "Ahmad Abbas" and the toast "Welcome back, Ahmad."
- **Sign out.** Run `$D click-text '/^(Profile|Profil)$/'` first (the avatar button only exists on the Profile tab), then `$D click '[aria-label="Account Settings"], [aria-label="Tetapan Akaun"]'`, then `$D click-text '/^(Log Out|Log keluar)$/'`. The key is removed: `$D wait-js "localStorage.getItem('coped_pulse_session_v2')===null"`.
- **Instructor:** the same steps with `[data-demo-account="instructor"]`. The bottom tabs become Overview / Courses / Learners / Profile.
- **Email sign-in:** `$D type '#login-email' …`, `$D type '#login-password' …`, then `$D click-text '/^(Log In|Log Masuk)$/'`. This only works for accounts created on this device; demo accounts sign in through the sheet.

## Gotchas

- While the account is loading, the demo row says "Signing in…". If you wait for the user's name, it matches inside the sheet. Wait for `coped_pulse_session_v2` instead.
- Language and theme persist in localStorage. Match labels as `/EN|BM/`, or run `$D reset` for a clean device.
- Google sign-in needs the native bridge, so it can't be driven in Chrome.
- The Profile tab has its own "Log Out" button, which stays in the page behind the settings sheet. `drive.mjs` skips covered matches, so `click-text '/^Log Out$/'` hits the one in the sheet.
- `instructor` is the last demo row, and the list expands with an animation. `drive.mjs` waits until the row is on screen before clicking it.

Proven on 2026-12-20 (demo sign-in for `t1`, `ai` and `instructor`, sign-out, switching user) in `.verify-evidence/20261220-084835/`. Email sign-in, sign-up, and changing the name, email and password were proven on 2027-01-02 in `.verify-evidence/20270102-122103/`.
