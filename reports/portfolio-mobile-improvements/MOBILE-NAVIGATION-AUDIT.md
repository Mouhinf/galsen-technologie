# Audit du Menu Hamburger sur Mobile (BEFORE) — Galsen Technologie

- **Date :** 2026-12-03
- **Fichiers audités :**
  - [`src/components/site/Navbar.tsx`](file:///home/mouhammad/galsen-technologie/src/components/site/Navbar.tsx)
  - [`src/components/ui/WhatsAppButton.tsx`](file:///home/mouhammad/galsen-technologie/src/components/ui/WhatsAppButton.tsx)
  - [`src/app/globals.css`](file:///home/mouhammad/galsen-technologie/src/app/globals.css)
  - [`src/app/(site)/layout.tsx`](file:///home/mouhammad/galsen-technologie/src/app/(site)/layout.tsx)
- **Référence croisée :** audit historique local [`audits/mobile/03-navigation.md`](file:///home/mouhammad/galsen-technologie/audits/mobile/03-navigation.md).
- **Captures BEFORE :** [`reports/portfolio-mobile-improvements/screenshots/before/`](file:///home/mouhammad/galsen-technologie/reports/portfolio-mobile-improvements/screenshots/before/).

---

## 1. Résultats Mesurés sur les 8 Résolutions Cibles (BEFORE)

| Viewport | Hauteur Header | Zone bouton burger | Décalage `menuTop - navHeight` | Liens fantômes focusables (fermé) | Scroll bloqué (ouvert) | `overflow-y` scrollable | WhatsApp au-dessus du menu (`z-index`) | Fermeture `Escape` | Liens coupés hors écran | Overflow X (fermé) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `320 × 568` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | **Oui (`331px`)** 🔴 |
| `360 × 800` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `375 × 812` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `390 × 844` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `414 × 896` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `430 × 932` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `768 × 1024` | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | 0 | Non |
| `844 × 390` *(paysage)* | 64 px | **24 × 24 px** 🔴 | **-12 px** 🔴 | **8** 🔴 | Non 🔴 | Non 🔴 | **Oui (`9999 > 40`)** 🔴 | Non 🔴 | **3 coupés (`Accueil`, `Contact`, `Prendre RDV`)** 🔴 | Non |

---

## 2. Synthèse des Défauts Confirmés

1. **Zone tactile insuffisante (`24 × 24 px`)** : le bouton burger n'a ni padding ni dimension minimale (norme cible ≥ `44 × 44 px`), pas de `type="button"` et pas d'`aria-controls`.
2. **8 liens fantômes focusables menu fermé** : masquage uniquement via `opacity-0 pointer-events-none`, laissant tous les liens dans l'ordre de tabulation clavier et l'arbre d'accessibilité.
3. **Conflit z-index WhatsApp (`9999 > 40`)** : le bouton flottant WhatsApp reste affiché au premier plan par-dessus le menu ouvert sur toutes les résolutions.
4. **Troncature critique en mode paysage (`844 × 390`)** : `justify-center` sans `overflow-y-auto` pousse `Accueil` à `top: -23px`, coupe `Contact` à `bottom: 393px` et rend `Prendre RDV` (`top: 441px`) totalement inaccessible.
5. **Décalage d'ancrage et transparence du header** : menu fixé à `top-[52px]` alors que le header mesure `64px` en haut de page (`-12px` d'écart) tout en restant transparent au-dessus de la page.
6. **Absence de verrouillage du scroll, de focus trap, de restitution du focus et de fermeture `Escape` / changement de route / clic extérieur / `prefers-reduced-motion`**.
