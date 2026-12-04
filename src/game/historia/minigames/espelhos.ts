/**
 * FEIXE DE SOL (os espelhos do Helios: forja no Ludus, comporta do aqueduto, plateia no eclipse;
 * refeito em 03/12/2026). Antes era uma grade pequena de / e \ com um alvo escondido.
 * Agora:
 *  - a luz entra de uma fonte de verdade (o sol; no eclipse, a última luz dele);
 *  - espelhos de bronze que GIRAM (cada toque, 1/8 de volta: / - \ |) e espelhos FIXOS (parafusados).
 *    Inclinado, o espelho desvia a luz. Deitado na direção dela, a luz passa reto. De frente, ela para.
 *    (04/12/2026: com 2 posições, tocar a esmo resolvia. Com 4, é preciso pensar.)
 *  - CRISTAIS que dividem a luz: metade passa reto, metade vira;
 *  - pedras que bloqueiam; vários ALVOS por fase (todos precisam acender).
 * Grade: '.' vazio, '#' pedra, '/' '-' '\' '|' espelho que gira, 'f' fixo '/', 'g' fixo '\',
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

/** A ordem do giro (um toque = 1/8 de volta no sentido do relógio). */
export const GIRO = ['/', '-', '\\', '|'] as const;
export const ehGiravel = (c: string) => (GIRO as readonly string[]).includes(c);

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
      if (c === '-' || c === '|') {
        // deitado na direção da luz: ela passa reto. De frente: para.
        const deitado = (c === '-') === (dir === 'd' || dir === 'e');
        if (deitado) continue;
        segmentos.push([ox, oy, x + 0.5 - dx * 0.2, y + 0.5 - dy * 0.2]);
        break;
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
  const prox = GIRO[(GIRO.indexOf(c as (typeof GIRO)[number]) + 1) % GIRO.length]!;
  return grade.map((l, k) => (k === y ? l.slice(0, x) + prox + l.slice(x + 1) : l));
}

/**
 * As fases de cada cena (nivel 1 = forja, 2 = aqueduto, 3 = eclipse). Cada fase tem algumas
 * variantes (feitas por um gerador e conferidas: uma só solução, todo espelho que gira está no
 * caminho dela); a cada tentativa sai uma variante e os espelhos começam virados ao acaso.
 * GIROS CONTADOS: o sol anda. Cada toque gasta um giro; sobra pouco além do mínimo, então
 * girar "para ver no que dá" não chega lá: é preciso planejar o caminho inteiro antes.
 */
export interface Variante {
  grade: string[];
  fontes: Fonte[];
}
export interface FaseDef {
  nome: string;
  variantes: Variante[];
}
const V = (grade: string[], ...fontes: Fonte[]): Variante => ({ grade, fontes });
const SOL_D = { x: 6, y: 0, dir: 'e' } as const;

