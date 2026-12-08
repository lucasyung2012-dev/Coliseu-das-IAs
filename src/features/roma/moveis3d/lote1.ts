import * as THREE from 'three';
import { BARRO, BRONZE, CREME, FERRO, LIVROS, MAD, MAD_CL, MAD_ESC, Modelo, PEDRA, brilho, cama, ci, ciDeitado, cx, estante, fogo, matsCaixa, naParede, tom } from './pecas';

/** Lote 1 de móveis 3D: caixas, caldeirões, camas, cestos, escadas, escudos, espelhos e miudezas. */

type G = THREE.Group;
const cl = (cor: string, k: number) => tom(cor, k).getStyle();
const OURO = '#d8a838';

// ------------------------------------------------------------------ ajudas locais
/** Disco em pé virado para +z (escudo, espelho, relógio). */
function disco(g: G, r: number, esp: number, x: number, y: number, z: number, cor: string, t: 'liso' | 'metal' | 'madeira' | 'pano' = 'liso', lados = 16) {
  const m = ci(g, r, r, esp, 0, 0, 0, cor, t, lados);
  const p = new THREE.Group();
  p.add(m);
  m.position.y = -esp / 2;
  p.rotation.x = Math.PI / 2;
  p.position.set(x, y, z);
  g.add(p);
  return p;
}

/** Engrenagem em pé virada para +z: miolo, dentes e furo. */
function engrenagem(g: G, x: number, y: number, z: number, r: number, dentes: number, cor: string, esp = 0.06) {
  disco(g, r, esp, x, y, z, cor, 'metal', 14);
  const p = new THREE.Group();
  p.rotation.x = Math.PI / 2;
  p.position.set(x, y, z);
  g.add(p);
  for (let k = 0; k < dentes; k++) {
    const a = (k / dentes) * Math.PI * 2;
    const m = cx(p, r * 0.3, esp, r * 0.3, Math.cos(a) * r, -esp / 2, Math.sin(a) * r, cor, 'metal');
    m.rotation.y = -a;
  }
  disco(g, r * 0.3, esp + 0.02, x, y, z, '#2a2a30', 'liso', 8);
}

/** Cesto com tampa aberta e coisas dentro; `topo` desenha o que fica por cima. */
const cestoCom = (dentro: string[], topo?: (g: G, s: () => number) => void, cor = '#c09a5a'): Modelo => (g, s) => {
  ci(g, 0.3, 0.24, 0.34, 0, 0, 0.02, cor, 'palha', 12);
  ci(g, 0.31, 0.31, 0.04, 0, 0.32, 0.02, cl(cor, 0.85), 'palha', 12);
  ci(g, 0.24, 0.24, 0.02, 0, 0.3, 0.02, '#4a3a28', 'liso', 12);
  for (let k = 0; k < 8; k++) {
    const a = s() * 6.28;
    const rr = s() * 0.17;
    cx(g, 0.1, 0.08 + s() * 0.05, 0.1, Math.cos(a) * rr, 0.31, 0.02 + Math.sin(a) * rr, dentro[k % dentro.length]!, 'pano');
  }
  // alça de vime
  cx(g, 0.03, 0.2, 0.03, -0.29, 0.32, 0.02, '#a07a40', 'palha');
  cx(g, 0.03, 0.2, 0.03, 0.29, 0.32, 0.02, '#a07a40', 'palha');
  cx(g, 0.6, 0.03, 0.03, 0, 0.52, 0.02, '#a07a40', 'palha');
  topo?.(g, s);
};

/** Cama com variações (coberta, madeira, enfeite). */
const camaX = (coberta: string, madeira: string, extra?: (g: G, s: () => number) => void): Modelo => (g, s) => {
  cama(coberta, madeira)(g, s);
  extra?.(g, s);
};

/** Escada de mão encostada (rumo a -z), topo a 2,2. */
function escadaMao(g: G, madeira: string, degraus = 9, larg = 0.5) {
  const ang = 0.34;
  const L = 2.35;
  for (const x of [-larg / 2, larg / 2]) {
    const m = cx(g, 0.06, L, 0.06, x, 0, 0.42, madeira, 'madeira');
    m.rotation.x = -ang;
  }
  for (let k = 0; k < degraus; k++) {
    const y = 0.2 + (k * 1.95) / (degraus - 1);
    cx(g, larg + 0.04, 0.045, 0.07, 0, y, 0.42 - y * Math.tan(ang), cl(madeira, 1.15), 'madeira');
  }
}

/** Escada reta de degraus cheios subindo para o fundo. */
function escadaReta(g: G, cor: string, t: 'pedra' | 'madeira', n: number, larg = 0.9, corrimao = false) {
  const dh = 2.2 / n;
  const dp = 1 / n;
  for (let k = 0; k < n; k++) {
    const z = 0.5 - dp * (k + 0.5);
    cx(g, larg, dh * (k + 1), dp, 0, 0, z, k % 2 ? cor : cl(cor, 0.93), t);
    cx(g, larg + 0.02, 0.02, dp + 0.01, 0, dh * (k + 1), z, cl(cor, 1.18), t);
  }
  for (const x of [-larg / 2 - 0.03, larg / 2 + 0.03]) cx(g, 0.06, 2.2, 0.06, x, 0, -0.47, cl(cor, 0.7), t);
  if (corrimao) for (const x of [-larg / 2 - 0.03, larg / 2 + 0.03]) {
    const m = cx(g, 0.04, 2.4, 0.04, x, 0.42, 0.45, MAD_ESC, 'madeira');
    m.rotation.x = -Math.atan(2.1 / 0.95);
  }
}

/** Escudo na parede. */
function escudoParede(g: G, y: number, fn: (g: G) => void) {
  const p = new THREE.Group();
  p.position.set(0, y, naParede + 0.04);
  fn(p);
  g.add(p);
}

/** Coluna redonda com base e capitel. */
function coluna(g: G, cor: string, alto: number, estrias = true) {
  cx(g, 0.62, 0.12, 0.62, 0, 0, 0, cl(cor, 0.9), 'pedra');
  ci(g, 0.28, 0.3, 0.1, 0, 0.12, 0, cl(cor, 1.05), 'pedra', 14);
  ci(g, 0.22, 0.26, alto - 0.5, 0, 0.22, 0, cor, 'pedra', 14);
  if (estrias) for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.3;
    cx(g, 0.03, alto - 0.7, 0.03, Math.cos(a) * 0.235, 0.3, Math.sin(a) * 0.235, cl(cor, 0.78), 'pedra');
  }
  ci(g, 0.3, 0.22, 0.12, 0, alto - 0.28, 0, cl(cor, 1.08), 'pedra', 14);
  cx(g, 0.66, 0.16, 0.66, 0, alto - 0.16, 0, cl(cor, 0.95), 'pedra');
}

/** Pilha de canos deitados. */
const cano = (g: G, x: number, y: number, z: number, comp: number, cor: string, r = 0.07) => {
  const c = ciDeitado(g, r, comp, x, y, z, cor, 'metal');
  return c;
};

const coroa = (g: G, y: number, cor: string, folhas: boolean, flores: string[] | null, s: () => number) => {
  // anel de coroa deitado sobre uma base baixa (suporte) e pontas
  ci(g, 0.06, 0.1, 0.08, 0, 0, 0, MAD_ESC, 'madeira');
  ci(g, 0.3, 0.3, 0.07, 0, y, 0, cor, folhas ? 'pano' : 'metal', 14);
  ci(g, 0.21, 0.21, 0.09, 0, y - 0.01, 0, '#1a1410', 'liso', 14);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const c2 = flores ? flores[k % flores.length]! : cor;
    cx(g, 0.07, folhas ? 0.1 : 0.2, 0.07, Math.cos(a) * 0.26, y + 0.04, Math.sin(a) * 0.26, c2, folhas ? 'pano' : 'metal');
  }
  void s;
};

