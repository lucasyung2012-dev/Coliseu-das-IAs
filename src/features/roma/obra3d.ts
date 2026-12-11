import * as THREE from 'three';
import { fixar } from './descartar3d';
import { tela, textura } from './pixel3d';

/**
 * A OBRA: O PRÉDIO INTEIRO NUMA MALHA SÓ (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios").
 *
 * Antes cada parede, cada telhado, cada coluna e cada degrau era uma malha com o seu material e o seu desenho
 * (uns 10 a 40 desenhos por prédio). Agora o prédio é montado aqui, peça por peça, e no fim vira UMA malha com
 * dois desenhos:
 *
 * - o que tem pintura (as paredes com janelas, a fachada da loja, as telhas) vai para UMA tela só do prédio
 *   (o "atlas": cada parede num pedacinho da mesma tela);
 * - o que é cor lisa (beirais, cornijas, peitoris, calhas, varandas, colunas, degraus) vai com a cor no vértice,
 *   num material só para a cidade inteira.
 *
 * A sombra de cada lado (a frente clara, os fundos mais escuros) também vai no vértice: o desenho é o mesmo.
 */

/** Um pedaço reservado na tela do prédio (em pixels) e a pintura dele. */
interface Pedaco {
  w: number;
  h: number;
  pintar: (c: CanvasRenderingContext2D, w: number, h: number) => void;
  x?: number;
  y?: number;
}

