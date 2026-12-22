# CoPED PULSE — Code Design Map

This document shows **exactly where every design file lives** in this repository so you can inspect the current UI, extract tokens or copy into Google Stitch, and map Stitch designs back into code.

---

## 1. Design Documentation (Start Here)

| File | What It Defines |
|---|---|
| `docs/design/DESIGN_STANDARDS.md` | **Newest Approved Standard** — Project POV, Daylight Light-First palette (`#F8FAFC` canvas, Academic Cobalt `#1D4ED8`, `1px` `#E2E8F0` borders), `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono`, opt-in Soft Slate dark mode, UX copy rules, and 2-pass pre-ship audit. |
| `docs/DESIGN_SYSTEM_AND_ARCHITECTURE.md` | **Web LMS Architecture & Flat Poster Guide** — The 4 Non-Negotiable Rules (Zero Shadows, Zero Gradients, Zero Blurs, Zero Em-Dashes), 6-Color Course Theme System, Staff & Learner workflows, and component directory map. |
| `docs/design/stitch/DESIGN.md` | **Google Stitch Design System** — Unified, Stitch-ready semantic specification synthesized from both docs and CSS tokens. |

> **Important Note on the Two Theme Files in the Repo:**
> - The **Android / Mobile App** (`android/web/src/index.css`) already implements the newer **`docs/DESIGN_STANDARDS.md`** palette (`#1D4ED8` Cobalt, `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono`, `1px` hairline borders, optional `.theme-dark`).
> - The **Laravel Web App** (`resources/css/app.css`) currently uses the **Flat Design Poster System** (`#3B82F6` Royal Blue, `#111827` Ink, `Outfit` + `Instrument Sans`, `2px` borders).
> - Both share the same flat, zero-shadow, zero-gradient, zero-blur philosophy.

---

## 2. Web LMS Design Code (Laravel + Inertia + React + Tailwind v4)

### Global Tokens, Fonts & Shell
- `resources/css/app.css` — Tailwind v4 `@theme` fonts (`Instrument Sans`, `Outfit`, `Cambria Math`), color tokens, math typography helpers, and flat micro-animation keyframes (`fadeIn`, `scaleIn`, `popCheck`, `pulseDot`).
- `resources/views/app.blade.php` — HTML document shell, `@fonts`, viewport meta, PWA manifest link, and Vite entry.
- `resources/js/images/logo.png` — Official CoPED PULSE logo image.

### Reusable Flat Design System Kit (`resources/js/Components/flat/`)
- `resources/js/Components/flat/CourseLogoBadge.jsx` — 6-color flat course theme palette (`blue`, `emerald`, `amber`, `navy`, `rose`, `charcoal`), `BookIcon`, and legacy category aliases.
- `resources/js/Components/flat/FlatButton.jsx` — Standardized flat button variants (`primary`, `secondary`, `dark`, `accent`, `outline`, `onBlue`, `outlineWhite`).
- `resources/js/Components/flat/FlatCard.jsx` — Solid-block flat card tones and `FlatIconBadge`.
- `resources/js/Components/flat/FlatInput.jsx` — Gray-fill input with label-above, password toggle, focus border, and inline error below.
- `resources/js/Components/flat/FlatSection.jsx` — Page section background wrapper.
- `resources/js/Components/flat/CatalogCourseCard.jsx` — Responsive mobile/desktop course catalog card with expandable details and enroll/continue CTA.
- `resources/js/Components/flat/LearnerDashboard.jsx` — Learner overview cards and progress widgets.
- `resources/js/Components/flat/CourseActionsMenu.jsx` — Overflow `⋯` dropdown menu for course actions.
- `resources/js/Components/flat/CourseBackLink.jsx` — Standardized back navigation link.
- `resources/js/Components/flat/SortMenu.jsx` — Sortable control menu.
- `resources/js/Components/flat/icons.jsx` — Custom flat SVG icon library.

### Shared Chrome & Layouts
- `resources/js/Layouts/design_v1/LearnerLayout.jsx` — Active learner top navbar, flash banners, mobile 4-tab bottom bar, and flat chat alerts modal.
- `resources/js/Layouts/design_v1/StaffLayout.jsx` — Active instructor/coordinator top navbar, role badge, flash banners, and mobile 4-tab bottom bar.
- `resources/js/Components/ChatNotificationBell.jsx` — Unread course chat indicator and dropdown.
- `resources/js/Components/UserProfileDropdown.jsx` — Account menu and sign-out control.
- `resources/js/Components/FormattedGuide.jsx` — Formatted lesson guide renderer.

### Active Web Pages (`resources/js/Pages/design_v1/` — Rendered by `routes/web.php`)
- **Public & Account:**
  - `resources/js/Pages/design_v1/Welcome.jsx` — Landing page (flat geometric hero + learner/instructor workflow).
  - `resources/js/Pages/design_v1/Auth/Login.jsx` — Sign-in screen.
  - `resources/js/Pages/design_v1/Auth/Register.jsx` — Registration screen.
  - `resources/js/Pages/design_v1/Profile/Edit.jsx` — User profile & password management.
