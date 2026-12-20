import { FACHADA, type Predio } from '@/game/roma/romaNova';
import { portaDaParede } from '@/game/roma/portasDosFundos';
import { estiloDe, pecasDaFachada, PX, tom } from './desenhoRoma';
import { Obra, SOMBRA } from './obra3d';
import { escurecer, sorteio } from './pixel3d';

/**
 * AS QUATRO PAREDES DE CADA PRÉDIO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios").
 *
 * Antes só a frente tinha cara: o resto era a mesma parede repetida. Agora cada lado é pintado com as peças da
 * fachada do próprio prédio (o reboco, o tijolo, a pedra, a cal, a faixa pintada; as janelas do jeito dele) e
 * ganha o que uma parede de verdade tem:
 *
 * - a FRENTE: a fachada da loja de sempre embaixo e as janelas dos andares de cima;
 * - os FUNDOS: a porta dos fundos (com o degrau e a verga de pedra), as janelas, a umidade perto do chão e as
 *   manchas de chuva escorrendo das janelas;
 * - os LADOS: menos janelas (parede cega aqui e ali), às vezes uma portinha, rachaduras;
 * - em volta: o rodapé de pedra, as quinas, a cornija lá em cima e o peitoril debaixo de cada janela (tudo em
 *   relevo de verdade, com cor no vértice, na malha do prédio).
 */

export type Lado = 'frente' | 'fundo' | 'leste' | 'oeste';
/** O estilo da parede: as casas e ínsulas com as peças da fachada; os grandes com o desenho deles. */
export type EstiloParede = 'casa' | 'insula' | 'marmore' | 'arcos' | 'tijolo' | 'termas';

/** A sombra fixa de cada lado. */
export const SOMBRA_DO_LADO: Record<Lado, number> = { frente: 1, leste: SOMBRA.leste, oeste: SOMBRA.oeste, fundo: SOMBRA.fundo };

/** Uma parede: a linha no chão vista de fora (da esquerda `a` para a direita `b`), de y0 (embaixo) a y1. */
export interface Parede {
  lado: Lado;
  a: [number, number];
  b: [number, number];
  y0: number;
  y1: number;
  /** A altura do chão deste lado (as portas e as janelas de baixo contam daqui). */
  chao: number;
}

/** Uma janela (ou porta) na parede, em quadradinhos: u da esquerda, v de baixo (a partir de y0). */
export interface Vao {
  u: number;
  v: number;
  w: number;
  h: number;
}

/** As quatro paredes de uma caixa (x0..x1, z0..z1), da altura y0 até y1. */
export function paredesDaCaixa(x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, chaoDe: (x: number, z: number) => number): Parede[] {
  const ch = (ax: number, az: number, bx: number, bz: number) => Math.max(chaoDe(ax, az), chaoDe(bx, bz));
  return [
    { lado: 'frente', a: [x0, z1], b: [x1, z1], y0, y1, chao: ch(x0, z1, x1, z1) },
    { lado: 'leste', a: [x1, z1], b: [x1, z0], y0, y1, chao: ch(x1, z1, x1, z0) },
    { lado: 'oeste', a: [x0, z0], b: [x0, z1], y0, y1, chao: ch(x0, z0, x0, z1) },
    { lado: 'fundo', a: [x1, z0], b: [x0, z0], y0, y1, chao: ch(x1, z0, x0, z0) },
  ];
}

/** A largura da parede e a direção de fora (a normal), no chão. */
export function medidas(pa: Parede) {
  const dx = pa.b[0] - pa.a[0];
  const dz = pa.b[1] - pa.a[1];
  const larg = Math.hypot(dx, dz);
  // de fora, da esquerda para a direita: a normal (para fora) é o caminho girado (-dz, dx)
  return { larg, ux: dx / larg, uz: dz / larg, nx: -dz / larg, nz: dx / larg };
}

/** Onde fica um ponto da parede (u ao longo dela, y de altura, `fora` para fora dela) no mundo. */
export function pontoDaParede(pa: Parede, u: number, y: number, fora = 0): [number, number, number] {
  const m = medidas(pa);
  return [pa.a[0] + m.ux * u + m.nx * fora, y, pa.a[1] + m.uz * u + m.nz * fora];
}

