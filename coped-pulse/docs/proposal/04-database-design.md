# 4. Database Design

The database has **14 main tables** (plus Laravel's built-in `sessions`, `cache`, `jobs`, `password_reset_tokens`, `personal_access_tokens`). All foreign keys use **cascade on delete**: deleting a course removes its modules, lessons, enrollments, etc.

## 4.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    organizations ||--o{ users : "has staff"
    organizations ||--o{ courses : "owns"
    users ||--o{ courses : "instructs (instructor_id)"
    courses ||--o{ modules : "contains (ordered)"
    modules ||--o{ lessons : "contains (ordered)"
    courses ||--o{ assessments : "final exam questions"
    modules ||--o{ assessments : "practice questions"
    users ||--o{ enrollments : "enrolls"
    courses ||--o{ enrollments : "has learners"
    users ||--o{ course_payments : "pays"
    courses ||--o{ course_payments : "sold"
    users ||--o{ module_completions : "completes"
    modules ||--o{ module_completions : "completed by"
    users ||--o{ lesson_completions : "completes"
    lessons ||--o{ lesson_completions : "completed by"
    users ||--o{ notes : "writes"
    modules ||--o{ notes : "about"
    users ||--o{ module_feedback : "gives"
    modules ||--o{ module_feedback : "receives"
    users ||--o{ course_ratings : "rates"
    courses ||--o{ course_ratings : "rated"
    courses ||--o{ course_messages : "chat"
    users ||--o{ course_messages : "sends / receives"

    organizations {
        bigint id PK
        string name
        string slug UK
        string logo
    }
    users {
        bigint id PK
        string name
        string email UK
        string phone
        string password
        string role "learner | staff | coordinator"
        bigint organization_id FK
        int daily_goal_items
        string preferred_course_group "professional | primary | secondary | all"
        string profile_photo_path
    }
    courses {
        bigint id PK
        bigint instructor_id FK
        bigint organization_id FK
        string title
        text description
        string status "draft | published | archived"
        string course_mode "certification | school ..."
        string academic_year
        string category_logo "theme colour"
        string billing_type "free | one_time"
        decimal price "RM"
        string cert_title
        string cert_url
        string bundle_title "uploaded PDF"
        string bundle_url
    }
    modules {
        bigint id PK
        bigint course_id FK
        string title
        text description
        string media_url
        int order
    }
    lessons {
        bigint id PK
        bigint module_id FK
        string title
        string content_type "video | pdf | text ..."
        text content_url
        text content
        text transcript
        int order
        int duration "minutes"
    }
    assessments {
        bigint id PK
        bigint course_id FK
        bigint module_id FK "null = final exam"
        text question
        string option_a
        string option_b
        string option_c
        string option_d
        string correct_option
    }
    enrollments {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        decimal progress "0 - 100"
        datetime enrolled_at
        datetime completed_at
        string reference_number
    }
    course_payments {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        string reference UK "CP-YYYY-XXXXXXXX"
        string payment_method "fpx | duitnow | card | ewallet"
        string payment_provider
        decimal amount
        string status "sandbox_success"
        datetime confirmed_at
    }
    module_completions {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        bigint module_id FK
        datetime completed_at
    }
    lesson_completions {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        bigint module_id FK
        bigint lesson_id FK
        datetime completed_at
    }
    notes {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        bigint module_id FK
        text content
    }
    module_feedback {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        bigint module_id FK
        string reaction
        text report
    }
    course_ratings {
        bigint id PK
        bigint user_id FK
        bigint course_id FK
        int rating "1 - 5"
        text review
    }
    course_messages {
        bigint id PK
        bigint course_id FK
        bigint sender_id FK
        bigint recipient_id FK "null = group message"
        text body
        datetime read_at
    }
```

> Column lists show the important fields, not every timestamp. Use `php artisan db:show` / `database-schema` for the exact schema.

## 4.2 Table dictionary

| Table | Purpose | Key rules |
|---|---|---|
| `organizations` | Partner bodies (e.g. UUM CoPED, JLM) | `slug` unique |
| `users` | Everyone who logs in | `email` unique; `role` decides which pages they reach |
| `courses` | A course container | Only `published` is visible to learners; `billing_type = one_time` means paid |
| `modules` | Chapters of a course | `order` kept 1..n automatically |
| `lessons` | Items inside a module (video, PDF, text) | Ordered; `transcript` for videos |
| `assessments` | Multiple-choice questions | `module_id` set = practice quiz for that module; `null` = final exam |
| `enrollments` | Learner ↔ course link + progress | One per learner per course; `completed_at` set when exam passed |
| `course_payments` | Payment record for paid courses | `reference` unique; created in the same DB transaction as the enrollment |
| `module_completions` / `module_user` | Which modules a learner finished | One per learner per module |
| `lesson_completions` | Which lessons a learner finished | Used for the 80% part of progress |
| `notes` | Learner's private notes per module | Only the owner sees them |
| `module_feedback` | Learner's reaction to a module + optional problem report | Helps instructor improve content |
| `course_ratings` | Star rating + review of a course | Shown on course introduction |
| `course_messages` | Chat | `recipient_id null` = group; otherwise private |

## 4.3 Migration history (how the schema grew)

| Date | Change | Why |
|---|---|---|
| Oct 2 2026 | users, courses, modules, lessons, enrollments, role | Core LMS |
| Oct 9–14 | assessments, module completions, indexes, organizations | Exams, progress, multi-organization |
| Oct 15 | notes, video fields, module feedback, lesson completions, daily goal, transcript | Rich learning page |
| Oct 19 | module_user, studio metadata (billing, price, certificate, theme) | Course studio + paid courses |
| Oct 22 | wider role column (coordinator), course messages, phone | Coordinator role + chat |
| Oct 31 | `course_mode` | School vs certification courses |
| Nov 22 | course ratings + reviews, profile photo | Social proof, profile |
| Dec 2–6 | preferred course group, enrollment reference number, course payments | Course groups + checkout + receipts |
| Dec 16 | drop unused `whatsapp_group_url` from courses | Feature not implemented |
