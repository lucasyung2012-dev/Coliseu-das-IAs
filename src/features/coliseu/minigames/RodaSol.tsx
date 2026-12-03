import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { CHAO, PAREDES, RODA, luz, type Caixa, novoJogo, passo, pontas, posSol, solCoberto, type Entrada, type Jogo, type Ponto } from '@/game/historia/minigames/rodasol';
import Icone from '@/ui/pixel/Icones';
import { LUMEN, PALETA_LUMEN } from '@/ui/pixel/historia5';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, SpriteG, VitoriaTreino, paletaDe } from './PixelTreino';

/**
 * A RODA DE SOL (novo em 03/12/2026). O sol anda pelo céu e o Helios mira dois espelhos ao vivo (o
 * grande do chão e o do alto do pilar) para manter a luz nos baldes da roda; a roda gira e a comporta
 * sobe. Arraste para girar o espelho (o mais perto de onde o dedo encostou). Lógica em
 * game/historia/minigames/rodasol.ts.
 *
 * Um <svg> só, em pixel, com o mundo de 320 x 180 inteiro à vista (o que sobra nas bordas é mais céu e
 * mais chão).
 */
const GRADE_HELIOS = gradeGladiador('gemini');
const PAL_HELIOS = paletaDe('gemini');
const SOL = ['...YYYY...', '..YYYYYY..', '.YYWWWWYY.', 'YYWWWWWWYY', 'YYWWWWWWYY', 'YYWWWWWWYY', 'YYWWWWWWYY', '.YYWWWWYY.', '..YYYYYY..', '...YYYY...'];
const NUVEM = ['.....CCCC.......', '...CCCCCCCC.CC..', '.CCCCCCCCCCCCCC.', 'CCCCCCCCCCCCCCCC', 'DDDDDDDDDDDDDDDD', '.DDDDDDDDDDDDDD.'];
const GRAU = Math.PI / 180;
const [ARCO, COLUNA, PILAR, PEDRAS, LAJE] = PAREDES as [Caixa, Caixa, Caixa, Caixa, Caixa];
void PEDRAS;
/** Mistura duas cores (#rrggbb) em pixel: para as faixas do céu. */
function misturar(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const c = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0')}`;
}
/** Arrastar devagar gira fino (0,2 grau por px); arrastar rápido gira mais (até 4 vezes). */
const POR_PX = 0.2 * GRAU;

/** Uma linha de luz em pixel: quadradinhos em degrau ao longo do caminho (com um brilho largo por trás). */
function LinhaLuz({ de, ate, cor = '#fff2a0', brilho = '#ffd04a', forte = 1 }: { de: Ponto; ate: Ponto; cor?: string; brilho?: string; forte?: number }) {
  const dx = ate.x - de.x;
  const dy = ate.y - de.y;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
  const pts = Array.from({ length: n + 1 }, (_, k) => [Math.round(de.x + (dx * k) / n), Math.round(de.y + (dy * k) / n)] as const);
  return (
    <g>
      {pts.map(([x, y], k) => (
        <rect key={`b${k}`} x={x - 2} y={y - 2} width={4} height={4} fill={brilho} opacity={0.22 * forte} />
      ))}
      {pts.map(([x, y], k) => (
        <rect key={k} x={x - 1} y={y - 1} width={2} height={2} fill={cor} opacity={forte} />
      ))}
    </g>
  );
}

