import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { captureBugEvidenceOnFailure } from '../helpers/bug-evidence';

const dataPath = path.resolve(__dirname, '../test-data/fr01-register.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

const fieldByLabel = (page: import('@playwright/test').Page, labelText: string) =>
  page.locator('form div', { has: page.locator(`label:text-is("${labelText}")`) }).locator('input');

test.describe('FR-01: Account Registration (Run by: 23120279)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Đăng Ký Tài Khoản' })).toBeVisible();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await captureBugEvidenceOnFailure(page, testInfo);
  });

  for (const tc of testData.formCases) {
    test(`${tc.id} - ${tc.title}`, async ({ page, browserName }) => {
      const email =
        tc.rawEmail !== undefined
          ? tc.rawEmail
          : tc.emailPrefix
            ? `${tc.emailPrefix}_${browserName}_${Date.now()}${tc.emailDomain}`
            : '';

      const nameInput = fieldByLabel(page, 'Họ Tên');
      const emailInput = fieldByLabel(page, 'Email');
      const passwordInput = fieldByLabel(page, 'Mật khẩu');

      await nameInput.fill(tc.name);
      await emailInput.fill(email);
      await passwordInput.fill(tc.password);
      await page.getByRole('button', { name: 'Đăng Ký' }).click();

      if (tc.expectedOutcome === 'redirect_login') {
        await expect(page).toHaveURL(/\/login$/, { timeout: 4000 });
      } else if (tc.expectedOutcome === 'password_error') {
        const errorBox = page.locator('.bg-red-100');
        await expect(errorBox).toBeVisible();
        await expect(errorBox).toContainText(tc.expectedErrorContains);
        await expect(page).toHaveURL(/\/register$/);
      } else if (tc.expectedOutcome === 'html5_required') {
        const targetMap = { name: nameInput, email: emailInput, password: passwordInput };
        const target = targetMap[tc.missingField as keyof typeof targetMap];
        const isMissing = await target.evaluate((el: HTMLInputElement) => el.validity.valueMissing);
        expect(isMissing).toBe(true);
        await expect(page).toHaveURL(/\/register$/);
      } else if (tc.expectedOutcome === 'reject_registration') {
        // Wait briefly for any navigation triggered by backend acceptance
        await page.waitForTimeout(600);
        await expect(page, `Expected SUT to reject registration (${tc.expectedBugId})`).toHaveURL(/\/register$/);
      }
    });
  }

  for (const specCase of testData.uiSpecChecks) {
    test(`${specCase.id} - ${specCase.title}`, async ({ page }) => {
      if (specCase.id === 'TC_FR01_13') {
        const confirmPwLabel = page.locator('label', { hasText: /xác nhận mật khẩu/i });
        await expect(
          confirmPwLabel,
          'SRS FR-01 requires a Confirm Password field (BUG-02)'
        ).toBeVisible();
      } else if (specCase.id === 'TC_FR01_14') {
        const emailInput = fieldByLabel(page, 'Email');
        await expect(
          emailInput,
          'SRS FR-01/FR-22 requires Email input to have type="email" (BUG-03)'
        ).toHaveAttribute('type', specCase.expectedEmailType);

        const submitBtn = page.getByRole('button', { name: 'Đăng Ký' });
        await expect(
          submitBtn,
          'SRS FR-21 requires positive submit button to use blue styling (BUG-05)'
        ).toHaveClass(new RegExp(specCase.expectedButtonClass));
      }
    });
  }
});
