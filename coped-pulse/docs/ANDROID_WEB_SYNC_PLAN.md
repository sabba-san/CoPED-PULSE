# Plan: keep the Android app and the website on one database, with a dedicated payment API

> **Status:** planned, not started. To be built by Dinos. Paths are relative to the repo root.

## Context
The Android app (React UI in `android/web/`, inside a WebView) keeps courses, accounts, progress and even "payments" only in the phone's `localStorage`. Checkout is simulated on the phone (`TODO(security)` in [CheckoutScreen.jsx:47](android/web/src/components/CheckoutScreen.jsx#L47), and the receipt number comes from `generateReceiptRef()` in App.jsx). The Laravel website has the real database but exposes only `GET /api/user`.

The supervisor has asked that the app and the website stay in sync with one database, without conflicts, and that payments are handled properly.

**Approach:** the server database is the **only source of truth**. The phone keeps a cache (the last server copy) plus a queue of changes it hasn't sent yet. Payments go through a dedicated API that reuses the website's payment code and can never charge twice.

**Does this have to be done before the IT meeting? No.** It's built and tested on the PC first, and the IT domain is just a setting (`VITE_API_BASE_URL`). Questions to bring are at the end.

## Why the database won't conflict
| Data | Who writes it | Conflict guard |
|---|---|---|
| Users (password or Google) | Website registration, API Google login | Existing `unique(email)` + new `unique(google_id)`; Google links to the existing account by verified email, so one person = one `user_id` |
| Courses, modules, lessons | Website only (instructors edit on the web; the app is read-only when connected) | Single writer: nothing to merge |
| Enrollments | Free: enroll endpoint. Paid: payment endpoint only | Existing `unique(user_id, course_id)` + `firstOrCreate` |
| Module / lesson completions | Web + app | Existing `unique(user_id, module_id)` / `unique(user_id, lesson_id)`; endpoints are idempotent |
| Payments | Server only, inside one DB transaction with the enrollment | New unique `idempotency_key` + the existing unique `reference` |

**Phone rule:** after every pull, the local state is **replaced** by the server state, then any changes still waiting to be sent are applied on top. Nothing on the phone outlives the server copy, so an un-completion made on the website shows up on the phone too. Payments are **never** queued offline.

Course and module IDs already match the database: `web-18` is course 18 and `m-23` is module 23 (`dbId` in `webCourses.json`). Sanctum is installed (`User` uses `HasApiTokens`), and CORS already allows `api/*`.

## Server (Laravel)
1. **API routes:** add a `v1` group in `routes/api.php`. Controllers go in `app/Http/Controllers/Api/V1/` (make them with `php artisan make:controller`).
   - `POST login` (`throttle:6,1`): email + password → `createToken('android')->plainTextToken` plus a profile (name, email, role).
   - Behind `auth:sanctum`:
     - `POST logout`
     - `GET me`
     - `GET courses`: published courses with visible modules and lessons.
     - `GET progress`: `{ enrolledIds, completedNodeIds, payments[] }` in app IDs.
     - `POST courses/{course}/enroll`: free courses only. A paid course returns 422 `requires_payment`.
     - `POST courses/{course}/modules/{module}/complete`
     - `POST courses/{course}/payments` (dedicated payment API, see step 3).
2. **One copy of the completion rules:** move the body of `ModuleCompletionController::store` ([ModuleCompletionController.php](app/Http/Controllers/Learner/ModuleCompletionController.php)) into `Enrollment::completeModule(Module $module)`. It covers the pivot, `ModuleCompletion`, the lesson cascade and the progress/`completed_at` calculation. The web and API controllers both call it, with the same checks: published course, module belongs to the course, not hidden, enrolled.
3. **Dedicated payment API, sharing one code path with the web:**
   - Move the transaction in `CoursePaymentController::store` ([CoursePaymentController.php](app/Http/Controllers/Learner/CoursePaymentController.php)) into `CoursePayment::purchase(User $user, Course $course, string $method, string $provider, ?string $idempotencyKey): ?CoursePayment`. It does what the website does today: lock, check published and commercial, skip if already enrolled, create the payment and the enrollment together.
   - Move `PAYMENT_METHODS` into `CoursePayment` as a public const, so web and API validate against the same list.
   - **Amount always comes from `$course->price` on the server.** The app never sends an amount.
   - Migration (`php artisan make:migration`): add a nullable unique `idempotency_key` (uuid) to `course_payments`.
   - The API endpoint requires `idempotency_key` (a uuid made by the phone once per checkout).
     - If that key already exists for this user, return the same payment (200) and don't create a new one.
     - A simultaneous duplicate that hits the unique key (`UniqueConstraintViolationException`) is caught and gets the existing payment back.
     - The response is `{ reference, amount, method, provider, status, courseId }`.
   - The web `store` calls `CoursePayment::purchase` with key `null`, so the website's behavior doesn't change.
