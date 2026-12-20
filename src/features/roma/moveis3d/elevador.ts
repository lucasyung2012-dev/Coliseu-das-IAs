import * as THREE from 'three';
import { ALTO_DO_PREDIO } from '@/game/roma/romaNova';
import { tela, textura } from '../pixel3d';
import { ponteiroGuardado } from '../ponteiroElevador';
import { FERRO, MAD, MAD_ESC, ci, cx, matsCaixa, nativo, type Modelo } from './pecas';

/**
 * O ELEVADOR (08/12/2026; refeito no mesmo dia, o Lucas: "isso é um relógio? isso não é um elevador, ele tá
 * no meio do nada"; e de novo, mais detalhado, quando o Lucas aprovou "começa pelo elevador e a escada").
 * O poço embutido na parede, do chão até o teto, com 2 quadradinhos de largura:
 * - a moldura de pedra (os dois pilares largos, que escondem os bolsos das portas, e a verga);
 * - as duas portas de bronze de correr, com os quadros em relevo e os rebites, que ABREM de verdade quando o
 *   gladiador chega na frente (ou desce do elevador) e fecham quando ele vai embora;
 * - atrás delas, a cabine: o piso de tábuas, as paredes de madeira, o corrimão de bronze e a lamparina;
 * - em cima da porta, o mostrador de meia-lua com o ponteiro que anda até o andar e a placa ELEVADOR;
 * - lá no alto, a grade de ferro, e por trás dela os cabos, a roldana e o contrapeso;
 * - no pilar da direita, os botões de chamar (subir e descer), que acendem; no da esquerda, a plaquinha de
 *   latão (RASCUNHO).
 * Frente para +z; as costas na parede (z = -0,5).
 * O da Ínsula Rachada é o mesmo, com as portas meio abertas e emperradas, as luzes apagadas, o ponteiro
 * torto e a placa de madeira pendurada: FORA DE SERVIÇO / PAUSA PARA O ALMOÇO.
 */

const BRONZE = '#c8963a';
const BRONZE_ESC = '#8a6224';
const BRONZE_CL = '#e8c060';
const LATAO = '#e0b850';
const PEDRA = '#b8ae9c';
const PEDRA_ESC = '#8a8070';
/** Até o alto da parede das casas. */
const TETO = ALTO_DO_PREDIO;
/** A altura da porta. */
const PORTA = 2.05;
/** A frente do poço (quanto ele sai da parede). */
const FRENTE = 0.28;
/** A largura do vão da porta (os pilares de cada lado escondem as portas abertas). */
const VAO = 0.96;
/** Os andares do mostrador (as ínsulas têm térreo e mais dois). */
const ANDARES_DO_MOSTRADOR = 3;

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
  const frente = new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [lado[0]!, lado[1]!, lado[2]!, lado[3]!, frente, lado[5]!]);
  m.position.set(x, y + h / 2, z);
  g.add(m);
  return m;
}

/** O ângulo do ponteiro para o andar k (pode ser fracionado): o térreo à esquerda, o último à direita. */
const anguloDoAndar = (k: number) => 1.1 - (k / (ANDARES_DO_MOSTRADOR - 1)) * 2.2;

/** O mostrador de meia-lua: o fundo creme, as marcas e os números dos andares (T, 1, 2). */
function mostrador(quebrado: boolean) {
  return (p: CanvasRenderingContext2D, W: number, H: number) => {
    const cx0 = W / 2;
    const cy0 = H - 3;
    const r = Math.min(W / 2, H) - 2;
    p.fillStyle = BRONZE_ESC;
    p.beginPath();
    p.arc(cx0, cy0, r + 2, Math.PI, 0);
    p.fill();
    p.fillStyle = quebrado ? '#c8bc9c' : '#f0e4c4';
    p.beginPath();
    p.arc(cx0, cy0, r, Math.PI, 0);
    p.fill();
    p.fillStyle = BRONZE_CL;
    p.fillRect(0, H - 3, W, 3);
    p.fillStyle = '#3a2414';
    p.font = `bold ${Math.floor(r * 0.36)}px monospace`;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    for (let k = 0; k < ANDARES_DO_MOSTRADOR; k++) {
      // o ângulo na tela (0 = direita, para cima é negativo no canvas)
      const a = anguloDoAndar(k) + Math.PI / 2;
      const mx = cx0 + Math.cos(a) * r * 0.86;
      const my = cy0 - Math.sin(a) * r * 0.86;
      p.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 3, 3);
      p.fillText(k === 0 ? 'T' : String(k), cx0 + Math.cos(a) * r * 0.6, cy0 - Math.sin(a) * r * 0.6);
    }
    // os risquinhos entre os andares
    p.fillStyle = '#8a7458';
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * 0.15 + (i / 12) * Math.PI * 0.7;
      p.fillRect(Math.round(cx0 + Math.cos(a) * r * 0.95), Math.round(cy0 - Math.sin(a) * r * 0.95), 1, 1);
    }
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

