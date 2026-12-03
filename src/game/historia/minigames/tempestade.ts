/**
 * A TEMPESTADE (Capítulo 2 do Octavius, galé; refeito em 03/12/2026). O convés de lado, balançando:
 *  - 4 cordas no convés (proa, mastro, vela, popa). Cada onda avisa antes quais vai atingir
 *    (as cordas daquele lado piscam e a onda cresce daquele lado). Corra até elas e SEGURE para amarrar.
 *  - Corda amarrada aguenta a onda (e arrebenta: tem que amarrar de novo depois).
 *    Corda solta na hora da onda: o casco leva dano.
 *  - (Round 2) A chuva e o balanço afrouxam os nós: corda amarrada se solta sozinha depois de um
 *    tempo (ela vai desfiando antes). Amarrar tudo adiantado não adianta: leia o aviso da onda.
 *  - O convés inclina: correr morro acima é devagar, e você escorrega. Barris soltos deslizam;
 *    pule por cima deles. Barril que acerta derruba o Octavius (fica caído um tempo).
 *  - Cada tentativa tem outras ondas (quais cordas, quando) e outros barris.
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
export const DESLIZA = 10;
export const PULO_DURA = 0.6;
export const CASCO = 8;
/** quanto tempo um nó aguenta antes de se soltar sozinho (segundos) */
export const NO_DURA = 5.5;
/** os últimos segundos do nó: a corda desfia (o aviso) */
export const DESFIA = 1.6;
export const CAIDO = 1.1; // segundos no chão depois do barril

export interface Onda {
  t: number;
  alvos: number[];
  aviso: number;
}

export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** As ondas, cada vez mais juntas e pegando mais cordas (quais e quando: sorteado). */
export function sortearOndas(semente: number): { ondas: Onda[]; barris: number[] } {
  const rnd = sorteio(semente);
  const quantas = [1, 1, 2, 2, 2, 3, 2, 3, 3, 3];
  const ondas: Onda[] = [];
  let t = 5.5;
  let antes: number[] = [];
  quantas.forEach((n, k) => {
    const todas = [0, 1, 2, 3].sort(() => rnd() - 0.5);
    // não repete exatamente as cordas da onda anterior
    let alvos = todas.slice(0, n).sort();
    if (n < 4 && alvos.join() === antes.join()) alvos = todas.slice(1, n + 1).sort();
    antes = alvos;
    const aviso = [0, 5, 6, 7][alvos.length]! - (k > 6 ? 0.3 : 0);
    ondas.push({ t, alvos, aviso });
    t += 7.4 + rnd() * 1.4 - k * 0.1;
  });
  const barris: number[] = [];
  for (let b = 7 + rnd() * 3; b < t; b += 3.2 + rnd() * 3) barris.push(b);
  return { ondas, barris };
}

/** O balanço do convés (-1..1; positivo = a popa, à direita, mais baixa). */
export function inclinacao(t: number): number {
  return Math.sin(t * 0.75) * 0.55 + Math.sin(t * 1.9 + 2) * 0.2;
}

export interface Barril {
  x: number;
  v: number;
  ate: number;
}

export type Aviso = 'amarrou' | 'onda' | 'dano' | 'segurou' | 'barril' | 'pulou' | 'soltou';

export interface Jogo {
  t: number;
  ondas: Onda[];
  tBarris: number[];
  x: number;
  /** quando cada corda foi amarrada (null = solta) */
  nos: (number | null)[];
  amarrando: { i: number; prog: number } | null;
  pulo: number | null;
  caidoAte: number;
  barris: Barril[];
  proxBarril: number;
  proxOnda: number;
  casco: number;
  avisos: { tipo: Aviso; t: number; i?: number }[];
  fim: 'aguentou' | 'afundou' | null;
}

export function novoJogo(semente = Math.floor(Math.random() * 1e9)): Jogo {
  const { ondas, barris } = sortearOndas(semente);
  return {
    t: 0,
    ondas,
    tBarris: barris,
    x: 50,
    nos: [null, null, null, null],
    amarrando: null,
    pulo: null,
    caidoAte: 0,
    barris: [],
    proxBarril: 0,
    proxOnda: 0,
    casco: CASCO,
    avisos: [],
    fim: null,
  };
}

