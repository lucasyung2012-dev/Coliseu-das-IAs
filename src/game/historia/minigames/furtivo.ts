/**
 * SOMBRAS: o minigame de passar sem ser visto (refeito em 03/12/2026). A lógica pura.
 *
 * Uma fase de lado, mais comprida que a tela, em 3 trechos. Você anda para a direita e só fica
 * seguro ESCONDIDO atrás de alguma coisa (caixote, barril, sombra de chaminé, nicho da parede).
 * Parado no aberto não salva. Cada lugar tem quem vigia de um jeito:
 *  - o FAROL (porto): um facho de luz varre o cais, ida e volta;
 *  - a PATRULHA (porto e catacumbas): um guarda anda de um lado para o outro, com a lanterna
 *    iluminando à frente dele (pelas costas dá para passar);
 *  - o CAÇADOR (telhados): de longe, a lanterna vermelha às vezes olha o telhado inteiro, e às
 *    vezes só finge. A coruja avisa quando é de verdade.
 */

export type Variante = 'porto' | 'telhados' | 'catacumbas';
export type TipoEsconderijo = 'caixote' | 'barril' | 'chamine' | 'nicho';

export interface Esconderijo {
  x: number;
  w: number;
  tipo: TipoEsconderijo;
}
export interface Facho {
  a: number;
  b: number;
  w: number;
  periodo: number;
  fase: number;
}
export interface Patrulha {
  a: number;
  b: number;
  vel: number;
  alcance: number;
}
export interface Vao {
  x: number;
  w: number;
}
export interface Trecho {
  inicio: number;
  fim: number;
}

export interface Fase {
  variante: Variante;
  comprimento: number;
  trechos: Trecho[];
  esconderijos: Esconderijo[];
  fachos: Facho[];
  patrulhas: Patrulha[];
  vaos: Vao[];
  /** o Caçador olha de longe (telhados) */
  cacador: boolean;
  /** a gaivota que distrai um guarda (porto) */
  gaivota: boolean;
}

const E = (tipo: TipoEsconderijo, xs: number[], w = 1.6): Esconderijo[] => xs.map((x) => ({ x, w, tipo }));

export const FASES: Record<Variante, Fase> = {
  porto: {
    variante: 'porto',
    comprimento: 64,
    trechos: [
      { inicio: 1, fim: 22 },
      { inicio: 22, fim: 44 },
      { inicio: 44, fim: 64 },
    ],
    esconderijos: [...E('caixote', [6, 11, 16, 21]), ...E('barril', [27, 32, 37, 42], 1.3), ...E('caixote', [48, 53, 58])],
    fachos: [
      { a: 3, b: 22, w: 3.2, periodo: 6, fase: 1.5 },
      { a: 23, b: 44, w: 3.2, periodo: 6.5, fase: 2 },
      { a: 45, b: 62, w: 3.6, periodo: 5.2, fase: 1 },
    ],
    patrulhas: [
      { a: 28, b: 41, vel: 1.25, alcance: 3.6 },
      { a: 46, b: 61, vel: 1.7, alcance: 3.8 },
    ],
    vaos: [],
    cacador: false,
    gaivota: true,
  },
  telhados: {
    variante: 'telhados',
    comprimento: 64,
    trechos: [
      { inicio: 1, fim: 22 },
      { inicio: 22, fim: 44 },
      { inicio: 44, fim: 64 },
    ],
    esconderijos: E('chamine', [5, 10, 15, 20, 26, 31.5, 36.5, 42, 47, 52, 57, 61], 1.8),
    fachos: [],
    patrulhas: [{ a: 46, b: 59, vel: 1.4, alcance: 3.4 }],
    vaos: [
      { x: 23.5, w: 1.6 },
      { x: 28.8, w: 1.7 },
      { x: 39, w: 1.8 },
      { x: 49.2, w: 1.6 },
      { x: 54.5, w: 1.8 },
    ],
    cacador: true,
    gaivota: false,
  },
  catacumbas: {
    variante: 'catacumbas',
    comprimento: 64,
    trechos: [
      { inicio: 1, fim: 22 },
      { inicio: 22, fim: 44 },
      { inicio: 44, fim: 64 },
    ],
    esconderijos: E('nicho', [4.5, 9.5, 14.5, 19.5, 24, 28.5, 33, 37.5, 42, 47, 51, 55, 59], 1.4),
    fachos: [{ a: 48, b: 60, w: 2.8, periodo: 4.6, fase: 0.5 }],
    patrulhas: [
      { a: 6, b: 19, vel: 1.0, alcance: 4 },
      { a: 24, b: 34, vel: 1.25, alcance: 4 },
      { a: 33, b: 43, vel: 1.05, alcance: 4 },
      { a: 45, b: 61, vel: 1.9, alcance: 4.2 },
    ],
    vaos: [],
    cacador: false,
    gaivota: false,
  },
};

