// Builds the site from the tests' own content and serves the result, so the
// tests never depend on the owner's real Projects.
import { spawnSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const FIXTURE_CONTENT = join(ROOT, 'tests/fixtures/content');
const OUTPUT = join(ROOT, 'tests/.output');

/** Where the main test site is built (by global-setup.ts) and served from. */
export const MAIN_SITE = join(OUTPUT, 'main/dist');
export const MAIN_PORT = 4329;

export interface Build {
  ok: boolean;
  /** Everything the build printed, including any error message. */
  output: string;
  outDir: string;
}

/**
 * Copies the test content to tests/.output/<name>/content, lets `change`
 * edit it (to break a rule, remove a Featured slot, ...), then builds it.
 */
export function buildSite(name: string, change?: (content: Content) => void): Build {
  const dir = join(OUTPUT, name);
  rmSync(dir, { recursive: true, force: true });
  const contentDir = join(dir, 'content');
  cpSync(FIXTURE_CONTENT, contentDir, { recursive: true });
  change?.(new Content(contentDir));

  const outDir = join(dir, 'dist');
  const result = spawnSync(join(ROOT, 'node_modules/.bin/astro'), ['build'], {
    cwd: ROOT,
    encoding: 'utf8',
    env: {
      ...process.env,
      PORTFOLIO_CONTENT_DIR: contentDir,
      PORTFOLIO_OUT_DIR: outDir,
      PORTFOLIO_CACHE_DIR: join(dir, 'cache'),
    },
  });
  return { ok: result.status === 0, output: `${result.stdout}\n${result.stderr}`, outDir };
}

/** Small helpers for editing a copy of the test content before a build. */
export class Content {
  constructor(readonly dir: string) {}

  /** Rewrites a Project's index.md. */
  editProject(id: string, edit: (markdown: string) => string) {
    const file = join(this.dir, 'projects', id, 'index.md');
    const before = readFileSync(file, 'utf8');
    const after = edit(before);
    if (after === before) throw new Error(`Editing ${id}/index.md changed nothing; check the test's edit.`);
    writeFileSync(file, after);
  }

  remove(path: string) {
    rmSync(join(this.dir, path), { recursive: true, force: true });
  }
}

export { serve } from './serve';
