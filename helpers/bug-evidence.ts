import { Page, TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BUG_SHOT_DIR = path.resolve(__dirname, '../bug-screenshots');

/**
 * Captures a clean PNG screenshot when a spec-based test fails on Chromium,
 * so the screenshot can be attached directly to GitHub Issues / Bug Report.
 */
export async function captureBugEvidenceOnFailure(page: Page, testInfo: TestInfo) {
  if (testInfo.status === testInfo.expectedStatus) return;
  if (testInfo.project.name !== 'chromium') return;

  if (!fs.existsSync(BUG_SHOT_DIR)) {
    fs.mkdirSync(BUG_SHOT_DIR, { recursive: true });
  }

  const tcMatch = testInfo.title.match(/TC_FR\d+_\d+/);
  const safeName = tcMatch ? tcMatch[0] : testInfo.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
  const filePath = path.join(BUG_SHOT_DIR, `${safeName}.png`);
  try {
    await page.screenshot({ path: filePath, fullPage: true });
  } catch {
    // Ignore if test was API-only or page closed
  }
}
