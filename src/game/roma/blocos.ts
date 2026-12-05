/**
 * O MAPA NOVO DE ROMA (05/12/2026, o plano que o Lucas aprovou): os bairros saem de onde estavam (todos
 * colados num mapa de 200 × 140) e vão para os lugares de verdade num mapa maior, com espaço entre eles para
 * as ruas largas, as praças e o rio. Cada bairro continua desenhado no seu arquivo com as medidas de antes;
 * aqui fica só PARA ONDE cada pedaço vai (o quanto anda para a direita e para baixo).
 *
 * - o rio desce pelo oeste, torto, com a Margem Velha do outro lado e a Ilha do Tibre solta no meio dele;
 * - o Campo de Marte fica do lado de cá do rio, entre o rio e o centro;
 * - o Observatório vai para o nordeste, no ponto mais alto (dá para sentir a subida);
 * - a Baixada, o Fórum, o Coliseu e o Palatino ficam mais ou menos onde estavam, com ruas entre eles;
 * - o mar fica embaixo, à esquerda, com Óstia, o farol e a praia.
 */

/** O tamanho do mapa de antes (onde cada bairro é desenhado). */
export const LARGURA_ANTES = 200;
export const ALTURA_ANTES = 140;

export interface Bloco {
  id: string;
  /** Os retângulos do mapa de antes que são deste bloco (x0, y0, x1, y1, com as pontas). */
  partes: [number, number, number, number][];
  /** O quanto anda (para a direita, para baixo). */
  d: [number, number];
}

export const BLOCOS: Bloco[] = [
  { id: 'observatorio', partes: [[67, 0, 127, 43]], d: [150, 4] },
  { id: 'campo', partes: [[0, 0, 66, 43], [0, 44, 67, 60]], d: [44, 50] },
  { id: 'baixada', partes: [[128, 0, 199, 53]], d: [60, 54] },
  { id: 'forum', partes: [[68, 44, 127, 88], [128, 54, 159, 88]], d: [56, 60] },
  { id: 'leste', partes: [[160, 54, 199, 125]], d: [64, 66] },
  // a Via Ápia desce mais 10 (05/12/2026, o Lucas: "o Ludus e a rua lá de baixo estão muito juntos"): no
  // meio fica o bosque de ciprestes
  { id: 'apia', partes: [[160, 126, 199, 139]], d: [64, 76] },
  { id: 'sul', partes: [[68, 89, 159, 139]], d: [56, 66] },
  // o Tibre em três tiras: a Margem Velha (Trastevere), a ilha com o rio e o cais. As tiras se afastam,
  // e o espaço entre elas vira rio: a ilha fica solta no meio da água, como uma ilha de verdade.
  { id: 'trastevere', partes: [[0, 61, 24, 139]], d: [26, 52] },
  { id: 'ilha', partes: [[25, 61, 50, 139]], d: [36, 52] },
  { id: 'porto', partes: [[51, 61, 67, 139]], d: [46, 52] },
  // O LUDUS AO LADO DO COLISEU (05/12/2026, o Lucas: "o Ludus fica como estava no mapa"): sai de baixo do
  // Coliseu e vai para o leste dele (o mapa cresceu para a direita). Fica por último: ganha do bloco do leste.
  { id: 'ludus', partes: [[165, 98, 197, 126]], d: [103, 40] },
];

const porPonto = new Int16Array(LARGURA_ANTES * ALTURA_ANTES).fill(-1);
BLOCOS.forEach((b, i) => {
  for (const [x0, y0, x1, y1] of b.partes) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) porPonto[y * LARGURA_ANTES + x] = i;
});

/** O bloco de um ponto do mapa de antes (ou nenhum). */
export function blocoDe(x: number, y: number): Bloco | null {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= LARGURA_ANTES || ty >= ALTURA_ANTES) return null;
  const i = porPonto[ty * LARGURA_ANTES + tx]!;
  return i < 0 ? null : BLOCOS[i]!;
}

/** Onde um ponto do mapa de antes fica no mapa novo. */
export function deAntes(x: number, y: number): [number, number] {
  const b = blocoDe(x, y);
  if (!b) throw new Error(`ponto fora dos bairros: ${x}, ${y}`);
  return [x + b.d[0], y + b.d[1]];
}

/** O mesmo, como {x, y}. */
export const pontoDeAntes = <T extends { x: number; y: number }>(p: T): T => {
  const [x, y] = deAntes(p.x, p.y);
  return { ...p, x, y };
};
