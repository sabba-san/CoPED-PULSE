# DRAFT Quiz Content Review — Missing Questions, `conceptHint`s & Option Explanations

> **STATUS: DRAFT — DO NOT SHIP TO `webCourses.json` UNTIL EXPLICITLY APPROVED BY PRODUCT OWNER.**
>
> Per `v2.9.6` Group 3 rules:
> - Every scored quiz requires **minimum 5 questions** (`MIN_SCORED_QUESTIONS = 5`).
> - Every question needs an authored `conceptHint` (never derived from module summary) and per-option `explanation` shown after checking.
> - Until approved, quizzes with `< 5` questions are labelled **`Latihan`** in the app (completable, no score/star/pass badge) and questions without `conceptHint` hide the hint button.

---

## 1. Professional Courses — Draft Additional Final Assessment Questions (to reach 5+)

### A. Vibe Coding (`web-25`) — Currently 2 Final Assessment Questions → +3 DRAFT Questions
*(Existing Q1 & Q2 questions and marked answers are unchanged; only `conceptHint`s and per-option explanations are proposed below, alongside DRAFT Q3–Q5.)*

- **EXISTING Q1 — DRAFT hint & explanations:** *What is the most effective way to get reliable output from an AI coding assistant?*
  - `conceptHint`: What does the assistant need from you so that it doesn't have to guess, and so that you can catch mistakes early?
  - **A.** Provide a vague one-word instruction and hope for the best *(Explanation: Vague prompts force the AI to guess your intent, which usually produces buggy or off-target code.)*
  - **B (Correct).** Give clear requirements, constraints, and small verifiable steps *(Explanation: Correct — explicit boundaries and bite-sized chunks let you catch mistakes early and guide the AI accurately.)*
  - **C.** Skip testing completely because generated code is always bug-free *(Explanation: AI-generated code can contain logic errors or edge-case bugs, so skipping tests leaves defects undetected.)*
  - **D.** Avoid reading any error messages during iteration *(Explanation: Ignoring error messages hides the exact clues needed to diagnose and fix failing code.)*

- **EXISTING Q2 — DRAFT hint & explanations:** *Before shipping an AI-assisted prototype, what should a builder always do?*
  - `conceptHint`: Ask yourself what safeguards confirm that generated code actually works safely for users before release.
  - **A (Correct).** Verify the real app behavior, review diffs, and check basic security *(Explanation: Correct — testing the live app, inspecting code changes, and screening for safety issues prevents broken or unsafe releases.)*
  - **B.** Hardcode secret API keys directly in public files *(Explanation: Hardcoding credentials in public files exposes them to anyone who inspects the codebase or client bundle.)*
  - **C.** Delete all tests to make the folder smaller *(Explanation: Removing tests strips away your safety net without solving any real shipping risk.)*
  - **D.** Deploy without opening the app once *(Explanation: Shipping without running the app leaves obvious crashes and broken flows for users to discover.)*

- **DRAFT Q3:** *Why should you write a clear specification or checklist before asking an AI coding assistant to edit multiple files?*
  - `conceptHint`: Think about how ambiguity leads to unintended edits across files.
  - **A (Correct).** It sets the scope and how to check the result. *(Explanation: Correct — explicit specs prevent scope creep and make testing straightforward.)*
  - **B.** It makes the AI respond slower. *(Explanation: Clear specs actually reduce back-and-forth rework.)*
  - **C.** It lets the AI skip reading the existing code. *(Explanation: The AI still needs to read the code; a spec only guides the change.)*
  - **D.** It replaces the need for running tests. *(Explanation: Specs define what to test, they never replace running tests.)*

- **DRAFT Q4:** *After an AI generates a bug fix, what is the safest step before committing the code?*
  - `conceptHint`: Consider how you prove a fix actually works in the real app.
  - **A.** Trust the summary and push immediately. *(Explanation: Summaries can miss runtime or edge-case regressions.)*
  - **B.** Ask the AI to confirm that its fix is correct. *(Explanation: The AI can repeat its own mistake; only real checks prove the fix.)*
  - **C (Correct).** Review the diff and run the relevant checks. *(Explanation: Correct — inspecting the diff and running real checks proves the fix works without regressions.)*
  - **D.** Copy the code into a separate unused folder. *(Explanation: Unused copies do not verify the active codebase.)*

