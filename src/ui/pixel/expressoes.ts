/**
 * AS EXPRESSÕES DOS TRÊS (28/11/2026, pedido do Lucas: "mudança de expressão deles em toda hora, todas as
 * cenas, todos os atos", na Parte 1 e nas próximas). O rosto de cada gladiador (sobrancelhas, olhos 3 × 3 e
 * boca) é carimbado por cima do desenho detalhado, conforme a emoção da fala ou o que acontece na luta.
 * Os olhos têm o branco e a pupila (olho de 1 pixel era pequeno demais; olho todo branco parecia de morto).
 * '.' no carimbo = deixa o que já estava (a pele, ou o vidro da viseira do Helios).
 */
export type Expressao = 'normal' | 'determinado' | 'bravo' | 'feliz' | 'medo' | 'triste' | 'surpreso' | 'pensando' | 'dor';

interface Carimbo {
  /** As sobrancelhas (do olho da esquerda; a da direita é o espelho, ou `sobD`). */
  sob: string[];
  sobD?: string[];
  /** Os olhos (iguais nos dois, a luz vem do mesmo lado), ou `olhoD` para o da direita. */
  olho: string[];
  olhoD?: string[];
  boca: string[];
}

export const EXPRESSOES: Record<Expressao, Carimbo> = {
  normal: { sob: ['...', 'KKK'], olho: ['WKK', 'WKK', '...'], boca: ['....', 'KKKK', '....'] },
  determinado: { sob: ['K..', '.KK'], olho: ['KKK', 'WKK', '...'], boca: ['....', 'KKKK', '....'] },
  bravo: { sob: ['K..', '.KK'], olho: ['KKK', 'WKK', '...'], boca: ['KKKK', 'KWWK', 'KKKK'] },
  feliz: { sob: ['...', 'KKK'], olho: ['WKK', 'WKK', '...'], boca: ['....', '...K', 'KKK.'] },
  medo: { sob: ['KKK', '...'], olho: ['WWW', 'WKW', 'WWW'], boca: ['KKKK', 'KWWK', '....'] },
  triste: { sob: ['..K', 'KK.'], olho: ['...', 'WKK', 'WKK'], boca: ['....', '.KK.', 'K..K'] },
  surpreso: { sob: ['KKK', '...'], olho: ['WWW', 'WKW', 'WWW'], boca: ['.KK.', 'K..K', '.KK.'] },
  pensando: { sob: ['...', 'KKK'], sobD: ['KKK', '...'], olho: ['WKK', 'WWW', '...'], boca: ['....', '.KKK', '....'] },
  dor: { sob: ['K..', '.KK'], olho: ['...', 'KKK', '...'], boca: ['KKKK', 'KWWK', 'KKKK'] },
};

/** Onde fica o rosto de cada um no desenho (44 × 50, sem a margem). O Helios não tem sobrancelha: a viseira cobre. */
const ROSTO: Record<'claude' | 'chatgpt' | 'gemini', { sobY?: number; olhoY: number; bocaY: number; xl: number; xr: number; bx: number }> = {
  claude: { sobY: 10, olhoY: 12, bocaY: 15, xl: 17, xr: 22, bx: 19 },
  chatgpt: { sobY: 8, olhoY: 10, bocaY: 13, xl: 16, xr: 23, bx: 19 },
  gemini: { olhoY: 12, bocaY: 15, xl: 17, xr: 23, bx: 19 },
};

function carimbar(g: string[][], x: number, y: number, linhas: string[]) {
  linhas.forEach((l, j) => {
    [...l].forEach((c, i) => {
      if (c !== '.' && g[y + j] && g[y + j]![x + i] !== undefined) g[y + j]![x + i] = c;
    });
  });
}
const espelho = (linhas: string[]) => linhas.map((l) => [...l].reverse().join(''));

/** O olho fechado (piscando): só o risco do meio. */
export const OLHO_FECHADO = ['...', 'KKK', '...'];

/** O desenho com o rosto da expressão. `piscando`: os olhos fechados por um quadro (a pose parada viva). */
export function comRosto(arte: string[], ia: 'claude' | 'chatgpt' | 'gemini', expressao: Expressao = 'normal', piscando = false): string[] {
  const r = ROSTO[ia];
  const e0 = EXPRESSOES[expressao] ?? EXPRESSOES.normal;
  const e = piscando ? { ...e0, olho: OLHO_FECHADO, olhoD: undefined } : e0;
  const g = arte.map((l) => [...l]);
  if (r.sobY !== undefined) {
    carimbar(g, r.xl, r.sobY, e.sob);
    carimbar(g, r.xr, r.sobY, e.sobD ?? espelho(e.sob));
  }
  carimbar(g, r.xl, r.olhoY, e.olho);
  carimbar(g, r.xr, r.olhoY, e.olhoD ?? e.olho);
  carimbar(g, r.bx, r.bocaY, e.boca);
  return g.map((l) => l.join(''));
}
