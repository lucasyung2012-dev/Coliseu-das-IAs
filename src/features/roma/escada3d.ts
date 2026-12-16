import * as THREE from 'three';
import { RUA, LARGURA, ALTURA, type Roma } from '@/game/roma/romaNova';
import { alturaDoChao } from './relevo';
import { PX } from './desenhoRoma';
import { quad, tela, textura } from './pixel3d';

/**
 * A ESCADA QUE DESCE (07/12/2026, o Lucas: "a escada está deitada e mal detalhada"). No chão, a escada para
 * o porão era só um desenho listrado. Agora o chão tem um buraco ali e dentro dele ficam degraus de pedra de
 * verdade, descendo para o norte (para longe da câmera), com as paredes do poço escurecendo lá embaixo.
 * Cada escada é um retângulo de quadradinhos RUA.ESCADARIA; desce a partir da beirada do sul.
 */

/** Quanto a escada desce no fundo (em unidades do mundo: um quadradinho = 1). */
export const FUNDO_DA_ESCADA = 1.05;
/** Degraus por quadradinho. */
const POR_QUADRADINHO = 3;

interface Escada {
  x0: number;
  x1: number; // inclusive
  y0: number;
  y1: number; // inclusive
  base: number; // a altura do chão em volta
}

const cache = new WeakMap<Roma, { lista: Escada[]; onde: Map<number, Escada> }>();

function escadas(ro: Roma) {
  const tem = cache.get(ro);
  if (tem) return tem;
  const g = ro.grades.rua;
  const visto = new Uint8Array(LARGURA * ALTURA);
  const lista: Escada[] = [];
  const onde = new Map<number, Escada>();
  for (let y = 0; y < ALTURA; y++)
    for (let x = 0; x < LARGURA; x++) {
      const k = y * LARGURA + x;
      if (visto[k] || g[k] !== RUA.ESCADARIA) continue;
      // o retângulo: vai para a direita e depois para baixo enquanto a fileira inteira for escada
      let x1 = x;
      while (x1 + 1 < LARGURA && g[y * LARGURA + x1 + 1] === RUA.ESCADARIA && !visto[y * LARGURA + x1 + 1]) x1++;
      let y1 = y;
      const fileira = (yy: number) => {
        for (let xx = x; xx <= x1; xx++) if (g[yy * LARGURA + xx] !== RUA.ESCADARIA || visto[yy * LARGURA + xx]) return false;
        return true;
      };
      while (y1 + 1 < ALTURA && fileira(y1 + 1)) y1++;
      const e: Escada = { x0: x, x1, y0: y, y1, base: alturaDoChao((x + x1 + 1) / 2, y1 + 1.05) };
      for (let yy = y; yy <= y1; yy++)
        for (let xx = x; xx <= x1; xx++) {
          visto[yy * LARGURA + xx] = 1;
          onde.set(yy * LARGURA + xx, e);
        }
      lista.push(e);
    }
  const pronto = { lista, onde };
  cache.set(ro, pronto);
  return pronto;
}

/** Quantos degraus a escada tem e a altura de cada um. */
function medidas(e: Escada) {
  const n = (e.y1 - e.y0 + 1) * POR_QUADRADINHO;
  return { n, passo: FUNDO_DA_ESCADA / n, fundo: 1 / POR_QUADRADINHO };
}

/** Quanto o chão afunda num ponto (0 fora das escadas): para o gladiador descer os degraus de verdade. */
export function afundaDaEscada(ro: Roma, x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= LARGURA || yi >= ALTURA) return 0;
  const e = escadas(ro).onde.get(yi * LARGURA + xi);
  if (!e) return 0;
  const { passo, fundo } = medidas(e);
  const k = Math.floor((e.y1 + 1 - y) / fundo); // quantos degraus já desceu (a partir da beirada do sul)
  return (k + 1) * passo * 0.8;
}

/** É um quadradinho de escada (o chão fica vazado ali)? */
export function eEscada(ro: Roma, x: number, y: number) {
  return x >= 0 && y >= 0 && x < LARGURA && y < ALTURA && ro.grades.rua[y * LARGURA + x] === RUA.ESCADARIA;
}

let pedra: { degrau: THREE.MeshBasicMaterial; espelho: THREE.MeshBasicMaterial; parede: THREE.MeshBasicMaterial; fundo: THREE.MeshBasicMaterial } | null = null;

