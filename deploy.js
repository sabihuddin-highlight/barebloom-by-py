/* BAREBLOOM — deploy changed theme files to the live Shopify theme via the Admin API.
 *
 * Usage:
 *   SHPAT=shpat_xxx node deploy.js            # deploy (PUT changed + DELETE pruned)
 *   SHPAT=shpat_xxx node deploy.js --dry-run  # print the plan, change nothing
 *
 * The token is read from the SHPAT env var and never written to disk.
 * Deploy is reliable via the Admin API (the Shopify CLI silently fails to
 * overwrite JSON templates here — see HANDOFF.md).
 */
const fs = require('fs');
const path = require('path');

const TOKEN = process.env.SHPAT;
const STORE = 'goop-7khxjxip.myshopify.com';
const THEME = 150877503649;
const API = '2024-10';
const DRY = process.argv.includes('--dry-run');

// Theme files changed/added this session -> PUT (paths are repo-relative under theme/).
const PUT_FILES = [
  'assets/goop-custom.css',
  'assets/barebloom-mega-nav.js',
  'sections/barebloom-feature.liquid',
  'sections/barebloom-footer.liquid',
  'sections/footer-group.json',
  'sections/goop-mega-nav.liquid',
  'sections/goop-product-grid.liquid',
  'sections/goop-value-props.liquid',
];

// Orphaned assets pruned from the repo -> DELETE from the live theme too.
const DELETE_KEYS = [
  'bb-feature-beauty.jpg', 'bb-feature-fashion.jpg', 'bb-feature-wellness.jpg',
  'goop-cat-beauty-v2.jpg', 'goop-cat-beauty.jpg', 'goop-cat-gwyn-v2.jpg', 'goop-cat-gwyn.jpg',
  'goop-cat-olympus1.jpg', 'goop-cat-olympus2.jpg', 'goop-edit-olympus.jpg',
  'goop-edit-skincare-v2.jpg', 'goop-edit-skincare-v3.jpg', 'goop-edit-skincare.jpg',
  'goop-edit-style-v2.jpg', 'goop-edit-style-v3.jpg', 'goop-edit-style.jpg',
  'goop-edit-wellness-v2.jpg', 'goop-edit-wellness-v3.jpg', 'goop-edit-wellness.jpg',
  'goop-hero-olympus.jpg', 'goop-hero-v2.jpg', 'goop-hero-v3.jpg', 'goop-hero.jpg',
  'goop-marble.jpg', 'goop-podcast-v2.jpg', 'goop-podcast-v3.jpg', 'goop-podcast.jpg',
  'p-adaptogen.jpg', 'p-bathsoak.jpg', 'p-blanket.jpg', 'p-candle.jpg', 'p-cream.jpg',
  'p-diffuser.jpg', 'p-lipbalm.jpg', 'p-mask.jpg', 'p-multivitamin.jpg', 'p-oil.jpg',
  'p-perfume.jpg', 'p-serum.jpg', 'p-sleep.jpg', 'p-sweater.jpg', 'p-tote.jpg', 'p-trouser.jpg',
].map((f) => 'assets/' + f);

const base = `https://${STORE}/admin/api/${API}/themes/${THEME}/assets.json`;
const headers = { 'X-Shopify-Access-Token': TOKEN, 'Content-Type': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function putAsset(key) {
  const file = path.join('theme', key);
  if (!fs.existsSync(file)) throw new Error(`missing local file: ${file}`);
  const value = fs.readFileSync(file, 'utf8');
  if (DRY) return console.log(`  [dry] PUT    ${key} (${value.length} bytes)`);
  const res = await fetch(base, { method: 'PUT', headers, body: JSON.stringify({ asset: { key, value } }) });
  if (!res.ok) throw new Error(`PUT ${key} -> ${res.status} ${await res.text()}`);
  console.log(`  PUT    ${key}  ✓`);
}

async function deleteAsset(key) {
  if (DRY) return console.log(`  [dry] DELETE ${key}`);
  const res = await fetch(`${base}?asset[key]=${encodeURIComponent(key)}`, { method: 'DELETE', headers });
  if (res.ok) return console.log(`  DELETE ${key}  ✓`);
  if (res.status === 404) return console.log(`  DELETE ${key}  (already gone)`);
  throw new Error(`DELETE ${key} -> ${res.status} ${await res.text()}`);
}

(async () => {
  if (!TOKEN && !DRY) {
    console.error('ERROR: SHPAT env var not set. Run:  SHPAT=shpat_xxx node deploy.js');
    process.exit(1);
  }
  console.log(`${DRY ? '[DRY RUN] ' : ''}Deploying to theme ${THEME} on ${STORE}\n`);
  console.log(`Uploading ${PUT_FILES.length} files:`);
  for (const key of PUT_FILES) { await putAsset(key); await sleep(550); }
  console.log(`\nDeleting ${DELETE_KEYS.length} pruned assets:`);
  for (const key of DELETE_KEYS) { await deleteAsset(key); await sleep(550); }
  console.log(`\n${DRY ? 'Dry run complete — nothing changed.' : 'Deploy complete.'}`);
})().catch((e) => { console.error('\nDEPLOY FAILED:', e.message); process.exit(1); });
