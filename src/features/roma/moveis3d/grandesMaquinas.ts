import { BRONZE, CREME, FERRO, MAD, MAD_CL, MAD_ESC, type Modelo, brilho, ci, ciDeitado, cx, nativo, pernas } from './pecas';
import * as THREE from 'three';
import { MODELOS_LOTE_2 } from './lote2';
import { MODELOS_LOTE_3 } from './lote3';
import { MODELOS_LOTE_4 } from './lote4';

/**
 * OS MÓVEIS DAS CASAS GRANDES DO BAIRRO DAS MÁQUINAS E DO CAMPO DE MARTE (10/12/2026, plantasGrandesMaquinas.ts):
 * o que faltava para o ofício de cada casa aparecer de verdade. Todos se montam do tamanho da pegada. Frente
 * para +z; as costas na parede (z = -0,5).
 */

/** Uma engrenagem em pé, de frente (o disco, os dentes em volta e o furo do eixo). */
function engrenagem(g: THREE.Object3D, x: number, y: number, z: number, r: number, dentes: number, cor: string, fundo = 0.06) {
  const d = ci(g, r, r, fundo, 0, -fundo / 2, 0, cor, 'metal', 16);
  d.rotation.x = Math.PI / 2;
  d.position.set(x, y, z);
  for (let k = 0; k < dentes; k++) {
    const a = (k / dentes) * Math.PI * 2;
    const t = cx(g, r * 0.28, r * 0.22, fundo, x + Math.cos(a) * r, y + Math.sin(a) * r - r * 0.11, z, cor, 'metal');
    t.rotation.z = a - Math.PI / 2;
  }
  const furo = ci(g, r * 0.2, r * 0.2, fundo + 0.02, 0, -(fundo + 0.02) / 2, 0, '#2a2420');
  furo.rotation.x = Math.PI / 2;
  furo.position.set(x, y, z + 0.005);
}

