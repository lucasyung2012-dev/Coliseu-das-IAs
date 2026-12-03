import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ALTURA, TIPOS, VIDAS, balanco, novoJogo, passo, pende, ronda, subidos, tipoAtual, type Caixote, type Jogo, type Tipo } from '@/game/historia/minigames/torre';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A TORRE DE CAIXOTES (refeito em 03/12/2026). O Octavius empilha caixotes de mingau até a janela da
 * cela, balançando lá em cima; pilha com peso de verdade, e a ronda do guarda passando na porta.
 * Lógica em game/historia/minigames/torre.ts.
 */
const UNI = 13; // % da largura por unidade
const CHAO = 5;
const H = 8.4; // altura de um caixote (%)
const sx = (x: number) => 50 + x * UNI;

function Peca({ c, className, style }: { c: Pick<Caixote, 'tipo' | 'w'>; className?: string; style?: React.CSSProperties }) {
  if (c.tipo === 'base')
    return <div className={className} style={{ ...style, background: '#5a5a64', border: '2px solid #2a2a30', boxShadow: 'inset 0 3px 0 #7a7a84' }} />;
  if (c.tipo === 'barril')
    return (
      <div className={`${className ?? ''} rounded-[30%]`} style={{ ...style, background: 'linear-gradient(90deg, #6a4220, #a8743a 50%, #6a4220)', border: '2px solid #3a2210' }}>
        <span className="absolute inset-x-0 top-[22%] h-[12%] bg-[#4a4a54]" />
        <span className="absolute inset-x-0 bottom-[22%] h-[12%] bg-[#4a4a54]" />
      </div>
    );
  return <div className={`caixote-torre ${className ?? ''}`} style={style} />;
}

