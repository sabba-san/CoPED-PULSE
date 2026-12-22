# Google Stitch Usage Guide & Ready-to-Paste Prompts

## How to Use These Files in Google Stitch

1. Open **[labs.google/stitch](https://labs.google/stitch)** and start a new project (choose **Web** for Laravel LMS screens or **Mobile** for Android companion screens).
2. **Load the Design System first:** Copy the full contents of `docs/design/stitch/DESIGN.md` and paste it as your project Design System / Design Guidelines (or include it at the top of your first Stitch prompt).
3. **Generate one screen at a time** using the screen prompts below so every screen shares the exact same CoPED PULSE tokens, typography, and flat hairline aesthetic.
4. **Export / Sync back to code:** Check `docs/design/stitch/CODE_DESIGN_MAP.md` to see the exact `.jsx` file in `resources/js/Pages/design_v1/` (Web) or `android/web/src/screens/` (Mobile) that corresponds to the Stitch screen you designed.

---

## Ready-to-Paste Web LMS Prompts (Desktop 1440px)

### 1. Landing Page (`resources/js/Pages/design_v1/Welcome.jsx`)
```text
Design the CoPED PULSE (UUM) web landing page using the attached DESIGN.md.
- Top bar (64px, opaque #FFFFFF, 1px #E2E8F0 bottom border): CoPED PULSE wordmark left, "Log in" text link and single solid #1D4ED8 Cobalt "Start free" button right.
- Asymmetric 2-column Hero (not centered): Left column has Plus Jakarta Sans headline "Publish courses. Enroll in seconds. Prove completion.", concise 1-sentence subtitle in DM Sans, and a single primary Cobalt CTA button ("Start free") plus a quiet outline "Log in" button. Right column shows a flat geometric UI preview card displaying Module 1, Module 2, and an 80% Emerald progress bar with zero shadows and zero gradients.
- Below hero: 2-column alternating editorial workflow blocks (NOT 3 equal cards): one row for Learners (Browse catalog, study interactive lessons, earn verifiable UUM certificate) and one row for Instructors (Build modules, add quizzes, track cohort completion).
- Strict rules: zero drop shadows, zero gradients, zero blurs, zero emojis, no em-dashes.
```

### 2. Learner Course Catalog (`resources/js/Pages/design_v1/Learner/Catalog.jsx`)
```text
Design the CoPED PULSE Learner Course Catalog web screen using the attached DESIGN.md.
- Sticky white top bar with "CoPED PULSE", active "Browse Catalog" pill, "My Courses" link, notification bell icon, and user avatar dropdown ("Nadia Rahman").
- Clean header row with title "Course Catalog", instant search input (#F1F5F9 fill, clear button), and flat filter pills ("All", "Free Institutional", "Commercial", "KSSR & KSSM", "Career Tech").
- 3-column responsive grid of flat course cards (#FFFFFF, 1px #E2E8F0 border, 12px radius, zero shadows). Each card has:
  - Top solid color header block from the 6-color course theme palette (#3B82F6 Royal Blue, #10B981 Emerald, #F59E0B Amber, #1E3A8A Navy) with a crisp white line book icon and "UUM · CoPED" label.
  - Status pill ("Enrolled" in Emerald tint or "Not Enrolled" in Slate tint).
  - Course title (e.g., "Python for Applied Analytics", "KSSM Tingkatan 1 Matematik", "CAPM Project Fundamentals"), instructor name ("Dr. Faridah Hassan"), metadata separated by middle dots ("2026/2027 · 6 modules · RM 150.00"), and a collapsible "Course Details" row.
  - Single solid CTA button at bottom: Emerald "Continue" for enrolled courses or Cobalt #1D4ED8 "Enroll Free" / "Subscribe · RM 150.00" for unenrolled courses.
```

### 3. 3-Zone Learning Theater (`resources/js/Pages/design_v1/Learner/Course/Learn.jsx`)
```text
Design the CoPED PULSE 3-Zone Learning Theater desktop screen (1440px wide) using the attached DESIGN.md.
- Minimal top bar: back link "My Courses", course title "KSSM Tingkatan 1 Matematik", inline Emerald progress bar ("68% complete" in JetBrains Mono tabular-nums), and clean tab toggle.
- 3 crisp opaque columns separated by 1px #E2E8F0 borders (zero shadows, zero blurs):
  - Left column (280px): Curriculum Navigator listing collapsible modules and lessons with Emerald checkmarks for completed items and a Cobalt #EFF6FF highlight for the active lesson ("Bab 2: Faktor dan Gandaan").
  - Center column (flexible): 16:9 clean video / interactive learning canvas, followed by lesson title, concise DM Sans explanation, interactive practice quiz card with radio options and a single solid Cobalt "Check Answer" button.
  - Right column (320px): Tabbed study panel ("Notes", "Course Chat", "Dive Deeper") with clean message list and flat #F1F5F9 input composer at the bottom.
```

### 4. Instructor Dashboard (`resources/js/Pages/design_v1/Staff/Dashboard.jsx`)
```text
Design the CoPED PULSE Instructor Dashboard desktop screen using the attached DESIGN.md.
- Sticky top bar: "CoPED PULSE" + subtle "Instructor" badge, nav links ("Dashboard" active, "My courses", "Site administration"), notification bell, profile menu.
- Page header: "Instructor Dashboard" left, single solid Cobalt "#1D4ED8" "+ New Course" button right.
- Top KPI strip: 3 clean flat stat blocks separated by 1px #E2E8F0 borders showing "Active Courses (8)", "Total Learners (342)", and "Avg Completion (76%)" using JetBrains Mono tabular-nums and crisp line icons.
- Asymmetric 2-column main body (8 cols left / 4 cols right):
  - Left ("Your Courses"): Segmented tabs "Live (5)" and "Drafts (3)", compact flat course rows showing colored book tile, title, middle-dot metadata ("2026/2027 · 48 learners · 5 modules"), inline Emerald cohort progress bar, single solid button ("Edit" for Live or Emerald "Deploy Live" for Draft), and a quiet "···" overflow menu.
  - Right ("Needs Attention"): Filter pills ("All", "Pending quizzes", "Completed") and compact 2-line learner activity rows with progress percentages and relative times.
```

### 5. Verifiable Certificate (`resources/js/Pages/design_v1/Learner/Course/Certificate.jsx`)
```text
Design the CoPED PULSE printable Verifiable Certificate screen using the attached DESIGN.md.
- Light #F8FAFC canvas with a top action bar ("Back to My Courses" outline button, single solid Cobalt "Print / Save PDF" button).
- Centered formal landscape single-page university certificate (#FFFFFF surface, crisp 2px #0F172A outer frame with 1px #E2E8F0 inner border, zero shadows, zero gradients):
  - Header: "UNIVERSITI UTARA MALAYSIA · CoPED PULSE" with clean academic crest mark.
  - Main statement: "Certificate of Completion", learner full name "Nadia Rahman" in bold Plus Jakarta Sans, course title "Python for Applied Analytics", completion date "01 Dec 2026".
  - Footer: 2 formal signature lines on left/center and a verification block on right displaying monospace ID "COPED-104-12" in JetBrains Mono and a clean verification seal badge.
```

---

## Ready-to-Paste Mobile App Prompts (Android 390×844)

### 6. Mobile Discover / Catalog Tab (`android/web/src/screens/tabs/DiscoverTab.jsx`)
```text
Design the CoPED PULSE mobile Discover / Catalog screen (390x844) using the attached DESIGN.md (Daylight Light-First palette, #F8FAFC canvas, #1D4ED8 Cobalt accent, Plus Jakarta Sans + DM Sans + JetBrains Mono, zero shadows, zero gradients, zero emojis).
- Compact header: CoPED PULSE mark, institution selector pill ("UUM CoPED"), and settings gear icon.
- Horizontal scrollable filter chips ("All", "Career Skills", "KSSM Math", "Free", "Certified").
- Featured "Continue Learning" strip at top with 1px #E2E8F0 border, course title "Python for Applied Analytics", 62% Emerald progress bar, and single Cobalt "Resume" button.
- Vertical list of flat course cards (16px horizontal gutter, 16px internal padding, 1px #E2E8F0 border, 14px radius): crisp subject thumbnail left, course title, middle-dot metadata ("6 lessons · Free"), and enrollment status pill.
- Fixed 5-tab bottom dock (64px height, #FFFFFF, 1px #E2E8F0 top border): Catalog (active with #EFF6FF pill and filled #1D4ED8 icon), Pathways, My Courses, Search, Profile.
```

### 7. Mobile My Courses / Learn Tab (`android/web/src/screens/tabs/LearnTab.jsx`)
```text
Design the CoPED PULSE mobile "My Courses" screen (390x844) using the attached DESIGN.md.
- Header: "My Courses" with compact learning streak pill ("5-day streak" in Warm Amber tint #FFFBEB / #92400E) and XP readout ("240 XP" in JetBrains Mono).
- Primary active course card: "Python for Applied Analytics", next lesson "Interactive Python Runner", Emerald flat progress bar ("45%"), and full-width 48px Cobalt #1D4ED8 "Continue Lesson" CTA.
- Below: clean vertical learning pathway list showing enrolled courses with 1px #E2E8F0 dividers, completion counts ("2 of 5 modules"), and subtle overflow menu ("···").
- Fixed 5-tab bottom dock with "My Courses" active. Zero drop shadows, zero gradients, zero emojis.
```

### 8. Mobile Interactive Lesson Player (`android/web/src/screens/LessonPlayer.jsx`)
```text
Design the CoPED PULSE mobile Interactive Lesson Player screen (390x844) using the attached DESIGN.md.
- Top bar: Close/back arrow button (44x44 tap target), segmented flat progress bar across the top showing lesson steps (3 of 5 filled in #059669 Emerald), and step counter "3/5" in JetBrains Mono.
- Scrollable lesson body (#FFFFFF cards on #F8FAFC canvas, 1px #E2E8F0 borders):
  - Lesson title "Working with Loops in Python" in Plus Jakarta Sans.
  - Short, human-friendly explanation in 16px DM Sans (max 3-4 lines).
  - Clean interactive code block in JetBrains Mono on #F1F5F9 surface with editable line highlight and an outline "Run Code" button plus inline output area.
  - Quick check question card with 3 full-width selectable answer tiles (48px min height, 1px #E2E8F0 border, selected tile uses #EFF6FF fill and 2px #1D4ED8 border).
- Sticky bottom bar (#FFFFFF, 1px #E2E8F0 top border): single full-width 48px solid Cobalt #1D4ED8 "Check & Continue" button.
```

---

## Quick Stitch Checklist Before Exporting

- [ ] No drop shadows, glows, gradients, or glassmorphism blurs crept into the generated screen.
- [ ] Every card or row has **at most one** solid primary CTA button.
- [ ] All icons are uniform line/filled vector icons (zero emojis).
- [ ] Metadata uses middle dots (`·`) and zero em-dashes (`—`).
- [ ] Typography uses `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` (or `Outfit` + `Instrument Sans` if matching existing Web screens), never `Inter`.
- [ ] Mobile screens maintain `16px` outer gutters and `44px`–`48px` tap targets.