const ANDAR = 1.6;
const JAN_W = 0.5;
const JAN_H = 0.62;

/** Um número fixo de cada prédio (o mesmo prédio sai sempre igual). */
export function sementeDe(p: Predio) {
  let h = 7;
  for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
}

/**
 * Onde ficam as janelas e a porta de uma parede (em quadradinhos). Na frente, só acima da fachada da loja; nos
 * fundos, a porta dos fundos; dos lados, menos janelas e às vezes uma portinha.
 */
export function vaosDaParede(p: Predio, pa: Parede, estilo: EstiloParede): { janelas: Vao[]; porta: Vao | null } {
  const { larg } = medidas(pa);
  const alt = pa.y1 - pa.y0;
  const chao = pa.chao - pa.y0;
  const s = sorteio(sementeDe(p) * 7 + ['frente', 'fundo', 'leste', 'oeste'].indexOf(pa.lado) * 131);
  let porta: Vao | null = null;
  if (pa.lado === 'fundo' && larg >= 3) porta = { u: Math.round(larg * (0.2 + s() * 0.5) - 0.5), v: chao, w: 1, h: 1.4 };
  else if (pa.lado !== 'frente' && larg >= 6 && s() < 0.3) porta = { u: Math.round(larg * (0.3 + s() * 0.3)), v: chao, w: 1, h: 1.4 };
  if (porta) porta.u = Math.max(0.4, Math.min(larg - 1.4, porta.u));
  // (20/12/2026, o Lucas: "a porta de trás não funciona, só existe") o sorteio de cima continua (as janelas
  // saem iguais), mas a porta de trás e a do lado só ficam se funcionam de verdade (portasDosFundos.ts)
  if (pa.lado !== 'frente') {
    const q = portaDaParede(p, pa.lado);
    porta = q ? { u: q.u, v: chao, w: 1, h: 1.4 } : null;
  }
  const janelas: Vao[] = [];
  if (estilo === 'marmore' || estilo === 'arcos' || estilo === 'tijolo') return { janelas, porta: estilo === 'tijolo' ? porta : null };
  const lado = pa.lado === 'leste' || pa.lado === 'oeste';
  const passo = (estilo === 'insula' ? 1.0 : estilo === 'termas' ? 1.8 : 1.3) * (lado ? 1.25 : 1);
  const n = Math.max(1, Math.floor((larg - 0.5) / passo));
  const ini = (larg - (n - 1) * passo) / 2 - JAN_W / 2;
  const alto = estilo === 'termas' ? 1.0 : JAN_H;
  for (let f = 0; ; f++) {
    const v = chao + 0.6 + f * (estilo === 'insula' ? 1.45 : ANDAR);
    if (v + alto > alt - 0.4) break;
    if (pa.lado === 'frente' && v < chao + FACHADA + 0.15) continue;
    for (let k = 0; k < n; k++) {
      const u = ini + k * passo;
      if (porta && u + JAN_W > porta.u - 0.2 && u < porta.u + porta.w + 0.2 && v < porta.v + porta.h + 0.3) continue;
      // dos lados, parede cega aqui e ali
      if (lado && s() < 0.3) continue;
      janelas.push({ u, v, w: JAN_W, h: alto });
    }
  }
  return { janelas, porta };
}

