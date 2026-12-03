import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { LANCADORES, PAUSA, PERGUNTAS, PREPARO, TIPOS, VOZ, XESCUDO, XLIVIA, alvo, novoJogo, passo, pEscudo, posicao, type Jogo, type Tipo } from '@/game/historia/minigames/tribuna';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O ESCUDO DA TRIBUNA (refeito em 03/12/2026; era o "proteger"). Você é o Cassius: arraste para
 * cima e para baixo (ou setas) e ele leva o escudo até o alvo de cada coisa jogada na Lívia.
 * Os guardas aparecem nos telhados (e um na rua, com os barris): cada um levanta a coisa antes de
 * jogar. O anel na frente do Cassius mostra o desenho do que vem. Lógica em
 * game/historia/minigames/tribuna.ts.
 */

/** A tribuna em pixel: degraus de mármore, o pano vermelho com franja dourada. */
function TribunaPixel() {
  return (
    <svg viewBox="0 0 40 24" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={20} width={40} height={4} fill="#b8ac94" />
      <rect x={0} y={20} width={40} height={1} fill="#e8dcc4" />
      <rect x={3} y={16} width={34} height={4} fill="#c8bca4" />
      <rect x={3} y={16} width={34} height={1} fill="#f0e6d0" />
      <rect x={6} y={2} width={28} height={14} fill="#d8ccb4" />
      <rect x={6} y={2} width={28} height={2} fill="#f4ecd8" />
      <rect x={8} y={4} width={2} height={12} fill="#b8ac94" />
      <rect x={30} y={4} width={2} height={12} fill="#b8ac94" />
      {/* o pano */}
      <rect x={12} y={3} width={16} height={10} fill="#a8242a" />
      <rect x={12} y={3} width={16} height={1} fill="#d8443a" />
      {/* a coroa de louros dourada */}
      <rect x={16} y={6} width={1} height={4} fill="#f2c14e" />
      <rect x={23} y={6} width={1} height={4} fill="#f2c14e" />
      <rect x={17} y={5} width={1} height={1} fill="#f2c14e" />
      <rect x={22} y={5} width={1} height={1} fill="#f2c14e" />
      <rect x={17} y={10} width={2} height={1} fill="#f2c14e" />
      <rect x={21} y={10} width={2} height={1} fill="#f2c14e" />
      <rect x={19} y={11} width={2} height={1} fill="#f2c14e" />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} x={12 + k * 2} y={13} width={1} height={1.5} fill="#f2c14e" />
      ))}
    </svg>
  );
}

/** A estante de ler (de madeira), com o livro aberto em cima. */
function Estante() {
  return (
    <svg viewBox="0 0 10 16" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={1} y={1} width={8} height={2} fill="#f4ecd8" />
      <rect x={4.5} y={1} width={1} height={2} fill="#8a7a5a" />
      <rect x={0} y={3} width={10} height={2} fill="#6a4020" />
      <rect x={4} y={5} width={2} height={9} fill="#7a4a24" />
      <rect x={2} y={14} width={6} height={2} fill="#5a3418" />
    </svg>
  );
}

/** Onde cada guarda fica: o telhado (o da rua, no chão). */
const TELHADO = [0, 0.1, 0.32, 0.46];
const ICONE: Record<Tipo, NomeIcone> = { tomate: 'tomate', pedra: 'pedra', tocha: 'fogo', flecha: 'flecha', barril: 'barril' };
const COR: Record<Tipo, string> = { tomate: '#e0282c', pedra: '#b8b0a0', tocha: '#ffb03a', flecha: '#f4e2b4', barril: '#a8743a' };
const BAIXO = 8;
const ALTO = 86;
const sy = (y: number) => BAIXO + y * (ALTO - BAIXO); // altura -> % de baixo
const sx = (x: number) => x * 100;

