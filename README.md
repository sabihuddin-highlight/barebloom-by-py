# BAREBLOOM by PY

A single-product, quiet-luxury Shopify storefront. Cormorant + Inter typography, restrained editorial styling.

Originally prototyped as a goop-style clone, rebranded 2026-06-25 to its current identity and positioning.

## Stack

- Shopify Liquid theme (`theme/`)
- Node + Playwright tooling for scripted theme deploys and visual-regression screenshots (`deploy.js`, `screenshot.js`) — local QA only, not part of the shipped theme

## Structure

- `theme/` — the actual Shopify theme (sections, snippets, layout, config, locales) — this is what gets pushed to the Shopify store
- `reference/` — screen recordings and reference frames used during development (gitignored, kept locally)
- `deploy.js` / `screenshot.js` — Playwright-based deploy and visual QA scripts

## Working on the theme

This repo doesn't run a local dev server in the usual JS-framework sense — theme development happens via the [Shopify CLI](https://shopify.dev/docs/themes/tools/cli) against `theme/`:

```bash
shopify theme dev
```
