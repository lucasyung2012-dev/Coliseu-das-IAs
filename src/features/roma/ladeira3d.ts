import * as THREE from 'three';
import { RUA, LARGURA, ALTURA, type Roma } from '@/game/roma/romaNova';
import { alturaDoChaoNaCelula, alturaLisa, patamarDe } from './relevo';
import { juntar, luz4, pedras } from './escada3d';
import { tela, textura } from './pixel3d';
import { PX } from './desenhoRoma';

/**
 * AS LADEIRAS DE PEDRA (07/12/2026, o Lucas pediu relevo; depois "escadarias de verdade nas ladeiras fortes").
 * Onde a rua sobe muito de um quadradinho para o outro (a beira do Palatino, a Baixada), o chão vira uma
 * escadaria de pedra de verdade: cada quadradinho ganha 3 degraus, virados para o lado que sobe, e o
 * gladiador pisa em cada degrau (não desliza numa rampa lisa).
 */

/** A partir de quanto o chão sobe por quadradinho a rua vira degraus. */
export const DEGRAUS_A_PARTIR = 0.34;
const POR_QUADRADINHO = 3;
/** Os ladrilhos do mapa que já são de subida. */
const DE_SUBIDA = new Set<number>([RUA.LADEIRA, RUA.ESCADA_MONTE, RUA.DEGRAU_TUFO, RUA.DEGRAU]);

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
      // (14/12) o patamar é plano (relevo.ts): degrau só na rua
      if (patamarDe(x, y) >= 0) continue;
      const dx = alturaLisa(x + 1, y + 0.5) - alturaLisa(x, y + 0.5);
      const dy = alturaLisa(x + 0.5, y + 1) - alturaLisa(x + 0.5, y);
      // (14/12) os ladrilhos de subida do mapa (a ladeira, a escada do monte, os degraus) viram degraus de pedra
      // com bem menos subida: foram postos ali para isso
      if (Math.max(Math.abs(dx), Math.abs(dy)) < (DE_SUBIDA.has(t!) ? 0.12 : DEGRAUS_A_PARTIR)) continue;
      mapa.set(y * LARGURA + x, Math.abs(dy) >= Math.abs(dx) ? { eixo: 0, sobe: dy > 0 ? 1 : -1 } : { eixo: 1, sobe: dx > 0 ? 1 : -1 });
    }
  cache.set(ro, mapa);
  return mapa;
}

/** A altura do chão vista de dentro do quadradinho da ladeira (na beira de um patamar, a do lado da rua). */
const alturaDoChao = (x: number, y: number, xi: number, yi: number) => alturaDoChaoNaCelula(x, y, xi, yi);

/** A altura do degrau em que se pisa: o ponto mais alto da faixa (assim o degrau cobre a rampa lisa). */
function alturaDoDegrau(x: number, y: number, xi: number, yi: number, l: Ladeira) {
  const f = 1 / POR_QUADRADINHO;
  if (l.eixo === 0) {
    const k = Math.min(POR_QUADRADINHO - 1, Math.floor((y - yi) / f));
    const a = yi + k * f;
    return Math.max(alturaDoChao(xi, a, xi, yi), alturaDoChao(xi + 1, a, xi, yi), alturaDoChao(xi, a + f, xi, yi), alturaDoChao(xi + 1, a + f, xi, yi), alturaDoChao(x, a + (l.sobe > 0 ? f : 0), xi, yi));
  }
  const k = Math.min(POR_QUADRADINHO - 1, Math.floor((x - xi) / f));
  const a = xi + k * f;
  return Math.max(alturaDoChao(a, yi, xi, yi), alturaDoChao(a, yi + 1, xi, yi), alturaDoChao(a + f, yi, xi, yi), alturaDoChao(a + f, yi + 1, xi, yi), alturaDoChao(a + (l.sobe > 0 ? f : 0), y, xi, yi));
}

