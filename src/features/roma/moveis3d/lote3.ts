import * as THREE from 'three';
import { BARRO, BRONZE, CREME, MAD_ESC, Modelo, anfora, brilho, ci, ciDeitado, cx, fogo, mesa, naParede, prato } from './pecas';

/** Lote 3 dos móveis 3D: mesas de ofício, nichos, pilões, pilhas, painéis e peças de parede. */

type G = THREE.Group;

// ------------------------------------------------------------------ peças pequenas de apoio
const vela = (g: G, x: number, y: number, z: number, h = 0.12) => {
  ci(g, 0.025, 0.03, h, x, y, z, '#f0e8d0', 'liso', 8);
  brilho(g, 0.03, 0.05, 0.03, x, y + h, z, '#ffd060');
};
const papel = (g: G, x: number, y: number, z: number, w: number, d: number, cor = '#f0e8d0') => cx(g, w, 0.012, d, x, y, z, cor, 'pano');
const rolo = (g: G, x: number, y: number, z: number, cor = CREME, comp = 0.3) => {
  ciDeitado(g, 0.035, comp, x, y, z, cor, 'pano');
};
const livro = (g: G, x: number, y: number, z: number, cor: string, w = 0.2, d = 0.15) => {
  cx(g, w, 0.045, d, x, y, z, cor, 'pano');
  cx(g, w - 0.02, 0.03, d - 0.01, x + 0.01, y + 0.008, z, '#f0e8d0', 'pano');
};
const tinteiro = (g: G, x: number, y: number, z: number, cor = '#2a2a3a') => {
  ci(g, 0.04, 0.05, 0.07, x, y, z, cor, 'liso', 8);
  cx(g, 0.012, 0.16, 0.012, x + 0.05, y + 0.03, z, '#f4f0e4');
};
const dado = (g: G, x: number, y: number, z: number, cor = '#f0ece0') => {
  cx(g, 0.05, 0.05, 0.05, x, y, z, cor);
  cx(g, 0.014, 0.004, 0.014, x, y + 0.05, z, '#1a1410');
};
const moedas = (g: G, x: number, y: number, z: number, n: number, cor = BRONZE) => {
  for (let k = 0; k < n; k++) ci(g, 0.04, 0.04, 0.012, x, y + k * 0.013, z, cor, 'metal', 8);
};
const caneca = (g: G, x: number, y: number, z: number, cor = '#a8a090') => {
  ci(g, 0.05, 0.05, 0.1, x, y, z, cor, 'metal', 8);
  cx(g, 0.03, 0.06, 0.02, x + 0.07, y + 0.02, z, cor, 'metal');
  brilho(g, 0.07, 0.01, 0.07, x, y + 0.095, z, '#c88a2a');
};
/** Anel de pequenas caixas em volta de um ponto (coroa de louro, aro). */
const anel = (g: G, n: number, raio: number, x: number, y: number, z: number, cor: string, tam = 0.05) => {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    cx(g, tam, tam, tam, x + Math.cos(a) * raio, y, z + Math.sin(a) * raio, cor, 'pano');
  }
};
/** Engrenagem: disco com dentes; deitada ou virada para a frente. */
const engrenagem = (g: G, r: number, x: number, y: number, z: number, cor: string, vertical = true, dentes = 8) => {
  const p = new THREE.Group();
  ci(p, r, r, 0.04, 0, -0.02, 0, cor, 'metal', 12);
  ci(p, r * 0.3, r * 0.3, 0.07, 0, -0.035, 0, tomEsc(cor), 'metal', 8);
  for (let k = 0; k < dentes; k++) {
    const a = (k / dentes) * Math.PI * 2;
    cx(p, r * 0.3, 0.04, r * 0.3, Math.cos(a) * (r + r * 0.1), -0.02, Math.sin(a) * (r + r * 0.1), cor, 'metal');
  }
  if (vertical) p.rotation.x = Math.PI / 2;
  p.position.set(x, y, z);
  g.add(p);
};
const tomEsc = (cor: string) => new THREE.Color(cor).multiplyScalar(0.6).getStyle();
/** Quadro pendurado na parede: moldura e fundo. y é a base. */
const quadro = (g: G, w: number, h: number, y: number, fundo: string, moldura = '#6a4424', x = 0, t: 'pano' | 'liso' | 'pedra' = 'pano') => {
  cx(g, w, h, 0.04, x, y, naParede, moldura, 'madeira');
  cx(g, w - 0.08, h - 0.08, 0.02, x, y + 0.04, naParede + 0.025, fundo, t);
};
/** Nicho na parede: moldura de pedra, fundo escuro e uma prateleira. */
const nicho = (g: G, w: number, h: number, y: number, x = 0, cor = '#c8c0b0') => {
  cx(g, w, h, 0.1, x, y, naParede + 0.02, cor, 'pedra');
  cx(g, w - 0.14, h - 0.14, 0.04, x, y + 0.07, naParede + 0.08, '#2a2420');
  cx(g, w + 0.04, 0.05, 0.16, x, y + 0.03, naParede + 0.1, tomEsc(cor), 'pedra');
};
const pilaoBase = (g: G, cor: string, r = 0.26) => {
  ci(g, r * 0.7, r * 0.5, 0.1, 0, 0, 0, cor, 'pedra', 12);
  ci(g, r, r * 0.7, 0.3, 0, 0.1, 0, cor, 'pedra', 12);
  ci(g, r * 0.8, r * 0.8, 0.03, 0, 0.4, 0, tomEsc(cor), 'pedra', 12);
};
const pilao = (g: G, cor: string, miolo: string, pistilo: string) => {
  pilaoBase(g, cor);
  ci(g, 0.21, 0.21, 0.02, 0, 0.38, 0, miolo, 'pano', 12);
  const p = new THREE.Group();
  ci(p, 0.035, 0.05, 0.6, 0, 0, 0, pistilo, 'madeira', 8);
  ci(p, 0.06, 0.05, 0.08, 0, 0.0, 0, '#8a8478', 'pedra', 8);
  p.rotation.z = -0.25;
  p.position.set(-0.04, 0.4, 0.02);
  g.add(p);
};
const pilhaAlmofada = (g: G, y: number, x: number, cor: string, c2: string, tam = 0.6) => {
  cx(g, tam, 0.12, tam * 0.8, x, y, 0, cor, 'pano');
  cx(g, tam * 0.9, 0.025, tam * 0.7, x, y + 0.12, 0, c2, 'pano');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cx(g, 0.05, 0.05, 0.05, x + sx * tam * 0.48, y + 0.03, sz * tam * 0.38, '#e8c860');
};

