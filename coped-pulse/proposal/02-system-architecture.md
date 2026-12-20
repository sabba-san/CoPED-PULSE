# 2. System Architecture

## 2.1 Technology stack

| Layer | Technology | Why it was chosen |
|---|---|---|
| Backend | **Laravel 13** (PHP 8.3+) | Mature framework: routing, validation, authentication, database (Eloquent ORM), testing all built in |
| Bridge | **Inertia.js 3** | Lets Laravel send React pages directly. No separate REST API to build and secure |
| Frontend | **React 19** + **Tailwind CSS 4** | Fast interactive UI; Tailwind keeps the flat design system consistent |
| Build | **Vite** | Fast development server and production bundling |
| Routing helper | **Ziggy** | Lets React call Laravel route names, e.g. `route('learner.catalog')` |
| Database | **SQLite** (dev); MySQL / PostgreSQL (production option) | Zero setup in development; Laravel switches databases by config only |
| Sessions / cache / queue | Database driver | One less service to run |
| Mobile | **Android (Java)** WebView shell + **React 19** UI bundled into the APK | Reuses web skills; works offline because UI and content ship inside the app |
| Tests | **PHPUnit 12** feature tests | Each feature is checked through real HTTP requests |

## 2.2 Big picture

CoPED PULSE is a **monolith**: one Laravel application serves every page. It is *not* split into a separate API and frontend. The Android app is a separate, self-contained client.

```mermaid
flowchart TB
    subgraph Users
        G[Guest]
        L[Learner]
        I[Instructor]
        C[Coordinator]
        M[Android user]
    end

    subgraph Web["CoPED PULSE web app (one Laravel server)"]
        direction TB
        MW["Middleware<br/>session · CSRF · auth · role check"]
        RT["routes/web.php<br/>62 routes"]
        subgraph Controllers
            AC["Auth<br/>login · register · profile"]
            LC["Learner<br/>catalog · payment · learn ·<br/>progress · assess · certificate"]
            SC["Staff<br/>dashboard · courses · modules ·<br/>lessons · assessments · organization"]
            CC["CourseChat<br/>messages · mark-read"]
        end
        POL["Policies<br/>CoursePolicy · ModulePolicy · AssessmentPolicy"]
        MOD["Eloquent models (14)"]
        INR["Inertia::render → React page"]
    end

    DB[("Database<br/>SQLite / MySQL")]
    FS[("storage/app/public<br/>PDF bundles, profile photos")]

    subgraph Android["Android app v2.8.0"]
        WV["WebView shell (MainActivity.java)"]
        UI["Bundled React UI + webCourses.json"]
        LS[("localStorage on phone")]
        GS["Google Sign-In<br/>(Credential Manager)"]
    end

    G & L & I & C -->|browser HTTPS| MW --> RT --> Controllers
    Controllers --> POL
    Controllers --> MOD --> DB
    Controllers --> FS
    Controllers --> INR -->|HTML first load,<br/>JSON page swaps after| Users
    M --> WV --> UI --> LS
    WV --> GS
```

## 2.3 How one page request works

Inertia is the key idea. On the **first** visit, Laravel returns a full HTML page with React. After that, every click sends a small request with an `X-Inertia` header and Laravel answers with **JSON** (component name + data). React swaps the page without reloading.

```mermaid
sequenceDiagram
    participant B as Browser (React)
    participant MW as Middleware
    participant CT as Controller
    participant P as Policy
    participant DB as Database

    B->>MW: GET /learner/catalog (X-Inertia: true)
    MW->>MW: Start session, check CSRF, check logged in
    MW->>MW: RoleMiddleware: is user a learner? else 403
    MW->>CT: CatalogController@index
    CT->>P: (for staff pages) authorize view/update
    CT->>DB: Course::where(status = published)...
    DB-->>CT: rows
    CT-->>MW: Inertia::render('design_v1/Learner/Catalog', props)
    MW->>MW: HandleInertiaRequests adds shared props:<br/>auth.user, flash messages, unread chat count
    MW-->>B: JSON {component, props}
    B->>B: React renders Catalog page
```

## 2.4 Folder map (web app)

