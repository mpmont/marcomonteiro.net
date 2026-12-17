// Conteúdo por confirmar: [CONFIRMAR: …]
// Em dev (e em builds de rascunho, RASCUNHO=1) aparece assinalado.
// No build de produção, qualquer marcador em conteúdo ativo faz o build falhar.
export const MARCADOR = /\[CONFIRMAR:[^\]]*\]/g;

export const rascunho = !import.meta.env.PROD || process.env.RASCUNHO === '1';

export function partes(texto: string, onde: string) {
  const out: { t: string; pendente: boolean }[] = [];
  let i = 0;
  for (const m of texto.matchAll(MARCADOR)) {
    if (!rascunho) {
      throw new Error(`[CONFIRMAR] por resolver em conteúdo ativo (${onde}): ${m[0]}`);
    }
    if (m.index! > i) out.push({ t: texto.slice(i, m.index), pendente: false });
    out.push({ t: m[0], pendente: true });
    i = m.index! + m[0].length;
  }
  if (i < texto.length) out.push({ t: texto.slice(i), pendente: false });
  return out;
}
