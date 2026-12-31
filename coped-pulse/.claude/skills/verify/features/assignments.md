# Assignments

The instructor creates an assignment on a module. Learners submit text or a file, and the instructor grades it. If the learner fails and attempts remain, they can retry on their own; the highest grade counts. An assignment never holds back the certificate.

## Sub-features

- `create`: the instructor sets the maximum grade, pass mark, "Opens" and "Due" dates, "Attempts allowed" (1/2/3/5/Unlimited), allow late, visible.
- `dates`: before "Opens" the learner can read the task but has no form (`[data-testid="assignment-not-open"]`). The form appears by itself when the time comes. "Due" must be after "Opens".
- `submit`: the learner submits text or a file (`data-action="submit-assignment"`) and can edit it until it is graded.
- `grade`: the instructor enters a score and feedback (`data-action="save-grade"`, `#score-<id>`, `#feedback-<id>`).
- `retry`: after a failed grade, "Try again (attempt N of M)" appears (`data-action="retry-assignment"`). When the attempts run out, "No attempts left" shows.
- `reopen`: the instructor's "Allow resubmission" (`data-action="reopen-submission"`).
- `export`: CSV gradebook (`data-action="export-grades"`) uses the best grade.

## How to get to it (user POV)

- **Instructor:** Courses tab → course → Edit (`data-action="edit-course"`) → Assignments → `data-action="add-assignment"`.
- **Learner:** the lesson player's Assignments section (see lesson-player.md).

## Driving it with drive.mjs

Use the learner **`ai`** (course `web-18`, which the demo instructor owns). `t1`'s course `web-22` isn't owned by the demo instructor, so it never shows in her course list. Switch user as described in SKILL.md.

1. **Create (instructor).** Courses tab → the `web-18` card's `[data-action="edit-course"]` → the tab `/^(Assignments|Tugasan) · \d+$/` → `[data-action="add-assignment"]` → `[data-testid="assignment-form"]`.
   - Fields: `#asg-title`, `#asg-instructions`, then `click-text '/^Module 1$/'` and `'/^Online text$/'`. Max score `#asg-max` defaults to 100 and the pass mark `#asg-pass` to 50. For attempts allowed, run `click-text '/^3$/'`.
   - `click-text '/^Create Assignment$/'`. Proof: `coped_pulse_assignments_v1.assignments[]` has it with `courseId: 'web-18'` and `maxAttempts: 3`.
2. **Submit (`ai`).** Courses → "Continue Learning" → `/^\d+\/\d+ Modules$/` → the chapter the assignment is on → Assignments. Type into `#asg-text-<assignmentId>` and click `[data-action="submit-assignment"]`.
   - Proof: `coped_pulse_assignments_v1.submissions[]` (match `assignmentId` and `userEmail`) has `attempt: 1, status: 'submitted'`.
3. **Grade 40 (instructor).** Use the shortcut in instructor-grading.md, then `[data-action="grade-assignment"]` → `[data-testid="grading-panel"]` → `#score-<submissionId>`, `#feedback-<submissionId>` → `[data-action="save-grade"]`.
4. **Retry (`ai`).** The card shows "Grade 40 / 100 · Below pass mark (50)" and `[data-action="retry-assignment"]` reading "Try again (attempt 2 of 3)". Click it, clear and retype the text, then submit.
5. **Proof:**
   - after a `goto /` reload, the submission has `attempt: 2`, `history[0].score: 40` and `status: 'submitted'`;
   - the instructor gets "Submissions to grade" again;
   - after a grade of 80, the learner's card says "Passed" and "Best grade 80 / 100", and the instructor's "to grade" row and badges are gone.

Proven on 2026-12-20 in `.verify-evidence/20261220-084835/` (a10–a30).

**Dates.** `#asg-opens` and `#asg-due` are `datetime-local` fields, so `drive.mjs type` cannot fill them: focus the field and press the digits (`12312026`, ArrowRight, `0841A`). Set "Opens" about 100 seconds ahead, open the card as the learner, and wait for `[data-testid="assignment-submit-form"]`.

Proven on 2026-12-31 in `.verify-evidence/20261231-083335/` (10 to 14): wrong order refused, not open yet, opens by itself, submitted on time.

## Gotchas

- Demo sign-in rows slide in. Wait a second after "Demo Quick Access", or the click can land on the next account.

- The demo instructor owns `web-14`…`web-21`. The learners `ai` (`web-18`) and `capm` (`web-16`) are enrolled in her courses; `t1` and `t4` are not.
- Assignments created before attempts were added count as 1 attempt: no retry button, and no "No attempts left" line.
- A file upload needs a real file chooser. Use text submissions here, or set the type to Text.
