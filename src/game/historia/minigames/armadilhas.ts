/**
 * A DANÇA DOS ESPETOS (Cap. 5, intervalo surpresa na arena; refeito em 03/12/2026).
 * Antes eram 3 placas e 3 botões, e no celular as placas ficavam atrás dos botões.
 * Agora: um piso de 4 x 3 placas de ferro. Em cada onda algumas placas ACENDEM (vermelho) e logo
 * os espetos sobem nelas. Você pula de placa em placa (uma por vez) para uma que não acendeu.
 * O ARAUTO, no canto da plateia, levanta uma plaquinha com o desenho da PRÓXIMA onda: quem olha
 * já vai se posicionando. Três trechos, cada um com menos tempo de aviso. 3 corações.
 * (04/12/2026) 16 ondas em vez de 23, e perdeu = recomeça no trecho em que estava (não do zero).
 */

export const COLS = 4;
export const LINHAS = 3;
export const PULO = 0.16; // segundos no ar entre uma placa e outra
export const SOBE = 0.7; // tempo dos espetos em pé
export const PAUSA = 0.35;
export const ESPERA_INICIO = 1.2;
export const INVULNERAVEL = 1;

/** Desenho de uma onda: 3 linhas de 4 letras, X = espeto. */
const P = (...l: string[]) => l.join('');
const LINHA_0 = P('XXXX', '....', '....');
const LINHA_1 = P('....', 'XXXX', '....');
const LINHA_2 = P('....', '....', 'XXXX');
const ESQ = P('XX..', 'XX..', 'XX..');
const DIR = P('..XX', '..XX', '..XX');
const XADREZ_A = P('X.X.', '.X.X', 'X.X.');
const XADREZ_B = P('.X.X', 'X.X.', '.X.X');
const BORDA = P('XXXX', 'X..X', 'XXXX');
const MIOLO = P('.XX.', '.XX.', '.XX.');
const COL = (c: number) => P(...[0, 1, 2].map(() => [0, 1, 2, 3].map((k) => (k === c ? 'X' : '.')).join('')));
const FRENTE_FUNDO = P('XXXX', '....', 'XXXX');
const CANTOS = P('XX.X', '....', 'X.XX');
const ZIGUE = P('XXX.', '.X..', '..XX');
const ZAGUE = P('.XXX', '..X.', 'XX..');
const SO_MEIO_LIVRE = P('XXXX', 'X..X', 'X..X');

export interface Onda {
  p: string;
  aviso: number;
}
export interface Trecho {
  nome: string;
  ondas: Onda[];
}
const ondas = (aviso: number, ...ps: string[]) => ps.map((p) => ({ p, aviso }));
export const TRECHOS: Trecho[] = [
  { nome: 'AQUECIMENTO', ondas: ondas(1.6, LINHA_1, ESQ, LINHA_0, DIR, LINHA_2) },
  { nome: 'A PLATEIA QUER MAIS', ondas: [...ondas(1.2, XADREZ_A, MIOLO, BORDA, FRENTE_FUNDO), ...ondas(0.75, COL(0), COL(3))] },
  { nome: 'GRANDE FINAL', ondas: ondas(0.95, ZIGUE, ZAGUE, CANTOS, XADREZ_B, SO_MEIO_LIVRE) },
];

export const temEspeto = (p: string, c: number, r: number) => p[r * COLS + c] === 'X';

export type Aviso = 'acende' | 'sobe' | 'ai' | 'pulo' | 'trecho' | 'acabou';
export interface Jogo {
  t: number;
  trecho: number;
  onda: number;
  fase: 'espera' | 'aviso' | 'sobe' | 'pausa';
  faseT: number; // quando a fase começou
  c: number;
  r: number;
  pulo: { de: [number, number]; t: number } | null;
  vidas: number;
  machucou: number; // quando levou o último espeto
  avisos: { tipo: Aviso; t: number }[];
  fim: 'ganhou' | 'perdeu' | null;
}

/** `trecho`: de onde começa (TENTAR DE NOVO volta para o começo do trecho em que perdeu). */
export function novoJogo(trecho = 0): Jogo {
  return { t: 0, trecho, onda: 0, fase: 'espera', faseT: 0, c: 1, r: 1, pulo: null, vidas: 3, machucou: -9, avisos: [], fim: null };
}