export const FASES: Record<number, FaseDef[]> = {
  1: [
    {
      nome: 'A FORJA',
      variantes: [
        V(['../.--', '......', 'g.\\A#.', '......'], SOL_D),
        V(['./..--', '.g.\\..', '......', '...A#.'], SOL_D),
        V(['.f..-.', '.|..#.', '.\\-..A', '......'], SOL_D),
        V(['#.f.-.', '..|...', '......', '..\\-.A'], SOL_D),
        V(['#/....', 'A....|', '......', '.g.-.|'], SOL_D),
        V(['\\.../.', '...-.A', '......', 'g../#.'], SOL_D),
        V(['.#\\|..', '......', '.A.g.#', '../-..'], SOL_D),
        V(['-|#..|', 'A.....', './...f', '..#...'], SOL_D),
      ],
    },
    {
      nome: 'O SOL SOBE',
      variantes: [
        V(['.......', '.......', '\\..-\\#.', '....\\g.', '.....\\A'], { x: 0, y: -1, dir: 'b' }),
        V(['....A..', 'g.....\\', '.....//', '...#\\/.', '.......'], { x: 0, y: -1, dir: 'b' }),
        V(['...A.g.', '\\...\\..', '.#.....', '....|..', '...\\/..'], { x: 0, y: -1, dir: 'b' }),
        V(['.../..A', '|......', '\\...\\..', '.#.g/..', '.......'], { x: 0, y: -1, dir: 'b' }),
        V(['.f.A...', '|....//', './....-', '..##...', '.......'], { x: 0, y: -1, dir: 'b' }),
        V(['-|.....', 'f.....-', '.......', '||#...A', '.....#.'], { x: 0, y: -1, dir: 'b' }),
        V(['.../g..', '\\.....\\', '....|.\\', '..#A.#.', '.......'], { x: 0, y: -1, dir: 'b' }),
        V(['.A.#...', './..\\..', '\\..g...', '.......', '..#|\\..'], { x: 0, y: -1, dir: 'b' }),
      ],
    },
  ],
  2: [
    {
      nome: 'AS DUAS RODAS',
      variantes: [
        V(['../...p', '...f...', '..|....', '....#.|', 'A./#A./'], { x: 7, y: 0, dir: 'e' }),
        V(['..fp..-', '.......', '.#\\.-.A', '....A..', '#..\\/..'], { x: 7, y: 0, dir: 'e' }),
        V(['...A./.', 'Ag.....', '.p-/...', '#\\.../.', '......#'], { x: 7, y: 0, dir: 'e' }),
        V(['.../..-', '../.\\g.', '##.....', 'A.q/...', '....A..'], { x: 7, y: 0, dir: 'e' }),
      ],
    },
    {
      nome: 'A COMPORTA',
      variantes: [
        V(['..#f-p\\', '......|', '....#..', '.......', '...A.A.', '...-.-/'], { x: -1, y: 5, dir: 'd' }),
        V(['.A#/.-p', '.......', 'A../../', '#......', '.......', '.\\./f..'], { x: 7, y: 0, dir: 'e' }),
        V(['A\\/...p', 'A./....', '.\\.--.f', '....#..', '#......', '.......'], { x: 7, y: 0, dir: 'e' }),
        V(['./.....', '#|.....', '../...A', '#|.....', '.q/..g.', 'A/.....'], { x: 7, y: 0, dir: 'e' }),
      ],
    },
  ],
  3: [
    {
      nome: 'A ÚLTIMA LUZ',
      variantes: [
        V(['./.\\.#..', '...\\\\...', '......g.', 'g.......', '.\\....-.', '...AA..#'], { x: 8, y: 4, dir: 'e' }, { x: -1, y: 1, dir: 'd' }),
        V(['...../gA', '..--.\\./', 'f#......', '.#......', '......\\.', '.....A..'], { x: 8, y: 4, dir: 'e' }, { x: -1, y: 1, dir: 'd' }),
        V(['A\\......', './.....f', '.#./.-\\.', '........', '.#.\\..g.', '......A.'], { x: 8, y: 4, dir: 'e' }, { x: -1, y: 1, dir: 'd' }),
        V(['A.\\A....', '..f....#', '../g..\\.', '..\\.../.', '...\\....', '.#......'], { x: 8, y: 4, dir: 'e' }, { x: -1, y: 1, dir: 'd' }),
      ],
    },
    {
      nome: 'O SOL E A LUA',
      variantes: [
        V(['....\\...', '...|...#', 'A..p|...', '..//..#.', 'A./.....', '.f..A...'], { x: 3, y: -1, dir: 'b' }, { x: -1, y: 0, dir: 'd' }),
        V(['..\\.....', '..\\...g.', '...\\--.A', '....A#..', '.#......', 'A...q./.'], { x: 3, y: -1, dir: 'b' }, { x: -1, y: 0, dir: 'd' }),
        V(['.....\\#.', 'A....pA.', '........', '...|f.\\\\', '........', '...A#\\./'], { x: 3, y: -1, dir: 'b' }, { x: -1, y: 0, dir: 'd' }),
        V(['..-....A', '...\\..\\.', '.g......', 'Ap-.../.', '..#.....', 'A/.....#'], { x: 3, y: -1, dir: 'b' }, { x: -1, y: 0, dir: 'd' }),
      ],
    },
  ],
};

/** Quantos giros sobram além do mínimo (o sol não espera). */
export const FOLGA: Record<number, number> = { 1: 5, 2: 3, 3: 3 };
/** O mínimo de toques mais alto que uma fase pode pedir (nível 1: começo da história). */
export const TETO_MINIMO: Record<number, number> = { 1: 10 };

/** Aleatório com semente (a mesma semente dá a mesma fase: dá para testar). */
export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const giraveisDe = (grade: string[]) => {
  const r: [number, number][] = [];
  grade.forEach((l, y) => [...l].forEach((c, x) => ehGiravel(c) && r.push([x, y])));
  return r;
};
const comEstados = (grade: string[], gs: [number, number][], st: number[]) => {
  const linhas = grade.map((l) => [...l]);
  gs.forEach(([x, y], k) => (linhas[y]![x] = GIRO[st[k]!]!));
  return linhas.map((l) => l.join(''));
};

