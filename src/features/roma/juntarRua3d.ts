import * as THREE from 'three';
import { materialDeVertice, simples } from './juntar3d';

/**
 * AS COISAS DA RUA NUMA MALHA SÓ POR PEDAÇO (20/12/2026, o Lucas: "os objetos, tipo uma barraca de uma feira, ou
 * uma fonte... quando você gira a câmera, ela gira com você. Eu quero que ela fique... tudo 3D pixelado").
 *
 * Cada coisa da rua (árvore, banca, fonte, lampião...) virou um modelo 3D de blocos (rua3d.ts). Cada bloco seria
 * um desenho a mais para o celular, então aqui:
 * - `formaDe` transforma um modelo pronto em listas de pontos (a cor de cada face vai para a cor do ponto, como em
 *   juntar3d.ts), separadas por textura (madeira, pedra, pano...);
 * - o `Juntador` põe várias formas, cada uma no seu lugar, numa malha só (um desenho por textura) e lembra onde
 *   ficou cada coisa (as `faixas`), para a coisa que tapa o gladiador poder sair da malha e ficar de vidro.
 */

export interface ParteForma {
  chave: string;
  mat: THREE.Material;
  pos: Float32Array;
  uv: Float32Array;
  col: Float32Array;
}
export type Forma = ParteForma[];

/** Um modelo pronto (grupo de peças) em listas de pontos, no espaço do próprio grupo. */
/** `semFundo`: sem as faces viradas para baixo (ninguém vê o fundo de uma copa ou de um balcão no chão). */
export function formaDe(g: THREE.Object3D, semFundo = false): Forma {
  const tri = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  g.updateMatrixWorld(true);
  const volta = g.matrixWorld.clone().invert();
  const rel = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const baldes = new Map<string, { mat: THREE.Material; pos: number[]; uv: number[]; col: number[] }>();
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    rel.multiplyMatrices(volta, mesh.matrixWorld);
    const espelha = rel.determinant() < 0;
    const geo = mesh.geometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
    const corV = geo.attributes.color as THREE.BufferAttribute | undefined;
    const idx = geo.index;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const total = idx ? idx.count : pos.count;
    const partes = Array.isArray(mesh.material) && geo.groups.length ? geo.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (const pt of partes) {
      const mat = mats[pt.materialIndex ?? 0];
      if (!mat) continue;
      const b0 = mat as THREE.MeshBasicMaterial;
      // o que já vem com a cor nos pontos (o desenho em blocos, rua3d.ts) ou o material simples de uma cor só
      const deVertice = b0.isMeshBasicMaterial && b0.vertexColors && !!corV;
      const cor = !deVertice && simples(mat);
      const chave = deVertice || cor ? `v|${b0.map?.uuid ?? '-'}|${mat.side}` : `m|${mat.uuid}`;
      let b = baldes.get(chave);
      if (!b) {
        b = { mat: deVertice || cor ? materialDeVertice(b0.map ?? null, mat.side) : mat, pos: [], uv: [], col: [] };
        baldes.set(chave, b);
      }
      const c = cor ? b0.color : null;
      const fim = Math.min(pt.start + pt.count, total);
      for (let t = pt.start; t + 2 < fim; t += 3) {
        const ordem = espelha ? [t, t + 2, t + 1] : [t, t + 1, t + 2];
        ordem.forEach((k, n) => tri[n]!.fromBufferAttribute(pos, idx ? idx.getX(k) : k).applyMatrix4(rel));
        if (semFundo) {
          ab.subVectors(tri[1]!, tri[0]!);
          ac.subVectors(tri[2]!, tri[0]!);
          ab.cross(ac);
          if (ab.y < -0.95 * ab.length()) continue;
        }
        for (let n = 0; n < 3; n++) {
          const k = ordem[n]!;
          const i = idx ? idx.getX(k) : k;
          v.copy(tri[n]!);
          b.pos.push(v.x, v.y, v.z);
          if (uv) b.uv.push(uv.getX(i), uv.getY(i));
          else b.uv.push(0, 0);
          if (deVertice) b.col.push(corV!.getX(i), corV!.getY(i), corV!.getZ(i));
          else if (c) b.col.push(c.r, c.g, c.b);
          else b.col.push(1, 1, 1);
        }
      }
    }
  });
  return [...baldes.entries()].map(([chave, b]) => ({ chave, mat: b.mat, pos: new Float32Array(b.pos), uv: new Float32Array(b.uv), col: new Float32Array(b.col) }));
}

/** Uma coisa dentro da malha juntada: onde ficaram os pontos dela e a caixa dela no mundo. */
export interface ItemJunto {
  /** [primeiro ponto, quantos] dentro da malha juntada. */
  faixas: [number, number][];
  caixa: THREE.Box3;
  /** Quando ela tapa o gladiador: a cópia de vidro e os pontos guardados. */
  copia?: THREE.Mesh | null;
  guardado?: Float32Array[] | null;
}

export interface Juntado {
  malha: THREE.Mesh;
  itens: ItemJunto[];
}

/** Junta várias formas, cada uma com a sua matriz (lugar, giro e tamanho), numa malha só. */
export class Juntador {
  private pedidos: { forma: Forma; matriz: THREE.Matrix4 }[] = [];

  get vazio() {
    return this.pedidos.length === 0;
  }

  /** Guarda a forma no lugar (a matriz é copiada). */
  por(forma: Forma, matriz: THREE.Matrix4) {
    this.pedidos.push({ forma, matriz: matriz.clone() });
  }

