---
name: eshop-playwright-automation
description: Generates, reviews, executes, and maintains data-driven, multi-browser Playwright automation test suites for web features (with external JSON test data, >=3 assertion patterns, HTML report attribution, bug screenshot capture, and AI Audit logging).
---

# EShop Playwright Data-Driven Multi-Browser Automation Skill

Use this skill whenever you need to automate end-to-end web testing for a new functional requirement (FR) in EShop or a similar full-stack web application, following the **AI-First + Human Review** discipline.

## Prerequisites
- SUT Backend (`http://localhost:3000`), Frontend Web (`http://localhost:5173`), and Web Admin (`http://localhost:5174`) are running.
- Playwright is installed with `chromium`, `firefox`, and `webkit` browsers.
- `playwright.config.ts` includes `metadata` and HTML reporter `title` containing `Run by: <StudentID>` and an ISO-8601 timestamp.

## Step-by-Step Workflow

### Step 1: Specification & SUT Discovery (No Blind Guessing)
1. Read the feature's SRS specification (business rules, boundary values, validation constraints, UI/security requirements).
2. Inspect the actual frontend component (`frontend-web/src/pages/*.jsx` or `frontend-admin/src/App.jsx`) and backend route (`backend/server.js`) to identify:
   - Real routes, labels, placeholders, button text, and API endpoints.
   - Discrepancies between SRS and implementation (candidate real SUT bugs).
3. **Rule:** Never guess button labels or selectors from the SRS alone (e.g., EShop's Login button reads `"Sign In"` instead of `"Đăng nhập"`).

### Step 2: External Data-Driven Test Case Design
1. Create `test-data/<feature-slug>.json` (never hardcode test data arrays inside `.spec.ts`).
2. Design **at least 12 test cases** covering:
   - **Positive / Domain cases** (valid equivalence classes)
   - **Boundary Value Analysis (BVA)** (`min - 1`, `min`, `min + 1`, `max`)
   - **Negative & Edge cases** (empty/blank inputs, invalid formats, duplicates, unauthorized access, XSS)
3. Tag each test case with `id`, `title`, `type`, `category`, inputs, expected outcome, and optional `expectedBugId` if it targets a known SRS deviation.

### Step 3: Generate Playwright Spec (`.spec.ts`)
1. Create `tests/<feature-slug>.spec.ts` that loads `test-data/<feature-slug>.json` via `fs.readFileSync`.
2. Use **at least 3 distinct assertion patterns**, such as:
   - Visibility / Text: `expect(locator).toBeVisible()`, `expect(locator).toContainText(...)`
   - Navigation / URL: `expect(page).toHaveURL(...)`
   - DOM Attribute / Count / Value: `expect(locator).toHaveAttribute(...)`, `expect(locator).toHaveCount(...)`, `expect(locator).toHaveValue(...)`
   - Network / API Payload: `expect(response.status()).toBe(...)`, `expect(body.discount_amount).toBe(...)`
3. Prefer resilient locators (`getByRole`, `getByPlaceholder`, label-scoped locators) over brittle CSS index selectors (`.nth()`).
4. Ensure test isolation across browsers (`chromium`, `firefox`, `webkit`):
   - Use unique email/name suffixes (`${browserName}_${Date.now()}`) for creation tests.
   - Clean up created records in `finally` blocks via API calls.
5. Attach `captureBugEvidenceOnFailure(page, testInfo)` in `test.afterEach` to save PNG screenshots of real defects in `bug-screenshots/`.

### Step 4: Execute Across All 3 Browsers
Run the feature spec on Chromium, Firefox, and WebKit:
```bash
npx playwright test tests/<feature-slug>.spec.ts
```
Verify:
- 3 browser runs per feature (9+ total across 3 features).
- HTML report (`playwright-report/index.html`) displays `Run by: <StudentID>` and ISO timestamp.

### Step 5: Mandatory Human Review & Refinement Checklist
Before committing, review every AI-generated test against this checklist:
- [ ] Are all selectors resilient (no unnecessary `.nth()`, no guessed button labels)?
- [ ] Are async navigations and API calls properly awaited (`Promise.all([waitForResponse/waitForURL, click()])`)?
- [ ] Are assertions strong enough to catch real logic bugs (e.g., checking exact math/status, not just `toBeVisible()`)?
- [ ] Are numeric/locale assertions safe across Chromium, Firefox, and WebKit?
- [ ] Does every failing test correspond to a verified **real SUT defect** (not a flaky test)?
- [ ] Make incremental, meaningful Git commits when adding and fixing `.spec.ts` files.

### Step 6: Record AI Audit Entry & Bug Report
After every AI session, append an audit entry to `AI_AUDIT_AND_CRITIQUE.md` using this format:
```markdown
### Interaction #N — <Short Task Title>
- **AI Tool:** <Tool / Model Name>
- **Date & Time (ISO):** <YYYY-MM-DDTHH:mm:ss+07:00>
- **Prompt:** <Exact prompt given to AI>
- **AI Output Summary:** <Files created/modified and key decisions>
- **Human Review & Fixes Applied:** <What was wrong/missed and how it was corrected>
```
If a test reveals a genuine SUT defect, document it in `BUG_REPORT.md` and open a GitHub Issue with the screenshot from `bug-screenshots/<TC_ID>.png`.