/** A plaquinha de latão do pilar (RASCUNHO). */
function plaquinha(p: CanvasRenderingContext2D, W: number, H: number) {
  p.fillStyle = LATAO;
  p.fillRect(0, 0, W, H);
  p.fillStyle = BRONZE_ESC;
  p.fillRect(0, 0, W, 1);
  p.fillRect(0, H - 1, W, 1);
  p.fillRect(0, 0, 1, H);
  p.fillRect(W - 1, 0, 1, H);
  p.fillStyle = '#5a3a14';
  for (const [x, y] of [[3, 3], [W - 4, 3], [3, H - 4], [W - 4, H - 4]]) p.fillRect(x!, y!, 2, 2);
  p.textAlign = 'center';
  p.textBaseline = 'middle';
  p.font = `bold ${Math.floor(H * 0.2)}px monospace`;
  p.fillText('NO MÁXIMO', W / 2, H * 0.32);
  p.fillText('4 PESSOAS', W / 2, H * 0.55);
  p.font = `bold ${Math.floor(H * 0.15)}px monospace`;
  p.fillText('SEM MULA', W / 2, H * 0.78);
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

/** Uma folha da porta de bronze: a chapa, dois quadros em relevo, os rebites em volta e o puxador. */
function folha(larg: number, lado: -1 | 1) {
  const f = new THREE.Group();
  cx(f, larg, PORTA, 0.05, 0, 0, 0, BRONZE, 'metal');
  for (const [y, h] of [[0.16, 0.82], [1.1, 0.8]] as const) {
    cx(f, larg - 0.12, h, 0.02, 0, y, 0.035, BRONZE_ESC, 'metal');
    cx(f, larg - 0.2, h - 0.08, 0.02, 0, y + 0.04, 0.045, BRONZE_CL, 'metal');
    // o losango no meio do quadro
    const l = cx(f, 0.12, 0.12, 0.02, 0, y + h / 2 - 0.06, 0.055, BRONZE, 'metal');
    l.rotation.z = Math.PI / 4;
    // os rebites: nos quatro cantos e no meio dos lados de cada quadro
    for (const rx of [-1, 0, 1])
      for (const ry of [0, 1]) {
        if (rx === 0 && ry === 0) continue;
        cx(f, 0.03, 0.03, 0.02, rx * (larg / 2 - 0.035), y - 0.04 + ry * (h + 0.04), 0.035, BRONZE_CL, 'metal');
      }
  }
  // a fileira de rebites de baixo a cima, na beirada do meio
  for (let k = 0; k < 9; k++) cx(f, 0.025, 0.025, 0.02, -lado * (larg / 2 - 0.03), 0.12 + k * 0.23, 0.035, BRONZE_CL, 'metal');
  cx(f, 0.035, 0.34, 0.04, -lado * (larg / 2 - 0.1), 0.86, 0.05, BRONZE_ESC, 'metal'); // o puxador
  cx(f, larg, 0.05, 0.06, 0, PORTA - 0.05, 0, BRONZE_ESC, 'metal'); // o trilho de cima da folha
  return f;
}

/** Uma luz que se pode acender e apagar (material próprio, não o guardado). */
function luz(g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: '#4a3a28' }));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/** O que o jogo mexe no elevador a cada quadro (Mundo3D.tsx, via animarElevador). */
interface PecasDoElevador {
  portas: [THREE.Object3D, THREE.Object3D];
  ponteiro: THREE.Object3D;
  contrapeso: THREE.Object3D;
  luzCabine: THREE.Mesh;
  subir: THREE.Mesh;
  descer: THREE.Mesh;
  /** O estado: a abertura das portas (0 a 1) e onde o ponteiro está (em andares). */
  abre: number;
  ponteiroEm: number;
  ultimo: number;
}

