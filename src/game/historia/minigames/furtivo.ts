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
 * (03/12/2026, rodada 2) Cada lugar virou uma fase diferente:
 *  - PORTO: o farol varre o cais e há SENTINELAS paradas olhando para você num trecho sem caixote.
 *    Só a GAIVOTA passa: ela voa até a sentinela e ela olha a gaivota por uns segundos. Uma por
 *    trecho; solte cedo demais e o tempo acaba antes de você passar.
 *  - TELHADOS: muitos VÃOS para pular (no ar não dá para se esconder) e poucas chaminés; a coruja
 *    avisa quando o Caçador vai olhar de verdade: dá tempo de mais um pulo ou não?
 *  - CATACUMBAS: NICHOS na parede, patrulhas que se cruzam e um VIGIA que vira de tempos em tempos.
 * As patrulhas, o farol e o vigia mudam um pouco a cada tentativa (montarFase com semente).
 * (rodada 4) Sem imunidade depois de ser pego (só até se mexer); o vigia das catacumbas olha mais tempo
 * do que fica virado e AVISA (lanterna tremendo) antes de voltar; mais um nicho no trecho 2 (justo).
 * (rodada 5, catacumbas) A RONDA DE TRÁS: a outra metade da patrulha varre o túnel atrás de você,
 * devagar, olhando DENTRO dos nichos. Esperar demais num nicho também entrega. E cada tentativa
 * muda o túnel: os nichos, o trecho de cada patrulha e o lugar do vigia (montarFase com semente).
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
  /** o relógio dele começa adiantado (cada tentativa, um pouco diferente) */
  t0?: number;
  /** SENTINELA (a === b): parada, olhando para este lado (-1 = para quem vem) */
  olha?: 1 | -1;
  /** VIGIA que vira: fica `vira` segundos virado para o túnel do lado (e não vê o corredor)... */
  vira?: number;
  /** ...e `ve` segundos olhando o corredor (padrão: igual a `vira`). Antes de voltar, a lanterna treme. */
  ve?: number;
}
export interface Vao {
  x: number;
  w: number;
}
export interface Trecho {
  inicio: number;
  fim: number;
}

/** A ronda de trás (catacumbas): uma luz que vem varrendo o túnel atrás do herói. */
export interface RondaAtras {
  /** unidades por segundo */
  vel: number;
  /** quanto atrás do começo do trecho ela começa (e quanto atrás do nicho, depois de pegar) */
  atras: number;
  /** quantos segundos ela demora para começar a andar */
  espera: number;
}

