# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr01-register.spec.ts >> FR-01: Account Registration (Run by: 23120279) >> TC_FR01_02 - Valid registration with 12-char strong password containing @
- Location: tests\fr01-register.spec.ts:23:5

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/login$/
Received string:  "http://localhost:5173/register"
Timeout: 4000ms

Call log:
  - Expect "toHaveURL" with timeout 4000ms
    11 × locator resolved to <html lang="en">…</html>
       - unexpected value "http://localhost:5173/register"

```

```yaml
- banner:
  - link "EShop":
    - /url: /
  - navigation:
    - link "Giỏ hàng":
      - /url: /cart
    - link "Đăng nhập":
      - /url: /login
    - link "Đăng ký":
      - /url: /register
- main:
  - heading "Đăng Ký Tài Khoản" [level=2]
  - text: Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT. Họ Tên
  - textbox [required]: Tran Thi B
  - text: Email
  - textbox [required]: valid_d12_webkit_1797207608371@eshop-test.com
  - text: Mật khẩu
  - textbox [required]: StrongPass1@
  - paragraph: "Yêu cầu: Tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt."
  - button "Đăng Ký"
  - text: Đã có tài khoản?
  - link "Đăng nhập":
    - /url: /login
- contentinfo: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import * as fs from 'fs';
  3  | import * as path from 'path';
  4  | import { captureBugEvidenceOnFailure } from '../helpers/bug-evidence';
  5  | 
  6  | const dataPath = path.resolve(__dirname, '../test-data/fr01-register.json');
  7  | const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  8  | 
  9  | const fieldByLabel = (page: import('@playwright/test').Page, labelText: string) =>
  10 |   page.locator('form div', { has: page.locator(`label:text-is("${labelText}")`) }).locator('input');
  11 | 
  12 | test.describe('FR-01: Account Registration (Run by: 23120279)', () => {
  13 |   test.beforeEach(async ({ page }) => {
  14 |     await page.goto('/register');
  15 |     await expect(page.getByRole('heading', { name: 'Đăng Ký Tài Khoản' })).toBeVisible();
  16 |   });
  17 | 
  18 |   test.afterEach(async ({ page }, testInfo) => {
  19 |     await captureBugEvidenceOnFailure(page, testInfo);
  20 |   });
  21 | 
  22 |   for (const tc of testData.formCases) {
  23 |     test(`${tc.id} - ${tc.title}`, async ({ page, browserName }) => {
  24 |       const email =
  25 |         tc.rawEmail !== undefined
  26 |           ? tc.rawEmail
  27 |           : tc.emailPrefix
  28 |             ? `${tc.emailPrefix}_${browserName}_${Date.now()}${tc.emailDomain}`
  29 |             : '';
  30 | 
  31 |       const nameInput = fieldByLabel(page, 'Họ Tên');
  32 |       const emailInput = fieldByLabel(page, 'Email');
  33 |       const passwordInput = fieldByLabel(page, 'Mật khẩu');
  34 | 
  35 |       await nameInput.fill(tc.name);
  36 |       await emailInput.fill(email);
  37 |       await passwordInput.fill(tc.password);
  38 |       await page.getByRole('button', { name: 'Đăng Ký' }).click();
  39 | 
  40 |       if (tc.expectedOutcome === 'redirect_login') {
> 41 |         await expect(page).toHaveURL(/\/login$/, { timeout: 4000 });
     |                            ^ Error: expect(page).toHaveURL(expected) failed
  42 |       } else if (tc.expectedOutcome === 'password_error') {
  43 |         const errorBox = page.locator('.bg-red-100');
  44 |         await expect(errorBox).toBeVisible();
  45 |         await expect(errorBox).toContainText(tc.expectedErrorContains);
  46 |         await expect(page).toHaveURL(/\/register$/);
  47 |       } else if (tc.expectedOutcome === 'html5_required') {
  48 |         const targetMap = { name: nameInput, email: emailInput, password: passwordInput };
  49 |         const target = targetMap[tc.missingField as keyof typeof targetMap];
  50 |         const isMissing = await target.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
  51 |         expect(isMissing).toBe(true);
  52 |         await expect(page).toHaveURL(/\/register$/);
  53 |       } else if (tc.expectedOutcome === 'reject_registration') {
  54 |         // Wait briefly for any navigation triggered by backend acceptance
  55 |         await page.waitForTimeout(600);
  56 |         await expect(page, `Expected SUT to reject registration (${tc.expectedBugId})`).toHaveURL(/\/register$/);
  57 |       }
  58 |     });
  59 |   }
  60 | 
  61 |   for (const specCase of testData.uiSpecChecks) {
  62 |     test(`${specCase.id} - ${specCase.title}`, async ({ page }) => {
  63 |       if (specCase.id === 'TC_FR01_13') {
  64 |         const confirmPwLabel = page.locator('label', { hasText: /xác nhận mật khẩu/i });
  65 |         await expect(
  66 |           confirmPwLabel,
  67 |           'SRS FR-01 requires a Confirm Password field (BUG-02)'
  68 |         ).toBeVisible();
  69 |       } else if (specCase.id === 'TC_FR01_14') {
  70 |         const emailInput = fieldByLabel(page, 'Email');
  71 |         await expect(
  72 |           emailInput,
  73 |           'SRS FR-01/FR-22 requires Email input to have type="email" (BUG-03)'
  74 |         ).toHaveAttribute('type', specCase.expectedEmailType);
  75 | 
  76 |         const submitBtn = page.getByRole('button', { name: 'Đăng Ký' });
  77 |         await expect(
  78 |           submitBtn,
  79 |           'SRS FR-21 requires positive submit button to use blue styling (BUG-05)'
  80 |         ).toHaveClass(new RegExp(specCase.expectedButtonClass));
  81 |       }
  82 |     });
  83 |   }
  84 | });
  85 | 
```