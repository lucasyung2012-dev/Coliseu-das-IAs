import * as THREE from 'three';
import { juntarMovel } from './juntar3d';
import { ALTO_DA_CASA, ALTO_DO_PREDIO, baseDe, portasNaParede, SALA, type Predio, type Roma, type SalaRoma, type TipoMovel } from '@/game/roma/romaNova';
import { movelDaCasa, pintarPredioAberto, pintarSala, PX } from './desenhoRoma';
import { alturaDoChao } from './relevo';
import { ehTorre } from './torres3d';
import { escurecer, sorteio, tela, textura } from './pixel3d';
import { frenteDoMovel, movel3d } from './moveis3d';
import { BURACO_DA_DESCIDA, escadaDaCasa } from './moveis3d/escadaCasa';
import { ehDoColiseu, enfeitarColiseu, materialDaArcada, pintarChaoDoColiseu } from './coliseu3d';
import { arredoresDaArena, pintarChaoDaArena } from './arena3d';
import { emBlocos } from './rua3d';

/**
 * OS INTERIORES EM 3D (06/12/2026, o Lucas: "o interior de todas as casas agora é 3D também").
 *
 * - CASA PEQUENA: entrando, o prédio de fora some e fica a casa cortada, como numa maquete: a parede do
 *   fundo com o desenho de dentro (prateleiras, nichos, ferramentas...), as paredes dos lados, a frente
 *   baixinha (com o vão da porta) e cada móvel em pé, virado para a câmera.
 * - SALA DE PRÉDIO GRANDE: o chão é o desenho da sala deitado; as paredes sobem em blocos, inteiras e fixas
 *   (09/12/2026: a câmera vem atrás dele e chega perto quando tem parede no caminho, camera3d.ts) e os móveis
 *   ficam em pé.
 */

export const ALTO_DA_PAREDE = 2.4;

/** Os móveis que são do chão (ficam deitados, pintados no piso). */
const DEITADO = new Set<string>(['piscina', 'serragem', 'alcapao-arena', 'fenda-vapor', 'banheira-marmore', 'mosaico-pano']);
const ehDeitado = (t: string) => DEITADO.has(t) || t.startsWith('mosaico-');

/** Um desenho deitado no chão (16 × 16, com folga para os maiores). */
function deitado(pinta: (c: CanvasRenderingContext2D, X: number, Y: number) => void, x: number, y: number, chao: number) {
  const F = 16;
  const c = tela(PX + F * 2, PX + F * 2);
  const g = c.getContext('2d');
  if (!g) return null;
  pinta(g, F, F);
  const geo = new THREE.PlaneGeometry(3, 3);
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, depthWrite: false }));
  m.position.set(x + 0.5, chao + 0.025, y + 0.5);
  return m;
}

/** A coluna de dentro do templo: de pé de verdade. */
function coluna(x: number, y: number, chao: number, alto: number) {
  const g = new THREE.Group();
  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, alto - 0.3, 12), new THREE.MeshBasicMaterial({ color: '#efe8da' }));
  fuste.position.set(x + 0.5, chao + (alto - 0.3) / 2 + 0.15, y + 0.5);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.8), new THREE.MeshBasicMaterial({ color: '#c8bea8' }));
  base.position.set(x + 0.5, chao + 0.075, y + 0.5);
  const capitel = base.clone();
  capitel.position.y = chao + alto - 0.075;
  g.add(fuste, base, capitel);
  return g;
}

/**
 * Um desenho em pé (a âncora é o pé, a frente para o sul).
 * (20/12/2026, o Lucas: "as coisas ainda mexem com a minha câmera") antes era uma placa que virava para a câmera;
 * agora o desenho vira blocos com grossura (rua3d.ts, `emBlocos`) e fica PARADO no mundo, como os móveis 3D:
 * girando a câmera, se vê o lado e as costas dele. `fundo` é a grossura; a frente fica no pé.
 * Sem tela de verdade (os testes), fica a placa de antes.
 */
function emPe(c: HTMLCanvasElement, larg: number, alt: number, fundo = Math.min(0.6, Math.max(0.2, larg * 0.3))) {
  const bl = emBlocos(c, larg, alt, fundo);
  if (bl) {
    bl.geometry.translate(0, 0, -fundo / 2);
    bl.userData.solido = true;
    bl.userData.tam = { w: larg, h: alt };
    return bl;
  }
  const geo = new THREE.PlaneGeometry(larg, alt);
  geo.translate(0, alt / 2, 0);
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }));
}

