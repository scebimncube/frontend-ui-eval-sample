import { expect, test } from '@playwright/test';

test.describe('Incident Triage Board — Real Browser E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('desktop 3-column layout and mobile stacked layout render without horizontal overflow', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const openBox = await page.getByTestId('column-open').boundingBox();
    const progressBox = await page.getByTestId('column-in_progress').boundingBox();
    const resolvedBox = await page.getByTestId('column-resolved').boundingBox();

    expect(openBox).not.toBeNull();
    expect(progressBox).not.toBeNull();
    expect(resolvedBox).not.toBeNull();
    expect(openBox!.y).toBe(progressBox!.y);
    expect(progressBox!.y).toBe(resolvedBox!.y);

    await page.setViewportSize({ width: 375, height: 812 });
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test('keyboard "/" shortcut focuses search, filters live, and resets empty results', async ({
    page,
  }) => {
    await page.keyboard.press('/');
    const searchInput = page.getByLabel(/search/i);
    await expect(searchInput).toBeFocused();

    await searchInput.fill('zzzz-no-match');
    await expect(page.getByTestId('results-summary')).toHaveText(
      'Showing 0 of 5 issues',
    );
    await expect(page.getByRole('button', { name: /reset filters/i })).toBeVisible();

    await page.getByRole('button', { name: /reset filters/i }).click();
    await expect(page.getByTestId('results-summary')).toHaveText(
      'Showing 5 of 5 issues',
    );
  });

  test('validates empty form, creates a real issue, moves status, and persists across page reload', async ({
    page,
  }) => {
    await page.getByRole('button', { name: /new issue/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByLabel(/^title/i).fill('     ');
    await dialog.getByRole('button', { name: /create issue/i }).click();
    await expect(dialog.getByText(/title must be at least 5 characters/i)).toBeVisible();

    await dialog.getByLabel(/^title/i).fill('Playwright E2E verification issue');
    await dialog
      .getByLabel(/^summary/i)
      .fill('Confirm new issues persist cleanly in browser localStorage after reload.');
    await dialog.getByRole('button', { name: /create issue/i }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByTestId('column-count-open')).toHaveText('3');

    await page
      .getByLabel(/status for playwright e2e verification issue/i)
      .selectOption('in_progress');
    await expect(page.getByTestId('column-count-in_progress')).toHaveText('3');

    await page.reload();
    await expect(page.getByTestId('column-count-in_progress')).toHaveText('3');
    await expect(
      page.getByRole('heading', { name: 'Playwright E2E verification issue' }),
    ).toBeVisible();
  });
});
