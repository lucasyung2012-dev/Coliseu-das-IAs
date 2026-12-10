import { BARRO, BRONZE, FERRO, MAD, MAD_CL, MAD_ESC, PEDRA, ci, ciDeitado, cx, nativo, type Modelo } from './pecas';

/**
 * OS MÓVEIS DAS CASAS GRANDES DA BAIXADA, LEVA 2 (10/12/2026): o que faltava para o ofício de cada casa
 * aparecer de verdade (plantasGrandesBaixada2.ts). Todos se montam do tamanho da pegada. Frente para +z; as
 * costas na parede (z = -0,5).
 */

/**
 * O varal em pé: dois pés, a vara em cima e o que seca pendurado em fileira, de comprimentos diferentes (as
 * linguiças do Prisco no defumadouro; os maços de ervas da Ópia no secadouro), com a bandeja embaixo.
 */
const varal = (cores: string[], grosso: number, bandeja: string): Modelo =>
  nativo((g, s, { l }) => {
    const W = l - 0.12;
    for (const sx of [-1, 1]) {
      cx(g, 0.08, 1.5, 0.08, (sx * (W - 0.08)) / 2, 0, -0.05, MAD_ESC, 'madeira');
      cx(g, 0.12, 0.06, 0.62, (sx * (W - 0.08)) / 2, 0, -0.05, MAD, 'madeira');
    }
    ciDeitado(g, 0.035, W, 0, 1.42, -0.05, MAD_CL, 'madeira');
    const n = Math.round(W * 7);
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 0.12 + (k * (W - 0.24)) / Math.max(1, n - 1);
      const comp = 0.36 + s() * 0.3;
      cx(g, grosso, comp, grosso, x, 1.42 - comp, -0.05 + (k % 2 ? 0.06 : -0.04), cores[k % cores.length]!, 'pano');
      cx(g, 0.015, 0.06, 0.015, x, 1.42, -0.05, '#d8c8a0');
    }
    cx(g, W - 0.2, 0.05, 0.42, 0, 0.02, -0.05, bandeja, 'madeira');
  });

