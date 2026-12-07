import { expect, test, type Page } from '@playwright/test';

const ALL = ['Test Lab', 'Test Scanner', 'Test Old Tool', 'Test Platformer', 'Test Dusk Series'];

const visibleTitles = (page: Page) => page.locator('.grid-item:visible h3');
const filter = (page: Page, name: string) =>
  page.getByRole('group', { name: 'Filter projects by category' }).getByRole('button', { name, exact: true });

async function expectSelected(page: Page, name: string) {
  for (const button of await page.getByRole('group', { name: 'Filter projects by category' }).getByRole('button').all()) {
    const selected = (await button.textContent())?.trim() === name;
    await expect(button).toHaveAttribute('aria-pressed', String(selected));
  }
}

test('cards are ordered by Category, then In Progress first, then newest first, with Featured Projects included', async ({
  page,
}) => {
  await page.goto('/projects/');
  await expect(visibleTitles(page)).toHaveText(ALL);
});

test('a Completed card shows its Reflection teaser; an In Progress card has no quote line', async ({ page }) => {
  await page.goto('/projects/');
  const card = (title: string) => page.locator('article', { has: page.getByRole('link', { name: title }) });
  await expect(card('Test Scanner')).toContainText('“Scanner teaser sentence.”');
  await expect(card('Test Lab')).not.toContainText('“');
});

for (const [category, titles] of [
  ['Security', ['Test Lab', 'Test Scanner', 'Test Old Tool']],
  ['Game Dev', ['Test Platformer']],
  ['Photography', ['Test Dusk Series']],
] as const) {
  test(`clicking ${category} shows only ${category} Projects, and All brings the rest back`, async ({ page }) => {
    await page.goto('/projects/');
    await filter(page, category).click();
    await expect(visibleTitles(page)).toHaveText([...titles]);
    await expectSelected(page, category);
    const plural = titles.length === 1 ? '' : 's';
    await expect(page.locator('[aria-live]')).toHaveText(`Showing ${titles.length} ${category} project${plural}`);

    await filter(page, 'All').click();
    await expect(visibleTitles(page)).toHaveText(ALL);
    await expectSelected(page, 'All');
  });
}

test('opening the Project Index with ?category= shows that filter selected', async ({ page }) => {
  await page.goto('/projects/?category=game-dev');
  await expectSelected(page, 'Game Dev');
  await expect(visibleTitles(page)).toHaveText(['Test Platformer']);
});

test('an unknown ?category= shows All', async ({ page }) => {
  await page.goto('/projects/?category=cooking');
  await expectSelected(page, 'All');
  await expect(visibleTitles(page)).toHaveText(ALL);
});

test('going Back from a Project Page restores the filter', async ({ page }) => {
  await page.goto('/projects/');
  await filter(page, 'Photography').click();
  await expect(page).toHaveURL('/projects/?category=photography');
  await page.getByRole('link', { name: 'Test Dusk Series' }).click();
  await expect(page).toHaveURL('/projects/test-dusk/');

  await page.goBack();
  await expectSelected(page, 'Photography');
  await expect(visibleTitles(page)).toHaveText(['Test Dusk Series']);
});
