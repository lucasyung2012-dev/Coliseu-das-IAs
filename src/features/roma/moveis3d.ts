import * as THREE from 'three';
import { sorteio } from './pixel3d';
import { brilho, ci, cx, type Modelo } from './moveis3d/pecas';
import { MODELOS_BASE } from './moveis3d/base';
import { MODELOS_LOTE_0 } from './moveis3d/lote0';
import { MODELOS_LOTE_1 } from './moveis3d/lote1';
import { MODELOS_LOTE_2 } from './moveis3d/lote2';
import { MODELOS_LOTE_3 } from './moveis3d/lote3';
import { MODELOS_LOTE_4 } from './moveis3d/lote4';
import { MODELOS_ELEVADOR } from './moveis3d/elevador';


/**
 * OS MÓVEIS EM 3D DE VERDADE (07/12/2026, pedido do Lucas). As peças (caixa, cilindro, texturas) ficam em
 * moveis3d/pecas.ts; os modelos em moveis3d/base.ts e nos lotes. O que não tem modelo fica no desenho em pé.
 */
const MODELOS: Record<string, Modelo> = { ...MODELOS_LOTE_0, ...MODELOS_LOTE_1, ...MODELOS_LOTE_2, ...MODELOS_LOTE_3, ...MODELOS_LOTE_4, ...MODELOS_BASE, ...MODELOS_ELEVADOR };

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

/** Tem modelo 3D para esse móvel? */
export const temModelo3d = (tipo: string) => tipo in MODELOS;

/**
 * Monta o móvel em 3D no quadradinho (x, y), no chão `chao`, com a frente virada para longe da parede
 * (`frente`: 0 = para o sul/câmera, 1 = leste, 2 = norte, 3 = oeste).
 */
export function movel3d(tipo: string, x: number, y: number, chao: number, frente = 0): THREE.Group | null {
  const m = MODELOS[tipo] ?? (tipo.startsWith('trofeu-') ? trofeu : undefined);
  if (!m) return null;
  const g = new THREE.Group();
  m(g, sorteio(x * 131 + y * 17 + tipo.length));
  g.rotation.y = [0, Math.PI / 2, Math.PI, -Math.PI / 2][frente]!;
  g.position.set(x + 0.5, chao, y + 0.5);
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
