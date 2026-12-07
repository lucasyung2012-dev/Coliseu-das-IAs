import * as THREE from 'three';
import { BRONZE, CREME, FERRO, LIVROS, MAD, MAD_CL, MAD_ESC, Modelo, PEDRA, anfora, brilho, ci, ciDeitado, cx, fogo, mesa, naParede, pernas, tom } from './pecas';

/** Lote 0: ferramentas, baldes, bancos, baus, balcoes, balancas, bustos, braseiros e afins. */

const MARMORE = '#e8e2d4';
const LIQ = '#4a8ac8';
const AGUA = '#6aaad8';
const COBRE = '#c8843a';
const OURO = '#f0c040';
type P = THREE.Group;

// ------------------------------------------------------------------ pecas auxiliares

/** Balde de aduelas com aros e alca; liquido opcional. */
const balde = (liq: string | null, cm = MAD, o: { x?: number; z?: number; esc?: number; rachado?: boolean; extra?: (g: P, y: number) => void } = {}): Modelo => (g) => {
  const e = o.esc ?? 1;
  const x = o.x ?? 0;
  const z = o.z ?? 0;
  ci(g, 0.2 * e, 0.16 * e, 0.32 * e, x, 0, z, cm, 'madeira', 12);
  ci(g, 0.205 * e, 0.205 * e, 0.03 * e, x, 0.26 * e, z, FERRO, 'metal', 12);
  ci(g, 0.165 * e, 0.165 * e, 0.03 * e, x, 0.05 * e, z, FERRO, 'metal', 12);
  if (liq) brilho(g, 0.36 * e, 0.02, 0.36 * e, x, 0.29 * e, z, liq);
  // alca em arco
  cx(g, 0.02, 0.2 * e, 0.02, x - 0.19 * e, 0.3 * e, z, FERRO);
  cx(g, 0.02, 0.2 * e, 0.02, x + 0.19 * e, 0.3 * e, z, FERRO);
  cx(g, 0.4 * e, 0.02, 0.02, x, 0.5 * e, z, FERRO);
  if (o.rachado) cx(g, 0.03, 0.26, 0.02, x + 0.05, 0.04, z + 0.2, '#1a1008');
  o.extra?.(g, 0.3 * e);
};

/** Banco generico: tampo, pernas, encosto e almofada opcionais. */
const bancoV = (o: { larg?: number; fund?: number; alt?: number; tampo?: string; perna?: string; tex?: 'madeira' | 'pedra' | 'pano' | 'liso' | 'metal'; encosto?: boolean; almofada?: string; travessa?: boolean; bloco?: boolean; z?: number }): Modelo => (g) => {
  const L = o.larg ?? 0.9;
  const D = o.fund ?? 0.36;
  const H = o.alt ?? 0.4;
  const z = o.z ?? 0;
  const tx = o.tex ?? 'madeira';
  const tp = o.tampo ?? MAD;
  const pc = o.perna ?? MAD_ESC;
  if (o.bloco) {
    cx(g, L - 0.1, H - 0.08, D - 0.06, 0, 0, z, pc, tx);
    cx(g, L, 0.09, D, 0, H - 0.09, z, tp, tx);
  } else {
    pernas(g, L - 0.06, D - 0.04, H, pc, 0.07);
    cx(g, L, 0.07, D, 0, H, z, tp, tx);
    if (o.travessa) cx(g, L - 0.14, 0.04, 0.04, 0, 0.14, z, pc, 'madeira');
  }
  if (o.almofada) cx(g, L - 0.1, 0.06, D - 0.08, 0, H + 0.07, z, o.almofada, 'pano');
  if (o.encosto) {
    cx(g, 0.06, 0.4, 0.05, -L / 2 + 0.05, H + 0.07, z - D / 2 + 0.04, pc, 'madeira');
    cx(g, 0.06, 0.4, 0.05, L / 2 - 0.05, H + 0.07, z - D / 2 + 0.04, pc, 'madeira');
    cx(g, L - 0.04, 0.16, 0.05, 0, H + 0.3, z - D / 2 + 0.04, tp, tx);
  }
};

/** Bau com tampa abaulada, cintas e fecho. */
const bauV = (corpo: string, tampa: string, cinta: string, fecho = BRONZE, extra?: (g: P) => void): Modelo => (g) => {
  cx(g, 0.84, 0.4, 0.56, 0, 0.04, 0.02, corpo, 'madeira');
  cx(g, 0.86, 0.1, 0.58, 0, 0.44, 0.02, tampa, 'madeira');
  cx(g, 0.78, 0.07, 0.5, 0, 0.54, 0.02, tom(tampa, 1.1).getStyle(), 'madeira');
  for (const x of [-0.3, 0.3]) cx(g, 0.07, 0.6, 0.6, x, 0.0, 0.02, cinta, 'metal');
  cx(g, 0.12, 0.14, 0.03, 0, 0.34, 0.32, fecho, 'metal');
  cx(g, 0.04, 0.05, 0.03, 0, 0.33, 0.34, FERRO);
  for (const x of [-0.4, 0.4]) cx(g, 0.07, 0.05, 0.5, x, 0, 0.02, MAD_ESC);
  extra?.(g);
};

/** Barril deitado nao; em pe, com bojo (3 anéis), tampa e tonel. */
const barrilV = (g: P, x: number, z: number, h: number, r: number, cm = '#8a5a30', aro = FERRO) => {
  ci(g, r * 0.92, r * 0.88, h * 0.3, x, 0, z, cm, 'madeira', 12);
  ci(g, r, r * 0.92, h * 0.4, x, h * 0.3, z, cm, 'madeira', 12);
  ci(g, r * 0.88, r, h * 0.3, x, h * 0.7, z, cm, 'madeira', 12);
  for (const [y, k] of [[0.05, 0.9], [h * 0.32, 1.0], [h * 0.62, 1.0], [h - 0.1, 0.9]] as const) ci(g, r * k + 0.01, r * k + 0.01, 0.04, x, y, z, aro, 'metal', 12);
  ci(g, r * 0.8, r * 0.8, 0.02, x, h, z, tom(cm, 1.15).getStyle(), 'madeira', 12);
};

/** Balcao: corpo, tampo, rodape e paineis. */
const balcaoV = (corpo: string, tampo: string, itens?: (g: P, s: () => number, y: number) => void, larg = 1.0, tex: 'madeira' | 'pedra' = 'madeira'): Modelo => (g, s) => {
  const H = 0.62;
  cx(g, larg, H, 0.6, 0, 0.04, 0, corpo, tex);
  cx(g, larg, 0.04, 0.64, 0, 0, 0, MAD_ESC);
  for (const x of [-0.3, 0, 0.3]) cx(g, 0.26, 0.4, 0.02, x, 0.14, 0.31, tom(corpo, 0.75).getStyle(), tex);
  cx(g, larg + 0.04, 0.07, 0.68, 0, H + 0.04, 0, tampo, tex === 'pedra' ? 'pedra' : 'madeira');
  itens?.(g, s, H + 0.11);
};

const caneca = (g: P, x: number, y: number, z: number, c = '#b8862a') => {
  ci(g, 0.045, 0.04, 0.09, x, y, z, c, 'metal', 8);
  cx(g, 0.03, 0.06, 0.02, x + 0.055, y + 0.015, z, c);
};

/** Bacia sobre pedestal. */
const baciaV = (pe: string, borda: string, liq: string | null, ped = 0.5, extra?: (g: P) => void): Modelo => (g) => {
  ci(g, 0.1, 0.16, ped, 0, 0, 0, pe, 'pedra', 12);
  ci(g, 0.14, 0.14, 0.05, 0, ped - 0.03, 0, pe, 'pedra', 12);
  ci(g, 0.36, 0.2, 0.16, 0, ped, 0, borda, 'pedra', 14);
  ci(g, 0.31, 0.31, 0.02, 0, ped + 0.17, 0, tom(borda, 1.1).getStyle(), 'liso', 14);
  if (liq) ci(g, 0.31, 0.31, 0.015, 0, ped + 0.13, 0, liq, 'liso', 14);
  extra?.(g);
};

/** Balanca de dois pratos. */
const balancaV = (alt: number, mc: string, pc: string, base: string, carga?: (g: P, ladoEsq: number, ladoDir: number, y: number) => void, larg = 0.56): Modelo => (g) => {
  ci(g, 0.2, 0.26, 0.05, 0, 0, 0, base, 'pedra', 10);
  ci(g, 0.035, 0.05, alt, 0, 0.05, 0, mc, 'metal', 8);
  const yb = alt + 0.05;
  cx(g, larg * 2, 0.035, 0.04, 0, yb, 0, mc, 'metal');
  cx(g, 0.07, 0.08, 0.05, 0, yb + 0.03, 0, BRONZE, 'metal');
  for (const sx of [-1, 1]) {
    const x = sx * larg;
    const yp = yb - alt * 0.55;
    cx(g, 0.012, yb - yp, 0.012, x - 0.07, yp, 0, mc);
    cx(g, 0.012, yb - yp, 0.012, x + 0.07, yp, 0, mc);
    ci(g, 0.12, 0.05, 0.04, x, yp - 0.03, 0, pc, 'metal', 12);
    carga?.(g, sx < 0 ? 1 : 0, sx > 0 ? 1 : 0, yp + 0.01);
  }
  cx(g, 0.02, 0.1, 0.02, 0, yb + 0.1, 0, mc);
};

/** Bancada de trabalho com gaveta, tampo grosso e coisas em cima. */
const bancadaV = (itens: (g: P, s: () => number, y: number) => void, cm = MAD, larg = 1.0): Modelo => (g, s) => {
  const H = 0.66;
  pernas(g, larg - 0.08, 0.58, H, MAD_ESC, 0.09);
  cx(g, larg - 0.1, 0.1, 0.5, 0, H - 0.14, 0, MAD_ESC, 'madeira');
  cx(g, 0.3, 0.07, 0.02, 0.2, H - 0.12, 0.26, MAD_CL, 'madeira');
  cx(g, 0.04, 0.03, 0.02, 0.2, H - 0.1, 0.275, BRONZE);
  cx(g, larg, 0.09, 0.66, 0, H, 0, cm, 'madeira');
  cx(g, larg - 0.1, 0.04, 0.04, 0, 0.12, 0.24, MAD_ESC, 'madeira');
  itens(g, s, H + 0.09);
};

/** Busto sobre pedestal. */
const busto = (g: P, x: number, z: number, h: number, pedra: string, louro = false) => {
  cx(g, 0.26, h, 0.26, x, 0, z, '#a8a094', 'pedra');
  cx(g, 0.3, 0.04, 0.3, x, h, z, '#b8b0a4', 'pedra');
  cx(g, 0.2, 0.14, 0.12, x, h + 0.04, z, pedra, 'pedra');
  ci(g, 0.05, 0.06, 0.06, x, h + 0.17, z, pedra, 'pedra', 8);
  cx(g, 0.12, 0.14, 0.12, x, h + 0.22, z, pedra, 'pedra');
  cx(g, 0.02, 0.02, 0.02, x - 0.03, h + 0.29, z + 0.065, '#3a3430');
  cx(g, 0.02, 0.02, 0.02, x + 0.03, h + 0.29, z + 0.065, '#3a3430');
  cx(g, 0.03, 0.04, 0.03, x, h + 0.25, z + 0.07, tom(pedra, 0.85).getStyle());
  cx(g, 0.14, 0.04, 0.13, x, h + 0.35, z, louro ? '#4a8a3a' : tom(pedra, 0.8).getStyle());
};

/** Braseiro. */
const braseiroV = (pe: 'tripe' | 'pedras'): Modelo => (g, s) => {
  if (pe === 'tripe') {
    for (const [sx, sz] of [[-1, -1], [1, -1], [0, 1]] as const) cx(g, 0.05, 0.7, 0.05, sx * 0.2, 0, sz * 0.18, FERRO, 'metal');
    ci(g, 0.34, 0.12, 0.2, 0, 0.62, 0, FERRO, 'metal', 12);
    ci(g, 0.3, 0.3, 0.03, 0, 0.79, 0, '#e05a1a', 'liso', 12);
    fogo(g, 0, 0.82, 0, 1.6);
    for (const sx of [-1, 1]) cx(g, 0.04, 0.06, 0.04, sx * 0.22, 0.84, 0.1 * s(), '#f0a030');
    cx(g, 0.4, 0.03, 0.03, 0, 0.5, 0, FERRO);
  } else {
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      cx(g, 0.16 + s() * 0.05, 0.14 + s() * 0.06, 0.14, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, k % 2 ? '#6a6a70' : '#5a5a5e', 'pedra');
    }
    cx(g, 0.5, 0.06, 0.5, 0, 0.02, 0, '#3a2a24');
    for (let k = 0; k < 4; k++) brilho(g, 0.1, 0.06 + s() * 0.04, 0.1, (s() - 0.5) * 0.3, 0.08, (s() - 0.5) * 0.3, k % 2 ? '#e05a1a' : '#ff9a30');
    fogo(g, 0, 0.1, 0, 1.2);
  }
};

