import * as THREE from 'three';
import { SALA, type SalaRoma } from '@/game/roma/romaNova';
import { sorteio, tela, textura } from './pixel3d';
import { cor, Malha, type Recorte, type V3 } from './malha3d';
import { telaDoBrilho } from './coliseu3d';

/**
 * A ARENA POR DENTRO (11/12/2026, o Lucas: "quando você entra na arena, tem só um monte de preto em volta").
 * Agora, em volta da areia, o Coliseu inteiro:
 * - O PÓDIO: o muro de mármore em volta da areia, pintado de painéis, com os portões (o grande, por onde se entra;
 *   o do túnel, do lado esquerdo; e o fechado, do lado direito, com a grade);
 * - A ARQUIBANCADA (a cávea) subindo em degraus por todo lado, em três andares separados por muros com as bocas
 *   das escadas, cheia de gente (a plateia é desenhada numa tela só e se mexe: uns levantam os braços);
 * - O CAMAROTE DO CENSOR no meio do lado de cima, com o toldo roxo, as colunas e a cadeira vazia;
 * - O ÁTICO lá no alto, com os mastros, e o VELÁRIO (o toldo enorme de pano listrado) por cima da plateia;
 * - O CÉU da hora no buraco do meio (de manhã azul, de tarde laranja, de noite com estrelas) e os braseiros
 *   acesos em volta da areia.
 * Tudo numa malha só, com uma tela só (mais o céu e o brilho do fogo): três ou quatro desenhos por quadro.
 */

/** O meio da arena e o muro do pódio (a elipse por fora da areia em que se anda: 15,6 × 9,6). */
const CX = 18;
const CZ = 12;
const A0 = 16.3;
const B0 = 10.3;
const SEGMENTOS = 112;
const ALTO_DO_PODIO = 2.25;
/** A tela da arena: 16 pixels por quadradinho; cada faixa se repete pela volta inteira. */
const W = 256;
const H = 256;
const FAIXA = {
  podio: { y: 0, h: 36 },
  degrau: { y: 40, h: 9 },
  piso: { y: 52, h: 12 },
  gente: [66, 78, 90, 102].map((y) => ({ y, h: 10 })),
  muro: { y: 116, h: 24 },
  atico: { y: 144, h: 48 },
  velario: { y: 196, h: 40 },
};
const BRANCO: Recorte = { x: 248, y: 244, w: 6, h: 6 };

/** Os portões no pódio: o meio (em x ou z), a largura, a altura e para onde é a saída (o lado de fora). */
interface Portao {
  nome: 'grande' | 'tunel' | 'fechado';
  /** O ângulo do meio na elipse e a largura (no mundo). */
  lado: 'sul' | 'oeste' | 'leste';
  meio: number;
  larg: number;
  alto: number;
  fundo: number;
}
const PORTOES: Portao[] = [
  { nome: 'grande', lado: 'sul', meio: 18.5, larg: 2.5, alto: 2.0, fundo: 5.5 },
  { nome: 'tunel', lado: 'oeste', meio: 12.5, larg: 2.6, alto: 1.95, fundo: 5 },
  { nome: 'fechado', lado: 'leste', meio: 12.5, larg: 2.6, alto: 1.95, fundo: 1.4 },
];
/** O camarote do Censor, no meio do lado de cima (de x0 a x1). */
const CAMAROTE = { x0: 14.8, x1: 21.2 };

/** O ponto da elipse com o deslocamento d (para fora) no ângulo t. */
const naElipse = (t: number, d: number): [number, number] => [CX + Math.cos(t) * (A0 + d), CZ + Math.sin(t) * (B0 + d)];

/** O portão que corta este pedaço do pódio (o meio do pedaço dentro da largura dele). */
function portaoEm(t: number): Portao | undefined {
  const [x, z] = naElipse(t, 0);
  return PORTOES.find((p) =>
    p.lado === 'sul' ? z > CZ && Math.abs(x - p.meio) < p.larg / 2 : p.lado === 'oeste' ? x < CX && Math.abs(z - p.meio) < p.larg / 2 : x > CX && Math.abs(z - p.meio) < p.larg / 2,
  );
}

