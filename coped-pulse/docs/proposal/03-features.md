# 3. Features, Explained Module by Module

Each feature below lists **what it does**, **who uses it**, and **where it lives in the code**, so you can open the file and see it working.

Roles in the database (`users.role`): `learner`, `staff` (instructor), `coordinator`.

---

## 3.1 Public & account features

### Landing page
- `GET /` → `design_v1/Welcome.jsx`. Logged-in users are redirected: staff/coordinator → `/dashboard`, learner → `/portal`.

### Register
- `GET|POST /register` → `Auth/RegisteredUserController`.
- Form: name, email, password (+ confirm), role (learner / staff). After success the user is logged in and sent to their home page.

### Login / logout
- `GET|POST /login`, `POST /logout` → `Auth/AuthenticatedSessionController`.
- Session ID is regenerated on login (prevents session fixation) and invalidated on logout.

### Profile
- `GET|PATCH /profile`, `PUT /profile/password` → `ProfileController`.
- Change name, email, phone, profile photo, password.

---

## 3.2 Learner features

| # | Feature | Route | Controller | Page |
|---|---|---|---|---|
| L1 | **Course-group preference**: learner picks Professional / Primary / Secondary / All so the catalog shows relevant courses | `GET|POST /learner/course-group-preference` | `Learner/CourseGroupPreferenceController` | `Learner/CourseGroupPreference.jsx` |
| L2 | **Catalog**: browse and search published courses | `GET /learner/catalog` | `Learner/CatalogController@index` | `Learner/Catalog.jsx` |
| L3 | **Course introduction**: description, curriculum outline, instructor, price, ratings | `GET /learner/catalog/{course}` | `CatalogController@show` | `Learner/Course/Introduction.jsx` |
| L4 | **Enroll (free course)**: one click; duplicate enrollment prevented; gives a reference number `CP-YYYY-0001` | `POST /learner/catalog/{course}/enroll` | `CatalogController@enroll` | confirmation modal / bottom sheet |
| L5 | **Checkout (paid course)**: choose FPX / DuitNow / card / e-wallet + bank/provider; creates a payment record and enrollment together | `GET|POST /learner/catalog/{course}/payment` | `Learner/CoursePaymentController` | `Learner/Payment.jsx` |
| L6 | **Payment receipt** | `GET /learner/payments/{payment}` | `CoursePaymentController@show` | `Learner/PaymentSuccess.jsx` |
| L7 | **Unenroll** | `DELETE /learner/courses/{course}/enroll` | `CatalogController@unenroll` | course actions menu |
| L8 | **Portal (home)**: stats (enrolled, completed, in progress, overall %), "continue where you left off", completed courses | `GET /portal` | closure in `routes/web.php` | `Learner/Portal.jsx` |
| L9 | **Learn page**: course dashboard + curriculum | `GET /learner/courses/{course}/learn` | `Learner/CourseLearnController@show` | `Learner/Course/Learn.jsx` |
| L10 | **Module player**: video (YouTube/Vimeo embed), PDF, text, transcript, maths playground / KSSM manipulatives for school courses | `GET /learner/courses/{course}/modules/{module}/learn` | `CourseLearnController@module` | `Learner/Course/Module.jsx` + `Partials/*` |
| L11 | **Mark lesson / module complete** (and undo) | `POST|DELETE .../modules/{module}/complete`, `.../lessons/{lesson}/complete` | `Learner/ProgressController`, `ModuleCompletionController` | bottom bar buttons |
| L12 | **Notes**: private study notes per module | `POST|DELETE .../modules/{module}/notes` | `Learner/NoteController` | right sidebar |
| L13 | **Module feedback**: rate a module (helpful / not) | `POST|DELETE .../modules/{module}/feedback` | `Learner/FeedbackController` | `Partials/FeedbackBar.jsx` |
| L14 | **Final assessment**: multiple-choice exam, must score 100% | `POST /learner/courses/{course}/assess` | `Learner/AssessmentController` | inside Learn page |
| L15 | **Certificate**: printable, with verification code | `GET /learner/courses/{course}/certificate` | `Learner/CertificateController` | `Learner/Course/Certificate.jsx` |
| L16 | **Course rating + review** (1–5 stars) | `POST /learner/courses/{course}/rating` | `Learner/CourseRatingController` | `RateCourseModal` |
| L17 | **Daily study goal**: number of items per day | `PUT /learner/goal` | `Learner/GoalController` | Portal |
| L18 | **Course chat**: group announcements + private messages to instructor | `/courses/{course}/chat/*` | `CourseChatController` | chat panel + `ChatNotificationBell.jsx` |

### How progress is calculated (important rule)

Implemented in `Learner/ProgressController::sync()` and `ModuleCompletionController`:

- If the course **has a final assessment**: completed lessons/modules give **up to 80%**. Passing the final assessment gives the **last 20%** (progress becomes 100% and `completed_at` is set).
- If the course **has no assessment**: completed items give up to **100%**.
- Failing the assessment **never lowers** progress. The learner can retry.

Example: a course with 10 modules and a final exam. Learner finishes 5 modules → 5/10 × 80 = **40%**. Finishes all 10 → **80%**. Passes the exam with 100% → **100%** and the certificate unlocks.

### Certificate rule
- Unlocked when `completed_at` is set **or** progress ≥ 100.
- Verification code format: `COPED-{enrollment_id}-{course_id}`.
- If the course has an industry credential (`cert_title`, `cert_url`, e.g. PMI-CAPM), a link card is shown on the certificate.

---

## 3.3 Instructor (staff) features

