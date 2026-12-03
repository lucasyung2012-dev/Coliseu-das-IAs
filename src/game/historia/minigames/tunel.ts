/**
 * O TÚNEL DAS TRÊS TRANCAS (o revezamento do capítulo secreto; refeito em 03/12/2026).
 * Só cabe UM na frente. Quem está na frente resolve sozinho o que chega nele, se souber:
 *  - PEDRA rolando: o Cassius segura com o escudo;
 *  - RATO de corda: o Octavius prende na rede;
 *  - BURACO no escuro: o Helios ilumina e eles pulam;
 *  - (rodada 3) MORCEGOS: o Helios espanta com a luz OU o Octavius pega na rede;
 *  - (rodada 3) CAIXOTE no caminho: o Cassius arrebenta com o escudo OU o Octavius escala.
 * Chegou em quem não sabe (ou no meio da troca): perde um coração. Você só escolhe quem vai na frente.
 * FÔLEGO (rodada 3): trocar cansa. Depois de uma troca, a próxima só sai depois de RECARGA segundos
 * (os retratos ficam apagados, enchendo). Por isso não basta trocar para o dono da coisa mais perto: quando
 * vem uma coisa que dois sabem resolver e, logo atrás, a de um deles, quem vai na frente tem que ser
 * ESSE (o que serve para as duas). O Brutus monta essas armadilhas de propósito.
 * Cada fase termina numa TRANCA com desenhos (escudo, rede, sol): os desenhos piscam e somem; depois
 * é de memória, antes de a areia da ampulheta acabar. A primeira devolve um coração. Três trancas.
 * O túnel ENSINA jogando: a primeira pedra, o primeiro rato e o primeiro buraco esperam parados até
 * você trocar; os primeiros morcegos e caixotes mostram quem sabe resolver.
 * Cada tentativa é diferente (sorteio com semente); toda sequência sorteada é conferida: dá para passar.
 */

export type Quem = 'cassius' | 'octavius' | 'helios';
export type Coisa = 'pedra' | 'rato' | 'buraco' | 'morcego' | 'caixote';
/** Quem sabe resolver cada coisa (o primeiro é o "de sempre"). */
export const DONOS: Record<Coisa, Quem[]> = { pedra: ['cassius'], rato: ['octavius'], buraco: ['helios'], morcego: ['helios', 'octavius'], caixote: ['cassius', 'octavius'] };
/** O "de sempre" de cada coisa. */
export const DONO: Record<Coisa, Quem> = { pedra: 'cassius', rato: 'octavius', buraco: 'helios', morcego: 'helios', caixote: 'cassius' };
export const sabe = (q: Quem, c: Coisa) => DONOS[c].includes(q);
export const ORDEM: Quem[] = ['cassius', 'octavius', 'helios'];

export const ZONA = 26; // onde quem está na frente encontra a coisa (em % da tela)
export const TROCA = 0.25; // a troca leva isto (no meio dela, qualquer coisa pega)
export const RECARGA = 1.3; // o fôlego: depois de trocar, a próxima troca só depois disto
export const VIDAS = 3;
export const TEMPO_TRANCA = 7;
/** As trancas que devolvem um coração ao abrir (só a primeira: a fase de aprender). */
export const CURA = [0];
/** Quanto tempo o segredo da tranca fica à vista (depois some). */
export const mostraTranca = (fase: number) => 1.2 + FASES[fase]!.tranca.length * 0.3;
/** Onde a coisa de ensinar espera parada (em % da tela). */
export const ESPERA_X = ZONA + 16;
/** As coisas que ensinam esperando (a primeira pedra, o primeiro rato, o primeiro buraco). */
export const ENSINA = new Set([0, 1, 100]);

export interface Fase {
  vel: number; // % da tela por segundo
  coisas: { tipo: Coisa; t: number }[]; // quando cada coisa entra (segundos desde o começo da fase)
  tranca: Quem[];
}
/** O molde de cada fase: velocidade, quantas coisas, quantas armadilhas (coisa de dois + a de um deles), tranca. */
interface Molde {
  vel: number;
  n: number;
  armadilhas: number;
  soltas: Coisa[];
  duplas: Coisa[];
  gap: [number, number];
  tranca: number;
}
const MOLDES: Molde[] = [
  { vel: 24, n: 8, armadilhas: 0, soltas: ['pedra', 'rato'], duplas: [], gap: [1.6, 2.4], tranca: 3 },
  { vel: 28, n: 13, armadilhas: 3, soltas: ['pedra', 'rato', 'buraco'], duplas: ['morcego'], gap: [1.35, 1.9], tranca: 4 },
  { vel: 32, n: 17, armadilhas: 5, soltas: ['pedra', 'rato', 'buraco'], duplas: ['morcego', 'caixote'], gap: [1.3, 1.75], tranca: 5 },
];
/** Na armadilha: da coisa de um até a de dois, e da de dois até a seguinte (justinho: sem tempo de trocar no meio). */
export const ARMADILHA_G1: [number, number] = [0.92, 1.02];
export const ARMADILHA_G2: [number, number] = [0.62, 0.72];

