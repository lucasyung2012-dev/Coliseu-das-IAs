import type { Paleta } from './Sprite';
import { desenhar, type Passo } from './desenho';
import type { IaId } from '@/game/personagens';
import type { JuradoId } from '@/game/jurados';
import { GLADIADORES_HD } from './gladiadoresHD';
import { comRosto, type Expressao } from './expressoes';

// Legenda dos caracteres:
// K contorno · M metal · W branco/brilho · S pele · s pele na sombra · G ouro · B couro/madeira
// C cor da IA · D cor da IA escura · H cabelo · N rede · T toga · t toga na sombra
// A acessório · O lente · P objeto que o personagem segura · R rosado

// ---------- Gladiadores (22 × 26) ----------

// OS GLADIADORES DETALHADOS (28/11/2026): o desenho de cada um mora em gladiadoresHD.ts (44 × 50, o dobro
// da grade antiga) e o rosto muda com a expressão (expressoes.ts). Antes eram 23 × 26 em formas simples.

/**
 * O gladiador evolui com a liga (índice 0 = Recrutas … 4 = Imperadores):
 * Centurião ganha capa vermelha, Pretoriano ombreiras douradas e Imperador o
 * manto roxo com faixa dourada na cabeça. Cada liga mantém o que veio antes.
 */
/** Os quadros do golpe (18/12/2026, a raiz "a luta não tem peso"): o braço da espada gira em volta do ombro. */
/** (19/12/2026, "golpes com mais quadros") um número é o ângulo do braço em graus: a luta passa o giro
 * quadro a quadro (de 10 em 10 graus), em vez de só três poses. */
export type QuadroGolpe = 'prepara' | 'golpe' | 'segue' | number;
// [ombro x, ombro y, coluna onde o braço começa, linha de cima, linha de baixo] na grade 44 × 50, e os ângulos de cada quadro
/**
 * A ARMA QUE GIRA (golpes em 3 tempos): as áreas da arma (x0, y0, x1, y1) giram em volta da mão (pivo).
 * `corta`: o que fica abaixo dessa linha some no giro (o cabo comprido da lança/cajado fica atrás do corpo).
 */
const BRACO: Partial<Record<IaId, { pivo: [number, number]; areas: [number, number, number, number][]; corta?: number; ang: Record<QuadroGolpe, number> }>> = {
  claude: { pivo: [34, 31], areas: [[33, 20, 60, 36]], ang: { prepara: -55, golpe: 80, segue: 115 } },
  chatgpt: { pivo: [35, 31], areas: [[30, 0, 60, 12], [33, 13, 60, 49]], corta: 39, ang: { prepara: -10, golpe: 72, segue: 88 } },
  gemini: { pivo: [36, 31], areas: [[32, 0, 60, 12], [34, 13, 60, 49]], corta: 39, ang: { prepara: -10, golpe: 72, segue: 88 } },
};

/** Os ângulos de preparo, golpe e fim de cada arma (a luta anima entre eles). */
export function angulosDoBraco(ia: IaId): Record<'prepara' | 'golpe' | 'segue', number> | null {
  return BRACO[ia]?.ang ?? null;
}

export function girarBraco(arte: string[], ia: IaId, quadro: QuadroGolpe): string[] {
  const b = BRACO[ia];
  if (!b) return arte;
  // a arma pode passar da borda (a lança esticada): a grade ganha 24 colunas à direita (o Sprite mostra com a vista antiga)
  const g = arte.map((l) => [...l, ...Array<string>(24).fill('.')]);
  const braco = new Map<string, string>();
  for (const [x0, y0, x1, y1] of b.areas)
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= Math.min(x1, (g[y]?.length ?? 0) - 1); x++) {
        const c = g[y]![x]!;
        if (c === '.') continue;
        if (b.corta === undefined || y <= b.corta) braco.set(`${x},${y}`, c);
        g[y]![x] = '.';
      }
  const a = (-(typeof quadro === 'number' ? quadro : b.ang[quadro]) * Math.PI) / 180; // volta do destino para a origem
  const [px, py] = b.pivo;
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < g[y]!.length; x++) {
      const dx = x - px,
        dy = y - py;
      const fx = px + dx * Math.cos(a) - dy * Math.sin(a);
      const fy = py + dx * Math.sin(a) + dy * Math.cos(a);
      // o mais perto primeiro; sem nada ali, os vizinhos (a lâmina fina girada não fica com buracos)
      const c = braco.get(`${Math.round(fx)},${Math.round(fy)}`) ?? braco.get(`${Math.floor(fx)},${Math.floor(fy)}`) ?? braco.get(`${Math.ceil(fx)},${Math.ceil(fy)}`);
      if (c) g[y]![x] = c;
    }
  return g.map((l) => l.join(''));
}

