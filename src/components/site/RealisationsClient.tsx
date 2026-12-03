'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Filter, Clock, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { optimizeCloudinaryUrl } from '@/lib/cloudinary-url';
import { useTracking } from '@/lib/hooks/useTracking';

interface ProjectData {
  id: string;
  title: string;
  slug: string;
  category: string;
  client: string | null;
  year: string | null;
  description: string;
  techStack: string;
  imageUrl: string;
  liveUrl: string | null;
}

interface RealisationsClientProps {
  projects: ProjectData[];
}

const ALL_FILTER = 'Tous les projets';

const getTech = (p: ProjectData): string[] => {
  try {
    const parsed = JSON.parse(p.techStack);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const normalizeCategory = (cat: string): string => {
  const trimmed = cat.trim();
  if (!trimmed) return 'Autres';
  // Preserve human-authored mixed-case French categories verbatim
  if (trimmed !== trimmed.toUpperCase()) return trimmed;
  return trimmed
    .toLowerCase()
    .replace(/^\p{L}/u, (c) => c.toUpperCase());
};

export default function RealisationsClient({ projects }: RealisationsClientProps) {
  const { trackEvent } = useTracking();
  const [activeFilter, setActiveFilter] = useState(ALL_FILTER);

  const orderedProjects = useMemo(() => {
    return [...projects].sort((a, b) => {
      const aReady = a.liveUrl && a.imageUrl ? 0 : 1;
      const bReady = b.liveUrl && b.imageUrl ? 0 : 1;
      return aReady - bReady;
    });
  }, [projects]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of orderedProjects) {
      const label = normalizeCategory(p.category);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    return counts;
  }, [orderedProjects]);

  const categories = useMemo(
    () => [ALL_FILTER, ...Array.from(categoryCounts.keys())],
    [categoryCounts]
  );

  const filtered = useMemo(
    () =>
      activeFilter === ALL_FILTER
        ? orderedProjects
        : orderedProjects.filter((p) => normalizeCategory(p.category) === activeFilter),
    [orderedProjects, activeFilter]
  );

  return (
    <div className="w-full">
      <section className="pt-28 sm:pt-36 md:pt-40 pb-10 relative">
        <div className="max-w-[1320px] mx-auto px-4">
          <div className="mb-10">
            <div className="section-label mb-5 animate-fade-in-up" style={{ animationDelay: '0s' }}>
              Portfolio
            </div>
            <h1
              className="text-3xl sm:text-5xl md:text-6xl font-display font-bold text-white mb-4 leading-tight animate-fade-in-up"
              style={{ animationDelay: '0.06s' }}
            >
              Nos Réalisations
            </h1>
            <p
              className="text-white/75 font-body max-w-2xl text-base sm:text-lg leading-relaxed animate-fade-in-up"
              style={{ animationDelay: '0.12s' }}
            >
              Plateformes web, sites institutionnels et solutions digitales sur mesure conçues à Dakar pour des entreprises de l&apos;immobilier, du tourisme, de la traduction, de l&apos;automobile et des services B2B.
            </p>
          </div>

          {projects.length > 0 && (
            <div
              className="flex flex-col sm:flex-row sm:items-center gap-3 animate-fade-in-up"
              style={{ animationDelay: '0.18s' }}
            >
              <div
                role="group"
                aria-label="Filtrer les réalisations par secteur"
                className="flex flex-nowrap sm:flex-wrap items-center gap-2.5 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 sm:pb-0"
              >
                <Filter size={14} className="text-white/50 shrink-0 hidden sm:block mr-1" aria-hidden="true" />
                {categories.map((cat) => {
                  const count = cat === ALL_FILTER ? projects.length : categoryCounts.get(cat) || 0;
                  const isSelected = activeFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveFilter(cat)}
                      aria-pressed={isSelected}
                      className={`shrink-0 min-h-[40px] px-4 py-2 rounded-full text-xs font-mono tracking-wider transition-all duration-200 touch-manipulation ${
                        isSelected
                          ? 'bg-[var(--green-l)] text-black font-bold shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                          : 'border border-white/15 bg-white/[0.02] text-white/80 hover:text-white hover:border-white/35 hover:bg-white/[0.05]'
                      }`}
                    >
                      {cat} <span className={isSelected ? 'text-black/75' : 'text-white/55'}>({count})</span>
                    </button>
                  );
                })}
              </div>
              <span className="text-xs font-mono text-white/70 sm:ml-auto shrink-0">
                {filtered.length} projet{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </section>

      <section className="py-8 pb-24">
        <div className="max-w-[1320px] mx-auto px-4">
          {filtered.length > 0 ? (
            <div
              key={activeFilter}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((p, i) => {
                const techs = getTech(p);
                const categoryLabel = normalizeCategory(p.category);
                const hasImage = Boolean(p.imageUrl && p.imageUrl.trim().length > 0);
                const isLive = Boolean(p.liveUrl && p.liveUrl.trim().length > 0);

                return (
                  <article
                    key={p.slug}
                    className="group relative flex flex-col overflow-hidden rounded-2xl glass-card h-full"
                  >
                    {/* Visual Capture (exact 16:10 ratio matching 1440x900 desktop captures) */}
                    <div className="aspect-[16/10] relative overflow-hidden bg-[#070B09] border-b border-white/[0.06] shrink-0">
                      <Link
                        href={`/realisations/${p.slug}`}
                        onClick={() => trackEvent('click', { label: p.title, href: `/realisations/${p.slug}` })}
                        className="block w-full h-full focus-visible:outline-2 focus-visible:outline-[var(--green-l)]"
                      >
                        {hasImage ? (
                          <>
                            <img
                              src={optimizeCloudinaryUrl(p.imageUrl, { width: 720, height: 450 })}
                              alt={`Capture d'écran du site ${p.title} (${categoryLabel}) réalisé par Galsen Technologie`}
                              width={720}
                              height={450}
                              loading={i < 3 ? 'eager' : 'lazy'}
                              fetchPriority={i === 0 ? 'high' : undefined}
                              decoding="async"
                              className="object-cover object-top w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <div
                              className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent pointer-events-none"
                              aria-hidden="true"
                            />
                          </>
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#0B120E] via-[#070A08] to-black">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-[var(--gold)]/15 text-[var(--gold-l)] border border-[var(--gold)]/35 mb-3">
                              <Clock size={12} aria-hidden="true" />
                              Déploiement en attente
                            </span>
                            <p className="text-sm font-heading font-semibold text-white/90">
                              {p.title}
                            </p>
                            <p className="text-xs text-white/65 mt-1 max-w-[260px]">
                              Domaine en attente de mise en ligne — capture authentique ajoutée dès déploiement.
                            </p>
                          </div>
                        )}
                      </Link>

                      <div className="absolute top-3 left-3 z-10 pointer-events-none">
                        <span className="inline-block text-[10px] font-mono tracking-wider uppercase bg-black/85 text-[var(--green-l)] border border-[var(--green-l)]/40 px-2.5 py-1 rounded-full backdrop-blur-sm">
                          {categoryLabel}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <div className="mb-3">
                        <h2 className="text-xl font-heading font-bold text-white group-hover:text-[var(--green-l)] transition-colors leading-snug">
                          <Link
                            href={`/realisations/${p.slug}`}
                            onClick={() => trackEvent('click', { label: p.title, href: `/realisations/${p.slug}` })}
                            className="focus-visible:outline-2 focus-visible:outline-[var(--green-l)] rounded"
                          >
                            {p.title}
                          </Link>
                        </h2>
                        {(p.client || p.year) && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-white/65 mt-1.5">
                            {p.client && (
                              <span className="inline-flex items-center gap-1">
                                <Briefcase size={11} aria-hidden="true" />
                                {p.client}
                              </span>
                            )}
                            {p.year && <span>{p.year}</span>}
                          </div>
                        )}
                      </div>

                      <p className="text-sm text-white/80 font-body leading-relaxed mb-4">
                        {p.description}
                      </p>

                      {techs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-5" aria-label="Technologies vérifiées">
                          {techs.slice(0, 5).map((t) => (
                            <span
                              key={t}
                              className="text-[11px] font-mono text-white/80 bg-white/[0.04] border border-white/10 px-2.5 py-0.5 rounded"
                            >
                              {t}
                            </span>
                          ))}
                          {techs.length > 5 && (
                            <span className="text-[11px] font-mono text-white/65 bg-white/[0.03] border border-white/10 px-2 py-0.5 rounded">
                              +{techs.length - 5}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Action Footer */}
                      <div className="mt-auto pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                        <Link
                          href={`/realisations/${p.slug}`}
                          onClick={() => trackEvent('click', { label: p.title, href: `/realisations/${p.slug}` })}
                          className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[var(--green-l)] hover:text-white font-semibold min-h-[36px] py-1.5 transition-colors"
                        >
                          <span>Découvrir le projet</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>

                        {isLive && p.liveUrl ? (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-mono text-white/80 hover:text-[var(--blue)] border border-white/15 hover:border-[var(--blue)]/50 px-3 py-1.5 min-h-[36px] rounded-lg transition-colors"
                          >
                            <span>Visiter le site</span>
                            <ExternalLink size={12} aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[var(--gold-l)] bg-[var(--gold)]/10 border border-[var(--gold)]/30 px-2.5 py-1 rounded-lg">
                            <Clock size={11} aria-hidden="true" />
                            Mise en ligne en cours
                          </span>
                        )}
                      </div>
                    </div>

                    <div
                      className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-[var(--green-l)] via-[var(--gold)] to-[var(--green-l)] scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left pointer-events-none"
                      aria-hidden="true"
                    />
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 glass-card p-8">
              <p className="text-white/80 font-mono text-sm">
                Aucun projet publié dans cette catégorie pour le moment.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