/** As pedras (pintadas uma vez): o piso do degrau com a quina gasta, o espelho e os blocos da parede. */
export function pedras() {
  if (pedra) return pedra;
  const S = PX;
  // o piso do degrau: mármore gasto, a quina da frente mais clara, umas rachaduras
  const a = tela(S, S);
  const ca = a.getContext('2d')!;
  ca.fillStyle = '#c9bea6';
  ca.fillRect(0, 0, S, S);
  ca.fillStyle = '#b5a98f';
  for (let i = 0; i < S; i += 4) ca.fillRect(i, ((i * 7) % S) | 0, 2, 1);
  ca.fillStyle = '#a0937a';
  ca.fillRect(0, S - 2, S, 2); // a sombra do fundo do degrau
  ca.fillStyle = '#e6dcc4';
  ca.fillRect(0, 0, S, 2); // a quina da frente, gasta de tanto pé
  ca.fillStyle = '#8f846c';
  ca.fillRect(Math.floor(S * 0.5), 2, 1, S - 4); // a emenda entre duas pedras
  // o espelho (a frente de cada degrau): mais escuro, com a emenda dos blocos
  const b = tela(S, S);
  const cb = b.getContext('2d')!;
  cb.fillStyle = '#8f8470';
  cb.fillRect(0, 0, S, S);
  cb.fillStyle = '#7a705d';
  cb.fillRect(0, S - 3, S, 3);
  cb.fillStyle = '#a49882';
  cb.fillRect(0, 0, S, 1);
  cb.fillStyle = '#6c6352';
  cb.fillRect(Math.floor(S * 0.25), 0, 1, S);
  cb.fillRect(Math.floor(S * 0.75), 0, 1, S);
  // a parede do poço: blocos de pedra em fiadas
  const c = tela(S, S);
  const cc = c.getContext('2d')!;
  cc.fillStyle = '#6e6454';
  cc.fillRect(0, 0, S, S);
  cc.fillStyle = '#5a5143';
  for (let f = 0; f < 4; f++) {
    const y = Math.floor((f * S) / 4);
    cc.fillRect(0, y, S, 1);
    const off = f % 2 ? S / 2 : 0;
    cc.fillRect(Math.floor(off), y, 1, S / 4);
    cc.fillRect(Math.floor((off + S / 2) % S), y, 1, S / 4);
  }
  cc.fillStyle = '#7f7563';
  for (let i = 0; i < 6; i++) cc.fillRect((i * 11) % S, (i * 5 + 2) % S, 2, 1);
  const tex = (cv: HTMLCanvasElement) => {
    const t = textura(cv);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    return t;
  };
  const mat = (cv: HTMLCanvasElement) => new THREE.MeshBasicMaterial({ map: tex(cv), vertexColors: true, side: THREE.DoubleSide });
  pedra = { degrau: mat(a), espelho: mat(b), parede: mat(c), fundo: new THREE.MeshBasicMaterial({ color: '#1a1510', side: THREE.DoubleSide }) };
  return pedra;
}

/** Junta pedaços de geometria com uma cor por pedaço (quanto mais fundo, mais escuro). */
export function juntar(partes: { g: THREE.BufferGeometry; luz: number[] }[]) {
  const pos: number[] = [];
  const uv: number[] = [];
  const cor: number[] = [];
  for (const { g, luz } of partes) {
    const p = g.attributes.position as THREE.BufferAttribute;
    const u = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      uv.push(u.getX(i), u.getY(i));
      const l = luz[i] ?? luz[0]!;
      cor.push(l, l, l * 0.96);
    }
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}

/** O quad do `quad` tem 6 vértices na ordem a, b, c, a, c, d: a luz de cada canto vai junto. */
export const luz4 = (la: number, lb: number, lc: number, ld: number) => [la, lb, lc, la, lc, ld];

/** A luz numa profundidade (1 em cima, escurece descendo). */
const luzEm = (desceu: number) => Math.max(0.28, 1 - (desceu / FUNDO_DA_ESCADA) * 0.62);

