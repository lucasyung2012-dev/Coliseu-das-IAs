import * as THREE from 'three';
import type { LadoDaEscada, SalaRoma } from '@/game/roma/romaNova';
import { ALTO_DA_CASA, ALTO_DA_ESCADA, FUNDO_DA_ESCADA } from '@/game/roma/romaNova';
import { MAD, MAD_ESC, ci, cx, matsCaixa, tom, type Tex } from './pecas';

/**
 * A ESCADA DE DENTRO DAS CASAS, DETALHADA (08/12/2026, aprovado pelo Lucas: "começa pelo elevador e a
 * escada"). Antes era um bloquinho de degraus num quadradinho; agora:
 * - SUBINDO: doze degraus de verdade (o pé avança um pouco no quadradinho da frente), com as duas vigas do
 *   lado (as longarinas), o corrimão com os balaústres, os pilares do começo e do fim, o patamar lá em cima e,
 *   em cima do patamar, a abertura do teto (as vigas em volta e o escuro do andar de cima);
 * - DESCENDO (o último andar, ou o térreo da adega): o buraco no chão com o parapeito em volta e os degraus
 *   descendo para o escuro (o chão da sala fica vazado ali: interiores3d.ts).
 * De madeira ou de pedra, conforme a casa: a escada de pedra é maciça, com a mureta e o corrimão de pedra.
 * O modelo nasce no meio do quadradinho da escada, com a frente (o pé) para +z, o sul.
 */

export type MaterialDaEscada = 'madeira' | 'pedra' | 'marmore' | 'remendada' | 'flores';

/** De que é a escada: o tipo do móvel manda (a de pedra, a das flores, a remendada); a comum segue a parede. */
export function materialDaEscada(tipo: string, parede: SalaRoma['paredeEstilo']): MaterialDaEscada {
  if (tipo === 'escada-pedra') return 'pedra';
  if (tipo === 'escada-flores') return 'flores';
  if (tipo === 'escada-remendada') return 'remendada';
  if (parede === 'marmore') return 'marmore';
  if (parede === 'pedra' || parede === 'tijolo') return 'pedra';
  return 'madeira';
}

/** O número de degraus da subida e da descida (o gladiador pisa em cada um: passoNaEscada). */
export const DEGRAUS_SUBINDO = 12;
export const DEGRAUS_DESCENDO = 8;
/** Onde começa o primeiro degrau (avança no quadradinho do pé) e onde começa o patamar. */
const Z_PE = 0.75;
const Z_PATAMAR = -0.25;
const LARG = 0.84;

/** Uma caixa com o meio no (x, y, z) (para girar em volta do meio, como as vigas inclinadas). */
function barra(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, cor: string, t: Tex) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matsCaixa(cor, t));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
const clarear = (cor: string, k: number) => `#${tom(cor, k).getHexString()}`;

function cores(mat: MaterialDaEscada) {
  if (mat === 'pedra' || mat === 'flores') return { degrau: mat === 'flores' ? '#a8a090' : '#9a9282', viga: '#8a8272', corrimao: '#b8b0a0', t: 'pedra' as Tex, macica: true };
  if (mat === 'marmore') return { degrau: '#e4ddd0', viga: '#c8c0b0', corrimao: '#f0eae0', t: 'pedra' as Tex, macica: true };
  if (mat === 'remendada') return { degrau: '#7a6a4a', viga: '#5a4a32', corrimao: '#6a5a3a', t: 'madeira' as Tex, macica: false };
  return { degrau: MAD, viga: MAD_ESC, corrimao: '#6a4424', t: 'madeira' as Tex, macica: false };
}

