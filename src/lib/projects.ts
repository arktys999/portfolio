import type { CollectionEntry } from 'astro:content';

// Order matters: this is the order Categories appear in, Security first.
export const CATEGORIES = ['security', 'game-dev', 'photography'] as const;
export const STATUSES = ['in-progress', 'shipped'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  security: 'Security',
  'game-dev': 'Game Dev',
  photography: 'Photography',
};

export const STATUS_LABELS: Record<Status, string> = {
  'in-progress': 'In Progress',
  shipped: 'Shipped',
};

type Project = CollectionEntry<'projects'>;

/**
 * Category order first (Security leads), then In Progress before Shipped,
 * then newest first.
 */
export function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) =>
      CATEGORIES.indexOf(a.data.category) - CATEGORIES.indexOf(b.data.category) ||
      STATUSES.indexOf(a.data.status) - STATUSES.indexOf(b.data.status) ||
      b.data.date.getTime() - a.data.date.getTime(),
  );
}
