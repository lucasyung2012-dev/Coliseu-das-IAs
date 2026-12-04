/**
 * A TORRE DE CAIXOTES (Cap. 3 do Octavius, a cela do Ludus; refeito em 03/12/2026, rodada 2).
 * O Octavius empilha caixotes de mingau até a janela, de pé em cima da pilha, balançando o caixote nos braços.
 *  - Os braços dele vão de um lado para o outro (e o meio do balanço escorrega devagar): você escolhe a
 *    hora de SOLTAR. Soltou com o meio do caixote fora do de baixo: ele cai (perde um coração).
 *  - Física de pilha: o PESO de tudo que está em cima de um caixote precisa ficar em cima dele.
 *    Passou da beirada: a parte de cima DESABA (perde um coração e a pilha fica menor).
 *  - Caixotes diferentes: o grande (largo), o normal, o barrilzinho (estreito: o de cima precisa cair
 *    certinho nele) e o QUEBRADO, com a tampa arrebentada de um lado: só a metade inteira aguenta o
 *    próximo, que precisa cair puxado para esse lado. Puxou para um lado, a torre entorta: o próximo
 *    caixote que puder vai para o outro (o medidor e a própria torre mostram para onde ela pende).
 *  - TORTA ESCORREGA (rodada 3): com a torre pendendo, o caixote que cai escorrega para o lado em que ela
 *    pende (tanto mais quanto mais torta). A sombra do caixote na mão mostra onde ele vai parar (rodada 4: mais gentil, cap. 3).
 *  - A RONDA: de tempos em tempos a luz do guarda passa pela porta (a sombra dele aparece antes, por
 *    baixo da porta). Soltar caixote nessa hora faz barulho: o guarda grita e você perde um coração.
 * Cada torre é diferente (a ordem dos caixotes, o lado do peso e a ronda são sorteados).
 * Chegar com ALTURA (14) caixotes na janela: ganhou. O peso desce pelas paredes do caixote (até no quebrado),
 * e o Octavius pisa no lugar seguro do caixote de cima (não é ele que derruba a torre).
 */

export type Tipo = 'grande' | 'normal' | 'barril' | 'quebrado';
export const TIPOS: Record<Tipo, { w: number; peso: number }> = {
  grande: { w: 1.4, peso: 1.8 },
  normal: { w: 1.0, peso: 1 },
  barril: { w: 0.62, peso: 0.6 },
  quebrado: { w: 1.1, peso: 0.9 },
};
/** No quebrado, a tampa arrebentada vai do meio até a beirada, mais esta folga para o lado inteiro. */
export const FOLGA_QUEBRADO = 0.12;
export const BASE = { x: 0, w: 1.7, peso: 3, quebra: 0 as const };
export const ALTURA = 14;
export const VIDAS = 3;
export const PESO_OCTAVIUS = 1.8;
/** Quanto (em larguras de caixote normal) o caixote escorrega com a torre pendendo de todo (±1). */
export const DESLIZE = 0.3;
/** Um nível desaba quando o peso de cima passa disto (1 = a beirada; a madeira aguenta um pouco além). */
export const LIMITE = 1.1;
/** Depois de um caixote bom, o Octavius sobe nele e se abaixa para pegar o próximo: só depois dá para soltar de novo. */
export const SUBIR = 1.9;
export const AVISO_RONDA = 1.8; // a sombra do guarda por baixo da porta, antes da luz
export const LUZ_RONDA = 2.4;
/** Os primeiros caixotes (para aprender); depois é sorteado. */
export const INICIO: Tipo[] = ['normal', 'grande', 'normal'];

