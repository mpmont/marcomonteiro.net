// Testa o menu: teclado, Esc, clique num link, botão fixo visível noutras secções e sem JS.
import { chromium } from 'playwright';
// Uso: node scripts/menu.mjs [url] [pasta]
import { mkdirSync } from 'node:fs';
const URL_ = process.argv[2] ?? 'http://127.0.0.1:4322/pt/';
const S = process.argv[3] ?? 'shots';
mkdirSync(S, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [w, h] of [[360, 800], [1280, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${S}/menu-fechado-${w}.png` });
  // teclado: foco no botão (o seletor de língua vem antes dele), Enter, Tab entra no menu
  await p.evaluate(() => document.querySelector('.menu-btn').focus());
  const foco1 = await p.evaluate(() => document.activeElement.textContent.trim());
  await p.keyboard.press('Enter'); await p.waitForTimeout(600);
  const aberto = await p.evaluate(() => document.getElementById('menu').matches(':popover-open'));
  await p.screenshot({ path: `${S}/menu-aberto-${w}.png` });
  await p.keyboard.press('Tab'); const foco2 = await p.evaluate(() => document.activeElement.textContent.trim());
  await p.keyboard.press('Tab'); const foco3 = await p.evaluate(() => document.activeElement.textContent.trim());
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const r1 = await p.evaluate(() => [document.getElementById('menu').matches(':popover-open'), document.activeElement.textContent.trim()]);
  // clique num link: fecha e vai para a secção
  await p.click('.menu-btn'); await p.waitForTimeout(500);
  await p.click('.menu a[href="#formacao"]'); await p.waitForTimeout(1500);
  const r2 = await p.evaluate(() => [document.getElementById('menu').matches(':popover-open'), Math.round(document.getElementById('formacao').getBoundingClientRect().top)]);
  // botão visível noutras secções
  await p.screenshot({ path: `${S}/menu-formacao-${w}.png` });
  console.log(w, { foco1, aberto, foco2, foco3, escFecha: !r1[0], focoVolta: r1[1], linkFecha: !r2[0], formacaoTop: r2[1] });
  await p.close();
}
const q = await b.newPage({ javaScriptEnabled: false });
await q.goto(URL_); await q.click('.menu-btn'); await q.waitForTimeout(300);
console.log('sem JS abre:', await q.evaluate(() => document.getElementById('menu').matches(':popover-open')));
await q.keyboard.press('Escape'); console.log('sem JS Esc fecha:', !(await q.evaluate(() => document.getElementById('menu').matches(':popover-open'))));
await b.close();
