/**
 * A LUNETA (Capítulo 1 do Helios, observatório; refeito em 03/12/2026). Antes era "ache o desenho
 * entre 4 quadradinhos". Agora o céu é grande e você olha por uma lente: move a luneta, para em
 * cima de um grupo de estrelas e segura o foco. Se for a constelação do mapa, as linhas aparecem;
 * se for uma parecida (falsa), o foco quebra e a noite anda. Nuvens passam e escondem estrelas.
 * No fim, as três estrelas alinhadas sobre o Coliseu (a profecia).
 * Coordenadas do céu: 0..LARGURA × 0..ALTURA (y para baixo; o horizonte fica embaixo).
 */

export type Ponto = [number, number];

export const LARGURA = 320;
export const ALTURA = 170;
/** o raio da lente (em unidades do céu) */
export const LENTE = 30;
/** quanto o centro do grupo pode estar longe do centro da lente para focar */
export const FOCO_RAIO = 9;
export const FOCO_DURA = 1.1;
export const VEL = 75; // unidades por segundo (teclado)
export const NOITE = 150; // segundos até amanhecer
export const MULTA_FALSA = 10; // segundos que a noite anda quando você foca uma falsa

export interface Grupo {
  id: string;
  nome: string;
  /** o centro do grupo no céu */
  x: number;
  y: number;
  /** as estrelas, de 0 a 1, multiplicadas por TAM em volta do centro */
  forma: Ponto[];
  /** se é uma das constelações do mapa (e qual), ou uma falsa */
  alvo: number | null;
}

export const TAM = 24;

const COROA: Ponto[] = [[0, 0.6], [0.25, 0.2], [0.5, 0.5], [0.75, 0.2], [1, 0.6]];
const COROA_FALSA: Ponto[] = [[0, 0.6], [0.25, 0.2], [0.5, 0.15], [0.75, 0.2], [1, 0.6]];
const CISNE: Ponto[] = [[0.5, 0], [0.5, 0.45], [0.5, 1], [0.05, 0.4], [0.95, 0.4]];
const CISNE_FALSO: Ponto[] = [[0.5, 0], [0.5, 0.45], [0.5, 1], [0.05, 0.7], [0.95, 0.7]];
const LIRA: Ponto[] = [[0.5, 0], [0.25, 0.4], [0.75, 0.4], [0.3, 0.95], [0.7, 0.95]];
const LIRA_FALSA: Ponto[] = [[0.5, 0], [0.25, 0.4], [0.75, 0.4], [0.3, 0.95], [0.7, 0.95], [0.5, 0.65]];
const ALINHADAS: Ponto[] = [[0.5, 0], [0.5, 0.45], [0.5, 0.9]];
const TORTAS: Ponto[] = [[0.2, 0], [0.5, 0.45], [0.8, 0.9]];

/** As linhas de cada constelação do mapa (pares de índices). */
export const LINHAS: Record<string, [number, number][]> = {
  coroa: [[0, 1], [1, 2], [2, 3], [3, 4]],
  cisne: [[0, 1], [1, 2], [3, 1], [1, 4]],
  lira: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4]],
  alinhadas: [[0, 1], [1, 2]],
};

export const GRUPOS: Grupo[] = [
  { id: 'coroa', nome: 'A COROA', x: 62, y: 48, forma: COROA, alvo: 0 },
  { id: 'coroa-falsa', nome: 'A COROA?', x: 132, y: 34, forma: COROA_FALSA, alvo: null },
  { id: 'cisne', nome: 'O CISNE', x: 212, y: 34, forma: CISNE, alvo: 1 },
  { id: 'cisne-falso', nome: 'O CISNE?', x: 168, y: 98, forma: CISNE_FALSO, alvo: null },
  { id: 'lira', nome: 'A LIRA', x: 96, y: 112, forma: LIRA, alvo: 2 },
  { id: 'lira-falsa', nome: 'A LIRA?', x: 286, y: 64, forma: LIRA_FALSA, alvo: null },
  { id: 'alinhadas', nome: 'O ALINHAMENTO', x: 252, y: 126, forma: ALINHADAS, alvo: 3 },
  { id: 'tortas', nome: 'O ALINHAMENTO?', x: 30, y: 116, forma: TORTAS, alvo: null },
];
export const ALVOS = ['coroa', 'cisne', 'lira', 'alinhadas'];

