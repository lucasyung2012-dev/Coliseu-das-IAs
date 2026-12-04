import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { AVISO_VIGIA, CALOR_ALERTA, causa, dentro, novoJogo, passo, progresso, type Causa, type Jogo, type Variante } from '@/game/historia/minigames/manivela';
import Icone from '@/ui/pixel/Icones';
import Sprite from '@/ui/pixel/Sprite';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';
import { BrilhoPx } from './PixelTreino';

/**
 * A MANIVELA (refeito em 03/12/2026; era o "ritmo"): segure GIRAR, mas a engrenagem range. Gire só
 * enquanto a onda bate no cais (porto) ou enquanto o TUM ecoa (hipogeu). A faixa embaixo mostra o
 * que vem; o termômetro mostra quanto a engrenagem aguenta (deixe passar ondas para esfriar). Com o
 * guarda (ou o olho) perto, nem o barulho cobre. Tudo desenhado em pixel. Lógica em
 * game/historia/minigames/manivela.ts.
 */

const JANELA_VISTA = 7; // segundos que a faixa mostra à frente

/* ---------- desenhos em pixel ---------- */

const N_ENG = 41;
const cacheEng = new Map<string, string[]>();
/** A engrenagem (e a manivela por cima) rasterizada numa grade: gira em passos, sem borrar. */
function gradeEngrenagem(angEng: number, angMan: number, brasa: number): string[] {
  const ga = ((Math.round(angEng / 5) * 5) % 60 + 60) % 60;
  const ca = ((Math.round(angMan / 15) * 15) % 360 + 360) % 360;
  const qb = Math.min(3, Math.max(0, Math.round(brasa * 3)));
  const chave = `${ga}|${ca}|${qb}`;
  const pronto = cacheEng.get(chave);
  if (pronto) return pronto;
  const c = (N_ENG - 1) / 2;
  const rad = Math.PI / 180;
  const g: string[][] = [];
  for (let y = 0; y < N_ENG; y++) {
    const linha: string[] = [];
    for (let x = 0; x < N_ENG; x++) {
      const dx = x - c;
      const dy = y - c;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) / rad;
      let ch = '.';
      const rel = (((a - ga) % 30) + 30) % 30;
      if (r < 19.5 && r >= 14.5 && (rel < 8 || rel > 22)) ch = 'T';
      if (r < 15) {
        ch = r >= 12 ? 'R' : 'I';
        for (const s of [0, 60, 120]) {
          const sa = (ga + s) * rad;
          if (Math.abs(dx * Math.sin(sa) - dy * Math.cos(sa)) < 1.3) ch = 'R';
        }
        if (r < 3.6) ch = 'H';
      }
      const cr = ca * rad;
      const ao = dx * Math.cos(cr) + dy * Math.sin(cr);
      const perp = Math.abs(-dx * Math.sin(cr) + dy * Math.cos(cr));
      if (ao > -1.5 && ao < 16 && perp < 1.6) ch = 'A';
      if (ao >= 14 && ao <= 18.5 && perp < 3.1) ch = 'M';
      if (r < 2) ch = 'P';
      linha.push(ch);
    }
    g.push(linha);
  }
  // o contorno escuro: pixel cheio com vizinho vazio
  const out = g.map((l, y) =>
    l
      .map((ch, x) => (ch !== '.' && [g[y - 1]?.[x], g[y + 1]?.[x], l[x - 1], l[x + 1]].some((v) => v === undefined || v === '.') ? 'O' : ch))
      .join(''),
  );
  const fin = out.map((l) => l.replace(/I/g, String(qb)));
  cacheEng.set(chave, fin);
  return fin;
}
const PALETA_ENG = { T: '#6a6a72', R: '#7a7a84', H: '#3a3a42', A: '#8a5a2a', M: '#c8862a', P: '#c8a040', O: '#1a1a20', '0': '#5a5a64', '1': '#6a4a48', '2': '#8a3a2a', '3': '#c8401a' };

function Engrenagem({ ang, quente = 0 }: { ang: number; quente?: number }) {
  const brasa = Math.max(0, (quente - 0.4) / 0.6);
  return <Sprite grade={gradeEngrenagem(ang * 0.35, ang, brasa)} paleta={PALETA_ENG} className="h-full w-full" />;
}

const ONDA = [
  '...........WWWW.....',
  '........WWWLLLLW....',
  '......WWLLLLLLLLW...',
  '.....WLLLLDDDDLLLW..',
  '....WLLLLD....DLLW..',
  '...WLLLLD......DW...',
  '..WLLLLLD...........',
  '.WLLLLLLLD..........',
  'WLLLLLLLLLD.......WW',
  'LLLLLLLLLLLLWWWWWLLL',
];
const PALETA_ONDA = { W: '#e8f4ff', L: '#2a6a9a', D: '#1a4a72' };
function OndaDesenho() {
  return <Sprite grade={ONDA} paleta={PALETA_ONDA} className="h-full w-full" />;
}

