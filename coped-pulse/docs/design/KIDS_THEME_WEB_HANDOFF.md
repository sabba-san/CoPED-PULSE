# CoPED PULSE · Kids Theme Design Handoff (for Web / `dinosdilia`)

> **Context:** Per Dr. Syafiq's requirement, the **general CoPED-PULSE interface stays unchanged** (UUM Royal Navy `#003087`, clean executive slate/white, UUM Gold accents). **Only when a learner opens a KSSR Primary Math Course (Tahun 1–3, ages 7–9)** does the Course Introduction and Lesson Player switch to the playful **Pulse & Owie Kids Theme**.

---

## 1. Selected Mascot Duo & Concept Art

- **Selected Mascot Duo:** **Pulse** (cute white-and-cobalt mini robot with a glowing mint heartbeat smile) & **Owie** (friendly tiny brown owl wearing a mini graduation cap).
- **Concept Sheet:** [`docs/design/concepts/concept_2_pulse_owl.jpg`](./concepts/concept_2_pulse_owl.jpg) *(note: supervisor renamed the owl from "Cikgu Burung" to **Owie**)*
- **Standalone Mascot Avatar:** [`docs/design/concepts/pulse_owie_avatar.jpg`](./concepts/pulse_owie_avatar.jpg) *(crop into a circle `rounded-full` with a `2px` berry/violet ring)*
- *(Alternative concepts archived for reference: `concept_1_kancil_pip.jpg`, `concept_3_kira_sunbear.jpg`)*

---

## 2. Which Courses Activate `.theme-kids`?

Only **KSSR Primary Math Courses (Tahun 1–3)**:
- **Android:** `['web-19', 'web-20', 'web-21'].includes(course.id) || /kssr/i.test(course.badgeCode || course.title || '')`
- **Web (Laravel / Inertia):** Match by course slug/title containing `KSSR` or `Tahun 1` / `Tahun 2` / `Tahun 3` (e.g., `const isKidsCourse = /kssr|tahun\s*[1-3]/i.test(course?.title || '');`).
- **Stay Professional / Academic:** Catalog, Login, Dashboard, Profile, CAPM® Exam Preparation, Vibe Coding, and KSSM Secondary Math (Tingkatan 1 & 4).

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

## 4. Key UI Touches Inside KSSR Courses (Lightweight & Zero Rewrite)

1. **Playful Dotted Lavender Canvas:** Apply `.theme-kids-dots` to the lesson background so kids immediately feel they've entered a fun learning space.
2. **Pulse & Owie Speech-Bubble Banner:** Show a compact rounded card at the top of KSSR Course Intro and Lesson Player with Pulse & Owie's circular avatar (`48×48px`) + an encouraging message:
   - Intro: *"Hai! Saya Pulse dan ini Owie. Jom teroka Matematik KSSR dan kumpul bintang bersama!"* / *"Hi! I'm Pulse and this is Owie. Let's explore KSSR Math and collect stars together!"*
   - Lesson: *"Bagus! Jom baca nota ringkas dan cuba aktiviti seronok bersama Pulse & Owie!"*
   - Quiz: *"Masa kuiz! Pulse & Owie yakin kamu boleh buat!"*
3. **Berry Primary Buttons (`#C81E62`):** Use `#C81E62` for `Enroll Now`, `Start Learning`, `Next Chapter`, and `Check Answer` inside KSSR courses.
4. **Sunny Yellow Tip Card (`#FEF9C3`):** Highlight takeaways / "Tahukah Anda?" notes in `#FEF9C3` with a `#FACC15` border.
5. **Star Progress Pills:** Show friendly star/trophy badges next to completed chapters (`1/3`, `2/3`, `3/3`).
