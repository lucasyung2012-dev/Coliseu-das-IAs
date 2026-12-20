import { useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALTURA,
  ALVOS,
  direcaoDoAlvo,
  distanciaDoAlvo,
  estrelas,
  FORMAS,
  HORIZONTE,
  LARGURA,
  LENTE,
  LINHAS,
  multaDa,
  NOMES,
  novoJogo,
  nuvemX,
  passo,
  NOITE,
  resta,
  type Ceu,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/luneta';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { DerrotaTreino } from './PixelTreino';

/**
 * A LUNETA (refeito em 03/12/2026): o céu inteiro, visto por uma lente. Arraste o céu (ou use as
 * setas), pare em cima de um grupo de estrelas e segure: se for a constelação do mapa, as linhas
 * aparecem. Do lado de cada uma há três parecidas (uma estrela fora do lugar): focar uma delas faz
 * a noite andar muito. A Lumen aponta o canto do céu (não qual das quatro).
 * Tudo em pixels: o céu é desenhado num canvas pequeno (1 pixel = 1 unidade do céu) e ampliado.
 * Lógica em game/historia/minigames/luneta.ts.
 */

const MARGEM = 60; // céu desenhado além das bordas (a lente chega perto delas)

/** O céu parado (estrelas do fundo, a Via Láctea pontilhada e o horizonte com o Coliseu), uma vez por noite. */
function ceuParado(ceu: Ceu): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = LARGURA + MARGEM * 2;
  c.height = ALTURA + MARGEM * 2;
  const g = c.getContext('2d');
  if (!g) return null;
  const px = (x: number, y: number, cor: string) => {
    g.fillStyle = cor;
    g.fillRect(Math.round(x) + MARGEM, Math.round(y) + MARGEM, 1, 1);
  };
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  // a Via Láctea: uma faixa de pontinhos bem fracos
  for (let k = 0; k < 900; k++) {
    const u = rnd();
    const x = -MARGEM + u * (LARGURA + MARGEM * 2);
    const y = ALTURA * 0.9 - u * ALTURA * 0.85 + (rnd() - 0.5) * 30;
    px(x, y, rnd() < 0.5 ? '#1a1e3a' : '#22264a');
  }
  // as estrelas do fundo, longe dos grupos (para não confundir a forma)
  for (let k = 0; k < 520; k++) {
    const x = -MARGEM + rnd() * (LARGURA + MARGEM * 2);
    const y = -MARGEM + rnd() * (HORIZONTE + MARGEM);
    const b = rnd();
    if (ceu.grupos.some((gr) => Math.hypot(gr.x - x, gr.y - y) < 16)) continue;
    px(x, y, b > 0.92 ? '#c8d4ff' : b > 0.6 ? '#8a94c8' : '#4a5488');
  }
  // o horizonte: morros em degraus, casinhas, o observatório e o Coliseu embaixo do alinhamento
  g.fillStyle = '#06070f';
  for (let x = -MARGEM; x < LARGURA + MARGEM; x++) {
    const h = Math.round(3 + Math.sin(x * 0.03) * 2 + Math.sin(x * 0.011 + 1) * 2);
    g.fillRect(x + MARGEM, HORIZONTE - h + MARGEM, 1, ALTURA - HORIZONTE + h + MARGEM);
  }
  [22, 40, 58, 120, 138, 190, 300].forEach((x, k) => g.fillRect(x + MARGEM, HORIZONTE - 6 - (k % 3) + MARGEM, 5 + (k % 2) * 3, 8));
  g.fillRect(150 + MARGEM, HORIZONTE - 8 + MARGEM, 8, 9);
  g.fillRect(152 + MARGEM, HORIZONTE - 10 + MARGEM, 4, 2);
  const [colX] = ceu.cantos[3]!;
  const x0 = Math.round(colX - 20);
  g.fillStyle = '#0c0d1a';
  g.fillRect(x0 + MARGEM, HORIZONTE - 11 + MARGEM, 40, 15);
  g.fillRect(x0 + 2 + MARGEM, HORIZONTE - 12 + MARGEM, 36, 1);
  for (let k = 0; k < 8; k++) {
    g.fillStyle = '#5a4a24';
    g.fillRect(Math.round(x0 + 3 + k * 4.6) + MARGEM, HORIZONTE - 9 + MARGEM, 2, 3);
    g.fillStyle = '#3e3420';
    g.fillRect(Math.round(x0 + 3 + k * 4.6) + MARGEM, HORIZONTE - 4 + MARGEM, 2, 3);
  }
  return c;
}

