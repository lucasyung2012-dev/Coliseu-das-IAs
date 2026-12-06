import { alturaDaTorre, ehTorre } from './torres3d';
import * as THREE from 'three';
import { baseDe, FACHADA, type Hora, type Predio } from '@/game/roma/romaNova';
import { alturaDoChao } from './relevo';

/**
 * SOMBRAS E LUZ DA HORA (Roma 3D, passo 3, 05/12/2026). Sem luz de verdade (pesa no iPhone): cada prédio
 * ganha uma sombra desenhada no chão, para o lado contrário do sol, e a cena inteira ganha a cor da hora
 * (manhã clara, tarde dourada, noite azulada) por um filtro por cima do desenho.
 */

/** Para onde a sombra cai (por unidade de altura do prédio) e quão escura ela é. */
const SOL: Record<Hora, { dx: number; dz: number; forca: number }> = {
  manha: { dx: -0.55, dz: 0.18, forca: 0.26 },
  tarde: { dx: 0.8, dz: 0.2, forca: 0.32 },
  noite: { dx: 0.12, dz: 0.12, forca: 0.18 },
};

/** A cor que multiplica o desenho em cada hora. */
export const LUZ: Record<Hora, string> = { manha: '#fff8ec', tarde: '#ffd6ae', noite: '#8890cc' };

/** O contorno convexo de um punhado de pontos [x, z] (no sentido da volta). */
function contorno(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const giro = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const baixo: [number, number][] = [];
  for (const q of p) {
    while (baixo.length >= 2 && giro(baixo[baixo.length - 2]!, baixo[baixo.length - 1]!, q) <= 0) baixo.pop();
    baixo.push(q);
  }
  const cima: [number, number][] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]!;
    while (cima.length >= 2 && giro(cima[cima.length - 2]!, cima[cima.length - 1]!, q) <= 0) cima.pop();
    cima.push(q);
  }
  return baixo.slice(0, -1).concat(cima.slice(0, -1));
}

let matSombra: THREE.MeshBasicMaterial | null = null;

/** A sombra de um prédio no chão, nesta hora. */
export function sombraDoPredio(p: Predio, hora: Hora): THREE.Mesh {
  const sol = SOL[hora];
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const alto = ehTorre(p) ? alturaDaTorre(p) : Math.max(FACHADA, p.alto) + (p.jeito.startsWith('insula') ? 1.2 : 0);
  const redondo = p.jeito === 'coliseu' || p.jeito === 'vesta';
  const pe: [number, number][] = [];
  if (redondo) {
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      pe.push([cx + Math.cos(a) * p.w * 0.5, cz + Math.sin(a) * (z1 - z0) * 0.5]);
    }
  } else {
    pe.push([x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  }
  const pts = contorno([...pe, ...pe.map(([x, z]) => [x + sol.dx * alto, z + sol.dz * alto] as [number, number])]);
  const y = alturaDoChao((x0 + x1) / 2, z1) + 0.03;
  const pos: number[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    for (const q of [pts[0]!, pts[i + 1]!, pts[i]!]) pos.push(q[0], y, q[1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  matSombra ??= new THREE.MeshBasicMaterial({ color: '#1c1408', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const mat = matSombra.clone();
  mat.opacity = sol.forca;
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = -4;
  return m;
}

/** O filtro da hora: uma tela por cima de tudo que multiplica as cores. */
export function criarFiltro() {
  const cena = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = new THREE.MeshBasicMaterial({ color: LUZ.manha, blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false });
  cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return {
    hora(h: Hora) {
      mat.color.set(LUZ[h]);
    },
    desenhar(r: THREE.WebGLRenderer, cenaPrincipal: THREE.Scene, camPrincipal: THREE.Camera) {
      r.autoClear = false;
      r.clear();
      r.render(cenaPrincipal, camPrincipal);
      r.render(cena, cam);
    },
  };
}
