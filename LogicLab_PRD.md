# LogicLab
## Product Requirements Document & Design Specification

**Version:** 2.0 — confirmed monorepo architecture · 9 December 2026  
**Status:** Ready for implementation planning; requirements not yet implemented or validated with users.  
**Target release:** Personal MVP for 2027 interview preparation.  
**Tagline:** Think first. Code better.  
**Primary audience:** Indonesian students, fresh graduates, junior software engineers and backend developers.  
**Product owner:** Project owner.  
**Design reference:** User-provided monochrome property website screenshot (5 December 2026), to be placed at `references/design-reference.webp`. This document translates its editorial art direction, not its real-estate content or layout literally.

---

## 01 — Product vision

LogicLab is an interview-preparation workspace where a learner practices solving real programming problems independently, receives deterministic feedback, learns from mistakes, and simulates technical assessments under time pressure. It combines basic programming, algorithmic patterns, SQL, debugging and practical backend business rules.

**Core promise:** every session ends with a clear next action and evidence of learning, not a generic AI score.

### Problems
- A beginner can follow tutorials yet freeze when given a new problem without AI.
- Existing challenge lists can be overwhelming; learners need a sequence appropriate to their current ability.
- Algorithm-only preparation leaves gaps in SQL, API concepts, debugging and practical business logic.
- Getting an accepted submission does not prove that the learner can explain the solution or reproduce it later.
- AI tools can solve the task for the learner instead of helping them reason.

### Goals
1. Offer a working daily practice loop: choose → think → code → run → submit → review → revisit.
2. Measure independently solved problems and retention, rather than clicks, streaks alone or AI opinions.
3. Make assessments reproducible with server-side timing and deterministic grading.
4. Build a coherent, accessible, monochrome interface that feels editorial outside the workspace and utilitarian inside it.
5. Keep operating cost and implementation scope appropriate to a solo developer.

### Non-goals (initial release)
No hiring marketplace, employer test administration, surveillance/proctoring, social feed, leaderboards, real-time multiplayer, native mobile app, certification, AI-generated question publishing without review, or payment integration. LogicLab does not predict whether a candidate will pass a specific employer's interview. Public challenge examples are not leaked company questions.

### User roles
- **Learner:** owns drafts, attempts, assessment sessions, bookmarks, notes and progress; cannot access hidden fixtures or other users' work.
- **Content admin:** authors, tests, publishes, retires and versions challenges; sees operational statistics, not unnecessary learner code. No public registration as admin.
- **System worker:** executes bounded jobs and writes results; never acts as an interactive user.

### Proposed success metrics (targets, not measured results)
| Metric | Definition | Initial target |
|---|---|---|
| First value | New activated learner submits one challenge within 24h | ≥ 60% |
| Repeat learning | Activated learners completing ≥3 sessions in first 7 days | ≥ 40% |
| Independent solve | First accepted challenge attempt without hint/solution exposure in the current version | Track by topic; improve against baseline |
| Retention | Previously solved challenges accepted again without help on scheduled review | Track 7/30-day cohorts |
| Execution reliability | Valid queued jobs receive a terminal non-infrastructure result | ≥ 98% |
| Feedback latency | p95 visible-test run end-to-end for normal workloads | ≤ 8s target, validate under load |

An execution service error is not a wrong answer. Do not show invented cohort metrics for new users.

## 02 — Release scope and decisions

| Phase | Scope | Exit condition |
|---|---|---|
| P0 — private MVP | Auth, onboarding/diagnostic, Today, challenge library, JavaScript editor, run/submit, hidden tests, 40 authored and verified challenges, progress, notes, review queue, one timed assessment, minimal admin publishing | Complete full learning loop on actual execution service; assessment timer and isolation tested |
| P1 — interview beta | Remaining 35 challenges (75 total), PostgreSQL practice, expanded assessment packs, TypeScript/Python only after runner validation, practical debugging, richer review analytics | All published tasks have deterministic fixtures and reference tests; SQL isolated; language parity tested |
| P2 — optional | AI mentor/interviewer, API integration tasks, additional languages, 90-day curriculum refinements, subscriptions if actual repeat usage supports them | Quality, costs, safety, learning impact measured |

**Decisions made for this PRD:** JavaScript first (fastest route to a working MVP for a web/backend learner); Indonesian explanatory content with English technical vocabulary; desktop-first coding experience; free private MVP; AI optional and disabled by default in assessments. The full 75-question catalogue is a curriculum proposal; complex concurrency/API tasks require a dedicated test harness and may remain unpublished until it exists. TypeScript and Python are not promised as available on day one. Initial 40 challenges are explicitly marked [P0] below.

## 03 — Information architecture

| Route | Access | Purpose |
|---|---|---|
| `/` (marketing origin) | Public | Next.js landing, preview challenges, explain method |
| `/` (application origin) | Public | Laravel Rust redirect to login or `/app` |
| `/login`, `/register` | Public | Auth and account recovery entry |
| `/onboarding` | Learner | Target role, language, available time, diagnostic/skip |
| `/app` | Learner | Today: next practice, review due, recent work |
| `/app/challenges` | Learner | Search/filter/sort problem library |
| `/app/challenges/:slug` | Learner | Focused coding workspace |
| `/app/roadmap` | Learner | Topic progression, recommended next steps |
| `/app/assessments` | Learner | Assessment packs and previous attempts |
| `/app/assessments/:sessionId` | Owner | Focused timed workspace |
| `/app/results/:sessionId` | Owner | Final assessment report |
| `/app/review` | Learner | Spaced repetition and bookmarked mistakes |
| `/app/progress` | Learner | Evidence-based progress and activity |
| `/app/settings` | Learner | Language, editor, timezone, account/privacy |
| `/admin/challenges` | Admin | Versioned authoring and publishing |
| `/admin/executions` | Admin | Queue health, failures and operational controls |

All routes except the marketing-origin `/` and optional public marketing pages belong to Laravel Rust. Next.js links to the application origin using a configured public URL, not Inertia navigation. Laravel Rust owns login, register, recovery, logout, learner workspace and admin. There is no duplicate dashboard or authentication in Next.js. No pricing page or subscription checkout until P2 is approved.

P2: `/app/interview` and `/app/interview/:id`. Side navigation: Today, Challenges, Roadmap, Assessments, Review, Progress; Settings in bottom profile menu. Do not add separate redundant dashboards or empty menu items.

## 04 — Functional requirements

### FR-01 Auth & onboarding (P0)
Register/login, logout, verify/recover credentials using the existing Laravel Rust authentication and session mechanisms; enforce ownership and roles on the server. Ask target role (junior software engineer/backend), preferred language (available languages only), time budget (15/30/60 min), experience, timezone (default Asia/Jakarta; editable). Offer optional 5-item placement diagnostic covering basic, string, array, hash map and debugging; score based on actual submissions. Skipping starts foundational track without labelling user weak. Persist state; allow retake/settings change. No password stored in plaintext.

