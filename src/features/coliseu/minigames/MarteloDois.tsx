import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { BATIDA, BOM, ERROS, FRASES, novoJogo, passo, tempos, type Jogo } from '@/game/historia/minigames/forja';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * MARTELO A DOIS (refeito em 03/12/2026; era a "forja"). O Brutus martela um ritmo, você responde
 * igual. A régua de cima mostra as marcas. Lógica em game/historia/minigames/forja.ts.
 */
export function MarteloDois({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const martelou = useRef(false);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (ev.repeat || ![' ', 'j', 'f', 'arrowdown'].includes(ev.key.toLowerCase())) return;
      ev.preventDefault();
      desbloquear();
      martelou.current = true;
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
      const novo = passo(velho, martelou.current, dt);
      martelou.current = false;
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'brutus') tocar('martelo');
        if (av.tipo === 'bateu') tocar('escudoMetal');
        if (av.tipo === 'vez') tocar('pergunta');
        if (av.tipo === 'certo') tocar('selecionar');
        if (av.tipo === 'torto') tocar('falha');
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
  const tp = tempos(j.rodada);
  const frase = FRASES[j.rodada.frase]!;
  const largura = tp.ultima + 1; // batidas que a régua mostra
  const naVez = j.t >= tp.vez - BOM;
  // a linha branca: em que batida da frase estamos (na vez do Brutus e na sua)
  const base = naVez ? tp.vez : j.rodada.inicio;
  const batidaAgora = (j.t - base) / BATIDA;
  const linhaVisivel = batidaAgora >= -0.5 && batidaAgora <= tp.ultima + 0.5;
  const recente = (tipo: string, s: number) => j.avisos.some((a) => a.tipo === tipo && j.t - a.t < s);
  const brutusBate = recente('brutus', 0.15);
  const euBato = recente('bateu', 0.15);
  const contagem = !naVez && j.t >= tp.vez - BATIDA * 2 && j.t < tp.vez ? Math.ceil((tp.vez - j.t) / BATIDA) : 0;
  const amassados = FRASES.length - j.retas;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
          MARTELO A DOIS · RETAS {j.retas}/{FRASES.length}
        </p>
        <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Calor do ferro: ${ERROS - j.erros} de ${ERROS}`}>
          <span className="mr-1 font-pixel text-[8px] text-[#f4e2b4]">CALOR</span>
          {Array.from({ length: ERROS }, (_, k) => (
            <span key={k} className={k < ERROS - j.erros ? '' : 'opacity-25 grayscale'}>
              <Icone nome="fogo" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={brutusBate || euBato ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/45" onPointerDown={() => etapa === 'jogo' && (desbloquear(), (martelou.current = true))}>
            {/* a régua */}
            <div className="absolute left-1/2 top-[14%] w-[min(84%,34rem)] -translate-x-1/2">
              <p className="mb-1 text-center font-pixel text-[9px] sm:text-[11px]" style={{ color: naVez ? '#9fe8a0' : '#ffb84a' }}>
                {recente('certo', 1.2) ? 'RETO!' : recente('torto', 1.4) ? `TORTO! ${j.ultimo && j.ultimo.sobra > 0 ? 'MARTELADA A MAIS.' : 'FALTOU MARTELADA.'} DE NOVO.` : naVez ? 'SUA VEZ: IGUAL AO BRUTUS!' : contagem ? `SUA VEZ EM ${contagem}...` : 'O BRUTUS MARTELA. PRESTE ATENÇÃO.'}
              </p>
              <div className="relative h-10 rounded border-2 border-[#8a5a2a] bg-black/70 sm:h-12">
                {Array.from({ length: Math.ceil(largura) + 1 }, (_, b) => (
                  <span key={b} className="absolute inset-y-1 w-px bg-white/15" style={{ left: `${(b / largura) * 100}%` }} />
                ))}
                {frase.map((b, k) => {
                  const mostrada = naVez || k < j.tocadas;
                  return (
                    <span
                      key={k}
                      className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 sm:h-6 sm:w-6"
                      style={{ left: `${((b + 0.5) / largura) * 100}%`, borderColor: naVez ? '#ffe08a' : '#ffb84a', background: mostrada && !naVez ? '#ff8a3a' : 'transparent', opacity: mostrada ? 1 : 0.15 }}
                    />
                  );
                })}
                {naVez &&
                  j.batidas.map((t, k) => {
                    const b = (t - tp.vez) / BATIDA;
                    const perto = tp.suas.some((s) => Math.abs(s - t) <= BOM);
                    return <span key={`b${k}`} className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${((b + 0.5) / largura) * 100}%`, background: perto ? '#9fe8a0' : '#ff5a4a' }} />;
                  })}
                {linhaVisivel && <span className="absolute inset-y-0 w-0.5 bg-white/90" style={{ left: `${((batidaAgora + 0.5) / largura) * 100}%` }} />}
              </div>
            </div>
            {/* a bigorna, a armadura e os dois ferreiros */}
            <div className="absolute bottom-[6%] left-1/2 flex w-[min(92%,40rem)] -translate-x-1/2 items-end justify-between" aria-hidden>
              <div className="w-[24%] transition-transform duration-75" style={{ transform: brutusBate ? 'translateY(4%) rotate(-3deg)' : undefined }}>
                <Retrato quem="brutus" />
              </div>
              <svg viewBox="0 0 60 34" className="w-[44%]">
                <path d="M6 8 H54 L50 14 H40 L38 26 H46 V32 H14 V26 H22 L20 14 H10 Z" fill="#3a3a42" stroke="#15151a" strokeWidth="1" />
                <rect x="14" y="2" width="32" height="7" rx="1.5" fill={amassados ? '#ff8a3a' : '#d8d8e0'} stroke="#6a2a10" strokeWidth="0.6">
                  {amassados > 0 && <animate attributeName="fill" values="#ff8a3a;#ffb84a;#ff8a3a" dur="1s" repeatCount="indefinite" />}
                </rect>
                {Array.from({ length: amassados }, (_, k) => (
                  <ellipse key={k} cx={17 + k * 5.2} cy="5.5" rx="1.6" ry="1" fill="#6a2a10" opacity="0.7" />
                ))}
                {(brutusBate || euBato) && <circle cx="30" cy="2" r="4" fill="#ffe08a" opacity="0.8" />}
              </svg>
              <div className="w-[24%] transition-transform duration-75" style={{ transform: euBato ? 'translateY(4%) rotate(3deg)' : undefined }}>
                <Retrato quem="cassius" />
              </div>
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">"O FERRO ESFRIOU, LATA."</p>
                <p className="max-w-sm text-sm text-white/80">Dica: olhe a régua. As bolinhas são onde o Brutus bateu. Na sua vez, bata quando a linha branca passar por elas.</p>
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
        <div className="flex items-end justify-end gap-3">
          <button
            type="button"
            aria-label="Martelar"
            className="controle-toque flex select-none items-center justify-center gap-2 rounded-lg border-2 border-[#ffb84a] bg-black/55 px-6 font-pixel text-xs text-[#ffb84a] active:bg-[#c8962a]/40"
            style={{ touchAction: 'none', minHeight: '4rem', minWidth: '8rem' }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              desbloquear();
              martelou.current = true;
            }}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            MARTELAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: espaço (ou J) martela · ou toque/clique na forja</p>}
    </div>
  );
}