/** Uma linha de pixels (Bresenham). */
function linha(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) {
  let x = Math.round(x1);
  let y = Math.round(y1);
  const xf = Math.round(x2);
  const yf = Math.round(y2);
  const dx = Math.abs(xf - x);
  const dy = -Math.abs(yf - y);
  const sx = x < xf ? 1 : -1;
  const sy = y < yf ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 400; n++) {
    g.fillRect(x, y, 1, 1);
    if (x === xf && y === yf) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/** Desenha um quadro: o céu fraquinho em volta, e dentro da lente o céu de verdade. Tudo em pixels inteiros. */
function desenhar(g: CanvasRenderingContext2D, W: number, H: number, lx: number, ly: number, j: Jogo, fundo: HTMLCanvasElement | null, dica: number | null) {
  const R = LENTE;
  const cx = Math.round(j.cx);
  const cy = Math.round(j.cy);
  const ox = lx - cx; // céu → canvas
  const oy = ly - cy;
  const noite = resta(j);
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 1;
  g.fillStyle = '#05060c';
  g.fillRect(0, 0, W, H);
  if (fundo) {
    g.globalAlpha = 0.28;
    g.drawImage(fundo, ox - MARGEM, oy - MARGEM);
    g.globalAlpha = 1;
  }
  const estrela = (x: number, y: number, centro: string, braco: string | null) => {
    g.fillStyle = centro;
    g.fillRect(x, y, 1, 1);
    if (braco) {
      g.fillStyle = braco;
      g.fillRect(x - 1, y, 1, 1);
      g.fillRect(x + 1, y, 1, 1);
      g.fillRect(x, y - 1, 1, 1);
      g.fillRect(x, y + 1, 1, 1);
    }
  };
  // os grupos fraquinhos (a olho nu, fora da lente)
  for (const gr of j.ceu.grupos) for (const [x, y] of estrelas(gr)) estrela(Math.round(x) + ox, Math.round(y) + oy, '#4a5078', null);

  // ---- o observatório em volta: a fenda da cúpula (onde se vê o céu), as paredes de pedra, as costelas de madeira e o piso ----
  const fenda = R + 9;
  const parede = (x0: number, x1: number) => {
    if (x1 <= x0) return;
    g.fillStyle = '#16110e';
    g.fillRect(x0, 0, x1 - x0, H);
    for (let y = 0; y < H; y += 5) {
      const des = (y / 5) % 2 ? 0 : 5;
      for (let x = x0 - 10 + des; x < x1; x += 10) {
        g.fillStyle = ((x + y) / 5) % 3 < 1 ? '#221a15' : '#1d1612';
        g.fillRect(Math.max(x0, x + 1), y + 1, Math.min(x1, x + 10) - Math.max(x0, x + 1), 4);
      }
    }
  };
  parede(0, lx - fenda);
  parede(lx + fenda + 1, W);
  // as costelas de madeira da cúpula, nas bordas da fenda
  g.fillStyle = '#3a2414';
  g.fillRect(lx - fenda - 3, 0, 3, H);
  g.fillRect(lx + fenda + 1, 0, 3, H);
  g.fillStyle = '#5a3a1c';
  g.fillRect(lx - fenda - 2, 0, 1, H);
  g.fillRect(lx + fenda + 2, 0, 1, H);
  // o piso de tábuas
  g.fillStyle = '#24160c';
  g.fillRect(0, H - 6, W, 6);
  g.fillStyle = '#3a2414';
  for (let x = 0; x < W; x += 9) g.fillRect(x, H - 6, 8, 1);
  // o tripé da luneta, embaixo da lente (se couber)
  g.fillStyle = '#4a2e16';
  for (let k = 0; k < 14; k++) {
    g.fillRect(lx - 8 - k, ly + R + 4 + k * 2, 2, 2);
    g.fillRect(lx + 7 + k, ly + R + 4 + k * 2, 2, 2);
    g.fillRect(lx, ly + R + 4 + k * 2, 2, 2);
  }
  // uma vela na parede da direita (pisca)
  if (W - (lx + fenda + 4) > 8) {
    const vx = Math.round((lx + fenda + 4 + W) / 2);
    const vy = H - 14;
    g.fillStyle = '#e8d8b0';
    g.fillRect(vx, vy, 2, 6);
    g.fillStyle = Math.floor(j.t * 6) % 2 ? '#ffd04a' : '#ff9a2a';
    g.fillRect(vx, vy - 2, 2, 2);
    g.fillRect(vx + (Math.floor(j.t * 4) % 2), vy - 3, 1, 1);
    g.fillStyle = '#5a3418';
    g.fillRect(vx - 2, vy + 6, 6, 1);
  }

  // ---- dentro da lente ----
  g.save();
  g.beginPath();
  for (let y = -R; y <= R; y++) {
    const w = Math.floor(Math.sqrt(R * R - y * y));
    g.rect(lx - w, ly + y, 2 * w + 1, 1);
  }
  g.clip();
  g.fillStyle = noite > 0.3 ? '#070b20' : noite > 0.12 ? '#141838' : '#2a2448';
  g.fillRect(lx - R, ly - R, 2 * R + 1, 2 * R + 1);
  // o amanhecer: faixas laranja embaixo (em degraus)
  if (noite < 0.5)
    for (let k = 0; k < 4; k++) {
      g.fillStyle = ['#2a1a30', '#3a2030', '#5a2a2a', '#7a3a24'][k]!;
      g.globalAlpha = Math.min(1, (0.5 - noite) * 2.4);
      g.fillRect(lx - R, HORIZONTE + oy - 34 + k * 8, 2 * R + 1, 8);
    }
  g.globalAlpha = 1;
  if (fundo) g.drawImage(fundo, ox - MARGEM, oy - MARGEM);
  // focou uma parecida: a noite pula (um clarão de madrugada passa pela lente)
  const falsa = j.avisos.find((a) => a.tipo === 'falsa' && j.t - a.t < 1.2);
  if (falsa) {
    const f = (j.t - falsa.t) / 1.2;
    g.globalAlpha = 0.45 * (1 - f);
    g.fillStyle = '#ff8a3a';
    g.fillRect(lx - R, ly - R + Math.round(f * 2 * R), 2 * R + 1, 2 * R + 1);
    g.globalAlpha = 1;
  }
  // o grupo mais perto do centro é o que está na lente: ele fica aceso e ganha cantoneiras (o "quadro" do grupo);
  // os vizinhos que aparecem na borda ficam apagados, para não misturar as formas
  let perto: (typeof j.ceu.grupos)[number] | null = null;
  for (const gr of j.ceu.grupos) if (Math.hypot(gr.x - j.cx, gr.y - j.cy) < 18 && (!perto || Math.hypot(gr.x - j.cx, gr.y - j.cy) < Math.hypot(perto.x - j.cx, perto.y - j.cy))) perto = gr;
  if (perto) {
    const bx = Math.round(perto.x) + ox;
    const by = Math.round(perto.y) + oy;
    const m = 15;
    // cantoneira acesa = focando; parda = dá para focar; quase apagada = grupo de outra constelação (ou já visto)
    const focavel = perto.de === j.achados && !j.falsasVistas.includes(perto.id);
    g.fillStyle = j.foco?.id === perto.id ? '#ffe08a' : focavel ? '#8a7c48' : '#2e2c40';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      g.fillRect(bx + sx * m - (sx > 0 ? 3 : 0), by + sy * m, 4, 1);
      g.fillRect(bx + sx * m, by + sy * m - (sy > 0 ? 3 : 0), 1, 4);
    }
  }
  // os grupos: estrela em cruz; as achadas douradas com as linhas; as falsas reveladas apagadas e riscadas
  for (const gr of j.ceu.grupos) {
    const vizinho = perto !== null && gr !== perto;
    const es = estrelas(gr).map(([x, y]) => [Math.round(x) + ox, Math.round(y) + oy] as [number, number]);
    const achado = !gr.falsa && gr.de < j.achados;
    const falsa = j.falsasVistas.includes(gr.id);
    const focando = j.foco?.id === gr.id ? j.foco.prog : 0;
    // só as achadas ganham as linhas (focando, qualquer grupo acende igual: o foco não entrega a resposta)
    if (achado) {
      g.fillStyle = '#c8a040';
      for (const [a, b] of LINHAS[gr.de]!) linha(g, es[a]![0], es[a]![1], es[b]![0], es[b]![1]);
    }
    const aceso = focando > 0 ? (Math.floor(j.t * 8) % 2 ? '#fff6c0' : '#ffffff') : '#ffffff';
    for (const [x, y] of es)
      if (vizinho && !achado) estrela(x, y, falsa ? '#4a2a2a' : '#7a84b8', null);
      else estrela(x, y, achado ? '#fff0b0' : falsa ? '#6a3a3a' : aceso, achado ? '#f2c14e' : falsa ? null : focando > 0 ? '#d8c88a' : '#8aa0e8');
    if (falsa) {
      g.fillStyle = '#c83a2a';
      const x = Math.round(gr.x) + ox;
      const y = Math.round(gr.y) + oy;
      for (let k = -3; k <= 3; k++) {
        g.fillRect(x + k, y + k, 1, 1);
        g.fillRect(x + k, y - k, 1, 1);
      }
    }
  }
  // as nuvens: elipses em degraus (duas cores). O céu vai fechando: cada constelação achada traz mais uma
  for (const n of j.ceu.nuvens) {
    if (n.de > j.achados) continue;
    const nx = Math.round(nuvemX(n, j.t)) + ox;
    const ny = Math.round(n.y) + oy;
    for (let y = -Math.ceil(n.ry); y <= Math.ceil(n.ry); y++) {
      const w = Math.floor(n.rx * Math.sqrt(Math.max(0, 1 - (y * y) / (n.ry * n.ry))));
      g.fillStyle = y < -n.ry * 0.3 ? '#2a3050' : '#1c2034';
      g.fillRect(nx - w, ny + y, 2 * w + 1, 1);
    }
  }
  // a mira: quatro tracinhos na borda da lente (longe das estrelas do meio)
  g.fillStyle = 'rgba(255,224,138,0.45)';
  g.fillRect(lx - R + 1, ly, 4, 1);
  g.fillRect(lx + R - 4, ly, 4, 1);
  g.fillRect(lx, ly - R + 1, 1, 4);
  g.fillRect(lx, ly + R - 4, 1, 4);
  g.restore();

  // ---- o tubo de latão e o foco enchendo (em volta, pixel por pixel) ----
  const prog = j.foco?.prog ?? 0;
  for (let y = -R - 4; y <= R + 4; y++)
    for (let x = -R - 4; x <= R + 4; x++) {
      const d = Math.sqrt(x * x + y * y);
      if (d < R + 0.5 || d >= R + 4.5) continue;
      let cor = d < R + 1.5 ? '#2a1a0c' : d < R + 3.5 ? '#c8862a' : '#5a3418';
      if (d >= R + 1.5 && d < R + 3.5) {
        if (x + y < -R * 0.9) cor = '#f2c14e';
        // o foco: o anel acende em volta (do alto, no sentido do relógio); igual para a certa e a parecida
        const ang = (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1;
        if (prog > 0 && ang <= prog) cor = '#fff0b0';
      }
      g.fillStyle = cor;
      g.fillRect(lx + x, ly + y, 1, 1);
    }
  // a dica da Lumen: um rastro de pontinhos do centro até a borda (a Lumen voa até lá)
  if (dica !== null) {
    const a = (dica * Math.PI) / 180;
    g.fillStyle = '#9fe8ff';
    for (const f of [0.35, 0.55, 0.75]) g.fillRect(Math.round(lx + Math.cos(a) * R * f), Math.round(ly + Math.sin(a) * R * f), 2, 2);
  }
}

/** O desenho do mapa do Helios (a constelação da vez), em pixels: estrelas 3x3 e linhas em degraus. */
function DesenhoDoMapa({ de }: { de: number }) {
  const N = 30;
  const pts = FORMAS[de]!.map(([x, y]) => [Math.round(3 + x * (N - 7)), Math.round(3 + y * (N - 7))] as [number, number]);
  const rects: [number, number][] = [];
  for (const [a, b] of LINHAS[de]!) {
    const [x1, y1] = pts[a]!;
    const [x2, y2] = pts[b]!;
    const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1));
    for (let k = 0; k <= n; k++) rects.push([Math.round(x1 + ((x2 - x1) * k) / n), Math.round(y1 + ((y2 - y1) * k) / n)]);
  }
  return (
    <svg viewBox={`0 0 ${N} ${N}`} className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
      {rects.map(([x, y], k) => (
        <rect key={k} x={x} y={y} width={1} height={1} fill="#a87a48" />
      ))}
      {pts.map(([x, y], k) => (
        <g key={`e${k}`}>
          <rect x={x - 1} y={y - 1} width={3} height={3} fill="#2a1a40" />
          <rect x={x} y={y} width={1} height={1} fill="#e8d3a0" />
        </g>
      ))}
    </svg>
  );
}

