import * as THREE from 'three';
import type { Enfeite } from '@/game/roma/romaNova';
import { BRONZE, MAD_ESC, brilho, ci, cx } from './moveis3d/pecas';
import { movel3d } from './moveis3d';
import { materialDeVertice } from './juntar3d';
import { formaDe, type Forma } from './juntarRua3d';
import { sorteio } from './pixel3d';

/**
 * AS COISAS DA RUA EM 3D DE VERDADE (20/12/2026, o Lucas: "os objetos, tipo uma barraca de uma feira, ou uma
 * fonte... quando você gira a câmera, ela gira com você. Eu quero que ela fique... transformar tudo em 3D. Todos
 * os objetos, tudo 3D pixelado").
 *
 * Antes cada enfeite da rua era um desenho em pé que olhava para a câmera (emPe3d.ts): de lado, a banca e a fonte
 * giravam junto, como papel. Agora:
 * - as árvores têm tronco e copa em blocos (o pinheiro-manso com o guarda-chuva chato, o cipreste fino, o
 *   loureiro redondo, a oliveira prateada, o junco);
 * - as coisas de sempre (banca, fonte, lampião, placa, carroça, barco, varal...) são montadas em caixas e
 *   cilindros com a mesma textura de pixel dos móveis (moveis3d/pecas.ts);
 * - o resto (as coisas únicas: o Colosso, o palanque, a esfera...) vira o próprio desenho em blocos: cada linha
 *   de pixels vira uma barrinha com grossura (`emBlocos`). De lado não some mais: é uma coisa com corpo.
 * Tudo fica parado no mundo. Medidas: 1 = um quadradinho; o gladiador tem uns 1,5 de altura.
 */

type Montar = (g: THREE.Group, s: () => number, e: Enfeite, w: number) => void;

const VERDES = ['#2e5a26', '#3a6a2c', '#24481e'];
const PEDRA_CL = '#d8ccb4';
const MARMORE = '#ece4d4';

/** Uma copa em blocos: camadas de blocos em volta do meio (larga embaixo ou no meio, conforme `forma`). */
function copaEmBlocos(g: THREE.Object3D, s: () => number, y: number, larg: number, alto: number, camadas: number, cores: string[], forma: (t: number) => number) {
  for (let c = 0; c < camadas; c++) {
    const t = camadas === 1 ? 0.5 : c / (camadas - 1);
    const w = larg * forma(t);
    const yy = y + (alto / camadas) * c;
    const n = w > 1 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + c * 1.3 + s();
      const b = w * (0.45 + s() * 0.2);
      cx(g, b, alto / camadas + 0.08, b, Math.cos(a) * w * 0.24, yy, Math.sin(a) * w * 0.24, cores[(k + c) % cores.length]!, 'pano');
    }
  }
}

// ------------------------------------------------------------------ as árvores
export type TipoArvore = 'pinheiro' | 'cipreste' | 'oliveira' | 'loureiro' | 'junco';

const ARVORES: Record<TipoArvore, (g: THREE.Group, s: () => number) => void> = {
  // o pinheiro-manso de Roma: tronco fino e meio torto, a copa larga e chata lá em cima (o guarda-chuva)
  pinheiro: (g, s) => {
    const tronco = '#5a3a22';
    const lado = s() < 0.5 ? -1 : 1;
    cx(g, 0.24, 1.4, 0.24, 0, 0, 0, tronco, 'madeira');
    cx(g, 0.18, 1.2, 0.18, lado * 0.14, 1.35, 0.03, tronco, 'madeira');
    const topo = 2.5;
    const mx = lado * 0.2;
    // a copa chata: um disco de blocos, um mais estreito por cima e o topo claro de sol
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + s();
      cx(g, 1.0, 0.42, 1.0, mx + Math.cos(a) * 0.62, topo, Math.sin(a) * 0.62, VERDES[k % 3]!, 'pano');
    }
    cx(g, 1.6, 0.36, 1.3, mx, topo + 0.36, 0, '#3a6a2c', 'pano');
    cx(g, 0.9, 0.16, 0.8, mx - 0.1, topo + 0.7, -0.05, '#5a8a3a', 'pano');
  },
  // o cipreste: alto e fino, verde-escuro, mais largo embaixo do meio e pontudo em cima
  cipreste: (g, s) => {
    cx(g, 0.14, 0.4, 0.14, 0, 0, 0, '#4a2e1a', 'madeira');
    const alto = 2.8 + s() * 0.9;
    const n = 5;
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1);
      const w = 0.66 * Math.sin(0.4 + t * 2.4) + 0.12;
      cx(g, w, alto / n + 0.06, w, 0, 0.3 + (alto / n) * k, 0, k % 2 ? '#1e3a1c' : '#2a4a24', 'pano');
    }
  },
  // a oliveira: tronco grosso e torto, a copa prateada e baixa
  oliveira: (g, s) => {
    cx(g, 0.28, 1.0, 0.26, 0, 0, 0, '#6a5a44', 'madeira');
    copaEmBlocos(g, s, 0.95, 1.5, 0.95, 2, ['#7a8c5a', '#93a46c', '#62744a'], (t) => 0.85 + Math.sin(t * Math.PI) * 0.15);
  },
  // o loureiro de Apolo: a copa redonda e cheia, verde-escura, com as bolinhas pretas
  loureiro: (g, s) => {
    cx(g, 0.2, 0.8, 0.2, 0, 0, 0, '#5a3a20', 'madeira');
    copaEmBlocos(g, s, 0.6, 1.7, 1.5, 3, ['#2e5a2a', '#3a6e30', '#4a7e38'], (t) => 0.55 + Math.sin(t * Math.PI) * 0.45);
    for (let k = 0; k < 2; k++) {
      const a = s() * Math.PI * 2;
      cx(g, 0.07, 0.07, 0.07, Math.cos(a) * 0.55, 0.9 + s() * 0.8, Math.sin(a) * 0.55, '#1a1410');
    }
  },
  // a moita de junco: talos finos e retos, com as espigas marrons em cima
  junco: (g, s) => {
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + s();
      const r = 0.1 + s() * 0.22;
      const h = 0.8 + s() * 0.5;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      cx(g, 0.05, h, 0.05, x, 0, z, k % 2 ? '#5a7a34' : '#6a8a3a');
      if (k % 2 === 0) cx(g, 0.08, 0.22, 0.08, x, h, z, '#6a4424', 'pano');
    }
  },
};

