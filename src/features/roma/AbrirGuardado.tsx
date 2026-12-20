import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Guardado, ItemGuardado } from '@/game/roma/romaNova';
import { foiLido, livrosDaPrateleira, type Livro } from '@/game/roma/livrosDaEstante';
import { corDoRecheio } from '@/game/roma/guardadosDaCasa';
import { tocar } from '@/ui/somHistoria';
import Icone from '@/ui/pixel/Icones';
import { BRONZE, CREME, FERRO, MAD_ESC, ci, ciDeitado, cx, brilho, encherPrateleira, livroEmPe, matsCaixa } from './moveis3d/pecas';
import { sorteio } from './pixel3d';
import { descartar } from './descartar3d';
import LeitorDeLivro from './LeitorDeLivro';
import { MiniPrateleira, PrateleiraDeLombadas } from './Lombadas';

/**
 * O MÓVEL DE PERTO EM 3D (07/12/2026, pedido do Lucas: "quando você abre, ele tem que estar 3D e bem
 * detalhado, com animação e efeito sonoro, e bem bonitão"). A cidade some e fica só o móvel, grande:
 * - gaveteiro: cada gaveta desliza para fora e mostra o que tem dentro;
 * - baú: a tampa abre na dobradiça; a bandeja de cima levanta e mostra o fundo;
 * - estante: sem cortina (10/12/2026, o Lucas: "estante de verdade, cheia de livros"): tocar numa prateleira
 *   chega perto dela, tocar num livro abre o livro para ler (LeitorDeLivro.tsx);
 * - despensa: cada portinha abre girando.
 * Arrastar o dedo gira o móvel um pouco. Tocar numa coisa guardada: ela pula e aparece o que é.
 * Tudo montado em peças 3D (nada de emoji).
 */

interface Parte {
  /** O que se mexe (gaveta, tampa, porta; a prateleira da estante não se mexe, a câmera chega perto) e como. */
  mexe: THREE.Object3D;
  jeito: 'gaveta' | 'tampa' | 'bandeja' | 'prateleira' | 'porta';
  alvo: number;
  prog: number;
  /** Onde estão as coisas dessa parte (para só poder pegar com ela aberta). */
  itens: THREE.Object3D[];
  /**
   * Para onde a câmera vai com a parte aberta (08/12/2026, o Lucas: "não dá para ver o que tem na gaveta de
   * cima" e "no baú, depois que a bandeja sobe, não aparece nada"): o meio das coisas dela (no móvel, já
   * aberta), o quanto a câmera olha de cima (radianos) e a distância (vezes a largura do móvel).
   */
  vista: { foco: THREE.Vector3; elev: number; perto: number };
  /** Na estante: os livros da prateleira (cada um com o Livro em userData.livro). */
  livros?: THREE.Object3D[];
}

/** A câmera de longe, vendo o móvel inteiro, e a de perto, olhando a parte aberta. */
export interface VistaGuardado {
  foco: THREE.Vector3;
  elev: number;
  dist: number;
}

/**
 * Para onde a câmera olha: a parte aberta por último que ainda está aberta (olhando de cima para dentro
 * dela) ou, com tudo fechado, o móvel inteiro.
 */
export function vistaDoGuardado(partes: Pick<Parte, 'alvo' | 'vista'>[], ordem: number[], geral: VistaGuardado, largo: number): VistaGuardado {
  for (let i = ordem.length - 1; i >= 0; i--) {
    const p = partes[ordem[i]!];
    if (p && p.alvo === 1) return { foco: p.vista.foco, elev: p.vista.elev, dist: Math.max(1.5, largo * p.vista.perto) };
  }
  return geral;
}

// ------------------------------------------------------------------ as coisas guardadas em 3D
const COR_ITEM = ['#a83a2a', '#3a6a9a', '#4a7a3a', '#c8962a', '#6a3a7a'];

function estrela(g: THREE.Group, cor: string) {
  const sh = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? 0.045 : 0.1;
    const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
    if (k === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, matsCaixa(cor, 'metal')[2]!);
  m.position.y = 0.01;
  g.add(m);
}

function bola(g: THREE.Group, r: number, x: number, y: number, z: number, cor: string, lados = 8) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, lados > 8 ? 1 : 0), matsCaixa(cor, 'liso')[4]!);
  m.position.set(x, y + r, z);
  g.add(m);
  return m;
}

/** Os desenhos dos objetos da história (10/12/2026) que usam a forma 3D de um desenho que já existe. */
const FORMA_IGUAL: Record<string, string> = { 'chave-pequena': 'chave', 'chave-velha': 'chave', 'molho-chaves': 'chave', pedrinha: 'pedra', carta: 'pagina', bilhete: 'pagina', 'livro-copia': 'livro', caderno: 'livro' };

