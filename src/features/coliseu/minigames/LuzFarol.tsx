import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import {
  ABRIGO,
  CAIS,
  LARGURA,
  MEIO_FACHO,
  TRECHOS,
  VIDAS,
  avisando,
  iluminado,
  livre,
  naSombra,
  novoJogo,
  passo,
  procurando,
  recomecarTrecho,
  segmentoEm,
  type Jogo,
  type Obstaculo,
  type Trecho,
} from '@/game/historia/minigames/farol';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { DerrotaTreino, SpriteG, VitoriaTreino } from './PixelTreino';
import { useTamanho } from './MeioMuralha';

/**
 * A LUZ DO FAROL (03/12/2026): o cais visto de cima, à meia-noite. O facho do farol gira como o ponteiro
 * de um relógio; caixotes, barris e redes fazem sombra para o lado de longe dele. Segure o dedo (ou o
 * mouse) para o Octavius andar até lá; solte e ele vira estátua. Setas/WASD também andam.
 * Lógica em game/historia/minigames/farol.ts.
 */

const CEL = 2.5;
/** O Octavius visto DE CIMA (o mapa é de cima), virado para onde anda: a capa atrás, as duas ombreiras,
 *  o capacete com a crista verde de trás para a frente, o rosto na frente e o tridente deitado na mão. */
const OCT_CIMA = [
  '......KKK.........',
  '.....KaaaK........',
  '..cc.KaTaK........',
  '.cCcKKKKKKK.......',
  '.cCKhhhhhhhK......',
  '.cCKTTTTTTTsK.....',
  '.cCKhhhhhhhK......',
  '.cCcKKKKKKK.......',
  '..cc.KaTaK....PPP.',
  '.....KaaaKbbbbP...',
  '......KKK.....PPP.',
];
const PE_A = { 3: '.cCcKKKKKKKFF.....', 7: '.cCcKKKKKKK.......' };
const PE_B = { 3: '.cCcKKKKKKK.......', 7: '.cCcKKKKKKKFF.....' };
const PAL_CIMA = { K: '#141824', h: '#e8ecf4', T: '#4ef0dc', a: '#a8b0c0', s: '#e0a878', c: '#0e4a48', C: '#1f8a80', b: '#d8a860', P: '#e8ecf4', F: '#5a3a1a' };
const ESC_OCT = 1.15;
function OctCima({ x, y, passo, pulo, esq = false }: { x: number; y: number; passo: number; pulo: number; esq?: boolean }) {
  const pes: Record<number, string> = passo % 2 ? PE_B : PE_A;
  const grade = OCT_CIMA.map((l, k) => pes[k] ?? l);
  return <SpriteG grade={grade} paleta={PAL_CIMA} x={x - (esq ? 11 : 7) * ESC_OCT} y={y - 5.5 * ESC_OCT - pulo} escala={ESC_OCT} espelhar={esq} />;
}

function ObstaculoPx({ o }: { o: Obstaculo }) {
  const { x, y, w, h } = o;
  if (o.tipo === 'caixote')
    return (
      <g>
        <rect x={x} y={y} width={w} height={h} fill="#3a2210" />
        <rect x={x + 0.6} y={y + 0.6} width={w - 1.2} height={h - 1.2} fill="#a8743a" />
        <rect x={x + 0.6} y={y + 0.6} width={w - 1.2} height={0.8} fill="#d8a868" />
        {Array.from({ length: Math.floor(w - 2) }, (_, k) => (
          <rect key={k} x={x + 1 + k} y={y + 1 + ((k * (h - 2)) / (w - 2))} width={1} height={1} fill="#6a4220" />
        ))}
      </g>
    );
  if (o.tipo === 'barril')
    return (
      <g>
        <rect x={x + 1} y={y} width={w - 2} height={h} fill="#3a2210" />
        <rect x={x} y={y + 1} width={w} height={h - 2} fill="#3a2210" />
        <rect x={x + 1} y={y + 1} width={w - 2} height={h - 2} fill="#8a5a2a" />
        <rect x={x + 2} y={y + 2} width={w - 4} height={h - 4} fill="#5a5a64" />
        <rect x={x + 2.6} y={y + 2.6} width={w - 5.2} height={h - 5.2} fill="#8a5a2a" />
      </g>
    );
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#4a4030" />
      {Array.from({ length: Math.floor(w / 1.5) }, (_, k) => (
        <rect key={k} x={x + k * 1.5} y={y} width={0.5} height={h} fill="#c8b890" />
      ))}
      {Array.from({ length: Math.floor(h / 1.5) }, (_, k) => (
        <rect key={`h${k}`} x={x} y={y + k * 1.5} width={w} height={0.5} fill="#a89870" />
      ))}
    </g>
  );
}

