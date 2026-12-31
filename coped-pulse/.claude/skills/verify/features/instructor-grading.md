# Instructor "to grade" shortcut

The Overview dashboard row "Submissions to grade" takes the instructor to My Courses with the "To grade" filter selected. Each course with ungraded work shows a "N submission(s) to grade" badge that opens its grading list.

## Sub-features

- `dashboard-row`: the grade row on Overview.
- `filter`: the "To grade · N" filter pill.
- `badge`: a per-course badge (`data-action="grade-course"`) that opens the course editor on Assignments.
- `auto-open`: when exactly one course has work to grade, its editor opens directly.

## How to get to it (user POV)

- Overview tab → "Submissions to grade".
- Or Courses tab → "To grade" filter → the course badge.

## Driving it with drive.mjs

Precondition: at least one ungraded submission exists. Create it through assignments.md steps 1–2.

- Sign in as `instructor`. Run `$D click-text '/^(Overview|Ringkasan)$/'`, then `$D click-text '/Submissions to grade|Hantaran perlu dinilai/'` (`instructor.attnToGrade`; the row only renders when something is waiting).
- **One course with work:** the course editor opens by itself on its Assignments view. Run `$D wait '[data-testid="course-editor"]'`, then `$D click '[data-action="grade-assignment"]'`, then `$D wait '[data-testid="grading-panel"]'`. Don't click the badge as well: the editor already covers it.
- **Several courses:** the Courses tab shows `$D wait-text '/To grade · \d|Perlu dinilai · \d/'`. Click a course's `[data-action="grade-course"]` ("N submission(s) to grade"; BM "{count} hantaran perlu dinilai").
- Grade everything. The Overview row, the badges and the filter disappear, and the filter resets to "All · N".
- **Proof:** screenshots before and after grading, plus a storage dump showing every submission with `status: 'graded'`.

Proven on 2026-12-20 (the one-course auto-open) in `.verify-evidence/20261220-084835/`.

## Gotchas

- With no pending submissions, the filter pill and badge don't render. That is correct behaviour, not a failure.
