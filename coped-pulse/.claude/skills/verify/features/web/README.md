# Website feature map (Laravel + Inertia)

Launch the website with `scripts/launch-web.sh`. Prove writes with `scripts/db.sh`.

| Feature | File | Accounts | Proven by a run |
|---|---|---|---|
| Login, roles, landing pages, logout, switch user | [auth.md](auth.md) | learner, instructor | yes, 2026-12-19; logout 2026-12-20 |
| Catalog and free enrolment | [catalog-enrol.md](catalog-enrol.md) | learner | free enrolment: yes, 2026-12-20; paid checkout: not yet |
| Learn: progress, hidden topics, answer leak, certificate gate | [learn-certificate.md](learn-certificate.md) | learner | yes, 2026-12-20 |
| Staff course studio: hide, delete dialog, learner view, materials, forum, cover | [staff-courses.md](staff-courses.md) | instructor | hide, delete dialog, learner view: yes, 2026-12-20; create, materials, forum, cover: not yet |

## Motion

All motion styles are the `.motion-*` and `.animate-*` classes in `resources/css/app.css`; page changes cross-fade through `visitOptions` in `resources/js/app.jsx`. To check one, listen for `animationstart` before the click: tabs `fadeIn`, pop-ups `overlayIn` + `dialogIn` (phone sheets `sheetIn`), menus `menuIn`, progress bars `growIn`. Saves must not cross-fade. With `prefers-reduced-motion: reduce` nothing may be running. Take screenshots about 1 s after an action, or 3 s on `/`. Proven on 2027-01-02 in `.verify-evidence/web-20270102-motion/`.
