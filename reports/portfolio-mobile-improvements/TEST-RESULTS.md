# Résultats des Tests et Recette Complète — Galsen Technologie

- **Date d'exécution :** 2026-12-03
- **Environnement de recette :** Build Next.js 14.2.35 (`next start`, port `3006`) connecté à une instance **PostgreSQL locale isolée** (`127.0.0.1:5439`, 0 écriture sur la base Neon de production).

---

## 1. Vérifications Statiques, Unitaires et Build

| Contrôle | Commande | Résultat | Détails |
| :--- | :--- | :---: | :--- |
| **TypeScript** | `npx tsc --noEmit` | **PASS** | 0 erreur sur l'ensemble du projet |
| **Tests Jest** | `npm test -- --watchAll=false` | **PASS** | **5/5 suites, 30/30 tests PASS** (dont nouvelles suites `portfolio.test.ts` et `Navbar.test.tsx`) |
| **ESLint (fichiers modifiés)** | `npx eslint <10 fichiers modifiés>` | **PASS (0 erreur)** | 0 erreur (6 avertissements `@next/next/no-img-element` cohérents avec la convention V1) |
| **ESLint (global V1)** | `npm run lint` | **Erreurs préexistantes hors périmètre** | `Footer.tsx:15` et `ImageUpload.tsx:70` (`react/no-unescaped-entities`), non touchés pour respecter le périmètre strict |
| **Build de production** | `npm run build` | **PASS** | Compilation réussie (45 pages statiques + routes dynamiques + `/sitemap.xml` dynamique) |

---

## 2. Tests d'Importation Idempotente & Back-Office

| Scénario | Résultat | Preuve |
| :--- | :---: | :--- |
| **Dry-run sur base production (lecture seule)** | **PASS** | `8 créations, 2 mises à jour, total = 10` ; 0 écriture distante |
| **Pass 1 sur PostgreSQL local cloné (2 projets initiaux)** | **PASS** | `8 créations, 2 mises à jour, total = 10` ; IDs `cmr819p4200031hvtdsyoqta0` et `cmr22zrt20000ujzo9xkfkuuj` **préservés** |
| **Pass 2 (idempotence)** | **PASS** | `0 création, 10 mises à jour, total = 10, 10 slugs uniques, 0 doublon` |
| **CRUD API `/api/projects` & `/api/projects/[id]`** | **PASS** | `POST 201`, `PUT 200` (slug préservé lors de la modification du titre, toggle `published: true` OK), `DELETE 200` |

---

## 3. Tests du Portfolio (Playwright)

| Vérification | Résultat | Preuve mesurée |
| :--- | :---: | :--- |
| **10 réalisations présentes sans doublon** | **PASS** | `cardCount: 10`, 10 slugs uniques |
| **Qualité des captures & absence d'images brisées** | **PASS** | `9/9` sites en production avec `naturalWidth > 0`, `brokenImgs: []` ; `Cheikhany Immo` affiché honnêtement avec badge *« Déploiement en attente »* (`pendingBadges: 1`, 0 fausse capture) |
| **Fonctionnement de tous les filtres sectoriels** | **PASS** | `Tous les projets (10) -> 10`, `Immobilier (2) -> 2`, `Tourisme et voyages (3) -> 3`, `Traduction et interprétation (2) -> 2`, `Automobile (1) -> 1`, `Services aux entreprises (1) -> 1`, `Technologie (1) -> 1` |
| **10 pages individuelles `/realisations/[slug]`** | **PASS** | `10/10` en **HTTP 200**, 0 image brisée, 0 débordement horizontal, breadcrumbs + JSON-LD + retour portfolio + formulaire projet présents |
| **Redirections d'alias** | **PASS** | `/realisations/linguere-digital -> 308 -> /realisations/site-internet-pour-entreprise-informatique` ; `/realisations/assirik-tours -> 308 -> /realisations/site-internet-pour-une-plateforme-multi-services` |
| **Indexabilité `/sitemap.xml`** | **PASS** | HTTP 200, `10/10` URLs projets publiés présentes (`missingFromSitemap: []`) |
| **Landmark `<main>` unique** | **PASS** | `mainCount: 1`, `mainIdCount: 1` (corrigé de 2 à 1) |

---

## 4. Tests du Menu Hamburger Mobile (Playwright — 8 Viewports)

| Scénario | Résultat | Preuve mesurée |
| :--- | :---: | :--- |
| **Zone tactile bouton hamburger (tous viewports)** | **PASS** | `44 × 44 px` (`type="button"`, `aria-controls="mobile-navigation-drawer"`, `aria-expanded`) |
| **0 lien fantôme menu fermé** | **PASS** | `dialogExistsWhenClosed: false` sur 8/8 viewports |
| **Ouverture / fermeture répétées (3 cycles)** | **PASS** | `repeatedOk: true` |
| **Fermeture clic extérieur (backdrop)** | **PASS** | `backdropClosed: true` |
| **Focus trap clavier (`Tab` × 15)** | **PASS** | `focusStayedInside: true` |
| **Touche `Escape` + restitution du focus au burger + restauration scroll** | **PASS** | `expandedFalse: true`, `dialogGone: true`, `scrollRestored: true`, `focusReturnedToBurger: true` sur 8/8 viewports |
| **Navigation vers une route + fermeture auto** | **PASS** | Clic `Services` -> `/services` chargé et drawer fermé (`navigatedAndClosed: true`) |
| **Respect `prefers-reduced-motion`** | **PASS** | `reducedMotionOpen: true`, `reducedMotionClosed: true` |
| **Rotation portrait → paysage (`844×390`) & accès CTA** | **PASS** | `overflowYScrollable: true`, `rdvVisibleInLandscape: true` |
| **Absence de superposition WhatsApp** | **PASS** | `waZIndex: "40"`, `waHiddenWhenOpen: true` sur 8/8 viewports |
| **Absence de débordement horizontal (`320×568` à `844×390`)** | **PASS** | `overflowX: false` sur 8/8 viewports (`320/320` sur iPhone SE) |

---

## 5. Tests d'Accessibilité (axe-core) & Non-Régression

- **axe-core sur `/realisations` desktop :** réduit de **6 violations (BEFORE)** à **3 violations préexistantes hors périmètre (AFTER)** :
  - Corrigées dans notre périmètre : `landmark-main-is-top-level` (0), `landmark-no-duplicate-main` (0), `landmark-unique` (0), `scrollable-region-focusable` (0), `label-content-name-mismatch` sur les 9 cartes portfolio (0).
  - Préexistantes hors périmètre (non touchées) : contraste et libellés des 4 icônes sociales `IN / TW / GH` dans [`src/components/site/Footer.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/Footer.tsx) + région hors landmark du bouton flottant dans `src/app/layout.tsx`.
- **Non-régression globale :**
  - Menu desktop (`1440×900`) : `9` liens + CTA `Prendre RDV`, `overflowX: false`, visuel identique.
  - Toutes les routes existantes testées : `/` (`200`), `/services` (`200`), `/realisations` (`200`), `/formation` (`200`), `/blog` (`200`), `/a-propos` (`200`), `/contact` (`200`), `/admin/login` (`200`).
  - Page d'accueil `/` : strictement non modifiée (vérifié via `git diff` et capture `screenshots/after/home-desktop.png`).
  - **Anomalie JS préexistante documentée (hors périmètre) :** le `<script>` Microsoft Clarity dans `src/app/layout.tsx` (lignes 121–123) provoque une erreur d'hydratation React préexistante sur l'ensemble du site V1 ; non modifiée afin de respecter strictement le périmètre de cette mission.