/** Corta a tela no que tem desenho (sem a parte transparente em volta). */
function aparar(c: HTMLCanvasElement): { c: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null {
  const g = c.getContext('2d');
  if (!g) return null;
  const d = g.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width;
  let y0 = c.height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (d[(y * c.width + x) * 4 + 3]! > 20) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const n = tela(w, h);
  n.getContext('2d')?.drawImage(c, x0, y0, w, h, 0, 0, w, h);
  return { c: n, x: x0, y: y0, w, h };
}

/**
 * Um móvel em pé: o desenho dele (16 × 16, alguns sobem acima do quadradinho) numa tela com folga,
 * aparado e posto com o pé na frente do quadradinho.
 */
function movelEmPe(pinta: (c: CanvasRenderingContext2D, X: number, Y: number) => void, x: number, y: number, chao: number): THREE.Mesh | null {
  const F = 32; // folga em volta (os móveis grandes passam do quadradinho)
  const c = tela(PX + F * 2, PX + F * 2);
  const g = c.getContext('2d');
  if (!g) return null;
  pinta(g, F, F);
  const a = aparar(c);
  if (!a) return null;
  const larg = a.w / PX;
  const alt = a.h / PX;
  const m = emPe(a.c, larg, alt);
  // o meio do desenho na horizontal; o pé no fundo do desenho (um pouco para a frente do quadradinho)
  const meioX = x + (a.x + a.w / 2 - F) / PX;
  const pe = y + Math.min(1, (a.y + a.h - F) / PX) * 0.85;
  m.position.set(meioX, chao, pe);
  return m;
}

/** A tela de um bloco de parede (pedra/reboco claro: a cor de cada bloco vem por cima). */
function telaDaParede(semente: number, tijolo: boolean) {
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(semente);
  g.fillStyle = '#f0f0f0';
  g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#c4c4c4';
  const alto = tijolo ? 4 : 8;
  for (let y = 0; y < 16; y += alto) {
    g.fillRect(0, y, 16, 1);
    for (let x = (y / alto) % 2 ? 0 : 4; x < 16; x += 8) g.fillRect(x, y, 1, alto);
  }
  for (let k = 0; k < 8; k++) {
    g.fillStyle = s() < 0.5 ? '#dcdcdc' : '#ffffff';
    g.fillRect(Math.floor(s() * 15), Math.floor(s() * 15), 1, 1);
  }
  return c;
}

/**
 * A PAREDE DE CADA CASA (07/12/2026, o Lucas: "cada casa tem que ter um bloco, uma parede pelo menos diferente
 * ou personalizada"): o reboco pintado, o tijolo, a madeira, a pedra, o azulejo, o afresco ou o mármore,
 * cada um na cor da casa, com o rodapé e a faixa.
 */
export function telaDaParedeDaCasa(estilo: NonNullable<SalaRoma['paredeEstilo']>, cor: string, semente: number) {
  const c = tela(16, 32);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(semente);
  const base = new THREE.Color(cor);
  const tom = (k: number) => '#' + base.clone().offsetHSL(0, 0, k).getHexString();
  const r = (x: number, y: number, w: number, h: number, f: string) => {
    g.fillStyle = f;
    g.fillRect(x, y, w, h);
  };
  r(0, 0, 16, 32, cor);
  if (estilo === 'tijolo') {
    for (let y = 0; y < 28; y += 4) {
      r(0, y, 16, 1, tom(-0.18));
      for (let x = (y / 4) % 2 ? 0 : 4; x < 16; x += 8) r(x, y, 1, 4, tom(-0.18));
    }
    for (let k = 0; k < 6; k++) r(Math.floor(s() * 15), Math.floor(s() * 27), 2, 1, tom(0.06));
  } else if (estilo === 'madeira') {
    for (let x = 0; x < 16; x += 4) { r(x, 0, 1, 28, tom(-0.2)); r(x + 2, Math.floor(s() * 24), 1, 3, tom(-0.1)); }
    r(0, 10, 16, 1, tom(-0.25));
  } else if (estilo === 'pedra') {
    for (let y = 0; y < 28; y += 7) {
      r(0, y, 16, 1, tom(-0.22));
      const o = Math.floor(s() * 8);
      r(o, y, 1, 7, tom(-0.22));
      r((o + 8) % 16, y, 1, 7, tom(-0.22));
    }
  } else if (estilo === 'azulejo') {
    r(0, 14, 16, 14, '#e8e4d8');
    for (let y = 14; y < 28; y += 4) for (let x = 0; x < 16; x += 4) { r(x, y, 4, 1, '#9ab0c0'); r(x, y, 1, 4, '#9ab0c0'); if ((x + y) % 8 === 2) r(x + 1, y + 1, 2, 2, tom(-0.1)); }
  } else if (estilo === 'afresco') {
    // a pintura na parede: o céu, o morro verde e um pássaro
    r(0, 4, 16, 10, '#9ac0d8');
    r(0, 11, 16, 3, '#6a9a5a');
    r(3 + Math.floor(s() * 8), 6, 3, 1, '#3a3a4a');
    r(0, 3, 16, 1, '#8a3a2a');
    r(0, 14, 16, 1, '#8a3a2a');
  } else if (estilo === 'fuligem') {
    // a parede da ala queimada (10/12/2026): pedra, preta de fuligem de baixo para cima, as manchas subindo
    // em línguas como o fogo subiu, e uma faixa de cal nova onde o Aulo já começou a raspar
    for (let y = 0; y < 28; y += 7) {
      r(0, y, 16, 1, tom(-0.22));
      r(Math.floor(s() * 8), y, 1, 7, tom(-0.22));
    }
    for (let x = 0; x < 16; x++) {
      const sobe = 10 + Math.floor(s() * 14);
      r(x, 28 - sobe, 1, sobe, s() < 0.5 ? '#16120f' : '#221c18');
    }
    for (let k = 0; k < 4; k++) r(Math.floor(s() * 14), Math.floor(s() * 8), 2, 1, '#2a241f');
    r(2 + Math.floor(s() * 6), 3, 5, 2, '#d8d2c4');
  } else if (estilo === 'marmore') {
    for (let k = 0; k < 5; k++) r(Math.floor(s() * 14), Math.floor(s() * 26), 1 + Math.floor(s() * 3), 1, tom(-0.12));
    r(0, 12, 16, 2, tom(-0.3));
  } else {
    // o reboco pintado: a barra de baixo mais escura e a faixa colorida
    r(0, 18, 16, 10, tom(-0.12));
    r(0, 17, 16, 1, tom(-0.35));
    for (let k = 0; k < 6; k++) r(Math.floor(s() * 15), Math.floor(s() * 16), 1, 1, tom(0.06));
  }
  // o rodapé
  r(0, 28, 16, 4, tom(-0.45));
  r(0, 28, 16, 1, tom(-0.25));
  return c;
}

export interface Interior {
  g: THREE.Group;
  /** O que fica virado para a câmera. */
  emPe: THREE.Object3D[];
  /** As fileiras de parede (inteiras e fixas); `alto` é a altura delas. */
  fileiras: { z: number; m: THREE.Object3D; alto?: number; cel?: number[]; k?: Float32Array }[];
  /** 20/12: o véu escuro de cada cômodo da casa grande (cobre o cômodo onde ele não está). */
  veus?: { x0: number; y0: number; x1: number; y1: number; m: THREE.Mesh; k: number }[];
  /** Os móveis e colunas em pé (desbotam quando ficam entre a câmera e o gladiador). */
  moveis: THREE.Object3D[];
  /** A janela de verdade (os quartos do Ludus): pinta o céu da hora (fração do dia, de 0 a 1). */
  janela?: (f: number) => void;
  /** 11/12: a sala a céu aberto (a arena do Coliseu): a cor do fundo e da névoa na hora f. */
  fundo?: (f: number) => string;
}

/**
 * A JANELA DOS QUARTOS (06/12/2026, o Lucas: "a janela no quarto certinho"): na parede do fundo, alta, com a
 * cruz de madeira. Por ela o céu passa: de dia o sol anda pelo arco, no fim da tarde fica laranja, de noite a
 * lua sobe e as estrelas giram devagar.
 */
const JANELA_DO_QUARTO: Record<string, number> = { 'quarto-cassius': 2.5, 'quarto-octavius': 5.5, 'quarto-helios': 6.5 };
function corDoCeu(f: number): string {
  if (f < 0.06) return '#e8a070';
  if (f < 0.6) return '#7ab8e0';
  if (f < 0.66) return '#d87a4a';
  if (f < 0.72) return '#4a3a6a';
  return '#141a34';
}
function pintarJanela(c: CanvasRenderingContext2D, f: number, madeira: string) {
  const W = c.canvas.width;
  const Hh = c.canvas.height;
  c.fillStyle = corDoCeu(f);
  c.fillRect(2, 2, W - 4, Hh - 4);
  const arco = (t: number): [number, number] => [3 + t * (W - 9), Hh - 6 - Math.sin(t * Math.PI) * (Hh - 10)];
  if (f < 0.66) {
    const [x, y] = arco(f / 0.66);
    c.fillStyle = '#f0a030';
    c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 5, 5);
    c.fillStyle = '#f8d860';
    c.fillRect(Math.round(x), Math.round(y), 3, 3);
  } else {
    const giro = f * Math.PI * 6;
    c.fillStyle = '#f0e8a0';
    for (let k = 0; k < 7; k++) {
      const a = giro + k * 0.9;
      const r = 3 + (k % 3) * 3;
      const x = Math.round(W / 2 + Math.cos(a) * r);
      const y = Math.round(Hh / 2 + Math.sin(a) * r * 0.8);
      if (x > 2 && x < W - 2 && y > 2 && y < Hh - 2) c.fillRect(x, y, 1, 1);
    }
    if (f > 0.7) {
      const [x, y] = arco((f - 0.7) / 0.3);
      c.fillStyle = '#e8e4d0';
      c.fillRect(Math.round(x), Math.round(y), 3, 3);
      c.fillStyle = corDoCeu(f);
      c.fillRect(Math.round(x) + 2, Math.round(y), 1, 2);
    }
  }
  // a moldura e a cruz de madeira
  c.fillStyle = madeira;
  c.fillRect(0, 0, W, 2);
  c.fillRect(0, Hh - 2, W, 2);
  c.fillRect(0, 0, 2, Hh);
  c.fillRect(W - 2, 0, 2, Hh);
  c.fillRect(Math.floor(W / 2) - 1, 0, 2, Hh);
  c.fillRect(0, Math.floor(Hh / 2) - 1, W, 2);
  c.fillStyle = '#c8b090';
  c.fillRect(0, Hh - 1, W, 1); // o parapeito
}

