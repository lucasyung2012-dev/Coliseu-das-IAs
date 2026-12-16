import * as THREE from 'three';
import { BARRO, BRONZE, CREME, FERRO, LIVROS, MAD, MAD_CL, MAD_ESC, Modelo, PEDRA, anfora, brilho, ci, ciDeitado, cx, estante, fogo, naParede, pernas, vasoComPlanta } from './pecas';

/** Lote 2: estantes, estatuas, fornos, lamparinas, jarros, mapas e afins. */

const SOMBRA = '#3a3a3e';

// ------------------------------------------------------------------ ajudantes locais
/** Estante com variacao: cor da madeira e enfeite extra. */
const estanteCom = (coisas: 'livros' | 'vasos' | 'frascos' | 'rolos', cor: string, extra?: (g: THREE.Group, s: () => number) => void): Modelo => (g, s) => {
  estante(coisas, cor)(g, s);
  extra?.(g, s);
};

/** Estatua sobre pedestal: corpo, cabeca e braco. */
const estatua = (cor: string, pose: 'braco' | 'maos' | 'dupla' | 'jano' | 'ninfa' | 'guardiao'): Modelo => (g) => {
  cx(g, 0.62, 0.1, 0.62, 0, 0, 0, '#8a8478', 'pedra');
  cx(g, 0.5, 0.3, 0.5, 0, 0.1, 0, PEDRA, 'pedra');
  cx(g, 0.56, 0.05, 0.56, 0, 0.4, 0, '#c8c0b0', 'pedra');
  const y = 0.45;
  if (pose === 'dupla') {
    for (const x of [-0.14, 0.14]) {
      ci(g, 0.07, 0.09, 0.5, x, y, 0, cor, 'pedra', 8);
      cx(g, 0.12, 0.14, 0.12, x, y + 0.5, 0, cor, 'pedra');
      cx(g, 0.04, 0.3, 0.05, x + (x < 0 ? -0.1 : 0.1), y + 0.2, 0, cor, 'pedra');
    }
    return;
  }
  ci(g, 0.14, 0.18, 0.62, 0, y, 0, cor, 'pedra', 8);
  cx(g, 0.28, 0.1, 0.18, 0, y + 0.52, 0, cor, 'pedra');
  if (pose === 'jano') {
    cx(g, 0.18, 0.2, 0.16, 0, y + 0.62, 0, cor, 'pedra');
    cx(g, 0.06, 0.04, 0.03, -0.04, y + 0.74, 0.085, SOMBRA);
    cx(g, 0.06, 0.04, 0.03, 0.04, y + 0.74, -0.085, SOMBRA);
  } else {
    cx(g, 0.17, 0.2, 0.17, 0, y + 0.62, 0, cor, 'pedra');
    cx(g, 0.2, 0.05, 0.2, 0, y + 0.8, 0, '#6a8a4a', 'pano');
  }
  if (pose === 'braco') {
    cx(g, 0.07, 0.4, 0.07, 0.22, y + 0.3, 0.05, cor, 'pedra');
    cx(g, 0.04, 0.5, 0.04, 0.28, y, 0.1, BRONZE, 'metal');
  } else if (pose === 'maos') {
    cx(g, 0.07, 0.3, 0.07, -0.2, y + 0.3, 0.1, cor, 'pedra');
    cx(g, 0.07, 0.3, 0.07, 0.2, y + 0.3, 0.1, cor, 'pedra');
    cx(g, 0.1, 0.08, 0.08, -0.2, y + 0.58, 0.14, cor, 'pedra');
    cx(g, 0.1, 0.08, 0.08, 0.2, y + 0.58, 0.14, cor, 'pedra');
  } else if (pose === 'ninfa') {
    ci(g, 0.1, 0.07, 0.16, 0.2, y + 0.2, 0.1, '#6a9ab0', 'liso', 8);
    cx(g, 0.07, 0.3, 0.07, 0.17, y + 0.3, 0.05, cor, 'pedra');
    brilho(g, 0.05, 0.25, 0.04, 0.2, y - 0.05, 0.1, '#7ab8e8');
  } else if (pose === 'guardiao') {
    cx(g, 0.03, 0.8, 0.03, -0.24, y, 0.12, BRONZE, 'metal');
    cx(g, 0.2, 0.3, 0.04, 0.2, y + 0.2, 0.12, '#8a6a3a', 'metal');
    cx(g, 0.22, 0.06, 0.2, 0, y + 0.8, 0, FERRO, 'metal');
  }
};

/** Lamparina de barro: base, bico e chama. */
const lamparina = (cor: string, chama = '#ffb840', alto = 0.3, y0 = 0): Modelo => (g) => {
  ci(g, 0.12, 0.14, 0.06, 0, y0, 0, cor);
  ci(g, 0.14, 0.14, 0.08, 0, y0 + 0.06, 0, cor, 'liso', 12);
  ci(g, 0.08, 0.14, 0.04, 0, y0 + 0.14, 0, cor);
  cx(g, 0.1, 0.05, 0.1, 0.16, y0 + 0.12, 0, cor);
  brilho(g, 0.05, 0.1, 0.05, 0.19, y0 + 0.16, 0, chama);
  brilho(g, 0.03, 0.05, 0.03, 0.19, y0 + 0.24, 0, '#fff0a0');
  void alto;
};

/** Lanterna de luz: aro, vidro e chama. */
const lanterna = (cor: string, chama = '#ffc850', alta = 0.4, alca = true): Modelo => (g) => {
  cx(g, 0.22, 0.04, 0.22, 0, 0, 0, cor, 'metal');
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.03, alta, 0.03, sx * 0.1, 0.04, sz * 0.1, cor, 'metal');
  brilho(g, 0.15, alta * 0.8, 0.15, 0, 0.06, 0, chama);
  brilho(g, 0.07, alta * 0.4, 0.07, 0, 0.1, 0, '#fff0b0');
  cx(g, 0.26, 0.05, 0.26, 0, 0.04 + alta, 0, cor, 'metal');
  ci(g, 0.05, 0.12, 0.08, 0, 0.09 + alta, 0, cor, 'metal');
  if (alca) cx(g, 0.2, 0.03, 0.03, 0, 0.19 + alta, 0, cor, 'metal');
};

/** Lanterna sobre um pe de madeira (para pegar no chao do tile). */
const lanternaChao = (cor: string, chama: string, alta = 0.4): Modelo => (g, s) => {
  ci(g, 0.04, 0.07, 0.5, 0, 0, 0, MAD_ESC, 'madeira', 8);
  ci(g, 0.14, 0.16, 0.05, 0, 0, 0, MAD_ESC);
  const p = new THREE.Group();
  p.position.set(0, 0.5, 0);
  g.add(p);
  lanterna(cor, chama, alta)(p, s);
};

/** Jarros em fileira/grupo: cores e formatos sortidos. */
const jarros = (cores: string[], n: number, cheio = false, brilha?: string): Modelo => (g, s) => {
  cx(g, 0.9, 0.06, 0.5, 0, 0.0, 0, MAD, 'madeira');
  for (let k = 0; k < n; k++) {
    const cor = cores[k % cores.length]!;
    const x = -0.3 + (k % 3) * 0.3;
    const z = n > 3 ? (k < 3 ? -0.12 : 0.14) : 0;
    const h = 0.34 + s() * 0.14;
    anfora(g, x, z, h, cor);
    if (cheio) brilho(g, 0.1, 0.03, 0.1, x, 0.06 + h * 0.8, z, brilha ?? '#e8d890');
  }
  if (brilha) brilho(g, 0.08, 0.03, 0.08, 0.3, 0.07, 0.15, brilha);
};

/** Frascos pequenos de vidro colorido. */
const frascos = (cores: string[], fila = 3): Modelo => (g, s) => {
  cx(g, 0.9, 0.05, 0.5, 0, 0.1, 0, MAD_CL, 'madeira');
  pernas(g, 0.86, 0.46, 0.1, MAD_ESC, 0.05);
  for (let f = 0; f < fila; f++)
    for (let k = 0; k < 5; k++) {
      const x = -0.36 + k * 0.18;
      const z = -0.12 + f * 0.17;
      const c = cores[Math.floor(s() * cores.length)]!;
      const h = 0.1 + s() * 0.1;
      ci(g, 0.05, 0.06, h, x, 0.15, z, c, 'liso', 8);
      ci(g, 0.02, 0.02, 0.05, x, 0.15 + h, z, '#c8a068');
      brilho(g, 0.04, h * 0.5, 0.01, x, 0.17, z + 0.055, '#ffffff');
    }
};

