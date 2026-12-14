import * as THREE from 'three';
import type { Predio } from '@/game/roma/romaNova';
import { PX } from './desenhoRoma';
import { Obra, rgb, SOMBRA } from './obra3d';
import { escurecer } from './pixel3d';

/**
 * O TABULÁRIO E O OBSERVATÓRIO ANTIGOS (14/12/2026, o pedido: "o Tabulário com o jeito de pedra romana antiga,
 * colunas e portas de bronze; o Observatório com a cúpula antiga"). Os dois tinham virado prédio moderno de
 * vidro (06/12) e pareciam escritório. Agora:
 *
 * - o TABULÁRIO DA LEI é o arquivo de pedra de verdade (como o Tabularium do Capitólio): embaixo, o paredão de
 *   tufo em blocos grandes, com as janelinhas de grade e a PORTA DE BRONZE de duas folhas, entre colunas e com o
 *   frontão por cima; em cima, a galeria de arcos com as meias-colunas, a faixa de bronze com o nome e o telhado
 *   baixo de telha;
 * - o OBSERVATÓRIO é a torre antiga dos astrônomos (como a Torre dos Ventos): o pódio de mármore com a
 *   escadaria, as alas baixas com as janelas altas, a torre de oito lados com as colunas em volta, a faixa das
 *   constelações e a CÚPULA de bronze com a fresta (fechada desde o Eclipse) e o sininho na trava.
 *
 * Por dentro nada muda (as plantas e as salas da história continuam as mesmas). Cada um numa malha só.
 */

/** O que o predios3d empresta (os degraus e a cúpula de sempre). */
export interface Ajudas {
  degraus: (obra: Obra, x0: number, x1: number, z1: number, base: number, n?: number, cor?: string) => void;
  cupula: (obra: Obra, p: Predio, x: number, y: number, z: number, r: number, opcoes?: { fresta?: boolean; achatada?: number }) => void;
}

/** A pedra em blocos (o tufo de baixo, o travertino de cima). */
function blocos(c: CanvasRenderingContext2D, w: number, h: number, cor: string, linha: string, alto = 8, larg = 20) {
  c.fillStyle = cor;
  c.fillRect(0, 0, w, h);
  c.fillStyle = linha;
  for (let y = 0; y < h; y += alto) {
    c.fillRect(0, y, w, 1);
    for (let x = (y / alto) % 2 ? 0 : larg / 2; x < w; x += larg) c.fillRect(x, y, 1, alto);
  }
}

/** A porta de bronze de duas folhas (com os cravos e as argolas), com o pé em `pe`. */
function portaDeBronze(c: CanvasRenderingContext2D, cx: number, pe: number, larg: number, alto: number) {
  const x = Math.round(cx - larg / 2);
  const y = pe - alto;
  // a moldura de mármore
  c.fillStyle = '#ece6d6';
  c.fillRect(x - 3, y - 3, larg + 6, alto + 3);
  c.fillStyle = '#7a5428';
  c.fillRect(x, y, larg, alto);
  c.fillStyle = '#b8863a';
  c.fillRect(x + 1, y + 1, larg / 2 - 2, alto - 2);
  c.fillRect(x + larg / 2 + 1, y + 1, larg / 2 - 2, alto - 2);
  // os quadros e os cravos de cada folha
  c.fillStyle = '#8a6228';
  for (const fx of [x + 3, x + larg / 2 + 3])
    for (let k = 0; k < 3; k++) c.fillRect(fx, y + 4 + k * Math.floor((alto - 6) / 3), larg / 2 - 6, Math.floor((alto - 6) / 3) - 3);
  c.fillStyle = '#e8c060';
  for (const fx of [x + 2, x + larg - 3]) for (let yy = y + 3; yy < pe - 2; yy += 5) c.fillRect(fx, yy, 1, 1);
  // as duas argolas
  c.fillStyle = '#3a2a14';
  c.fillRect(x + larg / 2 - 4, y + Math.round(alto * 0.55), 3, 3);
  c.fillRect(x + larg / 2 + 1, y + Math.round(alto * 0.55), 3, 3);
}

