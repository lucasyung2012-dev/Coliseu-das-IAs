import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ABRINDO, PORTAS, VELA, abertos, cadeados, novoJogo, passo, tentarDeNovo, tocarCarta, type Jogo } from '@/game/historia/minigames/enigmas';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * AS PORTAS DA SIBILA (refeito em 03/12/2026). Cada porta: um enigma curto, 6 cartas com desenho
 * e vários cadeados. MAIS DE UMA carta serve. Carta errada derrete meia vela; apagou, perdeu (volta
 * para a mesma porta). Lógica em game/historia/minigames/enigmas.ts.
 */

/** A vela em pixel: a cera desce, a chama tremula (retângulos, sem brilho borrado). */
function VelaPixel({ vela, t }: { vela: number; t: number }) {
  const cera = Math.max(2, Math.round(vela * 26));
  const topo = 36 - cera;
  const f = Math.floor(t * 7) % 3;
  const fraca = vela < 0.3;
  return (
    <svg viewBox="0 0 12 40" className="h-full w-auto" shapeRendering="crispEdges" aria-hidden>
      {/* a chama */}
      <rect x={4 + (f === 1 ? 1 : 0)} y={topo - 9} width={2} height={1} fill="#ffb84a" />
      <rect x={4} y={topo - 8} width={4} height={2} fill="#ff8a2a" />
      <rect x={3} y={topo - 6} width={6} height={3} fill={fraca ? '#c85a2a' : '#ff8a2a'} />
      <rect x={4} y={topo - 6} width={4} height={3} fill="#ffd060" />
      <rect x={5} y={topo - 5 - (f === 2 ? 1 : 0)} width={2} height={2} fill="#fff6c8" />
      <rect x={5.5} y={topo - 3} width={1} height={3} fill="#2a1a10" />
      {/* a cera, com um pingo escorrendo */}
      <rect x={3} y={topo} width={6} height={cera} fill="#efe4c8" />
      <rect x={3} y={topo} width={1} height={cera} fill="#c8bca0" />
      <rect x={8} y={topo + 1} width={1} height={Math.min(4, cera - 1)} fill="#ffffff" />
      {/* o castiçal */}
      <rect x={1} y={36} width={10} height={2} fill="#c8962a" />
      <rect x={0} y={38} width={12} height={2} fill="#8a5a2a" />
    </svg>
  );
}
export function PortasSibila({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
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
    if (novo.fim === 'perdeu') setEtapa('perdeu');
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
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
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
  const errouAgora = jogo.avisos.some((a) => a.tipo === 'errada' && jogo.t - a.t < 0.4);
  const vela = jogo.vela / VELA;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffe08a] sm:text-[10px]">AS PORTAS DA SIBILA - {Math.min(jogo.porta + 1, PORTAS.length)}/{PORTAS.length}</p>
      </div>
      <Palco lugar={lugar} className={errouAgora ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] flex flex-col gap-2 bg-[#0e0a14]/75 px-2 pb-2 pt-11 sm:px-4 sm:pt-10 lg:gap-4 lg:px-8 lg:pb-6 lg:pt-14">
            {/* o enigma */}
            <div className="mx-auto flex w-full max-w-xl items-center gap-2 lg:max-w-3xl lg:gap-4">
              <div className="w-11 shrink-0 sm:w-14 lg:w-28" aria-hidden>
                <Retrato quem="sibila" />
              </div>
              <p className="flex-1 rounded border-2 border-[#c8962a] bg-black/80 px-3 py-2 text-center text-sm text-white sm:text-lg lg:py-4 lg:text-3xl">
                “{porta.enigma}”
              </p>
            </div>
            {/* a porta e a vela */}
            <div className="relative flex min-h-0 flex-1 items-end justify-center gap-3 sm:gap-6 lg:gap-10">
              <div className="h-[80%] max-h-44 sm:max-h-64 lg:max-h-none" style={{ opacity: 0.4 + vela * 0.6 }} role="img" aria-label={`Vela: ${Math.round(vela * 100)}%`}>
                <div className={`h-full ${vela < 0.3 ? 'tremer' : ''}`}>
                  <VelaPixel vela={vela} t={jogo.t} />
                </div>
              </div>
              <div className="relative aspect-[3/4] h-full max-h-48 sm:max-h-72 lg:max-h-none">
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
                <div className="absolute inset-x-[18%] top-[34%] grid grid-cols-2 gap-1" style={{ opacity: 1 - abrindo }} aria-label={`${feitos} de ${total} cadeados abertos`}>
                  {Array.from({ length: total }, (_, k) => (
                    <div key={k} className={`rounded-sm p-0.5 ${k < feitos ? 'bg-[#ffe08a]/40' : 'bg-black/50'}`}>
                      <Icone nome={k < feitos ? 'chave' : 'cadeado'} className={`mx-auto w-full max-w-8 lg:max-w-14 ${k < feitos ? 'respirar' : ''}`} />
                    </div>
                  ))}
                </div>
              </div>
              {jogo.abrindo > 0 && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-black/85 px-3 py-1 font-pixel text-[10px] text-[#ffe08a] lg:text-sm">
                  {total} RESPOSTAS CERTAS!
                </span>
              )}
            </div>
            {/* as cartas */}
            <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2 lg:max-w-5xl lg:gap-3">
              {porta.cartas.map((carta, k) => {
                const virada = jogo.viradas.includes(k);
                const cor = !virada ? 'border-[#c8962a] bg-[#2a1a10]/90' : carta.certa ? 'border-[#ffe08a] bg-[#6a5014]/90' : 'border-[#7a2a2a] bg-[#2a1010]/80 opacity-50';
                return (
                  <button
                    key={`${jogo.porta}-${k}`}
                    type="button"
                    onClick={() => escolher(k)}
                    disabled={virada || jogo.abrindo > 0 || etapa !== 'jogo'}
                    className={`relative flex flex-col items-center gap-1 rounded-lg border-2 px-1 py-1.5 sm:py-2 lg:gap-2 lg:py-4 ${cor}`}
                  >
                    <Icone nome={carta.icone} className={`w-8 sm:w-10 lg:w-20 ${virada && !carta.certa ? 'grayscale' : ''}`} />
                    <span className="text-[10px] font-bold leading-tight text-[#f4e2b4] sm:text-[11px] lg:text-base">{carta.nome}</span>
                    {virada && (
                      <span className="absolute right-0.5 top-0.5 w-3 sm:w-4 lg:w-6">
                        <Icone nome={carta.certa ? 'check' : 'xis'} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <div className="h-20 opacity-50" aria-hidden>
                  <VelaPixel vela={0.05} t={0} />
                </div>
                <p className="font-pixel text-sm text-[#ff8a6a]">A VELA APAGOU!</p>
                <p className="max-w-sm text-sm text-white/80">Cada carta errada derrete meia vela. Pense antes de tocar.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = tentarDeNovo(jogoRef.current);
                    jogoRef.current = n;
                    setJogo(n);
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
    </div>
  );
}