// ------------------------------------------------------------------ os modelos
export const MODELOS_LOTE_1: Record<string, Modelo> = {
  // ---------------- caixas pequenas
  'caixa-ferramentas-fio': (g, s) => {
    cx(g, 0.6, 0.2, 0.4, 0, 0, 0.02, '#7a5a34', 'madeira');
    cx(g, 0.52, 0.04, 0.32, 0, 0.19, 0.02, '#2a1c10');
    cx(g, 0.04, 0.22, 0.04, -0.28, 0.19, 0.02, MAD_ESC);
    ci(g, 0.015, 0.015, 0.34, 0, 0.3, 0, '#8a5a32', 'madeira');
    cx(g, 0.04, 0.34, 0.04, 0, 0.19, 0.02, MAD_ESC, 'madeira');
    // martelo, alicate e novelo de fio
    cx(g, 0.04, 0.03, 0.26, -0.15, 0.22, 0.06, MAD, 'madeira');
    cx(g, 0.12, 0.06, 0.07, -0.15, 0.22, -0.08, FERRO, 'metal');
    cx(g, 0.03, 0.02, 0.2, 0.05, 0.22, 0.04, '#a02a2a');
    cx(g, 0.03, 0.02, 0.2, 0.09, 0.22, 0.04, FERRO, 'metal');
    ci(g, 0.1, 0.1, 0.1, 0.18, 0.2, 0.02, '#c8a040', 'pano', 10);
    for (let k = 0; k < 3; k++) ci(g, 0.103, 0.103, 0.015, 0.18, 0.23 + k * 0.025, 0.02, '#e8c860', 'pano', 10);
    cx(g, 0.5, 0.015, 0.015, 0, 0.12, 0.23, BRONZE, 'metal');
    void s;
  },
  'caixa-iscas': (g, s) => {
    cx(g, 0.58, 0.22, 0.4, 0, 0, 0, '#6a5a3a', 'madeira');
    cx(g, 0.5, 0.03, 0.32, 0, 0.21, 0, '#3a2a1a', 'liso');
    for (let k = 0; k < 7; k++) cx(g, 0.1 + s() * 0.05, 0.025, 0.03, -0.2 + s() * 0.38, 0.23, -0.1 + s() * 0.2, k % 2 ? '#c8786a' : '#8a5a3a', 'pano');
    for (const x of [-0.18, 0.04]) cx(g, 0.012, 0.012, 0.1, x, 0.24, 0.1, '#c8c8d0', 'metal');
    ci(g, 0.07, 0.07, 0.16, 0.2, 0.0, 0.34, '#7ab0c8', 'liso', 10);
    ci(g, 0.075, 0.075, 0.03, 0.2, 0.16, 0.34, MAD_CL, 'madeira', 10);
    cx(g, 0.16, 0.04, 0.1, -0.22, 0.0, 0.34, '#b8b0a0', 'pano');
    cx(g, 0.04, 0.04, 0.34, 0.31, 0.2, 0, MAD_ESC, 'madeira');
  },
  'caixa-lembrancas': (g) => {
    cx(g, 0.56, 0.26, 0.4, 0, 0, 0, '#8a4a3a', 'madeira');
    for (const z of [-0.205, 0.205]) cx(g, 0.58, 0.04, 0.012, 0, 0.12, z, OURO, 'metal');
    const tampa = cx(g, 0.58, 0.1, 0.42, 0, 0.26, 0, '#a85a44', 'madeira');
    tampa.rotation.x = -0.12;
    cx(g, 0.5, 0.03, 0.32, 0, 0.25, 0, '#e8d8b8', 'pano');
    cx(g, 0.07, 0.07, 0.03, 0, 0.18, 0.21, OURO, 'metal');
    // fitas, medalhão e pedras guardados
    cx(g, 0.12, 0.02, 0.03, -0.12, 0.28, 0.06, '#c83a5a', 'pano');
    ci(g, 0.05, 0.05, 0.02, 0.1, 0.28, -0.04, OURO, 'metal', 10);
    cx(g, 0.04, 0.04, 0.04, 0.17, 0.28, 0.08, '#3a8ac8');
    cx(g, 0.05, 0.03, 0.04, -0.2, 0.28, -0.08, '#3a9a5a');
  },
  'caixa-musica': (g) => {
    cx(g, 0.5, 0.24, 0.36, 0, 0, 0, '#8a4a5a', 'madeira');
    cx(g, 0.54, 0.05, 0.4, 0, 0.24, 0, '#a85a6a', 'madeira');
    const tampa = cx(g, 0.5, 0.04, 0.34, 0, 0.29, -0.1, '#a85a6a', 'madeira');
    tampa.rotation.x = -0.9;
    cx(g, 0.44, 0.012, 0.28, 0, 0.255, 0, '#1a1410');
    // cilindro com pontas e pente metálico
    ciDeitado(g, 0.04, 0.34, 0, 0.26, 0.05, BRONZE, 'metal');
    cx(g, 0.34, 0.03, 0.04, 0, 0.26, 0.12, '#c8c8d0', 'metal');
    // manivela
    cx(g, 0.04, 0.04, 0.05, 0.3, 0.13, 0, FERRO);
    cx(g, 0.03, 0.1, 0.03, 0.34, 0.13, 0.04, BRONZE, 'metal');
    // bailarina
    cx(g, 0.03, 0.1, 0.03, -0.12, 0.28, 0, '#f0e0e0');
    cx(g, 0.08, 0.03, 0.04, -0.12, 0.36, 0, '#d86a8a', 'pano');
    for (const x of [-0.2, 0.2]) cx(g, 0.05, 0.03, 0.05, x, 0, 0.14, MAD_ESC);
  },
  'caixa-parafusos': (g, s) => {
    cx(g, 0.64, 0.18, 0.42, 0, 0, 0, '#6a6a72', 'metal');
    cx(g, 0.58, 0.02, 0.36, 0, 0.17, 0, '#2a2a30');
    for (const x of [-0.1, 0.1]) cx(g, 0.02, 0.1, 0.36, x, 0.12, 0, '#8a8a92', 'metal');
    cx(g, 0.58, 0.1, 0.02, 0, 0.12, 0, '#8a8a92', 'metal');
    for (let k = 0; k < 14; k++) {
      const x = -0.26 + (k % 3) * 0.19 + s() * 0.06;
      const z = -0.12 + (k % 2) * 0.22 + s() * 0.04;
      cx(g, 0.025, 0.02 + s() * 0.02, 0.025, x, 0.18, z, k % 3 ? '#c8c8d0' : '#b88a40', 'metal');
    }
    cx(g, 0.06, 0.04, 0.03, 0.34, 0.0, 0.1, '#c8c8d0', 'metal');
    cx(g, 0.03, 0.16, 0.03, 0.4, 0.0, -0.1, '#a83a2a');
  },

  // ---------------- caldeirões
  'caldeirao-sopa': (g, s) => {
    for (const a of [0, 2.1, 4.2]) cx(g, 0.05, 0.3, 0.05, Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28, FERRO, 'metal');
    fogo(g, 0, 0, 0, 1.3);
    ci(g, 0.36, 0.28, 0.42, 0, 0.2, 0, '#2a2a2e', 'metal', 14);
    ci(g, 0.38, 0.38, 0.04, 0, 0.58, 0, '#3a3a40', 'metal', 14);
    ci(g, 0.31, 0.31, 0.02, 0, 0.58, 0, '#c88a3a', 'liso', 14);
    for (let k = 0; k < 6; k++) cx(g, 0.05, 0.03, 0.05, (s() - 0.5) * 0.4, 0.6, (s() - 0.5) * 0.4, k % 2 ? '#e86a2a' : '#6a9a3a', 'pano');
    const c = cx(g, 0.03, 0.55, 0.03, 0.12, 0.45, 0.1, MAD, 'madeira');
    c.rotation.z = -0.35;
    ci(g, 0.07, 0.04, 0.05, 0.3, 0.97, 0.1, MAD, 'madeira', 8);
    // vapor
    brilho(g, 0.05, 0.1, 0.05, -0.05, 0.75, 0.02, '#f0f0f0');
    brilho(g, 0.04, 0.08, 0.04, 0.06, 0.9, -0.03, '#e8e8e8');
  },
  'caldeirao-tinta': (g) => {
    for (const a of [0.5, 2.6, 4.7]) cx(g, 0.05, 0.22, 0.05, Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26, FERRO, 'metal');
    ci(g, 0.34, 0.26, 0.42, 0, 0.16, 0, '#3a3a42', 'metal', 14);
    ci(g, 0.36, 0.36, 0.04, 0, 0.55, 0, '#4a4a52', 'metal', 14);
    brilho(g, 0.6, 0.02, 0.6, 0, 0.57, 0, '#7a3a9a');
    ci(g, 0.1, 0.1, 0.02, 0.1, 0.58, 0.05, '#a05ac8', 'liso', 8);
    const v = cx(g, 0.04, 0.7, 0.04, -0.1, 0.4, 0.05, MAD_CL, 'madeira');
    v.rotation.z = 0.4;
    // panos tingidos pendurados na borda
    cx(g, 0.14, 0.3, 0.03, 0.3, 0.3, 0.2, '#7a3a9a', 'pano');
    cx(g, 0.12, 0.22, 0.03, -0.3, 0.38, 0.2, '#3a6aa8', 'pano');
    ci(g, 0.08, 0.08, 0.1, 0.34, 0, -0.3, '#a83a2a', 'liso', 8);
    ci(g, 0.08, 0.08, 0.1, 0.2, 0, -0.38, '#3a6aa8', 'liso', 8);
  },

  // ---------------- camas
  'cama-aquario': camaX('#3a8a9a', MAD_ESC, (g) => {
    cx(g, 0.2, 0.12, 0.16, 0.28, 0.0, 0.52, '#6a8a9a', 'pedra');
    brilho(g, 0.16, 0.08, 0.12, 0.28, 0.1, 0.52, '#4ab0d0');
    cx(g, 0.06, 0.05, 0.03, 0.28, 0.18, 0.5, '#e87a3a');
  }),
  'cama-auriga': camaX('#a83a2a', MAD, (g) => {
    cx(g, 0.5, 0.03, 0.14, 0, 0.55, 0.38, '#c8a040', 'pano');
    cx(g, 0.06, 0.5, 0.06, 0.3, 0.0, 0.5, MAD_ESC);
    cx(g, 0.2, 0.04, 0.2, 0.3, 0.5, 0.5, '#8a6a3a', 'pano');
  }),
  'cama-bibliotecaria': camaX('#4a6a4a', MAD_CL, (g, s) => {
    for (let k = 0; k < 4; k++) cx(g, 0.2, 0.05, 0.14, 0.34, k * 0.05, 0.5, LIVROS[Math.floor(s() * LIVROS.length)]!, 'pano');
    cx(g, 0.18, 0.04, 0.12, 0, 0.46, 0.2, '#d8c8a0', 'pano');
  }),
  'cama-cassius': camaX('#2a3a6a', '#4a3020', (g) => {
    cx(g, 0.06, 0.1, 0.06, -0.52, 0.1, 0.0, OURO, 'metal');
    cx(g, 0.5, 0.02, 0.3, 0, 0.485, 0.22, OURO, 'pano');
    cx(g, 0.06, 0.78, 0.06, 0.46, 0.0, -0.44, OURO, 'metal');
    cx(g, 0.06, 0.78, 0.06, -0.46, 0.0, -0.44, OURO, 'metal');
  }),
  'cama-doente': camaX('#8a8a7a', MAD_ESC, (g) => {
    ci(g, 0.1, 0.08, 0.14, 0.36, 0, 0.5, BARRO, 'liso', 10);
    brilho(g, 0.14, 0.01, 0.14, 0.36, 0.14, 0.5, '#6aa0c8');
    cx(g, 0.2, 0.03, 0.14, 0, 0.47, -0.3, '#c8d0c0', 'pano');
    cx(g, 0.1, 0.1, 0.1, -0.35, 0.0, 0.5, '#d8c8a0', 'pano');
    ci(g, 0.05, 0.05, 0.12, -0.5, 0.0, 0.2, '#5a7a4a', 'liso', 8);
  }),
  'cama-escrivao': camaX('#6a5a3a', MAD, (g) => {
    cx(g, 0.34, 0.015, 0.24, 0, 0.485, 0.24, '#f0e8d0', 'pano');
    ciDeitado(g, 0.02, 0.2, 0.1, 0.5, 0.22, '#2a2a2a');
    cx(g, 0.04, 0.08, 0.04, 0.5, 0, 0.5, '#2a2a3a');
  }),
  'cama-faroleiro': camaX('#4a6a8a', MAD_ESC, (g) => {
    cx(g, 0.1, 0.2, 0.1, 0.5, 0, 0.42, FERRO, 'metal');
    brilho(g, 0.07, 0.1, 0.07, 0.5, 0.22, 0.42, '#ffd060');
    cx(g, 0.2, 0.02, 0.14, 0.5, 0.2, 0.42, BRONZE, 'metal');
    cx(g, 0.5, 0.08, 0.08, 0, 0.5, 0.5, '#2a4a6a', 'pano');
  }),
  'cama-grande': (g) => {
    pernasLarga(g);
    cx(g, 1.0, 0.14, 1.0, 0, 0.16, 0, MAD, 'madeira');
    cx(g, 1.0, 0.7, 0.08, 0, 0, -0.46, MAD, 'madeira');
    cx(g, 1.04, 0.06, 0.1, 0, 0.7, -0.46, MAD_CL, 'madeira');
    cx(g, 0.92, 0.14, 0.92, 0, 0.3, 0.02, CREME, 'pano');
    for (const x of [-0.24, 0.24]) cx(g, 0.4, 0.1, 0.2, x, 0.43, -0.3, '#f8f4ea', 'pano');
    cx(g, 0.96, 0.06, 0.52, 0, 0.42, 0.2, '#8a3a4a', 'pano');
    cx(g, 0.96, 0.14, 0.04, 0, 0.3, 0.49, '#8a3a4a', 'pano');
    cx(g, 0.5, 0.04, 0.24, 0, 0.48, 0.1, '#c8a040', 'pano');
    cx(g, 0.96, 0.4, 0.06, 0, 0, 0.47, MAD, 'madeira');
  },
  'cama-helios': camaX('#c89a2a', '#6a4a2a', (g) => {
    disco(g, 0.12, 0.03, 0, 0.55, -0.39, OURO, 'metal', 12);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28;
      cx(g, 0.03, 0.08, 0.03, Math.cos(a) * 0.17, 0.51 + Math.sin(a) * 0.17, -0.38, OURO, 'metal');
    }
  }),
  'cama-lumen': camaX('#5a4a8a', MAD_CL, (g) => {
    cx(g, 0.1, 0.16, 0.1, 0.52, 0, 0.3, MAD_ESC);
    brilho(g, 0.07, 0.1, 0.07, 0.52, 0.18, 0.3, '#ffe080');
    cx(g, 0.5, 0.03, 0.04, 0, 0.5, 0.5, '#3a2a5a', 'pano');
  }),
  'cama-octavius': camaX('#8a2a2a', '#4a2a1a', (g) => {
    cx(g, 0.4, 0.02, 0.4, 0, 0.485, 0.2, OURO, 'pano');
    for (const x of [-0.45, 0.45]) ci(g, 0.04, 0.04, 0.9, x, 0, -0.44, OURO, 'metal', 8);
    ci(g, 0.06, 0.06, 0.05, -0.45, 0.9, -0.44, OURO, 'metal', 8);
    ci(g, 0.06, 0.06, 0.05, 0.45, 0.9, -0.44, OURO, 'metal', 8);
  }),
  'camas-viajantes': (g) => {
    for (const [z, cor, rot] of [[-0.22, '#6a5a3a', 0], [0.24, '#4a6a5a', 0]] as const) {
      cx(g, 0.84, 0.05, 0.38, 0, 0, z, '#a08a58', 'palha');
      cx(g, 0.8, 0.1, 0.34, 0, 0.05, z, cor, 'pano');
      cx(g, 0.2, 0.09, 0.3, -0.3, 0.15, z, '#e8e0d0', 'pano');
      cx(g, 0.5, 0.04, 0.34, 0.12, 0.15, z, cl(cor, 1.2), 'pano');
      void rot;
    }
    ciDeitado(g, 0.07, 0.3, 0.3, 0.0, 0.02, '#8a6a3a', 'pano');
    cx(g, 0.2, 0.18, 0.1, -0.35, 0.0, 0.48, '#7a5a34', 'pano');
  },

  // ---------------- canecas e canos
  'canecas-azuis': (g, s) => {
    for (const [x, z] of [[-0.25, -0.12], [0.02, -0.2], [0.26, -0.05], [-0.12, 0.16], [0.18, 0.2]] as const) {
      const h = 0.14 + s() * 0.05;
      ci(g, 0.07, 0.06, h, x, 0, z, '#2a5aa8', 'liso', 10);
      ci(g, 0.052, 0.052, 0.01, x, h, z, '#1a2a4a', 'liso', 10);
      cx(g, 0.03, 0.08, 0.03, x + 0.09, 0.03, z, '#2a5aa8');
      ci(g, 0.072, 0.072, 0.012, x, h - 0.03, z, '#e8e0d0', 'liso', 10);
    }
  },
  'cano-chumbo': (g) => {
    cano(g, 0, 0.0, -0.1, 1.0, '#7a7a86', 0.1);
    cano(g, 0, 0.0, 0.14, 1.0, '#6a6a76', 0.1);
    cano(g, 0, 0.2, 0.02, 1.0, '#8a8a96', 0.1);
    for (const x of [-0.5, 0.5]) ci(g, 0.12, 0.12, 0.05, x, 0, 0.02, FERRO, 'metal', 8).rotation.z = Math.PI / 2;
    cx(g, 0.08, 0.04, 0.5, -0.3, 0, 0.02, '#4a4a52', 'metal');
    cx(g, 0.08, 0.04, 0.5, 0.3, 0, 0.02, '#4a4a52', 'metal');
  },
  canos: (g) => {
    const z = -0.3;
    cx(g, 0.1, 1.9, 0.1, -0.2, 0, z, '#8a6a4a', 'metal');
    cx(g, 0.1, 1.9, 0.1, 0.1, 0, z, '#7a5a3a', 'metal');
    cx(g, 0.6, 0.1, 0.1, -0.05, 1.6, z, '#8a6a4a', 'metal');
    for (const y of [0.4, 1.1, 1.7]) {
      cx(g, 0.16, 0.05, 0.16, -0.2, y, z, '#5a4a3a', 'metal');
      cx(g, 0.16, 0.05, 0.16, 0.1, y + 0.1, z, '#5a4a3a', 'metal');
    }
    cx(g, 0.1, 0.1, 0.5, 0.3, 1.6, z + 0.2, '#8a6a4a', 'metal');
    brilho(g, 0.04, 0.1, 0.04, 0.3, 1.4, z + 0.42, '#8ac0e8');
  },
  'canos-parede': (g) => {
    const z = naParede + 0.05;
    for (const [y, cor] of [[1.2, '#7a5a3a'], [1.55, '#8a6a4a']] as const) {
      cx(g, 1.0, 0.1, 0.1, 0, y, z, cor, 'metal');
      for (const x of [-0.4, 0, 0.4]) cx(g, 0.04, 0.16, 0.14, x, y - 0.03, z, FERRO, 'metal');
    }
    cx(g, 0.1, 0.5, 0.1, 0.3, 1.2, z, '#7a5a3a', 'metal');
    cx(g, 0.08, 0.08, 0.1, 0.3, 1.7, z + 0.02, '#a83a2a');
  },
  'canos-saida': (g) => {
    const z = -0.2;
    cx(g, 0.14, 1.6, 0.14, -0.15, 0, z, '#8a6a4a', 'metal');
    cx(g, 0.5, 0.14, 0.14, 0.1, 0, z, '#8a6a4a', 'metal');
    cx(g, 0.18, 0.04, 0.18, -0.15, 0.7, z, FERRO, 'metal');
    cx(g, 0.18, 0.04, 0.18, -0.15, 1.3, z, FERRO, 'metal');
    cx(g, 0.2, 0.05, 0.2, 0.35, 0, z, FERRO, 'metal');
    brilho(g, 0.5, 0.02, 0.4, 0.3, 0.0, z + 0.3, '#4a8ac0');
    brilho(g, 0.04, 0.2, 0.04, 0.34, 0.02, z + 0.1, '#8ac0e8');
  },

  'capacete-auriga': (g) => {
    cx(g, 0.5, 0.06, 0.5, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.2, 0.1, 0, 0.06, 0, MAD, 'madeira');
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), matsCaixa('#9a9aa6', 'metal')[2]!);
    m.position.set(0, 0.26, 0);
    g.add(m);
    ci(g, 0.23, 0.23, 0.08, 0, 0.18, 0, '#8a8a96', 'metal', 12);
    cx(g, 0.1, 0.16, 0.04, 0, 0.24, 0.21, '#1a1a20');
    cx(g, 0.05, 0.1, 0.5, 0, 0.44, 0, '#a83a2a');
    cx(g, 0.04, 0.08, 0.04, 0, 0.5, 0, '#c84a3a');
    for (const x of [-0.21, 0.21]) cx(g, 0.04, 0.14, 0.1, x, 0.1, 0.04, '#7a7a86', 'metal');
  },
  'carrinho-terra': (g) => {
    for (const x of [-0.3, 0.3]) {
      const r = disco(g, 0.17, 0.05, x, 0.17, 0.0, '#4a3a28', 'madeira', 12);
      void r;
      disco(g, 0.05, 0.08, x, 0.17, 0, FERRO, 'metal', 8);
    }
    cx(g, 0.6, 0.04, 0.04, 0, 0.16, 0, FERRO, 'metal');
    cx(g, 0.56, 0.3, 0.56, 0, 0.2, -0.05, '#7a5a34', 'madeira');
    cx(g, 0.5, 0.02, 0.5, 0, 0.49, -0.05, '#4a3220');
    cx(g, 0.5, 0.06, 0.4, 0, 0.5, -0.05, '#6a4a2a', 'palha');
    for (const x of [-0.12, 0.12]) {
      const c = cx(g, 0.04, 0.04, 0.5, x * 2.2, 0.22, 0.35, MAD_ESC, 'madeira');
      c.rotation.x = 0.12;
    }
    cx(g, 0.05, 0.3, 0.05, 0.0, 0.0, 0.36, MAD_ESC);
    cx(g, 0.04, 0.5, 0.04, 0.2, 0.0, -0.3, '#7a7a82', 'metal');
  },
  'carta-constelacao': (g) => {
    const z = naParede;
    cx(g, 0.92, 0.9, 0.03, 0, 0.95, z, '#2a3050', 'pano');
    cx(g, 0.96, 0.05, 0.05, 0, 0.9, z, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.05, 0.05, 0, 1.85, z, MAD_ESC, 'madeira');
    const est: [number, number][] = [[-0.3, 0.6], [-0.1, 0.8], [0.08, 0.5], [0.26, 0.75], [0.0, 0.3], [-0.28, 0.25], [0.3, 0.3]];
    est.forEach(([x, y], i) => {
      brilho(g, 0.05, 0.05, 0.02, x, 0.98 + y, z + 0.03, '#f0e8a0');
      const prox = est[(i + 1) % est.length]!;
      const dx = prox[0] - x;
      const dy = prox[1] - y;
      const l = Math.hypot(dx, dy);
      const m = brilho(g, l, 0.012, 0.01, x, 1.0 + y, z + 0.025, '#6a7ab0');
      m.position.set(x + dx / 2, 1.0 + y + dy / 2, z + 0.025);
      m.rotation.z = Math.atan2(dy, dx);
    });
    disco(g, 0.08, 0.02, 0.3, 1.7, z + 0.03, '#f0d060', 'liso', 10);
  },
  'carvao-bronze': (g, s) => carvao(g, s, '#b8803a', true),
  'carvao-ferraria': (g, s) => carvao(g, s, '#2a2a30', false),
  'casco-barco': (g) => {
    // casco virado de lado: tábuas curvas, quilha e costelas
    cx(g, 1.0, 0.08, 0.3, 0, 0, 0, MAD_ESC, 'madeira');
    for (const [z, w, h] of [[-0.26, 0.96, 0.7], [0.0, 1.0, 0.82], [0.26, 0.96, 0.66]] as const) {
      cx(g, w, h * 0.5, 0.2, 0, 0.1, z, MAD, 'madeira');
    }
    cx(g, 1.0, 0.16, 0.12, 0, 0.5, -0.1, '#6a4a2a', 'madeira');
    cx(g, 1.0, 0.16, 0.12, 0, 0.55, 0.18, '#7a5a34', 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.06, 0.72, 0.08, -0.4 + k * 0.2, 0.08, -0.34, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.05, 0.05, 0.4, -0.4 + k * 0.2, 0.68, 0.0, '#4a3220', 'madeira');
    cx(g, 0.04, 1.1, 0.04, 0.0, 0.7, -0.2, '#a08a58', 'madeira');
    cx(g, 0.5, 0.35, 0.02, 0, 1.0, -0.2, '#e8e0d0', 'pano');
    for (const x of [-0.45, 0.45]) cx(g, 0.04, 0.04, 0.04, x, 0.5, 0.26, FERRO, 'metal');
  },
  'casco-barco-fim': (g) => {
    // proa que afina em ponta
    cx(g, 0.6, 0.08, 0.5, -0.2, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.7, 0.6, 0.14, -0.15, 0.08, -0.3, MAD, 'madeira');
    cx(g, 0.7, 0.55, 0.14, -0.15, 0.08, 0.3, MAD, 'madeira');
    cx(g, 0.4, 0.5, 0.14, 0.15, 0.1, -0.18, '#7a5a34', 'madeira');
    cx(g, 0.4, 0.5, 0.14, 0.15, 0.1, 0.18, '#7a5a34', 'madeira');
    cx(g, 0.14, 0.8, 0.14, 0.38, 0.08, 0, '#6a4a2a', 'madeira');
    cx(g, 0.1, 0.16, 0.1, 0.42, 0.82, 0, BRONZE, 'metal');
    for (const z of [-0.3, 0.3]) cx(g, 0.76, 0.05, 0.16, -0.12, 0.62, z, '#5a3a1e', 'madeira');
    cx(g, 0.3, 0.1, 0.4, -0.3, 0.08, 0, '#8a6a40', 'palha');
  },
  castical: (g) => {
    ci(g, 0.14, 0.17, 0.05, 0, 0, 0, BRONZE, 'metal', 12);
    ci(g, 0.04, 0.06, 0.5, 0, 0.05, 0, BRONZE, 'metal', 8);
    ci(g, 0.08, 0.04, 0.05, 0, 0.3, 0, BRONZE, 'metal', 8);
    ci(g, 0.12, 0.06, 0.06, 0, 0.55, 0, BRONZE, 'metal', 10);
    ci(g, 0.04, 0.04, 0.2, 0, 0.61, 0, '#f0e8d0', 'liso', 8);
    brilho(g, 0.05, 0.1, 0.05, 0, 0.81, 0, '#ffd060');
    brilho(g, 0.025, 0.06, 0.025, 0, 0.9, 0, '#fff0a0');
    for (const sx of [-1, 1]) {
      cx(g, 0.16, 0.03, 0.03, sx * 0.09, 0.32, 0, BRONZE, 'metal');
      ci(g, 0.04, 0.04, 0.14, sx * 0.17, 0.35, 0, '#f0e8d0', 'liso', 8);
      brilho(g, 0.04, 0.08, 0.04, sx * 0.17, 0.5, 0, '#ffd060');
    }
  },
  catalogo: (g, s) => {
    // fichário de gavetinhas com etiquetas
    const z = -0.15;
    cx(g, 0.9, 1.0, 0.56, 0, 0.0, z, '#7a5a34', 'madeira');
    cx(g, 0.96, 0.06, 0.62, 0, 1.0, z, MAD_CL, 'madeira');
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const x = -0.31 + i * 0.31;
        const y = 0.06 + j * 0.23;
        cx(g, 0.27, 0.2, 0.03, x, y, z + 0.29, '#8a6a40', 'madeira');
        cx(g, 0.1, 0.03, 0.03, x, y + 0.11, z + 0.32, BRONZE, 'metal');
        cx(g, 0.12, 0.05, 0.01, x, y + 0.04, z + 0.315, '#e8dcc0', 'pano');
      }
    cx(g, 0.22, 0.05, 0.16, 0.2, 1.06, z, '#d8c8a0', 'pano');
    cx(g, 0.2, 0.05, 0.14, 0.2, 1.11, z, LIVROS[Math.floor(s() * 7)]!, 'pano');
  },
  catre: (g) => catreX(g, '#8a6a3a', '#a08a58', '#6a5a4a'),
  'catre-coveiro': (g) => {
    catreX(g, '#4a3a2a', '#7a6a4a', '#3a3a44');
    cx(g, 0.04, 0.5, 0.04, 0.46, 0.0, 0.5, MAD_ESC);
    cx(g, 0.18, 0.04, 0.1, 0.46, 0.5, 0.5, FERRO, 'metal');
  },
  'catre-guarda': (g) => {
    catreX(g, '#6a4a2a', '#8a7a58', '#8a3a2a');
    cx(g, 0.2, 0.2, 0.08, 0.1, 0.46, 0.3, '#a8a8b2', 'metal');
    cx(g, 0.04, 0.4, 0.04, 0.46, 0, 0.5, '#6a4a2a', 'madeira');
    cx(g, 0.12, 0.06, 0.04, 0.46, 0.4, 0.5, '#a8a8b2', 'metal');
  },
  'cercado-boi': (g) => {
    for (const x of [-0.45, 0, 0.45]) cx(g, 0.1, 0.8, 0.1, x, 0, 0.42, MAD_ESC, 'madeira');
    for (const x of [-0.45, 0.45]) cx(g, 0.1, 0.8, 0.1, x, 0, -0.42, MAD_ESC, 'madeira');
    for (const y of [0.22, 0.46, 0.7]) {
      cx(g, 1.0, 0.07, 0.05, 0, y, 0.44, MAD, 'madeira');
      cx(g, 1.0, 0.07, 0.05, 0, y, -0.44, MAD, 'madeira');
    }
    for (const y of [0.22, 0.6]) cx(g, 0.05, 0.07, 0.88, -0.46, y, 0, MAD, 'madeira');
    cx(g, 0.96, 0.02, 0.8, 0, 0.0, 0, '#7a5a34', 'palha');
    cx(g, 0.4, 0.1, 0.2, 0.2, 0.02, -0.1, '#c8a040', 'palha');
    cx(g, 0.2, 0.05, 0.14, -0.2, 0.02, 0.1, '#b88a3a', 'palha');
  },
  'cesta-oferenda': cestoCom(['#c83a3a', '#e8c840', '#6a9a3a', '#a85ac8'], (g) => {
    ci(g, 0.05, 0.05, 0.06, 0.1, 0.38, 0.1, OURO, 'metal', 8);
    cx(g, 0.1, 0.03, 0.1, -0.1, 0.4, 0.0, '#e8e0d0', 'pano');
  }),
  'cesto-cogumelos': cestoCom(['#c85a3a', '#e8d8b0', '#8a5a3a'], (g, s) => {
    for (let k = 0; k < 6; k++) {
      const x = (s() - 0.5) * 0.4;
      const z = 0.02 + (s() - 0.5) * 0.4;
      ci(g, 0.015, 0.02, 0.08, x, 0.32, z, '#e8e0c8', 'liso', 6);
      ci(g, 0.06, 0.03, 0.04, x, 0.4, z, k % 2 ? '#c8503a' : '#b08a5a', 'liso', 8);
    }
  }),
  'cesto-esquecidos': cestoCom(['#8a8a7a', '#6a5a4a', '#a89a78'], (g) => {
    cx(g, 0.2, 0.03, 0.14, 0.05, 0.4, 0, '#6a5a3a', 'pano');
    cx(g, 0.04, 0.12, 0.04, -0.12, 0.4, 0.06, '#8a5a32');
    cx(g, 0.1, 0.06, 0.08, 0.12, 0.42, -0.1, '#4a4a58', 'metal');
  }, '#9a8458'),
  'cesto-estrelas': cestoCom(['#f0d060', '#f8f0b0', '#e8c040'], (g, s) => {
    for (let k = 0; k < 5; k++) {
      const x = (s() - 0.5) * 0.4;
      const z = 0.02 + (s() - 0.5) * 0.4;
      brilho(g, 0.08, 0.02, 0.025, x, 0.42 + s() * 0.05, z, '#fff0a0');
      brilho(g, 0.025, 0.08, 0.02, x, 0.39 + s() * 0.05, z, '#fff0a0');
    }
  }, '#6a5a9a'),
  'cesto-louro': cestoCom(['#4a8a3a', '#3a7a2e', '#5a9a44'], (g, s) => {
    for (let k = 0; k < 9; k++) {
      const a = s() * 6.28;
      const rr = s() * 0.22;
      const m = cx(g, 0.04, 0.1, 0.12, Math.cos(a) * rr, 0.34, 0.02 + Math.sin(a) * rr, k % 2 ? '#3a7a2e' : '#4a8a3a', 'pano');
      m.rotation.z = (s() - 0.5) * 0.8;
    }
  }),
  'cesto-oferendas': cestoCom(['#c8962a', '#d8c8a0', '#a83a2a', '#6a9a3a'], (g) => {
    ci(g, 0.08, 0.06, 0.1, -0.1, 0.34, 0.08, BARRO, 'liso', 8);
    cx(g, 0.12, 0.1, 0.08, 0.12, 0.36, 0.0, '#e8c860', 'pano');
    ci(g, 0.05, 0.05, 0.04, 0.0, 0.44, -0.08, OURO, 'metal', 8);
  }),
  'cesto-paes': cestoCom(['#c8903a', '#d8a850', '#b88030'], (g, s) => {
    for (let k = 0; k < 4; k++) {
      ci(g, 0.07, 0.09, 0.07, (s() - 0.5) * 0.36, 0.36, 0.02 + (s() - 0.5) * 0.34, '#d89a48', 'palha', 8);
    }
    cx(g, 0.5, 0.02, 0.2, 0, 0.35, 0.18, '#f0e8d8', 'pano');
    ciDeitado(g, 0.03, 0.26, 0.0, 0.42, 0.0, '#c8903a');
  }),
  'cesto-pavios': cestoCom(['#e8e0c8', '#d8d0b0'], (g, s) => {
    for (let k = 0; k < 10; k++) cx(g, 0.02, 0.2 + s() * 0.1, 0.02, (s() - 0.5) * 0.4, 0.3, 0.02 + (s() - 0.5) * 0.4, '#f0e8d0', 'pano');
    ci(g, 0.07, 0.07, 0.07, 0.15, 0.34, 0.1, '#e8e0c8', 'pano', 8);
  }),
  'cesto-peixe': cestoCom(['#8aa0b0', '#a8b8c0', '#6a8090'], (g, s) => {
    for (let k = 0; k < 5; k++) {
      const x = (s() - 0.5) * 0.36;
      const z = 0.02 + (s() - 0.5) * 0.3;
      cx(g, 0.24, 0.06, 0.07, x, 0.36 + k * 0.01, z, k % 2 ? '#8aa0b0' : '#6a8aa0', 'metal');
      cx(g, 0.05, 0.08, 0.02, x + 0.14, 0.36 + k * 0.01, z, '#6a8aa0');
      cx(g, 0.02, 0.02, 0.02, x - 0.09, 0.42 + k * 0.01, z + 0.036, '#1a1a1a');
    }
  }, '#8a7a5a'),
  'cesto-penas': cestoCom(['#e8e0d0', '#f0d8d0'], (g, s) => {
    for (let k = 0; k < 9; k++) {
      const m = cx(g, 0.03, 0.26, 0.015, (s() - 0.5) * 0.3, 0.32, 0.02 + (s() - 0.5) * 0.3, ['#f0e8d8', '#c8506a', '#4a8ac0', '#e8c040'][k % 4]!, 'pano');
      m.rotation.z = (s() - 0.5) * 0.9;
      m.rotation.x = (s() - 0.5) * 0.6;
    }
  }),
  'cesto-petalas': cestoCom(['#e86a8a', '#f0a0b8', '#f8d0d8'], (g, s) => {
    for (let k = 0; k < 14; k++) cx(g, 0.05, 0.015, 0.05, (s() - 0.5) * 0.46, 0.35 + s() * 0.04, 0.02 + (s() - 0.5) * 0.46, ['#e86a8a', '#f0a0b8', '#f8d8e0', '#c8507a'][k % 4]!, 'pano');
  }),
  'cesto-redes': cestoCom(['#8a8a70', '#6a7a60'], (g, s) => {
    for (let k = 0; k < 5; k++) cx(g, 0.34, 0.025, 0.3, (s() - 0.5) * 0.1, 0.34 + k * 0.03, 0.02 + (s() - 0.5) * 0.1, k % 2 ? '#8a8a6a' : '#7a7a5a', 'palha');
    cx(g, 0.04, 0.04, 0.04, 0.3, 0.4, 0.2, '#c8c8d0', 'metal');
    cx(g, 0.04, 0.04, 0.04, -0.3, 0.38, -0.1, '#c8c8d0', 'metal');
  }, '#9a8458'),
  'cesto-trigo': cestoCom(['#e0b848', '#d8a838'], (g, s) => {
    for (let k = 0; k < 14; k++) {
      const m = cx(g, 0.025, 0.3 + s() * 0.1, 0.025, (s() - 0.5) * 0.4, 0.32, 0.02 + (s() - 0.5) * 0.4, '#d8a838', 'palha');
      m.rotation.z = (s() - 0.5) * 0.4;
      cx(g, 0.04, 0.1, 0.04, m.position.x, 0.62 + s() * 0.08, m.position.z, '#e8c860', 'palha');
    }
  }),
  'cesto-uvas': cestoCom(['#7a3a9a', '#5a2a7a'], (g, s) => {
    for (let k = 0; k < 20; k++) {
      const a = s() * 6.28;
      const rr = s() * 0.22;
      ci(g, 0.04, 0.04, 0.07, Math.cos(a) * rr, 0.34 + s() * 0.06, 0.02 + Math.sin(a) * rr, k % 3 ? '#6a2a8a' : '#4a2a6a', 'liso', 6);
    }
    cx(g, 0.04, 0.03, 0.06, 0.1, 0.44, 0.0, '#4a8a3a', 'pano');
  }),

  // ---------------- céu / janelas pintadas
  'ceu-augure': (g) => {
    const z = naParede;
    cx(g, 0.9, 1.0, 0.04, 0, 0.95, z, MAD_ESC, 'madeira');
    brilho(g, 0.78, 0.88, 0.02, 0, 1.01, z + 0.03, '#8ab0d0');
    cx(g, 0.04, 0.88, 0.03, 0, 1.01, z + 0.04, MAD_ESC, 'madeira');
    cx(g, 0.78, 0.04, 0.03, 0, 1.43, z + 0.04, MAD_ESC, 'madeira');
    for (const [x, y] of [[-0.25, 1.65], [-0.15, 1.72], [0.2, 1.2], [0.3, 1.14]] as const) cx(g, 0.1, 0.025, 0.02, x, y, z + 0.05, '#2a2a2a');
    cx(g, 0.2, 0.05, 0.03, 0.0, 0.9, z + 0.04, MAD, 'madeira');
    cx(g, 0.1, 0.1, 0.1, 0.0, 0.0, z + 0.1, '#e8e0d0', 'pano');
  },
  'ceu-helios': (g, s) => {
    const z = naParede;
    cx(g, 0.96, 1.0, 0.03, 0, 0.9, z, '#1a2240', 'pano');
    cx(g, 0.98, 0.04, 0.04, 0, 0.88, z + 0.01, OURO, 'metal');
    cx(g, 0.98, 0.04, 0.04, 0, 1.86, z + 0.01, OURO, 'metal');
    for (let k = 0; k < 9; k++) brilho(g, 0.035, 0.035, 0.02, -0.4 + s() * 0.8, 1.0 + s() * 0.8, z + 0.03, '#f0e8a0');
    disco(g, 0.12, 0.03, 0.25, 1.62, z + 0.04, '#f0d060', 'liso', 12);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.28;
      brilho(g, 0.03, 0.03, 0.02, 0.25 + Math.cos(a) * 0.19, 1.62 + Math.sin(a) * 0.19, z + 0.04, '#f0d060');
    }
  },
  'chave-portuno': (g) => {
    // chave grande de bronze pendurada num gancho
    const z = naParede + 0.03;
    cx(g, 0.2, 0.2, 0.04, 0, 1.55, z, MAD_ESC, 'madeira');
    cx(g, 0.04, 0.1, 0.04, 0, 1.6, z + 0.04, FERRO);
    disco(g, 0.12, 0.04, 0, 1.4, z + 0.06, OURO, 'metal', 12);
    disco(g, 0.06, 0.05, 0, 1.4, z + 0.06, '#2a1c10', 'liso', 8);
    cx(g, 0.05, 0.5, 0.04, 0, 0.9, z + 0.06, OURO, 'metal');
    cx(g, 0.14, 0.05, 0.04, 0.05, 0.92, z + 0.06, OURO, 'metal');
    cx(g, 0.1, 0.05, 0.04, 0.03, 1.02, z + 0.06, OURO, 'metal');
  },
  'chicote-parede': (g) => {
    const z = naParede + 0.03;
    cx(g, 0.5, 0.05, 0.05, 0, 1.6, z, MAD_ESC, 'madeira');
    cx(g, 0.05, 0.4, 0.06, 0, 1.2, z + 0.03, '#5a3a24', 'madeira');
    for (const x of [-0.07, 0, 0.07]) cx(g, 0.02, 0.55, 0.02, x * 1.5, 0.65, z + 0.05, '#3a2a1a', 'pano');
    cx(g, 0.2, 0.03, 0.03, 0, 0.63, z + 0.05, FERRO, 'metal');
  },
  'chicotes-bigas': (g, s) => {
    const z = naParede + 0.03;
    cx(g, 0.96, 0.05, 0.06, 0, 1.7, z, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.36 + k * 0.24;
      cx(g, 0.04, 0.05, 0.04, x, 1.7, z + 0.03, FERRO, 'metal');
      cx(g, 0.04, 0.5 + s() * 0.1, 0.03, x, 1.05, z + 0.05, k % 2 ? '#5a3a24' : '#6a4a2a', 'pano');
      cx(g, 0.04, 0.1, 0.04, x, 0.95, z + 0.06, FERRO, 'metal');
    }
    cx(g, 0.2, 0.06, 0.1, 0.4, 0.0, -0.2, '#4a3020', 'madeira');
  },
  cimbalos: (g) => {
    cx(g, 0.5, 0.04, 0.36, 0, 0, 0, '#5a3a24', 'madeira');
    for (const [x, rot] of [[-0.18, 0.25], [0.18, -0.25]] as const) {
      const d = disco(g, 0.2, 0.025, x, 0.4, 0.0, OURO, 'metal', 16);
      d.rotation.z = rot;
      disco(g, 0.06, 0.04, x, 0.4, 0.02, '#a87820', 'metal', 10);
      cx(g, 0.03, 0.34, 0.03, x * 0.4, 0.04, -0.02, MAD_ESC);
    }
    const d3 = disco(g, 0.14, 0.02, 0, 0.14, 0.18, '#c89a30', 'metal', 14);
    d3.rotation.x = Math.PI / 2 - 0.15;
    cx(g, 0.04, 0.2, 0.04, 0, 0.04, 0.18, FERRO);
  },
  'cinzel-parede': (g) => {
    const z = naParede + 0.03;
    cx(g, 0.9, 0.2, 0.05, 0, 1.2, z, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) {
      const x = -0.34 + k * 0.17;
      cx(g, 0.04, 0.34, 0.04, x, 1.22, z + 0.05, MAD, 'madeira');
      cx(g, 0.03 + (k % 2) * 0.02, 0.26, 0.02, x, 1.45, z + 0.05, '#b8b8c4', 'metal');
    }
    cx(g, 0.8, 0.04, 0.12, 0, 1.18, z + 0.04, MAD_CL, 'madeira');
    cx(g, 0.2, 0.1, 0.14, 0.25, 1.0, z + 0.05, MAD, 'madeira');
  },

  // ---------------- clepsidras (relógios d'água)
  'clepsidra-discurso': (g) => {
    clepsidra(g, '#a8d0dc', '#4a8aa8', 0.5, false);
    cx(g, 0.3, 0.03, 0.2, -0.3, 0.7, 0.3, '#e8dcc0', 'pano');
    cx(g, 0.08, 0.08, 0.08, 0.32, 0.0, 0.3, OURO, 'metal');
  },
  'clepsidra-grande': (g) => clepsidra(g, '#a8d0dc', '#4a8aa8', 0.7, false, true),
  'clepsidra-quebrada': (g) => {
    clepsidra(g, '#a8b8bc', '#4a7a8a', 0.2, true);
    cx(g, 0.1, 0.04, 0.12, 0.3, 0.0, 0.3, '#c8dce0');
    cx(g, 0.08, 0.03, 0.08, -0.32, 0.0, 0.26, '#c8dce0');
    brilho(g, 0.3, 0.01, 0.16, 0.2, 0.0, 0.3, '#4a8ac0');
  },
  'cobra-bastao': (g) => {
    ci(g, 0.14, 0.18, 0.06, 0, 0, 0, '#8a8a92', 'pedra', 10);
    cx(g, 0.06, 1.1, 0.06, 0, 0.06, 0, '#6a4a2a', 'madeira');
    // cobra enrolada em espiral
    for (let k = 0; k < 7; k++) {
      const a = k * 1.1;
      cx(g, 0.07, 0.1, 0.07, Math.cos(a) * 0.08, 0.15 + k * 0.13, Math.sin(a) * 0.08, k % 2 ? '#4a8a3a' : '#c8a838', 'pano');
    }
    cx(g, 0.12, 0.1, 0.14, 0.04, 1.08, 0.04, '#4a8a3a', 'pano');
    cx(g, 0.02, 0.02, 0.1, 0.04, 1.1, 0.14, '#c83a3a');
    cx(g, 0.02, 0.02, 0.02, 0.02, 1.15, 0.1, '#f0e060');
    cx(g, 0.02, 0.02, 0.02, 0.08, 1.15, 0.1, '#f0e060');
  },
  cocho: cocho(false),
  'cocho-boi': cocho(true),
  cofrinho: (g, s) => {
    ci(g, 0.2, 0.2, 0.26, 0, 0, 0, '#c87a5a', 'liso', 12);
    ci(g, 0.17, 0.2, 0.1, 0, 0.26, 0, '#c87a5a', 'liso', 12);
    ci(g, 0.08, 0.14, 0.08, 0, 0.36, 0, '#c87a5a', 'liso', 10);
    cx(g, 0.1, 0.02, 0.01, 0, 0.45, 0, '#1a1410');
    cx(g, 0.2, 0.02, 0.03, 0, 0.28, 0.2, '#8a4a2a');
    for (let k = 0; k < 4; k++) disco(g, 0.04, 0.012, -0.26 + k * 0.05 + s() * 0.02, 0.025, 0.28 + s() * 0.1, OURO, 'metal', 8);
    ci(g, 0.04, 0.04, 0.02, 0.3, 0, -0.1, OURO, 'metal', 8);
  },
  'cola-couro': (g) => {
    ci(g, 0.13, 0.15, 0.24, 0, 0, 0, '#6a4424', 'madeira', 10);
    ci(g, 0.15, 0.15, 0.03, 0, 0.24, 0, '#8a5a32', 'madeira', 10);
    ci(g, 0.1, 0.1, 0.01, 0, 0.27, 0, '#a8783a', 'liso', 10);
    cx(g, 0.03, 0.2, 0.03, 0.04, 0.27, 0.02, MAD, 'madeira').rotation.z = -0.4;
    cx(g, 0.3, 0.015, 0.2, -0.3, 0.0, 0.2, '#8a5a32', 'pano');
    cx(g, 0.2, 0.012, 0.14, 0.3, 0.0, 0.25, '#6a4a2a', 'pano');
    ci(g, 0.04, 0.04, 0.09, 0.3, 0.0, -0.2, '#4a4a52', 'metal', 8);
  },
  'cola-quente': (g) => {
    cx(g, 0.5, 0.08, 0.36, 0, 0, 0, '#5a5a5a', 'metal');
    ci(g, 0.2, 0.18, 0.26, 0, 0.08, 0, '#3a3a40', 'metal', 12);
    ci(g, 0.17, 0.17, 0.02, 0, 0.34, 0, '#a8783a', 'liso', 12);
    cx(g, 0.04, 0.4, 0.04, 0.08, 0.3, 0, '#6a4424', 'madeira').rotation.z = -0.25;
    fogo(g, 0, 0.0, 0.2, 0.7);
    cx(g, 0.1, 0.03, 0.1, 0.3, 0.0, 0.1, '#e86a2a');
    for (const a of [0.7, 2.4, 4.0]) cx(g, 0.03, 0.2, 0.03, Math.cos(a) * 0.2, 0.0, Math.sin(a) * 0.2, FERRO);
  },
  'coluna-escura': (g) => coluna(g, '#4a4a58', 2.3),
  'coluna-salao': (g) => coluna(g, '#d8d0c0', 2.4),
  compassos: (g) => {
    cx(g, 0.7, 0.05, 0.5, 0, 0.0, 0, '#7a5a34', 'madeira');
    for (const x of [-0.1, 0.1]) {
      const p = cx(g, 0.04, 0.5, 0.025, x, 0.06, 0, '#b8b8c4', 'metal');
      p.rotation.z = -x * 2.4;
    }
    ci(g, 0.04, 0.04, 0.05, 0, 0.5, 0, BRONZE, 'metal', 8);
    cx(g, 0.2, 0.02, 0.2, -0.22, 0.06, 0.1, '#b8b8c4', 'metal');
    cx(g, 0.34, 0.015, 0.06, 0.15, 0.06, 0.18, '#d8c8a0', 'madeira');
    for (let k = 0; k < 6; k++) cx(g, 0.01, 0.015, 0.02, 0.0 + k * 0.05, 0.075, 0.18, '#2a2a2a');
    cx(g, 0.24, 0.015, 0.2, 0.22, 0.06, -0.1, '#f0e8d0', 'pano');
  },
  'coroa-ferro': (g, s) => coroa(g, 0.12, '#6a6a76', false, null, s),
  'coroa-palmas': (g, s) => {
    coroa(g, 0.12, '#4a8a3a', true, ['#4a8a3a', '#3a7a2e', '#5a9a44'], s);
    cx(g, 0.1, 0.04, 0.04, 0.0, 0.17, 0.3, '#c83a3a', 'pano');
  },
  'coroas-flores': (g, s) => {
    for (const [x, z, k] of [[-0.22, -0.1, 0], [0.22, 0.12, 1]] as const) {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      p.scale.setScalar(0.65);
      coroa(p, 0.1, '#4a8a3a', true, k ? ['#e86a8a', '#f0d040', '#4a8a3a'] : ['#e8e8f0', '#a85ac8', '#4a8a3a'], s);
      g.add(p);
    }
  },
  'cortina-ensaio': (g) => {
    const z = naParede + 0.06;
    cx(g, 1.0, 0.06, 0.08, 0, 2.2, z, OURO, 'metal');
    for (let k = 0; k < 6; k++) cx(g, 0.18, 2.1, 0.06 + (k % 2) * 0.04, -0.41 + k * 0.164, 0.1, z + 0.02, k % 2 ? '#8a2a3a' : '#a03a4a', 'pano');
    cx(g, 0.16, 0.06, 0.12, 0.0, 1.0, z + 0.06, OURO, 'pano');
    cx(g, 1.0, 0.03, 0.1, 0, 0.0, z, '#5a1a24', 'pano');
  },
  'cortina-rasgada': (g, s) => {
    const z = naParede + 0.06;
    cx(g, 1.0, 0.05, 0.07, 0, 2.2, z, '#5a4a3a', 'madeira');
    for (let k = 0; k < 6; k++) {
      const h = 1.2 + s() * 0.9;
      cx(g, 0.15, h, 0.05, -0.41 + k * 0.164, 2.15 - h, z + 0.02 + (k % 2) * 0.03, k % 2 ? '#6a2a2a' : '#7a3a3a', 'pano');
    }
    cx(g, 0.12, 0.5, 0.04, 0.1, 0.2, z + 0.05, '#7a3a3a', 'pano').rotation.z = 0.3;
    cx(g, 0.1, 0.04, 0.04, -0.3, 0.0, 0.0, '#5a2a2a', 'pano');
  },
  'couro-rolos': (g, s) => {
    for (let k = 0; k < 6; k++) {
      const c = ciDeitado(g, 0.08, 0.7, 0, (k % 3) * 0.15, -0.25 + Math.floor(k / 3) * 0.3 + (k % 3) * 0.05, ['#8a5a32', '#6a4424', '#a8783a', '#7a5030'][k % 4]!, 'pano');
      void c;
    }
    cx(g, 0.5, 0.03, 0.34, 0.0, 0.0, 0.34, '#a8783a', 'pano');
    ci(g, 0.07, 0.07, 0.1, 0.35, 0, 0.35, '#c8c8c0', 'liso', 8);
    cx(g, 0.1, 0.06, 0.04, -0.34, 0.03, 0.34, '#4a4a52', 'metal');
    void s;
  },
  'cristais-brutos': (g, s) => {
    cx(g, 0.7, 0.1, 0.6, 0, 0, 0, '#5a5a62', 'pedra');
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * 6.28;
      const rr = 0.05 + (k % 3) * 0.1;
      const h = 0.2 + s() * 0.35;
      const cor = ['#7ac8e8', '#a87ae8', '#e87ac8', '#7ae8c0'][k % 4]!;
      const c = cx(g, 0.07, h, 0.07, Math.cos(a) * rr, 0.1, Math.sin(a) * rr, cor, 'liso');
      c.rotation.z = (s() - 0.5) * 0.7;
      c.rotation.x = (s() - 0.5) * 0.7;
      cx(g, 0.04, 0.06, 0.04, Math.cos(a) * rr, 0.1 + h * 0.9, Math.sin(a) * rr, '#ffffff');
    }
  },
  'dados-ossos': (g, s) => {
    cx(g, 0.7, 0.04, 0.6, 0, 0.0, 0, '#4a7a4a', 'pano');
    for (let k = 0; k < 4; k++) {
      const d = cx(g, 0.1, 0.1, 0.1, -0.2 + k * 0.14 + s() * 0.05, 0.04, -0.15 + s() * 0.3, '#ece4d0', 'pedra');
      d.rotation.y = s() * 3;
      cx(g, 0.03, 0.01, 0.03, d.position.x, 0.14, d.position.z, '#1a1410');
    }
    for (let k = 0; k < 5; k++) disco(g, 0.04, 0.012, -0.3 + k * 0.1, 0.05, 0.25, k % 2 ? OURO : '#c0c0c8', 'metal', 8).rotation.x = 0;
    ci(g, 0.06, 0.06, 0.1, 0.3, 0.04, 0.2, '#8a5a32', 'madeira', 8);
  },
  'diario-farol': (g) => {
    // livro aberto num atril, com pena e tinteiro
    cx(g, 0.5, 0.06, 0.4, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.5, 0.1, 0, 0.06, 0, MAD, 'madeira');
    const t = cx(g, 0.56, 0.04, 0.4, 0, 0.56, 0.0, MAD_CL, 'madeira');
    t.rotation.x = 0.55;
    for (const x of [-0.13, 0.13]) {
      const p = cx(g, 0.24, 0.03, 0.34, x, 0.6, 0.0, '#f0e8d0', 'pano');
      p.rotation.x = 0.55;
      p.rotation.z = -x * 0.3;
    }
    cx(g, 0.54, 0.02, 0.03, 0.0, 0.54, 0.2, '#6a3a2a', 'pano');
    cx(g, 0.04, 0.2, 0.04, 0.32, 0.0, 0.32, '#2a3a5a', 'pano');
    ciDeitado(g, 0.015, 0.2, 0.3, 0.0, 0.3, '#f0e8d0');
  },
  'disco-sol': (g) => {
    ci(g, 0.14, 0.2, 0.06, 0, 0, 0, '#8a8a92', 'pedra', 10);
    ci(g, 0.05, 0.05, 0.9, 0, 0.06, -0.1, '#6a4a2a', 'madeira', 8);
    disco(g, 0.34, 0.05, 0, 1.2, -0.08, OURO, 'metal', 16);
    disco(g, 0.22, 0.06, 0, 1.2, -0.06, '#f0c040', 'metal', 14);
    disco(g, 0.1, 0.07, 0, 1.2, -0.05, '#fff0a0', 'liso', 10);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * 6.28;
      const m = cx(g, 0.06, 0.16, 0.04, Math.cos(a) * 0.38, 1.2 + Math.sin(a) * 0.38 - 0.08, -0.08, OURO, 'metal');
      m.rotation.z = a - Math.PI / 2;
    }
  },
  diva: (g) => {
    const z = -0.05;
    for (const [x, zz] of [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.28], [0.42, 0.28]] as const) {
      ci(g, 0.04, 0.05, 0.3, x, 0, zz, MAD_ESC, 'madeira', 8);
    }
    cx(g, 0.96, 0.1, 0.7, 0, 0.28, z, MAD, 'madeira');
    cx(g, 0.88, 0.14, 0.62, 0, 0.38, z, '#a83a4a', 'pano');
    // espaldar curvo de lado e almofadas
    const e = cx(g, 0.88, 0.36, 0.1, 0, 0.38, -0.36, '#8a2a3a', 'pano');
    e.rotation.x = -0.25;
    cx(g, 0.1, 0.3, 0.7, -0.46, 0.4, z, '#8a2a3a', 'pano');
    cx(g, 0.34, 0.1, 0.22, 0.2, 0.52, -0.2, '#e8c860', 'pano');
    cx(g, 0.3, 0.1, 0.2, -0.15, 0.52, -0.2, '#e8d8b0', 'pano');
    cx(g, 0.88, 0.04, 0.05, 0, 0.36, 0.3, OURO, 'pano');
    cx(g, 0.06, 0.06, 0.06, 0.44, 0.3, 0.3, OURO, 'metal');
  },
  'elmos-votivos': (g, s) => {
    cx(g, 0.96, 0.05, 0.5, 0, 0.9, -0.2, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.7, 0.04, 0, 0.9, -0.43, MAD, 'madeira');
    for (const x of [-0.3, 0, 0.3]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), matsCaixa('#a8a8b4', 'metal')[2]!);
      m.position.set(x, 0.95, -0.2);
      g.add(m);
      cx(g, 0.12, 0.04, 0.03, x, 1.03, -0.07, '#1a1a20');
      cx(g, 0.03, 0.1 + s() * 0.08, 0.2, x, 1.08, -0.2, [ '#a83a2a', '#3a6a9a', '#c8a040'][Math.floor(s() * 3)]!);
    }
    for (const x of [-0.45, 0.45]) cx(g, 0.05, 0.9, 0.05, x, 0, -0.2, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.05, 0.4, 0, 0.45, -0.22, MAD_ESC, 'madeira');
    ci(g, 0.06, 0.06, 0.1, 0.3, 0.5, -0.2, '#4a4a58', 'metal', 8);
    brilho(g, 0.04, 0.05, 0.04, 0.3, 0.6, -0.2, '#ffd060');
  },
  'engrenagem-moinho': (g) => {
    cx(g, 0.9, 0.1, 0.5, 0, 0, 0, MAD_ESC, 'madeira');
    for (const x of [-0.4, 0.4]) cx(g, 0.1, 1.0, 0.1, x, 0.1, -0.1, MAD, 'madeira');
    engrenagem(g, 0, 0.7, 0.1, 0.34, 12, '#8a6a3a', 0.1);
    engrenagem(g, 0.38, 0.3, 0.1, 0.18, 8, '#7a5a30', 0.1);
    cx(g, 0.04, 0.04, 0.5, 0, 0.7, -0.1, FERRO, 'metal');
    ciDeitado(g, 0.03, 0.9, 0, 0.3, -0.1, '#6a4a2a', 'madeira');
  },
  'engrenagens-caixa': (g) => {
    cx(g, 0.7, 0.22, 0.5, 0, 0, -0.05, '#6a5a3a', 'madeira');
    cx(g, 0.62, 0.02, 0.42, 0, 0.21, -0.05, '#2a2218');
    engrenagem(g, -0.12, 0.5, 0.0, 0.12, 8, '#c89a40', 0.05);
    engrenagem(g, 0.1, 0.35, 0.18, 0.09, 7, '#a87a30', 0.05);
    disco(g, 0.1, 0.04, 0.28, 0.12, 0.28, '#8a8a92', 'metal', 8);
    for (let k = 0; k < 4; k++) disco(g, 0.06 + k * 0.01, 0.03, -0.25 + k * 0.1, 0.24, -0.05, k % 2 ? '#c89a40' : '#8a8a92', 'metal', 8);
  },
  'engrenagens-parede': (g) => {
    const z = naParede + 0.04;
    cx(g, 0.96, 0.9, 0.04, 0, 1.0, z, MAD_ESC, 'madeira');
    engrenagem(g, -0.2, 1.6, z + 0.06, 0.3, 12, '#c89a40', 0.07);
    engrenagem(g, 0.3, 1.25, z + 0.06, 0.2, 9, '#a87a30', 0.07);
    engrenagem(g, -0.22, 1.1, z + 0.06, 0.14, 7, '#8a8a92', 0.07);
  },
  'ervas-penduradas': (g, s) => {
    const z = naParede + 0.05;
    cx(g, 1.0, 0.05, 0.05, 0, 2.0, z, MAD_ESC, 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.4 + k * 0.16;
      cx(g, 0.015, 0.2, 0.015, x, 1.82, z, '#8a6a3a');
      for (let j = 0; j < 4; j++) cx(g, 0.04, 0.3 + s() * 0.15, 0.04, x + (j - 1.5) * 0.025, 1.45 + s() * 0.05, z + (j % 2) * 0.03, ['#5a8a3a', '#8a9a4a', '#6a7a3a', '#a89a50'][(k + j) % 4]!, 'pano');
      cx(g, 0.06, 0.03, 0.06, x, 1.76, z, '#c8a060', 'palha');
    }
  },
  'ervas-secas': (g, s) => {
    cx(g, 0.8, 0.04, 0.4, 0, 0.5, 0, '#a08a58', 'palha');
    for (const x of [-0.38, 0.38]) cx(g, 0.05, 0.5, 0.05, x, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.8, 0.04, 0.4, 0, 0.0, 0, '#a08a58', 'palha');
    for (let k = 0; k < 8; k++) {
      const m = cx(g, 0.35, 0.03, 0.05, -0.2 + s() * 0.2, 0.54 + (k % 3) * 0.03, -0.15 + k * 0.045, ['#7a8a4a', '#8a9a5a', '#a89a58', '#6a7a40'][k % 4]!, 'pano');
      m.rotation.y = (s() - 0.5) * 0.7;
    }
    ci(g, 0.08, 0.07, 0.1, 0.25, 0.54, 0.1, BARRO, 'liso', 8);
    ci(g, 0.1, 0.1, 0.08, -0.25, 0.0, 0.0, '#c8a860', 'palha', 8);
  },
  'esbocos-chao': (g, s) => {
    for (let k = 0; k < 5; k++) {
      const p = cx(g, 0.34, 0.012, 0.28, -0.25 + (k % 3) * 0.24, 0.002 + k * 0.012, -0.2 + Math.floor(k / 3) * 0.4 + s() * 0.1, ['#e8dcc0', '#ece4d0', '#d8ccb0'][k % 3]!, 'pano');
      p.rotation.y = (s() - 0.5) * 0.8;
      cx(g, 0.1, 0.004, 0.012, p.position.x, p.position.y + 0.013, p.position.z, '#5a4a3a');
      cx(g, 0.05, 0.004, 0.05, p.position.x + 0.07, p.position.y + 0.013, p.position.z - 0.03, ['#a85a3a', '#4a7a34', '#3a5aa8'][k % 3]!);
    }
    ciDeitado(g, 0.012, 0.16, 0.3, 0.07, 0.3, '#2a2a2a');
  },

  // ---------------- escadas
  'escada-arquivo': (g) => {
    escadaMao(g, MAD_CL, 8, 0.5);
    cx(g, 0.5, 0.04, 0.5, 0, 2.25, -0.32, MAD_ESC, 'madeira');
  },
  'escada-biblioteca': (g) => {
    // escada de biblioteca com trilho e rodinhas
    escadaMao(g, MAD, 10, 0.56);
    cx(g, 0.8, 0.05, 0.05, 0, 2.2, -0.38, FERRO, 'metal');
    for (const x of [-0.28, 0.28]) {
      disco(g, 0.06, 0.04, x, 0.06, 0.44, FERRO, 'metal', 8);
      cx(g, 0.04, 0.12, 0.04, x, 2.1, -0.38, FERRO, 'metal');
    }
    cx(g, 0.22, 0.05, 0.16, 0.0, 1.2, 0.0, '#4a7a3a', 'pano').rotation.x = 0;
  },
  'escada-caracol': (g) => {
    ci(g, 0.07, 0.07, 2.3, 0, 0, 0, '#5a4a3a', 'pedra', 8);
    const n = 14;
    for (let k = 0; k < n; k++) {
      const a = k * 0.62 + 1.5;
      const m = cx(g, 0.42, 0.06, 0.2, Math.cos(a) * 0.24, 0.12 + k * 0.15, Math.sin(a) * 0.24, k % 2 ? '#b0a898' : '#a09888', 'pedra');
      m.rotation.y = -a;
      cx(g, 0.03, 0.12, 0.03, Math.cos(a) * 0.43, 0.2 + k * 0.15, Math.sin(a) * 0.43, FERRO, 'metal');
    }
    cx(g, 0.5, 0.05, 0.5, 0, 0, 0, '#8a8272', 'pedra');
  },
  'escada-cupula': (g) => {
    escadaReta(g, '#b8b0a0', 'pedra', 12, 0.8, true);
    cx(g, 0.9, 0.05, 0.1, 0, 2.2, -0.45, OURO, 'metal');
    brilho(g, 0.1, 0.1, 0.1, 0.0, 2.3, -0.45, '#ffe080');
  },
  'escada-flores': (g, s) => {
    escadaReta(g, '#a8a090', 'pedra', 10, 0.86, false);
    for (let k = 1; k < 10; k += 2) {
      const z = 0.5 - 0.1 * (k + 0.5);
      const y = 0.22 * (k + 1);
      cx(g, 0.1, 0.07, 0.07, -0.3 + s() * 0.6, y, z, ['#e86a8a', '#f0d040', '#e8e8f0', '#a85ac8'][k % 4]!, 'pano');
      cx(g, 0.1, 0.05, 0.07, -0.3 + s() * 0.6, y, z, '#4a8a3a', 'pano');
    }
    for (const x of [-0.5, 0.5]) vasoF(g, x, 0.42);
  },
  'escada-interna': (g) => escadaReta(g, MAD, 'madeira', 11, 0.9, true),
  'escada-pedra': (g) => escadaReta(g, '#9a9282', 'pedra', 11, 0.96, false),
  'escada-pintor': (g, s) => {
    escadaMao(g, '#b89a60', 8, 0.5);
    for (let k = 0; k < 14; k++) cx(g, 0.05, 0.02, 0.05, -0.2 + s() * 0.4, 0.5 + s() * 1.4, 0.2 - 0.3 * 0.0, ['#a83a2a', '#3a6aa8', '#e8c840', '#4a8a3a', '#f0e8d0'][k % 5]!);
    ci(g, 0.08, 0.07, 0.12, 0.4, 0, 0.42, '#c8a860', 'liso', 8);
    cx(g, 0.3, 0.06, 0.05, 0.0, 1.0, 0.1, '#e8e0d0', 'pano');
  },
  'escada-remendada': (g, s) => {
    escadaMao(g, '#7a6a4a', 8, 0.5);
    for (const y of [0.6, 1.3]) cx(g, 0.1, 0.1, 0.05, (s() - 0.5) * 0.4, y, 0.3 - y * 0.35, '#a08a58', 'madeira');
    cx(g, 0.04, 0.5, 0.04, 0.26, 0.9, 0.1, '#a08a58', 'madeira').rotation.x = -0.3;
    cx(g, 0.5, 0.02, 0.02, 0.0, 0.9, 0.1, '#6a5a3a', 'pano');
  },
  'escora-viga': (g) => {
    cx(g, 1.0, 0.18, 0.24, 0, 2.2, -0.1, '#5a3a1e', 'madeira');
    cx(g, 0.18, 2.2, 0.18, -0.3, 0, -0.1, '#6a4a2a', 'madeira');
    cx(g, 0.18, 2.2, 0.18, 0.3, 0, -0.1, '#6a4a2a', 'madeira');
    // as mãos-francesas em X entre os dois esteios (sem passar deles: 09/12, o desenho do tamanho da pegada)
    const a = cx(g, 0.08, 0.5, 0.08, -0.17, 0.4, -0.1, '#7a5a34', 'madeira');
    a.rotation.z = -0.75;
    const b = cx(g, 0.08, 0.5, 0.08, 0.17, 0.4, -0.1, '#7a5a34', 'madeira');
    b.rotation.z = 0.75;
    for (const x of [-0.3, 0.3]) cx(g, 0.3, 0.06, 0.34, x, 0.0, -0.1, PEDRA, 'pedra');
    cx(g, 0.3, 0.04, 0.04, 0.0, 1.4, 0.02, FERRO, 'metal');
  },
  'escova-cavalo': (g) => {
    cx(g, 0.4, 0.05, 0.3, 0, 0, 0, '#7a5a34', 'madeira');
    cx(g, 0.04, 0.8, 0.04, 0, 0.05, 0, MAD, 'madeira');
    cx(g, 0.34, 0.08, 0.16, 0, 0.5, 0.0, '#9a6a3a', 'madeira');
    for (let k = 0; k < 8; k++) cx(g, 0.03, 0.08, 0.03, -0.14 + k * 0.04, 0.42, (k % 2) * 0.05 - 0.02, '#c8b078', 'palha');
    cx(g, 0.2, 0.08, 0.14, 0.25, 0.0, 0.2, '#8a5a32', 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.02, 0.06, 0.02, 0.17 + k * 0.035, 0.08, 0.2, '#e8d8a0', 'palha');
    cx(g, 0.2, 0.025, 0.14, -0.26, 0.0, 0.2, '#6a4a2a', 'pano');
  },
  'escudo-azul': (g) => escudoParede(g, 1.4, (p) => {
    disco(p, 0.36, 0.05, 0, 0, 0, '#2a5aa8', 'metal', 16);
    disco(p, 0.3, 0.06, 0, 0, 0, '#3a6ac0', 'metal', 16);
    cx(p, 0.1, 0.62, 0.02, 0, -0.31, 0.05, '#e8e0d0', 'pano');
    cx(p, 0.62, 0.1, 0.02, 0, -0.05, 0.05, '#e8e0d0', 'pano');
    disco(p, 0.09, 0.09, 0, 0, 0, '#c8c8d0', 'metal', 10);
    disco(p, 0.36, 0.02, 0, 0, 0.02, '#c8c8d0', 'metal', 16).scale.set(1.04, 1, 1.04);
  }),
  'escudo-brutus': (g) => escudoParede(g, 1.15, (p) => {
    cx(p, 0.56, 0.9, 0.05, 0, 0, 0, '#6a2a2a', 'madeira');
    cx(p, 0.46, 0.8, 0.05, 0, 0.05, 0.02, '#8a3a2a', 'madeira');
    cx(p, 0.1, 0.82, 0.02, 0, 0.04, 0.06, OURO, 'metal');
    cx(p, 0.44, 0.07, 0.02, 0, 0.42, 0.06, OURO, 'metal');
    disco(p, 0.1, 0.07, 0, 0.45, 0.03, '#d8b848', 'metal', 10);
    for (const [x, y] of [[-0.24, 0.0], [0.24, 0.0], [-0.24, 0.84], [0.24, 0.84]] as const) cx(p, 0.04, 0.04, 0.03, x, y, 0.04, OURO, 'metal');
  }),
  'escudo-redondo': (g) => escudoParede(g, 1.4, (p) => {
    disco(p, 0.36, 0.06, 0, 0, 0, '#7a5a34', 'madeira', 16);
    disco(p, 0.37, 0.03, 0, 0, 0.02, FERRO, 'metal', 16);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 6.28;
      cx(p, 0.03, 0.34, 0.02, Math.cos(a) * 0.13, Math.sin(a) * 0.13 - 0.17, 0.05, '#6a4a2a', 'madeira').rotation.z = a - Math.PI / 2;
    }
    disco(p, 0.1, 0.1, 0, 0, 0, '#a8a8b4', 'metal', 10);
    disco(p, 0.04, 0.12, 0, 0, 0, '#d8d8e0', 'metal', 8);
  }),
  'espelho-camarim': (g) => {
    const z = -0.28;
    cx(g, 0.96, 0.7, 0.06, 0, 0.9, z - 0.1, MAD_ESC, 'madeira');
    brilho(g, 0.82, 0.58, 0.01, 0, 0.96, z - 0.065, '#a8c8d8');
    brilho(g, 0.2, 0.3, 0.012, -0.2, 1.08, z - 0.06, '#d8ecf4');
    // lâmpadas em volta do espelho
    for (let k = 0; k < 6; k++) {
      brilho(g, 0.05, 0.05, 0.05, -0.42 + k * 0.168, 1.62, z - 0.06, '#ffe8a0');
      if (k < 2) brilho(g, 0.05, 0.05, 0.05, k ? 0.43 : -0.43, 1.3, z - 0.06, '#ffe8a0');
    }
    cx(g, 0.96, 0.08, 0.4, 0, 0.62, z + 0.05, MAD, 'madeira');
    cx(g, 0.14, 0.05, 0.1, -0.3, 0.7, z + 0.05, '#c85a7a');
    ci(g, 0.04, 0.04, 0.12, 0.2, 0.7, z + 0.05, '#e8e0d0', 'liso', 8);
    cx(g, 0.22, 0.02, 0.16, 0.0, 0.7, z + 0.1, '#f0c8d0', 'pano');
    for (const x of [-0.44, 0.44]) cx(g, 0.06, 0.62, 0.34, x, 0, z + 0.05, MAD_ESC, 'madeira');
  },
  'espelho-farol': (g) => espelhoBronze(g, '#e8d890', true),
  'espelho-termas': (g) => {
    const z = naParede + 0.03;
    cx(g, 0.6, 0.9, 0.05, 0, 0.95, z, '#d8d0c0', 'pedra');
    brilho(g, 0.5, 0.8, 0.02, 0, 1.0, z + 0.03, '#9ac8dc');
    brilho(g, 0.1, 0.5, 0.01, -0.14, 1.1, z + 0.045, '#d8f0f8');
    cx(g, 0.66, 0.06, 0.08, 0, 1.85, z, '#c0b8a8', 'pedra');
    cx(g, 0.66, 0.06, 0.08, 0, 0.9, z, '#c0b8a8', 'pedra');
    cx(g, 0.1, 0.1, 0.06, -0.2, 0.8, z + 0.04, '#7ab0c8', 'liso');
  },
  'espelho-vestiario': (g) => {
    const z = -0.3;
    cx(g, 0.7, 1.7, 0.05, 0, 0.1, z, MAD, 'madeira');
    brilho(g, 0.56, 1.5, 0.015, 0, 0.2, z + 0.03, '#a8c8d8');
    brilho(g, 0.12, 0.9, 0.012, -0.15, 0.7, z + 0.04, '#d8ecf4');
    cx(g, 0.78, 0.1, 0.08, 0, 1.78, z, MAD_CL, 'madeira');
    for (const x of [-0.38, 0.38]) cx(g, 0.07, 0.12, 0.3, x, 0, z + 0.1, MAD_ESC, 'madeira');
    cx(g, 0.4, 0.06, 0.2, 0, 0.0, z + 0.14, MAD_ESC, 'madeira');
  },
  estandarte: (g, s) => estandarteX(g, '#a83a2a', OURO, s),
  'estandarte-livro': (g, s) => {
    estandarteX(g, '#2a4a7a', OURO, s);
    cx(g, 0.28, 0.04, 0.2, 0.0, 0.0, 0.0, '#d8c8a0', 'pano').position.set(0, 1.22, -0.2);
    cx(g, 0.28, 0.02, 0.2, 0, 1.18, -0.19, '#a83a2a', 'pano');
  },
  'estante-alta': estante('livros', '#6a4020'),
  'estante-astro': (g, s) => {
    estante('livros', '#2a2a4a')(g, s);
    // esfera armilar e luneta no alto
    ci(g, 0.07, 0.09, 0.03, -0.25, 1.91, -0.26, BRONZE, 'metal', 8);
    disco(g, 0.12, 0.015, -0.25, 2.06, -0.26, BRONZE, 'metal', 14);
    const d2 = disco(g, 0.12, 0.015, -0.25, 2.06, -0.26, OURO, 'metal', 14);
    d2.rotation.z = Math.PI / 2;
    brilho(g, 0.05, 0.05, 0.05, -0.25, 2.04, -0.26, '#8ab0f0');
    ciDeitado(g, 0.03, 0.4, 0.2, 1.91, -0.26, '#7a5a34', 'metal');
    for (let k = 0; k < 4; k++) brilho(g, 0.03, 0.03, 0.02, -0.3 + k * 0.2, 0.4 + k * 0.45, -0.07, '#f0e8a0');
  },
};

