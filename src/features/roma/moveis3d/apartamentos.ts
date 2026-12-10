import { BRONZE, CREME, MAD, MAD_CL, MAD_ESC, cx, naParede, type Modelo } from './pecas';

/**
 * OS MÓVEIS DOS PRÉDIOS DE APARTAMENTO (10/12/2026, as ínsulas da Baixada): o que a portaria e o patamar da
 * escada de um prédio de muita gente têm e as casas não têm.
 * - as caixas de recado: o armarinho de nichos da portaria, um nicho para cada apartamento, com os bilhetes
 *   e os pacotes esperando o dono (fica no chão, encostado na parede);
 * - o quadro dos moradores: a tábua pendurada no patamar com uma plaquinha para cada apartamento (fina, na
 *   parede; dá para passar embaixo).
 * Frente para +z; as costas na parede (z = -0,5).
 */

const PAPEL = '#f0e8d0';
const LACRE = '#a42a2a';

export const MODELOS_APARTAMENTOS: Record<string, Modelo> = {
  // as caixas de recado: o armarinho de 3 x 4 nichos em cima de um pé de gavetas, com bilhetes e um pacote
  'caixas-recado': (g, s) => {
    const z = -0.2;
    cx(g, 0.86, 0.42, 0.56, 0, 0, z, MAD_ESC, 'madeira');
    for (const x of [-0.2, 0.2]) cx(g, 0.34, 0.14, 0.02, x, 0.18, z + 0.28, MAD, 'madeira');
    for (const x of [-0.2, 0.2]) cx(g, 0.06, 0.03, 0.03, x, 0.23, z + 0.29, BRONZE, 'metal');
    cx(g, 0.86, 1.02, 0.5, 0, 0.42, z - 0.03, MAD, 'madeira');
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 3; k++) {
        const x = -0.27 + k * 0.27;
        const y = 0.49 + r * 0.24;
        cx(g, 0.22, 0.19, 0.04, x, y, z + 0.21, '#2a1a0e');
        if (s() < 0.7) cx(g, 0.16, 0.04 + s() * 0.1, 0.02, x, y + 0.01, z + 0.23, PAPEL, 'pano');
        if (s() < 0.25) cx(g, 0.04, 0.03, 0.01, x + 0.03, y + 0.05, z + 0.245, LACRE);
        // a plaquinha de latão embaixo de cada nicho
        cx(g, 0.08, 0.02, 0.01, x, y - 0.03, z + 0.235, BRONZE, 'metal');
      }
    cx(g, 0.92, 0.05, 0.54, 0, 1.44, z - 0.03, MAD_ESC, 'madeira');
    // um pacote amarrado esperando em cima
    cx(g, 0.26, 0.14, 0.2, 0.18, 1.49, z, '#b89a6a', 'pano');
    cx(g, 0.27, 0.015, 0.03, 0.18, 1.56, z, '#6a4a2a');
  },
  // o quadro dos moradores: a moldura, a tábua clara e uma plaquinha escrita para cada apartamento
  'quadro-moradores': (g, s) => {
    const z = naParede;
    cx(g, 0.84, 0.74, 0.06, 0, 1.0, z, MAD_ESC, 'madeira');
    cx(g, 0.74, 0.64, 0.02, 0, 1.05, z + 0.04, MAD_CL, 'madeira');
    cx(g, 0.5, 0.08, 0.015, 0, 1.58, z + 0.055, CREME);
    for (let r = 0; r < 4; r++) {
      const y = 1.12 + r * 0.11;
      cx(g, 0.56, 0.07, 0.015, 0, y, z + 0.055, PAPEL, 'pano');
      // as letrinhas (risquinhos de tinta) do nome de quem mora
      const n = 3 + Math.floor(s() * 4);
      for (let k = 0; k < n; k++) cx(g, 0.05, 0.015, 0.01, -0.22 + k * 0.08, y + 0.03, z + 0.065, '#3a2414');
    }
    // o prego e o cordão
    cx(g, 0.04, 0.04, 0.04, 0, 1.78, z + 0.02, '#4a4a52', 'metal');
  },
};