```
coped-pulse/
├── app/
│   ├── Enums/CourseGroup.php            professional | primary | secondary | all
│   ├── Http/Controllers/
│   │   ├── Auth/                         login, logout, register
│   │   ├── Learner/                      12 controllers (catalog, payment, learn, progress, ...)
│   │   ├── Staff/                        6 controllers (dashboard, course, module, lesson, assessment, organization)
│   │   ├── CourseChatController.php      in-app chat (JSON)
│   │   └── ProfileController.php
│   ├── Http/Middleware/                  RoleMiddleware, RedirectIfAuthenticated, HandleInertiaRequests
│   ├── Models/                           14 Eloquent models
│   └── Policies/                         CoursePolicy, ModulePolicy, AssessmentPolicy
├── database/migrations, factories, seeders
├── resources/js/
│   ├── Pages/design_v1/                  ★ live React pages (Auth, Learner, Staff, Profile, Welcome)
│   ├── Layouts/design_v1/                LearnerLayout, StaffLayout
│   ├── Components/, Components/flat/     shared UI (cards, buttons, dialogs, chat bell)
│   └── Utils/                            course groups, guide parser, YouTube/Vimeo URL helpers
├── routes/web.php                        all web routes
├── tests/Feature/                        21 feature test files
├── android/                              Android app (see 06-android-app.md)
└── docs/, proposal/                      documentation
```

> Note: `resources/js/Pages/Auth`, `Pages/Staff`, `Pages/Learner` (outside `design_v1`) are older pages that are no longer routed.

## 2.5 Security model

Every protected request passes **two gates**.

```mermaid
flowchart TD
    R[Incoming request] --> A{Logged in?}
    A -->|No| LG[Redirect to /login<br/>or 401 for JSON]
    A -->|Yes| B{RoleMiddleware<br/>role:staff / role:learner}
    B -->|wrong role| F1[403 Forbidden]
    B -->|ok| C{Policy / ownership check<br/>inside controller}
    C -->|Coordinator| OK[Allowed: all courses]
    C -->|Instructor owns course<br/>AND same organization| OK
    C -->|Learner enrolled<br/>in a published course| OK
    C -->|otherwise| F2[403 / 404]
```

| Gate | Where | Rule |
|---|---|---|
| Authentication | `auth` middleware | Must be logged in (session cookie, regenerated on login) |
| Role | `app/Http/Middleware/RoleMiddleware.php` | `role:staff` lets **staff and coordinators** in; `role:learner` only learners |
| Course ownership | `app/Policies/CoursePolicy.php` | Coordinator → any course. Instructor → only `instructor_id == me` **and** same `organization_id` |
| Coordinator-only | `CourseController@assignInstructor` | `abort_unless(isCoordinator())` |
| Learner access | Learn / progress / certificate controllers | Must have an enrollment; course must be published |
| Chat privacy | `CourseChatController` | Must be a course participant; learners see group messages only from their enrollment date onward, and only their own 1-to-1 messages |
| Paid courses | `CoursePaymentController` | Course must be published and commercial; payment row is created in a DB transaction with a row lock |
| Input | Laravel validation in every controller | e.g. URLs `url|max:2048`, PDF bundles `mimes:pdf|max:15MB` |
| Output | `safeUrl` util in React | Only `http`/`https` links rendered (blocks `javascript:` links) |

## 2.6 Shared data on every page

`HandleInertiaRequests` adds these props to every page so React does not need to ask for them:

- `auth.user`: the logged-in user (name, role, organization, photo)
- `flash`: success / error messages from the last action (shown as toasts)
- `unreadChatSummary`: number of unread chat messages + latest 8 (drives the notification bell)

## 2.7 Deployment view

```mermaid
flowchart LR
    U[Users' browsers] -->|HTTPS| WS[Web server<br/>Nginx/Apache + PHP-FPM]
    WS --> APP[Laravel app<br/>public/index.php]
    APP --> DB[(MySQL / SQLite)]
    APP --> ST[(storage/app/public)]
    APP -.->|optional| Q[Queue worker<br/>php artisan queue:work]
    DEV[Developer] -->|npm run build| ASSETS[public/build<br/>compiled JS/CSS]
    ASSETS --> WS
    APK[Android APK] -.->|installed on phone,<br/>runs offline| PHONE[Phone]
```

Server requirements are listed in `docs/BORANG_KEPERLUAN_SERVER_COPED_PULSE.md`.

## 2.8 Running it locally

```bash
cd coped-pulse
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
composer run dev            # starts Laravel + Vite together
php artisan test --compact  # run the automated tests
```
