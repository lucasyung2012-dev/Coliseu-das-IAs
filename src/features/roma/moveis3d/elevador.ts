import * as THREE from 'three';
import { tela, textura } from '../pixel3d';
import { FERRO, MAD, brilho, ci, cx, matsCaixa, nativo, type Modelo } from './pecas';

/**
 * O ELEVADOR (08/12/2026; refeito no mesmo dia, o Lucas: "isso é um relógio? isso não é um elevador, ele tá
 * no meio do nada"). Agora é o poço embutido na parede, do chão até o teto, com 2 quadradinhos de largura:
 * a moldura de pedra, as duas portas de bronze de correr (fechadas, com a fresta no meio), o painel de
 * chamar do lado (os botões de subir e descer) e, em cima da porta, a fileira de luzinhas dos andares e a
 * placa ELEVADOR. Lá em cima, a grade de ferro do poço com o cabo e a roldana. Frente para +z; as costas
 * na parede (z = -0,5).
 * O da Ínsula Rachada é o mesmo, com as portas meio abertas e emperradas, as luzes apagadas e a placa de
 * madeira pendurada: FORA DE SERVIÇO / PAUSA PARA O ALMOÇO.
 */

const BRONZE = '#c8963a';
const BRONZE_ESC = '#8a6224';
const BRONZE_CL = '#e8c060';
const PEDRA = '#b8ae9c';
const PEDRA_ESC = '#8a8070';
/** Até o teto das casas (a parede tem 4,6). */
const TETO = 4.6;
/** A altura da porta. */
const PORTA = 2.05;
/** A frente do poço (quanto ele sai da parede). */
const FRENTE = 0.28;

/** Um painel com desenho de canvas na frente (o resto da caixa na cor do material). */
function painel(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, cor: string, pinta: (p: CanvasRenderingContext2D, W: number, H: number) => void, px = 48) {
  const W = Math.round(w * px);
  const H = Math.round(h * px);
  const c = tela(W, H);
  const p = c.getContext('2d');
  if (p) {
    p.imageSmoothingEnabled = false;
    pinta(p, W, H);
  }
  const lado = matsCaixa(cor, 'metal');
  const frente = new THREE.MeshBasicMaterial({ map: textura(c) });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lado[0]!, lado[1]!, lado[2]!, lado[3]!, frente, lado[5]!]);
  m.position.set(x, y + h / 2, z);
  g.add(m);
  return m;
}

/** A fileira de luzinhas dos andares e a seta (acesa no andar em que o elevador está). */
function mostrador(quebrado: boolean) {
  return (p: CanvasRenderingContext2D, W: number, H: number) => {
    p.fillStyle = '#2a2018';
    p.fillRect(0, 0, W, H);
    p.fillStyle = BRONZE_CL;
    p.fillRect(0, 0, W, 2);
    p.fillRect(0, H - 2, W, 2);
    const n = 4;
    const passo = Math.floor((W - 16) / n);
    for (let k = 0; k < n; k++) {
      const x = 8 + k * passo + Math.floor(passo / 2) - 5;
      const aceso = !quebrado && k === 1;
      p.fillStyle = aceso ? '#ffd860' : '#4a3a28';
      p.fillRect(x, 5, 10, 10);
      p.fillStyle = aceso ? '#2a2018' : '#8a7458';
      // os números dos andares em pixel (0, 1, 2, 3)
      const digito = [
        ['111', '101', '101', '101', '111'],
        ['010', '110', '010', '010', '111'],
        ['111', '001', '111', '100', '111'],
        ['111', '001', '011', '001', '111'],
      ][k]!;
      digito.forEach((linha, j) => [...linha].forEach((b, i) => b === '1' && p.fillRect(x + 2 + i * 2, 6 + j * 2 - 1, 2, 1.6)));
    }
    // a setinha de subir no canto
    p.fillStyle = quebrado ? '#4a3a28' : '#7ad870';
    for (let j = 0; j < 4; j++) p.fillRect(W - 7 - j, 8 + j, 1 + j * 2, 1);
  };
}

/** A placa ELEVADOR (letra de pixel, gravada no bronze). */
function letreiro(p: CanvasRenderingContext2D, W: number, H: number) {
  p.fillStyle = BRONZE;
  p.fillRect(0, 0, W, H);
  p.fillStyle = BRONZE_ESC;
  p.fillRect(0, H - 2, W, 2);
  p.fillStyle = BRONZE_CL;
  p.fillRect(0, 0, W, 1);
  p.fillStyle = '#3a2410';
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  p.font = `bold ${Math.floor(H * 0.62)}px monospace`;
  p.fillText('ELEVADOR', W / 2, H / 2 + 1);
}

/** O painel de chamar: a plaquinha de bronze com o botão de subir e o de descer. */
function botoes(g: THREE.Object3D, x: number, z: number, quebrado: boolean) {
  cx(g, 0.16, 0.36, 0.03, x, 1.0, z, BRONZE, 'metal');
  cx(g, 0.12, 0.32, 0.01, x, 1.02, z + 0.02, BRONZE_ESC, 'metal');
  for (const [y, cor] of [[1.22, '#7ad870'], [1.08, '#e8b040']] as const) {
    const b = ci(g, 0.04, 0.04, 0.03, x, 0, 0, '#f0e0b0', 'metal', 10);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, y, z + 0.035);
    if (!quebrado) brilho(g, 0.03, 0.03, 0.01, x, y - 0.015, z + 0.055, cor);
  }
}

