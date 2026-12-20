import * as THREE from 'three';
import { sorteio } from './pixel3d';
import { brilho, ci, cx, nativo, type Modelo } from './moveis3d/pecas';
import { MODELOS_BASE } from './moveis3d/base';
import { MODELOS_LOTE_0 } from './moveis3d/lote0';
import { MODELOS_LOTE_1 } from './moveis3d/lote1';
import { MODELOS_LOTE_2 } from './moveis3d/lote2';
import { MODELOS_LOTE_3 } from './moveis3d/lote3';
import { MODELOS_LOTE_4 } from './moveis3d/lote4';
import { MODELOS_ELEVADOR } from './moveis3d/elevador';
import { MODELOS_CASA_GRANDE } from './moveis3d/casaGrande';
import { MODELOS_JARDIM } from './moveis3d/jardim';
import { MODELOS_APARTAMENTOS } from './moveis3d/apartamentos';
import { MODELOS_GRANDES_BAIXADA_1 } from './moveis3d/grandesBaixada1';
import { MODELOS_GRANDES_BAIXADA_2 } from './moveis3d/grandesBaixada2';
import { MODELOS_GRANDES_RIO } from './moveis3d/grandesRio';
import { MODELOS_GRANDES_SUL } from './moveis3d/grandesSul';
import { MODELOS_GRANDES_MAQUINAS } from './moveis3d/grandesMaquinas';
import { MODELOS_RECANTOS } from './moveis3d/recantos';


/**
 * OS MÓVEIS EM 3D DE VERDADE (07/12/2026, pedido do Lucas). As peças (caixa, cilindro, texturas) ficam em
 * moveis3d/pecas.ts; os modelos em moveis3d/base.ts e nos lotes. O que não tem modelo fica no desenho em pé.
 */
const MODELOS: Record<string, Modelo> = { ...MODELOS_LOTE_0, ...MODELOS_LOTE_1, ...MODELOS_LOTE_2, ...MODELOS_LOTE_3, ...MODELOS_LOTE_4, ...MODELOS_BASE, ...MODELOS_ELEVADOR, ...MODELOS_CASA_GRANDE, ...MODELOS_JARDIM, ...MODELOS_APARTAMENTOS, ...MODELOS_GRANDES_BAIXADA_1, ...MODELOS_GRANDES_BAIXADA_2, ...MODELOS_GRANDES_RIO, ...MODELOS_GRANDES_SUL, ...MODELOS_GRANDES_MAQUINAS, ...MODELOS_RECANTOS };

/** O troféu de cada chefão vencido (o Ludus): taça de bronze no pedestal de mármore. */
const trofeu: Modelo = (g) => {
  cx(g, 0.5, 0.7, 0.5, 0, 0, -0.1, '#e8e2d4', 'pedra');
  cx(g, 0.58, 0.06, 0.58, 0, 0.7, -0.1, '#d8d0c0', 'pedra');
  ci(g, 0.08, 0.12, 0.06, 0, 0.76, -0.1, '#d8a838', 'metal', 12);
  ci(g, 0.03, 0.03, 0.16, 0, 0.82, -0.1, '#d8a838', 'metal', 8);
  ci(g, 0.2, 0.08, 0.22, 0, 0.98, -0.1, '#e8b840', 'metal', 14);
  for (const x of [-0.22, 0.22]) cx(g, 0.05, 0.14, 0.03, x, 1.02, -0.1, '#d8a838', 'metal');
  brilho(g, 0.3, 0.02, 0.1, 0, 0.4, 0.16, '#f2c14e');
};

/**
 * 20/12/2026 (as casas com átrio): a coluna de dentro e o tanque da chuva no meio do átrio (o implúvio), de
 * pé em 3D de verdade (o tanque era só pintado no chão).
 */
