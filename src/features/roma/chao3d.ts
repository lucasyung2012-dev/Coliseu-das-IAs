import * as THREE from 'three';
import { PEDACO, type Roma } from '@/game/roma/romaNova';
import { PX } from './desenhoRoma';
import { alturaComMorros } from './arredores3d';
import { patamarDe } from './relevo';

/**
 * O CHÃO DA CIDADE COM OS PATAMARES (14/12/2026, "relevo na cidade toda"). Antes o chão de cada pedaço era uma
 * folha só, dobrada nos cantos dos quadradinhos: tudo subia liso. Agora cada prédio fica num patamar plano
 * (relevo.ts), e na beira do patamar o chão "quebra": o patamar fica na altura dele e a rua do lado na dela.
 * Nessa quebra aparece a PEDRA DO PÓDIO (o muro de arrimo de tufo, com a pedra de cima mais clara), desenhada
 * na mesma malha do chão: nenhuma chamada de desenho a mais. A pedra mora numa faixa embaixo do desenho do
 * pedaço (a tela do pedaço tem uma fileira a mais).
 */

/** A faixa de pedra embaixo do desenho do pedaço. */
export const FAIXA = PX;
/** A altura da tela de um pedaço (o desenho do chão e a faixa de pedra). */
export const ALTO_DA_TELA = PEDACO * PX + FAIXA;

/** Pinta a faixa de pedra (tufo em blocos, com a pedra de cima mais clara) embaixo do desenho do pedaço. */
export function pintarFaixaDePedra(c: CanvasRenderingContext2D) {
  const y0 = PEDACO * PX;
  const w = PEDACO * PX;
  c.fillStyle = '#8e826e';
  c.fillRect(0, y0, w, FAIXA);
  // as fileiras de blocos (a de cima é a pedra do topo, clara)
  c.fillStyle = '#c6b898';
  c.fillRect(0, y0, w, 3);
  c.fillStyle = '#6e6454';
  c.fillRect(0, y0 + 3, w, 1);
  for (let f = 0; f < 3; f++) {
    const fy = y0 + 4 + f * 4;
    c.fillStyle = '#6e6454';
    c.fillRect(0, fy + 3, w, 1);
    for (let x = (f % 2) * 5; x < w; x += 10) c.fillRect(x, fy, 1, 3);
    // um bloco ou outro mais claro ou mais escuro (pedra velha)
    for (let x = (f % 2) * 5 + 1; x < w; x += 10) {
      const r = Math.sin(x * 12.9898 + f * 78.233) * 43758.5453;
      const k = r - Math.floor(r);
      if (k < 0.25) {
        c.fillStyle = '#9c907a';
        c.fillRect(x, fy, 9, 3);
      } else if (k > 0.85) {
        c.fillStyle = '#7e7262';
        c.fillRect(x, fy, 9, 3);
      }
    }
  }
}

/**
 * A malha do chão de um pedaço da cidade: um quadrado por quadradinho (cada um com os cantos dele) e a pedra
 * do pódio onde a beira de um patamar encontra a rua (as duas alturas não batem).
 */
export function geometriaDoChao(ro: Roma, px: number, py: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const N = PEDACO;
  const x0 = px * N;
  const y0 = py * N;
  const escala = (N * PX) / ALTO_DA_TELA;
  const faixa = FAIXA / ALTO_DA_TELA;
  // os cantos fora dos patamares são de todos os quadradinhos em volta (a mesma altura): calcula uma vez só
  const liso = new Float32Array((N + 1) * (N + 1)).fill(NaN);
  const canto = (i: number, j: number, ci: number, cj: number) => {
    const x = x0 + ci;
    const y = y0 + cj;
    if (patamarDe(x0 + i, y0 + j) >= 0) return alturaComMorros(ro, x, y, [x0 + i, y0 + j]);
    const k = cj * (N + 1) + ci;
    if (Number.isNaN(liso[k]!)) liso[k] = alturaComMorros(ro, x, y, [x0 + i, y0 + j]);
    return liso[k]!;
  };
  const u = (ci: number) => ci / N;
  const v = (cj: number) => 1 - (cj / N) * escala;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = canto(i, j, i, j);
      const b = canto(i, j, i, j + 1);
      const c = canto(i, j, i + 1, j);
      const d = canto(i, j, i + 1, j + 1);
      const X = x0 + i;
      const Y = y0 + j;
      pos.push(X, a, Y, X, b, Y + 1, X + 1, c, Y, X + 1, c, Y, X, b, Y + 1, X + 1, d, Y + 1);
      uv.push(u(i), v(j), u(i), v(j + 1), u(i + 1), v(j), u(i + 1), v(j), u(i), v(j + 1), u(i + 1), v(j + 1));
    }
  // a pedra do pódio: em cada beira de patamar, do chão de baixo até o de cima
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const dono = patamarDe(x0 + i, y0 + j);
      if (dono < 0) continue;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const ni = i + di;
        const nj = j + dj;
        if (patamarDe(x0 + ni, y0 + nj) === dono) continue;
        // as duas pontas da beira (nos cantos do quadradinho)
        const [p1, p2]: [[number, number], [number, number]] =
          di === 1 ? [[i + 1, j], [i + 1, j + 1]] : di === -1 ? [[i, j], [i, j + 1]] : dj === 1 ? [[i, j + 1], [i + 1, j + 1]] : [[i, j], [i + 1, j]];
        const hp1 = canto(i, j, p1[0], p1[1]);
        const hp2 = canto(i, j, p2[0], p2[1]);
        const fora = (ci: number, cj: number) => alturaComMorros(ro, x0 + ci, y0 + cj, [x0 + ni, y0 + nj]);
        const ho1 = fora(p1[0], p1[1]);
        const ho2 = fora(p2[0], p2[1]);
        if (Math.abs(hp1 - ho1) < 0.02 && Math.abs(hp2 - ho2) < 0.02) continue;
        const lo1 = Math.min(hp1, ho1) - 0.02;
        const lo2 = Math.min(hp2, ho2) - 0.02;
        const hi1 = Math.max(hp1, ho1);
        const hi2 = Math.max(hp2, ho2);
        const X1 = x0 + p1[0];
        const Z1 = y0 + p1[1];
        const X2 = x0 + p2[0];
        const Z2 = y0 + p2[1];
        // a pedra de cima fica sempre no alto do muro; o muro baixo mostra só o pedaço de cima da faixa
        const vb1 = faixa * (1 - Math.min(1, hi1 - lo1));
        const vb2 = faixa * (1 - Math.min(1, hi2 - lo2));
        const ua = (i + (j % 2) * 0.5) / N;
        const ub = ua + 1 / N;
        pos.push(X1, lo1, Z1, X2, lo2, Z2, X2, hi2, Z2, X1, lo1, Z1, X2, hi2, Z2, X1, hi1, Z1);
        uv.push(ua, vb1, ub, vb2, ub, faixa, ua, vb1, ub, faixa, ua, faixa);
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeBoundingSphere();
  return geo;
}