/** Uma caixa de parede (a base no chão). */
function caixa(x0: number, x1: number, z0: number, z1: number, chao: number, alto: number, mat: THREE.Material) {
  const geo = new THREE.BoxGeometry(x1 - x0, alto, z1 - z0);
  geo.translate(0, alto / 2, 0);
  const m = new THREE.Mesh(geo, mat);
  m.position.set((x0 + x1) / 2, chao, (z0 + z1) / 2);
  return m;
}

// ------------------------------------------------------------------ casa pequena
export function montarCasaPorDentro(ro: Roma, p: Predio): Interior {
  const g = new THREE.Group();
  const lista: THREE.Object3D[] = [];
  const moveis: THREE.Object3D[] = [];
  const fileiras: Interior['fileiras'] = [];
  const x0 = p.x;
  const x1 = p.x + p.w;
  const z0 = p.y;
  const z1 = baseDe(p);
  const chao = Math.min(alturaDoChao(x0 + 1, z0 + 1), alturaDoChao(x1 - 1, z1 - 1)) + 0.01;
  const H = ALTO_DA_PAREDE;
  // a parede do fundo: o desenho de dentro do prédio (pintarPredioAberto) é a faixa logo acima do chão
  const aberto = tela(p.w * PX, (p.h + p.alto) * PX);
  const ca = aberto.getContext('2d');
  const fundo = tela(p.w * PX, Math.round(H * PX));
  const cf = fundo.getContext('2d');
  if (ca && cf) {
    pintarPredioAberto(ca, p);
    cf.fillStyle = escurecer(p.parede, 0.82);
    cf.fillRect(0, 0, fundo.width, fundo.height);
    // a faixa de cima (mais escura, onde batia o telhado) e o rodapé
    cf.fillStyle = escurecer(p.parede, 0.62);
    cf.fillRect(0, 0, fundo.width, 4);
    const y0 = p.alto * PX;
    const faixa = 14 + PX;
    cf.drawImage(aberto, 0, Math.max(0, y0 - 14), aberto.width, faixa, 0, fundo.height - faixa - 2, aberto.width, faixa);
    cf.fillStyle = escurecer(p.parede, 0.5);
    cf.fillRect(0, fundo.height - 2, fundo.width, 2);
    if (ehTorre(p)) {
      // A RECEPÇÃO DO PRÉDIO: no canto do fundo, a porta de bronze do elevador (com o mostrador dos
      // andares em cima) e a placa com quem mora em cada andar
      const ex = fundo.width - 30;
      const eh = fundo.height - 10;
      cf.fillStyle = '#5a4022';
      cf.fillRect(ex - 2, fundo.height - eh - 4, 26, eh + 2);
      cf.fillStyle = '#b07a3a';
      cf.fillRect(ex, fundo.height - eh - 2, 22, eh);
      cf.fillStyle = '#d8a858';
      cf.fillRect(ex + 2, fundo.height - eh, 1, eh - 4);
      cf.fillRect(ex + 13, fundo.height - eh, 1, eh - 4);
      cf.fillStyle = '#5a4022';
      cf.fillRect(ex + 10, fundo.height - eh - 2, 2, eh);
      for (let k = 0; k < 5; k++) {
        cf.fillStyle = k === 2 ? '#f8c050' : '#6a5030';
        cf.fillRect(ex + 2 + k * 4, fundo.height - eh - 8, 3, 2);
      }
      cf.fillStyle = '#e8e0cc';
      cf.fillRect(ex - 14, fundo.height - 22, 9, 12);
      cf.fillStyle = '#6a5a4a';
      for (let k = 0; k < 4; k++) cf.fillRect(ex - 13, fundo.height - 20 + k * 3, 7, 1);
    }
  }
  const matFundo = new THREE.MeshBasicMaterial({ map: textura(fundo), side: THREE.DoubleSide });
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(p.w - 2, H), matFundo);
  parede.position.set((x0 + x1) / 2, chao + H / 2, z0 + 1.02);
  g.add(parede);
  let janela: Interior['janela'];
  if (JANELA_DO_QUARTO[p.jeito] !== undefined) {
    const t = tela(22, 18);
    const ct = t.getContext('2d');
    const tex = textura(t);
    const madeira = '#5a3a1e';
    const jm = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.1), new THREE.MeshBasicMaterial({ map: tex }));
    jm.position.set(x0 + 1 + JANELA_DO_QUARTO[p.jeito]!, chao + H - 0.85, z0 + 1.04);
    g.add(jm);
    let antes = -1;
    janela = (f) => {
      if (!ct || Math.abs(f - antes) < 0.002) return;
      antes = f;
      pintarJanela(ct, f, madeira);
      tex.needsUpdate = true;
    };
    janela(0);
  }
  // as paredes dos lados, por dentro: o mesmo reboco, com um pedaço do desenho de dentro (prateleira,
  // nicho, ferramenta) em cada uma, e uma janelinha com a luz de fora
  const fundoDoLado = (lado: number) => {
    const larg = Math.max(1, z1 - z0 - 2);
    const t = tela(larg * PX, fundo.height);
    const ct = t.getContext('2d');
    if (ct) {
      ct.fillStyle = escurecer(p.parede, 0.74);
      ct.fillRect(0, 0, t.width, t.height);
      ct.fillStyle = escurecer(p.parede, 0.56);
      ct.fillRect(0, 0, t.width, 4);
      ct.fillRect(0, t.height - 2, t.width, 2);
      // um pedaço do desenho da parede do fundo (cada lado pega um pedaço diferente)
      const pedaco = Math.min(fundo.width, Math.max(PX, Math.floor(t.width * 0.55)));
      const de = lado < 0 ? 0 : Math.max(0, fundo.width - pedaco);
      ct.drawImage(fundo, de, 0, pedaco, fundo.height - 2, Math.floor((t.width - pedaco) / 2), 0, pedaco, fundo.height - 2);
      // a janelinha alta
      if (t.width >= 3 * PX) {
        const jx = lado < 0 ? 6 : t.width - 18;
        ct.fillStyle = escurecer(p.parede, 0.45);
        ct.fillRect(jx - 1, 7, 14, 12);
        ct.fillStyle = '#f2e2b0';
        ct.fillRect(jx, 8, 12, 10);
        ct.fillStyle = escurecer(p.parede, 0.45);
        ct.fillRect(jx + 5, 8, 2, 10);
      }
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, H), new THREE.MeshBasicMaterial({ map: textura(t), side: THREE.DoubleSide }));
    m.rotation.y = lado < 0 ? Math.PI / 2 : -Math.PI / 2;
    m.position.set(lado < 0 ? x0 + 1.01 : x1 - 1.01, chao + H / 2, z0 + 1 + larg / 2);
    return m;
  };
  g.add(fundoDoLado(-1), fundoDoLado(1));
  // a lamparina pendurada no meio (corrente e a chama), virada para a câmera
  {
    const t = tela(8, 24);
    const ct = t.getContext('2d');
    if (ct) {
      ct.fillStyle = '#3a3026';
      ct.fillRect(3, 0, 2, 14);
      ct.fillStyle = '#a8743a';
      ct.fillRect(1, 14, 6, 4);
      ct.fillStyle = '#7a5428';
      ct.fillRect(2, 18, 4, 2);
      ct.fillStyle = '#f8c050';
      ct.fillRect(3, 11, 2, 3);
      ct.fillStyle = '#fff0b0';
      ct.fillRect(3, 12, 1, 1);
    }
    const lamp = emPe(t, 0.4, 1.2, 0.12);
    lamp.position.set((x0 + x1) / 2, chao + H - 1.25, z0 + 1 + (z1 - z0 - 2) * 0.35);
    g.add(lamp);
    lista.push(lamp);
  }
  // as paredes (grossas, de um quadradinho), com o topo escuro como numa maquete cortada
  const tex = textura(telaDaParede(p.x * 7 + p.y, p.parede.length % 2 === 0));
  const matLado = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(escurecer(p.parede, 0.9)) });
  const matFrente = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(escurecer(p.parede, 1)) });
  g.add(caixa(x0, x1, z0, z0 + 1, chao, H + 0.1, matLado));
  g.add(caixa(x0, x0 + 1, z0 + 1, z1, chao, H, matLado));
  g.add(caixa(x1 - 1, x1, z0 + 1, z1, chao, H, matLado));
  // a frente: baixinha (para ver dentro), com o vão da porta
  const porta = p.porta ?? Math.floor((x0 + x1) / 2);
  const frente = new THREE.Group();
  if (porta > x0 + 1) frente.add(caixa(x0 + 1, porta, z1 - 1, z1, chao, 0.55, matFrente));
  if (porta + 1 < x1 - 1) frente.add(caixa(porta + 1, x1 - 1, z1 - 1, z1, chao, 0.55, matFrente));
  g.add(frente);
  // os móveis em pé
  for (const mv of ro.moveis) {
    if (mv.x < x0 || mv.x >= x1 || mv.y < z0 || mv.y >= z1) continue;
    const ch = alturaDoChao(mv.x + 0.5, mv.y + 0.5);
    if (mv.tipo === 'coluna-interna') {
      const co = coluna(mv.x, mv.y, ch, H);
      g.add(co);
      moveis.push(co);
      continue;
    }
    if (ehDeitado(mv.tipo)) {
      const d = deitado((c, X, Y) => movelDaCasa(c, mv.tipo, X, Y), mv.x, mv.y, ch);
      if (d) g.add(d);
      continue;
    }
    // (10/12) as peças do móvel numa malha só (juntar3d.ts): a Biblioteca, cheia de estantes, travava
    const m3 = juntarMovel(movel3d(mv.tipo, mv.x, mv.y, ch, mv.y === z0 + 1 ? 0 : mv.x === x0 + 1 ? 1 : mv.x === x1 - 2 ? 3 : 0));
    if (m3) {
      g.add(m3);
      moveis.push(m3);
      continue;
    }
    const m = movelEmPe((c, X, Y) => movelDaCasa(c, mv.tipo, X, Y), mv.x, mv.y, alturaDoChao(mv.x + 0.5, mv.y + 0.5));
    if (!m) continue;
    g.add(m);
    lista.push(m);
    moveis.push(m);
  }
  // a luz quente de lamparina no chão
  const luz = new THREE.Mesh(
    new THREE.CircleGeometry(Math.min(p.w, p.h) * 0.45, 24),
    new THREE.MeshBasicMaterial({ color: '#ffb860', transparent: true, opacity: 0.16, depthWrite: false }),
  );
  luz.rotation.x = -Math.PI / 2;
  luz.position.set((x0 + x1) / 2, chao + 0.03, (z0 + z1) / 2);
  g.add(luz);
  return { g, emPe: lista, fileiras, moveis, janela };
}

