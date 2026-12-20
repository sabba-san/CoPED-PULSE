# CoPED PULSE (`copedpulse20.apk` · v2.1.0) — Google Stitch Design System & Screen Prompts

> **Organization:** Universiti Utara Malaysia (UUM) · CoPED PULSE  
> **Target:** Mobile Android App (`390×844` viewport, `430px` max-width container)  
> **Source of Truth:** Matches `copedpulse20.apk` (`v2.1.0`, commit `623309b`)

---

## 1. Visual Theme & Atmosphere

**CoPED PULSE** is an institutional yet approachable mobile learning companion serving two audiences: working professionals earning UUM CoPED micro-credentials (`Python`, `Generative AI`, `CAPM®`, `Maritime Cybersecurity`) and Malaysian school students (`KSSM` / `KSSR` Mathematics).

- **Atmosphere:** Daylight Swiss flat clarity with tactile planar colorways. Calm, structured, and high-contrast—zero corporate bloat, zero generic AI purple/neon glows, zero drop shadows, and zero glassmorphism blurs.
- **Frameless Top-Canvas Architecture (`v2.1.0`):** No boxed sticky top navigation bar on the 5 main tabs. Each tab starts directly on the `#F7F8FC` canvas below the OS status bar with `20px` top padding (`max(1.25rem, env(safe-area-inset-top))`).
- **Density:** Daily App Balanced (`5 / 10`) on Catalog, Pathways, and Profile; Focused Studio (`6 / 10`) inside the 4-stage Lesson Player.
- **Motion:** Crisp `cubic-bezier(0.16, 1, 0.3, 1)` press feedback (`scale(0.98)`), subtle upward card entrance (`translateY(8px) → 0`), and `prefers-reduced-motion` support.

---

## 2. Color Palette & Planar Course Colorways

### Primary Daylight Palette (Default — Light Mode)
- **Daylight Canvas** (`#F7F8FC`) — Primary viewport background
- **Pure Surface** (`#FFFFFF`) — Bottom dock, search bar, settings cards, modals, and inputs
- **Subtle Slate Fill** (`#F1F5F9`) — Segmented switcher tracks, secondary icon wells, subtle pills
- **Hairline Border** (`#E2E8F0`) — `1px` crisp structural borders on cards, dividers, and bottom dock
- **Strong Border** (`#CBD5E1`) — Input outlines, pathway role chips, secondary buttons
- **Slate Ink** (`#0F172A`) — Primary headings and body text (never pure black `#000000`)
- **Secondary Slate** (`#475569`) — Descriptions, instructor names, subtitles
- **Muted Slate** (`#64748B`) — Metadata, timestamps, inactive bottom-dock labels
- **Academic Cobalt (Primary Accent)** (`#1D4ED8`) — Primary CTAs, active tabs, active pathway chips, hero card base (`#1D4ED8 → #2563EB` with subtle `rgba(255,255,255,0.18)` top inner hairline), soft tint `#EFF6FF`, tint border `#BFDBFE`, tint text `#1E40AF`

### Semantic & Vitality Colors
- **Mastery Emerald** (`#059669`) — Progress bars, enrolled/completed badges, MQF credit note, weekly milestone ring (soft `#ECFDF5`, border `#A7F3D0`, text `#065F46`)
- **Streak Flame** (`#EA580C`) — Learning streak pill (bg `#FFF1E0`, border `#FED7AA`, text `#C2410C`)
- **XP Badge** (`#3730A3`) — Monospace XP pill (bg `#EEF2FF`, border `#C7D2FE`)
- **Alert Crimson** (`#DC2626`) — Inline form errors and destructive unenroll confirmation (soft `#FEF2F2`, border `#FECACA`)

