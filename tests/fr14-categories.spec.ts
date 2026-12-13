import { test, expect, Page, APIRequestContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { captureBugEvidenceOnFailure } from '../helpers/bug-evidence';

const dataPath = path.resolve(__dirname, '../test-data/fr14-categories.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

async function loginAdminAndOpenCategories(page: Page) {
  await page.goto(testData.adminUrl);
  const loginBtn = page.getByRole('button', { name: 'Login' });
  if (await loginBtn.isVisible()) {
    await page.getByPlaceholder('Email').fill('admin@eshop.com');
    await page.getByPlaceholder('Password').fill('Admin123!');
    await loginBtn.click();
  }
  await expect(page.getByRole('heading', { name: 'EShop Admin' })).toBeVisible();
  await page.locator('li', { hasText: /^Danh mục$/ }).click();
  await expect(page.getByRole('heading', { name: 'Quản lý Danh mục' })).toBeVisible();
}

async function getAdminToken(request: APIRequestContext): Promise<string> {
  const res = await request.post(`${testData.apiUrl}/login`, {
    data: { email: 'admin@eshop.com', password: 'Admin123!' },
  });
  const data = await res.json();
  return data.token;
}

async function cleanupCategoryById(request: APIRequestContext, id: number | null) {
  if (!id) return;
  const token = await getAdminToken(request);
  await request.delete(`${testData.apiUrl}/categories/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

test.describe('FR-14: Category Management CRUD (Run by: 23120279)', () => {
  test.afterEach(async ({ page }, testInfo) => {
    await captureBugEvidenceOnFailure(page, testInfo);
  });
  test(`${testData.lifecycleCases.readSeeded.id} - ${testData.lifecycleCases.readSeeded.title}`, async ({
    page,
  }) => {
    await loginAdminAndOpenCategories(page);
    await expect(page.locator('thead th')).toHaveCount(3);
    await expect(page.locator('thead')).toContainText('Tên Danh Mục');
    for (const cat of testData.seededCategories) {
      await expect(page.locator('tbody')).toContainText(cat);
    }
  });

  for (const tc of testData.createCases) {
    test(`${tc.id} - ${tc.title}`, async ({ page, request, browserName }) => {
      await loginAdminAndOpenCategories(page);

      let dialogTriggered = false;
      if (tc.checkNoDialog) {
        page.on('dialog', async (d) => {
          dialogTriggered = true;
          await d.dismiss();
        });
      }

      const rawName = tc.nameLength
        ? (tc.namePrefix + 'a'.repeat(tc.nameLength)).slice(0, tc.nameLength)
        : tc.name;
      const catName = tc.uniqueSuffix ? `${rawName} ${browserName}-${Date.now()}` : rawName;

      const initialRowCount = await page.locator('tbody tr').count();
      const input = page.getByPlaceholder('Tên danh mục mới');
      await input.fill(catName);

      let createdId: number | null = null;
      const postPromise = page
        .waitForResponse(
          (res) => res.url().includes('/api/categories') && res.request().method() === 'POST',
          { timeout: 4000 }
        )
        .catch(() => null);

      await page.getByRole('button', { name: 'Thêm mới' }).click();
      const postRes = await postPromise;
      if (postRes && postRes.ok()) {
        const json = await postRes.json().catch(() => null);
        createdId = json?.id ?? null;
      }

      try {
        if (tc.expectCreated) {
          expect(postRes?.status()).toBe(200);
          const matchingRow = page.locator('tbody tr', { hasText: catName }).first();
          await expect(matchingRow).toBeVisible();
          await expect(input).toHaveValue('');
          if (tc.checkNoDialog) {
            expect(dialogTriggered, 'XSS payload must not execute alert()').toBe(false);
          }
        } else {
          // Wait briefly for any table re-render
          await page.waitForTimeout(500);
          const afterRowCount = await page.locator('tbody tr').count();
          expect(
            afterRowCount,
            `SRS FR-14 forbids empty/blank category names (${tc.expectedBugId})`
          ).toBe(initialRowCount);
        }
      } finally {
        await cleanupCategoryById(request, createdId);
      }
    });
  }

  test(`${testData.lifecycleCases.deleteCategory.id} - ${testData.lifecycleCases.deleteCategory.title}`, async ({
    page,
    browserName,
  }) => {
    await loginAdminAndOpenCategories(page);
    const catName = `${testData.lifecycleCases.deleteCategory.name} ${browserName}-${Date.now()}`;

    await page.getByPlaceholder('Tên danh mục mới').fill(catName);
    await page.getByRole('button', { name: 'Thêm mới' }).click();

    const row = page.locator('tbody tr', { hasText: catName });
    await expect(row).toBeVisible();

    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes('/api/categories/') && res.request().method() === 'DELETE'
      ),
      row.getByRole('button', { name: 'Xóa' }).click(),
    ]);

    await expect(page.locator('tbody tr', { hasText: catName })).toHaveCount(0);

    // Reload and confirm deletion persisted
    await page.reload();
    await page.locator('li', { hasText: /^Danh mục$/ }).click();
    await expect(page.locator('tbody tr', { hasText: catName })).toHaveCount(0);
  });

  test(`${testData.lifecycleCases.persistAfterReload.id} - ${testData.lifecycleCases.persistAfterReload.title}`, async ({
    page,
    request,
    browserName,
  }) => {
    await loginAdminAndOpenCategories(page);
    const catName = `${testData.lifecycleCases.persistAfterReload.name} ${browserName}-${Date.now()}`;

    const postPromise = page.waitForResponse(
      (res) => res.url().includes('/api/categories') && res.request().method() === 'POST'
    );
    await page.getByPlaceholder('Tên danh mục mới').fill(catName);
    await page.getByRole('button', { name: 'Thêm mới' }).click();
    const postRes = await postPromise;
    const { id: createdId } = await postRes.json();

    try {
      await expect(page.locator('tbody tr', { hasText: catName })).toBeVisible();
      await page.reload();
      await page.locator('li', { hasText: /^Danh mục$/ }).click();
      await expect(page.locator('tbody tr', { hasText: catName })).toBeVisible();
    } finally {
      await cleanupCategoryById(request, createdId);
    }
  });

  test(`${testData.lifecycleCases.nonAdminRbac.id} - ${testData.lifecycleCases.nonAdminRbac.title}`, async ({
    request,
    browserName,
  }) => {
    const rbac = testData.lifecycleCases.nonAdminRbac;
    const loginRes = await request.post(`${testData.apiUrl}/login`, {
      data: { email: 'test@eshop.com', password: 'Test1234!' },
    });
    expect(loginRes.status()).toBe(200);
    const { token: userToken } = await loginRes.json();

    const createRes = await request.post(`${testData.apiUrl}/categories`, {
      headers: { Authorization: `Bearer ${userToken}` },
      data: { name: `${rbac.name} ${browserName}-${Date.now()}` },
    });

    let createdId: number | null = null;
    if (createRes.ok()) {
      const json = await createRes.json().catch(() => null);
      createdId = json?.id ?? null;
    }

    try {
      expect(
        createRes.status(),
        `SRS FR-12/SEC-03 requires HTTP 403 for non-admin user (${rbac.expectedBugId})`
      ).toBe(403);
    } finally {
      await cleanupCategoryById(request, createdId);
    }
  });
});
