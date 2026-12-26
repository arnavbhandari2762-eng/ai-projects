import { expect, test } from '@playwright/test';

const RESUME_URL = '/__resume__/';

test.describe('Resume Studio', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(RESUME_URL);
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('renders sample content and updates the live resume safely', async ({ page }) => {
    const preview = page.getByRole('article', { name: 'Resume preview' });
    await expect(preview.getByRole('heading', { name: 'Alex Morgan' })).toBeVisible();

    await page.getByLabel('Full name').fill('<Jordan Rivera>');
    await page.getByLabel('Professional headline').fill('Staff Product Designer');

    await expect(preview.getByRole('heading', { name: '<Jordan Rivera>' })).toBeVisible();
    await expect(preview.locator('script')).toHaveCount(0);
    await expect(preview).toContainText('Staff Product Designer');
  });

  test('adds and removes experience while retaining its details in the preview', async ({ page }) => {
    await page.getByRole('button', { name: 'Add role' }).click();
    const role = page.locator('#experience-list .entry-card').last();
    await role.locator('[data-field="title"]').fill('Design Lead');
    await role.locator('[data-field="organization"]').fill('Bright Future');
    await role.locator('[data-field="description"]').fill('Improved retention by 22%.');

    const preview = page.getByRole('article', { name: 'Resume preview' });
    await expect(preview).toContainText('Design Lead');
    await expect(preview).toContainText('Improved retention by 22%.');

    await role.getByRole('button', { name: 'Remove experience 3' }).click();
    await expect(preview).not.toContainText('Design Lead');
  });

  test('switches layouts, applies accent color, and restores edits after reload', async ({ page }) => {
    await page.getByLabel('Full name').fill('Jordan Rivera');
    await page.getByLabel('Layout').selectOption('classic');
    await page.getByLabel('Resume accent color').fill('#126e82');

    const preview = page.getByRole('article', { name: 'Resume preview' });
    await expect(preview).toHaveClass(/template-classic/);
    await expect(preview).toHaveCSS('--accent', '#126e82');

    await expect(page.getByText('Saved on this device')).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Full name')).toHaveValue('Jordan Rivera');
    await expect(page.getByLabel('Layout')).toHaveValue('classic');
    await expect(page.getByRole('article', { name: 'Resume preview' })).toContainText('Jordan Rivera');
  });

  test('imports a validated JSON backup and exports it as a download', async ({ page }) => {
    await page.locator('#import-file').setInputFiles({
      name: 'resume.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({
        name: 'Imported Person',
        title: 'Engineer',
        experience: [{ title: 'Developer', organization: 'Example Co', dates: '2021 — Present', description: 'Shipped product.' }]
      }))
    });

    await expect(page.getByRole('article', { name: 'Resume preview' })).toContainText('Imported Person');
    await expect(page.getByRole('article', { name: 'Resume preview' })).toContainText('Shipped product.');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export backup' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('my-resume-backup.json');
  });

  test('rejects invalid resume backup files without discarding the current resume', async ({ page }) => {
    await page.getByLabel('Full name').fill('Keep this name');
    await page.locator('#import-file').setInputFiles({
      name: 'not-a-resume.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"unrelated":true}')
    });

    await expect(page.getByLabel('Full name')).toHaveValue('Keep this name');
    await expect(page.getByRole('status').last()).toContainText('Could not import');
  });

  test('keeps entered information when switching to compact layout', async ({ page }) => {
    await page.getByLabel('Full name').fill('Taylor Quinn');
    await page.getByLabel('Layout').selectOption('compact');
    await expect(page.getByRole('article', { name: 'Resume preview' })).toHaveClass(/template-compact/);
    await expect(page.getByLabel('Full name')).toHaveValue('Taylor Quinn');
  });

  test('clears the resume after confirmation', async ({ page }) => {
    page.on('dialog', (dialog) => dialog.accept());
    await page.getByLabel('Full name').fill('Remove Me');
    await page.getByRole('button', { name: 'Clear my resume' }).click();

    await expect(page.getByLabel('Full name')).toHaveValue('');
    await expect(page.getByRole('article', { name: 'Resume preview' })).toContainText('Your story goes here.');
  });
});
