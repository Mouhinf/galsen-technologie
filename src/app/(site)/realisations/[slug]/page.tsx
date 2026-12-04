import React from 'react';
import fs from 'fs';
import path from 'path';
import { ArrowLeft, ExternalLink, Calendar, User, ArrowRight, Clock, Monitor, Smartphone, Layers } from 'lucide-react';
import Link from 'next/link';
import TechGrid from '@/components/ui/TechGrid';
import Navbar from '@/components/site/Navbar';
import Footer from '@/components/site/Footer';
import ProjectContactForm from './ProjectContactForm';
import prisma from '@/lib/prisma';
import { notFound, permanentRedirect } from 'next/navigation';
import { serverSanitizeHtml } from '@/lib/server-sanitize';
import { optimizeCloudinaryUrl } from '@/lib/cloudinary-url';
import {
  PORTFOLIO_MEDIA_FOLDERS,
  PORTFOLIO_SLUG_ALIASES,
  sortPortfolioProjects,
} from '@/lib/portfolio-seed-data';

export const dynamic = 'force-dynamic';

interface GalleryItem {
  src: string;
  label: string;
  alt: string;
  width: number;
  height: number;
  kind: 'feature' | 'mobile' | 'full';
}

function getSupplementaryGallery(slug: string, title: string, imageUrl: string): GalleryItem[] {
  const folderFromSlug = PORTFOLIO_MEDIA_FOLDERS[slug];
  const folderFromImage = imageUrl.startsWith('/projects/')
    ? imageUrl.split('/')[2]
    : undefined;
  const folder = folderFromSlug || folderFromImage;
  if (!folder) return [];

  const baseDir = path.join(process.cwd(), 'public', 'projects', folder);
  if (!fs.existsSync(baseDir)) return [];

  const items: GalleryItem[] = [];
  if (fs.existsSync(path.join(baseDir, 'feature.webp'))) {
    items.push({
      src: `/projects/${folder}/feature.webp`,
      label: 'Vue fonctionnelle / page interne',
      alt: `Page fonctionnelle de ${title} réalisée par Galsen Technologie`,
      width: 1440,
      height: 900,
      kind: 'feature',
    });
  }
  if (fs.existsSync(path.join(baseDir, 'mobile.webp'))) {
    items.push({
      src: `/projects/${folder}/mobile.webp`,
      label: 'Version mobile (390 × 844)',
      alt: `Version mobile responsive du site ${title} réalisée par Galsen Technologie`,
      width: 780,
      height: 1688,
      kind: 'mobile',
    });
  }
  if (fs.existsSync(path.join(baseDir, 'full-page.webp'))) {
    items.push({
      src: `/projects/${folder}/full-page.webp`,
      label: "Aperçu complet de la page d'accueil",
      alt: `Aperçu complet de la page d'accueil de ${title}`,
      width: 1280,
      height: 4200,
      kind: 'full',
    });
  }
  return items;
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const canonicalSlug = PORTFOLIO_SLUG_ALIASES[params.slug] || params.slug;
  const project = await prisma.project.findUnique({ where: { slug: canonicalSlug } });
  if (!project || !project.published) {
    return { title: 'Projet non trouvé' };
  }

  const canonicalUrl = `https://galsentechnologie.com/realisations/${project.slug}`;
  const ogImages =
    project.imageUrl && project.imageUrl.trim().length > 0
      ? [{ url: project.imageUrl, width: 1440, height: 900, alt: `${project.title} — ${project.category}` }]
      : undefined;

  return {
    title: `${project.title} — Réalisation ${project.category} | Galsen Technologie`,
    description: project.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${project.title} | Réalisation Galsen Technologie`,
      description: project.description,
      url: canonicalUrl,
      type: 'article',
      ...(ogImages ? { images: ogImages } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: { params: { slug: string } }) {
  const aliasTarget = PORTFOLIO_SLUG_ALIASES[params.slug];
  if (aliasTarget && aliasTarget !== params.slug) {
    permanentRedirect(`/realisations/${aliasTarget}`);
  }

  const project = await prisma.project.findUnique({ where: { slug: params.slug } });

  if (!project || !project.published) {
    notFound();
  }

  const techStack = (() => {
    try {
      const parsed = JSON.parse(project.techStack);
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  })();

  const safeContent = serverSanitizeHtml(project.content);
  const hasImage = Boolean(project.imageUrl && project.imageUrl.trim().length > 0);
  const isLive = Boolean(project.liveUrl && project.liveUrl.trim().length > 0);
  const gallery = hasImage ? getSupplementaryGallery(project.slug, project.title, project.imageUrl) : [];

  const relatedProjectsRaw = await prisma.project.findMany({
    where: { published: true, category: project.category, slug: { not: project.slug } },
    orderBy: { createdAt: 'desc' },
  });
  const relatedProjects = sortPortfolioProjects(relatedProjectsRaw).slice(0, 3);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: 'https://galsentechnologie.com' },
      { '@type': 'ListItem', position: 2, name: 'Réalisations', item: 'https://galsentechnologie.com/realisations' },
      {
        '@type': 'ListItem',
        position: 3,
        name: project.title,
        item: `https://galsentechnologie.com/realisations/${project.slug}`,
      },
    ],
  };

  return (
    <main id="main-content" className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <TechGrid />
      <Navbar />

      <section className="pt-28 sm:pt-32 pb-12 sm:pb-16 relative">
        {hasImage && (
          <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <img
              src={optimizeCloudinaryUrl(project.imageUrl, { width: 1200, height: 600 })}
              alt=""
              width={1200}
              height={600}
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-top opacity-15"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black via-black/85 to-black" />
          </div>
        )}

        <div className="max-w-[1080px] mx-auto px-4 relative z-10">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-mono text-white/65 mb-6">
            <Link href="/" className="hover:text-white transition-colors">
              Accueil
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/realisations" className="hover:text-white transition-colors">
              Réalisations
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/90" aria-current="page">
              {project.title}
            </span>
          </nav>

          <Link
            href="/realisations"
            className="inline-flex items-center gap-2 text-white/70 hover:text-[var(--green-l)] text-xs sm:text-sm font-mono mb-6 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Retour aux réalisations
          </Link>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-6 leading-tight">
            {project.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-white/80 text-sm">
            <span className="text-xs font-mono bg-[var(--green-l)]/15 text-[var(--green-l)] border border-[var(--green-l)]/35 px-3.5 py-1 rounded-full">
              {project.category}
            </span>
            {project.client && (
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <User size={14} aria-hidden="true" /> {project.client}
              </span>
            )}
            {project.year && (
              <span className="inline-flex items-center gap-1.5 text-white/80">
                <Calendar size={14} aria-hidden="true" /> {project.year}
              </span>
            )}
            {isLive && project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider bg-[var(--blue)]/15 text-[#7DD3FC] border border-[var(--blue)]/40 hover:bg-[var(--blue)]/25 px-3.5 py-1.5 rounded-lg transition-colors"
              >
                <ExternalLink size={14} aria-hidden="true" /> Visiter le site officiel
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono bg-[var(--gold)]/15 text-[var(--gold-l)] border border-[var(--gold)]/35 px-3 py-1 rounded-full">
                <Clock size={13} aria-hidden="true" /> Déploiement public en attente
              </span>
            )}
          </div>

          <p className="text-white/80 text-base sm:text-lg md:text-xl max-w-3xl leading-relaxed mt-7">
            {project.description}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-16">
        <div className="max-w-[1080px] mx-auto px-4 grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-12">
          <div className="lg:col-span-3 space-y-10">
            {/* Capture principale (16:10 pour respecter exactement le ratio 1440x900) */}
            {hasImage ? (
              <figure className="rounded-2xl overflow-hidden glass-card">
                <div className="relative aspect-[16/10] bg-[#070B09]">
                  <img
                    src={optimizeCloudinaryUrl(project.imageUrl, { width: 1200, height: 750 })}
                    alt={`Capture d'écran principale du site ${project.title} (${project.category}) réalisé par Galsen Technologie`}
                    width={1200}
                    height={750}
                    fetchPriority="high"
                    decoding="async"
                    className="object-cover object-top w-full h-full"
                  />
                </div>
                <figcaption className="px-4 py-3 text-xs font-mono text-white/65 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <Monitor size={13} aria-hidden="true" />
                    Capture desktop authentique — {project.title}
                  </span>
                  {isLive && project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--green-l)] hover:underline inline-flex items-center gap-1 shrink-0"
                    >
                      Ouvrir <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  )}
                </figcaption>
              </figure>
            ) : (
              <div className="rounded-2xl glass-card p-6 sm:p-8 border border-[var(--gold)]/30 bg-[var(--gold)]/[0.04]">
                <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--gold-l)] mb-3">
                  <Clock size={14} aria-hidden="true" />
                  Statut vérifié — En attente de mise en ligne
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  Le domaine associé affiche actuellement la page d&apos;attente de son hébergeur (LWS). Aucune capture factice n&apos;est utilisée : les captures desktop, mobile et fonctionnelles seront ajoutées dès le déploiement public effectif.
                </p>
              </div>
            )}

            {/* Technologies vérifiées */}
            {techStack.length > 0 && (
              <div>
                <h2 className="text-2xl font-heading font-bold text-white mb-4">
                  Technologies vérifiées
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {techStack.map((tech: string) => (
                    <span
                      key={tech}
                      className="text-xs font-mono bg-white/[0.05] text-white/85 border border-white/15 px-3.5 py-2 rounded-lg"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Contexte, Objectifs, Solution développée, Fonctionnalités principales */}
            {safeContent && (
              <div className="prose prose-invert prose-green max-w-none prose-headings:font-heading prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4 prose-p:text-white/80 prose-li:text-white/80">
                <div dangerouslySetInnerHTML={{ __html: safeContent }} />
              </div>
            )}

            {/* Galerie complémentaire authentique si disponible */}
            {gallery.length > 0 && (
              <div className="space-y-6 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <Layers size={18} className="text-[var(--green-l)]" aria-hidden="true" />
                  <h2 className="text-2xl font-heading font-bold text-white">
                    Galerie complémentaire
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {gallery
                    .filter((item) => item.kind !== 'full')
                    .map((item) => (
                      <figure key={item.src} className="rounded-xl overflow-hidden glass-card flex flex-col">
                        <div
                          className={`relative bg-[#070B09] overflow-hidden ${
                            item.kind === 'mobile' ? 'aspect-[16/10] flex items-center justify-center p-3' : 'aspect-[16/10]'
                          }`}
                        >
                          <img
                            src={item.src}
                            alt={item.alt}
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            decoding="async"
                            className={
                              item.kind === 'mobile'
                                ? 'h-full w-auto max-w-full object-contain rounded-lg border border-white/10 shadow-lg'
                                : 'object-cover object-top w-full h-full'
                            }
                          />
                        </div>
                        <figcaption className="px-4 py-2.5 text-xs font-mono text-white/70 border-t border-white/[0.06] flex items-center gap-2">
                          {item.kind === 'mobile' ? (
                            <Smartphone size={13} aria-hidden="true" />
                          ) : (
                            <Monitor size={13} aria-hidden="true" />
                          )}
                          <span>{item.label}</span>
                        </figcaption>
                      </figure>
                    ))}
                </div>

                {gallery
                  .filter((item) => item.kind === 'full')
                  .map((item) => (
                    <figure key={item.src} className="rounded-xl overflow-hidden glass-card">
                      <div
                        tabIndex={0}
                        role="region"
                        aria-label={`Aperçu complet défilable de ${project.title}`}
                        className="max-h-[420px] overflow-y-auto bg-[#070B09] focus-visible:outline-2 focus-visible:outline-[var(--green-l)]"
                      >
                        <img
                          src={item.src}
                          alt={item.alt}
                          width={item.width}
                          height={item.height}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto block"
                        />
                      </div>
                      <figcaption className="px-4 py-2.5 text-xs font-mono text-white/70 border-t border-white/[0.06]">
                        {item.label} (faites défiler l&apos;aperçu verticalement)
                      </figcaption>
                    </figure>
                  ))}
              </div>
            )}

            {/* Bas de fiche : lien officiel + retour portfolio */}
            <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/realisations"
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/75 hover:text-[var(--green-l)] transition-colors min-h-[44px]"
              >
                <ArrowLeft size={14} aria-hidden="true" /> Retour aux réalisations
              </Link>
              {isLive && project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs py-2.5 px-5 inline-flex items-center gap-2"
                >
                  <span>Visiter {project.title}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <ProjectContactForm projectTitle={project.title} projectCategory={project.category} />
          </div>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="py-16 sm:py-20 border-t border-white/10">
          <div className="max-w-[1080px] mx-auto px-4">
            <h2 className="text-2xl font-heading font-bold text-white mb-2">Projets similaires</h2>
            <p className="text-white/70 text-sm mb-8">
              Découvrez d&apos;autres réalisations dans le secteur{' '}
              <strong className="text-white/90">{project.category}</strong>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((p) => {
                const relHasImg = Boolean(p.imageUrl && p.imageUrl.trim().length > 0);
                return (
                  <Link
                    key={p.id}
                    href={`/realisations/${p.slug}`}
                    className="group glass-card overflow-hidden rounded-xl transition-all hover:border-white/20 flex flex-col"
                  >
                    <div className="aspect-[16/10] relative overflow-hidden bg-[#070B09]">
                      {relHasImg ? (
                        <img
                          src={optimizeCloudinaryUrl(p.imageUrl, { width: 600, height: 375 })}
                          alt={`Capture du projet ${p.title}`}
                          width={600}
                          height={375}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center px-4 text-center text-xs font-mono text-[var(--gold-l)]">
                          Déploiement en attente
                        </div>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="text-[10px] font-mono tracking-wider uppercase text-[var(--green-l)] mb-2">
                        {p.category}
                      </div>
                      <h3 className="text-base font-heading font-bold text-white group-hover:text-[var(--green-l)] transition-colors line-clamp-2">
                        {p.title}
                      </h3>
                      <div className="flex items-center gap-1 mt-auto pt-3 text-xs text-[var(--green-l)] font-mono">
                        Découvrir le projet <ArrowRight size={12} aria-hidden="true" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
