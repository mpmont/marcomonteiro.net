// Gera a imagem de partilha (1200x630) e o apple-touch-icon a partir de HTML, com as fontes do site.
// Uso: com o servidor de dev a correr, node scripts/gerar-imagens.mjs
import { chromium } from 'playwright';
const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const css = `
@font-face{font-family:A;src:url(${base}/fonts/anybody.woff2);font-weight:300 900;font-stretch:50% 150%}
@font-face{font-family:F;src:url(${base}/fonts/figtree.woff2);font-weight:400 700}
html,body{margin:0}`;
const og = `<!doctype html><style>${css}
body{width:1200px;height:630px;background:#4B3FC4;color:#fff;font-family:A;box-sizing:border-box;padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between}
h1{margin:0;font-weight:800;font-variation-settings:"wdth" 72;font-size:206px;line-height:.86;letter-spacing:-.02em}
p{margin:0;font-weight:700;font-variation-settings:"wdth" 88;font-size:60px;line-height:1.02;max-width:17em;text-wrap:balance}
.x{color:#FFC53D}</style>
<h1>Marco Monteiro</h1><p>{frase}</p>`;
const ogPt = og.replace('{frase}', 'Ajudo empresas a perceber o que está mal no seu software e a corrigi-lo.');
const ogEn = og.replace('{frase}', 'I help companies find out what is wrong with their software and fix it.');
const icon = `<!doctype html><style>${css}
body{width:180px;height:180px;background:#4B3FC4;display:grid;place-items:center}
b{font-family:A;font-weight:850;font-variation-settings:"wdth" 72;font-size:150px;line-height:1;color:#FFC53D;transform:translateY(4px)}</style><b>M</b>`;
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
for (const [html, w, h, out] of [[ogPt, 1200, 630, 'public/og.png'], [ogEn, 1200, 630, 'public/og-en.png'], [icon, 180, 180, 'public/apple-touch-icon.png']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  // servida na mesma origem que as fontes
  await p.route(base + '/__img', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html }));
  await p.goto(base + '/__img');
  const ok = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].map((f) => f.family + ':' + f.status); });
  console.log(out, ok.join(' '));
  await p.screenshot({ path: out });
  await p.close();
}
await b.close();
