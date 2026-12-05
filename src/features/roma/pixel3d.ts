import * as THREE from 'three';

/** Peças pequenas do 3D com cara de pixel (Roma 3D): telas, texturas sem borrão e quadriláteros. */

export function textura(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function tela(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export const escurecer = (hex: string, k: number) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/** Um quadrilátero a, b, c, d (no sentido da volta), com as coordenadas da textura. */
export function quad(a: number[], b: number[], c: number[], d: number[], uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([uv[0]!, uv[1]!, uv[2]!, uv[3]!, uv[4]!, uv[5]!, uv[0]!, uv[1]!, uv[4]!, uv[5]!, uv[6]!, uv[7]!], 2));
  return g;
}

/** Material sem luz (a cor é a do desenho), com uma sombra fixa para cada lado do prédio. */
export function material(t: THREE.Texture, sombra = 1) {
  return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(sombra, sombra, sombra), side: THREE.DoubleSide });
}

/** Sorteio repetível (a mesma casa sai sempre igual). */
export function sorteio(semente: number) {
  let s = Math.abs(Math.floor(semente)) % 233280 || 7;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}
