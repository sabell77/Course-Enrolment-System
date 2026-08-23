import { test, expect } from '@playwright/test';

test.describe('Admin Course Management Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');

    // Target inputs by placeholder or input type
    await page.getByPlaceholder('user@example.com').fill('admin@example.com');
    await page.locator('input[type="password"]').fill('adminpassword123');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Ensure login succeeds without formatting errors
    await expect(page.getByText(/invalid request format/i)).not.toBeVisible();

    // Wait for navigation after successful auth
    await page.waitForURL(/\/admin|\/courses/);
    });

  test('should display course list and open student roster modal', async ({ page }) => {
    // Ensure course table headers are visible
    await expect(page.locator('th', { hasText: 'Course Code' })).toBeVisible();

    // Click on the first course title in the table to trigger EnrolledStudentsModal
    const firstCourseTitle = page.locator('table tbody tr td').nth(2);
    await firstCourseTitle.click();

    // Verify roster modal pops up
    const modalHeader = page.locator('h3', { hasText: 'Enrolled Students' });
    await expect(modalHeader).toBeVisible();

    // Close the roster modal
    await page.locator('div.fixed button').first().click();
    await expect(modalHeader).not.toBeVisible();
  });

  test('should create a new course successfully', async ({ page }) => {
    // Open create course modal
    await page.click('button:has-text("Add New Course")');

    // Fill form using exact placeholder locators
    await page.getByPlaceholder('CS101').fill('SWE301');
    await page.getByPlaceholder('Data Structures & Algorithms').fill('Software Testing & QA');
    
    // Optional additional inputs if present in your form
    const capacityInput = page.locator('input[name="capacity"]');
    if (await capacityInput.isVisible()) {
      await capacityInput.fill('45');
    }

    const creditsInput = page.locator('input[name="credits"]');
    if (await creditsInput.isVisible()) {
      await creditsInput.fill('3');
    }

    // Submit form
    await page.click('button:has-text("Create Course")');

    // Verify success banner and new course row in table
    await expect(page.locator('text=Course created successfully.')).toBeVisible();
    await expect(page.locator('td', { hasText: 'SWE301' })).toBeVisible();
  });
});