/** O farol visto de cima: a pedra, a torre redonda (em degraus) e a lâmpada (pisca antes de mudar). */
function FarolPx({ x, y, pisca, t }: { x: number; y: number; pisca: boolean; t: number }) {
  const acesa = !pisca || Math.floor(t * 6) % 2 === 0;
  return (
    <g>
      <rect x={x - 9} y={y - 6} width={18} height={12} fill="#3a3a44" />
      <rect x={x - 7} y={y - 8} width={14} height={16} fill="#3a3a44" />
      <rect x={x - 5} y={y - 5} width={10} height={10} fill="#d8d0c0" />
      <rect x={x - 6} y={y - 3} width={12} height={6} fill="#d8d0c0" />
      <rect x={x - 3} y={y - 6} width={6} height={12} fill="#d8d0c0" />
      <rect x={x - 3} y={y - 3} width={6} height={6} fill="#a83030" />
      <rect x={x - 1.5} y={y - 1.5} width={3} height={3} fill={acesa ? (pisca ? '#ff9a3a' : '#fff4c0') : '#5a2a10'} />
    </g>
  );
}

/** O que fica parado no trecho (cais, água, sombras, obstáculos): só muda de trecho em trecho. */
function CaisFixo({ tr, x0, x1, y0, y1 }: { tr: Trecho; x0: number; x1: number; y0: number; y1: number }) {
  const sombras: ReactNode[] = [];
  for (let x = 0; x < LARGURA; x += CEL)
    for (let y = CAIS[0]; y < CAIS[1]; y += CEL) if (naSombra(tr, x + CEL / 2, y + CEL / 2)) sombras.push(<rect key={`${x}-${y}`} x={x} y={y} width={CEL} height={CEL} fill="#000000" opacity={0.42} />);
  return (
    <g>
      {/* o mar */}
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#0a1830" />
      {/* as tábuas do cais */}
      <rect x={x0} y={CAIS[0]} width={x1 - x0} height={CAIS[1] - CAIS[0]} fill="#4a3a28" />
      {Array.from({ length: Math.ceil((CAIS[1] - CAIS[0]) / 3) }, (_, k) => (
        <rect key={k} x={x0} y={CAIS[0] + k * 3} width={x1 - x0} height={0.4} fill="#33281c" />
      ))}
      {Array.from({ length: 60 }, (_, k) => (
        <rect key={`p${k}`} x={x0 + ((k * 23) % (x1 - x0))} y={CAIS[0] + (k % 23) * 3} width={0.4} height={3} fill="#33281c" />
      ))}
      <rect x={x0} y={CAIS[0] - 1} width={x1 - x0} height={1} fill="#2a2018" />
      <rect x={x0} y={CAIS[1]} width={x1 - x0} height={1} fill="#2a2018" />
      {tr.agua.map((a, k) => (
        <g key={k}>
          <rect x={a.x} y={a.y} width={a.w} height={a.h} fill="#0a1830" />
          <rect x={a.x} y={a.y} width={0.8} height={a.h} fill="#2a2018" />
          <rect x={a.x + a.w - 0.8} y={a.y} width={0.8} height={a.h} fill="#2a2018" />
        </g>
      ))}
      {sombras}
      {/* a escada coberta do começo: degraus de pedra e a beirada do telhadinho (ali a luz não pega) */}
      {Array.from({ length: 4 }, (_, k) => (
        <rect key={`d${k}`} x={x0} y={CAIS[0] + 4 + k * 18} width={ABRIGO - x0 - 2} height={1} fill="#5a5048" opacity={0.6} />
      ))}
      <rect x={ABRIGO - 1.2} y={CAIS[0]} width={1.2} height={CAIS[1] - CAIS[0]} fill="#2a2018" />
      {Array.from({ length: 6 }, (_, k) => (
        <rect key={`t${k}`} x={ABRIGO - 2.4} y={CAIS[0] + 3 + k * 12} width={2.4} height={2.4} fill="#6a5038" />
      ))}
      {tr.obstaculos.map((o, k) => (
        <ObstaculoPx key={k} o={o} />
      ))}
      {/* a saída do trecho (ou o guincho) */}
      {tr.guincho ? (
        <g>
          <rect x={tr.guincho.x} y={tr.guincho.y} width={tr.guincho.w} height={tr.guincho.h} fill="#2a2a32" />
          <rect x={tr.guincho.x + 2} y={tr.guincho.y + 1} width={tr.guincho.w - 4} height={tr.guincho.h - 2} fill="#6a6a78" />
          {Array.from({ length: 5 }, (_, k) => (
            <rect key={k} x={tr.guincho!.x + 2} y={tr.guincho!.y + 2 + k * 2} width={tr.guincho!.w - 4} height={0.8} fill="#3a3a44" />
          ))}
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={`c${k}`} x={tr.guincho!.x + tr.guincho!.w + k * 1.6} y={tr.guincho!.y + 5 + (k % 2)} width={1.4} height={1.2} fill="#8a8a98" />
          ))}
        </g>
      ) : (
        Array.from({ length: 12 }, (_, k) => <rect key={k} x={LARGURA - 1.5} y={CAIS[0] + 2 + k * 6} width={1.5} height={3} fill="#4ef0dc" opacity={0.7} />)
      )}
    </g>
  );
}

