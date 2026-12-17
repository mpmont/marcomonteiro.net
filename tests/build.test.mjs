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

// ---- Conteúdo das coleções (Task 3)
const conta = (html, re) => (html.match(re) ?? []).length;

test('EN tem os mesmos casos e linhas de percurso que PT', () => {
  assert.ok(conta(pt(), /<article class="caso"/g) > 0);
  assert.equal(conta(en(), /<article class="caso"/g), conta(pt(), /<article class="caso"/g));
  assert.equal(conta(en(), /<li>\s*<h3>/g), conta(pt(), /<li>\s*<h3>/g));
  assert.ok(conta(pt(), /<th scope="row">/g) > 0);
  assert.equal(conta(en(), /<th scope="row">/g), conta(pt(), /<th scope="row">/g));
});

test('EN não tem os textos PT das coleções', () => {
  for (const s of ['O marketplace está lento', 'Ligar empresas e profissionais', 'Pós-graduação em Cibersegurança', 'Trabalhar com o Marco']) {
    assert.ok(pt().includes(s), `PT devia ter "${s}"`);
    assert.ok(!en().includes(s), `EN tem "${s}"`);
  }
});

test('recomendações EN: nota de tradução e lang certo', () => {
  assert.ok(en().includes('(translated from Portuguese)'));
  assert.ok(!en().includes('lang="pt-PT"><p>“Working'), 'citação traduzida marcada como PT');
  assert.ok(pt().includes('(traduzido do inglês)'));
});

// ---- Componentes e seletor (Task 4)
test('EN não tem textos PT dos componentes', () => {
  for (const s of ['Saltar para o conteúdo', 'O que me costumam dizer', 'Conte-me', 'Fechar', 'Privacidade', 'Alguns casos reais', 'Formação técnica', 'Comecei no design', 'Página de produto', 'Ilustração']) {
    assert.ok(!en().includes(s), `EN tem "${s}"`);
  }
  assert.ok(en().includes('Skip to content'));
});

test('seletor: dois links para a outra língua em cada página', () => {
  const sel = (html) => [...html.matchAll(/<a\b[^>]*data-lingua[^>]*>/g)].map((m) => m[0]);
  const p = sel(pt()), e = sel(en());
  assert.equal(p.length, 2); assert.equal(e.length, 2);
  for (const a of p) { assert.match(a, /href="\/en\/"/); assert.match(a, /hreflang="en"/); }
  for (const a of e) { assert.match(a, /href="\/pt\/"/); assert.match(a, /hreflang="pt-PT"/); }
});

test('contactos EN: WhatsApp e assunto do email em inglês', () => {
  const wa = [...en().matchAll(/href="https:\/\/wa\.me\/351917057804\?text=([^"]+)"/g)].map((m) => decodeURIComponent(m[1]));
  assert.equal(wa.length, 2);
  for (const t of wa) assert.ok(t.startsWith('Hi Marco, I saw your website and would like to talk about '), t);
  assert.ok(en().includes('subject=Consulting%20request'));
  assert.ok(en().includes('subject=Training%20request'));
});

// ---- 404 (Task 5)
test('404 bilingue com links para as duas línguas', () => {
  const h = ler('404.html');
  assert.match(h, /<html lang="en"/);
  assert.ok(h.includes('This page does not exist.'));
  assert.ok(h.includes('Esta página não existe.'));
  assert.ok(h.includes('href="/en/"'));
  assert.ok(h.includes('href="/pt/"'));
  assert.ok(!h.includes('rel="canonical"'));
});

// ---- Acessibilidade do seletor (revisão final): o nome acessível contém o texto visível (WCAG 2.5.3)
test('seletor: aria-label começa pelo texto visível', () => {
  for (const html of [pt(), en()]) {
    for (const m of html.matchAll(/<a\b[^>]*data-lingua[^>]*>([^<]+)<\/a>/g)) {
      const label = m[0].match(/aria-label="([^"]+)"/)?.[1];
      assert.ok(label?.startsWith(m[1].trim()), `aria-label "${label}" não contém "${m[1]}"`);
    }
  }
});

test('recomendação do Emerson em EN é o original, sem nota de tradução', () => {
  const h = en();
  const i = h.indexOf('Marco is a great asset in any organization');
  assert.ok(i > 0, 'falta o texto original');
  const fig = h.slice(i, h.indexOf('</figure>', i));
  assert.ok(fig.includes('Emerson Nunes'));
  assert.ok(!fig.includes('translated'));
});