- **DRAFT Q5:** *Which practice best prevents leaking secrets when prototyping apps with AI?*
  - `conceptHint`: Recall where API keys and passwords should live versus source code.
  - **A.** Paste production API keys directly into frontend components. *(Explanation: Frontend code is visible to every user and leaks keys immediately.)*
  - **B.** Rename the secret variable to `tempKey`. *(Explanation: Renaming a hardcoded secret still exposes it in source control.)*
  - **C.** Share `.env` files in public chat threads. *(Explanation: Sharing `.env` files exposes credentials.)*
  - **D (Correct).** Keep secrets in server-side environment variables, and gitignore the `.env` file. *(Explanation: Correct — the server uses the key, so it never reaches the browser or version control. Variables exposed to frontend code, such as `VITE_*`, are still public.)*

---

### B. CAPM® Exam Preparation (`web-16`) — Currently 3 Final Assessment Questions → +2 DRAFT Questions

> **Replaced on 2026-12-24.** The Malay questions below are no longer in the course. It now has 62 English questions (52 in the modules, 10 in the final assessment) in `database/seeders/capm_curriculum.php`. 40 of them are adapted from the supplied bank, `CAPM_PerformanceDomain_Questions.pdf`, and each has a `// Bank:` comment with its original number.
>
> **The bank had no answer key.** A CAPM® or PMP® certified trainer should check every marked answer before the course opens to new learners. Start with these six, where the original question had more than one defensible answer:
>
> | Bank question | What we marked | Why it needs a look |
> |---|---|---|
> | Governance 6 (new project manager, what first) | Read the project charter | The issue log or the plan could also be argued. We added "why the project exists" to the question. |
> | Governance 8 (customer refuses to sign off) | Raise a change request | Variance analysis could come first. We made the defect confirmed. |
> | Scope 3 (features differ from the scope statement) | Requirements traceability matrix | The WBS dictionary could also be argued. We now ask about tracing to the requirement. |
> | Scope 8 (missing artifact in sprint planning) | Sprint backlog | The increment is also an artifact. We now describe the missing list of work. |
> | Schedule 9 (velocity below plan, select two) | Update the forecast with the Product Owner | The second answer looked like "add more resources", which we left out. |
> | Cost 8 (fence labour cost) | Parametric estimating | Analogous was also defensible. We rewrote the question with a fixed rate. |

*(Existing Q1–Q3 questions and marked answers are unchanged; only `conceptHint`s and per-option explanations are proposed below, alongside DRAFT Q4–Q5 aligned with PMI CAPM® ECO Domains 3 & 4.)*

- **EXISTING Q1 — DRAFT hint & explanations:** *Mengikut panduan PMBOK® terkini, apakah perbezaan utama antara pendekatan projek Prediktif (Predictive) dan Adaptif (Agile)?*
  - `conceptHint`: Fikirkan bagaimana setiap pendekatan menangani perubahan keperluan dari permulaan hingga akhir projek.
  - **A.** Pendekatan adaptif tidak memerlukan sebarang perancangan awal *(Explanation: Pendekatan adaptif tetap memerlukan perancangan awal seperti visi produk dan backlog, cuma perinciannya dikemas kini mengikut lelaran.)*
  - **B (Correct).** Pendekatan prediktif menetapkan skop, masa, dan kos di awal projek, manakala adaptif menyesuaikan skop secara berulang mengikut maklum balas pantas *(Explanation: Tepat — pendekatan prediktif merancang skop di awal dan mengurus perubahan melalui proses kawalan rasmi, manakala adaptif menyesuaikan skop pada setiap lelaran.)*
  - **C.** Pendekatan prediktif hanya digunakan untuk perisian komputer sahaja *(Explanation: Pendekatan prediktif sebenarnya lazim digunakan dalam pembinaan, kejuruteraan, dan pembuatan, bukan terhad kepada perisian.)*
  - **D.** Pendekatan adaptif tidak membenarkan penglibatan pihak berkepentingan (stakeholders) *(Explanation: Pendekatan adaptif justru bergantung pada penglibatan berterusan pihak berkepentingan untuk menyemak hasil setiap lelaran.)*