### FR-02 Today (P0)
Primary action: Continue current challenge or Start next challenge. Show due reviews, next topic, recent attempts, realistic weekly practice summary. A new account gets actionable onboarding, not zeros everywhere. If all due work complete, offer optional fresh practice. If execution unavailable, surface service state, preserve draft, and allow reading/review.

### FR-03 Challenge library (P0)
Search by title/tag; filters topic, difficulty, type, status, estimated duration; sort by recommended, difficulty, recent. Preserve filter state in URL. Show title, topic, difficulty as plain text, status (Not started / Attempted / Solved / Reviewed), estimated time. Support pagination and keyboard navigation. Empty results offer Clear filters. No giant grid of colorful cards. Use list/table on desktop, stacked rows on narrow screens.

### FR-04 Problem workspace (P0)
Desktop split: left 40% description, right 60% editor, resizable; independently scrollable. Left includes title, difficulty, instructions, input/output, examples, constraints, tabs for submissions and notes; hints only in practice. Right includes language (supported only), filename, editor settings, Run and Submit; lower resizable output console with sample cases, runtime status and errors. Autosave after 800 ms idle, flush on navigation, restore latest draft per challenge version + language; show Saving/Saved/Offline/Conflict. Local unsynced buffer scoped by user, never presented as saved to server. Reset starter code requires confirmation; copy/paste remains allowed. For P0 use Monaco or equivalent accessible editor with a plain textarea fallback. Normal language completion is fine; generative AI is off in assessment.

**Reasoning step:** optionally write approach, edge cases and expected complexity before coding. Do not require a verbose essay for every practice task. After accepted: ask a short reflection or provide a review checklist; show editorial only after explicit reveal.

### FR-05 Execution and submission (P0)
- Run: executes only public examples or bounded custom input. Does not mark solved or change mastery.
- Submit: asynchronous job against all required public and hidden cases for the pinned published challenge version. An accepted result requires all mandatory cases to pass.
- Each job captures immutable code, language/runtime version, challenge version, limits and mode. Disable double-click duplicates using idempotency key; preserve latest draft separately.
- States: queued → running → accepted / wrong_answer / compilation_error / runtime_error / time_limit / memory_limit / output_limit / system_error / cancelled. On infrastructure failure show Retry, not failure of user code. Bound retries and mark stale jobs terminal.
- Display passed/total counts, public diffs, actionable compile/runtime errors with secrets removed; hidden case input/output/reference solution never sent to client. Hidden feedback may reveal coarse category only in practice; no hidden details in active assessment.
- Never grade using AI. Test suites authored with normal/boundary/invalid-input cases where specified, verified against reference solution and intentionally wrong implementations. Exact judge semantics per task; JSON typed equality default, order-insensitive comparator only when explicitly specified, whitespace normalization for stdout tasks, explicit tolerances for numeric tasks.

### FR-06 Hints and solution review (P0)
Three authored hint levels: clarify → technique → pseudocode. Unlock sequentially on request; record events per challenge version. Editorial reveals explanation, complexity, pitfalls and reference implementation after acceptance or explicit surrender. Reveal does not prevent future learning but excludes that attempt from independent first-solve metrics. Assessment endpoints deny hint/editorial access on any question in active session; no AI answer route. Users can mark a question for review and record mistakes.

### FR-07 Learning roadmap & review (P0)
Foundation → core patterns → data structures → backend → simulation. Topics have prerequisite recommendations, not hard gates in practice. Recommendation order: due reviews first; then an unfinished challenge in selected track; then unsolved appropriate-difficulty topic with low evidence; fallback next curated task. Review after an assisted/failed task at 1 day; independent accepted schedules 3 days; subsequent independent accepts progress intervals 7, 14, 30 days, subsequent failure resets to 1 day. Due dates use UTC storage with local display; one review record per learner and challenge version. Repeated review success is not another unique solved challenge. Skips reschedule/leave due; never erase history.

### FR-08 Timed assessment (P0 basic, P1 expanded)
Show pack role, duration, rules, question count and allowed languages before start. On Start create immutable versioned session and server deadline; timer starts once, persists after refresh/relogin, cannot pause or extend from client. Questions can be opened in any order; save and mark for review. No hints, editorial, generative AI or hidden test detail in-session. One active session per user (transaction/unique constraint). Accept explicit Submit and autosubmit last saved code for unanswered/changed questions at deadline using an immutable server-side snapshot. A submission admitted before deadline may complete later; close admissions at deadline using server time. Grade only admitted immutable submissions/snapshots; do not count results from other modes. Finish idempotently; session states active → finalizing → completed, or abandoned with history; pending infrastructure failures remain pending or report incomplete rather than score zero. Refresh derives remaining time from server time. Results include score, per-topic gaps, code review links, and recommended next practice. This is a self-practice exam, not a secure employer exam; external AI use cannot be guaranteed absent, and no surveillance is implemented.

### FR-09 Progress (P0)
Show unique solved, independent first solves, review success, practice sessions, weekly goal, recent attempts and topic-level evidence. Avoid fabricated skill percentages. Suggested topic states: No evidence (0 attempted), Practicing (attempted but <3 independently solved), Developing (≥3 independent solves), Reviewed (≥3 plus at least 2 independent due-review successes); thresholds are product heuristics, not proficiency certification. Count active practice time only approximately (focused heartbeat bounded per session; exclude idle and duplicate tabs), clearly label estimated. Streak based on at least one completed submission/review on learner's local calendar day; use historical event date, do not reassign when timezone changes. No punishment for breaking streak.

### FR-10 SQL & practical backend (P1)
SQL uses seeded ephemeral PostgreSQL dataset per job, least-privilege read-only role, statement/connection/resource limits, no extensions/network/cross-database access, discard after execution. Compare typed rows including duplicates, ordered only when task requires order; allow multiple correct SQL solutions. DDL/DML challenges deferred until disposable write-enabled harness exists. Backend business tasks initially pure functions with deterministic fixtures; HTTP/API tasks use a bounded isolated integration harness in P2; never promise runnable HTTP exercises before harness exists. Debugging tasks provide starter code with a defect and the same deterministic test engine; score correctness rather than exact textual patch.

### FR-11 AI mentor and mock interviewer (P2)
Opt-in, not a chatbot on every screen. Mentor uses authored hints and Socratic questions; no solution unless learner explicitly requests after exiting assessment. Mock interview: clarify, propose approach, discuss edge cases, code, reason about complexity, follow-up, rubric-based summary with evidence. Separate deterministic correctness from advisory AI feedback; show uncertainty and allow reporting bad output. Treat code/problem text as untrusted input; no tool access or secrets in prompt. Consent before sending code to external LLM; redact sensitive data, limit cost/tokens, provide non-AI fallback. Disabled server-side during timed assessments for assessed questions.