export const MODELOS_GRANDES_MAQUINAS: Record<string, Modelo> = {
  // o quadro dos números da Dédala: a tábua comprida na parede com uma fileira de ganchos, cada um com a sua
  // engrenagem e a plaquinha do número embaixo; o primeiro gancho (o do 1) fica vazio
  'quadro-engrenagens': nativo((g, s, { l }) => {
    const W = l - 0.1;
    const z = -0.44;
    cx(g, W, 1.1, 0.05, 0, 0.9, z, MAD_ESC, 'madeira');
    cx(g, W + 0.06, 0.06, 0.08, 0, 2.0, z + 0.01, MAD, 'madeira');
    const n = Math.max(3, Math.round(W * 3));
    for (let k = 0; k < n; k++) {
      const x = -W / 2 + 0.18 + (k * (W - 0.36)) / Math.max(1, n - 1);
      for (const [y, r] of [[1.62, 0.1 + s() * 0.05], [1.18, 0.08 + s() * 0.06]] as const) {
        cx(g, 0.02, 0.05, 0.06, x, y + 0.14, z + 0.04, FERRO, 'metal');
        if (k === 0 && y > 1.5) continue; // o gancho do 1: vazio
        engrenagem(g, x, y, z + 0.08, r, 8, s() < 0.5 ? BRONZE : '#a87a30', 0.04);
      }
      cx(g, 0.12, 0.05, 0.01, x, 1.0, z + 0.04, k === 0 ? '#e8d8b0' : CREME);
    }
  }),
  // o eixo da roda do canal no porão da Dédala: o eixo grosso deitado, duas engrenagens grandes que se
  // encaixam e a base de pedra com os mancais
  'eixo-engrenagens': nativo((g, _s, { l, f }) => {
    const W = l - 0.14;
    const D = f - 0.14;
    cx(g, W, 0.24, D, 0, 0, 0, '#8a847a', 'pedra');
    for (const sx of [-1, 1]) cx(g, 0.3, 0.7, 0.4, (sx * (W - 0.4)) / 2, 0.24, 0, '#6a645c', 'pedra');
    ciDeitado(g, 0.11, W, 0, 0.82, 0, MAD_ESC, 'madeira');
    engrenagem(g, -W / 6, 0.93, D / 4, Math.min(0.62, D / 2 - 0.05), 14, BRONZE, 0.1);
    engrenagem(g, W / 4, 0.75, -D / 4, Math.min(0.42, D / 2 - 0.1), 10, '#a87a30', 0.1);
    cx(g, 0.2, 0.2, 0.2, W / 2 - 0.2, 0.24, D / 2 - 0.2, '#3a3a3a', 'metal');
  }),
  // o fole grande da fundição: as duas tábuas em forma de gota com o couro sanfonado no meio, o bico de ferro
  // apontado para a fornalha e o cabo comprido de puxar
  'fole-grande': nativo((g, _s, { l, f }) => {
    const W = l - 0.16;
    const D = f - 0.2;
    pernas(g, W - 0.2, D - 0.1, 0.32, MAD_ESC, 0.08);
    cx(g, W - 0.3, 0.08, D, 0, 0.32, 0, MAD, 'madeira');
    for (let k = 0; k < 4; k++) cx(g, W - 0.4 - k * 0.06, 0.07, D - 0.08 - k * 0.04, -0.05, 0.4 + k * 0.07, 0, k % 2 ? '#6a4a2a' : '#8a5a34', 'pano');
    cx(g, W - 0.3, 0.07, D, 0, 0.68, 0, MAD_CL, 'madeira');
    cx(g, 0.34, 0.1, 0.1, W / 2 - 0.17, 0.46, 0, FERRO, 'metal');
    cx(g, 0.5, 0.05, 0.05, -W / 2 + 0.25, 0.8, 0, MAD_ESC, 'madeira');
  }),
  // o cenário pintado da casa dos atores: a moldura de madeira em pé com o pano pintado (um céu com colunas),
  // apoiada em dois pés largos
  'cenario-pintado': nativo((g, s, { l, f }) => {
    const W = l - 0.1;
    const D = Math.min(0.5, f - 0.1);
    for (const sx of [-1, 1]) cx(g, 0.1, 0.06, D, (sx * (W - 0.1)) / 2, 0, 0, MAD_ESC, 'madeira');
    cx(g, W, 1.9, 0.05, 0, 0.06, -D / 2 + 0.05, MAD, 'madeira');
    cx(g, W - 0.1, 0.9, 0.02, 0, 1.0, -D / 2 + 0.085, '#7aa0c8', 'pano');
    cx(g, W - 0.1, 0.9, 0.02, 0, 0.1, -D / 2 + 0.085, '#c8b080', 'pano');
    const n = Math.max(2, Math.round(W * 2));
    for (let k = 0; k < n; k++) cx(g, 0.1, 1.3, 0.02, -W / 2 + 0.25 + (k * (W - 0.5)) / Math.max(1, n - 1), 0.3, -D / 2 + 0.1, '#e8e0d0', 'pedra');
    cx(g, 0.3 + s() * 0.1, 0.18, 0.02, W / 4, 1.55, -D / 2 + 0.1, '#f0d060');
    for (const sx of [-1, 1]) {
      const esc = cx(g, 0.05, 0.9, 0.05, (sx * (W - 0.3)) / 2, 0.05, D / 2 - 0.1, MAD_ESC, 'madeira');
      esc.rotation.x = 0.45;
    }
  }),
  // o bastidor de costurar livros do encadernador: a mesa baixa com as duas colunas e a trave em cima, as
  // cordas esticadas de cima para baixo e os cadernos sendo costurados nelas
  'bastidor-livros': nativo((g, s, { l }) => {
    const W = l - 0.12;
    pernas(g, W - 0.04, 0.6, 0.62, MAD_ESC);
    cx(g, W, 0.07, 0.66, 0, 0.62, 0, MAD, 'madeira');
    for (const sx of [-1, 1]) ci(g, 0.05, 0.05, 0.7, (sx * (W - 0.24)) / 2, 0.69, -0.12, MAD_CL, 'madeira', 8);
    ciDeitado(g, 0.04, W - 0.1, 0, 1.36, -0.12, MAD_ESC, 'madeira');
    const n = Math.round(W * 4);
    for (let k = 0; k < n; k++) cx(g, 0.012, 0.66, 0.012, -W / 2 + 0.3 + (k * (W - 0.6)) / Math.max(1, n - 1), 0.7, -0.12, '#d8c8a0');
    for (let k = 0; k < 3; k++) cx(g, W - 0.6, 0.04, 0.32, 0, 0.69 + k * 0.045, 0.02, k % 2 ? CREME : '#e8dcc0', 'pano');
    cx(g, 0.28, 0.06, 0.2, W / 2 - 0.2, 0.69, 0.18, s() < 0.5 ? '#7a3a2a' : '#4a3a2a', 'madeira');
  }),
  // o palquinho de ensaio dos atores: o tablado baixo de tábuas, com a borda pintada e as duas lamparinas da
  // ribalta na frente
  'palco-ensaio': nativo((g, _s, { l, f }) => {
    const W = l - 0.1;
    const D = f - 0.1;
    cx(g, W, 0.34, D, 0, 0, 0, MAD, 'madeira');
    for (let k = 0; k < Math.round(W * 3); k++) cx(g, 0.02, 0.01, D - 0.04, -W / 2 + 0.33 + k * 0.33, 0.34, 0, MAD_ESC);
    cx(g, W, 0.12, 0.04, 0, 0.18, D / 2, '#9a3a3a', 'pano');
    for (const sx of [-1, 1]) {
      ci(g, 0.06, 0.08, 0.1, (sx * (W - 0.5)) / 2, 0.34, D / 2 - 0.12, '#b8683a', 'liso', 8);
      cx(g, 0.04, 0.08, 0.04, (sx * (W - 0.5)) / 2, 0.44, D / 2 - 0.12, '#f2c14e');
    }
  }),
  // 14/12/2026 (os bairros a 10): A EOLÍPILA da Eólia, a máquina de vapor de Alexandria: o fogareiro de tijolo
  // com o fogo aceso, o caldeirão de bronze em cima, os dois canos que sobem e seguram a bola, e a bola com os
  // dois bicos tortos (o vapor sai pelos bicos e a bola gira). O vapor que sobe é o enfeite 'vapor-forte'.
  eolipila: nativo((g, _s, { l, f }) => {
    const W = Math.min(l, f) - 0.16;
    cx(g, W, 0.42, W, 0, 0, 0, '#9a5a3a', 'pedra');
    cx(g, W * 0.5, 0.18, 0.04, 0, 0.08, W / 2, '#2a1a12');
    brilho(g, W * 0.4, 0.1, 0.03, 0, 0.1, W / 2 + 0.01, '#f08a30');
    brilho(g, W * 0.2, 0.06, 0.03, 0, 0.13, W / 2 + 0.02, '#f8d060');
    const r = W * 0.36;
    ci(g, r * 0.9, r, r * 0.9, 0, 0.42, 0, BRONZE, 'metal', 14);
    ci(g, r * 0.95, r * 0.95, 0.04, 0, 0.42 + r * 0.9, 0, '#a87a30', 'metal', 14);
    const topo = 0.42 + r * 0.9 + 0.62;
    for (const sx of [-1, 1]) {
      ci(g, 0.035, 0.035, 0.62, sx * r * 0.7, 0.42 + r * 0.9, 0, '#a87a30', 'metal', 6);
      cx(g, 0.06, 0.06, 0.06, sx * r * 0.62, topo - 0.03, 0, '#a87a30', 'metal');
    }
    const bola = new THREE.Mesh(new THREE.SphereGeometry(r * 0.52, 12, 8), new THREE.MeshBasicMaterial({ color: BRONZE }));
    bola.position.set(0, topo, 0);
    g.add(bola);
    for (const sx of [-1, 1]) {
      ciDeitado(g, 0.03, r * 0.5, sx * r * 0.62, topo, 0, '#a87a30', 'metal');
      cx(g, 0.05, 0.05, 0.16, sx * r * 0.85, topo - 0.025, sx * 0.07, '#a87a30', 'metal');
    }
    // a lenha do lado e o fole pequeno
    for (let k = 0; k < 3; k++) ciDeitado(g, 0.05, W * 0.4, -W / 2 + 0.1, 0.05 + k * 0.08, -W / 2 + 0.1 + (k % 2) * 0.1, MAD_ESC, 'madeira');
    cx(g, 0.18, 0.06, 0.12, W / 2 - 0.12, 0.42, W / 2 - 0.1, FERRO, 'metal');
  }),
  // os de pendurar (os mesmos desenhos de antes, finos, agora tratados como coisa da parede: deixam passar embaixo)
  'mascaras-na-parede': MODELOS_LOTE_3['mascaras-parede']!,
  'relogios-na-parede': MODELOS_LOTE_4['relogios-parede']!,
  'lista-na-parede': MODELOS_LOTE_2['lista-perdidos']!,
};