/** Todas as soluções (o estado de cada espelho que gira, na ordem de giraveisDe). */
export function solucoes(v: Variante): number[][] {
  const gs = giraveisDe(v.grade);
  const out: number[][] = [];
  for (let m = 0; m < 4 ** gs.length; m++) {
    const st: number[] = [];
    let r = m;
    for (let k = 0; k < gs.length; k++) {
      st.push(r % 4);
      r = Math.floor(r / 4);
    }
    if (resolvido(comEstados(v.grade, gs, st), v.fontes)) out.push(st);
  }
  return out;
}

/** Quantos toques, no mínimo, levam desta grade a uma solução (cada toque gira 1/8 para a frente). */
export function minimoDe(grade: string[], sols: number[][]): number {
  const gs = giraveisDe(grade);
  const ini = gs.map(([x, y]) => GIRO.indexOf(grade[y]![x]! as (typeof GIRO)[number]));
  return Math.min(...sols.map((s) => s.reduce((a, v, k) => a + ((v - ini[k]! + 4) % 4), 0)));
}

/**
 * Quantos giros ainda faltam, no mínimo, contando que DESFAZER volta a uma grade de antes sem gastar
 * giro: o menor mínimo entre a grade de agora e as do histórico. Se for maior que os giros que
 * sobram, a fase não tem mais jeito (a tela mostra a derrota na hora, em vez de deixar girar à toa).
 */
export function faltaNoMinimo(grades: string[][], sols: number[][]): number {
  return Math.min(...grades.map((g) => minimoDe(g, sols)));
}

export interface Montada {
  nome: string;
  grade: string[];
  fontes: Fonte[];
  minimo: number;
  limite: number;
  /** as soluções (o estado de cada espelho que gira, na ordem de giraveisDe) */
  sols: number[][];
}

/** Monta a fase `idx` do nível: sorteia a variante e vira os espelhos ao acaso (longe da solução). */
/** `anterior`: o mínimo da fase de antes que o jogador jogou de verdade (a fase seguinte nunca é mais curta). */
export function montarFase(nivel: number, idx: number, semente: number, anterior?: number): Montada {
  const def = (FASES[nivel] ?? FASES[1]!)[idx]!;
  const rnd = sorteio(semente * 31 + idx);
  const v = def.variantes[Math.floor(rnd() * def.variantes.length)]!;
  const sols = solucoes(v);
  const gs = giraveisDe(v.grade);
  let grade = v.grade;
  let minimo = 0;
  // nível 1 (a forja) é o começo da história: no máximo ~10 toques de mínimo (giros <= 15).
  const teto = TETO_MINIMO[nivel] ?? Infinity;
  let reserva: { grade: string[]; minimo: number } | null = null;
  // a fase seguinte nunca é mais curta que a anterior (até o teto)
  const piso = idx > 0 ? Math.min(teto, Math.max(6, anterior ?? montarFase(nivel, idx - 1, semente).minimo)) : 0;
  for (let t = 0; t < 400; t++) {
    grade = comEstados(v.grade, gs, gs.map(() => Math.floor(rnd() * 4)));
    minimo = minimoDe(grade, sols);
    if (minimo >= Math.max(3, gs.length, piso) && !resolvido(grade, v.fontes)) {
      if (minimo <= teto) {
        reserva = null;
        break;
      }
      if (!reserva || minimo < reserva.minimo) reserva = { grade, minimo };
    }
  }
  if (reserva) ({ grade, minimo } = reserva);
  return { nome: def.nome, grade, fontes: v.fontes, minimo, limite: minimo + (FOLGA[nivel] ?? 3), sols };
}

/** Todas as combinações dos espelhos que giram (para os testes: há solução? quantos toques?). */
export function resolver(f: { grade: string[]; fontes: Fonte[] }): { solucoes: number; minimo: number; combinacoes: number } {
  const giraveis: [number, number][] = [];
  f.grade.forEach((l, y) => [...l].forEach((c, x) => ehGiravel(c) && giraveis.push([x, y])));
  const n = GIRO.length;
  const total = n ** giraveis.length;
  let solucoes = 0;
  let minimo = Infinity;
  const linhas = f.grade.map((l) => [...l]);
  const ini = giraveis.map(([x, y]) => GIRO.indexOf(f.grade[y]![x]! as (typeof GIRO)[number]));
  for (let m = 0; m < total; m++) {
    let r = m;
    let toques = 0;
    giraveis.forEach(([x, y], k) => {
      const d = r % n;
      r = Math.floor(r / n);
      linhas[y]![x] = GIRO[(ini[k]! + d) % n]!;
      toques += d;
    });
    if (resolvido(linhas.map((l) => l.join('')), f.fontes)) {
      solucoes++;
      minimo = Math.min(minimo, toques);
    }
  }
  return { solucoes, minimo, combinacoes: total };
}