/** Forno/forja: base de pedra, boca e fogo. */
const forno = (cor: string, brasa: string, alto: number, cupula: boolean, chamine = true): Modelo => (g, s) => {
  cx(g, 0.94, alto * 0.55, 0.8, 0, 0, -0.1, cor, 'pedra');
  cx(g, 0.98, 0.06, 0.84, 0, alto * 0.55, -0.1, '#8a8478', 'pedra');
  if (cupula) {
    ci(g, 0.34, 0.42, alto * 0.35, 0, alto * 0.6, -0.1, cor, 'pedra', 14);
    ci(g, 0.2, 0.34, alto * 0.15, 0, alto * 0.6 + alto * 0.33, -0.1, cor, 'pedra', 14);
  } else {
    cx(g, 0.86, alto * 0.4, 0.7, 0, alto * 0.6, -0.1, cor, 'pedra');
  }
  if (chamine) {
    cx(g, 0.2, 0.5, 0.2, 0, alto * 0.95, -0.2, '#7a7468', 'pedra');
    cx(g, 0.26, 0.05, 0.26, 0, alto * 0.95 + 0.5, -0.2, '#6a645a', 'pedra');
  }
  // boca escura com brasa
  cx(g, 0.5, 0.3, 0.05, 0, 0.08, 0.31, '#1a1410');
  brilho(g, 0.42, 0.16, 0.04, 0, 0.09, 0.33, brasa);
  brilho(g, 0.24, 0.12, 0.04, 0.02, 0.2, 0.33, '#ffb840');
  brilho(g, 0.1, 0.06, 0.04, -0.06, 0.28, 0.33, '#fff0a0');
  // arco de tijolos
  cx(g, 0.58, 0.06, 0.06, 0, 0.38, 0.31, '#5a4a3a', 'pedra');
  for (const x of [-0.3, 0.3]) cx(g, 0.06, 0.34, 0.06, x, 0.06, 0.31, '#5a4a3a', 'pedra');
  void s;
};

/** Gaiola: base, barras e ocupantes. */
const gaiola = (larg: number, alta: number, bicho: 'galinha' | 'pombo' | 'grande'): Modelo => (g, s) => {
  cx(g, larg, 0.06, 0.62, 0, 0, 0, MAD, 'madeira');
  cx(g, larg + 0.04, 0.05, 0.66, 0, alta, 0, MAD_ESC, 'madeira');
  const n = Math.round(larg / 0.1);
  for (let k = 0; k <= n; k++) {
    const x = -larg / 2 + (k * larg) / n;
    cx(g, 0.025, alta, 0.025, x, 0.06, 0.29, FERRO, 'metal');
    cx(g, 0.025, alta, 0.025, x, 0.06, -0.29, FERRO, 'metal');
  }
  for (const x of [-larg / 2, larg / 2]) for (let k = 0; k < 4; k++) cx(g, 0.025, alta, 0.025, x, 0.06, -0.29 + k * 0.19, FERRO, 'metal');
  cx(g, larg, 0.02, 0.02, 0, alta * 0.55, 0.29, FERRO, 'metal');
  const cores = bicho === 'galinha' ? ['#f0e8d8', '#c8782a', '#8a4a22'] : bicho === 'pombo' ? ['#b8b8c0', '#e8e8ee', '#8a8a98'] : ['#d8d0c0', '#9a7a52', '#4a4a52'];
  const m = bicho === 'grande' ? 5 : 3;
  for (let k = 0; k < m; k++) {
    const x = (s() - 0.5) * (larg - 0.2);
    const z = (s() - 0.5) * 0.4;
    const c = cores[k % cores.length]!;
    cx(g, 0.14, 0.12, 0.2, x, 0.07, z, c, 'pano');
    cx(g, 0.09, 0.1, 0.09, x, 0.18, z + 0.1, c, 'pano');
    cx(g, 0.04, 0.03, 0.05, x, 0.2, z + 0.17, '#e8a838');
    if (bicho === 'galinha') cx(g, 0.03, 0.04, 0.04, x, 0.27, z + 0.1, '#c82a2a');
  }
  if (bicho === 'galinha') cx(g, 0.1, 0.02, 0.1, -larg / 2 + 0.12, 0.06, 0.1, '#d8c070', 'palha');
};

/** Mesa baixa com coisas por cima (altura 0.5). */
const baixa = (larg: number, alto: number, enfeite: (g: THREE.Group, s: () => number, y: number) => void, cor = MAD): Modelo => (g, s) => {
  pernas(g, larg - 0.06, 0.6, alto, MAD_ESC, 0.07);
  cx(g, larg, 0.06, 0.7, 0, alto, 0, cor, 'madeira');
  enfeite(g, s, alto + 0.06);
};

/** Maca: estrutura, lona e varas. */
const maca = (lona: string, comPe: boolean, alto: number): Modelo => (g) => {
  for (const x of [-0.34, 0.34]) ciDeitado(g, 0.03, 1.0, x, alto, 0, MAD_CL, 'madeira').rotation.x = Math.PI / 2;
  cx(g, 0.62, 0.04, 0.84, 0, alto + 0.02, 0, lona, 'pano');
  cx(g, 0.3, 0.07, 0.18, 0, alto + 0.06, -0.3, '#f0e8d8', 'pano');
  if (comPe) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.05, alto, 0.05, sx * 0.34, 0, sz * 0.36, MAD_ESC, 'madeira');
    cx(g, 0.68, 0.03, 0.04, 0, alto * 0.4, 0.36, MAD_ESC, 'madeira');
    cx(g, 0.68, 0.03, 0.04, 0, alto * 0.4, -0.36, MAD_ESC, 'madeira');
  }
};

/** Pilha de livros (no chao). */
const pilhaLivros = (n: number, queimado: boolean): Modelo => (g, s) => {
  let y = 0;
  for (let k = 0; k < n; k++) {
    const w = 0.34 + s() * 0.2;
    const d = 0.26 + s() * 0.1;
    const h = 0.05 + s() * 0.05;
    const cor = queimado ? ['#2a2420', '#3a2e28', '#1e1a18'][k % 3]! : LIVROS[Math.floor(s() * LIVROS.length)]!;
    const gr = new THREE.Group();
    cx(gr, w, h, d, 0, 0, 0, cor, 'pano');
    cx(gr, w - 0.02, h * 0.6, 0.02, 0, h * 0.2, d / 2, CREME, 'pano');
    gr.position.set((s() - 0.5) * 0.12 - 0.15, y, (s() - 0.5) * 0.1);
    gr.rotation.y = (s() - 0.5) * 0.5;
    g.add(gr);
    y += h;
  }
  const y2 = 0;
  for (let k = 0; k < 3; k++) {
    const cor = queimado ? '#2a2420' : LIVROS[Math.floor(s() * LIVROS.length)]!;
    cx(g, 0.28, 0.06, 0.2, 0.2 + (s() - 0.5) * 0.1, y2 + k * 0.06, 0.2 + (s() - 0.5) * 0.1, cor, 'pano');
  }
  if (queimado) for (let k = 0; k < 4; k++) cx(g, 0.1, 0.01, 0.08, (s() - 0.5) * 0.8, 0, (s() - 0.5) * 0.8, '#1a1614');
};

/** Lousa na parede com giz. */
const lousa = (cor: string, linhas: string, giz = '#f0f0e8'): Modelo => (g, s) => {
  cx(g, 0.96, 0.7, 0.05, 0, 1.0, naParede, MAD_ESC, 'madeira');
  cx(g, 0.86, 0.6, 0.03, 0, 1.05, naParede + 0.03, cor);
  cx(g, 0.9, 0.04, 0.06, 0, 0.98, naParede + 0.04, MAD_CL, 'madeira');
  for (let k = 0; k < 4; k++) {
    const w = 0.3 + s() * 0.4;
    cx(g, w, 0.025, 0.01, -0.4 + w / 2 + 0.05, 1.5 - k * 0.1 - 0.12, naParede + 0.055, k === 0 ? linhas : giz);
  }
  cx(g, 0.05, 0.03, 0.04, 0.3, 1.0, naParede + 0.08, giz);
};

