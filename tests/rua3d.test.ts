import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Juntador, devolver, formaDe, separar } from '@/features/roma/juntarRua3d';
import { enfeite3d, formaDaArvore, temModeloDeRua } from '@/features/roma/rua3d';
import { setasDaTrilha, SETAS, SOME_PERTO } from '@/features/roma/trilha3d';
import { jeitoDoEnfeite } from '@/features/roma/emPe3d';
import type { Enfeite } from '@/game/roma/romaNova';

const pontos = (f: ReturnType<typeof formaDe>) => f.reduce((a, p) => a + p.pos.length / 3, 0);

describe('as coisas da rua em 3D (rua3d.ts)', () => {
  it('as árvores têm corpo (tronco e copa em blocos), não um desenho chato', () => {
    for (const t of ['pinheiro', 'cipreste', 'oliveira', 'loureiro', 'junco'] as const) {
      const f = formaDaArvore(t, 1);
      const caixa = new THREE.Box3();
      for (const p of f) for (let i = 0; i < p.pos.length; i += 3) caixa.expandByPoint(new THREE.Vector3(p.pos[i], p.pos[i + 1], p.pos[i + 2]));
      const tam = caixa.getSize(new THREE.Vector3());
      // grossa nos dois lados do chão (de qualquer lado da câmera aparece igual)
      expect(tam.x).toBeGreaterThan(0.2);
      expect(tam.z).toBeGreaterThan(0.2);
      // e leve: as do campo são centenas
      expect(pontos(f)).toBeLessThan(520);
    }
    // a de longe (o mirante) é bem mais leve
    expect(pontos(formaDaArvore('pinheiro', 0, true))).toBeLessThan(pontos(formaDaArvore('pinheiro', 0)));
  });

  it('a banca e a fonte são modelos 3D de verdade, do tamanho certo perto do gladiador (1,5)', () => {
    const k = { w: 3, h: 2, dx: 0, dy: -1 };
    const banca = enfeite3d({ id: 'banca-frutas', tipo: 'banca', x: 10, y: 10 } as Enfeite, k, () => 0, 0, () => document.createElement('canvas'))!;
    const j = new Juntador();
    j.por(banca.forma, banca.matriz);
    const { itens } = j.montar();
    const t = itens[0]!.caixa.getSize(new THREE.Vector3());
    expect(t.y).toBeGreaterThan(2.0); // a barraca é uma vez e meia o gladiador
    expect(t.y).toBeLessThan(2.6);
    expect(t.z).toBeGreaterThan(0.8); // tem fundura: não é placa
    const fonte = enfeite3d({ id: 'fonte', tipo: 'fonte', x: 10, y: 10 } as Enfeite, { w: 2, h: 3, dx: 0, dy: -1 }, () => 0, 0, () => document.createElement('canvas'))!;
    const j2 = new Juntador();
    j2.por(fonte.forma, fonte.matriz);
    const tf = j2.montar().itens[0]!.caixa.getSize(new THREE.Vector3());
    expect(tf.y).toBeLessThan(1.8); // a fonte é baixa
    expect(tf.x).toBeGreaterThan(1.5);
    expect(tf.z).toBeGreaterThan(1.5); // redonda
  });

  it('as coisas mais comuns da rua (as que olhavam para a câmera) têm modelo próprio', () => {
    for (const t of ['banca', 'fonte', 'lampiao', 'placa', 'carroca', 'barco-rio', 'varal', 'pinheiro', 'cipreste', 'loureiro', 'poco', 'sarcofago', 'cabeco', 'pergola'] as Enfeite['tipo'][]) expect(temModeloDeRua(t), t).toBe(true);
    // o que é chato de verdade continua sabendo o seu jeito (para o que ficou desenho)
    expect(jeitoDoEnfeite('cartaz')).toBe('fixo');
  });
});

describe('juntar as coisas da rua (juntarRua3d.ts)', () => {
  const caixinha = (cor: string) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1).translate(0, 1, 0), new THREE.MeshBasicMaterial({ color: cor })));
    return g;
  };

  it('várias coisas viram uma malha só e cada uma lembra o seu lugar', () => {
    const j = new Juntador();
    const f = formaDe(caixinha('#ff0000'));
    j.por(f, new THREE.Matrix4().makeTranslation(5, 0, 5));
    j.por(f, new THREE.Matrix4().makeTranslation(-5, 0, 2));
    const r = j.montar();
    expect(r.itens).toHaveLength(2);
    expect(Array.isArray(r.malha.material) ? r.malha.material.length : 1).toBe(1);
    expect(r.itens[0]!.caixa.min.x).toBeCloseTo(4.5);
    expect(r.itens[1]!.caixa.max.y).toBeCloseTo(2);
  });

  it('a coisa que tapa o gladiador sai da malha (fica de vidro) e depois volta igual', () => {
    const j = new Juntador();
    const f = formaDe(caixinha('#00ff00'));
    j.por(f, new THREE.Matrix4().makeTranslation(1, 0, 1));
    j.por(f, new THREE.Matrix4().makeTranslation(3, 0, 1));
    const r = j.montar();
    const pos = r.malha.geometry.attributes.position!.array as Float32Array;
    const antes = Float32Array.from(pos);
    const it = r.itens[1]!;
    const copia = separar(r, it);
    expect(copia.geometry.attributes.position!.count).toBe(it.faixas.reduce((a, [, k]) => a + k, 0));
    const [a, k] = it.faixas[0]!;
    expect(Array.from(pos.subarray(a * 3, (a + k) * 3)).every((v) => v === 0)).toBe(true);
    // a outra coisa não mexeu
    expect(pos[0]).toBe(antes[0]);
    devolver(r, it);
    expect(Array.from(pos)).toEqual(Array.from(antes));
    expect(it.copia).toBeNull();
  });

  it('sem o fundo: as faces viradas para baixo ficam de fora', () => {
    const g = caixinha('#0000ff');
    expect(pontos(formaDe(g, true))).toBe(pontos(formaDe(g)) - 6);
  });
});

describe('as setinhas do caminho no chão (trilha3d.ts)', () => {
  const caminho = [
    { x: 0.5, y: 0.5 },
    { x: 10.5, y: 0.5 },
    { x: 10.5, y: 8.5 },
  ];

  it('aparecem na frente dele, seguindo o caminho, apontando para onde ir', () => {
    const s = setasDaTrilha(caminho, 0.5, 0.6);
    expect(s).toHaveLength(SETAS);
    expect(s[0]!.x).toBeGreaterThan(1);
    expect(s[0]!.dx).toBeCloseTo(1);
    // cada vez mais fracas
    expect(s[0]!.forca).toBeGreaterThan(s[SETAS - 1]!.forca);
  });

  it('viram a esquina com o caminho', () => {
    const s = setasDaTrilha(caminho, 9.5, 0.5);
    expect(s.some((k) => k.dy > 0.9 && k.x === 10.5)).toBe(true);
  });

  it('somem perto do destino e sem caminho', () => {
    expect(setasDaTrilha(caminho, 10.5, 8.5 - SOME_PERTO + 0.3)).toHaveLength(0);
    expect(setasDaTrilha(null, 0, 0)).toHaveLength(0);
    expect(setasDaTrilha([{ x: 1, y: 1 }], 0, 0)).toHaveLength(0);
  });
});
