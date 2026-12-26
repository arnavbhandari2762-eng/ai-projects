import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Course tutor', () => {
  test('answers questions, gives next step and fallback, opens a source lesson, and keeps chat after reload', async ({ page }) => {
    await openApp(page);
    await openView(page, 'tutor');

    await expect(page.locator('.chat-row.is-bot .answer-title').first()).toContainText(/course tutor/);
    await expect(page.locator('.suggestion-chip')).toHaveCount(5);

    await page.locator('.suggestion-chip', { hasText: 'What is gradient descent?' }).click();
    await expect(page.locator('.chat-row.is-user')).toHaveCount(1);
    await expect(page.locator('.typing-indicator')).toHaveCount(0);
    const firstAnswer = page.locator('.chat-row.is-bot').last();
    await expect(firstAnswer.locator('.answer-title')).toContainText('Derivatives & Gradient Descent');
    await expect(firstAnswer.locator('.answer-points li')).toHaveCount(4);
    await expect(firstAnswer.locator('.source-btn')).toHaveCount(1);

    await page.locator('.suggestion-chip', { hasText: 'Precision vs recall' }).click();
    await expect(page.locator('.chat-row.is-user')).toHaveCount(2);
    await expect(page.locator('.typing-indicator')).toHaveCount(0);
    await expect(page.locator('.chat-row.is-bot').last().locator('.answer-title')).toContainText(
      'Metrics & Imbalanced Data'
    );

    await page.locator('#chatInput').fill('What should I study next?');
    await page.locator('#chatInput').press('Enter');
    await expect(page.locator('.chat-row.is-user')).toHaveCount(3);
    await expect(page.locator('.typing-indicator')).toHaveCount(0);
    const nextStepRow = page
      .locator('.chat-row.is-bot')
      .filter({ hasText: 'Next up: Notebooks & Reproducible Workflows' });
    await expect(nextStepRow.locator('.answer-title')).toContainText(
      'Next up: Notebooks & Reproducible Workflows'
    );

    await page.locator('#chatInput').fill('explain quantum banana');
    await page.locator('#chatInput').press('Enter');
    await expect(page.locator('.chat-row.is-user')).toHaveCount(4);
    await expect(page.locator('.typing-indicator')).toHaveCount(0);
    await expect(page.locator('.chat-row.is-bot').last()).toContainText('I could not find a close match');

    await nextStepRow.locator('.source-btn').click();
    await expect(page.locator('#modal')).toHaveAttribute('open', '');
    await expect(page.locator('#modalTitle')).toHaveText('Notebooks & Reproducible Workflows');
    await page.locator('#modal [data-close-modal]').first().click();
    await expect(page.locator('#modal')).not.toHaveAttribute('open', '');

    const state = await readState(page);
    expect(state.chat).toHaveLength(8);

    await page.reload();
    await expect(page.locator('.chat-row')).toHaveCount(8);
  });
});
