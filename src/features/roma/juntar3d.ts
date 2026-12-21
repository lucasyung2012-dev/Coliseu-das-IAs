import * as THREE from 'three';
import { ehFixo, fixar } from './descartar3d';

/**
 * JUNTAR AS PEÇAS DE UM MÓVEL NUMA MALHA SÓ (10/12/2026, o Lucas: "Quando eu entro na biblioteca, olha quão
 * travado tá ficando."). Cada móvel 3D é montado em peças (moveis3d/pecas.ts): uma caixa por livro, por
 * prateleira, por perna. Cada caixa tem seis materiais (um tom por face), e cada material é um desenho a mais
 * para o celular. A Biblioteca tem 53 estantes cheias de livro: eram uns 47 mil desenhos por quadro.
 *
 * Aqui o móvel pronto vira UMA malha: o tom de cada face vai para a cor do vértice e as peças com a mesma
 * textura (madeira, pedra, pano...) viram um desenho só. A estante inteira passa a ser dois ou três desenhos.
 * A cara não muda: a cor do vértice multiplica a textura igual à cor do material.
 *
 * Só junta o que é parado e simples: se o móvel tem alguma peça com nome ou com dados (o elevador, a escada,
 * o que anima), ele fica do jeito que está.
 */

/** O material de cor de vértice para cada textura (guardado para todos, como os dos móveis). */
const MATS_VERTICE = new Map<string, THREE.MeshBasicMaterial>();
export function materialDeVertice(map: THREE.Texture | null, side: THREE.Side): THREE.MeshBasicMaterial {
  const k = `${map?.uuid ?? '-'}|${side}`;
  let m = MATS_VERTICE.get(k);
  if (!m) {
    m = fixar(new THREE.MeshBasicMaterial({ map, vertexColors: true, side }));
    MATS_VERTICE.set(k, m);
  }
  return m;
}

/** Pode ir para a cor do vértice? (O básico, opaco, sem recorte e sem desenho próprio que não seja de todos.) */
export function simples(m: THREE.Material): m is THREE.MeshBasicMaterial {
  const b = m as THREE.MeshBasicMaterial;
  return (
    b.isMeshBasicMaterial === true && !b.transparent && b.opacity === 1 && b.alphaTest === 0 && !b.vertexColors && !b.alphaMap && !b.aoMap && !b.envMap && !b.lightMap &&
    !b.specularMap && b.visible && b.depthTest && b.depthWrite && b.colorWrite && !b.wireframe && (!b.map || ehFixo(b.map))
  );
}

interface Balde {
  mat: THREE.Material;
  cor: boolean;
  pos: number[];
  uv: number[];
  col: number[];
}

/** O móvel só tem peças paradas, sem nome e sem dados? */
function soPecasParadas(g: THREE.Object3D): boolean {
  let ok = true;
  g.traverse((o) => {
    if (!ok || o === g) return;
    const mesh = o as THREE.Mesh;
    if (o.name || Object.keys(o.userData).length || !o.visible || o.renderOrder !== 0) ok = false;
    else if (mesh.isMesh) {
      if ((o as THREE.InstancedMesh).isInstancedMesh || (o as THREE.SkinnedMesh).isSkinnedMesh || mesh.morphTargetInfluences) ok = false;
      else if (!mesh.geometry?.attributes.position) ok = false;
      else if (Array.isArray(mesh.material) && !mesh.geometry.groups.length) ok = false;
    } else if (o.type !== 'Group' && o.type !== 'Object3D') ok = false;
  });
  return ok;
}

/**
 * Junta as peças do móvel numa malha só (mexe no próprio grupo e devolve ele). O grupo continua no mesmo lugar,
 * com o mesmo giro, os mesmos dados e o mesmo nome: só as peças de dentro viram uma.
 */
export function juntarPecas<T extends THREE.Object3D>(g: T): T {
  if (!g.children.length || !soPecasParadas(g)) return g;
  g.updateMatrixWorld(true);
  const volta = g.matrixWorld.clone().invert();
  const baldes = new Map<string, Balde>();
  const pecas: THREE.Mesh[] = [];
  const rel = new THREE.Matrix4();
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    pecas.push(mesh);
    rel.multiplyMatrices(volta, mesh.matrixWorld);
    const espelha = rel.determinant() < 0;
    const geo = mesh.geometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
    const idx = geo.index;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const total = idx ? idx.count : pos.count;
    const partes = Array.isArray(mesh.material) ? geo.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (const pt of partes) {
      const mat = mats[pt.materialIndex ?? 0];
      if (!mat) continue;
      const cor = simples(mat);
      const chave = cor ? `v|${mat.map?.uuid ?? '-'}|${mat.side}` : `m|${mat.uuid}`;
      let b = baldes.get(chave);
      if (!b) {
        b = { mat: cor ? materialDeVertice(mat.map, mat.side) : mat, cor, pos: [], uv: [], col: [] };
        baldes.set(chave, b);
      }
      const c = cor ? mat.color : null;
      const fim = Math.min(pt.start + pt.count, total);
      // (21/12/2026, a cidade demorava para abrir) a mesma conta do applyMatrix4, sem criar nada a cada vértice
      const e = rel.elements;
      const bp = b.pos;
      const bu = b.uv;
      const bc = b.col;
      const vertice = (k: number) => {
        const i = idx ? idx.getX(k) : k;
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const w = 1 / (e[3]! * x + e[7]! * y + e[11]! * z + e[15]!);
        bp.push((e[0]! * x + e[4]! * y + e[8]! * z + e[12]!) * w, (e[1]! * x + e[5]! * y + e[9]! * z + e[13]!) * w, (e[2]! * x + e[6]! * y + e[10]! * z + e[14]!) * w);
        if (uv) bu.push(uv.getX(i), uv.getY(i));
        else bu.push(0, 0);
        if (c) bc.push(c.r, c.g, c.b);
      };
      for (let t = pt.start; t + 2 < fim; t += 3) {
        // a volta do triângulo: espelhado, ao contrário (senão a face fica do lado errado)
        vertice(t);
        vertice(espelha ? t + 2 : t + 1);
        vertice(espelha ? t + 1 : t + 2);
      }
    }
  });
  if (!baldes.size) return g;
  // as cores de vértice só existem nos baldes de cor; os outros ganham branco (a cor fica no material deles)
  const geo = new THREE.BufferGeometry();
  const n = [...baldes.values()].reduce((a, b) => a + b.pos.length / 3, 0);
  const pos = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const col = new Float32Array(n * 3).fill(1);
  const mats: THREE.Material[] = [];
  let ini = 0;
  for (const b of baldes.values()) {
    const k = b.pos.length / 3;
    pos.set(b.pos, ini * 3);
    uv.set(b.uv, ini * 2);
    if (b.cor) col.set(b.col, ini * 3);
    geo.addGroup(ini, k, mats.length);
    mats.push(b.mat);
    ini += k;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  // tira as peças (e joga fora as geometrias próprias delas; as de todos ficam)
  const usados = new Set(mats);
  for (const p of pecas) {
    if (!ehFixo(p.geometry)) p.geometry.dispose();
    for (const m of Array.isArray(p.material) ? p.material : [p.material]) if (!usados.has(m) && !ehFixo(m)) m.dispose();
  }
  for (const f of [...g.children]) g.remove(f);
  g.add(new THREE.Mesh(geo, mats));
  return g;
}

/** O móvel 3D (ou nada) com as peças juntas. */
export const juntarMovel = <T extends THREE.Object3D>(g: T | null): T | null => (g ? juntarPecas(g) : g);
