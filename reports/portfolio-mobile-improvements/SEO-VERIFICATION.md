# Vérification SEO Technique (Périmètre Portfolio) — Galsen Technologie

- **Date :** 2026-12-03
- **Périmètre :** `/realisations`, `/realisations/[slug]` (10 pages), `/sitemap.xml`, redirections d'alias, maillage interne. Aucune refonte SEO globale lancée hors périmètre.

---

## 1. Page Liste `/realisations`

- **`<title>` :** `Nos Réalisations — Portfolio Web & Digital à Dakar | Galsen Technologie` *(correction du double suffixe `| Galsen Technologie | Galsen Technologie` présent avant intervention)*
- **Canonical :** `https://galsentechnologie.com/realisations`
- **H1 unique :** `Nos Réalisations`
- **Landmark `<main id="main-content">` :** unique (`1` au lieu de `2` avant intervention)
- **Images :** 9 captures WebP authentiques dotées d'attributs `alt` descriptifs mentionnant le nom du projet, le secteur et Galsen Technologie + `width`/`height` explicites + `loading="lazy"` sous la ligne de flottaison (`i >= 3`).

---

## 2. Vérification des 10 Pages Individuelles `/realisations/[slug]`

| # | URL canonique vérifiée | HTTP | `<title>` spécifique | Canonical exact | Breadcrumb HTML + JSON-LD `BreadcrumbList` | Dans `/sitemap.xml` |
| :-: | :--- | :-: | :---: | :---: | :---: | :---: |
| 01 | `/realisations/sentrados` | 200 | Oui | Oui | Oui | Oui |
| 02 | `/realisations/terra-vision-immo` | 200 | Oui | Oui | Oui | Oui |
| 03 | `/realisations/alfayda-voyage` | 200 | Oui | Oui | Oui | Oui |
| 04 | `/realisations/senegalese-consulting-services` | 200 | Oui | Oui | Oui | Oui |
| 05 | `/realisations/slaac-voyages` | 200 | Oui | Oui | Oui | Oui |
| 06 | `/realisations/diaz-automobile` | 200 | Oui | Oui | Oui | Oui |
| 07 | `/realisations/assirik-tours-nettoiement` | 200 | Oui | Oui | Oui | Oui |
| 08 | `/realisations/cheikhany-immo` | 200 | Oui | Oui | Oui | Oui *(dépubliable en 1 clic dans `/admin/projets` si le propriétaire préfère attendre la mise en ligne)* |
| 09 | `/realisations/site-internet-pour-entreprise-informatique` *(URL existante préservée)* | 200 | Oui | Oui | Oui | Oui |
| 10 | `/realisations/site-internet-pour-une-plateforme-multi-services` *(URL existante préservée)* | 200 | Oui | Oui | Oui | Oui |

### Préservation des URLs existantes & alias
- Les 2 URLs historiques indexables (`/realisations/site-internet-pour-entreprise-informatique` et `/realisations/site-internet-pour-une-plateforme-multi-services`) sont **intégralement préservées** (IDs et slugs intacts).
- Les alias courts (`/realisations/linguere-digital`, `/realisations/assirik-tours`) retournent une **redirection permanente HTTP 308** vers leur URL canonique existante (vérifié par `fetch(..., { redirect: 'manual' })`).
- Les modifications de titre depuis `/admin/projets` (`PUT /api/projects/[id]`) ne détruisent plus le slug canonique existant.

### Sitemap dynamique
- [`src/app/sitemap.ts`](file:///home/mouhammad/galsen-technologie/src/app/sitemap.ts) passe en `force-dynamic` et expose dynamiquement les **10/10** pages publiées (`missingFromSitemap: []`, HTTP 200).
