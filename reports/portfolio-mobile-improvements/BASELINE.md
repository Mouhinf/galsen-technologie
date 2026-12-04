# Baseline Technique & Protection de la Version Originale — Galsen Technologie

- **Date :** 2026-12-03
- **Dépôt :** `https://github.com/Mouhinf/galsen-technologie` (`/home/mouhammad/galsen-technologie`)
- **Site officiel :** `https://galsentechnologie.com`
- **Branche de travail dédiée :** `feat/portfolio-and-mobile-navigation`

---

## 1. Identification et Protection de la Version Originale (Phase 00)

L'inspection complète de l'état Git (`git status`, `git branch -avv`, `git log --oneline -30`, `git diff`, `git remote -v`) a permis d'identifier sans ambiguïté toutes les versions présentes :

| Branche / Référence | Commit | Contenu vérifié | Protection |
| :--- | :--- | :--- | :--- |
| `main` (`origin/main`, tag `v1-baseline-fe338ba`) | `fe338ba` | Version originale distante (`Remove src/app/favicon.ico, keep Galsen logo favicon`) | Intacte, non modifiée |
| `backup/v1-local-uncommitted-20261202` | `20d0a4d` | **Version originale V1 + les 20 fichiers locaux de migration de domaine vers `galsentechnologie.com`** (`next.config.mjs`, `layout.tsx`, `robots.ts`, `sitemap.ts`, `cors.ts`, `email.ts`, layouts & pages — +45/-33 lignes sur `fe338ba`) | **Source de vérité retenue** |
| `v2/integration` (tag `v2.0-baseline-b9810ea`) | `b9810ea` | Refonte V2.0 complète | Préservée sur branche séparée |
| `v2.1/art-direction` | `5e20074` | Refonte V2.1 direction artistique | Préservée sur branche séparée |
| **`feat/portfolio-and-mobile-navigation`** | Créée depuis `20d0a4d` | **Branche active de cette mission ciblée** | Locale uniquement (non poussée) |

Aucune commande destructive (`git reset --hard`, `git clean -fd`, suppression de branche ou reset DB) n'a été utilisée.

---

## 2. Stack de la Version Originale Restaurée (`npm ci`)

- **Framework :** Next.js `14.2.35` (App Router)
- **UI :** React `18`, Tailwind CSS `3.4.1`, `lucide-react 1.21.0`
- **ORM / BDD :** Prisma `5.22.0` + PostgreSQL (Neon en production dans `.env`, jamais modifié pendant les tests)
- **Traitement d'images :** `sharp 0.35.3`, Cloudinary (`cloudinary 2.10.0`)
- **Tests :** Jest `30.4.2`, `@testing-library/react 16.3.2`
- **Identité visuelle préservée intégralement :** fond noir `#000000`, accent vert néon `#22C55E` (`--green-l`) / `#1B6B3A` (`--green`), or `#F5D020`, polices `Orbitron`, `Exo 2`, `Space Grotesk`, `JetBrains Mono`, logo officiel `/logo-galsen.webp` et `/logo-galsen-small.webp`.

---

## 3. Outils & Skills Utilisés (Phase 01)

| Outil / Skill | Rôle dans la mission | Preuve / Scope |
| :--- | :--- | :--- |
| **UI/UX Pro Max** (`/home/mouhammad/.agents/skills/ui-ux-pro-max/scripts/search.py`) | Requêtes ciblées UX uniquement (`--domain ux`, `--domain icons`, `--stack nextjs`) pour le tiroir mobile (focus trap, cibles ≥ 44px, `overscroll-behavior: contain`, `prefers-reduced-motion`, `aria-current`) et la grille portfolio (lazy loading, CLS). **Non utilisé pour changer la direction artistique globale.** | 6 requêtes ciblées exécutées |
| **Playwright (`playwright-core` + Google Chrome 142)** | Captures BEFORE/AFTER, visite live des 10 sites clients, génération des WebP authentiques via `sharp`, tests multi-viewports (8 résolutions), tests clavier/focus/scroll/navigation. Installé uniquement en scratch hors `package.json`. | 36 WebP clients + 29 captures BEFORE/AFTER |
| **Chrome DevTools / PerformanceObserver CDP** | Diagnostics DOM/CSS/z-index/overflow, détection des liens fantômes focusables, mesures 3 passes (TTFB, FCP, LCP, CLS, poids réseau). | `before_metrics.json` & `after_metrics.json` |
| **axe-core** | Audit accessibilité WCAG automatisé BEFORE et AFTER sur `/realisations`, `/realisations/[slug]` et tiroir mobile ouvert. | Comparatif documenté dans `TEST-RESULTS.md` |
| **PostgreSQL local isolé (`embedded-postgres` en scratch)** | Validation réelle du script d'upsert idempotent (2 passes) et du serveur Next.js / CRUD API / sitemap **sans aucune écriture sur la base Neon de production**. | 10 projets vérifiés, 0 écriture prod |

---

## 4. État Baseline Avant Modification (Mesures Réelles)

- **TypeScript (`npx tsc --noEmit`) :** 0 erreur (après nettoyage du dossier `.next` résiduel).
- **Jest (`npm test`) :** 3 suites / 23 tests PASS.
- **ESLint (`npm run lint`) :** erreurs préexistantes hors périmètre dans `Footer.tsx` et `ImageUpload.tsx` (`react/no-unescaped-entities`), avertissements `@next/next/no-img-element`.
- **Build Next.js (`npm run build`) :** PASS (46 pages statiques ; `/realisations` = 112 kB First Load JS, `/` = 113 kB).
- **Base de données (lecture seule) :** 2 projets publiés uniquement (`Linguère Digital Innovation` et `Assirik Tours`).
- **Page `/realisations` BEFORE :** 2 cartes sans description courte ni boutons d'action dédiés, double `<main id="main-content">`, 6 violations axe-core, titre avec double suffixe `| Galsen Technologie`, débordement horizontal de 11 px sur `320×568` (`scrollWidth: 331`).
- **Menu hamburger mobile BEFORE :** bouton `24×24 px`, 8 liens fantômes focusables lorsque fermé, décalage `-12 px` (`top-[52px]` vs header `64px`), chevauchement WhatsApp (`z-index: 9999 > 40`), absence de scroll lock, absence de gestion `Escape`, troncature complète en mode paysage (`844×390` : `Accueil`, `Contact` et `Prendre RDV` coupés hors écran).
- **Anomalies préexistantes hors périmètre (non modifiées, documentées pour le rapport final) :** erreur d'hydratation `<script>` Microsoft Clarity dans `src/app/layout.tsx`, blocages CSP sur GTM et `api.ipify.org`, image `/mouh.png` 404 sur `/a-propos`.
