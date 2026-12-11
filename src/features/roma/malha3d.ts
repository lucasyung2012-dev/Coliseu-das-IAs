import * as THREE from 'three';

/**
 * UMA MALHA SÓ PARA MUITAS PEÇAS (11/12/2026, o Coliseu por dentro): os cartazes, as tochas, as jaulas, os arcos
 * das portas e a arquibancada inteira da arena são montados aqui, peça por peça, numa geometria só (cada
 * quadrilátero com a sua cor de vértice e o seu pedaço da tela). Um desenho por material, em vez de um por peça:
 * o iPhone agradece.
 */
export type V3 = readonly [number, number, number];
/** Um pedaço retangular da tela (em pixels): x, y, largura, altura. */
export interface Recorte {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class Malha {
  readonly pos: number[] = [];
  readonly uv: number[] = [];
  readonly cor: number[] = [];
  constructor(
    readonly W: number,
    readonly H: number,
  ) {}

  /** As coordenadas da tela (u0, v0, u1, v1) de um recorte (o v sobe: a tela vira de cabeça para baixo). */
  uvDe(r: Recorte): [number, number, number, number] {
    return [r.x / this.W, 1 - (r.y + r.h) / this.H, (r.x + r.w) / this.W, 1 - r.y / this.H];
  }

  /** Um quadrilátero a, b, c, d (no sentido anti-horário visto da frente), com a coordenada da tela de cada canto. */
  quad(a: V3, b: V3, c: V3, d: V3, uvs: readonly [number, number, number, number, number, number, number, number], cor: THREE.Color) {
    const p = [a, b, c, a, c, d];
    const u = [0, 1, 2, 0, 2, 3];
    for (let k = 0; k < 6; k++) {
      this.pos.push(p[k]![0], p[k]![1], p[k]![2]);
      this.uv.push(uvs[u[k]! * 2]!, uvs[u[k]! * 2 + 1]!);
      this.cor.push(cor.r, cor.g, cor.b);
    }
  }

  /** O mesmo, com o recorte inteiro esticado (a de baixo à esquerda, b de baixo à direita, c de cima à direita, d de cima à esquerda). */
  quadRecorte(a: V3, b: V3, c: V3, d: V3, r: Recorte, cor: THREE.Color) {
    const [u0, v0, u1, v1] = this.uvDe(r);
    this.quad(a, b, c, d, [u0, v0, u1, v0, u1, v1, u0, v1], cor);
  }

  /** Uma placa em pé, virada para (nx, nz), com o meio em (cx, cy, cz). */
  placa(cx: number, cy: number, cz: number, nx: number, nz: number, w: number, h: number, r: Recorte, cor: THREE.Color) {
    const rx = nz * (w / 2);
    const rz = -nx * (w / 2);
    const h2 = h / 2;
    this.quadRecorte([cx - rx, cy - h2, cz - rz], [cx + rx, cy - h2, cz + rz], [cx + rx, cy + h2, cz + rz], [cx - rx, cy + h2, cz - rz], r, cor);
  }

  /** Uma caixa (os seis lados, cada um com a sua luz), toda com o mesmo recorte. */
  caixa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: Recorte, cor: THREE.Color, luz: readonly number[] = LUZ_DA_CAIXA) {
    const c = (k: number) => cor.clone().multiplyScalar(luz[k]!);
    this.quadRecorte([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], r, c(0)); // leste
    this.quadRecorte([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], r, c(1)); // oeste
    this.quadRecorte([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], r, c(2)); // em cima
    this.quadRecorte([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], r, c(3)); // embaixo
    this.quadRecorte([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], r, c(4)); // sul
    this.quadRecorte([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], r, c(5)); // norte
  }

  get vazia() {
    return this.pos.length === 0;
  }

  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** A luz de cada lado da caixa: leste, oeste, em cima, embaixo, sul, norte. */
export const LUZ_DA_CAIXA = [0.82, 0.74, 1, 0.55, 1, 0.88] as const;

/** A cor (para a cor de vértice) de um texto de cor. */
export const cor = (c: string) => new THREE.Color(c);
