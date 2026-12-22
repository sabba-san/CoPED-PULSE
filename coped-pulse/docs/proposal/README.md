# CoPED PULSE: Project Proposal & System Documentation

> **CoPED PULSE** (Professional Upskilling & Learning System for External Engagement) is a Learning Management System (LMS) for the Computing Professional Enrichment & Development Division (CoPED), School of Computing, Universiti Utara Malaysia (UUM).
>
> This folder explains the **whole project**: why it exists, what it does, how it is built, and how every main process flows, with flowcharts.

Prepared: December 2026 · Based on the code in this repository (Laravel web app + Android app), not only on earlier planning documents.

## How to read this folder

| # | File | What you learn |
|---|---|---|
| 1 | [01-proposal.md](01-proposal.md) | The proposal itself: background, problem statement, objectives, scope, users, methodology, timeline, expected benefits |
| 2 | [02-system-architecture.md](02-system-architecture.md) | Technology stack, how the pieces talk to each other, request lifecycle, security model |
| 3 | [03-features.md](03-features.md) | Every module of the system explained, role by role, with the route and code that implements it |
| 4 | [04-database-design.md](04-database-design.md) | ERD (entity relationship diagram) and what every table is for |
| 5 | [05-flowcharts.md](05-flowcharts.md) | **All flowcharts**: overall system, login/register, enrollment and payment, learning and progress, assessment and certificate, course authoring, coordinator, chat |
| 6 | [06-android-app.md](06-android-app.md) | The Android app: how it is built, how it differs from the web app, its flow |
| 7 | [07-status-and-roadmap.md](07-status-and-roadmap.md) | What is finished, what is a demo/sandbox, known gaps, and the next phases |

**Tip:** the diagrams are written in [Mermaid](https://mermaid.js.org/). They render automatically on GitHub and in VS Code (install the "Markdown Preview Mermaid Support" extension). To export a diagram as an image for a report or slide, paste the code block into <https://mermaid.live> and download PNG/SVG.

## The project in one paragraph

Universities already run Moodle, but Moodle is built for semester-long degree courses: setting up a short professional course is slow, the learner experience is cluttered, there is no simple way to sell a course, and communication happens outside the system. CoPED PULSE is a purpose-built, lighter LMS. **Instructors** build a course (modules → lessons → quizzes) in one studio screen; **Subject Coordinators** oversee all courses and assign lecturers; **Learners** browse a catalog, enroll (free, or paid in RM), study module by module, pass a 100% final assessment, and print a certificate. Course chat happens inside the platform. The same content is also delivered through an **offline-capable Android app**. It supports two audiences: professional upskilling (e.g. Maritime Cyber Security, PMI-CAPM) and school enrichment (KSSR/KSSM mathematics).

## Quick facts

| Item | Value |
|---|---|
| Web stack | Laravel 13 (PHP 8.3+), Inertia.js 3, React 19, Tailwind CSS 4, Vite |
| Database | SQLite in development (MySQL/PostgreSQL supported by Laravel for production) |
| Mobile | Android app v2.8.0 (`my.edu.uum.coped.pulse`), Java WebView shell + bundled React UI |
| Roles | Guest, Learner, Instructor (`staff`), Subject Coordinator (`coordinator`) |
| Size | 62 web routes, 14 models, 37 migrations, 21 feature test files |
| Author | Ahmad Abbas Bin Abu Dzarr |
| Supervisors | Mr. Mohd. Rushdi Idrus & Dr. Muhammad Syafiq bin Mohd Pozi |

## Related documents already in the repo

- `../PRD_COPED_PULSE.md` (one level above the app folder): full Product Requirements Document v2.4.0
- `../OVERVIEW.md`: an older technical deep-dive (written when the app was an early MVP; parts are out of date)
- `../HYBRID_WORKSHEET_SCAN_ASSESSMENT_PROPOSAL.md`: proposal for the paper-scan worksheet assessment (Bahasa Melayu)
- `docs/DESIGN_SYSTEM_AND_ARCHITECTURE.md`, `docs/DESIGN_STANDARDS.md`: design system rules
- `docs/flow_payment.md`: payment screen designs
- `docs/BORANG_KEPERLUAN_SERVER_COPED_PULSE.md`: server requirement form
