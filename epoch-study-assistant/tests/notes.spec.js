import { test, expect, openApp, openView, readState } from './fixtures.js';

test.describe('Notes', () => {
  test('creates, searches, edits, persists, and deletes a note', async ({ page }) => {
    await openApp(page);
    await openView(page, 'notes');

    await expect(page.locator('#notesGrid .empty-state h3')).toHaveText('No notes yet');

    await page.locator('#newNoteBtn').click();
    await expect(page.locator('#noteForm')).toBeVisible();
    await page.locator('#noteTitle').fill('Gradient descent intuition');
    await page.locator('#noteModule').selectOption('math');
    await page.locator('#noteBody').fill(
      'Gradient descent takes small steps downhill on the loss surface. The learning rate sets the step size.'
    );
    await page.locator('#noteForm button[type="submit"]').click();

    await expect(page.locator('.note-card')).toHaveCount(1);
    await expect(page.locator('#notesCount')).toHaveText('1 of 1 note');
    await expect(page.locator('.note-card .module-pill')).toContainText(/Math for ML/i);
    await expect(page.locator('.note-excerpt')).toContainText('Gradient descent takes small steps');

    await page.locator('#noteSearch').fill('not-in-this-note');
    await expect(page.locator('#notesGrid .empty-state h3')).toHaveText('No matching notes');
    await expect(page.locator('.note-card')).toHaveCount(0);

    await page.locator('[data-note-clear]').click();
    await expect(page.locator('#noteSearch')).toHaveValue('');
    await expect(page.locator('.note-card')).toHaveCount(1);

    await page.locator('.note-title-btn').click();
    await expect(page.locator('#modalTitle')).toHaveText('Update your note');
    await page.locator('#noteTitle').fill('Gradient descent: updated');
    await page.locator('#noteForm button[type="submit"]').click();
    await expect(page.locator('.note-title-btn')).toHaveText('Gradient descent: updated');

    await page.reload();
    await expect(page.locator('.note-title-btn')).toHaveText('Gradient descent: updated');
    let state = await readState(page);
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0]).toMatchObject({ title: 'Gradient descent: updated', module: 'math' });

    page.once('dialog', (dialog) => dialog.accept());
    await page.locator('[data-note-delete]').click();
    await expect(page.locator('#notesGrid .empty-state h3')).toHaveText('No notes yet');
    await expect(page.locator('.note-card')).toHaveCount(0);

    state = await readState(page);
    expect(state.notes).toEqual([]);
  });
});
