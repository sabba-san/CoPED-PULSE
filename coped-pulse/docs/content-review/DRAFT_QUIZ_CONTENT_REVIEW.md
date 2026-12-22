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
*(Existing Q1 & Q2 remain untouched; review Q3–Q5 below before merging)*

- **DRAFT Q3:** *Why should you write a clear specification or checklist before asking an AI coding assistant to edit multiple files?*
  - `conceptHint`: Think about how ambiguity leads to unintended edits across files.
  - **A.** It makes the AI respond slower. *(Explanation: Clear specs actually reduce back-and-forth rework.)*
  - **B (Correct).** It aligns scope, constraints, and acceptance criteria so changes stay surgical and verifiable. *(Explanation: Correct — explicit specs prevent scope creep and make testing straightforward.)*
  - **C.** AI tools cannot read code without a PDF spec. *(Explanation: AI tools can read source files directly, though specs guide intent.)*
  - **D.** It replaces the need for running tests. *(Explanation: Specs define what to test, they never replace running tests.)*

- **DRAFT Q4:** *After an AI generates a bug fix, what is the safest step before committing the code?*
  - `conceptHint`: Consider how you prove a fix actually works in the real app.
  - **A.** Trust the summary and push immediately. *(Explanation: Summaries can miss runtime or edge-case regressions.)*
  - **B.** Delete existing unit tests so the build passes. *(Explanation: Removing tests hides regressions instead of fixing them.)*
  - **C (Correct).** Review the diff and run the relevant automated/live verification checks. *(Explanation: Correct — inspecting the diff and running real checks proves the fix works without regressions.)*
  - **D.** Copy the code into a separate unused folder. *(Explanation: Unused copies do not verify the active codebase.)*

- **DRAFT Q5:** *Which practice best prevents leaking secrets when prototyping apps with AI?*
  - `conceptHint`: Recall where API keys and passwords should live versus source code.
  - **A.** Paste production API keys directly into frontend components. *(Explanation: Frontend code is visible to every user and leaks keys immediately.)*
  - **B (Correct).** Keep secrets in gitignored `.env` files and never commit real credentials. *(Explanation: Correct — environment variables keep secrets out of version control and client bundles.)*
  - **C.** Share `.env` files in public chat threads. *(Explanation: Sharing `.env` files exposes credentials.)*
  - **D.** Rename the secret variable to `tempKey`. *(Explanation: Renaming a hardcoded secret still exposes it in source control.)*

---

### B. CAPM® Exam Preparation (`web-16`) — Currently 3 Final Assessment Questions → +2 DRAFT Questions
*(Aligned with PMI CAPM® ECO Domains 3 & 4; review before merging)*

- **DRAFT Q4 (Domain 3 · Agile):** *In Scrum, who is primarily responsible for maximizing the value of the product and ordering the Product Backlog?*
  - `conceptHint`: Distinguish between the role that owns product value vs the role that facilitates Scrum ceremonies.
  - **A.** Scrum Master *(Explanation: The Scrum Master coaches the team and removes impediments, rather than owning backlog priority.)*
  - **B (Correct).** Product Owner *(Explanation: Correct — the Product Owner is accountable for maximizing value and managing the Product Backlog.)*
  - **C.** Project Sponsor *(Explanation: The Sponsor provides funding and executive support, not day-to-day backlog ordering.)*
  - **D.** Quality Auditor *(Explanation: Quality auditing verifies process compliance, not backlog prioritization.)*

- **DRAFT Q5 (Domain 4 · Business Analysis):** *Which artifact links each project requirement from its origin through design, implementation, and testing?*
  - `conceptHint`: Think of the matrix used to trace requirements to deliverables and test cases.
  - **A.** Risk Register *(Explanation: A Risk Register tracks threats and opportunities, not requirement lineage.)*
  - **B.** RACI Chart *(Explanation: A RACI Chart maps roles and responsibilities, not requirement traceability.)*
  - **C (Correct).** Requirements Traceability Matrix (RTM) *(Explanation: Correct — an RTM tracks each requirement from business need to verified deliverable.)*
  - **D.** Issue Log *(Explanation: An Issue Log tracks active problems needing resolution.)*

---

## 2. School Math Final Assessments (`web-19`–`web-24`) — Sample DRAFT `conceptHint`s & Option Explanations

*(All 6 School Final Assessments already have 5 questions; below are the DRAFT hints & explanations ready for subject-teacher review before shipping into `webCourses.json`.)*

### Example: KSSM Tingkatan 1 (`web-22`) — Bab 1 & Final Assessment Sample
- **Q (`Antara berikut, yang manakah integer negatif?`):**
  - `conceptHint`: Integer negatif ialah nombor bulat yang bernilai kurang daripada sifar dan bertanda `−`.
  - **A. `+7`:** *(Explanation: `+7` ialah integer positif kerana lebih besar daripada 0.)*
  - **B. `-4` (Correct):** *(Explanation: Tepat — `-4` ialah nombor bulat bertanda negatif yang kurang daripada 0.)*
  - **C. `0`:** *(Explanation: `0` ialah integer neutral — bukan positif dan bukan negatif.)*
  - **D. `1/2`:** *(Explanation: `1/2` ialah pecahan positif, bukan integer.)*

### Example: KSSR Tahun 2 (`web-20`) — Pecahan & Wang Sample
- **Q (Pecahan wajar / nilai setengah):**
  - `conceptHint`: Bandingkan pengangka (atas) dengan penyebut (bawah) — setengah bermaksud 1 daripada 2 bahagian sama besar.
  - *(Per-option explanations follow the exact same structure: explain why each wrong choice is off and why the correct choice matches the rule.)*

---

## 3. Approval Checklist
- [ ] Approve Vibe Coding (`web-25`) DRAFT Q3–Q5
- [ ] Approve CAPM® (`web-16`) DRAFT Q4–Q5
- [ ] Approve School (`web-19`–`web-24`) `conceptHint` & per-option `explanation` format so all 30 School Final Assessment questions can be populated & shipped in `webCourses.json`