/** A mão que ensina (em pixels): o dedo apontando, de cima. */
const MAO_PX = ['...ww....', '..wpw....', '..wpw....', '..wpwww..', '..wpwpww.', 'wwwpppppw', 'wpwpppppw', 'wppppppw.', '.wpppppw.', '..wpppw..', '..wwwww..'];
function MaoPixel() {
  return (
    <svg viewBox="0 0 9 11" shapeRendering="crispEdges" className="block h-full w-full" aria-hidden>
      {MAO_PX.flatMap((l, y) => [...l].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={c === 'w' ? '#1a1008' : '#f4d8b0'} />)))}
    </svg>
  );
}

/** A vitória: as três estrelas alinhadas, uma em cima da outra, sobre o Coliseu (em pixels). */
function Profecia() {
  const W = 160;
  const H = 90;
  const arcos: [number, number][] = [];
  for (let k = 0; k < 9; k++) arcos.push([Math.round(46 + k * 7.6), 68], [Math.round(46 + k * 7.6), 77]);
  const fundo: [number, number, string][] = [];
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 120; k++) fundo.push([Math.floor(rnd() * W), Math.floor(rnd() * 62), rnd() > 0.85 ? '#c8d4ff' : '#4a5488']);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className="absolute inset-0 z-[30] block h-full w-full" aria-label="As três estrelas alinhadas sobre o Coliseu">
      {/* o céu em faixas (a noite no fim) */}
      {['#05060c', '#080a1a', '#0c0e24', '#14142e', '#1e1a3a'].map((c, k) => (
        <rect key={c} x={0} y={k * 14} width={W} height={H} fill={c} />
      ))}
      {fundo.map(([x, y, c], k) => (
        <rect key={k} x={x} y={y} width={1} height={1} fill={c} />
      ))}
      {/* as três estrelas, uma em cima da outra, com as linhas douradas */}
      <rect x={79} y={25} width={2} height={22} fill="#c8a040" />
      {[23, 34, 45].map((y) => (
        <g key={y}>
          <rect x={77} y={y + 1} width={6} height={2} fill="#f2c14e" />
          <rect x={79} y={y - 1} width={2} height={6} fill="#f2c14e" />
          <rect x={79} y={y + 1} width={2} height={2} fill="#fff6c0" />
          <rect x={75} y={y + 1.5} width={1} height={1} fill="#f2c14e" opacity={0.6} />
          <rect x={84} y={y + 1.5} width={1} height={1} fill="#f2c14e" opacity={0.6} />
        </g>
      ))}
      {/* os morros e Roma */}
      <rect x={0} y={78} width={W} height={12} fill="#06070f" />
      {[8, 20, 30, 118, 130, 146].map((x, k) => (
        <rect key={x} x={x} y={72 - (k % 3) * 2} width={7 + (k % 2) * 3} height={10} fill="#0a0b16" />
      ))}
      {/* o Coliseu: três andares de arcos */}
      <rect x={42} y={60} width={76} height={22} fill="#2a2418" />
      <rect x={44} y={57} width={72} height={3} fill="#3a3220" />
      <rect x={42} y={66} width={76} height={1} fill="#4a4028" />
      <rect x={42} y={75} width={76} height={1} fill="#4a4028" />
      {arcos.map(([x, y], k) => (
        <g key={k}>
          <rect x={x} y={y} width={4} height={6} fill="#0c0a08" />
          <rect x={Math.round(x)} y={y - 1} width={3} height={1} fill="#0c0a08" />
          {y === 68 && k % 4 === 0 && <rect x={x + 1} y={y + 2} width={2} height={3} fill="#c8862a" />}
        </g>
      ))}
      {Array.from({ length: 12 }, (_, k) => (
        <rect key={`j${k}`} x={45 + k * 6} y={61} width={3} height={3} fill="#0c0a08" />
      ))}
    </svg>
  );
}

