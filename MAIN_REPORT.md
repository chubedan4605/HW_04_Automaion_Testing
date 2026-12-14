# HW04 — Automation Testing Main Report

- **Student Name:** Nguyễn Lê Quang Kan
- **Student ID:** `23120279`
- **Course:** Kiểm thử Phần mềm (Software Testing) — HW04-AI
- **SUT:** EShop (`https://github.com/ttbhanh/eshop-sut`)
- **Automation Framework:** Playwright Test (`@playwright/test` 1.52) + TypeScript
- **Browsers Executed:** Chromium 160, Firefox 162, WebKit 27.2
- **Execution Timestamp (ISO):** `2026-12-14T00:16:25.685Z` (`Run by: 23120279`)

---

## 1. Feature Selection (Carried Over from HW02)

Following Section 5 of the HW04 specification, the same three web features selected in HW02 (one from each of Pools A, B, and C, focusing on Domain + Boundary Value Analysis) were automated:

| Pool | Feature ID | Feature Name | SUT Component / URL | External Data File | Test Spec File | Test Cases |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **Pool A** | `FR-01` | Account Registration | `http://localhost:5173/register` | `test-data/fr01-register.json` | `tests/fr01-register.spec.ts` | **14** |
| **Pool B** | `FR-09` | Discount Coupons | `http://localhost:5173/checkout` | `test-data/fr09-coupon.json` | `tests/fr09-coupon.spec.ts` | **13** |
| **Pool C** | `FR-14` | Category Management (CRUD) | `http://localhost:5174` (Admin) | `test-data/fr14-categories.json` | `tests/fr14-categories.spec.ts` | **13** |
| **Total** | **3 Features** | — | — | **3 JSON files** | **3 Spec files** | **40** |

---

## 2. Automation Architecture & Data-Driven Design

### 2.1 External Data-Driven Structure
All test inputs, boundary values, and expected outcomes are decoupled from code in three external JSON files (`test-data/fr01-register.json`, `test-data/fr09-coupon.json`, `test-data/fr14-categories.json`) loaded at runtime via `fs.readFileSync`. No inline hardcoded test arrays exist inside `.spec.ts` files.

### 2.2 Distinct Assertion Patterns Used (6 Patterns ≥ 3 Required)
1. **Navigation / URL Assertion:** `await expect(page).toHaveURL(/\/login$/)` and `/\/register$/`.
2. **Visibility & Text Assertion:** `await expect(locator).toBeVisible()`, `await expect(locator).toContainText(...)`.
3. **DOM Attribute & CSS Class Assertion:** `await expect(emailInput).toHaveAttribute('type', 'email')`, `await expect(submitBtn).toHaveClass(/bg-blue/)`.
4. **Element Count & Input Value Assertion:** `await expect(page.locator('thead th')).toHaveCount(3)`, `await expect(input).toHaveValue('')`.
5. **HTML5 Constraint Validation Assertion:** `el.validity.valueMissing` via `locator.evaluate(...)` + `expect(isMissing).toBe(true)`.
6. **Network / API Payload Assertion:** `page.waitForResponse(...)` + `expect(response.status()).toBe(...)`, `expect(body.discount_amount).toBe(...)`, `expect(body.final_amount).toBe(...)`.

### 2.3 Multi-Browser Execution & Anti-Cheat HTML Report Attribution
- Configured in `playwright.config.ts` with 3 browser projects (`chromium`, `firefox`, `webkit`) and `workers: 1` to guarantee deterministic SQLite database state across runs.
- Every feature executed on all 3 browsers → **9 feature-browser runs** (**120 total test executions**).
- HTML report (`playwright-report/index.html`) embeds Playwright `metadata`:
  - `Run by`: `23120279`
  - `Executed At (ISO)`: `2026-12-14T00:16:25.683Z`
  - `Runner Banner`: `Run by: 23120279 | 2026-12-14T00:16:25.683Z`
  - Plus `(Run by: 23120279)` visible on every suite heading.

---

## 3. Multi-Browser Execution Results

| Feature | Unique TCs | Chromium (Pass / Fail) | Firefox (Pass / Fail) | WebKit (Pass / Fail) | Total Runs (Pass / Fail) | Genuine Bugs Caught |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **FR-01** | 14 | 8 / 6 | 8 / 6 | 8 / 6 | **24 / 18** | BUG-01, BUG-02, BUG-03, BUG-04, BUG-05 |
| **FR-09** | 13 | 9 / 4 | 9 / 4 | 9 / 4 | **27 / 12** | BUG-06, BUG-07, BUG-08 |
| **FR-14** | 13 | 10 / 3 | 10 / 3 | 10 / 3 | **30 / 9** | BUG-10, BUG-11 |
| **Total** | **40** | **27 / 13** | **27 / 13** | **27 / 13** | **81 / 39** | **10 Unique SUT Bugs** |

