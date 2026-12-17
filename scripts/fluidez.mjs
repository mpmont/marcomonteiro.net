// Mede frames com CPU limitado 4x: animação do topo, scroll pela página e casos.
import { chromium } from 'playwright';
const url = process.argv[2] ?? 'http://127.0.0.1:4322/pt/';
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const cdp = await p.context().newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.addInitScript(() => {
  window.__f = []; let last = performance.now();
  const loop = (t) => { window.__f.push(t - last); last = t; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
const resumo = async (nome) => {
  const f = await p.evaluate(() => { const f = window.__f.slice(2); window.__f = []; return f; });
  const lentos = f.filter((d) => d > 1000 / 60 * 1.5).length;
  const s = [...f].sort((a, b) => a - b);
  console.log(`${nome}: ${f.length} frames, ${(1000 / (f.reduce((a, b) => a + b, 0) / f.length)).toFixed(0)} fps médios, p95 ${s[Math.floor(s.length * 0.95)].toFixed(1)} ms, frames >25 ms: ${lentos} (${(100 * lentos / f.length).toFixed(1)}%)`);
};
await p.goto(url); await p.waitForTimeout(1800); await resumo('Topo (correção das letras)');
const h = await p.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 40) { await p.mouse.wheel(0, 40); await p.waitForTimeout(16); }
await resumo('Scroll pela página toda (faixas, títulos, casos)');
await b.close();