  montar(): Juntado {
    // primeiro conta quantos pontos vão em cada textura (as listas já nascem do tamanho certo: rápido no celular)
    const baldes = new Map<string, { mat: THREE.Material; n: number; ini: number; usado: number }>();
    for (const { forma } of this.pedidos)
      for (const p of forma) {
        const b = baldes.get(p.chave);
        if (b) b.n += p.pos.length / 3;
        else baldes.set(p.chave, { mat: p.mat, n: p.pos.length / 3, ini: 0, usado: 0 });
      }
    const geo = new THREE.BufferGeometry();
    const mats: THREE.Material[] = [];
    let total = 0;
    for (const b of baldes.values()) {
      b.ini = total;
      geo.addGroup(total, b.n, mats.length);
      mats.push(b.mat);
      total += b.n;
    }
    const pos = new Float32Array(total * 3);
    const uv = new Float32Array(total * 2);
    const col = new Float32Array(total * 3);
    const e = new Float32Array(16);
    const itens: ItemJunto[] = [];
    for (const { forma, matriz } of this.pedidos) {
      matriz.toArray(e);
      const caixa = new THREE.Box3();
      const mn = caixa.min.set(Infinity, Infinity, Infinity);
      const mx = caixa.max.set(-Infinity, -Infinity, -Infinity);
      const faixas: [number, number][] = [];
      for (const p of forma) {
        const b = baldes.get(p.chave)!;
        const k = p.pos.length / 3;
        const o = b.ini + b.usado;
        b.usado += k;
        for (let i = 0; i < k; i++) {
          const x = p.pos[i * 3]!;
          const y = p.pos[i * 3 + 1]!;
          const z = p.pos[i * 3 + 2]!;
          const X = e[0]! * x + e[4]! * y + e[8]! * z + e[12]!;
          const Y = e[1]! * x + e[5]! * y + e[9]! * z + e[13]!;
          const Z = e[2]! * x + e[6]! * y + e[10]! * z + e[14]!;
          const j = (o + i) * 3;
          pos[j] = X;
          pos[j + 1] = Y;
          pos[j + 2] = Z;
          if (X < mn.x) mn.x = X;
          if (Y < mn.y) mn.y = Y;
          if (Z < mn.z) mn.z = Z;
          if (X > mx.x) mx.x = X;
          if (Y > mx.y) mx.y = Y;
          if (Z > mx.z) mx.z = Z;
        }
        uv.set(p.uv, o * 2);
        col.set(p.col, o * 3);
        faixas.push([o, k]);
      }
      itens.push({ caixa, faixas });
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    const malha = new THREE.Mesh(geo, mats);
    malha.userData.meio = geo.boundingSphere ? geo.boundingSphere.center.clone() : new THREE.Vector3();
    return { malha, itens };
  }
}

/**
 * A coisa que tapa o gladiador sai da malha juntada (os pontos dela vão para zero) e vira uma malha própria, que
 * pode ficar de vidro (descartar3d.ts, `desbotar`). Devolve a cópia.
 */
export function separar(j: Juntado, it: ItemJunto): THREE.Mesh {
  if (it.copia) return it.copia;
  const geo = j.malha.geometry;
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  const col = geo.attributes.color as THREE.BufferAttribute;
  const mats = j.malha.material as THREE.Material[];
  const n = it.faixas.reduce((a, [, k]) => a + k, 0);
  const p2 = new Float32Array(n * 3);
  const u2 = new Float32Array(n * 2);
  const c2 = new Float32Array(n * 3);
  const g2 = new THREE.BufferGeometry();
  const mats2: THREE.Material[] = [];
  const guardado: Float32Array[] = [];
  let o = 0;
  for (const [a, k] of it.faixas) {
    const pedaco = (pos.array as Float32Array).slice(a * 3, (a + k) * 3);
    guardado.push(pedaco);
    p2.set(pedaco, o * 3);
    u2.set((uv.array as Float32Array).subarray(a * 2, (a + k) * 2), o * 2);
    c2.set((col.array as Float32Array).subarray(a * 3, (a + k) * 3), o * 3);
    const grupo = geo.groups.find((gr) => a >= gr.start && a < gr.start + gr.count);
    g2.addGroup(o, k, mats2.length);
    mats2.push(mats[grupo?.materialIndex ?? 0]!);
    (pos.array as Float32Array).fill(0, a * 3, (a + k) * 3);
    o += k;
  }
  pos.needsUpdate = true;
  g2.setAttribute('position', new THREE.BufferAttribute(p2, 3));
  g2.setAttribute('uv', new THREE.BufferAttribute(u2, 2));
  g2.setAttribute('color', new THREE.BufferAttribute(c2, 3));
  g2.computeBoundingSphere();
  const copia = new THREE.Mesh(g2, mats2);
  it.copia = copia;
  it.guardado = guardado;
  return copia;
}

/** A coisa volta para a malha juntada (e a cópia é jogada fora: quem chama tira da cena antes). */
export function devolver(j: Juntado, it: ItemJunto) {
  if (!it.copia || !it.guardado) return;
  const pos = j.malha.geometry.attributes.position as THREE.BufferAttribute;
  it.faixas.forEach(([a], k) => (pos.array as Float32Array).set(it.guardado![k]!, a * 3));
  pos.needsUpdate = true;
  it.copia.geometry.dispose();
  it.copia = null;
  it.guardado = null;
}