/** Monta a coisa guardada pelo desenho dela (o nome em Icones.tsx). Cabe num quadrado de ~0.25. */
function coisa3d(it: ItemGuardado, k: number): THREE.Group {
  const g = new THREE.Group();
  const cor = COR_ITEM[k % COR_ITEM.length]!;
  switch (FORMA_IGUAL[it.icone] ?? it.icone) {
    case 'livro':
      cx(g, 0.22, 0.06, 0.28, 0, 0, 0, cor, 'pano');
      cx(g, 0.2, 0.045, 0.26, 0.01, 0.008, 0, CREME, 'pano');
      cx(g, 0.02, 0.07, 0.03, 0.06, 0.02, 0.14, '#d8a838');
      break;
    case 'pagina':
      for (let i = 0; i < 3; i++) cx(g, 0.2, 0.012, 0.15, (i - 1) * 0.01, i * 0.012, (i - 1) * 0.012, i === 2 ? '#f4ecd8' : '#e8dcc0', 'pano');
      ci(g, 0.03, 0.03, 0.012, 0.04, 0.036, 0.02, '#a83a2a');
      cx(g, 0.012, 0.004, 0.17, -0.03, 0.037, 0, '#8a6a3a');
      break;
    case 'moeda':
      for (let i = 0; i < 3; i++) ci(g, 0.05, 0.05, 0.014, (i % 2) * 0.012, i * 0.015, 0, '#e0b040', 'metal', 14);
      ci(g, 0.05, 0.05, 0.014, 0.09, 0, 0.03, '#c8962a', 'metal', 14);
      break;
    case 'chave': {
      cx(g, 0.18, 0.02, 0.025, 0.02, 0, 0, BRONZE, 'metal');
      cx(g, 0.03, 0.02, 0.05, 0.09, 0, 0.025, BRONZE, 'metal');
      cx(g, 0.02, 0.02, 0.035, 0.06, 0, 0.018, BRONZE, 'metal');
      const anel = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), matsCaixa(BRONZE, 'metal')[2]!);
      anel.rotation.x = Math.PI / 2;
      anel.position.set(-0.1, 0.01, 0);
      g.add(anel);
      break;
    }
    case 'pedra':
      bola(g, 0.06, 0, 0, 0, '#9a9488').scale.set(1.2, 0.6, 1);
      break;
    case 'estrela':
      estrela(g, '#d8a838');
      break;
    case 'relogio':
      ci(g, 0.01, 0.06, 0.08, 0, 0.015, 0, '#d8e8f0');
      ci(g, 0.06, 0.01, 0.08, 0, 0.095, 0, '#d8e8f0');
      ci(g, 0.006, 0.04, 0.035, 0, 0.02, 0, '#e8c860');
      for (const y of [0, 0.175]) cx(g, 0.15, 0.015, 0.15, 0, y, 0, MAD_ESC, 'madeira');
      for (const [x, z] of [[-0.06, -0.06], [0.06, 0.06], [-0.06, 0.06], [0.06, -0.06]]) cx(g, 0.012, 0.17, 0.012, x!, 0.01, z!, MAD_ESC);
      break;
    case 'capa':
      cx(g, 0.26, 0.04, 0.2, 0, 0, 0, cor, 'pano');
      cx(g, 0.24, 0.04, 0.18, 0.005, 0.04, -0.005, cor, 'pano');
      cx(g, 0.26, 0.012, 0.02, 0, 0.06, 0.08, '#e8d8b0', 'pano');
      break;
    case 'boneco':
      ci(g, 0.04, 0.055, 0.12, 0, 0, 0, '#c86a4a', 'pano');
      bola(g, 0.04, 0, 0.115, 0, '#f0d0b0');
      cx(g, 0.16, 0.025, 0.03, 0, 0.09, 0, '#c86a4a', 'pano');
      cx(g, 0.07, 0.02, 0.07, 0, 0.18, 0, '#6a3a1e', 'pano');
      break;
    case 'presente':
      cx(g, 0.16, 0.12, 0.16, 0, 0, 0, '#7a4a2a', 'madeira');
      cx(g, 0.17, 0.02, 0.03, 0, 0.12, 0, BRONZE, 'metal');
      cx(g, 0.04, 0.05, 0.03, 0, 0.06, 0.08, FERRO, 'metal');
      break;
    case 'etiqueta':
      for (let i = 0; i < 4; i++) {
        const f = cx(g, 0.07, 0.01, 0.035, -0.09 + i * 0.06, (i % 2) * 0.012, (i % 2) * 0.02, '#3a6aaa', 'pano');
        f.rotation.y = (i % 2 ? 0.5 : -0.5);
      }
      break;
    case 'mao':
      cx(g, 0.18, 0.03, 0.04, 0, 0.04, 0, '#e8dcc0');
      for (let i = 0; i < 9; i++) if (i !== 6) cx(g, 0.01, 0.04, 0.012, -0.08 + i * 0.02, 0, 0, '#e0d4b8');
      break;
    case 'coroa': {
      const anel = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14), matsCaixa('#e0b040', 'metal')[2]!);
      anel.rotation.x = Math.PI / 2;
      anel.position.y = 0.012;
      g.add(anel);
      bola(g, 0.016, 0, 0.012, 0.045, '#a83a5a');
      cx(g, 0.12, 0.004, 0.12, 0.04, 0, -0.04, '#e8e0d0', 'pano');
      break;
    }
    case 'quadro':
      cx(g, 0.24, 0.025, 0.18, 0, 0, 0, '#a8803a', 'madeira');
      cx(g, 0.2, 0.01, 0.14, 0, 0.022, 0, '#e8dcc0');
      for (let i = 0; i < 3; i++) cx(g, 0.12 - i * 0.02, 0.004, 0.012, -0.02, 0.03, -0.04 + i * 0.035, '#5a4a3a');
      break;
    case 'lanterna':
      ci(g, 0.07, 0.05, 0.05, 0, 0, 0, BRONZE, 'metal', 12);
      cx(g, 0.06, 0.02, 0.03, 0.08, 0.02, 0, BRONZE, 'metal');
      brilho(g, 0.03, 0.05, 0.03, 0.09, 0.04, 0, '#ffd060');
      break;
    case 'sino':
      ci(g, 0.025, 0.07, 0.09, 0, 0.01, 0, BRONZE, 'metal', 12);
      bola(g, 0.02, 0, 0, 0, FERRO);
      cx(g, 0.02, 0.03, 0.02, 0, 0.1, 0, MAD_ESC);
      break;
    case 'gota':
      ci(g, 0.06, 0.05, 0.03, 0, 0, 0, '#c87a4a');
      ci(g, 0.04, 0.07, 0.09, 0, 0.03, 0, '#c87a4a', 'liso', 12);
      ci(g, 0.045, 0.045, 0.025, 0, 0.12, 0, '#e8d8b0', 'pano', 12);
      break;
    case 'folha':
      ci(g, 0.06, 0.05, 0.1, 0, 0, 0, '#5a7a9a', 'liso', 12);
      for (let i = 0; i < 6; i++) bola(g, 0.02, Math.cos(i) * 0.03, 0.1, Math.sin(i) * 0.03, i % 2 ? '#4a7a3a' : '#2e5a2a');
      break;
    case 'tomate':
      for (let i = 0; i < 3; i++) {
        bola(g, 0.04, -0.05 + i * 0.05, 0, (i % 2) * 0.04, '#d83a2a', 10);
        cx(g, 0.02, 0.012, 0.02, -0.05 + i * 0.05, 0.075, (i % 2) * 0.04, '#3a7a2a');
      }
      break;
    case 'saco':
      cx(g, 0.16, 0.13, 0.12, 0, 0, 0, '#d8c090', 'pano');
      cx(g, 0.1, 0.04, 0.08, 0, 0.13, 0, '#c8b080', 'pano');
      cx(g, 0.05, 0.03, 0.05, 0, 0.16, 0, '#8a6a3a');
      break;
    case 'corda':
      for (let i = 0; i < 4; i++) {
        const sal = ciDeitado(g, 0.022, 0.09, -0.07 + i * 0.05, (i % 2) * 0.03, (i % 2) * 0.02, '#a84a3a');
        sal.rotation.y = i * 0.6;
      }
      break;
    case 'escudo': {
      const d = ci(g, 0.09, 0.09, 0.03, 0, 0, 0, '#8a8a90', 'metal', 14);
      d.scale.set(1, 1, 0.9);
      cx(g, 0.05, 0.02, 0.05, 0.03, 0.03, 0.02, '#6a6a70', 'metal');
      break;
    }
    default:
      cx(g, 0.14, 0.1, 0.14, 0, 0, 0, cor, 'madeira');
  }
  return g;
}

/** Põe as coisas de uma parte em fila, no chão dela (y), entre x0 e x1, na fundura z. */
function porItens(pai: THREE.Object3D, itens: ItemGuardado[], x0: number, x1: number, y: number, z: number, base: number, escala = 1.25): THREE.Object3D[] {
  const n = itens.length;
  return itens.map((it, k) => {
    const o = coisa3d(it, base + k);
    o.position.set(x0 + ((k + 0.5) * (x1 - x0)) / Math.max(1, n), y, z + (k % 2 ? 0.05 : -0.04));
    o.rotation.y = (k % 2 ? 0.25 : -0.2);
    o.scale.setScalar(escala);
    o.userData.item = it;
    o.userData.y0 = y;
    pai.add(o);
    return o;
  });
}

