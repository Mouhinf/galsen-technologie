import { MetadataRoute } from 'next';
import { getPosts, getProjects, getServices } from '@/lib/data';

export const revalidate = 900;

const BASE = 'https://galsentechnologie.com';

function latestDate(items: { updatedAt: Date }[], fallback: Date): Date {
  if (items.length === 0) return fallback;
  return items.reduce((latest, item) => {
    const d = new Date(item.updatedAt);
    return d > latest ? d : latest;
  }, new Date(items[0].updatedAt));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [services, projects, posts] = await Promise.all([
    getServices(),
    getProjects(),
    getPosts(),
  ]);

  const latestService = latestDate(services, now);
  const latestProject = latestDate(projects, now);
  const latestPost = latestDate(posts, now);

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, priority: 1.0, changeFrequency: 'weekly' },
    { url: `${BASE}/services`, lastModified: latestService, priority: 0.9, changeFrequency: 'weekly' },
    { url: `${BASE}/realisations`, lastModified: latestProject, priority: 0.8, changeFrequency: 'weekly' },
    { url: `${BASE}/formation`, lastModified: now, priority: 0.8, changeFrequency: 'weekly' },
    { url: `${BASE}/blog`, lastModified: latestPost, priority: 0.75, changeFrequency: 'daily' },
    { url: `${BASE}/a-propos`, lastModified: now, priority: 0.6, changeFrequency: 'monthly' },
    { url: `${BASE}/contact`, lastModified: now, priority: 0.7, changeFrequency: 'monthly' },
  ];

  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${BASE}/services/${s.slug}`,
    lastModified: new Date(s.updatedAt),
    priority: 0.85,
    changeFrequency: 'monthly',
  }));

  const projectPages: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${BASE}/realisations/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    priority: 0.7,
    changeFrequency: 'monthly',
  }));

  const postPages: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${BASE}/blog/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    priority: 0.65,
    changeFrequency: 'monthly',
  }));

  return [...staticPages, ...servicePages, ...projectPages, ...postPages];
}