### 5 Planar Course Card Colorways (Signature Visual Pattern)
Every course card uses a **tinted flat surface**, **`1px` matching border**, **`4px` solid left accent border**, **solid colored `44×44px` icon squircle** (white Phosphor vector icon), and matching tinted metadata pills:
1. **Cobalt Blue (`blue`)** — AI & Python (`#EFF4FF` bg, `#DCE6FF` border, `#1D4ED8` accent, `#0F172A` title)
2. **Forest Emerald (`emerald`)** — KSSM Secondary Math (`#ECFDF3` bg, `#CDEFD9` border, `#15803D` accent, `#064E3B` title)
3. **Warm Amber (`amber`)** — Business & CAPM® (`#FFF6E5` bg, `#F6E3B8` border, `#B45309` accent, `#78350F` title)
4. **Deep Indigo (`indigo`)** — Cybersecurity & Data BI (`#EEF2FF` bg, `#DDE3FF` border, `#4F46E5` accent, `#1E1B4B` title)
5. **Teal (`teal`)** — KSSR Primary Math (`#F0FDFA` bg, `#CCFBF1` border, `#0F766E` accent, `#134E4A` title)

### Optional Soft Slate Dark Mode (Settings Toggle)
- **Soft Slate Canvas** (`#0F172A`) — Background (never pitch-black `#000000`)
- **Elevated Surface** (`#1E293B`) — Cards, bottom dock, modals (`#334155` border)
- **Dark Cobalt Accent** (`#3B82F6`) — Active tabs, primary CTAs, focus rings (`#172554` tint)
- **Dark Planar Cards:** Deep tinted slate variants (`#162241` blue, `#0D2922` emerald, `#2B1D0E` amber, `#1B1D42` indigo, `#0F292B` teal) with `4px` bright accent left border and `>= 4.5:1` light text contrast.

---

## 3. Typography & Iconography Rules

- **Display & Headings / UI Controls:** `Plus Jakarta Sans` — `800` ExtraBold on frameless page titles (`23px`, `-0.02em` tracking), `700` Bold on card titles (`15px`), `600` SemiBold on buttons and chips (`12px–14px`).
- **Body & Lesson Reading:** `DM Sans` — `400` Regular / `500` Medium (`13px–16px`, relaxed `1.5–1.6` line height, max `65ch`). Inputs stay `16px` minimum to prevent mobile auto-zoom.
- **Code, Course Codes, Prices & Metrics:** `JetBrains Mono` with `tabular-nums` — used for `COPED-AI402`, `RM 150.00`, `240 XP`, `45%`, and certificate IDs (`UUM-COPED-2026-8841`).
- **Icons:** Uniform **Phosphor Icons** (`@phosphor-icons/react`) — `regular` outline for inactive tabs, `fill` for active tabs, `bold` inside colored squircles.
- **Strict Anti-Patterns (Never Include):**
  - Zero drop shadows, zero neon/purple glows, zero glassmorphism `backdrop-blur`
  - Zero emojis anywhere in UI chrome
  - Zero em-dashes (`—`) in UI strings — always use middle dots (`·`) or hyphens (`-`)
  - Zero `Inter` or generic serif fonts
  - At most **one** solid primary CTA button per card or row

---

## 4. Persistent Bottom Navigation Dock (5 Tabs)

Fixed at bottom (`64px` height + `env(safe-area-inset-bottom)`), opaque `#FFFFFF` (`#1E293B` dark), `1px` `#E2E8F0` top border, 5 equal columns (`48dp` touch height):
1. **Catalog** (Compass icon)
2. **Pathways** (GraduationCap icon)
3. **My Courses** (BookOpenText icon)
4. **Search** (MagnifyingGlass icon)
5. **Profile** (UserCircle icon)
- Active tab shows a `44×28px` pill (`#EFF6FF` light / `#172554` dark) behind a filled `#1D4ED8` icon and bold `#1D4ED8` `10.5px` label.

---

## 5. Complete Screen-by-Screen Stitch Prompts (`390×844`)

Copy the Design System rules above into Google Stitch first, then generate any screen below one at a time.

### A. Launch, Auth & Onboarding

