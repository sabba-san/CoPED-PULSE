# Login and roles

Email and password login. Learners land in the learner area; staff land on `/dashboard`. Self sign-up (`/register`) creates learners only.

## Sub-features

- `login`: `/login` with `#email`, `#password`, `#remember`, and `button[type=submit]` ("Log In").
- `role-landing`: a learner with no saved course group goes to `/learner/course-group-preference`, then `/portal` after choosing one. Later logins go to `/portal`. Staff and coordinators go to `/dashboard`.
- `home`: `/` has only "Log In" buttons (top bar, hero, amber band), all to `/login`. New people register from the link on `/login`.
- `chat-toast`: an unread chat message pops up once per user and browser (`localStorage` key `chat_toast_last_shown_<user id>`), for 6 seconds. Changing page or refreshing does not show it again; a newer message does. The bell keeps the unread count. Proven on 2027-01-01 in `.verify-evidence/web-20270101-login-toast/`.
- `logout`: the account menu `#user-profile-menu-button` → "Log Out". This POSTs `/logout` and lands on `/`.
- `register`: `/register`, which creates a learner. Staff roles can't sign themselves up.

## How to get to it (user POV)

- Open the site, go to `/login`, enter email and password, and choose Log In.

## Driving it with drive.mjs

- **Learner login.**
  - Run `$D goto /login`, then `$D type '#email' 'learner@coped.org'`, `$D type '#password' 'password'`, `$D click 'button[type=submit]'`.
  - Run `$D wait-js "!location.pathname.startsWith('/login')" 15000`. Expect `/learner/course-group-preference`.
- **After login, the UI still responds.** Run `$D click-text '/Browse Catalog/'`, then `$D wait-js "location.pathname==='/learner/catalog'"`.
- **Staff login.** Run `$D reset`, then `$D goto /login`, then the same steps with `instructor@coped.org`. Expect `/dashboard`, the "INSTRUCTOR" badge and "Hi, Staff".
- **Logout.** Run `$D click '#user-profile-menu-button'`, then `$D click-text '/Log Out/'`, then `$D wait-js "location.pathname==='/'"`.
- **Proof:**
  - `$S/db.sh "select s.user_id, u.email, u.role from sessions s join users u on u.id = s.user_id"` lists both users;
  - after a logout, the **newest** row in `sessions` (order by `last_activity`) has `user_id` null. Older rows remain because `reset` only clears the cookie and never logs out on the server;
  - screenshots of each landing page.

Proven on 2026-12-19 in `.verify-evidence/web-20261219-185519/`. Logout proven on 2026-12-20 in `.verify-evidence/web-20261220-084522/`.

## Gotchas

- **Website issue found by this skill:**
  1. A logged-out user opens a learner URL, for example `/learner/catalog`.
  2. They are sent to `/login`.
  3. They sign in as staff.
  4. They get **403 "Learner access required."** instead of `/dashboard`, because the login redirects to the remembered "intended" URL.

  Reproduce: `$D goto /learner/catalog`, then log in as `instructor@coped.org` on the login page it redirects to.
- The seed password `password` sets off Chrome's breach dialog. The launch scripts switch it off; see SKILL.md.
