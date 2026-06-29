/* BAREBLOOM — deploy changed theme files to the live Shopify theme via the Admin API.
 *
 * Usage:
 *   SHPAT=shpat_xxx node deploy.js            # deploy (PUT changed + DELETE pruned)
 *   SHPAT=shpat_xxx node deploy.js --dry-run  # print the plan, change nothing
 *
 * Edit PUT_FILES / DELETE_KEYS to match the current change set before running.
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

// Theme files changed/added this round -> PUT (paths are repo-relative under theme/).
const PUT_FILES = [
  'sections/goop-mega-nav.liquid',     // nav trimmed to "shop" + hair panel
  'templates/index.json',              // feature panels zigzag (right/left/right)
  'sections/header-group.json',        // announcement bar removed
  'sections/barebloom-feature.liquid', // premium restyle (floating frame, scrim, text-link CTA)
  'sections/goop-value-props.liquid',  // bigger text + green hairlines
  'assets/goop-custom.css',            // removed cart icon size hack
  'assets/icon-cart.svg',              // matched 18x19 bag icon
  'assets/icon-cart-empty.svg',        // matched 18x19 bag icon
];

// Assets removed -> DELETE from the live theme too.
const DELETE_KEYS = [
  'assets/barebloom-mega-nav.js',      // toggle JS no longer used (was deployed earlier)
];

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
  console.log(`Uploading ${PUT_FILES.length} file(s):`);
  for (const key of PUT_FILES) { await putAsset(key); await sleep(550); }
  if (DELETE_KEYS.length) {
    console.log(`\nDeleting ${DELETE_KEYS.length} asset(s):`);
    for (const key of DELETE_KEYS) { await deleteAsset(key); await sleep(550); }
  }
  console.log(`\n${DRY ? 'Dry run complete — nothing changed.' : 'Deploy complete.'}`);
})().catch((e) => { console.error('\nDEPLOY FAILED:', e.message); process.exit(1); });