/** A parede de pedra dos grandes (mármore, tijolo, arcos), como antes. */
function pintarPedra(c: CanvasRenderingContext2D, larg: number, alt: number, p: Predio, estilo: 'marmore' | 'arcos' | 'tijolo' | 'termas') {
  const cor = estilo === 'tijolo' ? '#a8603e' : p.parede;
  c.fillStyle = cor;
  c.fillRect(0, 0, larg, alt);
  if (estilo === 'marmore' || estilo === 'termas') {
    c.fillStyle = escurecer(cor, 0.92);
    for (let y = 0; y < alt; y += 8) c.fillRect(0, y, larg, 1);
    for (let y = 0; y < alt; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < larg; x += 16) c.fillRect(x, y, 1, 8);
    c.fillStyle = escurecer(cor, 0.8);
    c.fillRect(0, 2, larg, 4);
    c.fillStyle = escurecer(cor, 1.05);
    for (let x = 2; x < larg; x += 6) c.fillRect(x, 3, 2, 2);
    return;
  }
  if (estilo === 'tijolo') {
    for (let y = 0; y < alt; y += 4) {
      c.fillStyle = escurecer(cor, 0.82);
      c.fillRect(0, y, larg, 1);
      for (let x = (y / 4) % 2 ? 0 : 4; x < larg; x += 8) c.fillRect(x, y, 1, 4);
    }
    return;
  }
  // fileiras de arcos (a basílica, o Coliseu): pilares claros, o vão escuro em cima redondo
  const andar = PX * 1.6;
  for (let y = 0; y + andar <= alt + 2; y += andar) {
    c.fillStyle = escurecer(cor, 0.85);
    c.fillRect(0, Math.round(y), larg, 3);
    for (let x = 3; x + 10 < larg; x += 16) {
      c.fillStyle = '#2a2018';
      c.fillRect(x + 2, Math.round(y + 8), 10, Math.round(andar - 10));
      c.fillRect(x + 4, Math.round(y + 6), 6, 2);
      c.fillStyle = escurecer(cor, 1.08);
      c.fillRect(x, Math.round(y + 4), 2, Math.round(andar - 4));
    }
  }
}

/** As manchas de uma parede velha: a umidade perto do chão, a chuva escorrendo, rachaduras. */
function manchas(c: CanvasRenderingContext2D, W: number, H: number, chaoPx: number, janelas: Vao[], semente: number, rachada: boolean) {
  const s = sorteio(semente);
  // a umidade subindo do chão (mais escura embaixo, em manchas)
  for (let x = 0; x < W; x += 3) {
    const h = 4 + Math.floor(s() * 8);
    c.fillStyle = 'rgba(40,30,20,0.16)';
    c.fillRect(x, chaoPx - h, 3, h);
  }
  c.fillStyle = 'rgba(40,30,20,0.22)';
  c.fillRect(0, chaoPx - 3, W, H - chaoPx + 3);
  // a chuva escorrendo das janelas e do beiral
  for (const j of janelas) {
    if (s() < 0.45) continue;
    const x = Math.round((j.u + j.w / 2) * PX + (s() - 0.5) * 4);
    const y = Math.round(H - j.v * PX + 2);
    const comp = 6 + Math.floor(s() * 14);
    for (let k = 0; k < comp; k++) {
      c.fillStyle = `rgba(50,40,30,${0.2 - (k / comp) * 0.18})`;
      c.fillRect(x, y + k, 2, 1);
    }
  }
  for (let k = 0; k < Math.floor(W / 40); k++) {
    const x = Math.floor(s() * W);
    for (let y = 0; y < 10 + s() * 16; y++) {
      c.fillStyle = `rgba(50,40,30,${0.18 - y * 0.006})`;
      c.fillRect(x, 4 + y, 2, 1);
    }
  }
  if (!rachada) return;
  // a rachadura em zigue-zague
  let x = Math.floor(W * (0.2 + s() * 0.6));
  c.fillStyle = 'rgba(30,22,16,0.7)';
  for (let y = Math.floor(H * 0.15); y < chaoPx - 6; y += 2) {
    x += Math.round((s() - 0.5) * 3);
    c.fillRect(x, y, 1, 2);
  }
}

export interface OpcoesParede {
  estilo: EstiloParede;
  /** O desenho do prédio (a fachada da loja vai embaixo da frente). */
  sprite?: HTMLCanvasElement | null;
  /** Sem os relevos (peitoris, quinas): as paredes de dentro de pódio, as de cima de torre. */
  semRelevo?: boolean;
}

/**
 * Monta uma parede inteira na obra: a pintura (com as janelas e a porta) e o relevo (peitoris, degrau e verga
 * da porta dos fundos). Devolve as janelas (para as varandas da ínsula).
 */