export const ondaAtual = (j: Jogo) => TRECHOS[j.trecho]!.ondas[j.onda]!;
/** A próxima onda (a que o arauto mostra na placa). */
export function proxima(j: Jogo): Onda | null {
  const tr = TRECHOS[j.trecho]!;
  if (j.onda + 1 < tr.ondas.length) return tr.ondas[j.onda + 1]!;
  return TRECHOS[j.trecho + 1]?.ondas[0] ?? null;
}
export const totalOndas = TRECHOS.reduce((s, t) => s + t.ondas.length, 0);
export const ondasFeitas = (j: Jogo) => TRECHOS.slice(0, j.trecho).reduce((s, t) => s + t.ondas.length, 0) + j.onda;

export type Direcao = 'cima' | 'baixo' | 'esq' | 'dir' | null;

export function passo(j0: Jogo, dir: Direcao, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 2) };
  const avisar = (tipo: Aviso) => (j.avisos = [...j.avisos, { tipo, t: j.t }]);

  // o pulo
  if (j.pulo && j.t - j.pulo.t >= PULO) j.pulo = null;
  if (dir && !j.pulo) {
    const [dc, dr] = dir === 'esq' ? [-1, 0] : dir === 'dir' ? [1, 0] : dir === 'cima' ? [0, -1] : [0, 1];
    const c = j.c + dc;
    const r = j.r + dr;
    if (c >= 0 && c < COLS && r >= 0 && r < LINHAS) {
      j.pulo = { de: [j.c, j.r], t: j.t };
      j.c = c;
      j.r = r;
      avisar('pulo');
    }
  }

  // as fases da onda
  const onda = ondaAtual(j);
  const dur = j.fase === 'espera' ? ESPERA_INICIO : j.fase === 'aviso' ? onda.aviso : j.fase === 'sobe' ? SOBE : PAUSA;
  if (j.t - j.faseT >= dur) {
    j.faseT = j.t;
    if (j.fase === 'espera') {
      j.fase = 'aviso';
      avisar('acende');
    } else if (j.fase === 'aviso') {
      j.fase = 'sobe';
      avisar('sobe');
    } else if (j.fase === 'sobe') {
      j.fase = 'pausa';
    } else {
      // próxima onda
      if (j.onda + 1 < TRECHOS[j.trecho]!.ondas.length) j.onda++;
      else if (j.trecho + 1 < TRECHOS.length) {
        j.trecho++;
        j.onda = 0;
        avisar('trecho');
      } else {
        j.fim = 'ganhou';
        avisar('acabou');
        return j;
      }
      j.fase = 'aviso';
      avisar('acende');
    }
  }

  // os espetos em pé machucam quem está (ou cai) na placa
  if (j.fase === 'sobe' && temEspeto(ondaAtual(j).p, j.c, j.r) && j.t - j.machucou >= INVULNERAVEL) {
    j.machucou = j.t;
    j.vidas--;
    avisar('ai');
    if (j.vidas <= 0) {
      j.fim = 'perdeu';
      avisar('acabou');
    }
  }
  return j;
}

/** Passos até a placa livre mais perto (para a ajuda e para os testes). */
export function caminho(p: string, c: number, r: number): Direcao[] {
  const fila: { c: number; r: number; d: Direcao[] }[] = [{ c, r, d: [] }];
  const visto = new Set([`${c},${r}`]);
  while (fila.length) {
    const n = fila.shift()!;
    if (!temEspeto(p, n.c, n.r)) return n.d;
    for (const [d, dc, dr] of [['esq', -1, 0], ['dir', 1, 0], ['cima', 0, -1], ['baixo', 0, 1]] as const) {
      const nc = n.c + dc;
      const nr = n.r + dr;
      if (nc < 0 || nc >= COLS || nr < 0 || nr >= LINHAS || visto.has(`${nc},${nr}`)) continue;
      visto.add(`${nc},${nr}`);
      fila.push({ c: nc, r: nr, d: [...n.d, d] });
    }
  }
  return [];
}