// ------------------------------------------------------------------ pecas locais usadas acima
function pernasLarga(g: G) {
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.1, 0.18, 0.1, sx * 0.46, 0, sz * 0.46, MAD_ESC, 'madeira');
}

function catreX(g: G, madeira: string, pano: string, coberta: string) {
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 0.28, 0.07, sx * 0.4, 0, sz * 0.44, madeira, 'madeira');
  cx(g, 0.04, 0.05, 0.92, -0.4, 0.26, 0, madeira, 'madeira');
  cx(g, 0.04, 0.05, 0.92, 0.4, 0.26, 0, madeira, 'madeira');
  cx(g, 0.84, 0.05, 0.05, 0, 0.26, -0.44, madeira, 'madeira');
  cx(g, 0.84, 0.05, 0.05, 0, 0.26, 0.44, madeira, 'madeira');
  cx(g, 0.76, 0.04, 0.86, 0, 0.28, 0, pano, 'palha');
  cx(g, 0.7, 0.07, 0.4, 0, 0.32, 0.18, coberta, 'pano');
  cx(g, 0.4, 0.08, 0.2, 0, 0.32, -0.3, '#d8d0b8', 'pano');
}

function carvao(g: G, s: () => number, cor: string, brasa: boolean) {
  cx(g, 0.9, 0.3, 0.7, 0, 0, 0, '#4a3a2a', 'madeira');
  cx(g, 0.82, 0.04, 0.62, 0, 0.3, 0, '#2a1c10');
  for (let k = 0; k < 14; k++) {
    const t = cx(g, 0.1 + s() * 0.08, 0.08 + s() * 0.06, 0.1 + s() * 0.08, -0.32 + (k % 5) * 0.16 + s() * 0.04, 0.3 + Math.floor(k / 5) * 0.05, -0.22 + Math.floor(k / 5) * 0.22 + s() * 0.05, k % 3 ? '#1a1a1e' : cor, 'pedra');
    t.rotation.y = s() * 3;
  }
  if (brasa) brilho(g, 0.06, 0.03, 0.06, 0.12, 0.45, 0.1, '#ff7a2a');
  cx(g, 0.2, 0.2, 0.04, 0.44, 0.1, 0.36, '#2a2a30', 'metal');
  cx(g, 0.04, 0.24, 0.04, 0.46, 0.12, 0.2, '#4a4a52', 'metal');
}