#### 1. Splash Screen (`SplashScreen.jsx`)
```text
Design the CoPED PULSE mobile Splash Screen (390x844) on #F7F8FC Daylight Canvas.
- Vertically and horizontally centered lockup:
  - 64x64px rounded-2xl Academic Cobalt (#1D4ED8) brand mark with white ECG pulse line and emerald (#34D399) dot.
  - Title "CoPED PULSE" in 24px ExtraBold Plus Jakarta Sans (#0F172A).
  - Subtitle "Learn at your own pace, anywhere." in 14px Medium DM Sans (#475569).
- Footer note below: "Universiti Utara Malaysia · KSSM, KSSR & Professional Certificates" in 12px #64748B.
- Zero drop shadows, zero gradients, zero emojis.
```

#### 2. Sign In & Create Account (`WelcomeLoginScreen.jsx`)
```text
Design the CoPED PULSE mobile Sign-In screen (390x844) on #F7F8FC Daylight Canvas.
- Compact top header (#FFFFFF, 1px #E2E8F0 bottom border): Back arrow circle left, 36x36 Cobalt brand mark + "CoPED PULSE" / "One Stop Learn Center · KSSM & UUM", and an "About" pill button (#EFF6FF fill, #BFDBFE border, #1E40AF text) right.
- Segmented 2-tab switcher ("Log in" active white pill with #CBD5E1 border / "Create account") inside a #F1F5F9 rounded-xl track.
- Single #FFFFFF card (1px #E2E8F0 border, 16px radius, 16px padding):
  - Headline "Welcome back" in 24px Bold Plus Jakarta Sans.
  - Email input (48px height, label "Email" above, mail icon left, #F7F8FC fill, #CBD5E1 border).
  - Password input (48px height, label "Password" left + "Forgot password?" Cobalt link right, lock icon left, eye toggle right).
  - Full-width 48px solid Cobalt (#1D4ED8) "Log in" button.
- Quiet secondary footer link for "Demo Quick Access" (QA accounts drawer) and bottom sheet support.
```

#### 3. Post-Signup Course Focus Onboarding (`CourseFocusOnboardingScreen.jsx`)
```text
Design the CoPED PULSE post-registration Course Focus Picker screen (390x844) on #F7F8FC.
- Header (#FFFFFF, 1px #E2E8F0 bottom border): Cobalt brand mark + "Personalize CoPED PULSE" left, "Skip for now" outline pill right.
- Prompt: "Hi Nadia, which courses do you want to focus on?" in 24px Bold Plus Jakarta Sans + 1-line subtitle in DM Sans.
- Two grouped multi-select sections: "School & Exam Mastery (KSSM / KSSR)" and "Career & University Certificates".
- Full-width selectable course rows (64px min-height, 16px radius): 40x40 colored subject squircle left, course title + metadata ("KSSM · Tingkatan 1 · 4 hrs · Free"), and 24x24 rounded checkbox right (selected state uses #EFF6FF fill and #1D4ED8 border + checked Cobalt box).
- Sticky bottom bar (#FFFFFF, 1px #E2E8F0 top border): full-width 48px Cobalt CTA "Start with 2 courses ->".
```

---

### B. Main Interface (5 Frameless Tabs + Bottom Dock)

