// Percorre a página secção a secção e tira capturas do ecrã (estado depois das animações).
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://127.0.0.1:4321/pt/';
const out = process.argv[3] ?? 'shots';
const larguras = (process.argv[4] ?? '360,1280').split(',').map(Number);
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
for (const w of larguras) {
  const h = w < 800 ? 800 : 1000;
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(url); await p.waitForTimeout(1800);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  let i = 0;
  for (let y = 0; y < total; y += Math.round(h * 0.9)) {
    await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
    await p.waitForTimeout(2300);
    await p.screenshot({ path: `${out}/s${w}-${String(i++).padStart(2, '0')}.png` });
  }
  console.log(w, 'capturas', i);
  await p.close();
}
await b.close();
