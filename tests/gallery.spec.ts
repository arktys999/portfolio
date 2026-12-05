import { expect, test, type Page } from '@playwright/test';

const PHOTOS = ['First test photo, landscape', 'Second test photo, portrait', 'Third test photo, square'];

const grid = (page: Page) => page.locator('.gallery-grid');
const lightbox = (page: Page) => page.getByRole('dialog', { name: 'Photo viewer' });
const shown = (page: Page) => lightbox(page).getByRole('img');

test('a Gallery shows its photos in the listed order, with alt text and captions', async ({ page }) => {
  await page.goto('/projects/test-dusk/');
  const photos = grid(page).getByRole('img');
  await expect(photos).toHaveCount(3);
  for (const [i, alt] of PHOTOS.entries()) await expect(photos.nth(i)).toHaveAttribute('alt', alt);
  await expect(grid(page).locator('li').nth(0)).toContainText('First caption: with a colon');
  await expect(grid(page).locator('li').nth(1)).not.toContainText('caption');
  await expect(grid(page).locator('li').nth(2)).toContainText('Third caption');
});

test('a photo opens full screen, steps with the arrow keys, closes with Escape and returns focus', async ({ page }) => {
  await page.goto('/projects/test-dusk/');
  await grid(page).getByRole('link', { name: PHOTOS[0] }).click();

  await expect(lightbox(page)).toBeVisible();
  await expect(shown(page)).toHaveAttribute('alt', PHOTOS[0]);
  await expect(lightbox(page)).toContainText('1 / 3');
  await expect(lightbox(page)).toContainText('First caption: with a colon');
  // The large copy, not the grid thumbnail.
  await expect(shown(page)).toHaveAttribute('width', '900');

  await page.keyboard.press('ArrowRight');
  await expect(shown(page)).toHaveAttribute('alt', PHOTOS[1]);
  await expect(lightbox(page)).toContainText('2 / 3');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(shown(page)).toHaveAttribute('alt', PHOTOS[2]);
  await expect(lightbox(page)).toContainText('3 / 3');

  await page.keyboard.press('Escape');
  await expect(lightbox(page)).toBeHidden();
  await expect(grid(page).getByRole('link', { name: PHOTOS[2] })).toBeFocused();
});

test('the buttons step through photos, and focus stays inside while it is open', async ({ page }) => {
  await page.goto('/projects/test-dusk/');
  await grid(page).getByRole('link', { name: PHOTOS[1] }).click();
  await lightbox(page).getByRole('button', { name: 'Next photo' }).click();
  await expect(shown(page)).toHaveAttribute('alt', PHOTOS[2]);
  await lightbox(page).getByRole('button', { name: 'Previous photo' }).click();
  await expect(shown(page)).toHaveAttribute('alt', PHOTOS[1]);

  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  }
});

test('the × button and a click outside the photo both close it', async ({ page }) => {
  await page.goto('/projects/test-dusk/');
  await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  await lightbox(page).getByRole('button', { name: 'Close' }).click();
  await expect(lightbox(page)).toBeHidden();

  await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  await page.mouse.click(10, page.viewportSize()!.height / 2);
  await expect(lightbox(page)).toBeHidden();
  await expect(grid(page).getByRole('link', { name: PHOTOS[0] })).toBeFocused();
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('clicking a photo shows its large copy, with next and close links', async ({ page }) => {
    await page.goto('/projects/test-dusk/');
    await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
    const view = page.locator('.gallery-view:target');
    await expect(view.getByRole('img', { name: PHOTOS[0] })).toBeVisible();
    await expect(view).toContainText('1 / 3');

    await view.getByRole('link', { name: 'Next photo' }).click();
    await expect(page.locator('.gallery-view:target').getByRole('img', { name: PHOTOS[1] })).toBeVisible();

    await page.locator('.gallery-view:target').getByRole('link', { name: 'Close' }).click();
    await expect(page.locator('.gallery-view:target')).toHaveCount(0);
  });
});
