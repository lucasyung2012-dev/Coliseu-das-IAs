import * as THREE from 'three';
import { RUA, LARGURA, ALTURA, type Roma } from '@/game/roma/romaNova';
import { alturaDaCidade, alturaDoChao } from './relevo';
import { juntar, luz4, pedras } from './escada3d';

/**
 * AS LADEIRAS DE PEDRA (07/12/2026, o Lucas pediu relevo; depois "escadarias de verdade nas ladeiras fortes").
 * Onde a rua sobe muito de um quadradinho para o outro (a beira do Palatino, a Baixada), o chão vira uma
 * escadaria de pedra de verdade: cada quadradinho ganha 3 degraus, virados para o lado que sobe, e o
 * gladiador pisa em cada degrau (não desliza numa rampa lisa).
 */

/** A partir de quanto o chão sobe por quadradinho a rua vira degraus. */
export const DEGRAUS_A_PARTIR = 0.34;
const POR_QUADRADINHO = 3;

interface Ladeira {
  /** 0 = sobe para o norte/sul (degraus de lado a lado), 1 = sobe para leste/oeste. */
  eixo: 0 | 1;
  /** O lado que sobe: +1 (para o sul ou o leste) ou -1. */
  sobe: 1 | -1;
}

const cache = new WeakMap<Roma, Map<number, Ladeira>>();

function ladeiras(ro: Roma) {
  const tem = cache.get(ro);
  if (tem) return tem;
  const mapa = new Map<number, Ladeira>();
  for (let y = 0; y < ALTURA; y++)
    for (let x = 0; x < LARGURA; x++) {
      const t = ro.grades.rua[y * LARGURA + x];
      if (t === RUA.FORA || t === RUA.PAREDE || t === RUA.TRILHA || t === RUA.ESCADARIA) continue;
      const dx = alturaDaCidade(x + 1, y + 0.5) - alturaDaCidade(x, y + 0.5);
      const dy = alturaDaCidade(x + 0.5, y + 1) - alturaDaCidade(x + 0.5, y);
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DEGRAUS_A_PARTIR) continue;
      mapa.set(y * LARGURA + x, Math.abs(dy) >= Math.abs(dx) ? { eixo: 0, sobe: dy > 0 ? 1 : -1 } : { eixo: 1, sobe: dx > 0 ? 1 : -1 });
    }
  cache.set(ro, mapa);
  return mapa;
}

/** A altura do degrau em que se pisa: o ponto mais alto da faixa (assim o degrau cobre a rampa lisa). */
function alturaDoDegrau(x: number, y: number, xi: number, yi: number, l: Ladeira) {
  const f = 1 / POR_QUADRADINHO;
  if (l.eixo === 0) {
    const k = Math.min(POR_QUADRADINHO - 1, Math.floor((y - yi) / f));
    const a = yi + k * f;
    return Math.max(alturaDoChao(xi, a), alturaDoChao(xi + 1, a), alturaDoChao(xi, a + f), alturaDoChao(xi + 1, a + f), alturaDoChao(x, a + (l.sobe > 0 ? f : 0)));
  }
  const k = Math.min(POR_QUADRADINHO - 1, Math.floor((x - xi) / f));
  const a = xi + k * f;
  return Math.max(alturaDoChao(a, yi), alturaDoChao(a, yi + 1), alturaDoChao(a + f, yi), alturaDoChao(a + f, yi + 1), alturaDoChao(a + (l.sobe > 0 ? f : 0), y));
}

/** Quanto o degrau fica acima da rampa lisa naquele ponto (0 fora das ladeiras). */
export function sobeDoDegrau(ro: Roma, x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= LARGURA || yi >= ALTURA) return 0;
  const l = ladeiras(ro).get(yi * LARGURA + xi);
  if (!l) return 0;
  return Math.max(0, alturaDoDegrau(x, y, xi, yi, l) - alturaDoChao(x, y));
}

/** É ladeira de degraus? */
export function eLadeira(ro: Roma, x: number, y: number) {
  return ladeiras(ro).has(Math.floor(y) * LARGURA + Math.floor(x));
}