export function EscudoTribuna({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const quer = useRef<number | null>(null);
  const teclas = useRef({ cima: false, baixo: false });
  const area = useRef<HTMLDivElement>(null);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const muda = (ev: KeyboardEvent, ligado: boolean) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') teclas.current.cima = ligado;
      else if (k === 'arrowdown' || k === 's') teclas.current.baixo = ligado;
      else return;
      ev.preventDefault();
      if (ligado) {
        desbloquear();
        quer.current = null;
      }
    };
    const baixo = (ev: KeyboardEvent) => muda(ev, true);
    const cima = (ev: KeyboardEvent) => muda(ev, false);
    const solta = () => (teclas.current = { cima: false, baixo: false });
    window.addEventListener('keydown', baixo);
    window.addEventListener('keyup', cima);
    window.addEventListener('blur', solta);
    return () => {
      window.removeEventListener('keydown', baixo);
      window.removeEventListener('keyup', cima);
      window.removeEventListener('blur', solta);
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
      const mexe = (teclas.current.cima ? 1 : 0) - (teclas.current.baixo ? 1 : 0);
      const novo = passo(velho, quer.current, mexe, dt);
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if (av.tipo === 'bloqueou') tocar('escudoMetal');
        if (av.tipo === 'acertou') tocar('dano');
        if (av.tipo === 'pergunta') tocar('pagina');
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

  // o dedo: a altura dele vira a altura que o Cassius quer
  const dedo = (ev: React.PointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return;
    const deBaixo = ((r.bottom - ev.clientY) / r.height) * 100;
    quer.current = Math.max(0, Math.min(1, (deBaixo - BAIXO) / (ALTO - BAIXO)));
  };

  const j = jogo;
  const naPausa = j.saiu === 0;
  const ai = j.avisos.some((a) => a.tipo === 'acertou' && j.t - a.t < 0.45);
  const bateu = j.bloqueados.some((b) => j.t - b.t < 0.2);
  // quanto o Cassius está no ar (0 = no chão)
  const pulo = Math.max(0, Math.min(1, (j.y - 0.12) / 0.4));
  // quem vai jogar logo: o guarda levanta a coisa (PREPARO segundos antes)
  const lista = PERGUNTAS[j.pergunta] ?? [];
  const tp = j.t - j.perguntaT - PAUSA;
  const proximas = lista
    .slice(j.saiu)
    .map((l) => ({ quem: l.quem, tipo: l.tipo, falta: l.t - tp }))
    .filter((p) => p.falta <= PREPARO);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          PERGUNTA {j.pergunta + 1}/{PERGUNTAS.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Voz da Lívia: ${j.voz} de ${VOZ}`}>
          <span className="mr-1 font-pixel text-[8px] text-[#f4e2b4]">VOZ</span>
          {Array.from({ length: VOZ }, (_, k) => (
            <span key={k} className={k < j.voz ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div
            ref={area}
            className="absolute inset-0 z-[5] overflow-hidden bg-black/25"
            style={{ touchAction: 'none' }}
            onPointerDown={(ev) => {
              if (etapa !== 'jogo') return;
              desbloquear();
              (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
              dedo(ev);
            }}
            onPointerMove={(ev) => ev.buttons && etapa === 'jogo' && dedo(ev)}
          >
            {/* os telhados e os guardas da Guarda: cada um levanta a coisa antes de jogar */}
            {LANCADORES.map((l, q) => {
              const prepara = proximas.find((p) => p.quem === q);
              const jogou = j.voando.some((v) => v.quem === q && j.t - v.t0 < 0.25);
              const giro = prepara ? -14 * Math.min(1, (PREPARO - prepara.falta) / PREPARO) : jogou ? 12 : 0;
              return (
                <div key={`g${q}`} className="pointer-events-none" aria-hidden>
                  {q > 0 && (
                    <div className="absolute bottom-0 border-x-2 border-t-2 border-[#3a2a20] bg-[#7a5a44]" style={{ left: `${sx(l.x) - 4.5}%`, width: '9%', height: `${sy(TELHADO[q]!)}%` }}>
                      <span className="absolute inset-x-[-6%] -top-2 h-2 bg-[#a04a2a]" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #a04a2a 0 8px, #7a3420 8px 10px)' }} />
                      <span className="absolute left-[25%] top-[20%] h-[12%] w-[20%] bg-[#2a1a10]" />
                      <span className="absolute right-[20%] top-[20%] h-[12%] w-[20%] bg-[#2a1a10]" />
                    </div>
                  )}
                  <div className="absolute -translate-x-1/2" style={{ left: `${sx(l.x)}%`, bottom: `${sy(TELHADO[q]!) - (q === 0 ? 8 : 0)}%`, width: '6.5%', minWidth: '2rem' }}>
                    <div style={{ transform: `rotate(${giro}deg)`, transformOrigin: 'bottom center', transition: 'transform 90ms' }}>
                      <Retrato quem="guarda" espelhar />
                    </div>
                    {prepara && (
                      <span className="absolute -top-[30%] left-[40%] w-[55%]" style={{ minWidth: '1rem', rotate: `${giro * 2}deg` }}>
                        <Icone nome={ICONE[prepara.tipo]} className="w-full" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {/* a tribuna e a Lívia lendo na estante */}
            <div className="pointer-events-none absolute" style={{ left: `${sx(XLIVIA) - 10}%`, width: '20%', bottom: 0, height: `${sy(0.22)}%` }}>
              <TribunaPixel />
            </div>
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${sx(XLIVIA)}%`, bottom: `${sy(0.22) - 1}%`, width: '9%', minWidth: '2.4rem' }}>
              <div className={ai ? 'tremer' : 'respirar'}>
                <Retrato quem="livia" />
              </div>
            </div>
            <div className="pointer-events-none absolute" style={{ left: `${sx(XLIVIA) + 3}%`, bottom: `${sy(0.22) - 1}%`, width: '4%', height: '13%' }}>
              <Estante />
            </div>
            {/* os alvos: onde cada coisa vai cruzar a linha do escudo */}
            {j.voando
              .filter((v) => !v.passou)
              .map((v) => {
                const p = (j.t - v.t0) / TIPOS[v.tipo].dur / pEscudo(v.quem);
                return (
                  <span
                    key={`a${v.id}`}
                    className="pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 translate-y-1/2 items-center justify-center border-[3px] bg-black/55 sm:h-11 sm:w-11 lg:h-14 lg:w-14"
                    style={{ left: `${sx(XESCUDO) + 4}%`, bottom: `${sy(alvo(v.tipo, v.quem))}%`, borderColor: COR[v.tipo], opacity: 0.55 + Math.min(0.45, p * 0.45), borderStyle: p > 0.7 ? 'solid' : 'dashed' }}
                  >
                    <Icone nome={ICONE[v.tipo]} className="w-[70%]" />
                  </span>
                );
              })}
            {/* o Cassius com o escudo (a sombra no chão mostra que ele está pulando) */}
            <span className="pointer-events-none absolute h-[3%] -translate-x-1/2 bg-black/45" style={{ left: `${sx(XESCUDO) - 2}%`, bottom: `${BAIXO - 4}%`, width: `${8 - pulo * 4}%` }} />
            <div className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${sx(XESCUDO) - 2}%`, bottom: `${sy(j.y)}%`, width: '10%', minWidth: '2.6rem' }}>
              {/* no ar: o pulo (inclinado, pernas encolhidas) */}
              <div
                className={bateu ? 'pose-escudo' : ''}
                style={{ filter: bateu ? 'drop-shadow(0 0 8px #ffe08a)' : undefined, transform: pulo > 0.1 ? `rotate(${-8 * pulo}deg) scaleY(${1 - pulo * 0.12})` : undefined, transformOrigin: 'bottom center' }}
              >
                <Retrato quem="cassius" espelhar />
              </div>
            </div>
            {/* o que está voando */}
            {j.voando.map((v) => {
              const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur);
              const pos = posicao(v.tipo, v.quem, p);
              const gira = v.tipo === 'flecha' ? 180 : v.tipo === 'barril' ? -p * 900 : p * 720;
              return (
                <span key={v.id} className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${sx(pos.x)}%`, bottom: `${sy(pos.y)}%`, width: v.tipo === 'barril' ? '6%' : '4.5%', minWidth: '1.4rem', rotate: `${gira}deg` }}>
                  <Icone nome={ICONE[v.tipo]} className="w-full" />
                </span>
              );
            })}
            {/* o que bateu no escudo estoura */}
            {j.bloqueados.map((b) => (
              <span key={`b${b.id}`} className="pointer-events-none absolute" style={{ left: `${sx(XESCUDO) + 5}%`, bottom: `${sy(b.y)}%` }}>
                {[-60, -20, 20, 60, 100, 140].map((a, k) => (
                  <span key={k} className="faisca-forja absolute block h-[5px] w-[5px]" style={{ '--ang': `${a}deg`, background: COR[b.tipo] } as React.CSSProperties} />
                ))}
              </span>
            ))}
            {naPausa && etapa === 'jogo' && (
              <div className="pointer-events-none absolute inset-x-0 top-[22%] flex flex-col items-center gap-1 text-center">
                <p className="font-pixel text-xs text-[#f2c14e] [text-shadow:2px_2px_0_#000] sm:text-base">PERGUNTA {j.pergunta + 1}</p>
                {j.pergunta === 0 && <p className="font-pixel text-[9px] text-white [text-shadow:2px_2px_0_#000] sm:text-xs">{toque ? 'ARRASTE O DEDO PARA CIMA E PARA BAIXO' : 'SETAS (OU ARRASTE) PARA MOVER O ESCUDO'}</p>}
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">A LÍVIA PERDEU A VOZ</p>
                <p className="max-w-sm text-sm text-white/80">Dica: assim que algo é jogado, aparece um anel na frente do Cassius. Leve o escudo até o anel. Você volta na pergunta {j.pergunta + 1}.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo(j.pergunta);
                    jogoRef.current = n;
                    quer.current = null;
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