// ------------------------------------------------------------------------------------------------ a tela
function pintarTelaDaArena(c: CanvasRenderingContext2D, quadro: number) {
  const s = sorteio(11);
  const r = (x: number, y: number, w: number, h: number, f: string) => {
    c.fillStyle = f;
    c.fillRect(x, y, w, h);
  };
  // O PÓDIO: o rodapé de pedra, os painéis pintados (vermelho e ocre) com moldura de mármore e a cornija
  {
    const { y, h } = FAIXA.podio;
    r(0, y, W, h, '#e8e0cc');
    for (let x = 0; x < W; x += 32) {
      const vermelho = (x / 32) % 2 === 0;
      r(x + 3, y + 7, 26, h - 14, vermelho ? '#8a3424' : '#b8862e');
      r(x + 5, y + 9, 22, h - 18, vermelho ? '#9e4030' : '#c8983a');
      r(x + 3, y + 7, 26, 1, '#6a5a44');
      // o enfeite do meio do painel: a coroa (no vermelho) e o losango (no ocre)
      if (vermelho) for (let a = 0; a < 360; a += 45) r(Math.round(x + 15 + Math.cos((a * Math.PI) / 180) * 4), Math.round(y + 17 + Math.sin((a * Math.PI) / 180) * 4), 2, 2, '#7ab04a');
      else for (let k = 0; k < 5; k++) r(x + 16 - k, y + 13 + k, 2 * k + 1, 1, '#8a3424'), r(x + 16 - k, y + 22 - k, 2 * k + 1, 1, '#8a3424');
      r(x, y + 4, 1, h - 8, '#c8bca0');
    }
    r(0, y, W, 3, '#f6f0e0');
    r(0, y + 3, W, 2, '#8a7a5e');
    r(0, y + h - 5, W, 5, '#6a5a44');
    r(0, y + h - 6, W, 1, '#c8bca0');
    // os riscos e as manchas de quem bateu no muro (areia e marcas)
    for (let k = 0; k < 40; k++) r(Math.floor(s() * W), y + h - 8 + Math.floor(s() * 6), 2, 1, '#a8987a');
  }
  // O DEGRAU (a frente de cada fileira de assento) e O PISO (onde se senta e se anda), com as almofadas da Víbia
  {
    const { y, h } = FAIXA.degrau;
    r(0, y, W, h, '#d4c8ac');
    r(0, y, W, 1, '#f2ead6');
    r(0, y + h - 1, W, 1, '#9a8c70');
    for (let x = 0; x < W; x += 20 + Math.floor(s() * 10)) r(x, y + 1, 1, h - 2, '#b0a284');
  }
  {
    const { y, h } = FAIXA.piso;
    r(0, y, W, h, '#c4b89c');
    for (let x = 0; x < W; x += 24 + Math.floor(s() * 8)) r(x, y, 1, h, '#a49678');
    for (let k = 0; k < 18; k++) r(Math.floor(s() * W), y + 2 + Math.floor(s() * (h - 4)), 4, 2, ['#a8302a', '#3a5a9a', '#c8a040', '#4a7a4a'][Math.floor(s() * 4)]!);
  }
  // A PLATEIA: cabecinhas e túnicas, cada fileira de um jeito (no quadro 1, uns levantam os braços)
  const peles = ['#f0c8a0', '#e0a878', '#c8905a', '#8a5a3a', '#6a4028'];
  const roupas = ['#e8e0cc', '#e8e0cc', '#a8302a', '#3a5a9a', '#4a7a4a', '#c8a040', '#7a5a3a', '#d8c8a8', '#5a2a6a', '#8a8a90', '#c86a3a'];
  FAIXA.gente.forEach((f, i) => {
    const sp = sorteio(100 + i * 17);
    let x = Math.floor(sp() * 3);
    while (x < W - 4) {
      const larg = 4 + (sp() < 0.3 ? 1 : 0);
      if (sp() < 0.08) {
        x += larg + 1; // um lugar vazio
        continue;
      }
      const crianca = sp() < 0.12;
      const topo = f.y + (crianca ? 3 : 1) + (sp() < 0.3 ? 1 : 0);
      const roupa = roupas[Math.floor(sp() * roupas.length)]!;
      const pele = peles[Math.floor(sp() * peles.length)]!;
      const cabelo = ['#2a1a10', '#4a2e18', '#6a4a2a', '#c8c0b0', '#1a1410'][Math.floor(sp() * 5)]!;
      const ergue = quadro === 1 && sp() < 0.28;
      const mexe = sp();
      // o corpo
      r(x, topo + 3, larg, f.y + f.h - topo - 3, roupa);
      r(x, topo + 3, 1, f.y + f.h - topo - 3, '#00000033');
      // a cabeça
      const hx = x + Math.floor((larg - 3) / 2) + (quadro === 1 && mexe < 0.15 ? 1 : 0);
      r(hx, topo, 3, 3, pele);
      r(hx, topo, 3, 1, cabelo);
      // os braços para cima (comemorando) ou o lencinho branco balançando
      if (ergue) {
        r(x - 1, topo - 1, 1, 4, pele);
        r(x + larg, topo - 1, 1, 4, pele);
        if (mexe < 0.4) r(x + larg, topo - 3, 2, 2, '#f6f2e8');
      }
      x += larg + (sp() < 0.5 ? 1 : 0);
    }
  });
  // O MURO entre os andares da arquibancada: pedra com as bocas das escadas (os vomitórios) e o parapeito
  {
    const { y, h } = FAIXA.muro;
    r(0, y, W, h, '#d8ccb0');
    for (let yy = y + 6; yy < y + h; yy += 6) r(0, yy, W, 1, '#b4a688');
    for (let x = 0; x < W; x += 64) {
      // a boca da escada: o arco escuro com gente chegando lá dentro
      const bx = x + 26;
      for (let yy = 0; yy < h - 4; yy++)
        for (let xx = 0; xx < 12; xx++) {
          const dx = xx + 0.5 - 6;
          if (yy < 6 && dx * dx + (yy - 6) ** 2 > 36) continue;
          r(bx + xx, y + 4 + yy, 1, 1, yy < 8 ? '#1a120c' : '#2a1e14');
        }
      r(bx + 3, y + 12, 3, 3, '#e0a878');
      r(bx + 3, y + 15, 3, 5, '#a8302a');
      r(bx + 7, y + 13, 3, 3, '#c8905a');
      r(bx + 7, y + 16, 3, 4, '#3a5a9a');
      // a inscrição gasta (o setor e o número)
      r(x + 6, y + 8, 14, 1, '#9a8c70');
      r(x + 44, y + 8, 12, 1, '#9a8c70');
    }
    r(0, y, W, 3, '#f2ead6');
    r(0, y + 3, W, 1, '#9a8c70');
  }
  // O ÁTICO: o muro mais alto, com as pilastras, as janelinhas quadradas e as mísulas dos mastros
  {
    const { y, h } = FAIXA.atico;
    r(0, y, W, h, '#cdbf9e');
    for (let yy = y + 8; yy < y + h; yy += 8) r(0, yy, W, 1, '#ad9e7e');
    for (let x = 0; x < W; x += 32) {
      r(x + 1, y + 4, 4, h - 6, '#e2d6b8');
      r(x + 5, y + 4, 1, h - 6, '#9a8c70');
      r(x, y + 4, 6, 3, '#efe4c8');
      if ((x / 32) % 2 === 0) {
        r(x + 13, y + 14, 8, 10, '#2a1e14');
        r(x + 13, y + 14, 8, 1, '#9a8c70');
      } else {
        r(x + 14, y + 30, 6, 4, '#3a2c1e'); // a mísula do mastro
        r(x + 15, y + 6, 4, 24, '#6a4a2a'); // o mastro passando na frente
      }
    }
    r(0, y, W, 4, '#efe4c8');
    r(0, y + 4, W, 1, '#8a7c60');
    r(0, y + h - 3, W, 3, '#9a8c70');
  }
  // O VELÁRIO: as listras de pano (creme e terracota), as cordas e a luz do sol passando pelo pano
  {
    const { y, h } = FAIXA.velario;
    for (let x = 0; x < W; x += 16) {
      const creme = (x / 16) % 2 === 0;
      for (let yy = 0; yy < h; yy++) {
        const k = yy / h;
        r(x, y + yy, 16, 1, creme ? (k < 0.5 ? '#efe4c8' : '#e2d4b2') : k < 0.5 ? '#c4643e' : '#b0583a');
      }
      r(x + 15, y, 1, h, '#8a5a3a'); // a costura (a corda por baixo)
    }
    r(0, y + h - 2, W, 2, '#6a4a2a');
  }
  r(BRANCO.x - 2, BRANCO.y - 2, BRANCO.w + 4, BRANCO.h + 4, '#ffffff');
}

