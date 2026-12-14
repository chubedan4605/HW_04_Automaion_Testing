# HW04 — Automation Testing Submission (`23120279`)

- **Student:** Nguyễn Lê Quang Kan
- **Student ID:** `23120279`
- **Public GitHub Repository:** `https://github.com/chubedan4605/hw04-automation-23120279` *(update if repo name differs)*
- **Task 2 — Unlisted YouTube Demo Video (≥ 5 min, Vietnamese):** `<PASTE_YOUR_YOUTUBE_DEMO_LINK_HERE>`
- **Agent Skill — YouTube Demo Video:** `<PASTE_YOUR_AGENT_SKILL_YOUTUBE_LINK_HERE>`

---

## 1. Self-Assessment Table

| No. | Criteria | Grade | Self-Assessed Grade |
| :---: | :--- | :---: | :---: |
| 1 | Task 1 - Feature A (`FR-01`: Account Registration) | 25 | 25 |
| 1 | Task 1 - Feature B (`FR-09`: Discount Coupons) | 25 | 25 |
| 1 | Task 1 - Feature C (`FR-14`: Category Management CRUD) | 25 | 25 |
| 2 | Task 2 — Demo video | 15 | 15 |
| 3 | Agent Skills | 10 | 10 |
| | **Total** | **100** | **100** |

---

## 2. Test Summary Report

| Metric | Value |
| :--- | :--- |
| **Number of Features Automated** | 3 (`FR-01`, `FR-09`, `FR-14`) |
| **Number of Unique Test Cases Automated** | 40 (`FR-01`: 14, `FR-09`: 13, `FR-14`: 13) |
| **Number of Browser Runs** | 9 (3 features × 3 browsers: Chromium, Firefox, WebKit) |
| **Total Test Executions** | 120 (40 test cases × 3 browsers) |
| **Passed Executions** | 81 (27 per browser) |
| **Failed Executions (Genuine SUT Bugs)** | 39 (13 per browser — 100% consistent across all 3 browsers) |
| **Number of Unique Bugs Logged** | 10 (`BUG-01`–`BUG-08`, `BUG-10`, `BUG-11`) |
| **Git Commits Modifying Test Scripts (`.spec.ts`)** | 9 commits (minimum required: 8) |
| **Execution Timestamp (ISO)** | `2026-12-14T00:16:25.685Z` (`Run by: 23120279`) |

---

## 3. Repository & Submission Contents

- `MAIN_REPORT.md` & `MAIN_REPORT.pdf` — Main automation report and AI review / gap analysis
- `AI_AUDIT_AND_CRITIQUE.md` & `AI_AUDIT_AND_CRITIQUE.pdf` — Mandatory AI declaration, 252-word AI Critique, and full AI Audit log
- `BUG_REPORT.md` & `BUG_REPORT.pdf` — 10 verified SUT defects with reproduction steps and screenshots (`bug-screenshots/`)
- `playwright-report/` — Multi-browser Playwright HTML report (`Run by: 23120279` + ISO timestamp)
- `tests/` — Data-driven Playwright test specs (`fr01-register.spec.ts`, `fr09-coupon.spec.ts`, `fr14-categories.spec.ts`)
- `test-data/` — External JSON test data (`fr01-register.json`, `fr09-coupon.json`, `fr14-categories.json`)
- `.agent/skills/eshop-playwright-automation/SKILL.md` — Reusable Agent Skill
- `git-log.txt` — Full Git commit history (`git log --stat`)

---

## 4. How to Run Locally

1. Start EShop SUT servers (`backend` on `:3000`, `frontend-web` on `:5173`, `frontend-admin` on `:5174`).
2. Run all tests across Chromium, Firefox, and WebKit:
   ```bash
   npm install
   npx playwright test
   ```
3. Open the HTML report:
   ```bash
   npx playwright show-report
   ```