/** Um espelho em pixel: a moldura de bronze, a face clara (do lado da normal) e o suporte. */
function EspelhoPx({ e, ativo, aceso, base }: { e: Jogo['espelhos'][number]; ativo: boolean; aceso: boolean; base: 'chao' | 'pilar' }) {
  const [a, b] = pontas(e);
  const n = { x: Math.cos(e.ang), y: Math.sin(e.ang) };
  const k = Math.ceil(e.L / 1.5);
  return (
    <g>
      {base === 'chao' ? (
        <>
          <rect x={e.x - 2} y={e.y} width={4} height={CHAO - e.y} fill="#5a3a20" />
          <rect x={e.x - 7} y={CHAO - 3} width={14} height={3} fill="#3a2a18" />
        </>
      ) : (
        <rect x={e.x - 2} y={e.y} width={4} height={80 - e.y} fill="#5a4a3a" />
      )}
      {ativo && (
        <g opacity={0.9}>
          {Array.from({ length: 16 }, (_, q) => {
            const t = (q / 16) * Math.PI * 2;
            return <rect key={q} x={Math.round(e.x + Math.cos(t) * (e.L / 2 + 6)) - 1} y={Math.round(e.y + Math.sin(t) * (e.L / 2 + 6)) - 1} width={2} height={2} fill="#f2c14e" />;
          })}
        </g>
      )}
      {/* as costas (escuras) e a face espelhada (clara), em degraus */}
      {Array.from({ length: k + 1 }, (_, q) => {
        const x = a.x + ((b.x - a.x) * q) / k;
        const y = a.y + ((b.y - a.y) * q) / k;
        return (
          <g key={q}>
            <rect x={Math.round(x - n.x * 2) - 2} y={Math.round(y - n.y * 2) - 2} width={4} height={4} fill="#6a4a1a" />
            <rect x={Math.round(x + n.x * 0.5) - 2} y={Math.round(y + n.y * 0.5) - 2} width={4} height={4} fill={aceso ? '#fffbe0' : '#b8d8f0'} />
          </g>
        );
      })}
      <rect x={e.x - 2} y={e.y - 2} width={4} height={4} fill="#c8962a" />
    </g>
  );
}

/** A roda de sol: aro, raios girando e os baldes (que brilham com a luz). */
function RodaPx({ ang, acesa }: { ang: number; acesa: boolean }) {
  const { x, y, r } = RODA;
  const aro = 40;
  return (
    <g>
      <rect x={x - 3} y={y} width={6} height={CHAO - y} fill="#4a3a2a" />
      {Array.from({ length: aro }, (_, q) => {
        const t = (q / aro) * Math.PI * 2;
        return <rect key={`a${q}`} x={Math.round(x + Math.cos(t) * (r - 3)) - 2} y={Math.round(y + Math.sin(t) * (r - 3)) - 2} width={4} height={4} fill="#7a5a30" />;
      })}
      {Array.from({ length: 4 }, (_, q) => {
        const t = ang + (q * Math.PI) / 4;
        return Array.from({ length: 9 }, (_, s) => {
          const d = ((s - 4) / 4) * (r - 4);
          return <rect key={`r${q}-${s}`} x={Math.round(x + Math.cos(t) * d) - 1} y={Math.round(y + Math.sin(t) * d) - 1} width={3} height={3} fill="#5a4024" />;
        });
      })}
      {Array.from({ length: 8 }, (_, q) => {
        const t = ang + (q * Math.PI) / 4;
        const bx = Math.round(x + Math.cos(t) * r);
        const by = Math.round(y + Math.sin(t) * r);
        return (
          <g key={`b${q}`}>
            <rect x={bx - 4} y={by - 3} width={8} height={6} fill="#3a2a1a" />
            <rect x={bx - 3} y={by - 2} width={6} height={4} fill={acesa ? '#ffe080' : '#c8962a'} />
          </g>
        );
      })}
      <rect x={x - 4} y={y - 4} width={8} height={8} fill="#c8962a" />
      <rect x={x - 2} y={y - 2} width={4} height={4} fill={acesa ? '#fff6c0' : '#8a6a2a'} />
    </g>
  );
}

/** As paredes do lugar, desenhadas como pedra do aqueduto. */
function Pedra({ x0, y0, x1, y1, cor = '#8a7a66', escura = '#5a4c40' }: { x0: number; y0: number; x1: number; y1: number; cor?: string; escura?: string }) {
  const w = x1 - x0;
  const h = y1 - y0;
  const linhas: ReactNode[] = [];
  for (let y = 6; y < h; y += 6) linhas.push(<rect key={`h${y}`} x={x0} y={y0 + y} width={w} height={1} fill={escura} />);
  for (let y = 0; y < h; y += 6) for (let x = (y / 6) % 2 ? 4 : 9; x < w; x += 10) linhas.push(<rect key={`v${x}-${y}`} x={x0 + x} y={y0 + y} width={1} height={6} fill={escura} />);
  return (
    <g>
      <rect x={x0} y={y0} width={w} height={h} fill={cor} />
      <rect x={x0} y={y0} width={w} height={1} fill="#b0a08a" />
      {linhas}
    </g>
  );
}

