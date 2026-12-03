/**
 * A TEMPESTADE (Capítulo 2 do Octavius, galé; refeito em 03/12/2026). Antes eram 4 botões de
 * corda piscando. Agora é o convés de lado, balançando:
 *  - 4 cordas no convés (proa, mastro, vela, popa). Cada onda avisa antes quais vai atingir
 *    (as cordas daquele lado piscam). Corra até elas e SEGURE para amarrar.
 *  - Corda amarrada aguenta a onda (e arrebenta: tem que amarrar de novo depois).
 *    Corda solta na hora da onda: o casco leva dano.
 *  - Dá para amarrar ANTES do aviso: corda amarrada fica até uma onda bater nela.
 *  - O convés inclina: correr morro acima é devagar, e você escorrega. Barris soltos deslizam;
 *    pule por cima deles.
 * Aguente as ondas todas com o casco inteiro.
 */

export const LARGURA = 100;
export const ESTACOES = [
  { id: 'proa', nome: 'PROA', x: 9 },
  { id: 'mastro', nome: 'MASTRO', x: 36 },
  { id: 'vela', nome: 'VELA', x: 63 },
  { id: 'popa', nome: 'POPA', x: 91 },
];
export const PERTO = 5;
export const AMARRAR_DURA = 0.65;
export const VEL = 30;
export const DESLIZA = 18;
export const PULO_DURA = 0.55;
export const CASCO = 5;

export interface Onda {
  t: number;
  alvos: number[];
  aviso: number;
}

/** As ondas, cada vez mais juntas e pegando mais cordas. */
export const ONDAS: Onda[] = [
  { t: 6, alvos: [0], aviso: 4.5 },
  { t: 12, alvos: [3], aviso: 4.5 },
  { t: 18, alvos: [1, 2], aviso: 4.5 },
  { t: 24, alvos: [0, 1], aviso: 4 },
  { t: 30, alvos: [2, 3], aviso: 4 },
  { t: 36, alvos: [0, 3], aviso: 4 },
  { t: 42, alvos: [1, 2, 3], aviso: 4 },
  { t: 48, alvos: [0, 1, 2], aviso: 3.6 },
  { t: 54, alvos: [0, 2, 3], aviso: 3.6 },
  { t: 60, alvos: [0, 1, 2, 3], aviso: 3.6 },
];

/** O balanço do convés (-1..1; positivo = a popa, à direita, mais baixa). */
export function inclinacao(t: number): number {
  return Math.sin(t * 0.75) * 0.55 + Math.sin(t * 1.9 + 2) * 0.2;
}

/** Os barris soltos: quando aparecem (rolando de uma ponta). */
export const BARRIS = [9, 21, 27, 33, 39, 45, 51, 57];

export interface Barril {
  x: number;
  v: number;
  ate: number;
}

export type Aviso = 'amarrou' | 'onda' | 'dano' | 'segurou' | 'barril' | 'pulou';

export interface Jogo {
  t: number;
  x: number;
  amarradas: boolean[];
  amarrando: { i: number; prog: number } | null;
  pulo: number | null;
  tontoAte: number;
  barris: Barril[];
  proxBarril: number;
  proxOnda: number;
  casco: number;
  avisos: { tipo: Aviso; t: number; i?: number }[];
  fim: 'aguentou' | 'afundou' | null;
}

export function novoJogo(): Jogo {
  return {
    t: 0,
    x: 50,
    amarradas: [false, false, false, false],
    amarrando: null,
    pulo: null,
    tontoAte: 0,
    barris: [],
    proxBarril: 0,
    proxOnda: 0,
    casco: CASCO,
    avisos: [],
    fim: null,
  };
}

export interface Entrada {
  andar: number;
  amarrar: boolean;
  pular: boolean;
}

/** A estação perto de você (ou -1). */
export function estacaoPerto(x: number): number {
  return ESTACOES.findIndex((e) => Math.abs(e.x - x) < PERTO);
}

/** A onda que está avisando agora (ou a próxima), e quanto falta. */
export function ondaAvisando(j: Jogo): { onda: Onda; falta: number } | null {
  const o = ONDAS[j.proxOnda];
  if (!o) return null;
  const falta = o.t - j.t;
  return falta <= o.aviso ? { onda: o, falta } : null;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso, i?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, i }]);
  const incl = inclinacao(j.t);
  const tonto = j.t < j.tontoAte;
  const noAr = j.pulo !== null && j.t - j.pulo < PULO_DURA;
  if (j.pulo !== null && !noAr) j.pulo = null;

  // amarrar (parado perto da corda, segurando)
  const perto = estacaoPerto(j.x);
  if (ent.amarrar && perto >= 0 && !j.amarradas[perto] && !tonto && !noAr) {
    const prog = (j.amarrando?.i === perto ? j.amarrando.prog : 0) + dt / AMARRAR_DURA;
    j.amarrando = { i: perto, prog };
    if (prog >= 1) {
      j.amarradas = j.amarradas.map((a, k) => (k === perto ? true : a));
      j.amarrando = null;
      avisar('amarrou', perto);
    }
  } else {
    j.amarrando = null;
    // andar (morro acima é devagar) e escorregar
    const segurando = ent.amarrar && perto >= 0; // segurando na corda: não escorrega
    let vx = tonto ? 0 : ent.andar * VEL * (1 - 0.45 * Math.max(0, -Math.sign(ent.andar) * incl));
    if (!segurando && !noAr) vx += incl * DESLIZA;
    j.x = Math.max(2, Math.min(LARGURA - 2, j.x + vx * dt));
  }
  if (ent.pular && !noAr && !tonto) {
    j.pulo = j.t;
    avisar('pulou');
  }

  // barris
  if (j.proxBarril < BARRIS.length && j.t >= BARRIS[j.proxBarril]!) {
    const daEsquerda = incl > 0;
    j.barris = [...j.barris, { x: daEsquerda ? 1 : LARGURA - 1, v: 0, ate: j.t + 9 }];
    j.proxBarril++;
  }
  j.barris = j.barris
    .filter((b) => j.t < b.ate)
    .map((b) => {
      let v = b.v + incl * 40 * dt;
      v = Math.max(-38, Math.min(38, v));
      let x = b.x + v * dt;
      if (x < 1 || x > LARGURA - 1) {
        x = Math.max(1, Math.min(LARGURA - 1, x));
        v = -v * 0.4;
      }
      return { ...b, x, v };
    });
  const estaNoAr = j.pulo !== null && j.t - j.pulo < PULO_DURA;
  if (!estaNoAr && j.t >= j.tontoAte) {
    const bateu = j.barris.find((b) => Math.abs(b.x - j.x) < 3 && Math.abs(b.v) > 4);
    if (bateu) {
      j.tontoAte = j.t + 0.9;
      j.amarrando = null;
      j.x = Math.max(2, Math.min(LARGURA - 2, j.x + Math.sign(bateu.v) * 6));
      avisar('barril');
    }
  }

  // a onda bate
  const o = ONDAS[j.proxOnda];
  if (o && j.t >= o.t) {
    avisar('onda');
    let dano = 0;
    for (const i of o.alvos) {
      if (j.amarradas[i]) avisar('segurou', i);
      else {
        dano++;
        avisar('dano', i);
      }
    }
    j.amarradas = j.amarradas.map((a, k) => (o.alvos.includes(k) ? false : a));
    j.casco -= dano;
    j.proxOnda++;
    if (j.casco <= 0) j.fim = 'afundou';
    else if (j.proxOnda >= ONDAS.length) j.fim = 'aguentou';
  }
  return j;
}
