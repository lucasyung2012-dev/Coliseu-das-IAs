/**
 * TOQUE OU CLIQUE (20/12/2026): os jogadores de teste no computador liam "TOQUE 2 VEZES" e "TOQUE NO MAPA".
 * No aparelho sem tela de toque (mouse), as dicas dizem CLIQUE. Sem como saber (testes, navegador velho), fica TOQUE.
 */
export function temToque(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia('(pointer: coarse)').matches || !window.matchMedia('(pointer: fine)').matches;
  } catch {
    return true;
  }
}

/** Troca TOQUE/Toque/toque por CLIQUE/Clique/clique quando o aparelho não tem toque. */
export function dica(texto: string, toque: boolean = temToque()): string {
  if (toque) return texto;
  return texto.replace(/\b(TOQUE|Toque|toque)\b/g, (p) => (p === 'TOQUE' ? 'CLIQUE' : p === 'Toque' ? 'Clique' : 'clique'));
}
