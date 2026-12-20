# Design System: CoPED PULSE (UUM Applied Learning & Skills Platform)

> **Organization:** Universiti Utara Malaysia (UUM) · CoPED PULSE  
> **Purpose:** Single source of truth for generating Web LMS and Mobile App screens in **Google Stitch** (`labs.google/stitch`).  
> **Derived from:** `docs/DESIGN_STANDARDS.md`, `docs/DESIGN_SYSTEM_AND_ARCHITECTURE.md`, `resources/css/app.css`, and `android/web/src/index.css`.

---

## 1. Visual Theme & Atmosphere

CoPED PULSE is an institutional yet human-friendly Learning Management System serving two real audiences: working professionals upskilling for career certificates and Malaysian school students (KSSR / KSSM) preparing for exams with interactive lessons.

- **Mood:** Daylight editorial clarity meets Swiss flat poster craft. Calm, structured, trustworthy, and approachable for learners of all ages (familiar to users of Coursera, edX, or Moodle, without corporate bloat).
- **Density:** Daily App Balanced (`5 / 10`) for learner discovery, onboarding, and reading; Cockpit Focused (`7 / 10`) for instructor course management tables and the 3-zone learning theater.
- **Variance:** Offset Asymmetric (`6 / 10`) on marketing, catalog, and hero surfaces; Disciplined Structured Grid (`4 / 10`) on dashboards, curriculum trees, and printable certificates.
- **Motion:** Fluid Crisp CSS (`5 / 10`) — tactile push feedback, clean micro-transitions, zero flashy physics or blurs.
- **Core Surface Philosophy (Flat Poster & Hairline System):** Depth is created purely through surface contrast, clean spacing, and crisp `1px`–`2px` solid borders. Never use drop shadows, gradients, or glassmorphism blurs.

---

## 2. Color Palette & Roles

CoPED PULSE uses a **Light-First Daylight Palette** as its primary standard (`docs/DESIGN_STANDARDS.md` & Android app) with **Academic Cobalt** as the single primary accent.

### Primary Daylight Palette (Default — Light Mode)
- **Daylight Canvas** (`#F8FAFC`) — Primary page and viewport background
- **Pure Surface** (`#FFFFFF`) — Cards, navigation bars, modals, and main reading surfaces
- **Subtle Slate Fill** (`#F1F5F9`) — Input fills, inactive filter chips, secondary panels, table headers
- **Hairline Border** (`#E2E8F0`) — `1px` crisp structural borders on cards, dividers, and bottom docks
- **Strong Border** (`#CBD5E1`) — Hover borders and emphasized container outlines
- **Slate Ink** (`#0F172A`) — Primary headings and body text (never use pure black `#000000`, and never use `#0F172A` as large solid black hero/card slabs)
- **Secondary Slate** (`#475569`) — Descriptions, instructor names, supporting labels
- **Muted Slate** (`#64748B`) — Metadata, timestamps, secondary icons, placeholders
- **Academic Cobalt (Primary Accent)** (`#1D4ED8`) — Primary CTAs, active tabs, focus rings, key links (hover/press `#1E40AF`, soft tint `#EFF6FF`, tint border `#BFDBFE`, tint text `#1E40AF`)

### Semantic Status Colors
- **Mastery Emerald** (`#059669` / Web `#10B981`) — Published/Live badges, enrollment confirmed, progress bars, completion checkmarks (soft fill `#ECFDF5`, border `#A7F3D0`, text `#065F46`)
- **Warm Amber** (`#D97706` / Web `#F59E0B`) — Draft status badges, pending quiz alerts, learning streaks, warnings (soft fill `#FFFBEB`, border `#FDE68A`, text `#92400E`)
- **Alert Crimson** (`#DC2626`) — Inline form errors, destructive delete confirmation buttons (soft fill `#FEF2F2`, border `#FECACA`)