function elevador(quebrado: boolean): Modelo {
  return nativo((g, _s, { l }) => {
    const W = l; // 2 quadradinhos
    const tras = -0.5;
    const z = FRENTE; // a frente do poço
    const meioZ = (tras + z) / 2;
    const pilar = (W - VAO) / 2;
    // o poço: a caixa escura embutida na parede, do chão ao teto
    cx(g, W - 0.04, TETO, 0.05, 0, 0, tras + 0.025, '#1e1814', 'pedra');

    // ---- A CABINE (aparece quando a porta abre): o piso, as paredes de madeira, o corrimão e a lamparina
    const fundoCab = tras + 0.06;
    const frenteCab = z - 0.16;
    const largCab = VAO + 0.1;
    cx(g, largCab, 0.06, frenteCab - fundoCab, 0, 0, (fundoCab + frenteCab) / 2, '#6a4424', 'madeira'); // o piso
    for (let k = 0; k < 5; k++) cx(g, 0.012, 0.005, frenteCab - fundoCab, -largCab / 2 + (k + 0.5) * (largCab / 5), 0.06, (fundoCab + frenteCab) / 2, '#3a2414');
    cx(g, largCab, PORTA + 0.1, 0.04, 0, 0, fundoCab, '#7a5030', 'madeira'); // a parede do fundo
    for (const y of [0.5, 1.5]) cx(g, largCab - 0.1, 0.03, 0.02, 0, y, fundoCab + 0.03, BRONZE_ESC, 'metal'); // os frisos
    for (const sx of [-1, 1]) cx(g, 0.04, PORTA + 0.1, frenteCab - fundoCab, sx * (largCab / 2 - 0.02), 0, (fundoCab + frenteCab) / 2, '#6a4428', 'madeira');
    cx(g, largCab, 0.06, frenteCab - fundoCab, 0, PORTA + 0.04, (fundoCab + frenteCab) / 2, '#4a3020', 'madeira'); // o teto da cabine
    // o corrimão de bronze, preso no fundo por três suportes
    const corrimao = ci(g, 0.025, 0.025, largCab - 0.2, 0, -(largCab - 0.2) / 2, 0, BRONZE_CL, 'metal', 8);
    const cp = new THREE.Group();
    cp.add(corrimao);
    cp.rotation.z = Math.PI / 2;
    cp.position.set(0, 0.95, fundoCab + 0.1);
    g.add(cp);
    for (const x of [-0.38, 0, 0.38]) cx(g, 0.03, 0.03, 0.08, x, 0.94, fundoCab + 0.06, BRONZE_ESC, 'metal');
    // a lamparina pendurada no teto da cabine (acende com a porta aberta)
    cx(g, 0.01, 0.12, 0.01, 0, PORTA - 0.12, (fundoCab + frenteCab) / 2, FERRO, 'metal');
    ci(g, 0.07, 0.04, 0.05, 0, PORTA - 0.2, (fundoCab + frenteCab) / 2, BRONZE, 'metal', 8);
    const luzCabine = luz(g, 0.06, 0.06, 0.06, 0, PORTA - 0.24, (fundoCab + frenteCab) / 2);
    // o banquinho dobrável de bronze no canto (para a vovó do terceiro andar)
    cx(g, 0.22, 0.04, 0.14, largCab / 2 - 0.16, 0.5, fundoCab + 0.1, BRONZE_ESC, 'metal');

    // ---- AS PORTAS de bronze de correr (cada uma entra no bolso atrás do seu pilar)
    const larg = VAO / 2 + 0.03;
    const portas = [-1, 1].map((sx) => {
      const p = folha(larg, sx as -1 | 1);
      p.position.set(sx * (larg / 2 - 0.015), 0, z - 0.1);
      p.userData.fechada = p.position.x;
      p.userData.lado = sx;
      g.add(p);
      return p;
    }) as unknown as [THREE.Object3D, THREE.Object3D];
    cx(g, VAO + 0.1, 0.03, 0.14, 0, 0, z - 0.08, '#5a5a62', 'metal'); // o trilho no chão

    // ---- A MOLDURA de pedra: os pilares largos (com o bolso das portas por trás), a verga e a cornija
    for (const sx of [-1, 1]) {
      const px = sx * (VAO / 2 + pilar / 2);
      cx(g, pilar, TETO, z - tras, px, 0, meioZ, PEDRA, 'pedra');
      cx(g, pilar + 0.04, 0.14, z - tras + 0.04, px, 0, meioZ + 0.02, PEDRA_ESC, 'pedra'); // a base
      cx(g, pilar + 0.02, 0.06, z - tras + 0.02, px, PORTA + 0.66, meioZ + 0.01, PEDRA_ESC, 'pedra'); // o friso
      cx(g, 0.05, PORTA + 0.06, 0.05, sx * (VAO / 2 + 0.02), 0, z + 0.005, BRONZE_ESC, 'metal'); // o batente de bronze
      // os almofadados da pedra (blocos em relevo)
      for (let k = 0; k < 4; k++) cx(g, pilar - 0.12, 0.42, 0.02, px, 0.24 + k * 0.48, z + 0.005, k % 2 ? '#c4baa8' : '#aea490', 'pedra');
    }
    // a verga em cima da porta, com o mostrador e a placa
    cx(g, W, 0.86, 0.22, 0, PORTA, z - 0.07, PEDRA, 'pedra');
    cx(g, W - 0.1, 0.04, 0.24, 0, PORTA + 0.86, z - 0.07, PEDRA_ESC, 'pedra'); // a pingadeira em cima da verga
    cx(g, VAO + 0.12, 0.05, 0.06, 0, PORTA + 0.02, z + 0.03, BRONZE_ESC, 'metal');
    // o mostrador de meia-lua com o ponteiro
    const R = 0.3;
    painel(g, R * 2 + 0.06, R + 0.05, 0.03, 0, PORTA + 0.1, z + 0.04, BRONZE, mostrador(quebrado), 96);
    const ponteiro = new THREE.Group();
    ponteiro.position.set(0, PORTA + 0.13, z + 0.065);
    cx(ponteiro, 0.022, R * 0.8, 0.012, 0, 0, 0, '#1a1410', 'metal');
    ci(ponteiro, 0.035, 0.035, 0.02, 0, -0.01, 0, BRONZE_CL, 'metal', 8).rotation.x = Math.PI / 2;
    ponteiro.rotation.z = quebrado ? -1.2 : anguloDoAndar(0);
    g.add(ponteiro);
    // a placa ELEVADOR, logo acima do mostrador, com dois rebites
    painel(g, 0.96, 0.18, 0.04, 0, PORTA + 0.5, z + 0.04, BRONZE, letreiro, 80);
    for (const sx of [-1, 1]) cx(g, 0.03, 0.03, 0.02, sx * 0.44, PORTA + 0.575, z + 0.06, BRONZE_CL, 'metal');
    cx(g, W + 0.06, 0.1, z - tras + 0.1, 0, TETO - 0.1, meioZ + 0.05, PEDRA_ESC, 'pedra'); // a cornija

    // ---- LÁ NO ALTO: a grade de ferro e, por trás dela, os cabos, a roldana e o contrapeso
    const y0 = PORTA + 0.92;
    const alto = TETO - 0.2 - y0;
    const largGrade = W - 0.36;
    cx(g, largGrade, alto, 0.02, 0, y0, tras + 0.1, '#2a221c', 'pedra'); // o fundo do poço
    cx(g, 0.08, 0.06, 0.06, -0.5, y0 + alto - 0.5, tras + 0.16, '#ffd870'); // a lamparina lá dentro do poço
    // a roldana grande lá em cima, com o eixo
    const roda = ci(g, 0.2, 0.2, 0.06, 0, 0, 0, '#9a9aa2', 'metal', 16);
    const rg = new THREE.Group();
    rg.add(roda);
    roda.rotation.x = Math.PI / 2;
    rg.position.set(0, y0 + alto - 0.42, z - 0.24);
    g.add(rg);
    cx(g, 0.5, 0.04, 0.04, 0, y0 + alto - 0.44, z - 0.27, FERRO, 'metal'); // o eixo
    // os dois cabos: um desce para a cabine (no meio) e o outro para o contrapeso (do lado)
    cx(g, 0.025, alto - 0.3, 0.025, -0.18, y0 - 0.3, z - 0.18, '#c0c0c8', 'metal');
    cx(g, 0.025, alto - 0.3, 0.025, 0.2, y0 - 0.3, z - 0.18, '#c0c0c8', 'metal');
    // o contrapeso: a caixa de ferro com as cintas, pendurada no cabo da direita
    const contrapeso = new THREE.Group();
    cx(contrapeso, 0.24, 0.42, 0.12, 0, 0, 0, '#7a7a84', 'metal');
    for (const y of [0.06, 0.2, 0.34]) cx(contrapeso, 0.26, 0.03, 0.13, 0, y, 0, BRONZE, 'metal');
    cx(contrapeso, 0.06, 0.06, 0.06, 0, 0.42, 0, BRONZE_ESC, 'metal'); // o gancho
    contrapeso.position.set(0.2, y0 - 0.12, z - 0.18);
    contrapeso.userData.y0 = contrapeso.position.y;
    g.add(contrapeso);
    // a grade na frente: barras de pé, três travessas e as pontas de lança em cima
    for (let k = 0; k <= 10; k++) {
      const bx = -largGrade / 2 + 0.04 + k * ((largGrade - 0.08) / 10);
      cx(g, 0.03, alto, 0.03, bx, y0, z - 0.04, FERRO, 'metal');
      const ponta = cx(g, 0.05, 0.05, 0.03, bx, y0 + alto - 0.12, z - 0.02, '#6a6a72', 'metal');
      ponta.rotation.z = Math.PI / 4;
    }
    for (const y of [y0, y0 + alto * 0.45, y0 + alto - 0.05]) cx(g, largGrade, 0.05, 0.04, 0, y, z - 0.02, FERRO, 'metal');
    // os aros da grade (enfeite de ferro batido)
    for (let k = 0; k < 4; k++) {
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 4, 12), matsCaixa(FERRO, 'metal')[4]!);
      aro.position.set(-0.6 + k * 0.4, y0 + alto * 0.45 + 0.14, z - 0.01);
      g.add(aro);
    }

    // ---- OS BOTÕES DE CHAMAR no pilar da direita (subir em cima, descer embaixo) e a plaquinha na esquerda
    const bx = VAO / 2 + pilar / 2;
    cx(g, 0.2, 0.42, 0.03, bx, 0.86, z + 0.01, BRONZE, 'metal');
    cx(g, 0.16, 0.38, 0.01, bx, 0.88, z + 0.035, BRONZE_ESC, 'metal');
    for (const [x, y] of [[-0.08, 0.89], [0.08, 0.89], [-0.08, 1.25], [0.08, 1.25]] as const) cx(g, 0.02, 0.02, 0.01, bx + x, y, z + 0.04, BRONZE_CL, 'metal');
    const botao = (y: number) => {
      const anel = ci(g, 0.05, 0.05, 0.02, 0, 0, 0, '#f0e0b0', 'metal', 10);
      anel.rotation.x = Math.PI / 2;
      anel.position.set(bx, y, z + 0.05);
      return luz(g, 0.05, 0.05, 0.02, bx, y, z + 0.065);
    };
    const subir = botao(1.14);
    const descer = botao(0.98);
    // as setinhas gravadas do lado dos botões
    for (const [y, s] of [[1.14, 1], [0.98, -1]] as const) for (let j = 0; j < 3; j++) cx(g, 0.012 + j * 0.016, 0.01, 0.01, bx + 0.065, y + s * (0.015 - j * 0.012), z + 0.045, '#3a2410');
    painel(g, 0.3, 0.22, 0.02, -bx, 1.3, z + 0.02, LATAO, plaquinha, 120);
    if (!quebrado) {
      const pecas: PecasDoElevador = { portas, ponteiro, contrapeso, luzCabine, subir, descer, abre: 0, ponteiroEm: 0, ultimo: 0 };
      g.userData.elevador = pecas;
    } else {
      // emperrado: as portas meio abertas, a placa pendurada e a teia de aranha
      portas.forEach((p) => (p.position.x += (p.userData.lado as number) * 0.07));
      placa(g, z + 0.07);
      cx(g, 0.22, 0.22, 0.005, -VAO / 2 + 0.12, PORTA - 0.2, z + 0.04, '#d8d8d0').rotation.z = 0.78;
      cx(g, 0.18, 0.18, 0.005, VAO / 2 + pilar - 0.1, TETO - 0.4, z + 0.01, '#d8d8d0').rotation.z = 0.5;
      // o banquinho de madeira de quem estava consertando, com o martelo em cima
      cx(g, 0.3, 0.3, 0.24, -VAO / 2 - 0.12, 0, z + 0.3, MAD_ESC, 'madeira');
      cx(g, 0.2, 0.04, 0.05, -VAO / 2 - 0.12, 0.3, z + 0.3, FERRO, 'metal');
    }
  });
}