/** Altar de pedra com degraus, topo e chama. */
const altarV = (c: string, topo: (g: P) => void, chama = true): Modelo => (g) => {
  cx(g, 0.9, 0.1, 0.8, 0, 0, 0, tom(c, 0.9).getStyle(), 'pedra');
  cx(g, 0.76, 0.1, 0.66, 0, 0.1, 0, c, 'pedra');
  cx(g, 0.6, 0.4, 0.5, 0, 0.2, 0, c, 'pedra');
  cx(g, 0.72, 0.07, 0.6, 0, 0.6, 0, tom(c, 1.1).getStyle(), 'pedra');
  for (const sx of [-1, 1]) cx(g, 0.06, 0.1, 0.5, sx * 0.34, 0.67, 0, c, 'pedra');
  cx(g, 0.24, 0.12, 0.02, 0, 0.32, 0.26, tom(c, 0.7).getStyle(), 'pedra');
  if (chama) fogo(g, 0, 0.69, 0, 1.2);
  topo(g);
};

/** Grupo de anforas em fileira. */
const anforasV = (c: string, n: number, h: number, pontuda: boolean, enchimento?: (g: P, x: number, z: number, h: number) => void): Modelo => (g, s) => {
  for (let k = 0; k < n; k++) {
    const x = n === 1 ? 0 : -0.3 + (k * 0.6) / (n - 1);
    const z = k % 2 ? 0.14 : -0.12;
    const hh = h * (0.9 + s() * 0.2);
    if (pontuda) {
      ci(g, 0.17, 0.02, hh * 0.45, x, 0, z, c, 'liso', 10);
      ci(g, 0.06, 0.17, hh * 0.3, x, hh * 0.45, z, c, 'liso', 10);
      ci(g, 0.05, 0.06, hh * 0.22, x, hh * 0.75, z, c, 'liso', 8);
      ci(g, 0.07, 0.07, 0.03, x, hh * 0.95, z, tom(c, 0.8).getStyle(), 'liso', 8);
      cx(g, 0.28, 0.025, 0.025, x, hh * 0.75, z, tom(c, 0.8).getStyle());
    } else {
      anfora(g, x, z, hh, c);
    }
    enchimento?.(g, x, z, hh);
  }
};

/** Pano pendurado na parede: moldura e fundo. */
const quadro = (g: P, w: number, h: number, y: number, fundo: string, moldura = MAD_ESC, x = 0) => {
  cx(g, w + 0.08, h + 0.08, 0.04, x, y - 0.04, naParede, moldura, 'madeira');
  cx(g, w, h, 0.02, x, y, naParede + 0.03, fundo, 'pano');
};

/** Estante de rolos em casinhas. */
const nichos = (g: P, cols: number, rows: number, w: number, h: number, y0: number, z: number, cm: string, s: () => number, cheio = 0.8) => {
  cx(g, w, h, 0.04, 0, y0, z - 0.17, tom(cm, 0.6).getStyle(), 'madeira');
  cx(g, 0.05, h, 0.36, -w / 2 + 0.025, y0, z, cm, 'madeira');
  cx(g, 0.05, h, 0.36, w / 2 - 0.025, y0, z, cm, 'madeira');
  for (let r = 0; r <= rows; r++) cx(g, w, 0.04, 0.36, 0, y0 + (r * (h - 0.04)) / rows, z, cm, 'madeira');
  const cw = (w - 0.1) / cols;
  const ch = (h - 0.04) / rows;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (s() < cheio) ciDeitado(g, 0.045, cw * 0.8, -w / 2 + 0.05 + cw * (c + 0.5), y0 + 0.04 + r * ch + 0.01, z + 0.02, s() < 0.5 ? CREME : '#e0d0a8');
};

