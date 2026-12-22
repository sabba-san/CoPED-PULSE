# 1. Project Proposal

## 1.1 Title

**CoPED PULSE: A Unified Learning, Assessment and Certification Platform for Professional Upskilling and School Enrichment**

## 1.2 Background

The Computing Professional Enrichment & Development Division (CoPED) of the School of Computing, UUM, runs short courses, micro-credentials and industry masterclasses for people **outside** the normal degree programme: working professionals, government agencies (e.g. Jabatan Laut Malaysia), corporate partners, and school communities.

Today this work depends on tools that were not designed for it:

- **UUM Online Learning (Moodle)** is designed for 14-week semester courses for enrolled students.
- **External messaging apps** are used to talk to participants.
- **Manual processes** are used for payment confirmation and certificates.

## 1.3 Problem statement

| # | Problem | Effect |
|---|---|---|
| P1 | **Slow, complicated course setup.** A general academic LMS asks for many settings across many pages before a course is usable. | Lecturers spend time on configuration instead of teaching content. |
| P2 | **Cluttered learner experience.** Adult learners have little time; media, notes and quizzes are spread across different pages. | Lower completion rates; learners get lost. |
| P3 | **No commercial model.** Academic LMSs assume every course is free and part of a degree. | CoPED cannot easily sell paid short courses (in RM) and track who paid. |
| P4 | **No coordinator tier.** Assigning or changing the lecturer of a course for each intake needs deep admin settings. | Governance is slow and error-prone. |
| P5 | **Communication outside the system.** Using outside chat groups exposes personal phone numbers and the conversation is not tied to the course. | Privacy risk; no learning audit trail. |
| P6 | **Delayed certification.** Certificates are prepared manually after the course. | Learners wait; certificates are hard to verify. |
| P7 | **Digital quizzes alone don't prove understanding** (especially in primary-school maths, where working on paper matters). | Learners can guess multiple-choice answers. |

## 1.4 Objectives

1. **O1:** To develop a course studio where an instructor can create and publish a structured course (modules, lessons, quizzes, final assessment) from **one screen**.
2. **O2:** To develop a distraction-free learning page where learners study module by module and their **progress is tracked automatically**.
3. **O3:** To support **free and paid** courses, with a checkout flow and payment receipts.
4. **O4:** To provide **role-based governance**: Learner, Instructor, and Subject Coordinator, each seeing only what they should.
5. **O5:** To keep course communication **inside the platform** with privacy rules (learners only see messages sent after they enrolled).
6. **O6:** To issue a **certificate automatically** when a learner passes the final assessment with 100%.
7. **O7:** To deliver the same learning experience on **Android**, including offline study.

## 1.5 Scope

### In scope

- Web application (Laravel + React) for all four user types.
- Course structure: Course → Module → Lesson (video / PDF / text) → Assessments (practice quiz per module + final exam).
- Enrollment for free courses and **sandbox** payment for paid courses (FPX / card / e-wallet screens; no real money moves yet).
- Progress tracking, notes, module feedback, course ratings, daily study goal.
- Certificate page with verification code `COPED-{enrollment_id}-{course_id}`.
- In-app course chat (group announcement + 1-to-1 messages).
- Organization (partner) scoping of courses and staff.
- Android app (v2.8.0) with bundled course content, offline study guide, Google Sign-In.

### Out of scope (for this phase)

- Real payment gateway settlement (e.g. live FPX via a payment provider).
- Live video classes, plagiarism detection, AI marking of handwritten worksheets.
- Syncing the Android app's data with the web server (the Android app currently uses its own bundled data).

## 1.6 Target users

| User | Who they are | Main goal |
|---|---|---|
| **Guest** | Visitor, prospective participant, HR manager | See what courses exist, register |
| **Learner** (`learner`) | Working professional, civil servant, school student | Enroll, learn, pass, get certificate |
| **Instructor** (`staff`) | UUM lecturer or industry trainer | Build course content, monitor learners, answer questions |
| **Subject Coordinator** (`coordinator`) | CoPED director / programme manager | Oversee all courses, assign lecturers, control publishing |

## 1.7 Methodology

The project uses an **iterative / Agile (prototype-driven)** approach. Each iteration ends with a working build that supervisors and internal testers can try.

```mermaid
flowchart LR
    A[Requirements<br/>interviews with CoPED,<br/>study of Moodle / Open edX] --> B[Design<br/>flat design system,<br/>screen mock-ups]
    B --> C[Develop<br/>Laravel + React feature]
    C --> D[Test<br/>automated feature tests +<br/>internal testing forms]
    D --> E[Review<br/>with supervisors]
    E -->|feedback| A
    E -->|accepted| F[Release<br/>web build + Android APK]
```

Evidence of this process in the repo:

- Design iterations: `docs/archive/design-ver-1/`, `docs/design/stitch/`, `docs/design/design_update.md`.
- Testing rounds: `docs/testing/INTERNAL_TESTING_FORM_COPEDPULSE24.md`, `...30.md` (internal tester forms per Android build).
- Automated tests: `tests/Feature/` (21 files covering auth, catalog, payment, progress, assessments, certificate, chat, coordinator rules).
- Android releases: v2.6.0 → v2.8.0 in the git history.

## 1.8 Project phases (timeline)

```mermaid
gantt
    dateFormat  YYYY-MM
    axisFormat  %b %Y
    title CoPED PULSE development phases (2026)
    section Phase 1 Core
    Requirements & PRD v1          :done, p1, 2026-05, 2026-06
    Core LMS (courses, modules, enroll) :done, p2, 2026-06, 2026-08
    section Phase 2 Learning & Governance
    Lessons, progress, assessments, certificate :done, p3, 2026-08, 2026-10
    Coordinator role, organizations, chat       :done, p4, 2026-09, 2026-10
    section Phase 3 Commerce & Mobile
    Paid courses + sandbox checkout + receipts  :done, p5, 2026-11, 2026-12
    Android app v2.x (offline, Google Sign-In)  :done, p6, 2026-10, 2026-12
    section Phase 4 Production (planned)
    Real payment gateway                        :p7, 2027-01, 2027-03
    Server deployment + Android-server sync     :p8, 2027-01, 2027-04
```

## 1.9 Expected benefits

| Stakeholder | Benefit |
|---|---|
| **UUM / CoPED** | Own platform for selling short courses; lower cost than heavy LMS; revenue from paid courses |
| **Lecturers & coordinators** | Build a course in one studio; see each learner's progress and grades in one place |
| **Learners** | Clean, focused learning page; know exactly how far they are; instant certificate |
| **Industry & government partners** | Dedicated organization space; verifiable certificates for compliance training |
| **Schools (KSSR/KSSM)** | Maths enrichment that still values working on paper (hybrid worksheet idea) |

## 1.10 What makes it different

1. **One studio screen** for curriculum, settings, participants, grades and chat (no jumping between pages).
2. **Automatic progress**: modules/lessons count for 80%, the final assessment for the last 20%.
3. **Mastery rule**: the certificate unlocks only at 100% on the final assessment.
4. **Private in-app chat** with a post-enrollment rule (new learners do not see old messages).
5. **Two audiences, one system**: professional courses and school courses (`course_mode`, course groups: professional / primary / secondary).
6. **Web + Android** with offline study on the phone.