- **EXISTING Q2 — DRAFT hint & explanations:** *Dalam rangka kerja Scrum, siapakah individu yang bertanggungjawab memaksimumkan nilai produk dan menguruskan Product Backlog?*
  - `conceptHint`: Bezakan peranan yang menentukan keutamaan kerja pasukan daripada peranan yang membina hasil atau memudahcara proses.
  - **A.** Scrum Master *(Explanation: Scrum Master membimbing pasukan memahami amalan Scrum dan menghapuskan halangan, bukan mengurus keutamaan backlog.)*
  - **B (Correct).** Product Owner *(Explanation: Tepat — Product Owner bertanggungjawab menetapkan hala tuju nilai dan menyusun keutamaan item dalam Product Backlog.)*
  - **C.** Pembangun Perisian (Developers) *(Explanation: Pembangun bertanggungjawab menghasilkan increment yang berkualiti dalam setiap Sprint, bukan memiliki keutamaan keseluruhan backlog.)*
  - **D.** Pegawai Kewangan Syarikat *(Explanation: Pegawai kewangan bukan peranan dalam pasukan Scrum dan tidak menguruskan Product Backlog harian.)*

- **EXISTING Q3 — DRAFT hint & explanations:** *Apakah tujuan utama penyediaan Piagam Projek (Project Charter) pada fasa permulaan projek?*
  - `conceptHint`: Fikirkan dokumen pengesahan awal yang membolehkan sesuatu projek diiktiraf secara sah sebelum perancangan terperinci dijalankan.
  - **A.** Mengesahkan kelulusan bajet minit akhir secara tidak rasmi *(Explanation: Piagam Projek ialah dokumen formal pada permulaan projek, bukan kelulusan tidak rasmi pada saat akhir.)*
  - **B (Correct).** Memberi kuasa rasmi kepada Pengurus Projek untuk memulakan projek dan menggunakan sumber organisasi *(Explanation: Tepat — Piagam Projek mengesahkan kewujudan projek secara rasmi dan memberi mandat kepada Pengurus Projek untuk menggerakkan sumber.)*
  - **C.** Menggantikan keperluan pelan pengurusan risiko *(Explanation: Piagam Projek hanya mencatat risiko peringkat tinggi dan tidak menggantikan pelan pengurusan risiko terperinci.)*
  - **D.** Menetapkan tarikh cuti tahunan kakitangan *(Explanation: Urusan cuti tahunan kakitangan ialah hal sumber manusia dan bukan tujuan Piagam Projek.)*

- **DRAFT Q4 (Domain 3 · Agile):** *Apakah tujuan utama Sprint Retrospective dalam Scrum?*
  - `conceptHint`: Bandingkan perkara yang disemak dalam setiap acara Scrum, dan bila acara itu berlaku dalam Sprint.
  - **A.** Membentangkan hasil Sprint kepada pihak berkepentingan untuk mendapatkan maklum balas *(Explanation: Ini tujuan Sprint Review, yang menyemak hasil Sprint.)*
  - **B.** Memilih item Product Backlog untuk Sprint seterusnya *(Explanation: Ini dilakukan semasa Sprint Planning.)*
  - **C.** Menyemak kemajuan harian ke arah Sprint Goal *(Explanation: Ini tujuan Daily Scrum.)*
  - **D (Correct).** Merancang cara untuk meningkatkan kualiti dan keberkesanan pasukan *(Explanation: Tepat — pasukan menilai cara mereka bekerja dan memilih penambahbaikan.)*

