import type { CollectionEntry } from 'astro:content';

// Order matters: this is the order Categories appear in, Security first.
export const CATEGORIES = ['security', 'game-dev', 'photography'] as const;
export const STATUSES = ['in-progress', 'completed'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  security: 'Security',
  'game-dev': 'Game Dev',
  photography: 'Photography',
};

export const STATUS_LABELS: Record<Status, string> = {
  'in-progress': 'In Progress',
  completed: 'Completed',
};

type Project = CollectionEntry<'projects'>;

/**
 * Fails the build if a Completed Project has no `## Reflection` section.
 * (The Reflection teaser is checked by the schema in content.config.ts.)
 */
export function assertProjectComplete(project: Project): void {
  if (project.data.status !== 'completed') return;
  if (!/^##\s+Reflection\s*$/im.test(project.body ?? '')) {
    throw new Error(
      `"${project.id}" is Completed but has no "## Reflection" section. ` +
        'Add one, or set its status to in-progress.',
    );
  }
}

/**
 * The Featured Projects, in slot order (1, 2, 3). Fails the build if two
 * Projects claim the same slot, naming both.
 */
export function getFeatured(projects: Project[]): Project[] {
  const featured = projects.filter((p) => p.data.featured !== undefined);
  const bySlot = new Map<number, Project>();
  for (const project of featured) {
    const slot = project.data.featured!;
    const existing = bySlot.get(slot);
    if (existing) {
      throw new Error(
        `Featured slot ${slot} is claimed by both "${existing.id}" and "${project.id}". ` +
          'Give each Featured Project a different slot (1, 2 or 3).',
      );
    }
    bySlot.set(slot, project);
  }
  return featured.sort((a, b) => a.data.featured! - b.data.featured!);
}

/**
 * Category order first (Security leads), then In Progress before Completed,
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
