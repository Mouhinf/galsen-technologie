# Comparatif de Performance (BEFORE vs AFTER) — Galsen Technologie

- **Date :** 2026-12-03
- **Méthodologie :** Mesures de **laboratoire** (Chrome 142 headless via Playwright + `PerformanceObserver` natif, 3 passes successives, valeur médiane retenue, serveur Next.js `next start` en mode production local sur `127.0.0.1:3006`).
- **Distinction Laboratoire vs Données Terrain (CrUX) :** les chiffres ci-dessous représentent des mesures de laboratoire locales sur serveur de production (`TTFB`, `FCP`, `LCP`, `CLS`, poids réseau). L'indicateur terrain **INP ≤ 200 ms** dépend des appareils et réseaux réels des visiteurs (données CrUX / RUM en production) et ne peut être affirmé qu'après collecte terrain post-déploiement ; l'absence d'animations JS lourdes dans le menu mobile (CSS pur `transform`/`opacity` 200–240 ms) et le chargement différé des captures visent explicitement à préserver un INP réactif.

---

## 1. Tableau Comparatif BEFORE vs AFTER (Médiane sur 3 passes)

| Page & Format | Métrique | BEFORE (2 projets) | AFTER (10 projets + nouveau menu mobile) | Objectif | Verdict |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **`/realisations` Mobile (`390×844`)** | TTFB | 103 ms *(Neon distant)* | 28 ms *(PG local)* | — | Info labo |
| | **FCP** | 256 ms | **224 ms** | ≤ 1800 ms | **PASS** |
| | **LCP** | 632 ms | **224 ms** | **≤ 2500 ms** | **PASS (aucune régression)** |
| | **CLS** | 0.0000 | **0.0000** | **≤ 0.1** | **PASS** |
| | Poids images chargées initialement | 8 Ko *(2 cartes Cloudinary)* | **556 Ko** *(captures WebP optimisées + lazy loading)* | Optimisé WebP | **PASS** |
| **`/realisations` Desktop (`1440×900`)** | **FCP** | 304 ms | **336 ms** | ≤ 1800 ms | **PASS** |
| | **LCP** | 792 ms | **564 ms** | **≤ 2500 ms** | **PASS** |
| | **CLS** | 0.0000 | **0.0000** | **≤ 0.1** | **PASS** |
| **`/realisations/terra-vision-immo` Mobile** | **FCP / LCP / CLS** | N/A *(nouvelle page)* | **212 ms / 212 ms / 0.0000** | LCP ≤ 2500 ms, CLS ≤ 0.1 | **PASS** |
| **`/` Accueil Mobile (`390×844`)** | **FCP / LCP / CLS** | 668 ms / 768 ms / 0.0045 | **304 ms / 360 ms / 0.0024** | Aucune régression | **PASS** |

---

## 2. Optimisation des Captures & Poids des Bundles JS

- **Captures clients :** 36 fichiers WebP compressés via `sharp` (`quality: 78–82`), poids médian d'une capture desktop `1440×900` : **~65 Ko** (plage `45,1 Ko` à `197,2 Ko`).
- **Chargement différé :** seules les 3 premières cartes de `/realisations` utilisent `loading="eager"` (`fetchPriority="high"` sur la 1ʳᵉ), les 7 cartes suivantes et toute la galerie complémentaire de `/realisations/[slug]` utilisent `loading="lazy"` + `decoding="async"` + dimensions explicites (`width`/`height` + `aspect-[16/10]`) -> **CLS = 0.0000**.
- **First Load JS (Next.js build) :**
  - `/` : `113 kB -> 115 kB` (+2 kB pour la logique modale accessible du tiroir mobile, aucune dépendance tierce ajoutée).
  - `/realisations` : `112 kB -> 115 kB` (+3 kB).
  - `/realisations/[slug]` : `111 kB -> 113 kB` (+2 kB).

> **Note transparence Lighthouse CLI :** le binaire standalone `lighthouse` n'étant pas installé dans l'environnement local et le cahier des charges interdisant d'installer inutilement de nouvelles dépendances projet, la mesure a été réalisée par Chrome DevTools / `PerformanceObserver` (3 passes médianes) confirmant `LCP ≤ 564 ms` et `CLS = 0`. Un passage Lighthouse Mobile en conditions réseau throttled sur staging/production (après correction hors périmètre du crash d'hydratation Clarity dans `src/app/layout.tsx`) est recommandé dans `FINAL-REPORT.md`.