### Optional Opt-In Dark Mode (Settings Toggle — Mobile / Future Web)
- **Soft Slate Canvas** (`#0F172A`) — Dark viewport background (never pitch-black `#000000` or `#0A0E17`)
- **Elevated Slate Surface** (`#1E293B`) — Cards, sheets, and navigation bars
- **Subtle Dark Fill** (`#273548`) — Input backgrounds and muted pills
- **Slate Hairline** (`#334155`) — `1px` structural borders
- **Dark Mode Cobalt Accent** (`#3B82F6`) — Primary CTAs and active indicators (soft tint `#172554`, text `#93C5FD`)
- **Crisp Light Ink** (`#F8FAFC`) — Primary text (`#CBD5E1` secondary, `#94A3B8` muted)

### Web LMS Legacy / Course Theme Palette (`CourseLogoBadge.jsx`)
Courses use one of 6 solid flat color tiles paired with a universal academic book icon and `UUM · CoPED` label (never gradients or stock photos as course thumbnails):
- **Royal Blue** (`#3B82F6`, white text, soft badge `#EFF6FF`) — AI & Computing
- **Emerald Green** (`#10B981`, white text, soft badge `#ECFDF5`) — Cybersecurity & Applied Tech
- **Warm Amber** (`#F59E0B`, `#111827` text, soft badge `#FFFBEB`) — Project Management / CAPM
- **Deep Navy** (`#1E3A8A`, white text, soft badge `#EFF6FF`) — Maritime & Institutional
- **Crimson Rose** (`#E11D48`, white text, soft badge `#FFF1F2`) — Specializations
- **Classic Ink** (`#111827`, white text, soft badge `#F3F4F6`) — General / Core Curriculum

*(Note: Existing Web LMS pages in `resources/css/app.css` currently use `#3B82F6` primary, `#111827` Classic Ink, `#F9FAFB` canvas, and `2px` `#E5E7EB` borders. When redesigning or extending in Stitch, align new screens to the **Daylight Academic Cobalt (`#1D4ED8`)** standard above unless explicitly matching legacy Web pages.)*

---

## 3. Typography Rules

### Primary Type System (Approved Standard & Mobile App)
- **Display & Headings / UI Controls:** `Plus Jakarta Sans` — Weight `600` (SemiBold) to `700` (Bold), sentence case, tight tracking (`-0.02em`) on page titles. Hierarchy comes from weight, scale, and slate contrast, never screaming all-caps banners.
- **Body & Lesson Reading:** `DM Sans` — Weight `400` (Regular) to `500` (Medium), comfortable `15px`–`16px` size (`1rem`), relaxed line-height (`1.6`), max reading measure `65ch`.
- **Code, Numbers & Verification IDs:** `JetBrains Mono` with `tabular-nums` — Used for certificate verification IDs (`COPED-104-12`), progress percentages, course counts, code runners, and timestamps.

### Existing Web LMS Type System (For Web Consistency)
- **Display:** `Outfit` (`700`–`800` weight, tight tracking)
- **Body:** `Instrument Sans` (`400`–`600` weight)
- **Math Mode:** `Cambria Math` / `STIX Two Math` (italicized variables `.math-var` for KSSM / KSSR math lessons)

### Typography Constraints
- **Banned Fonts:** `Inter`, `Roboto` defaults, and generic serif fonts (`Times New Roman`, `Georgia`, `Garamond`) in application UI.
- **Metadata Formatting:** Separate inline metadata with middle dots (`·`), e.g. `2026/2027 · RM150.00 · 4 modules`. Never use em-dashes (`—`) in UI strings.
- **Responsive Scale:** Display headlines scale smoothly via `clamp(1.5rem, 3vw, 2.5rem)`. Mobile inputs stay at `16px` minimum to prevent iOS/Android auto-zoom.

---

## 4. Component Stylings

- **Buttons (Single Solid Button Rule):**
  - Every card, table row, or toolbar permits **at most one** solid primary button (`#1D4ED8` Cobalt fill with white text, or `#059669` Emerald for "Deploy Live" / "Continue Learning").
  - Companion actions must be outline (`1px` border `#CBD5E1`, `#0F172A` text) or quiet ghost text buttons.
  - Tactile press feedback (`scale(0.98)` on active), `44px`–`48px` minimum tap target height, medium rounded corners (`8px`–`12px`), zero shadows, zero outer glows.