export interface Caixote {
  tipo: Tipo | 'base';
  x: number; // centro do caixote
  w: number;
  peso: number;
  quebra: -1 | 0 | 1; // quebrado: o lado da tampa arrebentada (0 = inteiro)
}
export type Aviso = 'soltou' | 'desabou' | 'caiu-fora' | 'barulho' | 'passos' | 'acabou';
export interface Jogo {
  t: number;
  pilha: Caixote[]; // [0] é o chão de pedra (a base)
  fila: { tipo: Tipo; lado: 1 | -1 }[]; // os próximos caixotes (o [0] está na mão); lado = da quebra
  soltos: number; // quantos já soltou
  vidas: number;
  caindo: { caixotes: Caixote[]; de: number; t: number } | null;
  /** Quando o último caixote foi solto (a animação da queda dele e do pulinho do Octavius). */
  soltouEm: number;
  /** Onde estavam as mãos quando soltou (o caixote cai dali e escorrega até onde parou). */
  soltouDe: number;
  /** O último erro (para a dica da derrota): caiu fora (no quebrado ou não), desabou, ou barulho na ronda. */
  erro: 'fora-quebrado' | 'fora' | 'desabou' | 'barulho' | null;
  /** A ronda: quando começa a próxima sombra na porta. */
  rondaEm: number;
  fase: number; // fase do balanço (sorteada)
  semente: number;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

function rnd(s: number): [number, number] {
  const n = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
  const m = Math.imul(n ^ (n >>> 13), 3266489917) >>> 0;
  return [((m ^ (m >>> 16)) >>> 0) / 4294967296, n];
}

function sortearFila(semente: number): { tipo: Tipo; lado: 1 | -1 }[] {
  let s = semente;
  const r = () => {
    const [v, n] = rnd(s);
    s = n;
    return v;
  };
  const fila: { tipo: Tipo; lado: 1 | -1 }[] = INICIO.map((tipo) => ({ tipo, lado: 1 }));
  while (fila.length < 60) {
    const v = r();
    const ant = fila[fila.length - 1]!.tipo;
    // nunca dois barris seguidos; o quebrado vem bastante
    const tipo: Tipo = v < 0.3 ? 'quebrado' : v < 0.48 && ant !== 'barril' ? 'barril' : v < 0.76 ? 'grande' : 'normal';
    fila.push({ tipo, lado: r() < 0.5 ? -1 : 1 });
  }
  return fila;
}

export function novoJogo(semente?: number): Jogo {
  const s = (semente ?? Math.floor(Math.random() * 1e9)) >>> 0;
  const [f, s2] = rnd(s ^ 0x5bd1e995);
  const [rr, s3] = rnd(s2);
  return { t: 0, pilha: [{ tipo: 'base', ...BASE }], fila: sortearFila(s), soltos: 0, vidas: VIDAS, caindo: null, soltouEm: -9, soltouDe: 0, erro: null, rondaEm: 6 + rr * 3, fase: f * 6.28, semente: s3, avisos: [], fim: null };
}

export const naMao = (j: Jogo) => j.fila[0]!;
/** O caixote na mão, pronto para ser solto em x. */
export function caixoteEm(j: Jogo, x: number): Caixote {
  const { tipo, lado } = naMao(j);
  const T = TIPOS[tipo];
  return { tipo, x, w: T.w, peso: T.peso, quebra: tipo === 'quebrado' ? lado : 0 };
}
/** A parte de cima que aguenta peso: [de, até] (no quebrado, só a metade inteira). */
export function apoio(c: Caixote): [number, number] {
  if (!c.quebra) return [c.x - c.w / 2, c.x + c.w / 2];
  const f = c.w * FOLGA_QUEBRADO;
  return c.quebra > 0 ? [c.x - c.w / 2, c.x - f] : [c.x + f, c.x + c.w / 2];
}
export const subidos = (j: Jogo) => j.pilha.length - 1;
/** O último caixote foi bom e o Octavius ainda está subindo (sem o próximo na mão). */
export const subindo = (j: Pick<Jogo, 't' | 'soltouEm' | 'avisos'>) => j.t - j.soltouEm < SUBIR && j.avisos.some((a) => a.tipo === 'soltou' && a.t === j.soltouEm);

/** O balanço: onde estão as mãos (o meio do caixote na mão) agora. */
export function balanco(j: Jogo) {
  const n = subidos(j);
  const topo = j.pilha[j.pilha.length - 1]!;
  const amp = Math.min(0.3 + n * 0.04, 0.6);
  const vel = 1.6 + Math.min(n, 10) * 0.1;
  // o meio do balanço escorrega devagar para um lado e para o outro
  const meio = topo.x + Math.min(0.28, 0.06 + n * 0.02) * Math.sin(j.t * 0.53 + j.fase);
  return meio + amp * Math.sin(j.t * vel + j.fase);
}
/** Onde o Octavius pisa numa pilha: na parte inteira do caixote de cima, o mais perto possível do meio
 *  do apoio de baixo (ele se ajeita no lugar seguro; não é ele que derruba a torre). */
export function pisaEm(pilha: Caixote[]) {
  const [a, b] = apoio(pilha[pilha.length - 1]!);
  const baixo = pilha[pilha.length - 2];
  const alvo = baixo ? (apoio(baixo)[0] + apoio(baixo)[1]) / 2 : (a + b) / 2;
  const m = Math.min(0.08, (b - a) / 2);
  return Math.max(a + m, Math.min(b - m, alvo));
}
/** Onde estão os pés do Octavius agora. */
export function pes(j: Jogo) {
  return pisaEm(j.pilha);
}

/** Quanto cada nível pende: o centro de peso de tudo em cima, de -1 a 1 da beirada (±1 = desaba). */
export function pendencias(pilha: Caixote[]) {
  return pilha.slice(0, -1).map((c, k) => {
    let massa = 0;
    let soma = 0;
    for (let i = k + 1; i < pilha.length; i++) {
      massa += pilha[i]!.peso;
      soma += pilha[i]!.peso * pilha[i]!.x;
    }
    // o peso desce pelas paredes do caixote inteiro (até no quebrado: só a tampa é que arrebentou)
    return (soma / massa - c.x) / (c.w / 2);
  });
}
/** O primeiro nível que não aguenta o que tem em cima (ou -1 se a pilha fica de pé). */
export function nivelQueCede(pilha: Caixote[]) {
  return pendencias(pilha).findIndex((r) => Math.abs(r) > LIMITE);
}
/** O quanto a torre pende no pior nível (com sinal). */
export function pende(pilha: Caixote[]) {
  return pendencias(pilha).reduce((p, r) => (Math.abs(r) > Math.abs(p) ? r : p), 0);
}

/** A ronda do guarda: 'longe', 'passos' (a sombra na porta) ou 'luz' (passando na porta). */
export function ronda(j: Pick<Jogo, 't' | 'rondaEm'>): 'longe' | 'passos' | 'luz' {
  const d = j.t - j.rondaEm;
  if (d < 0) return 'longe';
  if (d < AVISO_RONDA) return 'passos';
  if (d < AVISO_RONDA + LUZ_RONDA) return 'luz';
  return 'longe';
}
/** Com o Octavius em cima (o peso dele nos pés). */
export function comOctavius(pilha: Caixote[]): Caixote[] {
  return [...pilha, { tipo: 'base', x: pisaEm(pilha), w: 0.4, peso: PESO_OCTAVIUS, quebra: 0 }];
}

/** Onde o caixote solto em x vai parar: a torre torta faz ele escorregar para o lado em que pende. */
export function pousa(pilha: Caixote[], x: number) {
  return x + DESLIZE * pende(pilha);
}

export function passo(j0: Jogo, soltar: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  if (j.caindo && j.t - j.caindo.t > 1) j.caindo = null;
  const r = ronda(j);
  if (r === 'passos' && ronda(j0) === 'longe') avisar('passos');
  if (j.t - j.rondaEm > AVISO_RONDA + LUZ_RONDA) {
    const [v, s] = rnd(j.semente);
    j.semente = s;
    j.rondaEm = j.t + 5 + v * 5;
  }
  if (j.caindo || !soltar || j.t - j.soltouEm < (subindo(j) ? SUBIR : 0.3)) return j;
  if (r === 'luz') {
    j.vidas--;
    j.erro = 'barulho';
    avisar('barulho');
    j.caindo = { caixotes: [], de: j.pilha.length, t: j.t };
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
    return j;
  }

  j.soltouDe = balanco(j);
  const novo = caixoteEm(j, pousa(j.pilha, j.soltouDe));
  const topo = j.pilha[j.pilha.length - 1]!;
  j.fila = j.fila.slice(1);
  j.soltos++;
  j.soltouEm = j.t;
  // o caixote precisa apoiar o meio em cima da parte inteira do de baixo
  const [a, b] = apoio(topo);
  if (novo.x < a || novo.x > b) {
    j.vidas--;
    j.erro = topo.quebra && Math.abs(novo.x - topo.x) <= topo.w / 2 ? 'fora-quebrado' : 'fora';
    j.caindo = { caixotes: [novo], de: j.pilha.length, t: j.t };
    avisar('caiu-fora');
  } else {
    const pilha = [...j.pilha, novo];
    const k = nivelQueCede(comOctavius(pilha));
    if (k >= 0) {
      j.vidas--;
      j.erro = 'desabou';
      j.caindo = { caixotes: pilha.slice(k + 1), de: k + 1, t: j.t };
      j.pilha = pilha.slice(0, k + 1);
      avisar('desabou');
    } else {
      j.pilha = pilha;
      avisar('soltou');
    }
  }
  if (j.vidas <= 0) {
    j.fim = 'perdeu';
    avisar('acabou');
  } else if (subidos(j) >= ALTURA) {
    j.fim = 'ganhou';
    avisar('acabou');
  }
  return j;
}