function clepsidra(g: G, vidro: string, agua: string, nivel: number, quebrada: boolean, grande = false) {
  const esc = grande ? 1 : 0.85;
  cx(g, 0.6, 0.08, 0.5, 0, 0, 0, MAD_ESC, 'madeira');
  for (const x of [-0.24, 0.24]) cx(g, 0.07, 1.3 * esc, 0.07, x, 0.08, 0, '#6a4a2a', 'madeira');
  cx(g, 0.62, 0.07, 0.4, 0, 1.38 * esc, 0, MAD, 'madeira');
  // vaso de cima, bico e vaso de baixo
  ci(g, 0.2, 0.14, 0.4 * esc, 0, 0.8 * esc, 0, vidro, 'liso', 12);
  if (!quebrada) {
    ci(g, 0.19, 0.13, 0.4 * esc * nivel, 0, 0.8 * esc, 0, agua, 'liso', 12);
    brilho(g, 0.02, 0.12, 0.02, 0, 0.62 * esc, 0.0, '#8ac0e8');
  }
  ci(g, 0.03, 0.03, 0.2 * esc, 0, 0.62 * esc, 0, '#8a8a92', 'metal', 6);
  ci(g, 0.2, 0.2, 0.46 * esc, 0, 0.1, 0, vidro, 'liso', 12);
  if (!quebrada) {
    ci(g, 0.19, 0.19, 0.46 * esc * (1 - nivel) * 0.8, 0, 0.1, 0, agua, 'liso', 12);
    brilho(g, 0.3, 0.012, 0.3, 0, 0.1 + 0.46 * esc * (1 - nivel) * 0.8, 0.0, '#6aa8d0');
  } else {
    cx(g, 0.1, 0.18, 0.1, 0.18, 0.4, 0.14, '#1a1a1e').rotation.z = 0.3;
    cx(g, 0.12, 0.02, 0.1, -0.2, 0.7, 0.1, '#1a1a1e');
  }
  // escala de marcas na haste
  for (let k = 0; k < 6; k++) cx(g, 0.05, 0.015, 0.02, 0.24, 0.2 + k * 0.18, 0.05, '#1a1410');
  if (grande) ci(g, 0.08, 0.08, 0.05, 0, 1.45, 0, BRONZE, 'metal', 8);
}