- **Learner Screens:**
  - `resources/js/Pages/design_v1/Learner/Catalog.jsx` — Course discovery catalog, filters, search, and enroll modal.
  - `resources/js/Pages/design_v1/Learner/Portal.jsx` — Learner dashboard ("My Courses"), KPI stats, resume card, and enrollment list/grid.
  - `resources/js/Pages/design_v1/Learner/Course/Introduction.jsx` — Course overview & syllabus before starting.
  - `resources/js/Pages/design_v1/Learner/Course/Learn.jsx` — 3-Zone Learning Theater (`Partials/VideoPlayer.jsx`, `CurriculumSidebar.jsx`, `RightSidebar.jsx`, `DiveDeeper.jsx`, `FeedbackBar.jsx`, `MathPlayground.jsx`, `KssmManipulatives.jsx`).
  - `resources/js/Pages/design_v1/Learner/Course/Module.jsx` — Module study & quiz view.
  - `resources/js/Pages/design_v1/Learner/Course/Certificate.jsx` — Single-page print-optimized verifiable certificate.
- **Staff / Instructor Screens:**
  - `resources/js/Pages/design_v1/Staff/Dashboard.jsx` — Instructor KPI cards (`StatCard.jsx`), Live/Draft course tabs, and "Needs Attention" learner feed.
  - `resources/js/Pages/design_v1/Staff/Courses/Index.jsx` — Compact sortable course management table (`Partials/CourseRow.jsx`).
  - `resources/js/Pages/design_v1/Staff/Courses/Create.jsx` — 3-step course creation wizard.
  - `resources/js/Pages/design_v1/Staff/Courses/Edit.jsx` — Course settings, modules (`ModuleCard.jsx`, `ModuleForm.jsx`), and publishing hub.
  - `resources/js/Pages/design_v1/Staff/Courses/Show.jsx` — Course detail overview.
  - `resources/js/Pages/design_v1/Staff/Modules/Edit.jsx` — Module Studio (Materials, Practice Quiz, Final Assessment with `QuestionCard.jsx`, `QuestionForm.jsx`, `QuestionEditForm.jsx`, `CurrentFileCard.jsx`).
  - `resources/js/Pages/design_v1/Staff/Assessments/Index.jsx` — Assessment overview.
  - `resources/js/Pages/design_v1/Staff/Organization/Show.jsx` — Coordinator site administration view.

> **Legacy Folders (Do Not Use as Primary Reference):**
> - `docs/archive/design-ver-1/` — Older archived snapshot of layouts/pages.
> - `resources/js/Pages/Staff/`, `resources/js/Pages/Learner/`, `resources/js/Pages/Auth/`, `resources/js/Layouts/StaffLayout.jsx` — Superseded by `resources/js/Pages/design_v1/` and `resources/js/Layouts/design_v1/`.

---

## 3. Android / Mobile App Design Code (`android/web/src/`)

This mobile app (React + Tailwind v4 + Phosphor Icons) follows `docs/DESIGN_STANDARDS.md` directly:

### Mobile Tokens & Styling
- `android/web/src/index.css` — Full CSS custom property theme (`:root` Daylight Light + `.theme-dark` Soft Slate), `Plus Jakarta Sans` / `DM Sans` / `JetBrains Mono`, `100dvh` viewport lock, `16px` mobile input lock, and `gentlePulse` pathway node animation.

### Mobile Components (`android/web/src/components/`)
- `BottomDock.jsx` — 5-tab bottom navigation (`Catalog`, `Pathways`, `My Courses`, `Search`, `Profile`) with Phosphor Icons and `#EFF6FF` active pill.
- `BottomSheet.jsx` — Mobile flat modal bottom sheet.
- `BrandMark.jsx` — CoPED PULSE mobile brand mark.
- `SubjectVisual.jsx` — Clean subject visuals for courses.
- `CourseActionModals.jsx` & `CourseActionsMenu.jsx` — Rating modal, unenroll confirm modal, and action sheet.
- `SettingsModal.jsx` — Light / Dark / System appearance switcher and preferences.
- `SpotlightTutorial.jsx` — First-time user guided spotlight overlay.

### Mobile Screens (`android/web/src/screens/`)
- `SplashScreen.jsx` — App launch splash screen.
- `WelcomeLoginScreen.jsx` — Sign-in / Register / Explore-first guest modal.
- `CourseFocusOnboardingScreen.jsx` — Interest / study-focus picker for new learners.
- `CourseIntroductionScreen.jsx` — Mobile course syllabus and enrollment view.
- `LessonPlayer.jsx` — Interactive mobile lesson player (including Python runner / KSSM math activities and quizzes).
- `tabs/DiscoverTab.jsx` — Mobile Catalog & featured courses.
- `tabs/CareerTab.jsx` — Role-based career pathways picker and roadmap.
- `tabs/LearnTab.jsx` — "My Courses" active enrollments, streak, XP, and continue-learning card.
- `tabs/SearchTab.jsx` — Instant course search and topic filters.
- `tabs/ProfileTab.jsx` — Learner profile, earned certificates, and settings trigger.