### FR-12 Admin authoring (P0)
Create draft, edit localized content, tags, starter code, reference solutions, fixtures and limits; validate schema; run reference suite and known-wrong solution checks; preview learner view; publish immutable version; retire without losing history. Changing content/test suite creates a new version; existing attempts/sessions remain pinned. Reject invalid examples, empty mandatory cases, missing reference tests or unsupported language. Audit publish/retire actions. Hidden test access restricted to authorized admin and worker, not client preview payload.

## 05 — Grading and assessment design

Practice result: Accepted if every mandatory case passes; otherwise terminal failure with safe feedback. Partial points are informative and never equivalent to solved. For assessments, score each problem = sum of passed fixture weights / sum of mandatory fixture weights × problem points; weights set before session, nonnegative, and required total >0. Final score = sum of best admitted valid score per question / sum of question points ×100. No speed bonus, no arbitrary AI score, no deduction for compile errors beyond failing cases; infrastructure errors excluded from finalization until resolved or marked incomplete. Runtime/complexity shown separately, not inferred solely from noisy elapsed time. Code quality/explanation feedback optional advisory and rubric-based, not part of automated score.

| Pack | Duration | Mix | Phase |
|---|---:|---|---|
| Foundation | 30 min | 3 easy functions + 1 debugging task | P0 |
| Junior Software Engineer | 60 min | 3 array/string/hash-map tasks + 1 search/sort | P1 |
| Backend Developer | 90 min | 2 coding/business rules + 1 SQL + 1 debugging | P1 |
| Mixed Coding Assessment | 70 min | 4 tasks, rising difficulty | P1 |
| Mock Live Interview | 45 min | 1–2 tasks and explanation | P2 |

These packs are product designs, not claims about all employers. CodeSignal's public General Coding Assessment is a benchmark for 4 tasks/70 minutes; HackerRank's public kit informs core topics. Avoid copying proprietary question text/fixtures.

## 06 — 90-day learning path

| Days | Focus | Suggested cadence |
|---|---|---|
| 1–15 | Fundamentals, functions, conditions, loops | 1–2 tasks/day and review |
| 16–35 | Array, string, hash map, sorting, two pointers | 1 task/day, explain and retry |
| 36–55 | Search, stack, queue, recursion, tree, graph, complexity | 1 task/day, topic review |
| 56–75 | SQL, business logic, API concepts, debugging | 1 practical task/day |
| 76–90 | Timed tests, weak topics, live explanation | 2 simulations/week + review |

Daily recommendations honor selected time budget and due reviews. 90 days is a suggested path, not a promise of job readiness. P0 offers the portion backed by published content; locked/unavailable features are not shown as working.

## 07 — Curriculum / 75 challenge backlog

Difficulty: B = beginner, E = easy, M = medium, H = hard; [P0] marks initial 40. Each row is a proposed problem brief, not a complete validated implementation. Author original problem text and fixtures before publishing. Prefer pure functions in P0, integer currency amounts in IDR for business tasks, explicit input domains.

| ID | Challenge | Level | Expected reasoning / contract | Release |
|---|---|---|---|---|
| 01 | Odd or Even | B | Return parity for signed integer, including zero | P0 |
| 02 | FizzBuzz | B | Generate labels 1..n using combined divisibility first | P0 |
| 03 | Fibonacci Sequence | B | Return first n terms; define n=0,1 and safe range | P0 |
| 04 | Prime Number | E | Reject n<2, check divisors to square root | P0 |
| 05 | Factorial | B | Return n!, n=0 returns 1; safe integer range | P0 |
| 06 | Reverse Number | E | Preserve sign; trailing zeros disappear; bounded integer | P0 |
| 07 | Sum of Digits | B | Sum absolute integer digits, zero included | P0 |
| 08 | Leap Year | B | Gregorian century exception | P0 |
| 09 | Number Pattern | B | Nested loop, exact row strings | P0 |
| 10 | Star Pyramid | B | Center alignment, no trailing spaces; return array of lines | P0 |
| 11 | Reverse String | B | Reverse ASCII text; empty string | P0 |
| 12 | Palindrome Checker | E | Normalize ASCII letters/digits; two-pointer | P0 |
| 13 | Count Vowels | B | Case-insensitive ASCII vowels | P0 |
| 14 | Valid Anagram | E | Compare ASCII character frequencies | P0 |
| 15 | First Unique Character | E | Return index or -1 using frequency | P0 |
| 16 | Character Frequency | E | Return map of ASCII character counts | P0 |
| 17 | Longest Common Prefix | E | Compare across strings; empty list returns empty | P0 |
| 18 | String Compression | E | Run-length encode consecutive characters | P0 |
| 19 | Reverse Words | E | Reverse word order, normalize whitespace | P0 |
| 20 | Longest Unique Substring | M | Sliding window; return length | P0 |
| 21 | Maximum and Minimum | B | Single pass on nonempty array | P0 |
| 22 | Second Largest Number | E | Distinct runner-up or null | P0 |
| 23 | Remove Duplicates | E | Preserve first-seen order | P0 |
| 24 | Missing Number | E | Distinct values in 0..n; return absent value | P0 |
| 25 | Two Sum | E | Distinct indices, exactly one pair; hash map | P0 |
| 26 | Move Zeroes | E | Stable nonzero order; return modified array | P0 |
| 27 | Merge Sorted Arrays | E | Two pointers, duplicates preserved | P0 |
| 28 | Rotate Array | E | Right rotation, k modulo length; empty list | P0 |
| 29 | Maximum Subarray | M | Kadane; all-negative input | P0 |
| 30 | Product Except Self | M | Prefix/suffix, zero handling; no division requirement | P0 |
| 31 | Valid Parentheses | E | Stack, close order, empty valid | P0 |
| 32 | Implement Queue | E | FIFO, command list, null on empty dequeue | P0 |
| 33 | Binary Search | E | Sorted distinct input; return index or -1 | P0 |
| 34 | Bubble Sort | E | Ascending numeric sort; implement algorithm without sort() | P0 |
| 35 | Merge Sort | M | Divide and conquer; ascending order, no built-in sort | P0 |
| 36 | Reverse Linked List | E | Rewire nodes; harness reconstructs and serializes | P1 |
| 37 | Linked List Cycle | M | Detect cycle using pointer structure fixture | P1 |
| 38 | Climbing Stairs | E | Count ways using 1/2 steps; bounded n | P1 |
| 39 | Binary Tree Depth | E | DFS/BFS; empty tree returns 0 | P1 |
| 40 | Number of Islands | M | Flood fill, orthogonal adjacency | P1 |
| 41 | Filter Active Users | B | WHERE; deterministic order only when requested | P1 |
| 42 | Second Highest Salary | E | Distinct salary, null if missing | P1 |
| 43 | Duplicate Emails | E | GROUP BY/HAVING; specified case rules | P1 |
| 44 | Customers Without Orders | E | Anti-join, handle missing orders | P1 |
| 45 | Monthly Revenue | M | Group settled orders by calendar month/timezone | P1 |
| 46 | Best Selling Products | M | Join + quantity aggregation; define ties | P1 |
| 47 | Employee Ranking | M | DENSE_RANK by department | P1 |
| 48 | Customer Transaction History | M | Multiple joins, prevent unintended duplication | P1 |
| 49 | Invalid Transactions | M | Match explicitly defined invalidity criteria | P1 |
| 50 | Running Total Revenue | M | Window frame; deterministic tie-breaker | P1 |
| 51 | Shopping Cart Calculator | E | Line totals, quantities, integer amounts | P0 |
| 52 | Discount Engine | E | Mutually exclusive tiers and shipping threshold | P0 |
| 53 | Stock Validation | E | Aggregate duplicate SKU requests; reject unavailable stock | P0 |
| 54 | Booking Conflict | M | Half-open intervals [start,end), adjacent allowed | P0 |
| 55 | Shipping Cost Calculator | E | Zone and weight thresholds, exact rounding | P1 |
| 56 | Employee Payroll | M | Fictional pay rules, no legal/tax claim | P1 |
| 57 | Attendance Validator | M | Shift windows and grace period, explicit timezone | P1 |
| 58 | Order Status Machine | M | Allowed transitions, terminal states | P1 |
| 59 | Pagination Logic | E | Page bounds, stable ordering, total pages | P1 |
| 60 | Role Permission Checker | E | Deny by default, explicit grants | P1 |
| 61 | Rate Limiter | H | Sliding-window pure state simulation; no real requests | P1 |
| 62 | Transaction Reconciliation | M | Match reference IDs and amounts; duplicates | P1 |
| 63 | Queue Management | M | FIFO/priority with stable ties | P1 |
| 64 | Invoice Generator | M | Integer currency, defined tax/rounding assumptions | P1 |
| 65 | Subscription Billing | H | Fictional billing rules and deterministic UTC dates | P1 |
| 66 | Fix Infinite Loop | B | Fix loop termination in supplied function | P0 |
| 67 | Fix Incorrect Calculation | B | Correct calculation/precedence | P1 |
| 68 | Fix Off-by-One Error | E | Boundary indexing and empty input | P1 |
| 69 | Fix Null Reference | E | Null handling according to contract | P1 |
| 70 | Fix Async/Await Bug | M | Await all bounded mocked promises; deterministic fixture | P1 |
| 71 | Fix Incorrect SQL Join | M | Correct join keys/cardinality | P1 |
| 72 | Fix Duplicate Transaction | H | Idempotent pure-state event reducer | P1 |
| 73 | Fix Authentication Logic | M | Correct mocked authorization conditions, no real credentials | P1 |
| 74 | Fix Pagination Bug | E | Correct offset and boundary calculations | P1 |
| 75 | Fix Race Condition | H | Deterministic concurrent-event simulation; real isolation harness deferred | P1 |