#### 4. Catalog Tab (`DiscoverTab.jsx`)
```text
Design the CoPED PULSE mobile Catalog tab (390x844) on #F7F8FC with NO boxed top navbar and NO duplicate gear/avatar icons.
- Frameless canvas header (20px top padding): "Catalog" in 23px ExtraBold Plus Jakarta Sans (#0F172A) left; compact vitality pills right ("5d streak" in #FFF1E0/#C2410C with flame icon + "240 XP" in #EEF2FF/#3730A3 JetBrains Mono).
- Horizontally scrollable filter chips (40px height, rounded-full): "All" (solid #1D4ED8, white text), "Career Skills", "KSSM Math", "Professional", "Free", "Enrolled" (#FFFFFF, 1px #E2E8F0 border).
- Spotlight Hero Card (#1D4ED8 Cobalt surface, 16px radius, 16px padding, subtle white inner top border):
  - Top row: "SPOTLIGHT" translucent pill + "COPED-AI402" monospace code left; "★ 4.9 (3)" right.
  - Title: "Generative AI & LLM Engineering" (18px Bold white) + subtitle "Industry Micro-Credential · UUM & AWS Academy".
  - 3 translucent pills: "8 weeks", "12 live labs", "Intermediate".
  - Full-width white 44px CTA: "View Details & Enroll ->" (#1D4ED8 text).
- Section header: "Explore Pathways & Courses" + "8 available" Cobalt pill.
- Vertical stack of Planar Tinted Course Cards (16px radius, 1px tinted border, 4px solid left accent border, 44x44 solid icon squircle, instructor + monospace code, 3 tinted meta pills, bottom divider with price/Free pill + single solid colored CTA):
  1. Blue (#EFF4FF / #1D4ED8): "Python for Applied Analytics" · Dr. Faridah Hassan · COPED-PY101 · Enrolled 45% · RM 150.00 · "Resume Module >"
  2. Emerald (#ECFDF3 / #15803D): "KSSM Tingkatan 1 Matematik" · Cikgu Amirul Hakim · KSSM-MTH01 · Free · "Start Learning"
  3. Amber (#FFF6E5 / #B45309): "CAPM® Project Fundamentals" · Dr. Faridah Hassan · PMI-CAPM03 · RM 150.00 · "Enroll Now"
  4. Indigo (#EEF2FF / #4F46E5): "Maritime Cybersecurity & Risk" · Prof. Madya Zainab Ali · COPED-SEC22 · RM 180.00 · "Enroll Now"
- "Show 3 more" outline button + bottom "Academic Credit Transfer" emerald-tinted note card (MQF alignment).
- Fixed 5-tab Bottom Dock with "Catalog" active.
```

#### 5. Pathways Tab — Picker & Preview (`CareerTab.jsx`)
```text
Design the CoPED PULSE mobile Pathways tab (390x844) modeled after Coursera's frameless Career screen, on #F7F8FC canvas.
- Subtle low-opacity (5%) topographic contour lines in the top-right canvas background.
- Frameless top lockup (20px top padding, NO boxed top bar): "CoPED PULSE" (23px ExtraBold Plus Jakarta Sans #0F172A) beside "Pathways" (13px SemiBold #475569).
- Prompt: "What role or study goal interests you?" (22px Bold) + subtitle "Pick one below, and we'll suggest a learning path to get you started. (You can update this at any time.)" in 13px DM Sans.
- 3 grouped role categories with compact chips (40px height, 8px radius, #FFFFFF fill, 1px #CBD5E1 border) packing 2 chips side-by-side per row:
  - Software, AI & Cybersecurity (4): "Python Developer", "AI & LLM Engineer", "Cybersecurity Analyst", "Data Analyst"
  - Business & Project Management (2): "Project Coordinator", "IT Operations Lead"
  - School & Exam Mastery (3): "SPM Math (Form 4-5)" [selected state: solid #1D4ED8 Cobalt fill, white text], "Form 1-3 Math", "Primary Math (KSSR)"
- Pinned Cobalt preview card floating cleanly above the Bottom Dock:
  - Title "SPM Mathematics (Form 4 - 5)" + 36x36 translucent circle arrow button right.
  - 2-line summary + bottom divider metadata: "2 courses · 9 hrs · KPM · KSSM Exam Track".
- Fixed 5-tab Bottom Dock with "Pathways" active.
```

#### 6. Pathway Detail Screen (`CareerTab.jsx` Detail View)
```text
Design the CoPED PULSE Pathway Detail screen (390x844) on #F7F8FC.
- Frameless top row: "<- Pathways" back button left, "Change goal" pill right.
- Cobalt Hero Overview Card: "KPM · KSSM Exam Track" pill + "9 hrs" monospace duration, title "SPM Mathematics (Form 4 - 5)", summary, pathway progress bar ("1 of 2 courses"), and full-width white 44px CTA "Enroll in Pathway ->".
- "Recommended first course" planar card + "Suggested courses (2)" list using planar tinted course cards with "Course 1 · 5 hrs · Enrolled" metadata.
```

