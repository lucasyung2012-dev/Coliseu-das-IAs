import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { movel3d } from '@/features/roma/moveis3d';
import { juntarPecas } from '@/features/roma/juntar3d';
import { descartar, desbotar, ehFixo, voltarAoNormal } from '@/features/roma/descartar3d';

/**
 * AS PEÇAS DO MÓVEL NUMA MALHA SÓ (10/12/2026, o Lucas: "Quando eu entro na biblioteca, olha quão travado tá
 * ficando."): a estante alta tinha 144 peças e uns 800 desenhos; junta, vira uma malha com poucos desenhos, no
 * mesmo lugar, do mesmo tamanho e com as mesmas cores.
 */
const desenhos = (g: THREE.Object3D) => {
  let n = 0;
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) n += Array.isArray(m.material) ? m.geometry.groups.length || 1 : 1;
  });
  return n;
};
const malhas = (g: THREE.Object3D) => {
  let n = 0;
  g.traverse((o) => void ((o as THREE.Mesh).isMesh && n++));
  return n;
};

describe('juntar as peças de um móvel 3D', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  afterAll(() => vi.restoreAllMocks());

  it('a estante alta da Biblioteca vira uma malha só, com poucos desenhos, no mesmo lugar e do mesmo tamanho', () => {
    const antes = movel3d('estante-alta', 10, 20, 1, 1)!;
    const caixaAntes = new THREE.Box3().setFromObject(antes);
    expect(desenhos(antes)).toBeGreaterThan(300);
    const depois = juntarPecas(movel3d('estante-alta', 10, 20, 1, 1)!);
    expect(malhas(depois)).toBe(1);
    expect(desenhos(depois)).toBeLessThanOrEqual(6);
    const caixa = new THREE.Box3().setFromObject(depois);
    for (const k of ['x', 'y', 'z'] as const) {
      expect(caixa.min[k]).toBeCloseTo(caixaAntes.min[k], 4);
      expect(caixa.max[k]).toBeCloseTo(caixaAntes.max[k], 4);
    }
    // o grupo é o mesmo (posição, giro), e o material de vértice é de todos (não se joga fora com a casa)
    expect(depois.position.x).toBe(antes.position.x);
    expect(depois.rotation.y).toBe(antes.rotation.y);
    const m = depois.children[0] as THREE.Mesh;
    for (const mat of m.material as THREE.Material[]) expect(ehFixo(mat)).toBe(true);
    expect(m.geometry.attributes.color!.count).toBe(m.geometry.attributes.position!.count);
  });

  it('as cores das faces vão para os vértices (o topo claro, a frente, os lados escuros)', () => {
    const g = new THREE.Group();
    const a = new THREE.MeshBasicMaterial({ color: '#ff0000' });
    const b = new THREE.MeshBasicMaterial({ color: '#00ff00' });
    g.add(new THREE.Mesh(new THREE.BoxGeometry(), [a, a, b, b, a, a]));
    juntarPecas(g);
    const m = g.children[0] as THREE.Mesh;
    const cores = m.geometry.attributes.color as THREE.BufferAttribute;
    const vistas = new Set<string>();
    for (let i = 0; i < cores.count; i++) vistas.add(`${cores.getX(i)},${cores.getY(i)},${cores.getZ(i)}`);
    expect(vistas).toEqual(new Set(['1,0,0', '0,1,0']));
    expect(m.geometry.attributes.position!.count).toBe(36);
  });

  it('o que anima ou tem nome fica do jeito que está; desbotar e jogar fora continuam funcionando', () => {
    const g = new THREE.Group();
    const porta = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
    porta.name = 'porta';
    g.add(porta, new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()));
    expect(juntarPecas(g).children).toHaveLength(2);
    const est = juntarPecas(movel3d('estante', 0, 0, 0, 0)!);
    expect(desbotar(est, true)).toBeLessThan(1);
    voltarAoNormal(est);
    expect(() => descartar(est)).not.toThrow();
  });
});
