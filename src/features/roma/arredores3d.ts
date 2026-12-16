import * as THREE from 'three';
import { ALTURA, LARGURA, RUA, type Roma } from '@/game/roma/romaNova';
import { PX } from './desenhoRoma';
import { sorteio, tela, textura } from './pixel3d';
import { fixar } from './descartar3d';
import { alturaDoChao, alturaDoChaoNaCelula } from './relevo';
import { eParedao } from '@/game/roma/morros';
import { costa, FAROL, larguraDoRio, meioDoRio, naBaciaDoPorto, OSTIA } from '@/game/roma/geografia';

/**
 * EM VOLTA DE ROMA (Roma 3D, passo 5, 05/12/2026). O que era névoa preta entre os bairros e em volta da
 * cidade vira campo de verdade: morrinhos com ciprestes e pinheiros separando os bairros, o Tibre que
 * continua para o sul, faz a curva e chega ao mar, a praia, o porto de Óstia e o farol. Nada disso é
 * caminho (o mapa do jogo e os saves continuam iguais): é o mundo que se vê de cada lugar.
 */

export type Fora = 'campo' | 'lavoura' | 'rio' | 'praia' | 'mar' | 'cais';

export { costa, FAROL, meioDoRio, OSTIA } from '@/game/roma/geografia';

