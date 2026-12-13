import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const dataPath = path.resolve(__dirname, '../test-data/fr14-categories.json');
const testData = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

test.describe('FR-14: Category Management CRUD (Run by: 23120279)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(testData.adminUrl);
    await page.getByPlaceholder('Email').fill('admin@eshop.com');
    await page.getByPlaceholder('Password').fill('Admin123!');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.getByText('Danh mục').click();
  });

  test(`${testData.lifecycleCases.readSeeded.id} - ${testData.lifecycleCases.readSeeded.title}`, async ({ page }) => {
    for (const cat of testData.seededCategories) {
      await expect(page.locator('tbody')).toContainText(cat);
    }
  });

  for (const tc of testData.createCases.slice(0, 4)) {
    test(`${tc.id} - ${tc.title}`, async ({ page }) => {
      const catName = tc.nameLength
        ? (tc.namePrefix + 'a'.repeat(tc.nameLength)).slice(0, tc.nameLength)
        : tc.name;

      await page.getByPlaceholder('Tên danh mục mới').fill(catName);
      await page.getByRole('button', { name: 'Thêm mới' }).click();
      await expect(page.locator('tbody')).toContainText(catName);
    });
  }
});