// ------------------------------------------------------------------ sala de prédio grande
/** A cor de cada estilo de sala (para as paredes em pé). */
const TIJOLO = new Set<SalaRoma['estilo']>(['senado', 'forja', 'ostia']);

export function montarSala(sala: SalaRoma, saidas: { x: number; y: number }[]): Interior {
  const g = new THREE.Group();
  const lista: THREE.Object3D[] = [];
  const moveis: THREE.Object3D[] = [];
  const fileiras: Interior['fileiras'] = [];
  // o chão: o desenho da sala sem os móveis
  const c = tela(sala.w * PX, sala.h * PX);
  const cx = c.getContext('2d');
  if (cx) pintarSala(cx, sala, saidas, 'chao');
  // 08/12: a escada que desce (o último andar da casa): o chão fica vazado em cima dela, e os degraus de
  // verdade ficam lá embaixo, no escuro (moveis3d/escadaCasa.ts)
  const buracos = sala.estilo === 'casa' ? sala.moveis.filter((mv) => mv.escada === 'desce') : [];
  if (cx) for (const mv of buracos) cx.clearRect((mv.x + BURACO_DA_DESCIDA.x0) * PX, (mv.y + BURACO_DA_DESCIDA.z0) * PX, (BURACO_DA_DESCIDA.x1 - BURACO_DA_DESCIDA.x0) * PX, (BURACO_DA_DESCIDA.z1 - BURACO_DA_DESCIDA.z0) * PX);
  const geo = new THREE.PlaneGeometry(sala.w, sala.h);
  geo.rotateX(-Math.PI / 2);
  geo.translate(sala.w / 2, 0, sala.h / 2);
  // 11/12: o Coliseu por dentro: as lajes gastas, a areia da arena e as setas até ela (coliseu3d.ts)
  const doColiseu = ehDoColiseu(sala);
  if (cx && doColiseu) pintarChaoDoColiseu(cx, sala, PX);
  if (cx && sala.estilo === 'arena') pintarChaoDaArena(cx, sala, PX);
  const chao = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(c), ...(buracos.length ? { alphaTest: 0.5 } : {}) }));
  chao.renderOrder = -5;
  g.add(chao);
  // as paredes: cada bloco com a cor do desenho dele, todas inteiras
  const dados = cx?.getImageData(0, 0, c.width, c.height).data;
  const corDe = (x: number, y: number) => {
    if (!dados) return new THREE.Color('#8a7a64');
    let rr = 0;
    let gg = 0;
    let bb = 0;
    let n = 0;
    for (let j = 2; j < PX; j += 4)
      for (let i = 2; i < PX; i += 4) {
        const k = ((y * PX + j) * c.width + x * PX + i) * 4;
        rr += dados[k]!;
        gg += dados[k + 1]!;
        bb += dados[k + 2]!;
        n++;
      }
    return new THREE.Color().setRGB(rr / n / 255, gg / n / 255, bb / n / 255, THREE.SRGBColorSpace);
  };
  const t = (x: number, y: number) => (x < 0 || y < 0 || x >= sala.w || y >= sala.h ? SALA.NADA : sala.grade[y * sala.w + x]!);
  const naCasa = sala.estilo === 'casa';
  const tex = textura(naCasa ? telaDaParedeDaCasa(sala.paredeEstilo ?? 'reboco', sala.parede ?? '#e4d0b0', sala.w * 13 + sala.h) : telaDaParede(sala.w * 13 + sala.h, TIJOLO.has(sala.estilo)));
  // 07/12 (Lucas): nas casas a parede passa do alto da tela, para dar fundo e espaço; 20/12: baixou para quase
  // o dobro do gladiador (era quase o triplo)
  const alto = sala.estilo === 'arena' ? 1.6 : sala.estilo === 'casa' ? (sala.moveis.some((m) => m.tipo.startsWith('elevador')) ? ALTO_DO_PREDIO : ALTO_DA_CASA) : ALTO_DA_PAREDE;
  // 11/12: no Coliseu, a parede de pedra vira arcada de travertino (os arcos seguem a parede, sem esticar)
  const arcada = (estilo: SalaRoma['paredeEstilo'], cor: string) => (doColiseu && estilo === 'pedra' ? materialDaArcada(cor, alto) : null);
  const mat = arcada(sala.paredeEstilo, sala.parede ?? '#c8b898') ?? new THREE.MeshBasicMaterial({ map: tex, vertexColors: true });
  // 09/12: na casa grande, cada cômodo pode ter a parede dele (a cozinha de azulejo, o porão de pedra): o
  // bloco de parede fica com a do cômodo que ele mostra para a câmera (o de baixo primeiro, depois os lados)
  const proprias = naCasa ? sala.paredesDosComodos ?? [] : [];
  const matsProprios = proprias.map((q, i) => arcada(q.estilo, q.cor) ?? new THREE.MeshBasicMaterial({ map: textura(telaDaParedeDaCasa(q.estilo, q.cor, sala.w * 13 + sala.h + i * 7)), vertexColors: true }));
  const dentroDe = (x: number, y: number) => proprias.findIndex((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
  const comodoDoBloco = (x: number, y: number) => {
    for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [-1, -1], [1, -1]] as const) {
      const v = t(x + dx, y + dy);
      if (v === SALA.PAREDE || v === SALA.NADA) continue;
      return dentroDe(x + dx, y + dy);
    }
    return -1;
  };
  const bloco = new THREE.BoxGeometry(1, 1, 1);
  bloco.translate(0, 0.5, 0);
  // 09/12: cada face com a sua luz (a câmera agora vira e chega baixinho: com a mesma cor em todas, a parede
  // ficava chapada). A ordem das faces da caixa: leste, oeste, topo, baixo, sul, norte.
  {
    const luz = [0.8, 0.72, 0.55, 1, 1, 0.9];
    const cores = new Float32Array(24 * 3);
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) cores.set([luz[f]!, luz[f]!, luz[f]!], (f * 4 + v) * 3);
    bloco.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  }
  // 09/12: o jardim ao ar livre: o muro que só encosta no jardim fica baixo (de pedra, com a beirada), e o céu aparece atrás dele (ceuDoJardim)
  const abertos = naCasa ? sala.aoArLivre ?? [] : [];
  const noAberto = (x: number, y: number) => abertos.some((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
  const ehMuro = (x: number, y: number) => {
    if (!abertos.length) return false;
    let jardim = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
      const v = t(x + dx, y + dy);
      if (v === SALA.PAREDE || v === SALA.NADA) continue;
      if (!noAberto(x + dx, y + dy)) return false;
      jardim = true;
    }
    return jardim;
  };
  const MURO = -2;
  const ALTO_DO_MURO = 1.15;
  const matMuro = new THREE.MeshBasicMaterial({ map: textura(telaDoMuro(sala.w * 7 + sala.h)) });
  const matBeira = new THREE.MeshBasicMaterial({ color: '#d8ccb0' });
  // 11/12: a arena não tem os blocos de parede: o pódio, a arquibancada e o céu vêm inteiros (arena3d.ts)
  const arena = sala.estilo === 'arena' ? arredoresDaArena() : null;
  if (arena) g.add(arena.g);
  for (let y = 0; y < (arena ? 0 : sala.h); y++) {
    const porMat = new Map<string, number[]>();
    for (let x = 0; x < sala.w; x++) {
      if (t(x, y) !== SALA.PAREDE) continue;
      // em Óstia, a parte de baixo da "parede" é o mar do porto (fica deitado)
      if (sala.estilo === 'ostia' && y >= 2) continue;
      // só as paredes que encostam em chão (o miolo de parede grossa não precisa de bloco)
      const encosta = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([dx, dy]) => {
        const v = t(x + dx!, y + dy!);
        return v !== SALA.PAREDE && v !== SALA.NADA;
      });
      if (!encosta) continue;
      // 09/12: a câmera agora vira, então cada face mostra a parede do cômodo para onde ela olha (do jardim
      // se vê o muro de pedra da casa, não o azulejo do lavatório do outro lado)
      let chave = '-1';
      if (ehMuro(x, y)) chave = String(MURO);
      else if (proprias.length) {
        const geral = comodoDoBloco(x, y);
        const daFace = (dx: number, dy: number) => {
          const v = t(x + dx, y + dy);
          return v === SALA.PAREDE || v === SALA.NADA ? geral : dentroDe(x + dx, y + dy);
        };
        // a ordem das faces da caixa: leste, oeste, topo, baixo, sul, norte
        chave = [daFace(1, 0), daFace(-1, 0), geral, geral, daFace(0, 1), daFace(0, -1)].join(',');
      }
      porMat.set(chave, [...(porMat.get(chave) ?? []), x]);
    }
    for (const [chave, cel] of porMat) {
      const muro = chave === String(MURO);
      const altoAqui = muro ? ALTO_DO_MURO : alto;
      const faces = muro ? [matMuro] : chave.split(',').map((q) => (Number(q) < 0 ? mat : matsProprios[Number(q)]!));
      const linha = new THREE.InstancedMesh(bloco, faces.length === 1 ? faces[0]! : faces, cel.length);
      const mm = new THREE.Matrix4();
      cel.forEach((x, i) => {
        mm.makeScale(1, altoAqui, 1).setPosition(x + 0.5, 0, y + 0.5);
        linha.setMatrixAt(i, mm);
        linha.setColorAt(i, naCasa ? new THREE.Color('#ffffff') : corDe(x, y).multiplyScalar(1.05));
      });
      linha.instanceMatrix.needsUpdate = true;
      if (linha.instanceColor) linha.instanceColor.needsUpdate = true;
      g.add(linha);
      fileiras.push({ z: y, m: linha, alto: altoAqui, cel });
      // a beirada de pedra em cima do muro (sobe e desce junto com ele: fica dentro da fileira)
      if (muro) {
        const beira = new THREE.InstancedMesh(bloco, matBeira, cel.length);
        cel.forEach((x, i) => {
          mm.makeScale(1.06, 0.08, 1.06).setPosition(x + 0.5, ALTO_DO_MURO, y + 0.5);
          beira.setMatrixAt(i, mm);
        });
        beira.instanceMatrix.needsUpdate = true;
        linha.add(beira);
      }
    }
  }
  // os móveis em pé
  for (const mv of sala.moveis) {
    const so: SalaRoma = { ...sala, moveis: [mv] };
    if (ehDeitado(mv.tipo) && cx) {
      const w = mv.w ?? 1;
      const h = mv.h ?? 1;
      if (w === 1 && h === 1) pintarSala(cx, so, [], 'moveis');
      else {
        // o desenho de um quadradinho, esticado para a pegada inteira (o tanque do átrio tem 2 × 2)
        const tmp = tela(PX * 3, PX * 3);
        const ct = tmp.getContext('2d');
        if (ct) {
          ct.translate(PX - mv.x * PX, PX - mv.y * PX);
          pintarSala(ct, so, [], 'moveis');
          cx.imageSmoothingEnabled = false;
          cx.drawImage(tmp, (mv.x - w) * PX, (mv.y - h) * PX, PX * 3 * w, PX * 3 * h);
        }
      }
      continue;
    }
    if (mv.tipo === 'coluna-interna') {
      const co = coluna(mv.x, mv.y, 0, ALTO_DA_PAREDE);
      g.add(co);
      moveis.push(co);
      continue;
    }
    // 08/12: a escada da casa com planta, detalhada (subindo até o teto ou descendo pelo buraco do chão),
    // sempre com o pé para o sul (é de lá que se sobe)
    if (mv.escada && sala.estilo === 'casa') {
      const e = escadaDaCasa(mv.tipo, mv.escada, sala.paredeEstilo, mv.x, mv.y);
      g.add(e);
      moveis.push(e);
      continue;
    }
    // 07/12: os que têm modelo viram 3D de verdade (com as costas na parede); 08/12: nas casas com planta,
    // do tamanho da pegada e virados para a frente que a planta diz
    // o elevador sempre de frente para o sul: os quadradinhos de embarcar são os da frente dele
    const frente = mv.frente ?? (mv.tipo.startsWith('elevador') ? 0 : frenteDoMovel((dx, dy) => t(mv.x + dx, mv.y + dy) === SALA.PAREDE));
    const m3 = juntarMovel(movel3d(mv.tipo, mv.x, mv.y, 0, frente, mv.w ?? 1, mv.h ?? 1));
    if (m3) {
      g.add(m3);
      moveis.push(m3);
      continue;
    }
    const m = movelEmPe(
      (cc, X, Y) => {
        cc.save();
        cc.translate(X - mv.x * PX, Y - mv.y * PX);
        pintarSala(cc, so, [], 'moveis');
        cc.restore();
      },
      mv.x,
      mv.y,
      0,
    );
    if (!m) continue;
    g.add(m);
    lista.push(m);
    moveis.push(m);
  }
  // 11/12: as portas de dentro (a da arena, a do plenário, a do cofre...): o vão com o arco e a luz do outro lado
  for (const pd of portasNaParede(sala)) g.add(portaNaParede(pd, sala.estilo === 'casa' ? sala.paredeEstilo : undefined));
  (chao.material as THREE.MeshBasicMaterial).map!.needsUpdate = true;
  // 09/12: o céu em cima do jardim (atrás do muro baixo) e a luz do sol (ou da lua) no chão dele
  const doJardim = abertos.length ? ceuDoJardim(g, sala, abertos) : undefined;
  // 11/12: os enfeites do Coliseu (os arcos das portas, o teto, as tochas, os cartazes, as placas da arena)
  const enfeites = doColiseu ? enfeitarColiseu(sala, alto) : null;
  if (enfeites) {
    g.add(enfeites.g);
    moveis.push(...enfeites.moveis);
  }
  const janela =
    enfeites || arena
      ? (f: number) => {
          doJardim?.(f);
          enfeites?.quadro(performance.now());
          arena?.janela(f, performance.now());
        }
      : doJardim;
  // 20/12/2026 (o Lucas: "na cozinha eu vejo por cima das paredes os outros cômodos e lá fora"): na casa grande,
  // cada cômodo tem um véu escuro (uma caixa do chão até o alto da parede). O cômodo onde ele está fica limpo; os
  // outros escurecem, como o "corte" dos jogos de câmera de cima: dá para ver que tem um cômodo ali, mas a
  // atenção fica no cômodo dele (velarComodos)
  const veus: NonNullable<Interior['veus']> = [];
  if (naCasa)
    for (const cm of sala.comodos ?? []) {
      const w = cm.x1 - cm.x0 + 1;
      const h = cm.y1 - cm.y0 + 1;
      if (w < 1 || h < 1) continue;
      const geo = new THREE.BoxGeometry(w, alto + 0.06, h);
      geo.translate(cm.x0 + w / 2, (alto + 0.06) / 2, cm.y0 + h / 2);
      // só a face de fora (com a câmera dentro do cômodo de outro, ele não escurece a tela inteira) e desenhado
      // antes das coisas transparentes: o gladiador e a gente nunca ficam escuros atrás de um véu
      const veu = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#0b0806', transparent: true, opacity: 0, depthWrite: false, side: THREE.FrontSide }));
      veu.visible = false;
      veu.renderOrder = -1;
      g.add(veu);
      veus.push({ x0: cm.x0, y0: cm.y0, x1: cm.x1, y1: cm.y1, m: veu, k: 0 });
    }
  return { g, emPe: lista, fileiras, moveis, janela, ...(veus.length ? { veus } : {}), ...(arena ? { fundo: arena.fundo } : {}) };
}

