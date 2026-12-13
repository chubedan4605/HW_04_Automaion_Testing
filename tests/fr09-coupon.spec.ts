import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const dataPath = path.resolve(__dirname, '../test-data/fr09-coupon.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

async function loginAsCustomer(page: Page, email: string, password: string) {
  await page.goto('/login');
  const formInputs = page.locator('form input');
  await formInputs.nth(0).fill(email);
  await formInputs.nth(1).fill(password);
  await Promise.all([
    page.waitForURL((url) => url.pathname === '/'),
    page.getByRole('button', { name: 'Sign In' }).click(),
  ]);
}

test.describe('FR-09: Discount Coupons (Run by: 23120279)', () => {
  for (const tc of testData.applyCases) {
    test(`${tc.id} - ${tc.title}`, async ({ page }) => {
      if (tc.requiresAuth) {
        await loginAsCustomer(page, 'test@eshop.com', 'Test1234!');
      }

      await page.goto('/checkout');
      await expect(page.getByRole('heading', { name: 'Xác Nhận Đơn Hàng' })).toBeVisible();

      const totalInput = page.locator('input[type="number"]');
      await totalInput.fill(String(tc.totalAmount));
      await page.getByPlaceholder('Nhập mã giảm giá...').fill(tc.code);

      const responsePromise = page.waitForResponse(
        (res) => res.url().includes('/api/apply-coupon') && res.request().method() === 'POST'
      );
      await page.getByRole('button', { name: 'Áp dụng' }).click();
      const response = await responsePromise;
      const body = await response.json();

      if (tc.expectedSuccess) {
        expect(
          response.status(),
          `Expected HTTP 200 for ${tc.code} at total=${tc.totalAmount} (${tc.expectedBugId || 'SRS'})`
        ).toBe(200);
        await expect(page.locator('.text-green-700')).toBeVisible();
        await expect(page.locator('.text-green-700')).toContainText('Áp dụng thành công');
        expect(
          body.discount_amount,
          `Expected discount_amount=${tc.expectedDiscount} (${tc.expectedBugId || 'SRS'})`
        ).toBe(tc.expectedDiscount);
        expect(
          body.final_amount,
          `Expected final_amount=${tc.expectedFinal} (${tc.expectedBugId || 'SRS'})`
        ).toBe(tc.expectedFinal);
      } else {
        expect(
          response.status(),
          `Expected non-200 rejection (${tc.expectedBugId || 'SRS'})`
        ).toBeGreaterThanOrEqual(400);
        const errorText = page.locator('p.text-red-600');
        await expect(errorText).toBeVisible();
        await expect(errorText).toContainText(tc.expectedErrorContains);
      }
    });
  }
});