// ------------------------------------------------------------------ os móveis grandes
function montarMovel(g: Guardado): { grupo: THREE.Group; partes: Parte[]; alto: number; largo: number } {
  const grupo = new THREE.Group();
  const madeira = g.cor ?? (g.tipo === 'bau' ? '#7a4e2a' : g.tipo === 'despensa' ? '#8a6a44' : '#8a5a32');
  const clara = '#' + new THREE.Color(madeira).multiplyScalar(1.25).getHexString();
  const escura = '#' + new THREE.Color(madeira).multiplyScalar(0.7).getHexString();
  const partes: Parte[] = [];
  const n = g.partes.length;
  let base = 0;

  if (g.tipo === 'gaveteiro') {
    const W = 1.4;
    const D = 0.75;
    const hG = 0.38;
    const H = n * hG + 0.18;
    // o corpo oco: fundo, lados, tampo, chão e as divisórias
    cx(grupo, W, H, 0.04, 0, 0, -D / 2, escura, 'madeira');
    for (const x of [-W / 2, W / 2]) cx(grupo, 0.05, H, D, x, 0, 0, madeira, 'madeira');
    cx(grupo, W + 0.08, 0.06, D + 0.06, 0, H, 0, clara, 'madeira');
    cx(grupo, W, 0.1, D, 0, 0, 0, escura, 'madeira');
    for (let k = 0; k <= n; k++) cx(grupo, W - 0.04, 0.02, D - 0.04, 0, 0.1 + k * hG - 0.02, 0, escura);
    for (const x of [-W / 2 + 0.06, W / 2 - 0.06]) cx(grupo, 0.08, 0.08, 0.08, x, -0.08, D / 2 - 0.06, MAD_ESC);
    // as gavetas (de cima para baixo)
    g.partes.forEach((p, k) => {
      const y = 0.1 + (n - 1 - k) * hG;
      const gv = new THREE.Group();
      const fundo = D - 0.12;
      cx(gv, W - 0.14, 0.02, fundo, 0, 0.02, 0, '#c8a070', 'madeira');
      for (const x of [-(W - 0.16) / 2, (W - 0.16) / 2]) cx(gv, 0.025, hG - 0.1, fundo, x, 0.02, 0, '#b08858', 'madeira');
      cx(gv, W - 0.14, hG - 0.1, 0.025, 0, 0.02, -fundo / 2, '#b08858', 'madeira');
      cx(gv, W - 0.1, hG - 0.05, 0.05, 0, 0.0, fundo / 2 + 0.02, madeira, 'madeira');
      cx(gv, W - 0.22, hG - 0.15, 0.015, 0, 0.05, fundo / 2 + 0.05, clara, 'madeira');
      // o puxador: argola de bronze
      const arg = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14, Math.PI), matsCaixa(BRONZE, 'metal')[2]!);
      arg.rotation.z = Math.PI;
      arg.position.set(0, hG / 2 - 0.01, fundo / 2 + 0.07);
      gv.add(arg);
      cx(gv, 0.12, 0.03, 0.02, 0, hG / 2 - 0.005, fundo / 2 + 0.055, BRONZE, 'metal');
      gv.position.set(0, y, 0.02);
      gv.userData.z0 = 0.02;
      grupo.add(gv);
      const itens = porItens(gv, p.itens, -W / 2 + 0.2, W / 2 - 0.2, 0.04, 0.03, base);
      base += p.itens.length;
      gv.traverse((o) => (o.userData.parte ??= k));
      // aberta, a gaveta sai PUXA para a frente: a câmera olha de cima para dentro dela (a frente da gaveta
      // tapava as coisas com a câmera baixa)
      partes.push({ mexe: gv, jeito: 'gaveta', alvo: 0, prog: 0, itens, vista: { foco: new THREE.Vector3(0, y + 0.06, 0.02 + PUXA + 0.03), elev: 1.0, perto: 1.45 } });
    });
    return { grupo, partes, alto: H, largo: W };
  }

  if (g.tipo === 'bau') {
    const W = 1.5;
    const H = 0.7;
    const D = 0.9;
    cx(grupo, W, 0.06, D, 0, 0, 0, escura, 'madeira');
    cx(grupo, W, H, 0.06, 0, 0, -D / 2 + 0.03, madeira, 'madeira');
    cx(grupo, W, H, 0.06, 0, 0, D / 2 - 0.03, madeira, 'madeira');
    for (const x of [-W / 2 + 0.03, W / 2 - 0.03]) cx(grupo, 0.06, H, D, x, 0, 0, madeira, 'madeira');
    // as cintas de ferro por fora (frente e costas; antes era uma barra maciça que atravessava o baú por dentro
    // e tapava o fundo)
    for (const x of [-0.45, 0.45]) for (const z of [-D / 2 - 0.0125, D / 2 + 0.0125]) cx(grupo, 0.08, H + 0.02, 0.025, x, 0, z, FERRO, 'metal');
    for (const x of [-W / 2 - 0.05, W / 2 + 0.05]) cx(grupo, 0.05, 0.06, 0.3, x, H * 0.6, 0, FERRO, 'metal');
    cx(grupo, 0.14, 0.16, 0.03, 0, H - 0.2, D / 2 + 0.01, BRONZE, 'metal');
    // o forro do fundo, claro (no escuro do baú, as coisas sumiam no pano vinho)
    cx(grupo, W - 0.14, 0.01, D - 0.14, 0, 0.061, 0, '#c87a5a', 'pano');
    // e as paredes de dentro forradas de madeira clara
    for (const z of [-D / 2 + 0.065, D / 2 - 0.065]) cx(grupo, W - 0.14, H - 0.08, 0.008, 0, 0.07, z, '#c8a070', 'madeira');
    for (const x of [-W / 2 + 0.065, W / 2 - 0.065]) cx(grupo, 0.008, H - 0.08, D - 0.14, x, 0.07, 0, '#c8a070', 'madeira');
    // a tampa: gira na dobradiça de trás
    const tampa = new THREE.Group();
    cx(tampa, W + 0.04, 0.12, D + 0.04, 0, 0, D / 2, clara, 'madeira');
    const arco = cx(tampa, W + 0.02, 0.08, D * 0.8, 0, 0.12, D / 2, clara, 'madeira');
    arco.scale.y = 0.08;
    for (const x of [-0.45, 0.45]) cx(tampa, 0.09, 0.2, D + 0.06, x, 0, D / 2, FERRO, 'metal');
    cx(tampa, 0.1, 0.12, 0.03, 0, -0.06, D + 0.03, BRONZE, 'metal');
    tampa.position.set(0, H, -D / 2);
    tampa.traverse((o) => (o.userData.parte = 0));
    grupo.add(tampa);
    const fundoY = 0.07;
    if (n >= 2) {
      // a bandeja de cima (com a primeira parte) e o fundo (com a segunda)
      const bandeja = new THREE.Group();
      cx(bandeja, W - 0.16, 0.03, D - 0.16, 0, 0, 0, '#b08858', 'madeira');
      for (const z of [-(D - 0.18) / 2, (D - 0.18) / 2]) cx(bandeja, W - 0.16, 0.1, 0.02, 0, 0.03, z, '#9a7448', 'madeira');
      for (const x of [-(W - 0.18) / 2, (W - 0.18) / 2]) cx(bandeja, 0.02, 0.1, D - 0.16, x, 0.03, 0, '#9a7448', 'madeira');
      bandeja.position.set(0, H - 0.2, 0);
      bandeja.userData.y0 = H - 0.2;
      grupo.add(bandeja);
      const it0 = porItens(bandeja, g.partes[0]!.itens, -W / 2 + 0.25, W / 2 - 0.25, 0.03, 0, base);
      base += g.partes[0]!.itens.length;
      bandeja.traverse((o) => (o.userData.parte ??= 1));
      it0.forEach((o) => o.traverse((c) => (c.userData.parte = 0)));
      partes.push({ mexe: tampa, jeito: 'tampa', alvo: 0, prog: 0, itens: it0, vista: { foco: new THREE.Vector3(0, H - 0.12, 0), elev: 0.95, perto: 1.6 } });
      const it1 = porItens(grupo, g.partes.slice(1).flatMap((p) => p.itens), -W / 2 + 0.25, W / 2 - 0.25, fundoY, 0, base);
      it1.forEach((o) => o.traverse((c) => (c.userData.parte = 1)));
      // com a bandeja levantada, a câmera sobe e olha lá no fundo, por cima da parede da frente do baú
      partes.push({ mexe: bandeja, jeito: 'bandeja', alvo: 0, prog: 0, itens: it1, vista: { foco: new THREE.Vector3(0, fundoY + 0.05, 0), elev: 1.15, perto: 1.7 } });
    } else {
      const it0 = porItens(grupo, g.partes[0]?.itens ?? [], -W / 2 + 0.25, W / 2 - 0.25, fundoY, 0, base);
      it0.forEach((o) => o.traverse((c) => (c.userData.parte = 0)));
      partes.push({ mexe: tampa, jeito: 'tampa', alvo: 0, prog: 0, itens: it0, vista: { foco: new THREE.Vector3(0, fundoY + 0.05, 0), elev: 1.15, perto: 1.7 } });
    }
    return { grupo, partes, alto: H + 0.3, largo: W };
  }

  if (g.tipo === 'estante') return montarEstante(g, madeira, clara, escura);

  // 20/12/2026 (o Lucas: "barris... tudo que conseguir abrir"): o barril, com a tampa de tábuas que levanta
  if (g.tipo === 'barril') {
    const R = 0.55;
    const H = 1.05;
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.9, H, 16, 1, true), matsCaixa(madeira, 'madeira')[0]!);
    (corpo.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
    corpo.position.y = H / 2;
    grupo.add(corpo);
    ci(grupo, R * 0.88, R * 0.88, 0.03, 0, 0.02, 0, escura, 'madeira');
    // 20/12/2026 (o Lucas: "abri o barril e não tinha nada"): os aros de ferro eram cilindros FECHADOS, e a
    // tampa do aro de cima tapava a boca inteira do barril (o disco cinza do print). Agora são só o anel.
    for (const y of [0.08, H / 2 - 0.05, H - 0.14]) {
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.07, 16, 1, true), matsCaixa(FERRO, 'metal')[4]!);
      aro.position.y = y + 0.035;
      grupo.add(aro);
    }
    // o que tem dentro fica num fundo falso alto (para dar para ver de cima), da cor do que enche o barril
    ci(grupo, R * 0.92, R * 0.92, 0.02, 0, H - 0.34, 0, corDoRecheio(g.partes.flatMap((p) => p.itens)) ?? escura, 'madeira', 16);
    const itens = porItens(grupo, g.partes.flatMap((p) => p.itens), -R + 0.2, R - 0.2, H - 0.32, 0, base, 1.0);
    itens.forEach((o) => o.traverse((c) => (c.userData.parte = 0)));
    // a tampa: um disco de tábuas com a alça, presa atrás
    const tampa = new THREE.Group();
    ci(tampa, R + 0.03, R + 0.03, 0.06, 0, 0, R, clara, 'madeira', 16);
    for (const x of [-0.2, 0, 0.2]) cx(tampa, 0.02, 0.065, R * 1.8, x, 0.001, R, escura, 'madeira');
    cx(tampa, 0.3, 0.06, 0.06, 0, 0.06, R, FERRO, 'metal');
    tampa.position.set(0, H, -R);
    tampa.traverse((o) => (o.userData.parte = 0));
    grupo.add(tampa);
    partes.push({ mexe: tampa, jeito: 'tampa', alvo: 0, prog: 0, itens, vista: { foco: new THREE.Vector3(0, H - 0.25, 0), elev: 1.1, perto: 1.5 } });
    return { grupo, partes, alto: H + 0.2, largo: R * 2 };
  }

  // e o forno de barro (a boca com a porta de ferro; dentro, na pedra quente, o que está assando)
  if (g.tipo === 'forno') {
    const W = 1.5;
    const D = 1.1;
    const H = 0.9;
    const barro = g.cor ?? '#b86a3a';
    const claro = '#' + new THREE.Color(barro).multiplyScalar(1.2).getHexString();
    cx(grupo, W + 0.2, 0.45, D + 0.2, 0, 0, 0, '#8a7a6a', 'pedra');
    // a cúpula: caixas cada vez menores (parece barro de pixel)
    for (let k = 0; k < 5; k++) cx(grupo, W - k * 0.22, 0.16, D - k * 0.14, 0, 0.45 + H * 0.5 + k * 0.16, -0.05, k % 2 ? claro : barro, 'pedra');
    for (const x of [-W / 2 + 0.1, W / 2 - 0.1]) cx(grupo, 0.2, H * 0.5, D, x, 0.45, 0, barro, 'pedra');
    cx(grupo, W, H * 0.5, 0.1, 0, 0.45, -D / 2 + 0.05, barro, 'pedra');
    cx(grupo, W - 0.4, 0.02, D - 0.2, 0, 0.45, 0, '#5a4a3a', 'pedra'); // a pedra quente
    for (const x of [-0.35, 0, 0.35]) brilho(grupo, 0.12, 0.04, 0.1, x, 0.47, -D / 2 + 0.22, '#f08a2a'); // as brasas do fundo
    ci(grupo, 0.12, 0.14, 0.4, 0.35, 0.45 + H * 0.5 + 0.8, -0.25, '#6a5a4a', 'pedra', 8); // a chaminé
    const itens = porItens(grupo, g.partes.flatMap((p) => p.itens), -W / 2 + 0.35, W / 2 - 0.35, 0.47, 0.05, base, 1.0);
    itens.forEach((o) => o.traverse((c) => (c.userData.parte = 0)));
    // a porta de ferro da boca: gira na dobradiça da esquerda
    const porta = new THREE.Group();
    cx(porta, W - 0.4, H * 0.5 - 0.04, 0.05, (W - 0.4) / 2, 0, 0, '#3a3a40', 'metal');
    cx(porta, 0.08, 0.1, 0.06, W - 0.5, H * 0.25 - 0.05, 0.05, BRONZE, 'metal');
    porta.position.set(-(W - 0.4) / 2, 0.47, D / 2 + 0.03);
    porta.traverse((o) => (o.userData.parte = 0));
    grupo.add(porta);
    partes.push({ mexe: porta, jeito: 'porta', alvo: 0, prog: 0, itens, vista: { foco: new THREE.Vector3(0, 0.6, 0.1), elev: 0.42, perto: 1.25 } });
    return { grupo, partes, alto: 0.45 + H + 0.8, largo: W };
  }

  // a despensa: um armário de prateleiras, cada prateleira com a sua portinha
  const W = 1.3;
  const D = 0.55;
  const hP = 0.46;
  const H = n * hP + 0.14;
  cx(grupo, W, H, 0.04, 0, 0, -D / 2, escura, 'madeira');
  for (const x of [-W / 2, W / 2]) cx(grupo, 0.06, H, D, x, 0, 0, madeira, 'madeira');
  cx(grupo, W + 0.1, 0.07, D + 0.08, 0, H, 0, clara, 'madeira');
  for (let k = 0; k < 3; k++) ci(grupo, 0.07, 0.09, 0.2 + k * 0.05, -0.4 + k * 0.4, H + 0.07, 0, ['#b8683a', '#d8c8a0', '#6a8a3a'][k]!);
  g.partes.forEach((p, k) => {
    const y = 0.1 + (n - 1 - k) * hP;
    cx(grupo, W - 0.08, 0.04, D - 0.04, 0, y - 0.04, 0, clara, 'madeira');
    const itens = porItens(grupo, p.itens, -W / 2 + 0.22, W / 2 - 0.22, y, -0.03, base);
    base += p.itens.length;
    itens.forEach((o) => o.traverse((c) => (c.userData.parte = k)));
    // a portinha: gira na dobradiça da esquerda
    const pivo = new THREE.Group();
    cx(pivo, W - 0.1, hP - 0.06, 0.04, (W - 0.1) / 2, 0, 0, madeira, 'madeira');
    cx(pivo, W - 0.26, hP - 0.18, 0.015, (W - 0.1) / 2, 0.06, 0.025, clara, 'madeira');
    cx(pivo, 0.04, 0.12, 0.05, W - 0.2, (hP - 0.06) / 2 - 0.06, 0.04, BRONZE, 'metal');
    pivo.position.set(-W / 2 + 0.05, y - 0.02, D / 2);
    pivo.traverse((o) => (o.userData.parte = k));
    grupo.add(pivo);
    partes.push({ mexe: pivo, jeito: 'porta', alvo: 0, prog: 0, itens, vista: { foco: new THREE.Vector3(0, y + 0.12, 0), elev: 0.32, perto: 1.3 } });
  });
  return { grupo, partes, alto: H + 0.1, largo: W };
}