For constraints like disallowing built-in sort, specify the rule explicitly; output tests alone do not prove algorithm choice. Use advisory code review or a well-tested static rule, never claim full detection.

### Example A — executable contract: FizzBuzz
- Slug `fizzbuzz`, beginner, 10 min, `function fizzBuzz(n)` returns `string[]`. 0 ≤ n ≤ 1000, integer; for i=1..n return `FizzBuzz` if divisible by 3 and 5, `Fizz` if only 3, `Buzz` if only 5, otherwise decimal string. No printing requirement.
- Public: n=5 → `["1","2","Fizz","4","Buzz"]`; n=0 → `[]`.
- Required hidden fixtures: n=1; n=3; n=15 (both divisors); n=30; n=1000 (large valid). Reference generates expected output; publish only after independently cross-checking it.
- Hint ladder: inspect divisibility → modulo → combined rule before individual rules. Editorial: loop 1..n, time O(n), output O(n).

### Example B — executable contract: Two Sum
- Slug `two-sum`, easy, 15 min, `function twoSum(nums, target)` returns two distinct indices `[i,j]` in ascending order. Exactly one pair exists; 2 ≤ length ≤ 100000; values/target signed integers within ±10^9. Return indices, not values.
- Public: `[2,7,11,15],9` → `[0,1]`; `[3,2,4],6` → `[1,2]`.
- Hidden fixture proposals: `[3,3],6` → `[0,1]`; `[-5,2,7],2` → `[0,2]`; `[0,4,3,0],0` → `[0,3]`; generated `[0,1,...,99999],199997` → `[99998,99999]`. Final case performance limits must be calibrated per runtime.
- Hint ladder: complement → lookup already seen numbers → map value to index. Editorial: hash map O(n) expected time/O(n) space. Brute force valid on small cases but large case may fail time limit.

### Example C — executable contract: Discount Engine
- Slug `discount-engine`, easy, 15 min, `function calculateTotal(subtotal, shippingFee)` returns `{discount, shipping, total}` as integers. Both inputs nonnegative safe integers, subtotal ≤ 10^9, shippingFee ≤ 10^6. Apply 20% discount at subtotal ≥500000, else 10% at ≥100000, else zero; free shipping at subtotal ≥300000 based on pre-discount subtotal. Discount rounded down to rupiah; tiers not cumulative. Total = subtotal - discount + shipping.
- Public: (150000,20000) → `{discount:15000,shipping:20000,total:155000}`; (500000,20000) → `{discount:100000,shipping:0,total:400000}`.
- Hidden fixture proposals: (0,20000) → `{discount:0,shipping:20000,total:20000}`; (99999,20000) → `{discount:0,shipping:20000,total:119999}`; (100000,20000) → `{discount:10000,shipping:20000,total:110000}`; (299999,20000) → `{discount:29999,shipping:20000,total:290000}`; (300000,20000) → `{discount:30000,shipping:0,total:270000}`; (499999,20000) → `{discount:49999,shipping:0,total:450000}`.
- Hint ladder: separate discounts from shipping → check largest tier first → use integer arithmetic. Reflection: why is the shipping threshold evaluated before discount? Time O(1), auxiliary space O(1).

### Example D — SQL: Customers Without Orders (P1)
- `customers(id INT PK, name TEXT NOT NULL)` and `orders(id INT PK, customer_id INT NULL REFERENCES customers(id))`. Return `id,name` for customers having no linked orders, ordered by id.
- Seed customers (1,Ana),(2,Budi),(3,Citra); orders (10,1),(11,1),(12,NULL). Expected (2,Budi),(3,Citra). Hidden fixtures: no orders, all customers ordered, empty customers, NULL foreign key. `NOT EXISTS` or left join anti-join valid; `NOT IN` with NULL is a useful wrong reference.

