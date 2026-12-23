import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode, type RefObject } from 'react';
import { deAntes } from '@/game/roma/blocos';
import { createPortal } from 'react-dom';
import { ALTURA, LARGURA, baseDe, ehSala, novaRoma, presente, type EstadoRoma, type Heroi, type Roma } from '@/game/roma/romaNova';
import { marcaDoBau } from '@/game/roma/bauDoQuarto';
import { andaresDoPredio, caixaDaCasa, nomesDosComodos, rotuloDoAndar } from '@/game/roma/mapaDaCasa';
import Icone from '@/ui/pixel/Icones';
import CabecaPixel from '@/ui/pixel/CabecaPixel';
import { MORADAS_IMPORTANTES } from '@/game/roma/moradasImportantes';
import { infoDoPredio, lugaresDoMapa, lugarTocado, type Tocado } from '@/game/roma/lugaresDoMapa';
import { PX, REAL, pintarFoto, pintarFotoPequena } from './desenhoRoma';
/** Pixels por quadradinho no minimapa pequenininho da História. */
const PX_MINI = 3;
import { pintarPlanta } from './plantaNoMapa';
import { anguloDaVista } from './minimapaGiro';
import { empurrarParaDentro } from './rotuloPreso';

/**
 * O MAPA DE ROMA (04/12/2026, pedido do Lucas): tocar no minimapa abre a cidade inteira. Dá para
 * aproximar e afastar (botões, roda do mouse ou pinça com dois dedos), arrastar, trocar entre a rua e
 * o subsolo, e tocar num lugar para MARCAR o destino. A marca aparece no minimapa (com uma seta na
 * borda quando está longe). Tocar na marca de novo tira a marca.
 *
 * DENTRO DE UM PRÉDIO (08/12/2026, o Lucas, com o vídeo da casa da Lívia): o mapa abre na planta do andar
 * onde você está (plantaNoMapa.ts), com o nome de cada cômodo, e dá para trocar de andar (sótão, térreo,
 * porão) ou olhar a rua e o subsolo. A marca do destino é só da cidade: dentro da casa, tocar não marca.
 */

export interface MarcaRoma {
  x: number;
  y: number;
  andar: 'rua' | 'baixo';
}

/** Um ponto do mapa de antes, no mapa novo. */
const em = (x: number, y: number) => {
  const [nx, ny] = deAntes(x, y);
  return { x: nx, y: ny };
};

/** Os nomes dos bairros, no meio de cada um (em quadradinhos do mapa). */
export const BAIRROS: { nome: string; x: number; y: number; andar?: 'baixo' }[] = [
  { nome: 'FÓRUM', ...em(92, 66) },
  { nome: 'BAIXADA', ...em(140, 34) },
  { nome: 'COLISEU', ...em(176, 72) },
  { nome: 'LUDUS', x: 291, y: 165 }, // o Ludus novo já mora nas coordenadas novas (ludus.ts)
  { nome: 'CAMPO DE MARTE', ...em(44, 48) },
  { nome: 'OBSERVATÓRIO', ...em(104, 18) },
  { nome: 'AQUEDUTO', ...em(178, 14) },
  { nome: 'PALATINO', ...em(110, 98) },
  { nome: 'TERMAS', ...em(104, 124) },
  { nome: 'ILHA DO TIBRE', x: 73, y: 145 }, // (14/12/2026) no meio da ilha nova (em(22, 92) caía na margem oeste)
  { nome: 'VIA ÁPIA', ...em(174, 128) },
  { nome: 'ESGOTOS', ...em(100, 62), andar: 'baixo' },
  { nome: 'MARGEM VELHA', x: 18, y: 132 },
  { nome: 'ÓSTIA', x: 22, y: 191 },
  { nome: 'MIRANTE', x: 232, y: 30 },
  { nome: 'PESQUEIRO', x: 38, y: 36 },
  { nome: 'TABULÁRIO', x: 17, y: 50 },
  { nome: 'MÁQUINAS', x: 18, y: 76 },
  { nome: 'PANTEÃO', x: 99, y: 56 },
  { nome: 'TEATRO', x: 128, y: 52 },
  { nome: 'RUA DOS LIVROS', x: 150, y: 70 },
  { nome: 'CLOACA MÁXIMA', x: 153, y: 118, andar: 'baixo' },
  { nome: 'SALÃO DAS ESTRELAS', x: 134, y: 152, andar: 'baixo' },
];

/** Um canvas pintado uma vez. */
function Tela({ largura, altura, pintar, style }: { largura: number; altura: number; pintar: (c: CanvasRenderingContext2D) => void; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (c) pintar(c);
  }, [pintar]);
  return <canvas ref={ref} width={largura} height={altura} className="absolute inset-0 block h-full w-full" style={{ imageRendering: 'pixelated', ...style }} aria-hidden />;
}

/** A bandeirinha da marca, em pixel. */
export function BandeiraMarca() {
  return (
    <svg viewBox="0 0 8 10" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={0} width={1} height={10} fill="#1a1410" />
      <rect x={2} y={0} width={6} height={5} fill="#1a1410" />
      <rect x={2} y={1} width={5} height={3} fill="#e8402a" />
      <rect x={2} y={1} width={5} height={1} fill="#ff8a6a" />
      <rect x={0} y={9} width={3} height={1} fill="#1a1410" />
    </svg>
  );
}

