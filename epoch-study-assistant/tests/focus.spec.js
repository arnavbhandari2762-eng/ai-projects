import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Focus timer', () => {
  test('starts, pauses, resets, and switches modes', async ({ page }) => {
    await openApp(page);
    await openView(page, 'focus');

    await expect(page.locator('#timerDisplay')).toHaveText('25:00');
    await expect(page.locator('#timerToggle')).toContainText('Start focus');

    await page.locator('#timerLabel').fill('Finish the NumPy lesson');
    await expect(page.locator('#timerIntention')).toHaveText('Finish the NumPy lesson');

    await page.locator('#timerToggle').click();
    await expect(page.locator('#timerToggle')).toContainText('Pause');
    await expect(page.locator('#timerDisplay')).toHaveText(/24:5\d/);

    await page.locator('#timerToggle').click();
    await expect(page.locator('#timerToggle')).toContainText('Resume');
    const paused = await page.locator('#timerDisplay').innerText();
    await page.waitForTimeout(500);
    await expect(page.locator('#timerDisplay')).toHaveText(paused);

    await page.locator('#timerReset').click();
    await expect(page.locator('#timerDisplay')).toHaveText('25:00');
    await expect(page.locator('#timerToggle')).toContainText('Start focus');

    await page.locator('[data-timer-mode="short"]').click();
    await expect(page.locator('.mode-btn.is-active')).toContainText('Short break');
    await expect(page.locator('#timerDisplay')).toHaveText('05:00');
    await expect(page.locator('#timerToggle')).toContainText('Start break');

    await page.locator('[data-timer-mode="long"]').click();
    await expect(page.locator('#timerDisplay')).toHaveText('15:00');
  });

  test('finishes a focus session, logs minutes, and runs the break', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-26T10:00:00') });
    await openApp(page);
    await openView(page, 'focus');

    await page.locator('#timerToggle').click();
    await expect(page.locator('#timerToggle')).toContainText('Pause');

    await page.clock.fastForward(25 * 60 * 1000 + 1000);
    await expect(page.locator('.mode-btn.is-active')).toContainText('Short break');
    await expect(page.locator('#timerDisplay')).toHaveText('05:00');
    await expect(page.locator('#timerToggle')).toContainText('Start break');
    await expect(page.locator('.toast').last()).toContainText('Focus session logged: 25 minutes');

    let state = await readState(page);
    expect(Object.values(state.activity)[0].minutes).toBe(25);

    await page.locator('#timerToggle').click();
    await expect(page.locator('#timerToggle')).toContainText('Pause');

    await page.clock.fastForward(5 * 60 * 1000 + 1000);
    await expect(page.locator('.mode-btn.is-active')).toContainText('Focus');
    await expect(page.locator('#timerDisplay')).toHaveText('25:00');
    await expect(page.locator('#timerToggle')).toContainText('Start focus');
    await expect(page.locator('.toast').last()).toContainText('Break over');

    state = await readState(page);
    expect(Object.values(state.activity)[0].minutes).toBe(25);
  });
});
