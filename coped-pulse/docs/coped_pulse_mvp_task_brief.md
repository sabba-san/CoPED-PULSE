# CoPED-PULSE — AI Context & MVP Task Brief

## 1. Project Overview
- **System Name:** CoPED-PULSE (Learning Management System / Open Learning Platform)
- **Platforms:** Web Application & Android Mobile App
- **Concept:** A Coursera-style open learning platform for the public, lecturers, and school students—supporting modular courses, interactive activities, quizzes, progress tracking, and certificate generation.
- **Current Status:** ~80% complete.
- **Target Milestone:** Demo & Pilot MVP ready within **2 weeks** (before January) for RMC and UMIT presentation, accounting for a 1-week leave in between.

---

## 2. Strict MVP Scope (2 Modules Only)
To hit the deadline safely, the system must be locked down to **only two visible modules**:

1. **CAPM Module (Pilot Batch)**
   - **Target Users:** CAPM program participants (first pilot batch).
   - **Features:** Structured chapters/subtopics, training materials, practice tests/quizzes, progress tracking, and completion certificate.
   - **Note:** Currently using dummy data; needs a clean shell ready for real CAPM syllabus, slides, and question bank.

2. **Free Public Math Module (PISA Prep)**
   - **Target Users:** Primary/secondary school students and the public.
   - **Features:** Existing math materials, interactive activities, short notes, quizzes, and engaging visual feedback (e.g., animations/confetti).

---

## 3. Priority Task List

### Phase 1: Immediate Cleanup & Unblocking (Before Leave)
- [ ] **Wipe Dummy Data:** Remove all testing accounts, placeholder courses, and junk records from the database without breaking schema integrity.
- [ ] **Lock Course Catalog:** Hide or remove all other test courses so only **CAPM** and **Free Public Math** appear in the catalog/search.
- [ ] **Verify Free Public Math Flow:** Test end-to-end on both Web and Android (`Login -> Enroll -> View Material/Activity -> Take Quiz -> Check Progress -> View Certificate`).
- [ ] **Prepare CAPM Module Shell:** Set up clean chapter/subtopic placeholders so real CAPM materials and question banks can be uploaded quickly once received.
- [ ] **Deployment Prep (UUMIT):** Ensure environment variables, build configs, and server requirements are ready for UUMIT deployment (`Ticket#2026121344000591`).

### Phase 2: Final Sprint (Return Week / Pre-Demo)
- [ ] **Upload Real CAPM Content:** Populate the CAPM module with actual materials and practice quizzes.
- [ ] **Full End-to-End QA (Web + Android):** Verify zero crashes on login, enrollment, quiz submission, progress bars, and certificate generation.
- [ ] **Generate End-User Documentation:** Create a clear, screenshot-based user guide covering account registration/login, enrolling in a course, completing lessons/quizzes, and viewing certificates.
- [ ] **Code Freeze:** Stop all code changes at least 24 hours before the demo.

---

## 4. Strictly Out of Scope (Do NOT Build Now)
- **No iOS build** (focus strictly on Web and Android).
- **No live payment gateway** or complex billing integration.
- **No additional modules** beyond CAPM and Free Public Math.
- **No major UI redesigns** or heavy architecture refactoring.

---

## 5. Instructions for AI Assistant
When helping with this project:
1. **Prioritize stability over perfection:** Suggest minimal, safe changes that won't break working flows.
2. **Respect the 2-module MVP scope:** Flag or defer any feature creep to "Post-Demo / Phase 2."
3. **Focus areas:** Assist with safe database cleanup scripts, bug fixes in the core user flow (`Login -> Enroll -> Quiz -> Progress/Cert`), deployment configuration, and drafting concise end-user documentation.