- **Cards & Containers:**
  - Crisp opaque `#FFFFFF` surface with a single `1px` `#E2E8F0` border (or `2px` `#E5E7EB` in Web Flat Poster mode) and `12px`–`16px` rounded corners.
  - Zero drop shadows. Zero boxes-inside-boxes nesting. Use spacing, `1px` horizontal dividers, and typography weight to organize dense sections.
  - Course cards pair a solid-color academic book tile (`CourseLogoBadge`) or clean subject illustration (`SubjectVisual`) with enrollment status pill, title, instructor name, expandable course details, and a single bottom CTA.
- **Inputs & Forms:**
  - Clear `Plus Jakarta Sans` label positioned directly above the input (never floating labels).
  - Subtle slate fill (`#F1F5F9`) idle, transitioning to `#FFFFFF` with a crisp `2px` `#1D4ED8` focus border.
  - Optional helper text only if it adds genuinely new information; inline `#DC2626` error text directly below the input.
- **Status Badges & Pills:**
  - Compact rounded pills (`6px`–`9999px`) with tinted fill and `1px` matching border:
    - `Live` / `Enrolled` / `Completed`: Emerald tint (`#ECFDF5` bg, `#065F46` text, `#A7F3D0` border)
    - `Draft` / `In Progress` / `Streak`: Amber tint (`#FFFBEB` bg, `#92400E` text, `#FDE68A` border)
    - `Archived` / `Not Enrolled`: Slate tint (`#F1F5F9` bg, `#475569` text, `#CBD5E1` border)
- **Progress Bars:**
  - Flat horizontal track (`6px`–`8px` height, `#E2E8F0` track, `#059669` Emerald or `#1D4ED8` Cobalt fill, rounded pill ends, `tabular-nums` percentage readout beside it).
- **Navigation Chrome:**
  - **Web Top Bar:** Sticky opaque `#FFFFFF`, `64px` height, `1px` bottom border (`#E2E8F0`), CoPED PULSE logo + wordmark left, clean text/pill nav links (`Browse Catalog`, `My Courses` for learners; `Dashboard`, `My courses`, `Site administration` for staff), notification bell and profile dropdown right.
  - **Mobile Bottom Dock (5 Tabs):** Fixed opaque `#FFFFFF` bar (`max-width: 460px`, `64px` height + safe-area bottom), `1px` top border (`#E2E8F0`). Tabs: `Catalog`, `Pathways`, `My Courses`, `Search`, `Profile`. Active tab uses a soft `#EFF6FF` pill behind a filled `#1D4ED8` line icon (Phosphor Icons style) — zero emoji icons.
- **Modals & Bottom Sheets:**
  - Opaque `#FFFFFF` surface, `1px`–`2px` dark/slate border over a flat semi-transparent backdrop (`rgba(15, 23, 42, 0.45)`, zero backdrop blur). Destructive modals name the exact course/item being deleted.
- **Loading, Empty & Error States:**
  - **Loaders:** Flat skeletal shimmer rectangles matching the exact card/row dimensions — no generic circular spinners.
  - **Empty States:** Purposeful illustration + 1 short plain-language sentence + 1 direct recovery CTA (e.g., "Clear filters" or "Browse courses").
  - **Error States:** Plain-language explanation of what happened and an immediate 1-click retry/recovery action.

---

## 5. Layout Principles & Responsive Rules