export function TorreCaixotes({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const soltar = useRef(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat || ![' ', 'arrowdown', 's', 'j'].includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      desbloquear();
      soltar.current = true;
    };
    window.addEventListener('keydown', baixo);
    return () => window.removeEventListener('keydown', baixo);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, soltar.current, dt);
      soltar.current = false;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'soltou') tocar('pesada');
        if (av.tipo === 'desabou' || av.tipo === 'caiu-fora') tocar('quebra');
        if (av.tipo === 'barulho') tocar('dano');
        if (av.tipo === 'passos') tocar('passos');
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
  const r = ronda(j.t);
  const inclina = pende(j.pilha);
  const topoY = CHAO + j.pilha.length * H; // onde o Octavius pisa
  const x = balanco(j);
  const tipo: Tipo = tipoAtual(j);
  const barulho = j.avisos.some((a) => a.tipo === 'barulho' && j.t - a.t < 1.2);
  const caiu = j.avisos.some((a) => (a.tipo === 'desabou' || a.tipo === 'caiu-fora') && j.t - a.t < 0.5);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ATÉ A JANELA · {subidos(j)}/{ALTURA}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={caiu || barulho ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div
            className="absolute inset-0 z-[5] overflow-hidden"
            style={{ background: '#2a2228', backgroundImage: 'repeating-linear-gradient(0deg, transparent 0 9%, #1e181c 9% 9.6%), repeating-linear-gradient(90deg, transparent 0 11%, #1e181c 11% 11.4%)' }}
            onPointerDown={(ev) => {
              if (etapa !== 'jogo') return;
              ev.preventDefault();
              desbloquear();
              soltar.current = true;
            }}
          >
            {/* a janela gradeada lá no alto, com as estrelas */}
            <div className="absolute -translate-x-1/2 border-4 border-[#3a3030] bg-[#14204a]" style={{ left: '50%', bottom: `${CHAO + (ALTURA + 1) * H}%`, width: '16%', height: '11%' }}>
              {[20, 50, 80].map((px) => (
                <span key={px} className="absolute inset-y-0 block w-[8%] bg-[#4a4a54]" style={{ left: `${px}%` }} />
              ))}
              <span className="absolute left-[32%] top-[30%] block h-[3px] w-[3px] bg-white" />
              <span className="absolute left-[66%] top-[60%] block h-[3px] w-[3px] bg-white" />
            </div>
            {/* as marquinhas de altura na parede */}
            {Array.from({ length: ALTURA }, (_, k) => (
              <span key={k} className="absolute h-px w-[3%] bg-white/20" style={{ left: '20%', bottom: `${CHAO + (k + 2) * H}%` }} />
            ))}
            {/* a porta e a ronda */}
            <div className="absolute right-[2%] w-[10%] border-4 border-[#4a3020] bg-[#1a120c]" style={{ bottom: `${CHAO}%`, height: '34%' }}>
              <span className="absolute inset-x-[30%] top-[12%] h-[14%] bg-black" style={{ boxShadow: r !== 'longe' ? 'inset 0 0 6px #ffd04a' : undefined }} />
            </div>
            {r === 'passos' && (
              <span className="piscar-suave absolute right-[13%] flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 font-pixel text-[8px] text-[#ffd04a] sm:text-[10px]" style={{ bottom: `${CHAO + 36}%` }}>
                PASSOS...
              </span>
            )}
            {r === 'luz' && (
              <div className="pointer-events-none absolute right-[11%]" style={{ bottom: `${CHAO}%`, width: '60%', height: '30%', background: 'linear-gradient(to left, rgba(255,208,74,0.45), rgba(255,208,74,0))', clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 40% 70%)' }} />
            )}
            {/* a pilha (inclina um pouco com o peso) */}
            <div className="absolute inset-0 origin-bottom" style={{ rotate: `${inclina * 2.5}deg` }}>
              {j.pilha.map((c, k) => (
                <Peca key={k} c={c} className="absolute" style={{ left: `${sx(c.x - c.w / 2)}%`, width: `${c.w * UNI}%`, bottom: `${CHAO + k * H}%`, height: `${H}%` }} />
              ))}
              {/* o Octavius em cima, balançando, com o próximo caixote na cabeça */}
              {etapa === 'jogo' && !j.caindo && (
                <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${sx(x)}%`, bottom: `${topoY}%`, width: '7%', minWidth: '2rem' }}>
                  <Peca c={{ tipo, w: TIPOS[tipo].w }} className="absolute bottom-full left-1/2 -translate-x-1/2" style={{ width: `${(TIPOS[tipo].w * UNI * 100) / 7}%`, height: '40%' }} />
                  <Retrato quem="octavius" />
                </div>
              )}
            </div>
            {/* o que caiu */}
            {j.caindo?.caixotes.map((c, k) => (
              <Peca key={`c${j.caindo!.t}-${k}`} c={c} className="pedaco-cai absolute" style={{ left: `${sx(c.x - c.w / 2)}%`, width: `${c.w * UNI}%`, bottom: `${CHAO + (j.caindo!.de + k) * H}%`, height: `${H}%` }} />
            ))}
            {barulho && <p className="pointer-events-none absolute inset-x-0 top-[30%] text-center font-pixel text-xs text-[#ff5a4a] [text-shadow:2px_2px_0_#000] sm:text-base">"QUE BARULHO É ESSE?!"</p>}
            {/* o medidor de equilíbrio */}
            <div className="pointer-events-none absolute left-[3%] flex items-center gap-1" style={{ bottom: `${CHAO + 2}%`, width: '22%' }}>
              <Icone nome="balanca" className="w-5 shrink-0 sm:w-7" />
              <div className="relative h-3 flex-1 rounded bg-black/70" style={{ background: 'linear-gradient(90deg, #a83030, #3a6a3a 30%, #3a6a3a 70%, #a83030)' }}>
                <span className="absolute top-1/2 block h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 bg-white" style={{ left: `${50 + Math.max(-1, Math.min(1, inclina)) * 50}%` }} />
              </div>
            </div>
            {etapa === 'jogo' && subidos(j) === 0 && !j.caindo && (
              <p className="pointer-events-none absolute inset-x-0 top-[26%] text-center font-pixel text-[9px] text-white [text-shadow:2px_2px_0_#000] sm:text-xs">{toque ? 'TOQUE PARA SOLTAR O CAIXOTE' : 'ESPAÇO (OU CLIQUE) PARA SOLTAR'}</p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">A TORRE DESABOU</p>
                <p className="max-w-sm text-sm text-white/80">Dica: solte com o Octavius bem no meio, olhe o medidor embaixo (se pender, solte do outro lado) e não solte com a luz do guarda na porta.</p>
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
    </div>
  );
}
