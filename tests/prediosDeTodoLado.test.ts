import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { romaNova } from '@/game/roma/criarRoma';
import { baseDe, FACHADA, type Predio } from '@/game/roma/romaNova';
import { formaDe, jeitoDoTelhado, montarPredio, telhadoPlano } from '@/features/roma/predios3d';
import { noTelhado } from '@/features/roma/telhado3d';
import { Obra } from '@/features/roma/obra3d';
import { paredesDaCaixa, pontoDaParede, medidas, vaosDaParede } from '@/features/roma/paredes3d';
import { montarArquitetura } from '@/features/roma/arquitetura3d';
import { descartar } from '@/features/roma/descartar3d';
import { alturaDoChao } from '@/features/roma/relevo';
import { difAngulo, giroManualDaCidade, janelaDaVista, LIMITE_DA_CIDADE } from '@/features/roma/camera3d';

/**
 * OS PRÉDIOS DE TODO LADO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"): a câmera da
 * cidade dá a volta inteira, então cada prédio tem os quatro lados e o telhado de verdade, e cada um é uma
 * malha só (poucos desenhos por quadro no celular).
 */

const ro = romaNova();

/** Os desenhos (draw calls) de um grupo: uma malha com lista de materiais desenha uma vez por grupo. */
function desenhos(g: THREE.Object3D) {
  let n = 0;
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) n += Array.isArray(m.material) ? m.geometry.groups.length || 1 : 1;
  });
  return n;
}
function malhas(g: THREE.Object3D) {
  let n = 0;
  g.traverse((o) => void ((o as THREE.Mesh).isMesh && n++));
  return n;
}

/**
 * A área (em quadradinhos²) dos triângulos virados para cada lado (o lado de fora: o triângulo é contado
 * pela normal apontando para longe do meio do prédio) e a área de cima (o telhado).
 */
function areas(g: THREE.Object3D, p: Predio) {
  const meio = new THREE.Vector3(p.x + p.w / 2, 0, (p.y + baseDe(p)) / 2);
  const r = { frente: 0, fundo: 0, leste: 0, oeste: 0, cima: 0, maisAlto: -Infinity };
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const n = new THREE.Vector3();
  const t = new THREE.Vector3();
  g.updateMatrixWorld(true);
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i + 2 < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      b.fromBufferAttribute(pos, i + 1).applyMatrix4(m.matrixWorld);
      c.fromBufferAttribute(pos, i + 2).applyMatrix4(m.matrixWorld);
      n.subVectors(b, a).cross(t.subVectors(c, a));
      const area = n.length() / 2;
      if (area < 1e-6) continue;
      n.normalize();
      const centro = t.copy(a).add(b).add(c).divideScalar(3);
      r.maisAlto = Math.max(r.maisAlto, a.y, b.y, c.y);
      // de fora: a normal aponta para longe do meio (no chão); em cima, para cima
      const fora = new THREE.Vector3(centro.x - meio.x, 0, centro.z - meio.z);
      if (Math.abs(n.y) > 0.3) {
        r.cima += area * Math.abs(n.y);
        continue;
      }
      if (fora.x * n.x + fora.z * n.z < 0) n.negate();
      if (n.z > 0.7) r.frente += area;
      else if (n.z < -0.7) r.fundo += area;
      else if (n.x > 0.7) r.leste += area;
      else if (n.x < -0.7) r.oeste += area;
    }
  });
  return r;
}