function cocho(boi: boolean) {
  return ((g, s) => {
    cx(g, 0.96, 0.3, 0.5, 0, 0, 0.0, '#7a5a34', 'madeira');
    cx(g, 0.84, 0.04, 0.38, 0, 0.29, 0.0, '#3a2a18');
    for (const x of [-0.4, 0.4]) cx(g, 0.1, 0.34, 0.56, x, 0.0, 0.0, MAD_ESC, 'madeira');
    for (const x of [-0.3, 0.3]) cx(g, 0.1, 0.14, 0.54, x, 0, 0, MAD_ESC, 'madeira');
    if (boi) {
      for (let k = 0; k < 8; k++) cx(g, 0.2 + s() * 0.1, 0.04, 0.04, -0.3 + s() * 0.5, 0.31 + (k % 3) * 0.03, -0.12 + s() * 0.24, k % 2 ? '#c8a838' : '#a88a30', 'palha');
      for (const x of [-0.4, 0.4]) cx(g, 0.06, 0.5, 0.06, x, 0.3, -0.3, MAD_ESC, 'madeira');
    } else {
      brilho(g, 0.82, 0.02, 0.36, 0, 0.29, 0, '#4a8ac0');
      cx(g, 0.12, 0.03, 0.08, 0.2, 0.31, 0.0, '#8ac0e8');
    }
  }) as Modelo;
}

