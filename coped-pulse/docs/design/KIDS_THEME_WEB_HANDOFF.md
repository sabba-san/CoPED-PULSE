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

## 3. Theme Color Policy (100% User-Chosen Theme Respect)

> **Important (`v2.9.4`):** Do **NOT** force a hardcoded pink or purple override inside **School Mode**. Always inherit the user's chosen theme tokens (`--accent-primary`, `--accent-hover`, `--accent-tint`, `--accent-text`, `--bg-canvas`) — whether default UUM Royal Navy or an opt-in palette (Ocean, Candy, Jungle, Sunset, Light/Dark).

Instead, **School Mode** distinguishes itself through **tactile claymorphic craft, theme-tinted dotted backgrounds, and animated Pulse & Owie interactions**:

```css
.theme-kids {
  --radius-xl: 1.125rem;
  --radius-2xl: 1.5rem;
}

.theme-kids-dots {
  background-color: var(--bg-canvas);
  background-image: radial-gradient(
    color-mix(in srgb, var(--accent-primary) 12%, transparent) 1.25px,
    transparent 1.25px
  );
  background-size: 18px 18px;
}

/* Double-Bezel ("Doppelrand") nested card framing */
.kids-bezel-shell {
  padding: 6px;
  border-radius: 1.75rem;
  background-color: color-mix(in srgb, var(--accent-tint) 70%, var(--bg-subtle));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 6px 20px rgba(15, 23, 42, 0.05);
}
.kids-bezel-core {
  border-radius: 1.375rem;
  background-color: var(--bg-surface);
}
```

---

## 4. Animated Learning Companion & Decluttered Kids UX (`v2.9.4`)

1. **Animated Interactive SVG Duo (`PulseOwieAvatar.jsx`):**
   - Renders **Pulse** (mini robot whose accents inherit `var(--accent-primary)` and heartbeat visor glows) & **Owie** (friendly owl with round glasses & grad cap).
   - 5 GPU-safe mood animations (`idle`, `talking`, `thinking`, `celebrate`, `encourage`) with natural eye blinks, breathing float, and `prefers-reduced-motion` support.
2. **Reduced Button Count (~50% Fewer Controls, `≥ 44px` Touch Targets):**
   - **Course Intro (`KidsCourseMissionCard`):** Double-Bezel card with animated Pulse & Owie (equipped gear overlays *Explorer Goggles*, *Formula Shield*, *Math Crown*) + 1 `44×44px` `🔊` Listen button.
   - **Concept Stage (`KidsDialogueStage`):** Tap anywhere on the card to advance the 3-beat conversation (`Pulse → Owie → Pulse & Owie`), with only **1 explicit button** (`44×44px` `🔊` Listen). Hide redundant chapter-chip rows when the Module picker is already in the top bar.
   - **Quiz Stage (`KidsQuizHelperBar`):** Non-overlapping inline helper row directly under the quiz choices (never covers Option D!) with animated Pulse & Owie + **1 plain-language button** (`"Remove 1 wrong answer"` / `"Buang 1 jawapan salah"`).
   - **Lab & Notes (`KidsMiniBuddy`):** Single compact floating animated buddy at bottom-right; tap once for a brief auto-dismissing tip bubble.
3. **Quiz Progress Line Rule (All Courses — School & Professional):** Keep the top progress bar in `--accent-primary` while studying and answering quiz questions (`25% → 50% → 75% → 95%`), and switch to **100% solid green (`#059669`) + Confetti ONLY after the quiz/chapter is actually passed**.