describe('os prédios de Roma em 3D, de todo lado', () => {
  beforeAll(() => {
    // sem o pacote canvas no jsdom: as telas ficam sem desenho (o código já aceita)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });
  afterAll(() => vi.restoreAllMocks());

  const grupos = new Map<string, THREE.Group>();
  const montado = (p: Predio) => {
    let g = grupos.get(p.id);
    if (!g) {
      g = montarPredio(p);
      grupos.set(p.id, g);
    }
    return g;
  };

  it('todo prédio tem os quatro lados de parede e o telhado (nada é só a fachada de frente)', () => {
    for (const p of ro.predios) {
      const forma = formaDe(p);
      const r = areas(montado(p), p);
      const alto = Math.max(FACHADA, p.alto);
      // cada lado tem pelo menos um tanto de parede (o comprimento daquele lado vezes um pedaço da altura)
      const minX = p.w * alto * 0.25;
      const minZ = Math.min(p.w, p.h) * alto * 0.2;
      expect(r.frente, `${p.id} (${forma}) frente`).toBeGreaterThan(minX);
      expect(r.fundo, `${p.id} (${forma}) fundos`).toBeGreaterThan(minX * (forma === 'coliseu' || forma === 'redondo' || forma === 'farol' ? 0.5 : 1));
      expect(r.leste, `${p.id} (${forma}) leste`).toBeGreaterThan(minZ);
      expect(r.oeste, `${p.id} (${forma}) oeste`).toBeGreaterThan(minZ);
      // o telhado (ou o terraço, ou a cúpula) cobre a planta do prédio (o Coliseu é aberto: a areia e a arquibancada)
      expect(r.cima, `${p.id} (${forma}) telhado`).toBeGreaterThan(p.w * p.h * (forma === 'redondo' ? 0.4 : 0.6));
    }
  });

  it('os fundos têm cara de fundos: janelas e a porta dos fundos (as casas e as ínsulas)', () => {
    for (const p of ro.predios) {
      const forma = formaDe(p);
      if (forma !== 'casa' && forma !== 'insula') continue;
      const alto = Math.max(FACHADA, p.alto) + (forma === 'insula' ? 1.2 : 0);
      const z1 = baseDe(p);
      const chao = Math.min(alturaDoChao(p.x, z1), alturaDoChao(p.x + p.w, z1), alturaDoChao(p.x, p.y), alturaDoChao(p.x + p.w, p.y)) - 0.6;
      const topo = Math.max(alturaDoChao(p.x, z1), alturaDoChao(p.x + p.w, z1)) + alto;
      const fundo = paredesDaCaixa(p.x, p.x + p.w, p.y, z1, chao, topo, alturaDoChao).find((pa) => pa.lado === 'fundo')!;
      const v = vaosDaParede(p, fundo, forma === 'insula' ? 'insula' : 'casa');
      // (20/12) a porta dos fundos só fica se funciona (portasDosFundos.ts; tests/portasDosFundos.test.ts)
      expect(!!v.porta, `${p.id}: porta dos fundos`).toBe(!!p.portasDeFora?.some((q) => q.lado === 'fundo'));
      if (fundo.y1 - fundo.chao > 3) expect(v.janelas.length, `${p.id}: janelas nos fundos`).toBeGreaterThan(0);
      // a porta dos fundos fica no chão dos fundos, dentro da parede
      if (v.porta) {
        expect(v.porta.u).toBeGreaterThanOrEqual(0);
        expect(v.porta.u + v.porta.w).toBeLessThanOrEqual(p.w + 1e-6);
      }
    }
  });

  it('cada prédio é UMA malha (o térreo e o alto da torre, duas), com no máximo dois desenhos cada', () => {
    let total = 0;
    for (const p of ro.predios) {
      const g = montado(p);
      const forma = formaDe(p);
      // o farol tem o fogo e o feixe de luz à parte (eles acendem e giram de noite)
      const maxMalhas = forma === 'torre' ? 2 : forma === 'farol' ? 4 : 1; // + a faixa de luz no mar (10/12)
      expect(malhas(g), `${p.id} (${forma}) malhas`).toBeLessThanOrEqual(maxMalhas);
      expect(desenhos(g), `${p.id} (${forma}) desenhos`).toBeLessThanOrEqual(maxMalhas * 2);
      total += desenhos(g);
      // o orçamento de triângulos de cada prédio (o celular aguenta a rua inteira)
      let tris = 0;
      g.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) tris += (m.geometry.index?.count ?? m.geometry.attributes.position!.count) / 3;
      });
      expect(tris, `${p.id} (${forma}) triângulos`).toBeLessThan(forma === 'coliseu' ? 2000 : 9000);
    }
    // antes eram ~10 a 40 desenhos por prédio; agora no máximo 2 (o pintado e o de cor lisa)
    expect(total / ro.predios.length).toBeLessThanOrEqual(2.1);
  });

  it('o prédio moderno continua com o alto separado (some quando tapa o gladiador)', () => {
    const torre = ro.predios.find((p) => formaDe(p) === 'torre')!;
    const g = montado(torre);
    expect(g.getObjectByName('alto-da-torre')).toBeTruthy();
    expect(malhas(g.getObjectByName('alto-da-torre')!)).toBe(1);
  });

  it('o farol continua com o fogo e o feixe de luz (o Mundo3D liga de noite)', () => {
    const farol = ro.predios.find((p) => p.jeito === 'farol')!;
    const g = montado(farol);
    expect(g.getObjectByName('fogo-do-farol')).toBeTruthy();
    expect(g.getObjectByName('feixe-do-farol')).toBeTruthy();
  });

  it('jogar fora um prédio não joga fora o material de cor lisa da cidade (é de todos)', () => {
    const p = ro.predios.find((q) => formaDe(q) === 'casa')!;
    const g = montarPredio(p);
    const m = g.getObjectByName('corpo') as THREE.Mesh;
    const mats = m.material as THREE.Material[];
    const fora = new Set<unknown>();
    for (const x of mats) x.addEventListener('dispose', () => fora.add(x));
    descartar(g);
    expect(fora.has(mats[0])).toBe(true);
    expect(fora.has(mats[1])).toBe(false);
  });

  it('o telhado de quem anda nele bate com o 3D: terraço reto, duas águas subindo até a cumeeira', () => {
    for (const p of ro.predios.filter((q) => q.andavel)) {
      const j = jeitoDoTelhado(p);
      expect(['duasAguas', 'terraco'], p.id).toContain(j);
      const g = montado(p);
      const box = new THREE.Box3().setFromObject(g);
      const meio = p.x + p.w / 2;
      // o ponto mais alto do telhado no meio do prédio (no mapa: a linha do meio do telhado)
      const yMapa = (p.y - p.alto + baseDe(p) - FACHADA) / 2;
      const { alt } = noTelhado(ro, meio, yMapa);
      if (telhadoPlano(p)) {
        // o terraço: quem anda fica em cima do piso (nem afundado, nem voando)
        expect(alt).toBeLessThan(box.max.y);
        expect(alt).toBeGreaterThan(box.max.y - 3);
      } else expect(alt).toBeLessThanOrEqual(box.max.y + 0.01);
    }
  });

  it('a obra junta tudo numa malha com a tela de pedaços: as uvs ficam dentro de cada pedaço', () => {
    const o = new Obra();
    const a = o.pedaco(40, 20, () => {});
    const b = o.pedaco(30, 50, () => {});
    o.quadP([0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], a);
    o.quadP([0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], b, 0.5);
    o.caixa(0, 0, 0, 1, 1, 1, '#ff0000');
    const m = o.malha('corpo')!;
    expect(m.geometry.groups.length).toBe(2);
    const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
    const us: number[][] = [[], []];
    for (let i = 0; i < 12; i++) us[Math.floor(i / 6)]!.push(uv.getX(i), uv.getY(i));
    for (const lista of us)
      for (const v of lista) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    // os dois pedaços não se encostam na tela (cada um no seu lugar)
    const faixa = (l: number[]): [number, number, number, number] => [Math.min(...l.filter((_, i) => i % 2 === 0)), Math.max(...l.filter((_, i) => i % 2 === 0)), Math.min(...l.filter((_, i) => i % 2)), Math.max(...l.filter((_, i) => i % 2))];
    const [ax0, ax1, ay0, ay1] = faixa(us[0]!);
    const [bx0, bx1, by0, by1] = faixa(us[1]!);
    const separados = ax1 <= bx0 || bx1 <= ax0 || ay1 <= by0 || by1 <= ay0;
    expect(separados).toBe(true);
    // a sombra de cada lado vai na cor do vértice
    const col = m.geometry.attributes.color as THREE.BufferAttribute;
    expect(col.getX(0)).toBeCloseTo(1);
    expect(col.getX(6)).toBeCloseTo(0.5);
  });

  it('as paredes de uma caixa olham para fora (a normal de cada lado aponta para longe do meio)', () => {
    const ps = paredesDaCaixa(0, 4, 0, 3, 0, 2, () => 0);
    expect(ps.map((p) => p.lado)).toEqual(['frente', 'leste', 'oeste', 'fundo']);
    for (const pa of ps) {
      const m = medidas(pa);
      const [x, , z] = pontoDaParede(pa, m.larg / 2, 0, 1);
      // um passo para fora do meio da parede fica fora da caixa
      expect(x < 0 || x > 4 || z < 0 || z > 3).toBe(true);
    }
  });

  it('os arcos e o aqueduto são de pedra de verdade (uma malha só, de todo lado)', () => {
    for (const e of ro.enfeites.filter((q) => ['arco-pilar', 'arco-viga', 'arco-aqueduto', 'pilar-aqueduto'].includes(q.tipo))) {
      const g = montarArquitetura(e, null, () => 0)!;
      expect(g, e.tipo).toBeTruthy();
      expect(malhas(g)).toBe(1);
      const box = new THREE.Box3().setFromObject(g);
      const s = box.getSize(new THREE.Vector3());
      // tem grossura (não é mais uma placa): de lado também se vê
      expect(Math.min(s.x, s.z), e.id).toBeGreaterThan(0.9);
    }
    expect(montarArquitetura({ id: 'x', tipo: 'vaso', x: 0, y: 0 } as never, null, () => 0)).toBeNull();
  });
});

