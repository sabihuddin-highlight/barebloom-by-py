# BAREBLOOM — Project Handoff

A single-product Shopify store for **BAREBLOOM by PY** (olive-green Moisture Shampoo, milk
protein + aloe). Built on a customized **Dawn** theme. Originally scaffolded as a goop.com
clone, then fully rebranded to BAREBLOOM.

---

## 1. The store (lives on Shopify, accessible from any computer)

- **Store URL:** `goop-7khxjxip.myshopify.com` (free Partner **development store**; the
  `.myshopify.com` handle can't change but the display name is **BAREBLOOM**)
- **Storefront password:** _(redacted — ask the owner / stored in a password manager)_ (dev stores are
  password-locked; needed to view the live site or screenshot it headlessly)
- **Admin:** log in at partners.shopify.com → Stores → this store. (Partner account = the email
  used to create it.)
- **Live theme:** **"BAREBLOOM"** = theme id `150877503649` (published)

### Theme library (all in Shopify, switch via Themes → Publish)
| id | name | notes |
|----|------|-------|
| `150877503649` | **BAREBLOOM** | LIVE — current build |
| `150852731041` | goop clone v3 — BACKUP | old white/black goop look |
| `150848864417` | goop clone v3 | older |
| `150852796577` | goop — warm variant | alt aesthetic |
| `150853058721` | goop — white & gold (olympus) | alt aesthetic |

---

## 2. Credentials / access needed to keep working

- **Shopify Partner login** (web, works anywhere) — the main thing.
- **Storefront password:** _(redacted — ask the owner / stored in a password manager)_
- **Admin API token** (`shpat_…`) from the custom app **"builder"** (scopes: `read_themes`,
  `write_themes`). This is how we deploy. If lost: Admin → Settings → Apps → Develop apps →
  builder → API credentials → reveal token. **Treat as a secret; don't commit it.**
- **Higgsfield MCP** (optional, AI image gen) — reconnect via project `.mcp.json` (already in repo)
  then `/mcp` → authenticate.

---

## 3. How we deploy (IMPORTANT — read before pushing)

The Shopify **CLI** here would **silently fail to overwrite JSON template files**, so we deploy via
the **Admin API** instead (reliable). Pattern (Node, run with `node script.js`):

```js
const fs = require('fs');
const TOKEN = process.env.SHPAT;            // shpat_... (don't hardcode/commit)
const STORE = 'goop-7khxjxip.myshopify.com';
const THEME = 150877503649;
const base = `https://${STORE}/admin/api/2024-10/themes/${THEME}/assets.json`;
// text asset:   { asset: { key, value: fs.readFileSync(path,'utf8') } }
// binary asset: { asset: { key, attachment: fs.readFileSync(path).toString('base64') } }
fetch(base, { method:'PUT', headers:{'X-Shopify-Access-Token':TOKEN,'Content-Type':'application/json'},
  body: JSON.stringify({ asset:{ key:'templates/index.json', value } }) });
```

**Gotchas that cost hours — remember these:**
- A JSON template is **rejected (422)** if a section is *defined* in `sections` but missing from
  `order`. Keep `order` in sync with defined sections.
- `barebloom-feature` settings `min_height` (step 20), and ranges must match schema steps or 422.
- **PowerShell `ConvertTo-Json` balloons** a 10KB file → 4MB → 400 error. Use **Node `JSON.stringify`**.
- `shopify theme pull --only` writes no file on Windows here; use the Admin API GET to read assets.
- Static `url('x.jpg')` in CSS is CDN-cached — bump the filename (e.g. `-v2`) when replacing an image.
- The storefront is password-locked; to screenshot, use Playwright and submit the storefront password on `/password`.

---

## 4. What's built (custom files on top of Dawn)

- `theme/assets/goop-custom.css` — the whole design system (Cormorant Garamond headlines + Inter
  body, lowercase nav, pill buttons, **olive-green accent `#5e7a2e`/`#4c6325`**, customer pages,
  hero/panel image rules). Loaded in `theme/layout/theme.liquid`.
- `theme/sections/goop-mega-nav.liquid` — custom mega-menu (hair/skin/body/wellness).
- `theme/sections/barebloom-feature.liquid` — split image+content feature panel (cover/contain, focal).
- `theme/sections/barebloom-footer.liquid` — dark footer w/ brand watermark, columns, social, payment.
- `theme/sections/goop-product-grid.liquid` — placeholder product cards (single product now).
- `theme/sections/goop-value-props.liquid` — trust bar.
- `theme/templates/index.json` — homepage order: hero → value props → product spotlight (bb-product.jpg,
  a barebloom-feature panel) → 2 more barebloom-feature panels (bb-panel-2 washroom, bb-panel-3 campaign).
  NOTE: the hero image is NOT set in index.json — it's a CSS background `url('bb-hero.jpg')` in
  `goop-custom.css` (`.template-index [id$="__hero"] .banner__media`); to swap the hero, change the CSS
  and bump the filename per the CDN gotcha above.
- `theme/templates/collection.json` — single product (Moisture Shampoo).
- Brand photos in `theme/assets/`: `bb-hero.jpg`, `bb-panel-1/2/3.jpg`, `bb-product.jpg`.

Header wordmark "BAREBLOOM" is hardcoded in `theme/sections/header.liquid` (`.h2` span), styled
Bodoni-ish via CSS. Real logo files exist on the old Desktop (`barebloom black ink.png`,
`Barebloom white ink.jpeg`) — not yet wired in.

---

## 5. Status

**Done:** full BAREBLOOM rebrand, single-product focus, green identity, custom mega-nav, split
feature panels with real brand photos, custom footer, value props, collection page, hero fixed
(landscape image at full quality).

**Pending / next:**
- **Login/checkout branding** (logo + green color on the hosted customer-accounts page): needs the
  "builder" app to also have `write_checkout_branding_settings`, `read_checkout_branding_settings`,
  `write_files`, then do it via the Checkout Branding GraphQL API. (Store rename already fixed the
  "goop"→BAREBLOOM text.)
- Swap the text wordmark for the **real logo image** (files on old Desktop).
- Client will **add real products** later — they'll populate grids automatically once added in admin.
- Optional: search page / 404 / mobile polish.

---

## 6. Continue on the new laptop

1. Install: **Node.js**, **git**, **Claude Code** (optional: Shopify CLI, ffmpeg for image resizing).
2. Get the code (see transfer options the assistant gives — GitHub clone or copy the folder).
3. Put the **Admin API token** in an env var (`SHPAT`) or paste it to Claude when deploying — never commit it.
4. Open Claude Code in this folder; it can read this HANDOFF + the memory notes to pick up context.
5. Reconnect Higgsfield: the `.mcp.json` is in the repo → run `/mcp` → authenticate.

The live store and all themes are already on Shopify — nothing to "move" there; just log in.