function vasoF(g: G, x: number, y: number) {
  ci(g, 0.1, 0.07, 0.16, x, y, 0.0, BARRO, 'liso', 8);
  for (let k = 0; k < 4; k++) cx(g, 0.05, 0.1, 0.05, x + (k - 1.5) * 0.04, y + 0.16, 0, k % 2 ? '#e86a8a' : '#4a8a3a', 'pano');
}

function espelhoBronze(g: G, vidro: string, luz: boolean) {
  const z = naParede + 0.04;
  disco(g, 0.3, 0.04, 0, 1.4, z, BRONZE, 'metal', 16);
  disco(g, 0.25, 0.05, 0, 1.4, z + 0.01, vidro, 'metal', 16);
  brilho(g, 0.08, 0.22, 0.01, -0.1, 1.45, z + 0.04, '#fff8d0');
  cx(g, 0.08, 0.12, 0.05, 0, 1.06, z, BRONZE, 'metal');
  cx(g, 0.1, 0.06, 0.12, 0, 1.0, z + 0.02, MAD_ESC, 'madeira');
  if (luz) {
    cx(g, 0.1, 0.1, 0.12, 0.38, 1.1, z + 0.04, FERRO, 'metal');
    brilho(g, 0.07, 0.1, 0.07, 0.38, 1.2, z + 0.04, '#ffd060');
  }
}

