/**
 * A BORDADA (Cap. 5 do Octavius, a batalha no mar; refeito em 03/12/2026, rodada 4).
 * De lado: o nosso navio na esquerda, as galeras de ferro do Censor no mar, perto (embaixo, grandes)
 * e longe (perto do horizonte, pequenas), indo e vindo.
 *  - SEGURE FOGO: a força sobe e desce. SOLTE para atirar. Mais força = mais longe e mais demora.
 *    Uma bala por vez, e o canhão leva RECARGA segundos para recarregar (só recarrega em pé).
 *    A pólvora é contada (BALAS): tiro a esmo acaba com ela.
 *  - Cada galera patrulha a SUA faixa do mar (perto, no meio ou longe): remam, PARAM um pouco (alvo
 *    fácil) e viram. Só o meio do casco conta. Uma força só nunca serve para a frota inteira.
 *  - Quando uma galera brilha, a bala vem: SEGURE ABAIXAR atrás da amurada até ela cair.
 *    A galera grande atira DUAS vezes seguidas.
 *  - Galera pequena afunda com 1 tiro; a grande, com 2. Afunde 5.
 * Cada tentativa sorteia outra frota (posições, velocidades, tamanhos, ritmo, paradas).
 */

export const ALCANCE_MIN = 22;
export const ALCANCE_MAX = 100;
export const CARGA = 1.5; // segundos de 0 a 100%
export const LARGURA = { pequeno: 11, grande: 17 };
/** Só o meio do casco conta: a bala tem que cair a menos de MIOLO * largura do centro. */
export const MIOLO = 0.38;
/** Onde os navios deles andam (vão e voltam): sempre inteiros na tela. */
export const X_MIN = 32;
export const X_MAX = 90;
/** Da faísca até a bala cair: começa folgado e encurta um pouco com a frota. */
export const AVISO = 1.5;
export const AVISO_MIN = 1.15;
/** A segunda bala da galera grande. */
export const RAJADA = 0.6;
export const RECARGA = 1.5;
export const BALAS = 14;
export const PARADA = 2.4;
/**
 * As três faixas do mar (perto, meio, longe) onde as galeras patrulham. Entre uma faixa e outra há
 * um vão: um tiro na mesma força sempre só alcança a faixa dele.
 */
export const FAIXAS: [number, number][] = [
  [32, 46],
  [54, 68],
  [76, 90],
];
export const CASCO = 4;
export const META = 5;

export type Tam = 'pequeno' | 'grande';
export interface Navio {
  id: number;
  faixa: number;
  x: number;
  vx: number;
  tam: Tam;
  vida: number;
  proxTiro: number;
  /** a segunda bala da grande (tempo em que sai), ou null */
  rajada: number | null;
  aviso: number;
  /** remando ou parado (remos para cima), até `ate` */
  parado: boolean;
  ate: number;
  afundando: number; // >0: afundando (segundos)
}
export interface Bala {
  de: 'nos' | number;
  x0: number;
  x1: number;
  t0: number;
  dura: number;
}

