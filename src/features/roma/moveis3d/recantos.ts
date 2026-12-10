import { BARRO, BRONZE, FERRO, MAD, MAD_CL, MAD_ESC, PEDRA, brilho, ci, ciDeitado, cx, nativo, type Modelo } from './pecas';

/**
 * OS MÓVEIS DAS CASAS DOS RECANTOS (10/12/2026: as oficinas da Rua dos Ofícios, as lojinhas do Beco das
 * Bancas, as casas da Escadinha e as do Jardim do Lago; plantasRecantos.ts). O que faltava para o ofício de
 * cada casa aparecer de verdade. Todos do tamanho da pegada; frente para +z, as costas na parede (z = -0,5).
 */

const VIME = '#c8a060';
const VIME_ESC = '#9a7440';

/** Um cesto redondo de vime (raio, altura) com a borda trançada. */
function cesto(g: Parameters<Modelo>[0], r: number, h: number, x: number, y: number, z: number, cor = VIME) {
  ci(g, r, r * 0.82, h, x, y, z, cor, 'palha', 12);
  ci(g, r + 0.02, r + 0.02, 0.04, x, y + h - 0.02, z, VIME_ESC, 'palha', 12);
}

export const MODELOS_RECANTOS: Record<string, Modelo> = {
  // os feixes de vime do cesteiro: as varas compridas de pé, amarradas em três feixes, encostadas na parede
  'feixes-vime': (g, s) => {
    for (const [x, z, n] of [[-0.24, -0.14, 9], [0.06, -0.2, 11], [0.28, 0.06, 7]] as const) {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        const alto = 1.3 + s() * 0.5;
        const v = cx(g, 0.03, alto, 0.03, x + Math.cos(a) * 0.08, 0, z + Math.sin(a) * 0.08, k % 3 ? VIME : '#a8845a', 'palha');
        v.rotation.z = (s() - 0.5) * 0.08;
      }
      ci(g, 0.12, 0.12, 0.06, x, 0.5, z, '#7a5a3a', 'pano', 10);
      ci(g, 0.12, 0.12, 0.06, x, 1.0, z, '#7a5a3a', 'pano', 10);
    }
  },
  // os cestos empilhados: três cestos de boca para cima, do maior embaixo para o menor em cima
  'cestos-empilhados': (g) => {
    cesto(g, 0.38, 0.4, 0, 0, 0);
    cesto(g, 0.3, 0.32, 0.02, 0.4, -0.02, '#d8b070');
    cesto(g, 0.22, 0.26, -0.02, 0.72, 0.02, '#b89058');
  },
  // a roda da cordoeira: a roda grande de madeira num cavalete, com a manivela e os ganchos de torcer
  'roda-cordoeiro': nativo((g, _s, { l, f }) => {
    const W = l - 0.16;
    cx(g, W, 0.1, f - 0.3, 0, 0, 0, MAD_ESC, 'madeira');
    for (const x of [-W / 2 + 0.12, W / 2 - 0.12]) cx(g, 0.1, 1.1, 0.1, x, 0.1, 0, MAD, 'madeira');
    const roda = ci(g, 0.5, 0.5, 0.08, 0, 0, 0, MAD_CL, 'madeira', 16);
    roda.rotation.z = Math.PI / 2;
    roda.position.set(0, 0.7, 0);
    ciDeitado(g, 0.04, W, 0, 0.66, 0, MAD_ESC, 'madeira');
    for (const x of [-0.3, -0.1, 0.1, 0.3]) cx(g, 0.03, 0.12, 0.03, x, 1.2, 0.02, FERRO, 'metal');
    cx(g, 0.04, 0.3, 0.04, W / 2 - 0.05, 0.55, 0.12, FERRO, 'metal');
  }),
  // os aros de barril pendurados na parede, de vários tamanhos, num gancho de madeira
  'aros-na-parede': (g) => {
    cx(g, 0.8, 0.08, 0.1, 0, 1.9, -0.45, MAD_ESC, 'madeira');
    for (const [x, r] of [[-0.24, 0.24], [0.06, 0.3], [0.3, 0.18]] as const) {
      const a = ci(g, r, r, 0.03, 0, 0, 0, FERRO, 'metal', 16);
      a.rotation.x = Math.PI / 2;
      a.position.set(x, 1.86 - r, -0.42);
      const b = ci(g, r - 0.03, r - 0.03, 0.035, 0, 0, 0, '#c8b8a0', 'liso', 16);
      b.rotation.x = Math.PI / 2;
      b.position.set(x, 1.86 - r, -0.42);
    }
  },
  // o forno do vidreiro: a cúpula de barro e tijolo, a boca acesa na frente, o banco de pedra em volta
  'forno-vidro': nativo((g, _s, { l, f }) => {
    const W = l - 0.12;
    const D = f - 0.12;
    cx(g, W, 0.35, D, 0, 0, 0, PEDRA, 'pedra');
    const r = Math.min(W, D) / 2 - 0.1;
    ci(g, r * 0.55, r, 1.0, 0, 0.35, 0, BARRO, 'pedra', 14);
    ci(g, r * 0.25, r * 0.55, 0.3, 0, 1.35, 0, '#8a4a2a', 'pedra', 12);
    brilho(g, 0.36, 0.28, 0.06, 0, 0.6, r - 0.02, '#ff9a3a');
    brilho(g, 0.22, 0.16, 0.06, 0, 0.66, r, '#ffe08a');
    for (const a of [0.7, 2.4]) brilho(g, 0.16, 0.12, 0.06, Math.cos(a) * (r - 0.05), 0.9, Math.sin(a) * (r - 0.05), '#ffb050');
    // as canas de soprar encostadas no banco
    for (const x of [-W / 2 + 0.15, -W / 2 + 0.25]) {
      const c = cx(g, 0.03, 1.2, 0.03, x, 0.35, D / 2 - 0.12, FERRO, 'metal');
      c.rotation.x = -0.25;
    }
  }),
  // os pentes na parede: a tábua com os pentes de osso e de buxo pendurados em fila
  'pentes-na-parede': (g) => {
    cx(g, 0.84, 0.5, 0.06, 0, 1.3, -0.46, MAD, 'madeira');
    for (let k = 0; k < 5; k++) {
      const x = -0.32 + k * 0.16;
      const cor = k % 2 ? '#efe6d0' : '#c8a060';
      cx(g, 0.12, 0.1, 0.03, x, 1.5, -0.41, cor);
      for (let d = 0; d < 4; d++) cx(g, 0.015, 0.1, 0.02, x - 0.045 + d * 0.03, 1.4, -0.41, cor);
    }
  },
  // os sinos do sineiro: o cavalete com a trave e três sinos de bronze de tamanhos diferentes
  'sinos-bronze': (g) => {
    for (const x of [-0.38, 0.38]) cx(g, 0.07, 1.3, 0.07, x, 0, -0.1, MAD_ESC, 'madeira');
    cx(g, 0.84, 0.08, 0.6, 0, 0, -0.1, MAD, 'madeira');
    ciDeitado(g, 0.04, 0.84, 0, 1.26, -0.1, MAD, 'madeira');
    for (const [x, r] of [[-0.22, 0.12], [0.02, 0.17], [0.25, 0.1]] as const) {
      ci(g, r * 0.45, r, r * 1.6, x, 1.24 - r * 1.8, -0.1, BRONZE, 'metal', 12);
      ci(g, 0.02, 0.02, 0.12, x, 1.24 - r * 0.2, -0.1, FERRO, 'metal');
    }
  },
  // os colchões empilhados: listrados, cheios de palha e de lã, um em cima do outro, cada um de um jeito
  'colchoes-empilhados': nativo((g, s, { l, f }) => {
    const W = l - 0.14;
    const D = f - 0.16;
    const cores: [string, string][] = [['#e8dcc4', '#4a6a9a'], ['#f0e4d0', '#a84a3a'], ['#e0d4b4', '#5a8a5a'], ['#ece0c8', '#c89a3a']];
    for (let k = 0; k < 4; k++) {
      const [c, lista] = cores[k]!;
      const dx = (s() - 0.5) * 0.08;
      cx(g, W, 0.17, D, dx, k * 0.18, 0, c, 'pano');
      for (let i = 0; i < Math.round(W * 4); i++) cx(g, 0.05, 0.172, D + 0.004, dx - W / 2 + 0.15 + i * 0.25, k * 0.18, 0, lista, 'pano');
    }
  }),
  // o cavalete do pintor: três pernas, o quadro pela metade (o lago, o céu) e a paleta presa embaixo
  'cavalete-pintor': (g) => {
    for (const [x, z, rz, rx] of [[-0.28, 0.2, 0.16, -0.1], [0.28, 0.2, -0.16, -0.1], [0, -0.3, 0, 0.22]] as const) {
      const p = cx(g, 0.06, 1.7, 0.06, x, 0, z, MAD, 'madeira');
      p.rotation.z = rz;
      p.rotation.x = rx;
    }
    cx(g, 0.72, 0.05, 0.12, 0, 0.62, 0.08, MAD_ESC, 'madeira');
    cx(g, 0.7, 0.56, 0.04, 0, 0.67, 0.04, '#f0e8d8', 'pano');
    cx(g, 0.62, 0.2, 0.045, 0, 0.95, 0.04, '#8ab8d8');
    cx(g, 0.62, 0.14, 0.045, 0, 0.76, 0.04, '#4a7a9a');
    cx(g, 0.3, 0.08, 0.046, -0.12, 0.88, 0.04, '#4a7a3a');
    cx(g, 0.26, 0.03, 0.18, 0.2, 0.5, 0.16, '#c8a070', 'madeira');
    for (const [x, c] of [[0.12, '#a83a2a'], [0.2, '#3a6a9a'], [0.28, '#e8c040']] as const) cx(g, 0.05, 0.02, 0.05, x, 0.53, 0.18, c);
  },
  // o relógio de sol em cima do pedestal de pedra: o prato com as linhas das horas e o ponteiro de bronze
  'relogio-de-sol': (g) => {
    ci(g, 0.2, 0.26, 0.8, 0, 0, 0, PEDRA, 'pedra', 10);
    ci(g, 0.36, 0.32, 0.12, 0, 0.8, 0, '#d8d0c0', 'pedra', 16);
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (k / 6);
      const t = cx(g, 0.012, 0.01, 0.26, Math.cos(a) * 0.12, 0.92, -Math.sin(a) * 0.12, '#5a544a');
      t.rotation.y = a + Math.PI / 2;
    }
    const p = cx(g, 0.02, 0.22, 0.26, 0, 0.92, -0.05, BRONZE, 'metal');
    p.rotation.x = 0.5;
  },
  // as flautas na parede: a tábua com as flautas de cana (a de Pã, de vários tubos) e as duas tíbias
  'flautas-na-parede': (g) => {
    cx(g, 0.84, 0.08, 0.08, 0, 1.92, -0.45, MAD_ESC, 'madeira');
    for (let k = 0; k < 7; k++) cx(g, 0.04, 0.18 + k * 0.05, 0.04, -0.34 + k * 0.05, 1.9 - 0.18 - k * 0.05, -0.41, '#d8c078', 'palha');
    cx(g, 0.36, 0.04, 0.03, -0.19, 1.82, -0.39, MAD, 'madeira');
    for (const x of [0.12, 0.28]) {
      ci(g, 0.025, 0.03, 0.7, x, 1.18, -0.42, x < 0.2 ? '#c8a060' : '#b08850', 'madeira', 8);
      ci(g, 0.045, 0.03, 0.06, x, 1.12, -0.42, BRONZE, 'metal', 8);
    }
  },
  // a mesa do cesteiro: a bancada baixa com o cesto pela metade, as varas soltas e a faca de vime
  'bancada-vime': nativo((g, _s, { l, f }) => {
    const W = l - 0.14;
    const D = f - 0.2;
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.07, 0.5, 0.07, (x * (W - 0.1)) / 2, 0, (z * (D - 0.1)) / 2, MAD_ESC, 'madeira');
    cx(g, W, 0.06, D, 0, 0.5, 0, MAD_CL, 'madeira');
    cesto(g, 0.24, 0.2, -W / 4, 0.56, 0);
    for (let k = 0; k < 6; k++) {
      const v = cx(g, 0.02, 0.6, 0.02, -W / 4 + Math.cos(k) * 0.2, 0.62, Math.sin(k) * 0.2, VIME, 'palha');
      v.rotation.z = Math.cos(k) * 0.4;
      v.rotation.x = Math.sin(k) * 0.4;
    }
    for (let k = 0; k < 5; k++) ciDeitado(g, 0.015, W * 0.45, W / 4, 0.56, -D / 3 + k * 0.08, VIME, 'palha');
    cx(g, 0.18, 0.02, 0.04, W / 4, 0.57, D / 3, FERRO, 'metal');
  }),
};
