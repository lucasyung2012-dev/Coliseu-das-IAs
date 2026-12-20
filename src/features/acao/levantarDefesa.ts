/**
 * LEVANTAR O ESCUDO (20/12/2026, o Lucas: "uma animação de levantar escudo").
 * Em vez de deslizar liso, a defesa sobe em QUADROS, como desenho em pixel:
 * - apertou: 4 quadros rápidos (30 ms cada, ~120 ms), do lado de baixo até firme na frente;
 * - firme: um brilho passa pelo bronze logo depois de subir;
 * - soltou: abaixa em 2 quadros;
 * - defendeu um golpe: o escudo recua 1 quadro (na defesa perfeita, brilho maior).
 */

/** Quanto o escudo já subiu em cada quadro (0 = embaixo, 1 = firme na frente). */
export const SUBIR = [0.12, 0.42, 0.78, 1] as const;
export const QUADRO_SUBIR = 0.03;
/** Os 2 quadros de abaixar. */
export const BAIXAR = [0.55, 0.15] as const;
export const QUADRO_BAIXAR = 0.045;
/** O brilho no bronze: passa em 6 passos, logo depois de subir. */
export const BRILHO_PASSOS = 6;
export const BRILHO_COMECA = 0.12;
export const BRILHO_QUADRO = 0.035;
/** O recuo quando um golpe bate (1 quadro). */
export const RECUO = 0.06;

export interface PoseDefesa {
  /** 0..1: quanto subiu. */
  k: number;
  fase: 'subindo' | 'firme' | 'baixando';
  /** O passo do brilho que passa no bronze (0..5), ou nada. */
  reflexo?: number;
}

/**
 * A pose da defesa agora. `desde` = quando apertou; `soltouEm` = quando soltou (ou -9).
 * Devolve nada quando não tem escudo para desenhar.
 */
export function poseDefesa(agora: number, desde: number, defendendo: boolean, soltouEm: number): PoseDefesa | null {
  if (defendendo) {
    const d = Math.max(0, agora - desde);
    const q = Math.floor(d / QUADRO_SUBIR);
    if (q < SUBIR.length - 1) return { k: SUBIR[q]!, fase: 'subindo' };
    const b = Math.floor((d - BRILHO_COMECA) / BRILHO_QUADRO);
    return { k: 1, fase: 'firme', reflexo: b >= 0 && b < BRILHO_PASSOS ? b : undefined };
  }
  const s = agora - soltouEm;
  if (s < 0 || s >= QUADRO_BAIXAR * BAIXAR.length) return null;
  return { k: BAIXAR[Math.floor(s / QUADRO_BAIXAR)]!, fase: 'baixando' };
}

/** Defendeu um golpe agora há pouco? 'perfeito' ganha do bloqueio comum. */
export function batidaNaDefesa(eventos: readonly { tipo: string; t: number }[], agora: number): 'perfeito' | 'bloqueio' | null {
  let r: 'perfeito' | 'bloqueio' | null = null;
  for (const ev of eventos) {
    if (agora - ev.t < 0 || agora - ev.t >= RECUO) continue;
    if (ev.tipo === 'perfeito') return 'perfeito';
    if (ev.tipo === 'bloqueio') r = 'bloqueio';
  }
  return r;
}
