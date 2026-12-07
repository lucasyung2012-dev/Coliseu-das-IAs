import * as THREE from 'three';
import { BARRO, BRONZE, CREME, FERRO, LIVROS, MAD, MAD_CL, MAD_ESC, Modelo, PEDRA, brilho, ci, ciDeitado, cx, fogo, naParede, pernas, vasoComPlanta } from './pecas';

/** Lote 4: de "potes-tinta-preta" a "veus-pretos". */

const W = naParede;
const sorte = <T,>(s: () => number, l: readonly T[]): T => l[Math.floor(s() * l.length)]!;

// ------------------------------------------------------------------ ajudantes
/** Cilindro deitado ao longo de z. */
function ciZ(g: THREE.Group, r: number, comp: number, x: number, y: number, z: number, cor: string, t: 'liso' | 'madeira' | 'pano' | 'palha' | 'metal' | 'pedra' = 'liso') {
  const m = ci(g, r, r, comp, 0, -comp / 2, 0, cor, t, 8);
  const p = new THREE.Group();
  p.add(m);
  p.rotation.x = Math.PI / 2;
  p.position.set(x, y + r, z);
  g.add(p);
  return p;
}
/** Inclina uma peça (feita com cx/ci, que nascem na base) em volta do pé dela. */
const incl = <T extends THREE.Object3D>(o: T, rz: number, rx = 0): T => {
  o.rotation.z = rz;
  o.rotation.x = rx;
  return o;
};
/** Prateleira de parede: tábua com dois suportes; coisas() põe os objetos em cima (y de cima, z do meio). */
const prat = (coisas: (g: THREE.Group, s: () => number, y: number, z: number) => void, larg = 0.84, y = 1.2, dupla = false): Modelo => (g, s) => {
  const niveis = dupla ? [y - 0.35, y + 0.25] : [y];
  for (const yy of niveis) {
    cx(g, larg, 0.045, 0.2, 0, yy, W + 0.1, MAD, 'madeira');
    for (const x of [-larg / 2 + 0.1, larg / 2 - 0.1]) cx(g, 0.04, 0.12, 0.14, x, yy - 0.12, W + 0.07, MAD_ESC, 'madeira');
    coisas(g, s, yy + 0.045, W + 0.1);
  }
};
/** Quadro na parede: moldura e fundo. */
const quadro = (g: THREE.Group, w: number, h: number, y: number, fundo: string, moldura = MAD_ESC, x = 0) => {
  cx(g, w + 0.08, h + 0.08, 0.04, x, y - 0.04, W + 0.02, moldura, 'madeira');
  cx(g, w, h, 0.02, x, y, W + 0.045, fundo, 'pano');
};
/** Tina de tingimento ou de cal: aro de madeira, líquido de cor, bordas e vara. */
const tina = (liq: string, aro = '#7a4a26', extra?: (g: THREE.Group, s: () => number) => void): Modelo => (g, s) => {
  ci(g, 0.38, 0.34, 0.6, 0, 0, 0.02, aro, 'madeira', 14);
  for (const y of [0.08, 0.4]) ci(g, 0.375, 0.375, 0.04, 0, y, 0.02, FERRO, 'metal', 14);
  ci(g, 0.33, 0.33, 0.02, 0, 0.58, 0.02, liq, 'liso', 14);
  brilho(g, 0.42, 0.012, 0.42, 0, 0.6, 0.02, liq);
  ci(g, 0.04, 0.06, 0.04, 0.2 + s() * 0.05, 0.6, -0.08, tom2(liq), 'liso', 8);
  ciZ(g, 0.025, 0.7, 0.3, 0.58, 0.0, MAD_CL, 'madeira').rotation.z = 0.3;
  // pano tingindo pendurado na borda
  cx(g, 0.2, 0.3, 0.03, -0.18, 0.34, 0.4, liq, 'pano');
  extra?.(g, s);
};
const tom2 = (cor: string) => new THREE.Color(cor).multiplyScalar(0.7).getStyle();
/** Telescópio: tripé, tubo inclinado com anéis e lente. */
const telescopio = (comp: number, cor: string, anel = BRONZE, esc = 1): Modelo => (g) => {
  for (const [x, z, a] of [[-0.18, 0.12, 0.3], [0.18, 0.12, -0.3], [0, -0.2, 0]] as const) {
    const p = cx(g, 0.04, 0.78 * esc, 0.04, x * 0.4, 0, z * 0.4, MAD_ESC, 'madeira');
    p.rotation.z = a;
    p.rotation.x = z > 0 ? -0.35 : 0.5;
  }
  cx(g, 0.1, 0.06, 0.1, 0, 0.7 * esc, 0, BRONZE, 'metal');
  const tubo = new THREE.Group();
  const corpo = ci(tubo, 0.06, 0.07, comp, 0, 0, 0, cor, 'metal', 12);
  void corpo;
  for (const t of [0.15, 0.5, 0.85]) ci(tubo, 0.08, 0.08, 0.03, 0, comp * t, 0, anel, 'metal', 12);
  ci(tubo, 0.09, 0.07, 0.05, 0, comp, 0, anel, 'metal', 12);
  brilho(tubo, 0.08, 0.01, 0.08, 0, comp + 0.05, 0, '#8ac8e8');
  tubo.position.set(0, 0.74 * esc, 0.02);
  tubo.rotation.x = 1.0;
  tubo.rotation.z = -0.15;
  g.add(tubo);
};
/** Varal de roupa: dois postes, corda e coisas penduradas. */
const varal = (pendurar: (g: THREE.Group, s: () => number, y: number) => void): Modelo => (g, s) => {
  for (const x of [-0.46, 0.46]) {
    cx(g, 0.06, 1.7, 0.06, x, 0, 0.0, MAD_ESC, 'madeira');
    cx(g, 0.14, 0.04, 0.04, x, 1.62, 0, MAD_ESC, 'madeira');
  }
  ciDeitado(g, 0.012, 0.92, 0, 1.58, 0, '#c8b888');
  pendurar(g, s, 1.58);
};
/** Torneira de barril. */
const torneira = (g: THREE.Group, x: number, y: number, z: number) => {
  cx(g, 0.05, 0.05, 0.1, x, y, z, BRONZE, 'metal');
  cx(g, 0.1, 0.02, 0.02, x, y + 0.06, z + 0.03, BRONZE, 'metal');
};
/** Pilha de sacos de pano (grão, farinha, milho). */
const sacos = (cor: string, boca: string, n: number): Modelo => (g, s) => {
  const lin = [3, 2, 1].filter((l) => l <= n);
  let k = 0;
  lin.forEach((q, fil) => {
    for (let i = 0; i < q; i++) {
      const x = (i - (q - 1) / 2) * 0.32 + (s() - 0.5) * 0.04;
      const y = fil * 0.2;
      cx(g, 0.3, 0.22, 0.34, x, y, 0.0 + (s() - 0.5) * 0.06, k++ % 2 ? cor : tom2(cor) , 'pano');
      cx(g, 0.2, 0.06, 0.2, x, y + 0.2, 0, cor, 'pano');
      cx(g, 0.1, 0.05, 0.1, x, y + 0.26, 0, boca, 'pano');
      cx(g, 0.2, 0.02, 0.02, x, y + 0.18, 0.1, '#7a5a30');
    }
  });
};
/** Pilha de toalhas dobradas, em cores. */
const pilhaToalhas = (g: THREE.Group, x: number, y: number, z: number, cores: string[], n = 4) => {
  for (let k = 0; k < n; k++) cx(g, 0.3 - (k % 2) * 0.02, 0.06, 0.22, x, y + k * 0.06, z, cores[k % cores.length]!, 'pano');
};
/** Vela: cera + chama. */
const vela = (g: THREE.Group, x: number, y: number, z: number, h: number, cor = '#f4ecd0') => {
  ci(g, 0.03, 0.035, h, x, y, z, cor, 'liso', 8);
  brilho(g, 0.03, 0.05, 0.03, x, y + h, z, '#ffd060');
  brilho(g, 0.015, 0.03, 0.015, x, y + h + 0.04, z, '#fff4b0');
};
/** Escudo redondo visto de frente (em pé). */
const escudo = (g: THREE.Group, x: number, y: number, z: number, r: number, cor: string) => {
  const m = ci(g, r, r, 0.05, x, y, z, MAD, 'madeira', 14);
  m.rotation.x = Math.PI / 2;
  const a = ci(g, r * 0.82, r * 0.82, 0.02, x, y, z + 0.03, cor, 'liso', 14);
  a.rotation.x = Math.PI / 2;
  const b = ci(g, r * 0.25, r * 0.3, 0.05, x, y, z + 0.05, BRONZE, 'metal', 10);
  b.rotation.x = Math.PI / 2;
};

