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
/** Quantas luzes o filtro acende de uma vez (as mais perto do gladiador: luz3d.ts escolhe). */
export const LUZES_DO_FILTRO = 16;

/**
 * O FILTRO DA HORA, agora com POÇAS DE LUZ (20/12/2026, o Lucas: "o porão fica claro demais"). Continua sendo uma
 * tela só por cima de tudo que multiplica as cores (nada de luz de verdade do three.js), mas a cor não é mais
 * igual na tela inteira: em volta de cada luz (a tocha, a lamparina, o forno, o próprio gladiador, a porta de
 * saída) ela clareia, num círculo com uns degraus de pixel. Sem luzes, é o filtro de sempre (só a cor da hora).
 */
export function criarFiltro() {
  const cena = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const luz = Array.from({ length: LUZES_DO_FILTRO }, () => new THREE.Vector4());
  const cor = Array.from({ length: LUZES_DO_FILTRO }, () => new THREE.Vector3());
  const u = {
    base: { value: new THREE.Color(LUZ.manha) },
    n: { value: 0 },
    luz: { value: luz },
    cor: { value: cor },
    aspecto: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform vec3 base; uniform int n; uniform vec4 luz[${LUZES_DO_FILTRO}]; uniform vec3 cor[${LUZES_DO_FILTRO}]; uniform float aspecto;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        vec3 c = base;
        for (int i = 0; i < ${LUZES_DO_FILTRO}; i++) {
          if (i >= n) break;
          vec2 d = p - luz[i].xy;
          d.x *= aspecto;
          float t = clamp(1.0 - length(d) / luz[i].z, 0.0, 1.0);
          t = t * t * (3.0 - 2.0 * t);
          t = mix(t, floor(t * 5.0 + 0.5) / 5.0, 0.35); // uns degraus de pixel
          c += cor[i] * (luz[i].w * t);
        }
        // as cores chegam lineares (THREE.Color); a tela é sRGB, como no MeshBasicMaterial de antes
        c = min(c, vec3(1.0));
        c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
        gl_FragColor = vec4(c, 1.0);
      }`,
    blending: THREE.MultiplyBlending,
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  const v = new THREE.Vector3();
  const frente = new THREE.Vector3();
  return {
    hora(h: Hora) {
      u.base.value.set(LUZ[h]);
      u.n.value = 0;
    },
    /** A cor de fundo (onde não chega luz nenhuma): a da hora na rua, a escura do porão. */
    base(c: THREE.Color) {
      u.base.value.copy(c);
    },
    /**
     * As poças de luz deste quadro: posição no mundo, raio (em quadradinhos), força (0 a 1) e cor. Nada (ou uma
     * lista vazia): sem poças.
     */
    luzes(lista: readonly { x: number; y: number; z: number; raio: number; forca: number; cor: THREE.Color }[], k: THREE.PerspectiveCamera) {
      let n = 0;
      k.getWorldDirection(frente);
      const tg = Math.tan(((k.fov / 2) * Math.PI) / 180);
      for (const l of lista) {
        if (n >= LUZES_DO_FILTRO) break;
        v.set(l.x - k.position.x, l.y - k.position.y, l.z - k.position.z);
        const fundo = v.dot(frente);
        if (fundo < 0.2) continue;
        const r = l.raio / (fundo * tg);
        v.set(l.x, l.y, l.z).project(k);
        if (Math.abs(v.x) > 1 + r * 1.2 || Math.abs(v.y) > 1 + r * 1.2) continue;
        luz[n]!.set(v.x, v.y, r, l.forca);
        cor[n]!.set(l.cor.r, l.cor.g, l.cor.b);
        n++;
      }
      u.n.value = n;
      u.aspecto.value = k.aspect;
    },
    /**
     * Desenha a cena e o filtro por cima. `porCima` (20/12, segunda parte da luz: luz3d.ts): o que brilha depois do
     * filtro (não escurece com a noite), usando a profundidade da cena (o que está atrás de parede não aparece).
     */
    desenhar(r: THREE.WebGLRenderer, cenaPrincipal: THREE.Scene, camPrincipal: THREE.Camera, porCima?: THREE.Scene) {
      r.autoClear = false;
      r.clear();
      r.render(cenaPrincipal, camPrincipal);
      r.render(cena, cam);
      if (porCima && porCima.children.some((o) => o.visible)) r.render(porCima, camPrincipal);
    },
  };
}