export interface Fase {
  variante: Variante;
  ronda?: RondaAtras;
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

const trechos3 = (c: number, a: number, b: number): Trecho[] => [
  { inicio: 1, fim: a },
  { inicio: a, fim: b },
  { inicio: b, fim: c },
];

export const FASES: Record<Variante, Fase> = {
  // o cais: o farol varre, caixotes e barris para se esconder, e SENTINELAS em trechos abertos
  porto: {
    variante: 'porto',
    comprimento: 60,
    trechos: trechos3(60, 20, 40),
    esconderijos: [...E('caixote', [5, 10, 15, 19]), ...E('barril', [24, 29], 1.3), ...E('caixote', [38.5, 44, 49]), ...E('barril', [57.5], 1.3)],
    fachos: [
      { a: 3, b: 20, w: 3.2, periodo: 6, fase: 1.5 },
      { a: 22, b: 30, w: 3, periodo: 5.4, fase: 2 },
    ],
    patrulhas: [
      { a: 34, b: 34, vel: 0, alcance: 3.6, olha: -1 },
      { a: 54, b: 54, vel: 0, alcance: 3.6, olha: -1 },
      { a: 44, b: 51, vel: 1.2, alcance: 3 },
    ],
    vaos: [],
    cacador: false,
    gaivota: true,
  },
  // os telhados: vão atrás de vão, poucas chaminés; o Caçador olha de longe
  telhados: {
    variante: 'telhados',
    comprimento: 60,
    trechos: trechos3(60, 20, 40),
    esconderijos: E('chamine', [5, 12, 18.5, 26, 33, 38.5, 45, 51.5, 57], 1.8),
    fachos: [],
    patrulhas: [{ a: 50.2, b: 53.4, vel: 1.1, alcance: 2.6 }],
    vaos: [
      { x: 8, w: 1.4 },
      { x: 14.8, w: 2 },
      { x: 21.6, w: 1.8 },
      { x: 29, w: 2.2 },
      { x: 35.4, w: 1.5 },
      { x: 41.2, w: 2.2 },
      { x: 48, w: 1.6 },
      { x: 54, w: 1.8 },
    ],
    cacador: true,
    gaivota: false,
  },
  // as catacumbas: nichos na parede, patrulhas que se cruzam e o vigia que vira
  catacumbas: {
    variante: 'catacumbas',
    comprimento: 56,
    trechos: trechos3(56, 19, 38),
    esconderijos: E('nicho', [5, 10.5, 15.5, 22, 26.5, 30, 33.5, 41, 46.5, 51.5], 1.4),
    fachos: [],
    patrulhas: [
      { a: 7, b: 17, vel: 1.2, alcance: 4 },
      { a: 21, b: 35, vel: 1.3, alcance: 4 },
      { a: 24, b: 34, vel: 0.9, alcance: 3.6, t0: 5 },
      { a: 44, b: 44, vel: 0, alcance: 4, olha: -1, vira: 2.4, ve: 3.4 },
      { a: 48, b: 55, vel: 1.6, alcance: 3.8 },
    ],
    vaos: [],
    cacador: false,
    gaivota: false,
    ronda: { vel: 0.4, atras: 9, espera: 4 },
  },
};

/** A fase desta tentativa: o mesmo lugar, mas o farol, as patrulhas e o vigia com outro ritmo. */
export function montarFase(v: Variante, semente = Math.floor(Math.random() * 1e9)): Fase {
  let a = semente >>> 0 || 1;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const base = FASES[v];
  const mexe = (x: number, d: number) => x + (r() - 0.5) * 2 * d;
  if (v === 'catacumbas') {
    // o túnel muda: cada nicho anda um pouco (sem encostar no vizinho nem sair do trecho dele),
    // cada patrulha cobre um pedaço um pouco diferente, e o vigia fica num lugar diferente
    const nichos = base.esconderijos.map((e) => ({ ...e, x: mexe(e.x, 0.7) }));
    for (let k = 1; k < nichos.length; k++) nichos[k]!.x = Math.max(nichos[k]!.x, nichos[k - 1]!.x + 2.6);
    const patrulhas = base.patrulhas.map((p) => {
      if (p.a === p.b) {
        const x = mexe(p.a, 0.5);
        return { ...p, a: x, b: x };
      }
      const d = mexe(0, 0.5);
      return { ...p, a: p.a + d, b: Math.min(55, p.b + d + mexe(0, 0.4)) };
    });
    // o vigia nunca em cima de um nicho (para o nicho dele ficar antes ou depois, nunca embaixo)
    const vig = patrulhas.find((p) => p.vira);
    if (vig) {
      const perto = nichos.find((e) => Math.abs(e.x - vig.a) < 1.4);
      if (perto) vig.a = vig.b = perto.x + (vig.a >= perto.x ? 1.4 : -1.4);
    }
    return {
      ...base,
      esconderijos: nichos,
      patrulhas: patrulhas.map((p) => ({ ...p, vel: p.vel * (0.88 + r() * 0.24), t0: (p.t0 ?? 0) + r() * 6, vira: p.vira ? p.vira * (0.9 + r() * 0.2) : undefined, ve: p.ve ? p.ve * (0.9 + r() * 0.2) : undefined })),
    };
  }
  return {
    ...base,
    fachos: base.fachos.map((f) => ({ ...f, periodo: f.periodo * (0.9 + r() * 0.2), fase: r() * f.periodo })),
    patrulhas: base.patrulhas.map((p) => ({ ...p, vel: p.vel * (0.88 + r() * 0.24), t0: (p.t0 ?? 0) + r() * 6, vira: p.vira ? p.vira * (0.9 + r() * 0.2) : undefined, ve: p.ve ? p.ve * (0.9 + r() * 0.2) : undefined })),
  };
}

export const VELOCIDADE = 3.1;
const PULO_DURA = 0.62;
const PULO_DIST = 2.7;

export type Aviso = 'visto' | 'caiu' | 'trecho' | 'gaivota' | 'coruja';
/** quem pegou o herói (para a tela de derrota dizer o que deu errado) */
export type PegoPor = 'farol' | 'patrulha' | 'sentinela' | 'cacador' | 'caiu' | 'ronda';
/** a gaivota leva um tempinho voando até a sentinela; depois ela fica olhando a gaivota */
export const GAIVOTA_VOO = 0.6;
export const GAIVOTA_DURA = 3.4;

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
  /** a sentinela distraída pela gaivota (índice em fase.patrulhas), de quando até quando */
  distraido: { p: number; de: number; ate: number } | null;
  /** quem pegou da última vez */
  pegoPor: PegoPor | null;
  cacador: EstadoCacador;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'chegou' | 'perdeu' | null;
  /** quantas vezes foi visto (para a frase do fim) */
  vistos: number;
  /** (03/12/2026) no começo do trecho e depois de ser pego: ninguém vê você até você se mexer */
  seguro: boolean;
  /** (rodada 5) a frente da luz da ronda de trás (catacumbas), e quando ela volta a andar */
  ronda: number;
  rondaAnda: number;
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
    distraido: null,
    pegoPor: null,
    cacador: { etapa: 'calmo', ate: 3, verdade: true },
    avisos: [],
    fim: null,
    vistos,
    seguro: true,
    ronda: x - (fase.ronda?.atras ?? 0),
    rondaAnda: fase.ronda?.espera ?? 0,
  };
}

/** Onde está o centro do facho agora. */
export function centroDoFacho(f: Facho, t: number) {
  return (f.a + f.b) / 2 + ((f.b - f.a) / 2) * Math.sin((2 * Math.PI * (t + f.fase)) / f.periodo);
}

