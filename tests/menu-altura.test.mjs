// O painel do menu cabe sempre na altura do ecrã, sem scroll, em portáteis, desktops e telemóveis.
// Serve o dist/ com o servir-dist (mesmos cabeçalhos do Apache) e abre o menu no Chrome.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const PORTA = 4398;
let servidor, browser;

before(async () => {
  servidor = spawn('node', ['scripts/servir-dist.mjs', String(PORTA)], { stdio: 'pipe' });
  await new Promise((ok) => servidor.stdout.once('data', ok));
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
});
after(async () => { await browser?.close(); servidor?.kill(); });

const ecras = [[1280, 720], [1366, 768], [1440, 800], [1536, 864], [1920, 1080], [2560, 1080], [1024, 600], [390, 844], [360, 640], [844, 390]];

for (const lang of ['pt', 'en']) {
  for (const [w, h] of ecras) {
    test(`menu ${lang} cabe em ${w}x${h}`, async () => {
      const p = await browser.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
      await p.goto(`http://127.0.0.1:${PORTA}/${lang}/`);
      await p.click('.menu-btn');
      const r = await p.evaluate(() => {
        const m = document.getElementById('menu');
        const ultimo = m.querySelector('li:last-child a').getBoundingClientRect();
        const fechar = m.querySelector('.menu-fechar').getBoundingClientRect();
        const primeiro = m.querySelector('li:first-child a').getBoundingClientRect();
        return { scroll: m.scrollHeight - m.clientHeight, fundo: ultimo.bottom, alto: innerHeight, sobrepoe: primeiro.top < fechar.bottom, tamanho: parseFloat(getComputedStyle(m.querySelector('li a')).fontSize) };
      });
      await p.close();
      assert.ok(r.scroll <= 0, `painel com scroll de ${r.scroll}px (letra ${r.tamanho}px)`);
      assert.ok(r.fundo <= r.alto, `último link acaba em ${r.fundo}px, ecrã tem ${r.alto}px`);
      assert.ok(!r.sobrepoe, 'links por baixo do botão Fechar');
      assert.ok(r.tamanho >= 28, `letra demasiado pequena: ${r.tamanho}px`);
    });
  }
}
