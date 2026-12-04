// Small plugins that shape how Project write-ups are turned into HTML.
// They run on every Markdown file when the site is built.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { parse as parseYaml } from 'yaml';

/** Visit every node in a tree, depth first. */
function walk(node, fn, parent = null) {
  fn(node, parent);
  if (node.children) for (const child of [...node.children]) walk(child, fn, node);
}

/** A Markdown-tree node that becomes the HTML element `tag`. */
function el(tag, properties, children = []) {
  return { type: 'paragraph', data: { hName: tag, hProperties: properties }, children };
}

const text = (value) => ({ type: 'text', value });

/** An image Astro will optimise; `options` go to Astro's image service. */
function photo(src, alt, options) {
  return { type: 'image', url: src, alt, title: null, data: { hProperties: options } };
}

const GALLERY_FIELDS = ['src', 'alt', 'caption'];
const GALLERY_EXAMPLE = `\`\`\`gallery
- src: ./assets/photo.jpg
  alt: What the photo shows
  caption: Optional caption
\`\`\``;

/**
 * The line in the file where the nth `gallery` block starts. (The plugin only
 * sees the Markdown after the frontmatter, so its own line numbers are off.)
 */
function galleryFenceLine(filePath, n) {
  if (!filePath || !existsSync(filePath)) return undefined;
  let seen = 0;
  const lines = readFileSync(filePath, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*(`{3,}|~{3,})\s*gallery\s*$/.test(lines[i]) && ++seen === n) return i + 1;
  }
  return undefined;
}

/** Checks a `gallery` block and returns its photos, or throws a clear error. */
function readGallery(code, filePath, firstLine) {
  const where = filePath ?? 'a Markdown file';
  const fail = (problem) => {
    throw new Error(`The gallery in ${where} ${problem}`);
  };

  let photos;
  try {
    photos = parseYaml(code);
  } catch (error) {
    const blockLine = error.linePos?.[0]?.line;
    const line = blockLine && firstLine ? ` (line ${firstLine + blockLine})` : '';
    fail(
      `couldn't be read${line}. If some text contains a colon (:), wrap that text in quotes, ` +
        `like: caption: "Mt. Hood: last light". A gallery should look like this:\n${GALLERY_EXAMPLE}`,
    );
  }
  if (!Array.isArray(photos) || photos.length === 0) {
    fail(`should be a list of photos, each starting with "- src:". Like this:\n${GALLERY_EXAMPLE}`);
  }

  return photos.map((item, i) => {
    const name = `photo ${i + 1}${typeof item?.src === 'string' ? ` ("${item.src}")` : ''}`;
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      fail(`has something that isn't a photo at position ${i + 1}. Each photo needs "src:" and "alt:" lines.`);
    }
    const unknown = Object.keys(item).filter((key) => !GALLERY_FIELDS.includes(key));
    if (unknown.length) {
      fail(`has an unknown field "${unknown[0]}" on ${name}. A photo can only have: ${GALLERY_FIELDS.join(', ')}.`);
    }
    if (typeof item.src !== 'string' || !item.src.trim()) {
      fail(`is missing "src:" on ${name}. Point it at a file, like: src: ./assets/photo.jpg`);
    }
    if (!item.src.startsWith('./')) {
      fail(`has ${name} outside the Project's folder. Put the photo in this Project's assets/ folder and write: src: ./assets/<file>`);
    }
    if (filePath && !existsSync(resolve(dirname(filePath), item.src))) {
      fail(`points ${name} at a file that doesn't exist. Check the file name and that it's in this Project's assets/ folder.`);
    }
    if (typeof item.alt !== 'string' || !item.alt.trim()) {
      fail(`has no alt text on ${name}. Add a line under it like: alt: what the photo shows`);
    }
    if (item.caption != null && (typeof item.caption !== 'string' || !item.caption.trim())) {
      fail(`has an empty or invalid caption on ${name}. Write some text after "caption:", or remove the line.`);
    }
    return { src: item.src, alt: item.alt.trim(), caption: item.caption?.trim() };
  });
}

/**
 * Galleries: a fenced code block with the language `gallery`, holding a list
 * of photos (src, alt, optional caption), becomes a grid of photos at that
 * spot. Each photo also gets a full-screen view, which works on its own
 * without JavaScript; with JavaScript, src/scripts/gallery.ts shows the same
 * photos in a lightbox instead.
 */