/** De longe (a vista do mirante, milhares de árvores): só o tronco e um bloco de copa. */
const ARVORES_LONGE: Record<TipoArvore, (g: THREE.Group) => void> = {
  pinheiro: (g) => {
    cx(g, 0.24, 2.6, 0.24, 0, 0, 0, '#5a3a22', 'madeira');
    cx(g, 2.0, 0.6, 1.8, 0.1, 2.5, 0, '#3a6a2c', 'pano');
  },
  cipreste: (g) => {
    cx(g, 0.6, 3.0, 0.6, 0, 0.3, 0, '#2a4a24', 'pano');
  },
  oliveira: (g) => {
    cx(g, 0.28, 1.0, 0.26, 0, 0, 0, '#6a5a44', 'madeira');
    cx(g, 1.4, 0.95, 1.4, 0, 0.95, 0, '#7a8c5a', 'pano');
  },
  loureiro: (g) => {
    cx(g, 0.2, 0.8, 0.2, 0, 0, 0, '#5a3a20', 'madeira');
    cx(g, 1.5, 1.4, 1.5, 0, 0.6, 0, '#3a6e30', 'pano');
  },
  junco: (g) => {
    cx(g, 0.4, 1.0, 0.4, 0, 0, 0, '#5a7a34', 'pano');
  },
};

/** Quantas caras diferentes cada árvore tem (escolhidas pelo lugar): a mesma forma é usada por todas. */
const VARIANTES = 4;
const FORMAS_ARVORE = new Map<string, Forma>();
/** A forma de uma árvore (guardada: as árvores do campo são centenas, montadas sempre a partir dessas). */
export function formaDaArvore(tipo: TipoArvore, variante: number, longe = false): Forma {
  const v = longe ? 0 : Math.abs(Math.floor(variante)) % VARIANTES;
  const chave = `${tipo}|${v}|${longe}`;
  let f = FORMAS_ARVORE.get(chave);
  if (!f) {
    const g = new THREE.Group();
    if (longe) ARVORES_LONGE[tipo](g);
    else ARVORES[tipo](g, sorteio(v * 977 + tipo.length * 31 + 5));
    f = formaDe(g, true);
    FORMAS_ARVORE.set(chave, f);
  }
  return f;
}

// ------------------------------------------------------------------ as bancas
const BANCAS: Record<string, { toldo: string; coisas: string[] }> = {
  'banca-frutas': { toldo: '#c84a3a', coisas: ['#6a2a6a', '#c8304a', '#5a7a2a', '#e0a030'] },
  'banca-peixe': { toldo: '#3a6ab4', coisas: ['#b8c0c8', '#8a96a4', '#d0d8e0'] },
  'banca-panos': { toldo: '#4a8a4a', coisas: ['#c84a3a', '#3a6ab4', '#e8b83a', '#f0ece0'] },
  'banca-ervas': { toldo: '#8a9a3a', coisas: ['#4a7a34', '#6a8a3a', '#a8b85a'] },
  'banca-amuletos': { toldo: '#7a3a8a', coisas: ['#d8b040', '#c0c0c8', '#e06080', '#60a0e0'] },
  'banca-velas': { toldo: '#d8a020', coisas: ['#f0ece0', '#e8d8b0', '#f2c14e'] },
  'banca-sucata': { toldo: '#6a6a5a', coisas: ['#8a8a90', '#a8743a', '#5a5a62', '#7a5a34'] },
  'banca-figurinhas': { toldo: '#a42a2a', coisas: ['#e8dcc0', '#c8a040', '#3a6ab4', '#f2c14e'] },
  'banca-pao-doce': { toldo: '#d8a868', coisas: ['#c8944a', '#e8c070', '#8a5a2a', '#f0e0b0'] },
  'banca-oferendas-panteao': { toldo: '#e8c040', coisas: ['#f0ece0', '#c84a6a', '#e8b040', '#8a5a2a'] },
  'banca-estatuetas-deuses': { toldo: '#8a3a2a', coisas: ['#c8784a', '#e8dcc0', '#3a6ab4', '#c8a040'] },
  'banca-livros-poemas': { toldo: '#7a3a6a', coisas: ['#e8dcc0', '#a42a2a', '#3a5a8a', '#d8c8a0'] },
  'banca-tabuinhas': { toldo: '#6a5a3a', coisas: ['#c8a050', '#e8c070', '#8a6a3a'] },
  'banca-livros-mapas': { toldo: '#3a6a5a', coisas: ['#e8d8b0', '#c8a870', '#4a7a9a', '#a87a40'] },
  'banca-livros-fabia': { toldo: '#a8743a', coisas: ['#5a3a2a', '#e8dcc0', '#7a4a4a', '#2a2420'] },
  'banca-livros-criancas': { toldo: '#d86a3a', coisas: ['#f2c14e', '#3a6ab4', '#c84a3a', '#5a8a3a'] },
};