/** Luneta: tubo em tripe. */
const luneta = (cor: string, alta: number): Modelo => (g) => {
  for (const a of [0, 2.1, 4.2]) {
    const gr = new THREE.Group();
    cx(gr, 0.04, alta * 0.8, 0.04, 0, 0, 0.14, MAD_ESC, 'madeira').rotation.x = 0.0;
    gr.rotation.y = a;
    gr.position.y = 0;
    g.add(gr);
  }
  cx(g, 0.2, 0.04, 0.2, 0, alta * 0.78, 0, MAD_ESC, 'madeira');
  const t = new THREE.Group();
  ci(t, 0.05, 0.07, 0.6, 0, -0.3, 0, cor, 'metal', 10);
  ci(t, 0.07, 0.07, 0.08, 0, 0.3, 0, BRONZE, 'metal', 10);
  ci(t, 0.035, 0.035, 0.12, 0, -0.42, 0, BRONZE, 'metal', 10);
  t.rotation.x = -Math.PI / 2.6;
  t.position.set(0, alta * 0.9, 0.05);
  g.add(t);
  brilho(g, 0.04, 0.04, 0.02, 0, alta * 0.95, 0.43, '#a8d8f8');
};

/**
 * (16/12/2026, lunetas.ts) A LUNETA DOS MIRANTES: o pé de pedra com o degrau, a forquilha de bronze e o tubo comprido
 * apontado para longe e um pouco para cima (a ocular do lado de quem chega, a lente lá na frente).
 */
const lunetaDoMirante: Modelo = (g) => {
  ci(g, 0.27, 0.31, 0.12, 0, 0, 0, PEDRA, 'pedra', 8);
  ci(g, 0.15, 0.19, 0.68, 0, 0.12, 0, PEDRA, 'pedra', 8);
  ci(g, 0.2, 0.2, 0.06, 0, 0.8, 0, BRONZE, 'metal', 10);
  cx(g, 0.05, 0.3, 0.05, -0.11, 0.84, 0, BRONZE, 'metal');
  cx(g, 0.05, 0.3, 0.05, 0.11, 0.84, 0, BRONZE, 'metal');
  const t = new THREE.Group();
  ci(t, 0.07, 0.09, 0.8, 0, -0.42, 0, BRONZE, 'metal', 12);
  ci(t, 0.1, 0.1, 0.1, 0, 0.28, 0, '#8a6424', 'metal', 12);
  ci(t, 0.09, 0.09, 0.05, 0, -0.06, 0, '#8a6424', 'metal', 12);
  ci(t, 0.04, 0.04, 0.12, 0, -0.52, 0, '#3a3028', 'metal', 8);
  t.rotation.x = -Math.PI / 2 + 0.35;
  t.position.set(0, 1.1, 0);
  g.add(t);
};

/** Lingotes empilhados. */
const lingotes = (cor: string): Modelo => (g, s) => {
  cx(g, 0.9, 0.06, 0.6, 0, 0, 0, MAD_ESC, 'madeira');
  for (let c = 0; c < 3; c++)
    for (let k = 0; k < 3 - c; k++) {
      const x = -0.3 + k * 0.3 + c * 0.15;
      for (const z of [-0.14, 0.14]) {
        const m = cx(g, 0.26, 0.1, 0.2, x, 0.06 + c * 0.1, z, cor, 'metal');
        m.rotation.y = (s() - 0.5) * 0.1;
        cx(g, 0.2, 0.02, 0.14, x, 0.16 + c * 0.1, z, '#f0d880', 'metal');
      }
    }
};

/** Cabide de parede com ganchos. */
const ganchos = (cor: string, penduricalho: (g: THREE.Group, x: number, s: () => number) => void, n = 4): Modelo => (g, s) => {
  cx(g, 0.9, 0.1, 0.05, 0, 1.4, naParede, MAD, 'madeira');
  for (let k = 0; k < n; k++) {
    const x = -0.33 + (k * 0.66) / (n - 1);
    cx(g, 0.03, 0.03, 0.1, x, 1.43, naParede + 0.07, cor, 'metal');
    penduricalho(g, x, s);
  }
};

/** Mapa na parede: pergaminho com marcas e varas. */
const mapa = (fundo: string, marca: string, extra?: (g: THREE.Group, s: () => number) => void): Modelo => (g, s) => {
  ciDeitado(g, 0.03, 0.98, 0, 1.78, naParede + 0.01, MAD_ESC, 'madeira');
  ciDeitado(g, 0.03, 0.98, 0, 1.02, naParede + 0.01, MAD_ESC, 'madeira');
  cx(g, 0.88, 0.72, 0.02, 0, 1.06, naParede + 0.01, fundo, 'pano');
  for (let k = 0; k < 7; k++) {
    const gr = new THREE.Group();
    cx(gr, 0.1 + s() * 0.2, 0.03, 0.01, 0, 0, 0, marca);
    gr.position.set((s() - 0.5) * 0.6, 1.2 + s() * 0.5, naParede + 0.035);
    gr.rotation.z = (s() - 0.5) * 1.2;
    g.add(gr);
  }
  extra?.(g, s);
};

/** Gado de lenha/feno: pilhas. */
const pilha = (cor: string, t: 'palha' | 'madeira', alto: number, tora: boolean): Modelo => (g, s) => {
  if (tora) {
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4 - r; k++) {
        const x = -0.3 + k * 0.2 + r * 0.1;
        const gr = ciDeitado(g, 0.09, 0.8, 0, r * 0.15, 0, r % 2 ? MAD : MAD_CL, t);
        gr.rotation.y = Math.PI / 2;
        gr.position.set(0, 0.09 + r * 0.15, x);
        cx(g, 0.02, 0.02, 0.02, 0, 0, 0, cor);
      }
    return;
  }
  cx(g, 0.9, alto, 0.8, 0, 0, 0, cor, t);
  for (let k = 0; k < 10; k++) cx(g, 0.03, 0.14, 0.03, (s() - 0.5) * 0.9, alto - 0.04, (s() - 0.5) * 0.8, '#e0c470', 'palha');
  for (const y of [alto * 0.3, alto * 0.7]) cx(g, 0.92, 0.03, 0.82, 0, y, 0, '#8a6a30', 'palha');
};