// ------------------------------------------------------------------------------------------------ o céu
function corDoCeuDaArena(f: number): { alto: string; baixo: string; noite: boolean } {
  if (f < 0.06) return { alto: '#5a8ad0', baixo: '#f0c090', noite: false };
  if (f < 0.6) return { alto: '#4a86d0', baixo: '#bcdcf0', noite: false };
  if (f < 0.66) return { alto: '#5a5aa0', baixo: '#f09a5a', noite: false };
  if (f < 0.72) return { alto: '#2a2a5a', baixo: '#a0506a', noite: true };
  return { alto: '#0a0e28', baixo: '#283066', noite: true };
}
function pintarCeuDaArena(c: CanvasRenderingContext2D, f: number) {
  const { alto, baixo, noite } = corDoCeuDaArena(f);
  const Wc = c.canvas.width;
  const Hc = c.canvas.height;
  // o que aparece é o pedaço de cima (o ático tapa o horizonte): a cor de cima vai até o meio
  const gr = c.createLinearGradient(0, 0, 0, Hc);
  gr.addColorStop(0, alto);
  gr.addColorStop(0.55, alto);
  gr.addColorStop(1, baixo);
  c.fillStyle = gr;
  c.fillRect(0, 0, Wc, Hc);
  const s = sorteio(3);
  if (noite) {
    // estrelinhas de 1 ponto (a tela é larga para a estrela sair pequena no céu)
    for (let k = 0; k < 260; k++) {
      c.fillStyle = s() < 0.25 ? '#ffffff' : s() < 0.6 ? '#a8b4e0' : '#6e7cb8';
      c.fillRect(Math.floor(s() * Wc), Math.floor(Hc * 0.2 + s() * Hc * 0.55), 1, 1);
    }
  } else {
    // nuvenzinhas espalhadas (longe do topo, que a esfera aperta)
    for (let k = 0; k < 14; k++) {
      const nx = Math.round(s() * Wc);
      const ny = Math.round(Hc * 0.3 + s() * Hc * 0.35);
      c.fillStyle = f >= 0.6 ? 'rgba(248,208,176,0.85)' : 'rgba(244,248,252,0.85)';
      c.fillRect(nx, ny, 18, 2);
      c.fillRect(nx + 4, ny - 2, 9, 2);
    }
  }
}