export function montarParede(obra: Obra, p: Predio, pa: Parede, op: OpcoesParede): Vao[] {
  const { larg } = medidas(pa);
  const alt = pa.y1 - pa.y0;
  if (larg <= 0.01 || alt <= 0.01) return [];
  const { janelas, porta } = vaosDaParede(p, pa, op.estilo);
  const W = Math.round(larg * PX);
  const H = Math.round(alt * PX);
  const chaoPx = Math.round(H - (pa.chao - pa.y0) * PX);
  const semente = sementeDe(p) * 13 + pa.lado.length * 977 + Math.round(pa.a[0] * 7 + pa.a[1] * 3);
  const sprite = pa.lado === 'frente' ? op.sprite : null;
  const pedra = op.estilo === 'marmore' || op.estilo === 'arcos' || op.estilo === 'tijolo' || op.estilo === 'termas';
  const ped = obra.pedaco(W, H, (c) => {
    if (pedra) pintarPedra(c, W, H, p, op.estilo as 'marmore');
    else pecasDaFachada.parede(c, p, W, H);
    if (!pedra || op.estilo === 'tijolo') manchas(c, W, H, chaoPx, janelas, semente, p.jeito === 'insula-rachada' || (pa.lado !== 'frente' && sorteio(semente)() < 0.12));
    janelas.forEach((j, k) => {
      const x = Math.round(j.u * PX) + 1;
      const y = Math.round(H - (j.v + j.h) * PX) + 1;
      if (op.estilo === 'termas') {
        // a janela alta em arco das termas
        c.fillStyle = escurecer(p.parede, 0.75);
        c.fillRect(x - 1, y - 1, 10, Math.round(j.h * PX));
        c.fillStyle = '#2a2a34';
        c.fillRect(x, y + 3, 8, Math.round(j.h * PX) - 4);
        c.fillRect(x + 1, y + 1, 6, 2);
        c.fillRect(x + 2, y, 4, 1);
        return;
      }
      pecasDaFachada.janela(c, x, y, p, k);
    });
    if (porta) {
      const x = Math.round(porta.u * PX);
      if (op.estilo === 'tijolo') {
        c.fillStyle = '#3a2a1e';
        c.fillRect(x + 1, chaoPx - 22, PX - 2, 22);
      } else pecasDaFachada.porta(c, x, chaoPx, p);
    }
    if (sprite) {
      // a fachada de pixel do jogo (a porta e a loja de cada um) embaixo da frente
      const f = FACHADA * PX;
      c.drawImage(sprite, 0, sprite.height - f, sprite.width, f, 0, chaoPx - f, W, f);
    }
    // as beiradas um tiquinho mais escuras (a quina faz volume)
    c.fillStyle = 'rgba(0,0,0,0.12)';
    c.fillRect(0, 0, 1, H);
    c.fillRect(W - 1, 0, 1, H);
  });
  const k = SOMBRA_DO_LADO[pa.lado];
  obra.quadP([pa.a[0], pa.y0, pa.a[1]], [pa.b[0], pa.y0, pa.b[1]], [pa.b[0], pa.y1, pa.b[1]], [pa.a[0], pa.y1, pa.a[1]], ped, k);
  if (op.semRelevo || pedra) return janelas;
  // o relevo: o peitoril de pedra debaixo de cada janela
  const peitoril = tom(p.parede, 0.18);
  for (const j of janelas) {
    const [x, , z] = pontoDaParede(pa, j.u + j.w / 2, 0, 0.06);
    const m = medidas(pa);
    const largX = Math.abs(m.ux) * (j.w + 0.16) + Math.abs(m.nx) * 0.14;
    const largZ = Math.abs(m.uz) * (j.w + 0.16) + Math.abs(m.nz) * 0.14;
    obra.caixa(x, pa.y0 + j.v - 0.05, z, largX, 0.07, largZ, peitoril);
  }
  // a porta dos fundos: o degrau de pedra e a verga em cima
  if (porta && pa.lado !== 'frente') {
    const m = medidas(pa);
    const [x, , z] = pontoDaParede(pa, porta.u + 0.5, 0, 0.18);
    obra.caixa(x, pa.chao + 0.05, z, Math.abs(m.ux) * 1.3 + Math.abs(m.nx) * 0.36, 0.14, Math.abs(m.uz) * 1.3 + Math.abs(m.nz) * 0.36, '#bab2a2');
    const [vx, , vz] = pontoDaParede(pa, porta.u + 0.5, 0, 0.05);
    obra.caixa(vx, pa.chao + 1.47, vz, Math.abs(m.ux) * 1.3 + Math.abs(m.nx) * 0.1, 0.12, Math.abs(m.uz) * 1.3 + Math.abs(m.nz) * 0.1, tom(p.parede, -0.25));
  }
  return janelas;
}

