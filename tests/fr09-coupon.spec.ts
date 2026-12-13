import { test, expect, Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { captureBugEvidenceOnFailure } from '../helpers/bug-evidence';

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
  test.afterEach(async ({ page }, testInfo) => {
    await captureBugEvidenceOnFailure(page, testInfo);
  });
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

  test(`${testData.maxUsageCase.id} - ${testData.maxUsageCase.title}`, async ({
    page,
    request,
    browserName,
  }) => {
    const mc = testData.maxUsageCase;
    const uniqueEmail = `coupon_c5_${browserName}_${Date.now()}@eshop-test.com`;
    const password = 'Test1234!';

    const regRes = await request.post('http://localhost:3000/api/register', {
      data: { name: 'Coupon Limit Tester', email: uniqueEmail, password },
    });
    expect(regRes.status()).toBe(200);

    await loginAsCustomer(page, uniqueEmail, password);
    await page.goto('/checkout');

    // First use: apply BIGBUY and complete checkout
    await page.locator('input[type="number"]').fill(String(mc.totalAmount));
    await page.getByPlaceholder('Nhập mã giảm giá...').fill(mc.code);
    await page.getByRole('button', { name: 'Áp dụng' }).click();
    await expect(page.locator('.text-green-700')).toBeVisible();

    await page.getByRole('button', { name: 'Xác Nhận Thanh Toán' }).click();
    await expect(page.getByRole('heading', { name: 'Thanh toán thành công!' })).toBeVisible();

    // Second use: attempt to reuse single-use coupon BIGBUY
    await page.goto('/checkout');
    await page.locator('input[type="number"]').fill(String(mc.totalAmount));
    await page.getByPlaceholder('Nhập mã giảm giá...').fill(mc.code);
    const secondResPromise = page.waitForResponse(
      (res) => res.url().includes('/api/apply-coupon') && res.request().method() === 'POST'
    );
    await page.getByRole('button', { name: 'Áp dụng' }).click();
    const secondRes = await secondResPromise;

    expect(secondRes.status()).toBe(400);
    await expect(page.locator('p.text-red-600')).toBeVisible();
    await expect(page.locator('p.text-red-600')).toContainText(mc.expectedErrorContains);
  });
});