// ------------------------------------------------------------------------------------------------ montar
/** O chão em volta da areia (o pedaço entre a areia em que se anda e o pódio) vira areia também, com a sombra do muro. */
export function pintarChaoDaArena(c: CanvasRenderingContext2D, sala: SalaRoma, PX: number) {
  const s = sorteio(41);
  for (let y = 0; y < sala.h; y++)
    for (let x = 0; x < sala.w; x++) {
      if (sala.grade[y * sala.w + x] !== SALA.PAREDE) continue;
      const d = Math.sqrt(((x + 0.5 - CX) / (A0 + 0.5)) ** 2 + ((y + 0.5 - CZ) / (B0 + 0.5)) ** 2);
      if (d > 1.06) continue;
      c.fillStyle = '#d4b880';
      c.fillRect(x * PX, y * PX, PX, PX);
      for (let k = 0; k < 6; k++) {
        c.fillStyle = s() < 0.5 ? '#c8a870' : '#e0c48e';
        c.fillRect(x * PX + Math.floor(s() * 15), y * PX + Math.floor(s() * 15), 2, 1);
      }
      c.fillStyle = 'rgba(60,40,20,0.22)';
      c.fillRect(x * PX, y * PX, PX, PX);
    }
}

export interface ArredoresDaArena {
  g: THREE.Group;
  /** A hora (o céu, a luz da plateia, os braseiros) e a plateia se mexendo. */
  janela: (f: number, agora: number) => void;
  /** A cor do fundo e da névoa na hora f (o horizonte do céu). */
  fundo: (f: number) => string;
}

