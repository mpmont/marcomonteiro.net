// Línguas do site. Os ids das secções são iguais nas duas (links antigos continuam a funcionar).
export type Lang = 'pt' | 'en';
export const LANGS: readonly Lang[] = ['pt', 'en'];
export const HTML_LANG: Record<Lang, string> = { pt: 'pt-PT', en: 'en' };
export const outra = (l: Lang): Lang => (l === 'pt' ? 'en' : 'pt');
export const caminho = (l: Lang): string => `/${l}/`;
