# Lesson player

An enrolled learner opens a chapter. The 4-stage lesson has a Lesson | Tasks | Q&A switch above it.

## Sub-features

- `stages`: the 4 lesson stages with Previous/Next in the footer.
- `sections`: Lesson / Tasks (assignments + topic discussion, with a count badge) / Q&A (`[data-testid="lesson-qna"]`).
- `back`: "Back to lesson" in the footer returns from Tasks or Q&A to the stage you were on.
- `cert-pending-pill`: the header pill opens Tasks when only required assignments are left.

## How to get to it (user POV)

- Courses tab → "Continue Learning" on the enrolled course card, which opens the player directly.
- Or Courses tab → a task row, which opens the Tasks section directly.

## Driving it with drive.mjs

Preconditions: signed in as `t1` (see sign-in.md). The seed data enrols `t1` in course `web-22`.

- Run `$D click-text '/^(Courses|Kursus)$/'`, then `$D click-text '/^Continue Learning$/'` on the enrolled course card. This opens the player directly, on the next unfinished chapter.
- **Other chapter:** run `$D click-text '/^\d+\/\d+ Chapters$/'`, then click the chapter title, for example `'/^Modul 1: /'`.
- Run `$D click-text '/^(Tasks|Tugasan)/'`. Expect `[data-testid="assignment-card"]`, or the empty text from `lesson.noTasks` ("No tasks for this chapter."). Tasks lists **only the current chapter's** assignments.
- Run `$D click-text '/^(Q&A|S&J)$/'`, then `$D wait '[data-testid="lesson-qna"]'`.
- Run `$D click-text '/Back to lesson|Kembali ke pelajaran/'`. The stage tabs are visible again.
- **Proof:** a screenshot of each section, plus `coped_pulse_learner_state_v2.completedNodeIds` before and after finishing a stage.

## Gotchas

- The switch only shows when the learner is signed in **and** enrolled.
- The player opens on the next unfinished chapter, so an assignment on an earlier chapter needs the chapter list (see above).
- The Android back button is native and can't be driven here. Use the footer button.

Proven on 2026-12-20 as `t1` (Lesson, Tasks, Q&A) and `ai` (Tasks with a card) in `.verify-evidence/20261220-084835/`.
