import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { CASCO, META, alcance, forcaDa, novoJogo, passo, posicao, type Entrada, type Jogo } from '@/game/historia/minigames/canhoes';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A BORDADA (refeito em 03/12/2026; eram os "canhões"). De lado: o nosso navio na esquerda, os
 * do Censor no mar. Segure FOGO (a força vai e volta), solte para atirar, um pouco à frente do
 * navio. Quando um deles soltar faísca, segure ABAIXAR. Lógica em game/historia/minigames/canhoes.ts.
 */
const MAR = 60; // % da altura onde os navios boiam
const telaX = (x: number) => 4 + x * 0.88;

export function Bordada({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const ent = useRef<Entrada>({ fogo: false, abaixar: false });
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if ([' ', 'arrowup', 'w', 'f'].includes(k)) ent.current.fogo = true;
      else if (['arrowdown', 's', 'shift'].includes(k)) ent.current.abaixar = true;
      else return;
      ev.preventDefault();
      desbloquear();
    };
    const cima = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if ([' ', 'arrowup', 'w', 'f'].includes(k)) ent.current.fogo = false;
      if (['arrowdown', 's', 'shift'].includes(k)) ent.current.abaixar = false;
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
      const novo = passo(velho, ent.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'tiro') tocar('catapulta');
        if (av.tipo === 'acertou') tocar('escudoMetal');
        if (av.tipo === 'afundou') tocar('palmas');
        if (av.tipo === 'agua') tocar('onda');
        if (av.tipo === 'faisca') tocar('pergunta');
        if (av.tipo === 'dano') tocar('dano');
        if (av.tipo === 'defendeu') tocar('escudoMetal');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('fim');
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

  const j = jogo;
  const forca = j.carga !== null ? forcaDa(j.carga) : 0;
  const recente = (tipo: string, s: number) => j.avisos.filter((a) => a.tipo === tipo && j.t - a.t < s);
  const vindo = j.balas.some((b) => b.de !== 'nos');

  const botao = (rotulo: ReactNode, aria: string, onDown: () => void, onUp: () => void, extra = '') => (
    <button
      type="button"
      aria-label={aria}
      className={`controle-toque flex select-none items-center justify-center gap-1 rounded-lg border-2 bg-black/55 px-4 font-pixel text-[10px] active:bg-[#c8962a]/40 ${extra}`}
      style={{ touchAction: 'none', minHeight: '3.6rem', minWidth: '5.5rem' }}
      onPointerDown={(ev) => {
        ev.preventDefault();
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
        desbloquear();
        onDown();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      onContextMenu={(ev) => ev.preventDefault()}
    >
      {rotulo}
    </button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#9fd0ff] sm:text-[10px]">
          A BORDADA · AFUNDADOS {j.afundados}/{META}
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Casco: ${j.casco} de ${CASCO}`}>
          <span className="mr-1 font-pixel text-[8px] text-[#f4e2b4]">CASCO</span>
          {Array.from({ length: CASCO }, (_, k) => (
            <span key={k} className={k < j.casco ? '' : 'opacity-25'}>
              <Icone nome="barco" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={recente('dano', 0.35).length ? 'tremer-forte' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden" style={{ background: `linear-gradient(#140c1c 0%, #4a1e24 ${MAR - 20}%, #9a4a2a ${MAR - 8}%, #0e3048 ${MAR - 8}%, #04121c 100%)` }}>
            {/* o horizonte: a fumaça da batalha e as ondas */}
            {[12, 38, 66, 88].map((x, k) => (
              <span key={x} className="absolute w-[2.5%] min-w-3 -translate-x-1/2 -translate-y-full opacity-45" style={{ left: `${x}%`, top: `${MAR - 8}%` }} aria-hidden>
                <span className="absolute bottom-full left-1/2 h-[300%] w-[60%] -translate-x-1/2 rounded-full bg-[#2a2028]/70 blur-sm" style={{ transform: `translateX(${Math.sin(j.t * 0.4 + k) * 10}%)` }} />
                <Icone nome="fogo" className="relative w-full" />
              </span>
            ))}
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <span key={`o${k}`} className="absolute h-0.5 w-[14%] rounded-full bg-[#5a90b8]/40" style={{ left: `${((k * 23 + j.t * 3) % 110) - 10}%`, top: `${MAR - 4 + k * 6}%` }} aria-hidden />
            ))}
            {/* os navios do Censor */}
            {j.navios.map((n) => {
              const faisca = j.balas.some((b) => b.de === n.id && j.t - b.t0 < 0.3);
              const w = n.tam === 'grande' ? 'max(15%, 5rem)' : 'max(9.5%, 3.3rem)';
              return (
                <div
                  key={n.id}
                  className="absolute"
                  style={{
                    width: w,
                    left: `${telaX(n.x)}%`,
                    top: `${MAR + (n.tam === 'grande' ? 2 : 0)}%`,
                    transform: `translate(-50%, ${-85 + n.afundando * 60}%) rotate(${n.afundando * 25}deg)`,
                    opacity: n.afundando ? Math.max(0, 1 - n.afundando / 1.6) : 1,
                  }}
                  aria-hidden
                >
                  <div style={{ transform: n.vx < 0 ? 'scaleX(-1)' : undefined }}>
                    <Icone nome="navio" className="w-full" />
                  </div>
                  {n.tam === 'grande' && n.afundando === 0 && (
                    <span className="absolute -top-2 left-1/2 flex -translate-x-1/2 gap-0.5">
                      {[0, 1].map((k) => (
                        <span key={k} className={`h-1.5 w-3 rounded-sm ${k < n.vida ? 'bg-[#ff5a4a]' : 'bg-black/50'}`} />
                      ))}
                    </span>
                  )}
                  {faisca && <span className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 rounded-full bg-[#ffe08a] shadow-[0_0_18px_#ffb84a]" />}
                </div>
              );
            })}
            {/* acertos e respingos */}
            {[...recente('acertou', 0.6), ...recente('afundou', 0.8)].map((a) => (
              <span key={`e${a.t}`} className="absolute w-[9%] -translate-x-1/2 -translate-y-full" style={{ left: `${telaX(a.x ?? 0)}%`, top: `${MAR}%` }} aria-hidden>
                <Icone nome="explosao" className="w-full" />
              </span>
            ))}
            {recente('agua', 0.6).map((a) => (
              <span key={`r${a.t}`} className="absolute w-[6%] -translate-x-1/2 -translate-y-full" style={{ left: `${telaX(a.x ?? 0)}%`, top: `${MAR + 2}%` }} aria-hidden>
                <Icone nome="respingo" className="w-full" />
              </span>
            ))}
            {/* onde a bala vai cair (enquanto carrega) */}
            {j.carga !== null && (
              <span className="absolute h-3 w-0.5 -translate-x-1/2 bg-[#ffe08a] shadow-[0_0_6px_#ffe08a] sm:h-4" style={{ left: `${telaX(alcance(forca))}%`, top: `${MAR - 1}%` }} aria-hidden>
                <span className="absolute -left-1.5 -top-1 h-1 w-3.5 bg-[#ffe08a] sm:-left-2 sm:w-4.5" />
              </span>
            )}
            {/* as balas no ar */}
            {j.balas.map((b, k) => {
              const { x, k: p } = posicao(b, j.t);
              const altura = 14 + b.dura * 14;
              const y = (b.de === 'nos' ? MAR - 6 : MAR - 4) - Math.sin(Math.PI * p) * altura;
              return <span key={k} className={`absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-3.5 sm:w-3.5 ${b.de === 'nos' ? 'bg-[#2a2a2a] ring-1 ring-[#ffe08a]' : 'bg-[#1a1a1a] ring-2 ring-[#ff5a4a]'}`} style={{ left: `${telaX(x)}%`, top: `${y}%` }} aria-hidden />;
            })}
            {/* o nosso navio: a amurada, o canhão e o Octavius */}
            <div className="absolute bottom-0 left-0 aspect-[3/2] w-[50%] sm:w-[30%]" aria-hidden>
              <div className="absolute bottom-[33%] left-[8%] w-[30%] transition-transform duration-150" style={{ transform: j.abaixado ? 'translateY(75%)' : undefined }}>
                <Retrato quem="octavius" />
              </div>
              <svg viewBox="0 0 60 40" className="absolute inset-0 h-full w-full">
                <g style={{ transform: `rotate(${-10 - forca * 25}deg)`, transformOrigin: '44px 20px' }}>
                  <rect x="40" y="16.5" width="18" height="7" rx="2" fill="#2a2a30" stroke="#0a0a10" strokeWidth="0.8" />
                  <rect x="56" y="16" width="3" height="8" rx="1" fill="#1a1a20" />
                </g>
                <circle cx="44" cy="25" r="4" fill="#5a3418" stroke="#2a1408" />
                <path d="M0 26 L60 26 L58 40 L0 40 Z" fill="#6a3a1a" stroke="#2a1408" strokeWidth="0.8" />
                <rect x="0" y="24" width="60" height="3" fill="#8a5a2a" />
                {[6, 18, 30, 52].map((x) => (
                  <rect key={x} x={x} y="20" width="1.6" height="5" fill="#5a3418" />
                ))}
              </svg>
              {/* a força */}
              {j.carga !== null && (
                <div className="absolute bottom-[42%] right-[2%] h-[45%] w-2.5 rounded-sm border border-black bg-black/60 sm:w-3.5">
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#ffb84a] to-[#ff5a4a]" style={{ height: `${forca * 100}%` }} />
                </div>
              )}
            </div>
            {recente('dano', 0.5).length > 0 && <div className="pointer-events-none absolute inset-0 bg-[#ff5a4a]/25" />}
            <p className="absolute inset-x-0 top-[13%] text-center font-pixel text-[10px] sm:text-xs" style={{ color: vindo && !j.abaixado ? '#ff8a6a' : '#f4e2b4' }}>
              {vindo && !j.abaixado ? 'BALA VINDO: ABAIXA!' : recente('defendeu', 1).length ? 'PASSOU POR CIMA!' : recente('afundou', 1.5).length ? 'AFUNDOU!' : recente('agua', 1).length ? 'NA ÁGUA. MIRE À FRENTE DO NAVIO!' : ''}
            </p>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#7ac8ff]">O NAVIO NÃO AGUENTOU!</p>
                <p className="max-w-sm text-sm text-white/80">Dica: quando um navio soltar faísca, segure ABAIXAR até a bala cair. Depois, levante e atire.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo();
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
      {etapa === 'jogo' && (
        <div className="flex items-end justify-between gap-3">
          {botao('ABAIXAR', 'Abaixar atrás da amurada (segure)', () => (ent.current.abaixar = true), () => (ent.current.abaixar = false), 'border-[#7ac8ff] text-[#9fd0ff]')}
          {botao('FOGO', 'Fogo: segure para carregar, solte para atirar', () => (ent.current.fogo = true), () => (ent.current.fogo = false), 'border-[#f2c14e] text-[#f2c14e]')}
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou ↑) para carregar e solte para atirar · segure ↓ para abaixar</p>}
    </div>
  );
}
