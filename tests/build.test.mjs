// Testes sobre o resultado do build (dist/). Correr com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const SITE = 'https://marcomonteiro.net';
const ler = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');
const pt = () => ler('pt/index.html');
const en = () => ler('en/index.html');
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const IDS = ['consultoria', 'casos', 'formacao', 'sobre', 'contacto', 'contacto-consultoria', 'contacto-formacao', 'conteudo', 'privacidade'];

test('html lang por língua', () => {
  assert.match(pt(), /<html lang="pt-PT"/);
  assert.match(en(), /<html lang="en"/);
});

test('canonical por língua', () => {
  assert.ok(pt().includes(`<link rel="canonical" href="${SITE}/pt/">`));
  assert.ok(en().includes(`<link rel="canonical" href="${SITE}/en/">`));
});

test('hreflang pt-PT, en e x-default nas duas páginas', () => {
  for (const html of [pt(), en()]) {
    assert.ok(html.includes(`<link rel="alternate" hreflang="pt-PT" href="${SITE}/pt/">`));
    assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${SITE}/en/">`));
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${SITE}/">`));
  }
});

test('og:image e og:locale por língua', () => {
  assert.ok(pt().includes(`<meta property="og:image" content="${SITE}/og.png">`));
  assert.ok(en().includes(`<meta property="og:image" content="${SITE}/og-en.png">`));
  assert.ok(pt().includes('<meta property="og:locale" content="pt_PT">'));
  assert.ok(en().includes('<meta property="og:locale" content="en_GB">'));
});

test('as secções têm os mesmos ids nas duas línguas', () => {
  const a = ids(pt()), b = ids(en());
  for (const id of IDS) {
    assert.ok(a.has(id), `pt sem #${id}`);
    assert.ok(b.has(id), `en sem #${id}`);
  }
  assert.deepEqual([...a].sort(), [...b].sort());
});

test('sitemap com as duas línguas e alternates', () => {
  const s = ler('sitemap.xml');
  assert.ok(s.includes(`<loc>${SITE}/pt/</loc>`));
  assert.ok(s.includes(`<loc>${SITE}/en/</loc>`));
  assert.match(s, /xhtml:link rel="alternate" hreflang="en" href="https:\/\/marcomonteiro\.net\/en\/"/);
});

test('raiz de recurso: refresh para /en/ e links para as duas', () => {
  assert.ok(existsSync(new URL('../dist/index.html', import.meta.url)));
  const r = ler('index.html');
  assert.ok(r.includes('<meta http-equiv="refresh" content="0; url=/en/">'));
  assert.ok(r.includes('href="/pt/"'));
  assert.ok(r.includes('href="/en/"'));
});
