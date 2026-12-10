// `npm run resume`: builds the Public Résumé template (src/pages/[resume].astro)
// into its own folder, prints it to public/resume.pdf, and fails if it doesn't
// fit on one page. The template never ends up in the published site.
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { serve } from '../tests/support/serve.ts';

const ROOT = resolve(import.meta.dirname, '..');
const BUILD = join(ROOT, 'node_modules/.cache/resume');
const OUTPUT = join(ROOT, 'public/resume.pdf');

rmSync(BUILD, { recursive: true, force: true });
const build = spawnSync(join(ROOT, 'node_modules/.bin/astro'), ['build'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    PORTFOLIO_RESUME: '1',
    PORTFOLIO_OUT_DIR: join(BUILD, 'dist'),
    PORTFOLIO_CACHE_DIR: join(BUILD, 'cache'),
  },
});
if (build.status !== 0) process.exit(build.status ?? 1);

const server = await serve(join(BUILD, 'dist'));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`${server.url}/resume-template/`);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: OUTPUT, preferCSSPageSize: true, printBackground: true });
} finally {
  await browser.close();
  await server.close();
}

const pages = readFileSync(OUTPUT, 'latin1').match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
if (pages !== 1) {
  console.error(`\nThe résumé runs to ${pages} pages. Trim src/data/resume.ts until it fits on one, then run this again.`);
  process.exit(1);
}
console.log(`\nWrote ${OUTPUT.replace(`${ROOT}/`, '')} (1 page).`);
