import * as THREE from 'three';

/**
 * JOGAR FORA O QUE SAIU DA CENA (08/12/2026, o Lucas: "saí da casa e a tela ficou preta").
 *
 * Os móveis 3D (moveis3d/pecas.ts) usam uma caixa só e uma LISTA de materiais por caixa (um por face), e
 * esses materiais e texturas ficam guardados para todos os móveis da cidade. O jeito antigo de jogar fora
 * achava que o material era sempre um só: numa lista, `mat.map` é a função map do Array, `.dispose` não
 * existe e o erro derrubava o mundo 3D inteiro (o fantasma da casa por cima da rua, depois o preto).
 *
 * Aqui: material pode ser lista, e o que é guardado para todos (marcado com `fixar`) nunca é jogado fora.
 */

type ComDados = { userData: Record<string, unknown> };

/** Marca uma geometria, material ou textura como guardada para todos (não se joga fora com a cena). */
export function fixar<T extends ComDados>(x: T): T {
  x.userData.fixo = true;
  return x;
}

export const ehFixo = (x: ComDados | null | undefined) => !!x?.userData?.fixo;

/** Os materiais de uma malha (um só ou a lista, um por face). */
export function materiaisDe(o: THREE.Object3D): THREE.Material[] {
  const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
  if (!m) return [];
  return Array.isArray(m) ? m : [m];
}

/** As texturas de um material (o desenho e as outras que ele tiver). */
function texturasDe(mat: THREE.Material): THREE.Texture[] {
  const r: THREE.Texture[] = [];
  for (const v of Object.values(mat as unknown as Record<string, unknown>)) if (v instanceof THREE.Texture) r.push(v);
  return r;
}

/**
 * Joga fora as geometrias, materiais e texturas de tudo que está debaixo de `o` (menos o que é fixo e o
 * que se repete: cada coisa uma vez só). Não tira da cena: quem chama tira antes.
 */
export function descartar(o: THREE.Object3D) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  const texs = new Set<THREE.Texture>();
  o.traverse((f) => voltarAoNormal(f));
  o.traverse((f) => {
    const geo = (f as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    if (geo && !ehFixo(geo)) geos.add(geo);
    for (const mat of materiaisDe(f)) {
      if (ehFixo(mat)) continue;
      mats.add(mat);
      for (const t of texturasDe(mat)) if (!ehFixo(t)) texs.add(t);
    }
    if ((f as THREE.InstancedMesh).isInstancedMesh) (f as THREE.InstancedMesh).dispose();
  });
  for (const g of geos) g.dispose();
  for (const t of texs) t.dispose();
  for (const m of mats) m.dispose();
}

// ------------------------------------------------------------------ o que tapa o gladiador fica clarinho
/**
 * DESBOTAR (08/12/2026, o Lucas: "a parede tapa a visão"): o que fica entre a câmera e o gladiador some
 * devagar até ficar um vidro fraquinho, e volta devagar quando ele sai de trás. Os materiais de cada coisa
 * são copiados na primeira vez (os guardados para todos, como os dos móveis, não podem desbotar a cidade
 * inteira) e, de volta ao normal, a coisa usa de novo os de antes e as cópias vão fora.
 */
interface Desbote {
  k: number;
  malhas: { m: THREE.Mesh; antes: THREE.Material | THREE.Material[]; copia: THREE.Material[] }[] | null;
}

/** O quanto desbota (1 = normal; o mínimo é um vidro fraquinho). */
export const VIDRO = 0.28;

/** Leva a coisa um passo na direção de `tapando` (desbotada) ou de normal; devolve o quanto está visível. */
export function desbotar(o: THREE.Object3D, tapando: boolean, passo = 0.18): number {
  const d = (o.userData.desbote as Desbote | undefined) ?? { k: 1, malhas: null };
  const alvo = tapando ? VIDRO : 1;
  if (!o.userData.desbote && !tapando) return 1;
  o.userData.desbote = d;
  d.k += (alvo - d.k) * passo;
  if (!tapando && d.k > 0.97) {
    voltarAoNormal(o);
    return 1;
  }
  if (!d.malhas) {
    d.malhas = [];
    o.traverse((f) => {
      const m = f as THREE.Mesh;
      if (!m.isMesh || !m.material) return;
      const antes = m.material;
      const copia = materiaisDe(m).map((x) => {
        const c = x.clone();
        c.userData = { opacidade: x.transparent ? x.opacity : 1 };
        c.transparent = true;
        c.depthWrite = false;
        return c;
      });
      m.material = Array.isArray(antes) ? copia : copia[0]!;
      d.malhas!.push({ m, antes, copia });
    });
  }
  for (const { copia } of d.malhas) for (const c of copia) c.opacity = (c.userData.opacidade as number) * d.k;
  return d.k;
}

/** Desfaz o desbote na hora (antes de jogar fora, ou quando volta ao normal). */
export function voltarAoNormal(o: THREE.Object3D) {
  const d = o.userData.desbote as Desbote | undefined;
  if (!d) return;
  for (const { m, antes, copia } of d.malhas ?? []) {
    m.material = antes;
    for (const c of copia) c.dispose();
  }
  delete o.userData.desbote;
}
