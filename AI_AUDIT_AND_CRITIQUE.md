# HW04 — AI Critique & AI Audit Report

- **Student:** Nguyễn Lê Quang Kan
- **Student ID:** `23120279`
- **Course:** Kiểm thử Phần mềm (Software Testing) — HW04 Automation Testing
- **Bloom-AI Levels Demonstrated:** G9.2 (Apply), G9.3 (Analyse), G9.4 (Collaborate with AI)

---

## 1. AI Declaration

> **I use AI tools for the following tasks:** inspecting the EShop System Under Test (SUT) source code and SRS specification, designing external JSON data-driven test cases for FR-01, FR-09, and FR-14, drafting initial Playwright multi-browser test scripts, refining selectors and assertions during human review, structuring the reusable Agent Skill, and formatting documentation reports.

---

## 2. AI Critique (252 words)

During this automation assignment, the AI assistant accelerated boilerplate setup and data-driven test generation, but it produced several concrete defects that required careful human review. First, in FR-01, the initial AI-generated script relied on brittle positional selectors (`form input` with `.nth(0/1/2)`) and omitted HTML5 `required` validity checks, invalid-email isolation, and SRS UI checks such as the missing Confirm Password field. Second, in FR-09, the AI hallucinated the Login button label as `"Đăng nhập"` based on the Vietnamese SRS, whereas the actual SUT component (`Login.jsx`) renders `"Sign In"`, causing immediate test failures. Moreover, the initial FR-09 script only asserted visibility of the green success container (`.text-green-700`) without verifying the exact `discount_amount` and `final_amount` values; as a result, it completely missed the critical percent-discount formula bug (`BUG-06`, where `SAVE10` produced a negative discount of `-4,500,000 ₫`). Third, in FR-14, the AI used an ambiguous `getByText('Danh mục')` locator that collided with the page heading `"Quản lý Danh mục"`, and it failed to clean up newly created categories, causing state pollution across Chromium, Firefox, and WebKit runs.

The AI missed these issues because it extrapolated from general SRS patterns rather than verifying every DOM element, network payload, and cross-browser state dependency before generating assertions. The core principle I learned is **treat AI as a disciplined draft generator, never an oracle**: always ground prompts in actual source files, inspect every locator and assertion against the SRS, and validate execution evidence across all target browsers yourself.

---

## 3. AI Audit Report (Complete Interaction Log)

### Interaction #1 — Understanding HW04 Requirements & Feature Planning
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:31:50+07:00`
- **Prompt:** `@[d:\KAN\N4_1\KTPM\hw04\2026.HW04.Automation Testing_En.pdf] hãy hướng dẫn toi làm bài tập này đi`
- **AI Output:** Parsed all 8 pages of the HW04 specification, summarized the 100-point rubric (Task 1: 75 pts, Task 2 Demo Video: 15 pts, Agent Skill: 10 pts), identified mandatory anti-cheat constraints (`Run by: 23120279` + ISO timestamp in HTML report, voice-narrated Vietnamese video with `whoami`/`hostname` or face-cam, ≥ 8 commits modifying `.spec.ts`), and proposed a 6-step implementation roadmap.

### Interaction #2 — SUT Inspection & Test Plan for FR-01, FR-09, FR-14
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:37:04+07:00`
- **Prompt:** `Feature A (Domain + Boundary): FR-01, Feature B (Domain + Boundary): FR-09, Feature C (Domain + Boundary): FR-14. tôi chọn 3 Feature này và repo @[d:\KAN\N4_1\KTPM\hw04\eshop-sut]`
- **AI Output:** Restored missing `frontend-web/src` via `git checkout -- frontend-web/`, inspected `README.md`, `Register.jsx`, `Checkout.jsx`, `Login.jsx`, `frontend-admin/src/App.jsx`, `backend/database.js`, and `backend/server.js`. Mapped 12+ Domain/Boundary test cases per feature and identified candidate SUT defects (`BUG-01` through `BUG-11`).