/** Um número para o sorteio dos enfeites, sempre o mesmo para a mesma estante. */
function numeroDe(t: string) {
  let h = 7;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 233279;
  return h + 1;
}

/**
 * Um livro da estante que se pode pegar (maior que os de enfeite, com a etiqueta do título na lombada): o livro
 * de capa em pé, o rolo deitado com a etiqueta pendurada ou as tabuinhas de cera amarradas. A origem é o meio
 * do chão dele; a largura fica em userData.larg. Lido, ganha a fitinha vermelha (userData.fita).
 */
function livro3d(l: Livro, s: () => number): THREE.Group {
  const o = new THREE.Group();
  const forma = l.forma ?? 'livro';
  let fita: THREE.Object3D;
  if (forma === 'rolo') {
    ciDeitado(o, 0.055, 0.28, 0, 0, 0.02, CREME, 'pano');
    ciDeitado(o, 0.02, 0.36, 0, 0.035, 0.02, MAD_ESC, 'madeira');
    // a etiqueta do título pendurada na frente (era assim que se achava o rolo em Roma)
    cx(o, 0.06, 0.08, 0.012, 0.07, -0.0, 0.085, l.cor, 'pano');
    cx(o, 0.008, 0.04, 0.008, 0.07, 0.07, 0.08, '#e8d8b0');
    fita = cx(o, 0.025, 0.1, 0.01, -0.08, 0.0, 0.08, '#d0383c', 'pano');
    o.userData.larg = 0.37;
  } else if (forma === 'tabuinha') {
    for (let i = 0; i < 3; i++) {
      cx(o, 0.034, 0.26, 0.22, -0.04 + i * 0.04, 0, 0, '#8a6a44', 'madeira');
      cx(o, 0.036, 0.2, 0.012, -0.04 + i * 0.04, 0.03, 0.105, '#4a3a22');
    }
    cx(o, 0.13, 0.02, 0.23, 0, 0.13, 0, l.cor, 'pano');
    fita = cx(o, 0.025, 0.16, 0.01, 0.04, 0.14, 0.118, '#d0383c', 'pano');
    o.userData.larg = 0.13;
  } else {
    const w = 0.08 + s() * 0.03 + Math.min(0.03, l.paginas.length * 0.006);
    const h = 0.32 + s() * 0.06;
    const d = 0.3;
    livroEmPe(o, -w / 2, 0, 0, w, h, d, l.cor, true);
    if (l.carimbo) {
      // o carimbo vermelho atravessado na lombada
      cx(o, w + 0.01, 0.09, 0.014, 0, h * 0.38, d / 2, '#b0242a');
      cx(o, w - 0.02, 0.05, 0.016, 0, h * 0.38 + 0.02, d / 2, '#e8c8a8');
      cx(o, w - 0.04, 0.012, 0.018, 0, h * 0.38 + 0.039, d / 2, '#b0242a');
    } else {
      // a etiqueta clara do título
      cx(o, w * 0.66, 0.07, 0.012, 0, h * 0.48, d / 2, '#efe2c0', 'pano');
      cx(o, w * 0.4, 0.01, 0.014, 0, h * 0.48 + 0.035, d / 2, '#5a3a1e');
    }
    fita = cx(o, 0.024, 0.2, 0.01, w * 0.2, h - 0.15, d / 2 + 0.008, '#d0383c', 'pano');
    o.userData.larg = w;
  }
  fita.visible = false;
  o.userData.fita = fita;
  return o;
}

