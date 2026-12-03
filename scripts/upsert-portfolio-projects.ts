/**
 * Script d'importation idempotent des 10 réalisations professionnelles de Galsen Technologie.
 *
 * Règles de sécurité :
 * - Utilise exclusivement des upserts fondés sur les slugs uniques (aucun deleteMany / reset).
 * - Préserve intégralement les IDs et slugs des projets existants en base :
 *     - site-internet-pour-entreprise-informatique (Linguère Digital Innovation)
 *     - site-internet-pour-une-plateforme-multi-services (Assirik Tours)
 * - Mode simulation par défaut avec `--dry-run` (aucune écriture en base).
 * - Sécurité production : refuse toute écriture vers une base distante (ex. Neon) sans `--confirm-remote`.
 *
 * Usage :
 *   npx tsx scripts/upsert-portfolio-projects.ts --dry-run
 *   DATABASE_URL="postgresql://..." npx tsx scripts/upsert-portfolio-projects.ts
 *   npx tsx scripts/upsert-portfolio-projects.ts --confirm-remote   # Après validation propriétaire uniquement
 */

import { PrismaClient } from '@prisma/client';
import { PORTFOLIO_PROJECTS_SEED } from '../src/lib/portfolio-seed-data';

const args = new Set(process.argv.slice(2));
const isDryRun = args.has('--dry-run');
const confirmRemote = args.has('--confirm-remote');

function isLocalDatabaseUrl(url: string | undefined): boolean {
  if (!url) return false;
  return (
    url.includes('localhost') ||
    url.includes('127.0.0.1') ||
    url.includes('::1')
  );
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('❌ DATABASE_URL non défini.');
    process.exit(1);
  }

  const isLocal = isLocalDatabaseUrl(dbUrl);
  if (!isDryRun && !isLocal && !confirmRemote) {
    console.error(
      '🛡️  Sécurité : DATABASE_URL pointe vers une base distante (non-locale).\n' +
        '   Pour prévisualiser sans écrire : npx tsx scripts/upsert-portfolio-projects.ts --dry-run\n' +
        '   Pour appliquer sur la base distante après validation : ajoutez --confirm-remote'
    );
    process.exit(1);
  }

  const prisma = new PrismaClient();
  let created = 0;
  let updated = 0;

  try {
    console.log(
      `📦 Upsert portfolio Galsen Technologie (${PORTFOLIO_PROJECTS_SEED.length} projets) — mode: ${
        isDryRun ? 'DRY-RUN (lecture seule)' : isLocal ? 'LOCAL DB' : 'REMOTE DB (--confirm-remote)'
      }`
    );

    const existingAll = await prisma.project.findMany({
      select: { id: true, slug: true, title: true },
    });
    const bySlug = new Map(existingAll.map((p) => [p.slug, p]));

    for (const item of PORTFOLIO_PROJECTS_SEED) {
      // Check canonical slug first, then alias slugs to prevent duplicates
      let existing = bySlug.get(item.slug);
      if (!existing && item.aliasSlugs) {
        for (const alias of item.aliasSlugs) {
          const match = bySlug.get(alias);
          if (match) {
            existing = match;
            break;
          }
        }
      }

      const payload = {
        title: item.title,
        category: item.category,
        client: item.client,
        year: item.year,
        description: item.description,
        content: item.content,
        techStack: JSON.stringify(item.techStack),
        imageUrl: item.imageUrl,
        liveUrl: item.liveUrl,
        published: item.published,
      };

      if (existing) {
        if (isDryRun) {
          console.log(`  [DRY-RUN UPDATE] ${existing.slug} (id=${existing.id}) -> "${item.title}" [${item.category}]`);
        } else {
          await prisma.project.update({
            where: { id: existing.id },
            data: payload,
          });
          console.log(`  [UPDATED] ${existing.slug} (id=${existing.id}) -> "${item.title}"`);
        }
        updated += 1;
      } else {
        if (isDryRun) {
          console.log(`  [DRY-RUN CREATE] ${item.slug} -> "${item.title}" [${item.category}]`);
        } else {
          const createdRow = await prisma.project.create({
            data: {
              slug: item.slug,
              ...payload,
            },
          });
          bySlug.set(createdRow.slug, { id: createdRow.id, slug: createdRow.slug, title: createdRow.title });
          console.log(`  [CREATED] ${createdRow.slug} (id=${createdRow.id}) -> "${item.title}"`);
        }
        created += 1;
      }
    }

    const finalCount = isDryRun ? existingAll.length + created : await prisma.project.count();
    console.log(
      `\n✅ Terminé : ${created} création(s), ${updated} mise(s) à jour, total projets = ${finalCount}.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('❌ Erreur lors de l’importation portfolio :', err);
  process.exit(1);
});