- **DRAFT Q5 (Domain 4 · Business Analysis):** *Artifak manakah yang menghubungkan setiap keperluan projek daripada asal-usulnya hingga reka bentuk, pelaksanaan dan pengujian?*
  - `conceptHint`: Dokumen manakah yang akan anda semak untuk memastikan tiada permintaan pihak berkepentingan yang tertinggal atau belum diuji?
  - **A (Correct).** Matriks Kebolehkesanan Keperluan (Requirements Traceability Matrix, RTM) *(Explanation: Tepat — RTM menjejaki setiap keperluan daripada keperluan perniagaan hingga hasil yang disahkan.)*
  - **B.** Carta RACI (RACI Chart) *(Explanation: Carta RACI memetakan peranan dan tanggungjawab, bukan asal-usul keperluan.)*
  - **C.** Daftar Risiko (Risk Register) *(Explanation: Daftar Risiko merekodkan ancaman dan peluang, bukan perjalanan sesuatu keperluan.)*
  - **D.** Log Isu (Issue Log) *(Explanation: Log Isu menjejaki masalah semasa yang perlu diselesaikan, bukan asal-usul atau pengujian keperluan.)*

---

## 2. School Math Final Assessments (`web-19`–`web-24`) — Sample DRAFT `conceptHint`s & Option Explanations

*(All 6 School Final Assessments already have 5 questions; below are the DRAFT hints & explanations ready for subject-teacher review before shipping into `webCourses.json`.)*

### Example: KSSM Tingkatan 1 (`web-22`) — Bab 1 & Final Assessment Sample
- **Q (`Antara berikut, yang manakah integer negatif?`):**
  - `conceptHint`: Bayangkan garis nombor. Di sebelah manakah sifar letaknya integer negatif?
  - **A. `+7`:** *(Explanation: `+7` ialah integer positif kerana lebih besar daripada 0.)*
  - **B. `−4` (Correct):** *(Explanation: Tepat — `−4` ialah nombor bulat bertanda negatif yang kurang daripada 0.)*
  - **C. `0`:** *(Explanation: `0` ialah integer neutral — bukan positif dan bukan negatif.)*
  - **D. `1/2`:** *(Explanation: `1/2` ialah pecahan positif, bukan integer.)*

### Example: KSSR Tahun 2 (`web-20`) — Pecahan & Wang Sample
- **Q (Pecahan wajar / nilai setengah):**
  - `conceptHint`: Bandingkan pengangka (atas) dengan penyebut (bawah) — setengah bermaksud 1 daripada 2 bahagian sama besar.
  - *(Per-option explanations follow the exact same structure: explain why each wrong choice is off and why the correct choice matches the rule.)*

---

## 3. Approval Checklist
- [ ] Approve Vibe Coding (`web-25`) DRAFT Q3–Q5
- [ ] Approve hints and explanations for existing `web-25` Q1–Q2
- [ ] Certified trainer checks all 62 CAPM® (`web-16`) answers in `database/seeders/capm_curriculum.php`
- [ ] Confirm permission to use the CAPM® slides and question bank as source material
- [ ] Approve the School `conceptHint` and explanation format only
- [ ] Subject teacher reviews the full content of `web-19`
- [ ] Subject teacher reviews the full content of `web-20`
- [ ] Subject teacher reviews the full content of `web-21`
- [ ] Subject teacher reviews the full content of `web-22`
- [ ] Subject teacher reviews the full content of `web-23`
- [ ] Subject teacher reviews the full content of `web-24`
- [ ] Tahun 2 teacher confirms whether "pengangka" and "penyebut" suit that level (`web-20`)
- [x] Confirm CAPM domain names and numbers against the current PMI ECO (2023 outline: 36 / 17 / 20 / 27)

---

## 4. Decisions for Product Owner
- Several existing wrong options in `web-25` Q1–Q2 are too obvious. Rewrite them later?
- Learners who already finished `web-16` or `web-25` must reopen the final module and pass the scored assessment to get a certificate. How should they be told?
