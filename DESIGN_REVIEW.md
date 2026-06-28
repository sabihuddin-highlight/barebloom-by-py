> **SUPERSEDED — pre-BAREBLOOM rebrand (2026-06-25).** This review describes the earlier goop-style
> homepage and references screenshots under `scratchpad/review/` that no longer exist in the repo. It
> does not reflect the current single-product "BAREBLOOM by PY" store. The live homepage
> (`theme/templates/index.json`) is now: hero (image-banner) → value props (goop-value-props) →
> product spotlight + two feature panels (barebloom-feature). Kept for historical context only.

# Design Review: goop-style homepage

Reviewed against: client development brief (Cormorant + Inter, quiet-luxury)
Philosophy: Quiet Luxury — editorial minimalism, serif display + sans UI
Date: 2026-06-25

## Screenshots Captured

| Screenshot | Breakpoint | Description |
| --- | --- | --- |
| `scratchpad/review/home-desktop-1280.png` | Desktop (1280×800) | Full homepage |
| `scratchpad/review/home-tablet-768.png` | Tablet (768×1024) | Full homepage |
| `scratchpad/review/home-mobile-375.png` | Mobile (375×812) | Full homepage |
| `scratchpad/review/hero-*-*.png` | All | Hero fold per breakpoint |

(Live store screenshotted via Playwright using the storefront password.)

## Summary

The typographic direction is strong and on-brief — the Cormorant-italic hero is a genuine
signature moment and the Inter UI reads clean. The biggest finding was a **broken hero CTA**
(white text on a white pill, invisible) plus weak text legibility over light hero imagery.
All Must/Should items below were implemented and verified live.

## Must Fix — DONE

1. **Hero "shop now" button invisible** (white-on-white). A global white-secondary-button rule
   collided with the dark hero's white label. _Fixed: hero buttons forced to white pill + ink
   text, invert on hover; all white secondary buttons keep ink text._
2. **Hero text legibility** over bright/foggy imagery. _Fixed: bottom-weighted gradient overlay
   on `.banner__media::after` + text-shadow on hero content._

## Should Fix — DONE

3. **Eyebrow "the print shop" invisible on desktop.** _Fixed: larger, brighter, wider tracking._
4. **Overlay too light (10%)** for legibility. _Fixed via the gradient above._
5. **Thin/low-hierarchy footer.** _Improved heading weight, link color/leading, copyright._
6. **No visible keyboard focus (a11y).** _Added consistent `:focus-visible` rings (light ring on
   dark hero); min 44px touch targets on header icons/menu/pagination._

## Could Improve — DONE / noted

7. **Hero line length.** _Constrained heading to ~18ch, centered._
8. **Catalog empty-state** styled to read intentional. _(Will fully resolve once products exist.)_

## What Works Well

- Hero typography is the memorable element; restraint elsewhere is correct for the philosophy.
- Pill buttons, lowercase nav, cream card surfaces, and the black shipping bar are consistent.
- Mobile header (hamburger / centered wordmark / utilities) adapts properly, not just shrinks.

## Still blocked (not a design issue)

- **0 products** in the store: all product rails, collection grid, PDP, recommendations, and
  search remain empty until the catalog is imported. This caps how "complete" the page can look.