/** Você, no mapa: um losango dourado de pixels com a borda escura. */
export function VoceNoMapa() {
  const linhas = ['...KK...', '..KYYK..', '.KYYYYK.', 'KYYWWYYK', 'KYYWWYYK', '.KYYYYK.', '..KYYK..', '...KK...'];
  const cor: Record<string, string> = { K: '#1a1410', Y: '#f2c14e', W: '#fff6d0' };
  return (
    <svg viewBox="0 0 8 8" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      {linhas.flatMap((l, y) => [...l].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={cor[c]} />)))}
    </svg>
  );
}

/** O cone da vista da câmera, em pixel: um leque claro que abre para cima, a partir do ponto de baixo. */
export function ConeDaVista() {
  // 13 de largura, 9 de altura: a ponta embaixo (nele), abrindo para cima; borda escura, miolo claro
  const linhas = [
    '.OOOOOOOOOOO.',
    '.OWWWWWWWWWO.',
    '..OWWWWWWWO..',
    '..OWWWWWWWO..',
    '...OWWWWWO...',
    '...OWWWWWO...',
    '....OWWWO....',
    '.....OWO.....',
    '......O......',
  ];
  return (
    <svg viewBox="0 0 13 9" className="block w-full" shapeRendering="crispEdges" aria-hidden>
      {linhas.flatMap((l, y) =>
        [...l].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={c === 'O' ? '#1a1410' : '#fff6d0'} fillOpacity={c === 'O' ? 0.55 : 0.3 + (y / 9) * 0.5} />)),
      )}
    </svg>
  );
}

const ZOOMS = [1, 5];
/** (21/12) A partir de que zoom aparecem os nomes dos lugares importantes e, mais perto, os de todos os prédios. */
const ZOOM_DOS_NOMES = 2.6;
const ZOOM_DOS_PREDIOS = 3.9;