/**
 * O relevo em volta da caixa: o rodapé de pedra embaixo, as quinas e a cornija lá em cima (beirada que faz
 * sombra). `cornija`: false nas casas de telhado com beiral (o próprio beiral faz isso).
 */
export function relevoDaCaixa(obra: Obra, p: Predio, paredes: Parede[], x0: number, x1: number, z0: number, z1: number, y0: number, topo: number, cornija = true) {
  const pedra = estiloDe(p).parede === 'pedra' ? tom(p.parede, -0.35) : '#a69c8a';
  const quina = tom(p.parede, -0.14);
  // o rodapé: cada lado até um tiquinho acima do chão daquele lado
  for (const pa of paredes) {
    const m = medidas(pa);
    const [x, , z] = pontoDaParede(pa, m.larg / 2, 0, 0.035);
    const h = pa.chao + 0.28 - y0;
    obra.caixa(x, y0 + h / 2, z, Math.abs(m.ux) * (m.larg + 0.07) + Math.abs(m.nx) * 0.07, h, Math.abs(m.uz) * (m.larg + 0.07) + Math.abs(m.nz) * 0.07, pedra);
  }
  // as quinas (pilastrinhas nos quatro cantos)
  for (const [x, z] of [
    [x0, z0],
    [x1, z0],
    [x0, z1],
    [x1, z1],
  ] as const)
    obra.caixa(x, (y0 + topo) / 2, z, 0.22, topo - y0, 0.22, quina);
  if (!cornija) return;
  const c = tom(p.parede, 0.12);
  const s = 0.13;
  obra.caixaDe(x0 - s, topo - 0.2, z1 - 0.01, x1 + s, topo, z1 + s, c);
  obra.caixaDe(x0 - s, topo - 0.2, z0 - s, x1 + s, topo, z0 + 0.01, c);
  obra.caixaDe(x1 - 0.01, topo - 0.2, z0, x1 + s, topo, z1, c);
  obra.caixaDe(x0 - s, topo - 0.2, z0, x0 + 0.01, topo, z1, c);
}

/** A varanda de madeira da ínsula em cada andar de cima (na frente e nos fundos), com o parapeito. */
export function varandas(obra: Obra, pa: Parede, janelas: Vao[]) {
  const m = medidas(pa);
  const andares = [...new Set(janelas.map((j) => Math.round(j.v * 100) / 100))].filter((v) => v > pa.chao - pa.y0 + 1.5);
  const madeira = '#6a4426';
  for (const v of andares) {
    const y = pa.y0 + v - 0.12;
    const fundo = 0.5;
    const [x, , z] = pontoDaParede(pa, m.larg / 2, 0, fundo / 2);
    const lx = Math.abs(m.ux) * (m.larg - 0.3) + Math.abs(m.nx) * fundo;
    const lz = Math.abs(m.uz) * (m.larg - 0.3) + Math.abs(m.nz) * fundo;
    obra.caixa(x, y, z, lx, 0.08, lz, madeira);
    // o corrimão e os pauzinhos
    const [cx, , cz] = pontoDaParede(pa, m.larg / 2, 0, fundo - 0.03);
    obra.caixa(cx, y + 0.5, cz, Math.abs(m.ux) * (m.larg - 0.3) + Math.abs(m.nx) * 0.06, 0.06, Math.abs(m.uz) * (m.larg - 0.3) + Math.abs(m.nz) * 0.06, '#7a5232');
    for (let u = 0.25; u < m.larg - 0.2; u += 0.55) {
      const [px, , pz] = pontoDaParede(pa, u, 0, fundo - 0.03);
      obra.caixa(px, y + 0.25, pz, 0.05, 0.46, 0.05, madeira);
    }
  }
}