/** Uma parede pintada de a até b (de y0 a y1). */
function parede(obra: Obra, a: [number, number], b: [number, number], y0: number, y1: number, sombra: number, pintar: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const larg = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ped = obra.pedaco(Math.max(8, Math.round(larg * PX)), Math.max(8, Math.round((y1 - y0) * PX)), pintar);
  obra.quadP([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], ped, sombra);
}

/** O telhado baixo de quatro águas, de telha (com a cumeeira de leste a oeste). */
function telhadoBaixo(obra: Obra, x0: number, x1: number, z0: number, z1: number, topo: number, cor: string) {
  const b = 0.3;
  const X0 = x0 - b;
  const X1 = x1 + b;
  const Z0 = z0 - b;
  const Z1 = z1 + b;
  const meio = (z0 + z1) / 2;
  const cume = topo + Math.min(1.1, (z1 - z0) * 0.22);
  const r0 = x0 + (z1 - z0) / 2;
  const r1 = Math.max(r0, x1 - (z1 - z0) / 2);
  const telha = (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.fillStyle = cor;
    c.fillRect(0, 0, w, h);
    c.fillStyle = escurecer(cor, 0.78);
    for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 1, h);
    for (let y = 3; y < h; y += 6) c.fillRect(0, y, w, 1);
    c.fillStyle = escurecer(cor, 1.12);
    for (let x = 2; x < w; x += 5) c.fillRect(x, 0, 1, h);
  };
  const ped = obra.pedaco(Math.round((X1 - X0) * PX), Math.round(((z1 - z0) / 2 + b) * PX * 1.1), telha);
  const L = X1 - X0;
  obra.quadP([X0, topo, Z1], [X1, topo, Z1], [r1, cume, meio], [r0, cume, meio], ped, 1, [0, 0, 1, 0, (r1 - X0) / L, 1, (r0 - X0) / L, 1]);
  obra.quadP([X1, topo, Z0], [X0, topo, Z0], [r0, cume, meio], [r1, cume, meio], ped, SOMBRA.fundo, [0, 0, 1, 0, (X1 - r0) / L, 1, (X1 - r1) / L, 1]);
  const ponta = obra.pedaco(Math.round((Z1 - Z0) * PX), Math.round(((z1 - z0) / 2 + b) * PX * 1.1), telha);
  obra.triP([X1, topo, Z1], [X1, topo, Z0], [r1, cume, meio], [0, 0, 1, 0, 0.5, 1], ponta, SOMBRA.leste);
  obra.triP([X0, topo, Z0], [X0, topo, Z1], [r0, cume, meio], [0, 0, 1, 0, 0.5, 1], ponta, SOMBRA.oeste);
  obra.caixaDe(r0 - 0.05, cume - 0.05, meio - 0.12, r1 + 0.05, cume + 0.08, meio + 0.12, escurecer(cor, 0.7));
}

