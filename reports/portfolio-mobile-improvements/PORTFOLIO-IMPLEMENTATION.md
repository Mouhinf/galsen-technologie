# Implémentation Ciblée du Portfolio — Galsen Technologie

## 1. Principes Respectés
- **Identité visuelle V1 conservée à 100 % :** mêmes couleurs (`#000000`, `--green-l`, `--gold`, `--blue`), mêmes polices (`Orbitron`, `Exo 2`, `Space Grotesk`, `JetBrains Mono`), mêmes cartes `.glass-card`, mêmes boutons `.btn-primary` / `.btn-secondary`, même `.tech-grid`.
- **Aucune refonte hors périmètre :** page d'accueil (`/`), hero, `FeaturedProjects.tsx`, services, blog, contact, à propos et logo strictement inchangés.
- **Administration via le back-office existant :** aucun des 10 projets n'est codé en dur dans les composants React ; tout provient dynamiquement de PostgreSQL via `prisma.project`.

---

## 2. Fichiers Modifiés / Ajoutés

| Fichier | Nature de l'intervention |
| :--- | :--- |
| [`src/lib/portfolio-seed-data.ts`](file:///home/mouhammad/galsen-technologie/src/lib/portfolio-seed-data.ts) | Source structurée des 10 projets vérifiés (descriptions courtes 47–55 mots, fiches détaillées Contexte/Objectifs/Solution/Fonctionnalités, catégories réelles, alias d'URL existantes, dossiers médias). |
| [`scripts/upsert-portfolio-projects.ts`](file:///home/mouhammad/galsen-technologie/scripts/upsert-portfolio-projects.ts) | Script d'importation **idempotent** basé sur les slugs uniques : préserve les IDs/slugs existants, 0 doublon, 0 reset DB, mode `--dry-run` lecture seule et verrou de sécurité refusant toute écriture sur base distante sans `--confirm-remote`. |
| [`public/projects/<slug>/*.webp`](file:///home/mouhammad/galsen-technologie/public/projects/) | **36 captures WebP authentiques optimisées** (`desktop.webp`, `mobile.webp`, `full-page.webp`, `feature.webp`) pour les 9 sites accessibles en production ; aucune capture factice pour Cheikhany Immo. |
| [`src/app/(site)/realisations/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(site)/realisations/page.tsx) | Correction du double suffixe `| Galsen Technologie` dans le `<title>` et enrichissement naturel de la meta description. |
| [`src/components/site/RealisationsClient.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/RealisationsClient.tsx) | Suppression du `<main id="main-content">` imbriqué, correction du débordement H1 à 320 px, correction du bug `formatCategory`, filtres dynamiques avec compteurs et ruban horizontal mobile, grille responsive 3/2/1 colonnes, ratio `16/10` exact (1440×900) sans recadrage ni assombrissement excessif, tri plaçant les projets déployés en tête, description courte, badges technos vérifiées, boutons « Découvrir le projet » + « Visiter le site » (ou badge honnête « Mise en ligne en cours »), suppression des 6 faux projets de secours. |
| [`src/app/(site)/realisations/[slug]/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(site)/realisations/[slug]/page.tsx) | Redirection permanente 308 pour les alias (`/realisations/linguere-digital`, `/realisations/assirik-tours`), vérification `published: true`, `<title>` + OpenGraph + canonical + JSON-LD `BreadcrumbList`, affichage complet des 12 éléments attendus, découverte automatique de la galerie complémentaire locale (`feature.webp`, `mobile.webp`, `full-page.webp`) **sans migration BDD**, état transparent pour Cheikhany Immo, zone défilable accessible au clavier (`tabIndex={0}`). |
| [`src/lib/validation.ts`](file:///home/mouhammad/galsen-technologie/src/lib/validation.ts) | Autorisation dans `projectSchema.imageUrl` des URLs Cloudinary `https://...`, des chemins locaux `/projects/...` et de `""` (projet en attente de déploiement). |
| [`src/app/api/projects/[id]/route.ts`](file:///home/mouhammad/galsen-technologie/src/app/api/projects/[id]/route.ts) | Préservation du `slug` existant lors d'un `PUT` modifiant le titre (ne change le slug que s'il est explicitement soumis) et normalisation `liveUrl: '' -> null`. |
| [`src/app/(admin)/admin/projets/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(admin)/admin/projets/page.tsx) | Ajout des 6 catégories sectorielles réelles (en conservant les anciennes pour rétrocompatibilité), saisie/édition directe de l'URL/chemin de capture en complément de l'upload Cloudinary, sauvegarde autorisée sans image pour les projets en attente. |
| [`src/app/sitemap.ts`](file:///home/mouhammad/galsen-technologie/src/app/sitemap.ts) | Ajout de `export const dynamic = 'force-dynamic'` pour inclure dynamiquement tous les projets publiés dans `/sitemap.xml`. |

---

## 3. Décision concernant les Migrations Prisma
**Aucune migration de base de données n'est requise.** Le modèle `Project` existant couvre déjà titre, slug, catégorie, client, année, description courte, contenu HTML détaillé, technologies, image principale, URL externe et statut `published`, et la galerie complémentaire est chargée automatiquement depuis `public/projects/<dossier>/` côté serveur.

> *Option future (non appliquée) :* si l'administrateur souhaite ultérieurement gérer plusieurs images Cloudinary arbitraires depuis `/admin/projets`, une migration strictement additive `gallery String @default("[]")` sur `Project` pourra être soumise à validation.

---

## 4. Procédure de Synchronisation sur la Base de Production (Après Validation Propriétaire)

```bash
# 1. Prévisualisation sans écriture (déjà vérifiée : 8 créations, 2 mises à jour, 0 doublon)
npx tsx scripts/upsert-portfolio-projects.ts --dry-run

# 2. Application idempotente après validation explicite du propriétaire
npx tsx scripts/upsert-portfolio-projects.ts --confirm-remote
```
