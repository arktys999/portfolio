// Each test here builds its own copy of the test content with one thing
// changed. Builds share Astro's working files, so these run one at a time.
import { expect, test } from '@playwright/test';
import { buildSite, serve, type Build } from './support/site';

test.describe.configure({ mode: 'serial', timeout: 60_000 });

const dropFeatured = (markdown: string) => markdown.replace(/^featured: \d\n/m, '');

function expectFailure(build: Build, ...messages: string[]) {
  expect(build.ok, 'the build should have failed').toBe(false);
  for (const message of messages) expect(build.output).toContain(message);
}

test.describe('the Home Page with fewer Featured Projects', () => {
  test('with one Featured Project it shows one card', async ({ page }) => {
    const build = buildSite('one-featured', (content) => {
      content.editProject('test-platformer', dropFeatured);
      content.editProject('test-dusk', dropFeatured);
    });
    expect(build.ok, build.output).toBe(true);
    const site = await serve(build.outDir);
    await page.goto(`${site.url}/`);
    await expect(page.locator('#featured article h3')).toHaveText(['Test Lab']);
    await site.close();
  });

  test('with none it shows only the "View all projects →" link', async ({ page }) => {
    const build = buildSite('no-featured', (content) => {
      for (const id of ['test-platformer', 'test-dusk', 'test-lab']) content.editProject(id, dropFeatured);
    });
    expect(build.ok, build.output).toBe(true);
    const site = await serve(build.outDir);
    await page.goto(`${site.url}/`);
    await expect(page.locator('#featured article')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'View all projects →' })).toBeVisible();
    await site.close();
  });
});

test('without a Profile Photo file, the About section shows no photo', async ({ page }) => {
  const build = buildSite('no-profile-photo', (content) => content.remove('homepage/assets/profile.jpg'));
  expect(build.ok, build.output).toBe(true);
  const site = await serve(build.outDir);
  await page.goto(`${site.url}/`);
  await expect(page.locator('#about')).toBeVisible();
  await expect(page.locator('#about').getByRole('img')).toHaveCount(0);
  await site.close();
});

test.describe('mistakes that fail the build', () => {
  test('two Projects claiming the same Featured slot', () => {
    const build = buildSite('duplicate-slot', (content) =>
      content.editProject('test-scanner', (md) => md.replace('status: completed', 'status: completed\nfeatured: 1')),
    );
    expectFailure(build, 'Featured slot 1 is claimed by both', '"test-platformer"', '"test-scanner"');
  });

  test('a Completed Project without a Reflection teaser', () => {
    const build = buildSite('no-teaser', (content) =>
      content.editProject('test-scanner', (md) => md.replace(/^reflectionTeaser: .*\n/m, '')),
    );
    expectFailure(build, 'Completed Projects need a reflectionTeaser');
  });

  test('a Completed Project without a ## Reflection section', () => {
    const build = buildSite('no-reflection', (content) =>
      content.editProject('test-scanner', (md) => md.replace(/## Reflection[\s\S]*$/, '')),
    );
    expectFailure(build, '"test-scanner" is Completed but has no "## Reflection" section');
  });

  test('an image without alt text', () => {
    const build = buildSite('image-no-alt', (content) =>
      content.editProject('test-lab', (md) => md.replace('![Test rack without a caption]', '![]')),
    );
    expectFailure(build, 'The image "./assets/rack.jpg"', 'has no alt text');
  });

  test('a Gallery photo without alt text', () => {
    const build = buildSite('gallery-no-alt', (content) =>
      content.editProject('test-dusk', (md) => md.replace('  alt: Second test photo, portrait\n', '')),
    );
    expectFailure(build, 'has no alt text on photo 2 ("./assets/two.jpg")');
  });

  test('a Gallery photo pointing at a missing file', () => {
    const build = buildSite('gallery-missing-file', (content) =>
      content.editProject('test-dusk', (md) => md.replace('./assets/three.jpg', './assets/four.jpg')),
    );
    expectFailure(build, 'points photo 3 ("./assets/four.jpg") at a file that doesn\'t exist');
  });

  test('a Project with a missing field', () => {
    const build = buildSite('missing-title', (content) =>
      content.editProject('test-scanner', (md) => md.replace(/^title: .*\n/m, '')),
    );
    expectFailure(build, 'test-scanner', 'title');
  });

  test('a Project with an unknown Category', () => {
    const build = buildSite('unknown-category', (content) =>
      content.editProject('test-scanner', (md) => md.replace('category: security', 'category: cooking')),
    );
    expectFailure(build, 'test-scanner', 'category');
  });

  test('a Project with too many tags', () => {
    const build = buildSite('too-many-tags', (content) =>
      content.editProject('test-lab', (md) => md.replace('tags: [Proxmox, pfSense]', 'tags: [a, b, c, d]')),
    );
    expectFailure(build, 'test-lab', 'tags');
  });
});