// ================================================================ O TABULÁRIO DA LEI
export function montarTabulario(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, chao: number, frenteChao: number, aj: Ajudas) {
  const TUFO = '#b9ab88';
  const TUFO_L = '#958866';
  const TRAV = '#e6dcc4';
  const BRONZE = '#b8863a';
  const porta = p.porta !== undefined ? p.porta + 0.5 : (x0 + x1) / 2;
  const b0 = chao;
  const b1 = frenteChao + 2.6; // o paredão de tufo
  const g0 = b1 + 0.3; // a galeria de arcos
  const g1 = g0 + 2.3;
  const larg = x1 - x0;
  const fundo = z1 - z0;
  const pe = (y: number) => Math.round((b1 - y) * PX);
  // 1. O PAREDÃO DE TUFO (os quatro lados), com as janelinhas de grade e a porta de bronze na frente
  const embaixo = (lado: 'frente' | 'fundo' | 'lado', comp: number) => (c: CanvasRenderingContext2D, w: number, h: number) => {
    blocos(c, w, h, TUFO, TUFO_L, 10, 26);
    // as pedras de canto mais claras (o paredão parece forte)
    c.fillStyle = escurecer(TUFO, 1.06);
    for (let y = 0; y < h; y += 20) {
      c.fillRect(0, y, 10, 10);
      c.fillRect(w - 10, y + 10, 10, 10);
    }
    const chaoPx = pe(frenteChao);
    // as janelinhas altas de grade, em fila
    const n = Math.max(2, Math.round(comp / 2.4));
    for (let k = 0; k < n; k++) {
      const jx = Math.round(((k + 0.5) / n) * w);
      if (lado === 'frente' && Math.abs(jx - (porta - x0) * PX) < 52) continue;
      c.fillStyle = '#2a2420';
      c.fillRect(jx - 4, chaoPx - 30, 8, 12);
      c.fillRect(jx - 3, chaoPx - 31, 6, 1);
      c.fillStyle = '#6a5a40';
      for (let g = 0; g < 3; g++) c.fillRect(jx - 3 + g * 3, chaoPx - 30, 1, 12);
      c.fillStyle = escurecer(TRAV, 0.95);
      c.fillRect(jx - 5, chaoPx - 18, 10, 2);
    }
    if (lado === 'frente') portaDeBronze(c, (porta - x0) * PX, chaoPx, 26, 34);
    if (lado === 'fundo') {
      // a portinha dos fundos (de ferro), por onde entram as tábuas para o depósito
      c.fillStyle = '#4a4440';
      c.fillRect(Math.round(w * 0.7) - 7, chaoPx - 22, 14, 22);
      c.fillStyle = '#2a2622';
      c.fillRect(Math.round(w * 0.7) - 1, chaoPx - 22, 1, 22);
    }
    // o rodapé úmido e a faixa de travertino em cima
    c.fillStyle = 'rgba(40,30,20,0.16)';
    c.fillRect(0, chaoPx - 4, w, h - chaoPx + 4);
    c.fillStyle = TRAV;
    c.fillRect(0, 0, w, 4);
  };
  parede(obra, [x0, z1], [x1, z1], b0, b1, SOMBRA.frente, embaixo('frente', larg));
  parede(obra, [x1, z1], [x1, z0], b0, b1, SOMBRA.leste, embaixo('lado', fundo));
  parede(obra, [x0, z0], [x0, z1], b0, b1, SOMBRA.oeste, embaixo('lado', fundo));
  parede(obra, [x1, z0], [x0, z0], b0, b1, SOMBRA.fundo, embaixo('fundo', larg));
  obra.caixaDe(x0 - 0.06, b0, z0 - 0.06, x1 + 0.06, frenteChao + 0.35, z1 + 0.06, escurecer(TUFO, 0.85));
  // a cornija de travertino entre o paredão e a galeria
  obra.caixaDe(x0 - 0.12, b1, z0 - 0.12, x1 + 0.12, g0, z1 + 0.12, TRAV);
  // 2. A ENTRADA: as duas colunas de cada lado da porta de bronze e o frontão por cima
  for (const dx of [-1.25, 1.25]) obra.coluna(porta + dx, z1 + 0.18, frenteChao, b1 - 0.05, 0.17, '#efe8d8');
  const fy = b1 - 0.05;
  obra.caixaDe(porta - 1.7, fy - 0.3, z1, porta + 1.7, fy, z1 + 0.4, TRAV);
  const tri = obra.pedaco(56, 18, (c, w, h) => {
    c.fillStyle = TRAV;
    c.fillRect(0, 0, w, h);
    c.fillStyle = escurecer(TRAV, 0.82);
    c.beginPath();
    c.moveTo(5, h - 2);
    c.lineTo(w / 2, 3);
    c.lineTo(w - 5, h - 2);
    c.fill();
    // a balança da Lei, de bronze, no meio do frontão
    c.fillStyle = BRONZE;
    c.fillRect(w / 2 - 1, 7, 2, 8);
    c.fillRect(w / 2 - 8, 8, 16, 1);
    c.fillRect(w / 2 - 9, 11, 4, 1);
    c.fillRect(w / 2 + 5, 11, 4, 1);
  });
  obra.triP([porta - 1.8, fy, z1 + 0.42], [porta + 1.8, fy, z1 + 0.42], [porta, fy + 1.0, z1 + 0.42], [0, 0, 1, 0, 0.5, 1], tri, SOMBRA.frente);
  obra.quad([porta - 1.8, fy, z1 + 0.42], [porta, fy + 1.0, z1 + 0.42], [porta, fy + 1.0, z1 - 0.05], [porta - 1.8, fy, z1 - 0.05], rgb('#8a8a90', 0.85));
  obra.quad([porta, fy + 1.0, z1 + 0.42], [porta + 1.8, fy, z1 + 0.42], [porta + 1.8, fy, z1 - 0.05], [porta, fy + 1.0, z1 - 0.05], rgb('#8a8a90', 0.95));
  // 3. A GALERIA DE ARCOS (um pouco para dentro), com as meias-colunas na frente de cada pilar
  const r = 0.35;
  const X0 = x0 + r;
  const X1 = x1 - r;
  const Z0 = z0 + r;
  const Z1 = z1 - r;
  const arcos = (comp: number) => (c: CanvasRenderingContext2D, w: number, h: number) => {
    blocos(c, w, h, TRAV, escurecer(TRAV, 0.88), 8, 18);
    const n = Math.max(2, Math.round(comp / 1.5));
    const passo = w / n;
    for (let k = 0; k < n; k++) {
      const cx = Math.round((k + 0.5) * passo);
      const aw = Math.round(passo * 0.56);
      const topoArco = 8 + Math.round(aw / 2);
      // o vão do arco (escuro, com a sombra de dentro) e as aduelas em volta
      c.fillStyle = escurecer(TRAV, 0.8);
      c.fillRect(cx - aw / 2 - 2, topoArco - 2, aw + 4, h - topoArco + 2);
      c.beginPath();
      c.arc(cx, topoArco, aw / 2 + 2, Math.PI, 0);
      c.fill();
      c.fillStyle = '#2e2a26';
      c.fillRect(cx - aw / 2, topoArco, aw, h - topoArco - 4);
      c.beginPath();
      c.arc(cx, topoArco, aw / 2, Math.PI, 0);
      c.fill();
      // a luz que entra pelo outro lado da galeria
      c.fillStyle = '#5a4e40';
      c.fillRect(cx - aw / 2 + 2, h - 14, aw - 4, 10);
      // o parapeito
      c.fillStyle = escurecer(TRAV, 0.92);
      c.fillRect(cx - aw / 2, h - 10, aw, 6);
    }
  };
  parede(obra, [X0, Z1], [X1, Z1], g0, g1, SOMBRA.frente, arcos(X1 - X0));
  parede(obra, [X1, Z1], [X1, Z0], g0, g1, SOMBRA.leste, arcos(Z1 - Z0));
  parede(obra, [X0, Z0], [X0, Z1], g0, g1, SOMBRA.oeste, arcos(Z1 - Z0));
  parede(obra, [X1, Z0], [X0, Z0], g0, g1, SOMBRA.fundo, arcos(X1 - X0));
  const n = Math.max(2, Math.round((X1 - X0) / 1.5));
  for (let k = 0; k <= n; k++) {
    const x = X0 + ((X1 - X0) * k) / n;
    obra.coluna(x, Z1 + 0.12, g0, g1, 0.13, '#f2ecdc');
    obra.coluna(x, Z0 - 0.12, g0, g1, 0.11, '#e8e0cc');
  }
  // 4. A FAIXA DE BRONZE com o nome (TABVLARIVM, em letras de traço) e a cornija em cima
  const faixa = obra.pedaco(Math.round((X1 - X0) * PX), 10, (c, w, h) => {
    c.fillStyle = escurecer(TRAV, 0.96);
    c.fillRect(0, 0, w, h);
    c.fillStyle = BRONZE;
    const letras = 'TABVLARIVM';
    const lw = 7;
    const ini = Math.round(w / 2 - (letras.length * lw) / 2);
    for (let i = 0; i < letras.length; i++) {
      const lx = ini + i * lw;
      c.fillRect(lx, 2, 5, 1);
      c.fillRect(lx + 2, 2, 1, 6);
      if (i % 2) c.fillRect(lx, 7, 5, 1);
    }
  });
  obra.quadP([X0, g1, Z1 + 0.02], [X1, g1, Z1 + 0.02], [X1, g1 + 0.55, Z1 + 0.02], [X0, g1 + 0.55, Z1 + 0.02], faixa, SOMBRA.frente);
  obra.caixaDe(X0, g1, Z0, X1, g1 + 0.55, Z1, escurecer(TRAV, 0.94));
  obra.caixaDe(X0 - 0.15, g1 + 0.55, Z0 - 0.15, X1 + 0.15, g1 + 0.72, Z1 + 0.15, TRAV);
  // 5. O TELHADO BAIXO de telha
  telhadoBaixo(obra, X0, X1, Z0, Z1, g1 + 0.72, p.telhado);
  // a escadaria larga da frente (o mapa já tem os degraus na rua)
  aj.degraus(obra, porta - 2.4, porta + 2.4, z1, frenteChao, 2, '#d8cfb8');
}