#### 7. My Courses Tab (`LearnTab.jsx`)
```text
Design the CoPED PULSE mobile My Courses tab (390x844) on #F7F8FC with frameless canvas header.
- Frameless header: "My Courses" (23px ExtraBold) + subtitle "Semester 2026/2027 · Universiti Utara Malaysia" left; "5-day streak" pill + "240 XP" monospace pill right.
- Primary Active Lesson Hero Card (#1D4ED8 Cobalt):
  - Top row: "ACTIVE LESSON" pill + "COPED-PY101" left; "40%" right.
  - Title "Python for Applied Analytics" + "Module 3 · Interactive Python Runner".
  - White progress track ("Step 3 of 5" left, "Est. 18 min remaining" right) + white 44px CTA "Continue Lesson ->".
- Section header: "Enrolled Pathways & Courses" + "3 active" Cobalt pill + filter chips ("All", "In Progress", "Completed").
- Planar tinted enrolled course cards (4px left accent border, 48x48 solid icon squircle, % or "Not started" badge, 3-dots menu, progress track, "Resume Module >" or outlined "Start Course" button, plus expandable "Show all 5 steps" drawer).
- Bottom "Weekly Milestone Goal" emerald-tinted card featuring a 44x44 SVG circular progress ring ("60%", "3 of 5 lessons completed this week").
- Fixed 5-tab Bottom Dock with "My Courses" active.
```

#### 8. Search Tab — Frame A (Empty/Focused) & Frame B (Results) (`SearchTab.jsx`)
```text
Design the CoPED PULSE mobile Search tab (390x844) on #F7F8FC with frameless canvas header.
- Frameless "Search" title (23px ExtraBold) + 48px search input (#FFFFFF, 2px #1D4ED8 focus outline + #EFF6FF ring, clear X icon, and "Cancel" text button).
- Frame A (Empty query):
  - "Recent searches" card (#FFFFFF, 1px #E2E8F0 border) with "Clear all" Cobalt link and 3 rows (clock icon + query + individual X dismiss button).
  - "Trending" section with pill chips ("Machine Learning", "SPM Add Math", "Data Visualization", "Project Management") with Cobalt trend-up icons.
- Frame B (Query = "Python"):
  - Horizontally scrollable scope tabs with count pills: "All (14)", "Courses (3)", "Pathways (3)", "Topics (6)", "Certificates (2)".
  - Count & sort row: "12 results for 'Python'" left + "Relevant" sort toggle right.
  - Planar tinted result cards (4px left accent border, 40x40 solid icon squircle, title, status pill "Verified" / "Pathway" / "National Standard" / "Exam Prep", instructor · modules, and monospace "RM 150" or "Free" emerald badge).
- Fixed 5-tab Bottom Dock with "Search" active.
```

#### 9. Profile Tab & Certificate Preview Modal (`ProfileTab.jsx`)
```text
Design the CoPED PULSE mobile Profile tab (390x844) on #F7F8FC with frameless canvas header.
- Frameless header: "Profile" (23px ExtraBold) left + "[Settings]" pill button (#FFFFFF, 1px #E2E8F0 border, gear icon) right.
- Identity card (#FFFFFF, 1px #E2E8F0 border, 16px radius): Learner name "Nadia Rahman", email, role subtitle, 56x56 circular Cobalt avatar/photo right, and 3-column vitality strip below (5d Streak amber tile, 240 Total XP indigo tile, 1 Cert emerald tile).
- "Verified Certificates (1 earned)" section with emerald planar card ("Maritime Cybersecurity & Risk (JLM)", monospace ID "UUM-COPED-2026-8841", "Completed 18 Nov 2026", "Grade: 100%", "View certificate" emerald CTA + "Share" outline button).
- Certificate Preview Modal: crisp white certificate dialog with #EFF6FF header band, learner name, course title, issue date, monospace Verification ID, "Copy ID" and "Share" buttons.
- Fixed 5-tab Bottom Dock with "Profile" active.
```

---

### C. Course Detail, Interactive Lesson Player & Settings

