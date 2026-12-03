/**
 * MARTELO A DOIS (a forja do Brutus, Cap. 3 no Ludus; refeito em 03/12/2026).
 * Antes era sem ritmo, com duas bigornas. Agora é pergunta e resposta:
 *  - o Brutus martela um ritmo curto (as marcas aparecem na régua de cima);
 *  - "SUA VEZ": a régua corre e você martela IGUAL, nos mesmos lugares.
 *  - Certo: um pedaço da armadura fica reto. Torto (faltou, sobrou ou fora do tempo): o Brutus
 *    esquenta de novo e repete. Errou 4 frases: o ferro esfria (começa de novo).
 * Seis frases, cada uma mais enrolada.
 */

export const BPM = 96;
export const BATIDA = 60 / BPM;
/** Cada frase: em que batidas o martelo cai (0 = a primeira). */
export const FRASES: number[][] = [
  [0, 1, 2],
  [0, 1, 1.5, 2],
  [0, 0.5, 1, 2],
  [0, 1.5, 2, 3],
  [0, 0.5, 1.5, 2, 3],
  [0, 1, 1.5, 2.5, 3, 3.5],
];
export const PERFEITO = 0.07;
export const BOM = 0.15;
export const ERROS = 4;
export const ESPERA_INICIO = 1.2;

export interface Rodada {
  frase: number;
  inicio: number;
}

/** Os tempos de uma rodada: as marteladas do Brutus, a hora da sua vez e o fim. */
export function tempos(r: Rodada) {
  const f = FRASES[r.frase]!;
  const ultima = f[f.length - 1]!;
  const brutus = f.map((b) => r.inicio + b * BATIDA);
  const vez = r.inicio + (Math.ceil(ultima) + 2) * BATIDA;
  const suas = f.map((b) => vez + b * BATIDA);
  const fim = vez + (ultima + 1) * BATIDA;
  return { brutus, vez, suas, fim, ultima };
}

export type Aviso = 'brutus' | 'vez' | 'bateu' | 'certo' | 'torto' | 'esfriou';

export interface Jogo {
  t: number;
  rodada: Rodada;
  batidas: number[]; // os seus toques nesta rodada (tempo)
  tocadas: number; // quantas marteladas do Brutus já soaram
  vezAvisada: boolean;
  retas: number;
  erros: number;
  ultimo: { certo: boolean; acertos: number; sobra: number } | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, rodada: { frase: 0, inicio: ESPERA_INICIO }, batidas: [], tocadas: 0, vezAvisada: false, retas: 0, erros: 0, ultimo: null, avisos: [], fim: null };
}

/** Confere os toques contra as marcas: cada marca aceita um toque perto dela. */
export function conferir(suas: number[], batidas: number[]) {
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
  return { acertos, sobra, certo: acertos === suas.length && sobra === 0 };
}

export function passo(j0: Jogo, martelou: boolean, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const tp = tempos(j.rodada);

  while (j.tocadas < tp.brutus.length && tp.brutus[j.tocadas]! <= j.t) {
    j.tocadas++;
    avisar('brutus');
  }
  if (!j.vezAvisada && j.t >= tp.vez - BATIDA) {
    j.vezAvisada = true;
    avisar('vez');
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
    if (j.retas >= FRASES.length) {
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
    j.vezAvisada = false;
  }
  return j;
}
