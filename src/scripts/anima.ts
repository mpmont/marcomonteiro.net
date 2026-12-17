// Animações dos casos (Web Animations API).
// Sem JS ou com prefers-reduced-motion, tudo fica no estado final (o do CSS).
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;



const mola = 'cubic-bezier(.2,.9,.25,1.15)';

const preparar: Record<string, (el: Element) => Animation[]> = {
  mkt(el) {
    const anims: Animation[] = [];
    el.querySelectorAll<HTMLElement>('.mkt-barra').forEach((b) => {
      // 1 s real = 100 ms: a escala está no tempo e no comprimento
      const ms = b.classList.contains('v19') ? 1900 : b.classList.contains('v8') ? 800 : b.classList.contains('v19d') ? 190 : 8;
      // a barra "depois da correção" só aparece quando a queixa acaba de "carregar"
      const delay = b.classList.contains('v19d') ? 2300 : 0;
      anims.push(b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: ms, delay, easing: 'linear', fill: 'backwards' }));
      const rot = b.nextElementSibling as HTMLElement;
      anims.push(rot.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: 200, delay: delay + ms, fill: 'backwards' }));
    });
    return anims;
  },
  dors(el) {
    const anims: Animation[] = [];
    el.querySelectorAll<HTMLElement>('li.dup').forEach((li, i) => {
      const delay = 700 + i * 220;
      const antes = li.querySelector('.dors-antes')!;
      const depois = li.querySelector('.dors-depois')!;
      const dorsal = li.querySelector('.dorsal')!;
      anims.push(antes.animate([
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-70%)' },
      ], { duration: 380, delay, easing: 'ease-in', fill: 'backwards' }));
      anims.push(depois.animate([
        { opacity: 0, transform: 'translateY(70%)' },
        { opacity: 1, transform: 'none' },
      ], { duration: 480, delay: delay + 160, easing: mola, fill: 'backwards' }));
      anims.push(dorsal.animate([
        { outlineColor: 'var(--coral)' },
        { outlineColor: 'transparent' },
      ], { duration: 300, delay: delay + 160, fill: 'backwards' }));
    });
    return anims;
  },
  rede(el) {
    const anims: Animation[] = [];
    el.querySelectorAll('circle').forEach((c, i) => {
      anims.push(c.animate([{ transform: 'scale(0)' }, { transform: 'none' }],
        { duration: 420, delay: i * 70, easing: mola, fill: 'backwards' }));
    });
    el.querySelectorAll('line').forEach((l, i) => {
      anims.push(l.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: 500, delay: 650 + i * 90, easing: 'ease-out', fill: 'backwards' }));
    });
    return anims;
  },
};

if (!reduz && 'IntersectionObserver' in window) {
  const estado = new Map<Element, { anims: Animation[]; correu: boolean }>();

  // Ao entrar no ecrã: estado inicial, em pausa. Bem à vista: corre uma vez.
  // Se a pessoa passar depressa e a animação não chegar a correr, salta para o fim.
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      let st = estado.get(e.target);
      if (e.isIntersecting && !st) {
        const tipo = (e.target as HTMLElement).dataset.anim!;
        const anims = preparar[tipo]?.(e.target) ?? [];
        anims.forEach((a) => a.pause());
        st = { anims, correu: false };
        estado.set(e.target, st);
      }
      if (!st || st.correu) continue;
      if (e.intersectionRatio >= 0.45) {
        st.anims.forEach((a) => a.play());
        st.correu = true;
        io.unobserve(e.target);
      } else if (!e.isIntersecting) {
        st.anims.forEach((a) => a.finish());
        st.correu = true;
        io.unobserve(e.target);
      }
    }
  }, { threshold: [0, 0.45] });

  document.querySelectorAll('[data-anim]').forEach((el) => io.observe(el));
}

// Links diretos (/#formacao, enviados por email): quando as fontes chegam, o texto
// muda de altura e a âncora fica desviada. Volta a alinhar, se a pessoa ainda não mexeu.
if (location.hash.length > 1) {
  let mexeu = false;
  const parar = () => { mexeu = true; };
  for (const ev of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(ev, parar, { once: true, passive: true });
  const alinhar = () => {
    if (mexeu) return;
    const alvo = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    alvo?.scrollIntoView({ behavior: 'instant', block: 'start' });
  };
  document.fonts.ready.then(alinhar);
  addEventListener('load', alinhar, { once: true });
}

// Rede: os pontos perto do rato (ou do dedo) acendem-se, com as suas ligações.
document.querySelectorAll<SVGSVGElement>('.anim-rede svg').forEach((svg) => {
  const pontos = [...svg.querySelectorAll<SVGCircleElement>('circle')];
  const linhas = [...svg.querySelectorAll<SVGLineElement>('line')];
  const RAIO = 55;
  const acender = (ev: PointerEvent) => {
    const m = svg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse());
    const perto = new Set<string>();
    for (const c of pontos) {
      const on = Math.hypot(c.cx.baseVal.value - p.x, c.cy.baseVal.value - p.y) < RAIO;
      c.classList.toggle('perto', on);
      if (on) perto.add(c.dataset.i!);
    }
    for (const l of linhas) l.classList.toggle('ativa', perto.has(l.dataset.a!) || perto.has(l.dataset.b!));
  };
  const apagar = () => {
    pontos.forEach((c) => c.classList.remove('perto'));
    linhas.forEach((l) => l.classList.remove('ativa'));
  };
  svg.addEventListener('pointermove', acender);
  svg.addEventListener('pointerdown', acender);
  // No toque, o ponteiro "sai" logo a seguir ao toque: fica aceso até tocar fora.
  svg.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') apagar(); });
  document.addEventListener('pointerdown', (ev) => { if (!svg.contains(ev.target as Node)) apagar(); });
});

// Seletor de língua: os ids das secções são iguais nas duas línguas, por isso leva a secção atual.
// Sem JavaScript, o link leva ao topo da outra língua.
document.querySelectorAll<HTMLAnchorElement>('a[data-lingua]').forEach((a) => {
  a.addEventListener('click', () => {
    if (location.hash) a.href = a.pathname + location.hash;
  });
});

// Menu: ao escolher uma secção, fecha o painel (sem JS fica aberto, mas Esc e clique fora fecham).
const menu = document.getElementById('menu');
menu?.addEventListener('click', (ev) => {
  const a = (ev.target as Element).closest('a');
  if (a && a.getAttribute('href')?.startsWith('#') && menu.matches(':popover-open')) menu.hidePopover();
});