// ------------------------------------------------------------------ os modelos de cada enfeite
const MODELOS_RUA: Partial<Record<Enfeite['tipo'], Montar>> = {
  // A BANCA DA FEIRA: quatro paus, o balcão com as coisas à venda e o toldo listrado inclinado (1,5 vez o gladiador)
  banca: (g, s, e, w) => {
    const b = BANCAS[e.id] ?? BANCAS['banca-frutas']!;
    const L = w - 0.3;
    const D = 0.95;
    for (const [sx, sz, h] of [[-1, -1, 2.3], [1, -1, 2.3], [-1, 1, 2.05], [1, 1, 2.05]] as const) cx(g, 0.09, h, 0.09, (sx * (L - 0.09)) / 2, 0, (sz * (D - 0.09)) / 2, MAD_ESC, 'madeira');
    // o balcão
    cx(g, L - 0.1, 0.8, 0.62, 0, 0, 0.12, '#7a4a24', 'madeira');
    cx(g, L, 0.07, 0.7, 0, 0.8, 0.12, '#9a6a3a', 'madeira');
    // as coisas à venda, em montinhos
    const n = Math.round(L * 3.2);
    for (let k = 0; k < n; k++) {
      const x = -L / 2 + 0.18 + (k * (L - 0.36)) / Math.max(1, n - 1);
      const cor = b.coisas[Math.floor(s() * b.coisas.length)]!;
      const alto = e.id === 'banca-panos' ? 0.22 : 0.1 + s() * 0.1;
      cx(g, 0.2, alto, 0.22, x, 0.87, 0.02 + s() * 0.2, cor, e.id === 'banca-panos' ? 'pano' : 'liso');
    }
    // uns cestos no chão, na frente
    ci(g, 0.17, 0.13, 0.26, -L / 2 + 0.3, 0, 0.62, '#b08a50', 'palha', 8);
    // o toldo listrado (inclinado: mais alto atrás)
    const listras = Math.max(4, Math.round(L / 0.3));
    const larg = (L + 0.2) / listras;
    for (let k = 0; k < listras; k++) {
      const cor = k % 2 ? '#e8d8b0' : b.toldo;
      const t = cx(g, larg + 0.002, 0.05, D + 0.35, -(L + 0.2) / 2 + larg * (k + 0.5), 2.12, 0, cor, 'pano');
      t.rotation.x = 0.2;
      cx(g, larg + 0.002, 0.18, 0.04, -(L + 0.2) / 2 + larg * (k + 0.5), 1.88, (D + 0.35) / 2 - 0.02, cor, 'pano');
    }
  },
  // A FONTE DO PEIXE: a bacia redonda e baixa de pedra, a água, a coluninha e o peixe de bronze cuspindo água
  fonte: (g, s, _e, w) => {
    const r = Math.min(0.95, w / 2 - 0.05);
    ci(g, r, r + 0.04, 0.45, 0, 0, 0, '#8a8272', 'pedra', 14);
    ci(g, r + 0.02, r + 0.02, 0.06, 0, 0.45, 0, '#aaa292', 'pedra', 14);
    ci(g, r - 0.12, r - 0.12, 0.02, 0, 0.4, 0, '#3a6a8a', 'liso', 14);
    for (let k = 0; k < 6; k++) {
      const a = s() * Math.PI * 2;
      const d = 0.25 + s() * (r - 0.45);
      cx(g, 0.12, 0.01, 0.04, Math.cos(a) * d, 0.425, Math.sin(a) * d, '#8ac0d8');
    }
    ci(g, 0.14, 0.18, 0.75, 0, 0.4, 0, '#8a8272', 'pedra', 8);
    ci(g, 0.34, 0.14, 0.14, 0, 1.12, 0, '#aaa292', 'pedra', 10);
    ci(g, 0.28, 0.28, 0.02, 0, 1.25, 0, '#3a6a8a', 'liso', 10);
    // o peixe de bronze em cima, com a boca para a frente
    cx(g, 0.22, 0.3, 0.42, 0, 1.25, 0, '#a88a3a', 'metal');
    cx(g, 0.26, 0.16, 0.14, 0, 1.52, -0.22, '#7a6a3a', 'metal');
    cx(g, 0.05, 0.05, 0.02, 0.08, 1.42, 0.21, '#1a1410');
    // o jorro, em pedacinhos de água caindo para a frente
    for (let k = 0; k < 5; k++) cx(g, 0.06, 0.08, 0.1, 0, 1.36 - k * k * 0.04, 0.26 + k * 0.08, '#b8e0f0');
  },
  // O LAMPIÃO: o pé de ferro, o poste fino e a lanterna acesa lá em cima
  lampiao: (g) => {
    cx(g, 0.32, 0.12, 0.32, 0, 0, 0, '#4a4a4e', 'metal');
    cx(g, 0.08, 1.95, 0.08, 0, 0.1, 0, '#3a3a3e', 'metal');
    cx(g, 0.36, 0.06, 0.36, 0, 2.02, 0, '#2a2a2e', 'metal');
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) cx(g, 0.04, 0.4, 0.04, x * 0.15, 2.06, z * 0.15, '#2a2a2e', 'metal');
    brilho(g, 0.24, 0.36, 0.24, 0, 2.08, 0, '#f2c14e');
    cx(g, 0.44, 0.06, 0.44, 0, 2.46, 0, '#2a2a2e', 'metal');
    cx(g, 0.2, 0.1, 0.2, 0, 2.52, 0, '#2a2a2e', 'metal');
  },
  // A PLACA DE AVISO: o pau e a tábua com as listras vermelhas e brancas
  placa: (g) => {
    cx(g, 0.1, 1.3, 0.1, 0, 0, 0, '#5a3a1e', 'madeira');
    cx(g, 0.86, 0.6, 0.07, 0, 0.75, 0.06, '#c8a060', 'madeira');
    cx(g, 0.86, 0.05, 0.08, 0, 1.33, 0.06, '#e0c080', 'madeira');
    for (let k = 0; k < 4; k++) cx(g, 0.12, 0.3, 0.02, -0.3 + k * 0.2, 0.9, 0.105, k % 2 ? '#c03a2a' : '#f0e0c0');
  },
  // O BARCO NO RIO: o casco de madeira com as pontas levantadas, os bancos e o remo deitado
  'barco-rio': (g, _s, _e, w) => {
    const L = w - 0.4;
    cx(g, L - 0.4, 0.18, 0.7, 0, 0, 0, '#4a2a14', 'madeira');
    for (const z of [-0.36, 0.36]) cx(g, L - 0.2, 0.32, 0.08, 0, 0.1, z, '#6a4424', 'madeira');
    for (const x of [-1, 1]) {
      cx(g, 0.3, 0.42, 0.62, x * (L / 2 - 0.15), 0.08, 0, '#8a6440', 'madeira');
      cx(g, 0.18, 0.2, 0.3, x * (L / 2 + 0.02), 0.4, 0, '#8a6440', 'madeira');
    }
    cx(g, L - 0.2, 0.05, 0.1, 0, 0.42, -0.36, '#a87a4a', 'madeira');
    cx(g, L - 0.2, 0.05, 0.1, 0, 0.42, 0.36, '#a87a4a', 'madeira');
    for (const x of [-0.35, 0.35]) cx(g, 0.18, 0.05, 0.66, x, 0.28, 0, '#a87a4a', 'madeira');
    const remo = cx(g, L * 0.8, 0.04, 0.08, 0.1, 0.36, 0.1, '#c8a070', 'madeira');
    remo.rotation.y = 0.15;
  },
  // O VARAL: a corda de parede a parede com a roupa colorida pendurada
  varal: (g, s, _e, w) => {
    cx(g, w, 0.025, 0.025, 0, 1.95, 0, '#d8c8a0');
    const cores = ['#3a6ab4', '#e8b83a', '#c84a3a', '#f0ece0', '#4a9a5a', '#a05ab4'];
    const n = Math.max(1, Math.floor(w / 0.45));
    for (let k = 0; k < n; k++) {
      const alto = 0.4 + s() * 0.4;
      cx(g, 0.32, alto, 0.03, -w / 2 + 0.25 + k * 0.45, 1.95 - alto, 0, cores[Math.floor(s() * cores.length)]!, 'pano');
    }
  },
  // A REDE SECANDO: o cavalete de madeira com a rede esticada e as boias de cortiça
  'rede-secando': (g, _s, _e, w) => {
    const L = w - 0.3;
    for (const x of [-1, 1]) cx(g, 0.09, 1.55, 0.09, (x * L) / 2, 0, 0, '#6a4424', 'madeira');
    cx(g, L + 0.1, 0.08, 0.09, 0, 1.5, 0, '#6a4424', 'madeira');
    cx(g, L - 0.1, 1.15, 0.02, 0, 0.32, 0, '#b8a878', 'palha');
    for (let k = 0; k < 4; k++) cx(g, 0.13, 0.13, 0.07, -L / 2 + 0.3 + k * ((L - 0.6) / 3), 0.25, 0.02, '#c87a3a');
  },
  // O CABEÇO: o toco de pedra do cais com a corda dando duas voltas
  cabeco: (g) => {
    ci(g, 0.2, 0.22, 0.5, 0, 0, 0, '#9a9284', 'pedra', 8);
    ci(g, 0.25, 0.25, 0.08, 0, 0.5, 0, '#b8b0a0', 'pedra', 8);
    for (const y of [0.2, 0.3]) ci(g, 0.225, 0.225, 0.04, 0, y, 0, '#c8b890', 'palha', 8);
  },
  // O SARCÓFAGO: a caixa de pedra com as crianças esculpidas e a tampa de telhadinho
  sarcofago: (g, _s, _e, w) => {
    const L = w - 0.3;
    cx(g, L, 0.62, 0.72, 0, 0, 0, PEDRA_CL, 'pedra');
    cx(g, L + 0.08, 0.14, 0.8, 0, 0.62, 0, '#c8bca4', 'pedra');
    const tampa = cx(g, L + 0.04, 0.12, 0.42, 0, 0.7, 0, '#c8bca4', 'pedra');
    tampa.rotation.x = 0;
    cx(g, L - 0.1, 0.1, 0.24, 0, 0.82, 0, '#b8aa90', 'pedra');
    for (let k = 0; k < 4; k++) cx(g, 0.14, 0.32, 0.03, -L / 2 + 0.3 + k * ((L - 0.6) / 3), 0.14, 0.37, '#b8aa90', 'pedra');
  },
  // A PÉRGOLA: as duas colunas de mármore, as vigas de madeira e a parreira caindo com os cachos
  pergola: (g, s, _e, w) => {
    const L = w - 0.4;
    for (const x of [-1, 1]) {
      ci(g, 0.17, 0.19, 2.3, (x * L) / 2, 0.12, 0, MARMORE, 'pedra', 10);
      cx(g, 0.5, 0.14, 0.5, (x * L) / 2, 0, 0, '#d0c8b6', 'pedra');
    }
    for (const z of [-0.4, 0.4]) cx(g, w, 0.12, 0.1, 0, 2.42, z, '#6a4422', 'madeira');
    for (let x = -w / 2 + 0.2; x < w / 2; x += 0.5) cx(g, 0.07, 0.07, 1.1, x, 2.54, 0, '#6a4422', 'madeira');
    // a parreira: uns ramos caindo na frente e umas folhas por cima, com buracos (dá para ver as vigas)
    for (let x = -w / 2 + 0.15; x < w / 2; x += 0.3) {
      const cor = VERDES[Math.floor(s() * 3)]!;
      if (s() < 0.55) cx(g, 0.34, 0.08, 0.5 + s() * 0.4, x, 2.6, (s() - 0.5) * 0.5, cor, 'pano');
      if (s() < 0.45) {
        const desce = 0.2 + s() * 0.55;
        cx(g, 0.16, desce, 0.1, x, 2.5 - desce, 0.42, cor, 'pano');
        if (s() < 0.3) cx(g, 0.1, 0.14, 0.1, x, 2.36 - desce, 0.44, '#9ac060', 'pano');
      }
    }
  },
  // A CARROÇA QUEBRADA: tombada para um lado, uma roda em pé, a outra caída, e a cabeça de bronze amarrada
  carroca: (g, _s, _e, w) => {
    const L = w - 0.6;
    const caixa = new THREE.Group();
    cx(caixa, L, 0.1, 1.0, 0, 0.45, 0, '#7a4a24', 'madeira');
    for (const z of [-0.47, 0.47]) cx(caixa, L, 0.4, 0.06, 0, 0.55, z, '#7a4a24', 'madeira');
    for (const x of [-1, 1]) cx(caixa, 0.06, 0.4, 1.0, (x * (L - 0.06)) / 2, 0.55, 0, '#5a3418', 'madeira');
    cx(caixa, L, 0.05, 0.08, 0, 0.95, 0.47, '#9a6a3a', 'madeira');
    caixa.rotation.z = 0.12;
    g.add(caixa);
    // a roda em pé (do lado da frente) e a outra caída no chão
    const roda = ci(g, 0.42, 0.42, 0.08, 0, 0, 0, '#3a2410', 'madeira', 10);
    roda.rotation.x = Math.PI / 2;
    roda.position.set(-L / 4, 0.42, 0.56);
    ci(g, 0.14, 0.14, 0.1, -L / 4, 0.36, 0.56, '#6a4a2a', 'madeira', 8).rotation.x = Math.PI / 2;
    ci(g, 0.4, 0.4, 0.08, L / 2 + 0.1, 0, 0.5, '#3a2410', 'madeira', 10);
    // os cabos
    for (const z of [-0.3, 0.3]) cx(g, 0.9, 0.06, 0.06, -L / 2 - 0.4, 0.05, z, '#5a3418', 'madeira');
    // a cabeça de bronze amarrada em cima
    cx(g, 0.5, 0.55, 0.5, 0.2, 0.6, 0, '#a8743a', 'metal');
    cx(g, 0.34, 0.1, 0.06, 0.2, 0.95, 0.25, '#c8944a', 'metal');
    cx(g, 0.62, 0.03, 0.62, 0.2, 0.8, 0, '#d8c8a0');
  },
  // O ALTARZINHO DA ESQUINA: o pilar de pedra com o nicho, os deuses de barro, as velas e as flores
  'altar-esquina': (g) => {
    cx(g, 0.8, 1.4, 0.4, 0, 0, -0.1, '#c8b090', 'pedra');
    cx(g, 0.9, 0.08, 0.5, 0, 1.4, -0.1, '#e0d0b0', 'pedra');
    const t = cx(g, 0.9, 0.06, 0.32, 0, 1.47, -0.02, '#a8503a');
    t.rotation.x = 0.4;
    cx(g, 0.5, 0.6, 0.06, 0, 0.7, 0.08, '#3a2a20');
    cx(g, 0.12, 0.38, 0.08, -0.1, 0.72, 0.12, '#b8683a');
    cx(g, 0.12, 0.32, 0.08, 0.1, 0.72, 0.12, '#a85a32');
    cx(g, 0.7, 0.06, 0.24, 0, 0.5, 0.16, '#a89a7a', 'pedra');
    for (let k = 0; k < 3; k++) {
      cx(g, 0.06, 0.16, 0.06, -0.22 + k * 0.22, 0.56, 0.2, '#f0ece0');
      brilho(g, 0.04, 0.06, 0.04, -0.22 + k * 0.22, 0.72, 0.2, '#f2a03a');
    }
    cx(g, 0.2, 0.12, 0.16, -0.3, 0, 0.22, '#8a6a7a', 'pano');
  },
  // O COCHO DE ÁGUA: a pedra comprida com água e as moedas no fundo, e a bica
  bebedouro: (g, _s, _e, w) => {
    const L = w - 0.2;
    cx(g, L, 0.55, 0.7, 0, 0, 0, '#9a8e78', 'pedra');
    cx(g, L - 0.16, 0.02, 0.54, 0, 0.5, 0, '#3a6a8a');
    for (let k = 0; k < 3; k++) cx(g, 0.06, 0.01, 0.06, -0.3 + k * 0.3, 0.52, 0.05, '#d8b040');
    cx(g, 0.1, 0.9, 0.1, L / 2 - 0.2, 0.3, -0.3, '#6a6a72', 'metal');
    cx(g, 0.08, 0.08, 0.26, L / 2 - 0.2, 1.1, -0.18, '#6a6a72', 'metal');
  },
  // O MARCO DA ESTRADA: a coluna curta e redonda, gravada
  marco: (g) => {
    ci(g, 0.2, 0.22, 0.9, 0, 0, 0, '#d8ccb0', 'pedra', 10);
    ci(g, 0.25, 0.25, 0.1, 0, 0.9, 0, '#c8bca0', 'pedra', 10);
    cx(g, 0.18, 0.04, 0.02, 0, 0.66, 0.21, '#5a4a3a');
  },
  // O OBELISCO: a agulha de pedra vermelha com os desenhos e a ponta dourada
  obelisco: (g) => {
    cx(g, 0.95, 0.45, 0.95, 0, 0, 0, '#d8cfbc', 'pedra');
    const n = 8;
    for (let k = 0; k < n; k++) {
      const w = 0.52 - k * 0.025;
      cx(g, w, 0.48, w, 0, 0.45 + k * 0.48, 0, k % 2 ? '#b8664a' : '#a85a40', 'pedra');
      cx(g, 0.1, 0.12, 0.02, 0.05 * (k % 2 ? 1 : -1), 0.6 + k * 0.48, w / 2 + 0.005, '#7a3a2a');
    }
    cx(g, 0.3, 0.25, 0.3, 0, 0.45 + n * 0.48, 0, '#e8c860', 'metal');
    cx(g, 0.14, 0.14, 0.14, 0, 0.7 + n * 0.48, 0, '#e8c860', 'metal');
  },
  // A COLUNA SOLTA: base, fuste de mármore e capitel
  coluna: (g, _s, e) => {
    cx(g, 0.75, 0.22, 0.75, 0, 0, 0, '#d0c8b6', 'pedra');
    ci(g, 0.27, 0.3, 2.6, 0, 0.22, 0, MARMORE, 'pedra', 10);
    cx(g, 0.8, 0.22, 0.8, 0, 2.82, 0, '#f4eee2', 'pedra');
    if (e.id === 'col-2') for (let k = 0; k < 6; k++) cx(g, 0.14, 0.12, 0.06, (k % 2 ? 0.12 : -0.12), 0.8 + k * 0.3, 0.28, '#4a7a2a', 'pano');
  },
  // A BANDEIRA: a base de pedra, o mastro alto e o pano
  bandeira: (g, _s, e) => {
    const pano = e.id === 'bandeira-verdes' ? '#3a8a3a' : e.id === 'bandeira-azuis' ? '#3a5a9a' : '#a42a2a';
    cx(g, 0.55, 0.55, 0.55, 0, 0, 0, '#9a8e78', 'pedra');
    cx(g, 0.09, 3.9, 0.09, 0, 0.5, 0, '#8a7a5a', 'madeira');
    cx(g, 0.16, 0.16, 0.16, 0, 4.4, 0, '#c8a040', 'metal');
    for (let k = 0; k < 4; k++) cx(g, 0.28, 1.3, 0.04, 0.2 + k * 0.28, 3.0, Math.sin(k * 1.3) * 0.05, k === 2 ? '#c8a040' : pano, 'pano');
  },
  // O POSTE DO REVEZAMENTO: madeira alta com as três marcas (bronze, prata e ouro)
  poste: (g) => {
    cx(g, 0.3, 3.4, 0.3, 0, 0, 0, '#7a5a34', 'madeira');
    cx(g, 0.38, 0.14, 0.38, 0, 3.4, 0, '#5a3a1e', 'madeira');
    for (const [y, c] of [[2.9, '#f2c14e'], [1.4, '#c0c0c8'], [0.9, '#b87a40']] as const) cx(g, 0.34, 0.1, 0.34, 0, y, 0, c, 'metal');
    cx(g, 0.04, 0.6, 0.04, 0.17, 0.3, 0.1, '#e8dcc0', 'pano');
  },
  // A ESTÁTUA DO CENSOR: o pedestal alto, o manto reto, o braço estendido mandando parar e o olho único
  'estatua-censor': (g) => {
    cx(g, 1.7, 0.22, 1.2, 0, 0, 0, '#b8ae98', 'pedra');
    cx(g, 1.4, 1.3, 1.0, 0, 0.22, 0, '#cfc6b4', 'pedra');
    cx(g, 1.6, 0.16, 1.15, 0, 1.52, 0, '#e0d8c6', 'pedra');
    for (let k = 0; k < 5; k++) cx(g, 0.16, 0.05, 0.02, -0.4 + k * 0.2, 1.0, 0.51, '#6a5e4a');
    cx(g, 0.8, 1.9, 0.6, 0, 1.68, 0, '#ece6da', 'pedra');
    for (let k = 0; k < 4; k++) cx(g, 0.04, 1.6, 0.02, -0.24 + k * 0.16, 1.7, 0.31, '#d0c8b8');
    cx(g, 0.9, 0.3, 0.66, 0, 3.4, 0, '#f6f2ea', 'pedra');
    cx(g, 0.24, 0.24, 0.9, 0.42, 3.25, 0.4, '#ece6da', 'pedra');
    cx(g, 0.28, 0.34, 0.1, 0.42, 3.25, 0.88, '#f6f2ea', 'pedra');
    cx(g, 0.5, 0.6, 0.5, 0, 3.7, 0, '#f2ede2', 'pedra');
    cx(g, 0.1, 0.08, 0.02, 0, 4.05, 0.26, '#2a2420');
  },
  // O BONECO DE TREINO: o poste com braço, o corpo de palha amarrado e a cara simpática
  boneco: (g) => {
    cx(g, 0.1, 1.7, 0.1, 0, 0, 0, '#6a4a2a', 'madeira');
    ci(g, 0.26, 0.26, 0.7, 0, 0.55, 0, '#c8a858', 'palha', 8);
    for (const y of [0.65, 0.85, 1.05]) ci(g, 0.27, 0.27, 0.05, 0, y, 0, '#7a5a34', 'liso', 8);
    cx(g, 1.0, 0.12, 0.12, 0, 1.12, 0, '#8a6a3a', 'madeira');
    cx(g, 0.38, 0.4, 0.34, 0, 1.3, 0, '#d8b868', 'palha');
    for (const x of [-0.08, 0.08]) cx(g, 0.06, 0.06, 0.02, x, 1.5, 0.17, '#1a1410');
    cx(g, 0.14, 0.03, 0.02, 0, 1.4, 0.17, '#7a3a2a');
  },
  // O BONECO DE COURO: o saco de couro recheado de areia pendurado na trave
  'boneco-couro': (g) => {
    for (const x of [-0.4, 0.4]) cx(g, 0.1, 2.0, 0.1, x, 0, 0, '#6a4a2a', 'madeira');
    cx(g, 1.0, 0.1, 0.12, 0, 1.95, 0, '#5a3a1e', 'madeira');
    cx(g, 0.03, 0.3, 0.03, 0, 1.65, 0, '#c8b088');
    ci(g, 0.24, 0.27, 0.9, 0, 0.75, 0, '#8a5a32', 'pano', 8);
    ci(g, 0.25, 0.25, 0.05, 0, 1.05, 0, '#5a3418', 'liso', 8);
  },
  // O BONECO DE ESCUDO: o corpo de madeira com o escudo redondo que gira no braço
  'boneco-escudo': (g) => {
    cx(g, 0.12, 1.6, 0.12, 0, 0, 0, '#6a4a2a', 'madeira');
    cx(g, 0.4, 0.6, 0.26, 0, 0.7, 0, '#8a6a3a', 'madeira');
    cx(g, 0.9, 0.1, 0.1, 0, 1.15, 0, '#6a4a2a', 'madeira');
    const esc = ci(g, 0.34, 0.34, 0.06, 0, 0, 0, '#a83a2a', 'madeira', 12);
    esc.rotation.x = Math.PI / 2;
    esc.position.set(0.42, 1.1, 0.12);
    const umbo = ci(g, 0.08, 0.08, 0.04, 0, 0, 0, BRONZE, 'metal', 8);
    umbo.rotation.x = Math.PI / 2;
    umbo.position.set(0.42, 1.1, 0.17);
    cx(g, 0.3, 0.3, 0.3, 0, 1.3, 0, '#a07a48', 'madeira');
  },
  // A CERCA DE LANÇAS: o cavalete com as lanças de treino em pé
  lancas: (g) => {
    for (const x of [-0.35, 0.35]) cx(g, 0.08, 1.2, 0.08, x, 0, 0, '#6a4424', 'madeira');
    for (const y of [0.3, 1.1]) cx(g, 0.9, 0.08, 0.1, 0, y, 0, '#5a3a1e', 'madeira');
    for (let k = 0; k < 6; k++) {
      cx(g, 0.04, 2.1, 0.04, -0.3 + k * 0.12, 0.05, 0.08, '#a07a48', 'madeira');
      cx(g, 0.06, 0.14, 0.06, -0.3 + k * 0.12, 2.15, 0.08, k === 3 ? '#c8c8d0' : '#d8b878', k === 3 ? 'metal' : 'madeira');
    }
  },
  // A PILHA DE PEDRAS DE TREINO: o cesto de vime cheio de pedras do tamanho de um pão
  'pedras-treino': (g, s) => {
    cx(g, 1.4, 0.6, 0.8, 0, 0, 0, '#8a6a3a', 'palha');
    const cores = ['#9a948a', '#7a746a', '#aaa49a', '#8a847a'];
    for (let k = 0; k < 8; k++) cx(g, 0.3, 0.22, 0.28, -0.5 + (k % 4) * 0.33, 0.6 + Math.floor(k / 4) * 0.2, -0.15 + (Math.floor(k / 4) % 2) * 0.3 + (s() - 0.5) * 0.1, cores[k % 4]!, 'pedra');
  },
  // O LIXO DO BECO: cacos de ânfora, casca de fruta e um rato
  lixo: (g, s, _e, w) => {
    const cores = ['#b8683a', '#7a5a3a', '#6a7a3a', '#8a8272'];
    for (let k = 0; k < 9; k++) {
      const b = cx(g, 0.18 + s() * 0.2, 0.08 + s() * 0.15, 0.18 + s() * 0.2, (s() - 0.5) * (w - 0.5), 0, (s() - 0.5) * 0.6, cores[k % 4]!);
      b.rotation.y = s() * 3;
    }
    cx(g, 0.22, 0.12, 0.1, 0.4, 0, 0.3, '#5a5a62');
    cx(g, 0.14, 0.02, 0.02, 0.58, 0.05, 0.3, '#5a5a62');
  },
  // O TRIPÉ DE APOLO: três pés de bronze, a bacia e a chama
  tripe: (g) => {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const p = cx(g, 0.06, 1.2, 0.06, Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22, '#a8782a', 'metal');
      p.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15);
    }
    ci(g, 0.4, 0.25, 0.22, 0, 1.15, 0, '#c8962a', 'metal', 10);
    brilho(g, 0.4, 0.3, 0.4, 0, 1.3, 0, '#e8762a');
    brilho(g, 0.26, 0.3, 0.26, 0, 1.55, 0, '#f4b040');
    brilho(g, 0.12, 0.2, 0.12, 0, 1.8, 0, '#fff0a0');
  },
  // O MAUSOLÉU REDONDO: a base quadrada, a torre larga de pedra clara, o friso e as ameias
  mausoleu: (g, _s, _e, w) => {
    const r = w / 2 - 0.25;
    cx(g, w - 0.1, 0.6, w - 0.1, 0, 0, -0.5, '#a89a84', 'pedra');
    ci(g, r, r, 2.0, 0, 0.6, -0.5, '#e0d4bc', 'pedra', 16);
    ci(g, r + 0.04, r + 0.04, 0.35, 0, 1.6, -0.5, '#c8bca4', 'pedra', 16);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      cx(g, 0.3, 0.35, 0.3, Math.cos(a) * (r - 0.1), 2.6, -0.5 + Math.sin(a) * (r - 0.1), '#b8aa90', 'pedra');
    }
    cx(g, 0.5, 0.7, 0.1, 0, 0.6, -0.5 + r, '#2a2420');
  },
};

