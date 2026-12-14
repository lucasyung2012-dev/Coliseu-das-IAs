import * as THREE from 'three';

/**
 * O VAPOR DAS OFICINAS (14/12/2026, os bairros a 10: "o vapor tem que dar para ler"). O 'vapor-forte' é uma
 * coluna de fiapos brancos que SOBE de verdade: cada fiapo nasce embaixo, sobe torto com o vento, fica mais
 * fraco e volta para baixo. Uma malha só por coluna (THREE.Points, um desenho por quadro), o desenho do fiapo
 * em pixel (uma bolinha de quadradinhos, sem borrão).
 */

const N = 26;
const SUBIDA = 2.6;
const CICLO = 3200;

/** O desenho do fiapo (um por coluna: o descartar da cena joga fora junto). */
function desenhoDoFiapo() {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 8;
  const x = c.getContext('2d');
  if (x) {
    // a bolinha de pixel: o meio cheio, a borda em degraus
    // a borda cinza-azulada (o vapor se lê em cima do chão claro e da parede de tijolo)
    x.fillStyle = 'rgba(150,160,176,0.75)';
    x.fillRect(2, 0, 4, 8);
    x.fillRect(0, 2, 8, 4);
    x.fillRect(1, 1, 6, 6);
    x.fillStyle = 'rgba(236,240,246,0.9)';
    x.fillRect(2, 1, 4, 6);
    x.fillRect(1, 2, 6, 4);
    x.fillStyle = 'rgba(255,255,255,0.95)';
    x.fillRect(2, 2, 4, 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  return t;
}

/** Uma coluna de vapor, com o pé em (x, chao, z). */
export function criarVapor(x: number, chao: number, z: number, semente: number): THREE.Points {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 4), 4));
  const mat = new THREE.PointsMaterial({ map: desenhoDoFiapo(), size: 1.5, sizeAttenuation: true, transparent: true, depthWrite: false, vertexColors: true, alphaTest: 0.02 });
  const p = new THREE.Points(geo, mat);
  p.position.set(x, chao, z);
  p.frustumCulled = false;
  p.userData.vapor = semente;
  animarVapor(p, 0);
  return p;
}

/** Sobe os fiapos (chamado a cada quadro). */
export function animarVapor(p: THREE.Points, tempo: number) {
  const semente = p.userData.vapor as number;
  const pos = p.geometry.getAttribute('position') as THREE.BufferAttribute;
  const cor = p.geometry.getAttribute('color') as THREE.BufferAttribute;
  for (let k = 0; k < N; k++) {
    const fase = (tempo / CICLO + k / N + semente * 0.37) % 1;
    const torto = Math.sin(fase * 5 + k * 1.7 + semente) * 0.16 + fase * 0.35;
    pos.setXYZ(k, torto + Math.sin(k * 2.3) * 0.1, 0.35 + fase * SUBIDA, Math.cos(k * 1.9) * 0.08 - fase * 0.1);
    // nasce fraco, fica cheio logo em cima da boca e some no alto
    const a = fase < 0.12 ? fase / 0.12 : 1 - (fase - 0.12) / 0.88;
    cor.setXYZW(k, 0.97, 0.97, 0.99, a * 0.95);
  }
  pos.needsUpdate = true;
  cor.needsUpdate = true;
}