### Interaction #3 — Playwright Multi-Browser Project Initialization
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:46:42+07:00`
- **Prompt:** `oke hãy làm đi` (guided step-by-step execution starting with SUT servers and Playwright setup)
- **AI Output:** Seeded SQLite (`node database.js`), started Backend (`3000`), Frontend Web (`5173`), and Web Admin (`5174`). Created `package.json`, `tsconfig.json`, `.gitignore`, and `playwright.config.ts` configured for `chromium`, `firefox`, and `webkit` with `workers: 1` and HTML report metadata/title displaying `Run by: 23120279` and ISO-8601 timestamp. Committed as `2588a4a`.

### Interaction #4 — FR-01 Data-Driven Registration Tests & Human Review Refinement
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:48:40+07:00`
- **Prompt:** Generate external JSON test data (`test-data/fr01-register.json`) with ≥ 12 Domain + Boundary cases for FR-01, draft `tests/fr01-register.spec.ts`, then review and replace fragile selectors, add required-field HTML5 validation, duplicate/invalid email isolation, and SRS UI checks.
- **AI Output:** Created `test-data/fr01-register.json` (14 test cases) and `tests/fr01-register.spec.ts` across 3 incremental commits (`473e9cf`, `d979b3e`, `7554421`): initial draft → label-scoped resilient locators + HTML5 `validity.valueMissing` checks → invalid email, duplicate email, Confirm Password, and `type="email"` / blue button checks.

### Interaction #5 — FR-09 Data-Driven Coupon Tests & Human Review Refinement
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:50:15+07:00`
- **Prompt:** Generate external JSON test data (`test-data/fr09-coupon.json`) covering all 5 coupon conditions (C1–C5) and boundary values (`min - 1`, `min`, `min + 1`), draft `tests/fr09-coupon.spec.ts`, then review and fix Login selector, await API responses, assert exact `discount_amount`/`final_amount`, and add C5 E2E checkout max-uses test.
- **AI Output:** Created `test-data/fr09-coupon.json` (13 test cases) and `tests/fr09-coupon.spec.ts` across 3 incremental commits (`fd88e7f`, `c93202c`, `16506aa`): initial draft → fixed `"Sign In"` selector + intercepted `/api/apply-coupon` JSON math assertions + C4 guest test → C5 isolated-user checkout & second-use rejection test.

### Interaction #6 — FR-14 Data-Driven Admin Category CRUD Tests & Human Review Refinement
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:51:45+07:00`
- **Prompt:** Generate external JSON test data (`test-data/fr14-categories.json`) for Admin Category CRUD (Read, Create boundaries 0/1/50/255 chars, XSS, Delete, Reload persistence, RBAC), draft `tests/fr14-categories.spec.ts`, then review to stabilize sidebar locators and add API cleanup.
- **AI Output:** Created `test-data/fr14-categories.json` (13 test cases) and `tests/fr14-categories.spec.ts` across 2 incremental commits (`64f6316`, `a571a33`): initial draft → exact sidebar locator (`li` matching `/^Danh mục$/`), `finally`-block cleanup via `DELETE /api/categories/:id`, reload persistence, empty/whitespace rejection, and non-admin RBAC test.

### Interaction #7 — Bug Evidence Capture Hook, Agent Skill & Reporting
- **AI Tool:** Google Antigravity (Gemini)
- **Date & Time:** `2026-12-14T06:53:00+07:00`
- **Prompt:** Add automated failure screenshot capture (`helpers/bug-evidence.ts`) across all 3 spec files, create reusable Agent Skill (`.agent/skills/eshop-playwright-automation/SKILL.md`), execute full 3-browser suite, and compile Main Report, Bug Report, PDFs, and Git commit log.
- **AI Output:** Added `helpers/bug-evidence.ts` and wired `afterEach` hooks into all 3 spec files (commit `d32fdf2`, reaching 9 commits touching `.spec.ts`), authored `SKILL.md`, ran multi-browser Playwright suite (Chromium, Firefox, WebKit), and generated all Markdown/PDF reports and `git-log.txt`.
