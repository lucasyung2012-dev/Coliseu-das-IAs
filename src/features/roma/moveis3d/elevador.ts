import * as THREE from 'three';
import { tela, textura } from '../pixel3d';
import { BRONZE, FERRO, MAD, MAD_ESC, brilho, ci, cx, matsCaixa, type Modelo } from './pecas';

/**
 * O ELEVADOR DE VERDADE (08/12/2026, aprovado pelo Lucas): uma gaiola de bronze com piso de madeira, a grade
 * da frente sanfonada (aberta, encolhida nos lados), as engrenagens e a roldana lá em cima com a corrente
 * descendo, e em cima da porta o mostrador dos andares com o ponteiro. Frente para +z.
 * O da Ínsula Rachada é o mesmo, com a placa de madeira pendurada numa corda na frente da porta:
 * FORA DE SERVIÇO / PAUSA PARA O ALMOÇO.
 */

const BRONZE_ESC = '#9a6a24';
const BRONZE_CL = '#f0c860';
const ALTO = 1.95;

/** Uma engrenagem em pé, de frente para a câmera (no plano x-y): o disco, os dentes e o eixo. */
function engrenagem(g: THREE.Object3D, r: number, x: number, y: number, z: number, cor: string, dentes = 10) {
  const e = new THREE.Group();
  const disco = ci(e, r, r, 0.05, 0, -0.025, 0, cor, 'metal', 16);
  disco.rotation.x = Math.PI / 2;
  for (let k = 0; k < dentes; k++) {
    const a = (k / dentes) * Math.PI * 2;
    const d = cx(e, 0.05, r * 0.32, 0.05, 0, 0, 0, cor, 'metal');
    d.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.025);
    d.rotation.z = a - Math.PI / 2;
  }
  // os raios e o eixo (mais escuros)
  for (const a of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
    const raio = cx(e, r * 1.6, 0.03, 0.03, 0, -0.015, 0.03, BRONZE_ESC, 'metal');
    raio.rotation.z = a;
  }
  const eixo = ci(e, 0.04, 0.04, 0.09, 0, -0.045, 0, FERRO, 'metal', 8);
  eixo.rotation.x = Math.PI / 2;
  e.position.set(x, y, z);
  g.add(e);
  return e;
}

/** A placa de madeira com o letreiro (pintado num canvas, letra de pixel). */
function placa(g: THREE.Object3D, z: number) {
  const c = tela(96, 40);
  const p = c.getContext('2d');
  if (p) {
    p.fillStyle = '#e0c08a';
    p.fillRect(0, 0, 96, 40);
    p.fillStyle = '#a07a48';
    for (let y = 9; y < 40; y += 10) p.fillRect(0, y, 96, 1);
    p.fillStyle = '#5a3a1e';
    p.fillRect(0, 0, 96, 2);
    p.fillRect(0, 38, 96, 2);
    p.fillStyle = '#8a1a14';
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.font = 'bold 13px monospace';
    p.fillText('FORA DE', 48, 9);
    p.fillText('SERVIÇO', 48, 21);
    p.fillStyle = '#3a2414';
    p.font = 'bold 8px monospace';
    p.fillText('PAUSA PARA O ALMOÇO', 48, 32);
  }
  const frente = new THREE.MeshBasicMaterial({ map: textura(c) });
  const madeira = matsCaixa(MAD, 'madeira');
  const tabua = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.38, 0.03), [madeira[0]!, madeira[1]!, madeira[2]!, madeira[3]!, frente, madeira[5]!]);
  tabua.position.set(0, 0.98, z);
  tabua.rotation.z = 0.06; // torta, pendurada às pressas
  g.add(tabua);
  // a corda: dos dois pregos na moldura da porta até as pontas da placa
  for (const s of [-1, 1]) {
    const corda = cx(g, 0.02, 0.5, 0.02, 0, 0, z, '#d8c090', 'palha');
    corda.position.set(s * 0.36, 1.12 + s * 0.02, z);
    corda.rotation.z = s * 0.45;
    ci(g, 0.025, 0.025, 0.03, s * 0.4, 1.56, z - 0.01, FERRO, 'metal', 6);
  }
}