**Key Observation:** Pass/fail outcomes were **100% consistent across Chromium, Firefox, and WebKit** (zero flaky tests). Every single one of the 13 failing test cases per browser directly corresponds to a verified SRS violation in `eshop-sut` (detailed in `BUG_REPORT.md`).

---

## 4. Human Review & Gap Analysis of AI-Generated Scripts

Following the AI-First + Human Review methodology, every AI-generated script was audited and refined across **9 incremental Git commits** touching `.spec.ts` files.

| Area | What the AI Got Wrong / Missed | Why It Missed It | Human Fix Applied (Commit) |
| :--- | :--- | :--- | :--- |
| **FR-01 Selectors & Required Fields** | Initial script (`473e9cf`) used brittle positional selectors (`form input` `.nth(0/1/2)`) and skipped HTML5 `required` checks (`TC_FR01_08..10`). | Generic prompt focused on happy/password paths without specifying DOM structure resilience. | Replaced with label-scoped locators (`fieldByLabel`), added `validity.valueMissing` assertions and URL retention checks (`d979b3e`). |
| **FR-01 Bug Isolation & SRS UI** | AI did not isolate invalid-email (`BUG-03`) and duplicate-email (`BUG-04`) from the broken password regex (`BUG-01`), and omitted Confirm Password (`BUG-02`) & GUI checks (`BUG-05`). | AI assumed a valid strong password like `Abcd123!` would pass frontend validation; it did not notice `Register.jsx` requires `\s`. | Supplied `Abcd123 ` specifically in `TC_FR01_11..12` to bypass the regex bug and isolate email bugs; added `TC_FR01_13..14` (`7554421`). |
| **FR-09 Hallucinated Selector & Weak Assertion** | Initial script (`fd88e7f`) guessed login button `"Đăng nhập"` (actual UI is `"Sign In"`), did not await navigation, and only checked `.text-green-700` visibility — **missing `BUG-06`** (`-4,500,000 ₫` discount!). | Model bias toward Vietnamese SRS wording without verifying `Login.jsx`; shallow visibility-only assertion pattern. | Fixed button to `"Sign In"`, awaited `waitForURL('/')`, intercepted `/api/apply-coupon` JSON to assert exact `discount_amount` and `final_amount`, and added C4/C5 tests (`c93202c`, `16506aa`). |
| **FR-14 Ambiguous Locator & State Pollution** | Initial script (`64f6316`) used `getByText('Danh mục')` (collided with heading `"Quản lý Danh mục"`) and left created rows in SQLite, polluting subsequent Firefox/WebKit runs. | AI did not consider cross-browser test isolation against a shared SQLite backend. | Scoped sidebar click to `li` matching `/^Danh mục$/`, added `finally`-block `DELETE /api/categories/:id` cleanup, plus delete/reload and RBAC tests (`a571a33`). |
| **Cross-Browser Proxy Failure (Firefox & WebKit)** | Running on Firefox and WebKit initially failed with `Port 5173 not allowed for HTTP` due to inherited shell `http_proxy` environment variables (`127.0.0.1:61609`). | Chromium automatically bypasses local proxies for `localhost`, whereas Firefox and WebKit route `localhost` through env proxies. | Cleared `http_proxy`/`https_proxy` and set `NO_PROXY=localhost,127.0.0.1` + Firefox `network.proxy.type: 0` in `playwright.config.ts` (`f7875f9`, `8e935a3`). |

---

## 5. Non-Automatable / Out-of-Scope Test Cases

1. **Real SMTP Email Delivery / Confirmation Links (FR-01):** EShop is a local demo application without an SMTP server, so email inbox verification cannot be automated.
2. **Subjective Visual / Aesthetic Inspection (FR-21):** While concrete CSS attributes (`type="email"`, `bg-blue-*` class, `<h1>` presence) are automated, overall visual polish and layout harmony across viewport sizes still require brief manual visual inspection.

---

## 6. Agent Skill Summary

A reusable Agent Skill was created at `.agent/skills/eshop-playwright-automation/SKILL.md`. It codifies the complete 6-step workflow:
1. SRS + SUT source discovery (preventing hallucinated selectors),
2. External JSON data-driven design (≥ 12 Domain + Boundary TCs),
3. Multi-browser Playwright spec generation (≥ 3 assertion patterns + cleanup isolation),
4. 3-browser execution with `Run by: <StudentID>` + ISO timestamp attribution,
5. Mandatory Human Review checklist, and
6. Automatic AI Audit Log & Bug Report entry generation.
