/**
 * O TÚNEL DAS TRÊS TRANCAS (o revezamento do capítulo secreto; refeito em 03/12/2026).
 * Antes: bolinhas coloridas em cima das coisas, dois botões (trocar e agir) e o minimapa cobrindo a troca.
 * Agora: só cabe UM na frente. Quem está na frente resolve sozinho o que chega nele, se for a coisa dele:
 *  - PEDRA rolando: o Cassius segura com o escudo;
 *  - RATO de corda: o Octavius prende na rede;
 *  - BURACO no escuro: o Helios ilumina e eles pulam.
 * Chegou na pessoa errada (ou no meio da troca): perde um coração. Você só escolhe quem vai na frente.
 * Cada fase termina numa TRANCA com desenhos (escudo, rede, sol): toque nos três na ordem, antes da
 * areia da ampulheta acabar. Abriu a tranca: recupera um coração. Três trancas, três fases.
 * (03/12/2026, revisão) A TRANCA SÓ MOSTRA O SEGREDO UM INSTANTE: os desenhos piscam e somem; depois é de
 * memória (errou: piscam de novo, e custa um coração). E o túnel ENSINA jogando: na primeira tranca, a
 * primeira pedra, o primeiro rato (e, na segunda, o primeiro buraco) esperam parados até você trocar.
 * (rodada 2) Cada tentativa é diferente: a ordem das coisas, os espaços entre elas e o segredo das
 * trancas são sorteados (FASES é o molde: velocidade, quantas coisas e o tamanho da tranca).
 */

export type Quem = 'cassius' | 'octavius' | 'helios';
export type Coisa = 'pedra' | 'rato' | 'buraco';
export const DONO: Record<Coisa, Quem> = { pedra: 'cassius', rato: 'octavius', buraco: 'helios' };
export const ORDEM: Quem[] = ['cassius', 'octavius', 'helios'];

export const ZONA = 26; // onde quem está na frente encontra a coisa (em % da tela)
export const TROCA = 0.25;
export const VIDAS = 3;
export const TEMPO_TRANCA = 7;
/** Quanto tempo o segredo da tranca fica à vista (depois some). */
export const mostraTranca = (fase: number) => 1.2 + FASES[fase]!.tranca.length * 0.3;
/** Onde a coisa de ensinar espera parada (em % da tela). */
export const ESPERA_X = ZONA + 16;
/** As coisas que ensinam (a primeira de cada tipo): esperam você trocar. */
export const ENSINA = new Set([0, 1, 100]);

export interface Fase {
  vel: number; // % da tela por segundo
  coisas: { tipo: Coisa; t: number }[]; // quando cada coisa entra (segundos desde o começo da fase)
  tranca: Quem[];
}
const seq = (inicio: number, itens: [Coisa, number][]) => {
  let t = inicio;
  return itens.map(([tipo, gap]) => {
    t += gap;
    return { tipo, t };
  });
};
export const FASES: Fase[] = [
  {
    vel: 24,
    coisas: seq(0, [['pedra', 1.4], ['rato', 2.6], ['pedra', 2.4], ['rato', 2.2], ['rato', 1.6], ['pedra', 2.2], ['rato', 1.9], ['pedra', 1.9]]),
    tranca: ['cassius', 'octavius', 'cassius'],
  },
  {
    vel: 28,
    coisas: seq(0, [['buraco', 1.4], ['pedra', 2.2], ['buraco', 2], ['rato', 1.8], ['pedra', 1.6], ['buraco', 1.6], ['buraco', 1.2], ['rato', 1.6], ['pedra', 1.5], ['rato', 1.4]]),
    tranca: ['helios', 'cassius', 'octavius', 'helios'],
  },
  {
    vel: 32,
    coisas: seq(0, [['rato', 1.4], ['buraco', 1.5], ['pedra', 1.3], ['pedra', 0.9], ['rato', 1.3], ['buraco', 1.1], ['rato', 1.2], ['pedra', 1.1], ['buraco', 1.2], ['buraco', 0.8], ['rato', 1.1], ['pedra', 1.1]]),
    tranca: ['octavius', 'helios', 'cassius', 'octavius', 'helios'],
  },
];

/** O molde sorteado: mesma velocidade e quantidade de cada coisa, outra ordem, outros espaços, outra tranca. */
function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}
export function sortearFases(semente: number): Fase[] {
  let s = semente >>> 0;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  return FASES.map((f, fi) => {
    const tipos = f.coisas.map((c) => c.tipo);
    // as primeiras que ensinam ficam no lugar (fase 1: pedra e rato; fase 2: buraco)
    const fixas = fi === 0 ? 2 : fi === 1 ? 1 : 0;
    const resto = tipos.slice(fixas);
    for (let k = resto.length - 1; k > 0; k--) {
      const i = Math.floor(r() * (k + 1));
      [resto[k], resto[i]] = [resto[i]!, resto[k]!];
    }
    const gaps = f.coisas.map((c, k) => (k === 0 ? c.t : c.t - f.coisas[k - 1]!.t));
    let t = 0;
    const coisas = [...tipos.slice(0, fixas), ...resto].map((tipo, k) => {
      const g = k < fixas ? gaps[k]! : Math.max(0.8, gaps[k]! * (0.8 + r() * 0.4));
      t += g;
      return { tipo, t };
    });
    const tranca = f.tranca.map(() => ORDEM[Math.floor(r() * 3)]!);
    // nunca o mesmo desenho três vezes seguidas
    for (let k = 2; k < tranca.length; k++) if (tranca[k] === tranca[k - 1] && tranca[k] === tranca[k - 2]) tranca[k] = ORDEM[(ORDEM.indexOf(tranca[k]!) + 1) % 3]!;
    return { vel: f.vel, coisas, tranca };
  });
}

