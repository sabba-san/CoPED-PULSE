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
  - `conceptHint`: AI cannot read your mind. What does it need from you?
  - **A.** Provide a vague one-word instruction and hope for the best *(Explanation: AI has to guess, so the result may not be what you want.)*
  - **B (Correct).** Give clear requirements, constraints, and small verifiable steps *(Explanation: Correct. AI knows what you want, and you can check each small step.)*
  - **C.** Skip testing completely because generated code is always bug-free *(Explanation: AI makes mistakes. You find them by testing.)*
  - **D.** Avoid reading any error messages during iteration *(Explanation: An error message helps you and AI find the problem.)*

- **EXISTING Q2 — DRAFT hint & explanations:** *Before shipping an AI-assisted prototype, what should a builder always do?*
  - `conceptHint`: "Shipping" means sharing your page or app with other people. What should you check first?
  - **A (Correct).** Verify the real app behavior, review diffs, and check basic security *(Explanation: Correct. Open and test it, look at what changed (a "diff" is a list of changes), and check for secrets.)*
  - **B.** Hardcode secret API keys directly in public files *(Explanation: Anyone who opens the files can take the key.)*
  - **C.** Delete all tests to make the folder smaller *(Explanation: Tests help you find problems. Deleting them hides the problems.)*
  - **D.** Deploy without opening the app once *(Explanation: Other people would find the problems before you do.)*

- **DRAFT Q3:** *You want AI to build a page for a club trip. What should you do first?*
  - `conceptHint`: Think about the plan you wrote in Module 2.
  - **A.** Ask for a page and see what AI guesses. *(Explanation: AI may make up details or miss what you need.)*
  - **B (Correct).** Write who it is for, what it needs and what to leave out. *(Explanation: Correct. A clear plan tells AI what to build.)*
  - **C.** Choose the colours. *(Explanation: Colours can wait. Decide what the page needs first.)*
  - **D.** Share the link so others can help. *(Explanation: There is no page to share yet.)*

- **DRAFT Q4:** *AI says it fixed the wrong date on your page. What should you do before saving this version?*
  - `conceptHint`: AI can say "fixed" and still be wrong. How can you be sure?
  - **A.** Save it now, because AI said it is fixed. *(Explanation: AI can be wrong. Check the page yourself first.)*
  - **B.** Ask for three more changes. *(Explanation: Check one change at a time, so you know what caused a problem.)*
  - **C.** Delete your older versions. *(Explanation: You may need an older version if something goes wrong.)*
  - **D (Correct).** Open the page and check the date and other details. *(Explanation: Correct. You can see if the date is right and nothing else changed.)*

- **DRAFT Q5:** *Your app uses an API key. How do you keep it safe?*
  - `conceptHint`: Which file tells Git what to leave out?
  - **A (Correct).** Put .env in .gitignore before the first commit, and keep the key in .env. *(Explanation: Correct. Git leaves the .env file out, so the key is not saved or shared with your code.)*
  - **B.** Put it in the web page. *(Explanation: People who open the page can find it.)*
  - **C.** Paste it into an AI chat. *(Explanation: You would be sharing the key with another service.)*
  - **D.** Upload it to a public project, then delete it later. *(Explanation: Older versions can still show the key. Someone may already have copied it.)*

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
