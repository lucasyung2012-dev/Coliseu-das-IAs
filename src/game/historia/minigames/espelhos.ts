/**
 * FEIXE DE SOL (os espelhos do Helios: forja no Ludus, comporta do aqueduto, plateia no eclipse;
 * refeito em 03/12/2026). Antes era uma grade pequena de / e \ com um alvo escondido.
 * Agora:
 *  - a luz entra de uma fonte de verdade (o sol, ou as tochas do público no eclipse);
 *  - espelhos de bronze que GIRAM (toque) e espelhos FIXOS (parafusados);
 *  - CRISTAIS que dividem a luz: metade passa reto, metade vira;
 *  - pedras que bloqueiam; vários ALVOS por fase (todos precisam acender).
 * Grade: '.' vazio, '#' pedra, '/' '\' espelho que gira, 'f' fixo '/', 'g' fixo '\',
 * 'p' cristal '/', 'q' cristal '\', 'A' alvo.
 */

export type Dir = 'd' | 'e' | 'c' | 'b'; // direita, esquerda, cima, baixo
export interface Fonte {
  x: number;
  y: number;
  dir: Dir;
}
export interface Fase {
  nome: string;
  grade: string[];
  fontes: Fonte[];
}

const MOV: Record<Dir, [number, number]> = { d: [1, 0], e: [-1, 0], c: [0, -1], b: [0, 1] };
/** '/' : direita → cima, cima → direita, esquerda → baixo, baixo → esquerda */
const BARRA: Record<Dir, Dir> = { d: 'c', c: 'd', e: 'b', b: 'e' };
/** '\' : direita → baixo, baixo → direita, esquerda → cima, cima → esquerda */
const CONTRA: Record<Dir, Dir> = { d: 'b', b: 'd', e: 'c', c: 'e' };

export const ehGiravel = (c: string) => c === '/' || c === '\\';

export interface Trajeto {
  /** os pedaços de luz: de (x,y) a (x,y), em coordenadas de célula (centro = +0.5) */
  segmentos: [number, number, number, number][];
  acesos: Set<string>;
  alvos: number;
}

/** Segue a luz de todas as fontes (com divisões nos cristais) e diz quais alvos acenderam. */
export function tracar(grade: string[], fontes: Fonte[]): Trajeto {
  const h = grade.length;
  const w = grade[0]!.length;
  const visto = new Set<string>();
  const acesos = new Set<string>();
  const segmentos: [number, number, number, number][] = [];
  let alvos = 0;
  for (const l of grade) for (const c of l) if (c === 'A') alvos++;
  const fila: { x: number; y: number; dir: Dir; ox: number; oy: number }[] = fontes.map((f) => ({ x: f.x, y: f.y, dir: f.dir, ox: f.x + 0.5, oy: f.y + 0.5 }));
  let passos = 0;
  while (fila.length && passos++ < 2000) {
    const r = fila.shift()!;
    let { x, y, dir } = r;
    let ox = r.ox;
    let oy = r.oy;
    for (let k = 0; k < 200; k++) {
      const [dx, dy] = MOV[dir];
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= w || y >= h) {
        segmentos.push([ox, oy, x + 0.5 - dx * 0.5, y + 0.5 - dy * 0.5]);
        break;
      }
      const chave = `${x},${y},${dir}`;
      if (visto.has(chave)) {
        segmentos.push([ox, oy, x + 0.5, y + 0.5]);
        break;
      }
      visto.add(chave);
      const c = grade[y]![x]!;
      if (c === '#') {
        segmentos.push([ox, oy, x + 0.5 - dx * 0.5, y + 0.5 - dy * 0.5]);
        break;
      }
      if (c === 'A') {
        acesos.add(`${x},${y}`);
        segmentos.push([ox, oy, x + 0.5, y + 0.5]);
        break;
      }
      if (c === '/' || c === 'f' || c === '\\' || c === 'g') {
        segmentos.push([ox, oy, x + 0.5, y + 0.5]);
        ox = x + 0.5;
        oy = y + 0.5;
        dir = c === '/' || c === 'f' ? BARRA[dir] : CONTRA[dir];
        continue;
      }
      if (c === 'p' || c === 'q') {
        segmentos.push([ox, oy, x + 0.5, y + 0.5]);
        // metade vira (numa luz nova), metade continua
        fila.push({ x, y, dir: c === 'p' ? BARRA[dir] : CONTRA[dir], ox: x + 0.5, oy: y + 0.5 });
        ox = x + 0.5;
        oy = y + 0.5;
      }
    }
  }
  return { segmentos, acesos, alvos };
}

export const resolvido = (grade: string[], fontes: Fonte[]) => {
  const t = tracar(grade, fontes);
  return t.acesos.size === t.alvos;
};

export function girar(grade: string[], x: number, y: number): string[] {
  const c = grade[y]![x]!;
  if (!ehGiravel(c)) return grade;
  return grade.map((l, k) => (k === y ? l.slice(0, x) + (c === '/' ? '\\' : '/') + l.slice(x + 1) : l));
}

/** As fases de cada cena (nivel 1 = forja, 2 = aqueduto, 3 = eclipse). Começam desarrumadas. */
export const FASES: Record<number, Fase[]> = {
  1: [
    {
      nome: 'A FORJA',
      grade: [
        '.....',
        '.\\..A',
        '.....',
        '.\\.\\.',
      ],
      fontes: [{ x: -1, y: 3, dir: 'd' }],
    },
    {
      nome: 'A FORJA (O FOLE)',
      grade: ['.\\.../.', '.../...', '......\\', '.\\.#...', '.....A.'],
      fontes: [{ x: -1, y: 3, dir: 'd' }],
    },
  ],
  2: [
    {
      nome: 'AS DUAS RODAS',
      grade: ['...A.\\.', './.....', '..\\p../', '.......', '..\\.#.A'],
      fontes: [{ x: -1, y: 4, dir: 'd' }],
    },
    {
      nome: 'A COMPORTA',
      grade: ['A....\\.', '..#....', '...q../', '......A', '.....#.', '/..\\...'],
      fontes: [{ x: 3, y: -1, dir: 'b' }],
    },
  ],
  3: [
    {
      nome: 'AS TOCHAS DA PLATEIA',
      grade: ['.A..A.A.', './....q.', '........', '..\\.....', '....\\.#.', '........'],
      fontes: [
        { x: -1, y: 4, dir: 'd' },
        { x: 8, y: 1, dir: 'e' },
      ],
    },
    {
      nome: 'O SOL ATRÁS DA LUA',
      grade: ['A../../.', '......#.', '...p...A', '.\\......', '..#..\\.A', '........'],
      fontes: [
        { x: -1, y: 2, dir: 'd' },
        { x: 5, y: 6, dir: 'c' },
      ],
    },
  ],
};

/** Todas as combinações dos espelhos que giram (para os testes: há solução? quantos toques?). */
export function resolver(f: Fase): { solucoes: number; minimo: number } {
  const giraveis: [number, number][] = [];
  f.grade.forEach((l, y) => [...l].forEach((c, x) => ehGiravel(c) && giraveis.push([x, y])));
  let solucoes = 0;
  let minimo = Infinity;
  for (let m = 0; m < 1 << giraveis.length; m++) {
    let g = f.grade;
    let toques = 0;
    giraveis.forEach(([x, y], k) => {
      if (m & (1 << k)) {
        g = girar(g, x, y);
        toques++;
      }
    });
    if (resolvido(g, f.fontes)) {
      solucoes++;
      minimo = Math.min(minimo, toques);
    }
  }
  return { solucoes, minimo };
}
