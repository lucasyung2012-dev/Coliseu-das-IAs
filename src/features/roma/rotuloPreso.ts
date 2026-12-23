/**
 * OS NOMES DO MAPA GRANDE NÃO SAEM DA TELA (23/12/2026, bug do Lucas: os nomes da beirada ficavam cortados).
 * Um nome que aparece só um pedaço na beirada (o COLISEU na direita, o CAMPO DE MARTE em cima) é empurrado
 * para dentro até caber inteiro. O que está todo fora da tela continua fora (o lugar não aparece).
 */

/** Uma caixa na tela (em pixels, a partir do canto de cima à esquerda do mapa). */
export interface CaixaNaTela {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Quanto empurrar um eixo para a caixa [a0, a1] caber em [margem, tam - margem]. */
function empurrarEixo(a0: number, a1: number, tam: number, margem: number): number {
  const larg = a1 - a0;
  // maior que a tela: fica no meio
  if (larg > tam - 2 * margem) return (tam - larg) / 2 - a0;
  if (a0 < margem) return margem - a0;
  if (a1 > tam - margem) return tam - margem - a1;
  return 0;
}

/**
 * Quanto mover (dx, dy) um nome com a caixa `r` para ele ficar inteiro dentro do mapa visível (`w` × `h`).
 * Só mexe no que aparece pelo menos um pouquinho; o que está todo fora fica onde está.
 */
export function empurrarParaDentro(r: CaixaNaTela, w: number, h: number, margem = 3): { dx: number; dy: number } {
  if (r.x1 <= 0 || r.x0 >= w || r.y1 <= 0 || r.y0 >= h) return { dx: 0, dy: 0 };
  return { dx: empurrarEixo(r.x0, r.x1, w, margem), dy: empurrarEixo(r.y0, r.y1, h, margem) };
}
