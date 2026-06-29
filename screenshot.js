// Device QA: screenshot the live BAREBLOOM store on laptop + mobile.
// Usage: STOREPASS=xxxx node screenshot.js
const { chromium } = require('playwright');
const fs = require('fs');

const STORE = 'https://goop-7khxjxip.myshopify.com';
const PASS = process.env.STOREPASS;

const DEVICES = [
  { name: 'laptop', viewport: { width: 1440, height: 900 }, mobile: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, mobile: true },
];
const PAGES = [
  ['home', '/'],
  ['pdp', '/products/moisture-shampoo'],
];

(async () => {
  fs.mkdirSync('scratch-shots', { recursive: true });
  const browser = await chromium.launch();
  for (const d of DEVICES) {
    const ctx = await browser.newContext({
      viewport: d.viewport,
      deviceScaleFactor: 2,
      isMobile: d.mobile,
      hasTouch: d.mobile,
      userAgent: d.mobile
        ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
        : undefined,
    });
    const page = await ctx.newPage();
    // Unlock the storefront password gate once per context.
    await page.goto(STORE + '/', { waitUntil: 'domcontentloaded' });
    const pw = await page.$('input[name="password"], input[type="password"]');
    if (pw) {
      await pw.fill(PASS || '');
      await Promise.all([
        page.waitForLoadState('networkidle').catch(() => {}),
        page.keyboard.press('Enter'),
      ]);
      await page.waitForTimeout(1200);
    }
    const stillLocked = await page.$('input[name="password"], input[type="password"]');
    if (stillLocked) { console.log('PASSWORD_FAILED on', d.name); await ctx.close(); continue; }

    for (const [label, path] of PAGES) {
      await page.goto(STORE + path, { waitUntil: 'networkidle' }).catch(() => {});
      await page.waitForTimeout(1600);
      const out = `scratch-shots/${label}-${d.name}.png`;
      await page.screenshot({ path: out, fullPage: true });
      console.log('shot:', out);
    }
    await ctx.close();
  }
  await browser.close();
  console.log('DONE');
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
