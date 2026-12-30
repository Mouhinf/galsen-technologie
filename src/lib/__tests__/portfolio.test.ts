import {
  PORTFOLIO_PROJECTS_SEED,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_HEADLINE_SLUGS,
  getFallbackProjects,
  sortPortfolioProjects,
} from '../portfolio-seed-data';
import { projectSchema } from '../validation';

describe('Portfolio seed data & validation', () => {
  it('contains exactly 10 unique professional projects with unique slugs', () => {
    expect(PORTFOLIO_PROJECTS_SEED).toHaveLength(10);
    const slugs = new Set(PORTFOLIO_PROJECTS_SEED.map((p) => p.slug));
    expect(slugs.size).toBe(10);
  });

  it('respects official project spellings and preserves existing production slugs', () => {
    const titles = PORTFOLIO_PROJECTS_SEED.map((p) => p.title);
    expect(titles).toContain('ALFAYDA VOYAGE');
    expect(titles).toContain('Senegalese Consulting Services');
    expect(titles).not.toContain('Seneg alese Consulting Services');

    const slugs = PORTFOLIO_PROJECTS_SEED.map((p) => p.slug);
    expect(slugs).toContain('site-internet-pour-entreprise-informatique');
    expect(slugs).toContain('site-internet-pour-une-plateforme-multi-services');
  });

  it('keeps short descriptions concise (35–75 words) and categories valid', () => {
    const allowedCategories = new Set<string>(PORTFOLIO_CATEGORIES);
    for (const p of PORTFOLIO_PROJECTS_SEED) {
      expect(allowedCategories.has(p.category)).toBe(true);
      const wordCount = p.description.trim().split(/\s+/).length;
      expect(wordCount).toBeGreaterThanOrEqual(35);
      expect(wordCount).toBeLessThanOrEqual(75);
    }
  });

  it('signals Cheikhany Immo honestly without fake screenshot or live link', () => {
    const cheikhany = PORTFOLIO_PROJECTS_SEED.find((p) => p.slug === 'cheikhany-immo');
    expect(cheikhany).toBeDefined();
    expect(cheikhany?.deploymentStatus).toBe('EN_ATTENTE_DEPLOIEMENT');
    expect(cheikhany?.liveUrl).toBeNull();
    expect(cheikhany?.imageUrl).toBe('');
  });

  it('validates all 10 projects against projectSchema (local paths, Cloudinary URLs, empty pending imageUrl)', () => {
    for (const p of PORTFOLIO_PROJECTS_SEED) {
      const parsed = projectSchema.safeParse({
        title: p.title,
        slug: p.slug,
        category: p.category,
        client: p.client,
        year: p.year,
        description: p.description,
        content: p.content,
        techStack: p.techStack,
        imageUrl: p.imageUrl,
        liveUrl: p.liveUrl,
        published: p.published,
      });
      expect(parsed.success).toBe(true);
    }

    const cloudParsed = projectSchema.safeParse({
      title: 'Test Cloudinary',
      category: 'Technologie',
      description: 'Description valide',
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
      liveUrl: 'https://example.com',
      published: true,
    });
    expect(cloudParsed.success).toBe(true);
  });

  it('orders the 6 headline projects first in exact priority and keeps pending projects last', () => {
    const reversed = [...PORTFOLIO_PROJECTS_SEED].reverse();
    const sorted = sortPortfolioProjects(reversed);

    expect(sorted.slice(0, 6).map((p) => p.slug)).toEqual([
      'sentrados',
      'terra-vision-immo',
      'alfayda-voyage',
      'senegalese-consulting-services',
      'diaz-automobile',
      'slaac-voyages',
    ]);
    expect(PORTFOLIO_HEADLINE_SLUGS).toEqual([
      'sentrados',
      'terra-vision-immo',
      'alfayda-voyage',
      'senegalese-consulting-services',
      'diaz-automobile',
      'slaac-voyages',
    ]);
    expect(sorted[sorted.length - 1].slug).toBe('cheikhany-immo');

    // A future live project created via admin appears right after the 6 pinned projects
    const withNew = sortPortfolioProjects([
      { slug: 'nouveau-projet-client', imageUrl: '/projects/new.webp', liveUrl: 'https://example.com' },
      ...reversed,
    ]);
    expect(withNew.slice(0, 6).map((p) => p.slug)).toEqual(PORTFOLIO_HEADLINE_SLUGS);
    expect(withNew[6].slug).toBe('nouveau-projet-client');
    expect(withNew[withNew.length - 1].slug).toBe('cheikhany-immo');
  });

  it('builds a resilient fallback dataset of 10 ordered projects when DB is unavailable', () => {
    const fallback = getFallbackProjects();
    expect(fallback).toHaveLength(10);
    expect(fallback.slice(0, 6).map((p) => p.slug)).toEqual(PORTFOLIO_HEADLINE_SLUGS);
    expect(fallback[fallback.length - 1].slug).toBe('cheikhany-immo');
    for (const p of fallback) {
      expect(p.createdAt).toBeInstanceOf(Date);
      expect(p.updatedAt).toBeInstanceOf(Date);
      expect(() => JSON.parse(p.techStack)).not.toThrow();
    }
  });
});