/** Quanto o degrau fica acima da rampa lisa naquele ponto (0 fora das ladeiras). */
export function sobeDoDegrau(ro: Roma, x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  if (xi < 0 || yi < 0 || xi >= LARGURA || yi >= ALTURA) return 0;
  const l = ladeiras(ro).get(yi * LARGURA + xi);
  if (!l) return 0;
  return Math.max(0, alturaDoDegrau(x, y, xi, yi, l) - alturaDoChao(x, y, xi, yi));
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
      const fundo = Math.min(alturaDoChao(x, y, x, y), alturaDoChao(x + 1, y, x, y), alturaDoChao(x, y + 1, x, y), alturaDoChao(x + 1, y + 1, x, y)) - 0.15;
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
      // as beiradas dos lados (onde a ladeira encontra chão sem degrau): o muro de arrimo de pedra, do chão mais
      // baixo (o do lado ou o do degrau) até um pouco acima do mais alto (14/12: antes só até o degrau)
      for (const [dx, dy] of l.eixo === 0 ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]]) {
        if (mapa.has((y + dy!) * LARGURA + x + dx!)) continue;
        const t = ro.grades.rua[(y + dy!) * LARGURA + x + dx!];
        if (t === undefined || t === RUA.FORA || t === RUA.PAREDE) continue;
        for (let k = 0; k < POR_QUADRADINHO; k++) {
          const a = k * f;
          const h = l.eixo === 0 ? alturaDoDegrau(x + 0.5, y + a + f / 2, x, y, l) : alturaDoDegrau(x + a + f / 2, y + 0.5, x, y, l);
          if (l.eixo === 0) {
            const xx = dx! < 0 ? x : x + 1;
            const lado = alturaDoChao(xx, y + a + f / 2, x + dx!, y);
            const cima = Math.max(h, lado) + 0.08;
            const baixo = Math.min(fundo, lado - 0.05);
            frentes.push({ g: parede([xx, baixo, y + a], [xx, baixo, y + a + f], [xx, cima, y + a + f], [xx, cima, y + a]), luz: luz4(0.7, 0.7, 0.8, 0.8) });
          } else {
            const zz = dy! < 0 ? y : y + 1;
            const lado = alturaDoChao(x + a + f / 2, zz, x, y + dy!);
            const cima = Math.max(h, lado) + 0.08;
            const baixo = Math.min(fundo, lado - 0.05);
            frentes.push({ g: parede([x + a, baixo, zz], [x + a + f, baixo, zz], [x + a + f, cima, zz], [x + a, cima, zz]), luz: luz4(0.7, 0.7, 0.8, 0.8) });
          }
        }
      }
    }
  if (!pisos.length) return [];
  // o piso e a frente dos degraus vão numa malha só (uma textura com as duas pedras lado a lado):
  // uma chamada de desenho por pedaço, não duas (14/12, o iPhone agradece)
  const g = new THREE.Group();
  g.add(new THREE.Mesh(juntarLadoALado(juntar(pisos), juntar(frentes)), pedraDaLadeira()));
  return [g];
}

/** Junta as duas geometrias: a primeira usa a metade esquerda da textura, a segunda a direita. */
function juntarLadoALado(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  const pos: number[] = [];
  const uv: number[] = [];
  const cor: number[] = [];
  for (const [g, u0] of [[a, 0], [b, 0.5]] as const) {
    const p = g.attributes.position as THREE.BufferAttribute;
    const u = g.attributes.uv as THREE.BufferAttribute;
    const c = g.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i));
      // a largura de cada pedaço vai de 0 a 1 (a altura pode repetir: a textura repete de cima para baixo)
      uv.push(u0 + Math.min(0.999, Math.max(0.001, u.getX(i))) * 0.5, u.getY(i));
      cor.push(c.getX(i), c.getY(i), c.getZ(i));
    }
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}

let pedraLadeira: THREE.MeshBasicMaterial | null = null;
/** A textura dos degraus: o piso (mármore gasto) à esquerda e o espelho (a frente) à direita. */
function pedraDaLadeira() {
  if (pedraLadeira) return pedraLadeira;
  const m = pedras();
  const c = tela(PX * 2, PX);
  const ctx = c.getContext('2d');
  const piso = m.degrau.map?.image as CanvasImageSource | undefined;
  const frente = m.espelho.map?.image as CanvasImageSource | undefined;
  if (ctx && piso && frente) {
    ctx.drawImage(piso, 0, 0);
    ctx.drawImage(frente, PX, 0);
  }
  const t = textura(c);
  t.wrapT = THREE.RepeatWrapping;
  pedraLadeira = new THREE.MeshBasicMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide });
  return pedraLadeira;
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