const CHAMA = ['..R..', '.RR..', '.RYR.', 'RYYR.', 'RYYYR', '.RYR.'];
/** O termômetro da engrenagem: uma chaminha em cima e 8 blocos, do amarelo ao vermelho. */
function Calor({ calor, altura }: { calor: number; altura: number }) {
  const n = 8;
  const cheios = Math.round(calor * n);
  const larg = Math.max(14, altura * 0.13);
  return (
    <div className="flex flex-col items-center gap-[3px]" aria-label={`Calor da engrenagem ${Math.round(calor * 100)}%`}>
      <span className={`block ${calor > CALOR_ALERTA ? 'piscar' : ''}`} style={{ width: larg }}>
        <Sprite grade={CHAMA} paleta={{ R: '#ff5a2a', Y: '#ffd060' }} />
      </span>
      <div className="flex flex-col-reverse gap-[2px] border-2 border-[#3a2a1a] bg-black/70 p-[2px]" style={{ height: altura, width: larg }}>
        {Array.from({ length: n }, (_, k) => (
          <span key={k} className="block flex-1" style={{ background: k < cheios ? (k < 4 ? '#f2c14e' : k < 6 ? '#ff8a3a' : '#ff3a2a') : '#2a2420' }} />
        ))}
      </div>
    </div>
  );
}

/** A fumacinha da engrenagem quente. */
function Fumaca() {
  return (
    <span className="pointer-events-none absolute -top-[12%] left-[30%] flex gap-1 opacity-70" aria-hidden>
      {[0, 1, 2].map((k) => (
        <span key={k} className="chama-vela block h-2 w-2 bg-[#9a9aa4]" style={{ animationDelay: `${k * 0.2}s`, marginTop: k % 2 ? 6 : 0 }} />
      ))}
    </span>
  );
}

/** O rangido: três risquinhos vermelhos saindo da engrenagem. */
function Rangido() {
  return (
    <span className="pointer-events-none absolute -top-[6%] right-[2%] block w-[22%]" aria-hidden>
      <svg viewBox="0 0 10 8" shapeRendering="crispEdges" className="w-full">
        <rect x="0" y="5" width="3" height="1" fill="#ff7a5a" />
        <rect x="3" y="4" width="1" height="1" fill="#ff7a5a" />
        <rect x="3" y="2" width="2" height="1" fill="#ff9a7a" />
        <rect x="5" y="1" width="1" height="1" fill="#ff9a7a" />
        <rect x="6" y="4" width="3" height="1" fill="#ff7a5a" />
        <rect x="9" y="3" width="1" height="1" fill="#ff7a5a" />
      </svg>
    </span>
  );
}