const colunaInterna: Modelo = (g) => {
  cx(g, 0.7, 0.14, 0.7, 0, 0, 0, '#c8bea8', 'pedra');
  ci(g, 0.26, 0.3, 2.3, 0, 0.14, 0, '#efe8da', 'pedra', 12);
  cx(g, 0.66, 0.16, 0.66, 0, 2.44, 0, '#d8d0c0', 'pedra');
};
const impluvio: Modelo = nativo((g, _s, { l, f }) => {
  const W = l - 0.12;
  const D = f - 0.12;
  // a borda de mármore, baixinha, e a água no fundo
  cx(g, W, 0.16, 0.14, 0, 0, -D / 2 + 0.07, '#e8e0d0', 'pedra');
  cx(g, W, 0.16, 0.14, 0, 0, D / 2 - 0.07, '#e8e0d0', 'pedra');
  cx(g, 0.14, 0.16, D, -W / 2 + 0.07, 0, 0, '#e8e0d0', 'pedra');
  cx(g, 0.14, 0.16, D, W / 2 - 0.07, 0, 0, '#e8e0d0', 'pedra');
  cx(g, W - 0.28, 0.06, D - 0.28, 0, 0, 0, '#3a7a9a', 'liso');
  cx(g, (W - 0.28) * 0.5, 0.062, (D - 0.28) * 0.3, -0.1, 0, -0.05, '#6aa8c8', 'liso');
});
MODELOS['coluna-interna'] = colunaInterna;
MODELOS.impluvio = impluvio;

/** Tem modelo 3D para esse móvel? */
export const temModelo3d = (tipo: string) => tipo in MODELOS;

/** Os que ficam compridos repetindo o modelo de um quadradinho (a estante de 2 é duas estantes lado a lado). */
const REPETE = /^(estante|prateleira|potes-ervas|balcao|nichos-|barris-|armario|arquivo-|tanque-lavar|ninhos-pombo)/;
/** Os grandes que também ficam mais altos quando crescem (forno, forja, prensa, moinho, máquina). */
const CRESCE = /^(forno|forja|fornalha|prensa|mo-pedra|maquina|tonel|biga|casco-barco|tear|lareira)/;

/**
 * Monta o móvel em 3D com o canto de cima à esquerda da pegada em (x, y), no chão `chao`, com a frente
 * virada para longe da parede (`frente`: 0 = para o sul/câmera, 1 = leste, 2 = norte, 3 = oeste) e a pegada
 * de `w` × `h` quadradinhos (na sala, sem girar). O modelo que sabe se montar em qualquer tamanho se monta
 * no tamanho; o comprido de prateleiras se repete; o resto estica para caber (o forno também cresce).
 */
export function movel3d(tipo: string, x: number, y: number, chao: number, frente = 0, w = 1, h = 1): THREE.Group | null {
  const m = MODELOS[tipo] ?? (tipo.startsWith('trofeu-') ? trofeu : undefined);
  if (!m) return null;
  const g = new THREE.Group();
  const deLado = frente === 1 || frente === 3;
  const l = deLado ? h : w;
  const f = deLado ? w : h;
  const s = sorteio(x * 131 + y * 17 + tipo.length);
  if (m.nativo || (l === 1 && f === 1)) m(g, s, { l, f });
  else if (REPETE.test(tipo))
    for (let i = 0; i < l; i++)
      for (let j = 0; j < f; j++) {
        const parte = new THREE.Group();
        m(parte, s);
        parte.position.set(-(l - 1) / 2 + i, 0, -(f - 1) / 2 + j);
        g.add(parte);
      }
  else {
    const dentro = new THREE.Group();
    m(dentro, s);
    dentro.scale.set(l, CRESCE.test(tipo) ? Math.min(1.45, 1 + 0.12 * (l * f - 1)) : 1, f);
    g.add(dentro);
  }
  g.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][frente]!;
  g.position.set(x + w / 2, chao, y + h / 2);
  return g;
}

/** Para onde o móvel olha: as costas na parede (norte primeiro, depois oeste, leste e sul). */
export function frenteDoMovel(parede: (dx: number, dy: number) => boolean): number {
  if (parede(0, -1)) return 0;
  if (parede(-1, 0)) return 1;
  if (parede(1, 0)) return 3;
  if (parede(0, 1)) return 2;
  return 0;
}
