import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { romaNova } from '@/game/roma/criarRoma';
import { montarSala } from '@/features/roma/interiores3d';

/**
 * O 3D DE DENTRO LEVE (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios" e "olha quão travado tá
 * ficando"): cada andar de cada prédio, montado em 3D (o chão, as paredes e os móveis juntados), tem no
 * máximo 1500 malhas. Mais que isso, o iPhone engasga.
 */
const LIMITE = 1500;
const malhas = (g: THREE.Object3D) => {
  let n = 0;
  g.traverse((o) => void ((o as THREE.Mesh).isMesh && n++));
  return n;
};

describe('o 3D de cada andar é leve', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  afterAll(() => vi.restoreAllMocks());

  it(`nenhum andar de nenhum prédio passa de ${LIMITE} malhas`, () => {
    const ro = romaNova();
    const pesados: string[] = [];
    const contas: [string, number][] = [];
    for (const sala of Object.values(ro.salas)) {
      const passagens = ro.passagens.filter((g) => g.b.andar === `sala:${sala.id}` && g.tipo !== 'barco').map((g) => g.b);
      const n = malhas(montarSala(sala, passagens).g);
      contas.push([sala.id, n]);
      if (n > LIMITE) pesados.push(`${sala.id}: ${n}`);
    }
    if (process.env.MALHAS) console.log(contas.sort((a, b) => b[1] - a[1]).slice(0, 25).map(([i, n]) => `${n} ${i}`).join('\n'));
    expect(contas.length).toBeGreaterThan(100);
    expect(pesados).toEqual([]);
  }, 600_000);
});