function elevador(quebrado: boolean): Modelo {
  return (g) => {
    const z0 = -0.44;
    const z1 = 0.4;
    // o poço: uma moldura de pedra escura atrás (a parede do poço) e o piso de tábuas da cabine
    cx(g, 0.96, ALTO + 0.2, 0.06, 0, 0, z0 - 0.02, '#3a2e26', 'pedra');
    cx(g, 0.9, 0.08, 0.86, 0, 0, -0.02, MAD_ESC, 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.84, 0.01, 0.02, 0, 0.08, z0 + 0.12 + k * 0.2, '#3a2414');
    // os quatro postes de bronze
    for (const [sx, sz] of [[-1, z0], [1, z0], [-1, z1], [1, z1]] as const) cx(g, 0.07, ALTO, 0.07, sx * 0.43, 0, sz, BRONZE, 'metal');
    // as grades dos lados e do fundo (barras finas, com duas travessas)
    for (const sx of [-1, 1]) {
      for (let k = 1; k < 7; k++) cx(g, 0.025, ALTO - 0.1, 0.025, sx * 0.43, 0.05, z0 + k * ((z1 - z0) / 7), BRONZE_ESC, 'metal');
      for (const y of [0.55, 1.25]) cx(g, 0.03, 0.04, z1 - z0, sx * 0.43, y, (z0 + z1) / 2, BRONZE, 'metal');
    }
    for (let k = 1; k < 9; k++) cx(g, 0.025, ALTO - 0.1, 0.025, -0.43 + k * 0.095, 0.05, z0 + 0.02, BRONZE_ESC, 'metal');
    for (const y of [0.55, 1.25]) cx(g, 0.86, 0.04, 0.03, 0, y, z0 + 0.02, BRONZE, 'metal');
    // dentro: o corrimão e a lamparina do teto
    cx(g, 0.7, 0.04, 0.04, 0, 0.9, z0 + 0.08, BRONZE_CL, 'metal');
    ci(g, 0.06, 0.04, 0.08, 0, ALTO - 0.2, -0.02, BRONZE, 'metal', 8);
    brilho(g, 0.07, 0.05, 0.07, 0, ALTO - 0.25, -0.02, '#ffd870');
    // a grade da frente sanfonada, encolhida nos dois lados (a porta aberta)
    for (const sx of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const b = cx(g, 0.03, ALTO - 0.12, 0.025, sx * (0.38 - k * 0.045), 0.06, z1 + 0.02, k % 2 ? BRONZE_ESC : BRONZE_CL, 'metal');
        b.rotation.z = sx * (k % 2 ? 0.03 : -0.03);
      }
    cx(g, 0.86, 0.05, 0.05, 0, 0.02, z1 + 0.02, BRONZE_ESC, 'metal'); // o trilho de baixo
    // a moldura de cima da porta e o mostrador dos andares (meia-lua com o ponteiro)
    cx(g, 0.96, 0.12, 0.92, 0, ALTO, -0.02, BRONZE, 'metal');
    cx(g, 0.86, 0.06, 0.82, 0, ALTO + 0.12, -0.02, BRONZE_ESC, 'metal');
    const mostrador = ci(g, 0.17, 0.17, 0.03, 0, 0, 0, '#f0e4c4', 'liso', 16);
    mostrador.rotation.x = Math.PI / 2;
    mostrador.position.set(0, ALTO - 0.12, z1 + 0.07);
    const aro = ci(g, 0.19, 0.19, 0.025, 0, 0, 0, BRONZE_CL, 'metal', 16);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(0, ALTO - 0.12, z1 + 0.05);
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (0.15 + (k * 0.7) / 4);
      cx(g, 0.03, 0.03, 0.01, Math.cos(a) * 0.13, ALTO - 0.13 + Math.sin(a) * 0.13 - 0.06, z1 + 0.09, k === 0 ? '#a83a2a' : '#3a2414');
    }
    const ponteiro = cx(g, 0.02, 0.13, 0.012, 0, 0, z1 + 0.1, '#1a1410');
    ponteiro.position.set(0, ALTO - 0.12, z1 + 0.1);
    ponteiro.rotation.z = quebrado ? -1.2 : 0.9;
    ci(g, 0.025, 0.025, 0.02, 0, ALTO - 0.12, z1 + 0.1, BRONZE_CL, 'metal', 6).rotation.x = Math.PI / 2;
    // lá em cima: a roldana grande, duas engrenagens e a corrente descendo até o teto da cabine
    const topo = ALTO + 0.18;
    cx(g, 0.06, 0.5, 0.06, -0.4, topo - 0.02, -0.1, FERRO, 'metal');
    cx(g, 0.06, 0.5, 0.06, 0.4, topo - 0.02, -0.1, FERRO, 'metal');
    cx(g, 0.86, 0.05, 0.06, 0, topo + 0.38, -0.1, FERRO, 'metal');
    engrenagem(g, 0.17, -0.12, topo + 0.2, -0.04, BRONZE, 12);
    engrenagem(g, 0.1, 0.17, topo + 0.12, -0.04, BRONZE_CL, 8);
    engrenagem(g, 0.07, 0.24, topo + 0.3, -0.06, BRONZE_ESC, 7);
    for (let k = 0; k < 4; k++) cx(g, 0.03, 0.05, 0.03, -0.12, topo + 0.02 + k * 0.045, 0.02, k % 2 ? '#2a2a30' : FERRO, 'metal');
    // a manivela do lado (o ascensorista girava) e o sino de chegada
    cx(g, 0.04, 0.3, 0.04, 0.47, 0.8, z1 - 0.1, FERRO, 'metal');
    ci(g, 0.035, 0.035, 0.12, 0.5, 1.08, z1 - 0.1, MAD, 'madeira', 6).rotation.z = Math.PI / 2;
    ci(g, 0.03, 0.07, 0.08, -0.36, ALTO - 0.1, z1 - 0.02, BRONZE_CL, 'metal', 10);
    if (quebrado) {
      placa(g, z1 + 0.1);
      // e uma teia de aranha num canto, de tanto tempo parado
      cx(g, 0.18, 0.18, 0.005, 0.34, ALTO - 0.26, z0 + 0.06, '#d8d8d0').rotation.z = 0.78;
    }
  };
}

export const MODELOS_ELEVADOR: Record<string, Modelo> = {
  elevador: elevador(false),
  'elevador-quebrado': elevador(true),
};