/** O facho em quadradinhos: no cais, aceso (mais forte nas beiradas, apagado nas sombras); no mar, um
 *  brilho fraco com risquinhos de onda acesos que correm. Procurando (o vigia desconfiou), a luz fica laranja. */
function Facho({ tr, ang, alerta, t, x0, x1, y0, y1 }: { tr: Trecho; ang: number; alerta: boolean; t: number; x0: number; x1: number; y0: number; y1: number }) {
  const cel: ReactNode[] = [];
  const base = ang;
  const cor = alerta ? '#ffb070' : '#fff0b0';
  const xi = Math.floor(x0 / CEL) * CEL;
  const yi = Math.floor(y0 / CEL) * CEL;
  for (let x = xi; x < x1; x += CEL)
    for (let y = yi; y < y1; y += CEL) {
      const cx = x + CEL / 2;
      const cy = y + CEL / 2;
      if (Math.hypot(cx - tr.farol.x, cy - tr.farol.y) < 7) continue;
      const a = (Math.atan2(cy - tr.farol.y, cx - tr.farol.x) * 180) / Math.PI;
      let dmin = 999;
      for (let k = 0; k < tr.bracos; k++) {
        let d = (((a - base - (k * 360) / tr.bracos) % 360) + 360) % 360;
        if (d > 180) d = 360 - d;
        dmin = Math.min(dmin, d);
      }
      if (dmin > MEIO_FACHO) continue;
      const sobreCais = cy >= CAIS[0] && cy < CAIS[1];
      if (sobreCais && naSombra(tr, cx, cy)) continue;
      const beira = dmin > MEIO_FACHO - 2.5;
      const ix = Math.round(x / CEL);
      const iy = Math.round(y / CEL);
      const dist = Math.hypot(cx - tr.farol.x, cy - tr.farol.y);
      const forca = dist < 40 ? 1 : dist < 90 ? 0.8 : 0.62;
      if (!sobreCais) {
        // no mar: a luz fraca na água e as cristas das ondas acesas (risquinhos que andam com o tempo)
        cel.push(<rect key={`${x}-${y}`} x={x} y={y} width={CEL} height={CEL} fill={cor} opacity={(beira ? 0.2 : 0.1) * forca} />);
        if ((((ix * 3 + iy * 2 + Math.floor(t * 2.5)) % 5) + 5) % 5 === 0) cel.push(<rect key={`o${x}-${y}`} x={x} y={y + CEL * 0.35} width={CEL * 1.6} height={CEL * 0.35} fill={cor} opacity={0.85 * forca} />);
        continue;
      }
      cel.push(<rect key={`${x}-${y}`} x={x} y={y} width={CEL} height={CEL} fill={beira ? '#fff8d8' : cor} opacity={(beira ? 0.55 : 0.4) * forca} />);
    }
  return <g>{cel}</g>;
}