export const VELOCIDADE = 3.1;
const PULO_DURA = 0.62;
const PULO_DIST = 2.7;

export type Aviso = 'visto' | 'caiu' | 'trecho' | 'gaivota' | 'coruja';

export interface EstadoCacador {
  etapa: 'calmo' | 'avisando' | 'olhando' | 'fingindo';
  ate: number;
  /** o próximo aviso é de verdade? (a coruja já sabe) */
  verdade: boolean;
}

export interface Jogo {
  fase: Fase;
  t: number;
  x: number;
  dir: 1 | -1;
  escondido: boolean;
  pulo: { de: number; ate: number; t0: number } | null;
  vidas: number;
  volta: number;
  trecho: number;
  imuneAte: number;
  paradoAte: number;
  gaivotaUsada: boolean;
  /** até quando o guarda distraído olha para o outro lado */
  distraidoAte: number;
  cacador: EstadoCacador;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | 'perdeu' | null;
  /** quantas vezes foi visto (para a frase do fim) */
  vistos: number;
  /** (03/12/2026) no começo do trecho e depois de ser pego: ninguém vê você até você se mexer */
  seguro: boolean;
}

export function novoJogo(fase: Fase, trecho = 0, vistos = 0): Jogo {
  const x = fase.trechos[trecho]!.inicio;
  return {
    fase,
    t: 0,
    x,
    dir: 1,
    escondido: false,
    pulo: null,
    vidas: 3,
    volta: x,
    trecho,
    imuneAte: 0,
    paradoAte: 0,
    gaivotaUsada: false,
    distraidoAte: 0,
    cacador: { etapa: 'calmo', ate: 3, verdade: true },
    avisos: [],
    fim: null,
    vistos,
    seguro: true,
  };
}

/** Onde está o centro do facho agora. */
export function centroDoFacho(f: Facho, t: number) {
  return (f.a + f.b) / 2 + ((f.b - f.a) / 2) * Math.sin((2 * Math.PI * (t + f.fase)) / f.periodo);
}

/** Onde está o guarda e para que lado olha (ele para um instante em cada ponta, olhando). */
export function posicaoDaPatrulha(p: Patrulha, t: number): { x: number; dir: 1 | -1; parado: boolean } {
  const ida = (p.b - p.a) / p.vel;
  const PAUSA = 1.1;
  const ciclo = 2 * (ida + PAUSA);
  const f = ((t % ciclo) + ciclo) % ciclo;
  if (f < ida) return { x: p.a + f * p.vel, dir: 1, parado: false };
  if (f < ida + PAUSA) return { x: p.b, dir: 1, parado: true };
  if (f < 2 * ida + PAUSA) return { x: p.b - (f - ida - PAUSA) * p.vel, dir: -1, parado: false };
  return { x: p.a, dir: -1, parado: true };
}

export function esconderijoAqui(fase: Fase, x: number) {
  return fase.esconderijos.find((e) => Math.abs(e.x - x) < e.w / 2 + 0.15);
}

export function noVao(fase: Fase, x: number) {
  return fase.vaos.find((v) => x > v.x && x < v.x + v.w);
}

/** A altura do pulo (0 no chão, 1 no alto). */
export function alturaDoPulo(j: Jogo) {
  if (!j.pulo) return 0;
  const f = Math.min(1, (j.t - j.pulo.t0) / PULO_DURA);
  return Math.sin(f * Math.PI);
}