/**
 * A ESTANTE DE PERTO (10/12/2026): três prateleiras cheias, sem cortina. Em cada uma, da esquerda, os livros
 * que se pode ler (da planta ou sorteados); no meio, a fileira de enfeite (livros em pé, deitados, rolos); na
 * direita, o que mais estiver guardado (a ampulheta, a tabuinha, o mapa).
 */
function montarEstante(g: Guardado, madeira: string, clara: string, escura: string): { grupo: THREE.Group; partes: Parte[]; alto: number; largo: number } {
  const grupo = new THREE.Group();
  const partes: Parte[] = [];
  const n = g.partes.length;
  const W = 1.5;
  const D = 0.5;
  const hP = 0.52;
  const H = n * hP + 0.14;
  const s = sorteio(numeroDe(g.titulo));
  // a estante que não é de livro (a das lanternas, a dos frascos) não ganha a fileira de livros de enfeite
  const deLivros = g.partes.some((_, k) => livrosDaPrateleira(g, k).livros.length > 0);
  cx(grupo, W, H, 0.04, 0, 0, -D / 2, escura, 'madeira');
  for (const x of [-W / 2, W / 2]) cx(grupo, 0.06, H, D, x, 0, 0, madeira, 'madeira');
  cx(grupo, W + 0.1, 0.07, D + 0.08, 0, H, 0, clara, 'madeira');
  cx(grupo, W, 0.1, D, 0, 0, 0, escura, 'madeira');
  let base = 0;
  g.partes.forEach((_, k) => {
    const y = 0.1 + (n - 1 - k) * hP;
    cx(grupo, W - 0.08, 0.04, D - 0.04, 0, y - 0.04, 0, clara, 'madeira');
    const prat = new THREE.Group();
    grupo.add(prat);
    const { livros, coisas } = livrosDaPrateleira(g, k);
    const z = -0.02;
    let x = -W / 2 + 0.08;
    const objs = livros.map((l) => {
      const o = livro3d(l, s);
      const larg = o.userData.larg as number;
      o.position.set(x + larg / 2, y, z);
      x += larg + 0.035;
      o.userData.livro = l;
      o.userData.z0 = z;
      o.userData.y0 = y;
      prat.add(o);
      return o;
    });
    // o que mais tem guardado, na ponta direita
    const LARG_COISA = 0.27;
    const xC1 = W / 2 - 0.06;
    const xC0 = xC1 - coisas.length * LARG_COISA;
    const itens = porItens(prat, coisas, xC0, xC1, y, -0.02, base, 1.05);
    base += coisas.length;
    // e o resto da prateleira cheio de livros de enfeite
    if (deLivros && xC0 - x > 0.12) encherPrateleira(prat, s, x + 0.01, xC0 - 0.03, y, z - 0.03, 0.34, 0.28, k + 1);
    prat.traverse((o) => (o.userData.parte = k));
    partes.push({ mexe: prat, jeito: 'prateleira', alvo: 0, prog: 0, itens, livros: objs, vista: { foco: new THREE.Vector3(0, y + 0.19, 0.05), elev: 0.1, perto: 1.0 } });
  });
  return { grupo, partes, alto: H + 0.1, largo: W };
}