/** O desenho do vão da porta (16 × 32): o arco de pedra, o corredor escuro e a luz lá no fim. */
function telaDaPortaDeDentro(estilo: SalaRoma['paredeEstilo'] | undefined) {
  const c = tela(16, 32);
  const g = c.getContext('2d');
  if (!g) return c;
  const madeira = estilo === 'madeira';
  const pedra = madeira ? '#8a5a34' : '#e2d6bc';
  const pedra2 = madeira ? '#5e3c20' : '#b8aa8c';
  const px = (x: number, y: number, w: number, h: number, cor: string) => {
    g.fillStyle = cor;
    g.fillRect(x, y, w, h);
  };
  // o arco: a moldura (as pedras em volta) e, dentro, o corredor
  const dentro = (x: number, y: number) => x >= 3 && x <= 12 && (y >= 8 || (x - 7.5) ** 2 + (y - 8) ** 2 <= 5.2 ** 2);
  const moldura = (x: number, y: number) => x >= 1 && x <= 14 && (y >= 8 || (x - 7.5) ** 2 + (y - 8) ** 2 <= 7.3 ** 2);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 16; x++) {
      if (dentro(x, y)) {
        // escuro em cima, a luz quente chegando pelo chão lá do outro lado
        const k = y / 31;
        const cor = k < 0.55 ? '#120c08' : k < 0.7 ? '#2a1a10' : k < 0.82 ? '#5a3a1e' : k < 0.92 ? '#a8783a' : '#f2d898';
        px(x, y, 1, 1, cor);
      } else if (moldura(x, y)) px(x, y, 1, 1, (Math.floor(y / 4) + (x < 8 ? 0 : 1)) % 2 ? pedra : pedra2);
    }
  // a pedra do meio do arco (a chave) e a soleira
  px(6, 0, 4, 3, pedra2);
  px(7, 1, 2, 1, '#f2c14e');
  px(1, 30, 14, 2, pedra2);
  // o portão de grade levantado (as pontas aparecendo embaixo do arco)
  for (let x = 4; x <= 11; x += 2) px(x, 5, 1, 5, '#3a3430');
  px(3, 9, 10, 1, '#3a3430');
  return c;
}