export function LuzFarol({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const dedo = useRef<{ x: number; y: number } | null>(null);
  const teclas = useRef({ x: 0, y: 0, cima: false, baixo: false, esq: false, dir: false });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pausado = usePausado();
  const [medir, largura, altura] = useTamanho();
  const toque = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

  // o que se vê: o cais inteiro (170 x 100), e o que sobrar dos lados vira mar e cais
  const asp = largura / altura;
  const vbW = Math.max(LARGURA, 100 * asp);
  const vbH = vbW / asp;
  const vx = (LARGURA - vbW) / 2;
  const vy = (100 - vbH) / 2;

  useEffect(() => {
    const mapa: Record<string, 'cima' | 'baixo' | 'esq' | 'dir'> = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir' };
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = mapa[ev.key.toLowerCase()];
      if (!k) return;
      ev.preventDefault();
      desbloquear();
      teclas.current[k] = true;
    };
    const cima = (ev: KeyboardEvent) => {
      const k = mapa[ev.key.toLowerCase()];
      if (k) teclas.current[k] = false;
    };
    const sair = () => {
      teclas.current = { x: 0, y: 0, cima: false, baixo: false, esq: false, dir: false };
      dedo.current = null;
    };
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    window.addEventListener('blur', sair);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
      window.removeEventListener('blur', sair);
    };
  }, []);

  useEffect(() => {
    if ((etapa !== 'jogo' && etapa !== 'venceu') || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      if (etapa === 'venceu') {
        const nv = { ...velho, t: velho.t + dt, tTrecho: velho.tTrecho + dt };
        jogoRef.current = nv;
        setJogo(nv);
        id = requestAnimationFrame(quadro);
        return;
      }
      const k = teclas.current;
      let dx = (k.dir ? 1 : 0) - (k.esq ? 1 : 0);
      let dy = (k.baixo ? 1 : 0) - (k.cima ? 1 : 0);
      if (dedo.current) {
        dx = dedo.current.x - velho.x;
        dy = dedo.current.y - (velho.y - 5); // o dedo fica um pouco acima dele, sem cobrir
        if (Math.hypot(dx, dy) < 2) dx = dy = 0;
      }
      const novo = passo(velho, { dx, dy }, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'visto') tocar('guarda');
        if (av.tipo === 'trecho') tocar('fase');
        if (av.tipo === 'pisca') tocar('clique');
      }
      if (novo.andando && Math.floor(novo.t * 3) !== Math.floor(velho.t * 3)) tocar('passos');
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
      } else if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const noMundo = (ev: React.PointerEvent) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = svg.createSVGPoint();
    p.x = ev.clientX;
    p.y = ev.clientY;
    const q = p.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  };

  const j = jogo;
  const tr = j.trechos[j.trecho]!;
  const fixo = useMemo(() => <CaisFixo tr={tr} x0={vx - 2} x1={vx + vbW + 2} y0={vy - 2} y1={vy + vbH + 2} />, [tr, vx, vbW, vy, vbH]);
  const pisca = avisando(tr, j.tTrecho);
  const visto = j.vistoEm !== null;
  const aceso = iluminado(tr, j.ang, j.x, j.y);
  const alerta = procurando(tr, j.tTrecho) || tr.programa[segmentoEm(tr, j.tTrecho).k]!.vel === 0;
  const sombra = naSombra(tr, j.x, j.y);
  // para que lado ele olha (o último lado para onde andou)
  const ultX = useRef({ x: j.x, esq: false });
  if (j.x < ultX.current.x - 0.05) ultX.current.esq = true;
  else if (j.x > ultX.current.x + 0.05) ultX.current.esq = false;
  ultX.current.x = j.x;
  const esq = ultX.current.esq;
  const passoAnim = j.andando ? Math.abs(Math.sin(j.t * 14)) * 0.8 : 0;
  const trechoNovo = j.tTrecho < 1.3 && etapa === 'jogo';
  // a primeira vez que a lâmpada pisca (no primeiro cais), a mãozinha mostra a sombra mais perto
  const [ensinou, setEnsinou] = useState(false);
  const ensinando = etapa === 'jogo' && j.trecho === 0 && !ensinou && (pisca || alerta) && !visto;
  useEffect(() => {
    if (!ensinou && j.trecho > 0) setEnsinou(true);
    if (!ensinou && j.trecho === 0 && j.vistoEm !== null) setEnsinou(true);
  }, [ensinou, j.trecho, j.vistoEm]);
  const ensinoTerminou = useRef(false);
  useEffect(() => {
    if (ensinando) ensinoTerminou.current = true;
    else if (ensinoTerminou.current && !ensinou) setEnsinou(true);
  }, [ensinando, ensinou]);
  let sombraPerto: { x: number; y: number } | null = null;
  if (ensinando) {
    let melhor = Infinity;
    for (let x = 2; x < LARGURA; x += 2.5)
      for (let y = CAIS[0] + 3; y < CAIS[1] - 2; y += 2.5) {
        if (!naSombra(tr, x, y) || !naSombra(tr, x + 2, y) || !naSombra(tr, x - 2, y) || !livre(tr, x, y)) continue;
        const d = Math.hypot(x - j.x, y - j.y);
        if (d < melhor) {
          melhor = d;
          sombraPerto = { x, y };
        }
      }
  }

  return (
    <div className="flex flex-col gap-2">
      {etapa !== 'fim' && etapa !== 'antes' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px] lg:text-sm">
            {!toque && 'A LUZ DO FAROL - '}CAIS {j.trecho + 1}/{TRECHOS}
          </p>
          <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
            {Array.from({ length: VIDAS }, (_, k) => (
              <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
                <Icone nome="coracao" className="inline-block w-3.5 align-middle lg:w-5" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={visto && j.t - j.vistoEm! < 0.4 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div ref={medir} className="absolute inset-0 z-[5] overflow-hidden" style={{ containerType: 'size', background: '#0a1830' }}>
            <svg
              ref={svgRef}
              viewBox={`${vx} ${vy} ${vbW} ${vbH}`}
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 h-full w-full"
              shapeRendering="crispEdges"
              style={{ touchAction: 'none' }}
              aria-label="O cais à noite"
              onPointerDown={(ev) => {
                if (etapa !== 'jogo') return;
                ev.preventDefault();
                desbloquear();
                ev.currentTarget.setPointerCapture?.(ev.pointerId);
                dedo.current = noMundo(ev);
              }}
              onPointerMove={(ev) => {
                if (dedo.current) dedo.current = noMundo(ev);
              }}
              onPointerUp={() => (dedo.current = null)}
              onPointerCancel={() => (dedo.current = null)}
              onLostPointerCapture={() => (dedo.current = null)}
            >
              {fixo}
              {/* as ondinhas do mar */}
              {Array.from({ length: 16 }, (_, k) => (
                <rect key={k} x={vx + ((k * 29 + j.t * 3) % vbW)} y={vy + 3 + ((k * 7) % Math.max(4, CAIS[0] - vy - 6))} width={3} height={0.6} fill="#2a4a7a" />
              ))}
              <Facho tr={tr} ang={j.ang} alerta={alerta} t={j.t} x0={vx} x1={vx + vbW} y0={vy} y1={vy + vbH} />
              <FarolPx x={tr.farol.x} y={tr.farol.y} pisca={pisca} t={j.t} />
              {sombraPerto && <rect x={sombraPerto.x - 3.5} y={sombraPerto.y - 3.5} width={7} height={7} fill="none" stroke="#ffe08a" strokeWidth={0.7} opacity={Math.floor(j.t * 5) % 2 ? 1 : 0.35} />}
              {/* o Octavius (visto de cima, como o cais) */}
              <g opacity={visto && Math.floor(j.t * 8) % 2 ? 0.4 : 1}>
                <rect x={j.x - 5} y={j.y + 5.5} width={10} height={1.2} fill="#000000" opacity={0.4} />
                <OctCima x={j.x} y={j.y} esq={esq} passo={j.andando ? Math.floor(j.t * 8) : 0} pulo={passoAnim * 0.5 + (etapa === 'venceu' ? Math.abs(Math.sin(j.t * 7)) * 3 : 0)} />
              </g>
              {/* a desconfiança do vigia: um olho que vai enchendo */}
              {j.susp > 0.02 && !visto && (
                <g>
                  <rect x={j.x - 4} y={j.y - 10.5} width={8} height={1.6} fill="#000000" opacity={0.75} />
                  <rect x={j.x - 4} y={j.y - 10.5} width={8 * Math.min(1, j.susp)} height={1.6} fill={j.susp > 0.6 ? '#ff5a4a' : '#ffd23a'} />
                </g>
              )}
              {aceso && !visto && !sombra && (
                <g fill="#ffffff">
                  <rect x={j.x - 1.6} y={j.y - 13.7} width={3.2} height={2.2} />
                  <rect x={j.x - 0.6} y={j.y - 13.2} width={1.2} height={1.2} fill="#000000" />
                </g>
              )}
            </svg>
            {visto && etapa === 'jogo' && <p className="pointer-events-none absolute inset-x-0 top-[38%] text-center font-pixel text-base text-[#ff5a4a] [text-shadow:2px_2px_0_#000] sm:text-2xl">VISTO!</p>}
            {trechoNovo && j.trecho > 0 && !visto && <p className="surgir pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 rounded bg-black/75 px-3 py-1 font-pixel text-sm text-[#4ef0dc] sm:text-lg">CAIS {j.trecho + 1}</p>}
            {sombraPerto && (
              <span className="piscar pointer-events-none absolute block w-[5%] min-w-6" style={{ left: `${((sombraPerto.x + 1 - vx) / vbW) * 100}%`, top: `${((sombraPerto.y - 2 - vy) / vbH) * 100}%` }} aria-hidden>
                <Icone nome="mao" className="w-full" />
              </span>
            )}
            {etapa === 'jogo' && j.trecho === 0 && j.tTrecho < 6.5 && !sombraPerto && (
              <span className="piscar pointer-events-none absolute block w-[5%] min-w-6" style={{ left: `${((j.x + 6 - vx) / vbW) * 100}%`, top: `${((j.y - 8 - vy) / vbH) * 100}%` }} aria-hidden>
                <Icone nome="mao" className="w-full" />
              </span>
            )}
            {etapa === 'venceu' && <VitoriaTreino titulo="O GUINCHO!" onFim={() => setEtapa('fim')} cor="#4ef0dc" />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O FAROL TE VIU"
                linha={j.motivo === 'andando' ? 'O FACHO VEM? PARE: ESTÁTUA ATÉ ELE PASSAR.' : j.motivo === 'parado' ? 'PARADO NA LUZ MUITO TEMPO? PROCURE UMA SOMBRA.' : 'LÂMPADA PISCANDO? CORRA PARA UMA SOMBRA.'}
                desenho={<DicaFarol />}
                onDeNovo={() => {
                  const nj = recomecarTrecho(jogoRef.current);
                  jogoRef.current = nj;
                  dedo.current = null;
                  setJogo(nj);
                  setEtapa('jogo');
                }}
              />
            )}
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Segure o clique (ou setas/WASD) para andar - solte e ele vira estátua - na sombra a luz não pega</p>}
    </div>
  );
}

/** A dica: o farol piscando, o facho, o caixote e o Octavius escondido na sombra dele. */
function DicaFarol() {
  return (
    <svg viewBox="0 0 60 30" className="h-[28cqh] w-auto" shapeRendering="crispEdges" aria-hidden>
      <rect width={60} height={30} fill="#4a3a28" />
      <rect width={60} height={6} fill="#0a1830" />
      {Array.from({ length: 14 }, (_, k) => (
        <rect key={k} x={8 + k * 3.2} y={4 + k * 1.6} width={3.2} height={3 + k * 0.5} fill="#fff0b0" opacity={k > 6 && k < 13 ? 0 : 0.34} />
      ))}
      <rect x={20} y={14} width={20} height={14} fill="#000000" opacity={0.42} />
      <ObstaculoPx o={{ x: 20, y: 10, w: 10, h: 8, tipo: 'caixote' }} />
      <g transform="translate(31 19) scale(0.7)">
        <OctCima x={0} y={0} passo={0} pulo={0} />
      </g>
      <FarolPx x={6} y={4} pisca t={0} />
    </svg>
  );
}
