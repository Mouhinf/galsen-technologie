import { PORTFOLIO_PROJECTS_SEED, PORTFOLIO_CATEGORIES } from '../portfolio-seed-data';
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
});
