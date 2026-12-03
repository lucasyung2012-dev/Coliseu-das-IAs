import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import {
  ALTURA,
  ALVOS,
  direcaoDoAlvo,
  estrelas,
  GRUPOS,
  LARGURA,
  LENTE,
  LINHAS,
  novoJogo,
  NUVENS,
  nuvemX,
  passo,
  resta,
  TAM,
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
 * aparecem. As parecidas (falsas) quebram o foco e a noite anda. A Lumen aponta o caminho.
 * Lógica em game/historia/minigames/luneta.ts.
 */

/** As estrelas do fundo (fixas, sempre as mesmas), longe dos grupos para não confundir a forma. */
function estrelasDoFundo() {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const out: { x: number; y: number; r: number; o: number; pisca: boolean }[] = [];
  while (out.length < 420) {
    const x = rnd() * LARGURA;
    const y = rnd() * (ALTURA - 14);
    const r = rnd();
    if (GRUPOS.some((g) => Math.hypot(g.x - x, g.y - y) < TAM * 0.75) && r > 0.15) continue;
    out.push({ x, y, r: 0.18 + r * r * 0.45, o: 0.35 + rnd() * 0.5, pisca: rnd() < 0.08 });
  }
  return out;
}

const Fundo = memo(function Fundo() {
  const pts = useMemo(estrelasDoFundo, []);
  return (
    <g>
      {/* a Via Láctea */}
      <path d={`M0 ${ALTURA * 0.9} Q${LARGURA * 0.4} ${ALTURA * 0.2} ${LARGURA} ${ALTURA * 0.05}`} stroke="#8aa0ff" strokeOpacity="0.07" strokeWidth="34" fill="none" />
      <path d={`M0 ${ALTURA * 0.9} Q${LARGURA * 0.4} ${ALTURA * 0.2} ${LARGURA} ${ALTURA * 0.05}`} stroke="#c8d0ff" strokeOpacity="0.05" strokeWidth="14" fill="none" />
      {pts.map((p, k) => (
        <circle key={k} cx={p.x} cy={p.y} r={p.r} fill="#e8ecff" opacity={p.o}>
          {p.pisca && <animate attributeName="opacity" values={`${p.o};0.1;${p.o}`} dur={`${2 + (k % 5) * 0.6}s`} repeatCount="indefinite" />}
        </circle>
      ))}
    </g>
  );
});

/** O horizonte: morros, a cidade e o Coliseu embaixo do alinhamento. */
const Horizonte = memo(function Horizonte() {
  const y0 = ALTURA - 14;
  const arcos = Array.from({ length: 8 }, (_, k) => 236 + k * 4.2);
  return (
    <g>
      <path d={`M0 ${y0 + 4} Q40 ${y0 - 4} 80 ${y0 + 2} T160 ${y0} T240 ${y0 + 3} T${LARGURA} ${y0 - 2} L${LARGURA} ${ALTURA} L0 ${ALTURA} Z`} fill="#06070f" />
      {/* casinhas e o observatório */}
      {[30, 52, 70, 120, 140, 190, 300].map((x, k) => (
        <rect key={x} x={x} y={y0 - 3 - (k % 3)} width={5 + (k % 2) * 3} height={8} fill="#06070f" />
      ))}
      <path d={`M150 ${y0 + 1} L150 ${y0 - 6} Q154 ${y0 - 11} 158 ${y0 - 6} L158 ${y0 + 1} Z`} fill="#06070f" />
      {/* o Coliseu */}
      <path d={`M232 ${y0 + 4} L232 ${y0 - 9} Q252 ${y0 - 13} 272 ${y0 - 9} L272 ${y0 + 4} Z`} fill="#0a0b16" />
      {arcos.map((x) => (
        <rect key={x} x={x} y={y0 - 7} width="2" height="3" rx="1" fill="#f2c14e" opacity="0.25" />
      ))}
      {arcos.map((x) => (
        <rect key={`b${x}`} x={x} y={y0 - 2.5} width="2" height="3" rx="1" fill="#f2c14e" opacity="0.18" />
      ))}
    </g>
  );
});

function Nuvens({ t }: { t: number }) {
  return (
    <g>
      {NUVENS.map((n, k) => {
        const x = nuvemX(n, t);
        return (
          <g key={k} opacity="0.92">
            <ellipse cx={x} cy={n.y} rx={n.rx} ry={n.ry} fill="#1c2034" />
            <ellipse cx={x - n.rx * 0.4} cy={n.y - n.ry * 0.5} rx={n.rx * 0.55} ry={n.ry * 0.7} fill="#232840" />
            <ellipse cx={x + n.rx * 0.35} cy={n.y - n.ry * 0.3} rx={n.rx * 0.5} ry={n.ry * 0.6} fill="#262b44" />
          </g>
        );
      })}
    </g>
  );
}

/** Os grupos de estrelas (brilhando) e as linhas das constelações já achadas. */
function Grupos({ j }: { j: Jogo }) {
  return (
    <g>
      {GRUPOS.map((g) => {
        const es = estrelas(g);
        const achado = g.alvo !== null && g.alvo < j.achados;
        const falsa = j.falsasVistas.includes(g.id);
        const focando = j.foco?.id === g.id ? j.foco.prog : 0;
        const linhas = LINHAS[g.id];
        return (
          <g key={g.id}>
            {linhas &&
              (achado || focando > 0) &&
              linhas.map(([a, b], k) => {
                const [x1, y1] = es[a]!;
                const [x2, y2] = es[b]!;
                const len = Math.hypot(x2 - x1, y2 - y1);
                return (
                  <line
                    key={k}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#ffe08a"
                    strokeWidth="0.5"
                    strokeOpacity={achado ? 0.75 : 0.5}
                    strokeDasharray={achado ? undefined : `${len * focando} ${len}`}
                  />
                );
              })}
            {!linhas && focando > 0 && <circle cx={g.x} cy={g.y} r={TAM * 0.7} fill="none" stroke="#ff8a7a" strokeWidth="0.4" strokeDasharray={`${focando * 100} 200`} opacity="0.6" />}
            {es.map(([x, y], k) => (
              <g key={k}>
                <circle cx={x} cy={y} r={2.2} fill={achado ? '#ffe08a' : falsa ? '#ff7a6a' : '#cfe0ff'} opacity={falsa ? 0.08 : 0.15} />
                <circle cx={x} cy={y} r={0.85} fill={achado ? '#fff0b0' : falsa ? '#c86a60' : '#ffffff'} />
              </g>
            ))}
            {falsa && (
              <g stroke="#ff5a4a" strokeWidth="0.8" opacity="0.7">
                <line x1={g.x - 3} y1={g.y - 3} x2={g.x + 3} y2={g.y + 3} />
                <line x1={g.x + 3} y1={g.y - 3} x2={g.x - 3} y2={g.y + 3} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** O desenho do mapa do Helios (as linhas da constelação que falta). */
function DesenhoDoMapa({ id }: { id: string }) {
  const g = GRUPOS.find((x) => x.id === id)!;
  return (
    <svg viewBox="-12 -12 124 124" className="h-full w-full" aria-hidden>
      {LINHAS[id]!.map(([a, b], k) => (
        <line key={k} x1={g.forma[a]![0] * 100} y1={g.forma[a]![1] * 100} x2={g.forma[b]![0] * 100} y2={g.forma[b]![1] * 100} stroke="#5a3418" strokeWidth="4" />
      ))}
      {g.forma.map(([x, y], k) => (
        <circle key={k} cx={x * 100} cy={y * 100} r="9" fill="#2a1a40" stroke="#5a3418" strokeWidth="2" />
      ))}
    </svg>
  );
}

export function Luneta({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();
  const teclas = useRef({ e: false, d: false, c: false, b: false });
  const arrasto = useRef({ ax: 0, ay: 0 });
  const dedo = useRef<{ id: number; x: number; y: number } | null>(null);
  const [dica, setDica] = useState(-99);
  const [toque, setToque] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => e && setTela({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);

  // o mapa e a Lumen ficam numa coluna à esquerda; a lente fica no centro do resto (não embaixo deles)
  const coluna = Math.min(150, Math.max(84, tela.w * 0.19));
  const larguraLivre = tela.w - coluna;
  const diametro = Math.min(larguraLivre * 0.94, tela.h * 0.86);
  const centroX = coluna + larguraLivre / 2; // em pixels, onde fica o centro da lente
  const escala = diametro / (2 * LENTE); // pixels por unidade do céu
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
        pedirDica();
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
      setJogo(novo);
      if (novo.fim === 'achou') {
        window.setTimeout(() => setEtapa('fim'), 2200);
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

  const noite = resta(jogo);
  const ceu = noite > 0.3 ? '#070b20' : noite > 0.12 ? '#141838' : '#2a2448';
  const achouAgora = jogo.avisos.find((a) => a.tipo === 'achou' && jogo.t - a.t < 2);
  const falsaAgora = jogo.avisos.find((a) => a.tipo === 'falsa' && jogo.t - a.t < 2);
  const nuvemAgora = jogo.avisos.find((a) => a.tipo === 'nuvem' && jogo.t - a.t < 1.6);
  const alvo = ALVOS[Math.min(jogo.achados, ALVOS.length - 1)]!;
  const nomeAlvo = GRUPOS.find((g) => g.id === alvo)!.nome;
  const focoProg = jogo.foco?.prog ?? 0;
  const vb = `${jogo.cx - centroX / escala} ${jogo.cy - tela.h / 2 / escala} ${tela.w / escala} ${tela.h / escala}`;
  const r = LENTE;
  const dir = direcaoDoAlvo(jogo);

  const onDown = (ev: React.PointerEvent) => {
    desbloquear();
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    dedo.current = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
  };
  const onMove = (ev: React.PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    arrasto.current.ax -= (ev.clientX - d.x) / escala;
    arrasto.current.ay -= (ev.clientY - d.y) / escala;
    d.x = ev.clientX;
    d.y = ev.clientY;
  };
  const onUp = () => (dedo.current = null);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
          A LUNETA - {Math.min(jogo.achados + 1, ALVOS.length)}/{ALVOS.length} - ACHE {nomeAlvo}
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Falta ${Math.round(noite * 100)}% da noite`}>
          <Icone nome="lua" className="inline-block w-3.5 align-middle" />
          <span className="block h-2 w-16 overflow-hidden rounded-full bg-[#2a2448] sm:w-24">
            <span className={`block h-full ${noite < 0.2 ? 'bg-[#ff9a5a]' : 'bg-[#9fb4ff]'}`} style={{ width: `${noite * 100}%` }} />
          </span>
          <Icone nome="sol" className="inline-block w-3.5 align-middle opacity-60" />
        </span>
      </div>
      <Palco lugar={lugar} className={falsaAgora && jogo.t - falsaAgora.t < 0.4 ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div
            ref={caixa}
            className="absolute inset-0 z-[5] cursor-grab touch-none select-none overflow-hidden bg-[#1a120c] active:cursor-grabbing"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <svg viewBox={vb} className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <clipPath id="luneta-lente">
                  <circle cx={jogo.cx} cy={jogo.cy} r={r} />
                </clipPath>
                <radialGradient id="luneta-borda">
                  <stop offset="80%" stopColor="#000" stopOpacity="0" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
                </radialGradient>
                <linearGradient id="luneta-aurora" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff9a5a" stopOpacity="0" />
                  <stop offset="100%" stopColor="#ff9a5a" stopOpacity={Math.max(0, 0.5 - noite)} />
                </linearGradient>
              </defs>
              {/* o céu a olho nu, fraquinho, em volta da luneta */}
              <g opacity="0.3">
                <rect x={-400} y={-400} width={LARGURA + 800} height={ALTURA + 800} fill="#05060c" />
                <Fundo />
                <Grupos j={jogo} />
                <Horizonte />
              </g>
              <rect x={-400} y={-400} width={LARGURA + 800} height={ALTURA + 800} fill="#05060c" opacity="0.35" />
              <g clipPath="url(#luneta-lente)">
                <rect x={-50} y={-50} width={LARGURA + 100} height={ALTURA + 100} fill={ceu} />
                <rect x={-50} y={ALTURA * 0.5} width={LARGURA + 100} height={ALTURA * 0.5 + 50} fill="url(#luneta-aurora)" />
                <Fundo />
                <Grupos j={jogo} />
                <Nuvens t={jogo.t} />
                <Horizonte />
                <circle cx={jogo.cx} cy={jogo.cy} r={r} fill="url(#luneta-borda)" />
                {/* a mira */}
                <g stroke="#ffe08a" strokeOpacity="0.25" strokeWidth="0.25">
                  <line x1={jogo.cx - 4} y1={jogo.cy} x2={jogo.cx - 1.5} y2={jogo.cy} />
                  <line x1={jogo.cx + 1.5} y1={jogo.cy} x2={jogo.cx + 4} y2={jogo.cy} />
                  <line x1={jogo.cx} y1={jogo.cy - 4} x2={jogo.cx} y2={jogo.cy - 1.5} />
                  <line x1={jogo.cx} y1={jogo.cy + 1.5} x2={jogo.cx} y2={jogo.cy + 4} />
                </g>
              </g>
              {/* o tubo de latão em volta da lente */}
              <circle cx={jogo.cx} cy={jogo.cy} r={r + 1.6} fill="none" stroke="#8a5a2a" strokeWidth="3.2" />
              <circle cx={jogo.cx} cy={jogo.cy} r={r + 0.4} fill="none" stroke="#e8b04a" strokeWidth="0.8" />
              <circle cx={jogo.cx} cy={jogo.cy} r={r + 3} fill="none" stroke="#c8862a" strokeWidth="0.6" />
              {/* o foco enchendo */}
              {focoProg > 0 && (
                <circle
                  cx={jogo.cx}
                  cy={jogo.cy}
                  r={r + 1.6}
                  fill="none"
                  stroke={GRUPOS.find((g) => g.id === jogo.foco?.id)?.alvo === null ? '#ff7a6a' : '#ffe08a'}
                  strokeWidth="1.6"
                  strokeDasharray={`${focoProg * 2 * Math.PI * (r + 1.6)} 999`}
                  transform={`rotate(-90 ${jogo.cx} ${jogo.cy})`}
                />
              )}
              {/* a dica da Lumen: uma seta na borda da lente */}
              {mostrandoDica && (
                <g transform={`translate(${jogo.cx} ${jogo.cy}) rotate(${dir}) translate(${r - 5} 0)`}>
                  <path d="M0 -2.4 L3.4 0 L0 2.4 Z" fill="#9fe8ff">
                    <animateTransform attributeName="transform" type="translate" values="-1 0;1 0;-1 0" dur="0.6s" repeatCount="indefinite" />
                  </path>
                </g>
              )}
            </svg>
            {/* a coluna da esquerda: o mapa do Helios (a constelação da vez) e a Lumen */}
            <div className="pointer-events-none absolute bottom-2 left-2 z-[6] flex flex-col items-center justify-between gap-2" style={{ width: coluna - 12, top: '3.2rem' }}>
              <div className="flex w-full flex-col items-center gap-1 rounded border-2 border-[#5a3418] bg-[#e8d3a0] p-1 shadow-[0_3px_0_#140c08]" aria-label={`O mapa: ${nomeAlvo}`}>
                <div className="aspect-square w-full max-w-[6.5rem]">
                  <DesenhoDoMapa id={alvo} />
                </div>
                <span className="inline-flex gap-1" aria-label={`${jogo.achados} de ${ALVOS.length} achadas`}>
                  {ALVOS.map((id, k) => (
                    <span key={id} className={k < jogo.achados ? '' : 'opacity-30 grayscale'}>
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
                className="pointer-events-auto flex w-[80%] max-w-[5.5rem] flex-col items-center rounded-lg border-2 border-[#5a8aa0] bg-black/50 p-1"
              >
                <div className={mostrandoDica || achouAgora ? 'pulos-vitoria' : 'respirar'}>
                  <Retrato quem="lumen" />
                </div>
                <span className="font-pixel text-[9px] text-[#9fe8ff]">DICA{!toque && ' (L)'}</span>
              </button>
            </div>
            {(achouAgora || falsaAgora || nuvemAgora || mostrandoDica) && (
              <p
                style={{ left: centroX }}
                className={`pointer-events-none absolute top-[8%] z-[7] max-w-[70%] -translate-x-1/2 rounded px-2 py-1 text-center font-pixel text-[9px] sm:text-[10px] ${
                  achouAgora ? 'bg-black/70 text-[#ffe08a]' : falsaAgora ? 'bg-[#3a1010]/85 text-[#ffb0a0]' : 'bg-black/70 text-[#9fe8ff]'
                }`}
              >
                {achouAgora
                  ? jogo.fim
                    ? 'TRÊS ESTRELAS SOBRE O COLISEU!'
                    : `${GRUPOS.find((g) => g.id === achouAgora.id)!.nome}! UUH!`
                  : falsaAgora
                    ? 'UH-UH! PARECIDA, MAS NÃO É. A NOITE ANDOU.'
                    : nuvemAgora
                      ? 'UMA NUVEM NA FRENTE. ESPERE ELA PASSAR.'
                      : 'UUH! (A Lumen aponta com a asa.)'}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff9a5a]">AMANHECEU</p>
                <p className="max-w-sm text-sm text-white/80">Com o sol, as estrelas somem. Dica: as falsas têm uma estrela fora do lugar. Compare com o mapa antes de segurar.</p>
                <button
                  type="button"
                  autoFocus
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={() => {
                    setJogo(novoJogo());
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
