import { BRONZE, CREME, FERRO, MAD, MAD_CL, MAD_ESC, PEDRA, ci, ciDeitado, cx, nativo, pernas, type Modelo } from './pecas';

/**
 * OS MÓVEIS DA CASA GRANDE (09/12/2026, o Lucas: "a casa ser tipo uma planta de um andar bem gigante, bem
 * detalhada, vários quartos, uma sala... podia ter um porão, um sótão"). O que faltava para a casa da Lívia
 * parecer casa de gente: o sofá da sala, a cadeira da mesa, a latrina do lavatório e as coisas velhas do sótão
 * e do porão (o cavalinho de pau, as caixas empilhadas, o espelho quebrado coberto por um pano).
 * Frente para +z; as costas na parede (z = -0,5).
 */

export const MODELOS_CASA_GRANDE: Record<string, Modelo> = {
  // o sofá: o estrado de madeira, o assento e o encosto de pano, os braços e uma almofada por quadradinho
  sofa: nativo((g, s, { l }) => {
    const W = l - 0.08;
    const z = -0.05;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) ci(g, 0.04, 0.05, 0.16, (sx * (W - 0.12)) / 2, 0, z + sz * 0.26, MAD_ESC, 'madeira', 8);
    cx(g, W, 0.16, 0.72, 0, 0.14, z, MAD, 'madeira');
    cx(g, W - 0.2, 0.16, 0.6, 0, 0.3, z + 0.03, '#4a6a8a', 'pano');
    cx(g, W - 0.08, 0.5, 0.16, 0, 0.3, z - 0.3, '#3a5a7a', 'pano');
    for (const sx of [-1, 1]) cx(g, 0.12, 0.42, 0.72, (sx * (W - 0.12)) / 2, 0.14, z, '#3a5a7a', 'pano');
    for (let k = 0; k < l; k++) {
      const x = -(l - 1) / 2 + k;
      const cor = ['#e8c860', '#c84a3a', '#e8d8b0'][Math.floor(s() * 3)]!;
      const a = cx(g, 0.3, 0.26, 0.1, x + (s() - 0.5) * 0.2, 0.44, z - 0.18, cor, 'pano');
      a.rotation.x = -0.25;
      // a costura do assento entre as almofadas
      if (k > 0) cx(g, 0.02, 0.01, 0.56, x - 0.5, 0.465, z + 0.03, '#2a4a6a');
    }
    // a manta dobrada num braço
    cx(g, 0.3, 0.05, 0.5, W / 2 - 0.3, 0.465, z + 0.04, '#a83a3a', 'pano');
  }),
  // a cadeira com encosto (a da mesa de jantar e a da escrivaninha)
  cadeira: (g) => {
    pernas(g, 0.44, 0.42, 0.42, MAD_ESC, 0.05);
    cx(g, 0.48, 0.06, 0.46, 0, 0.42, 0, MAD, 'madeira');
    cx(g, 0.4, 0.04, 0.38, 0, 0.48, 0.01, '#a83a3a', 'pano');
    for (const x of [-0.21, 0.21]) cx(g, 0.05, 0.5, 0.05, x, 0.48, -0.2, MAD_ESC, 'madeira');
    cx(g, 0.46, 0.14, 0.04, 0, 0.82, -0.2, MAD, 'madeira');
    cx(g, 0.46, 0.05, 0.04, 0, 0.62, -0.2, MAD, 'madeira');
  },
  // a latrina de pedra: o banco com os dois buracos, o balde de água e a esponja no pau (2 de largura)
  latrina: nativo((g, _s, { l }) => {
    const W = l - 0.06;
    cx(g, W, 0.46, 0.62, 0, 0, -0.18, PEDRA, 'pedra');
    cx(g, W + 0.02, 0.06, 0.66, 0, 0.46, -0.18, '#d0c8b8', 'pedra');
    for (let k = 0; k < l; k++) {
      const x = -(l - 1) / 2 + k;
      ci(g, 0.13, 0.13, 0.02, x, 0.515, -0.14, '#1a1410', 'liso', 12);
      cx(g, 0.1, 0.02, 0.2, x, 0.515, 0.08, '#1a1410');
    }
    // a valeta de água corrente na frente
    cx(g, W, 0.04, 0.12, 0, 0.0, 0.2, '#5a8aa8');
    // o balde e a esponja no pau
    ci(g, 0.11, 0.09, 0.2, W / 2 - 0.15, 0.0, 0.32, MAD, 'madeira', 10);
    ci(g, 0.1, 0.1, 0.02, W / 2 - 0.15, 0.17, 0.32, '#6a9ac0');
    const pau = cx(g, 0.03, 0.62, 0.03, W / 2 - 0.15, 0.18, 0.32, MAD_CL, 'madeira');
    pau.rotation.z = 0.3;
    cx(g, 0.1, 0.08, 0.08, W / 2 - 0.33, 0.74, 0.32, '#d8c070', 'pano');
  }),
  // o cavalinho de pau (o brinquedo velho do sótão), em cima das rodinhas
  'cavalinho-pau': (g) => {
    for (const x of [-0.24, 0.24]) {
      const r = ci(g, 0.08, 0.08, 0.04, 0, 0, 0, MAD_ESC, 'madeira', 10);
      r.rotation.x = Math.PI / 2;
      r.position.set(x, 0.08, 0.12);
      const r2 = r.clone();
      r2.position.set(x, 0.08, -0.12);
      g.add(r2);
    }
    cx(g, 0.62, 0.06, 0.32, 0, 0.1, 0, MAD, 'madeira');
    for (const x of [-0.2, 0.2]) cx(g, 0.05, 0.22, 0.05, x, 0.16, 0, MAD_CL, 'madeira');
    cx(g, 0.5, 0.18, 0.18, 0, 0.36, 0, '#e8dcc4', 'madeira');
    const pescoco = cx(g, 0.14, 0.3, 0.14, 0.22, 0.44, 0, '#e8dcc4', 'madeira');
    pescoco.rotation.z = -0.4;
    cx(g, 0.22, 0.12, 0.13, 0.36, 0.68, 0, '#e8dcc4', 'madeira');
    cx(g, 0.04, 0.24, 0.15, 0.24, 0.5, 0, '#5a3a1e', 'pano');
    cx(g, 0.16, 0.04, 0.2, -0.02, 0.54, 0, '#a83a3a', 'pano');
    cx(g, 0.03, 0.03, 0.02, 0.42, 0.72, 0.07, '#1a1410');
    const rabo = cx(g, 0.04, 0.2, 0.04, -0.27, 0.32, 0, '#5a3a1e', 'pano');
    rabo.rotation.z = 0.5;
  },
  // as caixas velhas empilhadas (porão e sótão), com uma corda e um pano por cima
  'caixas-velhas': (g, s) => {
    cx(g, 0.62, 0.42, 0.56, -0.08, 0, -0.1, '#8a6a42', 'madeira');
    cx(g, 0.5, 0.36, 0.46, 0.14, 0, 0.2, '#7a5a36', 'madeira');
    cx(g, 0.46, 0.34, 0.42, -0.04 + (s() - 0.5) * 0.08, 0.42, -0.1, '#9a7a4a', 'madeira');
    for (const [x, y, z, w] of [[-0.08, 0.2, 0.19, 0.62], [0.14, 0.17, 0.44, 0.5], [-0.04, 0.58, 0.12, 0.46]] as const) cx(g, w, 0.03, 0.02, x, y, z, MAD_ESC);
    cx(g, 0.48, 0.03, 0.44, -0.04, 0.76, -0.1, '#b8a888', 'pano');
    cx(g, 0.03, 0.4, 0.03, 0.2, 0.42, -0.1, '#c8a870');
    // a poeira em cima
    cx(g, 0.3, 0.005, 0.3, -0.06, 0.765, -0.12, '#d8d0c0');
  },
  // o espelho velho encostado na parede, coberto por um pano (só um cantinho aparece)
  'espelho-coberto': (g) => {
    cx(g, 0.66, 1.5, 0.08, 0, 0, -0.32, MAD_ESC, 'madeira');
    cx(g, 0.56, 1.36, 0.02, 0, 0.07, -0.27, '#b8c8d0', 'metal');
    const pano = cx(g, 0.72, 1.2, 0.06, 0, 0.36, -0.24, '#d8ccb0', 'pano');
    pano.rotation.z = 0.05;
    cx(g, 0.76, 0.14, 0.2, 0, 0, -0.18, '#c8bca0', 'pano');
  },
  // a roda de fiar quebrada e a cadeira de balanço da avó (o sótão)
  'cadeira-balanco': (g) => {
    for (const x of [-0.22, 0.22]) {
      const b = cx(g, 0.05, 0.05, 0.7, x, 0.02, 0, MAD_ESC, 'madeira');
      b.scale.y = 0.06;
      cx(g, 0.04, 0.4, 0.04, x, 0.04, 0.2, MAD, 'madeira');
      cx(g, 0.04, 0.9, 0.04, x, 0.04, -0.2, MAD, 'madeira');
    }
    cx(g, 0.5, 0.05, 0.46, 0, 0.42, 0, MAD, 'madeira');
    cx(g, 0.46, 0.5, 0.04, 0, 0.5, -0.2, MAD_CL, 'madeira');
    cx(g, 0.42, 0.06, 0.4, 0, 0.47, 0.02, '#6a8a5a', 'pano');
    cx(g, 0.5, 0.36, 0.06, 0, 0.46, -0.14, '#c8a060', 'pano');
  },
  // a pilha de pratos e tigelas velhas (o porão)
  'louca-velha': (g, s) => {
    cx(g, 0.86, 0.32, 0.44, 0, 0, -0.2, MAD_ESC, 'madeira');
    for (let k = 0; k < 6; k++) ci(g, 0.13, 0.11, 0.03, -0.25 + (k % 3) * 0.25, 0.32 + Math.floor(k / 3) * 0.04, -0.2 + (s() - 0.5) * 0.06, CREME);
    ci(g, 0.12, 0.08, 0.1, 0.3, 0.4, -0.18, '#b8683a');
    ciDeitado(g, 0.05, 0.3, -0.1, 0.4, -0.06, '#9a8a6a');
    cx(g, 0.1, 0.12, 0.1, 0.0, 0.0, 0.14, FERRO, 'metal');
    ci(g, 0.04, 0.04, 0.12, 0.0, 0.12, 0.14, BRONZE, 'metal', 8);
  },
};
