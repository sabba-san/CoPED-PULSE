# CoPED PULSE · Kids Theme Design Handoff (for Web / `dinosdilia`)

> **Context:** Per Dr. Syafiq's requirement, the **general CoPED-PULSE interface stays unchanged** (UUM Royal Navy `#003087`, clean executive slate/white, UUM Gold accents). **Only when a learner opens a School Math Course — both KSSR Primary (Tahun 1–3) and KSSM High School (Tingkatan 1, 4 & Add Math)** — does the Course Introduction and Lesson Player switch to the playful, interactive **Pulse & Owie School Theme**.

---

## 1. Selected Mascot Duo & Concept Art

- **Selected Mascot Duo:** **Pulse** (cute white-and-cobalt mini robot with a glowing mint heartbeat smile) & **Owie** (friendly tiny brown owl wearing a mini graduation cap).
- **Concept Sheet:** [`docs/design/concepts/concept_2_pulse_owl.jpg`](./concepts/concept_2_pulse_owl.jpg) *(note: supervisor renamed the owl from "Cikgu Burung" to **Owie**)*
- **Standalone Mascot Avatar:** [`docs/design/concepts/pulse_owie_avatar.jpg`](./concepts/pulse_owie_avatar.jpg) *(crop into a circle `rounded-full` with a `2px` berry/violet ring)*
- *(Alternative concepts archived for reference: `concept_1_kancil_pip.jpg`, `concept_3_kira_sunbear.jpg`)*

---

## 2. Which Courses Activate `.theme-kids`?

All **6 School Math Courses** (`audience === 'school'`):
- **Primary (KSSR Tahun 1–3):** `web-19`, `web-20`, `web-21` → badge label **`Pulse & Owie · Zon Ceria KSSR`**
- **High School (KSSM Tingkatan 1, 4 & Add Math):** `web-22`, `web-23`, `web-24` → badge label **`Pulse & Owie · Zon Matematik KSSM`**
- **Web (Laravel / Inertia):** Match by course title/category containing `KSSR` or `KSSM` or `Matematik`.
- **Stay Professional / Executive:** Catalog, Login, Dashboard, Profile, CAPM® Exam Preparation, and Vibe Coding.

---

## 3. Exact Color Tokens (`.theme-kids`)

Add this scoped token block in `resources/css/app.css` and apply `className={isKidsCourse ? 'theme-kids' : ''}` on the wrapper div of `Introduction.jsx`, `Learn.jsx`, and `Module.jsx`:

```css
.theme-kids {
  /* Playful Soft Lavender Canvas & Crisp White Cards */
  --kids-canvas: #f5f3ff;
  --kids-surface: #ffffff;
  --kids-subtle: #ede9fe;

  /* Vibrant Berry Primary CTA + Playful Violet Accent */
  --kids-primary: #c81e62;
  --kids-primary-hover: #a61650;
  --kids-violet: #7c3aed;
  --kids-primary-tint: #fdf2f8;
  --kids-primary-border: #fbcfe8;

  /* Sunny Butter Yellow ("Tahukah Anda?" / Tip Callouts) */
  --kids-tip-bg: #fef9c3;
  --kids-tip-border: #facc15;
  --kids-tip-text: #854d0e;

  /* Friendly Emerald Progress & Completion */
  --kids-success: #059669;
  --kids-success-tint: #d1fae5;

  /* High-Contrast Readable Ink */
  --kids-text: #0f172a;
  --kids-text-muted: #334155;
  --kids-border: #ddd6fe;
}

.theme-kids-dots {
  background-color: #f5f3ff;
  background-image: radial-gradient(rgba(124, 58, 237, 0.16) 1.25px, transparent 1.25px);
  background-size: 18px 18px;
}
```

---

## 4. Interactive UI Touches Inside School Courses (KSSR & KSSM)

1. **Playful Dotted Lavender Canvas:** Apply `.theme-kids-dots` to the lesson background so students immediately feel they've entered a fun learning space.
2. **Interactive Pulse & Owie Companion Card (Tap-to-Talk + Read Aloud `🔊`):**
   - Tapping the card bounces Pulse & Owie (`animate-kids-bounce`) and cycles encouraging tips tailored to KSSR (Primary) or KSSM (High School).
   - Includes an offline **Read Aloud (`🔊`)** button using `window.speechSynthesis` (`ms-MY` / `en-US`).
   - Reacts live to **Lab solved** (`labSolved`), **Quiz in progress** (`quiz`), **Quiz 100% passed** (`correct` — green celebration tint), and **Quiz retry** (`retry` — warm encouragement).
3. **Collectible Badge Shelf (`Lencana Anda`):** 3 badges (*Peneroka*, *Juara Bab*, *Bintang Kuiz*) on Course Details that light up as chapters and quizzes are completed.
4. **Tappable `"Tahukah Anda?"` (KSSR) / `"Tip Pantas Matematik"` (KSSM) Card:** Sunny butter-yellow (`#FEF9C3`) card in Lesson Player that flips through 3 course-specific math facts/formulas on tap.
5. **Berry Primary Buttons (`#C81E62`):** Use `#C81E62` for `Enroll Now`, `Start Learning`, `Next Chapter`, and `Check Answer`.
6. **Quiz Progress Line Rule (All Courses — School & Professional):** Keep the top progress bar in `--accent-primary` while studying and answering quiz questions (`25% → 50% → 75% → 95%`), and switch to **100% solid green (`#059669`) ONLY after the quiz/chapter is actually passed**.