/** O TUM: anéis quadrados de pixel saindo do fundo do túnel. */
function AneisTum({ fase }: { fase: number }) {
  return (
    <>
      {[0, 0.33, 0.66].map((d) => {
        const f = (fase + d) % 1;
        return (
          <span
            key={d}
            className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 border-4 border-[#ff7a4a]"
            style={{ width: `${20 + f * 70}%`, height: `${16 + f * 56}%`, opacity: 1 - f }}
            aria-hidden
          />
        );
      })}
    </>
  );
}

/** A luz da lanterna chegando: faixas retas, cada vez mais fracas. */
function LuzLanterna({ forca, de }: { forca: number; de: number }) {
  return (
    <>
      {[0, 1, 2].map((k) => (
        <div key={k} className="pointer-events-none absolute" style={{ left: `${de - 6 - k * 7}%`, right: 0, bottom: `${36 - k * 2}%`, height: `${22 + k * 8}%`, background: `rgba(255,214,110,${(0.09 + forca * 0.1) * (1 - k * 0.25)})` }} aria-hidden />
      ))}
    </>
  );
}

/** Mede um elemento (para desenhar o cenário em pixel do tamanho certo). */
function useTamanho<T extends HTMLElement>(dep?: unknown) {
  const ref = useRef<T>(null);
  const [tam, setTam] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTam({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dep]);
  return [ref, tam] as const;
}

/** Uma lua de pixel (linhas de um círculo). */
function luaPx(cx: number, cy: number, r: number) {
  const out: { x: number; y: number; w: number }[] = [];
  for (let y = -r; y <= r; y++) {
    const m = Math.floor(Math.sqrt(r * r - y * y));
    out.push({ x: cx - m, y: cy + y, w: m * 2 + 1 });
  }
  return out;
}

/**
 * O porto À NOITE (21h): céu com estrelas e lua, Roma escura no horizonte, as duas torres da boca do
 * porto com os braseiros e a CORRENTE do porto entre elas. A corrente afunda na água conforme o guincho
 * gira (`prog`), e na vitória (`afunda`) some de vez, com respingos.
 */
export function PortoNoite({ prog, afunda, t }: { prog: number; afunda: number; t: number }) {
  const [ref, tam] = useTamanho<HTMLDivElement>();
  const u = Math.max(2, Math.round(tam.h / 150));
  const W = Math.ceil(tam.w / u);
  const H = Math.ceil(tam.h / u);
  const hz = Math.round(H * 0.5); // o horizonte
  const cais = Math.round(H * 0.59); // onde começa o cais (na frente)
  const ceu = ['#060918', '#0a0e24', '#0e1430', '#121a3c', '#18224a'];
  const estrelas = Array.from({ length: Math.round(W / 5) }, (_, k) => ({ x: (k * 53 + 17) % W, y: (k * 29 + 7) % Math.round(hz * 0.85), b: k % 7 === 0 }));
  const lua = luaPx(Math.round(W * 0.16), Math.round(H * 0.13), Math.max(5, Math.round(H * 0.055)));
  const torres = [Math.round(W * 0.4), Math.round(W * 0.9)];
  const tw = Math.max(6, Math.round(W * 0.045));
  const topoT = Math.round(H * 0.12);
  // a corrente: das torres, pendurada, descendo com o progresso
  const a = H * (0.2 + prog * 0.26 + afunda * 0.3);
  const sag = H * 0.12;
  const x0 = torres[0]! + tw;
  const x1 = torres[1]!;
  const elos: { x: number; y: number; k: number }[] = [];
  const cruza: number[] = [];
  let antes = a;
  for (let x = x0, k = 0; x < x1; x += 3, k++) {
    const f = (x - x0) / (x1 - x0);
    const y = Math.round(a + sag * 4 * f * (1 - f));
    if (y < hz - 1) elos.push({ x, y, k });
    if ((antes < hz) !== (y < hz)) cruza.push(x);
    antes = y;
  }
  const fogo = Math.floor(t * 6) % 2;
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-[1]" aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className="absolute inset-0 h-full w-full">
        {ceu.map((c, k) => (
          <rect key={c} x={0} y={Math.round((hz * k) / ceu.length)} width={W} height={Math.ceil(hz / ceu.length) + 1} fill={c} />
        ))}
        {estrelas.map((e, k) => (
          <rect key={k} x={e.x} y={e.y} width={1} height={1} fill={e.b ? '#fff6d0' : '#8a94c8'} opacity={e.b && Math.floor(t * 2 + k) % 3 === 0 ? 0.4 : 1} />
        ))}
        {lua.map((l) => (
          <rect key={l.y} x={l.x} y={l.y} width={l.w} height={1} fill="#efe6c0" />
        ))}
        <rect x={lua[0]!.x - 1} y={lua[Math.floor(lua.length / 3)]!.y} width={2} height={2} fill="#cfc59c" />
        <rect x={Math.round(W * 0.16) + 1} y={Math.round(H * 0.13) + 1} width={2} height={1} fill="#cfc59c" />
        {/* Roma dormindo no horizonte (telhados escuros, umas janelas acesas) */}
        {Array.from({ length: Math.ceil(W / 9) }, (_, k) => {
          const alt = 3 + ((k * 7) % 5);
          return <rect key={k} x={k * 9} y={hz - alt} width={9} height={alt} fill="#0a0d22" />;
        })}
        {Array.from({ length: Math.ceil(W / 23) }, (_, k) => (
          <rect key={k} x={k * 23 + 4} y={hz - 2} width={1} height={1} fill="#d8a040" />
        ))}
        {/* o mar ao longe, com o reflexo da lua */}
        <rect x={0} y={hz} width={W} height={cais - hz + 2} fill="#0a1a34" />
        {Array.from({ length: 6 }, (_, k) => (
          <rect key={k} x={((k * 41 + Math.floor(t * 3)) % W) | 0} y={hz + 2 + ((k * 3) % Math.max(1, cais - hz - 3))} width={5} height={1} fill="#1e3a66" />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={Math.round(W * 0.16) - 2 + ((k + Math.floor(t * 2)) % 3)} y={hz + 1 + k * 2} width={5 - k} height={1} fill="#8a8a70" />
        ))}
        {/* o cais de madeira, na frente (à noite) */}
        <rect x={0} y={cais} width={W} height={H - cais} fill="#2e2014" />
        {Array.from({ length: Math.ceil((H - cais) / 6) }, (_, k) => (
          <rect key={k} x={0} y={cais + 3 + k * 6} width={W} height={1} fill="#20160c" />
        ))}
        {Array.from({ length: Math.ceil(W / 31) }, (_, k) => (
          <rect key={k} x={k * 31 + ((k * 13) % 11)} y={cais} width={1} height={H - cais} fill="#24180e" />
        ))}
        <rect x={0} y={cais} width={W} height={1} fill="#4a3420" />
        {/* as torres da boca do porto */}
        {torres.map((x) => (
          <g key={x}>
            <rect x={x} y={topoT} width={tw} height={hz - topoT} fill="#1c1a2a" />
            <rect x={x} y={topoT} width={1} height={hz - topoT} fill="#2c2a40" />
            {Array.from({ length: Math.floor((hz - topoT) / 5) }, (_, k) => (
              <rect key={k} x={x} y={topoT + k * 5 + 4} width={tw} height={1} fill="#121020" />
            ))}
            <rect x={x - 1} y={topoT - 2} width={tw + 2} height={2} fill="#2a2638" />
            {/* o braseiro: uma chama que pisca em dois quadros */}
            <rect x={x + Math.floor(tw / 2) - 2} y={topoT - 5 - fogo} width={4} height={3 + fogo} fill="#ff7a2a" />
            <rect x={x + Math.floor(tw / 2) - 1} y={topoT - 4} width={2} height={2} fill="#ffd060" />
            <rect x={x - 3} y={topoT - 8} width={tw + 6} height={8} fill="#ff9a3a" opacity={0.08} />
            <rect x={x - 1} y={topoT - 6} width={tw + 2} height={5} fill="#ff9a3a" opacity={0.12} />
            {/* a roldana da corrente */}
            {a < hz - 2 && <rect x={x === torres[0] ? x + tw - 1 : x - 1} y={Math.round(a) - 1} width={2} height={3} fill="#5a5a68" />}
          </g>
        ))}
        {/* a corrente do porto */}
        {elos.map((e) => (
          <rect key={e.x} x={e.x} y={e.y - (e.k % 2)} width={e.k % 2 ? 2 : 3} height={e.k % 2 ? 2 : 1} fill={e.k % 2 ? '#3a3a48' : '#7a7a8a'} />
        ))}
        {/* onde ela entra na água: respingos */}
        {cruza.map((x) => (
          <g key={x}>
            <rect x={x - 2} y={hz - 1 - (Math.floor(t * 5) % 2)} width={1} height={1} fill="#cfe6ff" />
            <rect x={x + 2} y={hz - 1 - ((Math.floor(t * 5) + 1) % 2)} width={1} height={1} fill="#cfe6ff" />
            <rect x={x - 3} y={hz} width={7} height={1} fill="#3a6a9a" />
          </g>
        ))}
        {afunda > 0 && afunda < 1 && (
          <g>
            <rect x={Math.round((x0 + x1) / 2 - 10 - afunda * 14)} y={hz + 1} width={Math.round(20 + afunda * 28)} height={1} fill="#6a9aca" opacity={1 - afunda} />
            <rect x={Math.round((x0 + x1) / 2 - 4 - afunda * 6)} y={hz - 3 - Math.round(afunda * 3)} width={2} height={2} fill="#e8f4ff" opacity={1 - afunda} />
            <rect x={Math.round((x0 + x1) / 2 + 4 + afunda * 6)} y={hz - 2 - Math.round(afunda * 4)} width={2} height={2} fill="#e8f4ff" opacity={1 - afunda} />
          </g>
        )}
      </svg>
    </div>
  );
}

