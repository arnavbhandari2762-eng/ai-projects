import { test, expect, openApp } from './fixtures.js';

test.describe('Mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu navigation works and every view fits the screen', async ({ page }) => {
    await openApp(page);

    await expect(page.locator('#menuBtn')).toBeVisible();
    await expect(page.locator('#sidebar')).not.toBeInViewport();

    const views = [
      ['learn', 'Learning path'],
      ['flashcards', 'Flashcards'],
      ['practice', 'Practice quiz'],
      ['focus', 'Focus timer'],
      ['notes', 'Notes'],
      ['tutor', 'Course tutor'],
      ['overview', 'Overview']
    ];

    for (const [view, title] of views) {
      await page.locator('#menuBtn').click();
      await expect(page.locator('body')).toHaveClass(/nav-open/);
      await page.locator(`.sidebar .nav-item[data-view="${view}"]`).click();
      await expect(page.locator('#pageTitle')).toHaveText(title);
      await expect(page.locator('body')).not.toHaveClass(/nav-open/);
      await expect(page.locator('#sidebar')).not.toBeInViewport();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });
});