const ruido = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
/** Um ruído suave (para os morros e as lavouras). */
function suaveRuido(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = ruido(xi, yi);
  const b = ruido(xi + 1, yi);
  const c = ruido(xi, yi + 1);
  const d = ruido(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function dentro(x: number, y: number) {
  return x >= 0 && y >= 0 && x < LARGURA && y < ALTURA;
}

/** O que tem num quadradinho fora da cidade. */
export function oQueTem(x: number, y: number): Fora {
  const c = costa(x);
  if (y > c + 1.5) return 'mar';
  if (naBaciaDoPorto(x, y)) return 'mar';
  if (y > c - 2.5) return 'praia';
  // dentro do mapa o rio já está desenhado no chão; fora dele (para o norte), continua
  if (!dentro(x, y) && Math.abs(x - meioDoRio(y)) < larguraDoRio(y)) return 'rio';
  if (x > OSTIA.x0 && x < OSTIA.x1 && Math.abs(y - OSTIA.y) < 7) return 'cais';
  return suaveRuido(x / 9, y / 9) > 0.7 ? 'lavoura' : 'campo';
}

// ------------------------------------------------------------------ a distância até a cidade (para os morros)
let distCache: { ro: Roma; d: Float32Array } | null = null;
function distancias(ro: Roma) {
  if (distCache?.ro === ro) return distCache.d;
  const W = LARGURA;
  const d = new Float32Array(W * ALTURA).fill(1e9);
  const fila: number[] = [];
  for (let i = 0; i < d.length; i++) {
    if (ro.grades.rua[i] !== RUA.FORA) {
      d[i] = 0;
      fila.push(i);
    }
  }
  for (let k = 0; k < fila.length; k++) {
    const i = fila[k]!;
    const x = i % W;
    const y = (i / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= ALTURA) continue;
      const j = ny * W + nx;
      if (d[j]! > d[i]! + 1) {
        d[j] = d[i]! + 1;
        fila.push(j);
      }
    }
  }
  distCache = { ro, d };
  return d;
}

/** Quão longe da parte andável da cidade (em quadradinhos). */
export function longeDaCidade(ro: Roma, x: number, y: number) {
  const cx = Math.max(0, Math.min(LARGURA - 1, Math.floor(x)));
  const cy = Math.max(0, Math.min(ALTURA - 1, Math.floor(y)));
  const fora = Math.hypot(x - Math.max(0, Math.min(LARGURA - 1, x)), y - Math.max(0, Math.min(ALTURA - 1, y)));
  return distancias(ro)[cy * LARGURA + cx]! + fora;
}

/** É campo (fora do caminho)? */
export function eFora(ro: Roma, x: number, y: number) {
  if (!dentro(x, y)) return true;
  return ro.grades.rua[Math.floor(y) * LARGURA + Math.floor(x)] === RUA.FORA;
}

/** A altura do chão em qualquer ponto, com os morros do campo. */
/** O fundo do rio: onde todos os quadradinhos em volta do ponto são rio, o chão desce (a margem fica). */
function fundoDoRio(ro: Roma, x: number, y: number) {
  const xs = [Math.ceil(x) - 1, Math.floor(x)];
  const ys = [Math.ceil(y) - 1, Math.floor(y)];
  for (const ty of ys) for (const tx of xs) if (tx < 0 || ty < 0 || tx >= LARGURA || ty >= ALTURA || ro.grades.rua[ty * LARGURA + tx] !== RUA.RIO) return false;
  return true;
}

export function alturaComMorros(ro: Roma, x: number, y: number, celula?: [number, number]) {
  if (fundoDoRio(ro, x, y)) return -0.7;
  const cx = Math.max(0, Math.min(LARGURA - 0.01, x));
  const cy = Math.max(0, Math.min(ALTURA - 0.01, y));
  // (14/12) visto de dentro de um quadradinho: na beira de um patamar, cada lado tem a sua altura (relevo.ts)
  const base = celula ? alturaDoChaoNaCelula(cx, cy, celula[0], celula[1]) : alturaDoChao(cx, cy);
  // perto do chão de andar (a praia, o molhe, as ruas de Óstia) fica na altura do chão
  if (longeDaCidade(ro, x, y) < 1) return base;
  const o = oQueTem(x, y);
  if (o === 'mar') return -0.5;
  if (o === 'rio' && !dentro(x, y)) return -0.35;
  if (o === 'praia' || o === 'cais') return 0.05;
  // dentro do mapa o relevo é o dos morros (patamares e paredões): sem morrinho de ruído por cima
  if (dentro(x, y)) return base;
  const d = longeDaCidade(ro, x, y);
  if (d < 2.5) return base;
  const sobe = Math.min(1, (d - 2.5) / 9);
  const morro = (1.2 + suaveRuido(x / 14, y / 14) * 4.5 + (y < 0 ? Math.min(10, -y * 0.25) : 0)) * sobe * sobe;
  // perto do rio e do mar, desce
  const beira = Math.min(1, Math.max(0, Math.abs(x - meioDoRio(y)) - larguraDoRio(y)) / 18, Math.max(0, costa(x) - y) / 16);
  return base + morro * beira;
}

// ------------------------------------------------------------------ o desenho do chão do campo
export const COR: Record<Fora, string[]> = {
  campo: ['#6f9a4a', '#668f44', '#7aa452', '#5d8540'],
  lavoura: ['#b8a45c', '#c4ae62', '#a8964e', '#bfa45a'],
  rio: ['#5b7b84', '#53727c', '#66868e', '#4c6a74'],
  praia: ['#e4d2a0', '#dcc894', '#ead9aa', '#d6c28c'],
  mar: ['#3a6c98', '#356690', '#4174a2', '#2f5e88'],
  cais: ['#cfc4a8', '#c4b89c', '#d8cdb2', '#bcb094'],
};

/** Pinta um quadradinho de campo, rio, praia, mar ou cais. */
export function pintarFora(c: CanvasRenderingContext2D, X: number, Y: number, x: number, y: number) {
  const o = oQueTem(x, y);
  const s = sorteio(x * 7919 + y * 104729);
  if ((o === 'campo' || o === 'lavoura') && eParedao(x, y)) {
    // o paredão do morro: pedra com camadas
    c.fillStyle = '#8a7c66';
    c.fillRect(X, Y, PX, PX);
    for (let j = 1; j < PX; j += 4) {
      c.fillStyle = j % 8 === 1 ? '#6e624f' : '#a09078';
      c.fillRect(X, Y + j, PX, 1);
    }
    for (let k = 0; k < 6; k++) {
      c.fillStyle = s() < 0.5 ? '#5e5444' : '#b4a68c';
      c.fillRect(X + Math.floor(s() * 14), Y + Math.floor(s() * 14), 2, 1);
    }
    if (s() < 0.3) {
      c.fillStyle = '#5d8540';
      c.fillRect(X + Math.floor(s() * 13), Y, 3, 2);
    }
    return;
  }
  const cores = COR[o];
  c.fillStyle = cores[0]!;
  c.fillRect(X, Y, PX, PX);
  for (let k = 0; k < 10; k++) {
    c.fillStyle = cores[1 + Math.floor(s() * 3)]!;
    c.fillRect(X + Math.floor(s() * 15), Y + Math.floor(s() * 15), 2, 1 + Math.floor(s() * 2));
  }
  if (o === 'lavoura') {
    // as fileiras da plantação
    c.fillStyle = '#9a8644';
    for (let j = 2; j < PX; j += 5) c.fillRect(X, Y + j, PX, 1);
  } else if (o === 'campo' && s() < 0.12) {
    c.fillStyle = s() < 0.5 ? '#e8d870' : '#e8a0b0';
    c.fillRect(X + Math.floor(s() * 14), Y + Math.floor(s() * 14), 1, 1);
  } else if (o === 'mar' || o === 'rio') {
    c.fillStyle = o === 'mar' ? '#9cc4e0' : '#8eaab0';
    if (s() < 0.5) c.fillRect(X + Math.floor(s() * 12), Y + Math.floor(s() * 14), 3, 1);
  } else if (o === 'praia' && oQueTem(x, y + 1) === 'mar') {
    c.fillStyle = '#f4f0e4';
    c.fillRect(X, Y + PX - 3, PX, 2);
  } else if (o === 'cais') {
    c.fillStyle = '#a89c80';
    c.fillRect(X, Y + PX - 1, PX, 1);
    c.fillRect(X + PX - 1, Y, 1, PX);
  }
}

// ------------------------------------------------------------------ as árvores
function pintarArvore(tipo: 'cipreste' | 'pinheiro' | 'oliveira'): HTMLCanvasElement {
  const c = tela(24, 48);
  const g = c.getContext('2d');
  if (!g) return c;
  if (tipo === 'cipreste') {
    g.fillStyle = '#5a3e2a';
    g.fillRect(11, 40, 2, 8);
    g.fillStyle = '#2f5a34';
    for (let y = 4; y < 42; y++) {
      const w = Math.round(Math.sin(((y - 4) / 38) * Math.PI) * 5 + 1);
      g.fillRect(12 - w, y, w * 2, 1);
    }
    g.fillStyle = '#3f7044';
    for (let y = 8; y < 38; y += 3) g.fillRect(10, y, 2, 2);
    g.fillStyle = '#244a2a';
    for (let y = 10; y < 40; y += 4) g.fillRect(14, y, 2, 2);
  } else if (tipo === 'pinheiro') {
    g.fillStyle = '#6a4a32';
    g.fillRect(11, 18, 2, 30);
    g.fillRect(8, 22, 3, 1);
    g.fillRect(13, 20, 3, 1);
    g.fillStyle = '#3d6a3a';
    g.fillRect(2, 10, 20, 7);
    g.fillRect(5, 7, 14, 3);
    g.fillRect(4, 17, 16, 2);
    g.fillStyle = '#4f8048';
    g.fillRect(5, 8, 10, 3);
    g.fillStyle = '#2c5230';
    g.fillRect(3, 16, 18, 2);
  } else {
    g.fillStyle = '#6a5a44';
    g.fillRect(10, 32, 4, 16);
    g.fillRect(8, 30, 2, 4);
    g.fillStyle = '#7a8c5a';
    g.fillRect(3, 18, 18, 14);
    g.fillRect(6, 14, 12, 4);
    g.fillStyle = '#93a46c';
    g.fillRect(6, 17, 6, 4);
    g.fillRect(13, 22, 5, 3);
    g.fillStyle = '#62744a';
    g.fillRect(4, 28, 16, 3);
  }
  return c;
}

let matsArvore: THREE.MeshBasicMaterial[] | null = null;
const geoArvore = (() => {
  const g = fixar(new THREE.PlaneGeometry(1.6, 3.2));
  g.translate(0, 1.6, 0);
  return g;
})();

/**
 * A árvore fica parada (08/12/2026, o Lucas não gosta das coisas girando atrás da câmera): dois desenhos
 * cruzados, retos, um pouco mais altos (antes inclinavam para trás junto com a câmera).
 */
function cruzada(m: THREE.Mesh) {
  const outro = new THREE.Mesh(m.geometry, m.material);
  outro.rotation.y = Math.PI / 2;
  m.add(outro);
  m.scale.y *= 1.15;
}

/** As árvores de um pedaço do campo (sempre as mesmas no mesmo lugar). */
const enfeitados = new WeakMap<Roma, Set<number>>();
/** Os quadradinhos que já têm um enfeite em pé (a árvore pintada ali já tem desenho). */
function comEnfeite(ro: Roma): Set<number> {
  let s = enfeitados.get(ro);
  if (!s) {
    s = new Set(ro.enfeites.map((e) => e.y * LARGURA + e.x));
    enfeitados.set(ro, s);
  }
  return s;
}

const materiaisDaArvore = () =>
  (matsArvore ??= (['cipreste', 'pinheiro', 'oliveira'] as const).map((t) => fixar(new THREE.MeshBasicMaterial({ map: fixar(textura(pintarArvore(t))), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }))));

/**
 * (16/12/2026) Uma árvore solta (0 cipreste, 1 pinheiro, 2 oliveira), cruzada, com o pé em (x, y, z): a vista dos
 * mirantes (mirante3d.ts) põe as árvores das ruas e junta tudo numa malha só (juntarArvores).
 */
export function arvoreSolta(tipo: 0 | 1 | 2, x: number, y: number, z: number, escala = 1): THREE.Mesh {
  const m = new THREE.Mesh(geoArvore, materiaisDaArvore()[tipo]!);
  m.scale.setScalar(escala);
  cruzada(m);
  m.position.set(x, y, z);
  return m;
}

export function arvoresDoPedaco(ro: Roma, px: number, py: number, pedaco: number): THREE.Mesh[] {
  const mats = materiaisDaArvore();
  const lista: THREE.Mesh[] = [];
  for (let j = 0; j < pedaco; j++) {
    for (let i = 0; i < pedaco; i++) {
      const x = px * pedaco + i;
      const y = py * pedaco + j;
      // AS ÁRVORES DA CIDADE (06/12/2026): o quadradinho de árvore era só pintado no chão (e bloqueava)
      if (x >= 0 && y >= 0 && x < LARGURA && y < ALTURA && ro.grades.rua[y * LARGURA + x] === RUA.ARVORE && !comEnfeite(ro).has(y * LARGURA + x)) {
        const t = ruido(x, y) < 0.5 ? 0 : ruido(x, y) < 0.8 ? 1 : 2;
        const m = new THREE.Mesh(geoArvore, mats[t]!);
        m.scale.setScalar(0.62 + ruido(x + 2, y) * 0.2);
        cruzada(m);
        m.position.set(x + 0.5, alturaDoChao(x + 0.5, y + 0.8), y + 0.8);
        lista.push(m);
        continue;
      }
      const o = oQueTem(x, y);
      if (o !== 'campo' && o !== 'lavoura') continue;
      if (!eFora(ro, x, y) || longeDaCidade(ro, x, y) < 2) continue;
      const r = ruido(x * 1.3, y * 0.7);
      const denso = o === 'campo' ? 0.1 : 0.03;
      if (r > denso) continue;
      const tipo = r < 0.04 ? 0 : r < 0.07 ? 1 : 2;
      const m = new THREE.Mesh(geoArvore, mats[tipo]!);
      const ax = x + 0.5 + (ruido(x, y + 3) - 0.5) * 0.6;
      const az = y + 0.5 + (ruido(x + 5, y) - 0.5) * 0.6;
      const tam = 0.85 + ruido(x + 1, y + 1) * 0.6;
      m.scale.setScalar(tipo === 0 ? tam * 1.15 : tam);
      cruzada(m);
      m.position.set(ax, alturaComMorros(ro, ax, az), az);
      lista.push(m);
    }
  }
  return lista;
}

/**
 * AS ÁRVORES DE UM PEDAÇO NUMA MALHA SÓ (16/12/2026): com a câmera baixa olhando para o horizonte, entravam na vista
 * umas 700 árvores, cada uma com dois desenhos cruzados: mais de 1400 desenhos por quadro só de árvore (pesado no
 * iPhone). Aqui as do mesmo tipo (o mesmo material) viram uma malha só por pedaço: a cara não muda, e o pedaço
 * inteiro fica em uns 3 desenhos. Devolve as malhas novas (a geometria é deste pedaço: jogar fora junto).
 */
export function juntarArvores(lista: THREE.Mesh[]): THREE.Mesh[] {
  const porMaterial = new Map<THREE.Material, THREE.Mesh[]>();
  for (const a of lista) {
    a.updateMatrixWorld(true);
    a.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = m.material as THREE.Material;
      porMaterial.set(mat, [...(porMaterial.get(mat) ?? []), m]);
    });
  }
  const v = new THREE.Vector3();
  const juntas: THREE.Mesh[] = [];
  for (const [mat, malhas] of porMaterial) {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (const m of malhas) {
      const g = m.geometry;
      const p = g.attributes.position as THREE.BufferAttribute;
      const u = g.attributes.uv as THREE.BufferAttribute;
      const base = pos.length / 3;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld);
        pos.push(v.x, v.y, v.z);
        uv.push(u.getX(i), u.getY(i));
      }
      const ix = g.index;
      if (ix) for (let i = 0; i < ix.count; i++) idx.push(base + ix.getX(i));
      else for (let i = 0; i < p.count; i++) idx.push(base + i);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    const junta = new THREE.Mesh(geo, mat);
    // o meio da malha (para a neblina esconder o pedaço inteiro quando ficar longe)
    junta.userData.meio = geo.boundingSphere ? geo.boundingSphere.center.clone() : new THREE.Vector3();
    juntas.push(junta);
  }
  return juntas;
}