export function remarkGallery() {
  return async (tree, file) => {
    const blocks = [];
    walk(tree, (node, parent) => {
      if (node.type === 'code' && node.lang === 'gallery') blocks.push({ node, parent });
    });

    for (const [index, { node, parent }] of blocks.entries()) {
      const galleryNumber = index + 1;
      const photos = readGallery(node.value, file.path, galleryFenceLine(file.path, galleryNumber));
      // Never ask for a copy wider than the photo itself, or the page would
      // claim a size the file doesn't have.
      for (const p of photos) p.width = file.path && (await photoWidth(resolve(dirname(file.path), p.src)));
      const upTo = (max, p) => Math.min(max, p.width || max);
      const sizes = (p, ...maxes) => [...new Set(maxes.map((max) => upTo(max, p)))];
      const id = (kind, i) => `gallery-${galleryNumber}-${kind}-${i + 1}`;
      const wrap = (i) => (i + photos.length) % photos.length;

      const grid = el(
        'ul',
        { className: ['gallery-grid'] },
        photos.map((p, i) =>
          el('li', { className: ['gallery-item'], id: id('item', i) }, [
            el('a', { className: ['gallery-link'], href: `#${id('photo', i)}` }, [
              photo(p.src, p.alt, {
                className: ['gallery-thumb'],
                width: upTo(800, p),
                widths: sizes(p, 400, 800),
                sizes: '(min-width: 56rem) 15rem, (min-width: 36rem) 50vw, 100vw',
                loading: 'lazy',
                decoding: 'async',
              }),
            ]),
            ...(p.caption ? [el('p', { className: ['gallery-caption'] }, [text(p.caption)])] : []),
          ]),
        ),
      );

      // Full-screen views: hidden until their #id is in the URL (no-JS),
      // and the source of the large photo for the lightbox (with JS).
      const views = photos.map((p, i) =>
        el('div', { className: ['gallery-view'], id: id('photo', i) }, [
          el('a', { className: ['gallery-view-backdrop'], href: `#${id('item', i)}`, tabIndex: -1, ariaHidden: 'true' }),
          el('figure', { className: ['gallery-view-figure'] }, [
            photo(p.src, p.alt, {
              className: ['gallery-full'],
              width: upTo(2400, p),
              widths: sizes(p, 1200, 2400),
              sizes: '100vw',
              loading: 'lazy',
              decoding: 'async',
            }),
            ...(p.caption ? [el('figcaption', {}, [text(p.caption)])] : []),
          ]),
          el('p', { className: ['gallery-view-controls'] }, [
            el('a', { href: `#${id('photo', wrap(i - 1))}`, ariaLabel: 'Previous photo' }, [text('‹ prev')]),
            el('span', { className: ['gallery-view-counter'] }, [text(`${i + 1} / ${photos.length}`)]),
            el('a', { href: `#${id('photo', wrap(i + 1))}`, ariaLabel: 'Next photo' }, [text('next ›')]),
            el('a', { href: `#${id('item', i)}`, ariaLabel: 'Close' }, [text('× close')]),
          ]),
        ]),
      );

      const gallery = el('div', { className: ['gallery'] }, [grid, ...views]);
      parent.children.splice(parent.children.indexOf(node), 1, gallery);
    }
  };
}

/** A photo's width as shown (after any rotation stored in the file). */
async function photoWidth(path) {
  try {
    const meta = await sharp(path).metadata();
    return meta.autoOrient?.width ?? meta.width;
  } catch {
    return undefined; // Astro reports unreadable images itself
  }
}

/**
 * Images in Markdown:
 *  - every image must have alt text: ![what it shows](./assets/file.png)
 *  - an optional caption goes in quotes: ![alt](./assets/file.png "Caption")
 *    and is shown beneath the image.
 */
export function remarkImages() {
  return (tree, file) => {
    walk(tree, (node) => {
      if (node.type === 'image' && !node.alt?.trim()) {
        throw new Error(
          `The image "${node.url}" in ${file.path ?? 'a Markdown file'} has no alt text. ` +
            `Describe it like this: ![what the image shows](${node.url})`,
        );
      }

      // A paragraph holding just one captioned image becomes <figure>.
      if (node.type !== 'paragraph') return;
      const meaningful = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
      const [image] = meaningful;
      if (meaningful.length !== 1 || image.type !== 'image' || !image.title) return;

      const caption = image.title;
      image.title = null;
      node.data = { hName: 'figure' };
      node.children = [
        image,
        { type: 'paragraph', data: { hName: 'figcaption' }, children: [{ type: 'text', value: caption }] },
      ];
    });
  };
}

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

/**
 * Wraps each `##` heading and everything under it in a <section>, so each
 * part of a write-up can be styled. A section headed "Reflection" gets the
 * `reflection` class and is highlighted.
 */
export function rehypeSections() {
  return (tree) => {
    const children = [];
    let current = null;
    for (const node of tree.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const isReflection = textOf(node).trim().toLowerCase() === 'reflection';
        current = {
          type: 'element',
          tagName: 'section',
          properties: { className: isReflection ? ['write-up-section', 'reflection'] : ['write-up-section'] },
          children: [node],
        };
        children.push(current);
      } else if (current) {
        current.children.push(node);
      } else {
        children.push(node);
      }
    }
    tree.children = children;
  };
}