### Content record contract
`slug`, `version`, `title`, `locale`, `topicIds`, `difficulty`, `kind`, `estimatedMinutes`, `statement`, `constraints`, `examples[]`, `languageTemplates[]`, `functionSignature`, `inputSchema`, `outputSchema`, `comparisonMode`, `testCases[]` (visibility, weight, mandatory, input, expected, category), `runtimeLimits`, `hintLevels[]`, `editorial`, `referenceSolutions[]`, `knownWrongSolutions[]`, `publishStatus`. Only learner-safe fields are returned to frontend. Fixtures are versioned; reference solutions and hidden cases never embedded in public static assets.

---

## 08 — Design direction: monochrome editorial × developer utility

### What to take from the supplied screenshot
- Near-black and grayscale imagery with strong tonal contrast, clean white content sections.
- Large, restrained sans-serif headings and left-aligned editorial copy.
- Asymmetric image compositions and well-defined visual hierarchy, not rows of identical cards.
- Generous negative space, occasional rounded photo crops, minimal navigation, restrained circular arrow detail.

### What NOT to copy
Real-estate images, property text, hero photography inside the editor, excessive card rounding, unreadable white-on-photo text, or a marketing-page layout on every screen. Do not reproduce the reference's background frame around the actual app. No gradients/glows/mesh, neon accent, glassmorphism, colorful KPI cards, fake dashboards, generic 3D robot artwork, decorative badges, floating AI chat bubble or excessive pills. An image can have a flat dark overlay for contrast; this is not a decorative gradient. No stock image as filler. All controls must perform a real action or be omitted.

### Brand and typography
One UI typeface: **Geist** (fallback: system sans-serif). Code and inline syntax use a system monospace stack as a functional exception; no extra display fonts. Wordmark `LogicLab` as a simple text mark; optional custom geometric symbol, no generic brain icon required. Sentence case; restrained microcopy, avoid 'Unlock your potential' marketing clichés. Indonesian product copy with familiar English coding terminology. Example: `Lanjutkan latihan`, `Run code`, `Submit`, `Ulangi soal`. Use consistent locale per label set; expose full English localization later.

| Token | Light | Dark editor / optional dark app |
|---|---|---|
| canvas | #F8F8F6 | #151515 |
| surface | #FFFFFF | #1C1C1C |
| muted surface | #F1F1EF | #252525 |
| text primary | #171717 | #F4F4F3 |
| text secondary | #555550 | #B5B5B0 |
| decorative border | #DEDEDA | #383838 |
| interactive outline | #777772 | #858580 |
| primary button | #1B1B1B / white | #F0F0ED / #171717 |
| focus ring | #4A6175 | #A8C0D3 |
| success text | #27623F | #9BCBA9 |
| failure text | #A12C2C | #F3A3A3 |
| warning text | #77540A | #E7C779 |

Semantic colors only on execution statuses, destructive actions and accessible focus, not topic taxonomy. Never use color alone to communicate correctness. Verify WCAG AA contrast for actual combinations (4.5:1 normal text, 3:1 large text/UI boundaries when applicable); decorative borders are not interactive boundaries. Syntax highlighting restrained and readable.

| Element | Size / line height | Weight |
|---|---|---|
| Landing H1 | clamp(40px,5.3vw,76px) / 1.04 | 500–600 |
| Landing H2 | 32–48 / 1.12 | 500 |
| App H1 | 28–32 / 1.2 | 550–600 |
| App H2 | 20–24 / 1.25 | 550–600 |
| Body | 14–16 / 1.55 | 400 |
| Table / controls | 13–14 / 1.45 | 400–500 |
| Caption | 12 / 1.5 | 400 |
| Editor | 14 / 1.6 | monospace 400 |

Spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 96. Landing max-width 1320, outer margins 24–64, 12-column grid, 24px gutters. App sidebar 224px expanded / 64px collapsed, topbar 56px, content padding 24–32, workspace fills available viewport. Landing media radius 20–24; app surfaces 8–10; buttons 6–8; badges 4–6, only when status needs emphasis. One border or subtle shadow, not both by default. Icons: consistent 16–20px line icons; every icon-only control has a label/tooltip. Motion 120–200ms functional transitions; honor reduced motion.

### Landing page structure
1. Minimal header: wordmark / Cara kerja / Kurikulum / Simulasi / Masuk / primary CTA `Mulai latihan`. No sticky multi-row banner.
2. Hero: full-width grayscale original/rights-cleared editorial image of a real coding workspace or abstract photographed architectural geometry; strong flat tonal overlay if needed; lower-left H1 `Belajar berpikir, bukan menghafal kode.` Supporting line and one primary CTA; secondary text link `Lihat contoh soal`. No floating badges, fake metrics or random code rain.
3. Editorial split: large heading `Dari logika dasar sampai technical interview.` Left larger visual or live challenge preview, right two smaller visual panels (roadmap excerpt and real result detail) with concise explanation below. Unlike reference image, use genuine product screenshots after implementation, otherwise real HTML previews labelled example.
4. Three unequal-width feature panels: Practice, Simulasi, Review; center larger showing actual editor excerpt. Use controlled grayscale surfaces; no full set of redundant cards. On mobile stack naturally.
5. Curriculum: typographic numbered rows with topic and outcome; link to problem library. No stock photos needed.
6. Example challenge: small public FizzBuzz preview with examples; if running is available, a limited guest run with abuse controls; otherwise honest read-only preview and login CTA. No pretend Run button.
7. Final CTA and compact footer: privacy, terms, contact, source/attribution if needed. No fake reviews, logos, hiring partners or claims. Real screenshot assets must not display user secrets.

### App page-by-page specification
**Today:** Simple header `Latihan hari ini` and current plan. One primary continuation panel with topic, duration, and actual state; compact due-review list; recent activity list; weekly calendar only when real data exists. Right side optional roadmap next-step, not four oversized metrics. On new user: start diagnostic or first challenge. On returning user: continue last draft first. Sidebar labels not duplicated in giant page headings.

**Challenges:** heading + short intro, filter bar with search, topic, difficulty, status; dense table columns Title / Topic / Difficulty / Status / Time. 44–52px rows, subtle separators, focus/hover. Difficulty plain text; status icon+label. On smaller screens hide secondary columns, preserve accessible details. Bookmark action only if saved. Show count from server, not hardcoded.

**Workspace:** full-height layout, hide normal dashboard sidebar or collapse to 64px; header back / challenge / session state / optional timer. Left description with tabs Description, Submissions, Notes; right editor and console. Primary `Submit` dark/solid; secondary `Run` outline. Console tabs Tests, Output; public case labels, actual/expected diffs, clear error state. Use resizable panels, keyboard shortcuts disclosed (Ctrl/Cmd+Enter Run; explicit Submit), keyboard resizing and editor escape mechanism. No photographs or giant headings. On mobile show Description / Code / Output tabs, preserve draft and allow basic editing; desktop remains recommended for assessments, not mandatory.

