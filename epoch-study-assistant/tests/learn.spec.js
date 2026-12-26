import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Learning path', () => {
  test('opens a module, completes a lesson, and saves progress after reload', async ({ page }) => {
    await openApp(page);
    await openView(page, 'learn');

    await expect(page.locator('.module-card')).toHaveCount(6);
    await page.locator('.module-card[data-open-module="python"]').click();
    await expect(page.locator('.module-hero h2')).toHaveText('Python & Data Toolkit');
    await expect(page.locator('.lesson-row')).toHaveCount(4);

    await page.locator('.lesson-row').first().click();
    const modal = page.locator('#modal');
    await expect(modal).toHaveAttribute('open', '');
    await expect(page.locator('#modalTitle')).toHaveText('Notebooks & Reproducible Workflows');
    await expect(page.locator('#modal .key-points li')).toHaveCount(4);

    await page.locator('[data-toggle-lesson]').click();
    await expect(modal).not.toHaveAttribute('open', '');
    await expect(page.locator('.toast').last()).toContainText('Lesson complete: Notebooks & Reproducible Workflows');
    await expect(page.locator('.lesson-row.is-done')).toHaveCount(1);

    const state = await readState(page);
    expect(state.lessons['py-workflow'].completed).toBe(true);
    expect(Object.values(state.activity)[0].lessons).toBe(1);

    await page.reload();
    await expect(page.locator('#pageTitle')).toHaveText('Learning path');
    await expect(page.locator('.module-card[data-open-module="python"]')).toContainText('1/4 lessons');

    await page.locator('.module-card[data-open-module="python"]').click();
    await expect(page.locator('.lesson-row.is-done')).toHaveCount(1);

    await page.locator('[data-back-modules]').click();
    await openView(page, 'overview');
    await expect(page.locator('.hero-text')).toContainText('NumPy & Vectorized Thinking');
    await expect(page.locator('.stat-card').nth(1).locator('.stat-value')).toHaveText(/1\s*\/\s*24/);
  });

  test('marks a completed lesson as not done', async ({ page }) => {
    await openApp(page, 'learn');

    await page.locator('.module-card[data-open-module="python"]').click();
    await page.locator('.lesson-row').first().click();
    await page.locator('[data-toggle-lesson]').click();
    await expect(page.locator('.lesson-row.is-done')).toHaveCount(1);

    await page.locator('.lesson-row').first().click();
    await expect(page.locator('[data-toggle-lesson]')).toContainText('Mark as not done');
    await page.locator('[data-toggle-lesson]').click();

    await expect(page.locator('.lesson-row.is-done')).toHaveCount(0);
    const state = await readState(page);
    expect(state.lessons['py-workflow']).toBeUndefined();
  });
});