/**
 * A POSE PARADA VIVA (20/12/2026, "a luta parece parada"): o quadro 1 da respiração balança o enfeite do alto
 * (a pluma do Cassius, os cabos e a antena do Octavius, as pontas da coroa do Helios) 1 pixel para trás, e `PISCA` fecha
 * os olhos. Regiões na grade 44 x 50: [linha de cima, linha de baixo, coluna da esquerda, coluna da direita, dx, dy].
 */
export const VIVO_BALANCA = 1;
export const VIVO_PISCA = 2;
const ENFEITE: Record<IaId, [number, number, number, number, number, number]> = {
  claude: [0, 5, 14, 30, -1, 0],
  chatgpt: [2, 7, 12, 28, -1, 0],
  gemini: [0, 5, 13, 30, -1, 0],
};
function balancarEnfeite(arte: string[], ia: IaId): string[] {
  const [y0, y1, x0, x1, dx, dy] = ENFEITE[ia];
  const g = arte.map((l) => [...l]);
  const pedaco: [number, number, string][] = [];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const c = arte[y]?.[x];
      if (c && c !== '.') {
        pedaco.push([x, y, c]);
        g[y]![x] = '.';
      }
    }
  // o que ficou embaixo do enfeite (o capacete) não pode virar buraco: só pinta onde ficou vazio ou onde era enfeite
  for (const [x, y, c] of pedaco) if (g[y + dy]?.[x + dx] !== undefined) g[y + dy]![x + dx] = c;
  return g.map((l) => l.join(''));
}

export function gradeGladiador(ia: IaId, liga = 0, expressao: Expressao = 'normal', quadro?: QuadroGolpe, vivo = 0): string[] {
  // O equipamento da liga (capa, manto, ombreiras, faixa), no dobro do tamanho da grade antiga.
  const atras: Passo[] = [];
  const frente: Passo[] = [];
  if (liga >= 4) atras.push(['P', 8, 20, 28, 26], ['G', 8, 44, 28, 2]);
  else if (liga >= 2) atras.push(['V', 10, 20, 24, 22]);
  if (liga >= 3) frente.push(['G', 26, 20, 7, 4], ['G', 8, 20, 6, 4]);
  if (liga >= 4) frente.push(['G', 16, 6, 12, 2]);
  const base = vivo & VIVO_BALANCA ? balancarEnfeite(GLADIADORES_HD[ia], ia) : GLADIADORES_HD[ia];
  const arte = comRosto(base, ia, expressao, !!(vivo & VIVO_PISCA));
  return compor(quadro !== undefined && quadro !== 0 ? girarBraco(arte, ia, quadro) : arte, atras, frente);
}

/**
 * DE COSTAS (09/12/2026, a câmera dentro de casa vem atrás dele): o mesmo desenho visto por trás. O rosto vira
 * o capacete (ou os cabos do Octavius), a luz do peito vira a placa das costas, e o desenho vira de lado (o
 * escudo e a espada trocam de lado na tela, como é visto de trás). Regiões na grade 44 × 50, sem a margem:
 * [linha de cima, linha de baixo, coluna da esquerda, coluna da direita, a cor que cobre].
 */
const COSTAS: Record<IaId, { cabeca: [number, number, number, number, string]; peito: [number, number, number, number, string] }> = {
  claude: { cabeca: [6, 18, 14, 29, 'M'], peito: [21, 28, 18, 25, 'M'] },
  chatgpt: { cabeca: [8, 17, 13, 28, 'H'], peito: [19, 26, 18, 24, 'S'] },
  gemini: { cabeca: [6, 18, 15, 28, 'M'], peito: [20, 29, 18, 27, 'M'] },
};
const ROSTO_SOME = new Set(['S', 's', 'K', 'W', 'c', 'R']);
const PEITO_SOME = new Set(['D', 'W', 'L', 'J', 's']);