function estandarteX(g: G, cor: string, ouro: string, s: () => number) {
  ci(g, 0.14, 0.18, 0.06, 0, 0, -0.2, '#8a8a92', 'pedra', 10);
  cx(g, 0.05, 2.0, 0.05, 0, 0.06, -0.2, '#6a4a2a', 'madeira');
  cx(g, 0.62, 0.05, 0.05, 0, 1.85, -0.2, ouro, 'metal');
  cx(g, 0.52, 0.9, 0.03, 0, 0.95, -0.18, cor, 'pano');
  for (let k = 0; k < 5; k++) cx(g, 0.06, 0.1, 0.03, -0.2 + k * 0.1, 0.85, -0.18, ouro, 'pano');
  cx(g, 0.3, 0.3, 0.02, 0, 1.3, -0.16, ouro, 'pano');
  cx(g, 0.2, 0.2, 0.02, 0, 1.35, -0.15, cl(cor, 0.8), 'pano');
  ci(g, 0.05, 0.05, 0.1, 0, 2.06, -0.2, ouro, 'metal', 8);
  ci(g, 0.02, 0.02, 0.08, 0, 2.16, -0.2, ouro, 'metal', 6);
  for (const x of [-0.2, 0, 0.2]) cx(g, 0.02, 0.1 + s() * 0.04, 0.02, x, 0.8, -0.16, ouro, 'pano');
}
