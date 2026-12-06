# CoPED PULSE Internal QA Testing Form (`copedpulse30.apk` · `v2.5.0`)

Use this checklist to test **`copedpulse30.apk`** (`versionName 2.5.0`, `versionCode 30`) on a physical Android device. Tick each box as you verify it and record any failures in the **Bug Log** at the bottom.

> **Want this as a Google Form?** Run the companion script [create_copedpulse30_gform.gs](./create_copedpulse30_gform.gs) in [script.new](https://script.new) to auto-generate the exact Google Form and get a shareable tester link in under 10 seconds.

---

## Tester & Device Information

| Field | Value |
| --- | --- |
| **Tester Name** | |
| **Date Tested** | |
| **Android Device Model** | *(e.g. Samsung Galaxy A54, Pixel 7, Redmi Note 12)* |
| **Android OS Version** | *(e.g. Android 14)* |
| **APK Build Tested** | `copedpulse30.apk` (`v2.5.0`, `versionCode 30`) |
| **Test Network** | `[ ] Wi-Fi` · `[ ] Mobile Data` · `[ ] Offline / Airplane Mode` |

### Demo Accounts (for Quick Testing)
- **Password for all demo accounts:** `coped2026`
- **KSSM Tingkatan 1:** `ahmad.t1@moe-dl.edu.my`
- **KSSM Tingkatan 4:** `aisyah.t4@moe-dl.edu.my`
- **Career · Generative AI:** `nadia.rahman@uum.edu.my`
- **Career · CAPM:** `faizal.rosli@uum.edu.my`

---

## Section 1 · Installation, Splash, Auth & Language (`EN | BM`)

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T1.1** | Clean APK Install & Launch (No Blank Screen) | Install `copedpulse30.apk` (`3.7 MB`) and open app. Splash screen renders cleanly with bundled fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) and transitions into the main shell without a blank screen or crashes. | `[ ] Pass` `[ ] Fail` | |
| **T1.2** | Language Toggle on Sign In | Open Sign In -> toggle `EN | BM`. All UI chrome labels translate cleanly; course titles/articles remain in their authored language. | `[ ] Pass` `[ ] Fail` | |
| **T1.3** | Demo Sign In | Sign in using a demo account (`coped2026`). Session loads Profile, My Courses, and persists after closing and reopening the app. | `[ ] Pass` `[ ] Fail` | |
| **T1.4** | New Account Registration | Create a new account -> complete Course Focus Onboarding. New account starts cleanly with `0` certificates and only selected courses enrolled. | `[ ] Pass` `[ ] Fail` | |

---

## Section 2 · Compact Headers, Profile Avatar Settings & Streak-Only Stats

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T2.1** | Compact Headers on 4 Tabs | Visit `Catalog`, `Pathways`, `Courses`, and `Search`. Each shows a compact single-row header with the page title on the left + bell & circular avatar on the right (no repeated `CoPED PULSE` top bar and no duplicate heading below). | `[ ] Pass` `[ ] Fail` | |
| **T2.2** | Profile Header & Settings Trigger | Open `Profile`. Top-left shows `CoPED PULSE`; top-right avatar has a small circular settings badge. Tapping the avatar opens Account Settings. No separate square gear button appears on the Profile card. | `[ ] Pass` `[ ] Fail` | |
| **T2.3** | Zero XP Anywhere | Check `Profile`, `My Courses`, and all 4 stages of `Lesson Player`. Confirm **no XP counters or `+XP` popups** appear anywhere; Profile shows only `Streak`, `Certificates` / `Sijil`, and `Study` / `Belajar`. | `[ ] Pass` `[ ] Fail` | |
| **T2.4** | Themes & Preferences | In Account Settings, test `Warm Day` (Light), `Soft Dark` (Dark), `Follow Device`, `EN | BM` switcher, and Profile Photo Cropper. Text contrast and subject-tinted cards remain readable in both themes. | `[ ] Pass` `[ ] Fail` | |

---

