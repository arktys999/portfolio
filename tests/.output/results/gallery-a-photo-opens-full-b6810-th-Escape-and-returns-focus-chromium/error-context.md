# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: gallery.spec.ts >> a photo opens full screen, steps with the arrow keys, closes with Escape and returns focus
- Location: tests/gallery.spec.ts:19:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('dialog', { name: 'Photo viewer' }).getByRole('img')
Expected: "900"
Received: "2400"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" getByRole('dialog', { name: 'Photo viewer' }).getByRole('img') with timeout 5000ms
  - waiting for getByRole('dialog', { name: 'Photo viewer' }).getByRole('img')
    14 × locator resolved to <img width="2400" sizes="100vw" height="1600" class="lightbox-img" alt="First test photo, landscape" src="/_astro/one.HI9z7z8U_32PGJ.webp" srcset="/_astro/one.HI9z7z8U_Z1FA6Sh.webp 900w"/>
       - unexpected value "2400"

```

```yaml
- img "First test photo, landscape"
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test';
  2  | 
  3  | const PHOTOS = ['First test photo, landscape', 'Second test photo, portrait', 'Third test photo, square'];
  4  | 
  5  | const grid = (page: Page) => page.locator('.gallery-grid');
  6  | const lightbox = (page: Page) => page.getByRole('dialog', { name: 'Photo viewer' });
  7  | const shown = (page: Page) => lightbox(page).getByRole('img');
  8  | 
  9  | test('a Gallery shows its photos in the listed order, with alt text and captions', async ({ page }) => {
  10 |   await page.goto('/projects/test-dusk/');
  11 |   const photos = grid(page).getByRole('img');
  12 |   await expect(photos).toHaveCount(3);
  13 |   for (const [i, alt] of PHOTOS.entries()) await expect(photos.nth(i)).toHaveAttribute('alt', alt);
  14 |   await expect(grid(page).locator('li').nth(0)).toContainText('First caption: with a colon');
  15 |   await expect(grid(page).locator('li').nth(1)).not.toContainText('caption');
  16 |   await expect(grid(page).locator('li').nth(2)).toContainText('Third caption');
  17 | });
  18 | 
  19 | test('a photo opens full screen, steps with the arrow keys, closes with Escape and returns focus', async ({ page }) => {
  20 |   await page.goto('/projects/test-dusk/');
  21 |   await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  22 | 
  23 |   await expect(lightbox(page)).toBeVisible();
  24 |   await expect(shown(page)).toHaveAttribute('alt', PHOTOS[0]);
  25 |   await expect(lightbox(page)).toContainText('1 / 3');
  26 |   await expect(lightbox(page)).toContainText('First caption: with a colon');
  27 |   // The large copy, not the grid thumbnail.
> 28 |   await expect(shown(page)).toHaveAttribute('width', '900');
     |                             ^ Error: expect(locator).toHaveAttribute(expected) failed
  29 | 
  30 |   await page.keyboard.press('ArrowRight');
  31 |   await expect(shown(page)).toHaveAttribute('alt', PHOTOS[1]);
  32 |   await expect(lightbox(page)).toContainText('2 / 3');
  33 |   await page.keyboard.press('ArrowLeft');
  34 |   await page.keyboard.press('ArrowLeft');
  35 |   await expect(shown(page)).toHaveAttribute('alt', PHOTOS[2]);
  36 |   await expect(lightbox(page)).toContainText('3 / 3');
  37 | 
  38 |   await page.keyboard.press('Escape');
  39 |   await expect(lightbox(page)).toBeHidden();
  40 |   await expect(grid(page).getByRole('link', { name: PHOTOS[2] })).toBeFocused();
  41 | });
  42 | 
  43 | test('the buttons step through photos, and focus stays inside while it is open', async ({ page }) => {
  44 |   await page.goto('/projects/test-dusk/');
  45 |   await grid(page).getByRole('link', { name: PHOTOS[1] }).click();
  46 |   await lightbox(page).getByRole('button', { name: 'Next photo' }).click();
  47 |   await expect(shown(page)).toHaveAttribute('alt', PHOTOS[2]);
  48 |   await lightbox(page).getByRole('button', { name: 'Previous photo' }).click();
  49 |   await expect(shown(page)).toHaveAttribute('alt', PHOTOS[1]);
  50 | 
  51 |   for (let i = 0; i < 6; i++) {
  52 |     await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab');
  53 |     await page.keyboard.press('Tab');
  54 |     expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  55 |   }
  56 | });
  57 | 
  58 | test('the × button and a click outside the photo both close it', async ({ page }) => {
  59 |   await page.goto('/projects/test-dusk/');
  60 |   await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  61 |   await lightbox(page).getByRole('button', { name: 'Close' }).click();
  62 |   await expect(lightbox(page)).toBeHidden();
  63 | 
  64 |   await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  65 |   await page.mouse.click(10, page.viewportSize()!.height / 2);
  66 |   await expect(lightbox(page)).toBeHidden();
  67 |   await expect(grid(page).getByRole('link', { name: PHOTOS[0] })).toBeFocused();
  68 | });
  69 | 
  70 | test.describe('with JavaScript disabled', () => {
  71 |   test.use({ javaScriptEnabled: false });
  72 | 
  73 |   test('clicking a photo shows its large copy, with next and close links', async ({ page }) => {
  74 |     await page.goto('/projects/test-dusk/');
  75 |     await grid(page).getByRole('link', { name: PHOTOS[0] }).click();
  76 |     const view = page.locator('.gallery-view:target');
  77 |     await expect(view.getByRole('img', { name: PHOTOS[0] })).toBeVisible();
  78 |     await expect(view).toContainText('1 / 3');
  79 | 
  80 |     await view.getByRole('link', { name: 'Next photo' }).click();
  81 |     await expect(page.locator('.gallery-view:target').getByRole('img', { name: PHOTOS[1] })).toBeVisible();
  82 | 
  83 |     await page.locator('.gallery-view:target').getByRole('link', { name: 'Close' }).click();
  84 |     await expect(page.locator('.gallery-view:target')).toHaveCount(0);
  85 |   });
  86 | });
  87 | 
```