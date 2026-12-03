/**
 * O MAPA DO CÉU (Cap. 3 do Helios, o pátio à noite: o Helios ensina o Octavius a ler as estrelas;
 * refeito em 03/12/2026). Antes o desenho apagado mostrava exatamente onde tocar.
 * Agora: o Helios mostra a constelação no CARTÃO (em pé). No céu ela está GIRADA, de outro tamanho e
 * em outro lugar, no meio de muitas estrelas. Ache e toque as estrelas dela (as linhas vão ligando).
 * Estrela errada: perde um brilho (3). Ficou muito tempo sem achar: o Helios acende uma (dica).
 * Três constelações, cada vez mais giradas e com mais estrelas em volta. Na última, o céu gira
 * devagar (vai e volta, como o céu de verdade andando na noite): o desenho muda de jeito enquanto você procura.
 */

export type Ponto = [number, number];
export const LARG = 16; // o céu é 16 x 9
export const ALT = 9;
export const CONSTELACOES: { nome: string; pontos: Ponto[]; linhas: [number, number][] }[] = [
  { nome: 'A COROA', pontos: [[0, 0.6], [0.25, 0.2], [0.5, 0.5], [0.75, 0.2], [1, 0.6]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { nome: 'A LIRA', pontos: [[0.5, 0], [0.2, 0.45], [0.8, 0.45], [0.3, 1], [0.7, 1]], linhas: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]] },
  { nome: 'O ESCORPIÃO', pontos: [[0, 0.1], [0.22, 0.3], [0.38, 0.55], [0.58, 0.75], [0.8, 0.85], [1, 0.6]], linhas: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
];
export const RODADAS = [
  { c: 0, giro: 25, tam: 3.4, centro: [10.5, 4] as Ponto, falsas: 14, deriva: 0 },
  { c: 1, giro: -70, tam: 3.2, centro: [5.5, 4.6] as Ponto, falsas: 20, deriva: 0 },
  { c: 2, giro: 150, tam: 3.6, centro: [9.5, 4.4] as Ponto, falsas: 24, deriva: 9 },
];
/** O centro do céu, em volta do qual ele gira na rodada com deriva. */
export const PIVO: Ponto = [LARG / 2, ALT / 2 - 0.3];
/** Quanto o céu está girado agora (graus): vai e volta devagar. */
export const deriva = (r: number, t: number) => RODADAS[r]!.deriva * Math.sin(t * 0.45);
/** Onde a estrela está no céu agora (com o giro da deriva). */
export function noCeu([x, y]: Ponto, ang: number): Ponto {
  if (!ang) return [x, y];
  const a = (ang * Math.PI) / 180;
  const dx = x - PIVO[0];
  const dy = y - PIVO[1];
  return [PIVO[0] + dx * Math.cos(a) - dy * Math.sin(a), PIVO[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}
/**
 * No celular deitado, uma unidade de céu na vertical tem uns 60% dos pixels de uma na horizontal.
 * As distâncias entre estrelas contam isso, para os botões (36px) não se encostarem.
 */
export const PESO_Y = 1 / 0.6;
export const distTela = (p: Ponto, q: Ponto) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * PESO_Y);
/** As falsas ficam pelo menos isto longe (em distTela) das verdadeiras. */
export const LONGE_V = 1.25;
export const BRILHOS = 3;
export const DICA_EM = 9; // segundos sem achar nada

function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** As estrelas de verdade no céu (giradas e no lugar da rodada). */
export function verdadeiras(r: number): Ponto[] {
  const R = RODADAS[r]!;
  const a = (R.giro * Math.PI) / 180;
  return CONSTELACOES[R.c]!.pontos.map(([x, y]) => {
    const dx = (x - 0.5) * R.tam;
    const dy = (y - 0.5) * R.tam;
    return [R.centro[0] + dx * Math.cos(a) - dy * Math.sin(a), R.centro[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  });
}
/** As falsas: longe das verdadeiras e umas das outras. */
export function falsas(r: number): Ponto[] {
  const v = verdadeiras(r);
  const rnd = sorteio(100 + r * 37);
  const out: Ponto[] = [];
  let tent = 0;
  // com deriva, as estrelas ficam mais longe das bordas (o giro não leva nenhuma para fora do céu)
  const m = RODADAS[r]!.deriva ? 0.7 : 0;
  while (out.length < RODADAS[r]!.falsas && tent++ < 8000) {
    const p: Ponto = [0.6 + m + rnd() * (LARG - 1.2 - 2 * m), 0.9 + m * 0.6 + rnd() * (ALT - 1.6 - m * 1.6)];
    if (v.every((q) => distTela(p, q) >= LONGE_V) && out.every((q) => distTela(p, q) >= 0.95)) out.push(p);
  }
  return out;
}

export type Aviso = 'achou' | 'errou' | 'completou' | 'dica' | 'acabou';
export interface Jogo {
  t: number;
  rodada: number;
  achadas: number[];
  brilhos: number;
  ultimoAcerto: number;
  dicas: number[];
  completouEm: number | null;
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

export function novoJogo(): Jogo {
  return { t: 0, rodada: 0, achadas: [], brilhos: BRILHOS, ultimoAcerto: 0, dicas: [], completouEm: null, avisos: [], fim: null };
}

/** toque: { verdadeira: índice } ou { falsa: índice } */
export function passo(j0: Jogo, toque: { v: number } | { f: number } | null, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);
  const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;

  if (j.completouEm !== null) {
    if (j.t - j.completouEm > 1.6) {
      if (j.rodada + 1 >= RODADAS.length) {
        j.fim = 'ganhou';
        avisar('acabou');
        return j;
      }
      j.rodada++;
      j.achadas = [];
      j.dicas = [];
      j.completouEm = null;
      j.ultimoAcerto = j.t;
    }
    return j;
  }

  if (toque) {
    if ('v' in toque) {
      if (!j.achadas.includes(toque.v)) {
        j.achadas = [...j.achadas, toque.v];
        j.ultimoAcerto = j.t;
        avisar('achou');
        if (j.achadas.length >= n) {
          j.completouEm = j.t;
          avisar('completou');
        }
      }
    } else {
      j.brilhos--;
      avisar('errou');
      if (j.brilhos <= 0) {
        j.fim = 'perdeu';
        avisar('acabou');
        return j;
      }
    }
  }
  // a dica do Helios
  if (j.t - j.ultimoAcerto > DICA_EM) {
    const falta = Array.from({ length: n }, (_, k) => k).find((k) => !j.achadas.includes(k) && !j.dicas.includes(k));
    if (falta !== undefined) {
      j.dicas = [...j.dicas, falta];
      avisar('dica');
    }
    j.ultimoAcerto = j.t;
  }
  return j;
}
