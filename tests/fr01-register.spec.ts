import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const dataPath = path.resolve(__dirname, '../test-data/fr01-register.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

const fieldByLabel = (page: import('@playwright/test').Page, labelText: string) =>
  page.locator('form div', { has: page.locator(`label:text-is("${labelText}")`) }).locator('input');

test.describe('FR-01: Account Registration (Run by: 23120279)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Đăng Ký Tài Khoản' })).toBeVisible();
  });

  for (const tc of testData.formCases.slice(0, 10)) {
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
        await expect(page).toHaveURL(/\/login$/);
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
      }
    });
  }
});
