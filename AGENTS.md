# LogicLab — Agent Instructions & Anti-Slop Design Standard

These are mandatory project rules for implementation and review. Read `LogicLab_PRD.md` before changing code. The PRD defines product scope; this file makes the design and quality requirements enforceable. Do not replace an existing working stack or unrelated code to apply these rules.

## 0. Architecture and safe setup (mandatory)

- This is the root `AGENTS.md` for the existing LogicLab monorepo. Read `LogicLab_PRD.md`, then the scoped `apps/api/AGENTS.md`, `apps/api/CLAUDE.md`, `apps/api/.agents/` skills and `apps/web/AGENTS.md` where present. Preserve these framework files. Use scoped framework guidance for API syntax; resolve conflicts explicitly rather than silently changing the chosen architecture.
- `apps/web` is Next.js (App Router, React, TypeScript, Tailwind, npm) for public landing/marketing only. `apps/api` is Laravel Rust with React/Inertia, TypeScript, Tailwind and Vite Plus for login/register, dashboard, challenges/editor, assessments, admin and backend. Keep the existing starter and SSR setup. Do not create an additional Next.js dashboard, another backend, or duplicate authentication. Do not install PHP, Composer, NestJS, Prisma, BullMQ, Sanctum, or a new monorepo manager for this plan.
- Laravel Rust is a beta framework. Inspect actual Cargo.toml, Cargo.lock, package.json, route files, migrations, native auth/session and framework skills. Verify syntax against https://laravel.com/rust/docs and installed version; do not assume PHP Laravel APIs work in Rust. Do not guess configuration keys or upgrade dependencies unnecessarily.
- Keep one Git root, independent npm lockfiles, and Cargo.lock. No secret commits; verify .gitignore and staged changes. Never delete user files, reset a DB or kill an unknown listening process. Existing port 8000 may be occupied; use actual terminal outputs and verify HTTP responses, not just compilation. Vite 5173 is not the application page. Set marketing `NEXT_PUBLIC_APP_URL` to verified backend origin, with normal links for cross-origin navigation; no duplicate login, tokens in URLs or direct database access from Next.js. Keep authenticated actions on Laravel's app origin using native session and CSRF middleware.
- PostgreSQL is the intended persistent store; verify existing local DB and migrations first. Native Laravel Rust durable queue initially; Redis only if justified. Judge0 or an approved isolated runner is required for real grading. No AI API requirement. No payment integration in P0. Rust services own deterministic grading, review schedules and deadline checks.
- Use `references/design-reference.webp` if present, otherwise follow the written design spec. Keep typography and CSS tokens synchronized in both apps, use router-specific components separately. Do not copy real-estate content, add stock visuals as filler or use an off-the-shelf dashboard template unchanged.
- Begin with repo audit and a concise implementation plan, then execute a small working slice. Run both starter apps independently, verify real routes/database, then implement one FizzBuzz end-to-end. If external runner credentials or safe infrastructure are missing, implement the adapter and explicit unavailable state; use fakes only in isolated tests. Do not claim real grading works until verified. Never perform public deployments or incur costs without approval.
- At every handoff state changed files, actual commands/tests and results, and blockers; never mark unrun tests as passing. Keep README current. Do not push or force-push unless requested. Use tests for business logic before expanding UI.

## 1. Design intent

Build an editorial, monochrome, quietly confident product for programming practice and technical interviews. Use the supplied architecture/property reference for tonal contrast, restrained typography, asymmetrical marketing composition, deliberate whitespace and occasional rounded photography. Do not copy its real-estate content or apply a marketing layout to the application. The workspace should feel like a professional developer tool, not an AI-generated template.

## 2. Non-negotiable visual rules

- No decorative gradients, mesh backgrounds, glow, neon, glassmorphism or gratuitous blur. A flat overlay on a landing photo is acceptable for contrast.
- No generic robot/brain illustrations, decorative sparkles, floating AI chat bubbles, fake terminal output or stock imagery used as filler.
- Do not wrap every section in a card. Use typography, aligned columns, tables, separators and whitespace first. A surface must have a reason to exist.
- No dashboard of oversized, rainbow-colored KPI tiles. No redundant borders around nested surfaces. Avoid excessive pills, icon containers and round corners.
- Use Geist for all product UI, with a system sans-serif fallback. A system monospace is allowed for source code and inline technical syntax only. No extra display font.
- Use a centralized token system. Never invent a new color, radius, shadow, text scale or spacing per page without a documented reason.
- Use colors only where they communicate meaningful status, error, warning, focus or syntax. Include text or an icon alongside status colors; never encode meaning by color alone.
- No oversized dashboard headings, decorative all-caps labels everywhere, generic motivational paragraphs or filler marketing copy. Use concise, specific labels describing the actual action.
- Design each page around its primary job. Do not blindly reuse the same grid/card composition across routes.

## 3. Design tokens

