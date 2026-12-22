# Internal QA Testing Note — CoPED PULSE (`copedpulse30.apk` · `v2.5.0`)

## 1. Recommended Number of Testers

For this stage (sideloaded internal prototype QA), **5 to 8 testers** is the sweet spot. Research shows 5 testers catch ~85% of usability bugs, while 6–8 across different phone brands and Android versions catches hardware-specific WebView/YouTube and storage issues without overwhelming bug triage:

- **2 School / Math Reviewers (KSSR & KSSM):** Test *Matematik Tambahan T4*, *Matematik T1/T4*, *Tahun 1–3*, Base-2 & algebra labs, and **all-chapters certificate gating** (`1/10` -> no cert, `10/10` -> cert unlocked).
- **2 Career / UUM Reviewers:** Test *Generative AI*, *Intro to AI*, *Keselamatan Siber*, *CAPM*, and *OBE* (especially the **Complete All Chapters First** lock on Final-Assessment-only courses).
- **2 UI / Device / Bilingual Testers:** Cover **EN & BM** switching, **Warm Day (Light)** vs **Soft Dark**, different screen sizes (360dp–430dp), Android 10+ Gallery PNG saving vs Android 8–9 share sheet, and **Airplane Mode (offline)** fallback.
- *(Optional +1–2)*: **1 Project Lead / Lecturer** to verify syllabus accuracy, YouTube lectures, and wording.

---

## 2. Copy-Paste Tester Brief (Ready for WhatsApp / Telegram)

> **CoPED PULSE Internal QA Testing (`copedpulse30.apk` · `v2.5.0`)**
>
> Hi team, please help test the latest CoPED PULSE Android build (`copedpulse30.apk`).
>
> **1. Install APK**
> - Download `copedpulse30.apk` and tap Install (*Allow from this source* if Android asks).
> - Android 7.0+ supported (`3.7 MB`, no heavy 700 MB PDFs).
>
> **2. Demo Login Accounts** *(Password for all: `coped2026`)*
> - KSSM T1: `ahmad.t1@moe-dl.edu.my`
> - KSSM T4: `aisyah.t4@moe-dl.edu.my`
> - Career AI: `nadia.rahman@uum.edu.my`
> - Career CAPM: `faizal.rosli@uum.edu.my`
> *(Or create your own test account from Sign In.)*
>
> **3. What to Know Before Testing (Prototype Scope)**
> - Data (login, progress, notes, certificates) saves locally on your phone (`localStorage`), not to a live server yet.
> - **Free courses** enroll immediately on tap; **paid courses** (*Keselamatan Siber* RM 150, *CAPM* RM 199) open the **Confirm Enrollment** sheet -> **CheckoutScreen** (sandbox mode — no real charge). Test voucher codes: `UUM2026` (20% off), `JLMFREE` (100% off).
> - Videos require internet; everything else (articles, transcripts, KPM textbook chapter summaries, labs, notes, quizzes) works offline.
>
> **4. 5-Minute Priority Test Path**
> 1. **UI & Language:** Toggle `EN | BM` on Sign In or Account Settings (tap top-right profile avatar on **Profile** tab). Check Dark Mode too.
> 2. **Enrollment & Payment Flow:** Enroll in a **free** course (immediate Enrollment Success) and a **paid** course (*Keselamatan Siber* -> Confirm Enrollment sheet -> `Pay & Enroll` -> test FPX/DuitNow QR/Card/e-Wallet + `UUM2026` voucher -> confirm Enrollment Success shows `#CP-2026-XXXX` and your selected payment method).
> 3. **In-App YouTube:** Play a video inside Lesson Stage 1 -> test **Fullscreen** -> press **Android Back** -> switch to `Lab` and confirm audio stops immediately. Also test once in **Airplane Mode**.
> 4. **Add Math Cert Bug Check:** Enroll in *Matematik Tambahan T4* (10 chapters), finish **Chapter 1** (and try jumping to **Chapter 10**). Confirm **NO certificate** unlocks yet (`1/10`, `2/10`).
> 5. **Full Completion & PNG Cert:** Finish all chapters of a short course (e.g., *OBE* 2/2 or *Intro to AI* 3/3) -> unlock certificate in **Profile** -> tap **Download Certificate PNG** and check your Gallery (`Pictures/CoPED-PULSE`).
>
> **5. Submit Your Results**
> Fill in the QA form here: `<PASTE_GOOGLE_FORM_LINK>` (or tick `docs/INTERNAL_TESTING_FORM_COPEDPULSE30.md`).

---

## 3. Links & Checklist Files
- **APK Build:** `coped pulse apk/copedpulse30.apk` (`v2.5.0`, `versionCode 30`)
- **Tickable Docs Form:** [INTERNAL_TESTING_FORM_COPEDPULSE30.md](./INTERNAL_TESTING_FORM_COPEDPULSE30.md)
- **Google Form Generator Script:** [create_copedpulse30_gform.gs](./create_copedpulse30_gform.gs)
