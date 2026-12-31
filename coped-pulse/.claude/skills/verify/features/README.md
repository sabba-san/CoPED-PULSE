# CoPED PULSE feature map (Android app UI)

The website has its own map in [web/README.md](web/README.md).

Each file explains one feature from the user's point of view: how to reach it, how to drive it with `drive.mjs`, and what end state proves it works.

| Feature | File | Accounts | Proven by a run |
|---|---|---|---|
| First launch: intro steps, topic picker, "For you" list, screen transitions | [first-launch.md](first-launch.md) | guest, `t1` | yes, 2026-12-28 |
| Sign in (demo, email, guest), sign out, switch user | [sign-in.md](sign-in.md) | `t1`, `ai`, `instructor` | demo sign-in, sign-out, switching user: yes, 2026-12-20. Email sign-in and sign-up: not yet |
| Lesson player: Lesson / Assignments / Q&A | [lesson-player.md](lesson-player.md) | `t1`, `ai` | yes, 2026-12-20 |
| Assignments: submit, grade, retry, best grade | [assignments.md](assignments.md) | `instructor` + `ai` | yes, 2026-12-20 (whole loop) |
| Instructor "to grade" shortcut | [instructor-grading.md](instructor-grading.md) | `instructor` + `ai` | one-course auto-open: yes, 2026-12-20 |
| Instructor course editing | [instructor-courses.md](instructor-courses.md) | `instructor` | yes, 2026-12-28 |
| Certificates: celebration, preview, download | [certificates.md](certificates.md) | `t1` | list, preview, download button: yes, 2026-12-20. Celebration and gate: not yet. The PDF save needs the APK |

When a journey fails because the seed data lacks something it needs, record that under the feature's Gotchas. Don't weaken the journey to make it pass.