/** O título da vitória, embaixo (no chão, abaixo do Coliseu): não cobre as três estrelas. */
function TituloProfecia({ onFim }: { onFim: () => void }) {
  const fim = useRef(onFim);
  fim.current = onFim;
  useEffect(() => {
    const id = window.setTimeout(() => fim.current(), 2600);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[4%] z-[40] flex justify-center">
      <p className="surgir whitespace-nowrap bg-black/80 px-4 py-2 font-pixel text-lg text-[#ffe08a] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
        A PROFECIA!
      </p>
    </div>
  );
}

/** A dica do "perdeu", desenhada: a forma do mapa (certa) e a parecida, com a estrela fora do lugar em vermelho. */
function Comparar() {
  const forma = FORMAS[0]!;
  const quadro = (fora: boolean) => (
    <div className="pixel-box relative aspect-[6/5] w-[min(26cqw,36cqh)] p-[4%]" style={{ background: '#070b20' }}>
      <svg viewBox="0 2 30 20" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
        {forma.map(([x, y], k) => {
          const mexe = fora && k === 2;
          const px = Math.round(3 + x * 23);
          const py = Math.round(3 + (mexe ? y - 0.32 : y) * 23);
          return (
            <g key={k}>
              <rect x={px - 2} y={py} width={5} height={1} fill={mexe ? '#ff5a4a' : '#8aa0e8'} />
              <rect x={px} y={py - 2} width={1} height={5} fill={mexe ? '#ff5a4a' : '#8aa0e8'} />
              <rect x={px - 1} y={py - 1} width={3} height={3} fill={mexe ? '#ff8a7a' : '#c8d4ff'} />
              <rect x={px} y={py} width={1} height={1} fill="#ffffff" />
            </g>
          );
        })}
      </svg>
      <span className="absolute right-[4%] top-[4%] w-[18%]">
        <Icone nome={fora ? 'xis' : 'check'} className="w-full" />
      </span>
    </div>
  );
  return (
    <div className="flex gap-[3cqw]" aria-label="Dica: as parecidas têm uma estrela fora do lugar; compare com o mapa">
      {quadro(false)}
      {quadro(true)}
    </div>
  );
}

/** A outra dica do "perdeu" (quem não errou nenhuma, mas demorou): a Lumen mostra o caminho. */
function PecaDica() {
  return (
    <div className="flex items-center gap-[3cqw]" aria-label="Dica: toque na Lumen e ela voa para o lado da constelação">
      <div className="w-[min(14cqw,22cqh)]">
        <Retrato quem="lumen" />
      </div>
      <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className="w-[min(8cqw,12cqh)]" aria-hidden>
        {[
          [0, 3, 4, 1],
          [4, 1, 1, 5],
          [5, 2, 1, 3],
          [6, 3, 1, 1],
        ].map(([x, y, w, h], k) => (
          <rect key={k} x={x} y={y} width={w} height={h} fill="#9fe8ff" />
        ))}
      </svg>
      <div className="aspect-square w-[min(20cqw,30cqh)] border-2 border-[#5a3418] bg-[#e8d3a0] p-[4%]">
        <div className="h-full w-full bg-[#d8c08a]">
          <DesenhoDoMapa de={1} />
        </div>
      </div>
    </div>
  );
}

export function Luneta({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const teclas = useRef({ e: false, d: false, c: false, b: false });
  const arrasto = useRef({ ax: 0, ay: 0 });
  const dedo = useRef<{ id: number; x: number; y: number } | null>(null);
  const [dica, setDica] = useState(-99);
  const [toque, setToque] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const tela_ = useRef<HTMLCanvasElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  const fundo = useMemo(() => ceuParado(jogo.ceu), [jogo.ceu]);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => e && setTela({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  // o mapa e a Lumen ficam numa coluna à esquerda; a lente fica no centro do resto, abaixo da faixa do título
  const coluna = Math.min(270, Math.max(84, tela.w * (tela.w > 1000 ? 0.21 : 0.17)));
  const larguraLivre = tela.w - coluna;
  const topo = toque ? 44 : 10;
  // a lente ocupa a altura da tela (só a borda de latão pode passar embaixo da faixa do título)
  const P = Math.max(2, Math.floor(Math.min(larguraLivre * 0.75, tela.h - topo - 4) / (2 * LENTE + 9))); // pixels de tela por pixel do céu
  const W = Math.ceil(tela.w / P);
  const H = Math.ceil(tela.h / P);
  const lx = Math.round((coluna + larguraLivre / 2) / P);
  const ly = Math.round(Math.max((topo + 2) / P + LENTE + 4.5, Math.min((topo + (tela.h - topo) / 2) / P, (tela.h - 3) / P - LENTE - 4.5)));
  const pedirDica = () => {
    if (jogoRef.current.t - dica < 6) return;
    setDica(jogoRef.current.t);
    tocar('pergunta');
  };

  useEffect(() => {
    const mapa: Record<string, keyof typeof teclas.current> = { arrowleft: 'e', a: 'e', arrowright: 'd', d: 'd', arrowup: 'c', w: 'c', arrowdown: 'b', s: 'b' };
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'l') {
        if (!ev.repeat) pedirDica();
        return;
      }
      const t = mapa[k];
      if (!t) return;
      ev.preventDefault();
      desbloquear();
      teclas.current[t] = true;
    };
    const cima = (ev: KeyboardEvent) => {
      const t = mapa[ev.key.toLowerCase()];
      if (t) teclas.current[t] = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  });

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const k = teclas.current;
      const ent: Entrada = { dx: (k.d ? 1 : 0) - (k.e ? 1 : 0), dy: (k.b ? 1 : 0) - (k.c ? 1 : 0), ...arrasto.current };
      arrasto.current = { ax: 0, ay: 0 };
      const velho = jogoRef.current;
      const novo = passo(velho, ent, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'achou') tocar(novo.fim ? 'fanfarra' : 'selecionar');
        if (av.tipo === 'falsa') tocar('falha');
        if (av.tipo === 'nuvem') tocar('pagina');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'achou') {
        setEtapa('ganhou');
        return;
      }
      if (novo.fim === 'amanheceu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);


  // a Lumen dá a dica sozinha se você ficar perdido muito tempo
  const perdido = jogo.t - Math.max(jogo.ultimoAchado, dica) > 25;
  useEffect(() => {
    if (perdido && etapa === 'jogo' && !jogo.fim) setDica(jogo.t);
  }, [perdido]);
  const mostrandoDica = jogo.t - dica < 2.6 && !jogo.fim;
  // o ensino (sem texto): a mão puxa o céu para o lado da constelação; quando um grupo entra na lente, a mão fica parada
  const grupoNaLente = jogo.ceu.grupos.some((g) => g.de === jogo.achados && Math.hypot(g.x - jogo.cx, g.y - jogo.cy) < 9);
  const ensinarArrasto = etapa === 'jogo' && jogo.achados === 0 && !grupoNaLente && (jogo.t < 14 || mostrandoDica) && (jogo.t < 4 || Math.hypot(jogo.cx - 160, jogo.cy - 80) < 30);
  // (a mão de "segure parado" some quando o foco já está enchendo: não fica tapando a lente)
  const ensinarSegurar = etapa === 'jogo' && jogo.achados === 0 && grupoNaLente && !jogo.falsasVistas.length && (jogo.foco?.prog ?? 0) < 0.3;
  const longe = distanciaDoAlvo(jogo) > 14;

  // desenha o quadro no canvas
  useEffect(() => {
    const c = tela_.current;
    const g = c?.getContext('2d');
    if (!c || !g) return;
    if (c.width !== W) c.width = W;
    if (c.height !== H) c.height = H;
    desenhar(g, W, H, lx, ly, jogo, fundo, mostrandoDica && distanciaDoAlvo(jogo) > 14 ? direcaoDoAlvo(jogo) : null);
  });

  const noite = resta(jogo);
  // a noite pulou (focou uma parecida): o pedaço perdido da barra pisca vermelho e vai sumindo
  const pulo = jogo.avisos.find((a) => a.tipo === 'falsa' && jogo.t - a.t < 1.4);
  const perdido_ = pulo ? (multaDa(jogo.falsasVistas.length - 1) / NOITE) * (1 - Math.round(((jogo.t - pulo.t) / 1.4) * 6) / 6) : 0;
  const achouAgora = jogo.avisos.find((a) => a.tipo === 'achou' && jogo.t - a.t < 2);
  const falsaAgora = jogo.avisos.find((a) => a.tipo === 'falsa' && jogo.t - a.t < 2);
  const nuvemAgora = jogo.avisos.find((a) => a.tipo === 'nuvem' && jogo.t - a.t < 1.6);
  const daVez = Math.min(jogo.achados, ALVOS - 1);
  const nomeAlvo = NOMES[daVez]!;

  const onDown = (ev: React.PointerEvent) => {
    desbloquear();
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    dedo.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
  };
  const onMove = (ev: React.PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    arrasto.current.ax -= (ev.clientX - d.x) / P;
    arrasto.current.ay -= (ev.clientY - d.y) / P;
    d.x = ev.clientX;
    d.y = ev.clientY;
  };
  const onUp = () => (dedo.current = null);
  // o recado fica ao lado da lente (não em cima dela, nem embaixo da faixa do título)
  const recado = achouAgora
    ? { txt: jogo.fim ? 'SOBRE O COLISEU!' : `${NOMES[jogo.achados - 1]}!`, cor: 'text-[#ffe08a]', fundo: 'bg-black/80' }
    : falsaAgora
      ? { txt: 'PARECIDA!', cor: 'text-[#ffb0a0]', fundo: 'bg-[#3a1010]/90' }
      : nuvemAgora
        ? { txt: 'NUVEM!', cor: 'text-[#9fe8ff]', fundo: 'bg-black/80' }
        : null;

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px] lg:text-sm">
          ACHE A DO MAPA E SEGURE · {Math.min(jogo.achados + 1, ALVOS)}/{ALVOS}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Falta ${Math.round(noite * 100)}% da noite`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle lg:w-5" />
          <span className="block h-2 w-16 bg-[#2a2448] sm:w-24 lg:h-3 lg:w-36" style={{ boxShadow: '0 0 0 1px #000' }}>
            <span className="flex h-full">
              <span className={`block h-full ${noite < 0.25 ? 'bg-[#ff9a5a]' : 'bg-[#9fb4ff]'}`} style={{ width: `${(Math.round(noite * 24) / 24) * 100}%` }} />
              {perdido_ > 0 && <span className={`block h-full ${Math.floor(jogo.t * 10) % 2 ? 'bg-[#ff3a2a]' : 'bg-[#ffd0a0]'}`} style={{ width: `${perdido_ * 100}%` }} />}
            </span>
          </span>
          <span className={pulo ? 'pulos-vitoria' : ''}>
            <Icone nome="sol" className={`inline-block align-middle ${pulo ? 'w-5 opacity-100' : 'w-3.5 opacity-60'}`} />
          </span>
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={falsaAgora && jogo.t - falsaAgora.t < 0.4 ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'ganhou') && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] cursor-grab touch-none select-none overflow-hidden bg-[#05060c] active:cursor-grabbing"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <canvas ref={tela_} className="absolute left-0 top-0" style={{ width: W * P, height: H * P, imageRendering: 'pixelated' }} aria-hidden />
            {/* a coluna da esquerda: o mapa do Helios (a constelação da vez) e a Lumen */}
            <div className="pointer-events-none absolute bottom-2 left-2 z-[6] flex flex-col items-center justify-between gap-2" style={{ width: coluna - 12, top: toque ? '3.2rem' : '0.5rem' }}>
              <div className="flex w-full flex-col items-center gap-1 border-2 border-[#5a3418] bg-[#e8d3a0] p-1 shadow-[0_3px_0_#140c08]" aria-label={`O mapa: ${nomeAlvo}`}>
                <div className="aspect-square w-full max-w-[6.5rem] bg-[#d8c08a] lg:max-w-[13rem]">
                  <DesenhoDoMapa de={daVez} />
                </div>
                <span className="inline-flex gap-1" aria-label={`${jogo.achados} de ${ALVOS} achadas`}>
                  {Array.from({ length: ALVOS }, (_, k) => (
                    <span key={k} className={k < jogo.achados ? '' : 'opacity-30 grayscale'}>
                      <Icone nome="estrela" className="block w-4 sm:w-5" />
                    </span>
                  ))}
                </span>
              </div>
              <button
                type="button"
                onPointerDown={(ev) => ev.stopPropagation()}
                onClick={pedirDica}
                aria-label="Pedir dica para a Lumen"
                className="pointer-events-auto flex w-[80%] max-w-[5.5rem] flex-col items-center border-2 border-[#5a8aa0] bg-black/50 p-1 lg:max-w-[8rem]"
              >
                <div className={mostrandoDica || achouAgora ? 'pulos-vitoria' : 'respirar'}>
                  <Retrato quem="lumen" />
                </div>
                <span className="font-pixel text-[9px] text-[#9fe8ff] lg:text-xs">DICA{!toque && ' (L)'}</span>
              </button>
            </div>
            {/* a dica da Lumen, sem texto: ela voa até a borda da lente, do lado do canto do céu da vez
                (ou pousa em cima da lente e pula, quando já está perto) */}
            {mostrandoDica && etapa === 'jogo' && (
              <div
                className="pointer-events-none absolute z-[7] -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: Math.max(44, P * 12),
                  ...(longe
                    ? { left: (lx + Math.cos((direcaoDoAlvo(jogo) * Math.PI) / 180) * (LENTE + 2)) * P, top: (ly + Math.sin((direcaoDoAlvo(jogo) * Math.PI) / 180) * (LENTE + 2)) * P }
                    : { left: lx * P, top: (ly - LENTE - 2) * P }),
                }}
                aria-label={longe ? 'A Lumen aponta para lá' : 'A Lumen diz: é aqui perto'}
              >
                <div className={longe ? 'respirar' : 'pulos-vitoria'}>
                  <Retrato quem="lumen" />
                </div>
              </div>
            )}
            {/* o rastro do dedo (de onde a mão começou a puxar) */}
            {ensinarArrasto &&
              (() => {
                const a = (direcaoDoAlvo(jogo) * Math.PI) / 180;
                const f = Math.round(((jogo.t * 0.7) % 1) * 8) / 8;
                return [0.1, 0.3, 0.5, 0.7]
                  .filter((q) => q < f)
                  .map((q) => {
                    const r = LENTE * (0.85 - 0.75 * q);
                    return <span key={q} className="pointer-events-none absolute z-[7] block -translate-x-1/2 -translate-y-1/2 bg-[#f4d8b0]" style={{ width: P * 2, height: P * 2, left: (lx + Math.cos(a) * r) * P, top: (ly + Math.sin(a) * r) * P, opacity: 0.4 + q * 0.6 }} aria-hidden />;
                  });
              })()}
            {(ensinarArrasto || ensinarSegurar) && (
              <div
                className="pointer-events-none absolute z-[7] -translate-x-1/2"
                style={(() => {
                  const a = (direcaoDoAlvo(jogo) * Math.PI) / 180;
                  // puxando: a mão vai da borda (do lado da constelação) até o meio; segurando: fica parada embaixo do grupo
                  const f = ensinarArrasto ? Math.round(((jogo.t * 0.7) % 1) * 8) / 8 : 0;
                  const r = ensinarArrasto ? LENTE * (0.85 - 0.75 * f) : LENTE * 0.55;
                  const ang = ensinarArrasto ? a : Math.PI / 2;
                  return { width: Math.max(44, P * 12), left: (lx + Math.cos(ang) * r) * P, top: (ly + Math.sin(ang) * r) * P, opacity: ensinarArrasto && f > 0.85 ? 0.4 : 1 };
                })()}
                aria-label={ensinarArrasto ? 'Arraste o céu' : 'Segure parado'}
              >
                <div className={ensinarSegurar ? 'respirar' : ''}>
                  <MaoPixel />
                </div>
              </div>
            )}
            {etapa === 'ganhou' && (
              <>
                <Profecia />
                <TituloProfecia onFim={() => setEtapa('fim')} />
              </>
            )}
            {recado && etapa === 'jogo' && (
              <p
                style={{ left: lx * P, top: (ly - LENTE + 7) * P }}
                className={`pointer-events-none absolute z-[7] -translate-x-1/2 whitespace-nowrap px-2 py-1 font-pixel text-[9px] sm:text-[10px] lg:text-sm ${recado.cor} ${recado.fundo}`}
              >
                {recado.txt}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="contents" onPointerDown={(ev) => ev.stopPropagation()}>
                <DerrotaTreino
                  titulo="AMANHECEU!"
                  cor="#ff9a5a"
                  desenho={jogo.falsasVistas.length ? <Comparar /> : <PecaDica />}
                  linha={jogo.falsasVistas.length ? 'A parecida tem uma estrela fora do lugar.' : 'Perdido? Toque na Lumen.'}
                  onDeNovo={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
                    setDica(-99);
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Arraste o céu ou use setas - pare em cima e segure parado para focar - L pede dica</p>}
    </div>
  );
}
