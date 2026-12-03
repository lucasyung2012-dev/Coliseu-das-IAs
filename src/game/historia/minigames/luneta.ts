/**
 * A LUNETA (Capítulo 1 do Helios, observatório; refeito em 03/12/2026). O céu é grande e você olha
 * por uma lente: move a luneta, para em cima de um grupo de estrelas e segura o foco. Se for a
 * constelação do mapa, as linhas aparecem; se for uma parecida (falsa), o foco quebra e a noite anda
 * muito. Nuvens passam e escondem estrelas. No fim, as três estrelas alinhadas sobre o Coliseu.
 * (Round 2) Cada noite é outra: as quatro constelações caem em cantos sorteados do céu, e cada uma
 * vem com TRÊS parecidas bem do lado (uma estrela fora do lugar, sorteada). Para acertar, compare
 * com o mapa; chutar custa a noite.
 * Coordenadas do céu: 0..LARGURA × 0..ALTURA (y para baixo; o horizonte fica embaixo).
 */

export type Ponto = [number, number];

export const LARGURA = 320;
export const ALTURA = 170;
export const HORIZONTE = ALTURA - 14;
/** o raio da lente (em unidades do céu) */
export const LENTE = 30;
/** quanto o centro do grupo pode estar longe do centro da lente para focar */
export const FOCO_RAIO = 9;
export const FOCO_DURA = 1.1;
export const VEL = 75; // unidades por segundo (teclado)
export const NOITE = 105; // segundos até amanhecer
/** segundos que a noite anda quando você foca uma falsa: a primeira custa pouco, e cada outra custa mais */
export const MULTA_FALSA = 20;
export const multaDa = (vistas: number) => MULTA_FALSA + 10 * vistas;
export const TAM = 22;

export interface Grupo {
  id: string;
  nome: string;
  x: number;
  y: number;
  /** as estrelas, de 0 a 1, multiplicadas por TAM em volta do centro */
  forma: Ponto[];
  /** qual constelação do mapa é (ou de qual é a falsa) */
  de: number;
  falsa: boolean;
}

