import * as THREE from 'three';
import { sorteio } from './pixel3d';
import type { Modelo } from './moveis3d/pecas';
import { MODELOS_BASE } from './moveis3d/base';

/**
 * OS MÓVEIS EM 3D DE VERDADE (07/12/2026, pedido do Lucas). As peças (caixa, cilindro, texturas) ficam em
 * moveis3d/pecas.ts; os modelos em moveis3d/base.ts e nos lotes. O que não tem modelo fica no desenho em pé.
 */
const MODELOS: Record<string, Modelo> = { ...MODELOS_BASE };

/** Tem modelo 3D para esse móvel? */
export const temModelo3d = (tipo: string) => tipo in MODELOS;

/**
 * Monta o móvel em 3D no quadradinho (x, y), no chão `chao`, com a frente virada para longe da parede
 * (`frente`: 0 = para o sul/câmera, 1 = leste, 2 = norte, 3 = oeste).
 */
export function movel3d(tipo: string, x: number, y: number, chao: number, frente = 0): THREE.Group | null {
  const m = MODELOS[tipo];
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
