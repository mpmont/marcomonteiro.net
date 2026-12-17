// Capturas a várias larguras. Uso: node scripts/shots.mjs [url] [pasta] [ms]
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://127.0.0.1:4321/pt/';
const out = process.argv[3] ?? 'shots';
const wait = Number(process.argv[4] ?? 2200);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
for (const w of [360, 768, 1280, 1920]) {
  const page = await browser.newPage({ viewport: { width: w, height: w < 800 ? 800 : 1000 }, deviceScaleFactor: 1 });
  await page.goto(url);
  await page.waitForTimeout(wait);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(w, 'scrollWidth', sw, sw > w ? 'SCROLL HORIZONTAL' : 'ok');
  await page.screenshot({ path: `${out}/full-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${out}/fold-${w}.png` });
  await page.close();
}
await browser.close();