export function gradeGladiadorDeCostas(ia: IaId): string[] {
  const r = COSTAS[ia];
  const g = GLADIADORES_HD[ia].map((l) => [...l]);
  const cobrir = ([y0, y1, x0, x1, cor]: [number, number, number, number, string], some: Set<string>) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const c = g[y]?.[x];
        if (c !== undefined && some.has(c)) g[y]![x] = cor;
      }
  };
  cobrir(r.cabeca, ROSTO_SOME);
  cobrir(r.peito, PEITO_SOME);
  // a sombra na nuca e a costura no meio das costas
  const [hy0, hy1, hx0, hx1] = r.cabeca;
  for (let y = hy0; y <= hy1; y++) {
    const linha = g[y]!;
    let ultimo = -1;
    for (let x = hx0; x <= hx1; x++) if (linha[x] === r.cabeca[4]) ultimo = x;
    if (ultimo > 0) linha[ultimo] = r.cabeca[4] === 'H' ? 'H' : 'm';
  }
  const [py0, py1, px0, px1, pc] = r.peito;
  const meio = Math.round((px0 + px1) / 2);
  for (let y = py0; y <= py1; y++) if (g[y]?.[meio] === pc) g[y]![meio] = pc === 'S' ? 's' : 'm';
  return compor(g.map((l) => l.reverse().join('')), [], []);
}

/** Junta o equipamento de trás, o desenho e o equipamento da frente, com 1 de margem e o contorno escuro. */
function compor(arte: string[], atras: Passo[], frente: Passo[]): string[] {
  const largura = (arte[0]?.length ?? 44) + 2;
  const altura = arte.length + 2;
  const tela = Array.from({ length: altura }, () => Array<string>(largura).fill('.'));
  const pintar = (passos: Passo[]) => {
    for (const [cor, x, y, w = 1, h = 1] of passos)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (tela[y + j + 1]?.[x + i + 1] !== undefined) tela[y + j + 1]![x + i + 1] = cor;
  };
  pintar(atras);
  arte.forEach((l, y) => [...l].forEach((c, x) => {
    if (c !== '.') tela[y + 1]![x + 1] = c;
  }));
  pintar(frente);
  const cheio = (x: number, y: number) => tela[y]?.[x] !== undefined && tela[y]![x] !== '.';
  const contorno: [number, number][] = [];
  tela.forEach((linha, y) =>
    linha.forEach((c, x) => {
      if (c === '.' && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) contorno.push([x, y]);
    }),
  );
  for (const [x, y] of contorno) tela[y]![x] = 'K';
  return tela.map((l) => l.join(''));
}

export const GLADIADORES: Record<IaId, string[]> = { claude: gradeGladiador('claude'), chatgpt: gradeGladiador('chatgpt'), gemini: gradeGladiador('gemini') };

// ---------- Jurados e Pretor (16 × 17, busto) ----------

const TOGA: [string, number, number, number, number] = ['T', 3, 10, 10, 6];