**Assessments:** clean list by role, duration and tasks; detail drawer/page with rules and start confirmation. Active mode focused workspace; timer top right (text + icon), warning when ≤5 min; question navigator with Unanswered/Attempted/Submitted states; no confetti. Confirm manual finish, auto-finish at deadline without confirmation. Results: score and coverage, per-question table, actual evidence, next actions. No fictional readiness percentage.

**Roadmap:** vertically ordered editorial sections with numbered chapter, prerequisites, count completed, next task. No overly decorative node graph. **Review:** due list, reason, prior result, date, action to retry, mistake notes; hide old code by default until user opts to view. **Progress:** weekly activity, topic evidence table, independent solves, review outcomes; charts only if real data supports comparison, include table alternative. **Settings:** simple form groups. **Admin:** utilitarian table and split preview with publish checklist; never share admin UI styles as marketing cards.

### Responsive and accessibility acceptance
At widths 360, 768, 1024, 1440: no unintended horizontal page overflow; editor code may scroll inside its own panel. 360px uses a single-column layout and tabbed workspace; 768px sidebar collapses. Keyboard access across all controls; visible focus; accessible form labels, errors, aria-live polite for execution status and timer thresholds (not every second); no trap in Monaco; focus returns after dialog. Text zoom 200% on standard pages; editor font configurable. Touch targets ideally 44px. Loading skeletons match actual content structure. Empty, offline, forbidden, 404, failure, queued, running, timeout and retry states required. Use design tokens centrally, no per-page random colors or custom gradients.

### Component inventory
AppShell, Sidebar, TopBar, EditorialHero, SectionHeading, Button, TextLink, SearchField, FilterSelect, ChallengeTable, StatusLabel, DifficultyText, CodeEditorAdapter, ResizablePanels, TestCaseList, OutputConsole, Timer, QuestionNavigator, ReviewList, ProgressTable, EmptyState, InlineAlert, ConfirmDialog, Toast, LoadingSkeleton. Every component has keyboard/focus/disabled/loading states where relevant; no inaccessible clickable divs. Reuse visual language, not identical card layouts everywhere.

### Microcopy examples
- Empty library search: `Tidak ada soal yang cocok. Coba ubah filter.`
- Wrong answer: `3 dari 5 test case lolos. Periksa kembali kondisi batas.` (actual dynamic count only)
- Infrastructure error: `Kode belum berhasil dijalankan karena gangguan layanan. Draft tetap tersimpan.` only if persisted.
- Offline unsynced: `Belum tersinkron. Kode tersimpan di perangkat ini.` only if local save succeeded.
- Assessment rules: `Batas waktu berjalan setelah tes dimulai. Hint dan AI tidak tersedia di sesi ini.`

---

## 09 — Technical architecture

### 9.1 — Final stack and application boundaries

This supersedes the initial Next.js + NestJS proposal and the intermediate API-only proposal. Keep the two already-created applications; do not scaffold them again. Laravel Rust is the Rust framework, not Laravel PHP. As of 9 December 2026 it is in beta; inspect the installed Cargo manifest/lockfile, local framework agent skills and official Rust docs before choosing APIs. Do not guess PHP Artisan, Eloquent, Sanctum or Horizon APIs.

| Layer | Decision |
|---|---|
| Public marketing | Existing `apps/web`: Next.js App Router, React, TypeScript, Tailwind CSS, npm |
| Application UI | Existing `apps/api`: React, TypeScript, Inertia.js, Tailwind CSS, Vite Plus; retain existing SSR/middleware/build integration |
| Backend | Laravel Rust, native routing, validation, middleware, ORM/query builder, migrations, session authentication and authorization |
| Storage | PostgreSQL target; inspect existing development database before changing it; never reset data silently |
| Jobs | Laravel Rust native queue with a verified durable database driver initially; Redis optional when needed |
| Editor | Monaco Editor, installed in `apps/api` only when building the workspace |
| Execution | Patched isolated Judge0 or approved equivalent via a Rust adapter, not arbitrary code inside Laravel Rust |
| QA | Cargo tests and framework integration tests; frontend scripts from each package.json; Playwright for end-to-end flows |
| Deployment | Separate processes for Next.js, Rust server and queue worker; reverse proxy, TLS, independent build artifacts; Docker/Nginx later |

The Rust application is the only authority for data, permissions, timing, scores and business rules. Inertia renders page props from Laravel web routes; do not implement a duplicate REST endpoint for every page. JSON endpoints are appropriate for autosave, run/submit and polling, with same-origin session/CSRF protection. Next.js is marketing only; it must not connect to the database or contain authenticated dashboard routes. Public marketing uses a configured `NEXT_PUBLIC_APP_URL` for normal absolute links to login/register/app; no tokens in query strings. Production example: `logiclab.id` and `app.logiclab.id` (illustrative only). Keep cookies scoped to the app origin unless an explicit reviewed requirement changes this.

```mermaid
flowchart LR
  U[Browser] --> M[Next.js marketing]
  M -->|Login / Start practice link| A[Laravel Rust + Inertia React]
  U --> A
  A --> DB[(PostgreSQL)]
  A --> Q[Durable native queue]
  Q --> W[Rust grading worker]
  W --> R[Isolated Judge0 runner]
  W --> DB
```

Worker obtains only job-specific fixtures via trusted backend, validates runner result, and writes sanitized summary. Runner cannot connect to main database, queue, cloud metadata or internal API. Laravel handles all ownership/timing/permissions. Client polls job status with backoff in P0; SSE optional later. Outbox or durable job reconciliation prevents DB-created but never queued submissions. Transactional terminal result update and idempotent progress update protect against repeated delivery.

### 9.2 — Repository and local setup

```text
logiclab/
  AGENTS.md                 # project-wide rules, this handoff's companion file
  LogicLab_PRD.md
  README.md
  .gitignore
  .github/                  # workflows adjusted for app working directories
  apps/
    web/                    # existing Next.js scaffold; preserve its AGENTS.md
      app/                  # or actual src/app if scaffold differs
      package.json
      package-lock.json
    api/                    # existing Laravel Rust full-stack scaffold
      AGENTS.md             # preserve framework-specific instructions
      CLAUDE.md
      .agents/              # preserve framework skills
      src/
      resources/
      database/
      tests/
      Cargo.toml
      Cargo.lock
      package.json
      package-lock.json
  packages/                 # optional shared design tokens, not mandatory workspace tooling
  infrastructure/           # add only when needed
  references/design-reference.webp
```