/** A subida: degraus, longarinas, corrimão com balaústres, patamar e a abertura do teto. */
function subida(g: THREE.Group, mat: MaterialDaEscada) {
  const c = cores(mat);
  const n = DEGRAUS_SUBINDO;
  const dh = ALTO_DA_ESCADA / n;
  const dz = (Z_PE - Z_PATAMAR) / n;
  const remendo = ['#9a7a4a', '#6a5a3a', '#b08a5a'];
  for (let k = 0; k < n; k++) {
    const zFrente = Z_PE - dz * k;
    const zm = zFrente - dz / 2;
    const yTopo = dh * (k + 1);
    const cor = mat === 'remendada' && k % 3 === 1 ? remendo[k % remendo.length]! : k % 2 ? c.degrau : clarear(c.degrau, 0.92);
    if (c.macica) {
      // a pedra: o degrau maciço até o chão, com a quina mais clara
      cx(g, LARG, yTopo, dz, 0, 0, zm, cor, c.t);
      cx(g, LARG + 0.02, 0.025, dz + 0.012, 0, yTopo - 0.012, zm + 0.004, clarear(c.degrau, 1.2), c.t);
    } else {
      // a madeira: o piso (com o nariz para fora) e o espelho de pé
      cx(g, LARG, 0.045, dz + 0.03, 0, yTopo - 0.045, zm + 0.01, cor, c.t);
      cx(g, LARG - 0.04, dh - 0.045, 0.02, 0, yTopo - dh, zFrente - 0.012, clarear(c.degrau, 0.7), c.t);
      // os pregos do piso
      for (const sx of [-1, 1]) cx(g, 0.02, 0.006, 0.02, sx * (LARG / 2 - 0.06), yTopo, zm, '#3a3a40');
    }
  }
  // o patamar lá em cima, encostado na parede
  const fundo = -0.5;
  const prof = Z_PATAMAR - fundo;
  if (c.macica) cx(g, LARG, ALTO_DA_ESCADA, prof, 0, 0, (Z_PATAMAR + fundo) / 2, clarear(c.degrau, 0.85), c.t);
  else {
    cx(g, LARG, 0.08, prof, 0, ALTO_DA_ESCADA - 0.08, (Z_PATAMAR + fundo) / 2, clarear(c.degrau, 0.95), c.t);
    // os dois pés do patamar e a mão-francesa
    for (const sx of [-1, 1]) {
      cx(g, 0.08, ALTO_DA_ESCADA - 0.08, 0.08, sx * (LARG / 2 - 0.04), 0, Z_PATAMAR + 0.04, c.viga, c.t);
      cx(g, 0.08, ALTO_DA_ESCADA - 0.08, 0.08, sx * (LARG / 2 - 0.04), 0, fundo + 0.05, c.viga, c.t);
    }
    cx(g, LARG, 0.06, 0.06, 0, ALTO_DA_ESCADA * 0.5, Z_PATAMAR + 0.04, c.viga, c.t);
  }
  // as longarinas: as vigas inclinadas dos dois lados
  const comp = Math.hypot(Z_PE - Z_PATAMAR, ALTO_DA_ESCADA);
  const ang = Math.atan2(ALTO_DA_ESCADA, Z_PE - Z_PATAMAR);
  const zMeio = (Z_PE + Z_PATAMAR) / 2;
  for (const sx of [-1, 1]) {
    const v = barra(g, c.macica ? 0.1 : 0.06, c.macica ? 0.34 : 0.24, comp + 0.1, sx * (LARG / 2 + (c.macica ? 0.05 : 0.03)), ALTO_DA_ESCADA / 2 - 0.06, zMeio, c.viga, c.t);
    v.rotation.x = ang;
    // o corrimão: paralelo à longarina, 0,85 acima dos degraus
    const r = barra(g, c.macica ? 0.1 : 0.06, c.macica ? 0.07 : 0.05, comp + 0.1, sx * (LARG / 2 + 0.04), ALTO_DA_ESCADA / 2 + 0.85, zMeio, c.corrimao, c.t);
    r.rotation.x = ang;
    // os balaústres: um em cada dois degraus
    for (let k = 0; k < n; k += 2) {
      const yTopo = dh * (k + 1);
      const zm = Z_PE - dz * (k + 0.5);
      if (c.macica) {
        ci(g, 0.03, 0.04, 0.85, sx * (LARG / 2 + 0.04), yTopo, zm, c.corrimao, c.t, 6);
        cx(g, 0.07, 0.05, 0.07, sx * (LARG / 2 + 0.04), yTopo + 0.38, zm, clarear(c.corrimao, 0.9), c.t);
      } else cx(g, 0.03, 0.85, 0.03, sx * (LARG / 2 + 0.04), yTopo, zm, c.corrimao, c.t);
    }
    // o pilar do começo (com a bola em cima) e o do patamar
    cx(g, 0.1, 1.05, 0.1, sx * (LARG / 2 + 0.04), 0, Z_PE - 0.04, c.viga, c.t);
    ci(g, 0.06, 0.06, 0.1, sx * (LARG / 2 + 0.04), 1.05, Z_PE - 0.04, c.corrimao, c.t, 8);
    cx(g, 0.1, 0.95, 0.1, sx * (LARG / 2 + 0.04), ALTO_DA_ESCADA, Z_PATAMAR, c.viga, c.t);
    // o corrimão do patamar, até a parede
    cx(g, 0.06, 0.05, prof, sx * (LARG / 2 + 0.04), ALTO_DA_ESCADA + 0.9, (Z_PATAMAR + fundo) / 2, c.corrimao, c.t);
  }
  if (mat === 'flores') {
    // as flores nos degraus e os vasinhos no pé
    const flor = ['#e86a8a', '#f0d040', '#e8e8f0', '#a85ac8'];
    for (let k = 1; k < n; k += 3) {
      const sx = k % 2 ? -1 : 1;
      ci(g, 0.06, 0.05, 0.1, sx * (LARG / 2 - 0.1), dh * (k + 1), Z_PE - dz * (k + 0.5), '#b8683a', 'liso', 8);
      cx(g, 0.1, 0.08, 0.08, sx * (LARG / 2 - 0.1), dh * (k + 1) + 0.1, Z_PE - dz * (k + 0.5), flor[k % 4]!, 'pano');
    }
  }
  // A ABERTURA DO TETO: em cima do patamar, as vigas do piso de cima em volta do buraco e o escuro lá dentro
  // (20/12: o teto é o alto da parede da casa, que baixou)
  const yTeto = Math.max(ALTO_DA_ESCADA + 0.4, ALTO_DA_CASA - 0.1);
  cx(g, LARG + 0.3, yTeto - ALTO_DA_ESCADA, 0.06, 0, ALTO_DA_ESCADA, fundo + 0.02, '#0c0806'); // o escuro do vão (na parede)
  for (const sx of [-1, 1]) {
    cx(g, 0.14, 0.16, 1.0, sx * (LARG / 2 + 0.12), yTeto, -0.05, '#4a3020', 'madeira'); // as vigas dos lados
    cx(g, 0.3, 0.06, 1.0, sx * (LARG / 2 + 0.34), yTeto + 0.1, -0.05, '#7a5430', 'madeira'); // o pedaço de assoalho
  }
  cx(g, LARG + 0.38, 0.16, 0.14, 0, yTeto, 0.42, '#4a3020', 'madeira'); // a viga da frente (o batente do buraco)
  cx(g, LARG + 0.38, 0.04, 0.16, 0, yTeto + 0.16, 0.42, '#8a6038', 'madeira');
}