## Section 3 · Catalog, Pathways, Enrollment & Payment Checkout Flow (11 Courses)

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T3.1** | 11 Bundled Web Courses | Browse `Catalog`. Verify the 6 KSSR/KSSM Math courses and 5 UUM CoPED Career courses appear (no Child Protection or draft items). | `[ ] Pass` `[ ] Fail` | |
| **T3.2** | Filters & Search | Tap subject chips (`AI & Tech`, `Data & Cyber`, `Leadership`, `KSSM Math`, `Free`) and test keyword search in `Search` (e.g., `Add Math`, `CAPM`, `Python`). Results match accurately. | `[ ] Pass` `[ ] Fail` | |
| **T3.3** | Course Detail & Bookmarking | Open any course -> check all 4 tabs (`About`, `Outcomes`, `Modules`, `Reviews`). Bookmark the course and confirm it appears under `My Courses -> Saved`. | `[ ] Pass` `[ ] Fail` | |
| **T3.4a** | Free Course Immediate Enrollment | Signed in, open any free course (e.g., *Intro to AI*, `Free`) -> tap `Enroll Now`. Course enrolls **immediately** (no checkout modal) and opens Enrollment Success with `#CP-2026-XXXX` and `Free Access`. | `[ ] Pass` `[ ] Fail` | |
| **T3.4b** | Paid Course Bottom Sheet -> CheckoutScreen | Signed in, open a paid course (*Keselamatan Siber* `RM 150` or *CAPM* `RM 199`) -> tap `Enroll Now`. Confirm **Confirm Enrollment** bottom sheet opens -> tap `Pay & Enroll · RM XXX` -> sheet closes and `CheckoutScreen` opens with all 4 methods (**FPX Online Banking**, **DuitNow QR**, **Debit / Credit Card**, **e-Wallet**). | `[ ] Pass` `[ ] Fail` | |
| **T3.4c** | Payment Methods, Vouchers & Receipt Accuracy | Test switching FPX banks (`Maybank2u`, `CIMB Clicks`, etc.), DuitNow QR, Card (`Fill Test Card`), and e-Wallet (`Touch 'n Go`, `GrabPay`, `Boost`). Apply voucher `UUM2026` (20% off) or `JLMFREE` (100% off) -> tap `Confirm & Pay` -> processing spinner shows -> Enrollment Success displays `#CP-2026-XXXX`, the **actual selected payment method**, and the **actual paid amount**. | `[ ] Pass` `[ ] Fail` | |
| **T3.4d** | Hardware Back & Guest Auth on Paid Courses | Press Android Back while `CheckoutScreen` or the Confirm Enrollment sheet is open -> closes only the overlay (stays on Course Detail). As a guest, tap `Enroll Now` on a paid course -> sign in -> returns to Confirm Enrollment sheet (does **not** skip payment). | `[ ] Pass` `[ ] Fail` | |
| **T3.5** | Course Actions Menu | From `My Courses`, test `Rate` (5-star modal), `Share`, `Save/Unsave`, and `Unenroll` (with confirmation modal). | `[ ] Pass` `[ ] Fail` | |

---

## Section 4 · In-App Embedded YouTube Player & Offline Behavior

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T4.1** | In-App Video Playback | Open a lesson with a YouTube video (e.g. *Generative AI* or *Matematik Tambahan T4*) -> tap the 16:9 play card. Video plays directly inside the app (no Error 153, no forced browser jump). | `[ ] Pass` `[ ] Fail` | |
| **T4.2** | Fullscreen & Hardware Back | Tap the fullscreen icon inside the YouTube player -> enters native fullscreen smoothly. Press Android Back button -> exits fullscreen cleanly back to the lesson. | `[ ] Pass` `[ ] Fail` | |
| **T4.3** | No Background Audio Leak | While a video is playing, switch to `Lab`, `Notes`, `Quiz`, another chapter, or exit the lesson. Video audio stops immediately. | `[ ] Pass` `[ ] Fail` | |
| **T4.4** | External Fallback Link | Tap `Open in YouTube` / `Buka di YouTube` below the player -> opens the video externally in the YouTube app or browser. | `[ ] Pass` `[ ] Fail` | |
| **T4.5** | Offline / Airplane Mode | Turn on Airplane Mode -> open a lesson. Video player displays the themed offline card (no ugly WebView error page), while Markdown articles, transcripts, KPM textbook chapter summaries, labs, notes, and quizzes still work offline. | `[ ] Pass` `[ ] Fail` | |

---

## Section 5 · 4-Stage Lesson Player & Interactive Labs

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T5.1** | Concept Stage Content | Open multiple lessons -> verify Markdown headings/lists render cleanly, sub-lesson pills switch content, expandable transcript toggles, and KPM textbook chapter summary cards show (no broken PDF links). | `[ ] Pass` `[ ] Fail` | |
| **T5.2** | Interactive Labs | Test `Lab` stage on Python/AI (`Run Code`), Algebra Balance (`-5`, `÷2`), Quadratic curve sliders, Base-2 Binary switches (Form 4 Math Bab 2), and Business Margin sliders. Controls respond smoothly. | `[ ] Pass` `[ ] Fail` | |
| **T5.3** | Notes & Paper-Scan | Type study notes in `Notes` -> close and reopen chapter -> notes persist. Tap `Scan Paper Notes` -> camera/file chooser opens and attaches a photo/PDF cleanly. | `[ ] Pass` `[ ] Fail` | |
| **T5.4** | Studio Guide (`?`) | Tap `?` in the Lesson Player top bar -> 4-stage Studio Guide modal opens and dismisses cleanly. | `[ ] Pass` `[ ] Fail` | |