| Role | Light | Dark editor / optional dark app |
| --- | --- | --- |
| Canvas | #F8F8F6 | #151515 |
| Surface | #FFFFFF | #1C1C1C |
| Muted surface | #F1F1EF | #252525 |
| Primary text | #171717 | #F4F4F3 |
| Secondary text | #555550 | #B5B5B0 |
| Decorative border | #DEDEDA | #383838 |
| Interactive outline | #777772 | #858580 |
| Focus ring | #4A6175 | #A8C0D3 |
| Success text | #27623F | #9BCBA9 |
| Error text | #A12C2C | #F3A3A3 |
| Warning text | #77540A | #E7C779 |

- Primary button: #1B1B1B with white text; reverse on dark surfaces.
- Landing H1: 40–76px responsive, weight 500–600. App H1: 28–32px. App H2: 20–24px. Body: 14–16px. Controls/table: 13–14px. Caption: 12px. Editor: 14px monospace.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96px. Radius: 6–8px controls, 8–10px app surfaces, 20–24px landing imagery. No default shadow plus border combination.
- Sidebar: 224px expanded, 64px collapsed; topbar 56px. Use Lucide line icons at consistent sizes (16–20px). Label icon-only controls.
- Motion: functional transitions only, generally 120–200ms. Respect prefers-reduced-motion. No unnecessary entrance animation on every screen.
- Verify actual color combinations against WCAG AA, including focus, text, controls and dark editor states.

## 4. Route-specific design

| Screen | Required treatment |
| --- | --- |
| Landing (Next.js) | Editorial composition, grayscale media with legible copy, strong heading, asymmetrical product previews, restrained CTAs. Real screenshots or honestly labeled previews. No fabricated testimonials. |
| Today (Laravel Rust / Inertia) | One primary continuation action, actual next challenge, review queue, recent activity. No redundant four-card KPI grid. |
| Challenges | Search and compact filters above a readable table. Topic/difficulty as plain text; meaningful status labels. |
| Workspace | Full-height resizable split panel: problem description, code editor, test console. Run and Submit remain easy to find. No decorative imagery, hero, or distracting chatbot. |
| Roadmap | Ordered chapters, prerequisites, progress based on actual completions, clear next step. |
| Assessments | Focused session, server-based timer, question navigator, explicit rules. No AI hints during assessment. |
| Review | Due questions, actual previous attempts, mistake notes and retry actions. |
| Progress | Evidence-based topic table and trends only when data exists. No fictional readiness score. |
| Admin | Practical data table, edit forms, validation and versioning; not a marketing dashboard. |

## 5. Functional anti-slop rules

- Every rendered action must work, or be omitted. Never imply an unavailable action works. A labeled read-only preview is allowed.
- Never invent statistics, users, test outcomes, charts, progress, activity or success messages. Seed/demo data must be explicitly labeled and isolated from real accounts.
- Correctness is determined by real execution against versioned test cases, not an AI opinion. Run uses allowed public/custom tests; Submit uses authoritative hidden tests server-side. Never expose hidden inputs, outputs or solutions to the browser.
- Never execute untrusted learner code inside the main API process. Use an isolated execution service with resource and network restrictions. Do not claim isolation until verified.
- Persist drafts, submissions and progress. Handle pending/failed saves honestly; do not show Saved before persistence succeeds.
- Assessment deadlines use server authority and survive refresh. No hint/solution leakage in assessment mode. This does not guarantee prevention of external assistance.
- Provide relevant loading, empty, error, offline, unauthorized, queued, running and timeout states. Keep retry actions safe and useful.
- Build the first complete vertical slice (FizzBuzz → Run → Submit → stored result) before creating dozens of placeholder routes.
- Follow the PRD for auth, authorization, validation, queue processing, fixture versioning and review scheduling. AI is optional, not a dependency for grading or basic learning.

## 6. Implementation and visual review gate

Before implementation, inspect the existing repository and design tokens. Before claiming a feature is done:

- [ ] Primary user task can be completed end-to-end using real behavior.
- [ ] Hierarchy, alignment, whitespace, typography, radius and colors follow shared tokens.
- [ ] Page is free of decorative gradients, excess cards, visual clutter and generic AI imagery.
- [ ] All actions have appropriate interaction, focus, disabled and pending states.
- [ ] Real-data, empty, loading and failure states are reviewed as applicable.
- [ ] Inspect rendered pages at 360, 768, 1024 and 1440px; no unintended page overflow. Use tabbed mobile editor layout.
- [ ] Keyboard navigation and visible focus work; editor has an escape mechanism; verify accessible labels and contrast.
- [ ] Test success, failure and relevant edge cases. For grading, include known incorrect solutions and hidden tests.
- [ ] Run available lint, typecheck, unit/integration tests and build. Report actual results and unresolved failures.
- [ ] Review actual screenshots where tooling permits. Do not claim visual QA if the application could not be rendered.

If a rule cannot be satisfied, describe the concrete limitation and what remains unresolved. Do not hide missing functionality behind a polished UI. Keep changes scoped and document architectural deviations. The product is finished only when it is useful, not merely when it looks finished.