Inspect actual files instead of forcing this illustrative tree. Use one Git repository at `logiclab/`; never create nested Git repositories. Commit source, migrations, manifests and lockfiles, framework skills and sanitized environment examples. Exclude real `.env*` files (except examples), `node_modules`, Rust `target`, `.next`, generated build assets, logs and local DB files. Verify staged files for secrets. Retain existing package managers and both lockfiles; no forced Turborepo/pnpm conversion. Share neutral CSS design tokens and font choices between applications; no need to share runtime components with different routing lifecycles.

Windows local startup from separate terminals (existing CLI path):

```powershell
# Marketing
cd D:\RustProjects\logiclab\apps\web
npm run dev
# Application, in another terminal
cd D:\RustProjects\logiclab\apps\api
& "D:\laravel-cli\laravel.exe" dev
```

Inspect actual listening addresses, ports and route responses; the user previously saw a collision on port 8000. Do not kill unknown processes. Marketing normally uses 3000, Laravel Rust uses its configured application port (8000 or an explicitly configured alternative), Vite 5173 is asset HMR rather than the application URL. Configure marketing `NEXT_PUBLIC_APP_URL` to the verified Laravel Rust origin; keep backend `APP_URL` and actual bind settings consistent, using the installed version's configuration rather than assuming `APP_URL` changes the bind port. Restart when needed. Inspect database configuration without exposing passwords; run native migrations only against an identified local DB (`laravel migrate` from `apps/api` after verification). Confirm login, registration, an Inertia page and an authenticated route work. Don't assert installation, DB health, route health or migrations succeeded until tested. A root single-command dev script is optional after both applications work independently. No extra dependency installs for their own sake.

### Data model (conceptual)
| Entity | Key fields and invariants |
|---|---|
| users / profiles | id, email unique, password hash, role, locale, timezone, targetRole, budget; role server-owned |
| topics | id, slug unique, order, prerequisites |
| challenges | id, slug unique, archivedAt |
| challenge_versions | id, challengeId, version unique per challenge, content, status, publishedAt, immutable after publish |
| challenge_topics | versionId, topicId, composite unique |
| language_templates | versionId, language, signature, starter, pinned runtime |
| test_cases | versionId, visibility, input, expected, weight, mandatory, order, limits; restricted |
| reference_solutions | versionId, language, code, validatedAt; restricted |
| drafts | userId, versionId, language, source, revision, updatedAt; unique tuple |
| submissions | id, userId, versionId, assessmentSessionId nullable, language, code snapshot, mode, status, admittedAt, idempotencyKey, result summary |
| case_results | submissionId, caseId, outcome, time, memory, sanitized output; restricted visibility |
| executions | jobId unique, submissionId or runId, state, attempts, lease/timeout, timestamps |
| learning_events | userId, versionId, eventType, occurredAt, metadata, dedupeKey |
| user_challenge_progress | userId, challengeId, acceptedVersionId, firstAcceptedAt, independent flag, lastAttemptAt |
| review_items | userId, versionId, dueAt, interval, reviewCount, lastResult; unique tuple |
| notes / bookmarks | userId, versionId, content, updatedAt; owner only |
| assessment_packs / versions | role, durationSec, publishedVersion, rules |
| assessment_pack_items | packVersionId, versionId, points, order |
| assessment_sessions | userId, packVersionId, startedAt, deadlineAt, status, result, finishedAt; max 1 active/user |
| assessment_answers | sessionId, versionId, language, server draft snapshot/revision, bestSubmissionId; unique session/question |
| audit_logs | adminId, action, target, timestamp, sanitized metadata |

Indexes on user+updatedAt, challenge status/topic, submission owner/status, dueAt, assessment deadlines, unique idempotency and job identifiers. Use UTC timestamptz. Preserve attempts across revisions; distinguish historical acceptance from latest version. Never serialize hidden fixtures using generic ORM includes on learner routes.

### REST / JSON contract (illustrative, not a mandatory duplicate page API)
These describe reusable server operations. Render normal app pages through native Laravel Rust web routes and Inertia props; implement JSON routes under `/api/v1` only where needed (e.g. autosave, execution and polling). The same Rust domain services must back both. Authentication and CSRF follow the installed framework middleware; all learner operations require auth unless explicitly public. DTO validation, pagination, requestId, consistent errors `{code,message,requestId}`, status codes 400/401/403/404/409/429/503. Server uses authenticated user, never trusts owner ID or grade from client.

| Method & path | Contract |
|---|---|
| GET `/challenges` | filter, sort, page; published safe summaries |
| GET `/challenges/:slug` | current learner-safe version, examples and templates |
| PUT `/drafts/:versionId/:language` | source + expected revision; conflict on stale update |
| POST `/runs` | versionId, language, source, optional custom input; 202 job id |
| POST `/submissions` | versionId, language, source, optional sessionId; idempotency key; 202 submission id |
| GET `/executions/:id` | owner-safe status/results, no hidden input/output |
| GET `/submissions` | owner history, filter by version or mode |
| POST `/challenges/:versionId/hints/:level` | sequential unlock, reject active assessment restrictions |
| POST `/challenges/:versionId/editorial/reveal` | audit reveal; enforce access restrictions |
| GET `/today`, `/progress`, `/roadmap`, `/reviews` | user-specific evidence and recommendation |
| PUT `/notes/:versionId` | owner note, length limit |
| POST `/assessments/:packId/sessions` | idempotent start, immutable pack, deadline, serverNow |
| GET `/assessment-sessions/:id` | owner; deadline and safe question states |
| PUT `/assessment-sessions/:id/answers/:versionId` | server-side autosave before deadline, optimistic revision |
| POST `/assessment-sessions/:id/finish` | idempotent close/finalize, reject late edits |
| GET `/assessment-sessions/:id/results` | available only after finalized (or incomplete status) |
| POST `/admin/challenges` | create draft, admin only |
| POST `/admin/versions/:id/validate` | run reference and known-wrong checks |
| POST `/admin/versions/:id/publish` | atomic publish only when validation current |

During active assessment, the same restrictions apply across practice and assessment URLs for its questions. Use explicit assessment context for source edits and attempts; don't allow draft writes after deadline. Server deadline worker reconciles expired sessions even if user closes browser. Session finish rejects further admissions atomically.

