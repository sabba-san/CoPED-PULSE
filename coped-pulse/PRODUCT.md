# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

One product on two surfaces: the Laravel and Inertia website, and an Android app that shows a separate React interface (`android/web`) inside a WebView. There is no iOS version.

## Users

Two learner groups matter equally. Neither is the default when a design choice has to pick one.

- **Working professionals:** civil servants, corporate staff and CAPM pilot participants. They have little time, study in short sessions, and want a certificate they can show an employer.
- **School students:** primary (KSSR, Tahun 1 to 3) and secondary (KSSM, Tingkatan 1, 4 and 5) maths learners, plus the public using the free maths courses. They want to understand a topic, practise it and see that they are improving.

Supporting users:

- **Instructor:** a UUM lecturer or industry trainer who builds courses, answers questions and follows learner progress.
- **Subject Coordinator:** a CoPED programme manager who oversees courses, assigns instructors and controls publishing.
- **Guest:** someone looking at what is available before registering.

## Product Purpose

CoPED PULSE is an open learning platform from the School of Computing at Universiti Utara Malaysia (UUM). People outside the normal degree programme can enrol in a course, study it module by module, practise, and earn a certificate.

It exists because semester-based university systems are slow to set up for short courses, scatter learning material across pages, and leave certificates to manual work.

Success means a learner can finish the whole path without help: sign in, enrol, study, take the quiz, see progress and get the certificate. For instructors, it means publishing a course from one studio.

## Positioning

One system serves professional certification and Malaysian school maths, on the web and on Android. School courses follow the national textbooks and keep a place for working on paper. Professional courses can be priced in RM.

## Operating Context

- **Current milestone:** a demo and pilot in January 2027 for RMC and UMIT.
- **Learners** study on phones and on desktop browsers. In the app, notes, activities and quizzes work offline. Videos need internet.
- **School maths** sits alongside the KPM textbooks. Units and chapters follow the textbook order, and textbook PDFs are linked from the website lessons.
- **Instructors and coordinators** work mainly in the website studio.

## Capabilities and Constraints

**Demo scope**

- Learners should see only CAPM and maths. Maths covers every KSSR and KSSM course.
- Other seeded courses still appear today. Hiding them is separate work that has not been done.
- No live payments, iOS build, extra course areas or major redesign before the demo.

**Working today**

- Courses contain modules, and modules contain lessons, activities and quizzes.
- Progress tracking, course chat, instructor studio, coordinator roles and certificates.
- Checkout is a sandbox. No real money moves, and the interface must not suggest that it does.

**Constraints**

- The app and the website do not share data. Progress on one does not appear on the other, so do not promise sync.
- Certificates carry a code, but there is no public page to check it. Do not claim that employers can verify it online.

**Language**

- The user picks English or Malay, and every button, label and message follows that choice on both surfaces. One screen never mixes the two.
- Course content stays in the language it was written in.
- The app has this switch. The website does not have it yet and still mixes the two languages.

**Terms**

- Use the terms in `GLOSSARY.md`: Course, Module, Lesson, Enrollment, Sandbox Checkout, School Mode and Learning Companion.

**Certificates**

- Pass mark: 100% on both the website and the app (decided 2026-12-24). The app also needs at least 5 questions in the final assessment.

**Coming soon in the app**

- Vibe Coding is listed but closed to new learners until its content arrives.
- CAPM was opened for enrolment on 2026-12-24 at RM 199 through the Sandbox Checkout. Its marked answers still need a certified trainer's check.

## Brand Commitments

- The name is **CoPED PULSE**, shown with Universiti Utara Malaysia (UUM).
- **School Mode** is the playful layer for KSSR and KSSM courses only. Professional courses and shared screens stay formal.
- **Pulse and Owie** are the Learning Companion in School Mode. They introduce lessons, give hints, read aloud and celebrate progress. They do not appear in professional courses.
- Interface text does not use em-dashes. Use a middle dot or a hyphen.

## Evidence on Hand

- **Maths content:** `database/seeders/kssr_curriculum.php`, `kssm_curriculum.php` and `kssm_t5_curriculum.php`. Written for the demo and not yet reviewed by a teacher.
- **CAPM:** `database/seeders/capm_curriculum.php`, written from the supplied slides, PMI's 2023 exam outline and a 40-question bank. The bank had no answer key, so the marked answers are ours and still need a certified trainer's check. The list is in `docs/content-review/`.
- **Mascot artwork:** `android/web/src/assets/mascots/`.
- **Background:** `docs/proposal/` and `docs/coped_pulse_mvp_task_brief.md`. Parts of the proposal are out of date.

There are no real testimonials, learner numbers, completion rates, partner endorsements or teacher approvals. Seeded names and figures are sample data. Do not present any of these as real.

## Product Principles

1. **Both audiences, one system.** Change the tone by course type, and keep navigation and behaviour the same.
2. **The path to the certificate comes first.** Enrol, study, quiz, progress and certificate must work before anything is added.
3. **Practice proves understanding.** Activities and paper working matter as much as multiple-choice answers.
4. **Say only what is true.** Label sandbox payments, unreviewed content and missing features honestly.
5. **Stable beats new before the demo.** Prefer small, safe changes to working flows.

## Accessibility & Inclusion

- Users include children in Tahun 1, so instructions on their screens must be short and must match the labels they see.
- Touch targets are at least 44px, and motion respects the reduced-motion setting (existing project standards).
- No formal standard, such as a WCAG level, has been chosen.
