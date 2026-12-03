import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { LANCADORES, NIVEIS, PAUSA, PERGUNTAS_N, PREPARO, TIPOS, VOZ, XESCUDO, XLIVIA, alvoY, nivelDe, novoJogo, passo, pEscudo, posicao, type Jogo, type Tipo } from '@/game/historia/minigames/tribuna';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O ESCUDO DA TRIBUNA (refeito em 03/12/2026; era o "proteger"). Você é o Cassius, num andaime de
 * quatro degraus na frente da tribuna: toque/arraste na altura (ou setas) e ele pula para o degrau.
 * Os guardas aparecem nos telhados (e um na rua, com os barris): cada um levanta a coisa antes de
 * jogar e, no fim do preparo, já mira (o alvo aparece tracejado). O quadrado na frente do Cassius
 * mostra o desenho do que vem e enche até a hora de passar. A cada pergunta, a Lívia mostra o
 * pergaminho da pergunta. Lógica em game/historia/minigames/tribuna.ts.
 */

/** O que a Lívia lê em cada onda: as perguntas 4 a 7 do livro (as três primeiras ela leu antes). */
const PRIMEIRA = 4;
const PERGUNTAS_TEXTO = ['POR QUE TEMER QUEM PENSA DIFERENTE?', 'QUEM DECIDE O QUE A GENTE LÊ?', 'POR QUE QUEIMAR UM LIVRO?', 'E SE O MEDO FOR FALTA DE CONVERSA?'];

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
      <rect x={12} y={3} width={16} height={10} fill="#a8242a" />
      <rect x={12} y={3} width={16} height={1} fill="#d8443a" />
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

/** Uma tábua do andaime (madeira com a borda clara e os pregos). */
function Tabua() {
  return (
    <svg viewBox="0 0 24 4" preserveAspectRatio="none" className="h-full w-full" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={24} height={4} fill="#7a4a24" />
      <rect x={0} y={0} width={24} height={1} fill="#c08a4a" />
      <rect x={0} y={3} width={24} height={1} fill="#4a2a14" />
      <rect x={2} y={1} width={1} height={1} fill="#2a1a10" />
      <rect x={21} y={1} width={1} height={1} fill="#2a1a10" />
    </svg>
  );
}

