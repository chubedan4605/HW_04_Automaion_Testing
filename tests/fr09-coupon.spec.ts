import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const dataPath = path.resolve(__dirname, '../test-data/fr09-coupon.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

test.describe('FR-09: Discount Coupons (Run by: 23120279)', () => {
  for (const tc of testData.applyCases.slice(0, 6)) {
    test(`${tc.id} - ${tc.title}`, async ({ page }) => {
      await page.goto('/login');
      await page.locator('form input').nth(0).fill('test@eshop.com');
      await page.locator('form input').nth(1).fill('Test1234!');
      await page.getByRole('button', { name: 'Đăng nhập' }).click();
      await page.goto('/checkout');

      await page.locator('input[type="number"]').fill(String(tc.totalAmount));
      await page.getByPlaceholder('Nhập mã giảm giá...').fill(tc.code);
      await page.getByRole('button', { name: 'Áp dụng' }).click();

      if (tc.expectedSuccess) {
        await expect(page.locator('.text-green-700')).toBeVisible();
      } else {
        await expect(page.locator('.text-red-600').last()).toContainText(tc.expectedErrorContains);
      }
    });
  }
});
