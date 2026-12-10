import { MAD, MAD_ESC, type Modelo, ci, cx } from './pecas';
import { MODELOS_LOTE_0 } from './lote0';
import { MODELOS_LOTE_1 } from './lote1';
import { MODELOS_LOTE_3 } from './lote3';
import { MODELOS_LOTE_4 } from './lote4';

/**
 * OS MÓVEIS DOS PRÉDIOS GRANDES DO RIO (10/12/2026: as termas de Agripa, os templos, as casas do Tibre, da
 * Margem Velha e de Óstia, o estaleiro, o hórreo e o mercado dos bois).
 *
 * - os de pendurar na parede (os remos, as redes, os arcos, as aljavas, os anzóis, os serrotes, as portas de
 *   Jano, a chave de Portuno, as redes votivas e o varal do peixe seco): os desenhos de antes, finos e na
 *   parede (deixam passar embaixo, como o quadro e a lamparina);
 * - o alvo de tiro de pé (o tripé com o alvo de palha, do tamanho do quadradinho), para a galeria do Cílon.
 * Frente para +z; as costas na parede (z = -0,5).
 */
export const MODELOS_GRANDES_RIO: Record<string, Modelo> = {
  'remos-na-parede': MODELOS_LOTE_4['remos-parede']!,
  'redes-na-parede': MODELOS_LOTE_4['redes-parede']!,
  'redes-votivas-na-parede': MODELOS_LOTE_4['redes-votivas']!,
  'serrotes-na-parede': MODELOS_LOTE_4['serrotes-parede']!,
  'peixe-seco-na-parede': MODELOS_LOTE_4['varal-peixe-seco']!,
  'arcos-na-parede': MODELOS_LOTE_0['arcos-parede']!,
  'aljavas-na-parede': MODELOS_LOTE_0.aljavas!,
  'anzois-na-parede': MODELOS_LOTE_0.anzois!,
  'portas-na-parede': MODELOS_LOTE_3['portas-jano']!,
  'chave-na-parede': MODELOS_LOTE_1['chave-portuno']!,
  // o alvo de pé: o tripé de madeira e o disco de palha com os anéis pintados
  'alvo-tiro': (g) => {
    for (const [x, z, rz, rx] of [[-0.28, 0.18, 0.18, -0.12], [0.28, 0.18, -0.18, -0.12], [0, -0.28, 0, 0.2]] as const) {
      const p = cx(g, 0.06, 1.1, 0.06, x, 0, z, MAD_ESC, 'madeira');
      p.rotation.z = rz;
      p.rotation.x = rx;
    }
    const d = ci(g, 0.36, 0.36, 0.14, 0, 0, 0, '#d8b860', 'palha', 18);
    d.rotation.x = Math.PI / 2;
    d.position.set(0, 0.9, 0.04);
    for (const [r, cor] of [[0.26, '#a83a2a'], [0.15, '#e8e0d0'], [0.06, '#a83a2a']] as const) {
      const a = ci(g, r, r, 0.02, 0, 0, 0, cor, 'liso', 16);
      a.rotation.x = Math.PI / 2;
      a.position.set(0, 0.9, 0.12);
    }
    cx(g, 0.7, 0.05, 0.62, 0, 0, -0.02, MAD, 'madeira');
  },
};