// ------------------------------------------------------------------ modelos
export const MODELOS_LOTE_4: Record<string, Modelo> = {
  'potes-tinta-preta': (g, s) => {
    cx(g, 0.8, 0.05, 0.5, 0, 0.0, 0, MAD, 'madeira');
    cx(g, 0.8, 0.12, 0.04, 0, 0.05, 0.23, MAD_CL, 'madeira');
    cx(g, 0.8, 0.12, 0.04, 0, 0.05, -0.23, MAD_CL, 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.3 + (k % 3) * 0.3;
      const z = k < 3 ? -0.1 : 0.1;
      const h = 0.14 + s() * 0.06;
      ci(g, 0.07, 0.09, h, x, 0.05, z, '#3a3a40', 'liso', 10);
      ci(g, 0.05, 0.05, 0.015, x, 0.05 + h, z, '#0a0a10');
      if (k % 2) ci(g, 0.045, 0.05, 0.05, x, 0.05 + h, z, '#8a6a3a', 'madeira', 8);
    }
    ciDeitado(g, 0.015, 0.3, 0.2, 0.05, 0.4, '#e8e0c8');
  },
  'prateleira-exvotos': prat((g, s, y, z) => {
    for (let k = 0; k < 5; k++) {
      const x = -0.32 + k * 0.16;
      const c = sorte(s, ['#c88a5a', BRONZE, '#d8d0b8'] as const);
      if (k % 2 === 0) {
        // figurinha: corpo, cabeça, braços
        cx(g, 0.06, 0.1, 0.04, x, y, z, c, 'metal');
        cx(g, 0.05, 0.05, 0.05, x, y + 0.1, z, c, 'metal');
        cx(g, 0.1, 0.02, 0.02, x, y + 0.08, z, c, 'metal');
      } else if (k === 1) {
        cx(g, 0.06, 0.14, 0.03, x, y, z, c, 'metal'); // perna de barro
        cx(g, 0.1, 0.03, 0.06, x + 0.02, y, z + 0.03, c, 'metal');
      } else {
        cx(g, 0.09, 0.07, 0.04, x, y, z, c, 'metal'); // mão
        for (let d = 0; d < 4; d++) cx(g, 0.015, 0.05, 0.015, x - 0.03 + d * 0.02, y + 0.07, z, c, 'metal');
      }
    }
  }, 0.84, 1.3, true),
  'prateleira-miniaturas': prat((g, s, y, z) => {
    cx(g, 0.1, 0.02, 0.08, -0.3, y, z, PEDRA, 'pedra');
    for (let k = 0; k < 3; k++) ci(g, 0.015, 0.015, 0.14, -0.33 + k * 0.03, y + 0.02, z, '#e8e0d0');
    cx(g, 0.16, 0.04, 0.06, -0.08, y, z, MAD, 'madeira'); // barquinho
    cx(g, 0.02, 0.14, 0.02, -0.08, y + 0.04, z, MAD_ESC);
    cx(g, 0.1, 0.1, 0.01, -0.06, y + 0.07, z, '#ece0c4', 'pano');
    cx(g, 0.12, 0.08, 0.1, 0.15, y, z, '#d8c8a0', 'pedra'); // casinha
    cx(g, 0.14, 0.04, 0.12, 0.15, y + 0.08, z, BARRO);
    ci(g, 0.05, 0.06, 0.1, 0.34, y, z, BRONZE, 'metal', 8);
    ci(g, 0.01, 0.04, 0.05, 0.34, y + 0.1, z, BRONZE, 'metal', 8);
    void s;
  }, 0.84, 1.3, true),
  'prateleira-tinteiros': prat((g, s, y, z) => {
    for (let k = 0; k < 5; k++) {
      const x = -0.32 + k * 0.16;
      ci(g, 0.045, 0.06, 0.08, x, y, z, '#3a3a48', 'liso', 8);
      ci(g, 0.03, 0.03, 0.01, x, y + 0.08, z, '#10101a', 'liso', 8);
      if (k % 2 === 0) cx(g, 0.012, 0.18 + s() * 0.05, 0.012, x + 0.04, y + 0.04, z, '#f0e8d0');
    }
  }),
  'prateleira-velas': prat((g, s, y, z) => {
    for (let k = 0; k < 5; k++) {
      const x = -0.34 + k * 0.17;
      ci(g, 0.05, 0.06, 0.02, x, y, z, BRONZE, 'metal', 8);
      vela(g, x, y + 0.02, z, 0.1 + s() * 0.1, k % 2 ? '#f4ecd0' : '#e8c878');
    }
  }),
  'prateleira-vidrinhos': prat((g, s, y, z) => {
    const cores = ['#6ac8d8', '#d86a8a', '#8ad86a', '#e8d86a', '#a88ad8'];
    for (let k = 0; k < 6; k++) {
      const x = -0.36 + k * 0.14;
      const h = 0.08 + s() * 0.07;
      ci(g, 0.04, 0.05, h, x, y, z, cores[k % 5]!, 'liso', 8);
      ci(g, 0.015, 0.02, 0.05, x, y + h, z, cores[k % 5]!, 'liso', 8);
      ci(g, 0.02, 0.02, 0.02, x, y + h + 0.05, z, '#8a6a3a');
    }
  }, 0.9, 1.3, true),
  'pratos-barro': (g, s) => {
    cx(g, 0.9, 0.05, 0.5, 0, 0.4, 0, MAD, 'madeira');
    cx(g, 0.9, 0.05, 0.5, 0, 0.75, 0, MAD, 'madeira');
    for (const x of [-0.42, 0.42]) cx(g, 0.06, 0.85, 0.5, x, 0, 0, MAD_ESC, 'madeira');
    for (const [y, n] of [[0.45, 3], [0.8, 3]] as const)
      for (let i = 0; i < n; i++) {
        const x = -0.28 + i * 0.28;
        const h = 4 + Math.floor(s() * 3);
        for (let k = 0; k < h; k++) ci(g, 0.11, 0.09, 0.025, x, y + k * 0.025, 0, k % 2 ? '#c8783a' : BARRO, 'liso', 12);
      }
  },
  'prensa-livros': (g, s) => {
    cx(g, 0.8, 0.12, 0.6, 0, 0, 0, MAD, 'madeira');
    for (const x of [-0.32, 0.32]) cx(g, 0.08, 0.95, 0.08, x, 0.12, 0, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.1, 0.12, 0, 0.95, 0, MAD, 'madeira');
    ci(g, 0.04, 0.04, 0.5, 0, 0.55, 0, FERRO, 'metal', 8);
    cx(g, 0.5, 0.04, 0.4, 0, 0.5, 0, MAD_CL, 'madeira');
    ci(g, 0.05, 0.05, 0.03, 0, 1.05, 0, FERRO, 'metal', 8);
    cx(g, 0.4, 0.03, 0.03, 0, 1.08, 0, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.4 - s() * 0.04, 0.07, 0.3, 0, 0.12 + k * 0.08, 0.02, LIVROS[(k + 1) % 7]!, 'pano');
  },
  'prensa-roupa': (g) => {
    cx(g, 0.8, 0.1, 0.6, 0, 0, 0, MAD, 'madeira');
    for (const x of [-0.34, 0.34]) cx(g, 0.1, 0.8, 0.1, x, 0.1, 0, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.1, 0.12, 0, 0.8, 0, MAD, 'madeira');
    ci(g, 0.045, 0.045, 0.4, 0, 0.42, 0, MAD_CL, 'madeira', 8);
    cx(g, 0.56, 0.05, 0.46, 0, 0.38, 0, MAD_CL, 'madeira');
    cx(g, 0.5, 0.05, 0.4, 0, 0.1, 0, '#e8e0cc', 'pano');
    cx(g, 0.5, 0.05, 0.4, 0, 0.15, 0, '#c86a5a', 'pano');
    cx(g, 0.5, 0.05, 0.4, 0, 0.2, 0, '#e8e0cc', 'pano');
    cx(g, 0.5, 0.04, 0.4, 0, 0.25, 0, '#6a8ac8', 'pano');
    cx(g, 0.6, 0.04, 0.05, 0, 0.88, 0, MAD_ESC);
    cx(g, 0.04, 0.04, 0.5, 0.3, 0.9, 0, MAD_ESC);
    ci(g, 0.03, 0.03, 0.12, 0.3, 0.9, 0.24, MAD_CL, 'madeira', 6);
  },
  'prensa-uva': (g, s) => {
    cx(g, 0.9, 0.08, 0.9, 0, 0, 0, MAD_ESC, 'madeira');
    // bacia de ripas com uvas e bico por onde escorre o mosto
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      cx(g, 0.09, 0.46, 0.04, Math.cos(a) * 0.26, 0.08, Math.sin(a) * 0.26 - 0.05, MAD, 'madeira').rotation.y = -a;
    }
    for (const y of [0.14, 0.4]) ci(g, 0.3, 0.3, 0.03, 0, y, -0.05, FERRO, 'metal', 14);
    ci(g, 0.24, 0.24, 0.03, 0, 0.5, -0.05, '#6a2a5a', 'liso', 12);
    for (let k = 0; k < 6; k++) cx(g, 0.07, 0.07, 0.07, (s() - 0.5) * 0.3, 0.5, -0.05 + (s() - 0.5) * 0.3, sorte(s, ['#7a2a6a', '#5a2a7a', '#8a3a6a'] as const));
    for (const x of [-0.34, 0.34]) cx(g, 0.07, 1.2, 0.07, x, 0.08, -0.05, MAD_ESC, 'madeira');
    cx(g, 0.8, 0.09, 0.1, 0, 1.2, -0.05, MAD, 'madeira');
    ci(g, 0.04, 0.04, 0.8, 0, 0.55, -0.05, FERRO, 'metal', 8);
    cx(g, 0.34, 0.05, 0.34, 0, 0.53, -0.05, MAD_CL, 'madeira');
    cx(g, 0.5, 0.04, 0.04, 0, 1.0, -0.05, MAD_ESC);
    cx(g, 0.26, 0.08, 0.12, 0, 0.0, 0.42, '#6a2a5a');
    cx(g, 0.06, 0.04, 0.2, 0, 0.1, 0.25, '#7a2a6a');
  },
  pulpito: (g) => {
    cx(g, 0.7, 0.1, 0.6, 0, 0, -0.1, PEDRA, 'pedra');
    cx(g, 0.5, 0.95, 0.4, 0, 0.1, -0.1, MAD, 'madeira');
    cx(g, 0.44, 0.7, 0.02, 0, 0.18, 0.11, MAD_ESC, 'madeira');
    cx(g, 0.5, 0.06, 0.06, 0, 0.18, 0.13, BRONZE, 'metal');
    const t = cx(g, 0.62, 0.05, 0.48, 0, 1.12, -0.07, MAD_CL, 'madeira');
    t.rotation.x = 0.18;
    cx(g, 0.62, 0.1, 0.06, 0, 1.05, 0.13, MAD_CL, 'madeira');
    cx(g, 0.36, 0.04, 0.26, 0, 1.18, -0.07, '#f0e8d0', 'pano').rotation.x = 0.18;
    cx(g, 0.04, 0.04, 0.26, 0, 1.2, -0.07, '#a83a2a').rotation.x = 0.18;
    for (const x of [-0.27, 0.27]) cx(g, 0.05, 0.2, 0.05, x, 1.08, -0.3, MAD_ESC, 'madeira');
  },
  'quadrinhos-coliseu': (g) => {
    for (const [x, y, w, c] of [[-0.25, 1.35, 0.3, '#d8b878'], [0.2, 1.4, 0.38, '#b88a58'], [-0.1, 1.0, 0.32, '#c8a068']] as const) {
      quadro(g, w, 0.26, y, c, MAD_ESC, x);
      cx(g, w * 0.7, 0.04, 0.01, x, y + 0.04, W + 0.06, '#8a5a32'); // arquibancada
      cx(g, w * 0.5, 0.08, 0.01, x, y + 0.08, W + 0.06, '#a87a48');
      cx(g, w * 0.7, 0.02, 0.01, x, y - 0.06, W + 0.06, '#e8d098');
    }
  },
  'quadro-vinhos': (g, s) => {
    cx(g, 0.9, 0.7, 0.04, 0, 1.0, W + 0.02, MAD_ESC, 'madeira');
    cx(g, 0.82, 0.62, 0.02, 0, 1.04, W + 0.045, '#3a3a34', 'pano');
    for (let k = 0; k < 5; k++) {
      cx(g, 0.34 + s() * 0.3, 0.02, 0.01, -0.1 + (s() - 0.5) * 0.1, 1.55 - k * 0.1, W + 0.065, '#f0e8d0');
      cx(g, 0.1, 0.02, 0.01, 0.3, 1.55 - k * 0.1, W + 0.065, '#a83a5a');
    }
    ci(g, 0.03, 0.05, 0.1, -0.33, 1.5, W + 0.065, '#6a2a3a').rotation.x = Math.PI / 2;
  },
  'raizes-penduradas': (g, s) => {
    cx(g, 0.9, 0.04, 0.04, 0, 1.75, W + 0.1, MAD_ESC, 'madeira');
    for (const x of [-0.4, 0.4]) cx(g, 0.04, 0.1, 0.1, x, 1.7, W + 0.05, MAD_ESC);
    for (let k = 0; k < 7; k++) {
      const x = -0.38 + k * 0.13;
      cx(g, 0.012, 0.06, 0.012, x, 1.69, W + 0.1, '#c8b888');
      cx(g, 0.05, 0.3 + s() * 0.2, 0.05, x, 1.35 - s() * 0.2, W + 0.1, sorte(s, ['#8a5a32', '#a8783a', '#6a4a2a'] as const), 'palha');
      cx(g, 0.025, 0.1, 0.025, x + 0.02, 1.25 - s() * 0.1, W + 0.12, '#8a5a32');
    }
  },
  'ramos-secando': (g, s) => {
    cx(g, 0.9, 0.04, 0.04, 0, 1.8, W + 0.12, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) {
      const x = -0.36 + k * 0.18;
      cx(g, 0.012, 0.1, 0.012, x, 1.7, W + 0.12, '#c8b888');
      const c = sorte(s, ['#6a8a3a', '#8a9a4a', '#5a7a3a', '#9a8a3a'] as const);
      cx(g, 0.07, 0.34, 0.07, x, 1.38, W + 0.12, c, 'pano');
      cx(g, 0.12, 0.2, 0.05, x, 1.34, W + 0.12, c, 'pano').rotation.z = (s() - 0.5) * 0.4;
      cx(g, 0.05, 0.02, 0.05, x, 1.68, W + 0.12, '#a07a40');
    }
  },
  'reboco-caido': (g, s) => {
    cx(g, 1.0, 1.9, 0.015, 0, 0.3, W + 0.005, '#d8c8a8');
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      const y = 0.7 + s() * 1.0;
      const w = 0.2 + s() * 0.2;
      const h = 0.2 + s() * 0.3;
      cx(g, w, h, 0.02, x, y, W + 0.02, '#a8683a', 'pedra');
      cx(g, w * 0.9, 0.015, 0.025, x, y + h * 0.5, W + 0.025, '#7a4a28');
    }
    for (let k = 0; k < 6; k++) cx(g, 0.06 + s() * 0.1, 0.05 + s() * 0.05, 0.06 + s() * 0.06, -0.4 + s() * 0.8, 0, W + 0.1 + s() * 0.12, '#d8c8a8', 'pedra');
  },
  'rede-cama': (g, s) => {
    for (const x of [-0.42, 0.42]) {
      cx(g, 0.08, 1.2, 0.08, x, 0, 0, MAD_ESC, 'madeira');
      cx(g, 0.1, 0.06, 0.1, x, 1.1, 0, FERRO, 'metal');
    }
    for (let k = 0; k < 9; k++) {
      const t = (k - 4) / 4;
      const x = t * 0.36;
      const y = 0.55 + t * t * 0.45;
      cx(g, 0.1, 0.03, 0.46, x, y, 0, '#d8c898', 'palha').rotation.z = -t * 0.5;
    }
    cx(g, 0.3, 0.07, 0.3, 0, 0.62, 0, '#6a8aa8', 'pano');
    cx(g, 0.04, 0.45, 0.04, -0.4, 0.62, 0.2, '#c8b888').rotation.z = -0.5;
    cx(g, 0.04, 0.45, 0.04, 0.4, 0.62, -0.2, '#c8b888').rotation.z = 0.5;
    void s;
  },
  'rede-octavius': (g, s) => {
    for (const x of [-0.45, 0.45]) cx(g, 0.07, 1.5, 0.07, x, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.95, 0.06, 0.06, 0, 1.45, -0.1, MAD, 'madeira');
    for (let i = 0; i < 9; i++) cx(g, 0.012, 1.0, 0.012, -0.4 + i * 0.1, 0.45, -0.1, '#b8a878');
    for (let j = 0; j < 7; j++) cx(g, 0.92, 0.012, 0.012, 0, 0.5 + j * 0.13, -0.09, '#b8a878');
    for (let i = 0; i < 5; i++) ci(g, 0.04, 0.04, 0.08, -0.35 + i * 0.18, 0.4, -0.06, i % 2 ? '#d84a3a' : '#e8e0d0', 'liso', 8);
    cx(g, 0.5, 0.2, 0.3, 0.0, 0.0, 0.3, '#b8a878', 'palha').rotation.z = (s() - 0.5) * 0.1; // rede jogada no chão
    cx(g, 0.3, 0.1, 0.2, -0.1, 0.18, 0.3, '#a89868', 'palha');
  },
  'redes-parede': (g) => {
    cx(g, 0.96, 0.05, 0.05, 0, 1.8, W + 0.08, MAD_ESC, 'madeira');
    for (let i = 0; i < 10; i++) cx(g, 0.012, 1.0, 0.012, -0.44 + i * 0.1, 0.8, W + 0.07, '#b8a878');
    for (let j = 0; j < 8; j++) cx(g, 0.92, 0.012, 0.012, 0, 0.85 + j * 0.12, W + 0.075, '#b8a878');
    for (let i = 0; i < 5; i++) ci(g, 0.04, 0.04, 0.08, -0.36 + i * 0.18, 0.78, W + 0.1, i % 2 ? '#d84a3a' : '#e8e0d0', 'liso', 8);
  },
  'redes-votivas': (g, s) => {
    cx(g, 0.96, 0.05, 0.05, 0, 1.85, W + 0.08, MAD_ESC, 'madeira');
    for (let i = 0; i < 10; i++) cx(g, 0.012, 0.8, 0.012, -0.44 + i * 0.1, 1.05, W + 0.07, '#c8b888');
    for (let j = 0; j < 6; j++) cx(g, 0.92, 0.012, 0.012, 0, 1.1 + j * 0.13, W + 0.075, '#c8b888');
    for (let k = 0; k < 6; k++) {
      const x = -0.4 + k * 0.16;
      const y = 1.1 + s() * 0.6;
      const c = sorte(s, [BRONZE, '#e8e0d0', '#6a9ac8', '#c8683a'] as const);
      cx(g, 0.06, 0.06, 0.03, x, y, W + 0.1, c, 'metal');
      cx(g, 0.012, 0.05, 0.012, x, y + 0.06, W + 0.1, c);
      if (k % 2) vela(g, x + 0.05, 0.0, W + 0.2, 0.0); // sem uso: vela de altura zero some
    }
    for (let k = 0; k < 3; k++) vela(g, -0.3 + k * 0.3, 0.0, W + 0.18, 0.1);
  },
  'regador-mudas': (g, s) => {
    ci(g, 0.14, 0.17, 0.26, -0.15, 0, 0.1, '#7a8a8a', 'metal', 12);
    ci(g, 0.13, 0.13, 0.01, -0.15, 0.26, 0.1, '#2a5a8a', 'liso', 12);
    const bico = cx(g, 0.04, 0.34, 0.04, 0.05, 0.1, 0.1, '#7a8a8a', 'metal');
    bico.rotation.z = -0.9;
    ci(g, 0.04, 0.02, 0.05, 0.3, 0.38, 0.1, '#6a7a7a', 'metal', 8).rotation.z = -0.9;
    cx(g, 0.04, 0.3, 0.04, -0.3, 0.14, 0.1, '#7a8a8a', 'metal').rotation.z = 0.2;
    cx(g, 0.2, 0.03, 0.03, -0.15, 0.4, 0.1, '#7a8a8a', 'metal');
    for (let k = 0; k < 3; k++) vasoComPlanta(g, -0.25 + k * 0.25, -0.2, 0.6, s);
  },
  'registro-saidas': (g, s) => {
    pernas(g, 0.9, 0.5, 0.85, MAD_ESC, 0.07);
    cx(g, 0.96, 0.06, 0.56, 0, 0.85, 0, MAD, 'madeira');
    const livro = cx(g, 0.5, 0.05, 0.36, -0.1, 0.91, 0.02, '#a83a2a', 'pano');
    livro.rotation.x = -0.15;
    cx(g, 0.44, 0.02, 0.3, -0.1, 0.96, 0.02, '#f0e8d0', 'pano').rotation.x = -0.15;
    for (let k = 0; k < 3; k++) cx(g, 0.16, 0.02, 0.12, 0.3, 0.91 + k * 0.02, 0.0 + k * 0.01, '#5a4a3a', 'madeira');
    ciDeitado(g, 0.012, 0.2, 0.3, 0.97, 0.18, CREME);
    cx(g, 0.9, 0.5, 0.03, 0, 1.2, W + 0.02, '#3a3a34', 'pano');
    for (let k = 0; k < 4; k++) cx(g, 0.3 + s() * 0.3, 0.02, 0.01, 0, 1.6 - k * 0.1, W + 0.04, '#f0e8d0');
    ci(g, 0.04, 0.05, 0.06, 0.32, 0.91, -0.15, '#2a2a3a');
  },
  'relevo-padeiro': (g) => {
    cx(g, 0.9, 0.7, 0.06, 0, 1.0, W + 0.03, PEDRA, 'pedra');
    cx(g, 0.96, 0.06, 0.08, 0, 1.7, W + 0.03, '#c8c0b0', 'pedra');
    cx(g, 0.96, 0.05, 0.08, 0, 0.97, W + 0.03, '#c8c0b0', 'pedra');
    // padeiro em relevo: corpo, cabeça, pá, pães
    cx(g, 0.14, 0.26, 0.03, -0.1, 1.1, W + 0.07, '#d8d0c0', 'pedra');
    cx(g, 0.1, 0.1, 0.03, -0.1, 1.36, W + 0.07, '#d8d0c0', 'pedra');
    cx(g, 0.02, 0.4, 0.03, 0.06, 1.05, W + 0.07, '#d8d0c0').rotation.z = -0.5;
    cx(g, 0.14, 0.1, 0.03, 0.2, 1.1, W + 0.07, '#d8d0c0', 'pedra');
    for (let k = 0; k < 3; k++) ci(g, 0.06, 0.06, 0.03, -0.32 + k * 0.11, 1.5, W + 0.07, '#d8d0c0', 'pedra', 8).rotation.x = Math.PI / 2;
  },
  'relogio-agua': (g, s) => {
    cx(g, 0.5, 0.06, 0.5, 0, 0, 0, PEDRA, 'pedra');
    for (const x of [-0.2, 0.2]) cx(g, 0.07, 1.1, 0.07, x, 0.06, 0, MAD_ESC, 'madeira');
    cx(g, 0.5, 0.06, 0.12, 0, 1.12, 0, MAD, 'madeira');
    ci(g, 0.18, 0.1, 0.32, 0, 0.72, 0, BARRO, 'liso', 12);
    brilho(g, 0.3, 0.02, 0.3, 0, 1.02, 0, '#4a8ad8');
    ci(g, 0.12, 0.08, 0.2, 0, 0.4, 0, BARRO, 'liso', 12);
    brilho(g, 0.2, 0.02, 0.2, 0, 0.58, 0, '#4a8ad8');
    ci(g, 0.015, 0.015, 0.1, 0, 0.6, 0, '#4a8ad8', 'liso', 6);
    ci(g, 0.14, 0.1, 0.12, 0, 0.06, 0, BARRO, 'liso', 12);
    cx(g, 0.04, 0.6, 0.02, 0.15, 0.4, 0.14, '#e8e0d0');
    for (let k = 0; k < 7; k++) cx(g, 0.07, 0.015, 0.02, 0.15, 0.48 + k * 0.08, 0.15, k % 2 ? '#8a5a32' : '#2a2a3a');
    cx(g, 0.05, 0.06, 0.04, 0.15, 0.5 + s() * 0.4, 0.17, BRONZE, 'metal');
  },
  'relogios-parede': (g, s) => {
    for (const [x, y] of [[-0.22, 1.35], [0.24, 1.0]] as const) {
      const base = ci(g, 0.22, 0.22, 0.04, x, y, W + 0.03, MAD_ESC, 'madeira', 14);
      base.rotation.x = Math.PI / 2;
      const face = ci(g, 0.18, 0.18, 0.02, x, y, W + 0.06, '#e8dcc0', 'liso', 14);
      face.rotation.x = Math.PI / 2;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        cx(g, 0.012, 0.02, 0.012, x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15, W + 0.075, '#2a2a3a');
      }
      cx(g, 0.012, 0.13, 0.01, x, y, W + 0.08, '#2a2a3a').rotation.z = s() * 6;
      cx(g, 0.016, 0.09, 0.01, x, y, W + 0.085, BRONZE).rotation.z = s() * 6;
    }
  },
  'remos-novos': (g, s) => {
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      const r = incl(cx(g, 0.04, 1.8, 0.04, x, 0, W + 0.12, '#e0c088', 'madeira'), 0.06 + (s() - 0.5) * 0.05, 0.03);
      void r;
      cx(g, 0.14, 0.4, 0.03, x + 0.1, 0, W + 0.12, '#f0d098', 'madeira');
      cx(g, 0.04, 0.1, 0.05, x, 0.9, W + 0.12, '#c8a068', 'madeira');
    }
  },
  'remos-octavius': (g, s) => {
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      incl(cx(g, 0.045, 1.8, 0.045, x, 0, W + 0.12, MAD, 'madeira'), -0.06 + (s() - 0.5) * 0.04, 0.03);
      cx(g, 0.15, 0.42, 0.03, x - 0.1, 0.0, W + 0.12, '#3a6a9a', 'madeira');
      cx(g, 0.05, 0.12, 0.05, x - 0.1, 0.5, W + 0.12, '#e8e0d0');
    }
    cx(g, 0.9, 0.05, 0.1, 0, 0.5, W + 0.06, MAD_ESC, 'madeira');
  },
  'remos-parede': (g) => {
    for (const [y, a] of [[1.0, 0.0], [1.3, 0.0]] as const) {
      const r = ciDeitado(g, 0.025, 1.0, 0, y, W + 0.1, MAD, 'madeira');
      r.rotation.z += a;
    }
    cx(g, 0.2, 0.05, 0.03, -0.38, 0.95, W + 0.1, MAD_CL, 'madeira');
    cx(g, 0.2, 0.05, 0.03, 0.38, 1.28, W + 0.1, MAD_CL, 'madeira');
    cx(g, 0.2, 0.05, 0.03, 0.38, 0.97, W + 0.1, MAD_CL, 'madeira');
    for (const x of [-0.3, 0.3]) {
      cx(g, 0.05, 0.12, 0.1, x, 0.95, W + 0.05, MAD_ESC, 'madeira');
      cx(g, 0.05, 0.12, 0.1, x, 1.25, W + 0.05, MAD_ESC, 'madeira');
    }
  },
  roca: (g, s) => {
    cx(g, 0.2, 0.05, 0.3, 0, 0, 0, MAD, 'madeira');
    cx(g, 0.04, 0.9, 0.04, 0, 0.05, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.18, 0.1, 0, 0.95, 0, '#ece4d0', 'pano');
    cx(g, 0.14, 0.12, 0.14, 0, 1.05, 0, '#f4ecd8', 'pano');
    for (let k = 0; k < 3; k++) cx(g, 0.015, 0.1, 0.015, (k - 1) * 0.05, 0.85, 0.0, '#ece4d0');
    // fuso e novelo
    cx(g, 0.012, 0.3, 0.012, 0.25, 0, 0.18, MAD_CL, 'madeira');
    ci(g, 0.05, 0.05, 0.05, 0.25, 0.08, 0.18, '#d8c8a0', 'pano', 8);
    ciZ(g, 0.004, 0.45, 0.1, 0.75, -0.2, '#e8e0d0');
    ci(g, 0.08, 0.1, 0.12, -0.3, 0, 0.25, '#d8b888', 'palha', 10);
    ci(g, 0.06, 0.06, 0.05, -0.3, 0.12, 0.25, '#e8e0d0', 'pano', 8);
    void s;
  },
  'roda-comporta': (g) => {
    cx(g, 0.1, 1.5, 0.1, -0.4, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.1, 1.5, 0.1, 0.4, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.9, 0.1, 0.12, 0, 1.45, -0.1, MAD, 'madeira');
    const roda = new THREE.Group();
    ci(roda, 0.22, 0.22, 0.12, 0, -0.06, 0, MAD_CL, 'madeira', 8).rotation.x = Math.PI / 2;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const r = cx(roda, 0.05, 0.4, 0.06, 0, 0, 0, MAD, 'madeira');
      r.rotation.z = a;
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
      cx(roda, 0.1, 0.05, 0.16, Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0, MAD_ESC, 'madeira');
    }
    roda.position.set(0, 0.95, 0.0);
    g.add(roda);
    ci(g, 0.03, 0.03, 0.22, 0, 0.0, 0, FERRO, 'metal', 6).position.y = 0.95;
    cx(g, 0.2, 0.9, 0.06, 0, 0.0, 0.25, '#6a5a3a', 'madeira');
    cx(g, 0.9, 0.04, 0.3, 0, 0.0, 0.0, '#2a5a8a');
    brilho(g, 0.8, 0.02, 0.2, 0, 0.04, 0.0, '#4a8ad8');
  },
  'roda-oleiro': (g, s) => {
    cx(g, 0.62, 0.08, 0.62, 0, 0, 0, MAD_ESC, 'madeira');
    for (const [x, z] of [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]] as const) cx(g, 0.07, 0.5, 0.07, x, 0.08, z, MAD, 'madeira');
    cx(g, 0.64, 0.05, 0.64, 0, 0.55, 0, MAD, 'madeira');
    ci(g, 0.04, 0.04, 0.4, 0, 0.1, 0, FERRO, 'metal', 8);
    ci(g, 0.26, 0.26, 0.05, 0, 0.12, 0, '#6a5a4a', 'pedra', 14); // roda do pé
    ci(g, 0.17, 0.17, 0.04, 0, 0.6, 0, '#7a6a5a', 'pedra', 14);
    const h = 0.14 + s() * 0.06;
    ci(g, 0.1, 0.13, h, 0, 0.64, 0, '#b8683a', 'liso', 12);
    ci(g, 0.07, 0.1, 0.05, 0, 0.64 + h, 0, '#b8683a', 'liso', 12);
    cx(g, 0.06, 0.03, 0.06, 0.2, 0.6, 0.2, '#5a8a9a');
    ci(g, 0.06, 0.06, 0.05, -0.2, 0.6, 0.2, '#8a6a4a', 'liso', 8);
  },
  'roda-polir': (g) => {
    for (const x of [-0.3, 0.3]) cx(g, 0.08, 0.9, 0.5, x, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.7, 0.06, 0.5, 0, 0.0, 0, MAD, 'madeira');
    const m = ci(g, 0.36, 0.36, 0.12, 0, 0.55, 0.0, '#8a8a90', 'pedra', 16);
    m.rotation.z = Math.PI / 2;
    ci(g, 0.04, 0.04, 0.8, 0, 0.55, 0, FERRO, 'metal', 6).rotation.z = Math.PI / 2;
    cx(g, 0.22, 0.04, 0.04, 0.4, 0.55, 0.12, MAD_CL, 'madeira').rotation.z = 0.6;
    cx(g, 0.06, 0.06, 0.06, 0.5, 0.66, 0.2, MAD_CL, 'madeira');
    cx(g, 0.8, 0.02, 0.12, 0, 0.9, 0.0, MAD, 'madeira');
    cx(g, 0.18, 0.04, 0.3, 0, 0.11, 0.34, '#a0a0a8', 'metal');
    cx(g, 0.5, 0.06, 0.02, 0, 0.3, 0.2, '#e8e8e8', 'metal');
  },
  'rodas-empilhadas': (g, s) => {
    for (let k = 0; k < 4; k++) {
      const r = ci(g, 0.4 - k * 0.01, 0.4 - k * 0.01, 0.08, (s() - 0.5) * 0.04, k * 0.1, 0.0, MAD, 'madeira', 16);
      ci(g, 0.07, 0.07, 0.1, r.position.x, k * 0.1, 0.0, FERRO, 'metal', 8);
      ci(g, 0.41, 0.41, 0.02, r.position.x, k * 0.1 + 0.03, 0.0, FERRO, 'metal', 16);
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * Math.PI;
        cx(g, 0.78, 0.03, 0.05, r.position.x, k * 0.1 + 0.09, 0, MAD_CL, 'madeira').rotation.y = a;
      }
    }
    // roda encostada
    const e = ci(g, 0.3, 0.3, 0.07, 0.05, 0.1, -0.35, MAD_CL, 'madeira', 14);
    e.rotation.x = Math.PI / 2 - 0.1;
    e.position.y = 0.42;
  },
  'roldana-farol': (g) => {
    for (const x of [-0.3, 0.3]) cx(g, 0.09, 1.9, 0.09, x, 0, -0.2, MAD_ESC, 'madeira');
    cx(g, 0.8, 0.1, 0.12, 0, 1.8, -0.2, MAD, 'madeira');
    for (const x of [-0.3, 0.3]) cx(g, 0.05, 0.05, 0.5, x * 0.95, 0.9, -0.1, MAD_ESC).rotation.x = 0.0;
    for (const x of [-0.08, 0.08]) cx(g, 0.03, 0.2, 0.06, x, 1.6, -0.2, FERRO, 'metal');
    ci(g, 0.14, 0.14, 0.08, 0, 1.64, -0.2, '#6a5a4a', 'madeira', 14).rotation.z = Math.PI / 2;
    ci(g, 0.02, 0.02, 0.2, 0, 1.64, -0.2, BRONZE, 'metal', 6).rotation.z = Math.PI / 2;
    cx(g, 0.02, 1.5, 0.02, -0.14, 0.4, -0.2, '#c8b888');
    cx(g, 0.02, 1.2, 0.02, 0.14, 0.7, -0.2, '#c8b888');
    cx(g, 0.2, 0.18, 0.2, -0.14, 0.2, -0.2, FERRO, 'metal');
    cx(g, 0.16, 0.12, 0.16, -0.14, 0.38, -0.2, '#8a8a90', 'pedra');
    ci(g, 0.14, 0.18, 0.2, 0.2, 0, 0.2, '#8a5a30', 'madeira', 10); // balde
    ci(g, 0.12, 0.12, 0.02, 0.2, 0.18, 0.2, '#6a4a2a');
  },
  'rolos-anuncios': (g, s) => {
    cx(g, 0.9, 0.9, 0.05, 0, 0.9, W + 0.04, '#5a4430', 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.3 + (k % 3) * 0.3;
      const y = 1.45 - Math.floor(k / 3) * 0.4;
      cx(g, 0.22, 0.28, 0.02, x, y - 0.14, W + 0.075, '#ece0c4', 'pano').rotation.z = (s() - 0.5) * 0.1;
      cx(g, 0.14, 0.015, 0.01, x, y - 0.04, W + 0.09, '#2a2a3a');
      cx(g, 0.1, 0.015, 0.01, x, y - 0.1, W + 0.09, '#a83a2a');
      cx(g, 0.03, 0.03, 0.02, x, y + 0.1, W + 0.09, '#a83a2a');
    }
    for (let k = 0; k < 3; k++) ciDeitado(g, 0.05, 0.3, (k - 1) * 0.28, 0.0, 0.0, CREME).position.z = 0.15;
  },
  'rolos-copiados': (g, s) => {
    cx(g, 0.9, 0.06, 0.5, 0, 0, -0.05, MAD, 'madeira');
    cx(g, 0.9, 1.0, 0.06, 0, 0.06, -0.3, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.9, 0.05, 0.5, 0, 0.3 + k * 0.25, -0.05, MAD, 'madeira');
    for (const x of [-0.43, 0.43]) cx(g, 0.05, 1.3, 0.5, x, 0.0, -0.05, MAD, 'madeira');
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        if (s() < 0.15) continue;
        const rr = 0.045 + s() * 0.012;
        const p = ciZ(g, rr, 0.32, -0.32 + c * 0.21, 0.06 + r * 0.25 + (r === 0 ? 0 : 0.24 - 0.25 + 0.01) + (r === 0 ? 0.0 : 0.0) + 0.0, -0.05, sorte(s, [CREME, '#e0d0a8', '#d8c898'] as const), 'pano');
        void p;
        cx(g, 0.04, 0.03, 0.03, -0.32 + c * 0.21, 0.08 + r * 0.25, 0.12, '#a83a2a');
      }
  },
  'rolos-corda': (g, s) => {
    for (const [x, z, r] of [[-0.22, 0.1, 0.24], [0.2, 0.15, 0.2], [0.0, -0.22, 0.22]] as const) {
      const n = 4 + Math.floor(s() * 2);
      for (let k = 0; k < n; k++) ci(g, r, r, 0.06, x, k * 0.065, z, k % 2 ? '#c8a868' : '#b89858', 'palha', 12);
      ci(g, r * 0.45, r * 0.45, n * 0.065 + 0.01, x, 0, z, '#2a2418', 'liso', 8);
      cx(g, 0.03, 0.03, 0.3, x + r, 0.03, z + 0.1, '#c8a868', 'palha');
    }
  },
  'rolos-fio': (g, s) => {
    cx(g, 0.9, 0.05, 0.4, 0, 0.5, -0.05, MAD, 'madeira');
    for (const x of [-0.4, 0.4]) cx(g, 0.06, 0.55, 0.4, x, 0, -0.05, MAD_ESC, 'madeira');
    cx(g, 0.9, 0.04, 0.4, 0, 0.1, -0.05, MAD, 'madeira');
    const cores = ['#a83a2a', '#3a6a9a', '#c8962a', '#4a7a3a', '#6a3a7a', '#e8e0d0'];
    for (let k = 0; k < 6; k++) {
      const x = -0.34 + k * 0.136;
      const c = cores[k]!;
      ci(g, 0.02, 0.02, 0.2, x, 0.55, -0.05, MAD_CL, 'madeira', 6);
      ci(g, 0.06, 0.06, 0.12, x, 0.58 + s() * 0.02, -0.05, c, 'pano', 8);
      ci(g, 0.05, 0.05, 0.1, x, 0.14, -0.05 + (k % 2 ? 0.08 : -0.08), cores[(k + 3) % 6]!, 'pano', 8);
    }
    cx(g, 0.3, 0.2, 0.3, 0.0, 0.0, 0.3, '#d8c8a0', 'palha');
    ci(g, 0.07, 0.07, 0.1, -0.1, 0.2, 0.3, '#a83a2a', 'pano', 8);
    ci(g, 0.07, 0.07, 0.1, 0.1, 0.2, 0.3, '#3a6a9a', 'pano', 8);
  },
  'rosas-secando': (g, s) => {
    cx(g, 0.9, 0.04, 0.04, 0, 1.8, W + 0.12, MAD_ESC, 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.38 + k * 0.152;
      cx(g, 0.012, 0.1, 0.012, x, 1.7, W + 0.12, '#c8b888');
      cx(g, 0.015, 0.34, 0.015, x, 1.4, W + 0.12, '#4a6a2e');
      cx(g, 0.05, 0.03, 0.02, x + 0.03, 1.55, W + 0.12, '#4a7a3a');
      const c = sorte(s, ['#a8283a', '#c85a6a', '#8a2a3a', '#d87a8a'] as const);
      cx(g, 0.09, 0.09, 0.09, x, 1.32, W + 0.12, c, 'pano');
      cx(g, 0.05, 0.04, 0.05, x, 1.29, W + 0.12, tom2(c), 'pano');
    }
  },
  'sabao-cinza': (g, s) => {
    cx(g, 0.9, 0.05, 0.5, 0, 0.0, 0, MAD, 'madeira');
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3 - (r > 1 ? 1 : 0); c++) {
        const n = r > 1 ? 2 : 3;
        const x = (c - (n - 1) / 2) * 0.27 + (s() - 0.5) * 0.02;
        cx(g, 0.24, 0.1, 0.34, x, 0.05 + r * 0.1, 0.0, sorte(s, ['#8a8a84', '#9a9a92', '#7e7e78'] as const), 'pedra');
        cx(g, 0.2, 0.012, 0.28, x, 0.15 + r * 0.1, 0.0, '#a8a8a0');
      }
    cx(g, 0.3, 0.03, 0.2, 0.3, 0.05, 0.3, '#8a8a84', 'pedra');
  },
  'saco-milho': (g, s) => {
    cx(g, 0.5, 0.42, 0.42, 0, 0, -0.05, '#c8b078', 'pano');
    cx(g, 0.4, 0.14, 0.34, 0, 0.4, -0.05, '#b89c60', 'pano');
    cx(g, 0.34, 0.04, 0.28, 0, 0.5, -0.05, '#e8c038');
    for (let k = 0; k < 14; k++) cx(g, 0.04, 0.04, 0.04, (s() - 0.5) * 0.28, 0.52 + s() * 0.03, -0.05 + (s() - 0.5) * 0.22, '#f0c830');
    for (let k = 0; k < 12; k++) cx(g, 0.035, 0.03, 0.035, 0.2 + s() * 0.25, 0, 0.2 + s() * 0.25, '#f0c830');
    cx(g, 0.34, 0.03, 0.03, 0, 0.36, 0.17, '#7a5a30');
    ci(g, 0.04, 0.04, 0.18, -0.3, 0.0, 0.3, '#e8c038', 'liso', 6).rotation.z = 1.4;
  },
  'sacos-grao': sacos('#cbb27a', '#e0c880', 6),
  'sacos-moinho': (g, s) => {
    sacos('#e8e0d0', '#f8f4ec', 6)(g, s);
    for (let k = 0; k < 10; k++) cx(g, 0.1 + s() * 0.1, 0.012, 0.1 + s() * 0.08, (s() - 0.5) * 0.9, 0.0, 0.3 + s() * 0.15, '#f8f4ea');
  },
  'sandalias-banho': (g, s) => {
    cx(g, 0.8, 0.03, 0.5, 0, 0.0, 0, '#a89060', 'palha');
    for (let k = 0; k < 3; k++) {
      const x = -0.26 + k * 0.26;
      for (const dz of [-0.1, 0.12]) {
        cx(g, 0.14, 0.03, 0.34, x + (s() - 0.5) * 0.03, 0.03, dz * 0.4, '#d8b888', 'madeira');
        cx(g, 0.1, 0.02, 0.06, x, 0.06, dz * 0.4 - 0.08, '#8a5a32');
        cx(g, 0.02, 0.03, 0.12, x - 0.04, 0.06, dz * 0.4 + 0.02, '#8a5a32');
        cx(g, 0.02, 0.03, 0.12, x + 0.04, 0.06, dz * 0.4 + 0.02, '#8a5a32');
      }
    }
  },
  'sandalias-fila': (g, s) => {
    cx(g, 0.96, 0.05, 0.4, 0, 0.3, -0.1, MAD, 'madeira');
    cx(g, 0.96, 0.05, 0.4, 0, 0.0, -0.1, MAD, 'madeira');
    for (const x of [-0.46, 0.46]) cx(g, 0.05, 0.35, 0.4, x, 0.0, -0.1, MAD_ESC, 'madeira');
    for (const y of [0.05, 0.35])
      for (let k = 0; k < 5; k++) {
        const c = sorte(s, ['#d8b888', '#a87a48', '#c89858'] as const);
        const x = -0.38 + k * 0.19;
        cx(g, 0.12, 0.03, 0.3, x, y, -0.1, c, 'madeira');
        cx(g, 0.12, 0.02, 0.03, x, y + 0.03, -0.1, '#6a4a2a');
      }
  },
  'sandalias-parede': (g, s) => {
    cx(g, 0.9, 0.06, 0.06, 0, 1.4, W + 0.07, MAD_ESC, 'madeira');
    cx(g, 0.9, 0.06, 0.06, 0, 1.0, W + 0.07, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) {
      const x = -0.36 + k * 0.18;
      for (const y of [1.4, 1.0]) {
        if (s() < 0.1) continue;
        cx(g, 0.012, 0.1, 0.012, x, y - 0.1, W + 0.1, '#c8b888');
        cx(g, 0.12, 0.28, 0.025, x, y - 0.38, W + 0.1, sorte(s, ['#d8b888', '#b8884a'] as const), 'madeira');
        cx(g, 0.1, 0.02, 0.03, x, y - 0.18, W + 0.115, '#6a4a2a');
      }
    }
  },
  sela: (g) => {
    cx(g, 0.1, 0.6, 0.1, -0.25, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.6, 0.1, 0.25, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.64, 0.08, 0.14, 0, 0.55, 0, MAD, 'madeira');
    cx(g, 0.04, 0.3, 0.04, 0, 0.1, 0.0, MAD_ESC);
    // sela: assento de couro, abas, arção
    cx(g, 0.34, 0.1, 0.5, 0, 0.63, 0, '#7a4a2a', 'pano');
    cx(g, 0.12, 0.14, 0.12, 0, 0.7, -0.2, '#6a3a1e', 'pano');
    cx(g, 0.14, 0.1, 0.1, 0, 0.7, 0.2, '#6a3a1e', 'pano');
    cx(g, 0.1, 0.34, 0.5, -0.2, 0.34, 0.0, '#8a5a32', 'pano').rotation.z = -0.15;
    cx(g, 0.1, 0.34, 0.5, 0.2, 0.34, 0.0, '#8a5a32', 'pano').rotation.z = 0.15;
    for (const x of [-0.25, 0.25]) {
      cx(g, 0.03, 0.2, 0.03, x, 0.1, 0.12, FERRO, 'metal');
      cx(g, 0.1, 0.03, 0.1, x, 0.1, 0.12, FERRO, 'metal');
    }
    cx(g, 0.36, 0.04, 0.04, 0, 0.62, 0.26, BRONZE, 'metal');
    cx(g, 0.5, 0.03, 0.08, 0, 0.4, -0.1, '#a83a2a', 'pano');
  },
  'selo-lei-parede': (g) => {
    cx(g, 0.5, 0.64, 0.04, 0, 1.1, W + 0.03, MAD_ESC, 'madeira');
    cx(g, 0.42, 0.56, 0.02, 0, 1.14, W + 0.055, '#e8dcc0', 'pano');
    for (let k = 0; k < 5; k++) cx(g, 0.3, 0.015, 0.01, 0, 1.6 - k * 0.07, W + 0.07, '#2a2a3a');
    ci(g, 0.09, 0.09, 0.03, 0, 1.0, W + 0.07, '#a82a2a', 'liso', 12).rotation.x = Math.PI / 2;
    ci(g, 0.05, 0.05, 0.035, 0, 1.0, W + 0.08, '#8a1a1a', 'liso', 10).rotation.x = Math.PI / 2;
    cx(g, 0.02, 0.22, 0.01, -0.04, 0.78, W + 0.07, '#a82a2a');
    cx(g, 0.02, 0.22, 0.01, 0.04, 0.78, W + 0.07, '#a82a2a');
    ci(g, 0.04, 0.04, 0.05, 0.0, 1.62, W + 0.06, BRONZE, 'metal', 8).rotation.x = Math.PI / 2;
  },
  'sementes-aves': (g, s) => {
    cx(g, 0.8, 0.05, 0.6, 0, 0.35, 0, MAD, 'madeira');
    for (const x of [-0.35, 0.35]) {
      cx(g, 0.06, 0.38, 0.06, x, 0, -0.22, MAD_ESC, 'madeira');
      cx(g, 0.06, 0.38, 0.06, x, 0, 0.22, MAD_ESC, 'madeira');
    }
    for (let k = 0; k < 3; k++) {
      const x = -0.25 + k * 0.25;
      ci(g, 0.1, 0.07, 0.07, x, 0.4, 0.05, '#a8683a', 'liso', 10);
      ci(g, 0.085, 0.085, 0.01, x, 0.46, 0.05, sorte(s, ['#d8b860', '#c89840', '#e8d890'] as const));
      for (let j = 0; j < 4; j++) cx(g, 0.02, 0.015, 0.02, x + (s() - 0.5) * 0.18, 0.4, 0.05 + (s() - 0.5) * 0.2, '#d8b860');
    }
    // gaiola pequena ao lado
    cx(g, 0.2, 0.02, 0.18, 0.0, 0.0, 0.38, '#8a6a4a', 'madeira');
    for (let k = 0; k < 5; k++) cx(g, 0.01, 0.2, 0.01, -0.08 + k * 0.04, 0.02, 0.38 + 0.08, '#4a4a52');
    cx(g, 0.04, 0.04, 0.04, 0.0, 0.04, 0.38, '#e8c030');
  },
  'sementes-saquinhos': (g, s) => {
    cx(g, 0.9, 0.05, 0.5, 0, 0.3, -0.05, MAD, 'madeira');
    for (const x of [-0.4, 0.4]) cx(g, 0.06, 0.32, 0.5, x, 0, -0.05, MAD_ESC, 'madeira');
    for (const y of [0.35, 0.0]) {
      if (y === 0.0) cx(g, 0.9, 0.04, 0.5, 0, 0.0, -0.05, MAD, 'madeira');
      for (let k = 0; k < 6; k++) {
        const x = -0.34 + k * 0.136;
        const c = sorte(s, ['#c8b078', '#d8c898', '#b89c60', '#c8a888'] as const);
        const base = y === 0.0 ? 0.04 : 0.35;
        cx(g, 0.11, 0.1 + s() * 0.03, 0.09, x, base, -0.05 + (y === 0 ? 0 : 0), c, 'pano');
        cx(g, 0.07, 0.04, 0.06, x, base + 0.11, -0.05, c, 'pano');
        cx(g, 0.09, 0.012, 0.01, x, base + 0.1, 0.0, '#8a5a32');
      }
    }
  },
  'serpentes-bronze': (g, s) => {
    ci(g, 0.3, 0.34, 0.1, 0, 0, -0.05, PEDRA, 'pedra', 12);
    ci(g, 0.22, 0.26, 0.08, 0, 0.1, -0.05, '#c8c0b0', 'pedra', 12);
    // dois bichos enrolados no cajado
    cx(g, 0.05, 1.3, 0.05, 0, 0.18, -0.05, '#6a4a2a', 'madeira');
    for (let k = 0; k < 9; k++) {
      const a = k * 1.1;
      const y = 0.25 + k * 0.11;
      cx(g, 0.07, 0.07, 0.07, Math.cos(a) * 0.07, y, -0.05 + Math.sin(a) * 0.07, BRONZE, 'metal');
      cx(g, 0.07, 0.07, 0.07, -Math.cos(a) * 0.07, y + 0.05, -0.05 - Math.sin(a) * 0.07, '#b88a28', 'metal');
    }
    cx(g, 0.1, 0.06, 0.12, 0.05, 1.3, -0.0, BRONZE, 'metal');
    cx(g, 0.1, 0.06, 0.12, -0.05, 1.38, -0.1, '#b88a28', 'metal');
    brilho(g, 0.02, 0.02, 0.01, 0.08, 1.34, 0.06, '#e8e8e8');
    // cobrinha no chão
    for (let k = 0; k < 6; k++) cx(g, 0.06, 0.05, 0.06, -0.3 + k * 0.05 * (1 + s() * 0.1), 0.1, 0.3 + Math.sin(k) * 0.05, BRONZE, 'metal');
  },
  'serrote-parede': (g) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.55, W + 0.07, MAD_ESC, 'madeira');
    cx(g, 0.7, 0.12, 0.015, -0.05, 1.2, W + 0.08, '#a8a8b0', 'metal').rotation.z = -0.05;
    for (let k = 0; k < 20; k++) cx(g, 0.018, 0.02, 0.015, -0.38 + k * 0.035, 1.18, W + 0.08, '#8a8a92', 'metal');
    cx(g, 0.14, 0.18, 0.04, 0.38, 1.17, W + 0.08, MAD, 'madeira');
    cx(g, 0.05, 0.1, 0.05, 0.38, 1.2, W + 0.085, MAD_ESC);
    for (const x of [-0.3, 0.2]) cx(g, 0.04, 0.12, 0.06, x, 1.0, W + 0.05, MAD_ESC, 'madeira');
  },
  'serrotes-parede': (g, s) => {
    for (const [y, c] of [[1.5, '#a8a8b0'], [1.15, '#9898a0'], [0.8, '#b0b0b8']] as const) {
      cx(g, 0.62, 0.1 - s() * 0.02, 0.015, -0.1, y, W + 0.08, c, 'metal');
      for (let k = 0; k < 16; k++) cx(g, 0.018, 0.02, 0.015, -0.38 + k * 0.035, y - 0.02, W + 0.08, '#7a7a82', 'metal');
      cx(g, 0.14, 0.16, 0.04, 0.32, y - 0.03, W + 0.08, MAD, 'madeira');
      cx(g, 0.06, 0.04, 0.05, 0.33, y + 0.03, W + 0.1, FERRO);
    }
    for (const x of [-0.4, 0.4]) cx(g, 0.05, 0.9, 0.04, x, 0.75, W + 0.04, MAD_ESC, 'madeira');
  },
  'sino-leilao': (g) => {
    for (const x of [-0.35, 0.35]) cx(g, 0.07, 1.5, 0.07, x, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.08, 0.1, 0, 1.45, -0.1, MAD, 'madeira');
    cx(g, 0.05, 0.14, 0.05, 0, 1.33, -0.1, FERRO, 'metal');
    ci(g, 0.06, 0.18, 0.28, 0, 1.06, -0.1, BRONZE, 'metal', 12);
    ci(g, 0.19, 0.2, 0.03, 0, 1.03, -0.1, '#b88a28', 'metal', 12);
    ci(g, 0.04, 0.04, 0.08, 0, 0.95, -0.1, FERRO, 'metal', 8);
    cx(g, 0.02, 0.5, 0.02, 0.0, 0.5, 0.2, '#c8b888').rotation.x = 0.0;
    cx(g, 0.02, 0.5, 0.02, 0.0, 0.9, -0.1, '#c8b888');
    cx(g, 0.08, 0.06, 0.08, 0.0, 0.42, -0.1, '#a83a2a', 'pano');
    cx(g, 0.5, 0.2, 0.5, 0, 0.0, 0.25, MAD, 'madeira');
    cx(g, 0.2, 0.06, 0.12, 0.1, 0.2, 0.25, '#8a5a32', 'madeira'); // martelo do leiloeiro
    cx(g, 0.04, 0.2, 0.04, 0.1, 0.2, 0.25, MAD_CL, 'madeira').rotation.z = 0.5;
  },
  'suporte-armas': (g, s) => {
    cx(g, 0.96, 0.1, 0.34, 0, 0.0, -0.2, MAD_ESC, 'madeira');
    cx(g, 0.96, 0.06, 0.06, 0, 0.7, -0.35, MAD, 'madeira');
    cx(g, 0.96, 0.06, 0.06, 0, 1.2, -0.35, MAD, 'madeira');
    for (const x of [-0.44, 0.44]) cx(g, 0.07, 1.3, 0.07, x, 0, -0.35, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      const h = 1.5 + s() * 0.2;
      cx(g, 0.03, h, 0.03, x, 0.1, -0.3, '#9a6a3a', 'madeira');
      cx(g, 0.07, 0.18, 0.02, x, 0.1 + h, -0.3, '#c8c8d0', 'metal');
      cx(g, 0.1, 0.03, 0.04, x, 0.1 + h - 0.04, -0.3, FERRO, 'metal');
    }
    for (let k = 0; k < 2; k++) {
      cx(g, 0.07, 0.6, 0.02, -0.15 + k * 0.3, 0.75, -0.2, '#c8c8d0', 'metal');
      cx(g, 0.18, 0.04, 0.04, -0.15 + k * 0.3, 0.73, -0.2, BRONZE, 'metal');
      cx(g, 0.04, 0.12, 0.04, -0.15 + k * 0.3, 0.6, -0.2, '#6a3a1e', 'pano');
    }
  },
  'suporte-escudo': (g) => {
    cx(g, 0.6, 0.06, 0.4, 0, 0.0, 0.0, MAD_ESC, 'madeira');
    cx(g, 0.1, 0.5, 0.06, 0, 0.06, -0.12, MAD, 'madeira');
    cx(g, 0.5, 0.06, 0.06, 0, 0.5, -0.12, MAD, 'madeira');
    escudo(g, 0, 0.55, 0.0, 0.34, '#a83a2a');
    cx(g, 0.5, 0.04, 0.02, 0, 0.56, 0.08, BRONZE, 'metal');
    cx(g, 0.04, 0.5, 0.02, 0, 0.3, 0.08, BRONZE, 'metal');
    cx(g, 0.04, 0.2, 0.04, 0.25, 0.06, 0.15, '#c8c8d0', 'metal').rotation.z = -0.3;
  },
  'tabela-corridas': (g, s) => {
    cx(g, 0.96, 0.8, 0.05, 0, 1.0, W + 0.03, MAD_ESC, 'madeira');
    cx(g, 0.88, 0.72, 0.02, 0, 1.04, W + 0.06, '#2e3a2e', 'pano');
    for (let k = 0; k < 6; k++) {
      cx(g, 0.84, 0.01, 0.01, 0, 1.12 + k * 0.1, W + 0.075, '#e8e8e0');
      cx(g, 0.2 + s() * 0.2, 0.025, 0.01, -0.3, 1.14 + k * 0.1, W + 0.08, '#f0e8d0');
      cx(g, 0.05, 0.05, 0.01, 0.3, 1.13 + k * 0.1, W + 0.08, sorte(s, ['#a83a2a', '#3a6a9a', '#e8c038', '#4a7a3a'] as const));
    }
    cx(g, 0.01, 0.7, 0.01, 0.12, 1.04, W + 0.075, '#e8e8e0');
    cx(g, 0.5, 0.03, 0.06, 0, 0.96, W + 0.08, MAD, 'madeira');
    cx(g, 0.1, 0.02, 0.03, 0.1, 0.99, W + 0.1, '#f0f0e8');
  },
  'tabuas-bronze': (g, s) => {
    for (let k = 0; k < 4; k++) {
      const x = -0.3 + k * 0.2;
      const t = cx(g, 0.34, 0.5 + s() * 0.1, 0.03, x, 0.02, -0.1 + k * 0.03, k % 2 ? BRONZE : '#b88a28', 'metal');
      t.rotation.x = -0.12;
      for (let j = 0; j < 5; j++) cx(g, 0.2 + s() * 0.1, 0.015, 0.01, x, 0.12 + j * 0.08, -0.07 + k * 0.03, '#6a4a18');
      cx(g, 0.34, 0.03, 0.05, x, 0.0, -0.08 + k * 0.03, MAD_ESC);
    }
    cx(g, 0.8, 0.04, 0.3, 0, 0.0, -0.1, MAD, 'madeira');
    cx(g, 0.3, 0.3, 0.03, 0.15, 0.04, 0.3, BRONZE, 'metal').rotation.x = -1.4;
  },
  'tabuas-curvas': (g, s) => {
    for (let k = 0; k < 5; k++) {
      const x = -0.34 + k * 0.17;
      for (let j = 0; j < 5; j++) {
        const t = j / 4;
        cx(g, 0.1, 0.06, 0.14, x, 0.05 + Math.sin(t * Math.PI * 0.8) * 0.5, -0.3 + t * 0.55 * 1.0, MAD_CL, 'madeira').rotation.x = -0.5 + t * 0.5 + (s() - 0.5) * 0.05;
      }
    }
    cx(g, 0.9, 0.05, 0.05, 0, 0.0, 0.05, MAD_ESC);
    cx(g, 0.9, 0.05, 0.05, 0, 0.0, -0.3, MAD_ESC);
  },
  'tabuas-empilhadas': (g, s) => {
    for (let k = 0; k < 8; k++) {
      const w = 0.7 + s() * 0.2;
      cx(g, w, 0.07, 0.4 + s() * 0.06, (s() - 0.5) * 0.06, 0.02 + k * 0.075, 0, k % 3 ? MAD_CL : MAD, 'madeira');
      if (k % 3 === 2) for (const x of [-0.3, 0.3]) cx(g, 0.06, 0.03, 0.5, x, 0.02 + k * 0.075 + 0.07, 0, MAD_ESC);
    }
    for (const x of [-0.3, 0.3]) cx(g, 0.07, 0.04, 0.5, x, 0.0, 0, MAD_ESC);
    cx(g, 0.1, 1.1, 0.03, 0.4, 0.0, 0.3, '#d8b878', 'madeira').rotation.z = -0.1;
  },
  'tabuas-leis': (g, s) => {
    cx(g, 0.96, 1.3, 0.05, 0, 0.7, W + 0.03, '#5a4030', 'madeira');
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++) {
        const x = -0.3 + c * 0.3;
        const y = 1.65 - r * 0.3;
        cx(g, 0.24, 0.26, 0.015, x, y - 0.26, W + 0.065, '#b88a28', 'metal');
        for (let j = 0; j < 4; j++) cx(g, 0.16 + s() * 0.04, 0.012, 0.01, x, y - 0.06 - j * 0.045, W + 0.075, '#4a3418');
      }
    cx(g, 1.0, 0.06, 0.1, 0, 0.0, W + 0.05, PEDRA, 'pedra');
  },
  'tabuleiro-paes': (g, s) => {
    cx(g, 0.86, 0.04, 0.6, 0, 0.55, 0, MAD_CL, 'madeira');
    for (const z of [-0.28, 0.28]) cx(g, 0.86, 0.06, 0.04, 0, 0.59, z, MAD, 'madeira');
    for (const x of [-0.43, 0.43]) cx(g, 0.04, 0.06, 0.6, x, 0.59, 0, MAD, 'madeira');
    cx(g, 0.04, 0.55, 0.04, -0.36, 0.0, 0, MAD_ESC, 'madeira').rotation.x = 0.3;
    cx(g, 0.04, 0.55, 0.04, 0.36, 0.0, 0, MAD_ESC, 'madeira').rotation.x = 0.3;
    cx(g, 0.04, 0.55, 0.04, -0.36, 0.0, 0, MAD_ESC, 'madeira').rotation.x = -0.3;
    cx(g, 0.04, 0.55, 0.04, 0.36, 0.0, 0, MAD_ESC, 'madeira').rotation.x = -0.3;
    cx(g, 0.8, 0.02, 0.5, 0, 0.59, 0, '#f0e8d8', 'pano');
    for (let k = 0; k < 8; k++) {
      const x = -0.3 + (k % 4) * 0.2;
      const z = k < 4 ? -0.12 : 0.14;
      const c = sorte(s, ['#c8883a', '#d89848', '#b87830'] as const);
      cx(g, 0.16, 0.08, 0.14, x, 0.61, z, c, 'pano');
      cx(g, 0.12, 0.04, 0.1, x, 0.68, z, '#dca458', 'pano');
      cx(g, 0.1, 0.01, 0.01, x, 0.72, z, '#f0d898');
    }
  },
  'tacho-cera': (g) => {
    for (const a of [0, 1, 2]) {
      const ang = (a / 3) * Math.PI * 2;
      cx(g, 0.05, 0.3, 0.05, Math.cos(ang) * 0.18, 0, Math.sin(ang) * 0.18, FERRO, 'metal').rotation.z = Math.cos(ang) * 0.2;
    }
    ci(g, 0.3, 0.2, 0.28, 0, 0.3, 0, BRONZE, 'metal', 14);
    ci(g, 0.27, 0.27, 0.02, 0, 0.56, 0, '#e8c038', 'liso', 14);
    brilho(g, 0.5, 0.012, 0.5, 0, 0.58, 0, '#f0cc48');
    ci(g, 0.31, 0.31, 0.04, 0, 0.56, 0, '#b88a28', 'metal', 14);
    cx(g, 0.04, 0.5, 0.04, 0.1, 0.4, 0, MAD_CL, 'madeira').rotation.z = -0.5;
    fogo(g, 0, 0.1, 0.0, 0.8);
    cx(g, 0.2, 0.08, 0.14, 0.3, 0.0, 0.3, '#e8c038');
    cx(g, 0.16, 0.06, 0.12, 0.3, 0.08, 0.3, '#f0d868');
  },
  'tambores-musica': (g, s) => {
    for (const [x, z, r, h, c] of [[-0.22, 0.05, 0.22, 0.4, '#a85a2a'], [0.22, 0.1, 0.17, 0.3, '#8a4a2a'], [0.0, -0.25, 0.14, 0.5, '#6a3a1e']] as const) {
      ci(g, r, r * 0.92, h, x, 0, z, c, 'madeira', 12);
      ci(g, r * 1.02, r * 1.02, 0.03, x, h - 0.02, z, '#e8dcc0', 'pano', 12);
      ci(g, r * 1.02, r * 1.02, 0.03, x, 0.0, z, FERRO, 'metal', 12);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        cx(g, 0.02, h * 0.9, 0.02, x + Math.cos(a) * r, 0.03, z + Math.sin(a) * r, '#d8c8a0');
      }
    }
    for (const x of [-0.1, 0.02]) ciDeitado(g, 0.012, 0.3, x, 0.42 + s() * 0.0, 0.0, MAD_CL, 'madeira');
    cx(g, 0.04, 0.04, 0.04, -0.1, 0.4, 0.0, '#c8b888');
  },
  'tanque-divisor': (g) => {
    cx(g, 1.0, 0.5, 0.1, 0, 0.0, -0.4, PEDRA, 'pedra');
    cx(g, 1.0, 0.5, 0.1, 0, 0.0, 0.4, PEDRA, 'pedra');
    cx(g, 0.1, 0.5, 0.8, -0.45, 0.0, 0.0, PEDRA, 'pedra');
    cx(g, 0.1, 0.5, 0.8, 0.45, 0.0, 0.0, PEDRA, 'pedra');
    cx(g, 0.8, 0.46, 0.7, 0, 0.0, 0.0, '#3a6a9a');
    brilho(g, 0.8, 0.02, 0.7, 0, 0.42, 0.0, '#58a0d8');
    cx(g, 0.07, 0.6, 0.72, 0, 0.0, 0.0, '#8a8a84', 'pedra');
    cx(g, 0.1, 0.04, 0.72, 0, 0.58, 0.0, MAD_ESC, 'madeira');
    cx(g, 0.2, 0.04, 0.16, -0.2, 0.4, 0.0, '#a8d8f0');
    ci(g, 0.04, 0.04, 0.12, 0.36, 0.5, -0.4, BRONZE, 'metal', 8);
    cx(g, 0.04, 0.03, 0.14, 0.36, 0.58, -0.34, BRONZE, 'metal');
    brilho(g, 0.03, 0.2, 0.03, 0.36, 0.38, -0.3, '#8ac8f0');
  },
  'tanque-frio': (g, s) => {
    cx(g, 1.0, 0.56, 0.12, 0, 0.0, -0.4, PEDRA, 'pedra');
    cx(g, 1.0, 0.56, 0.12, 0, 0.0, 0.4, '#c8c0b0', 'pedra');
    cx(g, 0.12, 0.56, 0.68, -0.44, 0.0, 0.0, PEDRA, 'pedra');
    cx(g, 0.12, 0.56, 0.68, 0.44, 0.0, 0.0, PEDRA, 'pedra');
    cx(g, 0.76, 0.5, 0.68, 0, 0.0, 0.0, '#2a6a9a');
    brilho(g, 0.76, 0.02, 0.68, 0, 0.5, 0.0, '#6ac0e8');
    for (let k = 0; k < 4; k++) cx(g, 0.12, 0.04, 0.1, (s() - 0.5) * 0.5, 0.52, (s() - 0.5) * 0.4, '#d8f0fa');
    for (let k = 0; k < 3; k++) cx(g, 0.2, 0.06, 0.12, 0.0, k * 0.1, 0.46 + k * 0.08 - 0.12, '#a8a090', 'pedra');
    cx(g, 0.1, 0.4, 0.1, -0.36, 0.56, 0.38, '#8a8a84', 'pedra');
  },
  'tecidos-coloridos': (g, s) => {
    cx(g, 0.96, 0.05, 0.5, 0, 0.0, -0.05, MAD, 'madeira');
    cx(g, 0.96, 0.05, 0.5, 0, 0.45, -0.05, MAD, 'madeira');
    for (const x of [-0.45, 0.45]) cx(g, 0.06, 0.55, 0.5, x, 0.0, -0.05, MAD_ESC, 'madeira');
    const cores = ['#a83a2a', '#3a6a9a', '#6a3a7a', '#c8962a', '#4a7a3a', '#d8c8a0', '#c86a8a'];
    for (const y of [0.05, 0.5])
      for (let k = 0; k < 5; k++) cx(g, 0.16, 0.18 + s() * 0.12, 0.34, -0.34 + k * 0.17, y, -0.05, cores[(k + (y > 0.3 ? 3 : 0)) % 7]!, 'pano');
    cx(g, 0.9, 0.04, 0.04, 0, 1.6, W + 0.14, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) {
      const c = cores[(k * 2) % 7]!;
      cx(g, 0.16, 0.8, 0.02, -0.34 + k * 0.17, 0.84, W + 0.14, c, 'pano');
      cx(g, 0.16, 0.04, 0.02, -0.34 + k * 0.17, 0.84, W + 0.15, tom2(c), 'pano');
    }
  },
  'telescopio-dourado': telescopio(0.8, BRONZE, '#f0c848'),
  'telescopio-grande': telescopio(1.1, '#5a4a3a', BRONZE, 1.15),
  'telescopio-pequeno': telescopio(0.5, '#8a6a4a', BRONZE, 0.7),
  'tesouras-parede': (g, s) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.6, W + 0.07, MAD_ESC, 'madeira');
    for (let k = 0; k < 3; k++) {
      const x = -0.28 + k * 0.28;
      const y = 1.6 - 0.04 - 0.4 - s() * 0.05;
      cx(g, 0.04, 0.5, 0.015, x - 0.03, y, W + 0.09, '#b0b0b8', 'metal').rotation.z = -0.12;
      cx(g, 0.04, 0.5, 0.015, x + 0.03, y, W + 0.095, '#9a9aa2', 'metal').rotation.z = 0.12;
      ci(g, 0.04, 0.04, 0.02, x - 0.03, y - 0.02, W + 0.09, FERRO, 'metal', 8).rotation.x = Math.PI / 2;
      ci(g, 0.04, 0.04, 0.02, x + 0.03, y - 0.02, W + 0.1, FERRO, 'metal', 8).rotation.x = Math.PI / 2;
      cx(g, 0.01, 0.06, 0.01, x, 1.58, W + 0.09, '#c8b888');
    }
  },
  'tigela-moedas': (g, s) => {
    ci(g, 0.14, 0.18, 0.5, 0, 0, 0, PEDRA, 'pedra', 10);
    ci(g, 0.3, 0.3, 0.05, 0, 0.5, 0, '#c8c0b0', 'pedra', 12);
    ci(g, 0.26, 0.16, 0.14, 0, 0.55, 0, BRONZE, 'metal', 14);
    ci(g, 0.23, 0.23, 0.01, 0, 0.66, 0, '#f0c848', 'metal', 14);
    for (let k = 0; k < 12; k++) {
      const a = s() * 6.28;
      const r = s() * 0.18;
      ci(g, 0.035, 0.035, 0.012, Math.cos(a) * r, 0.67 + s() * 0.03, Math.sin(a) * r, k % 3 ? '#f4d058' : '#e8e8e0', 'metal', 8).rotation.z = (s() - 0.5) * 0.6;
    }
    for (let k = 0; k < 4; k++) ci(g, 0.035, 0.035, 0.012, 0.3 + k * 0.01, 0.0 + k * 0.012, 0.3, '#f4d058', 'metal', 8);
  },
  'tina-amarela': tina('#e8c038'),
  'tina-azul': tina('#3a6ac8'),
  'tina-cal': tina('#f0ece0', '#8a6a46', (g) => {
    cx(g, 0.05, 0.4, 0.05, -0.35, 0.0, -0.3, MAD_CL, 'madeira').rotation.z = 0.2;
    cx(g, 0.14, 0.14, 0.04, -0.4, 0.4, -0.3, '#d8d4c8', 'pedra');
    for (let k = 0; k < 3; k++) cx(g, 0.1, 0.07, 0.1, 0.32 + k * 0.03, 0.0, 0.36 - k * 0.1, '#e8e4d8', 'pedra');
  }),
  'tina-vermelha': tina('#b8282a'),
  'tinteiro-azul': (g) => {
    cx(g, 0.5, 0.05, 0.4, 0, 0.5, 0, MAD, 'madeira');
    for (const [x, z] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]] as const) cx(g, 0.05, 0.5, 0.05, x, 0, z, MAD_ESC, 'madeira');
    ci(g, 0.09, 0.12, 0.14, 0, 0.55, 0, '#2a4a8a', 'liso', 10);
    ci(g, 0.06, 0.06, 0.015, 0, 0.69, 0, '#4a7ad8', 'liso', 10);
    brilho(g, 0.1, 0.01, 0.1, 0, 0.7, 0, '#4a7ad8');
    cx(g, 0.016, 0.34, 0.016, 0.1, 0.62, 0.0, '#f0e8d0').rotation.z = -0.4;
    cx(g, 0.3, 0.01, 0.2, -0.05, 0.55, 0.12, '#f0e8d0', 'pano');
    ci(g, 0.03, 0.04, 0.05, 0.18, 0.55, 0.1, '#8a6a3a');
  },
  'toalhas-barbeiro': (g, s) => {
    cx(g, 0.9, 0.04, 0.04, 0, 1.2, W + 0.15, MAD_ESC, 'madeira');
    for (const x of [-0.4, 0.4]) cx(g, 0.04, 0.04, 0.14, x, 1.2, W + 0.08, MAD_ESC);
    for (let k = 0; k < 4; k++) {
      const c = k % 2 ? '#e8e0d0' : '#c8d8e8';
      cx(g, 0.2, 0.5 + s() * 0.1, 0.03, -0.3 + k * 0.2, 0.65, W + 0.15, c, 'pano');
      cx(g, 0.2, 0.04, 0.035, -0.3 + k * 0.2, 0.7, W + 0.15, '#a83a2a', 'pano');
    }
    cx(g, 0.5, 0.05, 0.3, 0, 0.0, 0.1, MAD, 'madeira');
    pilhaToalhas(g, 0, 0.05, 0.1, ['#f0ece0', '#c8d8e8'], 5);
    cx(g, 0.1, 0.1, 0.1, 0.35, 0.0, 0.2, '#d8b888', 'pano');
  },
  'toalhas-mornas': (g) => {
    cx(g, 0.8, 0.05, 0.6, 0, 0.45, 0, MAD, 'madeira');
    for (const x of [-0.38, 0.38]) for (const z of [-0.25, 0.25]) cx(g, 0.05, 0.45, 0.05, x, 0, z, MAD_ESC, 'madeira');
    ci(g, 0.2, 0.17, 0.2, -0.18, 0.5, 0.0, BRONZE, 'metal', 12);
    brilho(g, 0.3, 0.012, 0.3, -0.18, 0.7, 0.0, '#a8d8f0');
    for (let k = 0; k < 3; k++) brilho(g, 0.015, 0.1 + k * 0.03, 0.015, -0.22 + k * 0.04, 0.72, 0.0, '#f0f8ff');
    pilhaToalhas(g, 0.2, 0.5, 0.0, ['#f4ecdc', '#e8d8b8'], 6);
    cx(g, 0.2, 0.03, 0.22, 0.2, 0.86, 0.0, '#f8f0e0', 'pano');
    for (let k = 0; k < 2; k++) brilho(g, 0.02, 0.08, 0.02, 0.15 + k * 0.1, 0.9, 0.0, '#e8f0f8');
    cx(g, 0.5, 0.04, 0.04, 0, 0.2, 0.3, MAD_CL, 'madeira');
  },
  'toalhas-termas': (g, s) => {
    cx(g, 0.96, 0.05, 0.4, 0, 0.0, -0.1, MAD, 'madeira');
    for (const x of [-0.46, 0.46]) cx(g, 0.05, 1.0, 0.4, x, 0.0, -0.1, MAD_ESC, 'madeira');
    for (const y of [0.4, 0.8]) cx(g, 0.96, 0.05, 0.4, 0, y, -0.1, MAD, 'madeira');
    const cores = ['#f0ece0', '#c8d8e8', '#e8d8b8', '#d8e8d8'];
    for (const y of [0.05, 0.45, 0.85]) {
      pilhaToalhas(g, -0.2, y, -0.1, cores, 4 + Math.floor(s() * 2));
      pilhaToalhas(g, 0.2, y, -0.1, cores.slice(1), 3 + Math.floor(s() * 3));
    }
  },
  'tocha-salao': (g) => {
    cx(g, 0.1, 0.14, 0.14, 0, 1.2, W + 0.07, FERRO, 'metal');
    cx(g, 0.05, 0.5, 0.05, 0, 1.2, W + 0.15, MAD_ESC, 'madeira').rotation.x = -0.2;
    ci(g, 0.09, 0.05, 0.12, 0, 1.64, W + 0.2, FERRO, 'metal', 8);
    fogo(g, 0, 1.78, W + 0.2, 1.1);
    brilho(g, 0.08, 0.1, 0.08, 0.0, 1.9, W + 0.2, '#ffe070');
    cx(g, 0.1, 0.03, 0.2, 0, 1.12, W + 0.1, FERRO, 'metal');
  },
  tocheiro: (g) => {
    ci(g, 0.2, 0.24, 0.05, 0, 0, 0, FERRO, 'metal', 10);
    ci(g, 0.04, 0.06, 1.1, 0, 0.05, 0, '#5a5a62', 'metal', 8);
    ci(g, 0.07, 0.09, 0.05, 0, 0.5, 0, FERRO, 'metal', 8);
    ci(g, 0.2, 0.08, 0.14, 0, 1.15, 0, '#3a3a42', 'metal', 12);
    ci(g, 0.21, 0.21, 0.03, 0, 1.28, 0, BRONZE, 'metal', 12);
    ci(g, 0.17, 0.17, 0.03, 0, 1.28, 0, '#2a2a2a', 'liso', 12);
    fogo(g, 0, 1.3, 0, 1.4);
    for (let k = 0; k < 3; k++) cx(g, 0.03, 0.2, 0.03, Math.cos(k * 2.1) * 0.22, 1.28, Math.sin(k * 2.1) * 0.22, FERRO, 'metal');
  },
  'tocheiro-tumba': (g) => {
    cx(g, 0.5, 0.1, 0.5, 0, 0.0, 0, '#6a6a70', 'pedra');
    cx(g, 0.36, 0.1, 0.36, 0, 0.1, 0, '#7a7a80', 'pedra');
    cx(g, 0.18, 0.7, 0.18, 0, 0.2, 0, '#8a8a90', 'pedra');
    for (const y of [0.5, 0.74]) cx(g, 0.24, 0.05, 0.24, 0, y, 0, '#5a5a60', 'pedra');
    cx(g, 0.4, 0.08, 0.4, 0, 0.9, 0, '#4a4a50', 'pedra');
    for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]] as const) cx(g, 0.05, 0.1, 0.05, x, 0.98, z, '#4a4a50', 'pedra');
    cx(g, 0.28, 0.04, 0.28, 0, 0.98, 0, '#1a1a1e');
    fogo(g, 0, 1.0, 0, 1.2);
    brilho(g, 0.08, 0.1, 0.08, 0, 1.2, 0.0, '#80b8ff');
  },
  'toldos-enrolados': (g, s) => {
    for (let k = 0; k < 4; k++) {
      const c = sorte(s, ['#a83a2a', '#e8e0d0', '#3a6a9a', '#c8962a'] as const);
      const r = ciDeitado(g, 0.1, 0.9, 0, 0.0 + (k > 1 ? 0.17 : 0), -0.25 + (k % 2) * 0.3, c, 'pano');
      void r;
      ciDeitado(g, 0.022, 1.0, 0, (k > 1 ? 0.17 : 0) + 0.08, -0.25 + (k % 2) * 0.3, MAD_CL, 'madeira');
      for (const x of [-0.25, 0.25]) cx(g, 0.03, 0.2, 0.03, x, 0.0 + (k > 1 ? 0.17 : 0), -0.25 + (k % 2) * 0.3 + 0.0, '#c8b888');
    }
    cx(g, 0.3, 0.02, 0.2, 0.0, 0.34, 0.1, '#a83a2a', 'pano').rotation.x = 0.0;
  },
  'tonel-trastevere': (g) => {
    for (const x of [-0.25, 0.25]) cx(g, 0.1, 0.1, 0.7, x, 0.0, 0.0, MAD_ESC, 'madeira');
    const t = ci(g, 0.36, 0.36, 0.8, 0, 0.0, 0, '#9a6a3a', 'madeira', 16);
    t.rotation.z = Math.PI / 2;
    t.position.y = 0.46;
    for (const x of [-0.32, -0.12, 0.12, 0.32]) {
      const a = ci(g, 0.42 + (Math.abs(x) < 0.2 ? 0.02 : -0.02), 0.42, 0.04, x, 0.0, 0, FERRO, 'metal', 16);
      a.rotation.z = Math.PI / 2;
      a.position.set(x, 0.46, 0);
    }
    for (const x of [-0.41, 0.41]) {
      const c = ci(g, 0.3, 0.3, 0.02, x, 0.0, 0, '#7a4a26', 'madeira', 16);
      c.rotation.z = Math.PI / 2;
      c.position.set(x, 0.46, 0);
    }
    torneira(g, 0.0, 0.2, 0.36);
    cx(g, 0.1, 0.1, 0.04, 0.0, 0.8, 0.0, '#5a3a1e'); // batoque
    cx(g, 0.12, 0.08, 0.08, 0.0, 0.76, 0.0, '#8a5a30', 'madeira');
  },
  'torno-pe': (g) => {
    for (const x of [-0.4, 0.4]) {
      cx(g, 0.08, 0.5, 0.5, x, 0.0, 0, MAD_ESC, 'madeira');
      cx(g, 0.08, 0.45, 0.08, x, 0.5, 0, MAD_ESC, 'madeira');
    }
    cx(g, 0.1, 0.06, 0.06, 0, 0.9, 0.0, FERRO, 'metal');
    cx(g, 0.8, 0.06, 0.3, 0, 0.5, 0, MAD, 'madeira');
    // peça sendo torneada (cilindro deitado), corda e pedal
    ciDeitado(g, 0.08, 0.5, 0, 0.55, 0, '#d8b878', 'madeira');
    cx(g, 0.08, 0.1, 0.08, -0.3, 0.57, 0.0, FERRO, 'metal');
    cx(g, 0.08, 0.1, 0.08, 0.3, 0.57, 0.0, FERRO, 'metal');
    cx(g, 0.012, 0.5, 0.012, 0.15, 0.0, 0.1, '#c8b888');
    cx(g, 0.5, 0.04, 0.22, 0.0, 0.05, 0.28, MAD, 'madeira').rotation.x = -0.15;
    cx(g, 0.04, 0.05, 0.3, 0.0, 0.07, 0.15, MAD_ESC);
    cx(g, 0.14, 0.02, 0.02, 0.0, 0.64, 0.22, '#a8a8b0', 'metal');
    cx(g, 0.03, 0.12, 0.03, 0.0, 0.64, 0.22, MAD_CL, 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.04, 0.012, 0.04, -0.25 + k * 0.12, 0.56, 0.12 + (k % 2) * 0.03, '#e8d0a0');
  },
  'tribuna-juiz': (g) => {
    cx(g, 0.96, 0.4, 0.7, 0, 0.0, -0.1, '#8a6a42', 'madeira');
    cx(g, 1.0, 0.06, 0.74, 0, 0.4, -0.1, MAD_CL, 'madeira');
    for (let k = 0; k < 2; k++) cx(g, 0.5, 0.12, 0.12, 0, k * 0.12, 0.34 + (1 - k) * 0.0 + k * -0.1, '#a07a4a', 'madeira');
    cx(g, 0.5, 0.2, 0.12, 0, 0.0, 0.4, '#a07a4a', 'madeira');
    cx(g, 0.5, 0.2, 0.12, 0, 0.2, 0.3, '#a07a4a', 'madeira');
    // cadeira curul: pernas em X, assento, encosto
    for (const x of [-0.18, 0.18]) {
      cx(g, 0.04, 0.4, 0.04, x, 0.46, -0.1, BRONZE, 'metal').rotation.z = 0.35;
      cx(g, 0.04, 0.4, 0.04, x, 0.46, -0.1, BRONZE, 'metal').rotation.z = -0.35;
    }
    cx(g, 0.5, 0.06, 0.36, 0, 0.82, -0.1, '#a83a2a', 'pano');
    cx(g, 0.5, 0.4, 0.05, 0, 0.88, -0.3, '#8a2a2a', 'pano');
    for (const x of [-0.26, 0.26]) cx(g, 0.04, 0.2, 0.34, x, 0.88, -0.12, BRONZE, 'metal');
    cx(g, 0.5, 0.02, 0.02, 0.0, 0.46, 0.08, '#f0e8d0');
  },
  'tribuna-orador': (g) => {
    cx(g, 1.0, 0.45, 0.8, 0, 0.0, -0.05, PEDRA, 'pedra');
    cx(g, 1.0, 0.05, 0.84, 0, 0.45, -0.05, '#c8c0b0', 'pedra');
    for (let k = 0; k < 3; k++) cx(g, 0.5, 0.15, 0.12, 0, k * 0.15, 0.4 + 0.0, '#b8b0a0', 'pedra').scale.set(1, 1, 1 - k * 0.0);
    cx(g, 0.5, 0.15, 0.12, 0, 0.0, 0.44, '#b8b0a0', 'pedra');
    cx(g, 0.5, 0.15, 0.12, 0, 0.15, 0.38, '#b8b0a0', 'pedra');
    cx(g, 0.5, 0.15, 0.12, 0, 0.3, 0.32, '#b8b0a0', 'pedra');
    // corrimão e colunas pequenas
    for (const x of [-0.46, 0.46]) cx(g, 0.07, 0.4, 0.07, x, 0.5, -0.35, PEDRA, 'pedra');
    for (const x of [-0.46, 0.46]) cx(g, 0.07, 0.4, 0.07, x, 0.5, 0.25, PEDRA, 'pedra');
    cx(g, 0.07, 0.06, 0.66, -0.46, 0.9, -0.05, '#c8c0b0', 'pedra');
    cx(g, 0.07, 0.06, 0.66, 0.46, 0.9, -0.05, '#c8c0b0', 'pedra');
    cx(g, 0.9, 0.06, 0.07, 0.0, 0.9, -0.35, '#c8c0b0', 'pedra');
    cx(g, 0.4, 0.03, 0.2, 0.0, 0.5, -0.1, '#a83a2a', 'pano');
    // proas de navio no frontal
    for (const x of [-0.3, 0.3]) cx(g, 0.1, 0.1, 0.06, x, 0.25, 0.4, BRONZE, 'metal');
  },
  'tripe-fumaca': (g, s) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      cx(g, 0.05, 0.8, 0.05, Math.cos(a) * 0.2, 0.0, Math.sin(a) * 0.2, BRONZE, 'metal').rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
    }
    ci(g, 0.2, 0.2, 0.03, 0, 0.7, 0, BRONZE, 'metal', 3);
    ci(g, 0.26, 0.1, 0.2, 0, 0.74, 0, BRONZE, 'metal', 14);
    ci(g, 0.27, 0.27, 0.03, 0, 0.94, 0, '#b88a28', 'metal', 14);
    ci(g, 0.22, 0.22, 0.02, 0, 0.94, 0, '#2a2018', 'liso', 14);
    brilho(g, 0.1, 0.04, 0.1, 0, 0.96, 0, '#ff7a2a');
    for (let k = 0; k < 6; k++) cx(g, 0.1 + k * 0.03, 0.1, 0.1 + k * 0.03, (s() - 0.5) * 0.1 + k * 0.01, 1.0 + k * 0.13, (s() - 0.5) * 0.1, k < 3 ? '#a8a8a8' : '#c8c8c8', 'pano');
  },
  'tripe-oraculo': (g) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      cx(g, 0.06, 0.9, 0.06, Math.cos(a) * 0.22, 0.0, Math.sin(a) * 0.22, '#c89830', 'metal').rotation.set(Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28);
      cx(g, 0.1, 0.05, 0.1, Math.cos(a) * 0.3, 0.0, Math.sin(a) * 0.3, '#b88a28', 'metal');
    }
    ci(g, 0.26, 0.26, 0.04, 0, 0.78, 0, BRONZE, 'metal', 12);
    ci(g, 0.34, 0.16, 0.22, 0, 0.8, 0, '#d8a838', 'metal', 14);
    ci(g, 0.35, 0.35, 0.04, 0, 1.0, 0, '#f0c848', 'metal', 14);
    ci(g, 0.3, 0.3, 0.02, 0, 1.02, 0, '#1a2a2a', 'liso', 14);
    brilho(g, 0.2, 0.02, 0.2, 0, 1.03, 0, '#58f0c8');
    for (let k = 0; k < 4; k++) brilho(g, 0.04, 0.1 + k * 0.05, 0.04, -0.1 + k * 0.07, 1.04, (k % 2 - 0.5) * 0.15, k % 2 ? '#a8fff0' : '#58f0c8');
  },
  'trofeu-verde': (g) => {
    cx(g, 0.5, 0.1, 0.4, 0, 0.0, 0, MAD_ESC, 'madeira');
    cx(g, 0.36, 0.08, 0.3, 0, 0.1, 0, '#6a4a2a', 'madeira');
    cx(g, 0.3, 0.04, 0.12, 0, 0.14, 0.17, BRONZE, 'metal');
    ci(g, 0.1, 0.08, 0.04, 0, 0.18, 0, '#2a7a4a', 'metal', 10);
    ci(g, 0.04, 0.05, 0.16, 0, 0.22, 0, '#2a8a4a', 'metal', 10);
    ci(g, 0.2, 0.05, 0.24, 0, 0.38, 0, '#3aa860', 'metal', 14);
    ci(g, 0.18, 0.18, 0.01, 0, 0.62, 0, '#1a5a30', 'liso', 14);
    for (const x of [-0.24, 0.24]) {
      cx(g, 0.05, 0.14, 0.03, x, 0.44, 0.0, '#2a8a4a', 'metal');
      cx(g, 0.1, 0.03, 0.03, x * 0.9, 0.56, 0.0, '#2a8a4a', 'metal');
    }
    cx(g, 0.12, 0.05, 0.02, 0, 0.4, 0.18, BRONZE, 'metal');
    brilho(g, 0.04, 0.2, 0.02, -0.1, 0.4, 0.2, '#b8ffd0');
  },
  'trombeta-parede': (g) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.4, W + 0.06, MAD_ESC, 'madeira');
    const tubo = ciDeitado(g, 0.025, 0.8, 0, 1.18, W + 0.1, BRONZE, 'metal');
    void tubo;
    ci(g, 0.03, 0.12, 0.2, 0.0, 0.0, 0.0, BRONZE, 'metal', 12).rotation.z = -Math.PI / 2;
    const campana = ci(g, 0.03, 0.14, 0.24, 0.5, 0.0, W + 0.1, BRONZE, 'metal', 12);
    campana.rotation.z = -Math.PI / 2;
    campana.position.set(0.28, 1.2, W + 0.1);
    campana.position.x = 0.4;
    ci(g, 0.05, 0.05, 0.03, -0.42, 1.2, W + 0.1, '#e8c038', 'metal', 8).rotation.z = Math.PI / 2;
    cx(g, 0.05, 0.04, 0.05, -0.1, 1.15, W + 0.1, '#a83a2a', 'pano');
    cx(g, 0.012, 0.2, 0.012, -0.1, 1.0, W + 0.1, '#a83a2a');
    cx(g, 0.04, 0.12, 0.012, -0.1, 0.9, W + 0.1, '#a83a2a');
    cx(g, 0.05, 0.04, 0.05, 0.3, 1.38, W + 0.06, FERRO, 'metal');
    ci(g, 0.02, 0.02, 0.05, 0, 1.3, W + 0.1, BRONZE, 'metal', 6);
  },
  'unguentos-termas': (g, s) => {
    cx(g, 0.96, 0.05, 0.4, 0, 0.55, -0.1, MAD, 'madeira');
    cx(g, 0.96, 0.05, 0.4, 0, 0.05, -0.1, MAD, 'madeira');
    cx(g, 0.96, 0.05, 0.4, 0, 1.05, -0.1, MAD, 'madeira');
    for (const x of [-0.46, 0.46]) cx(g, 0.05, 1.1, 0.4, x, 0.0, -0.1, MAD_ESC, 'madeira');
    const cores = ['#e8c038', '#c8783a', '#a8d868', '#d89ab8', '#e8e0b8'];
    for (const y of [0.1, 0.6, 1.1])
      for (let k = 0; k < 5; k++) {
        const x = -0.34 + k * 0.17;
        const h = 0.14 + s() * 0.1;
        ci(g, 0.07, 0.07, h, x, y, -0.1, '#c8a868', 'liso', 10);
        ci(g, 0.065, 0.065, 0.01, x, y + h * 0.7, -0.1, cores[k]!, 'liso', 10);
        ci(g, 0.03, 0.04, 0.05, x, y + h, -0.1, '#c8a868', 'liso', 8);
        ci(g, 0.035, 0.035, 0.03, x, y + h + 0.05, -0.1, '#8a6a3a');
      }
  },
  'urna-pao': (g, s) => {
    ci(g, 0.2, 0.15, 0.1, 0, 0.0, 0, PEDRA, 'pedra', 12);
    ci(g, 0.14, 0.22, 0.5, 0, 0.1, 0, '#b8683a', 'liso', 12);
    ci(g, 0.24, 0.24, 0.04, 0, 0.6, 0, '#a05828', 'liso', 12);
    ci(g, 0.21, 0.21, 0.02, 0, 0.62, 0, '#3a2a1e', 'liso', 12);
    for (let k = 0; k < 4; k++) cx(g, 0.1, 0.07, 0.12, -0.08 + k * 0.05, 0.64 + (k % 2) * 0.03, (s() - 0.5) * 0.12, '#d89848', 'pano');
    cx(g, 0.04, 0.22, 0.03, -0.26, 0.4, 0.0, '#a05828').rotation.z = 0.5;
    cx(g, 0.04, 0.22, 0.03, 0.26, 0.4, 0.0, '#a05828').rotation.z = -0.5;
    cx(g, 0.1, 0.06, 0.1, 0.0, 0.34, 0.2, '#c8883a');
    cx(g, 0.2, 0.01, 0.1, 0, 0.0, 0.4, '#e8e0d0', 'pano');
  },
  'varal-lencois': varal((g, s, y) => {
    const cores = ['#f0ece0', '#c8d8e8', '#e8d8b8', '#d8e0d0'];
    for (let k = 0; k < 3; k++) {
      const c = cores[k]!;
      const x = -0.28 + k * 0.28;
      cx(g, 0.26, 0.9 + s() * 0.1, 0.02, x, y - 1.0, 0.0, c, 'pano');
      cx(g, 0.26, 0.03, 0.025, x, y - 0.1, 0.0, tom2(c), 'pano');
      cx(g, 0.04, 0.03, 0.04, x - 0.1, y - 0.01, 0.0, MAD_CL);
      cx(g, 0.04, 0.03, 0.04, x + 0.1, y - 0.01, 0.0, MAD_CL);
    }
  }),
  'varal-peixe-seco': varal((g, s, y) => {
    for (let k = 0; k < 6; k++) {
      const x = -0.38 + k * 0.15;
      const l = 0.28 + s() * 0.14;
      cx(g, 0.012, 0.08, 0.012, x, y - 0.08, 0, '#c8b888');
      cx(g, 0.07, l, 0.03, x, y - 0.08 - l, 0, sorte(s, ['#a8a090', '#b8a888', '#988870'] as const), 'palha');
      cx(g, 0.1, 0.07, 0.02, x, y - 0.08 - l - 0.05, 0.0, '#8a8070');
      cx(g, 0.04, 0.03, 0.04, x, y - 0.15, 0.0, '#e8e0d0');
    }
  }),
  'vaso-girassol': (g, s) => {
    ci(g, 0.2, 0.15, 0.32, 0, 0, 0, BARRO, 'liso', 12);
    ci(g, 0.22, 0.22, 0.05, 0, 0.3, 0, '#a05828', 'liso', 12);
    ci(g, 0.17, 0.17, 0.01, 0, 0.34, 0, '#4a3a2a', 'liso', 12);
    for (const [x, h, z] of [[-0.06, 1.0, 0.0], [0.08, 1.3, 0.03]] as const) {
      cx(g, 0.04, h, 0.04, x, 0.34, z, '#4a8a3a', 'pano');
      cx(g, 0.2, 0.05, 0.08, x - 0.1, 0.34 + h * 0.4, z, '#5a9a3a', 'pano').rotation.z = 0.3;
      cx(g, 0.2, 0.05, 0.08, x + 0.1, 0.34 + h * 0.6, z, '#5a9a3a', 'pano').rotation.z = -0.3;
      const y = 0.34 + h;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        cx(g, 0.07, 0.07, 0.03, x + Math.cos(a) * 0.12, y - 0.04 + Math.sin(a) * 0.12, z + 0.06, '#f0c820', 'pano').rotation.z = a;
      }
      ci(g, 0.08, 0.08, 0.05, x, y - 0.03, z + 0.05, '#4a3018', 'liso', 8).rotation.x = Math.PI / 2;
    }
    void s;
  },
  'vaso-oliveira': (g, s) => {
    ci(g, 0.28, 0.2, 0.36, 0, 0, 0, BARRO, 'liso', 12);
    ci(g, 0.3, 0.3, 0.05, 0, 0.34, 0, '#a05828', 'liso', 12);
    ci(g, 0.25, 0.25, 0.01, 0, 0.39, 0, '#4a3a2a', 'liso', 12);
    cx(g, 0.09, 0.8, 0.09, 0, 0.39, 0, '#6a5a4a', 'madeira').rotation.z = 0.05;
    cx(g, 0.05, 0.4, 0.05, -0.1, 0.9, 0, '#6a5a4a', 'madeira').rotation.z = 0.7;
    cx(g, 0.05, 0.4, 0.05, 0.1, 0.9, 0, '#6a5a4a', 'madeira').rotation.z = -0.7;
    for (let k = 0; k < 14; k++) {
      const a = s() * 6.28;
      const r = 0.12 + s() * 0.18;
      cx(g, 0.14, 0.04, 0.1, Math.cos(a) * r, 1.1 + s() * 0.4, Math.sin(a) * r * 0.7, k % 2 ? '#7a9a6a' : '#5a8a5a', 'pano').rotation.z = (s() - 0.5) * 0.8;
    }
    for (let k = 0; k < 4; k++) cx(g, 0.05, 0.06, 0.05, (s() - 0.5) * 0.4, 1.0 + s() * 0.3, (s() - 0.5) * 0.3, '#3a4a2a');
  },
  'vaso-papiro': (g, s) => {
    ci(g, 0.24, 0.18, 0.28, 0, 0, 0, '#8a9a9a', 'liso', 12);
    ci(g, 0.26, 0.26, 0.04, 0, 0.26, 0, '#6a7a7a', 'liso', 12);
    ci(g, 0.2, 0.2, 0.02, 0, 0.3, 0, '#2a6aa8', 'liso', 12);
    brilho(g, 0.4, 0.01, 0.4, 0, 0.32, 0, '#4a8ad8');
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const h = 0.9 + s() * 0.4;
      cx(g, 0.025, h, 0.025, Math.cos(a) * 0.07, 0.3, Math.sin(a) * 0.07, '#7aa85a', 'pano').rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
      const tx = Math.cos(a) * (0.07 + h * 0.18);
      const tz = Math.sin(a) * (0.07 + h * 0.18);
      for (let j = 0; j < 5; j++) {
        const b = (j / 5) * Math.PI * 2;
        cx(g, 0.012, 0.16, 0.012, tx, 0.3 + h * 0.97, tz, '#8ab86a', 'pano').rotation.set(Math.sin(b) * 0.9, 0, Math.cos(b) * 0.9);
      }
    }
  },
  'vasos-secando': (g, s) => {
    cx(g, 0.96, 0.04, 0.5, 0, 0.35, 0, MAD, 'madeira');
    cx(g, 0.96, 0.04, 0.5, 0, 0.8, 0, MAD, 'madeira');
    for (const x of [-0.46, 0.46]) cx(g, 0.05, 0.85, 0.5, x, 0.0, 0, MAD_ESC, 'madeira');
    for (const y of [0.39, 0.84]) {
      for (let k = 0; k < 3; k++) {
        const x = -0.28 + k * 0.28;
        const h = 0.16 + s() * 0.12;
        const c = sorte(s, ['#c88a5a', '#d09868', '#b87a4a'] as const);
        ci(g, 0.09, 0.1, h, x, y, 0.0, c, 'liso', 10);
        ci(g, 0.05, 0.09, 0.06, x, y + h, 0.0, c, 'liso', 10);
        ci(g, 0.06, 0.06, 0.01, x, y + h + 0.06, 0.0, '#5a3a22');
      }
    }
    for (let k = 0; k < 3; k++) ci(g, 0.1, 0.09, 0.16, -0.3 + k * 0.3, 0.0, 0.0 + 0.0, '#c88a5a', 'liso', 10).position.set(-0.28 + k * 0.28, 0.0, 0.0);
  },
  'velas-chao': (g, s) => {
    for (let k = 0; k < 7; k++) {
      const x = (s() - 0.5) * 0.7;
      const z = (s() - 0.5) * 0.6;
      const h = 0.1 + s() * 0.35;
      ci(g, 0.045, 0.05, 0.02, x, 0.0, z, BRONZE, 'metal', 8);
      vela(g, x, 0.02, z, h, sorte(s, ['#f4ecd0', '#e8d098', '#f0d8c0'] as const));
      cx(g, 0.05, 0.015, 0.05, x + 0.04, 0.0, z + 0.03, '#f4ecd0'); // pingo de cera
    }
  },
  'velas-mortos': (g, s) => {
    cx(g, 0.8, 0.1, 0.5, 0, 0.0, 0.0, PEDRA, 'pedra');
    cx(g, 0.7, 0.06, 0.4, 0, 0.1, 0.0, '#2a2a30', 'pano');
    for (let k = 0; k < 5; k++) {
      const x = -0.3 + k * 0.15;
      vela(g, x, 0.16, (k % 2) * 0.1 - 0.05, 0.12 + s() * 0.14, '#d8d0c0');
    }
    ci(g, 0.06, 0.05, 0.1, 0.0, 0.16, 0.18, '#c8a868', 'liso', 8);
    cx(g, 0.1, 0.01, 0.1, -0.25, 0.16, 0.18, '#a83a2a');
    for (let k = 0; k < 3; k++) cx(g, 0.04, 0.03, 0.04, 0.2 + k * 0.05, 0.16, 0.18, k % 2 ? '#e8d8a0' : '#c8383a');
    cx(g, 0.2, 0.2, 0.03, 0.0, 0.16, -0.18, '#8a8a90', 'pedra').rotation.x = -0.1;
  },
  'velas-penduradas': (g, s) => {
    cx(g, 0.9, 0.05, 0.05, 0, 1.8, W + 0.12, MAD_ESC, 'madeira');
    for (let k = 0; k < 6; k++) {
      const x = -0.38 + k * 0.152;
      const h = 0.22 + s() * 0.14;
      cx(g, 0.012, 0.1, 0.012, x, 1.7, W + 0.12, '#c8b888');
      cx(g, 0.012, 0.1, 0.012, x + 0.03, 1.7, W + 0.12, '#c8b888');
      ci(g, 0.03, 0.03, h, x, 1.7 - h, W + 0.12, '#f0e4c0', 'liso', 8);
      ci(g, 0.03, 0.03, h * 0.9, x + 0.03, 1.7 - h * 0.9, W + 0.12, '#e8d8a8', 'liso', 8);
      cx(g, 0.006, 0.025, 0.006, x, 1.7 - h - 0.02, W + 0.12, '#2a2a2a');
    }
  },
  'venda-olhos': (g, s) => {
    ci(g, 0.14, 0.14, 0.03, 0, 0.35, 0.0, MAD, 'madeira', 10);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      cx(g, 0.04, 0.36, 0.04, Math.cos(a) * 0.1, 0.0, Math.sin(a) * 0.1, MAD_ESC, 'madeira').rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
    }
    // faixas pretas jogadas e dobradas
    cx(g, 0.3, 0.02, 0.1, 0, 0.38, 0.0, '#1e1e24', 'pano');
    cx(g, 0.18, 0.02, 0.08, 0.02, 0.4, 0.0, '#2a2a32', 'pano');
    cx(g, 0.03, 0.2, 0.03, -0.12, 0.2, 0.1, '#1e1e24', 'pano');
    cx(g, 0.03, 0.18, 0.03, 0.12, 0.2, 0.1, '#1e1e24', 'pano');
    cx(g, 0.08, 0.06, 0.06, 0, 0.0, 0.3, '#2a2a32', 'pano');
    cx(g, 0.34, 0.03, 0.18, 0.1, 0.0, 0.32, '#1e1e24', 'pano').rotation.y = s() - 0.5;
  },
  'veus-pretos': (g, s) => {
    cx(g, 0.96, 0.05, 0.05, 0, 1.75, W + 0.14, MAD_ESC, 'madeira');
    for (const x of [-0.44, 0.44]) cx(g, 0.05, 0.05, 0.18, x, 1.75, W + 0.06, MAD_ESC, 'madeira');
    for (let k = 0; k < 5; k++) {
      const x = -0.36 + k * 0.18;
      const h = 1.0 + s() * 0.35;
      cx(g, 0.2, h, 0.02, x, 1.72 - h, W + 0.14, k % 2 ? '#22222a' : '#2e2e38', 'pano');
      cx(g, 0.2, 0.05, 0.03, x, 1.69, W + 0.14, '#1a1a20', 'pano');
      cx(g, 0.14, 0.02, 0.025, x, 1.72 - h + 0.04, W + 0.145, BRONZE, 'metal');
    }
  },
};
