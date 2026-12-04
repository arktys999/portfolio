import { expect, test } from '@playwright/test';

const ACCENT = 'rgb(125, 211, 168)';

test("a Project Page shows the owner's ## sections in order", async ({ page }) => {
  await page.goto('/projects/test-lab/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Test Lab');
  await expect(page.locator('.write-up h2')).toHaveText(['Goal', 'Setup', 'Progress']);
});

test('the Reflection section is highlighted and other sections are not', async ({ page }) => {
  await page.goto('/projects/test-scanner/');
  const section = (name: string) => page.locator('section', { has: page.getByRole('heading', { name, level: 2 }) });
  await expect(section('Reflection')).toHaveCSS('border-left-color', ACCENT);
  await expect(section('Reflection')).toHaveCSS('border-left-width', '3px');
  await expect(section('What I built')).toHaveCSS('border-left-width', '0px');
});

test('"On this page" lists the sections when there are three or more', async ({ page }) => {
  await page.goto('/projects/test-lab/');
  const contents = page.getByRole('navigation', { name: 'On this page' });
  await expect(contents.getByRole('link')).toHaveText(['Goal', 'Setup', 'Progress']);
  await contents.getByRole('link', { name: 'Progress' }).click();
  await expect(page.getByRole('heading', { name: 'Progress', level: 2 })).toBeInViewport();
});

test('"On this page" is not shown with fewer than three sections', async ({ page }) => {
  await page.goto('/projects/test-scanner/');
  await expect(page.locator('.write-up h2')).toHaveCount(2);
  await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(0);
});

test('an image with a caption shows the caption beneath it; one without has none', async ({ page }) => {
  await page.goto('/projects/test-lab/');
  const captioned = page.getByRole('figure').filter({ has: page.getByRole('img', { name: 'Test rack with a captioned photo' }) });
  await expect(captioned.locator('figcaption')).toHaveText('Test caption beneath the rack');
  const image = await captioned.getByRole('img').boundingBox();
  const caption = await captioned.locator('figcaption').boundingBox();
  expect(caption!.y).toBeGreaterThan(image!.y + image!.height - 1);

  const plain = page.getByRole('img', { name: 'Test rack without a caption' });
  await expect(plain).toBeVisible();
  await expect(page.getByRole('figure').filter({ has: plain })).toHaveCount(0);
});

test('an In Progress Project without a Reflection still gets a Project Page', async ({ page }) => {
  const response = await page.goto('/projects/test-lab/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Reflection' })).toHaveCount(0);
});
