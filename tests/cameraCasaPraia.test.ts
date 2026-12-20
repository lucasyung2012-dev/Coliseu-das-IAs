import * as THREE from 'three';
import { abaixarParedesNaFrente, montarSala, velarComodos, VEU_DO_COMODO } from '@/features/roma/interiores3d';
import { zonaDaCurva } from '@/features/roma/relevo';
import { SALA, type SalaRoma } from '@/game/roma/romaNova';

/** Uma casa 12 x 7 com dois cômodos (o da esquerda e o da direita) e uma parede no meio, com uma porta. */
function casa(): SalaRoma {
  const w = 12;
  const h = 7;
  const grade = Array.from({ length: w * h }, (_, i) => {
    const x = i % w;
    const y = Math.floor(i / w);
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return SALA.PAREDE;
    if (x === 6 && y !== 3) return SALA.PAREDE;
    return SALA.PISO;
  });
  return {
    w,
    h,
    grade,
    estilo: 'casa',
    moveis: [],
    comodos: [
      { nome: 'cozinha', x0: 1, y0: 1, x1: 5, y1: 5 },
      { nome: 'sala', x0: 7, y0: 1, x1: 10, y1: 5 },
    ],
  } as unknown as SalaRoma;
}

/** A altura (a escala) do bloco de parede em (x, y). */
function alturaDoBloco(i: ReturnType<typeof montarSala>, x: number, y: number) {
  const m = new THREE.Matrix4();
  const s = new THREE.Vector3();
  for (const f of i.fileiras) {
    if (f.z !== y || !f.cel) continue;
    const n = f.cel.indexOf(x);
    if (n < 0) continue;
    (f.m as THREE.InstancedMesh).getMatrixAt(n, m);
    m.decompose(new THREE.Vector3(), new THREE.Quaternion(), s);
    return s.y;
  }
  return NaN;
}

describe('a câmera dentro de casa (20/12/2026, o Lucas: "dentro de casa eu sumo")', () => {
  it('a parede entre ele e a câmera abaixa até o rodapé, de qualquer lado; a de trás dele fica inteira', () => {
    const i = montarSala(casa(), []);
    const cheia = alturaDoBloco(i, 6, 2);
    // ele na cozinha (x 4), a câmera do outro lado da parede do meio (no leste, dentro da sala)
    for (let k = 0; k < 40; k++) abaixarParedesNaFrente(i, 4.5, 2.5, 9.5, 2.5);
    expect(alturaDoBloco(i, 6, 2)).toBeLessThan(cheia * 0.3);
    // a parede de trás dele (a oeste) não tapa: fica inteira
    expect(alturaDoBloco(i, 0, 2)).toBeCloseTo(cheia, 5);
    // a câmera vai para o oeste: a parede do meio volta a subir (devagar) e a do oeste é que abaixa
    for (let k = 0; k < 60; k++) abaixarParedesNaFrente(i, 4.5, 2.5, -3, 2.5);
    expect(alturaDoBloco(i, 6, 2)).toBeCloseTo(cheia, 5);
    expect(alturaDoBloco(i, 0, 2)).toBeLessThan(cheia * 0.3);
  });

  it('os outros cômodos escurecem; o dele fica limpo (e nunca preto)', () => {
    const i = montarSala(casa(), []);
    expect(i.veus?.length).toBe(2);
    for (let k = 0; k < 80; k++) velarComodos(i, 3.5, 3.2);
    const [cozinha, sala] = i.veus!;
    expect(cozinha!.m.visible).toBe(false);
    expect(sala!.k).toBeCloseTo(VEU_DO_COMODO, 2);
    expect(VEU_DO_COMODO).toBeLessThan(0.8);
    // passou pela porta: troca, devagar
    velarComodos(i, 8.5, 3.2);
    expect(cozinha!.k).toBeGreaterThan(0);
    expect(cozinha!.k).toBeLessThan(VEU_DO_COMODO * 0.5);
    for (let k = 0; k < 80; k++) velarComodos(i, 8.5, 3.2);
    expect(sala!.m.visible).toBe(false);
    expect(cozinha!.k).toBeCloseTo(VEU_DO_COMODO, 2);
    // o véu só tem a face de fora (com a câmera dentro dele, não escurece a tela inteira)
    expect((cozinha!.m.material as THREE.Material).side).toBe(THREE.FrontSide);
  });
});

describe('a câmera na praia de Óstia (20/12/2026, o Lucas: "na praia a câmera sempre buga")', () => {
  it('em toda a praia e até o farol a câmera fica do lado da terra, olhando o mar (sem meia-volta)', () => {
    for (let y = 192; y <= 226; y += 0.5)
      for (let x = 1; x <= 30; x += 1) {
        const z = zonaDaCurva(x + 0.5, y);
        expect(z, `${x},${y}`).not.toBeNull();
        expect(z!.zona.giro, `${x},${y} (${z!.zona.id})`).toBe(Math.PI);
        expect(z!.pesoGiro, `${x},${y} (${z!.zona.id})`).toBeGreaterThan(0.999);
      }
  });

  it('chegando perto do farol, a câmera só se afasta aos poucos (sem pulo)', () => {
    let antes = zonaDaCurva(14.5, 205)!;
    for (let y = 205.1; y <= 222; y += 0.1) {
      const z = zonaDaCurva(14.5, y)!;
      const longe = (q: typeof z) => (q.zona.longe ?? 0) * q.peso;
      expect(Math.abs(longe(z) - longe(antes)), `y ${y.toFixed(1)}`).toBeLessThan(1);
      antes = z;
    }
  });
});