/** A dica da derrota: o Cassius no degrau do alvo que chega primeiro. */
function DicaDegrau() {
  return (
    <svg viewBox="0 0 48 30" className="w-40 sm:w-48" shapeRendering="crispEdges" aria-hidden>
      <rect x={0} y={0} width={48} height={30} fill="#1e1610" />
      {/* andaime */}
      <rect x={6} y={4} width={2} height={26} fill="#5a3418" />
      <rect x={22} y={4} width={2} height={26} fill="#5a3418" />
      {[8, 16, 24].map((y) => (
        <rect key={y} x={4} y={y} width={22} height={2} fill="#c08a4a" />
      ))}
      {/* o Cassius com o escudo no degrau do meio */}
      <rect x={11} y={10} width={5} height={6} fill="#d8dce4" />
      <rect x={12} y={8} width={3} height={2} fill="#ff8a4a" />
      <rect x={16} y={10} width={3} height={5} fill="#e87a3a" />
      {/* o alvo que chega primeiro (cheio) e o depois (vazio) */}
      <rect x={30} y={9} width={7} height={7} fill="none" stroke="#e0282c" strokeWidth={1} />
      <rect x={32} y={11} width={3} height={3} fill="#e0282c" />
      <rect x={30} y={1} width={7} height={6} fill="none" stroke="#b8b0a0" strokeWidth={1} strokeDasharray="1 1" />
      {/* o certo de pixel: este é o que o escudo pega */}
      <rect x={39} y={12} width={1} height={1} fill="#6ad86a" />
      <rect x={40} y={13} width={1} height={1} fill="#6ad86a" />
      <rect x={41} y={12} width={1} height={1} fill="#6ad86a" />
      <rect x={42} y={11} width={1} height={1} fill="#6ad86a" />
      <rect x={43} y={10} width={1} height={1} fill="#6ad86a" />
      <rect x={44} y={9} width={1} height={1} fill="#6ad86a" />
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
/** Altura do Cassius (% do palco) e onde ficam os pés em relação ao escudo. */
const ALTURA = 19;
const pes = (y: number) => sy(y) - ALTURA * 0.5;
/** A beirada do andaime (o Cassius fica no meio dela). */
const XANDAIME = sx(XESCUDO) - 2;

export function EscudoTribuna({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'venceu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo());
  const jogoRef = useRef(jogo);
  const quer = useRef(0);
  const area = useRef<HTMLDivElement>(null);
  const pausado = usePausado();
  const toque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const k = ev.key.toLowerCase();
      const d = k === 'arrowup' || k === 'w' ? 1 : k === 'arrowdown' || k === 's' ? -1 : 0;
      if (!d) return;
      ev.preventDefault();
      if (ev.repeat) return;
      desbloquear();
      quer.current = Math.max(0, Math.min(NIVEIS.length - 1, quer.current + d));
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  useEffect(() => {
    if (etapa !== 'jogo' || pausado) return;
    let id = 0;
    let t0 = performance.now();
    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - t0) / 1000);
      t0 = agora;
      const velho = jogoRef.current;
      const novo = passo(velho, quer.current, dt);
      if (novo.nivel !== velho.nivel) tocar('passos');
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
        setEtapa('venceu');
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

  // a batida da vitória: a página virada aparece e depois a conversa
  useEffect(() => {
    if (etapa !== 'venceu') return;
    const id = window.setTimeout(() => setEtapa('fim'), 1500);
    return () => window.clearTimeout(id);
  }, [etapa]);

  // o dedo: a altura dele escolhe o degrau
  const dedo = (ev: React.PointerEvent) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return;
    const deBaixo = ((r.bottom - ev.clientY) / r.height) * 100;
    quer.current = nivelDe((deBaixo - BAIXO) / (ALTO - BAIXO));
  };

  const j = jogo;
  const tp = j.t - j.perguntaT - PAUSA;
  const naPausa = j.saiu === 0 && tp < 0;
  const ai = j.avisos.some((a) => a.tipo === 'acertou' && j.t - a.t < 0.45);
  const bateu = j.bloqueados.some((b) => j.t - b.t < 0.2);
  const noAr = Math.abs(j.y - alvoY(j.nivel)) > 0.01;
  // quem vai jogar logo: o guarda levanta a coisa (PREPARO segundos antes) e mira no fim
  const proximas = j.onda
    .slice(j.saiu)
    .map((l) => ({ ...l, falta: l.t - tp }))
    .filter((p) => p.falta <= PREPARO);
  // o degrau mais baixo debaixo do Cassius (para a sombra quando ele pula)
  const pisoAbaixo = NIVEIS.reduce((m, y, n) => (y <= j.y + 0.001 ? n : m), 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          PERGUNTA {j.pergunta + PRIMEIRA} - ONDA {j.pergunta + 1}/{PERGUNTAS_N}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Voz da Lívia: ${j.voz} de ${VOZ}`}>
          <span className="mr-1 font-pixel text-[9px] text-[#f4e2b4]">VOZ</span>
          {Array.from({ length: VOZ }, (_, k) => (
            <span key={k} className={k < j.voz ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={ai ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu' || etapa === 'venceu') && (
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
            {/* o andaime: dois postes e as tábuas dos três degraus de cima */}
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {[-6, 5].map((dx) => (
                <span key={dx} className="absolute bottom-0 block w-[0.8%] min-w-[5px] border-x border-[#2a1a10] bg-[#6a4020]" style={{ left: `${XANDAIME + dx}%`, height: `${pes(NIVEIS[3]!) + 3}%` }} />
              ))}
              {NIVEIS.slice(1).map((y, n) => (
                <span key={n} className="absolute block h-[3%] min-h-[8px] w-[13%]" style={{ left: `${XANDAIME - 7}%`, bottom: `${pes(y) - 3}%` }}>
                  <Tabua />
                </span>
              ))}
            </div>
            {/* a mira: no fim do preparo, o guarda já mostra onde vai jogar (tracejado) */}
            {proximas
              .filter((p) => p.falta <= 0.3)
              .map((p, k) => (
                <span
                  key={`m${j.saiu + k}`}
                  className="pointer-events-none absolute h-9 w-9 -translate-x-1/2 translate-y-1/2 border-[3px] border-dashed sm:h-11 sm:w-11 lg:h-14 lg:w-14"
                  style={{ left: `${sx(XESCUDO) + 6}%`, bottom: `${sy(alvoY(p.nivel))}%`, borderColor: COR[p.tipo], opacity: 0.5 }}
                />
              ))}
            {/* os alvos: onde cada coisa vai cruzar a linha do escudo (enche até a hora) */}
            {j.voando
              .filter((v) => !v.passou)
              .map((v) => {
                const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur / pEscudo(v.quem));
                return (
                  <span
                    key={`a${v.id}`}
                    className="pointer-events-none absolute flex h-9 w-9 -translate-x-1/2 translate-y-1/2 items-center justify-center overflow-hidden border-[3px] bg-black/60 sm:h-11 sm:w-11 lg:h-14 lg:w-14"
                    style={{ left: `${sx(XESCUDO) + 6}%`, bottom: `${sy(alvoY(v.nivel))}%`, borderColor: COR[v.tipo] }}
                  >
                    <span className="absolute inset-x-0 bottom-0 block" style={{ height: `${Math.floor(p * 6) * (100 / 6)}%`, background: COR[v.tipo], opacity: 0.45 }} />
                    <Icone nome={ICONE[v.tipo]} className="relative w-[70%]" />
                  </span>
                );
              })}
            {/* o Cassius com o escudo (a sombra no degrau de baixo quando ele pula) */}
            {noAr && <span className="pointer-events-none absolute h-[2%] w-[5%] -translate-x-1/2 bg-black/45" style={{ left: `${XANDAIME}%`, bottom: `${pes(NIVEIS[pisoAbaixo]!)}%` }} />}
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${XANDAIME}%`, bottom: `${pes(j.y)}%`, height: `${ALTURA}%`, aspectRatio: '23 / 25' }}>
              <div
                className={bateu ? 'pose-escudo' : ''}
                style={{ filter: bateu ? 'drop-shadow(0 0 6px #ffe08a)' : undefined, transform: noAr ? 'scaleY(0.92) rotate(-6deg)' : undefined, transformOrigin: 'bottom center' }}
              >
                <Retrato quem="cassius" espelhar />
              </div>
            </div>
            {/* o que está voando */}
            {j.voando.map((v) => {
              const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur);
              const pos = posicao(v.tipo, v.quem, v.nivel, p);
              const gira = v.tipo === 'flecha' ? 180 : v.tipo === 'barril' ? -p * 900 : Math.round(p * 8) * 90;
              return (
                <span key={v.id} className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${sx(pos.x)}%`, bottom: `${sy(pos.y)}%`, width: v.tipo === 'barril' ? '6%' : '4.5%', minWidth: '1.4rem', rotate: `${gira}deg` }}>
                  <Icone nome={ICONE[v.tipo]} className="w-full" />
                </span>
              );
            })}
            {/* o que bateu no escudo estoura */}
            {j.bloqueados.map((b) => (
              <span key={`b${b.id}`} className="pointer-events-none absolute" style={{ left: `${sx(XESCUDO) + 3}%`, bottom: `${sy(b.y)}%` }}>
                {[-60, -20, 20, 60, 100, 140].map((a, k) => (
                  <span key={k} className="faisca-forja absolute block h-[5px] w-[5px]" style={{ '--ang': `${a}deg`, background: COR[b.tipo] } as React.CSSProperties} />
                ))}
              </span>
            ))}
            {/* a pergunta que a Lívia lê: o pergaminho */}
            {naPausa && etapa === 'jogo' && (
              <div className="pointer-events-none absolute left-[24%] right-[24%] top-[13%] flex flex-col items-center" aria-live="polite">
                <div className="w-full border-[3px] border-[#6a4020] bg-[#f4e2b4] px-2 py-1.5 text-center shadow-[4px_4px_0_#0008] sm:py-2.5">
                  <p className="font-pixel text-[9px] text-[#8a2a1a] sm:text-[11px]">PERGUNTA {j.pergunta + PRIMEIRA}</p>
                  <p className="mt-1 font-pixel text-[10px] leading-snug text-[#2a1a10] sm:text-sm">{PERGUNTAS_TEXTO[j.pergunta]}</p>
                </div>
                <span className="block h-2 w-[104%] border-x-[3px] border-b-[3px] border-[#6a4020] bg-[#d8c08a]" />
              </div>
            )}
            {/* como mexer (só na primeira pergunta): a mão e as setas do lado do andaime */}
            {naPausa && etapa === 'jogo' && j.pergunta === 0 && (
              <div className="pointer-events-none absolute flex flex-col items-center gap-1" style={{ left: `${XANDAIME + 9}%`, bottom: `${sy(0.2)}%` }} aria-label={toque ? 'Toque na altura do degrau' : 'Setas para cima e para baixo'}>
                <Icone nome="cima" className="w-5 sm:w-7" />
                {toque ? <Icone nome="mao" className="w-6 sm:w-8" /> : <span className="block h-2" />}
                <Icone nome="baixo" className="w-5 sm:w-7" />
              </div>
            )}
            {etapa === 'venceu' && (
              <div className="pointer-events-none absolute inset-0 z-[30] flex flex-col items-center justify-center gap-2">
                <div className="surgir flex flex-col items-center gap-2 border-4 border-[#6a4020] bg-[#f4e2b4] px-6 py-3 shadow-[6px_6px_0_#000a]">
                  <Icone nome="livro" className="w-14 sm:w-20" />
                  <p className="font-pixel text-xs text-[#8a2a1a] sm:text-base">PÁGINA VIRADA!</p>
                </div>
              </div>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-[#120c08] p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">A LÍVIA PERDEU A VOZ</p>
                <DicaDegrau />
                <p className="font-pixel text-[9px] text-white/85 sm:text-[10px]">PULE PARA O ALVO QUE ENCHE PRIMEIRO</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    const n = novoJogo(j.pergunta);
                    jogoRef.current = n;
                    quer.current = 0;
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