/** As fases de referência (semente 1): o tamanho de cada uma (FASES.length = 3 trancas). */
export let FASES: Fase[] = [];

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

/**
 * Quem deve ir na frente para cada coisa (o plano de quem olha adiante): fica quem está se souber;
 * senão, entre os que sabem, o que também sabe a próxima.
 */
export function planejar(coisas: Coisa[], frente: Quem): Quem[] {
  const out: Quem[] = [];
  let f = frente;
  coisas.forEach((c, k) => {
    if (!sabe(f, c)) {
      const prox = coisas[k + 1];
      f = DONOS[c].find((q) => prox && sabe(q, prox)) ?? DONOS[c][0]!;
    }
    out.push(f);
  });
  return out;
}

/** Confere se a fase dá para passar trocando `atraso` s depois da coisa anterior (gente de verdade). */
export function daParaPassar(f: Fase, frente: Quem, atraso = 0.5): boolean {
  const plano = planejar(f.coisas.map((c) => c.tipo), frente);
  let ultimaTroca = -9;
  let atual = frente;
  for (let k = 0; k < f.coisas.length; k++) {
    if (plano[k] === atual) continue;
    const chega = f.coisas[k]!.t; // chegam na mesma ordem e com os mesmos espaços em que entram
    const anterior = k > 0 ? f.coisas[k - 1]!.t : -9;
    const troca = Math.max(anterior + atraso, ultimaTroca + RECARGA);
    if (troca + TROCA + 0.08 > chega) return false;
    ultimaTroca = troca;
    atual = plano[k]!;
  }
  return true;
}

export function sortearFases(semente: number): Fase[] {
  let s = semente >>> 0;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  const entre = ([a, b]: [number, number]) => a + (b - a) * r();
  const escolha = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]!;
  return MOLDES.map((m, fi) => {
    const frente: Quem = fi === 0 ? 'octavius' : 'cassius';
    for (let tentativa = 0; ; tentativa++) {
      const tipos: Coisa[] = [];
      const gaps: number[] = [];
      // as que ensinam (fase 1: pedra e rato; fase 2: buraco) vêm primeiro, com folga
      if (fi === 0) tipos.push('pedra', 'rato'), gaps.push(1.4, 2.6);
      if (fi === 1) tipos.push('buraco'), gaps.push(1.4);
      // as armadilhas espalhadas: entre uma e outra, uma ou duas coisas soltas
      let armou = Math.floor(r() * 2);
      let faltam = m.armadilhas;
      let soltasAte = tipos.length + 1;
      while (tipos.length < m.n) {
        const ant = tipos[tipos.length - 1];
        if (faltam > 0 && tipos.length >= soltasAte && tipos.length + 3 <= m.n) {
          // X (de um) -> D (de dois: o dono de Y e um terceiro que não é o dono de X) -> Y
          const d = escolha(m.duplas);
          const [p, q] = DONOS[d] as [Quem, Quem];
          const terceiro = ORDEM.find((o) => o !== p && o !== q)!;
          const x = (['pedra', 'rato', 'buraco'] as Coisa[]).find((c) => DONO[c] === terceiro)!;
          const yDono = armou++ % 2 ? p : q;
          const y = (['pedra', 'rato', 'buraco'] as Coisa[]).find((c) => DONO[c] === yDono)!;
          tipos.push(x, d, y);
          gaps.push(entre(m.gap), entre(ARMADILHA_G1), entre(ARMADILHA_G2));
          faltam--;
          soltasAte = tipos.length + Math.floor(r() * 2);
          continue;
        }
        let c = escolha([...m.soltas, ...m.soltas, ...m.duplas]);
        if (c === ant && r() < 0.5) c = escolha(m.soltas);
        tipos.push(c);
        gaps.push(entre(m.gap));
      }
      let t = 0;
      const coisas = tipos.slice(0, m.n).map((tipo, k) => ({ tipo, t: (t += gaps[k]!) }));
      const tranca = Array.from({ length: m.tranca }, () => ORDEM[Math.floor(r() * 3)]!);
      // nunca o mesmo desenho três vezes seguidas
      for (let k = 2; k < tranca.length; k++) if (tranca[k] === tranca[k - 1] && tranca[k] === tranca[k - 2]) tranca[k] = ORDEM[(ORDEM.indexOf(tranca[k]!) + 1) % 3]!;
      const fase = { vel: m.vel, coisas, tranca };
      if (daParaPassar(fase, frente) || tentativa > 40) return fase;
    }
  });
}
FASES = sortearFases(1);