/** Monta uma porta de dentro: o vão desenhado na parede do fundo, os batentes de pedra e a luz no chão. */
function portaNaParede(pd: { x: number; y: number; fundo: readonly [number, number] }, estilo: SalaRoma['paredeEstilo'] | undefined) {
  const grupo = new THREE.Group();
  grupo.userData.portaDeDentro = { x: pd.x, y: pd.y };
  const ALTO = 2.6;
  const vao = new THREE.Mesh(new THREE.PlaneGeometry(1, ALTO), new THREE.MeshBasicMaterial({ map: textura(telaDaPortaDeDentro(estilo)), transparent: true, alphaTest: 0.5 }));
  vao.geometry.translate(0, ALTO / 2, 0);
  // o plano fica colado na parede do fundo, virado para o vão (de onde se chega)
  const [fx, fz] = pd.fundo;
  vao.position.set(pd.x + 0.5 + fx * 0.48, 0, pd.y + 0.5 + fz * 0.48);
  vao.rotation.y = Math.atan2(-fx, -fz);
  grupo.add(vao);
  // a moldura de fora, na parede de onde se chega: duas pilastras saindo da parede e a verga em cima (de longe
  // e de lado, é ela que mostra que ali tem porta)
  const matBatente = new THREE.MeshBasicMaterial({ color: estilo === 'madeira' ? '#6a4428' : '#efe6d0' });
  const matVerga = new THREE.MeshBasicMaterial({ color: estilo === 'madeira' ? '#5a3820' : '#d8ccb0' });
  const ax = fz !== 0; // a parede corre no sentido x (fundo ao norte ou ao sul)
  const cx = pd.x + 0.5;
  const cz = pd.y + 0.5;
  const face = 0.5 + 0.09; // do meio do vão até o meio da pilastra, para fora da parede
  const caixaEm = (larg: number, alt: number, prof: number, ao: number, y: number, fora: number, mat: THREE.Material) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(ax ? larg : prof, alt, ax ? prof : larg), mat);
    b.position.set(cx + (ax ? ao : -fx * fora), y, cz + (ax ? -fz * fora : ao));
    grupo.add(b);
  };
  for (const lado of [-1, 1]) caixaEm(0.22, 2.5, 0.18, lado * 0.61, 1.25, face, matBatente);
  caixaEm(1.5, 0.3, 0.2, 0, 2.6, face, matVerga);
  caixaEm(0.3, 0.2, 0.24, 0, 2.62, face, new THREE.MeshBasicMaterial({ color: '#c8a040' }));
  // a luz do outro lado no chão, na frente da porta
  const luz = new THREE.Mesh(new THREE.CircleGeometry(0.7, 16), new THREE.MeshBasicMaterial({ color: '#ffd890', transparent: true, opacity: 0.22, depthWrite: false }));
  luz.rotation.x = -Math.PI / 2;
  luz.position.set(pd.x + 0.5 - fx * 0.6, 0.03, pd.y + 0.5 - fz * 0.6);
  grupo.add(luz);
  return grupo;
}

