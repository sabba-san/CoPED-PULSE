# 5. Flowcharts

Every flowchart here follows the real code paths (controller and rule names are shown so you can check them). Shapes used:

- Rounded box `([ ])` = start / end
- Rectangle `[ ]` = process / screen
- Diamond `{ }` = decision
- Cylinder `[( )]` = database write

Contents:

1. [Overall system flow](#51-overall-system-flow)
2. [Register & login](#52-register--login)
3. [Browse & enroll (free and paid)](#53-browse--enroll-free-and-paid)
4. [Paid course checkout (detail)](#54-paid-course-checkout-detail)
5. [Learning & progress tracking](#55-learning--progress-tracking)
6. [Final assessment & certificate](#56-final-assessment--certificate)
7. [Instructor: create and publish a course](#57-instructor-create-and-publish-a-course)
8. [Subject coordinator: oversight & assign instructor](#58-subject-coordinator-oversight--assign-instructor)
9. [Course chat](#59-course-chat)
10. [Access control (who can open what)](#510-access-control-who-can-open-what)
11. [Learner journey end to end (swimlane)](#511-learner-journey-end-to-end-swimlane)
12. [Hybrid paper-scan worksheet (proposed)](#512-hybrid-paper-scan-worksheet-proposed)

---

## 5.1 Overall system flow

```mermaid
flowchart TD
    S([User opens CoPED PULSE]) --> W[Landing page /]
    W --> A{Logged in?}
    A -->|No| L[Login or Register]
    L --> A
    A -->|Yes| R{Role?}

    R -->|learner| LP[Learner Portal /portal]
    LP --> LC[Catalog] --> EN[Enroll / Pay] --> LR[Learn modules] --> AS[Final assessment] --> CE[Certificate]
    LR --> CH1[Chat with instructor]

    R -->|staff| SD[Staff Dashboard /dashboard]
    SD --> SC[My courses] --> ST[Course studio:<br/>modules · lessons · quizzes ·<br/>participants · grades · chat] --> PB[Publish]

    R -->|coordinator| CD[Dashboard: all courses]
    CD --> CA[Review any course] --> AI[Assign / reassign instructor]
    CA --> ST

    PB -.->|course appears in| LC
    CE --> E([End])
```

---

## 5.2 Register & login

```mermaid
flowchart TD
    S([Guest]) --> Q{Has an account?}
    Q -->|No| RG[Open /register]
    RG --> F1[Fill name, email, password,<br/>confirm password, role]
    F1 --> V1{Valid?<br/>email unique,<br/>passwords match}
    V1 -->|No| E1[Show error under field] --> F1
    V1 -->|Yes| DB1[(Create user,<br/>password hashed)]
    DB1 --> LOGIN_OK

    Q -->|Yes| LG[Open /login]
    LG --> F2[Enter email + password]
    F2 --> V2{Credentials correct?}
    V2 -->|No| E2[Show 'credentials do not match'] --> F2
    V2 -->|Yes| LOGIN_OK[Start session<br/>regenerate session ID]

    LOGIN_OK --> R{Role}
    R -->|learner| P{Course group<br/>chosen before?}
    P -->|No| CG[Choose Professional /<br/>Primary / Secondary / All] --> PO
    P -->|Yes| PO([Learner Portal])
    R -->|staff or coordinator| D([Staff Dashboard])
```

Code: `Auth/RegisteredUserController`, `Auth/AuthenticatedSessionController`, `Learner/CourseGroupPreferenceController`, `Middleware/RedirectIfAuthenticated`.

---

## 5.3 Browse & enroll (free and paid)

```mermaid
flowchart TD
    S([Learner on Catalog]) --> SR[Search / filter by course group]
    SR --> CL[Click a course card]
    CL --> PUB{Course published?}
    PUB -->|No| X404([404 Not found])
    PUB -->|Yes| IN[Course Introduction page:<br/>description, curriculum, price, rating]
    IN --> ENR{Already enrolled?}
    ENR -->|Yes| GO([Go to Learn page])
    ENR -->|No| BT[Click Enroll]
    BT --> PAID{billing_type =<br/>one_time and price > 0?}
    PAID -->|Free| CF[Confirmation modal]
    CF --> DB1[(Create enrollment<br/>reference CP-YYYY-0001)]
    DB1 --> OK[Success screen / toast] --> GO
    PAID -->|Paid| PAY[[Go to checkout<br/>see 5.4]]
```

Code: `Learner/CatalogController@index/show/enroll`.

---

## 5.4 Paid course checkout (detail)

```mermaid
flowchart TD
    S([Learner clicks Enroll<br/>on a paid course]) --> CK{Course published<br/>and commercial?}
    CK -->|No| X([404])
    CK -->|Yes| PG[Payment page:<br/>course summary + amount in RM]
    PG --> M[Choose method:<br/>FPX · DuitNow · Card · E-wallet]
    M --> PR[Choose provider<br/>e.g. Maybank2u, CIMB Clicks, Touch 'n Go]
    PR --> SUB[Confirm & pay]
    SUB --> V{Method and provider valid?}
    V -->|No| ER[Show validation error] --> M
    V -->|Yes| TX[Start DB transaction<br/>lock user + course rows]
    TX --> AE{Already enrolled?<br/>e.g. double click}
    AE -->|Yes| LEARN([Go to Learn page<br/>no second charge])
    AE -->|No| P1[(Create course_payment<br/>ref CP-YYYY-XXXXXXXX,<br/>status sandbox_success)]
    P1 --> P2[(Create enrollment)]
    P2 --> CM[Commit transaction]
    CM --> RC[Receipt page:<br/>reference, method, provider, amount]
    RC --> LEARN
```

> **Sandbox:** no real money moves yet. The status is always `sandbox_success`. Connecting a real gateway (FPX via a payment provider) is planned in Phase 4.

Code: `Learner/CoursePaymentController@create/store/show`. Tested in `CoursePaymentTest`.

---

## 5.5 Learning & progress tracking

```mermaid
flowchart TD
    S([Learner opens course<br/>/learner/courses/id/learn]) --> G1{Published AND enrolled?}
    G1 -->|No| X([404 / 403])
    G1 -->|Yes| D[Course dashboard:<br/>progress bar, modules list,<br/>continue button]
    D --> M[Open a module]
    M --> T{Lesson type}
    T -->|video| V[YouTube / Vimeo embed<br/>+ transcript]
    T -->|pdf| P[PDF viewer]
    T -->|text| X1[Formatted guide]
    V & P & X1 --> SIDE[Optional: write notes,<br/>give feedback, practice quiz,<br/>chat with instructor]
    SIDE --> MC[Click 'Mark complete']
    MC --> DB1[(Save lesson / module completion)]
    DB1 --> CALC{Course has<br/>final assessment?}
    CALC -->|Yes| C80[progress = done / total × 80]
    CALC -->|No| C100[progress = done / total × 100]
    C80 & C100 --> DB2[(Update enrollment.progress)]
    DB2 --> NX{More modules?}
    NX -->|Yes| M
    NX -->|No, has exam| EX[[Take final assessment<br/>see 5.6]]
    NX -->|No, no exam| DONE([Course complete<br/>progress 100%])
```

Undo is allowed: `DELETE .../complete` removes the completion and recalculates progress.

Code: `Learner/CourseLearnController`, `Learner/ProgressController::sync()`, `Learner/ModuleCompletionController`.

---

## 5.6 Final assessment & certificate

```mermaid
flowchart TD
    S([Learner starts final assessment]) --> Q[Answer all multiple-choice<br/>questions A / B / C / D]
    Q --> SB[Submit]
    SB --> SC[Server counts correct answers<br/>score = correct / total × 100]
    SC --> PASS{All correct?<br/>score = 100%}
    PASS -->|No| F[Show score and<br/>'try again' message]
    F --> KEEP[Progress is NOT reduced] --> Q
    PASS -->|Yes| DB1[(enrollment.progress = 100<br/>completed_at = now)]
    DB1 --> MSG[Show 'Assessment passed!<br/>certificate unlocked']
    MSG --> CERT[Open certificate page]
    CERT --> CHK{completed_at set<br/>OR progress ≥ 100?}
    CHK -->|No| LOCK([Certificate locked])
    CHK -->|Yes| SHOW[Show certificate:<br/>name, course, date,<br/>code COPED-enrollmentId-courseId]
    SHOW --> IND{Course has industry<br/>credential?}
    IND -->|Yes| CARD[Show link card<br/>e.g. PMI-CAPM]
    IND -->|No| PRINT
    CARD --> PRINT[Print / save as PDF]
    PRINT --> RATE[Optional: rate the course] --> E([End])
```

Code: `Learner/AssessmentController@assess`, `Learner/CertificateController@show`, `Learner/CourseRatingController`.

---

## 5.7 Instructor: create and publish a course

```mermaid
flowchart TD
    S([Instructor on Dashboard]) --> NC[Click 'New course']
    NC --> W1[Step 1 · Identity:<br/>title, academic year,<br/>theme colour, course group]
    W1 --> W2[Step 2 · Pricing:<br/>Free or Paid RM price]
    W2 --> W3[Step 3 · Certification:<br/>optional industry cert title + URL]
    W3 --> SV{Valid?}
    SV -->|No| W1
    SV -->|Yes| DB1[(Create course<br/>status = draft,<br/>instructor = me,<br/>organization = mine)]
    DB1 --> STU[Open Course Studio]

    STU --> TAB{Choose tab}
    TAB -->|Curriculum| MOD[Add module<br/>order = last + 1]
    MOD --> LES[Add lessons:<br/>video URL / PDF / text]
    LES --> QZ[Add practice questions<br/>per module]
    QZ --> FE[Add final exam questions]
    FE --> STU
    TAB -->|Settings| SET[Edit title, price,<br/>cert,<br/>upload PDF bundle] --> STU
    TAB -->|Participants| PT[See enrolled learners<br/>+ progress] --> STU
    TAB -->|Grades| GR[Grade matrix:<br/>learner × module + exam] --> STU
    TAB -->|Chat| CH[Answer learners] --> STU

    STU --> RDY{Ready to go live?}
    RDY -->|No| STU
    RDY -->|Yes| DEP[Click Publish]
    DEP --> AUTH{Policy: owner<br/>or coordinator?}
    AUTH -->|No| F([403])
    AUTH -->|Yes| DB2[(status = published)]
    DB2 --> LIVE([Course visible in catalog])
```

Code: `Staff/CourseController` (`create`, `store`, `edit`, `update`, `deploy`, `uploadBundle`), `Staff/ModuleController`, `Staff/LessonController`, `Staff/AssessmentController`.

---

## 5.8 Subject coordinator: oversight & assign instructor

```mermaid
flowchart TD
    S([Coordinator logs in]) --> D[Dashboard: stats for ALL courses]
    D --> FL[Filter by instructor]
    FL --> CL[Course list: all instructors' courses]
    CL --> CH{Action}
    CH -->|Review| ED[Open studio<br/>CoursePolicy allows any course]
    ED --> PUB[Edit / publish / archive]
    CH -->|Reassign| AS[Choose new instructor]
    AS --> G{Is user a coordinator?}
    G -->|No - normal staff| F([403 'Only coordinators<br/>can assign instructors'])
    G -->|Yes| DB[(courses.instructor_id = new)]
    DB --> OK([New instructor now sees<br/>the course in their list])
    CH -->|Delete| DEL[Confirm dialog naming the course] --> DB2[(Delete course<br/>+ cascade children)]
```

Code: `Staff/DashboardController`, `Staff/CourseController@assignInstructor`, `Policies/CoursePolicy`.

---

## 5.9 Course chat

```mermaid
flowchart TD
    S([User opens course chat]) --> P{Course participant?<br/>enrolled learner,<br/>instructor, or coordinator}
    P -->|No| F([403])
    P -->|Yes| R{Role}
    R -->|Learner| LQ[Load: group messages sent<br/>on/after MY enrollment date<br/>+ private messages to/from me]
    R -->|Staff / coordinator| SQ[Load all course messages]
    LQ & SQ --> SHOW[Show chat; mark as read<br/>→ bell badge cleared]
    SHOW --> SEND[Type message]
    SEND --> TO{Recipient?}
    TO -->|None| GRP[(Save as group message<br/>recipient_id = null)]
    TO -->|A person| CHK{Recipient in this course?}
    CHK -->|No| ER[Error: recipient is not<br/>part of this course]
    CHK -->|Yes| PRV[(Save private message)]
    GRP & PRV --> NOTIF[Other users see unread<br/>count on bell icon]
```

Code: `CourseChatController@index/store/markRead`, `Middleware/HandleInertiaRequests` (unread summary), `Components/ChatNotificationBell.jsx`.

---

## 5.10 Access control (who can open what)

```mermaid
flowchart LR
    REQ[Request] --> AUTH{Logged in?}
    AUTH -->|No| LOGIN[/login/]
    AUTH -->|Yes| ROUTE{Route group}

    ROUTE -->|/portal, /learner/*| RL{role = learner?}
    RL -->|No| F1[403]
    RL -->|Yes| EN{Course pages:<br/>published + enrolled?}
    EN -->|No| F2[404]
    EN -->|Yes| OK1[Allowed]

    ROUTE -->|/dashboard, /staff/*| RS{role = staff<br/>or coordinator?}
    RS -->|No| F3[403]
    RS -->|Yes| CO{Coordinator?}
    CO -->|Yes| OK2[Allowed: all courses]
    CO -->|No| OWN{Owns course AND<br/>same organization?}
    OWN -->|Yes| OK3[Allowed]
    OWN -->|No| F4[403]

    ROUTE -->|/courses/id/chat/*| CP{Course participant?}
    CP -->|Yes| OK4[Allowed]
    CP -->|No| F5[403]
```

| Capability | Guest | Learner | Instructor | Coordinator |
|---|:-:|:-:|:-:|:-:|
| Landing, register, login | ✅ | – | – | – |
| Portal, catalog, enroll, pay | ❌ | ✅ | ❌ | ❌ |
| Learn, notes, assessment, certificate | ❌ | ✅ enrolled | ❌ | ❌ |
| Dashboard, create course | ❌ | ❌ | ✅ | ✅ |
| Edit / publish / delete course | ❌ | ❌ | ✅ own | ✅ all |
| Assign instructor | ❌ | ❌ | ❌ | ✅ |
| Course chat | ❌ | ✅ enrolled | ✅ own | ✅ all |

---

## 5.11 Learner journey end to end (swimlane)

```mermaid
sequenceDiagram
    actor L as Learner
    participant W as Web app
    participant DB as Database
    actor I as Instructor

    I->>W: Create course, add modules/lessons/exam
    W->>DB: courses, modules, lessons, assessments (draft)
    I->>W: Publish
    W->>DB: status = published

    L->>W: Register / login
    L->>W: Browse catalog, open course
    alt Free course
        L->>W: Enroll
        W->>DB: enrollment
    else Paid course
        L->>W: Pay (FPX / card / e-wallet)
        W->>DB: course_payment + enrollment (one transaction)
        W-->>L: Receipt
    end
    loop each module
        L->>W: Watch / read lesson, mark complete
        W->>DB: completion + progress (up to 80%)
    end
    L->>W: Ask a question in chat
    W->>DB: course_message
    I->>W: Reply
    L->>W: Submit final assessment
    alt 100% correct
        W->>DB: progress 100, completed_at
        W-->>L: Certificate unlocked
        L->>W: Print certificate, rate course
    else less than 100%
        W-->>L: Score shown, retry
    end
    I->>W: View grades / participants
```

---

## 5.12 Hybrid paper-scan worksheet (proposed)

For school (KSSR) maths courses. Phase 1 is a front-end proof-of-concept; the grey steps are the proposed Phase 2.

```mermaid
flowchart TD
    S([Pupil opens maths module<br/>course_mode = school]) --> Q[Read question<br/>e.g. 39 + 47 in column form]
    Q --> PA[Solve on paper by hand]
    PA --> PH[Take photo with phone / tablet camera]
    PH --> PV[Preview image]
    PV --> OK{Photo clear?}
    OK -->|No, attempts < 2| PH
    OK -->|Yes| ANS[Type final answer]
    ANS --> CHK{Answer correct?}
    CHK -->|No| HINT[Show hint, try again] --> PA
    CHK -->|Yes| XP[+50 XP, mark subtopic done]
    XP --> SAVE[(Phase 2: save photo to server<br/>worksheet_submissions)]
    SAVE --> TG[Phase 2: teacher reviews photo,<br/>grades, comments]
    TG --> LOCK([Locked after teacher verifies])

    classDef planned fill:#eee,stroke:#999,color:#555
    class SAVE,TG,LOCK planned
```

Full details: `../HYBRID_WORKSHEET_SCAN_ASSESSMENT_PROPOSAL.md`.
