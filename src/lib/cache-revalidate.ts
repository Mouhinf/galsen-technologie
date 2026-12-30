import { revalidatePath, revalidateTag } from 'next/cache';

export const CACHE_TAGS = {
  projects: 'public-projects',
  services: 'public-services',
  posts: 'public-posts',
  testimonials: 'public-testimonials',
  formations: 'public-formations',
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

export const PUBLIC_REVALIDATE_SECONDS = 900; // 15 minutes

/**
 * Invalide immédiatement le cache ISR et les routes publiques concernées après une
 * modification effectuée depuis le back-office (/admin).
 */
export function revalidatePublicContent(tag: CacheTag, paths: string[] = []): void {
  try {
    revalidateTag(tag);
  } catch {
    // Hors contexte requête Next.js (ex. tests unitaires)
  }

  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Ignorer hors contexte Next.js
    }
  }
}