/** O muro do jardim: pedras irregulares cor de areia, com musgo embaixo. */
function telaDoMuro(semente: number) {
  const c = tela(16, 16);
  const g = c.getContext('2d');
  if (!g) return c;
  const s = sorteio(semente);
  g.fillStyle = '#8a8070';
  g.fillRect(0, 0, 16, 16);
  for (let y = 0; y < 16; y += 4)
    for (let x = (y / 4) % 2 ? -3 : 0; x < 16; x += 6) {
      g.fillStyle = ['#c8bca0', '#b8ac90', '#d4c8ac'][Math.floor(s() * 3)]!;
      g.fillRect(x + 1, y + 1, 5, 3);
    }
  g.fillStyle = '#5a7a3a';
  for (let k = 0; k < 6; k++) g.fillRect(Math.floor(s() * 15), 13 + Math.floor(s() * 3), 2, 1);
  return c;
}

/**
 * O CÉU DO JARDIM (09/12/2026, o Lucas: "isso não é jardim... e por que tem um jardim no meio da casa?"): o
 * jardim fica no fundo da casa, sem teto. Atrás do muro baixo aparece o céu da hora (com os ciprestes e os
 * telhados dos vizinhos ao longe), e o chão dele fica com a luz do sol de dia e azulado de noite.
 */
function ceuDoJardim(g: THREE.Group, sala: SalaRoma, abertos: NonNullable<SalaRoma['aoArLivre']>): Interior['janela'] {
  const pinturas: ((f: number) => void)[] = [];
  const ALTO = 9;
  const fundo = (larg: number, semente: number, onde: (m: THREE.Mesh) => void) => {
    const t = tela(Math.round(larg * 16), ALTO * 16);
    const ct = t.getContext('2d');
    const tex = textura(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, ALTO), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    m.renderOrder = -6;
    onde(m);
    g.add(m);
    if (ct)
      pinturas.push((f) => {
        pintarCeuDoJardim(ct, f, semente);
        tex.needsUpdate = true;
      });
  };
  const LONGE = 7;
  for (const [i, q] of abertos.entries()) {
    const norte = q.y0 === 1;
    const leste = q.x1 === sala.w - 2;
    const oeste = q.x0 === 1;
    if (!norte && !leste && !oeste) continue;
    // o lado de fora do muro: o chão de fora (a grama do vizinho, a trilha de terra) e os ciprestes de verdade
    const fx0 = oeste ? -LONGE : q.x0 - 1;
    const fx1 = leste ? sala.w + LONGE : q.x1 + 2;
    const fz0 = norte ? -LONGE : q.y0 - 1;
    const fz1 = q.y1 + 2;
    const fora = tela((fx1 - fx0) * 8, (fz1 - fz0) * 8);
    const cf = fora.getContext('2d');
    if (cf) pintarChaoDeFora(cf, i * 13 + 2);
    const geo = new THREE.PlaneGeometry(fx1 - fx0, fz1 - fz0);
    geo.rotateX(-Math.PI / 2);
    const chaoFora = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textura(fora) }));
    chaoFora.position.set((fx0 + fx1) / 2, -0.03, (fz0 + fz1) / 2);
    chaoFora.renderOrder = -7;
    g.add(chaoFora);
    const s = sorteio(i * 31 + 9);
    const arvore = (x: number, z: number) => {
      const m = movel3d(s() < 0.75 ? 'cipreste' : 'arvore-fruta', x - 0.5, z - 0.5, 0, 0);
      if (m) g.add(m);
    };
    if (norte) for (let x = fx0 + 1.5 + s() * 2; x < fx1 - 1; x += 2.5 + s() * 2.5) arvore(x, -2.2 - s() * 3);
    if (leste) for (let z = fz0 + 2 + s() * 2; z < fz1 - 1; z += 2.5 + s() * 2.5) arvore(sala.w + 2 + s() * 3, z);
    if (oeste) for (let z = fz0 + 2 + s() * 2; z < fz1 - 1; z += 2.5 + s() * 2.5) arvore(-2 - s() * 3, z);
    // bem longe, o céu da hora (com o morro e os telhados dos vizinhos)
    if (norte) fundo(fx1 - fx0, i * 11 + 1, (m) => m.position.set((fx0 + fx1) / 2, ALTO / 2 - 0.6, -LONGE));
  }
  // a luz no chão do jardim
  const luzes = abertos.map((q) => {
    const geo = new THREE.PlaneGeometry(q.x1 - q.x0 + 1, q.y1 - q.y0 + 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0.12, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    m.position.set((q.x0 + q.x1 + 1) / 2, 0.02, (q.y0 + q.y1 + 1) / 2);
    m.renderOrder = -4;
    g.add(m);
    return mat;
  });
  let antes = -1;
  return (f) => {
    if (Math.abs(f - antes) < 0.002) return;
    antes = f;
    for (const p of pinturas) p(f);
    const noite = f >= 0.68;
    for (const l of luzes) {
      l.color.set(noite ? '#1a2850' : f >= 0.6 ? '#ffb070' : '#fff4c8');
      l.opacity = noite ? 0.38 : f >= 0.6 ? 0.16 : 0.12;
    }
  };
}

/** O chão do lado de fora do muro do jardim: grama mais escura, uma trilha de terra e umas moitas. */
function pintarChaoDeFora(c: CanvasRenderingContext2D, semente: number) {
  const W = c.canvas.width;
  const H = c.canvas.height;
  const s = sorteio(semente);
  c.fillStyle = '#4e7a38';
  c.fillRect(0, 0, W, H);
  for (let k = 0; k < (W * H) / 40; k++) {
    c.fillStyle = s() < 0.5 ? '#5a8a42' : '#42692e';
    c.fillRect(Math.floor(s() * W), Math.floor(s() * H), 2 + Math.floor(s() * 3), 1 + Math.floor(s() * 2));
  }
  // a trilha de terra que passa atrás das casas
  const ty = Math.floor(H * 0.35);
  c.fillStyle = '#8a7050';
  c.fillRect(0, ty, W, 10);
  c.fillStyle = '#9a8060';
  for (let x = 0; x < W; x += 7) c.fillRect(x + Math.floor(s() * 4), ty + 2 + Math.floor(s() * 6), 2, 1);
  for (let k = 0; k < W / 30; k++) {
    const x = Math.floor(s() * W);
    const y = Math.floor(s() * H);
    c.fillStyle = '#3a5a2a';
    c.fillRect(x, y, 7, 4);
    c.fillStyle = '#5a8a3e';
    c.fillRect(x + 1, y, 4, 2);
  }
}