export type Aviso = 'troca' | 'cansado' | 'certo' | 'ai' | 'tranca' | 'clique' | 'abriu' | 'errou-tranca' | 'acabou';
export interface Vindo {
  id: number;
  tipo: Coisa;
  x: number;
}
/** O que deu errado por último (para a dica da derrota). */
/** armadilha: logo antes veio uma coisa de dois, e foi na frente o que não serve para esta. */
export type Erro = { tipo: 'errado'; coisa: Coisa; cansado: boolean; armadilha?: boolean } | { tipo: 'trocando'; coisa: Coisa } | { tipo: 'tranca-errada' } | { tipo: 'tranca-tempo' };
export interface Jogo {
  t: number;
  fase: number;
  faseT: number; // quando a fase começou
  saiu: number; // quantas coisas da fase já entraram
  vindo: Vindo[];
  frente: Quem;
  trocandoAte: number;
  /** A próxima troca só a partir daqui (o fôlego). */
  podeTrocarEm: number;
  /** Quando tentou trocar sem fôlego (para a dica). */
  cansadoEm: number;
  vidas: number;
  tranca: { feitos: number; ate: number; mostraAte: number } | null;
  /** A coisa de ensinar parada esperando quem resolve (ou null). */
  esperando: Quem | null;
  resolvidos: { id: number; tipo: Coisa; t: number; certo: boolean; quem: Quem }[];
  /** As fases desta tentativa (sorteadas). */
  plano: Fase[];
  erro: Erro | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(fase = 0, semente?: number): Jogo {
  const plano = sortearFases(semente ?? Math.floor(Math.random() * 1e9));
  return { t: 0, fase, faseT: 0, saiu: 0, vindo: [], frente: fase === 0 ? 'octavius' : 'cassius', trocandoAte: 0, podeTrocarEm: 0, cansadoEm: -9, vidas: VIDAS, tranca: null, esperando: null, resolvidos: [], plano, erro: null, avisos: [], fim: null };
}

/** Quanto do fôlego já voltou (0 a 1). */
export const folego = (j: Jogo) => Math.max(0, Math.min(1, 1 - (j.podeTrocarEm - j.t) / RECARGA));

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
      j.erro = { tipo: 'tranca-errada' };
      avisar('errou-tranca');
    }
    j.frente = quem;
    return conferir(j);
  }
  if (quem === j.frente) return j;
  // a coisa de ensinar parada: a troca para quem resolve sempre sai (é a primeira vez)
  if (j.t < j.podeTrocarEm && j.esperando !== quem) {
    j.cansadoEm = j.t;
    avisar('cansado');
    return j;
  }
  j.frente = quem;
  if (j.esperando === quem) j.esperando = null;
  j.trocandoAte = j.t + TROCA;
  j.podeTrocarEm = j.t + RECARGA;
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
    if (CURA.includes(j.fase)) j.vidas = Math.min(VIDAS, j.vidas + 1);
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
    j.podeTrocarEm = j.t;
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
      j.erro = { tipo: 'tranca-tempo' };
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
  const ensina = j.vindo.find((v) => ENSINA.has(v.id) && v.x <= ESPERA_X && !sabe(j.frente, v.tipo));
  j.esperando = ensina ? DONO[ensina.tipo] : null;
  if (ensina) {
    j.faseT += dt;
    j.podeTrocarEm = Math.min(j.podeTrocarEm, j.t);
    return conferir(j);
  }
  // andam até quem está na frente
  j.vindo = j.vindo.map((v) => ({ ...v, x: v.x - f.vel * dt }));
  for (const v of j.vindo.filter((v) => v.x <= ZONA)) {
    const trocando = j.t < j.trocandoAte;
    const certo = !trocando && sabe(j.frente, v.tipo);
    j.resolvidos = [...j.resolvidos, { id: v.id, tipo: v.tipo, t: j.t, certo, quem: j.frente }];
    if (certo) avisar('certo');
    else {
      j.vidas--;
      const ant = j.resolvidos[j.resolvidos.length - 2];
      const armadilha = !!ant && ant.certo && j.t - ant.t < 1.6 && DONOS[ant.tipo].length > 1 && DONOS[ant.tipo].some((q) => sabe(q, v.tipo)) && !sabe(ant.quem, v.tipo);
      j.erro = trocando ? { tipo: 'trocando', coisa: v.tipo } : { tipo: 'errado', coisa: v.tipo, cansado: j.t - j.cansadoEm < 1.2, armadilha };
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
