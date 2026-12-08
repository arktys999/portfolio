// The Public Résumé template (src/pages/[resume].astro) only exists for
// `npm run resume`; it must never be part of the published site.
import { expect, test } from '@playwright/test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { MAIN_SITE } from './support/site';

test('a normal build contains no résumé template page', async ({ request }) => {
  expect(existsSync(join(MAIN_SITE, 'resume-template'))).toBe(false);
  expect((await request.get('/resume-template/')).status()).toBe(404);
});
