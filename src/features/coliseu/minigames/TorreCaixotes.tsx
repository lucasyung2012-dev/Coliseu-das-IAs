import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { ALTURA, TIPOS, VIDAS, balanco, novoJogo, passo, pende, ronda, subidos, tipoAtual, type Caixote, type Jogo, type Tipo } from '@/game/historia/minigames/torre';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import Sprite from '@/ui/pixel/Sprite';
import { gradeGladiador } from '@/ui/pixel/sprites';
import { CenarioHistoria, Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { apagar, paletaDe } from './PixelTreino';

/**
 * A TORRE DE CAIXOTES (refeito em 03/12/2026). O Octavius empilha caixotes de mingau até a janela da
 * cela, balançando lá em cima; pilha com peso de verdade, e a ronda do guarda passando na porta.
 * Lógica em game/historia/minigames/torre.ts.
 */
const UNI = 13; // cqw (% da largura) por unidade
// Tudo na vertical em cqh (% da altura): a câmera sobe junto com a torre.
const CHAO = 6;
const H = 9.5; // altura de um caixote
const ALT_OCT = 15; // altura do Octavius
const sx = (x: number) => 50 + x * UNI;

// O Octavius sem o tridente e com os braços para cima, segurando o caixote (32 x 52).
const pintar = (g: string[], cor: string, x0: number, y0: number, w: number, h: number) =>
  g.map((l, y) => (y < y0 || y >= y0 + h ? l : [...l].map((c, x) => (x >= x0 && x < x0 + w ? cor : c)).join('')));
const OCT_ERGUE = (() => {
  let g = apagar(apagar(apagar(gradeGladiador('chatgpt'), 30, 0, 45, 18), 35, 19, 45, 31), 34, 32, 45, 51);
  g = apagar(apagar(g, 4, 23, 14, 38), 29, 22, 34, 31); // os braços que pendiam
  g = g.map((l) => l.slice(4, 36));
  g = pintar(pintar(g, 'K', 1, 1, 6, 22), 'K', 24, 1, 6, 22);
  g = pintar(pintar(g, 'S', 2, 2, 4, 20), 'S', 25, 2, 4, 20);
  g = pintar(pintar(g, 's', 5, 2, 1, 20), 's', 28, 2, 1, 20);
  return pintar(pintar(g, 'M', 2, 15, 4, 3), 'M', 25, 15, 4, 3);
})();
// O Cassius na outra cela, atrás da grade.
const GRADE_CELA = Array.from({ length: 30 }, (_, y) => (y === 3 || y === 26 ? 'KKKKKKKKKKKKKKKKKKKKKKKKK' : 'K..K..K..K..K..K..K..K..K'));
function Peca({ c, className, style }: { c: Pick<Caixote, 'tipo' | 'w'>; className?: string; style?: CSSProperties }) {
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
  const [jogo, setJogo] = useState<Jogo>(() => { const n = novoJogo(); for (let k = 0; k < 7; k++) n.pilha.push({ tipo: 'normal', x: 0, w: 1.1, peso: 1 }); n.proximo = 7; return n; });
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
  const barulho = etapa === 'jogo' && j.avisos.some((a) => a.tipo === 'barulho' && j.t - a.t < 1.2);
  const caiu = j.avisos.some((a) => (a.tipo === 'desabou' || a.tipo === 'caiu-fora') && j.t - a.t < 0.5);
  // a câmera: o caixote na mão do Octavius fica sempre abaixo do letreiro de cima
  const cam = Math.max(0, topoY + ALT_OCT + H + 6 - 84);
  const janelaY = CHAO + (ALTURA + 1) * H;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          ATÉ A JANELA - {subidos(j)}/{ALTURA}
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
            className="absolute inset-0 z-[5] overflow-hidden bg-black"
            style={{ containerType: 'size' }}
            onPointerDown={(ev) => {
              if (etapa !== 'jogo') return;
              ev.preventDefault();
              desbloquear();
              soltar.current = true;
            }}
          >
            {/* o mundo: sobe com a câmera */}
            <div className="absolute inset-0 transition-transform duration-500 ease-out" style={{ transform: `translateY(${cam}cqh)` }}>
              {/* a cela (o mesmo desenho do Ludus) sobe junto; em cima dela, a parede de pedra até a janela */}
              <CenarioHistoria lugar={lugar} />
              <div className="absolute inset-0 bg-[#0a0810]/35" />
              <div className="absolute inset-x-0" style={{ bottom: '74cqh', height: '90cqh', backgroundColor: '#2e2830', backgroundImage: 'linear-gradient(#1a141c 3px, transparent 3px), linear-gradient(90deg, #1a141c 3px, transparent 3px)', backgroundSize: '12cqw 7cqh', backgroundPosition: '0 0, 6cqw 0', borderBottom: '4px solid #4a4250' }} />
              <div className="absolute -translate-x-1/2 border-4 border-[#4a3a3a] bg-[#14204a]" style={{ left: '50%', bottom: `${janelaY}cqh`, width: '16cqw', height: '13cqh', boxShadow: '0 0 0 3px #1a141c' }}>
                {[20, 50, 80].map((px) => (
                  <span key={px} className="absolute inset-y-0 block w-[8%] bg-[#5a5a64]" style={{ left: `${px}%` }} />
                ))}
                <span className="absolute left-[32%] top-[30%] block h-[3px] w-[3px] bg-white" />
                <span className="absolute left-[66%] top-[60%] block h-[3px] w-[3px] bg-white" />
                <span className="absolute left-[10%] top-[70%] block h-[2px] w-[2px] bg-white" />
              </div>
              {/* o chão de pedra da cela */}
              <div className="absolute inset-x-0" style={{ bottom: '-60cqh', height: `${CHAO + 60}cqh`, background: '#3a3438', borderTop: '3px solid #5a5258', backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 7cqw, #2a2428 7cqw calc(7cqw + 2px))' }} />
              {/* as marquinhas de altura na parede */}
              {Array.from({ length: ALTURA }, (_, k) => (
                <span key={k} className="absolute h-[2px] w-[2.5cqw] bg-white/30" style={{ left: '31cqw', bottom: `${CHAO + (k + 2) * H}cqh` }} />
              ))}
              {/* a outra cela: o Cassius atrás da grade */}
              <div className="pointer-events-none absolute" style={{ left: '1cqw', bottom: `${CHAO}cqh`, width: `${ALT_OCT * 1.4}cqh`, height: `${ALT_OCT * 1.4}cqh` }}>
                <div className="absolute inset-0 bg-black/50" />
                <div className="absolute bottom-0 left-[12%] w-[76%] opacity-90">
                  <Retrato quem="cassius" expressao={barulho || caiu ? 'surpreso' : 'pensando'} />
                </div>
                <div className="absolute inset-0">
                  <Sprite grade={GRADE_CELA} paleta={{ K: '#4a4a54' }} className="h-full w-full" style={{ height: '100%' }} />
                </div>
              </div>
              {/* a porta e a ronda */}
              <div className="absolute right-[2cqw] w-[10cqw] border-4 border-[#4a3020] bg-[#1a120c]" style={{ bottom: `${CHAO}cqh`, height: '34cqh' }}>
                <span className="absolute inset-x-[30%] top-[12%] h-[14%] bg-black" style={{ boxShadow: r !== 'longe' ? 'inset 0 0 6px #ffd04a' : undefined }} />
              </div>
              {r === 'luz' && (
                <div className="pointer-events-none absolute right-[11cqw]" style={{ bottom: `${CHAO}cqh`, width: '60cqw', height: '30cqh', background: 'linear-gradient(to left, rgba(255,208,74,0.45), rgba(255,208,74,0))', clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 40% 70%)' }} />
              )}
              {/* a pilha (inclina um pouco com o peso) */}
              <div className="absolute inset-0" style={{ rotate: `${inclina * 2.5}deg`, transformOrigin: `50% calc(100% - ${CHAO}cqh)` }}>
                {j.pilha.map((c, k) => (
                  <Peca key={k} c={c} className="absolute" style={{ left: `${sx(c.x - c.w / 2)}cqw`, width: `${c.w * UNI}cqw`, bottom: `${CHAO + k * H}cqh`, height: `${H}cqh` }} />
                ))}
                {/* o Octavius em cima, balançando, com o próximo caixote seguro nas mãos, por cima da cabeça */}
                {etapa === 'jogo' && !j.caindo && (
                  <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${sx(x)}cqw`, bottom: `${topoY}cqh`, height: `${ALT_OCT}cqh`, aspectRatio: '32 / 52' }}>
                    <Peca c={{ tipo, w: TIPOS[tipo].w }} className="absolute left-1/2 -translate-x-1/2" style={{ bottom: '95%', width: `${TIPOS[tipo].w * UNI}cqw`, height: `${H}cqh` }} />
                    <Sprite grade={OCT_ERGUE} paleta={paletaDe('chatgpt')} />
                  </div>
                )}
              </div>
              {/* o que caiu */}
              {j.caindo?.caixotes.map((c, k) => (
                <Peca key={`c${j.caindo!.t}-${k}`} c={c} className="pedaco-cai absolute" style={{ left: `${sx(c.x - c.w / 2)}cqw`, width: `${c.w * UNI}cqw`, bottom: `${CHAO + (j.caindo!.de + k) * H}cqh`, height: `${H}cqh` }} />
              ))}
            </div>
            {r === 'passos' && etapa === 'jogo' && (
              <span className="piscar-suave pointer-events-none absolute right-[3%] top-[14%] flex items-center gap-1 rounded bg-black/80 px-1.5 py-0.5 font-pixel text-[8px] text-[#ffd04a] sm:text-[10px]">PASSOS...</span>
            )}
            {barulho && <p className="pointer-events-none absolute inset-x-0 top-[30%] text-center font-pixel text-xs text-[#ff5a4a] [text-shadow:2px_2px_0_#000] sm:text-base">"QUE BARULHO É ESSE?!"</p>}
            {/* o medidor de equilíbrio */}
            <div className="pointer-events-none absolute flex items-center gap-1 rounded bg-black/60 px-1 py-0.5" style={{ left: '24cqw', bottom: '2cqh', width: '22cqw' }}>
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
