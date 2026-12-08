import * as THREE from 'three';
import { sorteio, tela, textura } from '../pixel3d';
import { fixar } from '../descartar3d';

/**
 * OS MÓVEIS EM 3D DE VERDADE (07/12/2026, pedido do Lucas: "os objetos, móveis, tudo 3D também e mais
 * detalhado"). Antes cada móvel era um desenho em pé virado para a câmera; agora os de casa são montados
 * em peças (caixas e cilindros com textura de pixel): a cama tem estrado, colchão, travesseiro e coberta;
 * a estante tem prateleiras e livros; a cômoda tem gavetas com puxador...
 * Cada face tem um tom (o topo mais claro, os lados mais escuros), como numa maquete iluminada de cima.
 * O que ainda não tem modelo continua no desenho em pé (ver interiores3d.ts).
 *
 * Medidas: 1 = um quadradinho; a parede tem 2,4 de altura. O modelo nasce no meio do quadradinho, com
 * a frente para +z (para a câmera); quem chama gira para a frente ficar longe da parede.
 */

export type Tex = 'liso' | 'madeira' | 'pedra' | 'pano' | 'palha' | 'metal';

// ------------------------------------------------------------------ texturas de pixel (cinza, a cor multiplica)
const TEXTURAS = new Map<Tex, THREE.Texture | null>();
export function texDe(t: Tex): THREE.Texture | null {
  if (t === 'liso') return null;
  const tem = TEXTURAS.get(t);
  if (tem !== undefined) return tem;
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return null;
  const s = sorteio(t.length * 31 + 7);
  const px = (x: number, y: number, v: number) => {
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x, y, 1, 1);
  };
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      let v = 235;
      if (t === 'madeira') v = 225 + (y % 4 === 0 ? -38 : 0) + (s() < 0.08 ? -30 : 0) + Math.round(Math.sin(x * 0.9 + y) * 6);
      if (t === 'pedra') v = 215 + Math.round((s() - 0.5) * 40) + (x % 8 === 0 || y % 6 === 0 ? -45 : 0);
      if (t === 'pano') v = 230 + ((x + y) % 2 === 0 ? -14 : 0) + (y % 5 === 0 ? -10 : 0);
      if (t === 'palha') v = 225 + ((x * 3 + y) % 4 === 0 ? -40 : 0) + Math.round((s() - 0.5) * 20);
      if (t === 'metal') v = 230 + (y < 3 ? 20 : 0) + Math.round((s() - 0.5) * 16);
      px(x, y, Math.max(0, Math.min(255, v)));
    }
  // guardada para todos os móveis: não se joga fora quando uma casa sai da cena (descartar3d.ts)
  const tx = fixar(textura(c));
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  TEXTURAS.set(t, tx);
  return tx;
}

// ------------------------------------------------------------------ materiais (um por cor e textura, guardados)
const MATS = new Map<string, THREE.Material[]>();
export const tom = (cor: string, k: number) => new THREE.Color(cor).multiplyScalar(k);
/** Os 6 materiais da caixa (+x, -x, +y, -y, +z, -z): topo claro, frente normal, lados e fundo escuros. */
export function matsCaixa(cor: string, t: Tex): THREE.Material[] {
  const ch = `${cor}|${t}`;
  const tem = MATS.get(ch);
  if (tem) return tem;
  const map = texDe(t);
  const m = (k: number) => fixar(new THREE.MeshBasicMaterial({ color: tom(cor, k), map }));
  const lado = m(0.78);
  const r = [lado, lado, m(1.12), m(0.5), m(0.95), m(0.66)];
  MATS.set(ch, r);
  return r;
}
/** Os 3 materiais do cilindro (lado, topo, fundo). */
export function matsCil(cor: string, t: Tex): THREE.Material[] {
  const [, , topo, fundo, frente] = matsCaixa(cor, t);
  return [frente!, topo!, fundo!];
}