/** A placa de madeira pendurada nas portas emperradas. */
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
  const tabua = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.03), [madeira[0]!, madeira[1]!, madeira[2]!, madeira[3]!, frente, madeira[5]!]);
  tabua.position.set(0, 1.2, z);
  tabua.rotation.z = 0.06; // torta, pendurada às pressas
  g.add(tabua);
  // a corda: dos pregos na moldura até as pontas da placa
  for (const s of [-1, 1]) {
    const corda = cx(g, 0.02, 0.56, 0.02, 0, 0, z, '#d8c090', 'palha');
    corda.position.set(s * 0.4, 1.34 + s * 0.02, z);
    corda.rotation.z = s * 0.5;
    ci(g, 0.025, 0.025, 0.03, s * 0.46, 1.84, z - 0.01, FERRO, 'metal', 6);
  }
}

function elevador(quebrado: boolean): Modelo {
  return nativo((g, _s, { l }) => {
    const W = l; // 2 quadradinhos
    const tras = -0.5;
    const z = FRENTE; // a frente do poço
    // o poço: a caixa embutida na parede, do chão ao teto (o fundo escuro aparece pela fresta da porta)
    cx(g, W - 0.04, TETO, z - tras - 0.04, 0, 0, (tras + z) / 2 - 0.02, '#2a221c', 'pedra');
    // a moldura de pedra: os dois pilares, a verga em cima da porta e a cornija no teto
    for (const sx of [-1, 1]) {
      cx(g, 0.26, TETO, z - tras, sx * (W / 2 - 0.13), 0, (tras + z) / 2, PEDRA, 'pedra');
      cx(g, 0.3, 0.12, z - tras + 0.04, sx * (W / 2 - 0.13), 0, (tras + z) / 2 + 0.02, PEDRA_ESC, 'pedra'); // a base
      cx(g, 0.04, PORTA + 0.1, 0.04, sx * (W / 2 - 0.28), 0, z + 0.01, BRONZE_ESC, 'metal'); // o batente
    }
    cx(g, W, 0.24, z - tras + 0.06, 0, PORTA + 0.1, (tras + z) / 2 + 0.03, PEDRA, 'pedra');
    cx(g, W + 0.06, 0.1, z - tras + 0.1, 0, TETO - 0.1, (tras + z) / 2 + 0.05, PEDRA_ESC, 'pedra');
    // em cima da porta: a fileira de luzinhas dos andares e, acima, a placa ELEVADOR
    painel(g, 0.9, 0.2, 0.04, 0, PORTA + 0.12, z + 0.05, '#2a2018', mostrador(quebrado), 64);
    painel(g, 1.0, 0.2, 0.04, 0, PORTA + 0.42, z + 0.04, BRONZE, letreiro, 80);
    // lá em cima: a grade de ferro do poço (dá para ver o cabo e a roldana do lado de dentro)
    const y0 = PORTA + 0.7;
    const alto = TETO - 0.2 - y0;
    cx(g, W - 0.52, alto, 0.02, 0, y0, z - 0.06, '#1a1612');
    for (let k = 0; k <= 8; k++) cx(g, 0.03, alto, 0.03, -(W - 0.56) / 2 + k * ((W - 0.56) / 8), y0, z - 0.03, FERRO, 'metal');
    for (const y of [y0, y0 + alto / 2, y0 + alto - 0.04]) cx(g, W - 0.52, 0.05, 0.04, 0, y, z - 0.02, FERRO, 'metal');
    cx(g, 0.03, alto, 0.03, 0.12, y0, z - 0.1, '#6a6a6a', 'metal'); // o cabo
    const roda = ci(g, 0.16, 0.16, 0.05, 0.12 - 0.16, 0, 0, '#5a5a62', 'metal', 14);
    roda.rotation.x = Math.PI / 2;
    roda.position.set(0.12 - 0.16, y0 + alto - 0.3, z - 0.12);
    // as duas portas de bronze de correr, com os quadros em relevo e a fresta no meio
    const abre = quebrado ? 0.12 : 0;
    const larg = (W - 0.56) / 2;
    for (const sx of [-1, 1]) {
      const meio = sx * (larg / 2 + abre / 2);
      cx(g, larg - abre / 2, PORTA, 0.06, meio, 0, z - 0.03, BRONZE, 'metal');
      for (const [y, h] of [[0.18, 0.8], [1.12, 0.78]] as const) {
        cx(g, larg - 0.18 - abre / 2, h, 0.02, meio, y, z + 0.01, BRONZE_ESC, 'metal');
        cx(g, larg - 0.26 - abre / 2, h - 0.08, 0.02, meio, y + 0.04, z + 0.02, BRONZE_CL, 'metal');
      }
      cx(g, 0.03, 0.3, 0.04, sx * (abre / 2 + 0.06), 0.9, z + 0.02, BRONZE_ESC, 'metal'); // o puxador
    }
    cx(g, W - 0.5, 0.04, 0.12, 0, 0, z, '#5a5a62', 'metal'); // o trilho no chão
    // o painel de chamar, no pilar da direita
    botoes(g, W / 2 - 0.13, z + 0.01, quebrado);
    if (quebrado) {
      placa(g, z + 0.07);
      // uma teia de aranha no canto de cima da porta, de tanto tempo parado
      cx(g, 0.22, 0.22, 0.005, -larg + 0.1, PORTA - 0.2, z + 0.04, '#d8d8d0').rotation.z = 0.78;
    }
  });
}

export const MODELOS_ELEVADOR: Record<string, Modelo> = {
  elevador: elevador(false),
  'elevador-quebrado': elevador(true),
};