const COROA: Ponto[] = [[0, 0.6], [0.25, 0.2], [0.5, 0.5], [0.75, 0.2], [1, 0.6]];
const CISNE: Ponto[] = [[0.5, 0], [0.5, 0.45], [0.5, 1], [0.05, 0.4], [0.95, 0.4]];
const LIRA: Ponto[] = [[0.5, 0], [0.2, 0.4], [0.8, 0.4], [0.3, 0.95], [0.7, 0.95]];
const ALINHADAS: Ponto[] = [[0.5, 0], [0.5, 0.5], [0.5, 1]];
export const FORMAS = [COROA, CISNE, LIRA, ALINHADAS];
export const NOMES = ['A COROA', 'O CISNE', 'A LIRA', 'O ALINHAMENTO'];
export const IDS = ['coroa', 'cisne', 'lira', 'alinhadas'];
/** As linhas de cada constelação do mapa (pares de índices). */
export const LINHAS: [number, number][][] = [
  [[0, 1], [1, 2], [2, 3], [3, 4]],
  [[0, 1], [1, 2], [3, 1], [1, 4]],
  [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
  [[0, 1], [1, 2]],
];
export const ALVOS = 4;

export interface Nuvem {
  x0: number;
  y: number;
  rx: number;
  ry: number;
  vel: number;
  /** a nuvem só chega depois de achar esta quantidade de constelações (o céu vai fechando) */
  de: number;
}

export interface Ceu {
  grupos: Grupo[];
  nuvens: Nuvem[];
  /** o centro de cada canto (onde está cada constelação e suas parecidas) */
  cantos: Ponto[];
}

export function sorteio(semente: number) {
  let s = (Math.abs(Math.floor(semente)) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Quanto a estrela fora do lugar se mexe, por constelação: cada vez mais sutil (a última é a mais difícil). */
export const DESVIO: [number, number][] = [
  [0.34, 0.4],
  [0.29, 0.34],
  [0.25, 0.29],
  [0.21, 0.24],
];

/** Uma parecida: a mesma forma com uma estrela fora do lugar (visível, mas só comparando). */
function parecida(forma: Ponto[], qual: number, rnd: () => number, de: number): Ponto[] {
  const [d0, d1] = DESVIO[de]!;
  const alinhada = de === 3;
  for (let tent = 0; tent < 40; tent++) {
    // no alinhamento, a estrela sai para o lado (a linha entorta)
    const ang = alinhada ? (rnd() < 0.5 ? 0 : Math.PI) + (rnd() - 0.5) * 0.5 : rnd() * Math.PI * 2;
    const d = d0 + rnd() * (d1 - d0);
    const [x, y] = forma[qual]!;
    const nx = x + Math.cos(ang) * d;
    const ny = y + Math.sin(ang) * d;
    if (nx < -0.05 || nx > 1.05 || ny < -0.05 || ny > 1.05) continue;
    if (forma.some(([ox, oy], k) => k !== qual && Math.hypot(ox - nx, oy - ny) < 0.2)) continue;
    return forma.map((p, k) => (k === qual ? [nx, ny] : p));
  }
  return forma.map((p, k) => (k === qual ? [p[0], Math.min(1, p[1] + 0.3)] : p));
}

export function novoCeu(semente: number): Ceu {
  const rnd = sorteio(semente);
  // quatro cantos do céu: dois em cima, dois embaixo. O alinhamento fica num canto de baixo (sobre o Coliseu).
  const cima: Ponto[] = [[78, 36], [242, 36]];
  const baixo: Ponto[] = [[78, 120], [242, 120]];
  const b = rnd() < 0.5 ? 0 : 1;
  const cantoAlinhado = baixo[b]!;
  const outros = [...cima, baixo[1 - b]!];
  for (let k = outros.length - 1; k > 0; k--) {
    const i = Math.floor(rnd() * (k + 1));
    [outros[k], outros[i]] = [outros[i]!, outros[k]!];
  }
  const cantos: Ponto[] = [...outros.map(([x, y]) => [x + (rnd() - 0.5) * 24, y + (rnd() - 0.5) * 4] as Ponto), cantoAlinhado];
  const grupos: Grupo[] = [];
  cantos.forEach(([cx, cy], de) => {
    const vagas: Ponto[] = [[-24, -21], [24, -21], [-24, 21], [24, 21]];
    const real = Math.floor(rnd() * 4);
    const mexidas = [0, 1, 2, 3, 4].slice(0, FORMAS[de]!.length).sort(() => rnd() - 0.5);
    let f = 0;
    vagas.forEach(([dx, dy], k) => {
      const falsa = k !== real;
      grupos.push({
        id: `${IDS[de]}-${k}`,
        nome: NOMES[de]!,
        x: cx + dx + (rnd() - 0.5) * 3,
        y: cy + dy + (rnd() - 0.5) * 3,
        forma: falsa ? parecida(FORMAS[de]!, mexidas[f++ % mexidas.length]!, rnd, de) : FORMAS[de]!,
        de,
        falsa,
      });
    });
  });
  // o céu vai fechando: uma nuvem no começo, mais uma a cada constelação achada (a última passa sobre o Coliseu)
  const nuvens: Nuvem[] = Array.from({ length: 4 }, (_, k) => ({
    x0: rnd() * LARGURA,
    y: k === 3 ? cantoAlinhado[1] - 6 + rnd() * 12 : 30 + k * 40 + rnd() * 20,
    rx: 20 + rnd() * 10,
    ry: 8 + rnd() * 4,
    vel: (rnd() < 0.5 ? -1 : 1) * (3 + k * 0.8 + rnd() * 2),
    de: k,
  }));
  return { grupos, nuvens, cantos };
}

/** As estrelas de um grupo no céu. */
export function estrelas(g: Grupo): Ponto[] {
  return g.forma.map(([x, y]) => [g.x + (x - 0.5) * TAM, g.y + (y - 0.5) * TAM]);
}

const VOLTA = LARGURA + 80;
export function nuvemX(n: Nuvem, t: number) {
  return ((((n.x0 + n.vel * t + 40) % VOLTA) + VOLTA) % VOLTA) - 40;
}
/** Se o ponto está escondido por alguma nuvem agora. */
export function coberto(ceu: Ceu, x: number, y: number, t: number, achados = ALVOS) {
  return ceu.nuvens.some((n) => {
    if (n.de > achados) return false;
    const dx = (x - nuvemX(n, t)) / n.rx;
    const dy = (y - n.y) / n.ry;
    return dx * dx + dy * dy < 1;
  });
}

export type Aviso = 'achou' | 'falsa' | 'nuvem';

export interface Jogo {
  t: number;
  ceu: Ceu;
  cx: number;
  cy: number;
  foco: { id: string; prog: number } | null;
  achados: number;
  multa: number;
  /** as falsas já reveladas não focam de novo */
  falsasVistas: string[];
  /** quando achou o último (para a dica da Lumen) */
  ultimoAchado: number;
  avisos: { tipo: Aviso; t: number; id: string }[];
  fim: 'achou' | 'amanheceu' | null;
}

export function novoJogo(semente = Math.floor(Math.random() * 1e9)): Jogo {
  return { t: 0, ceu: novoCeu(semente), cx: 160, cy: 80, foco: null, achados: 0, multa: 0, falsasVistas: [], ultimoAchado: 0, avisos: [], fim: null };
}

/** Quanto falta da noite (0..1). */
export const resta = (j: Jogo) => Math.max(0, 1 - (j.t + j.multa) / NOITE);

export interface Entrada {
  /** direção do teclado/joystick (-1..1) */
  dx: number;
  dy: number;
  /** o quanto o dedo arrastou o céu neste quadro (unidades do céu) */
  ax: number;
  ay: number;
}

const prender = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** O grupo que a lente está enquadrando agora (todas as estrelas dentro, centro perto). */
export function enquadrado(j: Jogo): Grupo | null {
  for (const g of j.ceu.grupos) {
    if (Math.hypot(g.x - j.cx, g.y - j.cy) > FOCO_RAIO) continue;
    if (estrelas(g).every(([x, y]) => Math.hypot(x - j.cx, y - j.cy) < LENTE - 2)) return g;
  }
  return null;
}

/** O grupo certo da vez (o que o mapa mostra agora). */
export const alvoDaVez = (j: Jogo) => j.ceu.grupos.find((g) => g.de === j.achados && !g.falsa)!;

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 3) };
  const avisar = (tipo: Aviso, id: string) => (j.avisos = [...j.avisos, { tipo, t: j.t, id }]);

  const vx = ent.dx * VEL * dt + ent.ax;
  const vy = ent.dy * VEL * dt + ent.ay;
  j.cx = prender(j.cx + vx, LENTE * 0.4, LARGURA - LENTE * 0.4);
  j.cy = prender(j.cy + vy, LENTE * 0.4, ALTURA - LENTE * 0.6);
  // conta o quanto a lente andou de verdade (empurrar contra a borda do céu não é mexer)
  const mexendo = Math.hypot(j.cx - j0.cx, j.cy - j0.cy) / Math.max(dt, 1e-3) > 12;

  const g = enquadrado(j);
  // só foca o que é da vez (a certa ou uma parecida dela) e ainda não foi revelado
  const pode = g && !mexendo && g.de === j.achados && !j.falsasVistas.includes(g.id);
  if (!g || !pode) j.foco = null;
  else if (estrelas(g).some(([x, y]) => coberto(j.ceu, x, y, j.t, j.achados))) {
    if (j.foco?.id === g.id && j.foco.prog > 0.2) avisar('nuvem', g.id);
    j.foco = null;
  } else {
    const prog = (j.foco?.id === g.id ? j.foco.prog : 0) + dt / FOCO_DURA;
    j.foco = { id: g.id, prog };
    if (prog >= 1) {
      j.foco = null;
      if (!g.falsa) {
        j.achados++;
        j.ultimoAchado = j.t;
        avisar('achou', g.id);
        if (j.achados >= ALVOS) {
          j.fim = 'achou';
          return j;
        }
      } else {
        j.multa += multaDa(j.falsasVistas.length);
        j.falsasVistas = [...j.falsasVistas, g.id];
        avisar('falsa', g.id);
      }
    }
  }
  if (resta(j) <= 0) j.fim = 'amanheceu';
  return j;
}

/** A direção (em graus, 0 = direita) do canto do céu da vez, para a dica da Lumen (ela não sabe qual dos quatro). */
export function direcaoDoAlvo(j: Jogo): number {
  const [x, y] = j.ceu.cantos[Math.min(j.achados, ALVOS - 1)]!;
  return (Math.atan2(y - j.cy, x - j.cx) * 180) / Math.PI;
}
/** Quão longe está o canto da vez. */
export function distanciaDoAlvo(j: Jogo): number {
  const [x, y] = j.ceu.cantos[Math.min(j.achados, ALVOS - 1)]!;
  return Math.hypot(x - j.cx, y - j.cy);
}