describe('a câmera da cidade dá a volta inteira', () => {
  it('o giro do dedo não tem mais limite na cidade', () => {
    expect(LIMITE_DA_CIDADE).toBe(Infinity);
    let manual = 0;
    // arrastando sempre para o mesmo lado, a câmera passa de 55 graus, de 90, de 180, e dá a volta
    const vistos: number[] = [];
    for (let k = 0; k < 80; k++) {
      manual = giroManualDaCidade(manual + 0.1, 0, 0);
      vistos.push(manual);
    }
    expect(Math.max(...vistos.map(Math.abs))).toBeGreaterThan(Math.PI * 0.95);
    // cada passo anda o mesmo tanto (sem pulo: a volta só é guardada entre -pi e pi)
    for (let k = 1; k < vistos.length; k++) expect(Math.abs(difAngulo(vistos[k - 1]!, vistos[k]!))).toBeCloseTo(0.1);
    // com a câmera sozinha virada (a diagonal do morro), o dedo também gira à vontade
    const auto = 0.6;
    const m = giroManualDaCidade(2.5, auto, 0);
    expect(Math.abs(difAngulo(auto + m, 3.1))).toBeLessThan(1e-9);
  });

  it('um limite pedido ainda corta (quem chama com limite continua igual)', () => {
    const lim = (55 * Math.PI) / 180;
    let manual = 0;
    for (let k = 0; k < 50; k++) manual = giroManualDaCidade(manual + 0.1, 0, 0, lim);
    expect(manual).toBeCloseTo(lim);
  });

  it('o mundo é montado para o lado que a câmera olha (de frente, igual a antes)', () => {
    // de frente (do sul para o norte): 40 para os lados, 56 para o norte, 24 para o sul, como sempre
    const j = janelaDaVista(100, 100, 0);
    expect(j.x0).toBeCloseTo(60);
    expect(j.x1).toBeCloseTo(140);
    expect(j.y0).toBeCloseTo(44);
    expect(j.y1).toBeCloseTo(124);
    // de trás (do norte para o sul): vai mais longe para o sul
    const t = janelaDaVista(100, 100, Math.PI);
    expect(t.y1).toBeCloseTo(156);
    expect(t.y0).toBeCloseTo(76);
    // de lado (do leste para o oeste): mais longe para o oeste
    const l = janelaDaVista(100, 100, Math.PI / 2);
    expect(l.x0).toBeCloseTo(44);
    expect(l.x1).toBeCloseTo(124);
    // o gladiador fica sempre dentro, girando para qualquer lado
    for (let g = 0; g < Math.PI * 2; g += 0.3) {
      const w = janelaDaVista(10, 20, g);
      expect(w.x0 < 10 && w.x1 > 10 && w.y0 < 20 && w.y1 > 20).toBe(true);
    }
  });
});
