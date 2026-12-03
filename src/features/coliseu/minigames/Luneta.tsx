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
  NOMES,
  novoJogo,
  nuvemX,
  passo,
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
    px(x, y, b > 0.92 ? '#c8d4ff' : b > 0.6 ? '#6a74a8' : '#3a4270');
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
    g.fillRect(x0 + 3 + k * 4.6 + MARGEM, HORIZONTE - 9 + MARGEM, 2, 3);
    g.fillStyle = '#3e3420';
    g.fillRect(x0 + 3 + k * 4.6 + MARGEM, HORIZONTE - 4 + MARGEM, 2, 3);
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
  // os grupos: estrela em cruz; as achadas douradas com as linhas; as falsas reveladas apagadas e riscadas
  for (const gr of j.ceu.grupos) {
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
    for (const [x, y] of es) estrela(x, y, achado ? '#fff0b0' : falsa ? '#6a3a3a' : aceso, achado ? '#f2c14e' : falsa ? null : focando > 0 ? '#d8c88a' : '#8aa0e8');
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
  // as nuvens: elipses em degraus (duas cores)
  for (const n of j.ceu.nuvens) {
    const nx = Math.round(nuvemX(n, j.t)) + ox;
    const ny = Math.round(n.y) + oy;
    for (let y = -Math.ceil(n.ry); y <= Math.ceil(n.ry); y++) {
      const w = Math.floor(n.rx * Math.sqrt(Math.max(0, 1 - (y * y) / (n.ry * n.ry))));
      g.fillStyle = y < -n.ry * 0.3 ? '#2a3050' : '#1c2034';
      g.fillRect(nx - w, ny + y, 2 * w + 1, 1);
    }
  }
  // a mira: quatro tracinhos
  g.fillStyle = 'rgba(255,224,138,0.35)';
  g.fillRect(lx - 4, ly, 3, 1);
  g.fillRect(lx + 2, ly, 3, 1);
  g.fillRect(lx, ly - 4, 1, 3);
  g.fillRect(lx, ly + 2, 1, 3);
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
  // a dica da Lumen: uma seta de pixels na borda da lente, apontando o canto do céu
  if (dica !== null) {
    const a = (dica * Math.PI) / 180;
    const bx = Math.round(lx + Math.cos(a) * (R - 6));
    const by = Math.round(ly + Math.sin(a) * (R - 6));
    g.fillStyle = '#9fe8ff';
    for (let k = 0; k < 5; k++) {
      const t = 2 - k * 0.9;
      const px = bx + Math.round(Math.cos(a) * t);
      const py = by + Math.round(Math.sin(a) * t);
      const w = k;
      for (let s2 = -w; s2 <= w; s2++) g.fillRect(px + Math.round(-Math.sin(a) * s2), py + Math.round(Math.cos(a) * s2), 1, 1);
    }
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

/** A dica do "perdeu", desenhada: a forma do mapa (certa) e a parecida, com a estrela fora do lugar em vermelho. */
function Comparar() {
  const forma = FORMAS[0]!;
  const quadro = (fora: boolean) => (
    <div className="pixel-box relative h-20 w-24 bg-[#070b20] p-2 sm:h-24 sm:w-28">
      <svg viewBox="0 0 30 30" className="block h-full w-full" shapeRendering="crispEdges" aria-hidden>
        {forma.map(([x, y], k) => {
          const mexe = fora && k === 2;
          const px = Math.round(3 + x * 23);
          const py = Math.round(3 + (mexe ? y - 0.32 : y) * 23);
          return (
            <g key={k}>
              <rect x={px - 1} y={py} width={3} height={1} fill={mexe ? '#ff5a4a' : '#8aa0e8'} />
              <rect x={px} y={py - 1} width={1} height={3} fill={mexe ? '#ff5a4a' : '#8aa0e8'} />
              <rect x={px} y={py} width={1} height={1} fill="#ffffff" />
            </g>
          );
        })}
      </svg>
      <span className="absolute right-1 top-1 w-5">
        <Icone nome={fora ? 'xis' : 'check'} className="w-full" />
      </span>
    </div>
  );
  return (
    <div className="flex gap-3" aria-label="Dica: as parecidas têm uma estrela fora do lugar; compare com o mapa">
      {quadro(false)}
      {quadro(true)}
    </div>
  );
}

export function Luneta({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'ganhou' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => { const n = novoJogo(); /*DEV*/ const g = n.ceu.grupos.find((x) => x.de === 0 && (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('dev.lun') === '1' ? x.falsa : !x.falsa))!; return typeof sessionStorage !== 'undefined' && sessionStorage.getItem('dev.lun') ? { ...n, cx: g.x, cy: g.y } : n; });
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
  const coluna = Math.min(150, Math.max(84, tela.w * 0.17));
  const larguraLivre = tela.w - coluna;
  const topo = toque ? 44 : 10;
  const P = Math.max(2, Math.floor(Math.min(larguraLivre * 0.62, tela.h - topo - 10) / (2 * LENTE + 9))); // pixels de tela por pixel do céu
  const W = Math.ceil(tela.w / P);
  const H = Math.ceil(tela.h / P);
  const lx = Math.round((coluna + larguraLivre / 2) / P);
  const ly = Math.round((topo + (tela.h - topo) / 2) / P);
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

  // a vitória: as três estrelas sobre o Coliseu por um instante, depois a conversa
  useEffect(() => {
    if (etapa !== 'ganhou') return;
    const id = window.setTimeout(() => setEtapa('fim'), 2200);
    return () => window.clearTimeout(id);
  }, [etapa]);

  // a Lumen dá a dica sozinha se você ficar perdido muito tempo
  const perdido = jogo.t - Math.max(jogo.ultimoAchado, dica) > 25;
  useEffect(() => {
    if (perdido && etapa === 'jogo' && !jogo.fim) setDica(jogo.t);
  }, [perdido]);
  const mostrandoDica = jogo.t - dica < 2.6 && !jogo.fim;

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
  const recadoX = (lx + LENTE + 6) * P;
  const recado = achouAgora
    ? { txt: jogo.fim ? 'SOBRE O COLISEU!' : `${NOMES[jogo.achados - 1]}!`, cor: 'text-[#ffe08a]', fundo: 'bg-black/80' }
    : falsaAgora
      ? { txt: 'PARECIDA! A NOITE ANDOU.', cor: 'text-[#ffb0a0]', fundo: 'bg-[#3a1010]/90' }
      : nuvemAgora
        ? { txt: 'NUVEM!', cor: 'text-[#9fe8ff]', fundo: 'bg-black/80' }
        : mostrandoDica
          ? { txt: distanciaDoAlvo(jogo) > 14 ? 'UUH! POR ALI.' : 'UUH! É AQUI PERTO.', cor: 'text-[#9fe8ff]', fundo: 'bg-black/80' }
          : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
          A LUNETA - {Math.min(jogo.achados + 1, ALVOS)}/{ALVOS}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Falta ${Math.round(noite * 100)}% da noite`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle" />
          <span className="block h-2 w-16 bg-[#2a2448] sm:w-24" style={{ boxShadow: '0 0 0 1px #000' }}>
            <span className={`block h-full ${noite < 0.25 ? 'bg-[#ff9a5a]' : 'bg-[#9fb4ff]'}`} style={{ width: `${Math.round(noite * 24) / 24 * 100}%` }} />
          </span>
          <Icone nome="sol" className="inline-block w-3.5 align-middle opacity-60" />
        </span>
      </div>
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
                <div className="aspect-square w-full max-w-[6.5rem] bg-[#d8c08a]">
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
                className="pointer-events-auto flex w-[80%] max-w-[5.5rem] flex-col items-center border-2 border-[#5a8aa0] bg-black/50 p-1"
              >
                <div className={mostrandoDica || achouAgora ? 'pulos-vitoria' : 'respirar'}>
                  <Retrato quem="lumen" />
                </div>
                <span className="font-pixel text-[9px] text-[#9fe8ff]">DICA{!toque && ' (L)'}</span>
              </button>
            </div>
            {etapa === 'ganhou' && (
              <div className="pointer-events-none absolute z-[8] flex flex-col items-center gap-1 bg-black/80 px-3 py-2" style={{ left: recadoX, top: Math.max(topo, ly * P - 50) }}>
                <span className="flex flex-col items-center gap-0.5">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="pulos-vitoria block w-6" style={{ animationDelay: `${k * 0.15}s` }}>
                      <Icone nome="estrela" className="w-full" />
                    </span>
                  ))}
                </span>
                <span className="font-pixel text-[10px] text-[#ffe08a]">A PROFECIA!</span>
              </div>
            )}
            {recado && etapa === 'jogo' && (
              <p
                style={{ left: recadoX, top: ly * P - 14, maxWidth: Math.max(90, tela.w - recadoX - 8) }}
                className={`pointer-events-none absolute z-[7] px-2 py-1 font-pixel text-[9px] sm:text-[10px] ${recado.cor} ${recado.fundo}`}
              >
                {recado.txt}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#05060c] p-3 text-center">
                <p className="font-pixel text-sm text-[#ff9a5a]">AMANHECEU!</p>
                <Comparar />
                <button
                  type="button"
                  autoFocus
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={() => {
                    const n = novoJogo();
                    jogoRef.current = n;
                    setJogo(n);
                    setDica(-99);
                    setEtapa('jogo');
                  }}
                  className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent"
                >
                  TENTAR DE NOVO
                </button>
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