/** Os móveis prontos (moveis3d) que servem de modelo para um enfeite da rua. */
const COMO_MOVEL: Partial<Record<Enfeite['tipo'], string>> = {
  poco: 'poco',
  'relogio-sol': 'relogio-de-sol',
  sucata: 'pilha-sucata',
  'canos-empilhados': 'pilha-canos',
  'carrinho-farinha': 'carrinho-terra',
  engrenagem: 'engrenagem-moinho',
};

/** As árvores que são enfeites (o tipo de árvore e a escala). */
const ARVORE_DO_ENFEITE: Partial<Record<Enfeite['tipo'], TipoArvore>> = { pinheiro: 'pinheiro', cipreste: 'cipreste', loureiro: 'loureiro', junco: 'junco' };

/** Tem modelo 3D próprio (não o desenho em blocos)? */
export const temModeloDeRua = (tipo: Enfeite['tipo']) => tipo in MODELOS_RUA || tipo in COMO_MOVEL || tipo in ARVORE_DO_ENFEITE;

// ------------------------------------------------------------------ o desenho em blocos (o que não tem modelo)
const COR = new THREE.Color();
/**
 * O DESENHO EM BLOCOS: o desenho do enfeite (a tela de `larg` × `alt` quadradinhos) vira blocos com grossura.
 * Cada linha de pixels (de 2 em 2) vira barrinhas, uma por trecho da mesma cor; o meio-transparente (a sombra
 * pintada no chão) fica de fora. A frente fica para +z; o pé no meio, embaixo.
 */
