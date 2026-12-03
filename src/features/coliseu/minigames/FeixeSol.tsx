import { useEffect, useMemo, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ehGiravel, FASES, girar, resolver, tracar } from '@/game/historia/minigames/espelhos';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';

/**
 * FEIXE DE SOL (refeito em 03/12/2026; eram os "espelhos"): o sol (ou as tochas, no eclipse) entra
 * pela borda, o feixe aparece desenhado, e você gira os espelhos de bronze até acender todos os
 * alvos. Espelhos parafusados não giram; cristais dividem a luz. Lógica em
 * game/historia/minigames/espelhos.ts.
 */

const ALVO: Record<number, { icone: NomeIcone; nome: string }> = {
  1: { icone: 'brasa', nome: 'O CARVÃO DA FORJA' },
  2: { icone: 'engrenagem', nome: 'AS RODAS DA COMPORTA' },
  3: { icone: 'estrela', nome: 'OS CRISTAIS DA PLATEIA' },
};

export function FeixeSol({ lugar, antes, depois, nivel = 1, titulo, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; nivel?: number; titulo?: string; onFim: () => void }) {
  const fases = FASES[nivel] ?? FASES[1]!;
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [n, setN] = useState(0);
  const fase = fases[n]!;
  const [grade, setGrade] = useState(fase.grade);
  const [toques, setToques] = useState(0);
  const [acendeu, setAcendeu] = useState(false);
  useEffect(() => {
    setGrade(fases[n]!.grade);
    setToques(0);
    setAcendeu(false);
  }, [n]);

  const h = grade.length;
  const w = grade[0]!.length;
  const W = w + 2;
  const Hh = h + 2;
  const trajeto = useMemo(() => tracar(grade, fase.fontes), [grade, fase]);
  const minimo = useMemo(() => resolver(fase).minimo, [fase]);
  const tudo = trajeto.acesos.size === trajeto.alvos;
  const fonteIcone: NomeIcone = nivel === 3 ? 'fogo' : 'sol';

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
    setToques((t) => t + 1);
    tocar(depoisAcesos > antesAcesos ? 'selecionar' : 'escudoMetal');
  };
  const pos = (x: number, y: number) => ({ left: `${((x + 1) / W) * 100}%`, top: `${((y + 1) / Hh) * 100}%`, width: `${100 / W}%`, height: `${100 / Hh}%` });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">
          {titulo ?? 'FEIXE DE SOL'} · {n + 1}/{fases.length} · {fase.nome}
        </p>
        <span className="shrink-0 font-pixel text-[8px] text-[#f4e2b4]">
          GIROS {toques} {minimo < Infinity && <span className="opacity-60">(DÁ COM {minimo})</span>}
        </span>
      </div>
      <Palco lugar={lugar}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div className="absolute inset-0 z-[5] flex items-center bg-[#120c08]/85 px-2 pb-6 pt-14 sm:pt-10" style={{ containerType: 'size' }}>
            <div className="relative mx-auto" style={{ width: `min(100cqw, ${(W / Hh) * 100}cqh)`, aspectRatio: `${W} / ${Hh}` }}>
              <svg viewBox={`-1 -1 ${W} ${Hh}`} className="absolute inset-0 h-full w-full" aria-hidden>
                {/* o chão de pedra */}
                {grade.map((l, y) =>
                  [...l].map((_, x) => <rect key={`${x}-${y}`} x={x + 0.03} y={y + 0.03} width={0.94} height={0.94} rx={0.08} fill={(x + y) % 2 ? '#3a2e24' : '#43362a'} />),
                )}
                {/* a luz */}
                <g strokeLinecap="round">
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
                        <g key={`${x}-${y}`}>
                          <rect x={x + 0.1} y={y + 0.15} width={0.8} height={0.72} rx={0.2} fill="#6a6a72" stroke="#1a1a20" strokeWidth={0.05} />
                          <rect x={x + 0.22} y={y + 0.24} width={0.3} height={0.14} rx={0.06} fill="#8a8a94" />
                        </g>
                      );
                    if (c === '/' || c === '\\' || c === 'f' || c === 'g') {
                      const barra = c === '/' || c === 'f';
                      const fixo = c === 'f' || c === 'g';
                      return (
                        <g key={`${x}-${y}`}>
                          <circle cx={cx} cy={cy} r={0.34} fill={fixo ? '#2a2018' : '#5a3a1a'} stroke={fixo ? '#1a1008' : '#c8962a'} strokeWidth={0.04} />
                          <g style={{ transform: `rotate(${barra ? -45 : 45}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'transform 180ms ease-out' }}>
                            <rect x={cx - 0.42} y={cy - 0.07} width={0.84} height={0.14} rx={0.04} fill={fixo ? '#8a7a5a' : '#e8b04a'} stroke="#3a2008" strokeWidth={0.03} />
                          </g>
                          {fixo && [-1, 1].map((s) => <circle key={s} cx={cx + s * 0.24} cy={cy + s * 0.24} r={0.04} fill="#1a1008" />)}
                        </g>
                      );
                    }
                    if (c === 'p' || c === 'q')
                      return (
                        <g key={`${x}-${y}`}>
                          <path d={`M${cx} ${cy - 0.4} L${cx + 0.4} ${cy} L${cx} ${cy + 0.4} L${cx - 0.4} ${cy} Z`} fill="#7ad0ff" fillOpacity={0.55} stroke="#c8f0ff" strokeWidth={0.04} />
                          <line x1={cx + (c === 'p' ? -0.28 : -0.28)} y1={cy + (c === 'p' ? 0.28 : -0.28)} x2={cx + 0.28} y2={cy + (c === 'p' ? -0.28 : 0.28)} stroke="#ffffff" strokeWidth={0.05} />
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
                      <span className={`absolute inset-[8%] rounded-full ${trajeto.acesos.has(`${x},${y}`) ? 'bg-[#ffe08a]/50 shadow-[0_0_14px_#ffe08a]' : 'bg-black/40'}`} />
                      <Icone nome={ALVO[nivel]?.icone ?? 'estrela'} className={`relative w-[62%] ${trajeto.acesos.has(`${x},${y}`) ? 'respirar' : 'opacity-50 grayscale'}`} />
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
                      className="absolute rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#ffe08a] active:bg-[#ffe08a]/20"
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
            <p className="absolute bottom-1 left-2 right-36 font-pixel text-[7px] leading-relaxed text-[#f4e2b4]/80 sm:right-2 sm:text-center sm:text-[8px]">
              {trajeto.acesos.size}/{trajeto.alvos} · ACENDA {ALVO[nivel]?.nome ?? 'OS ALVOS'} · CRISTAL DIVIDE A LUZ · PARAFUSADO NÃO GIRA
            </p>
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
              setToques(0);
            }}
            className="controle-toque rounded-lg border-2 border-[#8a5a2a] bg-black/55 px-3 py-2 font-pixel text-[9px] text-[#f4e2b4]"
          >
            DESFAZER TUDO
          </button>
        </div>
      )}
    </div>
  );
}
