import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { dentro, novoJogo, PADROES, passo, progresso, type Jogo, type Variante } from '@/game/historia/minigames/manivela';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MANIVELA (refeito em 03/12/2026; era o "ritmo"): segure GIRAR, mas a engrenagem range. Gire só
 * enquanto a onda bate no cais (porto) ou enquanto o TUM ecoa (hipogeu). A faixa embaixo mostra o
 * que vem. Com o guarda (ou o olho) perto, nem o barulho cobre. Lógica em
 * game/historia/minigames/manivela.ts.
 */

const JANELA_VISTA = 8; // segundos que a faixa mostra à frente

/** A engrenagem grande com a manivela. */
function Engrenagem({ ang }: { ang: number }) {
  const dentes = 12;
  return (
    <svg viewBox="-50 -50 100 100" className="h-full w-full overflow-visible" aria-hidden>
      <g transform={`rotate(${ang * 0.35})`}>
        {Array.from({ length: dentes }, (_, k) => (
          <rect key={k} x="-5" y="-46" width="10" height="12" fill="#6a6a72" stroke="#1a1a20" strokeWidth="1.5" transform={`rotate(${(k * 360) / dentes})`} />
        ))}
        <circle r="37" fill="#7a7a84" stroke="#1a1a20" strokeWidth="2" />
        <circle r="28" fill="#5a5a64" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x="-3" y="-28" width="6" height="56" fill="#7a7a84" transform={`rotate(${a})`} />
        ))}
        <circle r="7" fill="#3a3a42" stroke="#1a1a20" strokeWidth="1.5" />
      </g>
      {/* a manivela (gira mais rápido que a engrenagem) */}
      <g transform={`rotate(${ang})`}>
        <rect x="-3" y="-3" width="34" height="6" rx="2" fill="#8a5a2a" stroke="#2a1408" strokeWidth="1.2" />
        <rect x="27" y="-9" width="7" height="18" rx="2" fill="#c8862a" stroke="#2a1408" strokeWidth="1.2" />
      </g>
      <circle r="4" fill="#c8a040" stroke="#2a1408" strokeWidth="1" />
    </svg>
  );
}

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
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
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
    const teclas = [' ', 'enter', 'arrowup', 'arrowright', 'w', 'd', 'g'];
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (!teclas.includes(ev.key.toLowerCase()) || ev.target instanceof HTMLButtonElement) return;
      ev.preventDefault();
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
      }
      setJogo(novo);
      if (novo.fim === 'feito') {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      if (novo.fim === 'pego') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const p = PADROES[variante];
  const coberto = dentro(p.cobre, jogo.t);
  const vigia = dentro(p.vigia, jogo.t);
  const vigiaLogo = !vigia && dentro(p.vigia, jogo.t + 1.2);
  const rangeu = jogo.avisos.find((a) => a.tipo === 'rangeu' && jogo.t - a.t < 0.4);
  const prog = progresso(jogo);
  const proxCobre = p.cobre.find((j) => j.fim > jogo.t);
  // a onda chegando ao cais: 0 = longe, 1 = batendo
  const chegando = proxCobre ? (jogo.t >= proxCobre.ini ? 1 : Math.max(0, 1 - (proxCobre.ini - jogo.t) / 3)) : 0;
  const naFaixa = (j: { ini: number; fim: number }) => ({ left: `${12 + ((j.ini - jogo.t) / JANELA_VISTA) * 88}%`, width: `${((j.fim - j.ini) / JANELA_VISTA) * 88}%` });
  const cobertoNome = variante === 'tum' ? 'TUM' : 'ONDA';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {variante === 'tum' ? 'A COMPORTA' : 'O GUINCHO'} · {Math.round(prog * 100)}%
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Barulho ${Math.round(jogo.barulho * 100)}%`}>
          <Icone nome="som" className="inline-block w-3.5 align-middle" />
          <span className="block h-2.5 w-20 overflow-hidden rounded-full border border-[#3a2a1a] bg-black/60 sm:w-28">
            <span className={`block h-full ${jogo.barulho > 0.7 ? 'bg-[#ff5a4a]' : 'bg-[#f2c14e]'}`} style={{ width: `${jogo.barulho * 100}%` }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={rangeu && jogo.barulho > 0.7 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className={`absolute inset-0 z-[5] overflow-hidden ${variante === 'tum' ? 'bg-[#0a0806]/80' : 'bg-[#06101e]/70'}`}>
            {/* o lado direito: a corrente descendo na água, ou a comporta subindo */}
            {variante === 'onda' ? (
              <>
                <div className="absolute inset-x-0 bottom-[22%] h-[24%] bg-[#0e2a44]" />
                {/* o cais */}
                <div className="absolute bottom-[40%] left-0 h-[6%] w-[58%] bg-[#6a4a2a]" style={{ backgroundImage: 'linear-gradient(90deg, #4a2a10 2px, transparent 2px)', backgroundSize: '24px 100%' }} />
                {/* a corrente */}
                <div
                  className="absolute bottom-[22%] left-[47%] top-[30%] w-[3%]"
                  style={{ backgroundImage: 'repeating-linear-gradient(#9a9aa4 0 8px, #3a3a42 8px 10px, transparent 10px 14px)', backgroundPositionY: `${(jogo.ang * 0.4) % 14}px` }}
                />
                {/* a onda vindo bater no cais */}
                <div className="absolute bottom-[34%] h-[18%] w-[30%]" style={{ left: `${96 - chegando * 42}%`, opacity: proxCobre ? 0.4 + chegando * 0.6 : 0 }}>
                  <svg viewBox="0 0 30 18" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
                    <path d="M0 18 Q4 2 14 3 Q22 4 20 10 Q16 7 14 10 Q20 14 30 18 Z" fill="#2a6a9a" />
                    <path d="M4 8 Q8 2 14 3 Q22 4 20 10" fill="none" stroke="#e8f4ff" strokeWidth="1.2" />
                  </svg>
                </div>
                {coberto && <div className="absolute bottom-[38%] left-[46%] h-[22%] w-[18%] rounded-[50%] bg-[#e8f4ff]/50 blur-sm" aria-hidden />}
                {/* o guarda */}
                <div className="absolute bottom-[45%] w-[11%] transition-[left] duration-1000" style={{ left: vigia ? '62%' : vigiaLogo ? '80%' : '104%' }}>
                  <Retrato quem="guarda" espelhar />
                  {vigia && <span className="absolute -top-4 left-1/2 -translate-x-1/2 font-pixel text-sm text-[#ffe08a]">?</span>}
                </div>
              </>
            ) : (
              <>
                {/* a comporta subindo */}
                <div className="absolute bottom-[22%] left-[58%] top-[14%] w-[34%] overflow-hidden rounded-t border-4 border-[#2a2018] bg-[#04060a]">
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#5a4a3a]"
                    style={{ height: `${(1 - prog) * 100}%`, backgroundImage: 'repeating-linear-gradient(90deg, #4a3a2a 0 3px, transparent 3px 22px), repeating-linear-gradient(#3a2a1a 0 3px, transparent 3px 30px)' }}
                  />
                  {/* o olho lá dentro */}
                  <div className={`absolute left-1/2 top-[18%] w-[40%] -translate-x-1/2 transition-opacity duration-500 ${vigia ? 'opacity-100' : vigiaLogo ? 'opacity-40' : 'opacity-0'}`}>
                    <Icone nome="olho" className="w-full" />
                  </div>
                </div>
                {/* o TUM */}
                {coberto && (
                  <span className="absolute left-[75%] top-[48%] -translate-x-1/2 -translate-y-1/2 font-pixel text-2xl text-[#ff7a4a] sm:text-4xl" style={{ scale: `${1 + Math.max(0, 0.3 - (jogo.t - (proxCobre?.ini ?? 0)))}` }}>
                    TUM
                  </span>
                )}
                {coberto && <div className="pointer-events-none absolute inset-0 bg-[#ff7a4a]/10" aria-hidden />}
              </>
            )}
            {/* a engrenagem e o herói */}
            <div className="absolute bottom-[24%] left-[8%] aspect-square h-[52%]">
              <Engrenagem ang={jogo.ang} />
              {rangeu && <span className="absolute -top-2 left-1/2 -translate-x-1/2 font-pixel text-[10px] text-[#ff9a7a]">NHÉÉC!</span>}
            </div>
            <div className="absolute bottom-[24%] left-[30%] w-[11%]">
              <div className={jogo.vel > 5 ? 'andar' : 'respirar'}>
                <Retrato quem={heroi} />
              </div>
            </div>
            {/* a faixa do que vem */}
            <div className="absolute inset-x-[3%] bottom-[4%] h-[13%] overflow-hidden rounded border-2 border-[#3a2a1a] bg-black/60">
              {p.vigia
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <div key={`v${j.ini}`} className="absolute inset-y-0 bg-[#8a1c24]/70" style={naFaixa(j)}>
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 font-pixel text-[7px] text-[#ffd0c8]">{variante === 'tum' ? 'OLHO' : 'GUARDA'}</span>
                  </div>
                ))}
              {p.cobre
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <div key={`c${j.ini}`} className={`absolute inset-y-[18%] rounded ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} style={naFaixa(j)}>
                    <span className="absolute left-1 top-1/2 -translate-y-1/2 font-pixel text-[7px] text-white">{cobertoNome}</span>
                  </div>
                ))}
              {/* o agora */}
              <div className="absolute inset-y-0 left-[12%] w-1 bg-[#ffe08a]" />
              <span className="absolute left-[12%] top-0 -translate-x-1/2 border-x-[5px] border-t-[6px] border-x-transparent border-t-[#ffe08a]" aria-hidden />
            </div>
            <p className="pointer-events-none absolute left-1/2 top-[3%] max-w-[70%] -translate-x-1/2 text-center font-pixel text-[8px] text-[#f4e2b4] sm:text-[9px]">
              {vigia ? (variante === 'tum' ? 'O OLHO ABRIU. NÃO GIRE!' : 'O GUARDA ESTÁ PERTO. NÃO GIRE!') : coberto ? `${cobertoNome}! GIRE AGORA!` : objetivo}
            </p>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">{variante === 'tum' ? 'ELE OUVIU!' : 'O PORTO OUVIU!'}</p>
                <p className="max-w-sm text-sm text-white/80">Gire só dentro do {cobertoNome.toLowerCase()} (o bloco na faixa). Solte um pouco antes do fim: a manivela ainda roda um tiquinho. E pare quando vier o vermelho.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo(variante, quantos));
                    segurar(false);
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
      {etapa === 'jogo' && (
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Girar a manivela (segure)"
            className={`controle-toque flex min-w-[8rem] select-none items-center justify-center gap-2 rounded-lg border-2 px-4 font-pixel text-[11px] ${segurando ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#c8962a] bg-black/55 text-[#f4e2b4]'}`}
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
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou →) para girar · gire só no bloco {cobertoNome.toLowerCase()} da faixa · pare no vermelho</p>}
    </div>
  );
}