/** Onde está o guarda e para que lado olha (ele para um instante em cada ponta, olhando). */
/** quanto tempo antes de o vigia voltar a olhar o corredor a lanterna dele treme (o aviso) */
export const AVISO_VOLTA = 0.9;

export function posicaoDaPatrulha(p: Patrulha, t0: number): { x: number; dir: 1 | -1; parado: boolean; cego?: boolean; volta?: boolean } {
  const t = t0 + (p.t0 ?? 0);
  if (p.a === p.b) {
    const olha = p.olha ?? -1;
    if (!p.vira) return { x: p.a, dir: olha, parado: true };
    const ve = p.ve ?? p.vira;
    const f = ((t % (ve + p.vira)) + ve + p.vira) % (ve + p.vira);
    const cego = f >= ve;
    return { x: p.a, dir: olha, parado: true, cego, volta: cego && ve + p.vira - f < AVISO_VOLTA };
  }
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

  // a gaivota (uma por trecho): voa até a sentinela mais perto à frente, que fica olhando para ela
  if (ent.gaivota && f.gaivota && !j.gaivotaUsada && j.t >= j.paradoAte) {
    const alvo = sentinelaDaGaivota(f, j.x);
    if (alvo >= 0) {
      j.gaivotaUsada = true;
      j.distraido = { p: alvo, de: j.t + GAIVOTA_VOO, ate: j.t + GAIVOTA_VOO + GAIVOTA_DURA };
      avisar('gaivota');
    }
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
        if (noVao(f, j.x)) return pego(j, 'caiu', 'caiu');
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
    j.gaivotaUsada = false;
    // trecho novo: a ronda de trás fica para trás de novo (o trecho começa com o tempo inteiro)
    if (f.ronda) {
      j.ronda = Math.min(j.ronda, prox.inicio - f.ronda.atras);
      j.rondaAnda = j.t + f.ronda.espera;
    }
    avisar('trecho');
  }

  // a ronda de trás anda (mesmo com o herói parado) e olha dentro dos nichos
  if (f.ronda) {
    if (j.t >= j.rondaAnda) j.ronda += f.ronda.vel * dt;
    if (j.t >= j.imuneAte && j.x < j.ronda + 0.3) return pego(j, 'visto', 'ronda');
  }

  // fui visto?
  if (j.t >= j.imuneAte && !j.escondido && !j.seguro) {
    const noAlto = alturaDoPulo(j) > 0.2;
    for (const fa of f.fachos) if (Math.abs(centroDoFacho(fa, j.t) - j.x) < fa.w / 2) return pego(j, 'visto', 'farol');
    for (const [k, p] of f.patrulhas.entries()) {
      if (distraida(j, k)) continue;
      const g = posicaoDaPatrulha(p, j.t);
      if (g.cego) continue;
      const frente = (j.x - g.x) * g.dir;
      if ((frente > -0.5 && frente < p.alcance) || (!noAlto && Math.abs(j.x - g.x) < 0.6)) return pego(j, 'visto', p.a === p.b ? 'sentinela' : 'patrulha');
    }
    if (f.cacador && j.cacador.etapa === 'olhando') return pego(j, 'visto', 'cacador');
  }

  if (j.x >= f.comprimento - 0.3) {
    j.fim = 'chegou';
  }
  return j;
}

/** A sentinela está olhando a gaivota agora? */
export function distraida(j: Jogo, k: number) {
  return !!j.distraido && j.distraido.p === k && j.t >= j.distraido.de && j.t < j.distraido.ate;
}

/** A sentinela que a gaivota vai distrair: a mais perto à frente (até 9 de distância), ou -1. */
export function sentinelaDaGaivota(f: Fase, x: number) {
  let melhor = -1;
  f.patrulhas.forEach((p, k) => {
    if (p.a !== p.b || p.a < x - 0.5 || p.a - x > 9) return;
    if (melhor < 0 || p.a < f.patrulhas[melhor]!.a) melhor = k;
  });
  return melhor;
}

function pego(j: Jogo, tipo: 'visto' | 'caiu', por: PegoPor): Jogo {
  j.avisos = [...j.avisos, { tipo, t: j.t }];
  j.pegoPor = por;
  j.gaivotaUsada = false;
  j.distraido = null;
  j.vistos++;
  j.vidas--;
  j.pulo = null;
  j.escondido = false;
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    return j;
  }
  // (rodada 4) volta para o último nicho, SEGURO só até se mexer: quem segura a seta e sai
  // correndo é visto de novo (antes, 2,2 s de imunidade deixavam passar correndo pelos guardas)
  j.x = j.volta;
  if (j.fase.ronda) {
    j.ronda = Math.min(j.ronda, j.volta - j.fase.ronda.atras * 0.7);
    j.rondaAnda = j.t + 0.7 + j.fase.ronda.espera;
  }
  j.seguro = true;
  j.paradoAte = j.t + 0.7;
  j.imuneAte = j.t + 0.7;
  return j;
}
