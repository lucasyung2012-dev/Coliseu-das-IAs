/**
 * MARTELO A DOIS (a forja do Brutus, Cap. 3 no Ludus; refeito em 03/12/2026).
 * Pergunta e resposta:
 *  - o Brutus martela um ritmo curto (as marcas aparecem na régua conforme ele bate);
 *  - na sua vez a régua corre e você martela IGUAL, nos mesmos lugares.
 *  - Certo: um pedaço da armadura fica reto. Torto (faltou, sobrou ou fora do tempo): o Brutus
 *    esquenta de novo e repete. Errou 4 frases: o ferro esfria (começa de novo).
 * Rodada 2 (03/12/2026): sete frases sorteadas a cada tentativa (de níveis cada vez mais enrolados),
 * o andamento sobe de 88 até 124 BPM, e da 4ª frase em diante as marcas SOMEM na sua vez: você
 * repete de ouvido/memória, não lendo a régua.
 * Rodada 3: o erro diz o que foi: martelada A MAIS, martelada FALTANDO ou o número certo FORA DO TEMPO.
 * Rodada 4: na sua vez, cada batida inteira dá um "tique" (a régua pisca e, nas frases escondidas,
 * soa um estalo): a marcação de tempo nunca some, só as marcas. E perder depois da 4ª frase volta
 * para a 4ª (o ponto de controle), não para a primeira.
 */

export const PERFEITO = 0.07;
export const BOM = 0.14;
export const ERROS = 4;
export const ESPERA_INICIO = 1.2;
/** Da frase com este índice em diante, as marcas somem na sua vez. */
export const ESCONDE_DESDE = 3;

/** Frases possíveis de cada nível: em que batidas o martelo cai (0 = a primeira). */
const NIVEIS: number[][][] = [
  [[0, 1, 2], [0, 1, 2, 3], [0, 2, 3], [0, 1, 3]],
  [[0, 1, 1.5, 2], [0, 0.5, 1, 2], [0, 1, 2, 2.5], [0, 1.5, 2, 3]],
  [[0, 0.5, 1.5, 2, 3], [0, 1, 1.5, 2.5, 3], [0, 0.5, 1, 2, 3], [0, 1.5, 2.5, 3]],
  [[0, 1, 1.5, 2.5, 3, 3.5], [0, 0.5, 1, 2, 2.5, 3.5], [0, 1.5, 2, 2.5, 3.5], [0, 0.5, 1.5, 2.5, 3]],
  [[0, 0.5, 1, 2, 3, 3.5, 4], [0, 1, 1.5, 2, 3, 4, 4.5], [0, 0.5, 1.5, 2, 2.5, 3.5, 4], [0, 1.5, 2, 3, 3.5, 4.5]],
];
/** O nível e o andamento de cada uma das sete frases. */
const PLANO: { nivel: number; bpm: number }[] = [
  { nivel: 0, bpm: 88 },
  { nivel: 1, bpm: 94 },
  { nivel: 1, bpm: 100 },
  { nivel: 2, bpm: 104 },
  { nivel: 3, bpm: 110 },
  { nivel: 3, bpm: 118 },
  { nivel: 4, bpm: 124 },
];
export const N_FRASES = PLANO.length;

export interface Frase {
  batidas: number[];
  bpm: number;
}

function sorteio(semente: number) {
  let s = Math.floor(Math.abs(semente)) % 233280;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}
/** Sorteia as sete frases (nunca a mesma frase duas vezes seguidas). */
export function montarFrases(semente: number): Frase[] {
  const r = sorteio(semente * 11 + 3);
  let antes = '';
  return PLANO.map(({ nivel, bpm }) => {
    const opcoes = NIVEIS[nivel]!.filter((f) => f.join() !== antes);
    const f = opcoes[Math.floor(r() * opcoes.length)]!;
    antes = f.join();
    return { batidas: f, bpm };
  });
}

export interface Rodada {
  frase: number;
  inicio: number;
}

/** Os tempos de uma rodada: as marteladas do Brutus, a hora da sua vez e o fim. */
export function tempos(r: Rodada, frases: Frase[]) {
  const fr = frases[r.frase]!;
  const batida = 60 / fr.bpm;
  const f = fr.batidas;
  const ultima = f[f.length - 1]!;
  const brutus = f.map((b) => r.inicio + b * batida);
  const vez = r.inicio + (Math.ceil(ultima) + 2) * batida;
  const suas = f.map((b) => vez + b * batida);
  const fim = vez + (ultima + 1) * batida;
  return { brutus, vez, suas, fim, ultima, batida, frase: f };
}

