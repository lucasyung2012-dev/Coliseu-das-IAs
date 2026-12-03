import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { BOM, ERROS, N_FRASES, escondida, novoJogo, passo, pontoDeControle, tempos, type Erro, type Jogo } from '@/game/historia/minigames/forja';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { BRUTUS, PALETA_BRUTUS } from '@/ui/pixel/historia';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';
import { CenaPx, DerrotaTreino, FaiscasPx, MarteloPx, SpriteG, VitoriaTreino, gladiadorSemArma, paletaDe } from './PixelTreino';

/**
 * MARTELO A DOIS (refeito em 03/12/2026; era a "forja"). O Brutus martela um ritmo, você responde
 * igual. A régua de cima mostra as marcas (da 4ª frase em diante, elas somem na sua vez). Quem
 * martela aparece no retrato do lado da régua; o resultado é um certo/xis de pixel (sem texto).
 * Lógica em game/historia/minigames/forja.ts.
 */

/** O martelo grande do botão (blocos de pixel, legível de longe). */
function MarteloBotao() {
  return (
    <svg viewBox="0 0 16 16" className="w-11 sm:w-12" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={2} width={11} height={6} fill="#2a2a32" />
      <rect x={1} y={2} width={11} height={2} fill="#b8b8c8" />
      <rect x={2} y={4} width={1} height={3} fill="#5a5a68" />
      <rect x={11} y={3} width={2} height={4} fill="#1a1a20" />
      <rect x={5} y={8} width={3} height={7} fill="#8a5a2a" />
      <rect x={5} y={8} width={1} height={7} fill="#c08a4a" />
      <rect x={4} y={14} width={5} height={2} fill="#5a3418" />
    </svg>
  );
}

/** O rosto de quem martela agora (um recorte do retrato). */
function Rosto({ quem, ativo, cor }: { quem: 'brutus' | 'cassius'; ativo: boolean; cor: string }) {
  return (
    <span
      className="relative block h-10 w-10 shrink-0 overflow-hidden border-[3px] bg-[#1a120c] sm:h-14 sm:w-14 lg:h-20 lg:w-20"
      style={{
        borderColor: ativo ? cor : '#3a2a20',
        opacity: ativo ? 1 : 0.45,
      }}
    >
      <span className="absolute left-1/2 top-[2%] block w-[150%] -translate-x-1/2">
        <Retrato quem={quem} espelhar={quem === 'cassius'} />
      </span>
    </span>
  );
}

