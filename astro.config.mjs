// @ts-check
import { resolve } from 'node:path';
import { defineConfig } from 'astro/config';
import { remarkGallery, remarkImages, rehypeSections } from './src/lib/markdown-plugins.mjs';

// The browser tests (tests/) build the site from their own test content into
// their own folders. Normally these are unset and the real site is built.
const contentDir = resolve(process.env.PORTFOLIO_CONTENT_DIR ?? './src/content');

// https://astro.build/config
export default defineConfig({
  // The address the site will eventually live at. Used to build full URLs.
  site: 'https://arktys.dev',
  outDir: process.env.PORTFOLIO_OUT_DIR ?? './dist',
  cacheDir: process.env.PORTFOLIO_CACHE_DIR ?? './node_modules/.astro',
  markdown: {
    remarkPlugins: [remarkGallery, remarkImages],
    rehypePlugins: [rehypeSections],
  },
  vite: {
    // `@content/...` points at the content folder (src/content, or the tests' own).
    resolve: { alias: { '@content': contentDir } },
  },
});