- **Grid-First Structure:** Use CSS Grid with max-width containment (`1280px` standard web, `1680px` wide learning theater, `460px` mobile app frame). Never use flexbox percentage math.
- **Hero Sections (Landing / Welcome):** Asymmetric 2-column split (headline, concise value line, single primary CTA on left; clean geometric flat LMS block preview on right). Never center-stack generic hero banners.
- **Feature / Catalog Layouts:** Avoid generic 3-equal-card marketing clichés on landing pages (prefer 2-column editorial splits or asymmetric feature blocks). For course catalogs and management views, use responsive 2-column / 3-column card grids or compact sortable tables with generous `16px`–`24px` gutters.
- **3-Zone Learning Theater (Web Desktop):**
  1. **Left Zone:** Collapsible module & lesson curriculum navigator with completion checkmarks.
  2. **Center Zone:** Distraction-free 16:9 video player / interactive KSSM math playground / inline practice quiz.
  3. **Right Zone:** Tabbed contextual drawer for study notes, course Q&A chat, and "Dive Deeper" resources.
- **Printable Certificate View:** Single-page formal university credential (`UUM · CoPED PULSE`) with clean border frame, learner name, course title, completion date, monospace verification hash (`COPED-{enrollment_id}-{course_id}`), and signature seals.
- **Strict Mobile Rules (`< 768px`):**
  - Collapse all multi-column layouts to a single column with `16px` horizontal padding.
  - Zero horizontal overflow (`overflow-x: hidden`).
  - Full-height screens use `min-h-[100dvh]` (never `100vh`).
  - All interactive controls maintain `44px`–`48px` minimum touch targets.

---

## 6. Motion & Interaction

- **Restrained Tactile Feel:** Micro-animations communicate state change, never decoration.
- **Allowed Properties Only:** Animate exclusively `transform` and `opacity` (never `top`, `left`, `width`, `height`).
- **Timing Curves:** Crisp ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`, `150ms`–`250ms`) for enter/exit, press scale (`active:scale-[0.98]`), completion checkmark pop (`250ms`), and gentle node ring pulse (`2.2s` infinite) on the active lesson node in a learning pathway.
- **Accessibility:** Respect `prefers-reduced-motion: reduce` by disabling looping pulses and entrance shifts.

---

## 7. Anti-Patterns (Strictly Banned)

NEVER include any of the following in Stitch-generated screens for CoPED PULSE:
- **Zero Drop Shadows:** No `box-shadow`, floating cards, or elevated glow effects.
- **Zero Gradients:** No linear/radial gradients on backgrounds, buttons, badges, or display text.
- **Zero Blurs:** No glassmorphism (`backdrop-blur`), frosted navbars, or blurred modal overlays.
- **Zero Em-Dashes in UI Copy:** Never write `—` in interface labels, subtitles, or metadata. Use `·` or `-`.
- **Zero Emojis in UI Chrome:** Replace all emojis (`📚`, `🏠`, `💬`, `👤`, `🎉`) with crisp uniform stroke SVG icons (Phosphor / Lucide style).
- **No AI Purple/Neon Palettes:** Strictly forbid indigo-purple gradients, cyan glows, or dark-mode neon cards.
- **No Pure Black (`#000000`) or Heavy Black Slabs:** Use `#0F172A` for ink text; do not turn entire hero sections or cards into heavy solid black blocks.
- **No `Inter` Font or Generic Serifs:** Stick to `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` (or `Outfit` + `Instrument Sans` for legacy Web sync).
- **No Gratuitous All-Caps Eyebrows:** Do not put tiny uppercase monospace tags above every single section heading.
- **No Boxes Inside Boxes:** Avoid nested bordered cards inside bordered cards; use spacing and `1px` dividers.
- **No AI Copywriting Clichés:** Ban "Elevate", "Seamless", "Unleash", "Unlock the power of", "Next-Gen", "Comprehensive solution", and "It's not X, it's Y".
- **No Generic Placeholder Data:** Use realistic Malaysian / UUM CoPED courses and names (e.g., *Python for Applied Analytics*, *KSSM Tingkatan 1 Matematik*, *CAPM Project Fundamentals*, *Nadia Rahman*, *Dr. Faridah Hassan*, `RM 150.00`, `2026/2027`).
- **No Filler Scroll Prompts:** Never add "Scroll to explore", "Swipe down", or bouncing chevron arrows.
