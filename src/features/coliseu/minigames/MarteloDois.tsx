import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { BATIDA, BOM, ERROS, FRASES, novoJogo, passo, tempos, type Jogo } from '@/game/historia/minigames/forja';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { BRUTUS, PALETA_BRUTUS } from '@/ui/pixel/historia';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { CenaPx, FaiscasPx, MarteloPx, SpriteG, gladiadorSemArma, paletaDe } from './PixelTreino';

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
  const ultimoDe = (tipo: string) => j.avisos.reduce((m, a) => (a.tipo === tipo && a.t > m ? a.t : m), -99);
  const brutusBate = recente('brutus', 0.15);
  const euBato = recente('bateu', 0.15);
  const contagem = !naVez && j.t >= tp.vez - BATIDA * 2 && j.t < tp.vez ? Math.ceil((tp.vez - j.t) / BATIDA) : 0;
  const amassados = FRASES.length - j.retas;
  const desdeCerto = j.t - ultimoDe('certo');

  // Os martelos: em cima (pronto), sobe antes da batida, desce na batida e volta.
  const desdeB = j.t - ultimoDe('brutus');
  const proxB = j.tocadas < tp.brutus.length ? tp.brutus[j.tocadas]! - j.t : 9;
  const anguloB = desdeB < 0.08 ? -48 : proxB < 0.22 ? -75 - (1 - proxB / 0.22) * 25 : desdeB < 0.3 ? -48 - ((desdeB - 0.08) / 0.22) * 27 : -75;
  const desdeC = j.t - ultimoDe('bateu');
  const anguloC = desdeC < 0.08 ? -136 : desdeC < 0.28 ? -136 + ((desdeC - 0.08) / 0.2) * 40 : naVez ? -96 : -104;
  const faisca = Math.min(desdeB, desdeC);
  const quente = amassados > 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
          MARTELO A DOIS - RETAS {j.retas}/{FRASES.length}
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
            <div className="absolute inset-x-0 bottom-[3%] top-[11%] flex flex-col items-center justify-center gap-2" style={{ containerType: 'size' }}>
              {/* a régua */}
              <div className="w-[min(84%,34rem)] shrink-0">
                <p className="mb-1 rounded bg-black/70 px-2 py-0.5 text-center font-pixel text-[9px] sm:text-[11px]" style={{ color: naVez ? '#9fe8a0' : '#ffb84a' }}>
                  {recente('certo', 1.2) ? 'RETO!' : recente('torto', 1.4) ? `TORTO! ${j.ultimo && j.ultimo.sobra > 0 ? 'MARTELADA A MAIS.' : 'FALTOU MARTELADA.'} DE NOVO.` : naVez ? 'SUA VEZ: IGUAL AO BRUTUS!' : contagem ? `SUA VEZ EM ${contagem}...` : 'O BRUTUS MARTELA. PRESTE ATENÇÃO.'}
                </p>
                <div className="relative h-9 rounded border-2 border-[#8a5a2a] bg-black/80 sm:h-12">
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
              {/* a bigorna, a couraça e os dois ferreiros, cada um com o seu martelo */}
              <CenaPx
                vb="12 4 106 43"
                className="min-h-0 shrink"
                style={{ width: `min(${toque ? '100cqw - 19rem' : '100cqw - 2rem'}, (100cqh - 5.5rem) * 2.465)`, maxHeight: 'calc(100cqh - 5rem)' }}
              >
                {/* o brilho da forja no chão */}
                <rect x="12" y="45" width="106" height="2" fill="#1a0e08" opacity="0.6" />
                <SpriteG grade={BRUTUS} paleta={PALETA_BRUTUS} x={18} y={12} />
                <MarteloPx x={41} y={36} angulo={anguloB} cabo={20} />
                {/* a bigorna */}
                <rect x="44" y="25" width="34" height="4" fill="#4a4a54" />
                <rect x="44" y="25" width="34" height="1" fill="#7a7a88" />
                <rect x="40" y="26" width="4" height="2" fill="#4a4a54" />
                <rect x="52" y="29" width="18" height="8" fill="#3a3a42" />
                <rect x="48" y="37" width="26" height="4" fill="#2e2e36" />
                <rect x="46" y="41" width="30" height="5" fill="#3a2414" />
                <rect x="46" y="41" width="30" height="1" fill="#5a3a20" />
                {/* a couraça: um amassado some a cada frase reta */}
                <SpriteG grade={COURACA} paleta={quente ? COURACA_QUENTE : COURACA_FRIA} x={50} y={13} />
                {quente && (
                  <rect x="51" y="16" width="20" height="6" fill="#ffd04a">
                    <animate attributeName="opacity" values="0;0.3;0" dur="1.2s" repeatCount="indefinite" />
                  </rect>
                )}
                {AMASSADOS.map(([ax, ay], k) =>
                  k < amassados ? (
                    <g key={k}>
                      <rect x={ax} y={ay} width="2" height="1" fill="#5a1a08" />
                      <rect x={ax + 1} y={ay + 1} width="1" height="1" fill="#a0300a" />
                      <rect x={ax} y={ay + 1} width="1" height="1" fill="#ffd08a" />
                    </g>
                  ) : k === amassados && desdeCerto < 0.7 ? (
                    <rect key={k} x={ax - 1} y={ay - 1} width="5" height="4" fill="#fff6c8" opacity={1 - desdeCerto / 0.7} />
                  ) : null,
                )}
                <FaiscasPx x={61} y={16} idade={faisca} />
                <SpriteG grade={gladiadorSemArma('claude')} paleta={paletaDe('claude')} x={73.6} y={14.8} escala={0.6} espelhar />
                <MarteloPx x={82} y={34} angulo={anguloC} cabo={20} />
              </CenaPx>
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
            className="controle-toque flex select-none flex-col items-center justify-center gap-1 rounded-lg border-2 border-[#ffb84a] bg-black/55 px-5 font-pixel text-[10px] text-[#ffb84a] active:bg-[#c8962a]/40"
            style={{ touchAction: 'none', minHeight: '4.5rem', minWidth: '7.5rem' }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              desbloquear();
              martelou.current = true;
            }}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            <svg viewBox="-2 -5 24 10" className="w-10" shapeRendering="crispEdges" aria-hidden>
              <MarteloPx x={0} y={0} angulo={0} cabo={16} />
            </svg>
            MARTELAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: espaço (ou J) martela - ou toque/clique na forja</p>}
    </div>
  );
}