// ================================================================ O OBSERVATÓRIO
export function montarObservatorioAntigo(obra: Obra, p: Predio, x0: number, x1: number, z0: number, z1: number, chao: number, frenteChao: number, aj: Ajudas) {
  const MARMORE = '#ece4d2';
  const LINHA = '#cfc4ac';
  const porta = p.porta !== undefined ? p.porta + 0.5 : (x0 + x1) / 2;
  // o pódio alto (14/12: mais alto, para a escadaria da frente aparecer de verdade)
  const base = frenteChao + 0.8;
  const alas = base + 2.4;
  const larg = x1 - x0;
  const fundo = z1 - z0;
  // 1. O PÓDIO de mármore, com a moldura, e a escadaria na frente da porta
  obra.caixaDe(x0, chao, z0, x1, base, z1, '#d8cfba');
  obra.caixaDe(x0 - 0.08, base - 0.12, z0 - 0.08, x1 + 0.08, base, z1 + 0.08, MARMORE);
  // a escadaria inteira (14/12, "os degraus pareciam cortados"): cada degrau vai do chão da rua até a sua altura
  // (nada de laje boiando), o último chega no alto do pódio, e as duas muretas de mármore fecham os lados
  {
    const n = 4;
    const fundoDegrau = 0.3;
    const passo = (base - frenteChao) / n;
    const a0 = porta - 2.2;
    const a1 = porta + 2.2;
    for (let k = 0; k < n; k++) {
      const topoK = frenteChao + passo * (k + 1);
      const frenteK = z1 + (n - k) * fundoDegrau;
      obra.caixaDe(a0, frenteChao - 0.05, z1, a1, topoK, frenteK, ['#c4baa2', '#d4cab4', '#e2dac6', '#efe8d6'][k]!);
      // a quina gasta de cada degrau (a linha escura embaixo do bico): é o que faz o degrau aparecer de cima
      obra.caixaDe(a0, topoK - passo * 0.45, frenteK, a1, topoK - passo * 0.3, frenteK + 0.015, '#a89c84');
    }
    for (const [m0, m1] of [[a0 - 0.32, a0], [a1, a1 + 0.32]] as const) {
      obra.caixaDe(m0, frenteChao - 0.05, z1, m1, base + 0.22, z1 + n * fundoDegrau + 0.04, MARMORE);
      obra.caixaDe(m0 - 0.03, base + 0.22, z1, m1 + 0.03, base + 0.3, z1 + n * fundoDegrau + 0.07, LINHA);
    }
  }
  // 2. AS ALAS BAIXAS (a caixa inteira), com as janelas altas e estreitas e a porta de bronze
  const pe = Math.round((alas - base) * PX);
  const ala = (frente: boolean, comp: number) => (c: CanvasRenderingContext2D, w: number, h: number) => {
    blocos(c, w, h, MARMORE, LINHA, 8, 22);
    const n = Math.max(2, Math.round(comp / 1.8));
    for (let k = 0; k < n; k++) {
      const jx = Math.round(((k + 0.5) / n) * w);
      if (frente && Math.abs(jx - (porta - x0) * PX) < 36) continue;
      c.fillStyle = '#1e2234';
      c.fillRect(jx - 3, 12, 6, 20);
      c.beginPath();
      c.arc(jx, 12, 3, Math.PI, 0);
      c.fill();
      // a estrelinha pintada em cima de cada janela (é a casa de quem olha o céu)
      c.fillStyle = '#d8a830';
      c.fillRect(jx - 1, 4, 2, 2);
    }
    if (frente) portaDeBronze(c, (porta - x0) * PX, pe, 22, 30);
    c.fillStyle = escurecer(MARMORE, 0.9);
    c.fillRect(0, 0, w, 3);
  };
  parede(obra, [x0, z1], [x1, z1], base, alas, SOMBRA.frente, ala(true, larg));
  parede(obra, [x1, z1], [x1, z0], base, alas, SOMBRA.leste, ala(false, fundo));
  parede(obra, [x0, z0], [x0, z1], base, alas, SOMBRA.oeste, ala(false, fundo));
  parede(obra, [x1, z0], [x0, z0], base, alas, SOMBRA.fundo, ala(false, larg));
  // as pilastras nos cantos e a laje com a balaustrada (o terraço de olhar o céu em volta da torre)
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]] as const) obra.caixa(x, (base + alas) / 2, z, 0.3, alas - base, 0.3, '#f4eee2');
  obra.caixaDe(x0 - 0.1, alas, z0 - 0.1, x1 + 0.1, alas + 0.22, z1 + 0.1, MARMORE);
  for (const [a0, a1, b0, b1] of [[x0, x1, z1 - 0.12, z1], [x0, x1, z0, z0 + 0.12], [x0, x0 + 0.12, z0, z1], [x1 - 0.12, x1, z0, z1]] as const)
    obra.caixaDe(a0, alas + 0.22, b0, a1, alas + 0.6, b1, '#e4dcc8');
  // 3. A TORRE DE OITO LADOS no meio, com a faixa das constelações e as colunas em volta
  const cx = (x0 + x1) / 2;
  const cz = z0 + fundo * 0.45;
  const R = Math.min(larg, fundo) * 0.3;
  const t0 = alas + 0.22;
  const t1 = t0 + 3.4;
  const volta = Math.round(Math.PI * 2 * R * PX * 0.75);
  const torre = obra.pedaco(volta, Math.round((t1 - t0) * PX), (c, w, h) => {
    blocos(c, w, h, MARMORE, LINHA, 8, 16);
    // a faixa das constelações lá em cima (azul da noite, com as estrelas de ouro)
    c.fillStyle = '#26304e';
    c.fillRect(0, 4, w, 10);
    c.fillStyle = '#e8c060';
    for (let x = 3; x < w; x += 7) c.fillRect(x, 6 + ((x * 3) % 6), 1, 1);
    // as janelas compridas de cada lado (uma por face)
    for (let k = 0; k < 8; k++) {
      const jx = Math.round(((k + 0.5) / 8) * w);
      c.fillStyle = '#1a1e2c';
      c.fillRect(jx - 2, 22, 4, 18);
      c.fillStyle = escurecer(MARMORE, 0.86);
      c.fillRect(jx - 3, 40, 6, 2);
    }
  });
  const cil = new THREE.CylinderGeometry(R, R * 1.04, t1 - t0, 8, 1, true);
  obra.geoP(cil, new THREE.Matrix4().makeTranslation(cx, (t0 + t1) / 2, cz).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 8)), torre, 0.95);
  cil.dispose();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    obra.coluna(cx + Math.sin(a) * (R + 0.55), cz + Math.cos(a) * (R + 0.55), t0, t0 + 2.2, 0.13);
  }
  // a viga redonda em cima das colunas (o pórtico em volta da torre) e a cornija da torre
  obra.cilindro(cx, cz, t0 + 2.2, t0 + 2.42, R + 0.75, R + 0.75, 16, '#e8e0cc', { tampa: false });
  obra.cilindro(cx, cz, t1, t1 + 0.22, R * 1.12, R * 1.12, 16, '#e0d6c0', { tampa: true });
  // 4. A CÚPULA de bronze com a fresta (fechada desde o Eclipse) e o sininho na trava
  aj.cupula(obra, p, cx, t1 + 0.22, cz, R * 0.98, { fresta: true });
  obra.caixa(cx, t1 + 0.22 + R * 0.98 + 0.24, cz, 0.18, 0.22, 0.18, '#d8a830');
}