// ------------------------------------------------------------------ os modelos
export const MODELOS_LOTE_2: Record<string, Modelo> = {
  // ---- estantes
  'estante-cadernos': estanteCom('livros', MAD, (g) => {
    for (const x of [-0.25, 0.1]) cx(g, 0.16, 0.03, 0.22, x, 1.32, -0.2, '#e8dcc0', 'pano');
  }),
  'estante-cassius': estanteCom('rolos', MAD_ESC, (g) => {
    cx(g, 0.14, 0.04, 0.14, 0.3, 0.95, -0.22, BRONZE, 'metal');
    brilho(g, 0.04, 0.06, 0.04, 0.3, 0.99, -0.22, '#ffc850');
  }),
  'estante-contas': estanteCom('vasos', MAD, (g, s) => {
    for (let k = 0; k < 6; k++) cx(g, 0.05, 0.05, 0.05, -0.3 + k * 0.12, 0.54, -0.1, ['#c82a2a', '#3a6a9a', '#e8c840'][k % 3]!);
    void s;
  }),
  'estante-escada': (g, s) => {
    estante('livros')(g, s);
    // escada de mao encostada
    for (const x of [0.36, 0.5]) cx(g, 0.04, 1.5, 0.04, x, 0, 0.0, MAD_CL, 'madeira').rotation.x = 0.0;
    for (let k = 0; k < 6; k++) cx(g, 0.16, 0.03, 0.04, 0.43, 0.2 + k * 0.24, 0.0, MAD_CL, 'madeira');
  },
  'estante-flautas': estanteCom('rolos', MAD_CL, (g, s) => {
    for (let k = 0; k < 5; k++) ciDeitado(g, 0.02, 0.28 + s() * 0.1, 0, 0.54 + (k % 3) * 0.45, -0.1 + k * 0.03, '#d8b060', 'madeira');
  }),
  'estante-lamparinas': estanteCom('vasos', MAD, (g) => {
    for (const [x, y] of [[-0.25, 0.54], [0.2, 0.99], [-0.1, 1.44]] as const) {
      ci(g, 0.06, 0.07, 0.05, x, y, -0.2, BARRO);
      brilho(g, 0.04, 0.07, 0.04, x, y + 0.05, -0.2, '#ffb840');
    }
  }),
  'estante-nova': estanteCom('livros', '#c89a5a', (g) => cx(g, 0.4, 0.04, 0.3, 0, 0.9, -0.26, CREME, 'pano')),
  // A ESTANTE QUEIMADA (10/12/2026, o Lucas: a ala queimada parecia uma biblioteca normal): carvão preto, sem
  // livro de cor nenhum; um lado comido pelo fogo, a prateleira do meio caída, só tocos pretos e cinza no pé
  'estante-queimada': (g, s) => {
    const z = -0.26;
    const CARVAO = '#1c1612';
    const TOCO = '#120e0c';
    cx(g, 0.9, 1.05, 0.04, 0, 0, z - 0.17, '#140f0c', 'madeira');
    cx(g, 0.42, 0.4, 0.04, -0.24, 1.05, z - 0.17, '#140f0c', 'madeira');
    cx(g, 0.07, 1.55, 0.38, -0.43, 0, z, CARVAO, 'madeira');
    cx(g, 0.07, 0.9 + s() * 0.15, 0.38, 0.43, 0, z, CARVAO, 'madeira');
    cx(g, 0.86, 0.05, 0.36, 0, 0.08, z, '#2a201a', 'madeira');
    cx(g, 0.72, 0.05, 0.34, 0.06, 0.32, z, '#2a201a', 'madeira').rotation.z = -0.38;
    cx(g, 0.36, 0.05, 0.36, -0.23, 0.98, z, '#2a201a', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.07, 0.08 + s() * 0.1, 0.2, -0.34 + k * 0.09, 0.13, z, k === 1 ? '#3a2a1e' : TOCO);
    cx(g, 0.09, 0.09, 0.18, -0.3, 1.03, z, TOCO);
    // a cinza no pé e uma brasa que ainda brilha
    cx(g, 0.84, 0.05, 0.34, 0, 0, z + 0.3, '#6e6862', 'pedra');
    cx(g, 0.4, 0.09, 0.2, -0.15 + s() * 0.2, 0, z + 0.32, '#8a847c', 'pedra');
    brilho(g, 0.05, 0.03, 0.05, 0.22, 0.06, z + 0.36, '#c8481a');
  },
  // a estante que o Aulo acabou de montar na ala queimada: madeira crua, ainda quase vazia (só uns livros
  // salvos embaixo), a prateleira de cima encostada esperando prego, o martelo e a serragem no chão
  'estante-obra': (g, s) => {
    const z = -0.26;
    const CRUA = '#d8b884';
    cx(g, 0.07, 1.85, 0.38, -0.43, 0, z, CRUA, 'madeira');
    cx(g, 0.07, 1.85, 0.38, 0.43, 0, z, CRUA, 'madeira');
    cx(g, 0.92, 0.06, 0.06, 0, 1.6, z - 0.16, CRUA, 'madeira');
    for (const y of [0.08, 0.53, 0.98]) cx(g, 0.86, 0.05, 0.36, 0, y, z, '#e4c898', 'madeira');
    for (let k = 0; k < 3; k++) cx(g, 0.07, 0.26 + s() * 0.06, 0.22, -0.34 + k * 0.08, 0.13, z, ['#6a3a2a', '#3a4a5a', '#5a4a2a'][k]!, 'pano');
    cx(g, 0.22, 0.05, 0.16, 0.2, 0.58, z, '#ece0c4', 'pano');
    cx(g, 0.05, 0.05, 0.22, -0.1, 1.03, z, '#5a5a62', 'metal');
    cx(g, 0.06, 0.05, 0.08, -0.1, 1.03, z + 0.12, '#8a5a32', 'madeira');
    cx(g, 0.84, 0.05, 0.08, 0.05, 0, z + 0.3, '#e4c898', 'madeira').rotation.z = 0.08;
    cx(g, 0.6, 0.03, 0.26, 0, 0, z + 0.36, '#e8d4a8');
  },
  // o monte de cinza no chão da ala queimada (o que o fogo deixou e ainda ninguém varreu)
  cinzas: (g, s) => {
    cx(g, 0.78, 0.07, 0.66, 0, 0, 0, '#5e5a56', 'pedra');
    cx(g, 0.56, 0.1, 0.48, (s() - 0.5) * 0.1, 0.07, 0, '#77726c', 'pedra');
    cx(g, 0.3, 0.09, 0.26, (s() - 0.5) * 0.12, 0.17, 0, '#8e8982', 'pedra');
    for (let k = 0; k < 4; k++) cx(g, 0.1, 0.05, 0.06, -0.3 + k * 0.2, 0.06, (s() - 0.5) * 0.5, k % 2 ? '#1a1410' : '#e0d8c4');
    brilho(g, 0.05, 0.03, 0.05, 0.12, 0.2, 0.05, '#d0581c');
  },
  // a viga do teto que caiu no incêndio: carvão rachado, apoiada num toco, com a ponta ainda em brasa
  'viga-queimada': (g, s) => {
    cx(g, 0.24, 0.22, 0.24, -0.26, 0, 0.05, '#2a201a', 'madeira');
    const v = cx(g, 0.96, 0.16, 0.2, 0, 0.04, -0.05, '#1c1612', 'madeira');
    v.rotation.z = 0.22;
    v.rotation.y = 0.35;
    for (let k = 0; k < 3; k++) cx(g, 0.04, 0.17, 0.21, -0.3 + k * 0.28, 0.1 + k * 0.06, -0.05, '#0e0a08');
    brilho(g, 0.06, 0.04, 0.06, 0.4, 0.15, 0.08, '#e0621e');
    cx(g, 0.7, 0.05, 0.5, 0.05 + (s() - 0.5) * 0.06, 0, 0.1, '#6e6862', 'pedra');
  },
  'estante-salvos': estanteCom('livros', MAD, (g) => {
    cx(g, 0.5, 0.05, 0.3, 0, 0.99, -0.2, '#d8b860', 'pano');
    cx(g, 0.04, 0.4, 0.04, 0.4, 0.99, -0.2, '#a83a2a');
  }),
  'estante-tabuinhas': estanteCom('rolos', MAD_CL, (g, s) => {
    for (let k = 0; k < 6; k++) cx(g, 0.1, 0.16 + s() * 0.05, 0.03, -0.35 + k * 0.13, 0.5, -0.1, '#c8a870', 'madeira');
  }),

  // ---- estatuas
  'estatua-apolo': estatua('#e0d8c8', 'braco'),
  'estatua-guardiao': estatua('#a8a090', 'guardiao'),
  'estatua-jano': estatua('#d0c8b8', 'jano'),
  'estatua-maos': estatua('#c8c0b0', 'maos'),
  'estatua-ninfa': estatua('#d8e0d8', 'ninfa'),
  'estatua-polux': estatua('#d8d0c0', 'dupla'),

  // ---- ferramentas e objetos pequenos
  estrigil: baixa(0.8, 0.45, (g, s, y) => {
    for (let k = 0; k < 4; k++) {
      cx(g, 0.04, 0.02, 0.26, -0.28 + k * 0.17, y, -0.05 + (s() - 0.5) * 0.1, BRONZE, 'metal');
      cx(g, 0.04, 0.02, 0.14, -0.28 + k * 0.17, y, 0.13, BRONZE, 'metal');
      cx(g, 0.1, 0.02, 0.04, -0.28 + k * 0.17, y, 0.2, '#e8c860', 'metal');
    }
    ci(g, 0.1, 0.12, 0.1, 0.3, y, 0.2, BARRO);
  }),
  'ex-voto-cura': (g, s) => {
    cx(g, 0.9, 0.05, 0.3, 0, 0.9, naParede + 0.12, MAD_CL, 'madeira');
    cx(g, 0.9, 0.05, 0.3, 0, 1.4, naParede + 0.12, MAD_CL, 'madeira');
    for (let k = 0; k < 5; k++) {
      cx(g, 0.1, 0.16, 0.05, -0.36 + k * 0.18, 0.95, naParede + 0.12, ['#e8d0b0', '#d8b080', '#c89870'][k % 3]!, 'pedra');
      cx(g, 0.1, 0.1 + s() * 0.1, 0.05, -0.36 + k * 0.18, 1.45, naParede + 0.12, '#c8b898', 'pedra');
    }
  },
  'facas-raspar': baixa(0.8, 0.5, (g) => {
    ci(g, 0.17, 0.17, 0.05, -0.15, 0.0, 0, PEDRA, 'pedra', 14);
    for (let k = 0; k < 3; k++) {
      cx(g, 0.03, 0.02, 0.26, 0.15 + k * 0.1, 0.56, 0.0, '#c8c8d0', 'metal');
      cx(g, 0.04, 0.03, 0.1, 0.15 + k * 0.1, 0.56, 0.2, MAD_ESC, 'madeira');
    }
  }),
  feno: pilha('#d8b858', 'palha', 0.5, false),
  'feno-mercado': (g, s) => {
    pilha('#c8a848', 'palha', 0.4, false)(g, s);
    cx(g, 0.5, 0.3, 0.4, 0.1, 0.4, 0.0, '#d8b858', 'palha');
    cx(g, 0.52, 0.03, 0.42, 0.1, 0.55, 0.0, '#8a6a30', 'palha');
  },
  'ganchos-toalha': ganchos(BRONZE, (g, x, s) => {
    cx(g, 0.14, 0.4 + s() * 0.1, 0.03, x, 0.95, naParede + 0.1, ['#f0e8d8', '#7ab0c8', '#e8d0a0', '#d88a8a'][Math.floor(s() * 4)]!, 'pano');
  }, 4),
  'ferraduras-parede': ganchos(FERRO, (g, x) => {
    const gr = new THREE.Group();
    cx(gr, 0.04, 0.16, 0.03, -0.06, 0, 0, FERRO, 'metal');
    cx(gr, 0.04, 0.16, 0.03, 0.06, 0, 0, FERRO, 'metal');
    cx(gr, 0.16, 0.04, 0.03, 0, 0.0, 0, FERRO, 'metal');
    gr.position.set(x, 1.2, naParede + 0.08);
    g.add(gr);
  }, 4),
  'ferramentas-aguadeiro': (g) => {
    cx(g, 0.9, 0.1, 0.05, 0, 1.4, naParede, MAD, 'madeira');
    cx(g, 0.04, 0.7, 0.04, -0.3, 0.75, naParede + 0.06, MAD_CL, 'madeira');
    ci(g, 0.12, 0.1, 0.14, 0, 0.9, naParede + 0.12, BARRO);
    cx(g, 0.04, 0.5, 0.04, 0.3, 0.9, naParede + 0.06, MAD_CL, 'madeira');
    cx(g, 0.2, 0.04, 0.04, 0.3, 0.9, naParede + 0.06, FERRO, 'metal');
    ci(g, 0.14, 0.12, 0.2, -0.3, 0.0, 0.1, '#8a5a30', 'madeira', 12);
    ci(g, 0.14, 0.12, 0.2, 0.3, 0.0, 0.1, '#8a5a30', 'madeira', 12);
    brilho(g, 0.2, 0.02, 0.2, -0.3, 0.19, 0.1, '#5a9ad8');
  },
  'ferramentas-encanador': (g, s) => {
    ganchos(FERRO, (gr, x) => {
      cx(gr, 0.04, 0.5, 0.03, x, 0.95, naParede + 0.09, MAD_CL, 'madeira');
      cx(gr, 0.14, 0.1, 0.04, x, 1.38, naParede + 0.09, FERRO, 'metal');
    })(g, s);
    for (let k = 0; k < 3; k++) ciDeitado(g, 0.07, 0.5, -0.1 + k * 0.1, k * 0.14, 0.1, '#8a8a94', 'metal');
    cx(g, 0.2, 0.2, 0.15, 0.3, 0.0, 0.2, '#6a4a2a', 'madeira');
  },
  'ferramentas-jardim': ganchos(FERRO, (g, x) => {
    cx(g, 0.04, 0.9, 0.03, x, 0.5, naParede + 0.09, MAD_CL, 'madeira');
    cx(g, 0.14, 0.12, 0.04, x, 0.42, naParede + 0.09, '#9a9aa2', 'metal');
  }, 4),
  'ferramentas-parede': ganchos(FERRO, (g, x, s) => {
    cx(g, 0.04, 0.4 + s() * 0.2, 0.03, x, 1.0, naParede + 0.09, MAD_CL, 'madeira');
    cx(g, 0.14, 0.08, 0.04, x, 0.96, naParede + 0.09, FERRO, 'metal');
  }, 5),
  figurinos: (g, s) => {
    cx(g, 0.9, 0.05, 0.5, 0, 0.0, 0, MAD, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.32 + k * 0.21;
      ci(g, 0.07, 0.09, 0.22, x, 0.05, (s() - 0.5) * 0.2, ['#c8482a', '#3a6a9a', '#e8c840', '#4a7a3a'][k]!, 'pano', 8);
      cx(g, 0.1, 0.1, 0.1, x, 0.27, 0, '#e8c8a0');
      cx(g, 0.11, 0.04, 0.11, x, 0.35, 0, MAD_ESC);
    }
  },
  fogareiro: (g) => {
    ci(g, 0.2, 0.14, 0.3, 0, 0.0, 0, FERRO, 'metal', 10);
    ci(g, 0.22, 0.22, 0.04, 0, 0.3, 0, '#3a3a42', 'metal', 10);
    brilho(g, 0.26, 0.05, 0.26, 0, 0.3, 0, '#e8601a');
    brilho(g, 0.12, 0.08, 0.12, 0.02, 0.34, 0, '#ffb840');
    for (const a of [0, 1.57, 3.14, 4.7]) cx(g, 0.03, 0.14, 0.03, Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.2, FERRO, 'metal');
    cx(g, 0.5, 0.02, 0.02, 0, 0.44, 0, FERRO, 'metal');
    ci(g, 0.1, 0.08, 0.1, 0, 0.44, 0, BARRO);
  },
  'fogo-sagrado': (g) => {
    cx(g, 0.7, 0.1, 0.7, 0, 0, 0, PEDRA, 'pedra');
    cx(g, 0.5, 0.3, 0.5, 0, 0.1, 0, '#d8d0c0', 'pedra');
    ci(g, 0.3, 0.24, 0.1, 0, 0.4, 0, BRONZE, 'metal', 12);
    brilho(g, 0.3, 0.06, 0.3, 0, 0.5, 0, '#e8601a');
    fogo(g, 0, 0.52, 0, 1.6);
    brilho(g, 0.08, 0.2, 0.08, 0, 0.8, 0, '#fff0a0');
  },
  forja: forno('#6a645a', '#e8501a', 0.9, false),
  'forja-grande': forno('#5a544a', '#f0601a', 1.2, false),
  'forma-sandalias': (g, s) => {
    cx(g, 0.9, 0.05, 0.5, 0, 0.0, 0, MAD, 'madeira');
    for (let k = 0; k < 4; k++) {
      cx(g, 0.1, 0.12, 0.28, -0.34 + k * 0.22, 0.05, (s() - 0.5) * 0.1, '#c89a5a', 'madeira');
      cx(g, 0.1, 0.04, 0.1, -0.34 + k * 0.22, 0.17, 0.08, '#a87a3a', 'madeira');
    }
  },
  'fornalha-bronze': forno('#7a5a40', '#f06a1a', 0.8, true),
  'forno-chumbo': forno('#6a6a72', '#e8601a', 0.8, true),
  'forno-fundicao': forno('#7a4a3a', '#ff7a1a', 1.0, true),
  'forno-pedra': forno('#8a8478', '#e8601a', 0.8, true, false),
  'forno-pequeno-barro': (g, s) => {
    forno('#b8683a', '#e8601a', 0.5, true, false)(g, s);
  },
  'forno-redondo': forno('#a8683a', '#e8601a', 0.9, true),
  'forno-redondo-fim': forno('#8a8070', '#903a1a', 0.9, true),

  // ---- frascos e jarros
  'frascos-cores': frascos(['#c82a2a', '#3a8ac8', '#4aa83a', '#e8c840', '#8a3ab0']),
  'frascos-remedio': frascos(['#5a9a5a', '#a8683a', '#d8d0a8', '#6a8aa8']),
  'jarra-agua-oleiro': (g) => {
    anfora(g, 0, 0, 0.7, '#a85a30');
    cx(g, 0.04, 0.18, 0.04, 0.2, 0.3, 0, '#a85a30');
    cx(g, 0.04, 0.04, 0.16, 0.15, 0.46, 0, '#a85a30');
    brilho(g, 0.1, 0.02, 0.1, 0, 0.7, 0, '#5a9ad8');
  },
  'jarra-gotas': (g) => {
    anfora(g, 0, -0.1, 0.8, '#b8683a');
    brilho(g, 0.04, 0.06, 0.04, 0, 0.5, 0.1, '#7ab8e8');
    ci(g, 0.2, 0.15, 0.12, 0, 0.0, 0.2, BARRO, 'liso', 12);
    brilho(g, 0.26, 0.02, 0.26, 0, 0.12, 0.2, '#5a9ad8');
  },
  'jarra-oleo': (g) => {
    anfora(g, 0, 0, 0.8, '#8a6a3a');
    cx(g, 0.06, 0.2, 0.04, 0.22, 0.4, 0, '#8a6a3a');
    cx(g, 0.1, 0.04, 0.1, 0, 0.78, 0, '#d8c050');
  },
  'jarras-amostra': jarros(['#b8683a', '#a85a30', '#c8784a'], 3, true),
  'jarras-flavia': jarros(['#d8c8a8', '#b8683a', '#e8d8b8', '#c89a6a'], 6),
  'jarro-sagrado': (g) => {
    cx(g, 0.5, 0.1, 0.5, 0, 0, 0, PEDRA, 'pedra');
    anfora(g, 0, 0, 0.8, BRONZE);
    cx(g, 0.24, 0.03, 0.24, 0, 0.1, 0, '#e8c860', 'metal');
    brilho(g, 0.12, 0.03, 0.12, 0, 0.84, 0, '#f0e0a0');
  },
  'jarros-agua-flor': (g, s) => {
    jarros(['#b8683a', '#c8784a'], 3, true, '#6aa8e0')(g, s);
    vasoComPlanta(g, 0.3, 0.1, 0.9, s);
    cx(g, 0.04, 0.1, 0.04, 0.3, 0.45, 0.1, '#e84a7a');
  },
  'jarros-fuligem': jarros(['#4a4440', '#5a5450', '#3a3430'], 6),
  'jarros-lagrimas': jarros(['#8ab8d8', '#a8c8e0', '#6a98c0'], 3, true, '#c8e8f8'),
  'jarros-oleo': jarros(['#8a6a3a', '#a8803e', '#6a4a22'], 6, true, '#d8c050'),
  'jarros-perfume': jarros(['#d8a8c8', '#a8c8d8', '#e8d8a8', '#c898d8'], 6),

  // ---- gaiolas e bichos
  'gaiola-galinhas': gaiola(0.86, 0.5, 'galinha'),
  'gaiola-grande': gaiola(0.96, 0.7, 'grande'),
  'gaiola-pombos': gaiola(0.7, 0.45, 'pombo'),
  'gato-taberna': (g) => {
    cx(g, 0.5, 0.2, 0.34, 0, 0.0, 0.05, '#d89a4a', 'pano');
    cx(g, 0.24, 0.2, 0.22, 0.0, 0.1, 0.24, '#d89a4a', 'pano');
    for (const x of [-0.08, 0.08]) cx(g, 0.06, 0.08, 0.04, x, 0.3, 0.22, '#d89a4a');
    cx(g, 0.04, 0.03, 0.02, -0.06, 0.2, 0.36, '#2a2a2a');
    cx(g, 0.04, 0.03, 0.02, 0.06, 0.2, 0.36, '#2a2a2a');
    cx(g, 0.07, 0.04, 0.3, 0.2, 0.05, -0.2, '#b87a32', 'pano').rotation.y = 0.5;
    for (let k = 0; k < 3; k++) cx(g, 0.5, 0.02, 0.04, 0, 0.1 + k * 0.05, 0.05 + k * 0.03, '#a8681e');
  },

  'gaveta-lacrada': (g) => {
    pernas(g, 0.84, 0.5, 0.1, MAD_ESC, 0.07);
    cx(g, 0.9, 0.7, 0.56, 0, 0.1, 0, MAD, 'madeira');
    cx(g, 0.94, 0.06, 0.6, 0, 0.8, 0, MAD_CL, 'madeira');
    for (const y of [0.16, 0.46]) {
      cx(g, 0.78, 0.24, 0.04, 0, y, 0.29, MAD_CL, 'madeira');
      cx(g, 0.1, 0.04, 0.04, 0, y + 0.1, 0.33, BRONZE, 'metal');
    }
    cx(g, 0.84, 0.03, 0.03, 0, 0.42, 0.33, FERRO, 'metal');
    cx(g, 0.1, 0.1, 0.03, 0, 0.38, 0.34, '#b82a2a');
    cx(g, 0.06, 0.06, 0.03, 0, 0.4, 0.36, '#d84a4a');
  },
  'globo-celeste': (g) => {
    cx(g, 0.5, 0.06, 0.5, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.5, 0.1, 0, 0.06, 0, MAD, 'madeira');
    ci(g, 0.3, 0.3, 0.02, 0, 0.56, 0, BRONZE, 'metal', 16);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: '#2a3a7a' }));
    e.position.set(0, 0.86, 0);
    g.add(e);
    for (let k = 0; k < 9; k++) brilho(g, 0.03, 0.03, 0.03, Math.sin(k * 2.1) * 0.22, 0.86 + Math.cos(k * 1.3) * 0.2, Math.cos(k * 2.1) * 0.22, '#f8f0a0');
    ci(g, 0.31, 0.31, 0.03, 0, 0.84, 0, BRONZE, 'metal', 16).rotation.z = 0.4;
  },
  'graxa-rodas': (g) => {
    ci(g, 0.2, 0.2, 0.3, -0.2, 0, 0.0, '#8a5a30', 'madeira', 12);
    ci(g, 0.2, 0.2, 0.04, -0.2, 0.3, 0, '#2a2420', 'liso', 12);
    ci(g, 0.14, 0.14, 0.14, 0.25, 0, 0.1, '#5a4a3a', 'madeira', 10);
    ci(g, 0.13, 0.13, 0.02, 0.25, 0.14, 0.1, '#2a2420', 'liso', 10);
    const r = new THREE.Group();
    ci(r, 0.3, 0.3, 0.06, 0, 0, 0, MAD, 'madeira', 14);
    ci(r, 0.07, 0.07, 0.1, 0, 0, 0, FERRO, 'metal', 8);
    r.rotation.x = Math.PI / 2;
    r.position.set(0, 0.3, -0.25);
    g.add(r);
    cx(g, 0.2, 0.03, 0.14, 0.0, 0.0, 0.3, '#4a3a28', 'madeira');
  },
  grelha: (g) => {
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.05, 0.4, 0.05, sx * 0.36, 0, sz * 0.26, FERRO, 'metal');
    cx(g, 0.8, 0.1, 0.56, 0, 0.3, 0, '#3a3a42', 'metal');
    brilho(g, 0.7, 0.03, 0.46, 0, 0.4, 0, '#d8501a');
    for (let k = 0; k < 8; k++) cx(g, 0.03, 0.02, 0.56, -0.34 + k * 0.1, 0.44, 0, '#5a5a62', 'metal');
    for (let k = 0; k < 3; k++) cx(g, 0.16, 0.05, 0.1, -0.2 + k * 0.2, 0.46, (k - 1) * 0.1, '#b8583a', 'pano');
  },
  'guarda-sombra': (g) => {
    ci(g, 0.03, 0.05, 1.5, 0, 0, 0.0, MAD_ESC, 'madeira', 8);
    ci(g, 0.01, 0.55, 0.3, 0, 1.4, 0.0, '#c8482a', 'pano', 12);
    ci(g, 0.03, 0.01, 0.1, 0, 1.7, 0.0, BRONZE, 'metal', 8);
    ci(g, 0.5, 0.5, 0.04, 0, 0.0, 0, '#8a7a5a', 'palha', 12);
  },
  'guirlanda-parede': (g, s) => {
    ci(g, 0.3, 0.3, 0.05, 0, 0, 0, '#3a6a2e', 'pano', 14).rotation.x = Math.PI / 2;
    const gr = g.children[g.children.length - 1]!;
    gr.position.set(0, 1.4, naParede + 0.04);
    gr.scale.set(1, 1, 0.3);
    ci(g, 0.2, 0.2, 0.06, 0, 1.4, naParede + 0.05, '#6a4a2a', 'madeira', 14).rotation.x = Math.PI / 2;
    for (let k = 0; k < 8; k++) cx(g, 0.07, 0.07, 0.05, Math.cos(k) * 0.28, 1.4 + Math.sin(k) * 0.28, naParede + 0.08, ['#e8c840', '#c82a2a', '#e8e0d0'][k % 3]!);
    cx(g, 0.16, 0.12, 0.04, 0, 1.08, naParede + 0.08, '#c82a2a', 'pano');
    void s;
  },
  harpa: (g) => {
    cx(g, 0.5, 0.05, 0.3, 0, 0.0, 0.0, MAD_ESC, 'madeira');
    cx(g, 0.06, 1.2, 0.06, -0.15, 0.05, 0.0, BRONZE, 'metal');
    const c = cx(g, 0.5, 0.06, 0.06, 0.05, 1.18, 0.0, BRONZE, 'metal');
    c.rotation.z = -0.25;
    const t = cx(g, 0.06, 0.9, 0.06, 0.25, 0.1, 0.0, MAD, 'madeira');
    t.rotation.z = 0;
    for (let k = 0; k < 7; k++) cx(g, 0.012, 1.0 - k * 0.1, 0.012, -0.1 + k * 0.05, 0.08, 0.0, '#f8f0d0');
  },
  incensario: (g) => {
    ci(g, 0.05, 0.1, 0.1, 0, 0, 0, BRONZE, 'metal', 10);
    ci(g, 0.16, 0.06, 0.16, 0, 0.1, 0, BRONZE, 'metal', 10);
    brilho(g, 0.18, 0.03, 0.18, 0, 0.26, 0, '#c8481a');
    ci(g, 0.14, 0.17, 0.06, 0, 0.26, 0, BRONZE, 'metal', 10);
    ci(g, 0.01, 0.12, 0.2, 0, 0.3, 0, '#d8d8d8', 'liso', 6).scale.set(1, 1, 1);
    for (let k = 0; k < 3; k++) cx(g, 0.05 + k * 0.02, 0.06, 0.05 + k * 0.02, 0.02, 0.5 + k * 0.1, 0.0, '#d0d0d8');
  },
  'janela-arco': (g) => {
    cx(g, 0.7, 1.0, 0.05, 0, 0.9, naParede, '#1a1a2a');
    cx(g, 0.5, 0.2, 0.05, 0, 1.9, naParede, '#1a1a2a');
    brilho(g, 0.6, 0.9, 0.02, 0, 0.95, naParede + 0.03, '#8ac0e8');
    brilho(g, 0.4, 0.18, 0.02, 0, 1.85, naParede + 0.03, '#a8d0f0');
    for (const x of [-0.36, 0.36]) cx(g, 0.08, 1.2, 0.1, x, 0.85, naParede + 0.02, PEDRA, 'pedra');
    cx(g, 0.8, 0.08, 0.12, 0, 0.82, naParede + 0.04, PEDRA, 'pedra');
    cx(g, 0.04, 1.0, 0.03, 0, 0.9, naParede + 0.05, '#6a5a40', 'madeira');
  },
  'janela-noite': (g) => {
    cx(g, 0.7, 1.0, 0.05, 0, 0.9, naParede, '#0e1230');
    brilho(g, 0.6, 0.9, 0.02, 0, 0.95, naParede + 0.03, '#1a2a5a');
    for (let k = 0; k < 6; k++) brilho(g, 0.03, 0.03, 0.02, -0.22 + (k % 3) * 0.2, 1.1 + (k % 2) * 0.4, naParede + 0.05, '#f8f0b0');
    brilho(g, 0.12, 0.12, 0.02, 0.15, 1.6, naParede + 0.05, '#f0e8c0');
    for (const x of [-0.36, 0.36]) cx(g, 0.08, 1.2, 0.1, x, 0.85, naParede + 0.02, PEDRA, 'pedra');
    cx(g, 0.8, 0.08, 0.12, 0, 0.82, naParede + 0.04, PEDRA, 'pedra');
    cx(g, 0.64, 0.04, 0.03, 0, 1.4, naParede + 0.05, '#4a3a28', 'madeira');
  },
  'lampada-azul': lamparina('#4a6ab0', '#6ab0ff'),
  'lampada-bronze': lamparina(BRONZE, '#ffc850'),
  'lampada-portuno': lamparina('#a89878', '#ffb840'),
  'lampadas-barro': (g, s) => {
    for (let k = 0; k < 3; k++) {
      const gr = new THREE.Group();
      lamparina(BARRO, '#ffb840')(gr, s);
      gr.position.set(-0.3 + k * 0.3, 0, (k % 2) * 0.15 - 0.05);
      gr.scale.setScalar(0.75);
      g.add(gr);
    }
    cx(g, 0.9, 0.04, 0.4, 0, -0.02, 0, MAD, 'madeira');
  },
  'lamparina-copista': baixa(0.5, 0.5, (g, s, y) => {
    lamparina('#d8b860', '#ffd060')(g, s);
    g.children[g.children.length - 1]!.position.y = 0;
    cx(g, 0.3, 0.01, 0.2, -0.05, y, 0.1, '#f4ecd8', 'pano');
  }),
  'lamparina-tumba': (g, s) => {
    cx(g, 0.5, 0.2, 0.5, 0, 0, 0, PEDRA, 'pedra');
    const p = new THREE.Group();
    p.position.set(-0.05, 0.2, 0);
    p.scale.setScalar(1.2);
    lamparina('#8a8478', '#ffa840')(p, s);
    g.add(p);
  },
  'lamparina-votiva': (g, s) => {
    cx(g, 0.6, 0.1, 0.4, 0, 0, 0, PEDRA, 'pedra');
    for (let k = 0; k < 4; k++) {
      ci(g, 0.06, 0.05, 0.08, -0.22 + k * 0.15, 0.1, 0, '#c8483a', 'liso', 8);
      brilho(g, 0.04, 0.06, 0.04, -0.22 + k * 0.15, 0.18, 0, '#ffc850');
    }
    void s;
  },
  'lampiao-escrivao': lanternaChao('#6a4a2a', '#ffc850', 0.3),
  'lampiao-pescador': lanternaChao(FERRO, '#ffd070', 0.4),
  'lancas-posto': (g) => {
    cx(g, 0.9, 0.2, 0.3, 0, 0.0, 0.0, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      cx(g, 0.04, 1.6, 0.04, -0.32 + k * 0.21, 0.1, 0.0, MAD_CL, 'madeira');
      cx(g, 0.08, 0.2, 0.03, -0.32 + k * 0.21, 1.7, 0.0, '#b8b8c4', 'metal');
      cx(g, 0.05, 0.05, 0.05, -0.32 + k * 0.21, 1.9, 0.0, '#b8b8c4', 'metal');
    }
    cx(g, 0.9, 0.04, 0.04, 0, 0.9, 0.04, '#a83a2a');
  },
  'lanterna-barco': lanterna('#3a3a42', '#ffa840', 0.36),
  'lanterna-fossor': lanternaChao('#5a5a62', '#ffb040', 0.34),
  'lanterna-reserva': lanterna('#7a5a3a', '#ffc850', 0.4, true),
  'lapide-sem-nome': (g) => {
    cx(g, 0.6, 0.1, 0.3, 0, 0, 0.0, '#8a8478', 'pedra');
    cx(g, 0.5, 0.8, 0.14, 0, 0.1, 0.0, '#b8b0a0', 'pedra');
    cx(g, 0.5, 0.08, 0.14, 0, 0.9, 0.0, '#c0b8a8', 'pedra');
    cx(g, 0.3, 0.02, 0.02, 0, 0.6, 0.08, '#6a645a', 'pedra');
  },
  'lapides-prontas': (g, s) => {
    for (let k = 0; k < 3; k++) {
      const h = 0.5 + s() * 0.3;
      cx(g, 0.26, 0.06, 0.24, -0.3 + k * 0.3, 0, 0.0, '#8a8478', 'pedra');
      cx(g, 0.22, h, 0.08, -0.3 + k * 0.3, 0.06, 0.0, '#b8b0a0', 'pedra');
      cx(g, 0.14, 0.02, 0.02, -0.3 + k * 0.3, h * 0.6, 0.05, '#6a645a', 'pedra');
    }
  },
  'leito-cura': (g) => {
    pernas(g, 0.9, 0.96, 0.3, MAD_CL, 0.08);
    cx(g, 0.9, 0.08, 0.96, 0, 0.3, 0, MAD_CL, 'madeira');
    cx(g, 0.84, 0.12, 0.88, 0, 0.38, 0, '#f0ece0', 'pano');
    cx(g, 0.5, 0.08, 0.2, 0, 0.5, -0.32, '#ffffff', 'pano');
    cx(g, 0.86, 0.05, 0.5, 0, 0.5, 0.18, '#7ab0a0', 'pano');
    cx(g, 0.04, 0.04, 0.5, -0.4, 0.5, 0.1, '#b87a5a');
  },
  'lenha-farol': pilha('#8a5a30', 'madeira', 0.6, true),
  'lenha-padaria': (g, s) => {
    pilha('#8a5a30', 'madeira', 0.6, true)(g, s);
    cx(g, 0.5, 0.06, 0.4, 0.2, 0.62, 0.0, '#c8a060', 'madeira');
  },
  'lentes-prateleira': (g) => {
    cx(g, 0.9, 0.05, 0.4, 0, 0.9, naParede + 0.18, MAD_CL, 'madeira');
    cx(g, 0.04, 0.12, 0.3, -0.4, 0.78, naParede + 0.18, MAD_ESC, 'madeira');
    cx(g, 0.04, 0.12, 0.3, 0.4, 0.78, naParede + 0.18, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      ci(g, 0.09, 0.09, 0.03, -0.3 + k * 0.2, 0.95, naParede + 0.18, BRONZE, 'metal', 12).rotation.x = Math.PI / 2;
      const l = g.children[g.children.length - 1]!;
      l.position.y = 1.04;
      brilho(g, 0.12, 0.12, 0.02, -0.3 + k * 0.2, 0.98, naParede + 0.18, '#b8e0f0');
    }
  },
  lingotes: lingotes(BRONZE),
  'lira-dourada': (g) => {
    cx(g, 0.5, 0.05, 0.3, 0, 0.0, 0, MAD_ESC, 'madeira');
    cx(g, 0.2, 0.3, 0.1, 0, 0.05, 0, BRONZE, 'metal');
    for (const x of [-0.17, 0.17]) cx(g, 0.05, 0.6, 0.05, x, 0.3, 0, BRONZE, 'metal');
    cx(g, 0.44, 0.05, 0.05, 0, 0.88, 0, BRONZE, 'metal');
    for (let k = 0; k < 5; k++) cx(g, 0.01, 0.55, 0.01, -0.12 + k * 0.06, 0.33, 0.04, '#f8f0d0');
  },
  'lista-perdidos': (g, s) => {
    cx(g, 0.8, 0.9, 0.04, 0, 0.9, naParede, MAD, 'madeira');
    cx(g, 0.7, 0.8, 0.02, 0, 0.95, naParede + 0.03, '#d8b878', 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.18 + s() * 0.14, 0.14, 0.01, -0.28 + (k % 2) * 0.3, 1.55 - k * 0.15, naParede + 0.05, '#f0e8d0', 'pano');
  },
  lituo: (g) => {
    ci(g, 0.025, 0.035, 1.5, 0, 0, 0, '#8a5a30', 'madeira', 8);
    cx(g, 0.2, 0.04, 0.04, 0.08, 1.46, 0, '#8a5a30', 'madeira').rotation.z = 0.8;
    ci(g, 0.04, 0.06, 0.04, 0, 0, 0, BRONZE, 'metal', 8);
    ci(g, 0.1, 0.1, 0.03, 0, 0, 0, '#6a4a2a', 'madeira', 10).position.set(0, 0.0, 0);
  },
  'livros-chao': pilhaLivros(4, false),
  'livros-queimados': pilhaLivros(4, true),
  'louros-pendurados': (g, s) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.75, naParede + 0.04, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.33 + k * 0.22;
      cx(g, 0.02, 0.5, 0.02, x, 1.28, naParede + 0.06, '#6a4a2a');
      for (let j = 0; j < 5; j++) cx(g, 0.08, 0.1, 0.04, x + (j % 2 ? 0.05 : -0.05), 1.3 + j * 0.09, naParede + 0.08, s() < 0.5 ? '#4a8a3a' : '#3a6a2e', 'pano');
    }
  },
  'lousa-apostas': lousa('#2a3a2e', '#e8c840'),
  'lousa-lino': lousa('#3a3a4a', '#a8d0f0'),
  'lousa-vapor': lousa('#2e3a3e', '#e8e8f0'),
  'luneta-farol': luneta(BRONZE, 1.1),
  'luneta-mirante': lunetaDoMirante,
  'luneta-helios': luneta('#c89a38', 1.3),
  'lupa-pe': (g) => {
    ci(g, 0.14, 0.18, 0.05, 0, 0.0, 0.0, MAD_ESC, 'madeira', 10);
    ci(g, 0.03, 0.03, 0.9, 0, 0.05, 0.0, BRONZE, 'metal', 8);
    ci(g, 0.2, 0.2, 0.04, 0, 0.95, 0.0, BRONZE, 'metal', 14).rotation.x = Math.PI / 2;
    const a = g.children[g.children.length - 1]!;
    a.position.set(0, 1.15, 0);
    brilho(g, 0.3, 0.3, 0.02, 0, 1.0, 0.0, '#b8e0f0');
  },
  'luz-oculo': (g) => {
    cx(g, 0.9, 0.04, 0.9, 0, 0.0, 0.0, '#f0e8a0');
    brilho(g, 0.8, 0.02, 0.8, 0, 0.01, 0.0, '#fff8c0');
    for (let k = 0; k < 4; k++) brilho(g, 0.02, 1.6, 0.02, -0.3 + k * 0.2, 0.2, -0.1 + k * 0.05, '#fff0b0');
  },
  maca: maca('#d8c8a0', false, 0.3),
  'maca-ticio': maca('#8a6a4a', true, 0.34),
  'manequim-armadura': (g) => {
    cx(g, 0.5, 0.06, 0.4, 0, 0.0, 0, MAD_ESC, 'madeira');
    cx(g, 0.06, 0.8, 0.06, 0, 0.06, 0, MAD, 'madeira');
    cx(g, 0.44, 0.5, 0.26, 0, 0.7, 0, '#9a9aa4', 'metal');
    cx(g, 0.46, 0.06, 0.28, 0, 1.2, 0, '#b8b8c4', 'metal');
    for (const x of [-0.3, 0.3]) cx(g, 0.14, 0.12, 0.2, x, 1.12, 0, '#9a9aa4', 'metal');
    cx(g, 0.2, 0.2, 0.2, 0, 1.28, 0, '#a8a8b2', 'metal');
    cx(g, 0.22, 0.05, 0.22, 0, 1.48, 0, '#a83a2a', 'pano');
    cx(g, 0.5, 0.15, 0.3, 0, 0.55, 0, '#a83a2a', 'pano');
    brilho(g, 0.12, 0.03, 0.02, 0, 1.36, 0.11, '#202028');
  },
  'mapa-canos': mapa('#d8c8a0', '#3a6aa8', (g) => {
    for (let k = 0; k < 3; k++) cx(g, 0.5, 0.02, 0.01, 0, 1.2 + k * 0.18, naParede + 0.04, '#3a6aa8');
  }),
  'mapa-estrelas': mapa('#1a2448', '#f8f0a0'),
  'mapa-galerias': mapa('#c8b088', '#5a3a22', (g) => {
    for (let k = 0; k < 3; k++) cx(g, 0.02, 0.5, 0.01, -0.2 + k * 0.2, 1.2, naParede + 0.04, '#5a3a22');
  }),
  'mapa-mar': mapa('#b8d0d8', '#2a5a8a', (g) => {
    cx(g, 0.3, 0.2, 0.01, -0.15, 1.3, naParede + 0.04, '#d8c898');
  }),
};