export type Aviso = 'brutus' | 'vez' | 'tique' | 'bateu' | 'certo' | 'torto' | 'esfriou';

export interface Jogo {
  t: number;
  frases: Frase[];
  rodada: Rodada;
  batidas: number[]; // os seus toques nesta rodada (tempo)
  tocadas: number; // quantas marteladas do Brutus já soaram
  vezAvisada: boolean;
  /** quantos tiques (batidas inteiras da sua vez) já soaram nesta rodada */
  tiques: number;
  retas: number;
  erros: number;
  ultimo: { certo: boolean; acertos: number; sobra: number; erro: Erro } | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** Começa um jogo; `desde` > 0 recomeça do ponto de controle (as frases anteriores já contam retas). */
export function novoJogo(semente = Math.floor(Math.random() * 1e6), desde = 0): Jogo {
  return { t: 0, frases: montarFrases(semente), rodada: { frase: desde, inicio: ESPERA_INICIO }, batidas: [], tocadas: 0, vezAvisada: false, tiques: 0, retas: desde, erros: 0, ultimo: null, avisos: [], fim: null };
}

/** De onde recomeça depois de perder: chegou nas frases escondidas, volta para a primeira delas. */
export const pontoDeControle = (j: Jogo) => (j.retas >= ESCONDE_DESDE ? ESCONDE_DESDE : 0);

/** Na sua vez desta frase, as marcas da régua ficam escondidas? */
export const escondida = (j: Jogo) => j.rodada.frase >= ESCONDE_DESDE;

/** O que deu errado numa frase: martelada a mais, faltando, ou o número certo mas fora do tempo. */
export type Erro = 'mais' | 'menos' | 'tempo' | null;

/** Confere os toques contra as marcas: cada marca aceita um toque perto dela. */
export function conferir(suas: number[], batidas: number[]): { acertos: number; sobra: number; certo: boolean; erro: Erro } {
  const usadas = new Set<number>();
  let acertos = 0;
  for (const s of suas) {
    const k = batidas.findIndex((b, i) => !usadas.has(i) && Math.abs(b - s) <= BOM);
    if (k >= 0) {
      usadas.add(k);
      acertos++;
    }
  }
  const sobra = batidas.length - usadas.size;
  const certo = acertos === suas.length && sobra === 0;
  const erro: Erro = certo ? null : batidas.length > suas.length ? 'mais' : batidas.length < suas.length ? 'menos' : 'tempo';
  return { acertos, sobra, certo, erro };
}

export function passo(j0: Jogo, martelou: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const tp = tempos(j.rodada, j.frases);

  while (j.tocadas < tp.brutus.length && tp.brutus[j.tocadas]! <= j.t) {
    j.tocadas++;
    avisar('brutus');
  }
  if (!j.vezAvisada && j.t >= tp.vez - tp.batida) {
    j.vezAvisada = true;
    avisar('vez');
  }
  // a marcação de tempo da sua vez: um tique em cada batida inteira (0, 1, 2...)
  while (j.tiques <= Math.floor(tp.ultima) && tp.vez + j.tiques * tp.batida <= j.t) {
    j.tiques++;
    avisar('tique');
  }
  // só vale martelar na sua vez (um pouquinho antes conta, pela folga)
  if (martelou && j.t >= tp.vez - BOM) {
    j.batidas = [...j.batidas, j.t];
    avisar('bateu');
  }

  if (j.t >= tp.fim + BOM) {
    const r = conferir(tp.suas, j.batidas);
    j.ultimo = r;
    if (r.certo) {
      j.retas++;
      avisar('certo');
    } else {
      j.erros++;
      avisar('torto');
    }
    if (j.retas >= j.frases.length) {
      j.fim = 'ganhou';
      return j;
    }
    if (j.erros >= ERROS) {
      j.fim = 'perdeu';
      avisar('esfriou');
      return j;
    }
    j.rodada = { frase: r.certo ? j.rodada.frase + 1 : j.rodada.frase, inicio: j.t + 1.4 };
    j.batidas = [];
    j.tocadas = 0;
    j.tiques = 0;
    j.vezAvisada = false;
  }
  return j;
}