/** O quanto a gaveta sai (quase inteira: a de cima ficava meio escondida embaixo do tampo). */
const PUXA = 0.66;

const SOM_ABRE: Record<Parte['jeito'], Parameters<typeof tocar>[0]> = { gaveta: 'gaveta', tampa: 'tampa', bandeja: 'pagina', prateleira: 'pagina', porta: 'armario' };

/** O que a tela de fora (os botões de baixo) manda a estante fazer. */
interface Controle {
  focar: (k: number | null) => void;
  abrirLivro: (l: Livro) => void;
}

/**
 * `onPegar` (10/12/2026, os objetos da história): quando vem, a coisa vista de perto ganha o botão PEGAR. A cidade
 * decide (o dono está em casa? é perdido? é para quem vier?) e devolve true se a coisa saiu do móvel: aí ela some
 * daqui na hora, sem remontar o móvel.
 */
export default function AbrirGuardado({ g, onFechar, onPegar }: { g: Guardado; onFechar: () => void; onPegar?: (item: ItemGuardado) => boolean }) {
  const caixa = useRef<HTMLDivElement>(null);
  /** O objeto 3D da última coisa tocada (para sumir quando é pega). */
  const tocado = useRef<THREE.Object3D | null>(null);
  const [lendo, setLendo] = useState<ItemGuardado | null>(null);
  const [algumaAberta, setAlgumaAberta] = useState(false);
  const ehEstante = g.tipo === 'estante';
  /** Na estante: a prateleira de perto (ou null, a estante inteira) e o livro aberto. */
  const [prateleira, setPrateleira] = useState<number | null>(null);
  const [livro, setLivro] = useState<Livro | null>(null);
  const livroRef = useRef<Livro | null>(null);
  livroRef.current = livro;
  const ctrl = useRef<Controle | null>(null);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    const cena = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.05, 50);
    const { grupo, partes, alto, largo } = montarMovel(g);
    const pivo = new THREE.Group();
    pivo.add(grupo);
    cena.add(pivo);
    // o chão de tábuas e uma sombra embaixo do móvel
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: '#2a1c12' }));
    chao.rotation.x = -Math.PI / 2;
    chao.position.y = -0.001;
    cena.add(chao);
    const sombra = new THREE.Mesh(new THREE.CircleGeometry(Math.max(largo, 1) * 0.75, 24), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.4, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.y = 0.002;
    sombra.scale.y = 0.6;
    cena.add(sombra);

    const meio = new THREE.Vector3(0, alto * 0.45, 0);
    const longe = Math.max(alto * 1.25, largo * 1.15) * 1.55 + 0.5;
    // a câmera de longe (o móvel inteiro): o quanto olha de cima depende do móvel
    const deCima = g.tipo === 'gaveteiro' ? 0.72 : g.tipo === 'bau' ? 0.62 : g.tipo === 'estante' ? 0.18 : g.tipo === 'barril' ? 0.85 : g.tipo === 'forno' ? 0.3 : 0.4;
    const geral: VistaGuardado = { foco: new THREE.Vector3(meio.x, meio.y - 0.05, meio.z), elev: Math.atan(deCima), dist: longe * Math.hypot(1, deCima) };
    /** A ordem em que as partes foram abertas (a câmera olha a última aberta). */
    const ordem: number[] = [];
    const vista = { foco: geral.foco.clone(), elev: geral.elev, dist: geral.dist };
    const inicio = performance.now();
    let giro = 0;
    let giroAlvo = 0;
    let arrasto: { x: number; giro0: number; moveu: boolean } | null = null;
    const pulo = new Map<THREE.Object3D, number>();
    let vivo = true;

    const medir = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      cam.aspect = w / h;
      // em tela deitada e baixa, afasta para caber
      const cabe = Math.max(1, 1.5 / cam.aspect);
      cam.userData.cabe = cabe;
      cam.updateProjectionMatrix();
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);

    const tick = () => {
      if (!vivo) return;
      const t = (performance.now() - inicio) / 1000;
      // o zoomão de entrada: chega de longe em meio segundo
      const e = Math.min(1, t / 0.55);
      const suave = 1 - Math.pow(1 - e, 3);
      if (!arrasto) giroAlvo *= 0.985;
      // de perto de uma prateleira, a estante fica quietinha (para mirar o livro com o dedo)
      const balanco = ehEstante && ordem.length ? 0 : Math.sin(t * 0.6) * 0.04;
      giro += (giroAlvo + balanco - giro) * 0.12;
      pivo.rotation.y = giro;
      pivo.updateMatrixWorld();
      // vai devagar para a vista da parte aberta (ou de volta ao móvel inteiro)
      const quer = vistaDoGuardado(partes, ordem, geral, largo);
      const focoAqui = quer === geral ? quer.foco : grupo.localToWorld(quer.foco.clone());
      vista.foco.lerp(focoAqui, 0.08);
      vista.elev += (quer.elev - vista.elev) * 0.08;
      vista.dist += (quer.dist - vista.dist) * 0.08;
      const dist = vista.dist * (cam.userData.cabe as number) * (1 + (1 - suave) * 1.6);
      cam.position.set(vista.foco.x, vista.foco.y + Math.sin(vista.elev) * dist, vista.foco.z + Math.cos(vista.elev) * dist);
      cam.lookAt(vista.foco);
      for (const p of partes) {
        p.prog += (p.alvo - p.prog) * 0.16;
        const v = p.prog;
        if (p.jeito === 'gaveta') p.mexe.position.z = (p.mexe.userData.z0 as number) + v * PUXA;
        if (p.jeito === 'tampa') p.mexe.rotation.x = -v * 1.95;
        if (p.jeito === 'bandeja') {
          p.mexe.position.y = (p.mexe.userData.y0 as number) + Math.sin(v * Math.PI) * 0.25 + v * 0.15;
          p.mexe.position.z = -v * 0.75;
          p.mexe.rotation.x = -v * 0.3;
        }
        if (p.jeito === 'porta') p.mexe.rotation.y = -v * 1.9;
        // o livro aberto sai da estante (e volta quando fecha); o lido ganha a fitinha
        for (const o of p.livros ?? []) {
          const l = o.userData.livro as Livro;
          const fora = livroRef.current?.id === l.id ? 1 : 0;
          o.position.z += ((o.userData.z0 as number) + fora * 0.22 - o.position.z) * 0.18;
          o.position.y += ((o.userData.y0 as number) + fora * 0.03 - o.position.y) * 0.18;
          (o.userData.fita as THREE.Object3D).visible = foiLido(l.id);
        }
      }
      // a coisa tocada pula e gira
      for (const [o, t0] of pulo) {
        const d = (performance.now() - t0) / 1000;
        if (d > 0.9) {
          o.position.y = o.userData.y0 as number;
          pulo.delete(o);
          continue;
        }
        o.position.y = (o.userData.y0 as number) + Math.sin((d / 0.9) * Math.PI) * 0.22;
        o.rotation.y += 0.18;
      }
      renderer.render(cena, cam);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    /** Na estante: chega perto de uma prateleira (ou volta para a estante inteira, com null). */
    const focar = (k: number | null) => {
      partes.forEach((q, i) => (q.alvo = i === k ? 1 : 0));
      ordem.length = 0;
      if (k !== null && partes[k]) ordem.push(k);
      tocar('pagina');
      setLendo(null);
      setPrateleira(k !== null && partes[k] ? k : null);
      setAlgumaAberta(k !== null);
    };
    const abrirLivro = (l: Livro) => {
      const k = partes.findIndex((p) => p.livros?.some((o) => (o.userData.livro as Livro).id === l.id));
      if (k >= 0 && partes[k]!.alvo !== 1) focar(k);
      tocar('pegar');
      setLendo(null);
      setLivro(l);
    };
    ctrl.current = { focar, abrirLivro };

    const ray = new THREE.Raycaster();
    const pegar = (ev: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1), cam);
      const hit = ray.intersectObject(grupo, true)[0];
      if (!hit) return;
      // subiu até achar uma coisa guardada, um livro ou uma parte
      let o: THREE.Object3D | null = hit.object;
      let item: THREE.Object3D | null = null;
      let livroAchado: Livro | null = null;
      while (o && o !== grupo) {
        if (o.userData.item) item = o;
        if (o.userData.livro) livroAchado = o.userData.livro as Livro;
        o = o.parent;
      }
      const k = hit.object.userData.parte as number | undefined;
      if (ehEstante) {
        if (k === undefined || !partes[k]) return;
        // longe, o toque chega perto da prateleira; de perto, pega o livro (ou a coisa) tocado
        if (partes[k]!.alvo !== 1) return void focar(k);
        if (livroAchado) return void abrirLivro(livroAchado);
        if (item && partes[k]!.itens.includes(item)) {
          tocar('pegar');
          pulo.set(item, performance.now());
          tocado.current = item;
          setLendo(item.userData.item as ItemGuardado);
        }
        return;
      }
      if (item && k !== undefined && partes[k] && partes[k]!.prog > 0.6 && partes[k]!.itens.includes(item)) {
        tocar('pegar');
        pulo.set(item, performance.now());
        tocado.current = item;
        setLendo(item.userData.item as ItemGuardado);
        return;
      }
      if (k === undefined || !partes[k]) return;
      const p = partes[k]!;
      // no baú, a bandeja só sai com a tampa aberta (e a tampa só fecha depois da bandeja voltar)
      if (p.jeito === 'bandeja' && partes[0]!.alvo === 0) return void abrirFechar(partes[0]!);
      if (p.jeito === 'tampa' && p.alvo === 1 && partes[1]?.jeito === 'bandeja' && partes[1].alvo === 1) return void abrirFechar(partes[1]);
      abrirFechar(p);
    };
    const abrirFechar = (p: Parte) => {
      p.alvo = p.alvo ? 0 : 1;
      const k = partes.indexOf(p);
      const ja = ordem.indexOf(k);
      if (ja >= 0) ordem.splice(ja, 1);
      if (p.alvo) ordem.push(k);
      // no gaveteiro, puxar uma gaveta fecha a outra (a de cima aberta tapava o que tem na de baixo)
      if (p.alvo && p.jeito === 'gaveta')
        for (const q of partes)
          if (q !== p && q.alvo) {
            q.alvo = 0;
            ordem.splice(ordem.indexOf(partes.indexOf(q)), 1);
          }
      tocar(p.alvo ? SOM_ABRE[p.jeito] : p.jeito === 'gaveta' ? 'gavetaFecha' : p.jeito === 'tampa' ? 'tampa' : 'pagina');
      setLendo(null);
      setAlgumaAberta(partes.some((q) => q.alvo === 1));
    };
    const cv = renderer.domElement;
    const desce = (ev: PointerEvent) => {
      arrasto = { x: ev.clientX, giro0: giroAlvo, moveu: false };
      cv.setPointerCapture?.(ev.pointerId);
    };
    const move = (ev: PointerEvent) => {
      if (!arrasto) return;
      const dx = ev.clientX - arrasto.x;
      if (Math.abs(dx) > 6) arrasto.moveu = true;
      giroAlvo = Math.max(-0.7, Math.min(0.7, arrasto.giro0 + dx * 0.006));
    };
    const sobe = (ev: PointerEvent) => {
      if (arrasto && !arrasto.moveu) pegar(ev);
      arrasto = null;
    };
    cv.addEventListener('pointerdown', desce);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', sobe);
    cv.addEventListener('pointercancel', () => (arrasto = null));
    // para conferir de fora (os testes de tela abrem uma parte ou um livro sem precisar mirar o dedo)
    const w = window as unknown as { __abrirParte?: (k: number) => void; __abrirLivro?: (id: string) => void; __tocarCoisa?: (k: number, i: number) => void };
    w.__tocarCoisa = (k, i) => {
      const item = partes[k]?.itens[i];
      if (!item) return;
      tocado.current = item;
      setLendo(item.userData.item as ItemGuardado);
    };
    w.__abrirParte = (k) => {
      const p = partes[k];
      if (!p) return;
      if (ehEstante) return void focar(k);
      if (p.jeito === 'bandeja' && partes[0]!.alvo === 0) abrirFechar(partes[0]!);
      abrirFechar(p);
    };
    w.__abrirLivro = (id) => {
      for (const p of partes) for (const o of p.livros ?? []) if ((o.userData.livro as Livro).id === id) return void abrirLivro(o.userData.livro as Livro);
    };
    return () => {
      vivo = false;
      ctrl.current = null;
      delete w.__abrirParte;
      delete w.__abrirLivro;
      delete w.__tocarCoisa;
      tocado.current = null;
      ro.disconnect();
      // joga fora só o que é deste móvel: a caixa e os materiais guardados para a cidade toda ficam (descartar3d.ts)
      descartar(cena);
      renderer.dispose();
      // devolve o desenho 3D agora (senão, abrindo muitos móveis, o navegador derruba o mais antigo: o da cidade)
      renderer.forceContextLoss();
      cv.remove();
    };
  }, [g, ehEstante]);

  const dica = g.tipo === 'gaveteiro' ? 'Toque numa gaveta para puxar.' : g.tipo === 'bau' ? 'Toque no baú para abrir a tampa.' : g.tipo === 'despensa' ? 'Toque numa portinha para abrir.' : g.tipo === 'barril' ? 'Toque no barril para tirar a tampa.' : g.tipo === 'forno' ? 'Toque na porta do forno para abrir.' : 'Toque numa prateleira para ver os livros de perto.';
  const largura = 'max-w-[640px] lg:max-w-[880px]';
  const botao = 'flex min-h-[36px] items-center gap-1.5 border-2 border-[#c8962a] bg-black/60 px-2 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:min-h-[44px] lg:px-3 lg:text-[11px]';
  const podePegar = !!onPegar && !!lendo && lendo.nome !== 'De perto';
  const pegarAgora = () => {
    if (!lendo || !onPegar) return;
    if (onPegar(lendo)) {
      if (tocado.current) tocado.current.visible = false;
      tocado.current = null;
      setLendo(null);
    }
  };
  const botaoPegar = podePegar && (
    <button type="button" onClick={pegarAgora} className={`${botao} ml-auto shrink-0`}>
      <span className="block w-3 lg:w-4">
        <Icone nome="mochila" className="w-full" />
      </span>
      PEGAR
    </button>
  );
  const daPrateleira = ehEstante && prateleira !== null ? livrosDaPrateleira(g, prateleira).livros : [];
  // a altura das lombadas: cabe no celular deitado (a estante 3D continua em cima) e cresce no tablet
  const altoLombada = typeof window !== 'undefined' && window.innerHeight >= 700 ? 132 : 84;

  return (
    <div className="fixed inset-0 z-[600] flex flex-col items-center gap-1 p-2" style={{ background: 'radial-gradient(ellipse at 50% 45%, #4a3424 0%, #1a120c 60%, #0a0705 100%)' }} role="dialog" aria-label={g.titulo}>
      <div className={`flex w-full ${largura} items-center justify-between gap-2`}>
        <p className="font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">{g.titulo.toUpperCase()}</p>
        <button type="button" onClick={onFechar} className={botao}>
          <span className="block w-2.5 lg:w-3.5">
            <Icone nome="xis" className="w-full" />
          </span>
          FECHAR
        </button>
      </div>
      <div ref={caixa} className={`relative min-h-0 w-full ${largura} flex-1 overflow-hidden`} />
      {ehEstante ? (
        <div className={`flex w-full ${largura} shrink-0 flex-col gap-1 border-2 border-[#c8962a] bg-black/70 p-1.5 font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:p-2 lg:text-[10px]`}>
          <p className="px-0.5">
            {lendo ? (
              <>
                <span className="text-[#f2c14e]">{lendo.nome.toUpperCase()}: </span>
                {lendo.texto}
                {botaoPegar && <span className="ml-2 inline-flex align-middle">{botaoPegar}</span>}
              </>
            ) : prateleira !== null ? (
              `${(g.partes[prateleira]?.nome ?? '').toUpperCase()}: toque num livro para ler.`
            ) : (
              g.bilhete ?? dica
            )}
          </p>
          {prateleira === null ? (
            <div className="flex gap-1 overflow-x-auto">
              {g.partes.map((pt, k) => (
                <MiniPrateleira key={k} nome={pt.nome} livros={livrosDaPrateleira(g, k).livros} onClick={() => ctrl.current?.focar(k)} />
              ))}
            </div>
          ) : (
            <div className="flex items-stretch gap-1">
              <button type="button" className={`${botao} shrink-0 flex-col justify-center px-1.5`} onClick={() => ctrl.current?.focar(null)} aria-label="Ver a estante inteira">
                <span className="block w-4 lg:w-5">
                  <Icone nome="voltar" className="w-full" />
                </span>
                ESTANTE
              </button>
              {/* a prateleira de perto, desenhada: as lombadas dos livros na tábua (tocar abre o livro) */}
              <div className="min-w-0 flex-1 border-2 border-[#2a1808]">
                <PrateleiraDeLombadas livros={daPrateleira} alto={altoLombada} onAbrir={(l) => ctrl.current?.abrirLivro(l)} />
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className={`flex min-h-[40px] w-full ${largura} shrink-0 items-center gap-2 border-2 border-[#c8962a] bg-black/70 p-2 font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:text-[10px]`}>
          {lendo ? (
            <span>
              <span className="text-[#f2c14e]">{lendo.nome.toUpperCase()}: </span>
              {lendo.texto}
            </span>
          ) : algumaAberta ? (
            'Toque numa coisa para ver de perto. Arraste para girar.'
          ) : (
            dica
          )}
          {botaoPegar}
        </div>
      )}
      {livro && <LeitorDeLivro livro={livro} onFechar={() => setLivro(null)} />}
    </div>
  );
}