export function RodaSol({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'venceu' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const ent = useRef<{ mirar?: { espelho: 0 | 1; ang: number }; e: boolean; d: boolean; trocar: boolean }>({ e: false, d: false, trocar: false });
  const arraste = useRef<{ id: number; espelho: 0 | 1; x: number; ang: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [mexeu, setMexeu] = useState(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') ent.current.e = true;
      else if (k === 'arrowright' || k === 'd') ent.current.d = true;
      else if (k === 'arrowup' || k === 'w' || k === 'arrowdown' || k === 's' || k === ' ') {
        if (ev.repeat) {
          ev.preventDefault();
          return;
        }
        const quer: 0 | 1 | null = k === 'arrowup' || k === 'w' ? 1 : k === 'arrowdown' || k === 's' ? 0 : null;
        if (quer === null || quer !== jogoRef.current.ativo) ent.current.trocar = true;
      } else return;
      ev.preventDefault();
      desbloquear();
      setMexeu(true);
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') ent.current.e = false;
      if (k === 'arrowright' || k === 'd') ent.current.d = false;
    };
    const soltar = () => {
      ent.current.e = false;
      ent.current.d = false;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    window.addEventListener('blur', soltar);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
      window.removeEventListener('blur', soltar);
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
      const e: Entrada = { girar: ent.current.d === ent.current.e ? 0 : ent.current.d ? 1 : -1, trocar: ent.current.trocar, mirar: ent.current.mirar };
      ent.current.trocar = false;
      ent.current.mirar = undefined;
      const novo = passo(velho, e, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'acendeu') tocar('reflexo');
        if (av.tipo === 'apagou') tocar('falha');
        if (av.tipo === 'nuvem') tocar('esquiva');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('portao');
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const mundo = (ev: { clientX: number; clientY: number }): Ponto | null => {
    const el = svg.current;
    const m = el?.getScreenCTM?.();
    if (!el || !m) return null;
    const p = el.createSVGPoint();
    p.x = ev.clientX;
    p.y = ev.clientY;
    const q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  };

  const j = jogo;
  const l = luz(j);
  const S = posSol(j.sol);
  const coberto = solCoberto(j, j.t);
  const jogando = etapa === 'jogo';
  const venceu = etapa === 'venceu';
  // a cor do céu muda com a hora: manhã rosada, meio-dia azul, fim de tarde laranja
  const tarde = Math.max(0, (j.sol - 0.62) / 0.38);
  const manha = Math.max(0, 1 - j.sol / 0.28);
  const ceu = ['#3a78c8', '#5a90d8', '#7aa8e0', '#9ac0e8', '#bcd4ec'];
  const ceuTarde = ['#4a3a7a', '#8a4a6a', '#c86a4a', '#e89a4a', '#f0c070'];
  const ceuManha = ['#5a6ab0', '#8a80c0', '#c890b0', '#e8b0a0', '#f0d0b0'];
  const corCeu = (k: number): string => (tarde > 0.5 ? ceuTarde[k] : manha > 0.5 ? ceuManha[k] : ceu[k])!;
  const acesoEsp = (i: number) => l.trechos.some((t) => Math.abs(t.ate.x - j.espelhos[i]!.x) < 0.5 && Math.abs(t.ate.y - j.espelhos[i]!.y) < 0.5) || l.trechos.some((t, k) => k > 0 && Math.abs(t.de.x - j.espelhos[i]!.x) < 12 && Math.abs(t.de.y - j.espelhos[i]!.y) < 12);
  const solBloq = j.espelhos.map((e) => {
    // o raio do sol até um espelho na sombra: vai até a pedra que bloqueia
    const ok = l.sol.find((s) => s.espelho === (j.espelhos.indexOf(e) as 0 | 1))?.ok;
    return ok ? null : e;
  });
  // o caminho que o sol ainda vai fazer (pontilhado)
  const caminho = Array.from({ length: 24 }, (_, k) => posSol(Math.min(1, j.sol + (k + 1) * 0.04))).filter((_, k) => j.sol + (k + 1) * 0.04 <= 1);
  const nuvens = j.nuvens
    .map((n) => {
      const d = j.t - n.t0;
      if (d < -4 || d > n.dur + 3) return null;
      const x = d < 0 ? S.x - d * 22 : d < n.dur ? S.x - d * 2 : S.x - n.dur * 2 - (d - n.dur) * 22;
      return { x, y: S.y };
    })
    .filter(Boolean) as Ponto[];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          A COMPORTA
          <span className="relative inline-block h-2 w-16 bg-black/60 sm:w-24" aria-label={`Comporta: ${Math.round(j.comporta * 100)}%`}>
            <span className="absolute inset-y-0 left-0 bg-[#7ac8ff]" style={{ width: `${j.comporta * 100}%` }} />
          </span>
        </p>
        <span className="flex items-center gap-1" aria-hidden>
          <Icone nome="sol" className="w-3.5" />
          <span className="relative inline-block h-2 w-12 bg-black/60 sm:w-16">
            <span className="absolute inset-y-0 right-0 bg-[#ff9a4a]" style={{ width: `${(1 - j.sol) * 100}%` }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(jogando || venceu || etapa === 'perdeu') && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{ background: corCeu(2), touchAction: 'none', containerType: 'size' }}
            onPointerDown={(ev) => {
              if (!jogando) return;
              const p = mundo(ev);
              if (!p) return;
              ev.preventDefault();
              desbloquear();
              setMexeu(true);
              ev.currentTarget.setPointerCapture?.(ev.pointerId);
              // o espelho mais perto de onde encostou (longe dos dois: o que já estava escolhido)
              const d = j.espelhos.map((e) => Math.hypot(e.x - p.x, e.y - p.y));
              const qual: 0 | 1 = Math.min(d[0]!, d[1]!) > 70 ? j.ativo : d[0]! < d[1]! ? 0 : 1;
              arraste.current = { id: ev.pointerId, espelho: qual, x: ev.clientX, ang: jogoRef.current.espelhos[qual].ang };
              ent.current.mirar = { espelho: qual, ang: jogoRef.current.espelhos[qual].ang };
            }}
            onPointerMove={(ev) => {
              const a = arraste.current;
              if (!a || a.id !== ev.pointerId || !jogando) return;
              const d = ev.clientX - a.x;
              a.x = ev.clientX;
              a.ang += d * POR_PX * (1 + Math.min(3, Math.abs(d) / 10));
              ent.current.mirar = { espelho: a.espelho, ang: a.ang };
            }}
            onPointerUp={() => (arraste.current = null)}
            onPointerCancel={() => (arraste.current = null)}
          >
            <svg ref={svg} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" className="absolute inset-0 h-full w-full" shapeRendering="crispEdges" aria-hidden>
              {/* o céu (em faixas, maior que o mundo: enche a tela toda) */}
              <rect x={-400} y={-200} width={1120} height={210} fill={corCeu(0)} />
              {Array.from({ length: 10 }, (_, k) => (
                <rect key={k} x={-400} y={10 + k * 15} width={1120} height={16} fill={misturar(corCeu(Math.floor(k / 2.5)), corCeu(Math.min(4, Math.floor(k / 2.5) + 1)), (k % 2.5) / 2.5)} />
              ))}
              {/* morros lá longe */}
              {Array.from({ length: 22 }, (_, k) => {
                const h = 14 + ((k * 37) % 11) + (k % 4 === 0 ? 8 : 0);
                return <rect key={k} x={-120 + k * 26} y={CHAO - h} width={27} height={h} fill={tarde > 0.5 ? '#7a5a6a' : '#8a9aa8'} />;
              })}
              {/* o caminho do sol, pontilhado */}
              {caminho.map((p, k) => (
                <rect key={k} x={Math.round(p.x) - 1} y={Math.round(p.y) - 1} width={2} height={2} fill="#fff6c0" opacity={0.6} />
              ))}
              {/* o aqueduto lá atrás: arcos de pedra (só enfeite) */}
              <g opacity={0.5}>
                <rect x={60} y={64} width={330} height={10} fill="#a89a84" />
                <rect x={60} y={64} width={330} height={2} fill="#5aa8e8" />
                {Array.from({ length: 10 }, (_, k) => (
                  <g key={k}>
                    <rect x={64 + k * 32} y={74} width={9} height={86} fill="#a89a84" />
                    <rect x={73 + k * 32} y={74} width={23} height={4} fill="#a89a84" />
                    <rect x={73 + k * 32} y={78} width={4} height={3} fill="#a89a84" />
                    <rect x={92 + k * 32} y={78} width={4} height={3} fill="#a89a84" />
                  </g>
                ))}
              </g>
              {/* o sol (e as nuvens que passam na frente dele) */}
              <SpriteG grade={SOL} paleta={{ Y: coberto ? '#c8a050' : '#ffd04a', W: coberto ? '#e8d8a0' : '#fff6c0' }} x={Math.round(S.x) - 10} y={Math.round(S.y) - 10} escala={2} />
              {nuvens.map((n, k) => (
                <SpriteG key={k} grade={NUVEM} paleta={{ C: '#f4f4fa', D: '#c8d0e0' }} x={Math.round(n.x) - 24} y={Math.round(n.y) - 8} escala={3} />
              ))}
              {/* o chão */}
              <rect x={-400} y={CHAO} width={1120} height={240} fill="#7a6a4a" />
              <rect x={-400} y={CHAO} width={1120} height={3} fill="#9a8a5a" />
              {Array.from({ length: 30 }, (_, k) => (
                <rect key={k} x={-200 + k * 26} y={CHAO + 8 + (k % 3) * 5} width={6} height={2} fill="#5a4a32" />
              ))}
              {/* a comporta: sobe com o giro da roda; atrás dela, a água */}
              <rect x={292} y={60} width={60} height={100} fill="#2a5a8a" />
              <rect x={292} y={60} width={60} height={4} fill="#7ac8ff" />
              <rect x={296} y={64 - j.comporta * 70} width={24} height={96} fill="#6a4a2a" />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={296} y={70 - j.comporta * 70 + k * 22} width={24} height={2} fill="#3a2a1a" />
              ))}
              <Pedra x0={288} y0={50} x1={360} y1={60} />
              <Pedra x0={320} y0={60} x1={360} y1={CHAO} />
              {j.comporta > 0.05 && <rect x={250} y={CHAO - 5} width={70} height={5} fill="#5aa8e8" opacity={Math.min(1, j.comporta * 2)} />}
              {/* as paredes que bloqueiam a luz: o arco quebrado, o pilar, a laje e o monte de pedras */}
              <Pedra x0={COLUNA.x0} y0={COLUNA.y0} x1={COLUNA.x1} y1={CHAO} />
              <Pedra x0={ARCO.x0} y0={ARCO.y0} x1={ARCO.x1} y1={ARCO.y1} />
              <rect x={ARCO.x1} y={ARCO.y0 + 2} width={4} height={3} fill="#6a5a48" />
              <rect x={ARCO.x1 - 6} y={ARCO.y1} width={4} height={3} fill="#6a5a48" />
              <Pedra x0={PILAR.x0} y0={PILAR.y0} x1={PILAR.x1} y1={CHAO} />
              <Pedra x0={LAJE.x0} y0={LAJE.y0} x1={LAJE.x1} y1={LAJE.y1} />
              <rect x={LAJE.x0 + 2} y={LAJE.y1} width={3} height={PILAR.y0 - LAJE.y1 - 10} fill="#5a4c40" />
              {/* o monte de pedras (pedras grandes empilhadas) */}
              {[
                [186, 146, 16, 14],
                [202, 144, 15, 16],
                [217, 147, 15, 13],
                [189, 132, 15, 14],
                [204, 128, 16, 16],
                [220, 134, 12, 13],
              ].map(([x = 0, y = 0, w = 0, h = 0], k) => (
                <g key={k}>
                  <rect x={x} y={y} width={w} height={h} fill={k % 2 ? '#7a6a58' : '#8a7a66'} />
                  <rect x={x} y={y} width={w} height={2} fill="#b0a08a" />
                  <rect x={x + w - 3} y={y + 2} width={3} height={h - 2} fill="#5a4c40" />
                  <rect x={x} y={y + h - 1} width={w} height={1} fill="#4a3c30" />
                </g>
              ))}
              <RodaPx ang={j.angRoda} acesa={l.roda} />
              {/* o medidor da roda: os quadradinhos acendem com a velocidade */}
              {Array.from({ length: 8 }, (_, k) => (
                <rect key={k} x={250 + k * 6} y={CHAO + 6} width={5} height={6} fill={j.giro * 8 > k ? (k > 5 ? '#ffe080' : '#f2a03a') : '#3a2a1a'} />
              ))}
              {/* a luz */}
              {!coberto &&
                solBloq.map((e, i) => {
                  if (!e) return null;
                  // o raio do sol até onde a pedra corta: só um pedaço apagado
                  const dx = e.x - S.x;
                  const dy = e.y - S.y;
                  return <LinhaLuz key={`sb${i}`} de={S} ate={{ x: S.x + dx * 0.35, y: S.y + dy * 0.35 }} forte={0.25} />;
                })}
              {l.trechos.map((t, k) => (
                <LinhaLuz key={k} de={t.de} ate={t.ate} forte={k === 0 || l.trechos[k - 1]?.de === S ? 0.75 : 1} />
              ))}
              {l.fim.map((f, k) =>
                f.onde === 'roda' ? (
                  <g key={k}>
                    {[0, 1, 2, 3].map((q) => (
                      <rect key={q} x={Math.round(f.p.x) + [-6, 4, -1, -1][q]!} y={Math.round(f.p.y) + [-1, -1, -6, 4][q]!} width={q < 2 ? 3 : 2} height={q < 2 ? 2 : 3} fill="#fffbe0" />
                    ))}
                  </g>
                ) : f.onde === 'parede' ? (
                  <rect key={k} x={Math.round(f.p.x) - 2} y={Math.round(f.p.y) - 2} width={4} height={4} fill="#ffb04a" />
                ) : null,
              )}
              {/* os espelhos (o escolhido tem o anel dourado) */}
              <EspelhoPx e={j.espelhos[1]} ativo={jogando && j.ativo === 1} aceso={acesoEsp(1)} base="pilar" />
              <EspelhoPx e={j.espelhos[0]} ativo={jogando && j.ativo === 0} aceso={acesoEsp(0)} base="chao" />
              {/* o Helios e a Lumen */}
              <SpriteG grade={GRADE_HELIOS} paleta={PAL_HELIOS} x={36} y={CHAO - 39} escala={0.75} />
              <SpriteG grade={LUMEN} paleta={PALETA_LUMEN} x={40} y={ARCO.y0 - 15} escala={0.95} />
            </svg>
            {jogando && !mexeu && (
              <span className="piscar pointer-events-none absolute block w-[7cqh] min-w-6" style={{ left: 'calc(50% + 2cqh)', top: '47%' }} aria-hidden>
                <Icone nome="mao" className="w-full" />
              </span>
            )}
            {venceu && <VitoriaTreino titulo="A COMPORTA ABRIU!" cor="#7ac8ff" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O SOL SE PÔS"
                linha="SEM SOL NO ESPELHO DE CIMA? DÊ A VOLTA COM O DE BAIXO."
                desenho={<DicaVolta />}
                onDeNovo={() => {
                  const nj = novoJogo();
                  jogoRef.current = nj;
                  setJogo(nj);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && jogando && <p className="text-center text-[10px] text-muted">Arraste para girar o espelho - setas esquerda/direita giram, cima/baixo escolhem o espelho</p>}
    </div>
  );
}

/** A dica da derrota: o sol, o espelho do chão, o do pilar e a luz dando a volta até a roda. */
function DicaVolta() {
  const pts = (a: Ponto, b: Ponto) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3);
    return Array.from({ length: n + 1 }, (_, k) => <rect key={k} x={Math.round(a.x + ((b.x - a.x) * k) / n) - 1} y={Math.round(a.y + ((b.y - a.y) * k) / n) - 1} width={2} height={2} fill="#ffd04a" />);
  };
  return (
    <svg viewBox="0 0 120 60" className="block h-[34cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect width={120} height={60} fill="#3a6aa8" />
      <rect y={52} width={120} height={8} fill="#7a6a4a" />
      <SpriteG grade={SOL} paleta={{ Y: '#ffd04a', W: '#fff6c0' }} x={44} y={2} />
      <rect x={58} y={24} width={8} height={28} fill="#8a7a66" />
      <rect x={70} y={40} width={16} height={12} fill="#7a6a58" />
      <rect x={52} y={16} width={20} height={3} fill="#8a7a66" />
      {pts({ x: 49, y: 7 }, { x: 24, y: 46 })}
      {pts({ x: 24, y: 46 }, { x: 62, y: 21 })}
      {pts({ x: 62, y: 21 }, { x: 100, y: 34 })}
      <rect x={20} y={44} width={9} height={3} fill="#fffbe0" />
      <rect x={58} y={20} width={9} height={3} fill="#fffbe0" />
      <rect x={94} y={28} width={12} height={12} fill="#c8962a" />
      <rect x={97} y={31} width={6} height={6} fill="#ffe080" />
    </svg>
  );
}