export function emBlocos(c: HTMLCanvasElement, larg: number, alt: number, fundo: number): THREE.Mesh | null {
  const cx2 = c.getContext('2d');
  if (!cx2) return null;
  const passo = 2;
  const W = Math.floor(c.width / passo);
  const H = Math.floor(c.height / passo);
  let dados: Uint8ClampedArray;
  try {
    dados = cx2.getImageData(0, 0, c.width, c.height).data;
  } catch {
    return null;
  }
  const tx = larg / W;
  const ty = alt / H;
  const pos: number[] = [];
  const col: number[] = [];
  const cor = (x: number, y: number) => {
    const i = ((y * passo + 1) * c.width + (x * passo + 1)) * 4;
    return dados[i + 3]! < 160 ? -1 : (dados[i]! << 16) | (dados[i + 1]! << 8) | dados[i + 2]!;
  };
  const face = (a: number[], b: number[], cc: number[], d: number[], k: number) => {
    for (const p of [a, b, cc, a, cc, d]) {
      pos.push(p[0]!, p[1]!, p[2]!);
      col.push(COR.r * k, COR.g * k, COR.b * k);
    }
  };
  const z0 = -fundo / 2;
  const z1 = fundo / 2;
  for (let y = 0; y < H; y++) {
    let x = 0;
    while (x < W) {
      const k = cor(x, y);
      if (k < 0) {
        x++;
        continue;
      }
      let x2 = x + 1;
      while (x2 < W && cor(x2, y) === k) x2++;
      COR.setRGB(((k >> 16) & 255) / 255, ((k >> 8) & 255) / 255, (k & 255) / 255, THREE.SRGBColorSpace);
      const a0 = -larg / 2 + x * tx;
      const a1 = -larg / 2 + x2 * tx;
      const b1 = alt - y * ty;
      const b0 = b1 - ty;
      face([a0, b0, z1], [a1, b0, z1], [a1, b1, z1], [a0, b1, z1], 0.95); // frente
      face([a1, b0, z0], [a0, b0, z0], [a0, b1, z0], [a1, b1, z0], 0.82); // costas
      if (y === 0 || cor(x, y - 1) < 0 || x2 - x > 1) face([a0, b1, z1], [a1, b1, z1], [a1, b1, z0], [a0, b1, z0], 1.1); // em cima
      if (y === H - 1 || cor(x, y + 1) < 0) face([a0, b0, z0], [a1, b0, z0], [a1, b0, z1], [a0, b0, z1], 0.55); // embaixo
      face([a0, b0, z0], [a0, b0, z1], [a0, b1, z1], [a0, b1, z0], 0.75); // esquerda
      face([a1, b0, z1], [a1, b0, z0], [a1, b1, z0], [a1, b1, z1], 0.75); // direita
      x = x2;
    }
  }
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(geo, materialDeVertice(null, THREE.FrontSide));
}