4. **Google sign-in: one person, one account** (`POST /api/v1/auth/google`, `throttle:6,1`). The app already sends this request (`{ id_token }`, [App.jsx:1049](android/web/src/App.jsx#L1049)); the route doesn't exist yet. The website has no Google login today.
   - **Check the token is real:** send it to Google's `https://oauth2.googleapis.com/tokeninfo?id_token=…` using Laravel's `Http` client (no new package). Accept it only if:
     - `aud` equals `services.google.client_id`, which is the Web client ID already in `android/app/src/main/res/values/strings.xml`, set as env `GOOGLE_CLIENT_ID`;
     - `iss` is `accounts.google.com` or `https://accounts.google.com`;
     - `email_verified` is `true`.
     Anything else returns 401. Add a code comment: `shortcut: tokeninfo is one HTTP call per login; switch to local JWKS verification if login volume grows`.
   - **Migration:** add a nullable unique `google_id` to `users`. It stores Google's `sub`, the account's permanent ID, which stays the same even if the person changes their email.
   - **Match the person, in this order:**
     1. A user with this `google_id`: that's them.
     2. Otherwise, a user with the same email: the **same person who registered with a password before**. Save the `google_id` on that existing account. Their enrollments, progress and payments stay attached, and their password still works on the website.
     3. Otherwise, create a new learner account (name and email from Google, a random password because the column isn't nullable, `email_verified_at = now()`).
   - **Protection against takeover:** if the matched email already has a **different** `google_id`, refuse with 409 and don't link. Email is only used to link when Google says `email_verified` is true.
   - The response has the same shape as `/login`: `{ token, user }`. From there on the server knows the person by `user_id`, so it doesn't matter whether they signed in with a password or Google.
5. **API resource:** add `app/Http/Resources/CourseResource.php` (plus a module resource) that outputs the app's course shape.
   - Course: `id: "web-{id}"`, `dbId`, `title`, `shortDesc`, `academicYear`, `billingType`, `price`, `certTitle`, `instructor`, `categoryId`, `mode`.
   - Modules: `syllabusModules[]` with `id: "m-{id}"`, `dbId`, `title`, `desc`, `order`, `videoUrl`, `lessons[]`.
   - `categoryId` comes from the course group (primary/secondary → `school`, otherwise `ai`).
   - The app keeps building colors, lab kind and nodes with its existing helpers.
   - Check the `Lesson` and `LessonMaterial` columns when writing this.

## App (`android/web/src`)
1. **`data/api.js` (new, small):** `apiFetch(path, options)` adds `VITE_API_BASE_URL` and `Authorization: Bearer <coped_pulse_api_token_v1>`. It returns `null` when no base URL is set, so demo builds keep working unchanged.
2. **Login (App.jsx login handler):** with the API configured, call `POST /login` first.
   - Server rejects the password: login fails. There's no local fallback.
   - Network error: fall back to `verifyAccountPassword` ([passwordHash.js](android/web/src/utils/passwordHash.js)), but only for an account that has logged in with the server on this phone before.
   - **Google button:** keep the existing native flow (`CopedNative.signInWithGoogle` → `idToken`). Then use the `/auth/google` response (token + server profile) instead of creating a passwordless account only on the phone. If the server refuses, show its message and don't log in. If the network fails, allow offline entry only for a Google account that the server already confirmed on this phone.
3. **Courses ([courseStore.js](android/web/src/data/courseStore.js)):**
   - Add `replaceServerCourses(list)`. It runs the list through the existing `withInstructorDefaults` and `withSyncedModules`, replaces the stored courses, then calls `commit()`, which already saves to `localStorage` as the offline copy.
   - With the API configured, the instructor screens (`screens/instructor/`) hide create, edit and delete and show "Edit courses on the website".
4. **Sync loop (App.jsx learner state):**
   - Pull (`GET courses` + `GET progress`) on app start, after login, when the app comes back to the foreground (`visibilitychange`), and after the queue is sent.
   - After a pull, set enrolled and completed to the server's values, then re-apply what's still in `coped_pulse_sync_queue_v1`.
   - Free enroll and module completion update the screen right away, then post. If posting fails, the change goes into the queue. The queue is sent on start and on the `online` event, and resending is safe.
5. **Checkout ([CheckoutScreen.jsx](android/web/src/components/CheckoutScreen.jsx)):** with the API configured:
   - Make one `crypto.randomUUID()` per checkout, call `POST courses/{id}/payments`, and show the server's `reference` on the receipt instead of `generateReceiptRef()`.
   - Offline: disable the pay button with "Payment needs an internet connection".
   - A timeout retries with the **same** key, so the user is never charged twice.
   - Without the API, the existing sandbox flow stays for the demo build.

**Not in this round:** forum, Q&A, assignments, a "Sign in with Google" button on the website (the same `google_id` column will support it later), a real payment gateway (both web and app stay on the sandbox until UUM picks FPX/ePay; that change will touch only `CoursePayment::purchase`).

## Tests
- New `tests/Feature/MobileApiTest.php` (`php artisan make:test --phpunit MobileApiTest`), covering:
  - Login returns a token; a wrong password gives 422; calls without a token get 401.
  - **Google** (fake Google's answer with `Http::fake`):
    - The email of an existing password user links to **that same user id**, and their enrollments are still there.
    - Signing in again finds the user by `google_id`, even after their email changes.
    - A new email creates one learner.
    - A wrong `aud` or `email_verified=false` gives 401.
    - An email already linked to a different `google_id` gives 409.
  - `courses` returns only published courses and visible modules.
  - Free enroll works; enrolling in a paid course returns `requires_payment`.
  - Module complete needs enrollment, and posting twice leaves one row.
  - `progress` reflects an un-completion done through the web route.
  - **Payment:** the same `idempotency_key` twice gives one payment and one enrollment; the amount equals the server price even if the client sends one; paying for an unpublished or free course returns 404.
- Existing tests show the refactors didn't change the website: [ModuleCompletionTest.php](tests/Feature/ModuleCompletionTest.php), [LearnerProgressTest.php](tests/Feature/LearnerProgressTest.php), [CoursePaymentTest.php](tests/Feature/CoursePaymentTest.php), [EnrollmentGuardTest.php](tests/Feature/EnrollmentGuardTest.php).
- `vendor/bin/pint --dirty --format agent`.

## Verification (end to end)
1. `php artisan serve`, then in `android/web` run `VITE_API_BASE_URL=http://localhost:8000/api/v1 npm run dev`, with the website open in a second browser tab.
2. Log in as the same seeded learner in both tabs.
3. Course sync: publish or edit a course on the web, reload the app, and the change shows.
4. Progress sync: complete a module in the app and it appears on the web portal; un-complete it on the web, bring the app back to the foreground, and the app matches.
5. Google: the browser preview can't open the native sheet, so this runs on the APK once HTTPS is ready. Sign in with Google using the email of an existing password account, then check with Boost `database-query` that the same `users.id` now has `google_id` and that no second user row was created. Before HTTPS, rely on the `MobileApiTest` Google cases.
6. Payment: buy a paid course in the app and check with Boost `database-query`:
   - `course_payments` has 1 row and `enrollments` has 1 row.
   - The reference shown in the app matches the database.
   - Replaying the same request (DevTools → "Replay XHR") doesn't add a second row.
7. Offline: switch the network off and complete a module. It's queued, and the pay button is disabled. Switch it back on and the module reaches the server.
8. Run the `verify` skill (`scripts/launch-web.sh` / `scripts/launch.sh`), save evidence to `.verify-evidence/`, run `scripts/cleanup.sh`, and update `.claude/skills/verify/features/` for login, sync and payment.
9. **APK on a phone:** needs the IT HTTPS domain. The app correctly blocks plain HTTP (`cleartextTrafficPermitted="false"`, `MIXED_CONTENT_NEVER_ALLOW`), and those settings stay as they are.

## Questions for the IT meeting
- The final domain (e.g. `pulse.uum.edu.my`) with a valid SSL certificate (the app requires HTTPS).
- `https://<domain>/api/v1/*` reachable from outside UUM (learners on mobile data); don't strip the `Authorization` header.
- Production database: MySQL/MariaDB instead of the dev SQLite. Row locks in the payment step only take effect there, and the unique keys protect both.
- Who runs `php artisan migrate` on each deploy (the new `idempotency_key` column and Sanctum's `personal_access_tokens`).
- Server PHP version matches the project (8.5); `APP_URL` set to the domain; daily database backups.
- Set `GOOGLE_CLIENT_ID` in the server `.env` (the same Web client ID as the app), and allow outbound HTTPS from the server to `oauth2.googleapis.com`.
- Which real payment gateway UUM will use (FPX / ePay UUM), for a later round.
