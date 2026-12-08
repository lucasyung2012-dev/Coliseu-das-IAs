import * as THREE from 'three';

/** As alturas do gladiador de onde se olha para a câmera: o pé, a cintura e a cabeça. */
const ALTURAS = [0.3, 0.9, 1.6];

/**
 * Pergunta se uma caixa fica entre a câmera e o gladiador (com o pé em `pe`): algum raio que sai do pé, da
 * cintura ou da cabeça até a câmera bate na caixa no meio do caminho. `dentroNaoConta`: se o gladiador está
 * dentro da caixa (em cima do telhado do prédio, por exemplo), ela não tapa.
 */
export function raiosAteACamera(olho: THREE.Vector3, pe: THREE.Vector3) {
  const raios = ALTURAS.map((h) => {
    const de = new THREE.Vector3(pe.x, pe.y + h, pe.z);
    return { de, raio: new THREE.Ray(de, olho.clone().sub(de).normalize()), ate: olho.distanceTo(de) };
  });
  const toque = new THREE.Vector3();
  return (caixa: THREE.Box3, dentroNaoConta = false) => {
    for (const { de, raio, ate } of raios) {
      if (dentroNaoConta && caixa.containsPoint(de)) return false;
      if (!raio.intersectBox(caixa, toque)) continue;
      const d = toque.distanceTo(de);
      if (d > 0.3 && d < ate) return true;
    }
    return false;
  };
}