// ------------------------------------------------------------------ peças
export const GEO_CAIXA = fixar(new THREE.BoxGeometry(1, 1, 1));
GEO_CAIXA.translate(0, 0.5, 0);
/** Uma caixa: largura (x), altura (y), fundura (z); (x, y, z) é o meio do fundo dela. */
export function cx(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, cor: string, t: Tex = 'liso') {
  const m = new THREE.Mesh(GEO_CAIXA, matsCaixa(cor, t));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
/** Um cilindro em pé (raio de cima, raio de baixo, altura); (x, y, z) é o meio do fundo. */
export function ci(g: THREE.Object3D, rc: number, rb: number, h: number, x: number, y: number, z: number, cor: string, t: Tex = 'liso', lados = 10) {
  const geo = new THREE.CylinderGeometry(rc, rb, h, lados);
  geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, matsCil(cor, t));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
/** Um cilindro deitado (ao longo de x), como tora ou rolo. */
export function ciDeitado(g: THREE.Object3D, r: number, comp: number, x: number, y: number, z: number, cor: string, t: Tex = 'liso') {
  const m = ci(g, r, r, comp, 0, -comp / 2, 0, cor, t, 8);
  const p = new THREE.Group();
  p.add(m);
  p.rotation.z = Math.PI / 2;
  p.position.set(x, y + r, z);
  g.add(p);
  return p;
}
/** Uma luz que brilha (fogo, lamparina): caixa sem sombra. */
export function brilho(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, cor: string) {
  const m = new THREE.Mesh(GEO_CAIXA, new THREE.MeshBasicMaterial({ color: cor }));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

// ------------------------------------------------------------------ as cores
export const MAD = '#8a5a32';
export const MAD_CL = '#b08050';
export const MAD_ESC = '#5a3a1e';
export const PEDRA = '#b0a898';
export const BRONZE = '#d8a838';
export const FERRO = '#4a4a52';
export const BARRO = '#b8683a';
export const CREME = '#ece0c4';
export const LIVROS = ['#a83a2a', '#3a6a9a', '#4a7a3a', '#c8962a', '#6a3a7a', '#d8c8a0', '#2a4a6a'];

// ------------------------------------------------------------------ os modelos
/** O tamanho do móvel em quadradinhos: l = largura (ao longo da parede), f = fundura (para a frente). */
export interface Tam { l: number; f: number }
/**
 * Um modelo: monta o móvel no grupo, com o meio da pegada na origem e a frente para +z. O que é `nativo`
 * sabe se montar em qualquer tamanho (a mesa comprida com as pernas nos cantos, a cama de casal com dois
 * travesseiros); os outros são montados num quadradinho e quem chama repete ou estica (moveis3d.ts).
 */
export interface Modelo {
  (g: THREE.Group, s: () => number, t?: Tam): void;
  nativo?: boolean;
}
/** Marca o modelo como um que se monta em qualquer tamanho. */
export function nativo(m: (g: THREE.Group, s: () => number, t: Tam) => void): Modelo {
  const r: Modelo = (g, s, t) => m(g, s, t ?? { l: 1, f: 1 });
  r.nativo = true;
  return r;
}

export const pernas = (g: THREE.Group, w: number, d: number, h: number, cor: string, grossa = 0.07) => {
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, grossa, h, grossa, (sx * (w - grossa)) / 2, 0, (sz * (d - grossa)) / 2, cor, 'madeira');
};

export const cama = (coberta: string, madeira = MAD, palha = false): Modelo =>
  nativo((g, _s, { l, f }) => {
    // estrado, cabeceira (na parede, atrás), colchão, travesseiro (um por pessoa) e a coberta até a metade
    const W = l - 0.1;
    const D = f - 0.08;
    const tras = -D / 2;
    pernas(g, W, D, 0.18, madeira, 0.09);
    cx(g, W, 0.14, D, 0, 0.16, 0, madeira, 'madeira');
    cx(g, W, 0.66, 0.08, 0, 0, tras + 0.04, madeira, 'madeira');
    cx(g, W + 0.06, 0.06, 0.1, 0, 0.66, tras + 0.04, MAD_CL, 'madeira');
    // o pé da cama, mais baixo
    cx(g, W, 0.36, 0.06, 0, 0, D / 2 - 0.03, madeira, 'madeira');
    cx(g, W - 0.08, 0.13, D - 0.14, 0, 0.3, 0.02, palha ? '#d8b860' : CREME, palha ? 'palha' : 'pano');
    if (!palha) for (let k = 0; k < l; k++) cx(g, 0.56, 0.1, 0.24, -(l - 1) / 2 + k, 0.43, tras + 0.3, '#f8f4ea', 'pano');
    // a coberta cobre da metade para o pé e cai um pouco do lado
    const dc = D * 0.58;
    cx(g, W - 0.02, 0.06, dc, 0, 0.42, D / 2 - dc / 2 - 0.08, coberta, 'pano');
    for (const sx of [-1, 1]) cx(g, 0.04, 0.16, dc, (sx * (W - 0.02)) / 2, 0.3, D / 2 - dc / 2 - 0.08, coberta, 'pano');
    cx(g, W - 0.02, 0.1, 0.06, 0, 0.36, D / 2 - 0.1, tom(coberta, 0.82).getStyle(), 'pano');
  });

export const mesa = (enfeite?: (g: THREE.Group, s: () => number, alto: number) => void, larg = 0.92, cor = MAD): Modelo =>
  nativo((g, s, { l, f }) => {
    // o tampo do tamanho da pegada, as pernas nos cantos (e no meio, se for comprida) e, em cima, o enfeite
    // de cada quadradinho (cada um sorteado de novo: a mesa comprida tem mais pratos, não pratos esticados)
    const alto = 0.7;
    const W = larg + (l - 1);
    const D = 0.76 + (f - 1) * 0.9;
    pernas(g, W - 0.06, D - 0.1, alto, MAD_ESC);
    if (l >= 3) for (const sz of [-1, 1]) cx(g, 0.07, alto, 0.07, 0, 0, (sz * (D - 0.17)) / 2, MAD_ESC, 'madeira');
    cx(g, W, 0.07, D, 0, alto, 0, cor, 'madeira');
    if (l > 1 || f > 1) cx(g, W - 0.12, 0.08, 0.05, 0, alto - 0.08, D / 2 - 0.06, tom(cor, 0.7).getStyle(), 'madeira');
    for (let i = 0; i < l; i++)
      for (let j = 0; j < f; j++) {
        const parte = new THREE.Group();
        parte.position.set(-(l - 1) / 2 + i, 0, (-(f - 1) / 2 + j) * 0.9);
        enfeite?.(parte, s, alto + 0.07);
        g.add(parte);
      }
  });

export const prato = (g: THREE.Group, x: number, y: number, z: number) => {
  ci(g, 0.1, 0.08, 0.025, x, y, z, '#e8e0d0');
  ci(g, 0.05, 0.05, 0.03, x, y + 0.01, z, '#c87a3a');
};

export const banco = (larg = 0.86): Modelo =>
  nativo((g, _s, { l }) => {
    const W = larg + (l - 1);
    pernas(g, W - 0.08, 0.32, 0.4, MAD_ESC, 0.06);
    if (l >= 2) cx(g, 0.06, 0.4, 0.06, 0, 0, 0, MAD_ESC, 'madeira');
    cx(g, W, 0.07, 0.38, 0, 0.4, 0, MAD, 'madeira');
  });

export const estante = (coisas: 'livros' | 'vasos' | 'frascos' | 'rolos', cor = MAD): Modelo => (g, s) => {
  const z = -0.26;
  const H = 1.85;
  cx(g, 0.92, H, 0.04, 0, 0, z - 0.17, tom(cor, 0.7).getStyle(), 'madeira');
  cx(g, 0.06, H, 0.38, -0.43, 0, z, cor, 'madeira');
  cx(g, 0.06, H, 0.38, 0.43, 0, z, cor, 'madeira');
  for (let k = 0; k < 4; k++) {
    const y = 0.08 + k * 0.45;
    cx(g, 0.86, 0.05, 0.36, 0, y, z, MAD_CL, 'madeira');
    // em cada prateleira, livros (ou vasos, frascos, rolos) de alturas e cores sorteadas
    let x = -0.38;
    while (x < 0.36) {
      if (s() < 0.18) {
        x += 0.08;
        continue;
      }
      const cor2 = LIVROS[Math.floor(s() * LIVROS.length)]!;
      if (coisas === 'livros') {
        const w = 0.05 + s() * 0.04;
        const h = 0.24 + s() * 0.12;
        cx(g, w, h, 0.26, x + w / 2, y + 0.05, z + 0.02, cor2, 'pano');
        x += w + 0.01;
      } else if (coisas === 'rolos') {
        ciDeitado(g, 0.045, 0.3, 0, y + 0.05, z + 0.04, CREME);
        ciDeitado(g, 0.045, 0.3, 0, y + 0.14, z + 0.04, '#e0d0a8');
        x = 1;
      } else {
        const r = coisas === 'vasos' ? 0.07 + s() * 0.03 : 0.04;
        const h = coisas === 'vasos' ? 0.2 + s() * 0.08 : 0.14 + s() * 0.1;
        ci(g, r * 0.6, r, h, x + r, y + 0.05, z + 0.03, coisas === 'vasos' ? BARRO : cor2, 'liso', 8);
        x += r * 2 + 0.04;
      }
    }
  }
  cx(g, 0.98, 0.06, 0.42, 0, H, z, MAD_CL, 'madeira');
};

export const bau = (cor = '#6a4024', faixa = FERRO): Modelo => (g) => {
  cx(g, 0.84, 0.44, 0.56, 0, 0.02, 0.02, cor, 'madeira');
  cx(g, 0.88, 0.14, 0.6, 0, 0.44, 0.02, tom(cor, 1.18).getStyle(), 'madeira');
  for (const x of [-0.28, 0.28]) cx(g, 0.06, 0.6, 0.62, x, 0.0, 0.02, faixa, 'metal');
  cx(g, 0.1, 0.12, 0.03, 0, 0.36, 0.33, BRONZE, 'metal');
  for (const x of [-0.38, 0.38]) cx(g, 0.06, 0.04, 0.5, x, 0, 0.02, MAD_ESC);
};

export const barril = (g: THREE.Group, x: number, z: number, h = 0.78, r = 0.3) => {
  ci(g, r * 0.9, r * 0.9, h, x, 0, z, '#8a5a30', 'madeira', 12);
  ci(g, r, r, h * 0.5, x, h * 0.25, z, '#8a5a30', 'madeira', 12);
  for (const y of [0.08, h * 0.5 - 0.03, h - 0.12]) ci(g, r * (y > 0.1 && y < h - 0.2 ? 1.02 : 0.93), r * (y > 0.1 && y < h - 0.2 ? 1.02 : 0.93), 0.05, x, y, z, FERRO, 'metal', 12);
};

export const anfora = (g: THREE.Group, x: number, z: number, h: number, cor = BARRO) => {
  ci(g, 0.04, 0.02, h * 0.2, x, 0, z, cor);
  ci(g, 0.17, 0.05, h * 0.35, x, h * 0.18, z, cor, 'liso', 10);
  ci(g, 0.07, 0.17, h * 0.3, x, h * 0.52, z, cor, 'liso', 10);
  ci(g, 0.06, 0.06, h * 0.18, x, h * 0.8, z, cor);
  cx(g, 0.24, 0.03, 0.03, x, h * 0.78, z, tom(cor, 0.8).getStyle());
};

export const vasoComPlanta = (g: THREE.Group, x: number, z: number, esc = 1, s?: () => number) => {
  ci(g, 0.14 * esc, 0.1 * esc, 0.26 * esc, x, 0, z, BARRO, 'liso', 10);
  ci(g, 0.16 * esc, 0.16 * esc, 0.04 * esc, x, 0.25 * esc, z, '#9a5228');
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + (s ? s() : 0);
    cx(g, 0.08 * esc, (0.22 + (k % 2) * 0.1) * esc, 0.08 * esc, x + Math.cos(a) * 0.07 * esc, 0.28 * esc, z + Math.sin(a) * 0.07 * esc, k % 2 ? '#4a8a3a' : '#3a6a2e', 'pano');
  }
};

export const cesto = (dentro: string[]): Modelo => (g, s) => {
  ci(g, 0.3, 0.24, 0.34, 0, 0, 0.05, '#c09a5a', 'palha', 12);
  ci(g, 0.31, 0.31, 0.04, 0, 0.32, 0.05, '#a07a40', 'palha', 12);
  for (let k = 0; k < 6; k++) cx(g, 0.12, 0.1, 0.12, (s() - 0.5) * 0.3, 0.3, 0.05 + (s() - 0.5) * 0.3, dentro[k % dentro.length]!, 'pano');
};

export const fogo = (g: THREE.Group, x: number, y: number, z: number, esc = 1) => {
  brilho(g, 0.22 * esc, 0.12 * esc, 0.12 * esc, x, y, z, '#ff7a2a');
  brilho(g, 0.14 * esc, 0.18 * esc, 0.08 * esc, x - 0.02, y + 0.04, z + 0.01, '#ffb840');
  brilho(g, 0.06 * esc, 0.12 * esc, 0.05 * esc, x + 0.03, y + 0.12 * esc, z + 0.02, '#fff0a0');
};

/** Na parede de trás (quadros, prateleiras penduradas): a parede fica em z = -0.5. */
export const naParede = -0.46;