export interface Entrada {
  andar: number; // -1, 0, 1
  esconder: boolean;
  pular: boolean;
  gaivota: boolean;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const f = j0.fase;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2.5) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  // o Caçador, de longe
  if (f.cacador) {
    const c = { ...j.cacador };
    if (j.t >= c.ate) {
      if (c.etapa === 'calmo') {
        c.etapa = 'avisando';
        c.ate = j.t + 1.15;
        if (c.verdade) avisar('coruja');
      } else if (c.etapa === 'avisando') {
        c.etapa = c.verdade ? 'olhando' : 'fingindo';
        c.ate = j.t + (c.verdade ? 1.7 : 0.7);
      } else {
        c.etapa = 'calmo';
        const tr = j.trecho;
        c.ate = j.t + 2.2 + Math.random() * (1.6 - tr * 0.3);
        // a partir do 2º trecho, ele finge às vezes
        c.verdade = tr === 0 ? true : Math.random() > 0.4;
      }
    }
    j.cacador = c;
  }

  // a gaivota (uma vez): o guarda mais perto olha para o outro lado
  if (ent.gaivota && f.gaivota && !j.gaivotaUsada && j.t >= j.paradoAte) {
    j.gaivotaUsada = true;
    j.distraidoAte = j.t + 4.5;
    avisar('gaivota');
  }

  // mexeu (ou pediu a gaivota): acabou o começo seguro
  if (j.seguro && j.t >= j.paradoAte && (ent.andar !== 0 || ent.pular)) j.seguro = false;

  // andar, esconder, pular
  if (j.t >= j.paradoAte) {
    if (j.pulo) {
      const k = Math.min(1, (j.t - j.pulo.t0) / PULO_DURA);
      j.x = j.pulo.de + (j.pulo.ate - j.pulo.de) * k;
      if (k >= 1) {
        j.pulo = null;
        if (noVao(f, j.x)) return pego(j, 'caiu');
      }
      j.escondido = false;
    } else {
      const aqui = esconderijoAqui(f, j.x);
      j.escondido = ent.esconder && !!aqui;
      if (ent.pular && !j.escondido && f.vaos.length) {
        const ate = Math.min(f.comprimento, j.x + j.dir * PULO_DIST);
        j.pulo = { de: j.x, ate, t0: j.t };
      } else if (!j.escondido && ent.andar !== 0) {
        j.dir = ent.andar > 0 ? 1 : -1;
        let nx = j.x + ent.andar * VELOCIDADE * dt;
        nx = Math.max(f.trechos[j.trecho]!.inicio - 0.5, Math.min(f.comprimento, nx));
        // na beira de um vão, não cai andando: tem que pular
        for (const v of f.vaos) {
          if (j.x <= v.x && nx > v.x - 0.05) nx = Math.min(nx, v.x - 0.05);
          if (j.x >= v.x + v.w && nx < v.x + v.w + 0.05) nx = Math.max(nx, v.x + v.w + 0.05);
        }
        j.x = nx;
      }
    }
  }

  // o ponto de volta: o último esconderijo alcançado
  for (const e of f.esconderijos) if (j.x >= e.x && e.x > j.volta) j.volta = e.x;
  // passou para o próximo trecho
  const prox = f.trechos[j.trecho + 1];
  if (prox && j.x >= prox.inicio) {
    j.trecho++;
    j.volta = Math.max(j.volta, prox.inicio);
    avisar('trecho');
  }

  // fui visto?
  if (j.t >= j.imuneAte && !j.escondido && !j.seguro) {
    const noAlto = alturaDoPulo(j) > 0.2;
    for (const fa of f.fachos) if (Math.abs(centroDoFacho(fa, j.t) - j.x) < fa.w / 2) return pego(j, 'visto');
    for (const p of f.patrulhas) {
      const g = posicaoDaPatrulha(p, j.t);
      const dir = j.t < j.distraidoAte ? (-g.dir as 1 | -1) : g.dir;
      const frente = (j.x - g.x) * dir;
      if ((frente > -0.5 && frente < p.alcance) || (!noAlto && Math.abs(j.x - g.x) < 0.6)) return pego(j, 'visto');
    }
    if (f.cacador && j.cacador.etapa === 'olhando') return pego(j, 'visto');
  }

  if (j.x >= f.comprimento - 0.3) {
    j.fim = 'chegou';
  }
  return j;
}

function pego(j: Jogo, tipo: 'visto' | 'caiu'): Jogo {
  j.avisos = [...j.avisos, { tipo, t: j.t }];
  j.vistos++;
  j.vidas--;
  j.pulo = null;
  j.escondido = false;
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    return j;
  }
  j.x = j.volta;
  j.seguro = true;
  j.paradoAte = j.t + 0.7;
  j.imuneAte = j.t + 2.2;
  return j;
}
