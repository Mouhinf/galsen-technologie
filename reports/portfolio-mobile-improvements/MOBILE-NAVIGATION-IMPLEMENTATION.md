# Implémentation de la Navigation Mobile (AFTER) — Galsen Technologie

- **Date :** 2026-12-03
- **Fichiers modifiés (périmètre strict) :**
  - [`src/components/site/Navbar.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/Navbar.tsx)
  - [`src/components/ui/WhatsAppButton.tsx`](file:///home/mouhammad/galsen-technologie/src/components/ui/WhatsAppButton.tsx) *(uniquement z-index `9999 -> 40`, safe-area mobile et masquage conditionnel lorsque `data-mobile-menu-open="true"`)*
  - [`src/app/globals.css`](file:///home/mouhammad/galsen-technologie/src/app/globals.css) *(uniquement règle `@media (prefers-reduced-motion: reduce)`)*

---

## 1. Architecture Retenue (Guidée par UI/UX Pro Max)

Un **tiroir latéral modal accessible (`role="dialog" aria-modal="true"`)** a été retenu pour la navigation mobile (`< 1024px`), tout en **laissant le menu desktop (`>= 1024px`), le logo officiel et la palette noire/verte strictement identiques**.

### Points clés implémentés
1. **Header mobile stabilisé (`h-[64px]`)** : logo officiel `Logo` (`priority`) aligné à gauche dans une cible tactile ≥ 44 px ; fond sombre lisible (`bg-black/90 backdrop-blur-xl` lorsque scrollé ou ouvert).
2. **Bouton hamburger sémantique (`<button type="button">`)** :
   - Zone tactile `44 × 44 px` (`w-11 h-11 min-w-[44px] min-h-[44px]`, `touch-manipulation`).
   - Animation CSS pure **hamburger → croix** (`200ms`, `motion-reduce:transition-none`).
   - Attributs ARIA complets : `aria-label`, `aria-expanded`, `aria-controls="mobile-navigation-drawer"`, `aria-haspopup="dialog"`.
3. **Cycle de vie monté/démonté propre (0 lien fantôme)** :
   - Le tiroir n'est présent dans le DOM que lorsqu'il est ouvert ou en cours d'animation de fermeture (`240ms`, `0ms` si `prefers-reduced-motion: reduce`).
   - Aucun lien invisible focusable au clavier lorsque le menu est fermé.
4. **Accessibilité & comportement modal complet** :
   - **Verrouillage & restauration du scroll** sur `document.body` et `document.documentElement` à l'ouverture / fermeture / démontage.
   - **Scroll interne** (`overflow-y-auto overscroll-contain`, `h-[100dvh]`, safe-area top/bottom) garantissant l'accès à tous les liens et CTA y compris à `320 × 568` et en mode paysage `844 × 390`.
   - **Focus trap clavier** (`Tab` / `Shift+Tab` bouclant dans le tiroir) et **restitution du focus au bouton hamburger** à la fermeture (`Escape`, clic backdrop ou bouton `X`).
   - **Fermeture automatique** sur clic lien, bouton fermer, clic extérieur (backdrop), touche `Escape`, changement de route (`pathname`) et redimensionnement `>= 1024px`.
   - **Indicateur visuel et sémantique de page active** (`aria-current="page"`, surbrillance verte `bg-[#22C55E]/15 border-[#22C55E]/40` + pastille lumineuse).
   - **Routes préservées :** `Accueil`, `Services`, `Réalisations`, `Formation`, `Blog`, `À propos`, `Contact` + CTA `Prendre RDV` et accès `WhatsApp direct`.
5. **Coordination WhatsApp (0 chevauchement)** :
   - `WhatsAppButton.tsx` passe à `z-index: 40` (sous la navbar `z-50` et le drawer `z-[100]`) et se masque proprement via `html[data-mobile-menu-open="true"] .wa-float` pendant l'ouverture du tiroir.

---

## 2. Vérification BEFORE vs AFTER sur les 8 Résolutions

| Viewport | Zone burger | Liens fantômes (fermé) | Scroll bloqué (ouvert) | Scroll interne | WhatsApp masqué / sans conflit | Fermeture `Escape` + retour focus | Overflow X | Statut |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `320 × 568` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`320/320`) | **PASS** |
| `360 × 800` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`360/360`) | **PASS** |
| `375 × 812` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`375/375`) | **PASS** |
| `390 × 844` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`390/390`) | **PASS** |
| `414 × 896` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`414/414`) | **PASS** |
| `430 × 932` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`430/430`) | **PASS** |
| `768 × 1024` | **44 × 44 px** | **0** | Oui | Oui (`auto`) | Oui | Oui | **0 px** (`768/768`) | **PASS** |
| `844 × 390` *(paysage)* | **44 × 44 px** | **0** | Oui | Oui (`auto`, CTA `Prendre RDV` atteignable) | Oui | Oui | **0 px** (`844/844`) | **PASS** |

Captures de preuve : [`reports/portfolio-mobile-improvements/screenshots/after/`](file:///home/mouhammad/galsen-technologie/reports/portfolio-mobile-improvements/screenshots/after/).
