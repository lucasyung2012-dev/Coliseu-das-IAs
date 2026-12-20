import * as THREE from 'three';
import { ALTURA, LARGURA, RUA, type Roma } from '@/game/roma/romaNova';
import { PX } from './desenhoRoma';
import { sorteio } from './pixel3d';
import { formaDaArvore, type TipoArvore } from './rua3d';
import { Juntador } from './juntarRua3d';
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
/**
 * AS ÁRVORES EM 3D (20/12/2026, o Lucas: "tudo 3D pixelado... sem cara de árvore de papel"). Antes cada árvore eram
 * dois desenhos cruzados; agora é o tronco e a copa em blocos (rua3d.ts), a mesma forma para todas as do mesmo
 * tipo, e as de um pedaço viram uma malha só (juntarArvores): o celular desenha poucas coisas por pedaço.
 */
export interface ArvoreSolta {
  tipo: 0 | 1 | 2;
  x: number;
  y: number;
  z: number;
  escala: number;
  giro: number;
}

/** Os tipos: 0 cipreste, 1 pinheiro, 2 oliveira. */
const TIPOS_ARVORE: TipoArvore[] = ['cipreste', 'pinheiro', 'oliveira'];
/** O desenho antigo tinha 3,2 de altura esticado 1,15: a árvore em blocos fica do mesmo tamanho. */
const ALTURA_DA_ARVORE = 1.15;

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

/**
 * (16/12/2026) Uma árvore solta (0 cipreste, 1 pinheiro, 2 oliveira), com o pé em (x, y, z): a vista dos mirantes
 * (mirante3d.ts) põe as árvores das ruas e junta tudo numa malha só (juntarArvores).
 */
export function arvoreSolta(tipo: 0 | 1 | 2, x: number, y: number, z: number, escala = 1): ArvoreSolta {
  return { tipo, x, y, z, escala, giro: ruido(x * 3, z * 5) * Math.PI * 2 };
}

export function arvoresDoPedaco(ro: Roma, px: number, py: number, pedaco: number): ArvoreSolta[] {
  const lista: ArvoreSolta[] = [];
  for (let j = 0; j < pedaco; j++) {
    for (let i = 0; i < pedaco; i++) {
      const x = px * pedaco + i;
      const y = py * pedaco + j;
      // AS ÁRVORES DA CIDADE (06/12/2026): o quadradinho de árvore era só pintado no chão (e bloqueava)
      if (x >= 0 && y >= 0 && x < LARGURA && y < ALTURA && ro.grades.rua[y * LARGURA + x] === RUA.ARVORE && !comEnfeite(ro).has(y * LARGURA + x)) {
        const t = ruido(x, y) < 0.5 ? 0 : ruido(x, y) < 0.8 ? 1 : 2;
        lista.push(arvoreSolta(t, x + 0.5, alturaDoChao(x + 0.5, y + 0.5), y + 0.5, 0.62 + ruido(x + 2, y) * 0.2));
        continue;
      }
      const o = oQueTem(x, y);
      if (o !== 'campo' && o !== 'lavoura') continue;
      if (!eFora(ro, x, y) || longeDaCidade(ro, x, y) < 2) continue;
      const r = ruido(x * 1.3, y * 0.7);
      const denso = o === 'campo' ? 0.1 : 0.03;
      if (r > denso) continue;
      const tipo = r < 0.04 ? 0 : r < 0.07 ? 1 : 2;
      const ax = x + 0.5 + (ruido(x, y + 3) - 0.5) * 0.6;
      const az = y + 0.5 + (ruido(x + 5, y) - 0.5) * 0.6;
      const tam = 0.85 + ruido(x + 1, y + 1) * 0.6;
      lista.push(arvoreSolta(tipo, ax, alturaComMorros(ro, ax, az), az, tipo === 0 ? tam * 1.15 : tam));
    }
  }
  return lista;
}

/**
 * AS ÁRVORES DE UM PEDAÇO NUMA MALHA SÓ (16/12/2026): com a câmera baixa olhando para o horizonte, entram na vista
 * centenas de árvores. Aqui todas viram uma malha só por pedaço (um desenho por textura: o tronco e a copa).
 */
export function juntarArvores(lista: ArvoreSolta[], longe = false): THREE.Mesh[] {
  if (!lista.length) return [];
  const j = new Juntador();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const eixo = new THREE.Vector3(0, 1, 0);
  for (const a of lista) {
    const e = a.escala * ALTURA_DA_ARVORE;
    m.compose(new THREE.Vector3(a.x, a.y, a.z), q.setFromAxisAngle(eixo, a.giro), new THREE.Vector3(e, e, e));
    j.por(formaDaArvore(TIPOS_ARVORE[a.tipo]!, Math.floor(a.x * 3 + a.z * 7), longe), m);
  }
  return [j.montar().malha];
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
