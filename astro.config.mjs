// @ts-check
import { defineConfig } from 'astro/config';
import { remarkGallery, remarkImages, rehypeSections } from './src/lib/markdown-plugins.mjs';

// https://astro.build/config
export default defineConfig({
  // The address the site will eventually live at. Used to build full URLs.
  site: 'https://arktys.dev',
  markdown: {
    remarkPlugins: [remarkGallery, remarkImages],
    rehypePlugins: [rehypeSections],
  },
});
