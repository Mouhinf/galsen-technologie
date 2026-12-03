# Inventaire du Portfolio Existant et Cible (10 Réalisations)

- **Date d'audit :** 2026-12-03
- **Source BDD (lecture seule) :** PostgreSQL (`prisma.project`, modèle `Project`)
- **Stockage médias :** Cloudinary (`res.cloudinary.com`, utilisé par `/api/upload`) + actifs locaux statiques dans `public/projects/`

---

## 1. Architecture Portfolio Existante Audité (Phase 02)

| Élément | Fichier | Constatation BEFORE |
| :--- | :--- | :--- |
| Modèle Prisma | [`prisma/schema.prisma`](file:///home/mouhammad/galsen-technologie/prisma/schema.prisma) | Modèle `Project` complet (`id`, `title`, `slug @unique`, `category`, `client`, `year`, `description`, `content`, `techStack`, `imageUrl`, `liveUrl`, `published`, `createdAt`, `updatedAt`). Aucune migration destructive nécessaire. |
| Liste publique | [`src/app/(site)/realisations/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(site)/realisations/page.tsx) & [`RealisationsClient.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/RealisationsClient.tsx) | Lisait `getProjects()` depuis Prisma ; comportait 6 projets de secours fictifs (`AI Health Monitor`, `EcoPay`, etc.), un bug `formatCategory` cassant les catégories multi-mots (`Tourisme & Et & Voyages`), un `<main>` imbriqué dupliqué et aucun bouton « Découvrir le projet » / « Visiter le site ». |
| Page détail | [`src/app/(site)/realisations/[slug]/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(site)/realisations/[slug]/page.tsx) | Route dynamique existante avec fil d'Ariane, capture unique, `techStack`, `content` HTML assaini, formulaire `ProjectContactForm` et 3 projets similaires. Ne vérifiait pas `published: true` et n'affichait pas de galerie complémentaire. |
| API CRUD | [`src/app/api/projects/route.ts`](file:///home/mouhammad/galsen-technologie/src/app/api/projects/route.ts) & [`[id]/route.ts`](file:///home/mouhammad/galsen-technologie/src/app/api/projects/[id]/route.ts) | CRUD complet (`GET`, `POST`, `PUT`, `DELETE`). **Défauts identifiés :** `PUT` écrasait automatiquement le `slug` existant lors d'une modification du titre ; `projectSchema.imageUrl` rejetait les chemins locaux `/projects/...` et les valeurs vides pour projets en attente. |
| Back-office | [`src/app/(admin)/admin/projets/page.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(admin)/admin/projets/page.tsx) | Interface d'administration complète (créer, éditer, publier/dépublier, supprimer, upload Cloudinary). Liste `CATEGORIES` limitée aux 6 anciennes catégories techniques. |
| Sitemap | [`src/app/sitemap.ts`](file:///home/mouhammad/galsen-technologie/src/app/sitemap.ts) | Inclut déjà tous les projets `published: true`, mais manquait `export const dynamic = 'force-dynamic'` pour refléter dynamiquement les nouveaux projets publiés sans rebuild. |
| Accueil | [`src/components/site/FeaturedProjects.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/FeaturedProjects.tsx) | **Non modifié** conformément aux interdictions de périmètre. |

---

## 2. Projets Déjà Enregistrés en Base (Avant Intervention)

Seuls **2 projets** existaient dans la base de production :

| # | ID existant (préservé) | Slug existant (préservé) | Titre BEFORE | Client | Statut | Live URL BEFORE |
| :-: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `cmr819p4200031hvtdsyoqta0` | `site-internet-pour-entreprise-informatique` | Site Internet pour Entreprise Informatique | Linguere Digital | Publié | `https://lingueredigital.com/` |
| 2 | `cmr22zrt20000ujzo9xkfkuuj` | `site-internet-pour-une-plateforme-multi-services` | Site Internet pour une Plateforme Multi-Services | Assirik Tours | Publié | `https://www.assiriktours.com` |

Doublons détectés : **0**.

---

## 3. Inventaire Complet des 10 Réalisations Vérifiées (Après Audit Live du 2026-12-03)

| # | Nom officiel | Slug unique (canonique) | Catégorie / Secteur | URL vérifiée | Statut réel (2026-12-03) | Opération upsert | Captures authentiques |
| :-: | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| 01 | **SENTRADOS** | `sentrados` | Traduction et interprétation | `https://sentrados.com` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 02 | **Terra Vision Immo** | `terra-vision-immo` | Immobilier | `https://terravisionimmo.sn` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 03 | **ALFAYDA VOYAGE** | `alfayda-voyage` | Tourisme et voyages | `https://alfaydavoyage.com` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 04 | **Senegalese Consulting Services** | `senegalese-consulting-services` | Traduction et interprétation | `https://scs-consulting.net` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 05 | **SLAAC Voyages** | `slaac-voyages` | Tourisme et voyages *(Mobilité internationale)* | `https://slaacvoyages.com` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 06 | **Diaz Automobile** | `diaz-automobile` | Automobile | `https://diazautomobile.com` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 07 | **Assirik Tours Nettoiement** | `assirik-tours-nettoiement` | Services aux entreprises *(Nettoyage pro)* | `https://nettoiement.assirik.tours` | **EN PRODUCTION (HTTP 200)** | CREATE | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 08 | **Cheikhany Immo** | `cheikhany-immo` | Immobilier | `https://cheikhanyimmo.com` *(en attente)* | **EN ATTENTE HÉBERGEUR (page LWS.fr)** | CREATE | **Aucune** (signalé honnêtement, 0 fausse capture) |
| 09 | **Linguère Digital Innovation** | `site-internet-pour-entreprise-informatique` *(ID préservé)* | Technologie | `https://lingueredigital.com` | **EN PRODUCTION (HTTP 200)** | UPDATE (ID préservé) | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
| 10 | **Assirik Tours** | `site-internet-pour-une-plateforme-multi-services` *(ID préservé)* | Tourisme et voyages | `https://assirik.tours` | **EN PRODUCTION (HTTP 200)** | UPDATE (ID préservé) | 4 WebP (`desktop`, `mobile`, `full-page`, `feature`) |
