import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Practice quiz', () => {
  test('completes a module quiz, explains answers, and saves the attempt', async ({ page }) => {
    await openApp(page);
    await openView(page, 'practice');

    await expect(page.locator('[data-quiz-module]')).toHaveCount(7);
    await expect(page.locator('.setup-points')).toContainText('5 questions');

    await page.locator('[data-quiz-module="python"]').click();
    await expect(page.locator('.chip.is-selected')).toHaveAttribute('data-quiz-module', 'python');
    await expect(page.locator('.setup-points')).toContainText('4 questions');

    await page.locator('#startQuiz').click();
    await expect(page.locator('.quiz-card')).toBeVisible();
    await expect(page.locator('.quiz-card .module-pill')).toContainText(/Python & Data Toolkit/i);

    for (let index = 0; index < 4; index += 1) {
      await expect(page.locator('.quiz-top h2')).toContainText(`Question ${index + 1}`);
      await expect(page.locator('#checkAnswer')).toBeDisabled();

      await page.locator('[data-option="0"]').click();
      await expect(page.locator('#checkAnswer')).toBeEnabled();
      await page.locator('#checkAnswer').click();

      await expect(page.locator('.feedback')).toBeVisible();
      await expect(page.locator('.feedback-head')).toContainText(/Correct|Not quite/);
      await page.locator('#nextQuestion').click();
    }

    await expect(page.locator('.result-panel')).toBeVisible();
    await expect(page.locator('.review-item')).toHaveCount(4);

    const state = await readState(page);
    expect(state.quizAttempts).toHaveLength(1);
    const attempt = state.quizAttempts[0];
    expect(attempt).toMatchObject({ moduleId: 'python', total: 4 });
    expect(attempt.score).toBeGreaterThanOrEqual(0);
    expect(attempt.score).toBeLessThanOrEqual(4);

    const activity = Object.values(state.activity)[0];
    expect(activity.quizQuestions).toBe(4);
    expect(activity.quizCorrect).toBe(attempt.score);
    await expect(page.locator('.review-item.is-wrong')).toHaveCount(4 - attempt.score);

    await page.locator('#retryQuiz').click();
    await expect(page.locator('#startQuiz')).toBeVisible();

    const accuracy = `${Math.round((attempt.score / attempt.total) * 100)}%`;
    await openView(page, 'overview');
    await expect(page.locator('.stat-card').nth(3).locator('.stat-value')).toContainText(accuracy);
  });

  test('exiting a quiz early does not save an attempt', async ({ page }) => {
    await openApp(page, 'practice');

    await page.locator('#startQuiz').click();
    await page.locator('[data-option="0"]').click();
    await page.locator('#checkAnswer').click();
    await expect(page.locator('.feedback')).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('#quitQuiz').click();
    await expect(page.locator('#startQuiz')).toBeVisible();

    const state = await readState(page);
    expect(state.quizAttempts).toEqual([]);
    expect(state.activity).toEqual({});
  });
});
