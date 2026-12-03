import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ehGiravel, FASES, girar, resolver, tracar } from '@/game/historia/minigames/espelhos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';

/**
 * FEIXE DE SOL (refeito em 03/12/2026; eram os "espelhos"): o sol (ou as tochas, no eclipse) entra
 * pela borda, o feixe aparece desenhado, e você gira os espelhos de bronze até acender todos os
 * alvos. Cada toque gira 1/8 de volta (4 posições): inclinado desvia, deitado deixa passar, de frente
 * para. Espelhos parafusados não giram; cristais dividem a luz. As regras aparecem em desenhos, no
 * canto, só das peças que estão no tabuleiro. Lógica em game/historia/minigames/espelhos.ts.
 */

const ALVO: Record<number, NomeIcone> = { 1: 'brasa', 2: 'engrenagem', 3: 'estrela' };
const ANGULO: Record<string, number> = { '/': -45, '-': 0, '\\': 45, '|': 90, f: -45, g: 45 };

/** O que o povo trouxe no eclipse: escudo, bandeja ou panela. Nos outros níveis, espelho de bronze. */
type Peca = 'bronze' | 'escudo' | 'bandeja' | 'panela' | 'fixo';
const pecaDe = (nivel: number, x: number, y: number, fixo: boolean): Peca => (fixo ? 'fixo' : nivel === 3 ? (['escudo', 'bandeja', 'panela'] as const)[(x * 2 + y) % 3]! : 'bronze');

/** O espelho, deitado (0 grau): o tabuleiro gira ele. Em pixels (retângulos). */
function Espelho({ peca }: { peca: Peca }) {
  switch (peca) {
    case 'escudo':
      return (
        <g>
          <rect x={-0.44} y={-0.1} width={0.88} height={0.2} fill="#8a1a1a" stroke="#3a0808" strokeWidth={0.03} />
          <rect x={-0.44} y={-0.1} width={0.88} height={0.06} fill="#f2c14e" />
          <rect x={-0.08} y={-0.16} width={0.16} height={0.32} fill="#f2c14e" stroke="#5a3a08" strokeWidth={0.03} />
        </g>
      );
    case 'bandeja':
      return (
        <g>
          <rect x={-0.42} y={-0.07} width={0.84} height={0.14} fill="#e8eef4" stroke="#5a6470" strokeWidth={0.03} />
          <rect x={-0.48} y={-0.04} width={0.06} height={0.08} fill="#9aa4b0" />
          <rect x={0.42} y={-0.04} width={0.06} height={0.08} fill="#9aa4b0" />
        </g>
      );
    case 'panela':
      return (
        <g>
          <rect x={-0.36} y={-0.1} width={0.72} height={0.2} fill="#c86a3a" stroke="#3a1a08" strokeWidth={0.03} />
          <rect x={-0.36} y={-0.1} width={0.72} height={0.05} fill="#ffb07a" />
          <rect x={-0.06} y={0.1} width={0.12} height={0.3} fill="#2a1a10" />
        </g>
      );
    case 'fixo':
      return (
        <g>
          <rect x={-0.42} y={-0.07} width={0.84} height={0.14} fill="#8a7a5a" stroke="#3a2008" strokeWidth={0.03} />
          <rect x={-0.3} y={-0.04} width={0.08} height={0.08} fill="#1a1008" />
          <rect x={0.22} y={-0.04} width={0.08} height={0.08} fill="#1a1008" />
        </g>
      );
    default:
      return (
        <g>
          <rect x={-0.42} y={-0.07} width={0.84} height={0.14} fill="#e8b04a" stroke="#3a2008" strokeWidth={0.03} />
          <rect x={-0.36} y={-0.07} width={0.72} height={0.04} fill="#fff0b0" />
        </g>
      );
  }
}

