import * as THREE from 'three';
import { alturaDoChao, ESCADARIA } from './relevo';
import { juntar, luz4, pedras } from './escada3d';
import { quad } from './pixel3d';

/**
 * A ESCADARIA DO OBSERVATÓRIO DE VERDADE (19/12/2026). O Lucas mandou a foto: "isso não parece um morro, eu tô
 * teleportando pra cima, isso tá uma parede meio inclinada". O chão ali era uma rampa lisa (9 de altura em
 * 9 quadradinhos) com listras pintadas: de cima parecia uma parede. Agora são degraus de pedra de verdade,
 * 3 por quadradinho, cada um com o piso claro e o espelho escuro virado para a câmera, e uma mureta de cada lado.
 * O gladiador pisa em cada degrau (degraus baixos, um terço do tamanho de antes por passo).
 */

const POR_QUADRADINHO = 3;
const comprimento = ESCADARIA.baixo - ESCADARIA.cima;
const N = Math.round(comprimento * POR_QUADRADINHO);
const FUNDO = comprimento / N;

/** O degrau (0 = o de baixo) em que fica este y, ou -1 fora da escadaria. */
function degrauEm(x: number, y: number) {
  if (x < ESCADARIA.x0 || x > ESCADARIA.x1 || y > ESCADARIA.baixo || y < ESCADARIA.cima) return -1;
  return Math.min(N - 1, Math.floor((ESCADARIA.baixo - y) / FUNDO));
}

/** A altura do piso do degrau k: o ponto mais alto da faixa dele (assim o degrau cobre a rampa lisa). */
const pisos: number[] = [];
function pisoDe(k: number) {
  if (pisos[k] == null) {
    const yTopo = ESCADARIA.baixo - (k + 1) * FUNDO;
    let h = -Infinity;
    for (let i = 0; i <= 6; i++) h = Math.max(h, alturaDoChao(ESCADARIA.x0 + ((ESCADARIA.x1 - ESCADARIA.x0) * i) / 6, yTopo + 0.001));
    pisos[k] = h;
  }
  return pisos[k]!;
}

/** Quanto o pé sobe acima da rampa lisa, em cima do degrau. */
export function sobeNaEscadaria(x: number, y: number): number {
  const k = degrauEm(x, y);
  if (k < 0) return 0;
  return Math.max(0, pisoDe(k) - alturaDoChao(x, y));
}

/** Os degraus, os espelhos e as duas muretas (um objeto só). */
export function montarEscadaria(): THREE.Group {
  const m = pedras();
  const X0 = ESCADARIA.x0;
  const X1 = ESCADARIA.x1;
  const L = X1 - X0;
  const degraus: { g: THREE.BufferGeometry; luz: number[] }[] = [];
  const espelhos: { g: THREE.BufferGeometry; luz: number[] }[] = [];
  const muros: { g: THREE.BufferGeometry; luz: number[] }[] = [];
  const MURETA = 0.55;
  const ESP = 0.35;
  for (let k = 0; k < N; k++) {
    const za = ESCADARIA.baixo - k * FUNDO; // a frente do degrau (lado da câmera)
    const zb = za - FUNDO;
    const h = pisoDe(k);
    const hb = k === 0 ? Math.min(alturaDoChao(X0, za + 0.01), alturaDoChao(X1, za + 0.01)) - 0.05 : pisoDe(k - 1);
    // um tom diferente a cada degrau, para ler cada um de longe
    const tom = k % 2 ? 0.94 : 1;
    espelhos.push({ g: quad([X0, hb, za], [X1, hb, za], [X1, h, za], [X0, h, za], [0, 0, L, 0, L, 1, 0, 1]), luz: luz4(0.62 * tom, 0.62 * tom, 0.8 * tom, 0.8 * tom) });
    degraus.push({ g: quad([X0, h, zb], [X1, h, zb], [X1, h, za], [X0, h, za], [0, 1, L, 1, L, 0, 0, 0]), luz: luz4(0.9 * tom, 0.9 * tom, 1.02 * tom, 1.02 * tom) });
    // as muretas dos dois lados acompanham os degraus (em cima delas, a pedra da beirada)
    for (const [xa, xb] of [[X0 - ESP, X0], [X1, X1 + ESP]] as const) {
      const topo = h + MURETA;
      muros.push({ g: quad([xa, topo, zb], [xb, topo, zb], [xb, topo, za], [xa, topo, za], [0, 0, 0.5, 0, 0.5, 0.5, 0, 0.5]), luz: luz4(1, 1, 1, 1) });
      muros.push({ g: quad([xa, hb - 0.4, za], [xb, hb - 0.4, za], [xb, topo, za], [xa, topo, za], [0, 0, 0.5, 0, 0.5, 1, 0, 1]), luz: luz4(0.7, 0.7, 0.86, 0.86) });
      for (const xx of [xa, xb]) muros.push({ g: quad([xx, hb - 0.4, za], [xx, hb - 0.4, zb], [xx, topo, zb], [xx, topo, za], [0, 0, FUNDO, 0, FUNDO, 1, 0, 1]), luz: luz4(0.66, 0.66, 0.78, 0.78) });
    }
  }
  const grupo = new THREE.Group();
  const mats = [m.degrau, m.espelho, m.parede];
  [degraus, espelhos, muros].forEach((partes, i) => {
    const malha = new THREE.Mesh(juntar(partes), mats[i]!);
    // por cima do chão listrado da rampa (que fica embaixo)
    malha.renderOrder = -4;
    grupo.add(malha);
  });
  return grupo;
}
