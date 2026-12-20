# 6. Android App

## 6.1 What it is

A native Android app (**v2.8.0**, package `my.edu.uum.coped.pulse`, Android 7.0+ / minSdk 24, targetSdk 34) that gives learners and instructors the CoPED PULSE experience on a phone, **including offline study**.

It is built as:

1. A **native Java shell**: `android/app/src/main/java/my/edu/uum/coped/pulse/MainActivity.java` creates a full-screen WebView.
2. A **React 19 + Tailwind 4 UI**: `android/web/` (built with Vite), copied **into the APK** as assets.
3. **Bundled course data**: `android/web/src/data/webCourses.json` + `curriculum.js` (courses, modules, lessons).

Because the UI and data are inside the APK and loaded from `https://appassets.androidplatform.net/assets/index.html` (Android's `WebViewAssetLoader`), the app opens and works **without internet**. Only YouTube videos and external links need a connection.

## 6.2 How it differs from the web app

| | Web app (Laravel) | Android app |
|---|---|---|
| Data source | Server database | Bundled JSON + phone `localStorage` |
| Login | Email + password (server session) | Demo accounts + local registration + **Google Sign-In** |
| Sync with server | n/a | **Not yet**: progress stays on the phone |
| Payment | Sandbox checkout with receipt | Sandbox checkout screen |
| Extra features | Course chat, coordinator role | Forums, Q&A, assignments, announcements, learning pathways, English/Bahasa Melayu toggle, dark mode / colour themes, confetti on completion, spotlight tutorial |
| Certificate | Print from browser | Saved as **PNG** to the phone via a native bridge |

> The Google Sign-In code can send the token to `VITE_API_BASE_URL/auth/google` if that variable is set, but the Laravel app does **not** have that endpoint yet, so the app falls back to an offline session. This is the hook for future server sync.

## 6.3 Native bridge (Java ↔ JavaScript)

`MainActivity` exposes an object named `CopedNative` to the web UI:

| Method | What it does |
|---|---|
| `setSystemBarTheme(dark)` | Matches the status bar to light/dark mode |
| `saveCertificatePng(base64, name)` | Saves the certificate image to the phone's Pictures/Downloads |
| `saveStudyGuideFile(text, name, mime)` | Saves an offline study guide file |
| `isGoogleSignInConfigured()` / `signInWithGoogle()` | Opens the Android Credential Manager Google account sheet; result is returned to `window.__onGoogleSignInResult` |

The shell also handles: full-screen video (`onShowCustomView`), file picker for uploads (`onShowFileChooser`), the hardware back button, and opening external links in the browser.

## 6.4 App screens

| Area | Screens (in `android/web/src/`) |
|---|---|
| Start | `SplashScreen`, `WelcomeLoginScreen`, `CourseFocusOnboardingScreen` (pick interests), `SpotlightTutorial` |
| Learner tabs | Catalog · Pathways · My Courses · Search · Profile (`BottomDock`) |
| Course | `CourseIntroductionScreen`, `CheckoutScreen`, `EnrollmentSuccessScreen`, `LessonPlayer`, `CourseForumsPanel`, `CourseQnaPanel`, `AssignmentCard` |
| Instructor tabs | Overview · Courses · Learners (`screens/instructor/*`: dashboard, course editor, module form, reading page, assignment manager, forum manager, activity) |

## 6.5 Android app flow

```mermaid
flowchart TD
    S([Open app]) --> SP[Splash screen]
    SP --> SES{Saved session<br/>in localStorage?}
    SES -->|Yes| ROLE
    SES -->|No| WL[Welcome / Login]
    WL --> HOW{Sign-in method}
    HOW -->|Demo / registered account| CRED[Check email + password<br/>against local accounts]
    HOW -->|Google| GG[Native Google account sheet]
    GG --> DOM{Email domain}
    DOM -->|moe-dl.edu.my| SCH[School learner profile]
    DOM -->|uum.edu.my / other| PRO[Professional learner profile]
    CRED & SCH & PRO --> SAVE[(Save session<br/>to localStorage)]
    SAVE --> FIRST{First time?}
    FIRST -->|Yes| ON[Onboarding: choose focus<br/>+ spotlight tutorial] --> ROLE
    FIRST -->|No| ROLE{Instructor mode?}

    ROLE -->|Learner| TABS[Bottom dock:<br/>Catalog · Pathways · My Courses ·<br/>Search · Profile]
    TABS --> CI[Course introduction]
    CI --> PAID{Paid?}
    PAID -->|Yes| CO[Checkout] --> ES
    PAID -->|No| ES[Enrollment success]
    ES --> LP[Lesson player<br/>video · reading · quiz]
    LP --> PR[(Progress saved<br/>on phone)]
    PR --> MORE{All lessons done?}
    MORE -->|No| LP
    MORE -->|Yes| CF[Confetti + certificate]
    CF --> PNG[Save certificate PNG<br/>via native bridge]
    LP --> FQ[Forums · Q&A · assignments]

    ROLE -->|Instructor| IT[Instructor tabs:<br/>Overview · Courses · Learners]
    IT --> ED[Edit course, modules,<br/>reading pages, assignments,<br/>forums]
    ED --> PR2[(Saved on phone)]
```

## 6.6 Build & release

```bash
cd coped-pulse/android/web
npm install
npm run build              # Vite writes straight into ../app/src/main/assets
cd ..
./gradlew assembleRelease  # signed with the upload keystore
```

Internal test rounds are recorded in `docs/INTERNAL_TESTING_FORM_COPEDPULSE24.md` and `...30.md`.

> **Security note:** `android/copedpulse-upload.jks` and `android/keystore.properties` (signing key and passwords) are correctly git-ignored. Keep a private backup: if the key is lost you cannot publish updates to the same app; if it leaks, someone else can.
