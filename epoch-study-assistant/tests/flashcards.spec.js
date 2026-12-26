import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Flashcards', () => {
  test('filters a deck, flips a card, and schedules it from a rating', async ({ page }) => {
    await openApp(page);
    await openView(page, 'flashcards');

    await expect(page.locator('#dueBadge')).toHaveText('36');
    await page.locator('#deckFilter').selectOption('python');
    await expect(page.locator('.toolbar-note')).toHaveText('6 cards due · 6 in deck');
    await expect(page.locator('.study-progress')).toContainText('Card 1 of 6');

    const card = page.locator('#flashcard');
    await expect(card).not.toHaveClass(/is-revealed/);
    await expect(page.locator('.rate-btn').first()).toBeDisabled();

    await card.click();
    await expect(card).toHaveClass(/is-revealed/);
    await expect(page.locator('.rate-btn').first()).toBeEnabled();

    await page.keyboard.press('3');
    await expect(page.locator('.toolbar-note')).toHaveText('5 cards due · 6 in deck');
    await expect(page.locator('.study-progress')).toContainText('Card 2 of 6');
    await expect(page.locator('#dueBadge')).toHaveText('35');
    await expect(page.locator('.rate-btn').first()).toBeDisabled();

    const state = await readState(page);
    expect(state.cards['fc-py-1']).toMatchObject({ level: 1, reviews: 1, lapses: 0 });
    expect(Object.values(state.activity)[0].cards).toBe(1);
  });

  test('adds a custom flashcard and keeps it after reload', async ({ page }) => {
    await openApp(page);
    await openView(page, 'flashcards');

    await page.locator('#addCardBtn').click();
    await expect(page.locator('#addCardForm')).toBeVisible();
    await page.locator('#cardModule').selectOption('math');
    await page.locator('#cardFront').fill('What is a learning rate?');
    await page.locator('#cardBack').fill('It sets the size of each parameter update.');
    await page.locator('#addCardForm button[type="submit"]').click();

    await expect(page.locator('#addCardForm')).toHaveCount(0);
    await expect(page.locator('.toast').last()).toContainText('New flashcard added to your deck.');
    await expect(page.locator('#dueBadge')).toHaveText('37');
    await expect(page.locator('.toolbar-note')).toHaveText('37 cards due · 37 in deck');

    await page.locator('#deckFilter').selectOption('math');
    await expect(page.locator('.toolbar-note')).toHaveText('7 cards due · 7 in deck');

    let state = await readState(page);
    expect(state.customCards).toHaveLength(1);
    expect(state.customCards[0]).toMatchObject({
      module: 'math',
      front: 'What is a learning rate?'
    });

    await page.reload();
    await expect(page.locator('#dueBadge')).toHaveText('37');
    await expect(page.locator('#deckFilter')).toHaveValue('all');
    await expect(page.locator('.toolbar-note')).toHaveText('37 cards due · 37 in deck');

    state = await readState(page);
    expect(state.customCards).toHaveLength(1);
  });

  test('Overview Review cards opens the full due deck after a module filter', async ({ page }) => {
    await openApp(page);
    await openView(page, 'flashcards');

    await page.locator('#deckFilter').selectOption('python');
    await expect(page.locator('.toolbar-note')).toHaveText('6 cards due · 6 in deck');

    await page.locator('#flashcard').click();
    await expect(page.locator('#flashcard')).toHaveClass(/is-revealed/);
    await page.keyboard.press('3');
    await expect(page.locator('#dueBadge')).toHaveText('35');
    await expect(page.locator('#deckFilter')).toHaveValue('python');

    await openView(page, 'overview');
    await expect(page.locator('[data-review-all]')).toContainText('Review 35 cards');
    await page.locator('[data-review-all]').click();

    await expect(page.locator('#pageTitle')).toHaveText('Flashcards');
    await expect(page.locator('#deckFilter')).toHaveValue('all');
    await expect(page.locator('#deckFilter option:checked')).toContainText('All modules (35 due)');
    await expect(page.locator('.toolbar-note')).toHaveText('35 cards due · 36 in deck');
    await expect(page.locator('.study-progress')).toContainText('Card 1 of 35');
    await expect(page.locator('#dueBadge')).toHaveText('35');

    await page.locator('#deckFilter').selectOption('math');
    await expect(page.locator('.toolbar-note')).toHaveText('6 cards due · 6 in deck');
    await page.locator('#quickReview').click();
    await expect(page.locator('#deckFilter')).toHaveValue('all');
    await expect(page.locator('.toolbar-note')).toHaveText('35 cards due · 36 in deck');
  });
});
