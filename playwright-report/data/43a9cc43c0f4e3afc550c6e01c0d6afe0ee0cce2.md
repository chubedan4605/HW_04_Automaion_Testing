# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: fr09-coupon.spec.ts >> FR-09: Discount Coupons (Run by: 23120279) >> TC_FR09_07 - Apply percent coupon SAVE10 (10%) on 500,000 VND
- Location: tests\fr09-coupon.spec.ts:25:5

# Error details

```
Error: Expected discount_amount=50000 (BUG-06)

expect(received).toBe(expected) // Object.is equality

Expected: 50000
Received: -4500000
```

# Page snapshot

```yaml
- generic [ref=f1e3]:
  - banner [ref=f1e4]:
    - link "EShop" [ref=f1e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=f1e6]:
      - link "Giỏ hàng" [ref=f1e7] [cursor=pointer]:
        - /url: /cart
      - generic [ref=f1e8]:
        - link "Chào, Test User" [ref=f1e9] [cursor=pointer]:
          - /url: /profile
        - button "Thoát" [ref=f1e10] [cursor=pointer]
  - main [ref=f1e11]:
    - generic [ref=f1e12]:
      - heading "Xác Nhận Đơn Hàng" [level=2] [ref=f1e13]
      - generic [ref=f1e14]:
        - heading "Sản phẩm:" [level=3] [ref=f1e15]
        - list
      - generic [ref=f1e16]:
        - generic [ref=f1e17]: "Tổng tiền thanh toán (VND):"
        - spinbutton [ref=f1e18]: "500000"
      - generic [ref=f1e19]:
        - generic [ref=f1e20]: Mã Giảm Giá
        - generic [ref=f1e21]:
          - textbox "Nhập mã giảm giá..." [ref=f1e22]: SAVE10
          - button "Áp dụng" [ref=f1e23] [cursor=pointer]
        - generic [ref=f1e24]:
          - paragraph [ref=f1e25]: ✅ Áp dụng thành công! Giảm 10%
          - paragraph [ref=f1e26]:
            - text: "Tiết kiệm:"
            - strong [ref=f1e27]: "-4,500,000 ₫"
          - paragraph [ref=f1e28]:
            - text: "Thành tiền:"
            - strong [ref=f1e29]: 5,000,000 ₫
      - generic [ref=f1e30]: "Tổng thanh toán: 5,000,000 ₫"
      - button "Xác Nhận Thanh Toán" [ref=f1e32] [cursor=pointer]
  - contentinfo [ref=f1e33]: © 2026 EShop SUT. Dành cho mục đích kiểm thử.
```

# Test source