/** Os degraus de pedra de um pedaço do chão (um objeto só para o pedaço inteiro). */
export function ladeirasDoPedaco(ro: Roma, px: number, py: number, pedaco: number): THREE.Object3D[] {
  const mapa = ladeiras(ro);
  const pisos: { g: THREE.BufferGeometry; luz: number[] }[] = [];
  const frentes: { g: THREE.BufferGeometry; luz: number[] }[] = [];
  const f = 1 / POR_QUADRADINHO;
  for (let j = 0; j < pedaco; j++)
    for (let i = 0; i < pedaco; i++) {
      const x = px * pedaco + i;
      const y = py * pedaco + j;
      const l = mapa.get(y * LARGURA + x);
      if (!l) continue;
      const fundo = Math.min(alturaDoChao(x, y), alturaDoChao(x + 1, y), alturaDoChao(x, y + 1), alturaDoChao(x + 1, y + 1)) - 0.15;
      for (let k = 0; k < POR_QUADRADINHO; k++) {
        const a = k * f;
        const h = l.eixo === 0 ? alturaDoDegrau(x + 0.5, y + a + f / 2, x, y, l) : alturaDoDegrau(x + a + f / 2, y + 0.5, x, y, l);
        // o degrau mais claro em cima, e a frente (o espelho) virada para o lado que desce
        const luz = 0.86 + 0.14 * ((k + (l.sobe > 0 ? 0 : 1)) % 2);
        if (l.eixo === 0) {
          const z0 = y + a;
          const z1 = z0 + f;
          pisos.push({ g: quadPiso(x, z0, x + 1, z1, h), luz: [luz] });
          const zf = l.sobe > 0 ? z0 : z1; // a frente fica do lado que desce
          frentes.push({ g: parede([x, fundo, zf], [x + 1, fundo, zf], [x + 1, h, zf], [x, h, zf]), luz: luz4(0.62, 0.62, 0.85, 0.85) });
        } else {
          const x0 = x + a;
          const x1 = x0 + f;
          pisos.push({ g: quadPiso(x0, y, x1, y + 1, h), luz: [luz] });
          const xf = l.sobe > 0 ? x0 : x1;
          frentes.push({ g: parede([xf, fundo, y], [xf, fundo, y + 1], [xf, h, y + 1], [xf, h, y]), luz: luz4(0.62, 0.62, 0.85, 0.85) });
        }
      }
      // as beiradas dos lados (onde a ladeira encontra chão sem degrau): uma mureta de pedra baixa
      for (const [dx, dy] of l.eixo === 0 ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]]) {
        if (mapa.has((y + dy!) * LARGURA + x + dx!)) continue;
        const t = ro.grades.rua[(y + dy!) * LARGURA + x + dx!];
        if (t === undefined || t === RUA.FORA || t === RUA.PAREDE) continue;
        for (let k = 0; k < POR_QUADRADINHO; k++) {
          const a = k * f;
          const h = l.eixo === 0 ? alturaDoDegrau(x + 0.5, y + a + f / 2, x, y, l) : alturaDoDegrau(x + a + f / 2, y + 0.5, x, y, l);
          if (l.eixo === 0) {
            const xx = dx! < 0 ? x : x + 1;
            frentes.push({ g: parede([xx, fundo, y + a], [xx, fundo, y + a + f], [xx, h, y + a + f], [xx, h, y + a]), luz: luz4(0.7, 0.7, 0.8, 0.8) });
          } else {
            const zz = dy! < 0 ? y : y + 1;
            frentes.push({ g: parede([x + a, fundo, zz], [x + a + f, fundo, zz], [x + a + f, h, zz], [x + a, h, zz]), luz: luz4(0.7, 0.7, 0.8, 0.8) });
          }
        }
      }
    }
  if (!pisos.length) return [];
  const m = pedras();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(juntar(pisos), m.degrau), new THREE.Mesh(juntar(frentes), m.espelho));
  return [g];
}

function quadPiso(x0: number, z0: number, x1: number, z1: number, h: number) {
  const g = new THREE.BufferGeometry();
  const p = [x0, h, z0, x1, h, z0, x1, h, z1, x0, h, z0, x1, h, z1, x0, h, z1];
  const u = [0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  return g;
}

function parede(a: number[], b: number[], c: number[], d: number[]) {
  const g = new THREE.BufferGeometry();
  const alto = Math.max(0.05, c[1]! - b[1]!);
  const larg = Math.hypot(b[0]! - a[0]!, b[2]! - a[2]!);
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, larg, 0, larg, alto, 0, 0, larg, alto, 0, alto], 2));
  return g;
}
