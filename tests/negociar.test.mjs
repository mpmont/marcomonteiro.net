// A regra de língua vive só no .htaccess; aqui testa-se essa mesma regex.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const htaccess = readFileSync(new URL('../public/.htaccess', import.meta.url), 'utf8');
const m = htaccess.match(/HTTP:Accept-Language\} "([^"]+)"/);
const lingua = (h) => (m && new RegExp(m[1], 'i').test(h) ? 'pt' : 'en');

test('a regex existe no .htaccess', () => assert.ok(m));

const casos = [
  ['en-US,en;q=0.9,pt;q=0.8', 'en'],
  ['pt-BR,pt;q=0.9', 'pt'],
  ['fr-FR,fr;q=0.9', 'en'],
  ['fr,pt;q=0.5,en;q=0.3', 'pt'],
  ['', 'en'],
  ['ptx', 'en'],
  ['pt-PT', 'pt'],
  ['PT-pt', 'pt'],
  ['en', 'en'],
  ['de, pt-PT;q=0.8', 'pt'],
  ['en-GB, pt-PT;q=0.8', 'en'],
  ['*', 'en'],
];
for (const [h, l] of casos) test(`Accept-Language "${h}" → ${l}`, () => assert.equal(lingua(h), l));

test('a raiz reencaminha com 302 para /pt/ e depois /en/', () => {
  assert.match(htaccess, /RewriteRule \^\$ \/pt\/ \[R=302,L\]\s*\n\s*RewriteRule \^\$ \/en\/ \[R=302,L\]/);
});

test('a resposta de / varia com a língua e não fica em cache', () => {
  assert.match(htaccess, /<If "%\{REQUEST_URI\} == '\/'">[\s\S]*Vary "Accept-Language"[\s\S]*no-store[\s\S]*<\/If>/);
});

// GitHub Pages não lê o .htaccess: /lingua.js faz o mesmo no browser e tem de concordar com a regex.
import vm from 'node:vm';
const linguaJs = readFileSync(new URL('../public/lingua.js', import.meta.url), 'utf8');
const noBrowser = (h) => {
  let destino;
  const languages = h.split(',').map((x) => x.split(';')[0].trim()).filter(Boolean);
  vm.runInNewContext(linguaJs, {
    navigator: { languages, language: languages[0] },
    location: { search: '', hash: '', replace: (u) => { destino = u; } },
  });
  return destino;
};
for (const [h, l] of casos) {
  test(`lingua.js com "${h}" → /${l}/ (igual ao .htaccess)`, () => {
    assert.equal(noBrowser(h), `/${l}/`);
    assert.equal(lingua(h), l);
  });
}
