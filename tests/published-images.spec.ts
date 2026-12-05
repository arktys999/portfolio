// What ends up in the built site: no photo keeps its location or camera data.
import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { MAIN_SITE } from './support/site';

function filesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesIn(join(dir, entry.name)) : [join(dir, entry.name)],
  );
}

/** The chunk names in a WebP file, e.g. VP8, EXIF, XMP. */
function webpChunks(file: Buffer): string[] {
  const chunks: string[] = [];
  for (let at = 12; at + 8 <= file.length; ) {
    const size = file.readUInt32LE(at + 4);
    chunks.push(file.toString('ascii', at, at + 4).trim());
    at += 8 + size + (size % 2);
  }
  return chunks;
}

test('the test photo really does carry a location (so the next test means something)', () => {
  const original = readFileSync(join(import.meta.dirname, 'fixtures/content/projects/test-dusk/assets/one.jpg'));
  expect(original.includes(Buffer.from('Exif\0\0'))).toBe(true);
});

test('published images carry no location or camera metadata', () => {
  const images = filesIn(MAIN_SITE).filter((f) => ['.webp', '.jpg', '.jpeg', '.png'].includes(extname(f)));
  expect(images.length).toBeGreaterThan(0);
  for (const image of images) {
    expect(extname(image), `${image} is an original photo; only optimised copies should be published`).toBe('.webp');
    const chunks = webpChunks(readFileSync(image));
    expect(chunks, `${image} has metadata`).not.toContain('EXIF');
    expect(chunks, `${image} has metadata`).not.toContain('XMP');
  }
});
