# 7. Current Status, Known Gaps & Roadmap

An honest picture, useful for supervisors and for the "limitations / future work" section of a report.

## 7.1 Status by objective

| Objective | Status | Notes |
|---|---|---|
| O1 Course studio | ✅ Done | Wizard, studio tabs, modules, lessons, assessments, publish, PDF bundle |
| O2 Learning page + automatic progress | ✅ Done | 80/20 rule, undo, notes, feedback, video embeds |
| O3 Free & paid courses | 🟡 Sandbox | Full checkout UI + receipts + DB records; **no real gateway** (status always `sandbox_success`) |
| O4 Role-based governance | ✅ Done | Learner / staff / coordinator + organization scoping, tested |
| O5 In-platform chat | ✅ Done | Group + private messages, privacy gate, unread bell |
| O6 Automatic certificate | ✅ Done | 100% rule, verification code shown. No public "verify this code" page yet |
| O7 Android app | 🟡 Standalone | Works offline with bundled data; **does not sync** with the web server |

## 7.2 Known gaps & risks

| # | Gap | Why it matters | Suggested fix |
|---|---|---|---|
| G1 | **Anyone can register as `staff`** (the register form offers learner / staff and the server accepts both) | A stranger can become an instructor and create courses | Register only learners; instructors created/invited by a coordinator |
| G2 | Payment is sandbox | Cannot collect real fees | Integrate a Malaysian gateway (e.g. FPX via a licensed provider) with server-side callback verification |
| G3 | No public certificate verification page | Employers cannot check a certificate code | Add `GET /verify/{code}` showing name, course, date |
| G4 | Android data is separate from the web | Progress on phone ≠ progress on web | Add API (Sanctum tokens, `/auth/google`, courses, progress) and sync |
| G5 | Paper-scan worksheet is front-end only | Photos are not stored; teachers cannot grade | Phase 2 in the hybrid proposal: `worksheet_submissions` table + teacher review tab |
| G6 | SQLite in development | Not suitable for many concurrent users | Use MySQL/PostgreSQL + queue worker in production |
| G7 | Older unused pages in `resources/js/Pages/{Auth,Staff,Learner}` | Confusing for new developers | Delete once `design_v1` is confirmed final |
| G8 | `../OVERVIEW.md` describes the early MVP | Readers may think features are missing | Mark it as historical or update it |

## 7.3 Roadmap

```mermaid
flowchart LR
    subgraph P1["Phase 1 · Core (done)"]
        A1[Courses, modules, lessons]
        A2[Enroll + portal]
        A3[Flat design system]
    end
    subgraph P2["Phase 2 · Learning & governance (done)"]
        B1[Progress 80/20 + assessments]
        B2[Certificate]
        B3[Coordinator + organizations]
        B4[In-app chat]
    end
    subgraph P3["Phase 3 · Commerce & mobile (done / sandbox)"]
        C1[Sandbox checkout + receipts]
        C2[Android app v2.8 offline]
        C3[Course groups, ratings]
    end
    subgraph P4["Phase 4 · Production (next)"]
        D1[Real payment gateway]
        D2[Staff invite only - fix G1]
        D3[Certificate verify page]
        D4[Server deployment on UUM infra]
    end
    subgraph P5["Phase 5 · Integration (future)"]
        E1[Android ↔ server sync API]
        E2[Worksheet upload + teacher grading]
        E3[AI marking of handwritten work]
    end
    P1 --> P2 --> P3 --> P4 --> P5
```

## 7.4 Success measures (to evaluate the project)

| Measure | How to collect it |
|---|---|
| Time for an instructor to create and publish a course | Time internal testers with the wizard + studio |
| Learner course completion rate | `enrollments` with `completed_at` ÷ all enrollments (already shown on staff dashboard) |
| Usability score | System Usability Scale (SUS) questionnaire in the internal testing forms |
| Correctness | All feature tests passing (`php artisan test`) |
| Mobile use | Number of Android installs / active testers per build |