| # | Feature | Route | Controller | Page |
|---|---|---|---|---|
| S1 | **Dashboard**: total courses, modules, enrollments, active learners, completed, in progress, average completion, per-course breakdown, recent activity | `GET /dashboard` | `Staff/DashboardController` | `Staff/Dashboard.jsx` |
| S2 | **Course list**: search, filter (all / live / draft), sort | `GET /staff/courses` | `Staff/CourseController@index` | `Staff/Courses/Index.jsx` |
| S3 | **Create course wizard**: identity (title, year, colour, group), pricing (free / paid in RM), certification | `GET /staff/courses/create`, `POST /staff/courses` | `CourseController@create/store` | `Staff/Courses/Create.jsx` |
| S4 | **Course studio**: one screen with tabs for curriculum, settings, participants, grades, chat | `GET /staff/courses/{course}/edit` | `CourseController@edit` | `Staff/Courses/Edit.jsx` |
| S5 | **Update settings / delete course** | `PUT|DELETE /staff/courses/{course}` | `CourseController@update/destroy` | studio + delete dialog |
| S6 | **Publish ("deploy")**: draft → published, appears in catalog | `POST /staff/courses/{course}/deploy` | `CourseController@deploy` | studio |
| S7 | **Upload PDF bundle**: course material PDF (max 15 MB) | `POST /staff/courses/{course}/bundle` | `CourseController@uploadBundle` | studio |
| S8 | **Modules**: add, rename, edit, delete (order kept automatically) | `/staff/courses/{course}/modules/*` | `Staff/ModuleController` | `Staff/Modules/*` |
| S9 | **Lessons**: video / PDF / text items inside a module | `.../modules/{module}/lessons/*` | `Staff/LessonController` | module edit page |
| S10 | **Assessments**: multiple-choice questions (A–D) per module (practice) or for the course (final) | `/staff/courses/{course}/assessments/*` | `Staff/AssessmentController` | `Staff/Assessments/*` |
| S11 | **Organization page**: partner organization info and its people | `GET /staff/organization` | `Staff/OrganizationController` | `Staff/Organization/*` |
| S12 | **Chat with learners** | `/courses/{course}/chat/*` | `CourseChatController` | studio chat tab |

Course statuses: `draft` → `published` → `archived`. Only `published` courses are visible to learners; learners also get **404** for unpublished courses even if they type the URL.

Course fields worth knowing: `billing_type` (`free` / `one_time`), `price` (RM), `course_mode` (e.g. `certification`, `school`), `category_logo` (theme colour), `cert_title`, `cert_url`, `organization_id`.

---

## 3.4 Subject Coordinator features

The coordinator uses the **same staff screens**, but with wider powers:

| Power | How it is enforced |
|---|---|
| Sees **all** courses (not just own) | `CoursePolicy` returns true for coordinators |
| Edits / publishes / deletes any course | `CoursePolicy@update/delete` |
| **Assigns or reassigns the instructor** of a course | `POST /staff/courses/{course}/assign-instructor` → `abort_unless(isCoordinator())`, else 403 |
| Filters the dashboard and course list by instructor | `DashboardController` passes `instructors` + `isCoordinator` |

Tested in `tests/Feature/SubjectCoordinatorTest.php`.

---

## 3.5 Course chat (in-app messaging)

- **Group (announcement) messages**: `recipient_id = null`, visible to everyone in the course.
- **Private messages**: `recipient_id = user`, visible only to sender and recipient.
- **Post-enrollment privacy gate**: a learner only sees group messages created **on or after** their enrollment date.
- Only course participants (enrolled learners, the instructor, coordinators) can read or send. Sending to someone outside the course is rejected.
- **Unread badge**: shared on every page via `HandleInertiaRequests` → `ChatNotificationBell.jsx`. `POST .../chat/mark-read` clears it.

Tested in `tests/Feature/CourseChatTest.php`.

---

## 3.6 Two audiences: professional vs school

| | Professional (upskilling) | School (KSSR / KSSM) |
|---|---|---|
| Course group | `professional` | `primary`, `secondary` |
| Example courses | Maritime Cyber Security, PMI-CAPM readiness | Tahun 1–3 Mathematics, KSSM pilot |
| Special UI | Industry credential card on certificate | Maths playground, KSSM manipulatives, paper-scan worksheet (proof-of-concept) |
| Payment | Often paid (RM) | Usually free |

The **hybrid paper-scan worksheet** idea (learner solves on paper, photographs it, enters the final answer, earns XP) is described in `../HYBRID_WORKSHEET_SCAN_ASSESSMENT_PROPOSAL.md`. Currently it is a front-end proof-of-concept; storing the photo on the server and teacher grading are planned (see chapter 7).

---

## 3.7 Automated tests (what is proven to work)

| Test file | Covers |
|---|---|
| `AuthTest` | register, login, logout, role redirects |
| `CatalogTest`, `EnrollmentGuardTest` | only published courses, no duplicate enrollment, unpublished → 404 |
| `CoursePaymentTest` | paid checkout, receipt, no double payment |
| `LearnerProgressTest`, `ModuleCompletionTest` | 80/20 progress rule, undo |
| `AssessmentTest`, `NewCourseAssessmentTest`, `StaffAssessmentTest` | 100% pass rule, question CRUD |
| `CertificateTest` | certificate locked until complete |
| `StaffCourseTest`, `StaffLessonTest`, `CourseActionsTest` | course/module/lesson CRUD, ownership 403s |
| `SubjectCoordinatorTest` | coordinator sees all, assigns instructor; staff cannot |
| `CourseChatTest` | participants only, privacy gate, private messages |
| `ModuleEmbedTest`, `CourseLearnControllerTest`, `KssmPilotTest`, `ExampleCourseSeederTest`, `ProfileTest` | video embeds, learn page, school pilot, seed data, profile |

Run: `php artisan test --compact`.
