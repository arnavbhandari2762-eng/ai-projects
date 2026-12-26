// Shared Playwright test setup for Epoch.

import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];

    page.on('pageerror', (error) => {
      errors.push(`Page error: ${error.message}`);
    });
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`Console error: ${message.text()}`);
    });

    // Replace Google Fonts with empty responses so tests are fast and do not depend on the network.
    await page.route('https://fonts.googleapis.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    await page.route('https://fonts.gstatic.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'font/woff2', body: '' })
    );

    await use(page);

    expect(errors, 'The page should not log errors during the test').toEqual([]);
  }
});

export { expect };

export const VIEW_TITLES = {
  overview: 'Overview',
  learn: 'Learning path',
  flashcards: 'Flashcards',
  practice: 'Practice quiz',
  focus: 'Focus timer',
  notes: 'Notes',
  tutor: 'Course tutor'
};

export async function openApp(page, view = 'overview') {
  await page.goto(`/#${view}`);
  await expect(page.locator('#pageTitle')).toHaveText(VIEW_TITLES[view]);
  await expect(page.locator('#view')).not.toBeEmpty();
}

export async function openView(page, view) {
  await page.locator(`.sidebar .nav-item[data-view="${view}"]`).click();
  await expect(page.locator('#pageTitle')).toHaveText(VIEW_TITLES[view]);
}

export async function readState(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('epoch.study.state.v1')));
}
