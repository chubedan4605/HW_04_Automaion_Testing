import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const dataPath = path.resolve(__dirname, '../test-data/fr01-register.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

test.describe('FR-01: Account Registration (Run by: 23120279)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register');
  });

  for (const tc of testData.formCases.slice(0, 7)) {
    test(`${tc.id} - ${tc.title}`, async ({ page, browserName }) => {
      const email = tc.rawEmail ?? `${tc.emailPrefix}_${browserName}_${Date.now()}${tc.emailDomain}`;

      const inputs = page.locator('form input');
      await inputs.nth(0).fill(tc.name);
      await inputs.nth(1).fill(email);
      await inputs.nth(2).fill(tc.password);
      await page.getByRole('button', { name: 'Đăng Ký' }).click();

      if (tc.expectedOutcome === 'redirect_login') {
        await expect(page).toHaveURL(/\/login$/);
      } else if (tc.expectedOutcome === 'password_error') {
        await expect(page.locator('.bg-red-100')).toBeVisible();
        await expect(page.locator('.bg-red-100')).toContainText(tc.expectedErrorContains);
      }
    });
  }
});