export const MODELOS_LOTE_3: Record<string, Modelo> = {
  // ------------------------------------------------------------------ parede e máquinas
  'mapa-rotas-pombo': (g, s) => {
    cx(g, 0.86, 0.62, 0.03, 0, 1.05, naParede, '#e8dcc0', 'pano');
    cx(g, 0.92, 0.05, 0.05, 0, 1.67, naParede + 0.01, '#8a6440', 'madeira');
    cx(g, 0.92, 0.05, 0.05, 0, 1.02, naParede + 0.01, '#8a6440', 'madeira');
    for (const x of [-0.46, 0.46]) ci(g, 0.03, 0.03, 0.08, x, 1.68, naParede + 0.01, MAD_ESC, 'madeira', 8);
    // linhas de rota e alfinetes vermelhos
    cx(g, 0.5, 0.012, 0.01, -0.05, 1.32, naParede + 0.025, '#5a4a3a');
    cx(g, 0.012, 0.22, 0.01, 0.2, 1.2, naParede + 0.025, '#5a4a3a');
    cx(g, 0.36, 0.012, 0.01, 0.02, 1.2, naParede + 0.025, '#3a6a9a');
    for (let k = 0; k < 4; k++) {
      cx(g, 0.05, 0.05, 0.04, -0.3 + k * 0.2, 1.16 + (k % 2) * 0.18 + s() * 0.05, naParede + 0.04, '#a42a2a');
      cx(g, 0.015, 0.015, 0.03, -0.3 + k * 0.2, 1.2 + (k % 2) * 0.18, naParede + 0.06, '#ffd8d0');
    }
    // pombinho de cartão no canto
    cx(g, 0.1, 0.06, 0.03, 0.3, 1.5, naParede + 0.03, '#f4f0e8');
    cx(g, 0.04, 0.04, 0.03, 0.36, 1.55, naParede + 0.03, '#f4f0e8');
  },
  'maquina-coberta': (g) => {
    cx(g, 0.92, 0.12, 0.92, 0, 0, 0, '#6a6460', 'pedra');
    ci(g, 0.07, 0.07, 0.5, -0.38, 0.12, 0.38, '#3a3a3e', 'metal', 8);
    // o pano jogado por cima, em degraus
    cx(g, 0.84, 0.46, 0.84, 0, 0.12, 0, '#c8c0b0', 'pano');
    cx(g, 0.72, 0.3, 0.72, 0, 0.58, 0, '#d8d0c0', 'pano');
    cx(g, 0.48, 0.22, 0.5, 0.02, 0.88, -0.02, '#d8d0c0', 'pano');
    cx(g, 0.2, 0.18, 0.2, 0.1, 1.1, 0, '#c8c0b0', 'pano');
    for (let k = 0; k < 4; k++) cx(g, 0.03, 0.4, 0.03, -0.3 + k * 0.2, 0.14, 0.43, '#a8a090', 'pano');
    // pontas da máquina escapando do pano
    cx(g, 0.12, 0.1, 0.06, 0.36, 0.3, 0.44, '#3a3a3e', 'metal');
    ci(g, 0.04, 0.04, 0.2, 0.36, 0.5, 0.44, '#a8843a', 'metal', 8);
  },
  'maquina-olho': (g) => {
    cx(g, 0.9, 0.16, 0.8, 0, 0, 0, '#5a4a3a', 'madeira');
    cx(g, 0.7, 0.5, 0.6, 0, 0.16, 0, '#8a6a30', 'metal');
    for (const x of [-0.3, 0.3]) for (const y of [0.24, 0.5]) cx(g, 0.05, 0.05, 0.03, x, y, 0.31, '#d8b050', 'metal');
    // o olho: aro de latão, globo roxo e pupila
    ci(g, 0.3, 0.3, 0.08, 0, 0.35, 0.28, '#c8a050', 'metal', 14).rotation.x = Math.PI / 2;
    cx(g, 0.4, 0.4, 0.08, 0, 0.8, 0, '#a8843a', 'metal');
    brilho(g, 0.3, 0.3, 0.14, 0, 0.85, 0.02, '#8a4ad8');
    brilho(g, 0.16, 0.16, 0.06, 0, 0.92, 0.1, '#d8b0ff');
    brilho(g, 0.06, 0.1, 0.04, 0, 0.94, 0.14, '#ffffff');
    for (const x of [-0.2, 0.2]) ci(g, 0.03, 0.03, 0.34, x, 0.66, -0.2, '#5a2a8a', 'metal', 8);
    cx(g, 0.5, 0.05, 0.05, 0, 1.2, -0.2, '#8a6a30', 'metal');
    brilho(g, 0.1, 0.04, 0.04, 0.2, 1.2, -0.2, '#8a4ad8');
  },
  'mascaras-parede': (g, s) => {
    cx(g, 0.92, 0.06, 0.06, 0, 1.55, naParede, MAD_ESC, 'madeira');
    const cores = ['#e8c8a0', '#c8d8e8', '#e8e4dc'];
    for (let k = 0; k < 3; k++) {
      const x = -0.3 + k * 0.3;
      const y = 1.0 + (k % 2) * 0.12 + s() * 0.04;
      cx(g, 0.02, 0.5 - (y - 1.0), 0.02, x, y + 0.35, naParede + 0.02, '#8a6a44');
      cx(g, 0.22, 0.3, 0.05, x, y, naParede + 0.04, cores[k]!, 'pano');
      cx(g, 0.18, 0.06, 0.05, x, y + 0.26, naParede + 0.045, tomEsc(cores[k]!), 'pano');
      for (const sx of [-1, 1]) cx(g, 0.05, 0.04, 0.02, x + sx * 0.06, y + 0.15, naParede + 0.07, '#1a1410');
      cx(g, 0.03, 0.08, 0.04, x, y + 0.09, naParede + 0.07, tomEsc(cores[k]!), 'pano');
      cx(g, 0.1, 0.025, 0.02, x, y + 0.04, naParede + 0.07, k === 2 ? '#a42a2a' : '#1a1410');
    }
  },
  'medidor-agua': (g) => {
    cx(g, 0.5, 0.12, 0.5, 0, 0, 0.05, '#a8803a', 'metal');
    cx(g, 0.14, 1.5, 0.14, 0, 0.12, -0.2, '#4a3a20', 'madeira');
    // tubo de vidro com a água subindo
    cx(g, 0.1, 1.2, 0.04, 0, 0.2, -0.11, '#d8e8f0');
    brilho(g, 0.06, 0.62, 0.03, 0, 0.22, -0.09, '#4a8ac8');
    brilho(g, 0.07, 0.02, 0.03, 0, 0.84, -0.08, '#a8d0f0');
    for (let k = 0; k < 9; k++) cx(g, k % 3 === 0 ? 0.14 : 0.08, 0.015, 0.02, 0.11, 0.25 + k * 0.13, -0.1, '#a8803a', 'metal');
    cx(g, 0.2, 0.1, 0.12, 0, 1.64, -0.2, '#a8803a', 'metal');
    ci(g, 0.14, 0.14, 0.1, 0, 0.12, 0.1, '#6a4a2a', 'madeira', 12);
    brilho(g, 0.22, 0.02, 0.22, 0, 0.2, 0.1, '#4a8ac8');
    cx(g, 0.05, 0.3, 0.05, 0.2, 0.12, 0, '#6a4a2a', 'madeira');
  },

  // ------------------------------------------------------------------ mesas
  'mesa-apostas': mesa((g, s, y) => {
    cx(g, 0.84, 0.01, 0.66, 0, y, 0, '#6a2a2a', 'pano');
    cx(g, 0.84, 0.012, 0.02, 0, y + 0.01, 0, '#d8b040');
    for (let k = 0; k < 3; k++) dado(g, -0.2 + k * 0.1 + s() * 0.04, y + 0.01, 0.1 + s() * 0.1);
    moedas(g, 0.25, y + 0.01, -0.15, 5);
    moedas(g, 0.33, y + 0.01, -0.05, 3, '#d8d0c0');
    moedas(g, -0.3, y + 0.01, -0.18, 4);
    ci(g, 0.06, 0.05, 0.1, 0.05, y + 0.01, -0.2, '#3a2010', 'madeira', 8);
    cx(g, 0.14, 0.02, 0.1, 0.28, y + 0.01, 0.15, '#e8e0cc', 'pano');
  }, 0.92, '#5a3418'),
  'mesa-astronomo': mesa((g, s, y) => {
    papel(g, -0.2, y, 0.05, 0.36, 0.32, '#3a4a7a');
    for (let k = 0; k < 6; k++) cx(g, 0.02, 0.005, 0.02, -0.34 + s() * 0.28, y + 0.013, -0.08 + s() * 0.26, '#f8d060');
    // astrolábio: aro de latão sobre um pé
    ci(g, 0.07, 0.09, 0.05, 0.22, y, -0.12, BRONZE, 'metal', 10);
    anel(g, 10, 0.1, 0.22, y + 0.12, -0.12, BRONZE, 0.025);
    cx(g, 0.2, 0.015, 0.015, 0.22, y + 0.115, -0.12, BRONZE, 'metal');
    // luneta deitada
    ciDeitado(g, 0.035, 0.42, 0.1, y + 0.02, 0.22, '#8a6a30', 'metal');
    ci(g, 0.05, 0.05, 0.02, -0.12, y + 0.02, 0.22, '#d8c8a0', 'metal', 8);
    vela(g, 0.36, y, 0.18);
  }, 0.92, '#4a2e18'),
  'mesa-augurio': mesa((g, s, y) => {
    cx(g, 0.86, 0.012, 0.68, 0, y, 0, '#f8f0e0', 'pano');
    ci(g, 0.13, 0.12, 0.03, -0.2, y + 0.01, 0, '#8a6a3a', 'metal', 10);
    for (let k = 0; k < 6; k++) cx(g, 0.02, 0.02, 0.02, -0.26 + s() * 0.12, y + 0.04, -0.06 + s() * 0.12, '#e8d8a0');
    // ave negra de augúrio e varinha
    cx(g, 0.1, 0.1, 0.16, 0.22, y + 0.01, -0.08, '#3a3a3a');
    cx(g, 0.06, 0.07, 0.06, 0.22, y + 0.1, 0.02, '#3a3a3a');
    cx(g, 0.02, 0.02, 0.05, 0.22, y + 0.12, 0.07, '#e8a040');
    ciDeitado(g, 0.012, 0.5, 0, y + 0.01, 0.25, '#5a4a3a');
    vela(g, 0.05, y + 0.01, -0.22);
    cx(g, 0.12, 0.012, 0.12, 0.25, y + 0.01, 0.2, '#6a4424', 'madeira');
  }, 0.92, '#6a4424'),
  'mesa-banquete': mesa((g, _s, y) => {
    cx(g, 0.96, 0.012, 0.7, 0, y, 0, '#7a2a6a', 'pano');
    cx(g, 0.96, 0.1, 0.012, 0, y - 0.09, 0.355, '#7a2a6a', 'pano');
    prato(g, -0.3, y + 0.01, 0.2);
    prato(g, 0.3, y + 0.01, 0.2);
    // cacho de uvas, assado, jarra e taças
    for (let k = 0; k < 6; k++) cx(g, 0.04, 0.04, 0.04, -0.12 + (k % 3) * 0.04, y + 0.02 + (k >> 1) * 0.03, -0.1 + (k % 2) * 0.03, '#6a2a8a');
    cx(g, 0.2, 0.08, 0.14, 0.12, y + 0.01, -0.12, '#8a4a2a', 'pano');
    cx(g, 0.16, 0.03, 0.1, 0.12, y + 0.09, -0.12, '#a8643a');
    anfora(g, -0.38, -0.18, 0.28, '#9a6a3a');
    for (const x of [-0.08, 0.5 - 0.5 + 0.02]) ci(g, 0.03, 0.02, 0.08, x, y + 0.01, 0.0, BRONZE, 'metal', 8);
    cx(g, 0.1, 0.08, 0.1, 0.4, y + 0.01, -0.12, '#c88a3a', 'pano');
    cx(g, 0.04, 0.1, 0.04, -0.38, y + 0.01, 0.0, '#e8dcc0');
    vela(g, 0.42, y + 0.01, 0.05);
  }, 1.0, '#7a4a24'),
  'mesa-barqueiro': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.64, 0, y, 0, '#e8dcb8', 'pano');
    cx(g, 0.5, 0.012, 0.3, -0.12, y + 0.012, -0.08, '#3e7aa0', 'pano');
    // barquinho de madeira
    cx(g, 0.26, 0.05, 0.1, 0.18, y + 0.01, 0.08, '#7a5a3a', 'madeira');
    cx(g, 0.1, 0.04, 0.08, 0.3, y + 0.03, 0.08, '#7a5a3a', 'madeira');
    cx(g, 0.012, 0.18, 0.012, 0.16, y + 0.06, 0.08, '#5a3a1e');
    cx(g, 0.1, 0.12, 0.008, 0.2, y + 0.1, 0.08, '#f0ece0', 'pano');
    ciDeitado(g, 0.012, 0.4, -0.2, y + 0.012, 0.25, '#5a3a1e');
    cx(g, 0.1, 0.02, 0.06, -0.38, y + 0.012, 0.25, '#5a3a1e');
    ci(g, 0.06, 0.06, 0.04, -0.3, y, -0.25, '#3a3a3e', 'metal', 8);
    moedas(g, 0.36, y + 0.012, -0.22, 3);
  }, 0.92, '#7a5a3a'),
  'mesa-barro': mesa((g, s, y) => {
    // roda de oleiro com um vaso nascendo
    ci(g, 0.13, 0.13, 0.04, -0.2, y, 0, '#6a4424', 'madeira', 12);
    ci(g, 0.07, 0.1, 0.1, -0.2, y + 0.04, 0, '#a8784a', 'liso', 10);
    ci(g, 0.04, 0.07, 0.07, -0.2, y + 0.14, 0, '#a8784a', 'liso', 10);
    for (let k = 0; k < 3; k++) cx(g, 0.1 + s() * 0.05, 0.07, 0.1, 0.12 + k * 0.1, y + (k % 2) * 0.04, -0.15 + s() * 0.1, '#8a6a3a', 'liso');
    ci(g, 0.06, 0.05, 0.12, 0.25, y, 0.18, BARRO, 'liso', 10);
    ci(g, 0.05, 0.05, 0.08, -0.05, y, 0.22, '#c8a888', 'liso', 10);
    cx(g, 0.03, 0.01, 0.16, 0.0, y, 0.15, '#c8a040', 'madeira');
    ci(g, 0.08, 0.06, 0.05, 0.35, y, -0.05, '#3a6a9a', 'liso', 8);
  }, 0.92, '#6a4424'),
  'mesa-bilhetes': mesa((g, s, y) => {
    // caixa de bilhetes com fenda e montinhos de fichas
    cx(g, 0.26, 0.16, 0.2, -0.22, y, -0.1, '#7a5a34', 'madeira');
    cx(g, 0.14, 0.012, 0.02, -0.22, y + 0.165, -0.1, '#1a1410');
    for (let k = 0; k < 3; k++) {
      cx(g, 0.1, 0.01 + k * 0.012, 0.07, 0.12 + k * 0.12, y, 0.12 + (k % 2) * 0.04, '#f0e8d0', 'pano');
      cx(g, 0.1, 0.012, 0.015, 0.12 + k * 0.12, y + 0.012 + k * 0.012, 0.12, '#a42a2a');
    }
    for (let k = 0; k < 5; k++) papel(g, -0.2 + s() * 0.2, y + 0.002 * k, 0.15 + s() * 0.1, 0.08, 0.05);
    moedas(g, 0.3, y, -0.2, 3);
  }, 0.92, '#4a2a10'),
  'mesa-calculos': mesa((g, s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#3a3a6a', 'pano');
    // ábaco: moldura de madeira, hastes e contas
    cx(g, 0.4, 0.03, 0.3, -0.12, y + 0.012, 0.02, '#5a3a1e', 'madeira');
    for (let r = 0; r < 4; r++) {
      cx(g, 0.34, 0.012, 0.012, -0.12, y + 0.05, -0.08 + r * 0.07, '#c8a040', 'metal');
      for (let k = 0; k < 4; k++) cx(g, 0.035, 0.035, 0.035, -0.26 + (s() < 0.5 ? k : k + 3) * 0.045, y + 0.04, -0.08 + r * 0.07, r % 2 ? '#6a3a3a' : '#f0e8d0');
    }
    cx(g, 0.18, 0.02, 0.22, 0.25, y + 0.012, -0.05, '#7a6a8a', 'pano');
    papel(g, 0.25, y + 0.032, -0.05, 0.14, 0.18);
    ci(g, 0.04, 0.04, 0.02, 0.18, y + 0.012, 0.22, '#c8a040', 'metal', 8);
    vela(g, 0.36, y + 0.012, 0.2);
  }, 0.92, '#2a2030'),
  'mesa-cambio': mesa((g, s, y) => {
    // balança de dois pratos
    cx(g, 0.04, 0.3, 0.04, -0.15, y, -0.1, BRONZE, 'metal');
    cx(g, 0.34, 0.025, 0.03, -0.15, y + 0.3, -0.1, BRONZE, 'metal');
    for (const x of [-0.31, 0.01]) {
      cx(g, 0.01, 0.15, 0.01, x, y + 0.15, -0.1, '#a8a090');
      ci(g, 0.07, 0.05, 0.02, x, y + 0.13, -0.1, BRONZE, 'metal', 10);
    }
    moedas(g, -0.31, y + 0.15, -0.1, 3);
    cx(g, 0.04, 0.04, 0.04, 0.01, y + 0.15, -0.1, '#6a6a74', 'pedra');
    // pilhas de moedas e uma caixa
    for (let k = 0; k < 4; k++) moedas(g, 0.12 + k * 0.1, y, 0.15 + (k % 2) * 0.08, 2 + Math.floor(s() * 5), k % 2 ? '#d8d0c0' : BRONZE);
    cx(g, 0.22, 0.12, 0.16, -0.3, y, 0.2, '#5a3a1e', 'madeira');
    cx(g, 0.22, 0.03, 0.17, -0.3, y + 0.12, 0.2, BRONZE, 'metal');
  }, 1.0, '#5a4a2a'),
  'mesa-cera': mesa((g, s, y) => {
    for (let k = 0; k < 3; k++) {
      cx(g, 0.2, 0.03, 0.26, -0.28 + k * 0.24, y, 0.04, '#6a4a2a', 'madeira');
      cx(g, 0.16, 0.01, 0.2, -0.28 + k * 0.24, y + 0.03, 0.04, '#c8a868', 'liso');
      cx(g, 0.1, 0.004, 0.01, -0.28 + k * 0.24, y + 0.04, 0.02 + s() * 0.04, '#7a5a30');
    }
    ci(g, 0.07, 0.08, 0.06, 0.28, y, -0.2, '#d8b860', 'liso', 8);
    cx(g, 0.012, 0.1, 0.012, 0.34, y + 0.03, -0.18, '#2a1a0e');
    ciDeitado(g, 0.01, 0.18, -0.1, y + 0.01, -0.22, '#2a1a0e');
    vela(g, -0.34, y, -0.22);
  }, 0.92, '#7a5a3a'),
  'mesa-chas': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#e8e0f0', 'pano');
    cx(g, 0.52, 0.02, 0.36, 0, y + 0.012, 0, '#6a5a7a', 'metal');
    // bule: corpo, bico, alça e tampa
    ci(g, 0.08, 0.1, 0.12, -0.12, y + 0.032, 0, '#c8c0e0', 'liso', 10);
    ci(g, 0.03, 0.04, 0.03, -0.12, y + 0.15, 0, '#c8c0e0', 'liso', 8);
    cx(g, 0.1, 0.03, 0.03, -0.24, y + 0.1, 0, '#c8c0e0');
    cx(g, 0.03, 0.09, 0.03, 0.0, y + 0.06, 0, '#c8c0e0');
    for (let k = 0; k < 3; k++) {
      ci(g, 0.045, 0.03, 0.05, 0.1 + (k % 2) * 0.11, y + 0.032, -0.08 + (k >> 1) * 0.14 + (k === 2 ? 0 : 0), '#f0ece8', 'liso', 8);
    }
    cx(g, 0.1, 0.03, 0.08, 0.35, y, 0.2, '#3a2a4a', 'pano');
    brilho(g, 0.05, 0.02, 0.05, 0.1, y + 0.08, -0.08, '#a86a2a');
  }, 0.92, '#3a2a4a'),
  'mesa-chave-biblioteca': mesa((g, _s, y) => {
    // dois mastros de madeira com chaves penduradas
    for (const [x, cor] of [[-0.25, '#c8a040'], [0.15, '#4a4440']] as const) {
      cx(g, 0.03, 0.26, 0.03, x, y, -0.1, '#5a3a1e', 'madeira');
      cx(g, 0.1, 0.02, 0.03, x, y + 0.24, -0.1, '#5a3a1e', 'madeira');
      for (let k = 0; k < 3; k++) {
        cx(g, 0.012, 0.09, 0.012, x - 0.04 + k * 0.04, y + 0.15, -0.07, cor, 'metal');
        cx(g, 0.04, 0.04, 0.012, x - 0.04 + k * 0.04, y + 0.12, -0.07, cor, 'metal');
      }
    }
    cx(g, 0.18, 0.04, 0.12, 0.34, y, 0.15, '#4a4440', 'metal');
    cx(g, 0.012, 0.012, 0.1, 0.34, y + 0.04, 0.15, '#c8a040', 'metal');
    livro(g, -0.2, y, 0.18, '#a83a2a', 0.22, 0.16);
    tinteiro(g, 0.02, y, 0.22);
  }, 0.92, '#6a4a2a'),
  'mesa-copiar': mesa((g, _s, y) => {
    papel(g, -0.05, y, 0.08, 0.34, 0.26, '#f4ecd8');
    cx(g, 0.28, 0.003, 0.01, -0.05, y + 0.012, 0.0, '#4a3a2a');
    cx(g, 0.2, 0.003, 0.01, -0.05, y + 0.012, 0.06, '#4a3a2a');
    rolo(g, -0.2, y, -0.2, '#e8dcc0', 0.34);
    rolo(g, -0.15, y + 0.07, -0.2, '#d8c8a0', 0.3);
    tinteiro(g, 0.3, y, -0.12);
    cx(g, 0.012, 0.012, 0.18, 0.22, y + 0.01, 0.15, '#4a3a2a');
    cx(g, 0.03, 0.01, 0.06, 0.22, y + 0.012, 0.25, '#e8e4d8');
    ci(g, 0.045, 0.05, 0.05, -0.36, y, 0.2, '#8a8070', 'metal', 8);
    brilho(g, 0.04, 0.05, 0.04, -0.36, y + 0.05, 0.2, '#f8d060');
  }, 0.92, '#7a5030'),
  'mesa-coroas': mesa((g, _s, y) => {
    // coroas de louro em ramos de folhas
    for (const [x, z] of [[-0.18, 0.06], [0.2, -0.04]] as const) {
      anel(g, 10, 0.13, x, y + 0.01, z, '#4a7a34', 0.06);
      anel(g, 5, 0.13, x, y + 0.045, z, '#6a9a44', 0.04);
      cx(g, 0.05, 0.04, 0.04, x, y + 0.01, z + 0.13, '#c83a3a', 'pano');
    }
    cx(g, 0.16, 0.12, 0.16, 0.3, y, -0.2, '#f0ece0', 'pano');
    ci(g, 0.07, 0.07, 0.02, -0.3, y, -0.22, BRONZE, 'metal', 8);
    cx(g, 0.2, 0.01, 0.03, 0.0, y, 0.28, '#4a7a34', 'pano');
  }, 0.92, '#6a4424'),
  'mesa-costura': mesa((g, _s, y) => {
    cx(g, 0.4, 0.03, 0.3, -0.15, y, 0.02, '#e8e0cc', 'pano');
    cx(g, 0.03, 0.032, 0.3, -0.15, y, 0.02, '#8a3a2a', 'pano');
    cx(g, 0.2, 0.04, 0.2, -0.2, y + 0.03, 0.0, '#d8cdb4', 'pano');
    // carretéis de linha, tesoura e agulha
    for (let k = 0; k < 3; k++) {
      ci(g, 0.035, 0.035, 0.07, 0.25 + k * 0.08, y, -0.15, k === 1 ? '#3a5a9a' : '#c83a3a', 'pano', 8);
      cx(g, 0.09, 0.012, 0.09, 0.25 + k * 0.08, y + 0.07, -0.15, '#8a6a3a');
    }
    cx(g, 0.012, 0.012, 0.16, 0.2, y, 0.15, '#a8a8b0', 'metal');
    cx(g, 0.012, 0.012, 0.16, 0.24, y, 0.15, '#a8a8b0', 'metal');
    ci(g, 0.03, 0.03, 0.01, 0.2, y, 0.25, '#a8a8b0', 'metal', 6);
    cx(g, 0.1, 0.01, 0.012, 0.05, y, 0.28, '#a8a8b0', 'metal');
    cx(g, 0.1, 0.06, 0.08, 0.35, y, 0.22, '#c8a868', 'palha');
  }, 0.92, '#7a5a3a'),
  'mesa-dados': mesa((g, s, y) => {
    cx(g, 0.5, 0.012, 0.4, 0, y, 0, '#7a5a34', 'madeira');
    cx(g, 0.5, 0.03, 0.02, 0, y + 0.012, -0.2, '#3a2010');
    cx(g, 0.5, 0.03, 0.02, 0, y + 0.012, 0.2, '#3a2010');
    for (let k = 0; k < 4; k++) dado(g, -0.15 + s() * 0.3, y + 0.012, -0.1 + s() * 0.2);
    for (const x of [-0.36, 0.36]) {
      ci(g, 0.06, 0.05, 0.1, x, y, 0.1, '#3a2010', 'madeira', 8);
      moedas(g, x, y, -0.15, 4);
    }
    cx(g, 0.1, 0.012, 0.06, 0.0, y + 0.012, 0.3, '#c8a040', 'metal');
  }, 0.92, '#9a7a4a'),
  'mesa-dados-vapor': mesa((g, _s, y) => {
    // caldeirinha de latão que sopra os dados dentro de uma gaiola
    ci(g, 0.11, 0.11, 0.16, -0.25, y, -0.05, '#b8944a', 'metal', 12);
    ci(g, 0.04, 0.04, 0.1, -0.25, y + 0.16, -0.05, '#8a6a30', 'metal', 8);
    brilho(g, 0.05, 0.1, 0.05, -0.25, y + 0.28, -0.05, '#e8e8f0');
    ciDeitado(g, 0.02, 0.2, -0.08, y + 0.06, -0.05, '#8a6a30', 'metal');
    cx(g, 0.3, 0.02, 0.26, 0.2, y, -0.02, '#8a6a30', 'metal');
    for (const [x, z] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]] as const) cx(g, 0.015, 0.2, 0.015, 0.2 + x, y + 0.02, -0.02 + z, '#d8b050', 'metal');
    cx(g, 0.3, 0.015, 0.26, 0.2, y + 0.22, -0.02, '#d8b050', 'metal');
    dado(g, 0.15, y + 0.02, 0.0);
    dado(g, 0.25, y + 0.02, -0.05);
    dado(g, -0.1, y, 0.25);
  }, 0.92, '#8a6440'),
  'mesa-desenho-ceu': mesa((g, s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#1e2a4a', 'pano');
    for (let k = 0; k < 9; k++) cx(g, 0.022, 0.006, 0.022, -0.36 + s() * 0.72, y + 0.013, -0.28 + s() * 0.56, '#f8e070');
    // linhas de constelação
    cx(g, 0.2, 0.004, 0.008, -0.15, y + 0.014, -0.05, '#5a5a7a');
    cx(g, 0.008, 0.004, 0.16, 0.05, y + 0.014, 0.05, '#5a5a7a');
    // compasso e lápis
    cx(g, 0.012, 0.012, 0.16, 0.28, y + 0.013, 0.2, '#a8a8b0', 'metal');
    cx(g, 0.012, 0.012, 0.16, 0.31, y + 0.013, 0.2, '#a8a8b0', 'metal');
    ciDeitado(g, 0.012, 0.18, -0.2, y + 0.013, 0.25, '#e8c860');
    vela(g, 0.38, y + 0.012, -0.22);
  }, 0.92, '#2a2a4a'),
  'mesa-engrenagens': mesa((g, _s, y) => {
    engrenagem(g, 0.13, -0.2, y + 0.04, 0.0, '#c8a040', false, 10);
    engrenagem(g, 0.09, 0.0, y + 0.04, 0.1, '#a8843a', false, 8);
    engrenagem(g, 0.07, 0.2, y + 0.04, -0.08, '#b8944a', false, 8);
    for (let k = 0; k < 3; k++) engrenagem(g, 0.05, 0.3 - k * 0.12, y + 0.03 + k * 0.01, 0.24, '#8a6a30', false, 6);
    cx(g, 0.2, 0.02, 0.04, -0.1, y, -0.22, '#6a6a74', 'metal');
    cx(g, 0.03, 0.03, 0.14, -0.3, y, 0.22, '#5a3a1e', 'madeira');
    cx(g, 0.07, 0.03, 0.03, -0.3, y + 0.14, 0.22, '#8a8a92', 'metal');
  }, 0.92, '#6a4424'),
  'mesa-escrivao': (g, _s) => {
    // escrivaninha inclinada de escriba
    const y = 0.8;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, y, 0.07, sx * 0.4, 0, sz * 0.3, MAD_ESC, 'madeira');
    cx(g, 0.92, 0.07, 0.72, 0, y, 0, '#6a5a44', 'madeira');
    const p = new THREE.Group();
    cx(p, 0.7, 0.03, 0.4, 0, 0, 0, '#8a7a5a', 'madeira');
    papel(p, -0.1, 0.03, 0, 0.3, 0.26, '#d8c8a0');
    cx(p, 0.3, 0.004, 0.01, -0.1, 0.045, 0.0, '#4a3a2a');
    p.rotation.x = 0.22;
    p.position.set(0, y + 0.07, -0.12);
    g.add(p);
    cx(g, 0.7, 0.05, 0.05, 0, y + 0.07, 0.1, '#6a5a44', 'madeira');
    tinteiro(g, 0.36, y + 0.07, 0.15);
    rolo(g, -0.3, y + 0.07, 0.22, '#d8c8a0', 0.3);
    ci(g, 0.03, 0.03, 0.04, 0.2, y + 0.07, 0.25, '#a8a8b0', 'metal', 8);
  },
  'mesa-flechas': mesa((g, _s, y) => {
    // flechas deitadas com penas brancas, aljava e arco
    for (let k = 0; k < 5; k++) {
      cx(g, 0.012, 0.012, 0.5, -0.3 + k * 0.05, y + 0.01 * (k % 2), -0.02, '#c8a868', 'madeira');
      cx(g, 0.03, 0.02, 0.07, -0.3 + k * 0.05, y + 0.01 * (k % 2), 0.2, k % 2 ? '#e8e8e8' : '#3a3a3a');
      cx(g, 0.02, 0.02, 0.03, -0.3 + k * 0.05, y + 0.01 * (k % 2), -0.28, '#8a8a92', 'metal');
    }
    ci(g, 0.07, 0.06, 0.36, 0.3, y, -0.05, '#7a5a34', 'palha', 8);
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.1, 0.012, 0.28 + k * 0.025, y + 0.36, -0.05, '#c8a868', 'madeira');
    cx(g, 0.02, 0.012, 0.5, 0.06, y + 0.012, 0.0, '#9a7a4a', 'madeira');
    cx(g, 0.012, 0.012, 0.5, 0.1, y + 0.012, 0.0, '#e8e0c8');
  }, 0.92, '#7a5a34'),
  'mesa-flores': mesa((g, s, y) => {
    for (const [x, z, e] of [[-0.25, 0.0, 1.0], [0.2, -0.08, 0.8], [0.0, 0.2, 0.7]] as const) {
      ci(g, 0.07 * e, 0.05 * e, 0.12 * e, x, y, z, '#a0603a', 'liso', 8);
      for (let k = 0; k < 4; k++) {
        const alt = 0.14 + k * 0.03;
        cx(g, 0.012, alt * e, 0.012, x + (k - 1.5) * 0.03, y + 0.1 * e, z, '#3a6a2c');
        cx(g, 0.045, 0.045, 0.03, x + (k - 1.5) * 0.03, y + (0.1 + alt) * e, z, ['#e84a6a', '#f2c14e', '#f0ece0', '#c86ae8'][(k + Math.floor(s() * 4)) % 4]!);
      }
    }
    for (let k = 0; k < 4; k++) cx(g, 0.06, 0.012, 0.03, -0.38 + s() * 0.76, y, 0.25 + s() * 0.08, '#4a7a34', 'pano');
    cx(g, 0.1, 0.012, 0.1, 0.35, y, 0.15, '#e84a6a', 'pano');
  }, 0.92, '#5a3418'),
  // 20/12/2026: a mesa do xadrez (dá para jogar): o tabuleiro de 8 x 8 e as peças arrumadas nas duas pontas
  'mesa-xadrez': mesa((g, _s, y) => {
    const L = 0.5;
    const q = L / 8;
    cx(g, L + 0.06, 0.02, L + 0.06, 0, y, 0, '#4a2e18', 'madeira');
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) cx(g, q, 0.012, q, -L / 2 + q / 2 + i * q, y + 0.02, -L / 2 + q / 2 + j * q, (i + j) % 2 ? '#3a2414' : '#e8d8b0');
    for (let i = 0; i < 8; i++)
      for (const [j, cor] of [[0, '#2a1e16'], [1, '#2a1e16'], [6, '#f2ead4'], [7, '#f2ead4']] as const) {
        const alto = j === 1 || j === 6 ? 0.035 : i === 3 || i === 4 ? 0.06 : 0.045;
        ci(g, q * 0.3, q * 0.36, alto, -L / 2 + q / 2 + i * q, y + 0.032, -L / 2 + q / 2 + j * q, cor, 'liso', 6);
      }
  }, 0.92, '#7a5a3a'),
  'mesa-jogo-dados': mesa((g, _s, y) => {
    cx(g, 0.62, 0.015, 0.5, 0, y, 0, '#5a3a1e', 'madeira');
    cx(g, 0.56, 0.01, 0.44, 0, y + 0.015, 0, '#2a5a3a', 'pano');
    dado(g, -0.08, y + 0.025, 0.02);
    dado(g, 0.04, y + 0.025, -0.05, '#f2c14e');
    dado(g, 0.1, y + 0.025, 0.08);
    moedas(g, -0.2, y + 0.025, -0.12, 5, '#f2c14e');
    moedas(g, 0.22, y + 0.025, 0.12, 3, '#d8d0c0');
    for (const x of [-0.38, 0.38]) caneca(g, x, y, 0.12, '#7a5a3a');
    cx(g, 0.1, 0.01, 0.1, 0.0, y + 0.025, -0.15, '#a42a2a', 'pano');
  }, 0.92, '#7a5a3a'),
  'mesa-leitura': mesa((g, _s, y) => {
    // livro aberto, pilha de livros e lamparina
    cx(g, 0.34, 0.03, 0.24, -0.15, y, 0.1, '#8a5a2a', 'pano');
    papel(g, -0.24, y + 0.03, 0.1, 0.15, 0.2, '#f0e8d0');
    papel(g, -0.07, y + 0.03, 0.1, 0.15, 0.2, '#f0e8d0');
    cx(g, 0.01, 0.01, 0.2, -0.155, y + 0.03, 0.1, '#6a4424');
    livro(g, 0.25, y, -0.15, '#3a6a9a', 0.24, 0.17);
    livro(g, 0.26, y + 0.045, -0.14, '#a83a2a', 0.22, 0.16);
    livro(g, 0.24, y + 0.09, -0.15, '#4a7a3a', 0.2, 0.15);
    ci(g, 0.06, 0.07, 0.04, -0.3, y, -0.2, '#c8b890', 'metal', 8);
    brilho(g, 0.05, 0.05, 0.05, -0.3, y + 0.04, -0.2, '#f8d060');
    cx(g, 0.06, 0.015, 0.1, 0.2, y + 0.012, 0.2, '#e8dcc0', 'pano');
  }, 0.92, '#8a5a2a'),
  'mesa-mapa': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#e8dcc0', 'pano');
    cx(g, 0.34, 0.006, 0.26, -0.14, y + 0.012, -0.05, '#3a5a8a', 'pano');
    cx(g, 0.16, 0.008, 0.18, 0.1, y + 0.012, 0.0, '#8a9a5a', 'pano');
    cx(g, 0.3, 0.004, 0.008, 0.0, y + 0.02, 0.15, '#a43a2a');
    for (let k = 0; k < 3; k++) {
      ci(g, 0.015, 0.015, 0.06, -0.25 + k * 0.2, y + 0.012, -0.1 + (k % 2) * 0.15, '#a43a2a', 'liso', 6);
      ci(g, 0.03, 0.01, 0.02, -0.25 + k * 0.2, y + 0.072, -0.1 + (k % 2) * 0.15, '#a43a2a', 'liso', 6);
    }
    ci(g, 0.05, 0.05, 0.03, 0.33, y + 0.012, 0.2, BRONZE, 'metal', 10);
    cx(g, 0.008, 0.004, 0.07, 0.33, y + 0.045, 0.2, '#a42a2a');
    for (const x of [-0.4, 0.4]) cx(g, 0.04, 0.03, 0.04, x, y + 0.012, 0.3, '#6a6a74', 'pedra');
  }, 0.92, '#6a4424'),
  'mesa-mapas-octavius': mesa((g, _s, y) => {
    cx(g, 0.5, 0.012, 0.4, -0.15, y, 0.0, '#e8dcc0', 'pano');
    cx(g, 0.4, 0.006, 0.02, -0.15, y + 0.012, 0.04, '#3a5a8a');
    cx(g, 0.02, 0.006, 0.26, -0.05, y + 0.012, 0.0, '#a43a2a');
    cx(g, 0.2, 0.01, 0.16, 0.3, y, 0.05, '#d8c8a0', 'pano');
    rolo(g, 0.3, y + 0.01, -0.2, '#e8dcc0', 0.3);
    rolo(g, 0.28, y + 0.08, -0.2, '#d8c8a0', 0.26);
    ci(g, 0.02, 0.02, 0.07, -0.3, y + 0.012, -0.1, '#a43a2a', 'liso', 6);
    tinteiro(g, 0.0, y, 0.26);
    ci(g, 0.04, 0.04, 0.02, 0.36, y, 0.25, BRONZE, 'metal', 8);
  }, 1.0, '#6a4424'),
  'mesa-mascaras': mesa((g, _s, y) => {
    const cores = ['#e8c8a0', '#f0f0ec', '#c8d8e8'];
    for (let k = 0; k < 3; k++) {
      const x = -0.28 + k * 0.26;
      cx(g, 0.2, 0.22, 0.04, x, y + 0.02, 0.02 + (k % 2) * 0.1, cores[k]!, 'pano');
      for (const sx of [-1, 1]) cx(g, 0.04, 0.03, 0.02, x + sx * 0.05, y + 0.13, 0.04 + (k % 2) * 0.1, '#1a1410');
      cx(g, 0.07, 0.015, 0.02, x, y + 0.06, 0.04 + (k % 2) * 0.1, k === 1 ? '#c83a3a' : '#1a1410');
      cx(g, 0.2, 0.02, 0.05, x, y, 0.0 + (k % 2) * 0.1, '#6a4424', 'madeira');
    }
    cx(g, 0.012, 0.012, 0.3, 0.3, y, -0.2, '#c83a3a');
    cx(g, 0.012, 0.012, 0.3, 0.34, y, -0.2, '#3a5a8a');
    ci(g, 0.05, 0.05, 0.05, -0.3, y, -0.24, '#c8a040', 'metal', 8);
  }, 0.92, '#8a6440'),
  'mesa-mestre': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#3a5a8a', 'pano');
    cx(g, 0.84, 0.03, 0.012, 0, y - 0.02, 0.33, '#c8a040', 'pano');
    livro(g, -0.2, y + 0.012, 0.05, '#7a5a3a', 0.3, 0.22);
    livro(g, -0.2, y + 0.057, 0.05, '#c8a040', 0.28, 0.2);
    // sino de bronze e tinteiro
    ci(g, 0.015, 0.06, 0.1, 0.26, y + 0.012, -0.12, BRONZE, 'metal', 10);
    ci(g, 0.025, 0.025, 0.02, 0.26, y + 0.112, -0.12, '#8a6a30', 'metal', 8);
    tinteiro(g, 0.25, y + 0.012, 0.15);
    rolo(g, 0.05, y + 0.012, -0.25, '#e8dcc0', 0.3);
    ci(g, 0.04, 0.04, 0.012, -0.35, y + 0.012, -0.2, '#a42a2a', 'liso', 8);
  }, 0.92, '#7a5a3a'),
  'mesa-molas': mesa((g, _s, y) => {
    for (let k = 0; k < 3; k++) {
      // mola: pilha de anéis finos
      for (let j = 0; j < 5; j++) ci(g, 0.04, 0.04, 0.015, -0.28 + k * 0.2, y + 0.017 * j, -0.05, '#a8a8b0', 'metal', 8);
    }
    engrenagem(g, 0.07, 0.3, y + 0.03, -0.1, '#c8603a', false, 8);
    cx(g, 0.14, 0.03, 0.1, 0.1, y, 0.2, '#8a8a92', 'metal');
    cx(g, 0.04, 0.04, 0.2, -0.2, y, 0.22, '#5a3a1e', 'madeira');
    cx(g, 0.1, 0.03, 0.04, -0.2, y + 0.04, 0.32, '#8a8a92', 'metal');
    ci(g, 0.05, 0.05, 0.04, 0.35, y, 0.18, '#3a3a3e', 'metal', 8);
  }, 0.92, '#8a6440'),
  'mesa-oficina': mesa((g, _s, y) => {
    // torno de bancada, martelo, serra e tábua
    cx(g, 0.16, 0.1, 0.1, -0.3, y, -0.2, '#4a4a52', 'metal');
    cx(g, 0.06, 0.14, 0.08, -0.3, y + 0.1, -0.2, '#4a4a52', 'metal');
    cx(g, 0.012, 0.012, 0.16, -0.3, y + 0.06, -0.12, '#8a8a92', 'metal');
    cx(g, 0.3, 0.025, 0.14, 0.15, y, -0.12, '#c8a868', 'madeira');
    cx(g, 0.04, 0.1, 0.012, 0.12, y + 0.025, -0.12, '#6a4a2a');
    cx(g, 0.04, 0.03, 0.012, 0.0, y + 0.025, -0.12, '#8a8a92');
    cx(g, 0.28, 0.012, 0.018, 0.0, y + 0.01, 0.2, '#5a3a1e', 'madeira');
    cx(g, 0.07, 0.05, 0.05, 0.14, y + 0.012, 0.2, '#6a6a74', 'metal');
    cx(g, 0.3, 0.07, 0.01, 0.2, y + 0.01, 0.28, '#a8a8b0', 'metal');
    cx(g, 0.03, 0.05, 0.03, 0.04, y + 0.01, 0.28, '#5a3a1e');
    for (let k = 0; k < 4; k++) cx(g, 0.01, 0.025, 0.01, -0.3 + k * 0.03, y, 0.18, '#a8a8b0', 'metal');
  }, 0.92, '#6a4a2a'),
  'mesa-pavio': mesa((g, _s, y) => {
    for (let k = 0; k < 3; k++) ci(g, 0.045, 0.045, 0.05, -0.25 + k * 0.12, y, -0.12, '#f0e8d0', 'pano', 8);
    ci(g, 0.09, 0.1, 0.08, 0.22, y, -0.1, '#d8b860', 'liso', 10);
    for (let k = 0; k < 5; k++) cx(g, 0.012, 0.012, 0.22, -0.3 + k * 0.04, y, 0.15 + (k % 2) * 0.03, '#f0e8d0', 'pano');
    for (let k = 0; k < 3; k++) {
      ci(g, 0.025, 0.028, 0.14, 0.05 + k * 0.1, y, 0.2, '#f0e8d0', 'liso', 8);
      cx(g, 0.006, 0.03, 0.006, 0.05 + k * 0.1, y + 0.14, 0.2, '#2a1a0e');
    }
    cx(g, 0.1, 0.03, 0.06, -0.35, y, 0.0, '#9a6a3a', 'madeira');
  }, 0.92, '#7a4a24'),
  'mesa-peixe': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#8a7a5a', 'madeira');
    // três peixes alinhados, faca e balde
    for (let k = 0; k < 3; k++) {
      cx(g, 0.28 + k * 0.02, 0.04, 0.09, -0.15, y + 0.012, -0.2 + k * 0.14, k === 1 ? '#c88050' : '#a8b8c0', 'metal');
      cx(g, 0.07, 0.05, 0.03, -0.31, y + 0.012, -0.2 + k * 0.14, k === 1 ? '#a8643a' : '#8aa0a8', 'metal');
      cx(g, 0.015, 0.012, 0.015, 0.0, y + 0.05, -0.2 + k * 0.14, '#1a1410');
    }
    cx(g, 0.16, 0.012, 0.03, 0.2, y + 0.012, 0.0, '#a8a8b0', 'metal');
    cx(g, 0.08, 0.02, 0.03, 0.32, y + 0.012, 0.0, '#5a3a1e');
    ci(g, 0.09, 0.07, 0.14, 0.3, y + 0.012, 0.2, '#6a4a2a', 'madeira', 10);
    brilho(g, 0.12, 0.01, 0.12, 0.3, y + 0.15, 0.2, '#a8d0e0');
  }, 0.92, '#6a5a44'),
  'mesa-pintura': mesa((g, _s, y) => {
    // paleta, potes de tinta, pincéis e pequena tela
    cx(g, 0.22, 0.015, 0.16, -0.2, y, 0.15, '#c8a068', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.04, 0.02, 0.04, -0.28 + k * 0.05, y + 0.015, 0.15 + (k % 2) * 0.03, ['#c84a3a', '#f2c14e', '#3a6ab4', '#4a8a4a'][k]!);
    for (let k = 0; k < 4; k++) ci(g, 0.035, 0.035, 0.05, 0.1 + k * 0.08, y, -0.22, ['#c84a3a', '#f2c14e', '#3a6ab4', '#4a8a4a'][k]!, 'liso', 8);
    cx(g, 0.34, 0.26, 0.02, -0.1, y + 0.02, -0.15, '#c8c0a0', 'pano');
    cx(g, 0.26, 0.04, 0.012, -0.1, y + 0.08, -0.13, '#3a6ab4');
    cx(g, 0.12, 0.08, 0.012, -0.05, y + 0.12, -0.13, '#4a8a4a');
    cx(g, 0.1, 0.1, 0.02, -0.1, y + 0.0, -0.08, '#8a5a34', 'madeira');
    ciDeitado(g, 0.01, 0.2, 0.3, y + 0.01, 0.1, '#a8744a');
    ciDeitado(g, 0.01, 0.18, 0.3, y + 0.01, 0.17, '#5a3418');
  }, 0.92, '#8a5a34'),
  'mesa-pousada': mesa((g, _s, y) => {
    anfora(g, -0.3, -0.12, 0.3, '#b8643a');
    ci(g, 0.045, 0.045, 0.08, -0.05, y, 0.15, '#a8a090', 'metal', 8);
    cx(g, 0.22, 0.07, 0.12, 0.12, y, -0.1, '#c8883a', 'pano');
    cx(g, 0.2, 0.012, 0.1, 0.12, y + 0.07, -0.1, '#e0a050', 'pano');
    cx(g, 0.2, 0.025, 0.16, 0.18, y, 0.2, '#e8dcc0', 'pano');
    prato(g, -0.3, y, 0.2);
    caneca(g, 0.4, y, 0.02, '#7a5a3a');
  }, 0.92, '#8a6440'),
  'mesa-pratos': mesa((g, _s, y) => {
    // pilhas de pratos e tigelas
    for (let k = 0; k < 6; k++) ci(g, 0.1, 0.08, 0.025, -0.25, y + k * 0.025, -0.1, k % 2 ? '#e8e0d0' : '#c8b8a0', 'liso', 12);
    for (let k = 0; k < 4; k++) ci(g, 0.1, 0.07, 0.03, 0.15, y + k * 0.03, -0.12, '#c8b8a0', 'liso', 12);
    for (let k = 0; k < 3; k++) ci(g, 0.07, 0.04, 0.06, -0.1 + k * 0.17, y, 0.2, '#8a5a3a', 'liso', 10);
    cx(g, 0.2, 0.03, 0.06, 0.34, y, 0.2, '#6a4a2a', 'madeira');
  }, 0.92, '#8a5a3a'),
  'mesa-raspar': mesa((g, s, y) => {
    cx(g, 0.5, 0.015, 0.4, -0.08, y, 0.0, '#e8d8b0', 'pano');
    cx(g, 0.14, 0.03, 0.34, -0.3, y, 0.0, '#c8b890', 'pano');
    cx(g, 0.1, 0.04, 0.03, 0.12, y + 0.015, 0.08, '#8a8a92', 'metal');
    cx(g, 0.05, 0.03, 0.03, 0.2, y + 0.015, 0.08, '#6a4424', 'madeira');
    for (let k = 0; k < 6; k++) cx(g, 0.02, 0.004, 0.012, -0.2 + s() * 0.3, y + 0.017, -0.1 + s() * 0.2, '#a89878');
    cx(g, 0.16, 0.05, 0.1, 0.32, y, -0.18, '#a89878', 'pedra');
    rolo(g, 0.0, y, -0.28, '#e8d8b0', 0.34);
    rolo(g, -0.02, y + 0.07, -0.28, '#d8c8a0', 0.3);
  }, 0.92, '#6a4424'),
  'mesa-registro': mesa((g, _s, y) => {
    livro(g, -0.2, y, 0.05, '#7a4a2a', 0.34, 0.26);
    livro(g, -0.2, y + 0.045, 0.05, '#e8dcc0', 0.3, 0.22);
    cx(g, 0.2, 0.004, 0.01, -0.2, y + 0.09, 0.05, '#4a3a2a');
    tinteiro(g, 0.25, y, -0.1);
    cx(g, 0.012, 0.012, 0.18, 0.3, y, 0.12, '#e8e4d8');
    ci(g, 0.04, 0.04, 0.012, 0.0, y, -0.25, '#a42a2a', 'liso', 8);
    for (let k = 0; k < 3; k++) papel(g, 0.12 + k * 0.01, y + k * 0.003, 0.2, 0.14, 0.1);
  }, 1.0, '#6a4a2a'),
  'mesa-relojoeiro': mesa((g, s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#5a6a6a', 'pano');
    // redoma de vidro sobre o relógio, lupa e peças
    cx(g, 0.2, 0.03, 0.2, -0.2, y + 0.012, 0.0, '#5a3a1e', 'madeira');
    cx(g, 0.18, 0.16, 0.18, -0.2, y + 0.042, 0.0, '#a8d0dc', 'liso');
    ci(g, 0.06, 0.06, 0.012, -0.2, y + 0.05, 0.0, '#e8dcc0', 'liso', 12);
    cx(g, 0.012, 0.045, 0.006, -0.2, y + 0.062, 0.0, '#1a1410');
    engrenagem(g, 0.05, 0.12, y + 0.02, -0.12, '#c8a040', false, 8);
    engrenagem(g, 0.035, 0.22, y + 0.02, -0.05, '#a8843a', false, 6);
    ci(g, 0.05, 0.05, 0.012, 0.18, y + 0.012, 0.2, '#a8d0dc', 'liso', 10);
    cx(g, 0.012, 0.012, 0.16, 0.18, y + 0.012, 0.3, '#8a8a92', 'metal');
    for (let k = 0; k < 5; k++) cx(g, 0.01, 0.004, 0.01, 0.0 + s() * 0.3, y + 0.013, 0.1 + s() * 0.2, '#c8a040', 'metal');
  }, 0.92, '#5a6a6a'),
  'mesa-selos': mesa((g, _s, y) => {
    // lacres de cera vermelha, carimbos com cabo
    for (let k = 0; k < 2; k++) {
      ci(g, 0.06, 0.07, 0.015, -0.2 + k * 0.28, y, 0.1, '#a42a2a', 'liso', 10);
      ci(g, 0.035, 0.04, 0.025, -0.2 + k * 0.28, y + 0.015, 0.1, '#8a1a1a', 'liso', 10);
    }
    for (let k = 0; k < 2; k++) {
      ci(g, 0.04, 0.045, 0.03, 0.15 + k * 0.1, y, -0.15, BRONZE, 'metal', 8);
      ci(g, 0.015, 0.02, 0.1, 0.15 + k * 0.1, y + 0.03, -0.15, '#8a6a3a', 'madeira', 6);
    }
    papel(g, -0.1, y, -0.15, 0.3, 0.2, '#e8dcc0');
    vela(g, -0.36, y, -0.2);
    ci(g, 0.05, 0.05, 0.05, 0.36, y, 0.18, '#8a6a3a', 'metal', 8);
  }, 0.92, '#6a4a2a'),
  'mesa-sova': mesa((g, s, y) => {
    cx(g, 0.7, 0.015, 0.55, 0, y, 0, '#e8dcc0', 'pano');
    // massa grande sovada, farinha e rolo
    cx(g, 0.3, 0.07, 0.24, -0.1, y + 0.015, 0.0, '#e8d0a0', 'pano');
    cx(g, 0.2, 0.05, 0.16, -0.1, y + 0.085, 0.0, '#e8d0a0', 'pano');
    ciDeitado(g, 0.03, 0.42, 0.1, y + 0.015, 0.22, '#c8a868');
    for (let k = 0; k < 5; k++) cx(g, 0.05, 0.006, 0.05, -0.3 + s() * 0.6, y + 0.016, -0.2 + s() * 0.4, '#f8f4e8', 'pano');
    ci(g, 0.07, 0.09, 0.09, 0.32, y, -0.15, '#8a6440', 'madeira', 10);
    cx(g, 0.11, 0.025, 0.09, 0.28, y + 0.015, 0.0, '#f8f4e8', 'pano');
  }, 0.92, '#a8743a'),
  'mesa-tacas': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#8a3a2a', 'pano');
    // taças em fileira, uma virada, e a jarra
    for (let k = 0; k < 5; k++) {
      const x = -0.32 + k * 0.14;
      const tom2 = k === 2 ? '#a8a090' : '#e8dcc0';
      ci(g, 0.035, 0.012, 0.07, x, y + 0.012, -0.1 + (k % 2) * 0.1, tom2, 'metal', 8);
      ci(g, 0.045, 0.035, 0.03, x, y + 0.08, -0.1 + (k % 2) * 0.1, tom2, 'metal', 8);
    }
    anfora(g, 0.28, 0.2, 0.32, '#a85030');
    ciDeitado(g, 0.03, 0.07, -0.3, y + 0.012, 0.22, '#e8dcc0');
  }, 0.92, '#7a4a2a'),
  'mesa-taverna': mesa((g, _s, y) => {
    caneca(g, -0.3, y, -0.1);
    caneca(g, -0.15, y, 0.1, '#c8c0b0');
    caneca(g, 0.3, y, 0.15);
    cx(g, 0.2, 0.07, 0.12, 0.1, y, -0.12, '#c8883a', 'pano');
    cx(g, 0.24, 0.02, 0.14, 0.1, y - 0.0, -0.12, '#e8dcc0', 'pano');
    vela(g, 0.0, y, 0.2, 0.1);
    ci(g, 0.04, 0.045, 0.1, 0.32, y, -0.15, '#6a4020', 'madeira', 8);
    cx(g, 0.1, 0.03, 0.06, -0.38, y, 0.18, '#f0ece0', 'pano');
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.004, 0.012, 0.1 + k * 0.04, y + 0.07, -0.12, '#a85a2a');
  }, 0.92, '#6a4020'),
  'mesa-torcida': mesa((g, _s, y) => {
    cx(g, 0.84, 0.012, 0.66, 0, y, 0, '#3a5a9a', 'pano');
    // rolos de corda torcida e fios soltos
    for (let k = 0; k < 3; k++) {
      ci(g, 0.09, 0.09, 0.05, -0.25 + k * 0.22, y + 0.012, -0.08, '#b8643a', 'pano', 12);
      ci(g, 0.03, 0.03, 0.06, -0.25 + k * 0.22, y + 0.012, -0.08, '#3a5a9a', 'pano', 8);
    }
    for (let k = 0; k < 4; k++) cx(g, 0.012, 0.012, 0.3, -0.3 + k * 0.06, y + 0.012, 0.18, k % 2 ? '#c8a868' : '#e8dcc0', 'pano');
    ci(g, 0.04, 0.04, 0.07, 0.3, y + 0.012, 0.2, '#7a5a34', 'madeira', 8);
    cx(g, 0.012, 0.012, 0.14, 0.33, y + 0.07, 0.2, '#7a5a34');
  }, 0.92, '#7a5a34'),
  'mesa-vela': mesa((g, s, y) => {
    for (let k = 0; k < 5; k++) {
      const h = 0.08 + s() * 0.1;
      ci(g, 0.025, 0.028, h, -0.3 + k * 0.14, y, -0.15 + (k % 2) * 0.12, '#f0ece0', 'liso', 8);
      brilho(g, 0.03, 0.05, 0.03, -0.3 + k * 0.14, y + h, -0.15 + (k % 2) * 0.12, '#ffd060');
    }
    ci(g, 0.08, 0.09, 0.07, 0.3, y, 0.15, '#c8b890', 'metal', 10);
    brilho(g, 0.12, 0.01, 0.12, 0.3, y + 0.07, 0.15, '#f0e8d0');
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.14, 0.02, -0.2 + k * 0.05, y, 0.22, '#f0e8d0');
    cx(g, 0.1, 0.01, 0.1, 0.0, y, 0.2, '#c8b890', 'metal');
  }, 0.92, '#5a3a20'),

  // ------------------------------------------------------------------ pedras, moinhos e moldes
  'mo-grao': (g, s) => {
    cx(g, 0.9, 0.18, 0.9, 0, 0, 0, '#7a7466', 'pedra');
    ci(g, 0.4, 0.4, 0.14, 0, 0.18, 0, '#8a8272', 'pedra', 14);
    ci(g, 0.36, 0.36, 0.14, 0, 0.32, 0, '#a09682', 'pedra', 14);
    ci(g, 0.08, 0.1, 0.06, 0, 0.46, 0, '#6a6458', 'pedra', 8);
    // cabo de madeira para girar
    cx(g, 0.06, 0.5, 0.06, 0.2, 0.46, 0.0, '#7a5a34', 'madeira');
    cx(g, 0.5, 0.06, 0.06, 0.0, 0.95, 0.0, '#7a5a34', 'madeira');
    ci(g, 0.4, 0.4, 0.01, 0, 0.18, 0, '#f0e8d8', 'pano', 14);
    for (let k = 0; k < 10; k++) cx(g, 0.03, 0.02, 0.03, -0.4 + s() * 0.8, 0.0, 0.4, '#e8d8a0', 'pano');
    cx(g, 0.3, 0.1, 0.12, 0, 0.0, 0.46, '#8a7a5a', 'madeira');
  },
  'mo-pedra': (g) => {
    // mó em pé, grande, com eixo e suporte
    cx(g, 0.9, 0.1, 0.6, 0, 0, 0, '#6a4424', 'madeira');
    for (const x of [-0.38, 0.38]) cx(g, 0.08, 0.9, 0.08, x, 0.1, 0, '#6a4424', 'madeira');
    const p = new THREE.Group();
    ci(p, 0.4, 0.4, 0.16, 0, -0.08, 0, '#a8a294', 'pedra', 16);
    ci(p, 0.1, 0.1, 0.24, 0, -0.12, 0, '#4a4440', 'pedra', 8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      cx(p, 0.03, 0.18, 0.03, Math.cos(a) * 0.3, -0.09, Math.sin(a) * 0.3, '#8a8478', 'pedra');
    }
    p.rotation.z = Math.PI / 2;
    p.position.set(0, 0.62, 0);
    g.add(p);
    cx(g, 0.84, 0.06, 0.06, 0, 0.6, 0, '#4a4440', 'metal');
    ci(g, 0.09, 0.07, 0.07, 0.4, 0.1, 0.12, '#8a8478', 'pedra', 8);
  },
  modius: (g, s) => {
    // medida de grão: balde alto com aros de ferro e grãos até a borda
    ci(g, 0.27, 0.22, 0.6, 0, 0, 0, '#8a6440', 'madeira', 14);
    for (const y of [0.04, 0.3, 0.54]) ci(g, 0.27 - y * 0.08, 0.27 - y * 0.08, 0.05, 0, y, 0, '#4a4a50', 'metal', 14);
    ci(g, 0.24, 0.24, 0.02, 0, 0.6, 0, '#e8d8a0', 'pano', 14);
    for (let k = 0; k < 5; k++) cx(g, 0.04, 0.03, 0.04, (s() - 0.5) * 0.3, 0.62, (s() - 0.5) * 0.3, '#d8c888', 'pano');
    cx(g, 0.06, 0.14, 0.04, 0.3, 0.4, 0.0, '#a8a8b0', 'metal');
    ci(g, 0.1, 0.12, 0.08, 0.3, 0.0, 0.3, '#a8a8b0', 'metal', 10);
    for (let k = 0; k < 6; k++) cx(g, 0.04, 0.03, 0.04, 0.2 + s() * 0.2, 0, 0.2 + s() * 0.25, '#d8c888', 'pano');
  },
  'moedas-cunho': (g, _s) => {
    // bigorna pequena, cunho em cima e moedas ao lado
    cx(g, 0.56, 0.3, 0.46, -0.08, 0, 0, '#5a4a3a', 'madeira');
    cx(g, 0.5, 0.08, 0.3, -0.08, 0.3, 0, '#5a5a62', 'metal');
    cx(g, 0.2, 0.08, 0.2, -0.08, 0.38, 0, '#3a3a40', 'metal');
    cx(g, 0.36, 0.05, 0.14, 0.2, 0.32, 0, '#3a3a40', 'metal');
    ci(g, 0.05, 0.06, 0.4, -0.08, 0.46, 0, '#6a6a74', 'metal', 8);
    cx(g, 0.2, 0.06, 0.1, -0.08, 0.86, 0, '#4a4a52', 'metal');
    for (let k = 0; k < 4; k++) ci(g, 0.045, 0.045, 0.012, 0.28 + (k % 2) * 0.12, 0.0 + (k >> 1) * 0.013, 0.3 + (k % 2) * 0.08, '#c87a3a', 'metal', 8);
    moedas(g, -0.38, 0.0, 0.35, 5, '#c87a3a');
    cx(g, 0.1, 0.1, 0.18, 0.38, 0, -0.25, '#5a3a1e', 'madeira');
  },
  'molde-censor': (g) => {
    // bloco de pedra com cavidade redonda e um incensário de bronze
    cx(g, 0.9, 0.3, 0.7, 0, 0, 0, '#8a7a6a', 'pedra');
    cx(g, 0.8, 0.05, 0.6, 0, 0.3, 0, '#9a8a7a', 'pedra');
    ci(g, 0.2, 0.2, 0.03, -0.18, 0.34, 0, '#3a302a', 'pedra', 14);
    ci(g, 0.12, 0.12, 0.035, -0.18, 0.35, 0, '#2a201a', 'pedra', 12);
    ci(g, 0.1, 0.07, 0.1, 0.22, 0.35, -0.08, '#c8a040', 'metal', 10);
    ci(g, 0.12, 0.12, 0.03, 0.22, 0.45, -0.08, '#c8a040', 'metal', 10);
    cx(g, 0.02, 0.1, 0.02, 0.22, 0.48, -0.08, '#c8a040', 'metal');
    cx(g, 0.2, 0.02, 0.2, 0.22, 0.35, 0.18, '#3a302a', 'metal');
    cx(g, 0.1, 0.1, 0.08, 0.36, 0.35, 0.12, '#6a5a4a', 'pedra');
  },
  'molde-lamparina': (g) => {
    cx(g, 0.92, 0.26, 0.72, 0, 0, 0, '#8a7a6a', 'pedra');
    for (let k = 0; k < 3; k++) {
      cx(g, 0.22, 0.04, 0.3, -0.3 + k * 0.3, 0.26, 0.0, '#5a4a3a', 'pedra');
      cx(g, 0.12, 0.02, 0.14, -0.3 + k * 0.3, 0.3, 0.02, '#3a2a20');
      cx(g, 0.05, 0.03, 0.1, -0.3 + k * 0.3, 0.3, -0.1, '#3a2a20');
    }
    // lamparinas prontas em fila
    for (let k = 0; k < 2; k++) {
      cx(g, 0.14, 0.05, 0.1, -0.2 + k * 0.4, 0.0, 0.42, '#a89a8a', 'metal');
      cx(g, 0.06, 0.03, 0.04, -0.2 + k * 0.4, 0.05, 0.42, '#a89a8a', 'metal');
    }
    cx(g, 0.5, 0.02, 0.06, 0.0, 0.26, 0.3, '#5a4a3a', 'madeira');
  },
  'moldes-areia': (g, _s) => {
    cx(g, 0.94, 0.14, 0.8, 0, 0, 0, '#6a4424', 'madeira');
    cx(g, 0.86, 0.04, 0.72, 0, 0.12, 0, '#c8a870', 'palha');
    for (let k = 0; k < 3; k++) {
      cx(g, 0.2, 0.03, 0.42, -0.28 + k * 0.28, 0.15, 0.0, '#8a6a44', 'liso');
      cx(g, 0.1, 0.04, 0.3, -0.28 + k * 0.28, 0.15, 0.0, '#5a4430');
      cx(g, 0.08, 0.04, 0.05, -0.28 + k * 0.28, 0.17, -0.22, '#5a4430');
    }
    cx(g, 0.3, 0.04, 0.06, 0.1, 0.16, 0.3, '#a89a7a', 'palha');
    ci(g, 0.04, 0.04, 0.2, 0.36, 0.16, 0.28, '#6a4424', 'madeira', 6);
  },
  'monte-argila': (g, s) => {
    ci(g, 0.4, 0.46, 0.14, 0, 0, 0, '#9a6a44', 'liso', 10);
    ci(g, 0.3, 0.4, 0.14, 0, 0.14, 0, '#a87a50', 'liso', 10);
    ci(g, 0.2, 0.3, 0.14, 0.02, 0.28, 0, '#b8885a', 'liso', 9);
    ci(g, 0.08, 0.2, 0.1, 0.04, 0.42, 0, '#a87a50', 'liso', 8);
    for (let k = 0; k < 5; k++) cx(g, 0.1 + s() * 0.06, 0.06, 0.08, -0.4 + s() * 0.8, 0.0, 0.3 + s() * 0.15, '#9a6a44', 'liso');
    cx(g, 0.04, 0.3, 0.04, 0.3, 0.1, 0.1, '#8a6a3a', 'madeira').rotation.z = -0.4;
    cx(g, 0.2, 0.01, 0.03, -0.1, 0.18, 0.4, '#a8a8b0', 'metal');
  },

  // ------------------------------------------------------------------ nichos de parede
  'nicho-anfora': (g) => {
    nicho(g, 0.8, 1.05, 0.7, 0, '#8a4a20');
    anfora(g, 0, naParede + 0.2, 0.62, '#a85a2a');
    cx(g, 0.5, 0.02, 0.02, 0, 1.68, naParede + 0.09, '#d8a040', 'metal');
    brilho(g, 0.04, 0.04, 0.02, -0.34, 1.0, naParede + 0.08, '#d8a040');
    brilho(g, 0.04, 0.04, 0.02, 0.34, 1.0, naParede + 0.08, '#d8a040');
  },
  'nicho-deus': (g) => {
    nicho(g, 0.84, 1.15, 0.65, 0, '#c8c0b0');
    // estátua de deus sobre o pedestal do nicho
    cx(g, 0.34, 0.06, 0.22, 0, 0.78, naParede + 0.2, '#a8a094', 'pedra');
    cx(g, 0.26, 0.36, 0.14, 0, 0.84, naParede + 0.2, '#e8e2d4', 'pedra');
    cx(g, 0.08, 0.3, 0.08, -0.17, 0.88, naParede + 0.2, '#e8e2d4', 'pedra');
    cx(g, 0.08, 0.3, 0.08, 0.17, 0.88, naParede + 0.2, '#e8e2d4', 'pedra');
    cx(g, 0.14, 0.14, 0.12, 0, 1.2, naParede + 0.2, '#e8e2d4', 'pedra');
    cx(g, 0.16, 0.03, 0.14, 0, 1.34, naParede + 0.2, '#c8a040', 'metal');
    brilho(g, 0.03, 0.03, 0.02, -0.03, 1.27, naParede + 0.27, '#2a2a2a');
    brilho(g, 0.03, 0.03, 0.02, 0.03, 1.27, naParede + 0.27, '#2a2a2a');
    vela(g, -0.3, 0.7, naParede + 0.2, 0.06);
  },
  'nichos-cartas': (g, s) => {
    cx(g, 0.94, 0.9, 0.1, 0, 0.8, naParede + 0.02, '#7a5a34', 'madeira');
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const x = -0.29 + c * 0.29;
        const y = 0.86 + r * 0.28;
        cx(g, 0.24, 0.22, 0.04, x, y, naParede + 0.07, '#3a2414');
        if (s() < 0.8) {
          cx(g, 0.18, 0.03 + s() * 0.1, 0.012, x, y + 0.02, naParede + 0.09, '#f0e8d0', 'pano');
          cx(g, 0.05, 0.03, 0.012, x + 0.04, y + 0.04, naParede + 0.1, '#a42a2a');
        }
      }
  },
  'nichos-roupa': (g, _s) => {
    cx(g, 0.94, 1.0, 0.12, 0, 0.75, naParede + 0.03, '#d8d0c0', 'pedra');
    const cores = ['#f0ece0', '#a43a3a', '#4a7a9a', '#c8a040'];
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) {
        const x = -0.22 + c * 0.44;
        const y = 0.82 + r * 0.46;
        cx(g, 0.38, 0.38, 0.06, x, y, naParede + 0.09, '#3a2a1a');
        for (let k = 0; k < 3; k++) cx(g, 0.3, 0.07, 0.16, x, y + 0.03 + k * 0.1, naParede + 0.14, cores[(r * 2 + c + k) % 4]!, 'pano');
      }
  },
  'nichos-urnas': (g, s) => {
    cx(g, 0.94, 1.0, 0.12, 0, 0.7, naParede + 0.03, '#7a8a8a', 'pedra');
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) {
        const x = -0.22 + c * 0.44;
        const y = 0.77 + r * 0.46;
        cx(g, 0.38, 0.38, 0.06, x, y, naParede + 0.09, '#2a2420');
        ci(g, 0.07, 0.11, 0.2, x, y + 0.03, naParede + 0.16, s() < 0.5 ? '#8a6a4a' : '#b8643a', 'liso', 8);
        ci(g, 0.05, 0.07, 0.07, x, y + 0.23, naParede + 0.16, '#c8b890', 'liso', 8);
      }
  },
  'ninho-palha': (g, s) => {
    ci(g, 0.3, 0.26, 0.1, 0, 0, 0, '#c8a060', 'palha', 12);
    ci(g, 0.24, 0.24, 0.05, 0, 0.1, 0, '#8a6a3a', 'palha', 12);
    for (let k = 0; k < 8; k++) cx(g, 0.1, 0.012, 0.025, (s() - 0.5) * 0.7, 0.0, (s() - 0.5) * 0.7, '#d8b860', 'palha');
    for (const [x, z, c] of [[-0.06, 0.02, '#f0ece4'], [0.08, -0.04, '#e8e0f0'], [0.02, 0.1, '#f0ece4']] as const) {
      ci(g, 0.04, 0.05, 0.08, x, 0.12, z, c, 'liso', 8);
    }
  },
  'ninhos-pombo': (g, s) => {
    cx(g, 0.94, 0.06, 0.2, 0, 1.0, naParede + 0.08, '#3a2a20', 'madeira');
    cx(g, 0.94, 0.06, 0.2, 0, 1.55, naParede + 0.08, '#3a2a20', 'madeira');
    for (const x of [-0.3, 0.3]) {
      ci(g, 0.14, 0.12, 0.09, x, 1.06, naParede + 0.14, '#c8b090', 'palha', 10);
      ci(g, 0.1, 0.1, 0.05, x, 1.12, naParede + 0.14, '#8a6a4a', 'palha', 10);
    }
    // um pombo sentado
    cx(g, 0.16, 0.12, 0.2, -0.3, 1.14, naParede + 0.14, '#8a8a94', 'pano');
    cx(g, 0.08, 0.08, 0.08, -0.3, 1.24, naParede + 0.22, '#8a8a94', 'pano');
    cx(g, 0.03, 0.02, 0.04, -0.3, 1.27, naParede + 0.27, '#e8a040');
    cx(g, 0.1, 0.04, 0.05, 0.3, 1.16, naParede + 0.14, '#f0ece4');
    for (let k = 0; k < 4; k++) cx(g, 0.012, 0.18, 0.012, -0.4 + k * 0.27, 1.06, naParede + 0.12, '#c8b090');
    for (let k = 0; k < 4; k++) cx(g, 0.06, 0.012, 0.02, -0.4 + s() * 0.8, 1.0, naParede + 0.2, '#e8e8e8');
  },
  'nivel-agua': (g) => {
    // cisterna de pedra com régua de nível e boia
    cx(g, 0.9, 0.5, 0.7, 0, 0, 0.05, '#6a6a68', 'pedra');
    cx(g, 0.7, 0.04, 0.5, 0, 0.5, 0.05, '#3a3a3a', 'pedra');
    brilho(g, 0.64, 0.02, 0.44, 0, 0.52, 0.05, '#4a8ac8');
    cx(g, 0.08, 0.9, 0.08, 0.36, 0.5, -0.2, '#5a4a3a', 'madeira');
    for (let k = 0; k < 7; k++) cx(g, k % 2 ? 0.06 : 0.1, 0.015, 0.02, 0.36, 0.56 + k * 0.12, -0.15, '#c8d8e0');
    cx(g, 0.5, 0.05, 0.05, 0.1, 1.3, -0.2, '#5a4a3a', 'madeira');
    ci(g, 0.05, 0.05, 0.04, -0.15, 0.52, 0.0, '#c8d8e0', 'liso', 8);
    cx(g, 0.012, 0.8, 0.012, -0.15, 0.55, -0.18, '#a8a8b0');
    cx(g, 0.2, 0.012, 0.012, -0.05, 1.3, -0.15, '#a8a8b0');
  },
  novelos: (g, _s) => {
    // cestinho de vime com novelos de lã de cores variadas
    ci(g, 0.34, 0.28, 0.2, 0, 0, 0.02, '#a87a40', 'palha', 12);
    ci(g, 0.35, 0.35, 0.03, 0, 0.19, 0.02, '#8a5a2a', 'palha', 12);
    const cores = ['#3a6ab4', '#4a9a5a', '#c84a3a', '#e8b83a', '#c86ae8'];
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const c = cores[k % cores.length]!;
      ci(g, 0.09, 0.09, 0.14, Math.cos(a) * 0.15, 0.2, 0.02 + Math.sin(a) * 0.15, c, 'pano', 10);
      cx(g, 0.19, 0.02, 0.02, Math.cos(a) * 0.15, 0.27, 0.02 + Math.sin(a) * 0.15, tomEsc(c), 'pano');
    }
    ci(g, 0.08, 0.08, 0.16, 0, 0.3, 0.02, '#e8b83a', 'pano', 10);
    cx(g, 0.012, 0.012, 0.3, 0.2, 0.0, 0.4, '#c84a3a');
  },
  'oferenda-barro': (g, _s) => {
    cx(g, 0.84, 0.16, 0.7, 0, 0, 0, '#5a4024', 'madeira');
    cx(g, 0.88, 0.04, 0.74, 0, 0.16, 0, '#8a6440', 'madeira');
    // bonequinhos de barro e potes
    for (let k = 0; k < 3; k++) {
      cx(g, 0.1, 0.16, 0.08, -0.25 + k * 0.25, 0.2, -0.08, '#c87a50', 'liso');
      ci(g, 0.04, 0.04, 0.07, -0.25 + k * 0.25, 0.36, -0.08, '#e8a070', 'liso', 8);
    }
    ci(g, 0.07, 0.09, 0.12, -0.28, 0.2, 0.2, '#c87a50', 'liso', 8);
    ci(g, 0.09, 0.06, 0.04, 0.0, 0.2, 0.2, '#8a6440', 'liso', 10);
    brilho(g, 0.1, 0.01, 0.1, 0.0, 0.24, 0.2, '#f2c14e');
    cx(g, 0.1, 0.05, 0.08, 0.28, 0.2, 0.2, '#e8a070', 'pano');
    vela(g, 0.35, 0.2, -0.12, 0.08);
  },
  'oferendas-concordia': (g, _s) => {
    // altar com frutas, pão, jarra de vinho e coroa de louro
    cx(g, 0.88, 0.3, 0.7, 0, 0, 0, '#c8b898', 'pedra');
    cx(g, 0.94, 0.06, 0.76, 0, 0.3, 0, '#e4dcc8', 'pedra');
    cx(g, 0.8, 0.012, 0.6, 0, 0.36, 0, '#e8dcc0', 'pano');
    for (let k = 0; k < 5; k++) ci(g, 0.04, 0.04, 0.05, -0.32 + (k % 3) * 0.05, 0.37 + (k >> 2) * 0.04, -0.1 + (k % 2) * 0.05, k % 2 ? '#8a3a2a' : '#c8a040', 'liso', 8);
    cx(g, 0.2, 0.07, 0.12, 0.05, 0.37, -0.08, '#c8883a', 'pano');
    anfora(g, 0.32, 0.12, 0.34, '#a85030');
    anel(g, 8, 0.1, -0.05, 0.38, 0.18, '#4a7a34', 0.05);
    vela(g, -0.34, 0.37, 0.2);
    vela(g, 0.34, 0.37, -0.22);
  },
  'oleo-farol': (g) => {
    // ânfora de óleo ao lado de um farol de latão
    anfora(g, -0.22, 0.08, 0.6, '#8a6a3a');
    cx(g, 0.3, 0.06, 0.3, 0.22, 0, 0, '#8a6a3a', 'metal');
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.03, 0.34, 0.03, 0.22 + x * 0.12, 0.06, z * 0.12, '#8a6a3a', 'metal');
    brilho(g, 0.16, 0.26, 0.16, 0.22, 0.1, 0, '#e8c040');
    brilho(g, 0.07, 0.1, 0.07, 0.22, 0.2, 0, '#fff0a0');
    cx(g, 0.32, 0.04, 0.32, 0.22, 0.4, 0, '#8a6a3a', 'metal');
    cx(g, 0.18, 0.1, 0.18, 0.22, 0.44, 0, '#8a6a3a', 'metal');
    ci(g, 0.04, 0.04, 0.06, 0.22, 0.54, 0, '#8a6a3a', 'metal', 8);
  },
  'olho-vermelho': (g) => {
    // pedestal de pedra com um olho vermelho gigante
    cx(g, 0.64, 0.12, 0.64, 0, 0, 0, '#a8a094', 'pedra');
    cx(g, 0.5, 0.4, 0.5, 0, 0.12, 0, '#c8c0b0', 'pedra');
    cx(g, 0.62, 0.07, 0.62, 0, 0.52, 0, '#d8d0c0', 'pedra');
    ci(g, 0.24, 0.24, 0.1, 0, 0.6, 0.0, '#3a1a1a', 'metal', 12);
    brilho(g, 0.34, 0.34, 0.34, 0, 0.7, 0.02, '#8a2020');
    brilho(g, 0.2, 0.2, 0.1, 0, 0.77, 0.2, '#e04040');
    brilho(g, 0.07, 0.12, 0.06, 0, 0.78, 0.26, '#1a0a0a');
    for (const x of [-0.2, 0.2]) cx(g, 0.04, 0.2, 0.04, x, 0.6, -0.15, '#3a1a1a', 'metal');
  },
  'pa-forno': (g, _s) => {
    // pá de padeiro apoiada na parede, com pão sobre ela
    const p = new THREE.Group();
    cx(p, 0.05, 1.5, 0.04, 0, 0, 0, '#8a6440', 'madeira');
    cx(p, 0.3, 0.02, 0.4, 0, 1.5, 0, '#a87a4a', 'madeira');
    cx(p, 0.18, 0.06, 0.12, 0, 1.52, 0, '#c8883a', 'pano');
    p.rotation.x = -0.12;
    p.position.set(0.25, 0, -0.38);
    g.add(p);
    // brasa e cinzas no chão
    cx(g, 0.5, 0.04, 0.3, -0.12, 0, 0.1, '#3a3430', 'pedra');
    fogo(g, -0.12, 0.05, 0.1, 0.8);
    cx(g, 0.04, 0.9, 0.04, -0.35, 0, -0.3, '#6a4424', 'madeira');
    cx(g, 0.2, 0.08, 0.02, -0.35, 0.9, -0.3, '#8a8a92', 'metal');
  },
  'paes-prateleira': (g, _s) => {
    for (const y of [1.05, 1.55]) {
      cx(g, 0.96, 0.05, 0.28, 0, y, naParede + 0.12, '#6a4424', 'madeira');
      for (let k = 0; k < 3; k++) {
        const c = y > 1.3 ? '#b8783a' : '#c8883a';
        cx(g, 0.2, 0.11, 0.14, -0.3 + k * 0.3, y + 0.05, naParede + 0.12, c, 'pano');
        cx(g, 0.16, 0.025, 0.1, -0.3 + k * 0.3, y + 0.15, naParede + 0.12, tomEsc(c), 'pano');
        for (let j = 0; j < 2; j++) cx(g, 0.012, 0.012, 0.1, -0.35 + k * 0.3 + j * 0.08, y + 0.165, naParede + 0.12, '#e8c880');
      }
    }
    for (const x of [-0.45, 0.45]) cx(g, 0.04, 0.55, 0.04, x, 1.0, naParede + 0.03, '#5a3a1e', 'madeira');
  },
  'painel-lua': (g) => {
    quadro(g, 0.84, 1.0, 0.9, '#1e2a4a', '#c8a040');
    ci(g, 0.2, 0.2, 0.03, 0, 1.4, naParede + 0.04, '#f8f0c8', 'liso', 14).rotation.x = Math.PI / 2;
    brilho(g, 0.24, 0.24, 0.02, -0.06, 1.28, naParede + 0.05, '#e8dcb8');
    ci(g, 0.17, 0.17, 0.035, 0.07, 1.42, naParede + 0.06, '#1e2a4a', 'liso', 14).rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) cx(g, 0.02, 0.02, 0.02, -0.28 + (k * 0.11) % 0.6, 1.1 + ((k * 7) % 5) * 0.08, naParede + 0.04, '#f8f0c8');
    cx(g, 0.2, 0.03, 0.02, 0, 1.05, naParede + 0.04, '#c8a040', 'metal');
  },
  'painel-sol': (g) => {
    quadro(g, 0.84, 1.0, 0.9, '#1e2a4a', '#c8a040');
    brilho(g, 0.3, 0.3, 0.03, 0, 1.25, naParede + 0.05, '#f2c14e');
    brilho(g, 0.18, 0.18, 0.04, 0, 1.31, naParede + 0.06, '#f8e070');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      cx(g, 0.05, 0.12, 0.02, Math.cos(a) * 0.26, 1.3 + Math.sin(a) * 0.26 - 0.06, naParede + 0.05, '#e8bc40', 'metal').rotation.z = a - Math.PI / 2;
    }
    cx(g, 0.64, 0.04, 0.02, 0, 1.0, naParede + 0.04, '#8aa0d0');
  },
  'panos-remendo': (g, _s) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.75, naParede, '#6a4424', 'madeira');
    cx(g, 0.76, 0.76, 0.02, 0, 1.0, naParede + 0.02, '#a89a7a', 'pano');
    const pedacos = [['#c84a3a', -0.2, 1.4, 0.26, 0.24], ['#4a6aa8', 0.15, 1.28, 0.3, 0.22], ['#6a9a4a', -0.12, 1.02, 0.34, 0.24], ['#d8b040', 0.22, 1.02, 0.16, 0.2]] as const;
    for (const [c, x, y, w, h] of pedacos) {
      cx(g, w, h, 0.02, x, y, naParede + 0.04, c, 'pano');
      cx(g, w - 0.03, 0.01, 0.01, x, y + h - 0.03, naParede + 0.055, '#e8e0cc');
      cx(g, w - 0.03, 0.01, 0.01, x, y + 0.02, naParede + 0.055, '#e8e0cc');
    }
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.14, 0.01, -0.3 + k * 0.3, 0.88, naParede + 0.03, '#a89a7a', 'pano');
  },
  'panos-secando': (g, s) => {
    // varal com panos pendurados
    for (const x of [-0.46, 0.46]) cx(g, 0.05, 1.7, 0.05, x, 0, 0.0, '#5a3a1e', 'madeira');
    cx(g, 0.98, 0.03, 0.03, 0, 1.55, 0.0, '#5a3a1e', 'madeira');
    cx(g, 0.98, 0.012, 0.012, 0, 1.45, 0.0, '#d8c8a0');
    const cores = ['#3a4aa4', '#a42a4a', '#d8a020', '#d8c8a0'];
    for (let k = 0; k < 4; k++) {
      const h = 0.4 + s() * 0.25;
      cx(g, 0.2, h, 0.02, -0.34 + k * 0.23, 1.45 - h, 0.0, cores[k]!, 'pano');
      cx(g, 0.03, 0.04, 0.03, -0.34 + k * 0.23, 1.43, 0.0, '#5a3a1e');
    }
    cx(g, 0.5, 0.05, 0.3, 0, 0, 0.2, '#6a4424', 'madeira');
    ci(g, 0.14, 0.12, 0.14, 0, 0.05, 0.2, '#6a4a2a', 'madeira', 10);
  },
  'pao-cesto-refeitorio': (g, _s) => {
    ci(g, 0.34, 0.26, 0.22, 0, 0, 0.02, '#a8844a', 'palha', 12);
    ci(g, 0.35, 0.35, 0.03, 0, 0.21, 0.02, '#8a6a3a', 'palha', 12);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2;
      const r = k === 6 ? 0 : 0.16;
      cx(g, 0.18, 0.1, 0.12, Math.cos(a) * r, 0.2 + (k === 6 ? 0.09 : 0), 0.02 + Math.sin(a) * r, k % 2 ? '#c8883a' : '#b8783a', 'pano');
      cx(g, 0.14, 0.02, 0.08, Math.cos(a) * r, 0.3 + (k === 6 ? 0.09 : 0), 0.02 + Math.sin(a) * r, '#e0a050', 'pano');
    }
    cx(g, 0.3, 0.03, 0.3, 0, 0.0, 0.0, '#e8dcc0', 'pano');
  },
  'pao-pedra': (g, s) => {
    // pão de pedra: pilar baixo de blocos arredondados, com um sulco
    cx(g, 0.76, 0.3, 0.7, 0, 0, 0, '#a8a090', 'pedra');
    cx(g, 0.78, 0.03, 0.72, 0, 0.3, 0, '#c8c0b0', 'pedra');
    cx(g, 0.6, 0.26, 0.5, 0, 0.33, 0, '#b8b0a0', 'pedra');
    cx(g, 0.44, 0.1, 0.34, 0, 0.59, 0, '#a8a090', 'pedra');
    cx(g, 0.4, 0.012, 0.015, 0, 0.7, 0.05, '#8a8274');
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.05, 0.015, -0.14 + k * 0.14, 0.62, 0.17, '#8a8274');
    for (let k = 0; k < 4; k++) cx(g, 0.1 + s() * 0.08, 0.05, 0.08, -0.38 + s() * 0.7, 0, 0.4, '#8a8274', 'pedra');
  },
  'parede-engrenagens': (g) => {
    cx(g, 0.96, 0.96, 0.05, 0, 0.9, naParede, '#6a5a4a', 'madeira');
    cx(g, 1.0, 0.06, 0.07, 0, 1.86, naParede, '#4a3a2a', 'madeira');
    cx(g, 1.0, 0.06, 0.07, 0, 0.87, naParede, '#4a3a2a', 'madeira');
    engrenagem(g, 0.2, -0.15, 1.5, naParede + 0.06, '#a8742a', true, 10);
    engrenagem(g, 0.15, 0.16, 1.22, naParede + 0.1, '#c8a050', true, 8);
    engrenagem(g, 0.1, 0.28, 1.58, naParede + 0.06, '#8a6a30', true, 8);
    engrenagem(g, 0.12, -0.22, 1.1, naParede + 0.1, '#b8944a', true, 8);
    cx(g, 0.03, 0.4, 0.03, 0.4, 1.0, naParede + 0.06, '#8a8a92', 'metal');
    cx(g, 0.5, 0.03, 0.03, 0.0, 1.0, naParede + 0.06, '#8a8a92', 'metal');
  },
  'partituras-parede': (g, s) => {
    cx(g, 0.9, 0.7, 0.03, 0, 1.05, naParede, '#5a4a3a', 'madeira');
    for (let k = 0; k < 2; k++) {
      cx(g, 0.38, 0.54, 0.015, -0.2 + k * 0.4, 1.13, naParede + 0.03, '#e8dcc0', 'pano');
      for (let l = 0; l < 4; l++) cx(g, 0.32, 0.008, 0.008, -0.2 + k * 0.4, 1.28 + l * 0.08, naParede + 0.045, '#1a1a1a');
      for (let n = 0; n < 5; n++) cx(g, 0.03, 0.03, 0.01, -0.34 + k * 0.4 + n * 0.06, 1.28 + Math.floor(s() * 4) * 0.08, naParede + 0.05, '#1a1a1a');
    }
    for (const x of [-0.4, 0.4]) cx(g, 0.03, 0.03, 0.03, x, 1.72, naParede + 0.03, '#c8a040', 'metal');
  },
  'pas-coveiro': (g) => {
    // duas pás encostadas na parede
    for (const [x, rz, cor] of [[-0.18, 0.1, '#6a4424'], [0.2, -0.08, '#7a5a34']] as const) {
      const p = new THREE.Group();
      cx(p, 0.05, 1.4, 0.05, 0, 0.2, 0, cor, 'madeira');
      cx(p, 0.14, 0.06, 0.07, 0, 1.55, 0, cor, 'madeira');
      cx(p, 0.22, 0.3, 0.02, 0, -0.1, 0, '#7a7a80', 'metal');
      cx(p, 0.16, 0.14, 0.02, 0, 0.2, 0, '#7a7a80', 'metal');
      p.rotation.z = rz;
      p.rotation.x = -0.1;
      p.position.set(x, 0.1, -0.34);
      g.add(p);
    }
    cx(g, 0.3, 0.1, 0.24, 0.1, 0, 0.1, '#3a2a1a', 'liso');
    cx(g, 0.16, 0.06, 0.14, -0.2, 0, 0.2, '#4a3a2a', 'liso');
  },
  'passaro-mecanico': (g) => {
    // pássaro de metal sobre poleiro com engrenagem nas costas
    cx(g, 0.5, 0.08, 0.5, 0, 0, 0, '#5a4a3a', 'madeira');
    cx(g, 0.06, 0.8, 0.06, 0, 0.08, 0, '#5a4a3a', 'madeira');
    cx(g, 0.5, 0.05, 0.05, 0, 0.88, 0, '#6a5a44', 'madeira');
    cx(g, 0.34, 0.2, 0.22, 0, 0.93, 0, '#c8c8d0', 'metal');
    cx(g, 0.28, 0.1, 0.18, 0, 0.99, 0, '#a8a8b0', 'metal');
    cx(g, 0.16, 0.16, 0.16, 0.2, 1.08, 0.02, '#a8a8b0', 'metal');
    cx(g, 0.1, 0.03, 0.05, 0.32, 1.14, 0.02, '#c8a040', 'metal');
    brilho(g, 0.03, 0.03, 0.03, 0.26, 1.17, 0.1, '#1a1410');
    cx(g, 0.2, 0.05, 0.1, -0.24, 1.0, 0, '#a8a8b0', 'metal');
    cx(g, 0.1, 0.18, 0.04, 0.0, 1.0, 0.13, '#8a8a92', 'metal');
    cx(g, 0.1, 0.18, 0.04, 0.0, 1.0, -0.13, '#8a8a92', 'metal');
    engrenagem(g, 0.07, 0.0, 1.17, 0.0, '#c8a040', false, 8);
    cx(g, 0.02, 0.2, 0.02, 0.04, 0.78, 0.04, '#c8a040', 'metal');
  },
  pedestal: (g) => {
    cx(g, 0.62, 0.12, 0.62, 0, 0, 0, '#9a8aaa', 'pedra');
    cx(g, 0.5, 0.5, 0.5, 0, 0.12, 0, '#8a7a9a', 'pedra');
    cx(g, 0.56, 0.08, 0.56, 0, 0.62, 0, '#ece2c8', 'pedra');
    cx(g, 0.64, 0.05, 0.64, 0, 0.7, 0, '#d8ccb0', 'pedra');
    // tecido roxo caído e frisos
    cx(g, 0.3, 0.36, 0.02, 0, 0.18, 0.26, '#6a5a7a', 'pano');
    cx(g, 0.5, 0.02, 0.02, 0, 0.5, 0.26, '#c8a040', 'metal');
    ci(g, 0.07, 0.07, 0.14, 0, 0.75, 0, '#ece2c8', 'pedra', 8);
    ci(g, 0.1, 0.07, 0.03, 0, 0.89, 0, '#c8a040', 'metal', 8);
  },
  'pedestal-vazio': (g) => {
    cx(g, 0.6, 0.12, 0.6, 0, 0, 0, '#a8a094', 'pedra');
    cx(g, 0.46, 0.62, 0.46, 0, 0.12, 0, '#d8d0c0', 'pedra');
    cx(g, 0.56, 0.08, 0.56, 0, 0.74, 0, '#e8e2d4', 'pedra');
    cx(g, 0.5, 0.01, 0.5, 0, 0.82, 0, '#8a8478', 'pedra');
    cx(g, 0.3, 0.1, 0.01, 0, 0.3, 0.235, '#8a8478', 'pedra');
    cx(g, 0.5, 0.012, 0.012, 0, 0.62, 0.235, '#a8a094', 'pedra');
  },
  'pedra-afiar-mo': (g) => {
    // cocho de madeira com a mó de afiar e manivela
    cx(g, 0.88, 0.3, 0.5, 0, 0, 0.1, '#6a4424', 'madeira');
    brilho(g, 0.7, 0.01, 0.36, 0, 0.28, 0.1, '#6a8a9a');
    for (const x of [-0.4, 0.4]) cx(g, 0.06, 0.7, 0.06, x, 0.3, -0.2, '#6a4424', 'madeira');
    const p = new THREE.Group();
    ci(p, 0.32, 0.32, 0.14, 0, -0.07, 0, '#8a8a84', 'pedra', 16);
    ci(p, 0.04, 0.04, 0.9, 0, -0.45, 0, '#4a4a52', 'metal', 6);
    p.rotation.z = Math.PI / 2;
    p.position.set(0, 0.7, -0.2);
    g.add(p);
    cx(g, 0.04, 0.3, 0.04, 0.46, 0.55, -0.2, '#a8a8b0', 'metal');
    cx(g, 0.04, 0.04, 0.16, 0.46, 0.55, -0.12, '#6a4424', 'madeira');
    cx(g, 0.22, 0.02, 0.02, -0.2, 0.55, 0.32, '#a8a8b0', 'metal');
  },
  'pedra-meio-gravada': (g) => {
    cx(g, 0.76, 0.1, 0.62, 0, 0, 0, '#a8a29a', 'pedra');
    cx(g, 0.7, 0.75, 0.3, 0, 0.1, -0.05, '#d8d4cc', 'pedra');
    cx(g, 0.64, 0.1, 0.26, 0, 0.85, -0.05, '#d0ccc4', 'pedra');
    // letras já gravadas, depois a parte lisa
    for (let k = 0; k < 3; k++) {
      cx(g, 0.04, 0.12, 0.012, -0.22 + k * 0.1, 0.58, 0.105, '#5a5a5a');
    }
    cx(g, 0.14, 0.03, 0.012, -0.22, 0.58, 0.105, '#5a5a5a');
    cx(g, 0.3, 0.025, 0.012, 0.0, 0.44, 0.105, '#6a6a6a');
    cx(g, 0.22, 0.025, 0.012, -0.05, 0.36, 0.105, '#7a7a7a');
    // cinzel e martelo no chão
    cx(g, 0.03, 0.03, 0.2, 0.28, 0.1, 0.3, '#a8a8b0', 'metal');
    cx(g, 0.1, 0.06, 0.06, -0.3, 0.1, 0.3, '#5a3a1e', 'madeira');
    cx(g, 0.04, 0.04, 0.16, -0.3, 0.1, 0.36, '#6a4424', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.03, 0.02, 0.03, -0.1 + k * 0.07, 0.1, 0.22 + (k % 2) * 0.05, '#d8d4cc', 'pedra');
  },
  'pedras-quentes': (g, _s) => {
    cx(g, 0.86, 0.14, 0.7, 0, 0, 0, '#6a4424', 'madeira');
    cx(g, 0.78, 0.05, 0.62, 0, 0.12, 0, '#c8b890', 'palha');
    for (let k = 0; k < 6; k++) {
      const x = -0.26 + (k % 3) * 0.26;
      const z = -0.12 + (k >> 1 > 1 ? 1 : k >> 1 >= 1 ? 0 : 0) * 0.0 + Math.floor(k / 3) * 0.28 - 0.0;
      ci(g, 0.1, 0.12, 0.1, x, 0.15, z, '#3a3a3e', 'pedra', 8);
      brilho(g, 0.08, 0.01, 0.08, x, 0.25, z, '#d86a2a');
    }
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.1 + k * 0.03, 0.012, -0.1 + k * 0.1, 0.27, 0.0, '#e8e8f0');
  },
  'peixes-pendurados': (g, s) => {
    cx(g, 0.96, 0.05, 0.05, 0, 1.75, naParede + 0.03, '#6a4424', 'madeira');
    for (const x of [-0.46, 0.46]) cx(g, 0.04, 0.25, 0.04, x, 1.55, naParede + 0.02, '#6a4424', 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.36 + k * 0.24;
      const h = 0.34 + s() * 0.12;
      cx(g, 0.012, 0.1, 0.012, x, 1.65, naParede + 0.06, '#c8b890');
      cx(g, 0.1, h, 0.04, x, 1.65 - h, naParede + 0.06, k % 2 ? '#8aa0a8' : '#a8b8c0', 'metal');
      cx(g, 0.14, 0.08, 0.02, x, 1.65 - h - 0.06, naParede + 0.06, '#6a8088', 'metal');
      cx(g, 0.02, 0.02, 0.012, x, 1.65 - 0.1, naParede + 0.09, '#1a1410');
    }
    cx(g, 0.4, 0.08, 0.3, 0.2, 0, 0.1, '#6a4424', 'madeira');
    ci(g, 0.14, 0.1, 0.2, -0.2, 0, 0.15, '#6a4a2a', 'madeira', 10);
  },
  'peles-esticadas': (g, s) => {
    // duas peles esticadas em molduras de madeira
    for (const [x, c] of [[-0.24, '#c8b890'], [0.24, '#e8d8b0']] as const) {
      cx(g, 0.4, 0.06, 0.05, x, 0.35, -0.2, '#6a4424', 'madeira');
      cx(g, 0.4, 0.06, 0.05, x, 1.4, -0.2, '#6a4424', 'madeira');
      cx(g, 0.06, 1.1, 0.05, x - 0.18, 0.35, -0.2, '#6a4424', 'madeira');
      cx(g, 0.06, 1.1, 0.05, x + 0.18, 0.35, -0.2, '#6a4424', 'madeira');
      cx(g, 0.3, 0.9, 0.02, x, 0.45, -0.2, c, 'pano');
      for (let k = 0; k < 4; k++) cx(g, 0.012, 0.012, 0.03, x - 0.17 + (k % 2) * 0.34, 0.6 + (k >> 1) * 0.5, -0.17, '#d8c8a0');
      cx(g, 0.1, 0.05, 0.012, x, 0.8 + s() * 0.3, -0.18, tomEsc(c), 'pano');
    }
    cx(g, 0.5, 0.04, 0.04, 0, 0.0, 0.0, '#6a4424', 'madeira');
  },
  'penas-flecha': (g, s) => {
    cx(g, 0.84, 0.3, 0.6, 0, 0, 0, '#8a6440', 'madeira');
    cx(g, 0.88, 0.04, 0.64, 0, 0.3, 0, '#6a4424', 'madeira');
    for (let k = 0; k < 8; k++) {
      cx(g, 0.04, 0.1, 0.02, -0.34 + k * 0.1, 0.34, (s() - 0.5) * 0.4, k % 2 ? '#e8e8e8' : '#3a3a3a', 'pano');
    }
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.012, 0.46, -0.2 + k * 0.2, 0.34, 0.1, '#c8a868', 'madeira');
    for (let k = 0; k < 3; k++) cx(g, 0.04, 0.012, 0.08, -0.2 + k * 0.2, 0.35, 0.3, '#e8e8e8');
    cx(g, 0.1, 0.06, 0.1, 0.3, 0.34, 0.1, '#c8c0b0', 'pano');
  },
  'pendulo-sibila': (g) => {
    // moldura em arco de madeira com um pêndulo de ouro e prato embaixo
    for (const x of [-0.4, 0.4]) cx(g, 0.06, 1.7, 0.06, x, 0, 0, '#8a6440', 'madeira');
    cx(g, 0.9, 0.08, 0.1, 0, 1.7, 0, '#8a6440', 'madeira');
    cx(g, 0.04, 0.04, 0.1, 0, 1.66, 0, '#c8a040', 'metal');
    cx(g, 0.012, 1.0, 0.012, 0, 0.7, 0.0, '#c8a040', 'metal');
    cx(g, 0.2, 0.16, 0.2, 0, 0.58, 0, '#e8bc40', 'metal');
    cx(g, 0.1, 0.1, 0.1, 0, 0.5, 0, '#e8bc40', 'metal');
    cx(g, 0.82, 0.12, 0.5, 0, 0, 0, '#5a4a3a', 'pedra');
    ci(g, 0.34, 0.34, 0.03, 0, 0.12, 0, '#8a6a3a', 'metal', 14);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      cx(g, 0.04, 0.012, 0.04, Math.cos(a) * 0.3, 0.15, Math.sin(a) * 0.3, '#c8a040', 'metal');
    }
  },
  'peneira-grande': (g, s) => {
    // peneira grande num cavalete, grão caindo embaixo
    for (const x of [-0.36, 0.36]) {
      cx(g, 0.06, 0.8, 0.06, x, 0, 0.2, '#8a6a40', 'madeira').rotation.x = 0.0;
      cx(g, 0.06, 0.8, 0.06, x, 0, -0.2, '#8a6a40', 'madeira');
      cx(g, 0.06, 0.06, 0.46, x, 0.62, 0.0, '#8a6a40', 'madeira');
    }
    cx(g, 0.84, 0.06, 0.4, 0, 0.66, 0, '#a8986a', 'palha');
    cx(g, 0.84, 0.12, 0.04, 0, 0.7, 0.2, '#8a6a40', 'madeira');
    cx(g, 0.84, 0.12, 0.04, 0, 0.7, -0.2, '#8a6a40', 'madeira');
    cx(g, 0.04, 0.12, 0.44, -0.42, 0.7, 0.0, '#8a6a40', 'madeira');
    cx(g, 0.04, 0.12, 0.44, 0.42, 0.7, 0.0, '#8a6a40', 'madeira');
    for (let k = 0; k < 6; k++) cx(g, 0.05, 0.03, 0.05, -0.3 + s() * 0.6, 0.76, (s() - 0.5) * 0.3, '#f4eedc', 'pano');
    cx(g, 0.44, 0.05, 0.32, 0, 0.0, 0.0, '#c8b88a', 'pano');
    cx(g, 0.22, 0.1, 0.18, 0, 0.05, 0.0, '#f4eedc', 'pano');
  },
  'pes-barro-parede': (g, _s) => {
    cx(g, 0.94, 0.06, 0.1, 0, 1.6, naParede + 0.03, '#6a4424', 'madeira');
    // dois pés de barro cozido, em placa, pendurados
    for (const [x, c] of [[-0.24, '#c8906a'], [0.24, '#d0987a']] as const) {
      cx(g, 0.02, 0.1, 0.02, x, 1.52, naParede + 0.05, '#c8b890');
      cx(g, 0.2, 0.34, 0.1, x, 1.18, naParede + 0.06, c, 'liso');
      cx(g, 0.3, 0.1, 0.1, x + 0.03, 1.1, naParede + 0.06, c, 'liso');
      for (let k = 0; k < 4; k++) cx(g, 0.05, 0.06, 0.08, x - 0.1 + k * 0.07, 1.04, naParede + 0.06, c, 'liso');
    }
    cx(g, 0.44, 0.04, 0.2, 0, 1.0, naParede + 0.12, '#5a3418', 'madeira');
  },
  'pesos-pedra': (g, _s) => {
    cx(g, 0.9, 0.08, 0.5, 0, 0.0, 0.0, '#5a3418', 'madeira');
    cx(g, 0.04, 0.3, 0.04, -0.4, 0.08, -0.2, '#5a3418', 'madeira');
    cx(g, 0.04, 0.3, 0.04, 0.4, 0.08, -0.2, '#5a3418', 'madeira');
    // pesos de pedra em fileira, do menor ao maior
    for (let k = 0; k < 5; k++) {
      const t = 0.1 + k * 0.035;
      ci(g, t * 0.7, t, t * 1.1, -0.34 + k * 0.17, 0.08, 0.05, ['#6a645a', '#7a7468', '#8a8478', '#9a9488', '#7a7468'][k]!, 'pedra', 8);
      cx(g, 0.03, 0.03, 0.03, -0.34 + k * 0.17, 0.08 + t * 1.1, 0.05, '#4a4a52', 'metal');
    }
    cx(g, 0.5, 0.03, 0.02, 0, 0.38, -0.2, '#4a4a52', 'metal');
    cx(g, 0.3, 0.012, 0.15, 0.0, 0.08, 0.3, '#e8dcc0', 'pano');
  },
  'picareta-fossor': (g) => {
    // picareta em pé, apoiada, com cabo longo e cabeça de ferro
    const p = new THREE.Group();
    cx(p, 0.06, 1.5, 0.06, 0, 0, 0, '#6a4424', 'madeira');
    cx(p, 0.56, 0.08, 0.1, 0, 1.4, 0, '#8a8a90', 'metal');
    cx(p, 0.12, 0.05, 0.08, -0.34, 1.38, 0, '#8a8a90', 'metal');
    cx(p, 0.12, 0.05, 0.08, 0.34, 1.38, 0, '#8a8a90', 'metal');
    cx(p, 0.1, 0.12, 0.1, 0, 1.36, 0, '#6a6a74', 'metal');
    p.rotation.x = -0.12;
    p.rotation.z = 0.08;
    p.position.set(0.1, 0.0, -0.3);
    g.add(p);
    cx(g, 0.2, 0.08, 0.16, -0.25, 0, 0.12, '#7a7468', 'pedra');
    cx(g, 0.1, 0.06, 0.1, -0.1, 0, 0.28, '#6a645a', 'pedra');
    cx(g, 0.18, 0.1, 0.14, 0.3, 0, 0.2, '#8a7a5a', 'liso');
  },

  // ------------------------------------------------------------------ pilões e pilhas
  pilao: (g) => pilao(g, '#a09682', '#4a7a34', '#6a4424'),
  'pilao-ervas': (g, s) => {
    pilao(g, '#a8a294', '#5a8a3a', '#6a4424');
    for (let k = 0; k < 5; k++) cx(g, 0.06, 0.012, 0.04, -0.2 + s() * 0.4, 0.4, -0.2 + s() * 0.4, '#5a8a3a', 'pano');
    for (let k = 0; k < 3; k++) cx(g, 0.012, 0.14, 0.012, 0.38, 0.0 + k * 0.0, -0.3 + k * 0.06, '#4a7a34');
  },
  'pilao-fuligem': (g, s) => {
    pilao(g, '#6a6a72', '#1a1a24', '#6a4424');
    for (let k = 0; k < 4; k++) cx(g, 0.08 + s() * 0.05, 0.02, 0.06, -0.4 + s() * 0.8, 0.0, 0.35 + s() * 0.1, '#1a1a24', 'liso');
    cx(g, 0.14, 0.18, 0.1, 0.36, 0, 0.25, '#3a3a42', 'pano');
  },
  'pilao-perfume': (g, s) => {
    ci(g, 0.2, 0.14, 0.04, 0, 0, 0, '#e0d8c8', 'pedra', 12);
    ci(g, 0.17, 0.2, 0.24, 0, 0.04, 0, '#e0d8c8', 'pedra', 12);
    ci(g, 0.17, 0.17, 0.02, 0, 0.27, 0, '#c85a8a', 'liso', 12);
    for (let k = 0; k < 5; k++) cx(g, 0.04, 0.012, 0.03, -0.08 + s() * 0.16, 0.29, -0.08 + s() * 0.16, '#e88ab0', 'pano');
    const p = new THREE.Group();
    ci(p, 0.025, 0.04, 0.46, 0, 0, 0, '#a89a8a', 'pedra', 8);
    p.rotation.z = -0.3;
    p.position.set(0.0, 0.28, 0.0);
    g.add(p);
    // vidrinhos de essência
    for (let k = 0; k < 2; k++) {
      ci(g, 0.05, 0.07, 0.12, -0.34 + k * 0.1, 0, 0.32, k ? '#c85a8a' : '#a8d0dc', 'liso', 8);
      ci(g, 0.02, 0.02, 0.04, -0.34 + k * 0.1, 0.12, 0.32, '#c8a040', 'metal', 6);
    }
    brilho(g, 0.03, 0.14, 0.03, 0.04, 0.5, 0.0, '#f0f0fa');
  },
  'pilha-almofadas': (g) => {
    pilhaAlmofada(g, 0.0, 0.0, '#c86a4a', '#f0d890', 0.7);
    pilhaAlmofada(g, 0.15, 0.02, '#4a7aa4', '#e8c890', 0.6);
    pilhaAlmofada(g, 0.3, -0.02, '#8a3a6a', '#f0d890', 0.52);
    pilhaAlmofada(g, 0.45, 0.02, '#6a9a4a', '#e8c890', 0.44);
    cx(g, 0.3, 0.1, 0.24, 0.3, 0.0, 0.38, '#e8c890', 'pano');
    cx(g, 0.04, 0.04, 0.04, 0.3, 0.1, 0.38, '#c8a040', 'metal');
  },
  'pilha-canos': (g) => {
    // canos de chumbo empilhados em pirâmide
    const filas = [4, 3, 2];
    filas.forEach((n, r) => {
      for (let k = 0; k < n; k++) {
        const x = (k - (n - 1) / 2) * 0.22;
        ciDeitado(g, 0.1, 0.8, x, 0.0 + r * 0.17, 0.0, k % 2 ? '#7a7a84' : '#6a6a74', 'metal');
        cx(g, 0.07, 0.17, 0.0 + 0.05, x, r * 0.17 + 0.02, 0.4, '#2a2a30');
      }
    });
    cx(g, 0.04, 0.2, 0.04, -0.46, 0.0, 0.25, '#5a3a1e', 'madeira');
    cx(g, 0.04, 0.2, 0.04, 0.46, 0.0, 0.25, '#5a3a1e', 'madeira');
    cx(g, 0.9, 0.03, 0.04, 0, 0.0, 0.25, '#5a3a1e', 'madeira');
  },
  'pilha-mapas': (g, s) => {
    for (let k = 0; k < 5; k++) cx(g, 0.62 - k * 0.04, 0.07, 0.46, (s() - 0.5) * 0.05, k * 0.07, 0.0, k % 2 ? '#e8dcc0' : '#d8cdb0', 'pano');
    cx(g, 0.5, 0.012, 0.4, 0, 0.36, 0, '#1e2a4a', 'pano');
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.012, 0.02, -0.1 + k * 0.1, 0.37, 0.0, '#f8e070');
    rolo(g, 0.1, 0.38, 0.0, '#e8dcc0', 0.5);
    rolo(g, -0.3, 0.0, 0.34, '#d8c8a0', 0.4);
    rolo(g, 0.25, 0.0, 0.34, '#e8dcc0', 0.36);
    cx(g, 0.03, 0.03, 0.03, 0.1, 0.46, 0.0, '#a42a2a');
  },
  'pilha-ouro': (g, s) => {
    ci(g, 0.4, 0.46, 0.14, 0, 0, 0, '#d8a830', 'metal', 12);
    ci(g, 0.3, 0.4, 0.14, 0, 0.14, 0, '#e8bc40', 'metal', 12);
    ci(g, 0.2, 0.3, 0.12, 0, 0.28, 0, '#f2c14e', 'metal', 10);
    ci(g, 0.08, 0.18, 0.1, 0, 0.4, 0, '#f8e070', 'metal', 8);
    for (let k = 0; k < 8; k++) ci(g, 0.04, 0.04, 0.012, (s() - 0.5) * 0.7, 0.0, (s() - 0.5) * 0.7 + 0.1, '#f8e070', 'metal', 8);
    for (let k = 0; k < 3; k++) cx(g, 0.14, 0.06, 0.07, -0.3 + k * 0.28, 0.14 + k * 0.05, 0.28, '#e8bc40', 'metal');
    brilho(g, 0.04, 0.04, 0.04, 0.05, 0.5, 0.0, '#fff4b0');
  },
  'pilha-sucata': (g, s) => {
    cx(g, 0.84, 0.25, 0.7, 0, 0, 0, '#6a6a68', 'metal');
    cx(g, 0.64, 0.2, 0.5, 0, 0.25, 0, '#5a5a5e', 'metal');
    cx(g, 0.36, 0.16, 0.3, 0.02, 0.45, 0, '#8a6a3a', 'metal');
    ci(g, 0.14, 0.14, 0.03, -0.25, 0.25, 0.3, '#8a8a92', 'metal', 8);
    cx(g, 0.5, 0.05, 0.05, 0.1, 0.0, 0.4, '#8a8a92', 'metal');
    cx(g, 0.2, 0.2, 0.2, 0.3, 0.2, 0.25, '#2a2a2e', 'metal');
    engrenagem(g, 0.12, -0.3, 0.3, 0.38, '#8a6a3a', true, 8);
    for (let k = 0; k < 3; k++) cx(g, 0.03, 0.3 + s() * 0.2, 0.03, -0.2 + k * 0.2, 0.4, (s() - 0.5) * 0.3, '#4a4a52', 'metal');
  },
  'placa-precos': (g) => {
    cx(g, 0.07, 1.4, 0.07, -0.32, 0, -0.1, '#6a4424', 'madeira');
    cx(g, 0.07, 1.4, 0.07, 0.32, 0, -0.1, '#6a4424', 'madeira');
    cx(g, 0.86, 0.6, 0.05, 0, 0.8, -0.1, '#3a3a34', 'madeira');
    cx(g, 0.78, 0.52, 0.02, 0, 0.84, -0.07, '#2a2a26', 'liso');
    for (let k = 0; k < 4; k++) {
      cx(g, 0.4, 0.02, 0.01, -0.12, 1.25 - k * 0.11, -0.055, '#e8e4d8');
      cx(g, 0.12, 0.02, 0.01, 0.24, 1.25 - k * 0.11, -0.055, '#f2c14e');
    }
    cx(g, 0.94, 0.05, 0.08, 0, 1.4, -0.1, '#6a4424', 'madeira');
    cx(g, 0.5, 0.05, 0.3, 0, 0.0, 0.1, '#6a4424', 'madeira');
  },
  planetario: (g) => {
    // órrery: base, haste central e esferas em órbita
    ci(g, 0.4, 0.44, 0.1, 0, 0, 0, '#8a6a3a', 'madeira', 14);
    ci(g, 0.04, 0.04, 0.9, 0, 0.1, 0, '#c8a040', 'metal', 8);
    brilho(g, 0.2, 0.2, 0.2, 0, 0.9, 0, '#f2c14e');
    const orb = [[0.16, 0.5, 0.0, '#8a6a3a', 0.06], [0.28, 0.66, 0.0, '#a8843a', 0.08], [0.38, 0.8, 0.0, '#d8b050', 0.07]] as const;
    orb.forEach(([r, y, , c, t], k) => {
      anel(g, 14, r, 0, y, 0, c, 0.012 + k * 0.002);
      const a = k * 2.1 + 0.6;
      cx(g, t, t, t, Math.cos(a) * r, y - t / 2, Math.sin(a) * r, k === 1 ? '#4a8ac8' : '#e8dcc0', 'metal');
      cx(g, 0.01, 0.01, r, Math.cos(a) * r * 0.5, y, Math.sin(a) * r * 0.5, c, 'metal').rotation.y = -a + Math.PI / 2;
    });
    cx(g, 0.14, 0.06, 0.14, 0.34, 0.1, 0.3, '#c8a040', 'metal');
  },
  poleiro: (g, _s) => {
    cx(g, 0.5, 0.05, 0.5, 0, 0, 0.0, '#5a3418', 'madeira');
    cx(g, 0.07, 1.0, 0.07, 0, 0.05, 0, '#6a4424', 'madeira');
    cx(g, 0.7, 0.05, 0.05, 0, 1.0, 0, '#7a5a34', 'madeira');
    for (const x of [-0.34, 0.34]) cx(g, 0.04, 0.12, 0.04, x, 0.98, 0, '#6a4424', 'madeira');
    // papagaio no galho
    cx(g, 0.14, 0.22, 0.12, -0.1, 1.05, 0, '#3a8a5a', 'pano');
    cx(g, 0.12, 0.12, 0.12, -0.1, 1.27, 0.02, '#c83a2a', 'pano');
    cx(g, 0.05, 0.06, 0.06, -0.1, 1.28, 0.1, '#e8c860');
    cx(g, 0.06, 0.2, 0.04, -0.1, 0.85, -0.06, '#c83a2a', 'pano');
    cx(g, 0.1, 0.1, 0.04, -0.2, 1.1, 0.0, '#2a6a8a', 'pano');
    // comedouro
    ci(g, 0.07, 0.05, 0.05, 0.3, 0.05, 0.1, '#6a4424', 'madeira', 8);
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.02, 0.02, 0.28 + k * 0.02, 0.1, 0.1, '#e8c860');
    cx(g, 0.14, 0.012, 0.1, -0.2, 0.05, -0.1, '#e8e4d8');
  },
  'pomba-pedestal': (g) => {
    cx(g, 0.5, 0.1, 0.5, 0, 0, 0, '#d8d0bc', 'pedra');
    cx(g, 0.34, 0.5, 0.34, 0, 0.1, 0, '#e4e0d8', 'pedra');
    cx(g, 0.44, 0.06, 0.44, 0, 0.6, 0, '#ece4d2', 'pedra');
    // pomba de pedra
    cx(g, 0.18, 0.14, 0.28, 0, 0.66, 0, '#f4f0e8', 'pano');
    cx(g, 0.1, 0.1, 0.1, 0, 0.78, 0.12, '#f4f0e8', 'pano');
    cx(g, 0.03, 0.03, 0.05, 0, 0.82, 0.19, '#e8a040');
    cx(g, 0.04, 0.12, 0.2, -0.11, 0.68, -0.02, '#e4e0d8', 'pano');
    cx(g, 0.04, 0.12, 0.2, 0.11, 0.68, -0.02, '#e4e0d8', 'pano');
    cx(g, 0.1, 0.03, 0.12, 0, 0.7, -0.2, '#ece4d2', 'pano');
    cx(g, 0.02, 0.02, 0.02, -0.03, 0.82, 0.16, '#1a1410');
    cx(g, 0.02, 0.02, 0.02, 0.03, 0.82, 0.16, '#1a1410');
  },
  'porta-arco-forja': (g, s) => {
    // arco de pedra grande com a boca escura da forja dentro, brasas no fundo
    cx(g, 0.22, 1.7, 0.4, -0.38, 0, -0.2, '#3a2a20', 'pedra');
    cx(g, 0.22, 1.7, 0.4, 0.38, 0, -0.2, '#3a2a20', 'pedra');
    cx(g, 0.54, 0.4, 0.4, 0, 1.7, -0.2, '#3a2a20', 'pedra');
    cx(g, 0.98, 0.14, 0.44, 0, 2.1, -0.2, '#4a3a30', 'pedra');
    cx(g, 0.56, 1.7, 0.08, 0, 0, -0.38, '#0e0a08');
    cx(g, 0.56, 0.1, 0.24, 0, 0, -0.26, '#1a2030', 'pedra');
    brilho(g, 0.4, 0.04, 0.16, 0, 0.1, -0.26, '#d8501a');
    brilho(g, 0.22, 0.04, 0.1, -0.05, 0.14, -0.26, '#f08a2a');
    brilho(g, 0.1, 0.03, 0.06, 0.1, 0.17, -0.26, '#ffd060');
    for (let k = 0; k < 4; k++) cx(g, 0.1, 0.1, 0.1, -0.4 + s() * 0.8, 1.8 + s() * 0.1, -0.0, '#4a3a30', 'pedra');
    cx(g, 0.3, 0.04, 0.04, 0.3, 0.7, 0.0, '#4a4a52', 'metal');
  },
  'porta-cofre': (g) => {
    // porta de cofre: moldura de ferro, disco dourado e roda de abrir
    cx(g, 0.96, 2.0, 0.2, 0, 0, -0.3, '#5a4a1a', 'metal');
    cx(g, 0.78, 1.82, 0.06, 0, 0.1, -0.18, '#8a6a1a', 'metal');
    const p = new THREE.Group();
    ci(p, 0.3, 0.3, 0.06, 0, 0, 0, '#d8a830', 'metal', 16);
    ci(p, 0.12, 0.12, 0.08, 0, 0.0, 0, '#8a6a1a', 'metal', 10);
    p.rotation.x = Math.PI / 2;
    p.position.set(0, 1.1, -0.1);
    g.add(p);
    anel(g, 8, 0.2, 0, 1.1, -0.0, '#d8a830', 0.04);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      cx(g, 0.06, 0.012, 0.012, 0, 1.1, 0.03, '#8a6a1a', 'metal').rotation.z = a;
    }
    for (const y of [0.3, 0.9, 1.7]) for (const x of [-0.38, 0.38]) cx(g, 0.05, 0.05, 0.05, x, y, -0.18, '#d8a830', 'metal');
    cx(g, 0.1, 0.08, 0.04, 0.3, 0.9, -0.14, '#d8a830', 'metal');
  },
  'portas-jano': (g) => {
    // duas folhas de porta, moldura e puxadores dourados, ornamento de duas faces
    cx(g, 0.1, 2.1, 0.2, -0.45, 0, -0.3, '#5a4a34', 'madeira');
    cx(g, 0.1, 2.1, 0.2, 0.45, 0, -0.3, '#5a4a34', 'madeira');
    cx(g, 1.0, 0.16, 0.22, 0, 2.1, -0.3, '#4a3a20', 'madeira');
    for (const x of [-0.2, 0.2]) {
      cx(g, 0.38, 1.9, 0.07, x, 0.0, -0.3, '#4a3a20', 'madeira');
      cx(g, 0.28, 0.7, 0.02, x, 0.12, -0.255, '#5a4a34', 'madeira');
      cx(g, 0.28, 0.7, 0.02, x, 1.0, -0.255, '#5a4a34', 'madeira');
      cx(g, 0.05, 0.14, 0.05, x + (x < 0 ? 0.1 : -0.1), 0.9, -0.24, '#a8803a', 'metal');
    }
    // cabeça de Jano acima: duas faces
    cx(g, 0.26, 0.22, 0.1, 0, 2.28, -0.3, '#e8c060', 'metal');
    cx(g, 0.08, 0.08, 0.04, -0.06, 2.34, -0.24, '#4a3a20');
    cx(g, 0.08, 0.08, 0.04, 0.06, 2.34, -0.24, '#4a3a20');
  },
  'pote-mirra': (g, _s) => {
    ci(g, 0.17, 0.2, 0.34, 0, 0, 0, '#e8dcc0', 'liso', 12);
    ci(g, 0.12, 0.17, 0.08, 0, 0.34, 0, '#d8ccb0', 'liso', 12);
    ci(g, 0.14, 0.14, 0.03, 0, 0.42, 0, '#c8b890', 'liso', 12);
    ci(g, 0.04, 0.05, 0.05, 0, 0.45, 0, '#c8a040', 'metal', 8);
    cx(g, 0.34, 0.03, 0.03, 0, 0.2, 0.19, '#c8a040', 'metal');
    // fumaça perfumada subindo em fiapos
    for (let k = 0; k < 4; k++) cx(g, 0.04, 0.1, 0.04, Math.sin(k * 1.7) * 0.05, 0.52 + k * 0.1, Math.cos(k * 1.2) * 0.04, '#f0f0fa', 'liso');
    ci(g, 0.08, 0.1, 0.04, 0.3, 0.0, 0.2, '#b8643a', 'liso', 8);
    cx(g, 0.08, 0.04, 0.06, -0.3, 0.0, 0.22, '#c8a040', 'palha');
  },
  'potes-tinta': (g, s) => {
    cx(g, 0.9, 0.05, 0.3, 0, 1.0, naParede + 0.13, '#6a4424', 'madeira');
    const cores = ['#3a6aa8', '#3a8a5a', '#c8442a', '#e8c860', '#1a1a2a'];
    for (let k = 0; k < 5; k++) {
      const x = -0.36 + k * 0.18;
      ci(g, 0.06, 0.07, 0.09 + s() * 0.03, x, 1.05, naParede + 0.14, '#8a6a4a', 'liso', 8);
      ci(g, 0.045, 0.045, 0.01, x, 1.14 + s() * 0.03, naParede + 0.14, cores[k]!, 'liso', 8);
      cx(g, 0.012, 0.1, 0.012, x + 0.06, 1.1, naParede + 0.14, '#e8e4d8');
    }
    cx(g, 0.04, 0.3, 0.04, -0.46, 0.85, naParede + 0.04, '#5a3a1e', 'madeira');
    cx(g, 0.04, 0.3, 0.04, 0.46, 0.85, naParede + 0.04, '#5a3a1e', 'madeira');
  },
};