/** A dica da derrota: as marcas do Brutus em cima, as suas embaixo; em vermelho, o que deu errado. */
function DicaRitmo({ erro }: { erro: Erro }) {
  const marcas = [2, 10, 14, 22];
  return (
    <svg viewBox="0 0 30 18" className="w-52 sm:w-64 lg:w-96" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={30} height={7} fill="#2a1a10" />
      <rect x={0} y={10} width={30} height={7} fill="#2a1a10" />
      {marcas.map((x, k) => {
        // fora do tempo: a terceira martelada caiu atrasada; faltando: a terceira não veio
        const ruim = k === 2 && (erro === 'tempo' || erro === 'menos');
        const dx = ruim && erro === 'tempo' ? 3 : 0;
        return (
          <g key={x}>
            <rect x={x} y={2} width={3} height={3} fill="#ff8a3a" />
            {ruim && erro === 'menos' ? (
              <g>
                <rect x={x} y={12} width={3} height={1} fill="#ff5a4a" />
                <rect x={x} y={14} width={3} height={1} fill="#ff5a4a" />
                <rect x={x} y={13} width={1} height={1} fill="#ff5a4a" />
                <rect x={x + 2} y={13} width={1} height={1} fill="#ff5a4a" />
              </g>
            ) : (
              <rect x={x + dx} y={12} width={3} height={3} fill={ruim ? '#ff5a4a' : '#9fe8a0'} />
            )}
            <rect x={x + 1} y={7} width={1} height={3} fill="#f4e2b4" opacity={0.5} />
          </g>
        );
      })}
      {/* a mais: uma martelada onde o Brutus não bateu */}
      {erro === 'mais' && <rect x={6} y={12} width={3} height={3} fill="#ff5a4a" />}
    </svg>
  );
}
export function MarteloDois({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  (window as any).__mg = (f: (j: Jogo) => Jogo) => { jogoRef.current = f(jogoRef.current); }; // TEMP-HOOK
  const martelou = useRef(false);
  // a tecla que estava apertada na hora de perder não pode clicar o TENTAR DE NOVO
  const perdeuEm = useRef(0);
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
        if (av.tipo === 'tique' && escondida(novo)) tocar('clique');
        if (av.tipo === 'certo') tocar('selecionar');
        if (av.tipo === 'torto') tocar('falha');
      }
      jogoRef.current = novo;
      setJogo(novo);
      if (novo.fim === 'ganhou') {
        tocar('fanfarra');
        setEtapa('venceu');
        return;
      }
      if (novo.fim === 'perdeu') {
        tocar('derrota');
        perdeuEm.current = performance.now();
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const j = jogo;
  const tp = tempos(j.rodada, j.frases);
  const BATIDA = tp.batida;
  const frase = tp.frase;
  const esconde = escondida(j);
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
  const amassados = N_FRASES - j.retas;
  const certo = recente('certo', 1.2);
  const torto = recente('torto', 1.4);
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
      {etapa === 'jogo' && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-pixel text-[9px] text-[#ffb84a] sm:text-[10px]">
            MARTELO A DOIS - RETAS {j.retas}/{N_FRASES}
          </p>
          <span className="inline-flex shrink-0 items-center gap-0.5" aria-label={`Calor do ferro: ${ERROS - j.erros} de ${ERROS}`}>
            <span className="mr-1 font-pixel text-[9px] text-[#f4e2b4]">CALOR</span>
            {Array.from({ length: ERROS }, (_, k) => (
              <span key={k} className={k < ERROS - j.erros ? '' : 'opacity-25 grayscale'}>
                <Icone nome="fogo" className="inline-block w-3.5 align-middle" />
              </span>
            ))}
          </span>
        </div>
      )}
      <Palco lugar={lugar} className={brutusBate || euBato ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/45" onPointerDown={() => etapa === 'jogo' && (desbloquear(), (martelou.current = true))}>
            <div className="absolute inset-x-0 bottom-[3%] top-[11%] flex flex-col items-center justify-center gap-2" style={{ containerType: 'size' }}>
              {/* a régua: quem martela (retrato), as marcas e o resultado (certo/xis) */}
              {etapa === 'jogo' && (
                <div className="flex w-[min(92%,48rem)] lg:w-[min(94%,66rem)] shrink-0 items-center gap-2">
                  <Rosto quem={naVez || contagem ? 'cassius' : 'brutus'} ativo={!certo && !torto} cor={naVez || contagem ? '#9fe8a0' : '#ffb84a'} />
                  <div
                    className="relative h-10 flex-1 border-[3px] bg-black/80 sm:h-14 lg:h-20"
                    style={{
                      borderColor: certo ? '#6ad86a' : torto ? '#ff5a4a' : naVez ? '#9fe8a0' : '#8a5a2a',
                    }}
                    aria-label={naVez ? 'Sua vez' : 'Vez do Brutus'}
                  >
                    {/* a grade das batidas fica sempre; na sua vez, a batida que acabou de soar pisca */}
                    {Array.from({ length: Math.floor(tp.ultima) + 1 }, (_, b) => {
                      const pisca = naVez && b === j.tiques - 1 && j.t - ultimoDe('tique') < 0.18;
                      return (
                        <span
                          key={b}
                          className="absolute inset-y-1 w-[2px]"
                          style={{ left: `${((b + 0.5) / largura) * 100}%`, background: pisca ? '#9fe8a0' : naVez && esconde ? 'rgba(159,232,160,0.5)' : 'rgba(255,255,255,0.15)', width: pisca ? 6 : 2, transform: 'translateX(-50%)' }}
                        />
                      );
                    })}
                    {frase.map((b, k) => {
                      const ouvida = k < j.tocadas;
                      const mostrada = naVez ? !esconde : ouvida;
                      if (!mostrada && naVez) return null;
                      return (
                        <span
                          key={k}
                          className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-[3px] sm:h-6 sm:w-6 lg:h-9 lg:w-9"
                          style={{
                            left: `${((b + 0.5) / largura) * 100}%`,
                            borderColor: naVez ? '#ffe08a' : '#ffb84a',
                            background: mostrada && !naVez ? '#ff8a3a' : 'transparent',
                            opacity: mostrada ? 1 : 0.12,
                          }}
                        />
                      );
                    })}
                    {naVez &&
                      !esconde &&
                      j.batidas.map((t, k) => {
                        const b = (t - tp.vez) / BATIDA;
                        const perto = tp.suas.some((x) => Math.abs(x - t) <= BOM);
                        return (
                          <span
                            key={`b${k}`}
                            className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 sm:h-3.5 sm:w-3.5"
                            style={{
                              left: `${((b + 0.5) / largura) * 100}%`,
                              background: perto ? '#9fe8a0' : '#ff5a4a',
                            }}
                          />
                        );
                      })}
                    {linhaVisivel && (
                      <span
                        className="absolute inset-y-0 w-[3px] bg-white/90"
                        style={{
                          left: `${((batidaAgora + 0.5) / largura) * 100}%`,
                        }}
                      />
                    )}
                    {/* a contagem para a sua vez: pontos que acendem */}
                    {contagem > 0 && (
                      <span className="absolute inset-0 flex items-center justify-center gap-2">
                        {[2, 1].map((n) => (
                          <span
                            key={n}
                            className="block h-3 w-3 sm:h-4 sm:w-4"
                            style={{
                              background: contagem <= n ? '#9fe8a0' : '#ffffff22',
                            }}
                          />
                        ))}
                      </span>
                    )}
                    {/* nas últimas frases: o olho avisa que as marcas vão sumir (decore!) */}
                    {esconde && !naVez && (
                      <span className="absolute -top-[3px] right-1 w-5 -translate-y-full sm:w-7" aria-label="Decore: as marcas somem na sua vez">
                        <Icone nome="olho" className="w-full" />
                      </span>
                    )}
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center sm:h-14 sm:w-14 lg:h-20 lg:w-20" aria-live="polite">
                    {certo ? <Icone nome="check" className="surgir w-full" /> : torto ? <Icone nome="xis" className="surgir w-[85%]" /> : null}
                  </span>
                </div>
              )}
              {/* a bigorna, a couraça e os dois ferreiros, cada um com o seu martelo */}
              <CenaPx
                vb="12 4 106 43"
                className="min-h-0 shrink"
                style={{
                  width: `min(${toque ? '100cqw - 19rem' : '100cqw - 2rem'}, (100cqh - 5.5rem) * 2.465)`,
                  maxHeight: 'calc(100cqh - 5rem)',
                }}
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
            {etapa === 'venceu' && <VitoriaTreino titulo="RETA!" onFim={() => setEtapa('fim')} />}
            {etapa === 'perdeu' && (
              <DerrotaTreino
                titulo="O FERRO ESFRIOU"
                desenho={<DicaRitmo erro={j.ultimo?.erro ?? 'menos'} />}
                linha={
                  j.ultimo?.erro === 'mais' ? 'MARTELADA A MAIS: SÓ ONDE O BRUTUS BATEU' : j.ultimo?.erro === 'tempo' ? 'FORA DO TEMPO: NO RITMO DO BRUTUS' : 'FALTOU MARTELADA: UMA EM CADA MARCA'
                }
                onDeNovo={() => {
                  if (performance.now() - perdeuEm.current < 400) return;
                  const n = novoJogo(undefined, pontoDeControle(j));
                  jogoRef.current = n;
                  setJogo(n);
                  setEtapa('jogo');
                }}
              />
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
            style={{
              touchAction: 'none',
              minHeight: '4.5rem',
              minWidth: '7.5rem',
            }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              desbloquear();
              martelou.current = true;
            }}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            <MarteloBotao />
            MARTELAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Espaço martela</p>}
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
const COURACA_QUENTE = {
  K: '#5a1a08',
  O: '#ff8a3a',
  h: '#ffd08a',
  L: '#ffb84a',
  d: '#d0501a',
};
const COURACA_FRIA = {
  K: '#2a2a36',
  O: '#c8ccd8',
  h: '#ffffff',
  L: '#eef0f6',
  d: '#8a8e9c',
};