```ts
  1   | import { test, expect, Page } from '@playwright/test';
  2   | import * as fs from 'fs';
  3   | import * as path from 'path';
  4   | import { captureBugEvidenceOnFailure } from '../helpers/bug-evidence';
  5   | 
  6   | const dataPath = path.resolve(__dirname, '../test-data/fr09-coupon.json');
  7   | const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  8   | 
  9   | async function loginAsCustomer(page: Page, email: string, password: string) {
  10  |   await page.goto('/login');
  11  |   const formInputs = page.locator('form input');
  12  |   await formInputs.nth(0).fill(email);
  13  |   await formInputs.nth(1).fill(password);
  14  |   await Promise.all([
  15  |     page.waitForURL((url) => url.pathname === '/'),
  16  |     page.getByRole('button', { name: 'Sign In' }).click(),
  17  |   ]);
  18  | }
  19  | 
  20  | test.describe('FR-09: Discount Coupons (Run by: 23120279)', () => {
  21  |   test.afterEach(async ({ page }, testInfo) => {
  22  |     await captureBugEvidenceOnFailure(page, testInfo);
  23  |   });
  24  |   for (const tc of testData.applyCases) {
  25  |     test(`${tc.id} - ${tc.title}`, async ({ page }) => {
  26  |       if (tc.requiresAuth) {
  27  |         await loginAsCustomer(page, 'test@eshop.com', 'Test1234!');
  28  |       }
  29  | 
  30  |       await page.goto('/checkout');
  31  |       await expect(page.getByRole('heading', { name: 'Xác Nhận Đơn Hàng' })).toBeVisible();
  32  | 
  33  |       const totalInput = page.locator('input[type="number"]');
  34  |       await totalInput.fill(String(tc.totalAmount));
  35  |       await page.getByPlaceholder('Nhập mã giảm giá...').fill(tc.code);
  36  | 
  37  |       const responsePromise = page.waitForResponse(
  38  |         (res) => res.url().includes('/api/apply-coupon') && res.request().method() === 'POST'
  39  |       );
  40  |       await page.getByRole('button', { name: 'Áp dụng' }).click();
  41  |       const response = await responsePromise;
  42  |       const body = await response.json();
  43  | 
  44  |       if (tc.expectedSuccess) {
  45  |         expect(
  46  |           response.status(),
  47  |           `Expected HTTP 200 for ${tc.code} at total=${tc.totalAmount} (${tc.expectedBugId || 'SRS'})`
  48  |         ).toBe(200);
  49  |         await expect(page.locator('.text-green-700')).toBeVisible();
  50  |         await expect(page.locator('.text-green-700')).toContainText('Áp dụng thành công');
  51  |         expect(
  52  |           body.discount_amount,
  53  |           `Expected discount_amount=${tc.expectedDiscount} (${tc.expectedBugId || 'SRS'})`
> 54  |         ).toBe(tc.expectedDiscount);
      |           ^ Error: Expected discount_amount=50000 (BUG-06)
  55  |         expect(
  56  |           body.final_amount,
  57  |           `Expected final_amount=${tc.expectedFinal} (${tc.expectedBugId || 'SRS'})`
  58  |         ).toBe(tc.expectedFinal);
  59  |       } else {
  60  |         expect(
  61  |           response.status(),
  62  |           `Expected non-200 rejection (${tc.expectedBugId || 'SRS'})`
  63  |         ).toBeGreaterThanOrEqual(400);
  64  |         const errorText = page.locator('p.text-red-600');
  65  |         await expect(errorText).toBeVisible();
  66  |         await expect(errorText).toContainText(tc.expectedErrorContains);
  67  |       }
  68  |     });
  69  |   }
  70  | 
  71  |   test(`${testData.maxUsageCase.id} - ${testData.maxUsageCase.title}`, async ({
  72  |     page,
  73  |     request,
  74  |     browserName,
  75  |   }) => {
  76  |     const mc = testData.maxUsageCase;
  77  |     const uniqueEmail = `coupon_c5_${browserName}_${Date.now()}@eshop-test.com`;
  78  |     const password = 'Test1234!';
  79  | 
  80  |     const regRes = await request.post('http://localhost:3000/api/register', {
  81  |       data: { name: 'Coupon Limit Tester', email: uniqueEmail, password },
  82  |     });
  83  |     expect(regRes.status()).toBe(200);
  84  | 
  85  |     await loginAsCustomer(page, uniqueEmail, password);
  86  |     await page.goto('/checkout');
  87  | 
  88  |     // First use: apply BIGBUY and complete checkout
  89  |     await page.locator('input[type="number"]').fill(String(mc.totalAmount));
  90  |     await page.getByPlaceholder('Nhập mã giảm giá...').fill(mc.code);
  91  |     await page.getByRole('button', { name: 'Áp dụng' }).click();
  92  |     await expect(page.locator('.text-green-700')).toBeVisible();
  93  | 
  94  |     await page.getByRole('button', { name: 'Xác Nhận Thanh Toán' }).click();
  95  |     await expect(page.getByRole('heading', { name: 'Thanh toán thành công!' })).toBeVisible();
  96  | 
  97  |     // Second use: attempt to reuse single-use coupon BIGBUY
  98  |     await page.goto('/checkout');
  99  |     await page.locator('input[type="number"]').fill(String(mc.totalAmount));
  100 |     await page.getByPlaceholder('Nhập mã giảm giá...').fill(mc.code);
  101 |     const secondResPromise = page.waitForResponse(
  102 |       (res) => res.url().includes('/api/apply-coupon') && res.request().method() === 'POST'
  103 |     );
  104 |     await page.getByRole('button', { name: 'Áp dụng' }).click();
  105 |     const secondRes = await secondResPromise;
  106 | 
  107 |     expect(secondRes.status()).toBe(400);
  108 |     await expect(page.locator('p.text-red-600')).toBeVisible();
  109 |     await expect(page.locator('p.text-red-600')).toContainText(mc.expectedErrorContains);
  110 |   });
  111 | });
  112 | 
```