/** Pinta o céu de trás do jardim na hora f: o céu, as nuvens (ou as estrelas), o morro, os telhados e os ciprestes. */
function pintarCeuDoJardim(c: CanvasRenderingContext2D, f: number, semente: number) {
  const W = c.canvas.width;
  const H = c.canvas.height;
  const s = sorteio(semente * 97 + 3);
  const noite = f >= 0.68;
  const tarde = f >= 0.6 && !noite;
  const r = (x: number, y: number, w: number, h: number, cor: string) => {
    c.fillStyle = cor;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  r(0, 0, W, H, corDoCeu(f));
  // a faixa mais clara perto do horizonte
  r(0, H * 0.42, W, H * 0.3, noite ? '#1e2850' : tarde ? '#e8a070' : '#a8d4ec');
  if (noite) {
    for (let k = 0; k < W / 6; k++) r(s() * W, s() * H * 0.5, 1, 1, s() < 0.3 ? '#ffffff' : '#c8d0f0');
  } else {
    // as nuvens: blocos brancos empilhados
    for (let k = 0; k < Math.max(2, W / 60); k++) {
      const nx = s() * W;
      const ny = 8 + s() * H * 0.3;
      const cor = tarde ? '#f8d0b0' : '#f4f8fc';
      r(nx, ny, 22, 5, cor);
      r(nx + 5, ny - 4, 12, 4, cor);
      r(nx + 3, ny + 5, 18, 1, tarde ? '#d8a080' : '#d8e4ec');
    }
  }
  const base = H * 0.78;
  // o morro ao longe
  const morro = noite ? '#1a2a2a' : tarde ? '#7a6a4a' : '#7a9a6a';
  for (let x = 0; x < W; x += 2) {
    const h = 12 + Math.sin(x * 0.02 + semente) * 6 + Math.sin(x * 0.07) * 3;
    r(x, base - h, 2, h + 2, morro);
  }
  // os telhados dos vizinhos (telha vermelha) e os ciprestes na frente deles
  let x = s() * 20;
  while (x < W) {
    const w = 24 + s() * 30;
    const h = 8 + s() * 10;
    r(x, base - h, w, h + 4, noite ? '#3a3a48' : tarde ? '#d0a880' : '#e4d4b4');
    const telha = noite ? '#4a2a2a' : '#a8503a';
    r(x - 2, base - h - 4, w + 4, 3, telha);
    r(x - 1, base - h - 1, w + 2, 1, noite ? '#2a1a1a' : '#7a3a2a');
    if (s() < 0.6) r(x + w * 0.3, base - h + 3, 3, 4, noite ? '#f8d070' : '#3a2a20');
    x += w + 4 + s() * 18;
    if (s() < 0.7) {
      const ch = 26 + s() * 18;
      const cx = x - 2;
      const verde = noite ? '#0e1a14' : '#2e4a2a';
      for (let k = 0; k < ch; k++) {
        const larg = Math.max(1, Math.round(Math.sin((k / ch) * Math.PI) * 4));
        r(cx - larg, base - k, larg * 2 + 1, 1, verde);
      }
      r(cx, base - 2, 1, 4, '#4a3020');
    }
  }
  r(0, base, W, H - base, noite ? '#141e18' : '#4a6a3a');
}


/** Quão alta fica a parede abaixada (em quadradinhos): um rodapé, para ver o gladiador inteiro. */
export const PAREDE_CORTADA = 0.4;

/**
 * As fileiras de parede que tapam o gladiador: toda fileira cuja frente (a face do sul, em z + 1) fica na
 * frente do pé dele. (08/12/2026: antes era `z > pé + 0.2`; com o pé em y + 0.8, a fileira logo ao sul
 * ficava em pé, e nas casas a parede tem 4,6 de altura: tapava a tela inteira.)
 */
export const tapaOPe = (zFileira: number, zHeroi: number) => zFileira + 1 > zHeroi + 0.02;

/** Abaixa as paredes que ficam entre a câmera (no sul) e o gladiador, devagar. */
export function cortarFrente(i: Interior, zHeroi: number) {
  for (const f of i.fileiras) {
    const alvo = tapaOPe(f.z, zHeroi) ? Math.min(1, PAREDE_CORTADA / (f.alto ?? ALTO_DA_PAREDE)) : 1;
    f.m.scale.y += (alvo - f.m.scale.y) * 0.2;
  }
}

/** O quanto o cômodo onde ele não está escurece (0 = nada; o véu nunca fica preto: a planta continua se lendo). */
export const VEU_DO_COMODO = 0.62;

/**
 * Os véus dos cômodos (a casa grande): o cômodo onde ele está (x, y no chão da sala) clareia, os outros escurecem,
 * devagar. Fora de todo cômodo (no corredor, na porta) ficam todos um pouco escuros. `passo`: o quanto anda neste
 * quadro (0 a 1).
 */
export function velarComodos(i: Interior, x: number, y: number, passo = 0.12) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  for (const v of i.veus ?? []) {
    const aqui = xi >= v.x0 && xi <= v.x1 && yi >= v.y0 && yi <= v.y1;
    v.k += ((aqui ? 0 : VEU_DO_COMODO) - v.k) * passo;
    if (Math.abs(v.k) < 0.005) v.k = 0;
    v.m.visible = v.k > 0;
    (v.m.material as THREE.MeshBasicMaterial).opacity = v.k;
  }
}

/**
 * A parede entre a câmera e ele abaixa (20/12/2026, o Lucas: "dentro de casa o herói some"). Antes só as fileiras
 * ao sul abaixavam (a câmera ficava sempre no sul); com a câmera dando a volta, cada bloco de parede que fica na
 * faixa entre ele (hx, hz) e a câmera (cx, cz) desce até o rodapé, devagar, e sobe de volta quando sai da faixa.
 * Devolve quantos blocos estão abaixando (os testes conferem).
 */
export function abaixarParedesNaFrente(i: Interior, hx: number, hz: number, cx: number, cz: number, passo = 0.2, largura = 1.35) {
  const dx = cx - hx;
  const dz = cz - hz;
  const dist = Math.hypot(dx, dz);
  const ux = dist > 0.01 ? dx / dist : 0;
  const uz = dist > 0.01 ? dz / dist : 1;
  const mm = new THREE.Matrix4();
  let baixos = 0;
  for (const f of i.fileiras) {
    if (!f.cel || !(f.m as THREE.InstancedMesh).isInstancedMesh) continue;
    const alto = f.alto ?? ALTO_DA_PAREDE;
    if (alto <= 1.3) continue; // o muro baixo do jardim não tapa ninguém
    const malha = f.m as THREE.InstancedMesh;
    const k = (f.k ??= new Float32Array(f.cel.length).fill(1));
    const corte = Math.min(1, PAREDE_CORTADA / alto);
    let mudou = false;
    f.cel.forEach((x, n) => {
      const vx = x + 0.5 - hx;
      const vz = f.z + 0.5 - hz;
      const ao = vx * ux + vz * uz;
      const lado = Math.abs(vx * uz - vz * ux);
      const tapa = ao > -0.55 && ao < dist + 0.5 && lado < largura;
      const alvo = tapa ? corte : 1;
      if (tapa) baixos++;
      const antes = k[n]!;
      let agora = antes + (alvo - antes) * passo;
      if (Math.abs(agora - alvo) < 0.004) agora = alvo;
      if (agora === antes) return;
      k[n] = agora;
      mm.makeScale(1, alto * agora, 1).setPosition(x + 0.5, 0, f.z + 0.5);
      malha.setMatrixAt(n, mm);
      mudou = true;
    });
    if (mudou) {
      malha.instanceMatrix.needsUpdate = true;
    }
  }
  return baixos;
}

export type { TipoMovel };