/** Um sorteio repetível (a mesma semente dá a mesma frota: os testes usam isso). */
export function sorteador(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Entra = {
  /** a faixa (0 perto, 1 meio, 2 longe) */
  faixa: number;
  x: number;
  vx: number;
  tam: Tam;
  tiro: number;
  anda: [number, number];
  vira: number[];
};

/**
 * A frota do Censor, na ordem em que entra (sorteada a cada tentativa): cada navio é um pouco
 * mais rápido e atira um pouco mais seguido que o anterior; 3 dos 7 são grandes.
 */
export function gerarFrota(semente: number): Entra[] {
  const r = sorteador(semente);
  const grandes = new Set<number>();
  while (grandes.size < 3) grandes.add(1 + Math.floor(r() * 6));
  // as faixas: no máximo 3 galeras por faixa, e duas seguidas nunca na mesma
  let faixas: number[] = [];
  for (let tenta = 0; tenta < 200; tenta++) {
    faixas = [0, 1, 2, 0, 1, 2, Math.floor(r() * 3)];
    for (let k = faixas.length - 1; k > 0; k--) {
      const m = Math.floor(r() * (k + 1));
      [faixas[k], faixas[m]] = [faixas[m]!, faixas[k]!];
    }
    if (faixas.every((f, k) => k === 0 || f !== faixas[k - 1])) break;
  }
  return Array.from({ length: 7 }, (_, k) => ({
    faixa: faixas[k]!,
    x: FAIXAS[faixas[k]!]![0] + 2 + r() * (FAIXAS[faixas[k]!]![1] - FAIXAS[faixas[k]!]![0] - 4),
    vx: (r() < 0.5 ? -1 : 1) * (3.6 + k * 0.45 + r() * 1.2),
    tam: grandes.has(k) ? 'grande' : 'pequeno',
    tiro: Math.max(3.4, 5.4 - k * 0.3 + r() * 0.6),
    // quanto tempo rema entre uma parada e outra (sorteado entre os dois)
    anda: [2.6 + r() * 0.8, 4 + r() * 1.2] as [number, number],
    // depois de cada parada: vira (1) ou segue (0)
    vira: Array.from({ length: 12 }, () => (r() < 0.5 ? 1 : 0)),
  }));
}
/** Uma frota de exemplo (para os testes). */
export const FROTA: Entra[] = gerarFrota(1);
export const NA_AGUA = 2; // quantos navios ao mesmo tempo

export const alcance = (forca: number) => ALCANCE_MIN + forca * (ALCANCE_MAX - ALCANCE_MIN);
export const voo = (forca: number) => 0.7 + forca * 0.8;
/** A força da carga: sobe e desce (vai e volta) enquanto você segura. */
export const forcaDa = (carga: number) => {
  const f = (carga / CARGA) % 2;
  return f <= 1 ? f : 2 - f;
};

export type Aviso = 'tiro' | 'acertou' | 'agua' | 'afundou' | 'faisca' | 'dano' | 'defendeu' | 'entrou' | 'parou' | 'pronto';
/** Na água: a bala caiu antes do navio mais perto (curto) ou passou dele (longo). */
export type Erro = 'curto' | 'longo';

export interface Jogo {
  t: number;
  /** a frota desta tentativa */
  frota: Entra[];
  navios: Navio[];
  proxNavio: number;
  balas: Bala[];
  carga: number | null;
  /** segundos que faltam para o canhão ficar pronto */
  recarga: number;
  /** pólvora: quantos tiros ainda */
  municao: number;
  abaixado: boolean;
  casco: number;
  afundados: number;
  avisos: { tipo: Aviso; t: number; x?: number; erro?: Erro; id?: number }[];
  fim: 'ganhou' | 'perdeu' | null;
  /** por que perdeu */
  causa: 'casco' | 'polvora' | null;
}

const remar = (f: Entra, id: number, t: number) => t + f.anda[0] + (((id * 7 + Math.floor(t)) % 5) / 4) * (f.anda[1] - f.anda[0]);

function entrar(j: Jogo): Jogo {
  const f = j.frota[j.proxNavio % j.frota.length]!;
  // na faixa dela; se outra galera já está nessa faixa, vai para a faixa livre mais perto
  const vivos = j.navios.filter((n) => n.afundando === 0);
  let faixa = f.faixa;
  if (vivos.some((n) => n.faixa === faixa)) faixa = [0, 1, 2].filter((q) => !vivos.some((n) => n.faixa === q)).sort((a, b) => Math.abs(a - f.faixa) - Math.abs(b - f.faixa))[0] ?? faixa;
  const [lo, hi] = FAIXAS[faixa]!;
  const x = faixa === f.faixa ? f.x : lo + ((f.x - FAIXAS[f.faixa]![0]) / (FAIXAS[f.faixa]![1] - FAIXAS[f.faixa]![0])) * (hi - lo);
  const id = j.proxNavio;
  const aviso = Math.max(AVISO_MIN, AVISO - id * 0.07);
  const n: Navio = {
    id,
    faixa,
    x,
    vx: f.vx,
    tam: f.tam,
    vida: f.tam === 'grande' ? 2 : 1,
    proxTiro: j.t + f.tiro,
    rajada: null,
    aviso,
    parado: false,
    ate: remar(f, id, j.t),
    afundando: 0,
  };
  return {
    ...j,
    navios: [...j.navios, n],
    proxNavio: id + 1,
    avisos: [...j.avisos, { tipo: 'entrou', t: j.t, x: n.x, id }],
  };
}

export function novoJogo(semente: number = Math.floor(Math.random() * 1e9)): Jogo {
  let j: Jogo = {
    t: 0,
    frota: gerarFrota(semente),
    navios: [],
    proxNavio: 0,
    balas: [],
    carga: null,
    recarga: 0,
    municao: BALAS,
    abaixado: false,
    casco: CASCO,
    afundados: 0,
    avisos: [],
    fim: null,
    causa: null,
  };
  j = entrar(j);
  j.navios = j.navios.map((n) => ({ ...n, proxTiro: n.proxTiro + 2 }));
  return j;
}

export interface Entrada {
  fogo: boolean; // segurando
  abaixar: boolean;
}

export const posicao = (b: Bala, t: number) => {
  const k = Math.min(1, Math.max(0, (t - b.t0) / b.dura));
  return { x: b.x0 + (b.x1 - b.x0) * k, k };
};

/** O canhão está pronto: recarregado, sem bala nossa no ar e com pólvora. */
export const pronto = (j: Jogo) => j.recarga <= 0 && j.municao > 0 && !j.balas.some((b) => b.de === 'nos');

/** Depois de parar, vira ou segue (sorteado na frota; repetível). */
const viraDepois = (f: Entra, n: Navio, t: number) => f.vira[(n.id + Math.floor(t / 3)) % f.vira.length] === 1;

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  let j: Jogo = {
    ...j0,
    t: j0.t + dt,
    avisos: j0.avisos.filter((a) => j0.t - a.t < 2),
  };
  const avisar = (tipo: Aviso, x?: number, erro?: Erro, id?: number) => (j.avisos = [...j.avisos, { tipo, t: j.t, x, erro, id }]);

  // abaixar, recarregar, carregar
  j.abaixado = ent.abaixar;
  const estavaPronto = pronto(j0);
  if (!j.abaixado && j.recarga > 0) j.recarga = Math.max(0, j.recarga - dt);
  if (j.abaixado) j.carga = null;
  else if (ent.fogo) {
    if (j.carga !== null || pronto(j)) j.carga = (j.carga ?? 0) + dt;
  } else if (j.carga !== null) {
    const f = forcaDa(j.carga);
    j.balas = [...j.balas, { de: 'nos', x0: 6, x1: alcance(f), t0: j.t, dura: voo(f) }];
    j.carga = null;
    j.recarga = RECARGA;
    j.municao -= 1;
    avisar('tiro');
  }

  // os navios remam, param, viram e atiram
  const novasBalas: Bala[] = [];
  j.navios = j.navios.map((n0) => {
    const n = { ...n0 };
    if (n.afundando > 0) {
      n.afundando += dt;
      return n;
    }
    const f = j.frota[n.id % j.frota.length]!;
    if (j.t >= n.ate) {
      if (n.parado) {
        n.parado = false;
        if (viraDepois(f, n, j.t)) n.vx = -n.vx;
        n.ate = remar(f, n.id, j.t);
      } else {
        n.parado = true;
        n.ate = j.t + PARADA;
        avisar('parou', n.x, undefined, n.id);
      }
    }
    if (!n.parado) n.x += n.vx * dt;
    const [lo, hi] = FAIXAS[n.faixa]!;
    if (n.x < lo && n.vx < 0) n.vx = -n.vx;
    if (n.x > hi && n.vx > 0) n.vx = -n.vx;
    if (j.t >= n.proxTiro) {
      n.proxTiro = j.t + f.tiro;
      novasBalas.push({ de: n.id, x0: n.x, x1: 8, t0: j.t, dura: n.aviso });
      if (n.tam === 'grande') n.rajada = j.t + RAJADA;
      avisar('faisca', n.x, undefined, n.id);
    }
    if (n.rajada !== null && j.t >= n.rajada) {
      n.rajada = null;
      novasBalas.push({ de: n.id, x0: n.x, x1: 8, t0: j.t, dura: n.aviso });
      avisar('faisca', n.x, undefined, n.id);
    }
    return n;
  });
  j.balas = [...j.balas, ...novasBalas];
  j.navios = j.navios.filter((n) => n.afundando < 1.6);
  // as balas caem
  const voando: Bala[] = [];
  for (const b of j.balas) {
    if (j.t - b.t0 < b.dura) {
      voando.push(b);
      continue;
    }
    if (b.de === 'nos') {
      const alvo = j.navios.find((n) => n.afundando === 0 && Math.abs(n.x - b.x1) < LARGURA[n.tam] * MIOLO);
      if (alvo) {
        alvo.vida -= 1;
        if (alvo.vida <= 0) {
          alvo.afundando = 0.001;
          j.afundados += 1;
          avisar('afundou', alvo.x);
        } else avisar('acertou', alvo.x);
      } else {
        const perto = j.navios.filter((n) => n.afundando === 0).sort((p, q) => Math.abs(p.x - b.x1) - Math.abs(q.x - b.x1))[0];
        avisar('agua', b.x1, perto && perto.x < b.x1 ? 'longo' : 'curto');
      }
    } else if (j.abaixado) avisar('defendeu');
    else {
      j.casco -= 1;
      avisar('dano');
    }
  }
  j.balas = voando;
  if (!estavaPronto && pronto(j)) avisar('pronto');

  if (j.casco <= 0) {
    j.fim = 'perdeu';
    j.causa = 'casco';
  } else if (j.afundados >= META) j.fim = 'ganhou';
  else if (j.municao <= 0 && !j.balas.some((b) => b.de === 'nos') && j.carga === null) {
    j.fim = 'perdeu';
    j.causa = 'polvora';
  } else {
    const vivos = j.navios.filter((n) => n.afundando === 0).length;
    const faltam = META - j.afundados;
    if (vivos < Math.min(NA_AGUA, faltam)) j = entrar(j);
  }
  return j;
}
