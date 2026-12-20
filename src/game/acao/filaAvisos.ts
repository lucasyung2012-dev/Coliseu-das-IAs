/**
 * A FILA DE AVISOS DA LUTA (20/12/2026, os jogadores de teste da rodada 3: "frase demais na tela ao mesmo tempo",
 * "CANSOU! AGORA! atrás do CAIU...", "a dica da Lívia cobre o objetivo"). No meio da tela fica no máximo UM aviso
 * grande de cada vez. Quem ganha é o mais importante; empatou, o mais novo. Os outros esperam (se ainda estiverem
 * valendo quando a vez chegar) ou somem. Com a luta acabada (CAIU, VENCEU), nenhum aviso aparece.
 */

/** Do mais importante para o menos: o fim da luta, um ataque perigoso, o estado (especial, fase, onda), um elogio. */
export const PRIORIDADE = { fim: 4, perigo: 3, estado: 2, elogio: 1 } as const;
export type Prioridade = (typeof PRIORIDADE)[keyof typeof PRIORIDADE];

export interface AvisoLuta {
  /** Quem é (para a tela não piscar quando o mesmo aviso continua). */
  chave: string;
  texto: string;
  prioridade: Prioridade;
  /** Quando apareceu (no relógio da luta). */
  desde: number;
  /** Até quando vale. */
  ate: number;
  cor?: string;
}

/** O aviso que fica no meio da tela agora (ou nenhum). */
export function avisoDaVez(candidatos: (AvisoLuta | null | undefined | false)[], t: number, fim: boolean): AvisoLuta | null {
  if (fim) return null;
  let vez: AvisoLuta | null = null;
  for (const a of candidatos) {
    if (!a || !a.texto || t < a.desde || t > a.ate) continue;
    if (!vez || a.prioridade > vez.prioridade || (a.prioridade === vez.prioridade && a.desde > vez.desde)) vez = a;
  }
  return vez;
}

/**
 * As palavras que sobem (perto de quem fez): no máximo `max` de cada vez, sem repetir o mesmo texto, e nenhuma
 * enquanto um aviso de perigo (ou o fim) está no meio. Devolve os ids que podem aparecer, dos mais novos.
 */
export function palavrasDaVez(eventos: { id: number; t: number; texto?: string | null }[], t: number, avisoAgora: AvisoLuta | null, max = 2, dura = 1.2): number[] {
  if (avisoAgora && avisoAgora.prioridade >= PRIORIDADE.perigo) return [];
  const vistos = new Set<string>();
  const ids: number[] = [];
  for (const ev of [...eventos].sort((a, b) => b.id - a.id)) {
    if (!ev.texto || t - ev.t >= dura || t < ev.t) continue;
    // a palavra igual ao aviso do meio não aparece duas vezes
    if (avisoAgora && ev.texto === avisoAgora.texto) continue;
    if (vistos.has(ev.texto) || ids.length >= max) continue;
    vistos.add(ev.texto);
    ids.push(ev.id);
  }
  return ids;
}

/**
 * A PARTE LIVRE DA TELA DA LUTA (em %, da esquerda e de cima): sem as barras de cima, os retratos da troca na
 * esquerda e, no toque, o joystick e os botões de baixo. É onde a seta de "inimigo ali" pode ficar.
 */
export interface AreaLivre {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** O vão entre as duas barras de cima (embaixo dos botões): quem está ali também está à vista. */
  vao?: { x0: number; x1: number; y0: number };
}
export function areaLivreDaTela(toque: boolean, temCartas: boolean, temEquipamento: boolean): AreaLivre {
  return { x0: 14, x1: toque ? 72 : 95, y0: 24 + (temCartas ? 4 : 0) + (temEquipamento ? 8 : 0), y1: toque ? 64 : 93, vao: { x0: 39, x1: 61, y0: 15 } };
}

/**
 * A SETA DE QUEM NÃO DÁ PARA VER (20/12/2026, o Thiago e o Paulo: "nasceu atrás do retrato", "um 15m cortado na
 * beirada"): o inimigo em (px, py) fora da parte livre ganha uma seta na beirada dela, na linha que sai do meio da
 * parte livre até ele. Dentro da parte livre: nada (ele está à vista).
 */
export function setaNaBeirada(px: number, py: number, r: AreaLivre): { x: number; y: number; x0: number; y0: number } | null {
  if (px >= r.x0 && px <= r.x1 && py >= r.y0 && py <= r.y1) return null;
  if (r.vao && px >= r.vao.x0 && px <= r.vao.x1 && py >= r.vao.y0 && py <= r.y0) return null;
  const cx = (r.x0 + r.x1) / 2;
  const cy = (r.y0 + r.y1) / 2;
  const dx = px - cx;
  const dy = py - cy;
  const kx = dx === 0 ? Infinity : (dx > 0 ? r.x1 - cx : cx - r.x0) / Math.abs(dx);
  const ky = dy === 0 ? Infinity : (dy > 0 ? r.y1 - cy : cy - r.y0) / Math.abs(dy);
  const k = Math.min(kx, ky, 1);
  return { x: cx + dx * k, y: cy + dy * k, x0: cx, y0: cy };
}