export const MODELOS_ELEVADOR: Record<string, Modelo> = {
  elevador: elevador(false),
  'elevador-quebrado': elevador(true),
};


/**
 * Mexe no elevador a cada quadro: `abrir` (o gladiador está na frente, ou acabou de chegar), o andar em que o
 * elevador está (o ponteiro anda até ele devagar), se tem andar em cima e embaixo (os botões acendem com a
 * porta aberta) e o tempo agora. Devolve 'abriu' no quadro em que a porta começa a abrir (para o som).
 */
export function animarElevador(g: THREE.Object3D, id: string, abrir: boolean, andar: number, temCima: boolean, temBaixo: boolean, agora: number, menosMovimento = false): 'abriu' | null {
  const p = g.userData.elevador as PecasDoElevador | undefined;
  if (!p) return null;
  if (!p.ultimo) {
    p.ultimo = agora;
    p.ponteiroEm = ponteiroGuardado.get(id) ?? andar;
  }
  const dt = Math.min(0.1, (agora - p.ultimo) / 1000);
  p.ultimo = agora;
  const antes = p.abre;
  const alvo = abrir ? 1 : 0;
  // a porta só abre depois que o ponteiro chegou no andar (o elevador "chegando")
  const chegou = Math.abs(p.ponteiroEm - andar) < 0.02;
  const vel = menosMovimento ? 99 : 1.7;
  if (alvo > p.abre && chegou) p.abre = Math.min(1, p.abre + dt * vel);
  else if (alvo < p.abre) p.abre = Math.max(0, p.abre - dt * vel);
  if (menosMovimento) p.ponteiroEm = andar;
  else p.ponteiroEm += Math.sign(andar - p.ponteiroEm) * Math.min(Math.abs(andar - p.ponteiroEm), dt * 1.6);
  ponteiroGuardado.set(id, p.ponteiroEm);
  const suave = p.abre * p.abre * (3 - 2 * p.abre);
  for (const porta of p.portas) porta.position.x = (porta.userData.fechada as number) + (porta.userData.lado as number) * suave * (VAO / 2 + 0.01);
  p.ponteiro.rotation.z = anguloDoAndar(p.ponteiroEm);
  // o contrapeso sobe quando a cabine desce (e balança um tiquinho com a porta)
  p.contrapeso.position.y = (p.contrapeso.userData.y0 as number) + (ANDARES_DO_MOSTRADOR - 1 - p.ponteiroEm) * 0.14 + Math.sin(agora / 160) * 0.01 * suave;
  const acende = (m: THREE.Mesh, aceso: boolean, cor: string) => (m.material as THREE.MeshBasicMaterial).color.set(aceso ? cor : '#4a3a28');
  acende(p.luzCabine, suave > 0.05, '#ffd870');
  acende(p.subir, abrir && temCima, '#8af080');
  acende(p.descer, abrir && temBaixo, '#ffb848');
  return antes === 0 && p.abre > 0 ? 'abriu' : null;
}
