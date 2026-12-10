import { CREME, MAD, MAD_CL, MAD_ESC, type Modelo, ciDeitado, cx, nativo } from './pecas';
import { MODELOS_LOTE_1 } from './lote1';
import { MODELOS_LOTE_3 } from './lote3';
import { MODELOS_LOTE_4 } from './lote4';

/**
 * OS MÓVEIS DAS CASAS GRANDES DA BAIXADA (10/12/2026, a lavanderia, a sapataria, a taverna, a ferraria, a
 * padaria, o oleiro, o barbeiro, a oficina do Fio, os banhos e o tecelão, do tamanho da casa da Lívia).
 *
 * - o varal de pé (a armação de madeira com dois fios e os lençóis pendurados: pisa-se em volta, não por
 *   baixo; o desenho tem o tamanho da pegada que bate);
 * - os nichos das trouxas (o armário de madeira aberto, com as roupas dobradas e amarradas em pano);
 * - os de pendurar na parede (as sandálias, as tesouras, a música escrita, o relevo do avô padeiro, as rosas
 *   de ferro, o escudo, os canos, as peles, os panos de remendo e as engrenagens): os mesmos desenhos de
 *   antes, mas agora finos e na parede (deixam passar embaixo, como o quadro e a lamparina).
 * Frente para +z; as costas na parede (z = -0,5).
 */

const LENCOIS = ['#f4f0e6', '#e8e0cc', '#c8d8e8', '#f0e4d0', '#d8c8a8', '#e8d0d0'];

export const MODELOS_GRANDES_BAIXADA_1: Record<string, Modelo> = {
  // o varal de pé: dois cavaletes (um em cada ponta, com o pé largo para não tombar), dois fios e os lençóis
  'varal-roupa': nativo((g, s, { l }) => {
    const W = l - 0.12;
    for (const sx of [-1, 1]) {
      const x = (sx * (W - 0.06)) / 2;
      cx(g, 0.08, 0.06, 0.7, x, 0, 0, MAD_ESC, 'madeira');
      for (const sz of [-1, 1]) {
        const p = cx(g, 0.05, 1.5, 0.05, x, 0.04, sz * 0.2, MAD, 'madeira');
        p.rotation.x = -sz * 0.1;
      }
    }
    for (const z of [-0.16, 0.16]) ciDeitado(g, 0.012, W, 0, 1.46, z, '#c8b888');
    // os lençóis: um por quadradinho em cada fio, uns mais compridos
    for (let k = 0; k < l; k++)
      for (const z of [-0.16, 0.16]) {
        const x = -(l - 1) / 2 + k + (s() - 0.5) * 0.1;
        const alto = 0.6 + s() * 0.35;
        cx(g, 0.78, alto, 0.025, x, 1.46 - alto, z, LENCOIS[Math.floor(s() * LENCOIS.length)]!, 'pano');
        // o prendedor de madeira em cima
        cx(g, 0.04, 0.06, 0.04, x - 0.3, 1.44, z, MAD_CL);
      }
  }),
  // os nichos das trouxas: o armário aberto de madeira, três prateleiras, cada nicho com uma trouxa amarrada
  'nichos-trouxas': (g, s) => {
    cx(g, 0.92, 1.36, 0.5, 0, 0, -0.2, MAD, 'madeira');
    cx(g, 0.84, 1.24, 0.04, 0, 0.06, 0.03, MAD_ESC, 'madeira');
    const cores = ['#f0ece0', '#a43a3a', '#4a7a9a', '#c8a040', '#6a8a5a', '#e8d0b0'];
    for (let r = 0; r < 3; r++) {
      const y = 0.08 + r * 0.42;
      cx(g, 0.86, 0.04, 0.46, 0, y, -0.18, MAD_CL, 'madeira');
      for (const x of [-0.2, 0.2]) {
        const cor = cores[Math.floor(s() * cores.length)]!;
        cx(g, 0.34, 0.24, 0.34, x, y + 0.04, -0.16, cor, 'pano');
        // o nó da trouxa e a etiqueta de pano com o nome
        cx(g, 0.08, 0.06, 0.08, x, y + 0.28, -0.12, cor, 'pano');
        cx(g, 0.1, 0.06, 0.01, x + 0.1, y + 0.12, 0.02, CREME);
      }
    }
    cx(g, 0.04, 1.36, 0.5, 0, 0, -0.2, MAD_ESC, 'madeira');
  },
  // os de pendurar (os mesmos desenhos de antes, agora tratados como coisa da parede)
  'sandalias-na-parede': MODELOS_LOTE_4['sandalias-parede']!,
  'tesouras-na-parede': MODELOS_LOTE_4['tesouras-parede']!,
  'relevo-na-parede': MODELOS_LOTE_4['relevo-padeiro']!,
  'rosas-na-parede': MODELOS_LOTE_4['rosas-secando']!,
  'partituras-na-parede': MODELOS_LOTE_3['partituras-parede']!,
  'panos-na-parede': MODELOS_LOTE_3['panos-remendo']!,
  'peles-na-parede': MODELOS_LOTE_3['peles-esticadas']!,
  'escudo-na-parede': MODELOS_LOTE_1['escudo-redondo']!,
  'canos-na-parede': MODELOS_LOTE_1['canos-parede']!,
  'engrenagens-na-parede': MODELOS_LOTE_1['engrenagens-parede']!,
};