export function arredoresDaArena(): ArredoresDaArena {
  const g = new THREE.Group();
  g.name = 'arredores-da-arena';
  const m = new Malha(W, H);
  const uvDe = (f: { y: number; h: number }, u0: number, u1: number, v0 = 0, v1 = 1): [number, number, number, number, number, number, number, number] => {
    // v0/v1: o pedaço da faixa (0 embaixo, 1 em cima)
    const vb = 1 - (f.y + f.h * (1 - v0)) / H;
    const vt = 1 - (f.y + f.h * (1 - v1)) / H;
    return [u0, vb, u1, vb, u1, vt, u0, vt];
  };
  const t = (i: number) => (i / SEGMENTOS) * Math.PI * 2;
  /** O comprimento da volta até o pedaço i, no anel d (para o desenho não esticar). */
  const comprimentos = new Map<number, number[]>();
  const ateAqui = (d: number) => {
    let l = comprimentos.get(d);
    if (l) return l;
    l = [0];
    for (let i = 0; i < SEGMENTOS; i++) {
      const [x0, z0] = naElipse(t(i), d);
      const [x1, z1] = naElipse(t(i + 1), d);
      l.push(l[i]! + Math.hypot(x1 - x0, z1 - z0));
    }
    comprimentos.set(d, l);
    return l;
  };
  const branco = cor('#ffffff');
  /**
   * Uma faixa em volta da arena, do anel (d0, y0) ao anel (d1, y1), com a faixa da tela `f`. `pula` deixa de fora
   * os pedaços (o portão, o camarote); `paraBaixo` vira a face para baixo (o velário).
   */
  const faixa = (d0: number, y0: number, d1: number, y1: number, f: { y: number; h: number }, opc: { luz?: number; pula?: (i: number) => boolean; paraBaixo?: boolean; des?: number } = {}) => {
    const l = ateAqui(d0);
    const c = branco.clone().multiplyScalar(opc.luz ?? 1);
    for (let i = 0; i < SEGMENTOS; i++) {
      if (opc.pula?.(i)) continue;
      const [ax, az] = naElipse(t(i), d0);
      const [bx, bz] = naElipse(t(i + 1), d0);
      const [cx2, cz2] = naElipse(t(i + 1), d1);
      const [dx, dz] = naElipse(t(i), d1);
      const u0 = l[i]! / 16 + (opc.des ?? 0);
      const u1 = l[i + 1]! / 16 + (opc.des ?? 0);
      const uv = uvDe(f, u0, u1);
      const A: V3 = [ax, y0, az];
      const B: V3 = [bx, y0, bz];
      const C: V3 = [cx2, y1, cz2];
      const D: V3 = [dx, y1, dz];
      if (opc.paraBaixo) m.quad(B, A, D, C, [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]], c);
      else m.quad(A, B, C, D, uv, c);
    }
  };
  const meioDoPedaco = (i: number) => naElipse((t(i) + t(i + 1)) / 2, 0);
  const noCamarote = (i: number) => {
    const [x, z] = meioDoPedaco(i);
    return z < CZ && x > CAMAROTE.x0 - 0.3 && x < CAMAROTE.x1 + 0.3;
  };

  // 1) O PÓDIO, com os vãos dos portões (em cima do vão, só o pedaço de cima do muro)
  {
    const l = ateAqui(0);
    for (let i = 0; i < SEGMENTOS; i++) {
      const p = portaoEm((t(i) + t(i + 1)) / 2);
      const [ax, az] = naElipse(t(i), 0);
      const [bx, bz] = naElipse(t(i + 1), 0);
      const y0 = p ? p.alto : 0;
      const uv = uvDe(FAIXA.podio, l[i]! / 16, l[i + 1]! / 16, y0 / ALTO_DO_PODIO, 1);
      m.quad([ax, y0, az], [bx, y0, bz], [bx, ALTO_DO_PODIO, bz], [ax, ALTO_DO_PODIO, az], uv, branco);
    }
  }
  // 2) os portões: o túnel escuro por dentro (as paredes, o teto, o fundo), a grade do fechado
  const escuro = (k: number) => new THREE.Color('#5a4a36').lerp(new THREE.Color('#0e0a06'), k);
  for (const p of PORTOES) {
    const idx: number[] = [];
    for (let i = 0; i < SEGMENTOS; i++) if (portaoEm((t(i) + t(i + 1)) / 2) === p) idx.push(i);
    if (!idx.length) continue;
    // as duas pontas do vão (ordenadas pela volta, cuidando da emenda no ângulo zero)
    idx.sort((a, b) => a - b);
    let i0 = idx[0]!;
    let i1 = idx[idx.length - 1]! + 1;
    if (idx.length > 1 && idx[idx.length - 1]! - idx[0]! > idx.length) {
      // o vão passa pelo zero (o lado leste): começa depois do buraco
      const k = idx.findIndex((v, j) => j > 0 && v - idx[j - 1]! > 1);
      i0 = idx[k]!;
      i1 = idx[k - 1]! + 1;
    }
    const L = naElipse(t(i0), 0);
    const R = naElipse(t(i1), 0);
    const [ox, oz] = p.lado === 'sul' ? [0, 1] : p.lado === 'oeste' ? [-1, 0] : [1, 0];
    const fundo = p.fundo;
    const h = p.alto;
    const passos = 4;
    for (let k = 0; k < passos; k++) {
      const a = (k / passos) * fundo;
      const b = ((k + 1) / passos) * fundo;
      const c0 = escuro(Math.min(1, (k + 0.5) / passos + 0.1));
      const Lx = (q: number): V3 => [L[0] + ox * q, 0, L[1] + oz * q];
      const Rx = (q: number): V3 => [R[0] + ox * q, 0, R[1] + oz * q];
      const up = (v: V3, y: number): V3 => [v[0], y, v[2]];
      // a parede da esquerda e a da direita (viradas para dentro do túnel), o teto (para baixo) e o chão (para cima)
      m.quadRecorte(Lx(a), Lx(b), up(Lx(b), h), up(Lx(a), h), BRANCO, c0.clone().multiplyScalar(0.8));
      m.quadRecorte(Rx(b), Rx(a), up(Rx(a), h), up(Rx(b), h), BRANCO, c0.clone().multiplyScalar(0.8));
      m.quadRecorte(up(Rx(a), h), up(Lx(a), h), up(Lx(b), h), up(Rx(b), h), BRANCO, c0.clone().multiplyScalar(0.6));
      m.quadRecorte(Lx(a), Rx(a), Rx(b), Lx(b), BRANCO, c0.clone().multiplyScalar(0.7));
    }
    // o fundo do túnel: no grande, a luz quente da galeria lá do outro lado; nos outros, o escuro
    const Lf: V3 = [L[0] + ox * fundo, 0, L[1] + oz * fundo];
    const Rf: V3 = [R[0] + ox * fundo, 0, R[1] + oz * fundo];
    m.quadRecorte(Lf, Rf, [Rf[0], h, Rf[2]], [Lf[0], h, Lf[2]], BRANCO, cor(p.nome === 'grande' ? '#c88a40' : '#0a0806'));
    // a moldura do portão (as pedras claras em volta do vão, um pouco para fora do muro)
    const pedra = cor('#efe6d0');
    const fora = 0.12;
    const nx = -ox;
    const nz = -oz;
    for (const P of [L, R]) {
      // o batente: uma caixa no canto do vão, do lado do muro
      const along = p.lado === 'sul' ? [1, 0] : [0, 1];
      const sinal = Math.sign((P[0] - (L[0] + R[0]) / 2) * along[0]! + (P[1] - (L[1] + R[1]) / 2) * along[1]!) || 1;
      const bx = P[0] + along[0]! * sinal * 0.12 + nx * fora * 0.5;
      const bz = P[1] + along[1]! * sinal * 0.12 + nz * fora * 0.5;
      m.caixa(bx - 0.16, 0, bz - 0.16, bx + 0.16, h + 0.18, bz + 0.16, BRANCO, pedra);
    }
    // a verga em cima do vão
    {
      const xs = [L[0], R[0]];
      const zs = [L[1], R[1]];
      const x0 = Math.min(...xs) - (p.lado === 'sul' ? 0.3 : 0.1) + Math.min(0, nx * fora);
      const x1 = Math.max(...xs) + (p.lado === 'sul' ? 0.3 : 0.1) + Math.max(0, nx * fora);
      const z0 = Math.min(...zs) - (p.lado === 'sul' ? 0.1 : 0.3) + Math.min(0, nz * fora);
      const z1 = Math.max(...zs) + (p.lado === 'sul' ? 0.1 : 0.3) + Math.max(0, nz * fora);
      m.caixa(x0, h, z0, x1, h + 0.28, z1, BRANCO, pedra);
      m.caixa(x0 + 0.1 * Math.abs(oz), h + 0.28, z0 + 0.1 * Math.abs(ox), x1 - 0.1 * Math.abs(oz), h + 0.36, z1 - 0.1 * Math.abs(ox), BRANCO, cor('#c8a040'));
    }
    // o portão fechado: a grade de ferro descida, logo atrás da boca
    if (p.nome === 'fechado') {
      const ferro = cor('#2e2a28');
      const q = 0.35;
      const a0 = Math.min(L[1], R[1]);
      const a1 = Math.max(L[1], R[1]);
      const x = (L[0] + R[0]) / 2 + ox * q;
      for (let z = a0 + 0.15; z < a1 - 0.1; z += 0.3) m.caixa(x - 0.04, 0, z - 0.04, x + 0.04, h, z + 0.04, BRANCO, ferro);
      for (const y of [0.5, 1.2, 1.8]) m.caixa(x - 0.05, y, a0, x + 0.05, y + 0.08, a1, BRANCO, ferro);
    }
  }
  // 3) A ARQUIBANCADA: o caminho em cima do pódio, os três andares de degraus com a plateia, os muros e o ático
  let d = 0;
  let y = ALTO_DO_PODIO;
  const pulaNoCamarote = (ate: number) => (i: number) => d < ate && noCamarote(i);
  faixa(0, y, 0.8, y, FAIXA.piso, { luz: 0.95 });
  // o parapeito do pódio (a mureta de bronze e mármore na beirada)
  faixa(-0.02, y, -0.02, y + 0.3, FAIXA.degrau, { luz: 1.05, pula: noCamarote });
  d = 0.8;
  let fileira = 0;
  const degraus = (n: number, luz: number) => {
    for (let k = 0; k < n; k++) {
      const pula = pulaNoCamarote(2.4);
      faixa(d, y, d, y + 0.55, FAIXA.degrau, { luz: luz * 0.92, pula });
      y += 0.55;
      faixa(d, y, d + 0.75, y, FAIXA.piso, { luz, pula });
      // a plateia sentada em cima deste degrau, encostada no próximo
      faixa(d + 0.42, y, d + 0.42, y + 0.62, FAIXA.gente[fileira % 4]!, { luz, pula, des: fileira * 0.37 });
      fileira++;
      d += 0.75;
    }
  };
  const muro = (alto: number, luz: number) => {
    faixa(d, y, d, y + alto, { y: FAIXA.muro.y, h: FAIXA.muro.h * Math.min(1, alto / 1.5) }, { luz });
    y += alto;
    faixa(d, y, d + 0.7, y, FAIXA.piso, { luz });
    d += 0.7;
  };
  degraus(7, 1);
  muro(1.5, 0.95);
  degraus(7, 0.92);
  muro(1.3, 0.86);
  degraus(5, 0.82);
  // o ático (o muro de cima, com as janelinhas) e a beirada
  faixa(d, y, d, y + 3, FAIXA.atico, { luz: 0.88 });
  y += 3;
  faixa(d, y, d + 0.6, y, FAIXA.piso, { luz: 0.6 });
  const dAtico = d;
  const yAtico = y;
  // os mastros do velário, em cima do ático
  for (let i = 0; i < SEGMENTOS; i += 4) {
    const [mx, mz] = naElipse(t(i), dAtico + 0.3);
    m.caixa(mx - 0.12, yAtico, mz - 0.12, mx + 0.12, yAtico + 2.4, mz + 0.12, BRANCO, cor('#6a4a2a'));
  }
  // 4) O VELÁRIO: do alto do ático até em cima do segundo andar da plateia, virado para baixo
  faixa(dAtico + 0.3, yAtico + 2.2, 9.5, yAtico + 0.9, FAIXA.velario, { luz: 0.95 });
  // 5) O CAMAROTE DO CENSOR (no meio do lado de cima)
  {
    const x0 = CAMAROTE.x0;
    const x1 = CAMAROTE.x1;
    const zf = naElipse(-Math.PI / 2, 0)[1] - 0.05; // a frente (a beirada do pódio)
    const zb = zf - 2.6; // o fundo
    const y0 = ALTO_DO_PODIO;
    const marmore = cor('#efe8d8');
    const roxo = cor('#5a2a6a');
    const ouro = cor('#d8a838');
    // o chão, o fundo e os lados (de mármore), por cima dos degraus de trás
    m.caixa(x0, y0 - 0.1, zb, x1, y0, zf, BRANCO, marmore);
    m.caixa(x0, y0, zb - 0.2, x1, y0 + 3.4, zb, BRANCO, cor('#d8ccb0'));
    m.caixa(x0 - 0.25, y0, zb, x0, y0 + 2.4, zf, BRANCO, marmore);
    m.caixa(x1, y0, zb, x1 + 0.25, y0 + 2.4, zf, BRANCO, marmore);
    // o parapeito da frente, coberto com o pano roxo de borda dourada
    m.caixa(x0, y0, zf - 0.25, x1, y0 + 0.85, zf, BRANCO, marmore);
    m.quadRecorte([x0 + 0.3, y0 + 0.1, zf + 0.01], [x1 - 0.3, y0 + 0.1, zf + 0.01], [x1 - 0.3, y0 + 0.8, zf + 0.01], [x0 + 0.3, y0 + 0.8, zf + 0.01], BRANCO, roxo);
    m.quadRecorte([x0 + 0.3, y0 + 0.72, zf + 0.02], [x1 - 0.3, y0 + 0.72, zf + 0.02], [x1 - 0.3, y0 + 0.8, zf + 0.02], [x0 + 0.3, y0 + 0.8, zf + 0.02], BRANCO, ouro);
    // as quatro colunas e o toldo roxo inclinado com a franja dourada
    for (const x of [x0 + 0.1, x0 + 2.2, x1 - 2.2, x1 - 0.1]) m.caixa(x - 0.14, y0 + 0.85, zf - 0.3, x + 0.14, y0 + 2.9, zf - 0.02, BRANCO, marmore);
    m.caixa(x0 - 0.3, y0 + 2.9, zf - 0.4, x1 + 0.3, y0 + 3.1, zf + 0.1, BRANCO, ouro);
    m.quadRecorte([x0 - 0.4, y0 + 3.1, zf + 0.25], [x1 + 0.4, y0 + 3.1, zf + 0.25], [x1 + 0.4, y0 + 3.7, zb], [x0 - 0.4, y0 + 3.7, zb], BRANCO, roxo);
    m.quadRecorte([x1 + 0.4, y0 + 3.08, zf + 0.25], [x0 - 0.4, y0 + 3.08, zf + 0.25], [x0 - 0.4, y0 + 3.68, zb], [x1 + 0.4, y0 + 3.68, zb], BRANCO, roxo.clone().multiplyScalar(0.6));
    for (let x = x0 - 0.35; x < x1 + 0.35; x += 0.3) m.caixa(x, y0 + 2.88, zf + 0.2, x + 0.12, y0 + 3.1, zf + 0.26, BRANCO, ouro);
    // a cadeira do Censor (a maior, vazia) e as dos convidados
    const mx = (x0 + x1) / 2;
    m.caixa(mx - 0.4, y0, zb + 0.4, mx + 0.4, y0 + 1.6, zb + 0.9, BRANCO, roxo);
    m.caixa(mx - 0.45, y0 + 1.6, zb + 0.4, mx + 0.45, y0 + 1.75, zb + 0.9, BRANCO, ouro);
    m.caixa(mx - 0.35, y0 + 0.45, zb + 0.9, mx + 0.35, y0 + 0.6, zb + 1.4, BRANCO, cor('#8a4a9a'));
    for (const x of [x0 + 1.0, x1 - 1.0]) m.caixa(x - 0.3, y0, zb + 0.5, x + 0.3, y0 + 1.0, zb + 0.9, BRANCO, cor('#7a3a3a'));
    // os convidados atrás do parapeito (os de lado, a cadeira do meio fica vazia)
    const gente = FAIXA.gente[2]!;
    const [u0, v0, u1, v1] = [0.1, 1 - (gente.y + gente.h) / H, 0.3, 1 - gente.y / H];
    for (const [a, b] of [[x0 + 0.3, mx - 0.8], [mx + 0.8, x1 - 0.3]] as const)
      m.quad([a, y0 + 0.75, zf - 0.6], [b, y0 + 0.75, zf - 0.6], [b, y0 + 1.45, zf - 0.6], [a, y0 + 1.45, zf - 0.6], [u0, v0, u1, v0, u1, v1, u0, v1], branco);
  }
  // 6) OS BRASEIROS em volta da areia (em cima do pódio): o tripé de bronze e o fogo
  const brasas: number[] = [];
  for (let i = 2; i < SEGMENTOS; i += 8) {
    if (noCamarote(i)) continue;
    const [bx, bz] = naElipse(t(i), 0.35);
    const bronze = cor('#8a5a2a');
    m.caixa(bx - 0.05, ALTO_DO_PODIO, bz - 0.05, bx + 0.05, ALTO_DO_PODIO + 0.55, bz + 0.05, BRANCO, bronze);
    m.caixa(bx - 0.22, ALTO_DO_PODIO + 0.55, bz - 0.22, bx + 0.22, ALTO_DO_PODIO + 0.72, bz + 0.22, BRANCO, cor('#a86a2a'));
    m.caixa(bx - 0.16, ALTO_DO_PODIO + 0.72, bz - 0.16, bx + 0.16, ALTO_DO_PODIO + 0.8, bz + 0.16, BRANCO, cor('#f08a2a'));
    brasas.push(bx, ALTO_DO_PODIO + 0.95, bz);
  }

  // --- as malhas: a arena inteira numa só (duas telas da plateia, trocando)
  const telas = [0, 1].map((q) => {
    const c = tela(W, H);
    const cx = c.getContext('2d');
    if (cx) pintarTelaDaArena(cx, q);
    const tx = textura(c);
    tx.wrapS = THREE.RepeatWrapping;
    return tx;
  });
  const mat = new THREE.MeshBasicMaterial({ map: telas[0]!, vertexColors: true, alphaTest: 0.5 });
  const malha = new THREE.Mesh(m.geometria(), mat);
  malha.name = 'coliseu-em-volta';
  g.add(malha);
  // o céu: meia esfera bem grande, por dentro, com a tela da hora
  const ceuTela = tela(512, 128);
  const ceuCx = ceuTela.getContext('2d');
  const ceuTex = textura(ceuTela);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(110, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: ceuTex, side: THREE.BackSide, fog: false, depthWrite: false }));
  ceu.position.set(CX, -2, CZ);
  ceu.renderOrder = -9;
  ceu.name = 'ceu-da-arena';
  g.add(ceu);
  // o fogo dos braseiros (brilho)
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(brasas, 3));
  const matFogo = new THREE.PointsMaterial({ map: textura(telaDoBrilho()), color: '#ffa040', size: 1.6, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const fogo = new THREE.Points(geo, matFogo);
  fogo.name = 'braseiros';
  fogo.renderOrder = 3;
  g.add(fogo);

  let horaAntes = -1;
  let quadroAntes = -1;
  const janela = (f: number, agora: number) => {
    // a plateia: troca de desenho de vez em quando (uns levantam os braços)
    const q = Math.floor(agora / 700) % 2;
    if (q !== quadroAntes) {
      quadroAntes = q;
      mat.map = telas[q]!;
    }
    matFogo.opacity = (f >= 0.66 || f < 0.04 ? 0.9 : f >= 0.6 ? 0.6 : 0.32) + 0.06 * Math.sin(agora * 0.013);
    if (Math.abs(f - horaAntes) < 0.003) return;
    horaAntes = f;
    if (ceuCx) {
      pintarCeuDaArena(ceuCx, f);
      ceuTex.needsUpdate = true;
    }
    // a luz da hora em toda a arquibancada (de noite, azulada e escura; de tarde, alaranjada)
    const noite = f >= 0.68;
    const tarde = f >= 0.6 && !noite;
    mat.color.set(noite ? '#6a6c98' : tarde ? '#f4d0a8' : f < 0.06 ? '#f0d8c0' : '#ffffff');
  };
  const fundo = (f: number) => corDoCeuDaArena(f).baixo;
  return { g, janela, fundo };
}