/** As escadas que começam neste pedaço do chão (cada uma montada inteira, uma vez só). */
export function escadasDoPedaco(ro: Roma, px: number, py: number, pedaco: number): THREE.Object3D[] {
  const lista = escadas(ro).lista.filter((e) => Math.floor(e.x0 / pedaco) === px && Math.floor(e.y0 / pedaco) === py);
  if (!lista.length) return [];
  const m = pedras();
  return lista.map((e) => {
    const { n, passo, fundo } = medidas(e);
    const X0 = e.x0;
    const X1 = e.x1 + 1;
    const largura = X1 - X0;
    const sul = e.y1 + 1;
    const B = e.base;
    const degraus: { g: THREE.BufferGeometry; luz: number[] }[] = [];
    const espelhos: { g: THREE.BufferGeometry; luz: number[] }[] = [];
    const paredes: { g: THREE.BufferGeometry; luz: number[] }[] = [];
    for (let k = 0; k < n; k++) {
      const za = sul - k * fundo; // a frente do degrau (lado do sul)
      const zb = za - fundo; // o fundo do degrau
      const h = B - (k + 1) * passo; // a altura do piso
      const hc = B - k * passo; // a altura do degrau de cima
      const l = luzEm((k + 1) * passo);
      const lc = luzEm(k * passo);
      // o espelho (de frente para a câmera)
      espelhos.push({ g: quad([X0, h, za], [X1, h, za], [X1, hc, za], [X0, hc, za], [0, 0, largura, 0, largura, 1, 0, 1]), luz: luz4(l, l, lc, lc) });
      // o piso do degrau (a quina clara fica na frente: v = 1 na frente)
      degraus.push({ g: quad([X0, h, zb], [X1, h, zb], [X1, h, za], [X0, h, za], [0, 1, largura, 1, largura, 0, 0, 0]), luz: luz4(l * 0.92, l * 0.92, l, l) });
      // as paredes dos lados, do chão lá de cima até o piso deste degrau
      for (const xx of [X0, X1]) paredes.push({ g: quad([xx, h, za], [xx, h, zb], [xx, B, zb], [xx, B, za], [0, 0, fundo, 0, fundo, (B - h) * 1.2, 0, (B - h) * 1.2]), luz: luz4(l * 0.82, l * 0.82, 0.86, 0.86) });
    }
    // a parede do norte (lá no fundo), do chão até o último degrau, e o escuro que continua para baixo
    const norte = e.y0;
    const hf = B - FUNDO_DA_ESCADA;
    const lf = luzEm(FUNDO_DA_ESCADA);
    paredes.push({ g: quad([X0, hf, norte], [X1, hf, norte], [X1, B, norte], [X0, B, norte], [0, 0, largura, 0, largura, FUNDO_DA_ESCADA * 1.2, 0, FUNDO_DA_ESCADA * 1.2]), luz: luz4(lf * 0.7, lf * 0.7, 0.8, 0.8) });
    const grupo = new THREE.Group();
    grupo.add(new THREE.Mesh(juntar(degraus), m.degrau), new THREE.Mesh(juntar(espelhos), m.espelho), new THREE.Mesh(juntar(paredes), m.parede));
    // a boca do porão lá embaixo: um arco escuro na parede do norte
    const arco = new THREE.Mesh(quad([X0 + largura * 0.2, hf, norte + 0.02], [X1 - largura * 0.2, hf, norte + 0.02], [X1 - largura * 0.2, hf + 0.55, norte + 0.02], [X0 + largura * 0.2, hf + 0.55, norte + 0.02]), m.fundo);
    grupo.add(arco);
    return grupo;
  });
}

/**
 * A ESCADA ENCOSTADA NA PAREDE (16/12/2026, o Lucas mandou a foto: "uma escada gigante subindo do chão até o céu" no
 * farol de Óstia). Só a escada da rua até o telhado é desenhada em pé na parede, com a altura de quadradinhos entre
 * o pé e o alto. A escada de subir o farol (da rua para a sala de cima) e as escadas de dentro dos prédios (de uma
 * sala para outra) são de dentro: na rua elas viravam uma tira de centenas de quadradinhos, da rua até o céu.
 * Devolve a altura (1 a 12) ou null quando não é uma escada de parede.
 */
export function alturaDaEscadaNaParede(g: { tipo: string; a: { andar: string; x: number; y: number }; b: { andar: string; x: number; y: number } }): number | null {
  if (g.tipo !== 'escada' && g.tipo !== 'escadaMao') return null;
  if (g.a.andar !== 'rua' || g.b.andar !== 'telhado') return null;
  const altura = g.a.y - g.b.y + 1;
  return altura >= 1 && altura <= 12 ? altura : null;
}
