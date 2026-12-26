import { readFile } from 'node:fs/promises';
import { test, expect, openApp, readState } from './fixtures.js';

async function chooseImportFile(page, name, text) {
  const chooserPromise = page.waitForEvent('filechooser');
  await page.locator('#importData').click();
  const chooser = await chooserPromise;
  await chooser.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });
}

test.describe('Backup, restore, and persistent storage', () => {
  test('exports a backup and imports it after a reset', async ({ page }) => {
    await openApp(page);

    await page.locator('.continue-card [data-open-lesson]').click();
    await page.locator('[data-toggle-lesson]').click();
    await expect(page.locator('.stat-card').nth(1).locator('.stat-value')).toHaveText(/1\s*\/\s*24/);

    await page.locator('#taskInput').fill('Bring this task back');
    await page.locator('#taskForm button[type="submit"]').click();
    await expect(page.locator('.task-row')).toHaveCount(5);

    const downloadPromise = page.waitForEvent('download');
    await page.locator('#exportData').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^epoch-study-data-\d{4}-\d{2}-\d{2}\.json$/);

    const backupPath = await download.path();
    const backup = JSON.parse(await readFile(backupPath, 'utf8'));
    expect(backup.app).toBe('epoch');
    expect(backup.version).toBe(1);
    expect(backup.exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(backup.data.lessons['py-workflow'].completed).toBe(true);
    expect(backup.data.tasks.some((task) => task.text === 'Bring this task back')).toBe(true);
    await expect(page.locator('.toast').last()).toContainText('Study data exported.');

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('#resetData').click();
    await expect(page.locator('.task-row')).toHaveCount(4);
    await expect(page.locator('#dueBadge')).toHaveText('36');
    expect((await readState(page)).lessons).toEqual({});

    let importPrompt = '';
    page.once('dialog', (dialog) => {
      importPrompt = dialog.message();
      return dialog.accept();
    });
    const chooserPromise = page.waitForEvent('filechooser');
    await page.locator('#importData').click();
    const chooser = await chooserPromise;
    await chooser.setFiles(backupPath);

    await expect(page.locator('.toast').last()).toContainText('Study data imported.');
    expect(importPrompt).toContain('replace');
    await expect(page.locator('#pageTitle')).toHaveText('Overview');
    await expect(page.locator('.task-row')).toHaveCount(5);
    await expect(page.locator('.task-row').last()).toContainText('Bring this task back');

    let state = await readState(page);
    expect(state.lessons['py-workflow'].completed).toBe(true);
    expect(state.tasks).toHaveLength(5);

    await page.reload();
    await expect(page.locator('.task-row')).toHaveCount(5);
    await expect(page.locator('.task-row').last()).toContainText('Bring this task back');
    state = await readState(page);
    expect(state.lessons['py-workflow'].completed).toBe(true);
  });

  test('rejects invalid backup files without changing progress', async ({ page }) => {
    await openApp(page);
    const before = await readState(page);

    await chooseImportFile(page, 'broken.json', '{ not valid json');
    await expect(page.locator('.toast').last()).toContainText('not valid JSON');
    expect(await readState(page)).toEqual(before);
    await expect(page.locator('#pageTitle')).toHaveText('Overview');

    await chooseImportFile(
      page,
      'wrong-app.json',
      JSON.stringify({ app: 'another-app', version: 1, data: { lessons: {} } })
    );
    await expect(page.locator('.toast').last()).toContainText('not an Epoch backup');
    expect(await readState(page)).toEqual(before);

    await chooseImportFile(
      page,
      'damaged.json',
      JSON.stringify({ app: 'epoch', version: 1, data: { lessons: [] } })
    );
    await expect(page.locator('.toast').last()).toContainText('damaged');
    expect(await readState(page)).toEqual(before);

    await chooseImportFile(page, 'empty.json', JSON.stringify({ app: 'epoch', version: 1, data: {} }));
    await expect(page.locator('.toast').last()).toContainText('does not contain Epoch study data');
    expect(await readState(page)).toEqual(before);
  });

  test('asks the browser for persistent storage and shows when it is on', async ({ page }) => {
    await page.addInitScript(() => {
      window.__persistCalls = 0;
      Object.defineProperty(navigator, 'storage', {
        configurable: true,
        value: {
          persisted: async () => false,
          persist: async () => {
            window.__persistCalls += 1;
            return true;
          }
        }
      });
    });

    await openApp(page);
    await expect(page.locator('#storageNote')).toHaveAttribute('data-storage', 'granted');
    await expect(page.locator('#storageNote')).toContainText(/Persistent storage is on/);
    expect(await page.evaluate(() => window.__persistCalls)).toBe(1);
  });

  test('shows a backup hint when the browser denies persistent storage', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'storage', {
        configurable: true,
        value: {
          persisted: async () => false,
          persist: async () => false
        }
      });
    });

    await openApp(page);
    await expect(page.locator('#storageNote')).toHaveAttribute('data-storage', 'denied');
    await expect(page.locator('#storageNote')).toContainText(/Persistent storage is off/);
    await expect(page.locator('#storageNote')).toContainText(/Export a backup/);
  });
});
