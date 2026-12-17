// Verificações automáticas: CSP/consola, teclado e foco, links, âncoras, sem JS, movimento reduzido.
import { chromium } from 'playwright';
// Uso: node scripts/verificar.mjs http://127.0.0.1:4322/pt/  (ou …/en/)
const url = process.argv[2] ?? 'http://127.0.0.1:4322/pt/';
const lang = new URL(url).pathname.startsWith('/en/') ? 'en' : 'pt';
const T = {
  pt: { skip: 'Saltar para o conteúdo', wa: 'Olá Marco, vi o seu site e gostava de falar sobre ', accept: 'pt-PT,pt;q=0.9' },
  en: { skip: 'Skip to content', wa: 'Hi Marco, I saw your website and would like to talk about ', accept: 'en-GB,en;q=0.9' },
}[lang];
console.log(`Língua: ${lang}`);
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' });
const ok = (c, m) => console.log(c ? '  ok ' : '  FALHA', m);

// 1. Consola e CSP
{
  const p = await b.newPage();
  const erros = [];
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) erros.push(m.text()); });
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(url); await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(1500);
  console.log('Consola/CSP'); ok(erros.length === 0, `erros na consola: ${erros.length}`); erros.forEach((e) => console.log('     ', e));
  const ext = await p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).filter((n) => !n.startsWith(location.origin)));
  ok(ext.length === 0, `pedidos a terceiros: ${ext.length}`);
  ok(await p.evaluate(() => document.cookie === ''), 'sem cookies');
  await p.close();
}

// 2. Teclado: percorre tudo com Tab, verifica foco visível
{
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto(url); await p.waitForTimeout(300);
  const focaveis = await p.evaluate(() => [...document.querySelectorAll('a[href], button, summary, [tabindex]:not([tabindex="-1"])')].filter((e) => e.checkVisibility()).length);
  const vistos = []; let invisivel = [];
  for (let i = 0; i < focaveis + 2; i++) {
    await p.keyboard.press('Tab');
    const r = await p.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      e.dataset.vf ??= String(Math.random());
      const s = getComputedStyle(e);
      return { id: e.dataset.vf, t: (e.textContent || e.getAttribute('href') || '').trim().slice(0, 40), outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 };
    });
    if (!r) continue; vistos.push(r.id); if (!r.outline) invisivel.push(r.t);
  }
  console.log('Teclado'); ok(new Set(vistos).size >= focaveis - 1, `focáveis alcançados com Tab: ${new Set(vistos).size}/${focaveis}`);
  ok(invisivel.length === 0, `sem foco visível: ${invisivel.join(' | ') || 'nenhum'}`);
  // Saltar para o conteúdo
  await p.goto(url); await p.keyboard.press('Tab');
  ok((await p.evaluate(() => document.activeElement.textContent)) === T.skip, `primeiro Tab = "${T.skip}"`);
  await p.close();
}

// 3. Links e âncoras
{
  const p = await b.newPage();
  await p.goto(url);
  const links = await p.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
  console.log('Links');
  for (const h of links.filter((h) => h.startsWith('#'))) ok(await p.$(h) !== null, `âncora ${h}`);
  const wa = links.filter((h) => h.startsWith('https://wa.me/'));
  for (const h of wa) ok(/^https:\/\/wa\.me\/351917057804\?text=/.test(h) && decodeURIComponent(h.split('text=')[1]).startsWith(T.wa), `WhatsApp: ${decodeURIComponent(h.split('text=')[1])}`);
  for (const h of links.filter((h) => h.startsWith('mailto:'))) ok(true, `email: ${decodeURIComponent(h)}`);
  for (const h of links.filter((h) => h.startsWith('http') && !h.includes('wa.me'))) console.log('     externo:', h);
  const texto = await p.evaluate(() => document.documentElement.outerHTML);
  ok(!/917\s?057\s?804/.test(texto.replace(/https:\/\/wa\.me\/351917057804/g, '')), 'número não aparece escrito fora do link wa.me');
  ok(!texto.includes('telephone'), 'sem telefone nos dados estruturados');
  // Links diretos. "/#formacao" é o formato antigo (emails já enviados): o servidor reencaminha pela língua.
  const raiz = new URL('/', url).href;
  for (const a of [`${url}#consultoria`, `${url}#formacao`, `${url}#contacto-formacao`, `${raiz}#formacao`]) {
    // página nova, como quem abre o link de um email
    const q = await b.newPage({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { 'Accept-Language': T.accept } });
    await q.goto(a); await q.waitForTimeout(1200);
    const id = a.split('#')[1];
    const { top, fim, caminho } = await q.evaluate((id) => ({ top: document.getElementById(id).getBoundingClientRect().top, fim: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2, caminho: location.pathname }), id);
    await q.close();
    ok(caminho === `/${lang}/`, `${a} fica em /${lang}/ (${caminho})`);
    ok((top >= -2 && top < 60) || (fim && top >= 0 && top < 400), `${a} abre no sítio (top=${Math.round(top)}px${fim ? ', fim da página' : ''})`);
  }
  await p.close();
}

// 4. Sem JavaScript
{
  const p = await b.newPage({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  await p.goto(url); await p.waitForTimeout(500);
  const r = await p.evaluate(() => {
    const ocultos = [...document.querySelectorAll('main *, header *')].filter((e) => {
      const s = getComputedStyle(e); return e.textContent.trim() && !e.closest('.sr, [aria-hidden]') && (s.opacity === '0' || s.visibility === 'hidden') && !e.matches('.x, .dors-antes');
    });
    return { ocultos: ocultos.map((e) => e.className || e.tagName), casos: document.querySelectorAll('.caso').length, barras: [...document.querySelectorAll('.mkt-barra')].map((b) => getComputedStyle(b).transform) };
  });
  console.log('Sem JavaScript'); ok(r.ocultos.length === 0, `texto escondido: ${r.ocultos.join(', ') || 'nenhum'}`);
  ok(r.casos > 0 && r.barras.every((t) => t === 'none'), `${r.casos} casos e ${r.barras.length} barras no estado final`);
  await p.close();
}

// 5. Movimento reduzido: estado final logo à primeira
{
  const p = await b.newPage({ reducedMotion: 'reduce' });
  await p.goto(url); await p.waitForTimeout(50);
  const anim = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  console.log('prefers-reduced-motion'); ok(anim === 0, `animações a correr: ${anim}`);
  await p.close();
}
await b.close();