export type Aviso = 'troca' | 'certo' | 'ai' | 'tranca' | 'clique' | 'abriu' | 'errou-tranca' | 'acabou';
export interface Vindo {
  id: number;
  tipo: Coisa;
  x: number;
}
export interface Jogo {
  t: number;
  fase: number;
  faseT: number; // quando a fase começou
  saiu: number; // quantas coisas da fase já entraram
  vindo: Vindo[];
  frente: Quem;
  trocandoAte: number;
  vidas: number;
  tranca: { feitos: number; ate: number; mostraAte: number } | null;
  /** A coisa de ensinar parada esperando quem resolve (ou null). */
  esperando: Quem | null;
  resolvidos: { id: number; tipo: Coisa; t: number; certo: boolean }[];
  /** As fases desta tentativa (sorteadas). */
  plano: Fase[];
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(fase = 0, semente?: number): Jogo {
  const plano = sortearFases(semente ?? Math.floor(Math.random() * 1e9));
  return { t: 0, fase, faseT: 0, saiu: 0, vindo: [], frente: fase === 0 ? 'octavius' : 'cassius', trocandoAte: 0, vidas: VIDAS, tranca: null, esperando: null, resolvidos: [], plano, avisos: [], fim: null };
}

/** Toque num retrato: na tranca, é o próximo desenho; no túnel, troca quem vai na frente. */
export function tocar(j0: Jogo, quem: Quem): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0 };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  if (j.tranca) {
    // enquanto o segredo está à vista, a tranca não aceita (é para olhar e guardar)
    if (j.t < j.tranca.mostraAte) return j;
    const precisa = j.plano[j.fase]!.tranca[j.tranca.feitos];
    if (quem === precisa) {
      j.tranca = { ...j.tranca, feitos: j.tranca.feitos + 1 };
      avisar('clique');
    } else {
      j.tranca = novaTranca(j);
      j.vidas--;
      avisar('errou-tranca');
    }
    j.frente = quem;
    return conferir(j);
  }
  if (quem === j.frente) return j;
  j.frente = quem;
  if (j.esperando === quem) j.esperando = null;
  j.trocandoAte = j.t + TROCA;
  avisar('troca');
  return j;
}

function novaTranca(j: Jogo) {
  const m = mostraTranca(j.fase);
  return { feitos: 0, ate: j.t + m + TEMPO_TRANCA, mostraAte: j.t + m };
}

function conferir(j: Jogo): Jogo {
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    j.avisos = [...j.avisos, { tipo: 'acabou', t: j.t }];
    return j;
  }
  const f = j.plano[j.fase]!;
  if (j.tranca && j.tranca.feitos >= f.tranca.length) {
    j.avisos = [...j.avisos, { tipo: 'abriu', t: j.t }];
    j.vidas = Math.min(VIDAS, j.vidas + 1);
    j.tranca = null;
    if (j.fase + 1 >= FASES.length) {
      j.fim = 'ganhou';
      j.avisos = [...j.avisos, { tipo: 'acabou', t: j.t }];
      return j;
    }
    j.fase++;
    j.faseT = j.t;
    j.saiu = 0;
    j.vindo = [];
  }
  return j;
}

export function passo(j0: Jogo, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2), resolvidos: j0.resolvidos.filter((r) => j0.t - r.t < 1.2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const f = j.plano[j.fase]!;

  if (j.tranca) {
    if (j.t >= j.tranca.ate) {
      j.vidas--;
      j.tranca = novaTranca(j);
      avisar('errou-tranca');
    }
    return conferir(j);
  }

  // entram as coisas
  while (j.saiu < f.coisas.length && j.t - j.faseT >= f.coisas[j.saiu]!.t) {
    j.vindo = [...j.vindo, { id: j.fase * 100 + j.saiu, tipo: f.coisas[j.saiu]!.tipo, x: 100 }];
    j.saiu++;
  }
  // a coisa de ensinar para antes de chegar e espera a troca (tudo para junto)
  const ensina = j.vindo.find((v) => ENSINA.has(v.id) && v.x <= ESPERA_X && DONO[v.tipo] !== j.frente);
  j.esperando = ensina ? DONO[ensina.tipo] : null;
  if (ensina) {
    j.faseT += dt;
    return conferir(j);
  }
  // andam até quem está na frente
  j.vindo = j.vindo.map((v) => ({ ...v, x: v.x - f.vel * dt }));
  for (const v of j.vindo.filter((v) => v.x <= ZONA)) {
    const certo = j.t >= j.trocandoAte && DONO[v.tipo] === j.frente;
    j.resolvidos = [...j.resolvidos, { id: v.id, tipo: v.tipo, t: j.t, certo }];
    if (certo) avisar('certo');
    else {
      j.vidas--;
      avisar('ai');
    }
  }
  j.vindo = j.vindo.filter((v) => v.x > ZONA);

  // acabaram as coisas: chega a tranca
  if (j.saiu >= f.coisas.length && j.vindo.length === 0 && j.vidas > 0) {
    j.tranca = novaTranca(j);
    avisar('tranca');
  }
  return conferir(j);
}

/** A próxima coisa que vai chegar (a mais perto). */
export const proximaCoisa = (j: Jogo) => j.vindo.reduce<Vindo | null>((m, v) => (!m || v.x < m.x ? v : m), null);
