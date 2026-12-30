import { unstable_cache } from 'next/cache';
import type { Formation, Post, Project, Service, Testimonial } from '@prisma/client';
import prisma from './prisma';
import {
  getFallbackProjects,
  sortPortfolioProjects,
} from './portfolio-seed-data';
import { CACHE_TAGS, PUBLIC_REVALIDATE_SECONDS } from './cache-revalidate';

type SerializedDates<T> = Omit<T, 'createdAt' | 'updatedAt'> & {
  createdAt: Date | string;
  updatedAt: Date | string;
};

function rehydrateTimestamps<T extends { createdAt: Date; updatedAt: Date }>(
  row: SerializedDates<T>
): T {
  return {
    ...row,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  } as T;
}

function rehydrateList<T extends { createdAt: Date; updatedAt: Date }>(
  rows: SerializedDates<T>[]
): T[] {
  return rows.map(rehydrateTimestamps);
}

// Note : Les fonctions mises en cache via unstable_cache laissent volontairement
// remonter les erreurs DB afin que Next.js ne mette JAMAIS en cache un état d'erreur
// ou un fallback. Le repli de sécurité s'applique uniquement autour de l'appel.

const getCachedServices = unstable_cache(
  async () => {
    return prisma.service.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });
  },
  ['data:services:active'],
  { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CACHE_TAGS.services] }
);

const getCachedProjects = unstable_cache(
  async () => {
    const projects = await prisma.project.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
    return sortPortfolioProjects(projects);
  },
  ['data:projects:published'],
  { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CACHE_TAGS.projects] }
);

const getCachedPosts = unstable_cache(
  async () => {
    return prisma.post.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  },
  ['data:posts:published'],
  { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CACHE_TAGS.posts] }
);

const getCachedTestimonials = unstable_cache(
  async () => {
    return prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
  },
  ['data:testimonials:published'],
  { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CACHE_TAGS.testimonials] }
);

const getCachedFormations = unstable_cache(
  async () => {
    return prisma.formation.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    });
  },
  ['data:formations:active'],
  { revalidate: PUBLIC_REVALIDATE_SECONDS, tags: [CACHE_TAGS.formations] }
);

export async function getServices(): Promise<Service[]> {
  try {
    const rows = await getCachedServices();
    return rehydrateList<Service>(rows);
  } catch {
    return [];
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const services = await getServices();
  const cachedMatch = services.find((s) => s.slug === slug);
  if (cachedMatch) return cachedMatch;

  try {
    return await prisma.service.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

export async function getRelatedServices(excludeSlug: string, limit = 3): Promise<Service[]> {
  const services = await getServices();
  return services.filter((s) => s.slug !== excludeSlug).slice(0, limit);
}

export async function getProjects(): Promise<Project[]> {
  try {
    const rows = await getCachedProjects();
    if (rows.length > 0) {
      return sortPortfolioProjects(rehydrateList<Project>(rows));
    }
    return [];
  } catch {
    return getFallbackProjects() as Project[];
  }
}

export async function getFeaturedProjects(limit = 3): Promise<Project[]> {
  const projects = await getProjects();
  return projects.slice(0, limit);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProjects(
  category: string,
  excludeSlug: string,
  limit = 3
): Promise<Project[]> {
  const projects = await getProjects();
  return projects
    .filter((p) => p.category === category && p.slug !== excludeSlug)
    .slice(0, limit);
}

export async function getPosts(): Promise<Post[]> {
  try {
    const rows = await getCachedPosts();
    return rehydrateList<Post>(rows);
  } catch {
    return [];
  }
}

export async function getLatestPosts(limit = 3): Promise<Post[]> {
  const posts = await getPosts();
  return posts.slice(0, limit);
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const posts = await getPosts();
  const cachedMatch = posts.find((p) => p.slug === slug);
  if (cachedMatch) return cachedMatch;

  try {
    return await prisma.post.findUnique({ where: { slug } });
  } catch {
    return null;
  }
}

export async function getRelatedPosts(
  category: string,
  excludeSlug: string,
  limit = 3
): Promise<Post[]> {
  const posts = await getPosts();
  return posts
    .filter((p) => p.category === category && p.slug !== excludeSlug)
    .slice(0, limit);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  try {
    const rows = await getCachedTestimonials();
    return rehydrateList<Testimonial>(rows);
  } catch {
    return [];
  }
}

export async function getFormations(): Promise<Formation[]> {
  try {
    const rows = await getCachedFormations();
    return rehydrateList<Formation>(rows);
  } catch {
    return [];
  }
}