export const JURADOS_PIXEL: Record<JuradoId, string[]> = {
  // Lógico: cabelo penteado, óculos redondos, livro na mão.
  logico: desenhar(16, 17, [
    ['H', 5, 2, 6, 2],
    ['H', 4, 3, 1, 3],
    ['S', 5, 3, 6, 6],
    ['H', 5, 3, 6, 1],
    ['O', 5, 5, 2, 1],
    ['O', 9, 5, 2, 1],
    ['K', 7, 5, 2, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['K', 7, 7, 2, 1],
    ['S', 7, 9, 2, 1],
    TOGA,
    ['t', 5, 11, 1, 4],
    ['P', 9, 12, 4, 3],
    ['W', 9, 13, 4, 1],
  ]),
  // Cético: careca, sobrancelha levantada, boca torta, braços cruzados.
  cetico: desenhar(16, 17, [
    ['S', 5, 3, 6, 6],
    ['H', 4, 4, 1, 3],
    ['H', 11, 4, 1, 3],
    ['W', 6, 3, 2, 1],
    ['K', 5, 4, 2, 1],
    ['K', 9, 3, 2, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['K', 7, 7, 3, 1],
    ['K', 6, 8],
    ['S', 7, 9, 2, 1],
    TOGA,
    ['S', 4, 12, 8, 2],
    ['s', 7, 12, 2, 2],
    ['t', 4, 14, 8, 1],
  ]),
  // Empático: cabelo comprido, bochechas rosadas, sorriso, mão no coração.
  empatico: desenhar(16, 17, [
    ['H', 4, 2, 8, 9],
    ['S', 5, 4, 6, 5],
    ['H', 5, 3, 6, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['R', 5, 6],
    ['R', 10, 6],
    ['K', 6, 7],
    ['K', 9, 7],
    ['K', 7, 8, 2, 1],
    ['S', 7, 9, 2, 1],
    ['T', 3, 11, 10, 5],
    ['P', 6, 12],
    ['P', 8, 12],
    ['P', 6, 13, 3, 1],
    ['P', 7, 14],
    ['S', 9, 13, 2, 1],
  ]),
  // Tradicionalista: idoso, barba branca longa, coroa de louros, cajado.
  tradicionalista: desenhar(16, 17, [
    ['B', 13, 1, 1, 15],
    ['G', 13, 0],
    ['S', 5, 3, 6, 5],
    ['H', 5, 2, 6, 1],
    ['H', 4, 3, 1, 3],
    ['H', 11, 3, 1, 3],
    ['A', 4, 2],
    ['A', 5, 1, 2, 1],
    ['A', 9, 1, 2, 1],
    ['A', 11, 2],
    ['A', 3, 3],
    ['A', 12, 3],
    ['H', 5, 4, 2, 1],
    ['H', 9, 4, 2, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['H', 5, 7, 6, 3],
    ['H', 6, 10, 4, 2],
    ['K', 7, 7, 2, 1],
    ['T', 3, 11, 4, 5],
    ['T', 10, 11, 3, 5],
    ['t', 3, 13, 4, 1],
  ]),
  // Estrategista: cabelo curto, cicatriz no olho, sorriso de canto, mapa com rota.
  estrategista: desenhar(16, 17, [
    ['H', 5, 2, 6, 2],
    ['H', 4, 3, 1, 2],
    ['S', 5, 4, 6, 5],
    ['K', 5, 4, 2, 1],
    ['K', 9, 4, 2, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['R', 10, 4, 1, 3],
    ['K', 8, 7, 2, 1],
    ['K', 10, 6],
    ['S', 7, 9, 2, 1],
    TOGA,
    ['t', 4, 11, 1, 4],
    ['P', 8, 12, 5, 3],
    ['A', 9, 14],
    ['A', 10, 13],
    ['A', 11, 12],
    ['K', 12, 12],
  ]),
  // Cientista: cabelo espetado, óculos de proteção na testa, cara de "eureka", frasco.
  cientista: desenhar(16, 17, [
    ['H', 4, 1, 1, 2],
    ['H', 6, 0, 1, 2],
    ['H', 8, 1, 1, 1],
    ['H', 10, 0, 1, 2],
    ['H', 12, 1, 1, 2],
    ['H', 4, 2, 9, 2],
    ['S', 5, 4, 6, 5],
    ['A', 4, 3, 8, 1],
    ['O', 5, 3, 2, 1],
    ['O', 9, 3, 2, 1],
    ['K', 6, 5],
    ['K', 9, 5],
    ['K', 7, 7, 2, 2],
    ['S', 7, 9, 2, 1],
    TOGA,
    ['W', 11, 10],
    ['W', 10, 11, 3, 1],
    ['P', 10, 12, 3, 2],
    ['W', 10, 12],
  ]),
  // Comerciante: chapéu, rosto redondo, bigode, saco de moedas.
  comerciante: desenhar(16, 17, [
    ['A', 5, 0, 6, 2],
    ['A', 3, 2, 10, 1],
    ['S', 4, 3, 8, 6],
    ['K', 6, 5],
    ['K', 9, 5],
    ['R', 4, 6],
    ['R', 11, 6],
    ['H', 6, 7, 4, 1],
    ['s', 5, 8, 6, 1],
    ['S', 7, 9, 2, 1],
    ['T', 2, 10, 12, 6],
    ['t', 2, 12, 12, 1],
    ['P', 10, 12, 3, 3],
    ['G', 11, 11],
    ['G', 11, 13],
  ]),
  // Artista: boina, cabelo cacheado, olhos sonhadores, cachecol e pincel.
  artista: desenhar(16, 17, [
    ['H', 4, 3, 1, 4],
    ['H', 11, 3, 1, 4],
    ['H', 4, 7],
    ['H', 11, 7],
    ['S', 5, 3, 6, 6],
    ['A', 4, 1, 7, 2],
    ['A', 10, 0],
    ['K', 5, 5, 2, 1],
    ['K', 9, 5, 2, 1],
    ['K', 7, 7, 2, 1],
    ['P', 5, 9, 6, 1],
    ['P', 9, 10, 1, 2],
    TOGA,
    ['O', 4, 12],
    ['R', 6, 14],
    ['B', 12, 9, 1, 5],
    ['A', 12, 8],
  ]),
};

/** Pretor Supremo: louros de ouro, olhar sério, toga vermelha com faixa dourada. */
export const PRETOR = desenhar(16, 17, [
  ['S', 5, 3, 6, 6],
  ['H', 5, 2, 6, 1],
  ['H', 4, 3, 1, 2],
  ['H', 11, 3, 1, 2],
  ['A', 4, 2],
  ['A', 5, 1, 6, 1],
  ['A', 11, 2],
  ['A', 3, 3],
  ['A', 12, 3],
  ['K', 5, 4, 2, 1],
  ['K', 9, 4, 2, 1],
  ['K', 6, 5],
  ['K', 9, 5],
  ['K', 7, 7, 2, 1],
  ['S', 7, 9, 2, 1],
  ['T', 2, 10, 12, 6],
  ['G', 2, 10, 12, 1],
  ['G', 7, 11, 1, 5],
]);

/** Martelo do Pretor. */
export const MARTELO = ['BBBBB...', 'BBBBB...', '..B.....', '...B....', '....B...', '.....B..'];

/** Ramo de louros (o da direita é o mesmo, espelhado). */
export const LOUROS = [
  '....G.....',
  '...GG.....',
  '..GG.G....',
  '.GG..GG...',
  '.G..GG....',
  'GG.GG.....',
  'G..G......',
  'GGG.......',
  '.GG.......',
  '..G.......',
];

const BASE: Paleta = {
  K: '#140c22',
  M: '#b9c2dc',
  W: '#ffffff',
  S: '#e9b48a',
  s: '#c48a62',
  G: '#f2c14e',
  B: '#7a4a2a',
  O: '#9fe8ff',
  R: '#f07a8a',
  N: '#d8cfb4',
  V: '#b0202c',
  P: '#6a2a8a',
};

/** "r g b" → "rgb(r g b)", com fator para escurecer. */
function rgb(cor: string, fator = 1): string {
  const [r, g, b] = cor.split(' ').map((n) => Math.round(Number(n) * fator));
  return `rgb(${r} ${g} ${b})`;
}

/** A luz acesa de cada IA: a cor dela, mais clara (sem passar de 255). */
function luz(cor: string): string {
  const [r, g, b] = cor.split(' ').map((n) => Math.min(255, Math.round(Number(n) * 1.15 + 40)));
  return `rgb(${r} ${g} ${b})`;
}

/** O vidro da viseira: a cor da IA, bem clara. */
function vidro(cor: string): string {
  const [r, g, b] = cor.split(' ').map((n) => Math.min(255, Math.round(Number(n) * 0.6 + 110)));
  return `rgb(${r} ${g} ${b})`;
}

/** "#rrggbb" escurecido, para a dobra da toga. */
function escurecer(hex: string, fator = 0.7): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * fator));
  return `rgb(${c.join(' ')})`;
}

/** Armadura: a padrão (metal), a da cor da IA (Maestria 10) ou a dourada (Maestria 50). */
export type Armadura = 'padrao' | 'cor' | 'ouro';

/** Armadura da Maestria 50, uma de cada combatente: bronze antigo, almirante e ouro solar. */
const OURO_DA_IA: Record<string, Paleta> = {
  claude: { M: '#b8733a', W: '#f0b070' },
  chatgpt: { M: '#24407a', W: '#f2c14e' },
  gemini: { M: '#f5c030', W: '#fff6c0' },
};

export function paletaGladiador(corIa: string, armadura: Armadura = 'padrao', ia?: string): Paleta {
  const metal: Paleta =
    armadura === 'ouro' ? ((ia && OURO_DA_IA[ia]) || { M: '#e8b84a', W: '#fff1b0' }) : armadura === 'cor' ? { M: rgb(corIa, 0.85), W: rgb(corIa, 1.25) } : {};
  // A pele de liga (prateada), as juntas (J), os cabos do Octavius (H), a LUZ de cada IA (L: núcleo, cristais,
  // LED), o vidro da viseira (c) e as sombras do metal (m), do ouro (g) e do couro (b).
  const sombraMetal = armadura === 'ouro' ? '#9a6a2a' : armadura === 'cor' ? rgb(corIa, 0.6) : '#7f89a8';
  return { ...BASE, S: '#d8dee9', s: '#a3adc2', J: '#343c52', L: luz(corIa), c: vidro(corIa), m: sombraMetal, g: '#b8862a', b: '#53301a', C: rgb(corIa), D: rgb(corIa, 0.55), H: '#26303f', ...metal };
}

export function paletaBusto(cores: { toga: string; cabelo: string; acessorio: string; objeto: string }): Paleta {
  return { ...BASE, T: cores.toga, t: escurecer(cores.toga), H: cores.cabelo, A: cores.acessorio, P: cores.objeto };
}

export const PALETA_OURO: Paleta = { G: '#f2c14e' };
export const PALETA_MARTELO: Paleta = { B: '#a06a3a' };
