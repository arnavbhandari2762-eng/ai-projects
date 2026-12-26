import { test, expect, openApp, readState } from './fixtures.js';

test.describe('Overview', () => {
  test('shows the dashboard and starts with a fresh daily plan', async ({ page }) => {
    await openApp(page);

    await expect(page.locator('.hero-title')).toContainText(/Ready for today/);
    await expect(page.locator('[data-review-all]')).toContainText('Review 36 cards');
    await expect(page.locator('#dueBadge')).toHaveText('36');
    await expect(page.locator('.hero-text')).toContainText('Notebooks & Reproducible Workflows');
    await expect(page.locator('.stat-card')).toHaveCount(4);
    await expect(page.locator('.task-row')).toHaveCount(4);
    await expect(page.locator('.module-mini')).toHaveCount(6);
  });

  test('adds a task, completes it, and keeps it after reload', async ({ page }) => {
    await openApp(page);

    await page.locator('#taskInput').fill('Explain attention out loud');
    await page.locator('#taskForm button[type="submit"]').click();

    await expect(page.locator('.task-row')).toHaveCount(5);
    await expect(page.locator('.task-row').last()).toContainText('Explain attention out loud');
    await expect(page.locator('.dash-left .count-badge')).toHaveText('0/5 done');

    await page.locator('.task-row').last().locator('[data-task-toggle]').click();
    await expect(page.locator('.task-row').last()).toHaveClass(/is-done/);
    await expect(page.locator('.dash-left .count-badge')).toHaveText('1/5 done');

    let state = await readState(page);
    expect(state.tasks).toHaveLength(5);
    expect(state.tasks[4]).toMatchObject({ text: 'Explain attention out loud', done: true });

    await page.reload();
    await expect(page.locator('#pageTitle')).toHaveText('Overview');
    await expect(page.locator('.task-row')).toHaveCount(5);
    await expect(page.locator('.task-row').last()).toHaveClass(/is-done/);
  });

  test('resets all study data after confirmation', async ({ page }) => {
    await openApp(page);

    await page.locator('#taskInput').fill('Temporary task');
    await page.locator('#taskForm button[type="submit"]').click();
    await expect(page.locator('.task-row')).toHaveCount(5);

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('#resetData').click();

    await expect(page.locator('.toast').last()).toContainText('All progress was reset.');
    await expect(page.locator('.task-row')).toHaveCount(4);
    await expect(page.locator('#dueBadge')).toHaveText('36');

    const state = await readState(page);
    expect(state.lessons).toEqual({});
    expect(state.cards).toEqual({});
    expect(state.notes).toEqual([]);
    expect(state.quizAttempts).toEqual([]);
    expect(state.customCards).toEqual([]);
    expect(state.chat).toEqual([]);
    expect(state.activity).toEqual({});
    expect(state.tasks).toHaveLength(4);
  });

  test('opens deep links', async ({ page }) => {
    await openApp(page, 'notes');
    await expect(page.locator('#pageTitle')).toHaveText('Notes');

    await page.goto('/#tutor');
    await expect(page.locator('#pageTitle')).toHaveText('Course tutor');
  });
});
