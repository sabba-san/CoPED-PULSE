# First launch, topics and transitions

A new device sees a short intro, one question per screen. The chosen topics fill a "For you" row in the Catalog.

## Sub-features

- `intro`: track → level (school only) → topics → ready. Work has 3 steps, school has 4. Nothing is chosen in advance.
- `topic-picker`: at least 3 topics, or "Skip for now". Topics are in `android/web/src/data/interestTopics.js`.
- `for-you`: up to 6 modules from the chosen topics. Hidden when the open Catalog tab has no topics.
- `my-topics`: change topics from "Edit topics" in the Catalog, or Settings → "My topics".
- `transitions`: course page, lesson, settings, sign in and receipt slide in (380 ms) and out (260 ms). Bottom tabs fade.

## Driving it with drive.mjs

- **Start:** `$D reset`, `$D goto /`, `$D wait '[data-testid="launch-onboarding-screen"]'` (after a splash of about 1.2 s). `data-step` on that element is `track`, `level`, `topics` or `ready`.
- **School:** `$D click '[data-testid="launch-track-school"]'` → `launch-continue` → `launch-level-kids` (or `-teen`, `-addmath`) → `launch-continue`.
- **Work:** `launch-track-professional` → `launch-continue`.
- **Topics:** `$D click '[data-topic="kids-numbers"]'` three times with different ids. `[data-testid="topic-submit"]` is disabled until the third. `launch-skip-topics` skips the step.
- **Finish:** `launch-explore-guest`, `launch-sign-in` or `launch-register`. Step 1 also has `launch-have-account`.
- **Android Back:** `$D eval 'window.__copedHandleBack()'` goes back one step. On step 1 it returns `false` (the app closes).
- **Proof:** `coped_pulse_learner_prefs_v1` has `onboarded: true` and the `interests` ids. `[data-testid="for-you"]` holds `[data-for-you="<module id>"]` cards, also after `$D goto /`.

## Gotchas

- Wait about 450 ms after a step or screen change before the next click. A closing screen stays in the page as `[data-screen="leaving"]` and is `inert` until it is gone.
- A wrong answer in a CAPM lab scrolls smoothly to the explanation. Wait until it stops before tapping the chart.
- `prefers-reduced-motion: reduce` replaces the slides with fades.
- The intro shows once. On a phone, clear the app data to see it again; this also removes saved progress.