/** Quão grosso fica o desenho em blocos: o que é chato de verdade (portão, cartaz) fica fino. */
const FINO = new Set(['cartaz', 'portao', 'portao-ludus', 'tapume', 'barricada', 'cipo-agua', 'bica-aqueduto', 'roda-agua', 'carceres', 'camarote', 'palanque']);

/**
 * O enfeite da rua em 3D: a forma (pontos no mundo, prontos para juntar) e a caixa dele. `chao` dá a altura do
 * chão; `giro` é para onde a frente olha quando o enfeite não diz (`frente`); `tela` é o desenho dele (para o que
 * não tem modelo). Nulo: fica do jeito antigo (o vapor, os arcos).
 */
export function enfeite3d(e: Enfeite, k: { w: number; h: number; dx: number; dy: number }, chao: (x: number, y: number) => number, giro: number, tela: () => HTMLCanvasElement): { forma: Forma; matriz: THREE.Matrix4 } | null {
  const w = Math.max(1, k.w);
  // o meio da pegada: na largura do desenho, no quadradinho de baixo dele
  const mx = e.x + k.dx + k.w / 2;
  const mz = e.y + k.dy + k.h - 0.5;
  const rot = e.frente !== undefined ? [0, Math.PI / 2, Math.PI, -Math.PI / 2][e.frente]! : giro;
  const s = sorteio(e.x * 131 + e.y * 17 + e.tipo.length);
  const arvore = ARVORE_DO_ENFEITE[e.tipo];
  const matriz = new THREE.Matrix4();
  const lugar = (escala = 1) => matriz.compose(new THREE.Vector3(mx, chao(mx, mz), mz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(escala, escala, escala));
  if (arvore) {
    lugar(0.9 + s() * 0.25);
    return { forma: formaDaArvore(arvore, e.x * 7 + e.y * 3), matriz };
  }
  const movel = COMO_MOVEL[e.tipo];
  if (movel) {
    const g = movel3d(movel, -0.5, -0.5, 0, 0, 1, 1);
    if (!g) return null;
    const raiz = new THREE.Group();
    raiz.add(g);
    lugar();
    return { forma: formaDe(raiz), matriz };
  }
  const montar = MODELOS_RUA[e.tipo];
  if (montar) {
    const g = new THREE.Group();
    montar(g, s, e, w);
    lugar();
    return { forma: formaDe(g), matriz };
  }
  const blocos = emBlocos(tela(), k.w, k.h, FINO.has(e.tipo) ? 0.12 : Math.min(0.9, Math.max(0.3, k.w * 0.3)));
  if (!blocos) return null;
  const g = new THREE.Group();
  g.add(blocos);
  // o desenho em pé começava na beirada sul da pegada: o pé dos blocos fica ali (meio quadradinho para o sul)
  blocos.position.z = FINO.has(e.tipo) ? 0.4 : 0.5 - Math.min(0.45, Math.max(0.15, k.w * 0.15));
  const f = formaDe(g);
  blocos.geometry.dispose();
  lugar();
  return { forma: f, matriz };
}

