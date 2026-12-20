import * as THREE from 'three';
import { descartar, desbotar, ehFixo, fixar, VIDRO } from '@/features/roma/descartar3d';
import { raiosAteACamera } from '@/features/roma/vista3d';
import { montarSala } from '@/features/roma/interiores3d';
import { ALTO_DA_CASA, SALA, type SalaRoma } from '@/game/roma/romaNova';
import { movel3d } from '@/features/roma/moveis3d';
import { GEO_CAIXA, matsCaixa } from '@/features/roma/moveis3d/pecas';
import { vistaDoGuardado } from '@/features/roma/AbrirGuardado';

/** Conta quem recebeu o aviso de "jogado fora" (dispose). */
function espiar(...coisas: THREE.EventDispatcher<{ dispose: object }>[]) {
  const fora = new Set<unknown>();
  for (const c of coisas) c.addEventListener('dispose', () => fora.add(c));
  return fora;
}

describe('a cena 3D de Roma: jogar fora, desbotar e a câmera', () => {
  // sem o pacote canvas no jsdom: as texturas de pixel ficam vazias (o código já aceita tela sem desenho)
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  afterAll(() => vi.restoreAllMocks());
  it('sair de uma casa com móveis 3D não quebra (material em lista) e não joga fora o que é de todos', () => {
    // o bug do Lucas (08/12/2026): saindo de uma casa sem planta, o mundo caía e a tela ficava preta
    const casa = new THREE.Group();
    const comoda = movel3d('comoda', 3, 4, 0, 0);
    expect(comoda).not.toBeNull();
    casa.add(comoda!);
    const tex = new THREE.Texture();
    const propria = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex }));
    casa.add(propria);
    const deTodos = matsCaixa('#8a5a32', 'madeira');
    const fora = espiar(GEO_CAIXA, ...deTodos, propria.geometry, propria.material, tex);
    expect(() => descartar(casa)).not.toThrow();
    expect(fora.has(GEO_CAIXA)).toBe(false);
    for (const m of deTodos) expect(fora.has(m)).toBe(false);
    expect(fora.has(propria.geometry)).toBe(true);
    expect(fora.has(propria.material)).toBe(true);
    expect(fora.has(tex)).toBe(true);
    // os guardados para todos são marcados
    expect(ehFixo(GEO_CAIXA)).toBe(true);
    expect(deTodos.every(ehFixo)).toBe(true);
  });

  it('uma malha com lista de materiais próprios joga fora cada um uma vez', () => {
    const a = new THREE.MeshBasicMaterial();
    const b = new THREE.MeshBasicMaterial();
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(), [a, b, a, b, a, b]));
    let vezes = 0;
    a.addEventListener('dispose', () => vezes++);
    descartar(g);
    expect(vezes).toBe(1);
  });

  it('o que tapa desbota devagar com cópias dos materiais e volta ao de antes', () => {
    const mat = fixar(new THREE.MeshBasicMaterial({ color: '#ff0000' }));
    const o = new THREE.Mesh(new THREE.BoxGeometry(), mat);
    // na primeira vez já usa uma cópia (o material de todos nunca muda)
    desbotar(o, true);
    expect(o.material).not.toBe(mat);
    expect(mat.transparent).toBe(false);
    expect(mat.opacity).toBe(1);
    for (let k = 0; k < 60; k++) desbotar(o, true);
    expect((o.material as THREE.Material).opacity).toBeCloseTo(VIDRO, 2);
    // sai de trás: volta aos poucos (não de uma vez)
    const k1 = desbotar(o, false);
    expect(k1).toBeLessThan(0.5);
    expect(o.material).not.toBe(mat);
    for (let k = 0; k < 60; k++) desbotar(o, false);
    expect(o.material).toBe(mat);
    expect(o.userData.desbote).toBeUndefined();
  });

  it('desbotada na hora de jogar fora: volta ao normal antes, e o de todos fica', () => {
    const mat = fixar(new THREE.MeshBasicMaterial());
    const o = new THREE.Mesh(new THREE.BoxGeometry(), mat);
    desbotar(o, true);
    const copia = o.material as THREE.Material;
    const fora = espiar(mat, copia);
    descartar(o);
    expect(fora.has(copia)).toBe(true);
    expect(fora.has(mat)).toBe(false);
    expect(o.material).toBe(mat);
  });

  it('as paredes da sala ficam inteiras e paradas (nada de abaixar na frente dele)', () => {
    const w = 6;
    const h = 5;
    const grade = Array.from({ length: w * h }, (_, i) => {
      const x = i % w;
      const y = Math.floor(i / w);
      return x === 0 || y === 0 || x === w - 1 || y === h - 1 ? SALA.PAREDE : SALA.PISO;
    });
    const sala = { w, h, grade, estilo: 'casa', moveis: [] } as unknown as SalaRoma;
    const i = montarSala(sala, []);
    expect(i.fileiras.length).toBeGreaterThan(0);
    // todas na altura cheia (20/12: 3,0 nas casas, quase o dobro do gladiador), inclusive a da frente (a do sul, a
    // mais perto da câmera de antes)
    for (const f of i.fileiras) {
      expect(f.alto).toBe(ALTO_DA_CASA);
      expect(f.m.scale.y).toBe(1);
    }
    expect(i.fileiras.some((f) => f.z === h - 1)).toBe(true);
  });

  it('a caixa entre a câmera e o gladiador tapa; a de trás e a do lado não', () => {
    const pe = new THREE.Vector3(10, 0, 10);
    const olho = new THREE.Vector3(10, 12, 22);
    const tapa = raiosAteACamera(olho, pe);
    expect(tapa(new THREE.Box3(new THREE.Vector3(8, 0, 11), new THREE.Vector3(12, 4, 13)))).toBe(true);
    expect(tapa(new THREE.Box3(new THREE.Vector3(8, 0, 6), new THREE.Vector3(12, 4, 9)))).toBe(false);
    expect(tapa(new THREE.Box3(new THREE.Vector3(14, 0, 11), new THREE.Vector3(16, 4, 13)))).toBe(false);
    // só a cabeça tapada (um prédio baixo não, um alto sim)
    expect(tapa(new THREE.Box3(new THREE.Vector3(8, 0, 10.4), new THREE.Vector3(12, 0.2, 10.6)))).toBe(false);
    // em cima do telhado, o próprio prédio não tapa
    const telhado = new THREE.Box3(new THREE.Vector3(8, -1, 8), new THREE.Vector3(12, 3, 12));
    expect(tapa(telhado, true)).toBe(false);
  });

  it('o móvel aberto: a câmera olha a última parte aberta e volta ao móvel inteiro', () => {
    const geral = { foco: new THREE.Vector3(0, 0.5, 0), elev: 0.5, dist: 4 };
    const parte = (alvo: number, y: number) => ({ alvo, vista: { foco: new THREE.Vector3(0, y, 0.7), elev: 1, perto: 1.4 } });
    const partes = [parte(1, 0.9), parte(1, 0.2)];
    expect(vistaDoGuardado(partes, [0, 1], geral, 1.5).foco.y).toBe(0.2);
    expect(vistaDoGuardado(partes, [1, 0], geral, 1.5).foco.y).toBe(0.9);
    // olha de cima para dentro (mais que a câmera de longe)
    expect(vistaDoGuardado(partes, [0], geral, 1.5).elev).toBeGreaterThan(geral.elev);
    partes[0]!.alvo = 0;
    partes[1]!.alvo = 0;
    expect(vistaDoGuardado(partes, [0, 1], geral, 1.5)).toBe(geral);
  });
});