/** O material de cor lisa da cidade inteira (cor no vértice), guardado para todos. */
let MAT_COR: THREE.MeshBasicMaterial | null = null;
export function materialDeCor() {
  MAT_COR ??= fixar(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  return MAT_COR;
}

/** As sombras fixas de cada lado (o sol vem do sul, um pouco de leste). */
export const SOMBRA = { cima: 1, frente: 0.95, leste: 0.82, oeste: 0.74, fundo: 0.68, baixo: 0.6 } as const;

const cor = new THREE.Color();
/** Uma cor (texto) com a sombra (k): os números do vértice, no espaço de cor de trabalho do three. */
export function rgb(c: string | THREE.Color, k = 1): [number, number, number] {
  if (typeof c === 'string') cor.set(c);
  else cor.copy(c);
  return [cor.r * k, cor.g * k, cor.b * k];
}

type V3 = [number, number, number];
const tmp = new THREE.Vector3();
const nrm = new THREE.Vector3();

export class Obra {
  /** As peças pintadas: posição, uv local (0 a 1 no pedaço), o pedaço e a sombra. */
  private tp: number[] = [];
  private tu: number[] = [];
  private tk: number[] = [];
  private tc: number[] = [];
  /** As peças de cor lisa. */
  private cp: number[] = [];
  private cc: number[] = [];
  private pedacos: Pedaco[] = [];

  /** Reserva um pedaço da tela do prédio (w x h pixels) com a sua pintura; devolve o número do pedaço. */
  pedaco(w: number, h: number, pintar: Pedaco['pintar']): number {
    this.pedacos.push({ w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), pintar });
    return this.pedacos.length - 1;
  }

  /** Um triângulo pintado (a, b, c com as uvs no pedaço). */
  triP(a: V3, b: V3, c: V3, uv: number[], pedaco: number, sombra = 1) {
    this.tp.push(...a, ...b, ...c);
    this.tu.push(uv[0]!, uv[1]!, uv[2]!, uv[3]!, uv[4]!, uv[5]!);
    this.tk.push(pedaco, pedaco, pedaco);
    this.tc.push(sombra, sombra, sombra);
  }

  /** Um quadrilátero pintado a, b, c, d (no sentido da volta), com as uvs (o pedaço inteiro, por padrão). */
  quadP(a: V3, b: V3, c: V3, d: V3, pedaco: number, sombra = 1, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    this.triP(a, b, c, [uv[0]!, uv[1]!, uv[2]!, uv[3]!, uv[4]!, uv[5]!], pedaco, sombra);
    this.triP(a, c, d, [uv[0]!, uv[1]!, uv[4]!, uv[5]!, uv[6]!, uv[7]!], pedaco, sombra);
  }

  /** Um triângulo de cor lisa. */
  tri(a: V3, b: V3, c: V3, cor: [number, number, number]) {
    this.cp.push(...a, ...b, ...c);
    for (let k = 0; k < 3; k++) this.cc.push(...cor);
  }

  /** Um quadrilátero de cor lisa. */
  quad(a: V3, b: V3, c: V3, d: V3, cor: [number, number, number]) {
    this.tri(a, b, c, cor);
    this.tri(a, c, d, cor);
  }

  /**
   * Uma caixa de cor lisa (centro x, y, z; tamanho w, h, d), cada lado com a sua sombra. `semBaixo`: a face de
   * baixo não vai (ninguém vê, e são dois triângulos a menos).
   */
  caixa(x: number, y: number, z: number, w: number, h: number, d: number, c: string, semBaixo = true) {
    const x0 = x - w / 2;
    const x1 = x + w / 2;
    const y0 = y - h / 2;
    const y1 = y + h / 2;
    const z0 = z - d / 2;
    const z1 = z + d / 2;
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], rgb(c, SOMBRA.cima));
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], rgb(c, SOMBRA.frente));
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], rgb(c, SOMBRA.leste));
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], rgb(c, SOMBRA.oeste));
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], rgb(c, SOMBRA.fundo));
    if (!semBaixo) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], rgb(c, SOMBRA.baixo));
  }

  /** Uma caixa de (x0, y0, z0) até (x1, y1, z1). */
  caixaDe(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, c: string, semBaixo = true) {
    this.caixa((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), c, semBaixo);
  }

  /**
   * Qualquer geometria do three (cilindro, cone, cúpula...) com cor lisa, levada pela matriz `m`. A sombra de
   * cada triângulo vem do lado para onde ele olha (`luz`: o quanto clareia de cima e da frente). `listras`: as
   * caneluras das colunas (um lado sim, um lado não, um tiquinho mais escuro).
   */
  geo(g: THREE.BufferGeometry, m: THREE.Matrix4, c: string, opcoes: { listras?: boolean; plana?: boolean } = {}) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const idx = g.index;
    const n = idx ? idx.count : pos.count;
    const base = rgb(c);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const d = new THREE.Vector3();
    for (let t = 0; t + 2 < n; t += 3) {
      const i0 = idx ? idx.getX(t) : t;
      const i1 = idx ? idx.getX(t + 1) : t + 1;
      const i2 = idx ? idx.getX(t + 2) : t + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(m);
      b.fromBufferAttribute(pos, i1).applyMatrix4(m);
      d.fromBufferAttribute(pos, i2).applyMatrix4(m);
      let k = 1;
      if (!opcoes.plana) {
        nrm.subVectors(b, a).cross(tmp.subVectors(d, a)).normalize();
        // de cima é claro; virado para o sul (a frente), claro; para o norte, mais escuro
        k = 0.7 + 0.3 * Math.max(0, nrm.y) + 0.18 * nrm.z + 0.08 * nrm.x;
        if (opcoes.listras) k *= Math.floor(Math.atan2(nrm.x, nrm.z) / ((Math.PI * 2) / 16) + 16) % 2 ? 0.9 : 1;
        k = Math.max(0.55, Math.min(1.08, k));
      }
      this.tri([a.x, a.y, a.z], [b.x, b.y, b.z], [d.x, d.y, d.z], [base[0] * k, base[1] * k, base[2] * k]);
    }
  }

  /** Qualquer geometria do three com a pintura de um pedaço (as uvs dela, 0 a 1, viram o pedaço), levada por `m`. */
  geoP(g: THREE.BufferGeometry, m: THREE.Matrix4, pedaco: number, sombra = 1) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const idx = g.index;
    const n = idx ? idx.count : pos.count;
    const a = new THREE.Vector3();
    for (let t = 0; t + 2 < n; t += 3) {
      const tri: V3[] = [];
      const uvs: number[] = [];
      for (let k = 0; k < 3; k++) {
        const i = idx ? idx.getX(t + k) : t + k;
        a.fromBufferAttribute(pos, i).applyMatrix4(m);
        tri.push([a.x, a.y, a.z]);
        uvs.push(uv.getX(i), uv.getY(i));
      }
      this.triP(tri[0]!, tri[1]!, tri[2]!, uvs, pedaco, sombra);
    }
  }

  /** Um cilindro em pé (de y0 a y1), de cor lisa. */
  cilindro(x: number, z: number, y0: number, y1: number, r0: number, r1: number, lados: number, c: string, opcoes: { listras?: boolean; tampa?: boolean; giro?: number } = {}) {
    const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, lados, 1, !opcoes.tampa);
    const m = new THREE.Matrix4().makeRotationY(opcoes.giro ?? 0).setPosition(x, (y0 + y1) / 2, z);
    this.geo(g, m, c, opcoes);
    g.dispose();
  }

  /** A coluna de mármore: o corpo com caneluras, a base e o capitel. */
  coluna(x: number, z: number, de: number, ate: number, r = 0.22, c = '#eee8da') {
    this.cilindro(x, z, de + 0.12, ate - 0.16, r * 1.12, r, 8, c, { listras: true });
    this.caixa(x, ate - 0.08, z, r * 3, 0.16, r * 3, '#f2ecdf');
    this.caixa(x, de + 0.06, z, r * 2.8, 0.12, r * 2.8, '#e2dccf');
  }

  get vazia() {
    return !this.tp.length && !this.cp.length;
  }

  /** Quantos triângulos (para os testes e as contas). */
  get triangulos() {
    return (this.tp.length + this.cp.length) / 9;
  }

  /**
   * Fecha a obra: pinta a tela do prédio (os pedaços lado a lado, em prateleiras) e devolve UMA malha com até
   * dois desenhos (o pintado e o de cor lisa). null se não tem nada.
   */
  malha(nome = ''): THREE.Mesh | null {
    if (this.vazia) return null;
    const geo = new THREE.BufferGeometry();
    const nT = this.tp.length / 3;
    const nC = this.cp.length / 3;
    const pos = new Float32Array((nT + nC) * 3);
    const uv = new Float32Array((nT + nC) * 2);
    const col = new Float32Array((nT + nC) * 3);
    const mats: THREE.Material[] = [];
    if (nT) {
      const { canvas, retangulos } = this.empacotar();
      pos.set(this.tp, 0);
      for (let i = 0; i < nT; i++) {
        const r = retangulos[this.tk[i]!]!;
        uv[i * 2] = r[0] + this.tu[i * 2]! * (r[2] - r[0]);
        uv[i * 2 + 1] = r[1] + this.tu[i * 2 + 1]! * (r[3] - r[1]);
        const k = this.tc[i]!;
        col[i * 3] = k;
        col[i * 3 + 1] = k;
        col[i * 3 + 2] = k;
      }
      geo.addGroup(0, nT, 0);
      mats.push(new THREE.MeshBasicMaterial({ map: textura(canvas), vertexColors: true, side: THREE.DoubleSide }));
    }
    if (nC) {
      pos.set(this.cp, nT * 3);
      col.set(this.cc, nT * 3);
      geo.addGroup(nT, nC, mats.length);
      mats.push(materialDeCor());
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mats);
    if (nome) m.name = nome;
    return m;
  }

  /** Arruma os pedaços em prateleiras numa tela só; devolve a tela e o retângulo (u0, v0, u1, v1) de cada um. */
  private empacotar() {
    const P = 1; // um pixel de folga entre os pedaços (o pixel do vizinho não vaza)
    const largura = Math.max(64, ...this.pedacos.map((p) => p.w + P * 2));
    let x = 0;
    let y = 0;
    let alturaDaPrateleira = 0;
    // os mais altos primeiro: as prateleiras ficam mais cheias
    const ordem = this.pedacos.map((_, i) => i).sort((a, b) => this.pedacos[b]!.h - this.pedacos[a]!.h);
    for (const i of ordem) {
      const p = this.pedacos[i]!;
      if (x + p.w + P * 2 > largura) {
        x = 0;
        y += alturaDaPrateleira;
        alturaDaPrateleira = 0;
      }
      p.x = x + P;
      p.y = y + P;
      x += p.w + P * 2;
      alturaDaPrateleira = Math.max(alturaDaPrateleira, p.h + P * 2);
    }
    const altura = y + alturaDaPrateleira;
    const canvas = tela(largura, altura);
    const c = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const retangulos = this.pedacos.map((p) => {
      if (c) {
        c.save();
        c.translate(p.x!, p.y!);
        c.beginPath();
        c.rect(0, 0, p.w, p.h);
        c.clip();
        c.imageSmoothingEnabled = false;
        p.pintar(c, p.w, p.h);
        c.restore();
        // a folga: repete a beirada do pedaço (sem costura escura entre as faces)
        c.drawImage(canvas, p.x!, p.y!, p.w, 1, p.x!, p.y! - 1, p.w, 1);
        c.drawImage(canvas, p.x!, p.y! + p.h - 1, p.w, 1, p.x!, p.y! + p.h, p.w, 1);
        c.drawImage(canvas, p.x!, p.y! - 1, 1, p.h + 2, p.x! - 1, p.y! - 1, 1, p.h + 2);
        c.drawImage(canvas, p.x! + p.w - 1, p.y! - 1, 1, p.h + 2, p.x! + p.w, p.y! - 1, 1, p.h + 2);
      }
      // a tela sobe de cabeça para baixo (flipY): v = 1 é a linha de cima
      return [p.x! / W, 1 - (p.y! + p.h) / H, (p.x! + p.w) / W, 1 - p.y! / H] as const;
    });
    return { canvas, retangulos };
  }
}