/** Base embaixo do espelho: quadrada, em pixel. */
function Base({ fixo }: { fixo: boolean }) {
  return <rect x={-0.34} y={-0.34} width={0.68} height={0.68} fill={fixo ? '#2a2018' : '#5a3a1a'} stroke={fixo ? '#1a1008' : '#c8962a'} strokeWidth={0.04} />;
}

/** Um desenho pequeno da legenda (as regras sem texto). */
function Mini({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <span className="flex items-center gap-1 rounded bg-black/65 px-1 py-0.5" role="img" aria-label={rotulo}>
      {children}
    </span>
  );
}

export function FeixeSol({ lugar, antes, depois, nivel = 1, titulo, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; titulo?: string; onFim: () => void }) {
  const fases = FASES[nivel] ?? FASES[1]!;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const fase = fases[n]!;
  const [grade, setGrade] = useState(fase.grade);
  const [giros, setGiros] = useState<Record<string, number>>({});
  const [toques, setToques] = useState(0);
  const [acendeu, setAcendeu] = useState(false);
  const toqueTela = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  useEffect(() => {
    setGrade(fases[n]!.grade);
    setGiros({});
    setToques(0);
    setAcendeu(false);
  }, [n]);

  const h = grade.length;
  const w = grade[0]!.length;
  // a borda só existe do lado onde há uma fonte de luz (sobra mais tela para as casas)
  const oe = fase.fontes.some((f) => f.x < 0) ? 1 : 0;
  const od = fase.fontes.some((f) => f.x >= w) ? 1 : 0;
  const oc = fase.fontes.some((f) => f.y < 0) ? 1 : 0;
  const ob = fase.fontes.some((f) => f.y >= h) ? 1 : 0;
  const W = w + oe + od;
  const Hh = h + oc + ob;
  const trajeto = useMemo(() => tracar(grade, fase.fontes), [grade, fase]);
  const minimo = useMemo(() => resolver(fase).minimo, [fase]);
  const tudo = trajeto.acesos.size === trajeto.alvos;
  const fonteIcone: NomeIcone = nivel === 3 ? 'fogo' : 'sol';
  const todas = fase.grade.join('');
  const temFixo = /[fg]/.test(todas);
  const temCristal = /[pq]/.test(todas);

  useEffect(() => {
    if (!tudo || acendeu || etapa !== 'jogo') return;
    setAcendeu(true);
    tocar('fanfarra');
    const id = window.setTimeout(() => {
      if (n + 1 < fases.length) setN(n + 1);
      else setEtapa('fim');
    }, 1700);
    return () => window.clearTimeout(id);
  }, [tudo, etapa]);

  const toque = (x: number, y: number) => {
    if (acendeu) return;
    desbloquear();
    const nova = girar(grade, x, y);
    const antesAcesos = trajeto.acesos.size;
    const depoisAcesos = tracar(nova, fase.fontes).acesos.size;
    setGrade(nova);
    setGiros((g) => ({ ...g, [`${x},${y}`]: (g[`${x},${y}`] ?? 0) + 1 }));
    setToques((t) => t + 1);
    tocar(depoisAcesos > antesAcesos ? 'selecionar' : 'escudoMetal');
  };
  const pos = (x: number, y: number) => ({ left: `${((x + oe) / W) * 100}%`, top: `${((y + oc) / Hh) * 100}%`, width: `${100 / W}%`, height: `${100 / Hh}%` });
  const icoAlvo = ALVO[nivel] ?? 'estrela';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]" title={titulo}>
          {fase.nome} - {n + 1}/{fases.length}
        </p>
        <span className="shrink-0 font-pixel text-[8px] text-[#f4e2b4]">
          GIROS {toques} {minimo < Infinity && <span className="opacity-60">(MENOS: {minimo})</span>}
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div
            className="absolute inset-0 z-[5] flex items-center bg-[#120c08]/85"
            style={{ containerType: 'size', padding: toqueTela ? '2.3rem 6.6rem 0.5rem' : '0.6rem 5.5rem 0.6rem' }}
          >
            <div className="relative mx-auto" style={{ width: `min(100cqw, ${(W / Hh) * 100}cqh)`, aspectRatio: `${W} / ${Hh}` }}>
              <svg viewBox={`${-oe} ${-oc} ${W} ${Hh}`} className="absolute inset-0 h-full w-full" aria-hidden>
                {/* o chão de pedra */}
                {grade.map((l, y) =>
                  [...l].map((_, x) => <rect key={`${x}-${y}`} x={x + 0.03} y={y + 0.03} width={0.94} height={0.94} fill={(x + y) % 2 ? '#3a2e24' : '#43362a'} />),
                )}
                {/* a luz */}
                <g strokeLinecap="square">
                  {trajeto.segmentos.map(([x1, y1, x2, y2], k) => (
                    <g key={k}>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ffe08a" strokeOpacity={0.25} strokeWidth={0.42} />
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff6c8" strokeWidth={0.1} strokeDasharray="0.3 0.15">
                        <animate attributeName="stroke-dashoffset" from="0.9" to="0" dur="0.6s" repeatCount="indefinite" />
                      </line>
                    </g>
                  ))}
                </g>
                {/* pedras, espelhos e cristais */}
                {grade.map((l, y) =>
                  [...l].map((c, x) => {
                    const cx = x + 0.5;
                    const cy = y + 0.5;
                    if (c === '#')
                      return (
                        <g key={`${x}-${y}`} shapeRendering="crispEdges">
                          <rect x={x + 0.1} y={y + 0.15} width={0.8} height={0.72} fill="#6a6a72" stroke="#1a1a20" strokeWidth={0.05} />
                          <rect x={x + 0.22} y={y + 0.24} width={0.3} height={0.14} fill="#8a8a94" />
                        </g>
                      );
                    if (c in ANGULO) {
                      const fixo = c === 'f' || c === 'g';
                      const ini = fase.grade[y]![x]!;
                      const ang = fixo ? ANGULO[c]! : (ANGULO[ini] ?? 0) + 45 * (giros[`${x},${y}`] ?? 0);
                      return (
                        <g key={`${x}-${y}`} transform={`translate(${cx} ${cy})`}>
                          <Base fixo={fixo} />
                          <g style={{ transform: `rotate(${ang}deg)`, transition: 'transform 160ms ease-out' }}>
                            <Espelho peca={pecaDe(nivel, x, y, fixo)} />
                          </g>
                        </g>
                      );
                    }
                    if (c === 'p' || c === 'q')
                      return (
                        <g key={`${x}-${y}`}>
                          <path d={`M${cx} ${cy - 0.4} L${cx + 0.4} ${cy} L${cx} ${cy + 0.4} L${cx - 0.4} ${cy} Z`} fill="#7ad0ff" fillOpacity={0.55} stroke="#c8f0ff" strokeWidth={0.04} />
                          <line x1={cx - 0.28} y1={cy + (c === 'p' ? 0.28 : -0.28)} x2={cx + 0.28} y2={cy + (c === 'p' ? -0.28 : 0.28)} stroke="#ffffff" strokeWidth={0.05} />
                        </g>
                      );
                    return null;
                  }),
                )}
              </svg>
              {/* as fontes de luz */}
              {fase.fontes.map((f, k) => (
                <div key={k} className="absolute flex items-center justify-center p-[1%]" style={pos(f.x, f.y)}>
                  <Icone nome={fonteIcone} className="w-[80%]" />
                </div>
              ))}
              {/* os alvos */}
              {grade.map((l, y) =>
                [...l].map((c, x) =>
                  c === 'A' ? (
                    <div key={`a${x}-${y}`} className="absolute flex items-center justify-center" style={pos(x, y)}>
                      <span className={`absolute inset-[8%] ${trajeto.acesos.has(`${x},${y}`) ? 'bg-[#ffe08a]/50 shadow-[0_0_14px_#ffe08a]' : 'bg-black/40'}`} />
                      <Icone nome={icoAlvo} className={`relative w-[62%] ${trajeto.acesos.has(`${x},${y}`) ? 'respirar' : 'opacity-50 grayscale'}`} />
                    </div>
                  ) : null,
                ),
              )}
              {/* os toques nos espelhos que giram */}
              {grade.map((l, y) =>
                [...l].map((c, x) =>
                  ehGiravel(c) ? (
                    <button
                      key={`b${x}-${y}`}
                      type="button"
                      onClick={() => toque(x, y)}
                      aria-label={`Girar o espelho da coluna ${x + 1}, linha ${y + 1}`}
                      className="absolute outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] active:bg-[#ffe08a]/20"
                      style={pos(x, y)}
                    />
                  ) : null,
                ),
              )}
              {acendeu && (
                <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/80 px-3 py-1 font-pixel text-[11px] text-[#ffe08a]">
                  ACENDEU! {toques <= minimo && 'DO JEITO MAIS CURTO!'}
                </span>
              )}
            </div>
            {/* os alvos acesos e as regras, em desenhos, só das peças que estão no tabuleiro */}
            <div className="absolute bottom-2 left-2 flex flex-col items-start gap-1" style={{ maxWidth: '8rem' }}>
              <Mini rotulo={`${trajeto.acesos.size} de ${trajeto.alvos} acesos`}>
                {Array.from({ length: trajeto.alvos }, (_, k) => (
                  <Icone key={k} nome={icoAlvo} className={`w-4 sm:w-5 lg:w-7 ${k < trajeto.acesos.size ? '' : 'opacity-40 grayscale'}`} />
                ))}
              </Mini>
              <Mini rotulo="Toque no espelho para girar">
                <Icone nome="mao" className="w-4 sm:w-5 lg:w-7" />
                <svg viewBox="-0.5 -0.5 1 1" className="w-5 sm:w-6 lg:w-8" aria-hidden>
                  <Base fixo={false} />
                  <g transform="rotate(-45)">
                    <Espelho peca={nivel === 3 ? 'escudo' : 'bronze'} />
                  </g>
                </svg>
              </Mini>
              {temFixo && (
                <Mini rotulo="Espelho parafusado: não gira">
                  <svg viewBox="-0.5 -0.5 1 1" className="w-5 sm:w-6 lg:w-8" aria-hidden>
                    <Base fixo />
                    <g transform="rotate(45)">
                      <Espelho peca="fixo" />
                    </g>
                  </svg>
                  <Icone nome="cadeado" className="w-4 sm:w-5 lg:w-7" />
                </Mini>
              )}
              {temCristal && (
                <Mini rotulo="Cristal: divide a luz em duas">
                  <svg viewBox="0 0 3 2" className="w-10 sm:w-12 lg:w-16" aria-hidden>
                    <line x1={0} y1={1.5} x2={3} y2={1.5} stroke="#ffe08a" strokeWidth={0.18} />
                    <line x1={1} y1={1.5} x2={1} y2={0} stroke="#ffe08a" strokeWidth={0.18} />
                    <path d="M1 1.1 L1.4 1.5 L1 1.9 L0.6 1.5 Z" fill="#7ad0ff" stroke="#c8f0ff" strokeWidth={0.06} />
                  </svg>
                </Mini>
              )}
            </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      {etapa === 'jogo' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setGrade(fase.grade);
              setGiros({});
              setToques(0);
            }}
            className="controle-toque rounded-lg border-2 border-[#8a5a2a] bg-black/55 px-3 py-2 font-pixel text-[9px] text-[#f4e2b4]"
            aria-label="Desfazer tudo"
          >
            <Icone nome="voltar" className="mx-auto w-5" />
            DESFAZER
          </button>
        </div>
      )}
    </div>
  );
}