/** A descida: o buraco no chão, o parapeito em volta e os degraus sumindo no escuro. */
function descida(g: THREE.Group, mat: MaterialDaEscada) {
  const c = cores(mat);
  const n = DEGRAUS_DESCENDO;
  const fundo = -FUNDO_DA_ESCADA - 0.3;
  const z0 = 0.46;
  // os primeiros degraus são rasos (é o que se vê de cima, pela boca do buraco); os do fundo, íngremes
  const rasos = 5;
  const degraus: { zFrente: number; dz: number; yTopo: number; dh: number }[] = [];
  let z = z0;
  let y = 0;
  for (let k = 0; k < n; k++) {
    const dz = k < rasos ? 0.15 : (z + 0.42) / (n - k);
    const dh = k < rasos ? 0.12 : (FUNDO_DA_ESCADA + y) / (n - k);
    degraus.push({ zFrente: z, dz, yTopo: y - dh, dh });
    z -= dz;
    y -= dh;
  }
  // as paredes do poço (dos lados e do fundo) e o chão lá embaixo: escuro
  for (const sx of [-1, 1]) cx(g, 0.04, -fundo, 1.0, sx * 0.47, fundo, 0, '#4a3a2a', 'pedra');
  cx(g, 0.98, -fundo, 0.04, 0, fundo, -0.48, '#3a2c20', 'pedra');
  cx(g, 0.98, 0.02, 1.0, 0, fundo, 0, '#050403');
  // o escuro lá embaixo, na parede do fundo: a boca do andar de baixo
  cx(g, LARG - 0.1, 0.9, 0.02, 0, -FUNDO_DA_ESCADA + 0.1, -0.455, '#0c0806');
  // os degraus, cada um mais escuro (a luz da sala não chega lá embaixo)
  degraus.forEach((d, k) => {
    const zm = d.zFrente - d.dz / 2;
    const escuro = Math.max(0.2, 1.05 - k * 0.12);
    const cor = clarear(c.degrau, escuro);
    if (c.macica) {
      cx(g, LARG, d.yTopo - fundo, d.dz, 0, fundo, zm, cor, c.t);
      cx(g, LARG + 0.01, 0.02, d.dz + 0.01, 0, d.yTopo - 0.01, zm, clarear(c.degrau, escuro * 1.2), c.t);
    } else {
      cx(g, LARG, 0.045, d.dz + 0.02, 0, d.yTopo - 0.045, zm, cor, c.t);
      cx(g, LARG - 0.04, d.dh, 0.02, 0, d.yTopo, d.zFrente - 0.01, clarear(c.degrau, escuro * 0.75), c.t);
      // as longarinas do lado, descendo junto
      for (const sx of [-1, 1]) cx(g, 0.05, 0.16, d.dz + 0.01, sx * (LARG / 2 + 0.02), d.yTopo - 0.12, zm, clarear(c.viga, escuro), c.t);
    }
  });
  // a borda do buraco (o batente no chão, um pouquinho alto)
  for (const sx of [-1, 1]) cx(g, 0.06, 0.04, 1.0, sx * 0.47, 0, 0, clarear(c.viga, 1.1), c.t);
  cx(g, 1.0, 0.04, 0.06, 0, 0, -0.47, clarear(c.viga, 1.1), c.t);
  cx(g, 1.0, 0.03, 0.05, 0, 0, 0.475, clarear(c.degrau, 1.15), c.t);
  // o parapeito: nos dois lados e no fundo (o lado do pé fica aberto)
  const alto = 0.92;
  for (const sx of [-1, 1]) {
    cx(g, 0.07, 0.06, 1.0, sx * 0.47, alto, 0, c.corrimao, c.t);
    for (let k = 0; k < 6; k++) {
      const z = 0.44 - k * 0.18;
      if (c.macica) ci(g, 0.03, 0.04, alto, sx * 0.47, 0, z, c.corrimao, c.t, 6);
      else cx(g, 0.03, alto, 0.03, sx * 0.47, 0, z, c.corrimao, c.t);
    }
    cx(g, 0.1, alto + 0.12, 0.1, sx * 0.47, 0, 0.45, c.viga, c.t); // o pilar do começo
    ci(g, 0.06, 0.06, 0.1, sx * 0.47, alto + 0.12, 0.45, c.corrimao, c.t, 8);
    cx(g, 0.1, alto + 0.06, 0.1, sx * 0.47, 0, -0.45, c.viga, c.t);
  }
  cx(g, 1.0, 0.06, 0.07, 0, alto, -0.47, c.corrimao, c.t);
  for (let k = 1; k < 5; k++) cx(g, 0.03, alto, 0.03, -0.47 + k * 0.188, 0, -0.47, c.corrimao, c.t);
}

/** A escada da casa com planta, inteira, para o quadradinho (x, y) da sala. */
export function escadaDaCasa(tipo: string, lado: LadoDaEscada, parede: SalaRoma['paredeEstilo'], x: number, y: number): THREE.Group {
  const g = new THREE.Group();
  const mat = materialDaEscada(tipo, parede);
  if (lado === 'desce') descida(g, mat);
  else subida(g, mat);
  g.position.set(x + 0.5, 0, y + 0.5);
  g.userData.escada = lado;
  return g;
}

/** O pedaço do chão que fica vazado em cima da escada que desce (em quadradinhos, a partir do canto da escada). */
export const BURACO_DA_DESCIDA = { x0: 0.05, z0: 0.04, x1: 0.95, z1: 0.96 };
