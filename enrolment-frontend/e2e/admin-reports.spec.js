import { test, expect } from '@playwright/test';

test.describe('Admin Analytics & Popularity Report Flow', () => {
  test.beforeEach(async ({ page }) => {
    // 1. Log in first so the report route isn't blocked by auth middleware
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@example.com');
    await page.fill('input[type="password"]', 'adminpassword123');
    await page.click('button[type="submit"]');

    // 2. Wait for redirect to complete
    await page.waitForURL(/\/admin|\/courses/);
  });

  test('should navigate to report page and display aggregate metrics', async ({ page }) => {
    // Direct navigate to report route
    await page.goto('/admin/reports');

    // Verify header title
    await expect(page.locator('h1')).toHaveText('Course Popularity Report');

    // Verify KPI Cards
    await expect(page.locator('text=Total System Enrolments')).toBeVisible();
    await expect(page.locator('text=Overall Fill Rate')).toBeVisible();
    await expect(page.locator('text=Most Popular Course')).toBeVisible();

    // Verify ranking table has data rows
    const rankingRows = page.locator('table tbody tr');
    await expect(rankingRows.first()).toBeVisible();
    await expect(page.locator('text=#1')).toBeVisible();
  });
});