/** Onde ficam os amassados da couraça (um por frase). */
const AMASSADOS: [number, number][] = [
  [54, 17],
  [66, 16],
  [56, 21],
  [64, 20],
  [57, 15],
  [68, 19],
];

/** A couraça (22 x 12): ombreiras, o recorte do pescoço e a quilha no meio. */
const COURACA = [
  '...KKKKK......KKKKK...',
  '..KOOOOOKKKKKKOOOOOK..',
  '.KOhOOOOOOLLOOOOOOOOK.',
  'KOOhOOOOOOLLOOOOOOOOOK',
  'KOOhOOOOOOLLOOOOOOOOOK',
  'KOOhOOOOOOLLOOOOOOOOOK',
  'KOOhOOOOOOLLOOOOOOOOdK',
  '.KOhOOOOOOLLOOOOOOOdK.',
  '.KOOOOOOOOLLOOOOOOOdK.',
  '..KOOOOOOOLLOOOOOOdK..',
  '...KddddddddddddddK...',
  '....KKKKKKKKKKKKKK....',
];
const COURACA_QUENTE = { K: '#5a1a08', O: '#ff8a3a', h: '#ffd08a', L: '#ffb84a', d: '#d0501a' };
const COURACA_FRIA = { K: '#2a2a36', O: '#c8ccd8', h: '#ffffff', L: '#eef0f6', d: '#8a8e9c' };