/** As estrelas de um grupo no céu. */
export function estrelas(g: Grupo): Ponto[] {
  return g.forma.map(([x, y]) => [g.x + (x - 0.5) * TAM, g.y + (y - 0.5) * TAM]);
}

export interface Nuvem {
  x0: number;
  y: number;
  rx: number;
  ry: number;
  vel: number;
}
export const NUVENS: Nuvem[] = [
  { x0: 262, y: 44, rx: 26, ry: 11, vel: 5 },
  { x0: 190, y: 110, rx: 30, ry: 12, vel: 4 },
  { x0: 120, y: 70, rx: 22, ry: 9, vel: -3.5 },
];
const VOLTA = LARGURA + 80;
export function nuvemX(n: Nuvem, t: number) {
  return ((((n.x0 + n.vel * t + 40) % VOLTA) + VOLTA) % VOLTA) - 40;
}
/** Se o ponto está escondido por alguma nuvem agora. */
export function coberto(x: number, y: number, t: number) {
  return NUVENS.some((n) => {
    const dx = (x - nuvemX(n, t)) / n.rx;
    const dy = (y - n.y) / n.ry;
    return dx * dx + dy * dy < 1;
  });
}

export type Aviso = 'achou' | 'falsa' | 'nuvem';

export interface Jogo {
  t: number;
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

export function novoJogo(): Jogo {
  return { t: 0, cx: 160, cy: 80, foco: null, achados: 0, multa: 0, falsasVistas: [], ultimoAchado: 0, avisos: [], fim: null };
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
  for (const g of GRUPOS) {
    if (Math.hypot(g.x - j.cx, g.y - j.cy) > FOCO_RAIO) continue;
    if (estrelas(g).every(([x, y]) => Math.hypot(x - j.cx, y - j.cy) < LENTE - 2)) return g;
  }
  return null;
}

export function passo(j0: Jogo, ent: Entrada, dt: number): Jogo {
  if (j0.fim) return j0;
  const j: Jogo = { ...j0, t: j0.t + dt, avisos: j0.avisos.filter((a) => j0.t - a.t < 3) };
  const avisar = (tipo: Aviso, id: string) => (j.avisos = [...j.avisos, { tipo, t: j.t, id }]);

  const vx = ent.dx * VEL * dt + ent.ax;
  const vy = ent.dy * VEL * dt + ent.ay;
  j.cx = prender(j.cx + vx, LENTE * 0.6, LARGURA - LENTE * 0.6);
  j.cy = prender(j.cy + vy, LENTE * 0.6, ALTURA - LENTE * 0.6);
  const mexendo = Math.hypot(vx, vy) / Math.max(dt, 1e-3) > 12;

  const g = enquadrado(j);
  const pode = g && !mexendo && (g.alvo === null ? !j.falsasVistas.includes(g.id) : g.alvo === j.achados);
  if (!g || !pode) j.foco = null;
  else if (estrelas(g).some(([x, y]) => coberto(x, y, j.t))) {
    if (j.foco?.id === g.id && j.foco.prog > 0.2) avisar('nuvem', g.id);
    j.foco = null;
  } else {
    const prog = (j.foco?.id === g.id ? j.foco.prog : 0) + dt / FOCO_DURA;
    j.foco = { id: g.id, prog };
    if (prog >= 1) {
      j.foco = null;
      if (g.alvo === j.achados) {
        j.achados++;
        j.ultimoAchado = j.t;
        avisar('achou', g.id);
        if (j.achados >= ALVOS.length) {
          j.fim = 'achou';
          return j;
        }
      } else if (g.alvo === null) {
        j.multa += MULTA_FALSA;
        j.falsasVistas = [...j.falsasVistas, g.id];
        avisar('falsa', g.id);
      }
    }
  }
  if (resta(j) <= 0) j.fim = 'amanheceu';
  return j;
}

/** A direção (em graus, 0 = direita) do alvo da vez, para a dica da Lumen. */
export function direcaoDoAlvo(j: Jogo): number {
  const g = GRUPOS.find((x) => x.id === ALVOS[j.achados])!;
  return (Math.atan2(g.y - j.cy, g.x - j.cx) * 180) / Math.PI;
}