export const MODELOS_GRANDES_BAIXADA_2: Record<string, Modelo> = {
  // o varal das linguiças do Prisco (o defumadouro do porão), com a bandeja de pingar a gordura
  'varal-linguicas': varal(['#8a3a2a', '#a85a3a', '#8a3a2a'], 0.07, '#6a5a4a'),
  // o varal dos maços de ervas da Ópia (o secadouro do sótão): alecrim, hortelã, sálvia e lavanda
  'varal-ervas': varal(['#4a7a3a', '#6a9a4a', '#8a9a6a', '#7a6a9a'], 0.11, '#c8b070'),
  // o tanque grande do Castelo da Água: a borda de pedra, a água azul, a régua de bronze e as três bocas de
  // saída (fontes, termas, casas) na borda da frente
  'tanque-castelo': nativo((g, _s, { l, f }) => {
    const W = l - 0.1;
    const D = f - 0.1;
    cx(g, W, 0.55, D, 0, 0, 0, PEDRA, 'pedra');
    cx(g, W + 0.04, 0.08, D + 0.04, 0, 0.55, 0, '#c8c0b0', 'pedra');
    cx(g, W - 0.4, 0.04, D - 0.4, 0, 0.6, 0, '#3a7a9a');
    cx(g, W - 0.8, 0.045, D - 0.8, 0, 0.6, 0, '#4a8aaa');
    // a régua de medir no meio
    cx(g, 0.08, 0.9, 0.08, 0, 0.55, 0, BRONZE, 'metal');
    for (const y of [0.75, 0.95, 1.15]) cx(g, 0.2, 0.025, 0.1, 0, y, 0, BRONZE, 'metal');
    // as três bocas de saída na frente e a bica de entrada atrás
    for (const x of [-W / 3, 0, W / 3]) {
      cx(g, 0.34, 0.3, 0.12, x, 0.12, D / 2 - 0.02, '#8a847a', 'pedra');
      ci(g, 0.08, 0.08, 0.04, x, 0.22, D / 2 + 0.03, '#1a2a3a');
    }
    cx(g, 0.5, 0.22, 0.2, 0, 0.6, -D / 2 + 0.1, '#8a847a', 'pedra');
    cx(g, 0.24, 0.04, 0.3, 0, 0.66, -D / 2 + 0.3, '#6aaaca');
  }),
  // o funil do trigo do alto do moinho: a caixa de madeira em cima de quatro pés, larga em cima e fina embaixo,
  // cheia de grão, com o cano que desce pelo chão até a mó
  'funil-trigo': nativo((g, _s, { l, f }) => {
    const W = l - 0.16;
    const D = f - 0.16;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cx(g, 0.1, 1.0, 0.1, (sx * (W - 0.1)) / 2, 0, (sz * (D - 0.1)) / 2, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) {
      const t = k / 3;
      cx(g, W * (0.35 + 0.65 * t), 0.14, D * (0.35 + 0.65 * t), 0, 0.55 + k * 0.14, 0, k % 2 ? MAD : MAD_CL, 'madeira');
    }
    cx(g, W - 0.12, 0.04, D - 0.12, 0, 1.12, 0, '#d8b860');
    ci(g, 0.1, 0.1, 0.55, 0, 0, 0, MAD_ESC, 'madeira', 8);
  }),
  // a balança de pesar os sacos (a entrada do moinho): a trave em cima de dois pés, um prato de cada lado
  'balanca-sacos': nativo((g, _s, { l }) => {
    const W = l - 0.14;
    cx(g, W, 0.08, 0.5, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, 0.12, 1.3, 0.12, 0, 0.08, 0, MAD, 'madeira');
    cx(g, W - 0.1, 0.06, 0.08, 0, 1.36, 0, FERRO, 'metal');
    for (const sx of [-1, 1]) {
      const x = (sx * (W - 0.4)) / 2;
      cx(g, 0.02, 0.62, 0.02, x, 0.74, 0, FERRO, 'metal');
      ci(g, 0.24, 0.2, 0.05, x, 0.7, 0, BRONZE, 'metal', 12);
    }
    cx(g, 0.34, 0.3, 0.3, (W - 0.4) / 2, 0.75, 0, '#d8c8a0', 'pano');
  }),
  // a carteira da escola com o tampo inclinado e o tinteiro, para dois alunos
  'carteira-dupla': nativo((g, _s, { l }) => {
    const W = l - 0.1;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cx(g, 0.06, 0.62, 0.06, (sx * (W - 0.1)) / 2, 0, sz * 0.22, MAD_ESC, 'madeira');
    const t = cx(g, W, 0.05, 0.56, 0, 0.62, 0, MAD_CL, 'madeira');
    t.rotation.x = 0.12;
    for (const x of [-W / 4, W / 4]) {
      ci(g, 0.04, 0.04, 0.05, x, 0.68, -0.18, '#1a1410', 'liso', 8);
      cx(g, 0.22, 0.015, 0.16, x, 0.67, 0.06, '#e8dcc0');
    }
    cx(g, W, 0.04, 0.1, 0, 0.22, 0.24, MAD, 'madeira');
  }),
  // a mó de mão grande da sala das mós (o moinho da Ceres): a pedra de baixo, a de cima com o furo do grão
  // e o funil de madeira em cima, numa base de tábuas
  'mo-grande': nativo((g, _s, { l, f }) => {
    const R = Math.min(l, f) / 2 - 0.08;
    cx(g, l - 0.08, 0.16, f - 0.08, 0, 0, 0, MAD_ESC, 'madeira');
    ci(g, R, R, 0.3, 0, 0.16, 0, '#9a948a', 'pedra', 18);
    ci(g, R * 0.92, R * 0.92, 0.26, 0, 0.46, 0, '#b0aa9e', 'pedra', 18);
    ci(g, 0.12, 0.12, 0.02, 0, 0.72, 0, '#2a2420');
    // o funil e as pernas dele
    ci(g, 0.42, 0.12, 0.4, 0, 0.9, 0, MAD, 'madeira', 8);
    for (const sx of [-1, 1]) cx(g, 0.06, 0.6, 0.06, sx * 0.4, 0.72, 0, MAD_ESC, 'madeira');
    // a farinha caindo em volta e o saco de recolher na frente
    cx(g, R * 1.6, 0.02, 0.2, 0, 0.16, R * 0.9, '#f0ece0');
    ci(g, 0.16, 0.2, 0.4, R * 0.7, 0, f / 2 - 0.26, '#d8c8a0', 'pano', 8);
  }),
  // o banco de válvulas do castelo: o cano grosso deitado na parede com três registros de bronze
  'registros-agua': nativo((g, _s, { l }) => {
    const W = l - 0.1;
    ciDeitado(g, 0.16, W, 0, 0.5, -0.26, '#6e6c6a', 'metal');
    for (const sx of [-1, 1]) cx(g, 0.2, 0.5, 0.3, (sx * (W - 0.2)) / 2, 0, -0.26, PEDRA, 'pedra');
    const n = Math.max(2, l + 1);
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 0.25 + (k * (W - 0.5)) / (n - 1);
      ci(g, 0.06, 0.06, 0.22, x, 0.78, -0.26, FERRO, 'metal', 8);
      const r = ci(g, 0.14, 0.14, 0.03, 0, 0, 0, BRONZE, 'metal', 12);
      r.position.set(x, 1.0, -0.26);
      cx(g, 0.04, 0.3, 0.04, x, 0.1, -0.08, '#5a8aa8');
    }
    cx(g, W, 0.04, 0.2, 0, 0, 0.05, '#4a7a9a');
    cx(g, 0.3, 0.08, 0.06, -W / 2 + 0.3, 0.3, -0.08, BARRO);
  }),
};