// ------------------------------------------------------------------ os modelos
export const MODELOS_LOTE_0: Record<string, Modelo> = {
  // ---- abacos e escrita
  abaco: (g, s) => {
    cx(g, 0.62, 0.05, 0.34, 0, 0, 0, MAD_ESC, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.05, 0.5, 0.05, sx * 0.29, 0.05, -0.1, MAD, 'madeira');
    cx(g, 0.62, 0.05, 0.05, 0, 0.5, -0.1, MAD, 'madeira');
    for (let r = 0; r < 4; r++) {
      const y = 0.14 + r * 0.09;
      cx(g, 0.54, 0.015, 0.015, 0, y, -0.1, BRONZE, 'metal');
      let x = -0.24;
      for (let k = 0; k < 5; k++) {
        ci(g, 0.035, 0.035, 0.05, x + (s() < 0.5 ? 0 : 0.2) + k * 0.045, y - 0.025, -0.1, LIVROS[k % 7]!, 'liso', 8);
      }
    }
  },
  'abaco-escola': (g, s) => {
    pernas(g, 0.9, 0.5, 0.36, MAD_ESC, 0.07);
    cx(g, 0.96, 0.06, 0.55, 0, 0.36, 0, MAD, 'madeira');
    cx(g, 0.92, 0.5, 0.05, 0, 0.42, -0.15, MAD_CL, 'madeira');
    cx(g, 0.8, 0.4, 0.03, 0, 0.47, -0.13, '#d8b860', 'madeira');
    for (let r = 0; r < 6; r++) {
      const y = 0.52 + r * 0.06;
      cx(g, 0.78, 0.012, 0.012, 0, y + 0.02, -0.12, FERRO, 'metal');
      const cut = 0.1 + s() * 0.6;
      for (let k = 0; k < 8; k++) cx(g, 0.05, 0.04, 0.04, -0.38 + (k < 4 ? k * 0.055 : cut + k * 0.04 - 0.1), y, -0.12, ['#c84a3a', '#3a6a9a'][r % 2]!, 'liso');
    }
    cx(g, 0.2, 0.01, 0.14, 0.3, 0.42, 0.12, '#f0e8d0');
  },
  afresco: (g) => {
    quadro(g, 0.8, 0.5, 1.2, '#c8603a', MAD_ESC);
    cx(g, 0.76, 0.12, 0.02, 0, 1.2, naParede + 0.04, '#3a6a9a');
    cx(g, 0.22, 0.26, 0.02, -0.2, 1.3, naParede + 0.05, '#e8d0a8');
    cx(g, 0.18, 0.3, 0.02, 0.15, 1.3, naParede + 0.05, '#e8e2d4');
    cx(g, 0.1, 0.1, 0.02, 0.15, 1.62, naParede + 0.05, '#e8d0a8');
    cx(g, 0.3, 0.04, 0.02, 0, 1.2, naParede + 0.05, '#4a8a3a');
    cx(g, 0.84, 0.04, 0.06, 0, 1.76, naParede, '#d8b840');
  },
  'agulhas-almofada': (g, s) => {
    cx(g, 0.4, 0.3, 0.3, 0, 0, 0, MAD, 'madeira');
    cx(g, 0.42, 0.03, 0.32, 0, 0.3, 0, MAD_CL, 'madeira');
    cx(g, 0.3, 0.07, 0.22, 0, 0.33, 0, '#c8a060', 'pano');
    cx(g, 0.2, 0.05, 0.14, 0, 0.4, 0, '#c84a3a', 'pano');
    for (let k = 0; k < 6; k++) {
      cx(g, 0.01, 0.12 + s() * 0.05, 0.01, -0.08 + k * 0.03, 0.44, -0.04 + (s() - 0.5) * 0.06, '#d8d8e0', 'metal');
      cx(g, 0.02, 0.02, 0.02, -0.08 + k * 0.03, 0.55 + s() * 0.04, -0.04, LIVROS[k]!);
    }
    ci(g, 0.05, 0.05, 0.03, -0.3, 0.33, 0.1, '#e8d8b0', 'liso', 8);
  },
  'anotacoes-brutus': mesa((g, s, y) => {
    cx(g, 0.34, 0.02, 0.26, -0.18, y, -0.1, '#e8dcc0', 'pano');
    cx(g, 0.3, 0.02, 0.22, -0.16, y + 0.02, -0.06, '#f0e8d0', 'pano');
    for (let k = 0; k < 4; k++) cx(g, 0.2, 0.008, 0.012, -0.2, y + 0.045, -0.1 + k * 0.04, '#3a3a4a');
    ciDeitado(g, 0.04, 0.3, 0.2, y, 0.12, CREME);
    ciDeitado(g, 0.04, 0.28, 0.2, y + 0.08, 0.14, '#e0d0a8');
    ci(g, 0.04, 0.05, 0.08, 0.34, y, -0.2, '#2a2a3a');
    cx(g, 0.01, 0.14, 0.01, 0.34, y + 0.08, -0.2, '#e8e0d0');
    cx(g, 0.1, 0.05, 0.08, -0.38, y, 0.18, LIVROS[Math.floor(s() * 7)]!, 'pano');
  }),
  // ---- alambiques
  alambique: (g) => {
    cx(g, 0.5, 0.3, 0.46, -0.1, 0, 0, '#7a6a5a', 'pedra');
    fogo(g, -0.1, 0.3, 0.2, 1.0);
    ci(g, 0.2, 0.26, 0.3, -0.1, 0.3, 0, COBRE, 'metal', 14);
    ci(g, 0.1, 0.2, 0.14, -0.1, 0.6, 0, COBRE, 'metal', 14);
    ci(g, 0.05, 0.1, 0.12, -0.1, 0.72, 0, COBRE, 'metal', 10);
    cx(g, 0.34, 0.05, 0.05, 0.08, 0.8, 0, COBRE, 'metal');
    ci(g, 0.045, 0.045, 0.5, 0.26, 0.28, 0, COBRE, 'metal', 8);
    ci(g, 0.1, 0.1, 0.2, 0.3, 0, 0.2, '#c8dce0', 'liso', 10);
    brilho(g, 0.15, 0.08, 0.15, 0.3, 0.06, 0.2, '#e8c870');
    cx(g, 0.03, 0.2, 0.03, 0.26, 0.2, 0.14, COBRE);
  },
  'alambique-flavia': (g) => {
    cx(g, 0.3, 0.12, 0.3, -0.18, 0, 0.05, '#6a5a4a', 'pedra');
    fogo(g, -0.18, 0.12, 0.2, 0.7);
    ci(g, 0.14, 0.2, 0.2, -0.18, 0.12, 0.05, '#b8743a', 'metal', 12);
    ci(g, 0.06, 0.14, 0.12, -0.18, 0.32, 0.05, COBRE, 'metal', 10);
    cx(g, 0.4, 0.04, 0.04, 0.02, 0.5, 0.05, COBRE, 'metal');
    ci(g, 0.035, 0.035, 0.36, 0.22, 0.14, 0.05, COBRE, 'metal', 8);
    for (let k = 0; k < 3; k++) ci(g, 0.06, 0.05, 0.12 + k * 0.03, 0.26 + k * 0.12 - 0.12, 0, 0.3, k % 2 ? '#c8dce0' : '#a8d0b8', 'liso', 8);
    cx(g, 0.5, 0.03, 0.14, 0.12, 0.2, 0.3, MAD_ESC, 'madeira');
    for (let k = 0; k < 3; k++) ci(g, 0.05, 0.05, 0.14, -0.1 + k * 0.15, 0.23, 0.3, ['#a8d0b8', '#d0a8c8', '#e8d078'][k]!, 'liso', 8);
  },
  aljavas: (g, s) => {
    cx(g, 0.84, 0.08, 0.04, 0, 1.3, naParede, MAD_ESC, 'madeira');
    for (let k = 0; k < 3; k++) {
      const x = -0.28 + k * 0.28;
      ci(g, 0.07, 0.06, 0.55, x, 0.78, naParede + 0.08, '#7a4a2a', 'palha', 8);
      ci(g, 0.075, 0.075, 0.04, x, 1.28, naParede + 0.08, '#4a2a14', 'madeira', 8);
      cx(g, 0.02, 0.3, 0.02, x, 1.3, naParede + 0.08, '#d8c8a0');
      for (let f = 0; f < 3; f++) cx(g, 0.03, 0.06, 0.02, x - 0.02 + f * 0.02, 1.5 + s() * 0.1, naParede + 0.08, ['#c84a3a', '#e8e0d0', '#3a6a9a'][f]!);
      cx(g, 0.02, 0.4, 0.02, x, 0.5, naParede + 0.08, '#a88a5a');
    }
  },
  // ---- altares
  altar: altarV(PEDRA, (g) => {
    ci(g, 0.07, 0.05, 0.08, -0.2, 0.67, 0.12, BRONZE, 'metal', 8);
    cx(g, 0.1, 0.04, 0.1, 0.2, 0.67, 0.12, '#c8a040', 'metal');
  }),
  'altar-jano': altarV(MARMORE, (g) => {
    cx(g, 0.1, 0.18, 0.1, 0.0, 0.76, -0.18, '#d8d0c0', 'pedra');
    cx(g, 0.02, 0.04, 0.02, -0.02, 0.86, -0.12, '#3a3430');
    cx(g, 0.02, 0.04, 0.02, 0.02, 0.86, -0.12, '#3a3430');
    cx(g, 0.02, 0.04, 0.02, -0.02, 0.86, -0.24, '#3a3430');
    cx(g, 0.02, 0.04, 0.02, 0.02, 0.86, -0.24, '#3a3430');
    cx(g, 0.5, 0.03, 0.03, 0, 0.33, 0.27, BRONZE, 'metal');
  }),
  'altar-portuno': altarV('#a8b0a8', (g) => {
    // chave grande de Portuno e conchas
    cx(g, 0.03, 0.2, 0.03, -0.2, 0.67, 0.14, BRONZE, 'metal');
    ci(g, 0.06, 0.06, 0.03, -0.2, 0.86, 0.14, BRONZE, 'metal', 8);
    cx(g, 0.08, 0.03, 0.03, -0.16, 0.68, 0.14, BRONZE, 'metal');
    cx(g, 0.1, 0.05, 0.1, 0.22, 0.67, 0.14, '#f0e0d0', 'pedra');
    cx(g, 0.84, 0.05, 0.02, 0, 0.14, 0.34, '#6aaad8');
  }),
  amolador: (g) => {
    for (const sx of [-1, 1]) {
      cx(g, 0.06, 0.4, 0.5, sx * 0.24, 0, 0, MAD_ESC, 'madeira');
      cx(g, 0.06, 0.1, 0.1, sx * 0.24, 0.4, 0, MAD_ESC, 'madeira');
    }
    cx(g, 0.5, 0.05, 0.05, 0, 0.12, 0.2, MAD, 'madeira');
    ciDeitado(g, 0.25, 0.12, 0, 0.0, 0, '#9a9488', 'pedra');
    ci(g, 0.03, 0.03, 0.5, 0, 0.25, 0, FERRO, 'metal', 8);
    cx(g, 0.1, 0.05, 0.28, 0.3, 0.1, 0.2, MAD, 'madeira');
    cx(g, 0.5, 0.04, 0.12, 0, 0.02, 0.38, MAD_ESC, 'madeira');
    ci(g, 0.13, 0.11, 0.1, 0, 0.55, 0.2, '#6a4a2a', 'madeira', 10);
    brilho(g, 0.2, 0.01, 0.2, 0, 0.64, 0.2, LIQ);
  },
  'ampulheta-grande': (g) => {
    ci(g, 0.3, 0.3, 0.06, 0, 0, 0, MAD_ESC, 'madeira', 12);
    ci(g, 0.3, 0.3, 0.06, 0, 1.0, 0, MAD_ESC, 'madeira', 12);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      cx(g, 0.05, 1.0, 0.05, Math.cos(a) * 0.26, 0.06, Math.sin(a) * 0.26, MAD, 'madeira');
    }
    ci(g, 0.05, 0.22, 0.42, 0, 0.06, 0, '#c8dce0', 'liso', 12);
    ci(g, 0.22, 0.05, 0.42, 0, 0.54, 0, '#c8dce0', 'liso', 12);
    ci(g, 0.04, 0.2, 0.24, 0, 0.1, 0, '#e8c870', 'liso', 12);
    ci(g, 0.03, 0.03, 0.12, 0, 0.46, 0, '#e8c870', 'liso', 8);
    ci(g, 0.14, 0.04, 0.08, 0, 0.84, 0, '#e8c870', 'liso', 10);
  },
  'ancora-votiva': (g) => {
    cx(g, 0.7, 0.14, 0.4, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.64, 0.05, 0.34, 0, 0.14, 0, MAD, 'madeira');
    cx(g, 0.07, 0.8, 0.05, 0, 0.19, 0, FERRO, 'metal');
    cx(g, 0.4, 0.06, 0.06, 0, 0.88, 0, '#5a4a3a', 'madeira');
    ci(g, 0.07, 0.07, 0.03, 0, 1.0, 0.0, FERRO, 'metal', 8);
    cx(g, 0.05, 0.05, 0.05, 0, 0.99, 0, '#2a2a30');
    cx(g, 0.28, 0.06, 0.05, -0.15, 0.28, 0, FERRO, 'metal');
    cx(g, 0.28, 0.06, 0.05, 0.15, 0.28, 0, FERRO, 'metal');
    cx(g, 0.06, 0.16, 0.05, -0.3, 0.3, 0, FERRO, 'metal');
    cx(g, 0.06, 0.16, 0.05, 0.3, 0.3, 0, FERRO, 'metal');
    cx(g, 0.12, 0.04, 0.05, -0.34, 0.45, 0, FERRO, 'metal');
    cx(g, 0.12, 0.04, 0.05, 0.34, 0.45, 0, FERRO, 'metal');
    ci(g, 0.03, 0.03, 0.3, 0.36, 0.19, 0.12, '#c8a860', 'palha', 6);
  },
  andaime: (g) => {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.06, 1.7, 0.06, sx * 0.42, 0, sz * 0.38, MAD_ESC, 'madeira');
    for (const y of [0.5, 1.1, 1.7]) {
      cx(g, 0.94, 0.05, 0.05, 0, y, -0.38, MAD, 'madeira');
      cx(g, 0.94, 0.05, 0.05, 0, y, 0.38, MAD, 'madeira');
    }
    for (const y of [0.52, 1.12]) {
      for (let k = 0; k < 3; k++) cx(g, 0.3, 0.04, 0.8, -0.32 + k * 0.32, y + 0.04, 0, MAD_CL, 'madeira');
    }
    for (const sz of [-1, 1]) cx(g, 0.04, 0.95, 0.04, 0.0, 0.5, sz * 0.38, MAD, 'madeira');
    cx(g, 0.04, 0.6, 0.04, 0.0, 0.5, 0.0, MAD_CL, 'madeira');
    cx(g, 0.08, 0.1, 0.08, 0.3, 1.16, 0.2, '#9a8a7a', 'pedra');
  },
  'anforas-garum': anforasV('#a8602e', 3, 0.7, false, (g, x, z, h) => {
    ci(g, 0.07, 0.07, 0.04, x, h * 0.95, z, '#e8d8b0', 'pano', 8);
    cx(g, 0.1, 0.06, 0.01, x, h * 0.45, z + 0.17, '#e8dcc0');
  }),
  'anforas-pontudas': anforasV('#c8784a', 3, 0.85, true),
  'anforas-trigo': anforasV('#b88a4a', 3, 0.6, false, (g, x, z, h) => {
    for (let k = 0; k < 4; k++) cx(g, 0.015, 0.14, 0.015, x - 0.04 + k * 0.025, h * 0.95, z, '#e0c060');
    cx(g, 0.1, 0.05, 0.01, x, h * 0.4, z + 0.17, '#d8c890');
  }),
  'anforas-vapor': anforasV('#b8643a', 2, 0.75, false, (g, x, z, h) => {
    cx(g, 0.02, 0.2, 0.02, x + 0.12, h * 0.5, z + 0.1, FERRO, 'metal');
    brilho(g, 0.05, 0.05, 0.02, x + 0.12, h * 0.7, z + 0.12, '#e0f0f4');
  }),
  anzois: (g, s) => {
    cx(g, 0.8, 0.5, 0.04, 0, 1.0, naParede, '#7a5a3a', 'madeira');
    cx(g, 0.84, 0.05, 0.06, 0, 1.5, naParede, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.05, 0.06, 0, 0.98, naParede, MAD_ESC, 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.32 + k * 0.13;
      const h = 0.1 + s() * 0.1;
      cx(g, 0.01, 0.2, 0.01, x, 1.3 - h, naParede + 0.03, '#d8d0b8');
      cx(g, 0.01, 0.1, 0.01, x, 1.1 - h, naParede + 0.04, '#aab0b8', 'metal');
      cx(g, 0.05, 0.015, 0.01, x - 0.025, 1.1 - h, naParede + 0.04, '#aab0b8', 'metal');
      cx(g, 0.012, 0.04, 0.01, x - 0.05, 1.1 - h, naParede + 0.04, '#aab0b8');
      cx(g, 0.05, 0.05, 0.03, x, 1.4, naParede + 0.03, BRONZE, 'metal');
    }
  },
  'arcos-parede': (g) => {
    for (let k = 0; k < 2; k++) {
      const x = -0.2 + k * 0.4;
      const y0 = 1.0;
      const c = k ? '#7a4a2a' : '#5a3a1e';
      cx(g, 0.07, 0.15, 0.05, x - 0.07, y0, naParede + 0.04, c, 'madeira');
      cx(g, 0.06, 0.2, 0.05, x - 0.1, y0 + 0.15, naParede + 0.04, c, 'madeira');
      cx(g, 0.06, 0.2, 0.05, x - 0.1, y0 + 0.35, naParede + 0.04, c, 'madeira');
      cx(g, 0.06, 0.2, 0.05, x - 0.07, y0 + 0.55, naParede + 0.04, c, 'madeira');
      cx(g, 0.07, 0.1, 0.05, x - 0.03, y0 + 0.75, naParede + 0.04, c, 'madeira');
      cx(g, 0.015, 0.85, 0.015, x + 0.06, y0 - 0.02, naParede + 0.03, '#e0d8c0');
      cx(g, 0.05, 0.1, 0.06, x - 0.1, y0 + 0.4, naParede + 0.05, '#a87a4a', 'pano');
    }
    cx(g, 0.1, 0.1, 0.05, 0, 1.9, naParede, BRONZE, 'metal');
  },
  'armadura-brutus': (g) => {
    ci(g, 0.24, 0.28, 0.05, 0, 0, 0, MAD_ESC, 'madeira', 10);
    cx(g, 0.05, 0.6, 0.05, 0, 0.05, 0, '#5a4a3a', 'madeira');
    cx(g, 0.34, 0.42, 0.2, 0, 0.55, 0, '#8a8a94', 'metal');
    for (let k = 0; k < 4; k++) cx(g, 0.36, 0.02, 0.22, 0, 0.58 + k * 0.1, 0, '#a8a8b4', 'metal');
    cx(g, 0.5, 0.1, 0.2, 0, 0.95, 0, '#7a7a84', 'metal');
    cx(g, 0.18, 0.2, 0.18, 0, 1.05, 0, '#9a9aa4', 'metal');
    cx(g, 0.2, 0.04, 0.2, 0, 1.0, 0, '#7a7a84', 'metal');
    cx(g, 0.18, 0.04, 0.06, 0, 1.12, 0.1, '#2a2a30');
    cx(g, 0.04, 0.12, 0.26, 0, 1.25, 0, '#c83a2a');
    cx(g, 0.34, 0.1, 0.22, 0, 0.45, 0, '#9a5a3a', 'pano');
    cx(g, 0.26, 0.36, 0.05, 0.36, 0.5, 0.1, '#a83a2a', 'madeira');
    cx(g, 0.1, 0.1, 0.06, 0.36, 0.63, 0.12, BRONZE, 'metal');
  },
  'armaduras-penduradas': (g) => {
    for (let k = 0; k < 2; k++) {
      const x = -0.25 + k * 0.5;
      cx(g, 0.05, 0.05, 0.1, x, 1.8, naParede + 0.04, FERRO);
      cx(g, 0.3, 0.45, 0.14, x, 1.2, naParede + 0.1, k ? '#8a8a94' : '#9a7a4a', 'metal');
      for (let r = 0; r < 4; r++) cx(g, 0.32, 0.02, 0.16, x, 1.28 + r * 0.09, naParede + 0.1, k ? '#a8a8b4' : '#b8946a', 'metal');
      cx(g, 0.1, 0.18, 0.12, x - 0.2, 1.45, naParede + 0.1, '#7a7a84', 'metal');
      cx(g, 0.1, 0.18, 0.12, x + 0.2, 1.45, naParede + 0.1, '#7a7a84', 'metal');
      cx(g, 0.3, 0.14, 0.12, x, 1.05, naParede + 0.1, '#7a4a2a', 'pano');
    }
  },
  'armario-leis': (g, s) => {
    const z = -0.2;
    cx(g, 0.92, 1.9, 0.5, 0, 0, z, '#5a4a3a', 'madeira');
    cx(g, 0.98, 0.07, 0.56, 0, 1.9, z, MAD_CL, 'madeira');
    cx(g, 0.98, 0.07, 0.56, 0, 0, z, MAD_ESC, 'madeira');
    cx(g, 0.84, 1.7, 0.03, 0, 0.1, z + 0.26, '#3a2a1a', 'madeira');
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 4; c++) {
        cx(g, 0.18, 0.28, 0.02, -0.31 + c * 0.205, 0.14 + r * 0.34, z + 0.28, s() < 0.2 ? '#4a3a2a' : '#6a5a48', 'madeira');
        cx(g, 0.1, 0.05, 0.01, -0.31 + c * 0.205, 0.28 + r * 0.34, z + 0.29, '#e8dcc0', 'pano');
        cx(g, 0.03, 0.03, 0.02, -0.31 + c * 0.205, 0.2 + r * 0.34, z + 0.29, BRONZE);
      }
  },
  'arquivo-gaveteiro': (g, s) => {
    const z = -0.12;
    cx(g, 0.8, 1.45, 0.6, 0, 0, z, '#6a5a4a', 'madeira');
    cx(g, 0.86, 0.05, 0.64, 0, 1.45, z, MAD_CL, 'madeira');
    for (let k = 0; k < 6; k++) {
      const y = 0.05 + k * 0.23;
      cx(g, 0.72, 0.2, 0.03, 0, y, z + 0.3, k % 2 ? '#7a6a58' : '#8a7a68', 'madeira');
      cx(g, 0.16, 0.08, 0.02, 0, y + 0.1, z + 0.33, '#e8dcc0', 'pano');
      cx(g, 0.2, 0.03, 0.03, 0, y + 0.03, z + 0.34, BRONZE, 'metal');
      if (s() < 0.3) cx(g, 0.1, 0.04, 0.02, 0.22, y + 0.12, z + 0.33, '#c84a3a');
    }
  },
  'arquivo-processos': (g, s) => {
    nichos(g, 4, 4, 0.92, 1.5, 0.12, -0.26, MAD, s, 0.85);
    cx(g, 0.96, 0.12, 0.4, 0, 0, -0.26, MAD_ESC, 'madeira');
    cx(g, 0.98, 0.05, 0.42, 0, 1.62, -0.26, MAD_CL, 'madeira');
    for (let k = 0; k < 3; k++) cx(g, 0.12, 0.05, 0.01, -0.3 + k * 0.3, 1.2, -0.06, '#e8dcc0', 'pano');
  },
  arreios: (g, s) => {
    cx(g, 0.9, 0.07, 0.06, 0, 1.55, naParede, MAD_ESC, 'madeira');
    cx(g, 0.07, 0.6, 0.05, -0.4, 1.0, naParede, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      cx(g, 0.05, 0.05, 0.12, x, 1.5, naParede + 0.06, FERRO, 'metal');
      cx(g, 0.04, 0.4 + s() * 0.1, 0.02, x, 1.1, naParede + 0.12, '#6a3a1e', 'pano');
      cx(g, 0.1, 0.03, 0.02, x, 1.1, naParede + 0.13, BRONZE, 'metal');
      ci(g, 0.05, 0.05, 0.05, x, 1.0 + (k % 2) * 0.1, naParede + 0.12, BRONZE, 'metal', 8);
    }
    cx(g, 0.5, 0.04, 0.03, 0.05, 1.3, naParede + 0.1, '#7a4a2a', 'pano');
  },
  'astrolabio-parede': (g) => {
    ci(g, 0.34, 0.34, 0.05, 0, 1.0, naParede + 0.03, MAD_ESC, 'madeira', 16).rotation.x = Math.PI / 2;
    const d = new THREE.Group();
    d.position.set(0, 1.45, naParede + 0.05);
    d.rotation.x = Math.PI / 2;
    ci(d, 0.34, 0.34, 0.04, 0, 0, 0, BRONZE, 'metal', 16);
    ci(d, 0.27, 0.27, 0.045, 0, 0, 0, '#e8d890', 'metal', 16);
    ci(d, 0.18, 0.18, 0.05, 0, 0, 0, '#8a6a2a', 'metal', 16);
    g.add(d);
    cx(g, 0.6, 0.03, 0.02, 0, 1.45, naParede + 0.08, '#5a3a1e', 'metal').rotation.z = 0.5;
    cx(g, 0.5, 0.03, 0.02, 0, 1.45, naParede + 0.09, BRONZE, 'metal').rotation.z = -0.6;
    cx(g, 0.1, 0.12, 0.04, 0, 1.76, naParede + 0.04, BRONZE, 'metal');
    ci(g, 0.04, 0.04, 0.06, 0, 1.42, naParede + 0.1, '#c8a040', 'metal', 8);
  },
  // ---- bacias
  'bacia-amostras': baciaV('#8a7a6a', '#a89a88', null, 0.45, (g) => {
    for (const [x, z, c] of [[-0.12, 0.05, '#c85a3a'], [0.05, -0.08, '#d8c868'], [0.12, 0.1, '#6a8a5a'], [-0.04, 0.12, '#7a9ac8']] as const) cx(g, 0.1, 0.07, 0.1, x, 0.6, z, c, 'pedra');
  }),
  'bacia-cassius': baciaV('#7a5434', '#b8b0a0', '#6a9ac8', 0.4, (g) => {
    cx(g, 0.06, 0.1, 0.06, 0.2, 0.52, 0.2, '#f0e0d0', 'pano');
    cx(g, 0.5, 0.04, 0.5, 0, 0.36, 0, '#8a6444', 'madeira');
  }),
  'bacia-curas': baciaV('#d8d0c0', '#e8e4dc', '#9ac8b8', 0.35, (g) => {
    cx(g, 0.12, 0.08, 0.08, 0.18, 0.55, 0.12, '#f4f0e8', 'pano');
    cx(g, 0.04, 0.12, 0.04, -0.2, 0.52, 0.1, '#c8e0d0');
  }),
  'bacia-sagrada': baciaV(MARMORE, '#e8e0d0', AGUA, 0.55, (g) => {
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      cx(g, 0.05, 0.1, 0.05, Math.cos(a) * 0.34, 0.74, Math.sin(a) * 0.34, BRONZE, 'metal');
    }
    cx(g, 0.5, 0.04, 0.5, 0, 0, 0, '#c8c0b0', 'pedra');
  }),
  // ---- baias
  'baia-corrida': (g, s) => {
    cx(g, 1.0, 0.06, 0.06, 0, 0.5, 0.45, MAD, 'madeira');
    cx(g, 1.0, 0.06, 0.06, 0, 0.3, 0.45, MAD, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.07, 0.7, 0.07, sx * 0.46, 0, 0.45, MAD_ESC, 'madeira');
    cx(g, 0.06, 0.7, 0.06, 0, 0, 0.45, MAD_ESC, 'madeira');
    cx(g, 0.9, 0.22, 0.2, 0, 0, -0.35, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.04, 0.14, 0, 0.2, -0.35, '#d8c070', 'palha');
    cx(g, 0.96, 0.03, 0.9, 0, 0, 0, '#c8a860', 'palha');
    for (let k = 0; k < 7; k++) cx(g, 0.2, 0.04 + s() * 0.05, 0.14, -0.4 + s() * 0.8, 0.03, -0.1 + s() * 0.5, '#e0c870', 'palha');
    cx(g, 0.5, 0.2, 0.06, 0, 0.5, -0.46, MAD_CL, 'madeira');
    cx(g, 0.05, 0.05, 0.1, 0.35, 0.8, -0.44, FERRO);
  },
  'baia-mula': (g, s) => {
    cx(g, 1.0, 0.06, 0.06, 0, 0.55, 0.45, MAD, 'madeira');
    cx(g, 1.0, 0.06, 0.06, 0, 0.3, 0.45, MAD, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.07, 0.75, 0.07, sx * 0.46, 0, 0.45, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.03, 0.9, 0, 0, 0, '#c8a860', 'palha');
    for (let k = 0; k < 4; k++) cx(g, 0.2, 0.05, 0.14, -0.4 + s() * 0.8, 0.03, 0.1 + s() * 0.3, '#e0c870', 'palha');
    // a mula
    cx(g, 0.3, 0.28, 0.5, 0, 0.3, -0.05, '#8a7a6a', 'pano');
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 0.32, 0.07, sx * 0.1, 0, -0.05 + sz * 0.2, '#6a5a4a');
    cx(g, 0.16, 0.2, 0.28, 0, 0.5, 0.26, '#9a8a7a', 'pano');
    cx(g, 0.14, 0.14, 0.18, 0, 0.5, 0.42, '#a89a88', 'pano');
    cx(g, 0.04, 0.16, 0.03, -0.05, 0.7, 0.24, '#7a6a5a');
    cx(g, 0.04, 0.16, 0.03, 0.05, 0.7, 0.24, '#7a6a5a');
    cx(g, 0.03, 0.03, 0.02, -0.05, 0.62, 0.52, '#1a1410');
    cx(g, 0.03, 0.03, 0.02, 0.05, 0.62, 0.52, '#1a1410');
    cx(g, 0.05, 0.1, 0.05, 0, 0.55, -0.34, '#5a4a3a');
    cx(g, 0.4, 0.2, 0.06, 0, 0.3, -0.46, MAD_CL, 'madeira');
  },
  // ---- balancas
  'balanca-ferro': balancaV(0.36, '#6a6a72', '#5a5a5e', '#3a3a3e', (g, e, d, y) => {
    if (e) for (let k = 0; k < 2; k++) cx(g, 0.06, 0.05, 0.06, -0.52 + k * 0.08, y + 0.03, 0, '#2a2a30', 'metal');
    if (d) cx(g, 0.12, 0.04, 0.1, 0.56, y + 0.03, 0, '#8a8a92', 'metal');
  }),
  'balanca-grande': balancaV(0.95, '#8a7a5a', BRONZE, '#8a7a6a', (g, e, d, y) => {
    if (e) cx(g, 0.14, 0.1, 0.14, -0.56, y + 0.03, 0, '#8a6a3a', 'pano');
    if (d) cx(g, 0.12, 0.08, 0.12, 0.56, y + 0.03, 0, '#c8a860', 'palha');
  }, 0.4),
  'balanca-lei': balancaV(0.9, '#9a9aa2', BRONZE, '#d8d0c0', (g, e, d, y) => {
    if (e) cx(g, 0.1, 0.06, 0.1, -0.5, y + 0.03, 0, '#e8e0d0', 'pedra');
    if (d) cx(g, 0.08, 0.04, 0.08, 0.5, y + 0.03, 0, '#e8e0d0', 'pedra');
  }, 0.36),
  'balanca-ouro': balancaV(0.4, BRONZE, OURO, '#6a4a2a', (g, e, d, y) => {
    for (let k = 0; k < 3; k++) if (e) cx(g, 0.05, 0.04, 0.05, -0.55 + k * 0.05, y + 0.03 + k * 0.02, 0, OURO, 'metal');
    if (d) cx(g, 0.04, 0.03, 0.04, 0.5, y + 0.03, 0, '#e0e0e8', 'metal');
  }, 0.5),
  // ---- balcoes
  'balcao-canecos': balcaoV('#7a5a3a', MAD_CL, (g, s, y) => {
    for (let k = 0; k < 5; k++) caneca(g, -0.38 + k * 0.17 + (s() - 0.5) * 0.04, y, (s() - 0.5) * 0.3, k % 2 ? '#b8862a' : '#a87a30');
    ci(g, 0.08, 0.08, 0.16, 0.34, y, -0.15, '#6a4a2a', 'madeira', 10);
  }),
  'balcao-degustacao': balcaoV('#7a4a3a', '#a07050', (g, _s, y) => {
    for (let k = 0; k < 4; k++) {
      ci(g, 0.04, 0.03, 0.1, -0.33 + k * 0.2, y, 0.1, '#e8e4e0', 'liso', 8);
      brilho(g, 0.05, 0.015, 0.05, -0.33 + k * 0.2, y + 0.09, 0.1, k % 2 ? '#a83a4a' : '#e8d070');
    }
    anfora(g, 0.38, -0.12, 0.34);
    cx(g, 0.2, 0.03, 0.14, -0.1, y, -0.15, '#d8c080', 'madeira');
    cx(g, 0.05, 0.05, 0.05, -0.15, y + 0.03, -0.15, '#6a2a3a');
  }),
  'balcao-hermes': balcaoV('#6a5a8a', '#c8a860', (g, s, y) => {
    cx(g, 0.04, 0.3, 0.04, 0, y, 0, BRONZE, 'metal');
    cx(g, 0.2, 0.03, 0.03, 0, y + 0.27, 0, BRONZE, 'metal');
    cx(g, 0.06, 0.04, 0.02, -0.12, y + 0.29, 0, '#e8e0d0');
    cx(g, 0.06, 0.04, 0.02, 0.12, y + 0.29, 0, '#e8e0d0');
    cx(g, 0.14, 0.05, 0.1, -0.35, y, 0.1, '#e8dcc0', 'pano');
    cx(g, 0.1, 0.06, 0.1, 0.35, y, 0.05, '#8a3a2a', 'pano');
    cx(g, 0.03, 0.03, 0.03, 0.4 - s() * 0.1, y + 0.06, 0.05, OURO, 'metal');
  }),
  'balcao-peixe': balcaoV('#5a6a7a', '#c8d0d4', (g, s, y) => {
    cx(g, 0.8, 0.03, 0.5, 0, y, 0, '#a8b8c0', 'metal');
    for (let k = 0; k < 5; k++) {
      const x = -0.3 + k * 0.15;
      cx(g, 0.12, 0.05, 0.06, x, y + 0.03, -0.1 + (s() - 0.5) * 0.2, k % 2 ? '#8aa0b0' : '#a0b8c0', 'metal');
      cx(g, 0.04, 0.05, 0.02, x - 0.07, y + 0.03, -0.1, '#6a8090');
    }
    cx(g, 0.2, 0.06, 0.1, 0.2, y + 0.03, 0.18, '#e0a090');
    cx(g, 0.1, 0.01, 0.2, -0.3, y + 0.03, 0.15, '#e8e8f0', 'metal');
  }, 1.0, 'pedra'),
  'balcao-trastevere': balcaoV('#8a5a30', '#6a4a2a', (g, s, y) => {
    barrilV(g, -0.3, 0, 0.3, 0.12);
    g.children[g.children.length - 1]!.position.y += y;
    for (let k = 0; k < 3; k++) caneca(g, 0.0 + k * 0.15, y, 0.1 + (s() - 0.5) * 0.1);
    cx(g, 0.2, 0.06, 0.14, 0.38, y, -0.1, '#c8a060', 'palha');
  }),
  'balcao-vapor': balcaoV('#7a5a3a', '#e8e2d4', (g, s, y) => {
    ci(g, 0.09, 0.1, 0.1, -0.3, y, 0, '#c87a4a', 'liso', 10);
    brilho(g, 0.04, 0.04, 0.02, -0.3, y + 0.14, 0, '#f0f4f4');
    brilho(g, 0.03, 0.06, 0.02, -0.28, y + 0.22 + s() * 0.04, 0, '#e0eaec');
    cx(g, 0.14, 0.12, 0.1, 0.3, y, 0.05, '#8a8a92', 'metal');
    cx(g, 0.03, 0.1, 0.03, 0.2, y, 0.05, FERRO, 'metal');
    ci(g, 0.04, 0.03, 0.1, 0.1, y, -0.1, '#e0e0e8', 'liso', 8);
  }, 1.0, 'madeira'),
  // ---- baldes
  'balde-agua': balde(LIQ),
  'balde-agua-guarda': balde(LIQ, '#7a5a3a', {
    extra: (g) => {
      cx(g, 0.2, 0.03, 0.03, 0.3, 0.14, 0.1, '#8a8a90', 'metal');
      cx(g, 0.1, 0.1, 0.06, 0.4, 0.1, 0.1, '#8a8a90', 'metal');
    },
  }),
  'balde-aveia': balde(null, '#8a6a3a', {
    extra: (g, y) => {
      for (let k = 0; k < 5; k++) cx(g, 0.07, 0.03, 0.07, -0.1 + k * 0.05, y - 0.02 + (k % 2) * 0.02, -0.05 + (k % 3) * 0.05, '#e0c878', 'palha');
      cx(g, 0.12, 0.06, 0.08, 0.28, 0, 0.1, '#c8a860', 'palha');
    },
  }),
  'balde-goteira': balde(LIQ, '#6a5a4a', {
    extra: (g, y) => {
      brilho(g, 0.03, 0.03, 0.03, 0, y + 0.45, 0, AGUA);
      brilho(g, 0.02, 0.05, 0.02, 0, y + 0.32, 0, AGUA);
      brilho(g, 0.12, 0.01, 0.12, 0.0, 0.02, 0.0, '#5a9ad0');
      brilho(g, 0.1, 0.01, 0.1, 0.24, 0.005, 0.2, AGUA);
    },
  }),
  'balde-piche': balde('#1a1816', '#4a3a2a', {
    extra: (g) => {
      cx(g, 0.06, 0.04, 0.06, 0.1, 0.3, 0.04, '#2a2826');
      cx(g, 0.03, 0.2, 0.03, 0.26, 0.0, 0.1, MAD, 'madeira');
      cx(g, 0.1, 0.1, 0.04, 0.26, 0.2, 0.1, '#1a1816');
    },
  }),
  'balde-rachada': balde(null, '#7a5a3a', {
    rachado: true,
    extra: (g) => {
      cx(g, 0.04, 0.2, 0.02, -0.14, 0.04, 0.2, '#1a1008');
      cx(g, 0.1, 0.02, 0.08, -0.36, 0, 0.1, '#6a4a2a', 'madeira');
      brilho(g, 0.06, 0.01, 0.12, 0.1, 0.005, 0.3, '#4a7aa8');
    },
  }),
  'balde-rosas': balde(null, '#9a6a4a', {
    extra: (g, y) => {
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9;
        cx(g, 0.012, 0.24, 0.012, Math.cos(a) * 0.08, y - 0.05, Math.sin(a) * 0.08, '#3a6a2e');
        cx(g, 0.07, 0.07, 0.07, Math.cos(a) * 0.1, y + 0.18 + (k % 3) * 0.03, Math.sin(a) * 0.1, k % 2 ? '#d84a6a' : '#e87a8a', 'pano');
      }
    },
  }),
  'balde-tempera': balde('#5a7a9a', '#4a4a52', {
    extra: (g, y) => {
      cx(g, 0.04, 0.28, 0.02, 0.26, 0.0, 0.14, FERRO, 'metal');
      brilho(g, 0.1, 0.05, 0.1, 0.4, 0.0, 0.1, '#e05a1a');
      fogo(g, 0.4, 0.04, 0.1, 0.5);
      cx(g, 0.2, 0.02, 0.08, -0.3, 0.0, 0.18, '#8a8a92', 'metal');
      void y;
    },
  }),
  'baldes-cal': (g, s) => {
    balde(null, '#8a6440', { x: -0.22, z: 0.0, esc: 0.9, extra: (gg) => brilho(gg, 0.3, 0.02, 0.3, -0.22, 0.27, 0, '#e8e8e0') })(g, s);
    balde(null, '#8a6440', { x: 0.25, z: 0.12, esc: 0.9, extra: (gg) => brilho(gg, 0.3, 0.02, 0.3, 0.25, 0.27, 0.12, '#d8d8d0') })(g, s);
    cx(g, 0.04, 0.3, 0.02, 0.0, 0.0, -0.3, MAD, 'madeira');
    cx(g, 0.18, 0.06, 0.02, 0.0, 0.3, -0.3, '#e8e8e0');
  },
  // ---- bancadas
  'bancada-canos': bancadaV((g, s, y) => {
    for (let k = 0; k < 4; k++) ciDeitado(g, 0.045, 0.5 + s() * 0.2, -0.05 + (s() - 0.5) * 0.1, y + k * 0.06, -0.15 + (k % 2) * 0.22, k % 2 ? '#b8743a' : '#9a9aa0', 'metal');
    cx(g, 0.2, 0.08, 0.1, -0.36, y, 0.15, FERRO, 'metal');
    ci(g, 0.06, 0.06, 0.12, 0.36, y, 0.18, '#b8743a', 'metal', 8);
  }),
  'bancada-engrenagens': bancadaV((g, s, y) => {
    for (let k = 0; k < 4; k++) {
      const r = 0.07 + s() * 0.05;
      const e = ci(g, r, r, 0.03, -0.35 + k * 0.23, y + (k % 2) * 0.02, -0.08 + (k % 2) * 0.2, k % 2 ? BRONZE : '#8a8a92', 'metal', 8);
      ci(g, r * 0.3, r * 0.3, 0.05, -0.35 + k * 0.23, y + (k % 2) * 0.02, -0.08 + (k % 2) * 0.2, '#2a2a30', 'liso', 6);
      void e;
    }
    cx(g, 0.24, 0.1, 0.1, 0.3, y, 0.22, MAD_ESC, 'madeira');
  }),
  'bancada-lentes': bancadaV((g, s, y) => {
    for (let k = 0; k < 3; k++) {
      ci(g, 0.07, 0.07, 0.015, -0.3 + k * 0.22, y, 0.1, '#c8e8f0', 'liso', 12);
      cx(g, 0.02, 0.1, 0.02, -0.3 + k * 0.22, y, 0.0, BRONZE, 'metal');
    }
    ciDeitado(g, 0.05, 0.3, 0.3, y + 0.02, -0.12, BRONZE);
    brilho(g, 0.1, 0.01, 0.1, 0.0, y + 0.01, -0.15, '#e8f4f8');
    cx(g, 0.08, 0.05, 0.08, 0.38 - s() * 0.05, y, 0.2, '#6a5a4a', 'madeira');
  }),
  'bancada-raios': bancadaV((g, s, y) => {
    ciDeitado(g, 0.07, 0.2, -0.3, y + 0.0, -0.1, MAD_CL, 'madeira');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI;
      const r = cx(g, 0.012, 0.3, 0.012, -0.3, y + 0.0, -0.1, MAD_CL);
      r.rotation.z = a;
      r.position.y = y + 0.07;
    }
    for (let k = 0; k < 4; k++) cx(g, 0.02, 0.3 + s() * 0.1, 0.02, 0.0 + k * 0.1, y, 0.15, MAD_CL, 'madeira');
    cx(g, 0.1, 0.06, 0.2, 0.38, y, 0.05, FERRO, 'metal');
  }),
  'bancada-serra': bancadaV((g, s, y) => {
    cx(g, 0.5, 0.1, 0.16, 0.0, y, 0.02, MAD_CL, 'madeira');
    cx(g, 0.5, 0.01, 0.04, 0.0, y + 0.1, 0.02, '#cdd0d8', 'metal');
    cx(g, 0.03, 0.1, 0.03, 0.28, y + 0.1, 0.02, MAD_ESC, 'madeira');
    cx(g, 0.02, 0.1, 0.02, -0.3 + s() * 0.05, y, -0.2, '#a08050', 'madeira');
    for (let k = 0; k < 6; k++) cx(g, 0.02, 0.02, 0.02, -0.3 + k * 0.1, y + 0.12, 0.02, '#cdd0d8');
    cx(g, 0.2, 0.03, 0.12, -0.35, y, -0.15, '#d8c070', 'palha');
  }),
  // ---- bancos
  'banco-augure': bancoV({ larg: 0.9, tampo: '#8a7a6a', perna: '#6a5a4a', almofada: '#6a3a7a', travessa: true }),
  'banco-canto': (g) => {
    // banco em L de canto
    cx(g, 0.96, 0.07, 0.36, 0, 0.4, -0.3, MAD, 'madeira');
    cx(g, 0.36, 0.07, 0.6, -0.3, 0.4, 0.1, MAD, 'madeira');
    for (const [x, z] of [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.38], [-0.16, 0.38], [0.44, -0.18], [-0.16, -0.18]] as const) cx(g, 0.07, 0.4, 0.07, x, 0, z, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.4, 0.05, 0, 0.47, -0.46, MAD_CL, 'madeira');
    cx(g, 0.05, 0.4, 0.6, -0.46, 0.47, 0.1, MAD_CL, 'madeira');
    cx(g, 0.7, 0.05, 0.28, 0.1, 0.47, -0.3, '#8a3a2a', 'pano');
  },
  'banco-choro': bancoV({ larg: 0.9, tampo: '#3a3440', perna: '#2a2430', tex: 'pano', almofada: '#4a4458', encosto: true }),
  'banco-couro': bancoV({ larg: 0.9, tampo: '#7a5a3a', perna: '#5a3a1e', tex: 'pano', almofada: '#8a6240', travessa: true }),
  'banco-desenhista': (g) => {
    for (const sx of [-1, 1]) cx(g, 0.06, 0.62, 0.06, sx * 0.14, 0, 0, MAD_ESC, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.06, 0.4, 0.06, sx * 0.14, 0, 0.14, MAD_ESC, 'madeira');
    ci(g, 0.2, 0.2, 0.06, 0, 0.62, 0.05, MAD, 'madeira', 12);
    cx(g, 0.32, 0.03, 0.03, 0, 0.3, 0.07, MAD_ESC, 'madeira');
    cx(g, 0.5, 0.04, 0.3, 0.0, 0.9, -0.3, MAD_CL, 'madeira').rotation.x = -0.4;
    cx(g, 0.4, 0.01, 0.22, 0.0, 0.94, -0.3, '#f0e8d0', 'pano').rotation.x = -0.4;
    cx(g, 0.06, 0.9, 0.06, -0.22, 0, -0.34, MAD_ESC, 'madeira');
    cx(g, 0.06, 0.9, 0.06, 0.22, 0, -0.34, MAD_ESC, 'madeira');
  },
  'banco-espera-basilica': bancoV({ larg: 1.0, tampo: '#c8c0b0', perna: '#a8a094', tex: 'pedra', bloco: true, alt: 0.4 }),
  'banco-marmore': bancoV({ larg: 1.0, tampo: MARMORE, perna: '#d8d0c0', tex: 'pedra', bloco: true, alt: 0.42 }),
  'banco-panteao': (g) => {
    cx(g, 1.0, 0.09, 0.4, 0, 0.36, 0, '#d8d0c0', 'pedra');
    for (const sx of [-1, 1]) {
      cx(g, 0.12, 0.36, 0.34, sx * 0.4, 0, 0, '#a8a094', 'pedra');
      cx(g, 0.16, 0.04, 0.38, sx * 0.4, 0.34, 0, '#b8b0a4', 'pedra');
    }
    cx(g, 0.8, 0.02, 0.3, 0, 0.45, 0, '#c8b0b0', 'pano');
  },
  'banco-porta-velha': (g) => {
    cx(g, 0.96, 0.06, 0.4, 0, 0.36, 0, '#7a5a3a', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.01, 0.06, 0.4, -0.35 + k * 0.23, 0.36, 0, '#3a2a1a');
    cx(g, 0.1, 0.1, 0.05, 0.38, 0.42, 0.1, FERRO, 'metal');
    cx(g, 0.08, 0.04, 0.02, 0.3, 0.42, 0.18, '#8a8a90', 'metal');
    for (const sx of [-1, 1]) cx(g, 0.14, 0.36, 0.34, sx * 0.38, 0, 0, '#6a6a60', 'pedra');
    cx(g, 0.2, 0.03, 0.08, -0.2, 0.42, -0.1, '#5a3a1e', 'madeira');
  },
  'banco-sapateiro': (g, s) => {
    pernas(g, 0.8, 0.34, 0.34, MAD_ESC, 0.07);
    cx(g, 0.86, 0.07, 0.38, 0, 0.34, 0, '#7a5a3a', 'madeira');
    cx(g, 0.3, 0.03, 0.26, -0.22, 0.41, 0, '#5a3a1e', 'pano');
    cx(g, 0.14, 0.12, 0.08, 0.12, 0.41, 0.0, '#6a4a2a', 'pano');
    cx(g, 0.06, 0.1, 0.04, 0.28, 0.41, 0.1, FERRO, 'metal');
    ciDeitado(g, 0.02, 0.16, 0.3 - s() * 0.05, 0.41, -0.1, '#e8e0d0');
    cx(g, 0.1, 0.04, 0.08, -0.35, 0.41, 0.1, '#8a5a3a', 'pano');
  },
  'banco-suor': (g) => {
    cx(g, 1.0, 0.07, 0.4, 0, 0.4, 0, '#c8a870', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.01, 0.07, 0.4, -0.37 + k * 0.25, 0.4, 0, '#8a6a40');
    pernas(g, 0.92, 0.34, 0.4, '#a88a5a', 0.08);
    cx(g, 0.5, 0.05, 0.26, 0.1, 0.47, 0, '#f0ece4', 'pano');
    brilho(g, 0.03, 0.03, 0.03, -0.3, 0.48, 0.1, AGUA);
  },
  'banco-templo': bancoV({ larg: 1.0, tampo: '#d8d0c0', perna: '#b0a898', tex: 'pedra', encosto: false, almofada: '#a83a4a', alt: 0.4 }),
  'banco-vestiario': (g, s) => {
    bancoV({ larg: 1.0, tampo: '#e8e2d4', perna: '#b8b0a0', tex: 'pedra', alt: 0.4 })(g, s);
    cx(g, 0.3, 0.06, 0.2, -0.25, 0.47, 0.0, '#f4f0e4', 'pano');
    cx(g, 0.2, 0.04, 0.16, 0.2, 0.47, 0.02, '#e0d8c8', 'pano');
    for (let k = 0; k < 3; k++) cx(g, 0.04, 0.06, 0.04, -0.3 + k * 0.3, 0.9, naParede + 0.04, BRONZE, 'metal');
  },
  'bancos-alunos': (g) => {
    for (let k = 0; k < 2; k++) {
      const z = -0.22 + k * 0.5;
      cx(g, 0.96, 0.06, 0.32, 0, 0.36, z, MAD, 'madeira');
      for (const sx of [-1, 1]) cx(g, 0.07, 0.36, 0.28, sx * 0.4, 0, z, MAD_ESC, 'madeira');
    }
    cx(g, 0.96, 0.04, 0.24, 0, 0.6, -0.34, MAD_CL, 'madeira');
    cx(g, 0.2, 0.01, 0.14, -0.2, 0.64, -0.34, '#f0e8d0', 'pano');
  },
  'bancos-alunos-ret': (g) => {
    for (let k = 0; k < 2; k++) {
      const z = -0.2 + k * 0.4;
      cx(g, 1.0, 0.06, 0.3, 0, 0.34, z, '#8a6440', 'madeira');
      for (const sx of [-1, 1]) cx(g, 0.07, 0.34, 0.26, sx * 0.42, 0, z, '#5a3a1e', 'madeira');
      cx(g, 0.9, 0.04, 0.04, 0, 0.14, z, '#5a3a1e', 'madeira');
    }
    cx(g, 0.14, 0.015, 0.1, 0.2, 0.4, -0.2, '#f0e8d0', 'pano');
  },
  'bancos-escola': (g, s) => {
    for (let k = 0; k < 3; k++) {
      const x = -0.32 + k * 0.32;
      ci(g, 0.12, 0.12, 0.05, x, 0.28, 0.05 + (s() - 0.5) * 0.1, MAD, 'madeira', 10);
      for (let l = 0; l < 3; l++) {
        const a = (l / 3) * Math.PI * 2;
        cx(g, 0.04, 0.28, 0.04, x + Math.cos(a) * 0.1, 0, 0.05 + Math.sin(a) * 0.1, MAD_ESC, 'madeira');
      }
    }
    cx(g, 0.9, 0.04, 0.3, 0, 0.5, -0.32, MAD_CL, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.06, 0.5, 0.06, sx * 0.42, 0, -0.32, MAD_ESC, 'madeira');
  },
  // ---- bandeiras
  'bandeira-verde': (g) => {
    ci(g, 0.2, 0.22, 0.06, 0, 0, 0.0, '#6a6a70', 'pedra', 10);
    ci(g, 0.025, 0.03, 1.9, 0, 0.06, 0, MAD_ESC, 'madeira', 8);
    ci(g, 0.05, 0.05, 0.05, 0, 1.96, 0, BRONZE, 'metal', 8);
    cx(g, 0.5, 0.34, 0.02, 0.27, 1.5, 0, '#3a8a4a', 'pano');
    cx(g, 0.5, 0.03, 0.025, 0.27, 1.7, 0, '#e8d890');
    cx(g, 0.5, 0.03, 0.025, 0.27, 1.5, 0, '#e8d890');
    cx(g, 0.1, 0.1, 0.03, 0.3, 1.56, 0.0, '#e8d890');
  },
  'bandeirolas-azuis': (g, s) => {
    // fio de lado a lado, no alto
    cx(g, 1.0, 0.015, 0.015, 0, 2.0, 0, '#d8d0b8');
    for (let k = 0; k < 6; k++) {
      const x = -0.42 + k * 0.17;
      const y = 2.0 - Math.sin((k / 5) * Math.PI) * -0.0 - 0.1 * Math.sin((k / 5) * Math.PI);
      cx(g, 0.12, 0.16, 0.01, x, y - 0.16, 0, ['#3a6aa8', '#6a9ad0', '#2a4a8a'][Math.floor(s() * 3)]!, 'pano');
    }
    cx(g, 0.04, 0.2, 0.04, -0.48, 1.85, 0, '#d8d0b8');
    cx(g, 0.04, 0.2, 0.04, 0.48, 1.85, 0, '#d8d0b8');
  },
  'banquinho-vestal': (g) => {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.05, 0.32, 0.05, sx * 0.16, 0, sz * 0.14, '#d8d0c0', 'pedra');
    cx(g, 0.4, 0.05, 0.36, 0, 0.32, 0, '#e8e2d4', 'pedra');
    cx(g, 0.36, 0.05, 0.32, 0, 0.37, 0, '#f4ecd8', 'pano');
    cx(g, 0.2, 0.2, 0.02, 0, 0.0, 0.18, '#c8a0a0', 'pano');
    cx(g, 0.04, 0.04, 0.04, 0.1, 0.42, 0.0, '#d83a4a');
  },
  'barco-quebrado': (g, s) => {
    cx(g, 0.5, 0.06, 0.95, 0, 0.0, 0, '#6a4a2a', 'madeira');
    for (const sx of [-1, 1]) {
      cx(g, 0.07, 0.34, 0.9, sx * 0.3, 0.03, 0.0, '#7a5a3a', 'madeira');
      cx(g, 0.07, 0.2, 0.5, sx * 0.34, 0.37, 0.14, '#7a5a3a', 'madeira');
    }
    for (let k = 0; k < 5; k++) cx(g, 0.7, 0.05, 0.06, 0, 0.08, -0.4 + k * 0.2, MAD_ESC, 'madeira');
    cx(g, 0.7, 0.2, 0.08, 0, 0.0, 0.46, '#6a4a2a', 'madeira');
    // rombo na lateral e tabuas soltas
    cx(g, 0.3, 0.05, 0.1, -0.1, 0.0, 0.5, '#4a3a2a', 'madeira').rotation.y = 0.4;
    cx(g, 0.08, 0.5, 0.06, 0.0, 0.1, -0.2, MAD, 'madeira').rotation.z = 0.5;
    cx(g, 0.25, 0.08, 0.04, 0.3, 0.0, 0.52, MAD_CL, 'madeira').rotation.y = -0.4;
    cx(g, 0.2, 0.1, 0.03, -0.1, 0.1, -0.1, '#c8b890', 'pano').rotation.x = 0.3;
    void s;
  },
  'barras-bronze': (g) => {
    let k = 0;
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3 - r; c++) {
        cx(g, 0.28, 0.12, 0.16, -0.28 + c * 0.3 + r * 0.15, 0.04 + r * 0.12, 0.0, k % 2 ? BRONZE : '#c89830', 'metal');
        cx(g, 0.24, 0.015, 0.12, -0.28 + c * 0.3 + r * 0.15, 0.16 + r * 0.12, 0.0, '#f0d070', 'metal');
        k++;
      }
    for (let c = 0; c < 2; c++) cx(g, 0.26, 0.1, 0.16, -0.14 + c * 0.3, 0.04, 0.2, c ? '#c89830' : BRONZE, 'metal');
    cx(g, 0.96, 0.04, 0.5, 0, 0.0, 0.0, '#5a3a1e', 'madeira');
  },
  'barril-azul': (g) => {
    barrilV(g, 0, 0, 0.8, 0.32, '#3a6aa8', '#2a3a5a');
    cx(g, 0.2, 0.14, 0.02, 0, 0.35, 0.32, '#e8dcc0', 'pano');
    cx(g, 0.05, 0.12, 0.03, 0.0, 0.36, 0.34, '#2a3a5a');
  },
  'barril-pequeno-tras': (g) => {
    barrilV(g, 0, -0.2, 0.55, 0.22);
    cx(g, 0.05, 0.05, 0.05, 0, 0.2, -0.0, BRONZE, 'metal');
    cx(g, 0.04, 0.08, 0.04, 0, 0.15, 0.03, MAD_ESC);
  },
  'barrilete-vapor': (g, s) => {
    barrilV(g, 0, 0, 0.5, 0.25, '#7a4a2a', '#3a3a3a');
    ci(g, 0.03, 0.03, 0.16, 0.0, 0.5, 0.0, '#8a8a92', 'metal', 8);
    brilho(g, 0.07, 0.07, 0.04, 0.0, 0.72 + s() * 0.02, 0.0, '#e8f2f4');
    cx(g, 0.1, 0.03, 0.03, 0.2, 0.3, 0.2, '#8a8a92', 'metal');
    cx(g, 0.03, 0.1, 0.03, 0.27, 0.22, 0.2, '#8a8a92', 'metal');
  },
  'barris-vinho': (g) => {
    barrilV(g, -0.24, -0.08, 0.72, 0.26, '#7a3a3a', '#4a4a50');
    barrilV(g, 0.26, 0.1, 0.6, 0.23, '#8a5a30');
    barrilV(g, 0.0, 0.3, 0.4, 0.18, '#8a5a30');
    cx(g, 0.05, 0.05, 0.06, -0.24, 0.3, 0.2, BRONZE, 'metal');
    cx(g, 0.2, 0.14, 0.02, 0.26, 0.32, 0.33, '#a83a4a', 'pano');
  },
  'bastidor-rede': (g, s) => {
    for (const sx of [-1, 1]) cx(g, 0.07, 1.3, 0.07, sx * 0.44, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.07, 0.07, 0, 1.3, 0, MAD, 'madeira');
    cx(g, 0.96, 0.07, 0.07, 0, 0.5, 0, MAD, 'madeira');
    cx(g, 0.1, 0.05, 0.5, -0.44, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.05, 0.5, 0.44, 0, 0, MAD_ESC, 'madeira');
    for (let k = 0; k < 9; k++) cx(g, 0.012, 0.8, 0.012, -0.38 + k * 0.095, 0.55, 0.0, '#c8b890');
    for (let k = 0; k < 8; k++) cx(g, 0.84, 0.012, 0.012, 0, 0.58 + k * 0.1, 0.0, '#c8b890');
    for (let k = 0; k < 3; k++) cx(g, 0.05, 0.05, 0.05, -0.3 + s() * 0.6, 0.6 + s() * 0.6, 0.02, '#d8d0b8', 'palha');
    cx(g, 0.2, 0.08, 0.1, 0.3, 0.0, 0.25, '#c8b890', 'palha');
  },
  // ---- baus
  'bau-brutus': bauV('#5a3a28', '#7a4a34', '#2a2a30', '#c8c0b0', (g) => {
    cx(g, 0.18, 0.08, 0.02, 0, 0.5, 0.33, '#a83a2a');
    cx(g, 0.1, 0.1, 0.03, 0, 0.18, 0.34, '#9a9aa4', 'metal');
  }),
  'bau-cassius': bauV('#6a3a1e', '#8a5030', '#3a1a0a'),
  'bau-helios': bauV('#8a5a2a', '#a87038', '#c8a030', OURO, (g) => {
    for (let k = 0; k < 3; k++) cx(g, 0.04, 0.04, 0.02, -0.1 + k * 0.1, 0.1, 0.34, OURO, 'metal');
  }),
  'bau-octavius': bauV('#3a4a5a', '#5a6a7a', '#2a3440', '#9a9aa4', (g) => {
    cx(g, 0.5, 0.02, 0.02, 0, 0.3, 0.33, '#2a3440');
  }),
  'bau-pecas': bauV('#7a3a2a', '#9a4a34', '#4a4a50', BRONZE, (g) => {
    cx(g, 0.1, 0.06, 0.1, -0.2, 0.62, 0.05, '#8a8a92', 'metal');
    cx(g, 0.04, 0.1, 0.04, 0.2, 0.62, 0.0, '#8a8a92', 'metal');
  }),
  bauleiros: (g, s) => {
    bauV('#6a4424', '#8a6440', FERRO)((() => { const q = new THREE.Group(); q.scale.set(0.9, 0.9, 0.9); q.position.set(0, 0, 0.12); g.add(q); return q; })(), s);
    const alto = new THREE.Group();
    alto.scale.set(0.7, 0.7, 0.7);
    alto.position.set(-0.05, 0.4, -0.15);
    g.add(alto);
    bauV('#5a3a1e', '#7a5430', FERRO)(alto, s);
  },
  'bebedouro-aves': (g, s) => {
    cx(g, 0.9, 0.16, 0.28, 0, 0, 0.0, '#8a6a4a', 'madeira');
    cx(g, 0.8, 0.02, 0.2, 0, 0.16, 0.0, '#5a3a1e', 'madeira');
    brilho(g, 0.78, 0.02, 0.18, 0, 0.14, 0.0, LIQ);
    for (const sx of [-1, 1]) cx(g, 0.05, 0.28, 0.3, sx * 0.43, 0, 0, MAD_ESC, 'madeira');
    for (let k = 0; k < 3; k++) {
      const x = -0.3 + k * 0.3;
      cx(g, 0.1, 0.1, 0.12, x, 0.0, 0.3 + (s() - 0.5) * 0.1, k % 2 ? '#e8e0d0' : '#a07a4a', 'pano');
      cx(g, 0.06, 0.06, 0.06, x, 0.1, 0.36, k % 2 ? '#e8e0d0' : '#a07a4a');
      cx(g, 0.03, 0.02, 0.04, x, 0.12, 0.42, '#e8a030');
    }
  },
  'beliche-rachado': (g) => {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 1.6, 0.07, sx * 0.42, 0, sz * 0.44, '#5a4a3a', 'madeira');
    cx(g, 0.88, 0.1, 0.94, 0, 0.2, 0, '#6a5a4a', 'madeira');
    cx(g, 0.8, 0.1, 0.86, 0, 0.3, 0, '#c8c0a8', 'pano');
    // andar de cima com tabua quebrada pendurada
    cx(g, 0.88, 0.1, 0.5, 0, 0.95, -0.22, '#6a5a4a', 'madeira');
    cx(g, 0.3, 0.1, 0.3, -0.28, 0.95, 0.22, '#6a5a4a', 'madeira');
    cx(g, 0.5, 0.06, 0.2, 0.2, 0.7, 0.35, '#5a4a3a', 'madeira').rotation.x = 0.7;
    cx(g, 0.8, 0.1, 0.5, 0, 1.05, -0.22, '#8a8a78', 'pano');
    cx(g, 0.06, 0.3, 0.02, 0.1, 0.95, 0.0, '#2a1a0a');
    cx(g, 0.2, 0.12, 0.1, 0.0, 0.0, 0.3, '#5a4a3a', 'madeira');
  },
  'berco-vazio': (g) => {
    for (const sx of [-1, 1]) {
      cx(g, 0.06, 0.04, 0.7, sx * 0.3, 0.0, 0, MAD_ESC, 'madeira');
      cx(g, 0.05, 0.36, 0.05, sx * 0.3, 0.04, -0.28, MAD_CL, 'madeira');
      cx(g, 0.05, 0.36, 0.05, sx * 0.3, 0.04, 0.28, MAD_CL, 'madeira');
      for (let k = 0; k < 4; k++) cx(g, 0.03, 0.22, 0.03, sx * 0.3, 0.2, -0.18 + k * 0.12, MAD_CL, 'madeira');
      cx(g, 0.05, 0.05, 0.62, sx * 0.3, 0.42, 0, MAD, 'madeira');
    }
    cx(g, 0.56, 0.12, 0.62, 0, 0.1, 0, MAD_CL, 'madeira');
    cx(g, 0.5, 0.06, 0.5, 0, 0.22, 0.0, '#f0e8d0', 'pano');
    cx(g, 0.5, 0.36, 0.04, 0, 0.08, -0.3, MAD, 'madeira');
    cx(g, 0.3, 0.02, 0.2, 0, 0.28, 0.1, '#e8e0d0', 'pano');
  },
  'biga-quebrada': (g) => {
    cx(g, 0.62, 0.06, 0.52, 0, 0.26, 0.05, MAD, 'madeira');
    cx(g, 0.62, 0.34, 0.05, 0, 0.3, -0.2, MAD_CL, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.05, 0.34, 0.4, sx * 0.31, 0.3, 0.02, MAD_CL, 'madeira');
    cx(g, 0.62, 0.06, 0.04, 0, 0.5, 0.0, BRONZE, 'metal');
    // roda inteira e roda sem raios
    ciDeitado(g, 0.3, 0.07, 0.4, 0.0, 0.1, MAD_ESC, 'madeira');
    ciDeitado(g, 0.04, 0.12, 0.4, 0.26, 0.1, FERRO, 'metal');
    for (let k = 0; k < 4; k++) {
      const r = cx(g, 0.03, 0.5, 0.03, 0.4, 0.0, 0.1, MAD_CL, 'madeira');
      r.rotation.x = (k / 4) * Math.PI;
      r.position.y = 0.3;
    }
    cx(g, 0.5, 0.05, 0.05, -0.32, 0.0, 0.25, MAD_ESC, 'madeira').rotation.z = 0.3;
    cx(g, 0.05, 0.05, 0.7, -0.1, 0.12, 0.2, MAD, 'madeira').rotation.y = 0.5;
    cx(g, 0.2, 0.1, 0.06, -0.3, 0.0, 0.4, MAD_CL, 'madeira');
  },
  bigorna: (g) => {
    ci(g, 0.22, 0.26, 0.36, 0, 0, 0, '#7a5a3a', 'madeira', 10);
    cx(g, 0.24, 0.08, 0.16, 0, 0.36, 0, '#4a4a52', 'metal');
    cx(g, 0.4, 0.1, 0.18, 0, 0.44, 0, '#5a5a62', 'metal');
    cx(g, 0.52, 0.04, 0.2, 0, 0.54, 0, '#7a7a84', 'metal');
    cx(g, 0.2, 0.05, 0.12, 0.34, 0.5, 0, '#5a5a62', 'metal');
    cx(g, 0.04, 0.04, 0.04, -0.1, 0.58, 0, '#3a3a40');
    cx(g, 0.12, 0.02, 0.04, 0.5 - 0.5, 0.58, 0.05, '#e05a1a');
    cx(g, 0.04, 0.3, 0.04, -0.34, 0.0, 0.3, MAD, 'madeira');
    cx(g, 0.14, 0.08, 0.06, -0.34, 0.3, 0.3, FERRO, 'metal');
  },
  'boia-cortica': (g) => {
    const a = ci(g, 0.3, 0.3, 0.14, 0, 0.1, 0, '#c8a060', 'palha', 14);
    a.rotation.x = 0;
    ci(g, 0.14, 0.14, 0.16, 0, 0.1, 0, '#3a2a1a', 'liso', 10);
    ci(g, 0.31, 0.31, 0.03, 0, 0.16, 0, '#c84a3a', 'pano', 14);
    cx(g, 0.04, 0.3, 0.04, 0.0, 0.1, 0.28, '#d8c8a0', 'palha');
    cx(g, 0.5, 0.04, 0.04, 0.0, 0.0, 0.3, '#d8d0b8', 'palha');
  },
  boias: (g, s) => {
    for (let k = 0; k < 3; k++) {
      const x = -0.28 + k * 0.28;
      ci(g, 0.1, 0.12, 0.08, x, 0.0, 0.1 + (s() - 0.5) * 0.2, '#c8a060', 'palha', 10);
      ci(g, 0.13, 0.13, 0.08, x, 0.06, 0.1, k % 2 ? '#c84a3a' : '#e8e0d0', 'palha', 10);
      ci(g, 0.1, 0.07, 0.08, x, 0.14, 0.1, '#c8a060', 'palha', 10);
      cx(g, 0.02, 0.1, 0.02, x, 0.22, 0.1, '#d8d0b8');
    }
    cx(g, 0.9, 0.02, 0.03, 0, 0.0, -0.2, '#c8b890', 'palha');
    cx(g, 0.1, 0.16, 0.1, -0.35, 0.0, -0.3, '#c8a060', 'palha');
    cx(g, 0.1, 0.12, 0.1, 0.0, 0.0, -0.32, '#e8e0d0', 'palha');
  },
  'boneco-corda': (g) => {
    ci(g, 0.2, 0.22, 0.05, 0, 0, 0, MAD_ESC, 'madeira', 10);
    cx(g, 0.07, 1.0, 0.07, 0, 0.05, 0, MAD, 'madeira');
    cx(g, 0.28, 0.4, 0.2, 0, 0.55, 0, '#c8a040', 'palha');
    for (let k = 0; k < 4; k++) cx(g, 0.3, 0.02, 0.22, 0, 0.6 + k * 0.09, 0, '#8a6a2a', 'palha');
    cx(g, 0.16, 0.16, 0.16, 0, 0.98, 0, '#d8b050', 'palha');
    cx(g, 0.03, 0.03, 0.02, -0.04, 1.06, 0.09, '#1a1410');
    cx(g, 0.03, 0.03, 0.02, 0.04, 1.06, 0.09, '#1a1410');
    cx(g, 0.4, 0.08, 0.08, 0, 0.82, 0, '#c8a040', 'palha');
    cx(g, 0.14, 0.08, 0.14, 0, 1.12, 0, '#a83a2a', 'pano');
    cx(g, 0.14, 0.02, 0.02, 0, 0.7, 0.12, '#d8d0b8');
  },
  'botas-auriga': (g) => {
    cx(g, 0.9, 0.05, 0.4, 0, 0.0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.9, 0.05, 0.4, 0, 0.3, -0.1, MAD_ESC, 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.05, 0.4, 0.4, sx * 0.44, 0, -0.1, MAD, 'madeira');
    for (let k = 0; k < 2; k++) {
      const x = -0.22 + k * 0.44;
      for (const dx of [-0.1, 0.1]) {
        cx(g, 0.14, 0.2, 0.14, x + dx, 0.35, -0.1, '#7a4a2a', 'pano');
        cx(g, 0.16, 0.08, 0.28, x + dx, 0.35, -0.04, '#5a3a1e', 'pano');
        cx(g, 0.14, 0.02, 0.14, x + dx, 0.55, -0.1, '#9a6a3a', 'pano');
      }
    }
    for (const dx of [-0.2, 0.2]) {
      cx(g, 0.14, 0.2, 0.14, dx, 0.05, -0.1, '#6a3a1e', 'pano');
      cx(g, 0.16, 0.08, 0.28, dx, 0.05, -0.04, '#4a2a14', 'pano');
    }
    cx(g, 0.2, 0.06, 0.06, 0.0, 0.05, 0.25, '#d8a838');
  },
  'braco-bronze': (g) => {
    cx(g, 0.6, 0.18, 0.5, 0, 0, 0, '#6a4424', 'madeira');
    cx(g, 0.5, 0.04, 0.4, 0, 0.18, 0, '#8a6440', 'madeira');
    ci(g, 0.1, 0.12, 0.3, 0.0, 0.22, 0, '#b8862a', 'metal', 10);
    ci(g, 0.08, 0.1, 0.26, 0.04, 0.5, 0, '#c89830', 'metal', 10);
    cx(g, 0.14, 0.1, 0.1, 0.06, 0.74, 0, '#c89830', 'metal');
    for (let k = 0; k < 4; k++) cx(g, 0.03, 0.12, 0.03, -0.0 + k * 0.045, 0.84, 0, '#e0b050', 'metal');
    cx(g, 0.03, 0.3, 0.03, -0.04, 0.25, 0.1, '#e0b050', 'metal');
    cx(g, 0.1, 0.03, 0.02, 0.0, 0.28, 0.18, '#d8b060');
  },
  'bracos-metal': (g) => {
    cx(g, 0.96, 0.14, 0.5, 0, 0.0, 0, '#5a5a5e', 'metal');
    for (let k = 0; k < 2; k++) {
      const x = -0.28 + k * 0.56;
      cx(g, 0.07, 0.4, 0.07, x, 0.14, 0, '#8a8a92', 'metal');
      ci(g, 0.07, 0.07, 0.1, x, 0.5, 0, BRONZE, 'metal', 8).rotation.z = Math.PI / 2;
      cx(g, 0.3, 0.06, 0.06, x + 0.12, 0.52, 0, '#8a8a92', 'metal');
      cx(g, 0.05, 0.12, 0.05, x + 0.28, 0.42, 0.0, '#8a8a92', 'metal');
      cx(g, 0.1, 0.03, 0.05, x + 0.28, 0.4, 0.0, '#5a5a5e', 'metal');
      ci(g, 0.04, 0.04, 0.06, x, 0.14, 0.18, '#3a3a40', 'liso', 8);
    }
    cx(g, 0.1, 0.1, 0.1, 0.0, 0.14, 0.15, BRONZE, 'metal');
  },
  'braseiro-farol': braseiroV('tripe'),
  'braseiro-pedras': braseiroV('pedras'),
  'busto-poeta': (g) => busto(g, 0, 0, 0.62, '#d8d4c8', true),
  'bustos-oradores': (g) => {
    busto(g, -0.26, 0.0, 0.5, '#d8d4c8');
    busto(g, 0.26, 0.0, 0.5, '#c8c4b8');
    cx(g, 0.9, 0.05, 0.4, 0, 0.0, 0.0, '#8a8478', 'pedra');
    void g;
  },
  'cadeira-barbeiro': (g) => {
    ci(g, 0.2, 0.26, 0.05, 0, 0, 0.05, '#4a4a52', 'metal', 10);
    ci(g, 0.06, 0.06, 0.3, 0, 0.05, 0.05, '#7a7a84', 'metal', 8);
    cx(g, 0.5, 0.1, 0.46, 0, 0.35, 0.05, '#8a2a2a', 'pano');
    cx(g, 0.52, 0.04, 0.48, 0, 0.33, 0.05, '#5a1a1a', 'madeira');
    cx(g, 0.46, 0.6, 0.1, 0, 0.45, -0.2, '#8a2a2a', 'pano');
    cx(g, 0.2, 0.18, 0.12, 0, 0.98, -0.2, '#8a2a2a', 'pano');
    for (const sx of [-1, 1]) {
      cx(g, 0.06, 0.04, 0.34, sx * 0.3, 0.55, 0.02, MAD_ESC, 'madeira');
      cx(g, 0.05, 0.2, 0.05, sx * 0.3, 0.38, 0.14, MAD_ESC, 'madeira');
    }
    cx(g, 0.36, 0.04, 0.16, 0, 0.12, 0.34, '#4a4a52', 'metal');
    cx(g, 0.04, 0.2, 0.04, 0, 0.12, 0.28, '#7a7a84', 'metal');
    cx(g, 0.36, 0.12, 0.02, 0, 0.7, -0.14, '#f0ece4', 'pano');
  },
  cadinho: (g) => {
    cx(g, 0.6, 0.3, 0.5, 0, 0, 0, '#5a4a3a', 'pedra');
    cx(g, 0.5, 0.04, 0.4, 0, 0.3, 0, '#2a2420', 'pedra');
    ci(g, 0.17, 0.12, 0.2, 0, 0.32, 0, '#3a3a3e', 'metal', 12);
    brilho(g, 0.28, 0.02, 0.28, 0, 0.5, 0, '#f0a030');
    brilho(g, 0.12, 0.02, 0.12, 0.02, 0.52, 0, '#f8e070');
    fogo(g, 0.0, 0.34, 0.26, 0.8);
    cx(g, 0.04, 0.34, 0.04, 0.3, 0.3, 0.2, MAD, 'madeira');
    cx(g, 0.1, 0.04, 0.1, 0.3, 0.62, 0.2, FERRO, 'metal');
  },
  'cadinho-bronze': (g) => {
    cx(g, 0.5, 0.26, 0.5, 0, 0, 0, '#6a6a70', 'pedra');
    for (const sx of [-1, 1]) cx(g, 0.05, 0.1, 0.5, sx * 0.22, 0.26, 0, '#5a5a5e', 'pedra');
    fogo(g, 0.0, 0.3, 0.22, 0.7);
    ci(g, 0.17, 0.12, 0.2, 0, 0.26, 0, '#3a3a3e', 'metal', 12);
    brilho(g, 0.28, 0.02, 0.28, 0, 0.44, 0, '#f0a030');
    brilho(g, 0.1, 0.02, 0.1, 0.0, 0.46, 0, '#f8e070');
    cx(g, 0.04, 0.4, 0.04, 0.34, 0.0, 0.22, MAD, 'madeira');
    cx(g, 0.3, 0.04, 0.04, 0.2, 0.36, 0.22, FERRO, 'metal');
    cx(g, 0.1, 0.06, 0.2, -0.36, 0.0, 0.2, '#b8862a', 'metal');
    cx(g, 0.1, 0.06, 0.2, -0.36, 0.06, 0.2, BRONZE, 'metal');
  },
  'caixa-cinzas': (g, s) => {
    cx(g, 0.76, 0.34, 0.6, 0, 0.0, 0, '#6a5a4a', 'madeira');
    for (const sx of [-1, 1]) cx(g, 0.05, 0.4, 0.62, sx * 0.36, 0, 0, '#4a3a2a', 'madeira');
    cx(g, 0.66, 0.04, 0.5, 0, 0.34, 0, '#8a8478', 'pedra');
    for (let k = 0; k < 5; k++) cx(g, 0.14, 0.05 + s() * 0.04, 0.12, -0.25 + k * 0.12, 0.37, (s() - 0.5) * 0.3, k % 2 ? '#a8a298' : '#7a7468', 'pedra');
    brilho(g, 0.05, 0.03, 0.05, 0.1, 0.4, 0.05, '#e05a1a');
    cx(g, 0.2, 0.2, 0.04, 0, 0.1, 0.31, '#3a2a1a', 'madeira');
    cx(g, 0.2, 0.04, 0.2, 0.46 - 0.2, 0.0, 0.4, '#5a5450', 'metal');
  },
  'caixa-dentes': (g, s) => {
    cx(g, 0.8, 0.4, 0.56, 0, 0.0, 0, '#6a4a2a', 'madeira');
    cx(g, 0.86, 0.04, 0.6, 0, 0.4, 0, '#3a2a1a', 'madeira');
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 3; c++) {
        cx(g, 0.22, 0.14, 0.02, -0.25 + c * 0.25, 0.04 + r * 0.17, 0.29, '#8a6a40', 'madeira');
        cx(g, 0.05, 0.03, 0.02, -0.25 + c * 0.25, 0.1 + r * 0.17, 0.31, BRONZE, 'metal');
      }
    for (let k = 0; k < 6; k++) cx(g, 0.04, 0.05, 0.04, -0.25 + k * 0.1, 0.44, (s() - 0.5) * 0.3, '#f0ece0');
    cx(g, 0.1, 0.1, 0.08, 0.3, 0.44, 0.1, '#8a8a92', 'metal');
    cx(g, 0.2, 0.01, 0.2, -0.3, 0.44, 0.1, '#e8e0d0', 'pano');
  },
};