// ------------------------------------------------------------------ Óstia e o farol (de longe)
export function montarOstia(): THREE.Group {
  const g = new THREE.Group();
  const s = sorteio(77);
  // as casas de Óstia e o farol agora são prédios de verdade, no mapa (margens.ts); aqui fica o mar e os barcos
  const fx = FAROL.x;
  // o mar que continua até o horizonte (por baixo do chão perto da praia)
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700), new THREE.MeshBasicMaterial({ color: '#3a6c98' }));
  mar.rotation.x = -Math.PI / 2;
  mar.position.set(0, -0.6, costa(0) + 340);
  mar.renderOrder = -6;
  g.add(mar);
  // os barcos no mar
  for (let i = 0; i < 5; i++) {
    // longe, fora do porto (perto, a vela virava um pano bege gigante em cima do molhe)
    const bx = fx + 40 + i * 16 + s() * 6;
    const bz = costa(bx) + 30 + s() * 24;
    const casco = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 1.2), new THREE.MeshBasicMaterial({ color: '#6a4a32' }));
    casco.position.set(bx, -0.2, bz);
    const vela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ color: '#f0e8d4', side: THREE.DoubleSide }));
    vela.position.set(bx, 1.4, bz);
    g.add(casco, vela);
  }
  return g;
}
