DESIGN_STANDARDS.md

Core Mandate: Built does not mean done, and done does not mean good.

AI accelerates execution, never taste. Every visual choice, interaction, and string in this repository must serve the user's real context—never the statistical average.

1. Project Point of View (Fill Before Building)

Complete this section before prompting or generating UI. If left blank, AI defaults to generic "zombie UI."

Product & Core Job: [What exact problem does this solve in 1–2 sentences?

- solve problem with learning make learning easy and can be anywhere and also help with study for exams and assignments.
- enhance skill and knowledge about everything and anything in the world and get cert to increase job opportunities. 
]

Target User & Context: [Who uses this, on what device, and under what pressure or environment?

- users of all ages who want to learn  
- but it targer profesional who want to enhance skill and knowledge for job opportunities
- school students for learning for exams and assignments
]

Intended Personality / Taste: [e.g., calm & utilitarian, crisp & editorial, fast & local-first

- easy to use understand 
- people with diff knowledge using e learning like coursera edx moodle can easily understand how to use 
]

Primary End-to-End Journey: [eg: Entry -> Core Action -> Verification -> Completed Outcome

real : user want to learn python => user search for python course => user select course => user complete course => user get cert

user is student high school  => user is stressed about subject math  => student click and learn the chapter with diff teaching style and also interactive where student can experiment with it  

]

Deliberate Anti-Pattern / Signature Detail: [One intentional design choice or interaction an LLM would never suggest from a generic brief

- maybe the make it more humanized and friendly 
- dont use font that typical ai 
]

Approved Visual Tokens:

Palette:
- Light-First Daylight Default: Canvas `#F8FAFC`, Surface `#FFFFFF`, Subtle Fill `#F1F5F9`, Hairline Border `#E2E8F0` (1px)
- Primary Brand: Academic Cobalt `#1D4ED8` (hover/press `#1E40AF`, soft tint `#EFF6FF`, tint border `#BFDBFE`)
- Semantic: Mastery/Success `#059669` (soft `#ECFDF5`), Warm Highlight/Streak `#D97706` (soft `#FFFBEB`), Error `#DC2626` (soft `#FEF2F2`)
- Ink: Primary Text `#0F172A`, Secondary Text `#475569`, Muted `#64748B` (never use `#0F172A` or `#111827` as solid black hero/button/card slabs)
- Optional Opt-In Dark Mode (Settings): Soft Slate `#0F172A` canvas, `#1E293B` surface, `#334155` border (never pitch-black `#0A0E17`)

Typography:
- Headings & UI Controls: `Plus Jakarta Sans` (600 SemiBold / 700 Bold, sentence case, tight tracking on display titles)
- Body & Lesson Reading: `DM Sans` (400 Regular / 500 Medium, `15px–16px` readable body, `leading-relaxed`)
- Code, Math & Verification IDs: `JetBrains Mono` (`tabular-nums`)

Spacing & Density: Comfortable mobile touch density (`16px` horizontal gutter, `16px–20px` card padding, `44px–48px` minimum tap targets, single `1px` borders — no boxes-inside-boxes)

2. Rules for AI Coding Agents

When generating or modifying UI in this repository, you MUST follow these constraints:

Think in full flows, not isolated widgets. Never design a screen, modal, or card in isolation. Verify how the user arrives, what state persists, and where they go next.

Use existing templates and tokens first. Do not invent new button styles, card chrome, or ad-hoc color variables when an approved layout or token exists.

Never ship placeholder polish. Rounded corners, subtle shadows, and fake mock data do not count as solving the problem. Wire real empty, loading, error, and recovery states.

Keep code maintainable. Treat AI-generated UI as long-lived production code, not a disposable prototype. Avoid duplicated CSS selectors, dead DOM nodes, or hardcoded counts.

Respect viewport reality. Every layout must work cleanly on both desktop and narrow mobile screens without horizontal clipping or panels that block the primary task.

3. Visual & Layout Guardrails (No AI Fingerprints)

Avoid unexamined AI styling defaults unless explicitly specified in Section 1:

No default AI palettes: Do not default to generic blue-purple gradients, neon glow accents, or unrequested terracotta-and-beige themes.

No gratuitous "eyebrow" labels: Do not place small, all-caps monospace mini-headings above every title or section header.

No awkward decorative chrome: Avoid hooked border accents on rounded cards, decorative status dots with no real data, or non-functional icons (e.g., dead dropdown chevrons).

No cookie-cutter shells: Do not force a 3-pane workspace, sidebar drawer, or chatbox layout onto a task that is better served by a direct, focused flow.

Keep hierarchy earned: Use spacing, typography weight, and alignment before adding borders, boxes inside boxes, or extra badges.

4. UX Writing & Microcopy Standards

Every visible string must respect the user's time and sound written by a person who understands their task:

Ban robotic writing tropes:

No "It's not X, it's Y" phrasing.

No inflated filler ("unlock the power of", "seamlessly", "a pivotal shift", "comprehensive solution").

No hollow commentary that repeats what the UI already shows.

Ban developer jargon in user-facing UI: Replace internal implementation labels (e.g., Hybrid RAG, Vector Chunks, Synthesis Engine, localhost:8000) with plain language describing what the user gets.

Keep human edges: Write short, direct, specific copy. Prefer clear verbs and concrete outcomes over overly smoothed corporate phrasing.

Never pad empty space: If a helper text or subtitle adds no new information, delete it.

5. Honest AI, Trust & Edge-Case States

When building AI-powered or probabilistic features:

Surface uncertainty clearly: Never force binary certainty onto probabilistic results. Define explicit states (e.g., Verified, Partial Match, Uncertain / Not Found) and show what the system checked.

Empower instead of policing: Favor transparent, user-controlled verification (clickable sources, opt-in proof of work, editable inputs) over punitive or opaque checks.

Design graceful recovery:

Zero results: Explain why and offer 1-click recovery actions (e.g., broaden scope, clear filters, retry).

Errors: State what happened in plain language and provide an immediate next action—never dump raw stack traces or developer setup instructions.

Empty states: Guide the user into the primary job immediately without cluttering the screen with redundant starter menus.

6. Signals of Care ("One Level Deeper")

Before marking a feature complete, look for small, high-leverage details that prove you anticipated the user's real context:

Surface live, useful state where the user is already looking (browser tab title, active filter pills, inline status).

Eliminate predictable micro-friction (auto-focus key inputs, sensible keyboard shortcuts, clear form inputs on submit, 1-click primary actions instead of multi-step detours).

Polish alignment, transitions, and responsive breakpoints slightly beyond what a user consciously notices.

7. Pre-Ship Two-Pass Audit

Do not call a UI feature Done until it passes both audits:

Pass A — Journey & Craft Check

[ ] Problem solved: Walked the full primary user journey end-to-end as a real user; no step feels disconnected or dead-ended.

[ ] State integrity: Scope filters, navigation, back/refresh behavior, and multi-turn states do not leak or trap the user.

[ ] Adversarial review: Tested or critiqued the build in a fresh session assuming a real user abandoned it after 60 seconds.

[ ] Craft pass: Iterated past the first working draft and added at least one thoughtful detail tailored to the user's context.

Pass B — Fingerprint & Ownership Check

[ ] Visual scan: Removed default AI gradients, repetitive eyebrows, decorative borders, and generic template bloat.

[ ] Copy scan: Stripped robotic contrasts, hype words, developer jargon, and filler sentences.

[ ] Defend-every-decision test: Can explain why every font, color, spacing rule, and UX pattern exists without saying "AI picked it."