---

## Section 6 · Chapter Progress, Strict Certificate Gating & Daily Streak (Critical)

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T6.1** | Chapter Progress Pill (All 4 Stages) | Open any course -> confirm the `{done}/{total} Chapters` (`Bab`) pill and `{count} left for cert` indicator appear above `Concept | Lab | Notes | Quiz` across all 4 stages. Tapping the pill opens the Chapter List drawer with green checkmarks for completed chapters. | `[ ] Pass` `[ ] Fail` | |
| **T6.2** | Add Math 1-Chapter Check (Regression) | Enroll in *Matematik Tambahan Tingkatan 4 KSSM* (10 chapters). Finish **only Chapter 1** quiz with 100%. Confirm: progress shows `1/10 Chapters` (`9 left for cert`), **NO `View Certificate` button appears**, and **NO certificate** is issued in `Profile`. | `[ ] Pass` `[ ] Fail` | |
| **T6.3** | Skip-to-Last-Chapter Bypass Check | In Add Math (`1/10` done), open the chapter drawer -> jump to **Chapter 10** -> pass Chapter 10 quiz with 100%. Confirm: progress shows `2/10 Chapters` (`8 left for cert`), **NO certificate** is issued, and `Next Chapter` navigates to the next unfinished chapter (Chapter 2). | `[ ] Pass` `[ ] Fail` | |
| **T6.4** | Final-Assessment-Only Course Gating | Enroll in *Intro to AI*, *Keselamatan Siber*, *CAPM*, or *OBE*. On Chapter 1 Stage 3 (`Quiz`), confirm it shows **Complete All Chapters First** (Final Assessment locked) and tapping `Next Chapter` marks only Chapter 1 done without granting a certificate. Confirm the Final Assessment unlocks **only** on the final remaining chapter. | `[ ] Pass` `[ ] Fail` | |
| **T6.5** | Full Course Completion & Certificate Unlock | Complete **all** chapters of a 2- or 3-chapter course (e.g., *OBE* 2/2 or *Intro to AI* 3/3) with 100% on the final quiz. Confirm the course moves to `My Courses -> Completed` and the official UUM CoPED certificate appears in `Profile`. | `[ ] Pass` `[ ] Fail` | |
| **T6.6** | Resume Latest Chapter (`lastSession`) | Advance from Chapter 1 to Chapter 2 inside a course, exit to `My Courses`, then tap `Continue`. Confirm it resumes **Chapter 2** (not Chapter 1). | `[ ] Pass` `[ ] Fail` | |
| **T6.7** | Daily Streak Cap (No Farming) | Complete 2 chapters or re-submit a passed quiz on the same calendar day. Confirm `Streak` in `Profile` does **not** increment more than once today. | `[ ] Pass` `[ ] Fail` | |

---

## Section 7 · Certificate Viewer & PNG Download

| ID | Test Case | Steps & Expected Result | Status | Notes |
| --- | --- | --- | --- | --- |
| **T7.1** | Certificate Modal Accuracy | Open an earned certificate in `Profile -> View Certificate`. Verify learner name, course title, Certificate ID, Issued Date, and `100%` result are accurate. | `[ ] Pass` `[ ] Fail` | |
| **T7.2** | Download Certificate PNG | Tap `Download Certificate PNG`. Confirm a crisp PNG image (`CoPED_PULSE_*.png`) is saved to `Pictures/CoPED-PULSE/` in device Gallery (Android 10+) or opens the Android share/save sheet (Android 7–9) and opens cleanly as an image. | `[ ] Pass` `[ ] Fail` | |
| **T7.3** | Copy ID & Share | Tap `Copy ID` and the Share button -> verify Certificate ID copies to clipboard and Share sheet opens cleanly. | `[ ] Pass` `[ ] Fail` | |

---

## Section 8 · Bug Log & Final Sign-Off

### Bugs / Issues Found
| # | Test ID | Severity (`Critical / Major / Minor`) | Description & Steps to Reproduce | Screenshot Attached? |
| --- | --- | --- | --- | --- |
| 1 | | | | `[ ] Yes` `[ ] No` |
| 2 | | | | `[ ] Yes` `[ ] No` |
| 3 | | | | `[ ] Yes` `[ ] No` |

### Overall Release Verdict
- `[ ] Approved for Internal Testing / Pilot`
- `[ ] Needs Fixes Before Internal Release`

**Additional Comments:**

> ________________________________________________________________________