### Execution isolation and operations
- Treat submitted source as hostile; no eval/exec in Next.js/Laravel Rust or DB process. Use patched runner on separate worker/host or managed service, dedicated network policy with no egress, unprivileged user, read-only base image, disposable per-job workspace, quotas on CPU/wall time/memory/PIDs/output/file size, kill entire process tree. No host sockets, mounts, internal credentials or metadata. Containerization alone is not sufficient isolation.
- Initial suggested limits to tune against actual runtime: 2s CPU per case, 5s wall, 256 MiB memory, 64 KiB output, 32 KiB source, bounded input; runtime startup overhead measured separately. Set server policy, not user-controlled values. Limit number of cases/job, concurrency/user, daily quota and total queue size. Example quota 2 concurrent jobs, 10 runs/min, 5 submits/min, with load testing before public use. Separate visible-run vs full-submit queues if starvation observed.
- Function harness decodes structured arguments, invokes declared signature, serializes result, validates schema and compares outside untrusted process. Never pass expected answers, comparator credentials, reference solutions or other hidden cases into learner process. Use per-case execution where feasible; hide raw stdout/stderr from hidden fixtures to prevent exfiltration. Prevent forged result markers through bounded trusted protocol; reject malformed outputs. Do not rely on a wrapper's internal pass/fail claim. Judge0 supports execution limits; verify actual deployment configuration, runtime IDs, and security patches. No claim of perfect sandbox security.
- HTTP API tasks and SQL isolated separately from arbitrary code, with synthetic datasets only. No network to production.
- Auth rate limits, session cookies secure/httpOnly/SameSite as applicable, CSRF protection for cookie auth, strict CORS, CSP, output escaping, sanitized markdown, DTO validation, secret management, admin MFA if provider supports it. Threat model includes IDOR, XSS via code output, queue abuse, fixture leakage, timer manipulation, prompt injection in P2.
- Privacy: code private by default, user export/delete, no analytics containing raw code or hidden fixtures. Define retention before public beta (proposal: execution diagnostic logs 14 days, backups 30 days, user code until deletion/account removal subject to disclosed backup expiry). Provide actual privacy/terms pages before public release; no claims of regulatory certification.
- Observability: queue age, execution p50/p95, failure reason, timeout rate, admission errors, job id/request id; alert on unavailable runner. Backups and restore test, migration rollback plan, feature flags that genuinely disable unavailable execution/AI. Cost cap and concurrency circuit breaker. Do not fall back to fabricated test results.

## 10 — QA and definition of done

| Scenario | Acceptance criterion |
|---|---|
| First visit | User can register, skip diagnostic, find first real task and run code |
| Correct/incorrect code | Reference passes all fixtures, known-wrong fails, accepted updates progress once |
| Run vs Submit | Sample-only pass does not mark solved; hidden failure changes submission outcome |
| Edge cases | Empty, zero, duplicates, boundaries and constraints tested where defined |
| Runtime | Infinite loop times out, oversized output bounded, system failure distinguished |
| Isolation | Test attempts to read host secrets/access network/cross-user data fail safely in controlled security QA |
| Draft | Refresh restores draft; offline/conflict states honest; two tabs do not silently overwrite |
| Ownership | Another user cannot read submissions, notes, session, execution or draft by ID |
| Hidden cases | No hidden fixture/reference in frontend payloads, static bundles, error output or active assessment |
| Timer | Refresh, clock manipulation, duplicate start, expired submit and deadline worker tested |
| Scoring | Partial weights, best admitted result, infrastructure failure, duplicate result processing tested |
| Review | Due intervals, failure reset, timezone, repeat unique count verified |
| Admin | Invalid fixture cannot publish; updated version leaves old submissions reproducible |
| UI | Responsive widths, keyboard navigation, contrast, editor resize, empty/loading/error states pass |
| Accessibility | Screen reader execution status, timer warning and form errors verified |

Unit tests: grading, comparator, recommendation, intervals, deadline transitions, permissions. Integration tests: Postgres transactions, queue/outbox recovery, sandbox adapter, auth, publish. E2E: onboarding → solve → review; assessment → expire → results; admin publish. Run real runner integration before release; mocked runner only in explicit test environment. Load test against published SLO; content reviewer validates wording/fixtures. Each feature done only when persistence, real backend integration, error handling, and tests work. No nonfunctional UI placeholders in release.

## 11 — Implementation sequence

1. Foundation: audit the existing two apps; verify clean startup, ports, Git ignores, database, native auth, migrations and role checks. Establish consistent tokens, marketing-to-app links and learner/admin shell. Do not overwrite either scaffold or its agent instructions. Provide sample task fixture schema and verify tests.
2. Vertical slice: one authored FizzBuzz challenge → editor → real visible run → full submit → persisted result; prove runner isolation before scaling features.
3. Content pipeline: admin versioning, reference validation, 40 P0 tasks, public/hidden tests; search and filters.
4. Learning loop: Today, notes, review schedule, progress, onboarding diagnostic, roadmap.
5. Assessment: session deadline, per-question drafts, score/finalization worker, results and all timing tests.
6. Launch QA: accessibility, mobile, error recovery, backup, security, load, real personal usage. Then P1 SQL and 35 additional challenges; P2 AI only if useful.

No implementation schedule is promised; effort depends primarily on safe runner setup and authoring/validating question fixtures. Avoid building every navigation screen first with fake data. Build a working vertical slice before adding decorative sections.

## 12 — Handoff rules for coding agents

Use this document as product scope. Before changes, inspect repo and existing stack; report mismatches rather than replace unrelated code. Implement P0 in small tested increments, starting with functional vertical slice. Use shared design tokens and one UI font. Keep the landing editorial and app utilitarian. Do not create gradient-heavy, card-heavy, template-like dashboards. Do not invent analytics, users, success results, or nonfunctional buttons. Never run learner code on application server. Use explicit loading/empty/error/accessibility states. Ask for a decision only for irreversible or material choices (hosting budget, provider credentials, public launch); otherwise follow proposed defaults. Maintain README with setup, environment placeholders, seed commands, migration and runner prerequisites. Never commit secrets. Add tests and document what actually works and what remains incomplete.

## 13 — References and assumptions

- Laravel Rust official docs — https://laravel.com/rust/docs — installed framework API is authoritative; beta release may change.
- Laravel Rust announcement (1 December 2026) — https://laravel.com/blog/introducing-laravel-for-rust — native routing, queues, auth and testing.
- Inertia server setup — https://laravel.com/inertia/docs/server-side-setup — existing Rust starter includes React, TypeScript, Tailwind and Vite Plus.
- User-supplied visual reference: monochrome real-estate landing image. Design principles above are interpretation, not an exact reproduction; no external image licenses assumed.
- HackerRank Interview Preparation Kit — https://www.hackerrank.com/interview/interview-preparation-kit — topic inspiration, not Indonesia-specific hiring statistics.
- CodeSignal General Coding Assessment — https://support.codesignal.com/hc/en-us/articles/360040370853-What-should-I-expect-when-I-take-the-General-Coding-Assessment-GCA-and-how-is-it-structured — benchmark 4 tasks/70 minutes, not universal hiring rules.
- Judge0 CE API documentation — https://ce.judge0.com/docs — execution adapter candidate with resource limits; verify current patched release and actual security settings before deployment.
- All curriculum items, weights, review intervals, palette, thresholds, phase choices and user flows are proposed product decisions. No live product, validated complete bank of fixtures, market/user research, infrastructure budget or visual mockup is included. Four sample problem contracts are specifications to implement and test, not evidence of completed software.