/** TENTAR DE NOVO: com o foco, mas ignora o clique dos primeiros 400 ms e o soltar da tecla que já
 *  estava presa quando perdeu (o espaço segurado, ao soltar, "clicaria" o botão com foco). */
function BotaoDeNovo({ onClick }: { onClick: () => void }) {
  const t0 = useRef(performance.now());
  const presa = useRef(false);
  return (
    <button
      type="button"
      autoFocus
      onKeyDown={(ev) => (presa.current = ev.repeat)}
      onClick={(ev) => {
        if (performance.now() - t0.current < 400) return;
        if (ev.detail === 0 && presa.current) return;
        onClick();
      }}
      className="pixel-box pixel-hover px-5 py-3 font-pixel text-[11px] text-accent sm:text-[13px]"
    >
      TENTAR DE NOVO
    </button>
  );
}

/** As dicas da tela de derrota: um desenhinho do que deu errado (cresce com a tela). */
function DicaPerdeu({ c, variante, alto }: { c: Causa; variante: Variante; alto: number }) {
  const ic = alto * 0.42;
  if (c === 'estalo')
    return (
      <div className="flex items-end" style={{ gap: alto * 0.08 }}>
        <Calor calor={1} altura={alto * 0.8} />
        <span className="relative block" style={{ width: alto * 0.8 }}>
          <Engrenagem ang={0} quente={1} />
          <span className="absolute left-1/2 top-1/2 block w-[45%] -translate-x-1/2 -translate-y-1/2">
            <Icone nome="explosao" className="w-full" />
          </span>
        </span>
      </div>
    );
  if (c === 'vigia')
    return (
      <div className="flex items-center" style={{ gap: alto * 0.08 }}>
        <span className="block" style={{ width: ic }}>
          <Icone nome={variante === 'tum' ? 'olho' : 'lanterna'} className="w-full" />
        </span>
        <span className="block" style={{ width: ic * 0.8 }}>
          <Icone nome="proibido" className="w-full" />
        </span>
        <span className="block" style={{ width: ic }}>
          <Icone nome="engrenagem" className="w-full" />
        </span>
      </div>
    );
  // rangeu fora do barulho: a faixa com o bloco e o ponto certo de soltar (antes do fim)
  return (
    <div className="relative border-2 border-[#3a2a1a] bg-black/60" style={{ height: alto * 0.4, width: alto * 2 }} aria-hidden>
      <div className={`absolute inset-y-[18%] left-[20%] w-[55%] ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} />
      <span className="absolute left-[22%] top-1/2 block h-[50%] -translate-y-1/2">
        <Icone nome={variante === 'tum' ? 'tambor' : 'respingo'} className="h-full w-auto" />
      </span>
      <div className="absolute inset-y-0 left-[62%] w-[3%] bg-[#7aff8a]" />
      <div className="absolute inset-y-0 left-[80%] w-[3%] bg-[#ff5a4a]" />
    </div>
  );
}

const TITULO_PERDEU: Record<Causa, { onda: string; tum: string; dica: string }> = {
  estalo: { onda: 'A ENGRENAGEM TRAVOU!', tum: 'A ENGRENAGEM TRAVOU!', dica: 'A chama piscou? Solte e deixe esfriar.' },
  vigia: { onda: 'O GUARDA OUVIU!', tum: 'O OLHO VIU!', dica: 'Faixa vermelha: pare de girar.' },
  rangido: { onda: 'RANGEU FORA DA ONDA!', tum: 'RANGEU FORA DO TUM!', dica: 'Solte um pouco antes do fim da onda.' },
};

export function Manivela({
  lugar,
  heroi,
  antes,
  depois,
  objetivo,
  quantos,
  onFim,
}: {
  lugar: Lugar;
  heroi: Falante;
  antes?: Fala[];
  depois: Fala[];
  objetivo: string;
  quantos: number;
  onFim: () => void;
}) {
  const variante: Variante = lugar === 'hipogeu' ? 'tum' : 'onda';
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(variante, quantos));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const girar = useRef(false);
  const [segurando, setSegurando] = useState(false);
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const segurar = (v: boolean) => {
    girar.current = v;
    setSegurando(v);
  };

  useEffect(() => {
    const teclas = [' ', 'arrowup', 'arrowright', 'w', 'd', 'g'];
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (!teclas.includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      if (ev.repeat) return;
      desbloquear();
      if (!girar.current) segurar(true);
    };
    const cima = (ev: KeyboardEvent) => {
      if (teclas.includes(ev.key.toLowerCase())) segurar(false);
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
    };
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, girar.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'cobre') tocar(variante === 'tum' ? 'tambor' : 'onda');
        if (av.tipo === 'rangeu') tocar('falha');
        if (av.tipo === 'vigia') tocar('pergunta');
        if (av.tipo === 'clique') tocar('martelo');
        if (av.tipo === 'vigiaVem') tocar('passos');
        if (av.tipo === 'estalo') tocar('quebra');
        if (av.tipo === 'falsa') tocar('remo');
      }
      setJogo(novo);
      if (novo.fim === 'feito') {
        tocar('fanfarra');
        segurar(false);
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'pego') {
        tocar('derrota');
        segurar(false);
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  // o momento da vitória: a corrente afunda de vez na água (1,2 s), um instante de festa, e as falas
  const [afunda, setAfunda] = useState(0);
  useEffect(() => {
    if (etapa !== 'venceu' || pausado) return;
    let id = 0;
    const t0 = performance.now() - afunda * 1200;
    const quadro = (agora: number) => {
      const f = (agora - t0) / 1200;
      setAfunda(Math.min(1, f));
      if (f >= 1.6) {
        setEtapa('fim');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const p = jogo.padrao;
  const coberto = dentro(p.cobre, jogo.t);
  const vigia = dentro(p.vigia, jogo.t);
  // o vigia dá sinal antes: AVISO_VIGIA segundos de passos e luz chegando (0 = longe, 1 = chegou)
  const proxVigia = p.vigia.find((j) => j.fim > jogo.t);
  const vem = vigia ? 1 : proxVigia && proxVigia.ini - jogo.t <= AVISO_VIGIA ? 1 - (proxVigia.ini - jogo.t) / AVISO_VIGIA : 0;
  const ultimoVigia = [...p.vigia].reverse().find((j) => j.fim <= jogo.t);
  const indo = !vigia && ultimoVigia && jogo.t - ultimoVigia.fim < 1.6 ? (jogo.t - ultimoVigia.fim) / 1.6 : null;
  const rangeu = jogo.avisos.find((a) => a.tipo === 'rangeu' && jogo.t - a.t < 0.4);
  const estalo = jogo.avisos.find((a) => a.tipo === 'estalo' && jogo.t - a.t < 0.9);
  const prog = progresso(jogo);
  const proxCobre = p.cobre.find((j) => j.fim > jogo.t);
  // a onda chegando ao cais: 0 = longe, 1 = batendo
  const chegando = proxCobre ? (jogo.t >= proxCobre.ini ? 1 : Math.max(0, 1 - (proxCobre.ini - jogo.t) / 2.2)) : 0;
  // a onda falsa: cresce igual, mas quebra antes do cais
  const falsa = p.falsas.find((f) => jogo.t > f - 1.6 && jogo.t < f + 0.5);
  const fFalsa = falsa !== undefined ? Math.min(1, (jogo.t - (falsa - 1.6)) / 1.6) : 0;
  const visiveis = (js: { ini: number; fim: number }[]) => js.filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA);
  const naFaixa = (j: { ini: number; fim: number }) => {
    const l = 10 + ((j.ini - jogo.t) / JANELA_VISTA) * 90;
    const r = 10 + ((j.fim - jogo.t) / JANELA_VISTA) * 90;
    return { left: `${l}%`, width: `${r - l}%` };
  };
  // o ícone de cada bloco fica sempre à vista (não some na beirada da esquerda)
  const rotuloNaFaixa = (j: { ini: number; fim: number }) => {
    const l = 10 + ((j.ini - jogo.t) / JANELA_VISTA) * 90;
    const r = 10 + ((j.fim - jogo.t) / JANELA_VISTA) * 90;
    return { left: `${Math.min(Math.max(l, 0.5), r - 3)}%` };
  };
  const tremerVigia = vem > 0.6 && !vigia;
  const cobreAtual = p.cobre.find((j) => jogo.t >= j.ini && jogo.t < j.fim);
  const faseTum = cobreAtual ? ((jogo.t - cobreAtual.ini) * 1.6) % 1 : 0;

  // o tamanho da cena (a engrenagem e o herói lado a lado, sem se cobrir)
  const palcoRef = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);
  const chao = variante === 'onda' ? 0.41 : 0.22; // onde ficam os pés (fração da altura, de baixo)
  const engPx = Math.min(tela.h * (variante === 'onda' ? 0.4 : 0.48), tela.w * 0.28);
  const heroiPx = engPx * 0.55;
  const calorW = Math.max(14, engPx * 0.8 * 0.13);
  const fimGrupo = tela.w * 0.03 + calorW + engPx + heroiPx + engPx * 0.12; // px
  const guincho = Math.min(62, ((fimGrupo + 10) / tela.w) * 100); // % do guincho (o braço e a corrente)
  const paradaGuarda = Math.max(guincho + 9, 78); // longe da corrente do porto (que afunda no meio)
  const c = causa(jogo);

  return (
    <div className="flex flex-col gap-2">
      {etapa === 'jogo' && (
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">
          {variante === 'tum' ? 'A COMPORTA' : 'O GUINCHO'} - {Math.round(prog * 100)}%
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Barulho ${Math.round(jogo.barulho * 100)}%`}>
          <Icone nome="som" className="inline-block w-3.5 align-middle lg:w-5" />
          <span className="flex h-2.5 w-20 gap-[2px] border border-[#3a2a1a] bg-black/60 p-[1px] sm:w-28 lg:h-3.5 lg:w-40">
            {Array.from({ length: 10 }, (_, k) => (
              <span key={k} className="block flex-1" style={{ background: k < Math.round(jogo.barulho * 10) ? (k >= 7 ? '#ff5a4a' : '#f2c14e') : 'transparent' }} />
            ))}
          </span>
        </span>
      </div>
      )}
      <Palco lugar={lugar} className={(rangeu && jogo.barulho > 0.7) || estalo ? 'tremer' : ''}>
        {variante === 'onda' && <PortoNoite prog={etapa === 'antes' ? 0 : etapa === 'fim' ? 1 : prog} afunda={etapa === 'fim' ? 1 : afunda} t={jogo.t + afunda * 3} />}
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div ref={palcoRef} aria-label={objetivo} className={`absolute inset-0 z-[5] overflow-hidden ${variante === 'tum' ? 'bg-[#0a0806]/75' : ''}`}>
            {variante === 'onda' ? (
              <>
                {/* a água e o cais (todos de pé no cais) */}
                <div className="absolute inset-x-0 bottom-0 h-[36%] bg-[#0a1e36]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 40px, #1e4a6e 40px 64px)', backgroundSize: '100% 6px', backgroundRepeat: 'repeat-x', backgroundPosition: `${-(jogo.t * 18) % 64}px 30%` }} />
                <div className="absolute inset-x-0 bottom-[36%] h-[5%] border-b-4 border-[#24160a] bg-[#4a3420]" style={{ backgroundImage: 'linear-gradient(90deg, #4a2a10 3px, transparent 3px)', backgroundSize: '28px 100%' }} />
                {[8, 24, 40, 70, 88].map((x) => (
                  <div key={x} className="absolute bottom-[17%] h-[19%] w-[1.6%] bg-[#3a2410]" style={{ left: `${x}%` }} />
                ))}
                {/* o guincho: poste, braço e a corrente descendo na água */}
                <div className="absolute bottom-[41%] top-[24%] w-[1.6%] bg-[#4a2a10]" style={{ left: `${guincho - 3}%` }} />
                <div className="absolute top-[24%] h-[3%] w-[7%] bg-[#4a2a10]" style={{ left: `${guincho - 3}%` }} />
                <div
                  className="absolute bottom-[17%] top-[27%] w-[1.4%]"
                  style={{ left: `${guincho + 2.6}%`, backgroundImage: 'repeating-linear-gradient(#9a9aa4 0 8px, #3a3a42 8px 10px, transparent 10px 14px)', backgroundPositionY: `${(jogo.ang * 0.4) % 14}px` }}
                />
                {/* a onda vindo bater no cais */}
                <div className="absolute bottom-[17%] h-[18%] w-[24%]" style={{ left: `${100 - chegando * (96 - guincho)}%`, opacity: proxCobre ? 0.4 + chegando * 0.6 : 0 }}>
                  <OndaDesenho />
                </div>
                {/* a onda falsa: cresce, mas desmancha antes do cais */}
                {falsa !== undefined && (
                  <div
                    className="absolute bottom-[17%] h-[12%] w-[16%]"
                    style={{ left: `${100 - fFalsa * 18}%`, opacity: jogo.t < falsa ? 0.35 + fFalsa * 0.5 : Math.max(0, 0.85 - (jogo.t - falsa) * 2), transform: `scaleY(${jogo.t < falsa ? 1 : Math.max(0.2, 1 - (jogo.t - falsa) * 1.6)})`, transformOrigin: 'bottom' }}
                  >
                    <OndaDesenho />
                  </div>
                )}
                {/* o estouro da onda no cais (o barulho que cobre) */}
                {coberto && (
                  <span className="respirar absolute bottom-[34%] block w-[12%]" style={{ left: `${guincho - 2}%` }} aria-hidden>
                    <Icone nome="respingo" className="w-full" />
                  </span>
                )}
                {vem > 0 && etapa !== 'venceu' && <LuzLanterna forca={vem} de={indo !== null ? 100 : paradaGuarda + (1 - vem) * 36} />}
                {/* o guarda: vem andando pelo cais (dá para ver chegando), para, e vai embora */}
                {(vem > 0 || indo !== null) && etapa !== 'venceu' && (
                  <div className="absolute bottom-[41%] w-[10%]" style={{ left: `${indo !== null ? paradaGuarda + indo * 36 : paradaGuarda + (1 - vem) * 36}%` }}>
                    <div className={vigia ? 'respirar' : 'andar'}>
                      <Retrato quem="guarda" espelhar={indo === null} />
                    </div>
                    <span className="absolute left-[-18%] top-[34%] block w-[36%]">
                      <Icone nome="lanterna" className="w-full" />
                    </span>
                    {vigia && (
                      <span className="absolute -top-[30%] left-1/2 block w-[44%] -translate-x-1/2">
                        <Icone nome="olho" className="w-full" />
                      </span>
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                {/* o chão de pedra */}
                <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#2a2018]" style={{ backgroundImage: 'linear-gradient(90deg, #1a120c 3px, transparent 3px), linear-gradient(#1a120c 3px, transparent 3px)', backgroundSize: '48px 100%, 100% 24px' }} />
                {/* a comporta subindo */}
                <div className={`absolute bottom-[22%] left-[60%] top-[12%] w-[34%] overflow-hidden border-4 border-[#2a2018] bg-[#04060a] ${tremerVigia ? 'tremer' : ''}`}>
                  {coberto && <AneisTum fase={faseTum} />}
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#5a4a3a]"
                    style={{ height: `${(1 - prog) * 100}%`, backgroundImage: 'repeating-linear-gradient(90deg, #4a3a2a 0 3px, transparent 3px 22px), repeating-linear-gradient(#3a2a1a 0 3px, transparent 3px 30px)' }}
                  />
                  {/* o olho lá dentro: vai aparecendo antes de abrir */}
                  <div className="absolute left-1/2 top-[14%] z-[2] w-[40%] -translate-x-1/2" style={{ opacity: vigia ? 1 : vem * 0.55 }}>
                    <Icone nome="olho" className="w-full" />
                  </div>
                </div>
                {/* o eco falso: um anelzinho fraco que não cobre nada */}
                {falsa !== undefined && Math.abs(jogo.t - falsa) < 0.45 && (
                  <span className="absolute left-[77%] top-[50%] block h-[12%] w-[10%] -translate-x-1/2 -translate-y-1/2 border-2 border-[#8a6a5a]" style={{ opacity: 1 - Math.abs(jogo.t - falsa) * 2 }} aria-hidden />
                )}
                {coberto && <div className="pointer-events-none absolute inset-0 bg-[#ff7a4a]/10" aria-hidden />}
              </>
            )}
            {/* (rodada 10) a corrente de transmissão: sai do eixo da engrenagem, passa atrás do herói e
                enrola no tambor do guincho (gira junto com a manivela) */}
            {variante === 'onda' && (() => {
              const cx = tela.w * 0.03 + calorW + engPx * 0.06 + engPx / 2;
              const cy = chao * tela.h + engPx / 2;
              const posteX = ((guincho - 3) / 100) * tela.w;
              const alt = Math.max(6, Math.round(engPx * 0.07));
              const desloc = `${Math.round(jogo.ang * 0.5) % 12}px`;
              return (
                <>
                  <div className="absolute" style={{ left: cx, width: Math.max(0, posteX - cx), bottom: cy - alt / 2, height: alt, borderTop: '2px solid #1a1a22', borderBottom: '2px solid #1a1a22', backgroundImage: 'repeating-linear-gradient(90deg, #9a9aa4 0 8px, #3a3a42 8px 12px)', backgroundPositionX: desloc }} aria-hidden />
                  {/* o tambor no poste, com a corrente enrolada */}
                  <div className="absolute border-2 border-[#1a1008] bg-[#5a3a1a]" style={{ left: posteX - alt * 0.9, width: tela.w * 0.016 + alt * 1.8, bottom: cy - alt * 1.6, height: alt * 3.2, backgroundImage: 'repeating-linear-gradient(#7a7a84 0 3px, #3a3a42 3px 6px)', backgroundPositionY: desloc }} aria-hidden />
                </>
              );
            })()}
            {/* a engrenagem, o termômetro dela, e o herói AO LADO (sem cobrir) */}
            <div className="absolute flex items-end" style={{ left: '3%', bottom: `${chao * 100}%`, gap: engPx * 0.06 }}>
              <Calor calor={jogo.calor} altura={engPx * 0.8} />
              <div className={`relative ${estalo ? 'tremer-forte' : ''}`} style={{ width: engPx, height: engPx }}>
                <Engrenagem ang={jogo.ang} quente={jogo.calor} />
                {rangeu && !estalo && <Rangido />}
                {estalo && (
                  <span className="absolute left-1/2 top-1/2 block w-[40%] -translate-x-1/2 -translate-y-1/2" aria-hidden>
                    <Icone nome="explosao" className="w-full" />
                  </span>
                )}
                {jogo.calor > 0.7 && <Fumaca />}
              </div>
              <div style={{ width: heroiPx }}>
                <div className={jogo.vel > 5 ? 'andar' : 'respirar'}>
                  <Retrato quem={heroi} espelhar />
                </div>
              </div>
            </div>
            {/* a faixa do que vem (no toque, para antes do botão GIRAR) */}
            <div className="absolute bottom-[3%] left-[3%] h-[13%] overflow-hidden border-2 border-[#3a2a1a] bg-black/75" style={{ right: toque ? 'calc(9.5rem + 1.2rem)' : '3%' }}>
              {visiveis(p.vigia).map((j) => (
                <div key={`v${j.ini}`} className="absolute inset-y-0 bg-[#8a1c24]/80" style={naFaixa(j)} />
              ))}
              {visiveis(p.cobre).map((j) => (
                <div key={`c${j.ini}`} className={`absolute inset-y-[18%] ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} style={naFaixa(j)} />
              ))}
              {/* os ícones de cada bloco (sempre inteiros à vista) */}
              {visiveis(p.vigia).map((j) => (
                <span key={`vi${j.ini}`} className="absolute top-0 block h-[34%] max-h-[1.4rem] opacity-90" style={rotuloNaFaixa(j)}>
                  <Icone nome={variante === 'tum' ? 'olho' : 'lanterna'} className="h-full w-auto" />
                </span>
              ))}
              {visiveis(p.cobre).map((j) => (
                <span key={`ci${j.ini}`} className="absolute top-1/2 block h-[48%] max-h-[2rem] -translate-y-1/2" style={rotuloNaFaixa(j)}>
                  <Icone nome={variante === 'tum' ? 'tambor' : 'respingo'} className="h-full w-auto" />
                </span>
              ))}
              {/* o agora */}
              <div className="absolute inset-y-0 left-[10%] w-1 bg-[#ffe08a]" />
              <span className="absolute left-[10%] top-0 block h-1.5 w-3 -translate-x-1/2 bg-[#ffe08a]" aria-hidden />
            </div>
            {etapa === 'venceu' && (
              <div className="pointer-events-none absolute inset-x-0 top-[8%] z-[40] flex flex-col items-center gap-2" aria-live="polite">
                {[
                  [14, 10, 0],
                  [84, 6, 1],
                  [30, 50, 2],
                  [70, 46, 3],
                ].map(([x, y, k]) => (
                  <span key={k} className="surgir absolute block w-[3.5%] min-w-4" style={{ left: `${x}%`, top: `${y! * 2}%`, animationDelay: `${k! * 120}ms` }}>
                    <BrilhoPx cor={k! % 2 ? '#ffffff' : '#7aff8a'} className="pulos-vitoria w-full" />
                  </span>
                ))}
                <p className="surgir rounded bg-black/75 px-4 py-2 font-pixel text-base text-[#7aff8a] sm:text-2xl" style={{ textShadow: '3px 3px 0 #000' }}>
                  {variante === 'tum' ? 'COMPORTA ABERTA!' : 'CORRENTE NO FUNDO!'}
                </p>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-[3cqh] bg-[#0a0806] p-3 text-center" style={{ containerType: 'size' }}>
                <p className="font-pixel text-sm text-[#ff7a6a] sm:text-xl">{TITULO_PERDEU[c][variante]}</p>
                <DicaPerdeu c={c} variante={variante} alto={Math.max(70, tela.h * 0.4)} />
                <p className="max-w-md font-pixel text-[9px] leading-relaxed text-white/85 sm:text-[13px]">{TITULO_PERDEU[c].dica}</p>
                <BotaoDeNovo
                  onClick={() => {
                    setJogo(novoJogo(variante, quantos));
                    segurar(false);
                    setEtapa('jogo');
                  }}
                />
              </div>
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Girar a manivela (segure)"
            className={`controle-toque flex min-w-[9.5rem] select-none items-center justify-center gap-2 rounded-lg border-2 px-4 font-pixel text-[11px] ${segurando ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#c8962a] bg-black/55 text-[#f4e2b4]'}`}
            style={{ touchAction: 'none', minHeight: '3.8rem' }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.currentTarget.setPointerCapture?.(ev.pointerId);
              desbloquear();
              segurar(true);
            }}
            onPointerUp={() => segurar(false)}
            onPointerCancel={() => segurar(false)}
            onLostPointerCapture={() => segurar(false)}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            <Icone nome="engrenagem" className="w-5" />
            GIRAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta dir.) para girar</p>}
    </div>
  );
}
