import { expect, test } from '@playwright/test';
import { about, site } from '../src/data/site';

const featuredTitles = (page: import('@playwright/test').Page) => page.locator('#featured article h3');

test('the Home Page shows exactly the Featured Projects, in slot order', async ({ page }) => {
  await page.goto('/');
  await expect(featuredTitles(page)).toHaveText(['Test Platformer', 'Test Lab', 'Test Dusk Series']);
});

test('"View all projects →" opens the Project Index', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'View all projects →' }).click();
  await expect(page).toHaveURL('/projects/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('~/projects');
});

test('"View projects" jumps to the Featured Projects', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'View projects', exact: true }).click();
  await expect(page).toHaveURL('/#featured');
  await expect(page.locator('#featured')).toBeInViewport();
});

test('the header\'s "projects" link opens the Project Index from the Home Page and from a Project Page', async ({
  page,
}) => {
  for (const start of ['/', '/projects/test-lab/']) {
    await page.goto(start);
    await page.getByRole('banner').getByRole('link', { name: 'projects', exact: true }).click();
    await expect(page).toHaveURL('/projects/');
  }
});

test('the About section shows the Profile Photo with its alt text', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about').getByRole('img', { name: about.profilePhotoAlt })).toBeVisible();
});

test('the About section shows the Handle; the header shows the Display Name', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about')).toContainText(`${site.name}@${site.handle}`);
  await expect(page.getByRole('banner').getByRole('link', { name: `${site.name}, home` })).toHaveText(
    `>${site.displayName}_`,
  );
  await expect(page).toHaveTitle(`${site.name} · ${site.displayName}`);
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('the full whoami text and every Project are visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.terminal')).toContainText(`${site.displayName} — ${site.tagline}`);
    await expect(featuredTitles(page)).toHaveCount(3);
    await expect(page.locator('#featured article').first()).toHaveCSS('opacity', '1');

    await page.goto('/projects/');
    await expect(page.locator('.grid-item')).toHaveCount(5);
    for (const card of await page.locator('.grid-item').all()) {
      await expect(card).toBeVisible();
      await expect(card).toHaveCSS('opacity', '1');
    }
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the full whoami text shows straight away and every Project is visible', async ({ page }) => {
    await page.goto('/');
    // No typing animation: the whole line is there immediately.
    await expect(page.locator('[data-type-output]')).toHaveText(`${site.displayName} — ${site.tagline}`, { timeout: 500 });
    await expect(page.locator('#featured li').first()).toHaveCSS('opacity', '1');

    await page.goto('/projects/');
    for (const card of await page.locator('.grid-item').all()) {
      await expect(card).toHaveCSS('opacity', '1');
    }
  });
});
