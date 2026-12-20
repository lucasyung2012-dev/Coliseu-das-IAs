import type { EstadoAcao } from '@/game/acao/motor';

/**
 * O GOLPE NO AR (20/12/2026, os jogadores de teste: no treino do Brutus, "ANDA até mim e BATE", tocavam em GOLPE
 * de longe, o contador ficava 0/3 e ninguém dizia nada). Se o gladiador está dando um golpe e o inimigo mais
 * perto está longe demais para levar, devolve para que lado ele está (1 = direita, -1 = esquerda). Senão, null.
 */
export const LONGE_DEMAIS = 3;

export function golpeLonge(s: Pick<EstadoAcao, 'heroi' | 'inimigos'>): 1 | -1 | null {
  const h = s.heroi;
  if (!h.golpe || h.golpe.acertou.length > 0) return null;
  let alvo: { x: number } | null = null;
  for (const i of s.inimigos) if (i.vida > 0 && (!alvo || Math.abs(i.x - h.x) < Math.abs(alvo.x - h.x))) alvo = i;
  if (!alvo || Math.abs(alvo.x - h.x) <= LONGE_DEMAIS) return null;
  return alvo.x > h.x ? 1 : -1;
}

/** Já chegou perto do inimigo (o aviso some). */
export function pertoDoInimigo(s: Pick<EstadoAcao, 'heroi' | 'inimigos'>): boolean {
  return s.inimigos.some((i) => i.vida > 0 && Math.abs(i.x - s.heroi.x) <= LONGE_DEMAIS * 0.8);
}