#### 10. Course Introduction & Paid Enrollment Modal (`CourseIntroductionScreen.jsx`)
```text
Design the CoPED PULSE mobile Course Detail screen (390x844) on #F7F8FC.
- Top bar (#FFFFFF, 1px #E2E8F0 border): "<- Back" left, 3-dots action menu right.
- Planar tinted course identity header (4px left accent border, 44x44 solid icon squircle, course code pill + "Enrolled" pill, 20px Bold title, instructor + star rating, and 3 curriculum meta pills).
- Sticky 4-tab bar: "About", "Outcomes", "Modules", "Reviews (2)" with 2px #1D4ED8 bottom indicator.
- Tab body with clean #FFFFFF bordered cards (What you'll learn checklist, 2-col Details to know grid, numbered Modules list, or Rating breakdown + Reviews).
- Sticky footer (#FFFFFF, 1px #E2E8F0 top border): "Course fee / RM 150.00" (or "Free") left + 48px solid CTA "Enroll in Course ->" (or Emerald "Resume Course ->") right.
- Also include the slide-up Paid Enrollment Confirmation Bottom Sheet ("Enrollment Confirmation", Plan: One-time access, Course fee highlight row, Cancel + Confirm Enrollment buttons).
```

#### 11. 4-Stage Interactive Lesson Player (`LessonPlayer.jsx` + `SpotlightTutorial.jsx`)
```text
Design the CoPED PULSE mobile Interactive Lesson Player (390x844) on #F7F8FC.
- Header (#FFFFFF, 1px #E2E8F0 border): Close (X) circle left, centered unit code + unit title, Question (?) guide button right, plus 4-step segmented progress bar ("Concept", "Lab", "Notes", "Quiz") in Cobalt/Emerald.
- Stage 0 (Concept): Lesson headline + 3-way Teaching Style Switcher ("Step-by-step", "Real-life story", "Exam shortcut") inside a #F1F5F9 segmented control + structured explanation card.
- Stage 1 (Interactive Lab): Course-adaptive sandbox card — e.g. Interactive Python Runner (JetBrains Mono code block on #F1F5F9, limit/step controls, "Run Python" button, live terminal output) or 2D Balance Scale / Live Parabola SVG Graph / Break-Even Value Simulator.
- Stage 2 (Notes & Paper-Scan): Golden Rule formula card in JetBrains Mono + worked solution steps + Hybrid Paper-Scan worksheet upload/camera capture card.
- Stage 3 (Quiz): Multiple-choice card with 48px selectable answer tiles (#EFF6FF fill + 2px #1D4ED8 border when selected) + inline feedback banner + XP earned / Claim Certificate CTA.
- Sticky bottom bar (#FFFFFF): Full-width 48px solid Cobalt CTA ("Try interactive lab ->" / "Continue to notes ->" / "Check answer ->").
```

#### 12. Account Settings & Photo Cropper (`SettingsModal.jsx`) & Course Modals (`CourseActionModals.jsx`)
```text
Design the CoPED PULSE mobile Account Settings modal (390x844) on #F7F8FC.
- Header (#FFFFFF, 1px #E2E8F0 border): Close (X) circle left, centered "Account Settings" title.
- Grouped settings sections (#FFFFFF, 1px #E2E8F0 borders, 16px radius):
  1. Profile & Photo: Avatar + "Change photo" trigger (opens square Photo Cropper modal with zoom slider), Name, Email, Phone inputs + "Save profile".
  2. Appearance Switcher: 3 selectable theme rows ("Warm Daylight (Default)", "Soft Slate Dark", "Match Device Settings") with Cobalt active checkmark.
  3. Institution / Access Scope: Switcher between "UUM CoPED · All Access", "KPM School Study", and "Personal Career Account".
  4. Security & Account: Change password form, Replay Lesson Guide, Clear Enrollments, and Sign Out button.
- Companion bottom sheets: "Rate this course" (5-star tap selector + review textarea) and "Unenroll from this course?" (destructive Crimson #DC2626 confirm button).
```