export const amarrada = (j: Jogo, i: number) => j.nos[i] !== null;
/** Quanto falta para o nó se soltar sozinho (segundos), ou null se a corda está solta. */
export const vidaDoNo = (j: Jogo, i: number) => (j.nos[i] === null ? null : NO_DURA - (j.t - j.nos[i]!));
export const desfiando = (j: Jogo, i: number) => {
  const v = vidaDoNo(j, i);
  return v !== null && v < DESFIA;
};

export interface Entrada {
  andar: number;
  amarrar: boolean;
  pular: boolean;
}

/** A estação perto de você (ou -1). */
export function estacaoPerto(x: number): number {
  return ESTACOES.findIndex((e) => Math.abs(e.x - x) < PERTO);
}

/** A onda que está avisando agora, e quanto falta. */
export function ondaAvisando(j: Jogo): { onda: Onda; falta: number } | null {
  const o = j.ondas[j.proxOnda];
  if (!o) return null;
  const falta = o.t - j.t;
  return falta <= o.aviso ? { onda: o, falta } : null;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso, i?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, i }]);
  const incl = inclinacao(j.t);
  const caido = j.t < j.caidoAte;
  const noAr = j.pulo !== null && j.t - j.pulo < PULO_DURA;
  if (j.pulo !== null && !noAr) j.pulo = null;

  // os nós se soltam sozinhos com o tempo. Menos as cordas que a onda que vem aí vai pegar: quem
  // amarrou a corda certa (leu o aviso) pode ficar tranquilo até a onda.
  const av0 = ondaAvisando(j);
  const protegida = (i: number) => !!av0 && av0.onda.alvos.includes(i);
  if (av0) j.nos = j.nos.map((n, i) => (n !== null && protegida(i) ? Math.max(n, j.t - NO_DURA + DESFIA + 0.4) : n));
  if (j.nos.some((n) => n !== null && j.t - n >= NO_DURA)) {
    j.nos = j.nos.map((n, i) => {
      if (n !== null && j.t - n >= NO_DURA) {
        avisar('soltou', i);
        return null;
      }
      return n;
    });
  }

  // amarrar (parado perto da corda, segurando). Refazer um nó que está desfiando também vale.
  const perto = estacaoPerto(j.x);
  const precisa = perto >= 0 && (j.nos[perto] === null || desfiando(j, perto));
  if (ent.amarrar && precisa && !caido && !noAr) {
    const prog = (j.amarrando?.i === perto ? j.amarrando.prog : 0) + dt / AMARRAR_DURA;
    j.amarrando = { i: perto, prog };
    if (prog >= 1) {
      j.nos = j.nos.map((n, k) => (k === perto ? j.t : n));
      j.amarrando = null;
      avisar('amarrou', perto);
    }
  } else {
    j.amarrando = null;
    // andar (morro acima é devagar) e escorregar
    const segurando = ent.amarrar && perto >= 0; // segurando na corda: não escorrega
    let vx = caido ? 0 : ent.andar * VEL * (1 - 0.3 * Math.max(0, -Math.sign(ent.andar) * incl));
    if (!segurando && !noAr) vx += incl * DESLIZA * (caido ? 0.5 : 1);
    j.x = Math.max(2, Math.min(LARGURA - 2, j.x + vx * dt));
  }
  if (ent.pular && !noAr && !caido) {
    j.pulo = j.t;
    avisar('pulou');
  }

  // barris
  if (j.proxBarril < j.tBarris.length && j.t >= j.tBarris[j.proxBarril]!) {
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
  if (!estaNoAr && j.t >= j.caidoAte) {
    const bateu = j.barris.find((b) => Math.abs(b.x - j.x) < 3.2 && Math.abs(b.v) > 4);
    if (bateu) {
      j.caidoAte = j.t + CAIDO;
      j.amarrando = null;
      j.x = Math.max(2, Math.min(LARGURA - 2, j.x + Math.sign(bateu.v) * 7));
      avisar('barril');
    }
  }

  // a onda bate
  const o = j.ondas[j.proxOnda];
  if (o && j.t >= o.t) {
    avisar('onda');
    let dano = 0;
    for (const i of o.alvos) {
      if (j.nos[i] !== null) avisar('segurou', i);
      else {
        dano++;
        avisar('dano', i);
      }
    }
    j.nos = j.nos.map((n, k) => (o.alvos.includes(k) ? null : n));
    j.casco -= dano;
    j.proxOnda++;
    if (j.casco <= 0) j.fim = 'afundou';
    else if (j.proxOnda >= j.ondas.length) j.fim = 'aguentou';
  }
  return j;
}
