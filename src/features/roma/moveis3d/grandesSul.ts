import { BRONZE, CREME, MAD, MAD_CL, MAD_ESC, PEDRA, ci, ciDeitado, cx, nativo, pernas, type Modelo } from './pecas';

/**
 * OS MÓVEIS DAS CASAS GRANDES DO SUL (10/12/2026, o Lucas: "todas as casas diferentes, bem gigantes e bem
 * detalhadas"). O que faltava do tamanho certo (o desenho enche a pegada que bate): a maca comprida da
 * massagem, os nichos fundos do vestiário, a lousa de pé da taberna e dos achados e perdidos, o cabide das
 * velas, o secador dos ramos e o cabide das toalhas. Frente para +z; as costas na parede (z = -0,5).
 */

export const MODELOS_GRANDES_SUL: Record<string, Modelo> = {
  // a maca da massagem: o estrado comprido nas quatro pernas, o colchão de lona, o furo do rosto e o rolo
  // dos pés (1 de largura, 2 de fundura: a cabeça na parede)
  'cama-massagem': nativo((g, _s, { l, f }) => {
    const W = l - 0.26;
    const D = f - 0.12;
    pernas(g, W, D, 0.46, MAD_ESC, 0.07);
    cx(g, W, 0.08, D, 0, 0.46, 0, MAD, 'madeira');
    cx(g, W - 0.06, 0.1, D - 0.06, 0, 0.54, 0, '#d8c8a0', 'pano');
    // o furo do rosto, perto da parede
    ci(g, 0.09, 0.09, 0.02, 0, 0.64, -D / 2 + 0.2, '#3a2a1e', 'liso', 10);
    // o rolo dos pés e a toalha dobrada
    ciDeitado(g, 0.08, W - 0.1, 0, 0.72, D / 2 - 0.2, '#c8b080', 'pano');
    cx(g, W - 0.16, 0.05, 0.3, 0, 0.64, 0.1, '#f0ece0', 'pano');
    // a barra de baixo, onde fica o pote de óleo
    cx(g, W, 0.04, 0.05, 0, 0.16, 0, MAD_ESC, 'madeira');
    ci(g, 0.07, 0.06, 0.14, W / 2 - 0.12, 0.2, 0.2, '#b8683a', 'liso', 8);
  }),
  // os nichos do vestiário: a parede de madeira com as casinhas, cada uma com a roupa dobrada e o número
  'nichos-vestiario': (g, s) => {
    cx(g, 0.96, 1.7, 0.46, 0, 0, -0.26, MAD, 'madeira');
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 2; c++) {
        const x = -0.23 + c * 0.46;
        const y = 0.12 + r * 0.54;
        cx(g, 0.38, 0.42, 0.04, x, y, -0.04, '#3a2a1e');
        if (s() < 0.7) cx(g, 0.3, 0.12 + s() * 0.1, 0.3, x, y, -0.2, ['#e8dcc4', '#a83a3a', '#3a6a9a', '#c8b078'][Math.floor(s() * 4)]!, 'pano');
        cx(g, 0.08, 0.06, 0.02, x, y + 0.42, -0.02, BRONZE, 'metal');
      }
    cx(g, 1.0, 0.08, 0.5, 0, 1.7, -0.26, MAD_ESC, 'madeira');
  },
  // a lousa de pé (o cavalete com a tábua escura e a letra de giz)
  'lousa-cavalete': (g) => {
    for (const x of [-0.3, 0.3]) {
      const p = cx(g, 0.05, 1.4, 0.05, x, 0, 0.12, MAD_ESC, 'madeira');
      p.rotation.x = -0.12;
    }
    const tras = cx(g, 0.05, 1.3, 0.05, 0, 0, -0.26, MAD_ESC, 'madeira');
    tras.rotation.x = 0.2;
    const t = cx(g, 0.76, 0.78, 0.05, 0, 0.5, 0.06, '#2e3a3e');
    t.rotation.x = -0.12;
    for (let k = 0; k < 4; k++) {
      const l = cx(g, 0.3 + (k % 2) * 0.24, 0.03, 0.01, -0.08 + (k % 2) * 0.06, 0.66 + k * 0.14, 0.1 - k * 0.017, '#e8e8f0');
      l.rotation.x = -0.12;
    }
    cx(g, 0.7, 0.04, 0.1, 0, 0.48, 0.12, MAD, 'madeira');
  },
  // o cabide das velas: o pau de pé com os braços, cada braço com um maço de velas penduradas pelo pavio
  'cabide-velas': (g, s) => {
    ci(g, 0.24, 0.28, 0.08, 0, 0, 0, MAD_ESC, 'madeira', 10);
    ci(g, 0.04, 0.04, 1.5, 0, 0.08, 0, MAD, 'madeira', 8);
    for (const [ang, alt] of [[0, 1.3], [Math.PI / 2, 1.1], [Math.PI, 1.3], [-Math.PI / 2, 1.1]] as const) {
      const bx = Math.cos(ang) * 0.24;
      const bz = Math.sin(ang) * 0.24;
      const b = cx(g, 0.5, 0.03, 0.03, bx / 2, alt, bz / 2, MAD_CL, 'madeira');
      b.rotation.y = -ang;
      for (let k = 0; k < 3; k++) ci(g, 0.025, 0.025, 0.4 + s() * 0.15, bx + (k - 1) * 0.04, alt - 0.55, bz + (k - 1) * 0.03, ['#f0e8d0', '#e8d8a8', '#d8b878'][k]!, 'liso', 6);
    }
  },
  // o secador de ramos: a armação de pau com as varas, as flores e as ervas de cabeça para baixo
  'secador-ramos': (g, s) => {
    for (const x of [-0.36, 0.36]) cx(g, 0.05, 1.6, 0.05, x, 0, 0, MAD, 'madeira');
    for (const y of [0.7, 1.05, 1.4]) {
      cx(g, 0.78, 0.04, 0.04, 0, y, 0, MAD_CL, 'madeira');
      for (let k = 0; k < 4; k++) {
        const cor = ['#9a5a8a', '#c84a5a', '#6a8a4a', '#d8b850', '#8a7ac8'][Math.floor(s() * 5)]!;
        cx(g, 0.1, 0.3, 0.1, -0.27 + k * 0.18, y - 0.3, (s() - 0.5) * 0.3, cor, 'palha');
      }
    }
    cx(g, 0.84, 0.05, 0.6, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.3, 0.12, 0.24, 0.18, 0.05, 0.1, '#c8b070', 'palha');
  },
  // o cabide das toalhas: o pé de bronze com as toalhas brancas e azuis dobradas nos braços
  'cabide-toalhas': (g, s) => {
    ci(g, 0.22, 0.26, 0.06, 0, 0, 0, PEDRA, 'pedra', 10);
    ci(g, 0.035, 0.035, 1.3, 0, 0.06, 0, BRONZE, 'metal', 8);
    for (const sx of [-1, 1]) {
      cx(g, 0.56, 0.03, 0.03, 0, 1.0 + (sx > 0 ? 0.2 : 0), 0, BRONZE, 'metal').rotation.y = sx > 0 ? Math.PI / 2 : 0;
    }
    for (const [x, z, y] of [[-0.2, 0, 0.62], [0.2, 0, 0.62], [0, -0.2, 0.82], [0, 0.2, 0.82]] as const) cx(g, x === 0 ? 0.3 : 0.06, 0.42, z === 0 ? 0.3 : 0.06, x, y, z, s() < 0.6 ? CREME : '#7a9ab0', 'pano');
    cx(g, 0.4, 0.14, 0.34, 0, 0.06, 0.04, '#f0ece0', 'pano');
  },
};
