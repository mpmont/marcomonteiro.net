// Os scripts de verificação não podem abrir "/" (reencaminha) nem chegar ao botão Menu por contagem de Tabs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = (f) => readFileSync(new URL(`../scripts/${f}`, import.meta.url), 'utf8');

for (const f of ['shots.mjs', 'secoes.mjs', 'fluidez.mjs', 'menu.mjs']) {
  test(`${f} não usa a raiz "/" por defeito`, () => {
    assert.doesNotMatch(src(f), /'http:\/\/127\.0\.0\.1:43\d\d\/'/);
  });
}

test('menu.mjs foca o botão Menu diretamente (o seletor de língua vem antes)', () => {
  assert.match(src('menu.mjs'), /\.menu-btn'\)\.focus\(\)|focus\('\.menu-btn'\)/);
});