/** A linha do GPS: pontinhos dourados com a borda escura, do gladiador até a marca. */
export function LinhaGps({ pontos, caixa, grossura = 3 }: { pontos: { x: number; y: number }[]; caixa: [number, number, number, number]; grossura?: number }) {
  if (pontos.length < 2) return null;
  const d = pontos.map((p) => `${p.x},${p.y}`).join(' ');
  return (
    <svg viewBox={caixa.join(' ')} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 block h-full w-full" aria-hidden>
      <polyline points={d} fill="none" stroke="#1a1410" strokeWidth={grossura + 2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <polyline points={d} fill="none" stroke="#f2c14e" strokeWidth={grossura} strokeDasharray={`${grossura * 1.6} ${grossura * 1.2}`} strokeLinecap="butt" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="gps-anda" />
    </svg>
  );
}

/** Onde você está na cidade (numa sala: na porta do prédio ou na passagem por onde entrou). */
export function ondeNaCidade(ro: Roma, s: EstadoRoma): MarcaRoma | null {
  if (!ehSala(s.andar)) return { x: s.x, y: s.y, andar: s.andar === 'baixo' ? 'baixo' : 'rua' };
  const id = s.andar.slice(5);
  // a ala feita à mão (a Cúria, a arena) fica dentro do prédio com planta: a porta dele
  const base = ro.salas[id]?.daCasa ?? id;
  const p = ro.predios.find((x) => x.sala === base);
  if (p && p.porta !== undefined) return { x: p.porta + 0.5, y: baseDe(p) + 0.85, andar: 'rua' };
  for (const q of ro.passagens) {
    const [dentro, fora] = q.a.andar === s.andar ? [q.a, q.b] : q.b.andar === s.andar ? [q.b, q.a] : [null, null];
    if (dentro && fora && !ehSala(fora.andar)) return { x: fora.x + 0.5, y: fora.y + 0.8, andar: fora.andar === 'baixo' ? 'baixo' : 'rua' };
  }
  return null;
}

/** O que o mapa grande está mostrando: a rua, o subsolo, ou um andar de dentro do prédio (o id da sala). */
type Vista = 'rua' | 'baixo' | `sala:${string}`;

/** O ícone de cada andar no botão (o térreo, os de cima e os de baixo da terra). */
const iconeDoAndar = (nivel: number) => (nivel > 0 ? 'cima' : nivel < 0 ? 'baixo' : 'templo');

/**
 * Um nome no mapa grande que nunca fica cortado na beirada (rotuloPreso.ts): mede onde caiu e, se só um pedaço
 * aparece, anda para dentro até caber. `base` é o translate de sempre (o meio do nome no ponto, por exemplo).
 */
function NomePreso({ caixa, base = ['-50%', '-50%'], className, style, children }: { caixa: RefObject<HTMLDivElement>; base?: [string, string]; className?: string; style?: CSSProperties; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [d, setD] = useState({ dx: 0, dy: 0 });
  const dRef = useRef(d);
  // a cada desenho (arrastou, aproximou, girou a tela): sem o empurrão de agora, onde ele ficaria?
  useLayoutEffect(() => {
    const el = ref.current;
    const cx = caixa.current;
    if (!el || !cx) return;
    const r = el.getBoundingClientRect();
    const c = cx.getBoundingClientRect();
    const ja = dRef.current;
    const novo = empurrarParaDentro({ x0: r.left - c.left - ja.dx, y0: r.top - c.top - ja.dy, x1: r.right - c.left - ja.dx, y1: r.bottom - c.top - ja.dy }, c.width, c.height);
    if (Math.abs(novo.dx - ja.dx) > 0.5 || Math.abs(novo.dy - ja.dy) > 0.5) {
      dRef.current = novo;
      setD(novo);
    }
  });
  return (
    <span ref={ref} className={className} style={{ ...style, translate: `calc(${base[0]} + ${Math.round(d.dx)}px) calc(${base[1]} + ${Math.round(d.dy)}px)` }}>
      {children}
    </span>
  );
}

export function MapaRoma({ ro, s, marca, onMarcar, onFechar, extras, rota, heroi, giroCamera }: { ro: Roma; s: EstadoRoma; marca: MarcaRoma | null; onMarcar: (m: MarcaRoma | null) => void; onFechar: () => void; extras?: { nome: string; acao: () => void }[]; rota?: { pontos: { x: number; y: number }[]; andar: 'rua' | 'baixo' } | null; heroi?: Heroi; giroCamera?: number }) {
  // dentro de um prédio, o mapa abre na planta do andar onde você está (e dá para trocar de andar)
  const salaAqui = ehSala(s.andar) && ro.salas[s.andar.slice(5)] ? s.andar.slice(5) : null;
  const andares = useMemo(() => (salaAqui ? andaresDoPredio(ro, salaAqui) : []), [ro, salaAqui]);
  const [vista, setVista] = useState<Vista>(() => (salaAqui ? `sala:${salaAqui}` : (ondeNaCidade(ro, s)?.andar ?? 'rua')));
  const sala = ehSala(vista) ? ro.salas[vista.slice(5)] : undefined;
  const camada: 'rua' | 'baixo' | null = sala ? null : vista === 'baixo' ? 'baixo' : 'rua';
  const W = sala ? sala.w : LARGURA;
  const H = sala ? sala.h : ALTURA;
  const pintarRua = useMemo(() => (c: CanvasRenderingContext2D) => pintarFoto(c, ro, 'rua'), [ro]);
  const pintarBaixo = useMemo(() => (c: CanvasRenderingContext2D) => pintarFoto(c, ro, 'baixo'), [ro]);
  const pintarSala = useMemo(() => (sala ? (c: CanvasRenderingContext2D) => pintarPlanta(c, ro, sala) : null), [ro, sala]);
  const nomes = useMemo(() => (sala ? nomesDosComodos(sala) : []), [sala]);

  // onde você está na cidade (numa sala: na porta por onde entrou)
  const aqui = ondeNaCidade(ro, s);
  const minhaCamada = aqui?.andar ?? null;

  const caixa = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 800, h: 400 });
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => setTam({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const zoomInicial = (v: Vista) => (ehSala(v) ? 1 : 1.8);
  const [zoom, setZoom] = useState(() => zoomInicial(vista));
  const casa = useMemo(() => (sala ? caixaDaCasa(sala) : null), [sala]);
  const meioDa = (cx: { x0: number; y0: number; x1: number; y1: number }): [number, number] => [(cx.x0 + cx.x1 + 1) / 2, (cx.y0 + cx.y1 + 1) / 2];
  const [centro, setCentro] = useState<[number, number]>(() => (casa ? meioDa(casa) : aqui ? [aqui.x, aqui.y] : [LARGURA / 2, ALTURA / 2]));
  // a escala: no zoom 1 a cidade cobre a tela inteira (sem sobrar faixa vazia dos lados); a casa cabe inteira
  const base = casa ? Math.min(tam.w / (casa.x1 - casa.x0 + 1), tam.h / (casa.y1 - casa.y0 + 1)) * 0.94 : Math.max(tam.w / W, tam.h / H);
  const esc = base * zoom;
  const prender = (c: [number, number], e = esc): [number, number] => {
    const mx = tam.w / e / 2;
    const my = tam.h / e / 2;
    const fx = W / 2 <= mx ? W / 2 : Math.max(mx, Math.min(W - mx, c[0]));
    const fy = H / 2 <= my ? H / 2 : Math.max(my, Math.min(H - my, c[1]));
    return [fx, fy];
  };
  const [cx, cy] = prender(centro);
  const paraTela = (x: number, y: number) => ({ left: tam.w / 2 + (x - cx) * esc, top: tam.h / 2 + (y - cy) * esc });
  const paraMapa = (px: number, py: number): [number, number] => [cx + (px - tam.w / 2) / esc, cy + (py - tam.h / 2) / esc];

  /** Troca o que o mapa mostra (outro andar da casa, a rua ou o subsolo), começando no meio certo. */
  const verOutro = (v: Vista) => {
    if (v === vista) return;
    setVista(v);
    setZoom(zoomInicial(v));
    const outra = ehSala(v) ? ro.salas[v.slice(5)] : undefined;
    if (outra) setCentro(meioDa(caixaDaCasa(outra)));
    else if (aqui) setCentro([aqui.x, aqui.y]);
  };

  const mudarZoom = (dir: 1 | -1, foco?: [number, number]) => {
    const novo = Math.max(ZOOMS[0]!, Math.min(ZOOMS[ZOOMS.length - 1]!, zoom * (dir > 0 ? 1.25 : 0.8)));
    if (foco) {
      // aproxima em volta do ponto tocado
      const [fx, fy] = paraMapa(foco[0], foco[1]);
      const e2 = base * novo;
      setCentro(prender([fx - (foco[0] - tam.w / 2) / e2, fy - (foco[1] - tam.h / 2) / e2], e2));
    } else setCentro(prender([cx, cy], base * novo));
    setZoom(novo);
  };

  // o lugar tocado por último (o nome aparece uns segundos em cima do mapa)
  const [tocado, setTocado] = useState<Tocado | null>(null);
  useEffect(() => {
    if (!tocado) return;
    const id = window.setTimeout(() => setTocado(null), 5000);
    return () => window.clearTimeout(id);
  }, [tocado]);
  const lugares = useMemo(() => lugaresDoMapa(ro), [ro]);
  // arrastar (um dedo), pinça (dois dedos), tocar (marcar)
  const dedos = useRef(new Map<number, [number, number]>());
  const inicio = useRef<{ x: number; y: number; cx: number; cy: number; moveu: boolean; dist?: number; zoom?: number } | null>(null);
  const local = (ev: PE) => {
    const r = caixa.current!.getBoundingClientRect();
    return [ev.clientX - r.left, ev.clientY - r.top] as [number, number];
  };
  const baixou = (ev: PE<HTMLDivElement>) => {
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const p = local(ev);
    dedos.current.set(ev.pointerId, p);
    if (dedos.current.size === 2) {
      const [a, b] = [...dedos.current.values()] as [[number, number], [number, number]];
      inicio.current = { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, cx, cy, moveu: true, dist: Math.hypot(a[0] - b[0], a[1] - b[1]), zoom };
    } else inicio.current = { x: p[0], y: p[1], cx, cy, moveu: false };
  };
  const moveu = (ev: PE<HTMLDivElement>) => {
    if (!dedos.current.has(ev.pointerId) || !inicio.current) return;
    const p = local(ev);
    dedos.current.set(ev.pointerId, p);
    const i = inicio.current;
    if (dedos.current.size === 2 && i.dist) {
      const [a, b] = [...dedos.current.values()] as [[number, number], [number, number]];
      const z = Math.max(ZOOMS[0]!, Math.min(ZOOMS[ZOOMS.length - 1]!, (i.zoom ?? zoom) * (Math.hypot(a[0] - b[0], a[1] - b[1]) / i.dist)));
      setZoom(z);
      setCentro(prender([i.cx, i.cy], base * z));
      return;
    }
    const dx = p[0] - i.x;
    const dy = p[1] - i.y;
    if (!i.moveu && Math.hypot(dx, dy) > 8) i.moveu = true;
    if (i.moveu) setCentro(prender([i.cx - dx / esc, i.cy - dy / esc]));
  };
  const soltou = (ev: PE<HTMLDivElement>) => {
    const i = inicio.current;
    const eraUm = dedos.current.size === 1;
    dedos.current.delete(ev.pointerId);
    if (dedos.current.size === 0) inicio.current = null;
    // dentro da casa não se marca destino (a marca e o GPS são da cidade)
    if (!i || i.moveu || !eraUm || !camada) return;
    // um toque: marca (ou tira a marca, se tocou nela)
    const [x, y] = paraMapa(...local(ev));
    if (x < 0 || y < 0 || x >= LARGURA || y >= ALTURA) return;
    if (marca && marca.andar === camada && Math.hypot(marca.x - x, marca.y - y) * esc < 28) {
      onMarcar(null);
      setTocado(null);
      return;
    }
    // (21/12) o que foi tocado: o nome do lugar aparece, e a marca vai para a porta dele (o caminho na rua leva lá)
    const t = lugarTocado(ro, x, y, camada, Math.max(0.8, 24 / esc));
    const bairro = t ? null : BAIRROS.filter((b) => (b.andar ?? 'rua') === camada).find((b) => Math.hypot(b.x - x, b.y - y) * esc < 40);
    const m: MarcaRoma = t?.marca ?? { x: Math.round(x), y: Math.round(y), andar: camada };
    onMarcar(m);
    // RASCUNHO: o nome de um ponto qualquer
    setTocado(t ?? { nome: bairro?.nome ?? (camada === 'baixo' ? 'UM TÚNEL' : 'UM PONTO DA RUA'), linhas: [], marca: m });
  };

  // teclado: Esc ou M fecham, + e - aproximam (nunca o Enter)
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'escape' || k === 'm') onFechar();
      else if (k === '+' || k === '=') mudarZoom(1);
      else if (k === '-') mudarZoom(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const eu = sala ? (salaAqui && vista === `sala:${salaAqui}` ? paraTela(s.x, s.y - 0.3) : null) : aqui && minhaCamada === camada ? paraTela(aqui.x, aqui.y - 0.3) : null;
  const m = camada && marca && marca.andar === camada ? paraTela(marca.x, marca.y) : null;
  const tamIcone = sala ? Math.max(20, Math.min(40, esc * 1.6)) : Math.max(18, Math.min(34, esc * 3));
  const letra = Math.max(9, Math.min(15, 6 + zoom * 2.2));
  const letraComodo = Math.max(7, Math.min(14, esc * 0.42));
  const tamCabeca = Math.max(14, Math.min(30, esc * 2.4));
  const tamLugar = Math.max(12, Math.min(24, esc * 1.8));
  const bau = heroi && vista !== 'baixo' ? marcaDoBau(ro, heroi, vista) : null;
  const pessoasAqui = sala ? ro.pessoas.filter((p) => p.andar === vista && presente(p, s) && s.pessoas[p.id]) : [];

  // os botões de trocar o que se vê: os andares da casa (de cima para baixo) e depois a rua e o subsolo
  const opcoes: { v: Vista; nome: string; icone: string }[] = [
    ...andares.map((a) => ({ v: `sala:${a.id}` as Vista, nome: a.rotulo, icone: iconeDoAndar(a.nivel) })),
    { v: 'rua', nome: 'RUA', icone: 'sol' },
    { v: 'baixo', nome: 'SUBSOLO', icone: 'lanterna' },
  ];
  const ondeEstou = salaAqui ? (`sala:${salaAqui}` as Vista) : minhaCamada;

  const botao = 'flex items-center justify-center gap-1 rounded border-2 border-[#c8962a] bg-[#1a120a]/95 font-pixel text-[9px] text-[#f2c14e] active:bg-[#c8962a]/40 sm:text-[11px] lg:text-sm';
  // fica na frente de tudo (fora da tela do jogo, que rola e corta)
  return createPortal(
    <div className="fixed inset-0 z-[2000] flex flex-col bg-[#0a0d14]" role="dialog" aria-label={sala ? `Mapa de ${sala.nome}` : 'Mapa de Roma'} onPointerDown={(ev) => ev.stopPropagation()} onPointerUp={(ev) => ev.stopPropagation()} onClick={(ev) => ev.stopPropagation()}>
      <div
        ref={caixa}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden"
        // (20/12/2026, o Lucas no iPhone deitado: "a ilha fica em cima do mapa") o mapa sai de baixo da ilha da
        // câmera e dos cantos (sem ilha, o recuo é zero e nada muda)
        style={{ marginLeft: 'env(safe-area-inset-left, 0px)', marginRight: 'env(safe-area-inset-right, 0px)', marginTop: 'env(safe-area-inset-top, 0px)' }}
        onPointerDown={baixou}
        onPointerMove={moveu}
        onPointerUp={soltou}
        onPointerCancel={soltou}
        onWheel={(ev) => mudarZoom(ev.deltaY < 0 ? 1 : -1, local(ev as unknown as PE))}
      >
        <div className="absolute" style={{ ...paraTela(0, 0), width: W * esc, height: H * esc }}>
          {sala && pintarSala ? (
            <Tela key={sala.id} largura={sala.w * PX} altura={sala.h * PX} pintar={pintarSala} />
          ) : (
            <>
              {/* no subsolo, a rua aparece apagada embaixo dos túneis (para saber onde fica cada coisa) */}
              <Tela largura={LARGURA * REAL} altura={ALTURA * REAL} pintar={pintarRua} style={camada === 'baixo' ? { filter: 'brightness(0.3) saturate(0.3)' } : undefined} />
              {camada === 'baixo' && <Tela largura={LARGURA * REAL} altura={ALTURA * REAL} pintar={pintarBaixo} />}
              {rota && rota.andar === camada && <LinhaGps pontos={rota.pontos} caixa={[0, 0, LARGURA, ALTURA]} grossura={Math.max(3, Math.min(6, esc * 0.5))} />}
            </>
          )}
        </div>
        {/* dentro da casa: o nome de cada cômodo, no meio dele */}
        {nomes.map((n) => (
          <NomePreso
            key={`${n.nome}-${n.x}-${n.y}`}
            caixa={caixa}
            className="pointer-events-none absolute border border-[#c8962a]/70 bg-black/70 px-1 text-center font-pixel leading-tight text-[#ffe9b0]"
            style={{ ...paraTela(n.x, n.y), fontSize: letraComodo, maxWidth: Math.max(48, n.w * esc - 4), width: 'max-content' }}
          >
            {n.nome}
          </NomePreso>
        ))}
        {/* quem está no mesmo andar da casa */}
        {pessoasAqui.map((p, i) => {
          const at = s.pessoas[p.id]!;
          return <span key={`${p.id}-${i}`} className="pointer-events-none absolute block aspect-square rounded-full border border-black/70 bg-[#e8f4ff]" style={{ ...paraTela(at.x, at.y - 0.3), width: Math.max(6, esc * 0.45), translate: '-50% -50%' }} />;
        })}
        {/* onde mora cada um: só a cabeça, na porta (embaixo dos nomes dos bairros, da marca e de você) */}
        {camada === 'rua' &&
          MORADAS_IMPORTANTES.map((c) => (
            <span
              key={c.nome}
              role="img"
              aria-label={c.nome}
              className="pointer-events-none absolute block rounded-sm border border-[#1a1410] bg-[#f2e2b8]/90 p-px shadow-[0_0_0_1px_#c8962a]"
              style={{ ...paraTela(c.x + 0.5, c.y + 0.2), width: tamCabeca, height: tamCabeca, translate: '-50% -85%' }}
            >
              <CabecaPixel quem={c.quem} />
              {zoom >= ZOOM_DOS_NOMES && (
                <NomePreso caixa={caixa} base={['-50%', '0px']} className="absolute left-1/2 top-full mt-px whitespace-nowrap border border-[#c8962a]/60 bg-black/75 px-0.5 font-pixel leading-tight text-[#ffe9b0]" style={{ fontSize: Math.max(7, letra - 3) }}>
                  {c.nome.toUpperCase()}
                </NomePreso>
              )}
            </span>
          ))}
        {/* (16/12) SEU BAÚ (bauDoQuarto.ts): na rua, na porta da casa dele no Ludus; no térreo da casa, na escada; no quarto, em cima do baú */}
        {bau && (
          <span
            className={`pointer-events-none absolute flex items-center gap-1 ${sala && bau.x > W * 0.7 ? 'flex-row-reverse' : ''}`}
            // na rua, do lado direito da cabeça dele (que fica na porta); na casa, do lado que cabe na tela
            style={{ ...paraTela(bau.x, bau.y), translate: sala && bau.x > W * 0.7 ? '-88% -50%' : sala ? '-12% -50%' : `${tamCabeca * 0.6}px -90%` }}
            aria-label={bau.rotulo}
          >
            <span className="block drop-shadow-[0_0_2px_#000]" style={{ width: tamCabeca }}>
              <Icone nome="bau" className="w-full" />
            </span>
            <span className="whitespace-nowrap border border-[#c8962a] bg-[#2a1808]/90 px-1 font-pixel text-[#f2c14e]" style={{ fontSize: Math.max(8, letraComodo) }}>
              {bau.rotulo}
            </span>
          </span>
        )}
        {/* (21/12) os nomes dos prédios, só bem de perto (o zoom), e só os que aparecem na tela */}
        {camada === 'rua' &&
          zoom >= ZOOM_DOS_PREDIOS &&
          ro.predios.map((p) => {
            if (p.porta === undefined || p.tipo === 'casa' || p.tipo === 'fundo') return null;
            const pt = paraTela(p.x + p.w / 2, baseDe(p) - p.h / 2);
            if (pt.left < -60 || pt.top < -20 || pt.left > tam.w + 60 || pt.top > tam.h + 20) return null;
            const i = infoDoPredio(ro, p.id);
            return (
              <NomePreso key={`n-${p.id}`} caixa={caixa} className="nome-no-mapa pointer-events-none absolute whitespace-nowrap border border-[#c8962a]/50 bg-[#1a1208]/75 px-0.5 font-pixel leading-tight text-[#f4e2b4]" style={{ ...pt, fontSize: Math.max(7, letra - 3) }}>
                {p.nome.toUpperCase()}
                {i?.porao ? ' +PORÃO' : ''}
              </NomePreso>
            );
          })}
        {/* (21/12) o que tem ícone: as mesas de xadrez, as entradas do esgoto e dos porões (o nome com zoom) */}
        {camada &&
          lugares
            .filter((l) => l.andar === camada)
            .map((l) => {
              const pt = paraTela(l.x, l.y);
              if (pt.left < -40 || pt.top < -40 || pt.left > tam.w + 40 || pt.top > tam.h + 40) return null;
              return (
                <span key={l.id} className="lugar-no-mapa pointer-events-none absolute flex flex-col items-center" style={{ ...pt, translate: '-50% -50%' }} aria-label={l.nome}>
                  <span className="block rounded-sm border border-[#1a1410] bg-[#f2e2b8]/90 p-px shadow-[0_0_0_1px_#c8962a]" style={{ width: tamLugar }}>
                    <Icone nome={l.icone} className="block w-full" />
                  </span>
                  {zoom >= ZOOM_DOS_NOMES && (
                    <NomePreso caixa={caixa} base={['0px', '0px']} className="mt-px whitespace-nowrap border border-[#c8962a]/60 bg-black/75 px-0.5 font-pixel leading-tight text-[#ffe9b0]" style={{ fontSize: Math.max(7, letra - 3) }}>
                      {l.nome}
                    </NomePreso>
                  )}
                </span>
              );
            })}
        {camada &&
          BAIRROS.filter((b) => (b.andar ?? 'rua') === camada).map((b) => (
            <NomePreso
              key={b.nome}
              caixa={caixa}
              className="pointer-events-none absolute whitespace-nowrap border border-[#c8962a]/70 bg-black/70 px-1 font-pixel text-[#ffe9b0]"
              style={{ ...paraTela(b.x, b.y), fontSize: letra }}
            >
              {b.nome}
            </NomePreso>
          ))}
        {m && (
          <span className="pointer-events-none absolute block" style={{ ...m, width: tamIcone, translate: '-15% -95%' }} aria-label="Marca">
            <BandeiraMarca />
          </span>
        )}
        {/* (17/12) para onde a câmera está olhando: um cone claro saindo dele (o mapa grande fica com o norte para
            cima; é o mesmo "para cima" do minimapa, que gira) */}
        {eu && giroCamera !== undefined && (camada ? !ehSala(s.andar) : true) && (
          <span className="pointer-events-none absolute block" style={{ ...eu, width: tamIcone * 2.2, translate: '-50% -100%', transformOrigin: '50% 100%', rotate: `${anguloDaVista(giroCamera)}deg` }} aria-hidden>
            <ConeDaVista />
          </span>
        )}
        {eu && (
          <span className="pointer-events-none absolute block animate-pulse" style={{ ...eu, width: tamIcone * 0.8, translate: '-50% -50%' }} aria-label="Você">
            <VoceNoMapa />
          </span>
        )}
        {/* (21/12) o lugar tocado: o nome, o que tem nele e que a marca foi para lá */}
        {tocado && camada && (
          <div className="lugar-tocado pointer-events-none absolute left-1/2 top-2 z-[2] flex max-w-[86%] -translate-x-1/2 items-start gap-2 border-2 border-[#c8962a] bg-[#140e08]/95 px-2 py-1.5 shadow-[3px_3px_0_#000]" role="status" aria-live="polite">
            <span className="mt-0.5 block w-4 shrink-0 sm:w-5">{tocado.icone ? <Icone nome={tocado.icone} className="w-full" /> : <BandeiraMarca />}</span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-pixel text-[9px] leading-tight text-[#f2c14e] sm:text-[11px]">{tocado.nome}</span>
              {tocado.linhas.map((l) => (
                <span key={l} className="font-pixel text-[7px] leading-tight text-[#f4e2b4] sm:text-[9px]">
                  {l}
                </span>
              ))}
              {/* RASCUNHO */}
              <span className="font-pixel text-[7px] leading-tight text-[#c8b890] sm:text-[8px]">DESTINO MARCADO: SIGA AS SETAS NA RUA</span>
            </span>
          </div>
        )}
        {/* o nome do prédio e do andar, em cima à esquerda */}
        {sala && (
          <span className="pointer-events-none absolute left-2 top-2 border-2 border-[#c8962a] bg-[#140e08]/90 px-2 py-1 font-pixel text-[9px] text-[#f2c14e] sm:text-[11px]">
            {andares.length > 1 ? `${sala.nome.split(':')[0]} - ${rotuloDoAndar(sala)}` : sala.nome}
          </span>
        )}
      </div>
      {/* os botões, numa faixa embaixo (não cobrem o mapa) */}
      {/* a faixa vai até a beirada, mas os botões ficam fora da ilha e da barrinha de baixo do iPhone */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-2 border-[#c8962a] bg-[#140e08] pb-[max(0.375rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] pt-1.5 lg:pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:pl-[max(1rem,env(safe-area-inset-left))] lg:pr-[max(1rem,env(safe-area-inset-right))] lg:pt-2.5">
        <button type="button" onClick={onFechar} className={`${botao} h-10 px-3 lg:h-14 lg:px-5`}>
          <span className="block w-3.5 lg:w-5">
            <Icone nome="voltar" className="w-full" />
          </span>
          FECHAR
        </button>
        {extras?.map((x) => (
          <button key={x.nome} type="button" onClick={x.acao} className={`${botao} h-10 px-2.5 lg:h-14 lg:px-4`}>
            {x.nome}
          </button>
        ))}
        {/* o interruptor de andares: dentro da casa, cada andar dela (sótão, térreo, porão), e a rua e o subsolo; o aceso é o que se vê */}
        <div className="relative flex h-10 items-stretch overflow-hidden rounded border-2 border-[#c8962a] bg-[#0c0a10] font-pixel text-[9px] sm:text-[11px] lg:h-14 lg:text-sm" role="group" aria-label="Andar do mapa">
          {opcoes.map((o, i) => (
            <button
              key={o.v}
              type="button"
              onClick={() => verOutro(o.v)}
              aria-pressed={vista === o.v}
              aria-label={`Ver ${o.nome.toLowerCase()}`}
              className={`relative flex items-center justify-center gap-1.5 px-2 transition-colors duration-200 ${andares.length ? 'min-w-[4.5rem] lg:min-w-[7rem]' : 'w-24 lg:w-36'} ${i > 0 ? 'border-l border-[#c8962a]/50' : ''} ${vista === o.v ? 'bg-[#c8962a] text-[#1a1410]' : 'text-[#f2c14e]/70'} ${i === andares.length && andares.length ? 'border-l-2 border-l-[#c8962a]' : ''}`}
            >
              <span className="block w-3.5 lg:w-5">
                <Icone nome={o.icone} className="w-full" />
              </span>
              {o.nome}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 lg:gap-3">
          {ondeEstou && (
            <button
              type="button"
              onClick={() => {
                if (salaAqui) {
                  verOutro(`sala:${salaAqui}`);
                  setCentro([s.x, s.y]);
                  return;
                }
                if (minhaCamada) setVista(minhaCamada);
                if (aqui) setCentro(prender([aqui.x, aqui.y]));
              }}
              className={`${botao} h-10 w-10 lg:h-14 lg:w-14`}
              aria-label="Onde estou"
            >
              <span className="block w-5 lg:w-7">
                <VoceNoMapa />
              </span>
            </button>
          )}
          {marca && (
            <button type="button" onClick={() => onMarcar(null)} className={`${botao} h-10 px-2 lg:h-14 lg:px-3`} aria-label="Tirar a marca">
              <span className="block w-3.5 lg:w-5">
                <BandeiraMarca />
              </span>
              <span className="block w-3 lg:w-4">
                <Icone nome="xis" className="w-full" />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Onde fica cada lugar da história na Roma nova (para o minimapa do canto, na história). */
export const LUGAR_NA_ROMA: Record<string, { x: number; y: number }> = {
  forum: { ...em(92, 66) },
  subura: { ...em(140, 34) },
  coliseu: { ...em(176, 72) },
  ludus: { x: 291, y: 165 },
  observatorio: { ...em(104, 18) },
  aqueduto: { ...em(178, 14) },
  templo: { ...em(110, 98) },
  biblioteca: { ...em(44, 48) },
  porto: { ...em(22, 92) },
  catacumbas: { ...em(174, 128) },
};

let cidadeDoCanto: Roma | null = null;

/**
 * O MINIMAPA DO CANTO, na história (04/12/2026, o Lucas: trocar o mapa antigo pela Roma nova, que se
 * chama só "Roma"). A cidade inteira pequena, com você no lugar da cena e a marca do destino.
 */
export function MiniRoma({ ro, onde, proximo }: { ro: () => Roma; onde?: string; proximo?: string | null }) {
  const cidade = (cidadeDoCanto ??= ro());
  // (20/12/2026) a cidade inteira cabe em 100 a 150 pixels: 3 pixels por quadradinho bastam (antes 8, uma tela de
  // 2560 × 1856 só para isso)
  const pintar = useMemo(() => (c: CanvasRenderingContext2D) => pintarFotoPequena(c, cidade, 'rua', PX_MINI), [cidade]);
  const eu = onde ? LUGAR_NA_ROMA[onde] : undefined;
  const ir = proximo && proximo !== onde ? LUGAR_NA_ROMA[proximo] : undefined;
  const pos = (p: { x: number; y: number }): CSSProperties => ({ left: `${(p.x / LARGURA) * 100}%`, top: `${(p.y / ALTURA) * 100}%` });
  return (
    <span className="relative block w-full overflow-hidden" style={{ aspectRatio: `${LARGURA} / ${ALTURA}` }}>
      <Tela largura={LARGURA * PX_MINI} altura={ALTURA * PX_MINI} pintar={pintar} />
      {ir && (
        <span className="absolute block w-[11%]" style={{ ...pos(ir), translate: '-15% -95%' }}>
          <BandeiraMarca />
        </span>
      )}
      {eu && (
        <span className="absolute block w-[12%] animate-pulse" style={{ ...pos(eu), translate: '-50% -50%' }}>
          <VoceNoMapa />
        </span>
      )}
      <span className="absolute bottom-0 left-0 bg-black/70 px-1 font-pixel text-[6px] leading-[10px] text-[#f2c14e] sm:text-[8px] sm:leading-3">ROMA</span>
    </span>
  );
}

/**
 * O MAPA GRANDE NO MEIO DA HISTÓRIA (20/12/2026, o Lucas: "tava no meio da história, clicava no minimapa e eu ia
 * pro protótipo da cidade de 3D"). Tocar no minimapa do canto, numa cena, abre só o MAPA daquela Roma (você no
 * lugar da cena e a bandeira no próximo lugar), sem sair da história. Para andar pela cidade, o botão
 * ANDAR POR ROMA embaixo do mapa (ou o do menu).
 */
export function MapaDaHistoria({ ro, onde, proximo, onFechar, onAndar }: { ro: () => Roma; onde?: string; proximo?: string | null; onFechar: () => void; onAndar?: () => void }) {
  const cidade = (cidadeDoCanto ??= ro());
  const eu = onde ? LUGAR_NA_ROMA[onde] : undefined;
  const ir = proximo && proximo !== onde ? LUGAR_NA_ROMA[proximo] : undefined;
  const [s] = useState<EstadoRoma>(() => {
    const s0 = novaRoma(cidade);
    return eu ? { ...s0, x: eu.x, y: eu.y } : s0;
  });
  const [marca, setMarca] = useState<MarcaRoma | null>(() => (ir ? { x: ir.x, y: ir.y, andar: 'rua' } : null));
  return <MapaRoma ro={cidade} s={s} marca={marca} onMarcar={setMarca} onFechar={onFechar} extras={onAndar ? [{ nome: 'ANDAR POR ROMA', acao: onAndar }] : undefined} />;
}
