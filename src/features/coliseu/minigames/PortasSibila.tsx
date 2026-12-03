import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ABRINDO, PORTAS, VELA, abertos, cadeados, novoJogo, passo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * AS PORTAS DA SIBILA (refeito em 03/12/2026). Cada porta: um enigma curto, 6 cartas com desenho
 * e vários cadeados. MAIS DE UMA carta serve. Carta errada derrete a vela. Lógica em
 * game/historia/minigames/enigmas.ts.
 */
export function PortasSibila({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const pausado = usePausado();

  const escolher = (k: number) => {
    desbloquear();
    const velho = jogoRef.current;
    const novo = tocarCarta(velho, k);
    if (novo === velho) return;
    const ultimo = novo.avisos[novo.avisos.length - 1];
    if (ultimo?.tipo === 'abriu') tocar('portao');
    else if (ultimo?.tipo === 'certa') tocar('selecionar');
    else if (ultimo?.tipo === 'apagou') tocar('derrota');
    else tocar('falha');
    jogoRef.current = novo;
    setJogo(novo);
  };

  useEffect(() => {
    if (etapa !== 'jogo') return;
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat) return;
      const n = Number(ev.key);
      if (n >= 1 && n <= 6) escolher(n - 1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [etapa]);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, dt);
      if (novo.avisos.some((a) => a.tipo === 'apagou' && !velho.avisos.some((v) => v.t === a.t && v.tipo === a.tipo))) tocar('derrota');
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim) {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const porta = PORTAS[jogo.porta]!;
  const total = cadeados(porta);
  const feitos = abertos(jogo);
  const abrindo = jogo.abrindo > 0 ? 1 - jogo.abrindo / ABRINDO : 0;
  const apagouAgora = jogo.avisos.some((a) => a.tipo === 'apagou' && jogo.t - a.t < 1.6);
  const errouAgora = jogo.avisos.some((a) => a.tipo === 'errada' && jogo.t - a.t < 0.4);
  const vela = jogo.vela / VELA;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">AS PORTAS DA SIBILA · {Math.min(jogo.porta + 1, PORTAS.length)}/{PORTAS.length}</p>
      </div>
      <Palco lugar={lugar} className={errouAgora ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {etapa === 'jogo' && (
          <div className="absolute inset-0 z-[5] flex flex-col gap-2 bg-[#0e0a14]/75 px-2 pb-2 pt-12 sm:px-4 sm:pt-10">
            {/* o enigma */}
            <div className="mx-auto flex w-full max-w-xl items-center gap-2">
              <div className="w-10 shrink-0 sm:w-14" aria-hidden>
                <Retrato quem="sibila" />
              </div>
              <p className="flex-1 rounded border-2 border-[#c8962a] bg-black/80 px-3 py-2 text-center text-sm text-white sm:text-lg">
                “{porta.enigma}”
              </p>
            </div>
            {/* a porta e a vela */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center gap-3 sm:gap-6">
              <div className="flex h-full max-h-40 sm:max-h-64 flex-col items-center justify-end" aria-label={`Vela: ${Math.round(vela * 100)}%`}>
                <div className={`relative w-4 sm:w-5 ${vela < 0.3 ? 'tremer' : ''}`} style={{ height: `${10 + vela * 80}%` }}>
                  <span className="absolute -top-4 left-1/2 h-4 w-2.5 -translate-x-1/2 rounded-[50%_50%_40%_40%] bg-[#ffb84a] shadow-[0_0_14px_#ffb84a] sm:-top-5 sm:h-5 sm:w-3" />
                  <span className="absolute inset-0 rounded-t-sm bg-[#efe4c8]" />
                </div>
                <span className="h-2 w-8 rounded-sm bg-[#8a5a2a]" />
              </div>
              <div className="relative aspect-[3/4] h-full max-h-48 sm:max-h-72">
                <svg viewBox="0 0 30 40" className="absolute inset-0 h-full w-full" aria-hidden>
                  <path d="M1 40 V14 A14 14 0 0 1 29 14 V40 Z" fill="#2a1a10" stroke="#c8962a" strokeWidth={1.2} />
                  <path d="M3.5 40 V14.5 A11.5 11.5 0 0 1 26.5 14.5 V40 Z" fill="#ffe08a" opacity={abrindo} />
                  <g style={{ transform: `translateX(${-abrindo * 11}px)` }}>
                    <path d="M3.5 40 V14.5 A11.5 11.5 0 0 1 15 3 V40 Z" fill="#6a3a1a" stroke="#3a2010" strokeWidth={0.4} />
                  </g>
                  <g style={{ transform: `translateX(${abrindo * 11}px)` }}>
                    <path d="M15 40 V3 A11.5 11.5 0 0 1 26.5 14.5 V40 Z" fill="#5e3416" stroke="#3a2010" strokeWidth={0.4} />
                  </g>
                </svg>
                <div className="absolute inset-x-[18%] top-[34%] grid grid-cols-2 gap-1" style={{ opacity: 1 - abrindo }}>
                  {Array.from({ length: total }, (_, k) => (
                    <div key={k} className={`rounded-sm p-0.5 ${k < feitos ? 'bg-[#ffe08a]/40' : 'bg-black/50'}`}>
                      <Icone nome={k < feitos ? 'chave' : 'cadeado'} className={`mx-auto w-full max-w-8 ${k < feitos ? 'respirar' : ''}`} />
                    </div>
                  ))}
                </div>
              </div>
              {apagouAgora && (
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded bg-black/85 px-3 py-1 font-pixel text-[10px] text-[#ff8a6a]">
                  A VELA APAGOU. A PORTA TRANCOU DE NOVO.
                </span>
              )}
              {jogo.abrindo > 0 && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/85 px-3 py-1 font-pixel text-[10px] text-[#ffe08a]">
                  {total} RESPOSTAS CERTAS!
                </span>
              )}
            </div>
            <p className="text-center font-pixel text-[8px] text-[#f4e2b4]/85 sm:text-[9px]">
              {feitos}/{total} CADEADOS · MAIS DE UMA CARTA SERVE
            </p>
            {/* as cartas */}
            <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
              {porta.cartas.map((carta, k) => {
                const virada = jogo.viradas.includes(k);
                const cor = !virada ? 'border-[#c8962a] bg-[#2a1a10]/90' : carta.certa ? 'border-[#ffe08a] bg-[#6a5014]/90' : 'border-[#7a2a2a] bg-[#2a1010]/80 opacity-50';
                return (
                  <button
                    key={`${jogo.porta}-${k}`}
                    type="button"
                    onClick={() => escolher(k)}
                    disabled={virada || jogo.abrindo > 0}
                    className={`relative flex flex-col items-center gap-1 rounded-lg border-2 px-1 py-1.5 sm:py-2 ${cor}`}
                  >
                    <Icone nome={carta.icone} className={`w-7 sm:w-10 ${virada && !carta.certa ? 'grayscale' : ''}`} />
                    <span className="font-pixel text-[7px] text-[#f4e2b4] sm:text-[8px]">{carta.nome}</span>
                    {virada && (
                      <span className="absolute right-0.5 top-0.5 w-3 sm:w-4">
                        <Icone nome={carta.certa ? 'check' : 'xis'} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
    </div>
  );
}
