import { useEffect, useRef, useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { AVISO_VIGIA, dentro, novoJogo, PADROES, passo, progresso, type Jogo, type Variante } from '@/game/historia/minigames/manivela';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from '../Cenas';
import { Retrato } from '../Cenarios';
import { usePausado } from '../Pausa';

/**
 * A MANIVELA (refeito em 03/12/2026; era o "ritmo"): segure GIRAR, mas a engrenagem range. Gire só
 * enquanto a onda bate no cais (porto) ou enquanto o TUM ecoa (hipogeu). A faixa embaixo mostra o
 * que vem. Com o guarda (ou o olho) perto, nem o barulho cobre. Lógica em
 * game/historia/minigames/manivela.ts.
 */

const JANELA_VISTA = 8; // segundos que a faixa mostra à frente

/** A engrenagem grande com a manivela. */
function Engrenagem({ ang, quente = 0 }: { ang: number; quente?: number }) {
  const dentes = 12;
  const brasa = Math.max(0, (quente - 0.5) / 0.5); // o miolo fica vermelho quando esquenta
  return (
    <svg viewBox="-50 -50 100 100" className="h-full w-full overflow-visible" aria-hidden>
      <g transform={`rotate(${ang * 0.35})`}>
        {Array.from({ length: dentes }, (_, k) => (
          <rect key={k} x="-5" y="-46" width="10" height="12" fill="#6a6a72" stroke="#1a1a20" strokeWidth="1.5" transform={`rotate(${(k * 360) / dentes})`} />
        ))}
        <circle r="37" fill="#7a7a84" stroke="#1a1a20" strokeWidth="2" />
        <circle r="28" fill="#5a5a64" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x="-3" y="-28" width="6" height="56" fill="#7a7a84" transform={`rotate(${a})`} />
        ))}
        <circle r="7" fill="#3a3a42" stroke="#1a1a20" strokeWidth="1.5" />
        {brasa > 0 && <circle r="28" fill="#ff4a1a" opacity={brasa * 0.45} />}
      </g>
      {/* a manivela (gira mais rápido que a engrenagem) */}
      <g transform={`rotate(${ang})`}>
        <rect x="-3" y="-3" width="34" height="6" rx="2" fill="#8a5a2a" stroke="#2a1408" strokeWidth="1.2" />
        <rect x="27" y="-9" width="7" height="18" rx="2" fill="#c8862a" stroke="#2a1408" strokeWidth="1.2" />
      </g>
      <circle r="4" fill="#c8a040" stroke="#2a1408" strokeWidth="1" />
    </svg>
  );
}

function OndaDesenho() {
  return (
    <svg viewBox="0 0 30 18" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <path d="M0 18 Q4 2 14 3 Q22 4 20 10 Q16 7 14 10 Q20 14 30 18 Z" fill="#2a6a9a" />
      <path d="M4 8 Q8 2 14 3 Q22 4 20 10" fill="none" stroke="#e8f4ff" strokeWidth="1.2" />
    </svg>
  );
}

/** O termômetro da engrenagem: 8 blocos, do amarelo ao vermelho. No topo, ESTALO. */
function Calor({ calor, altura }: { calor: number; altura: number }) {
  const n = 8;
  const cheios = Math.round(calor * n);
  return (
    <div className="flex flex-col-reverse gap-[2px] rounded border-2 border-[#3a2a1a] bg-black/60 p-[2px]" style={{ height: altura, width: Math.max(12, altura * 0.12) }} aria-label={`Calor da engrenagem ${Math.round(calor * 100)}%`}>
      {Array.from({ length: n }, (_, k) => (
        <span key={k} className={`block flex-1 ${k === n - 1 && cheios >= n - 1 ? 'piscar' : ''}`} style={{ background: k < cheios ? (k < 4 ? '#f2c14e' : k < 6 ? '#ff8a3a' : '#ff3a2a') : '#2a2420' }} />
      ))}
    </div>
  );
}

/** A fumacinha da engrenagem quente. */
function Fumaca() {
  return (
    <span className="pointer-events-none absolute -top-[12%] left-[30%] flex gap-1 opacity-70" aria-hidden>
      {[0, 1, 2].map((k) => (
        <span key={k} className="chama-vela block h-2 w-2 bg-[#9a9aa4]" style={{ animationDelay: `${k * 0.2}s`, marginTop: k % 2 ? 6 : 0 }} />
      ))}
    </span>
  );
}

export function Manivela({
  lugar,
  heroi,
  antes,
  depois,
  objetivo,
  quantos,
  onFim,
}: {
  lugar: Lugar;
  heroi: Falante;
  antes?: Fala[];
  depois: Fala[];
  objetivo: string;
  quantos: number;
  onFim: () => void;
}) {
  const variante: Variante = lugar === 'hipogeu' ? 'tum' : 'onda';
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(() => novoJogo(variante, quantos));
  const jogoRef = useRef(jogo);
  jogoRef.current = jogo;
  const girar = useRef(false);
  const [segurando, setSegurando] = useState(false);
  const pausado = usePausado();
  const [toque, setToque] = useState(false);
  useEffect(() => setToque(typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches), []);
  const segurar = (v: boolean) => {
    girar.current = v;
    setSegurando(v);
  };

  useEffect(() => {
    const teclas = [' ', 'arrowup', 'arrowright', 'w', 'd', 'g'];
    const baixo = (ev: KeyboardEvent) => {
      // numa fala ou num botão com foco, a tecla é deles (o Enter e o espaço passam a fala)
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      if (!teclas.includes(ev.key.toLowerCase()) || ev.target instanceof HTMLButtonElement) return;
      ev.preventDefault();
      desbloquear();
      if (!girar.current) segurar(true);
    };
    const cima = (ev: KeyboardEvent) => {
      if (teclas.includes(ev.key.toLowerCase())) segurar(false);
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
      const novo = passo(velho, girar.current, dt);
      for (const av of novo.avisos) {
        if (velho.avisos.some((v) => v.t === av.t && v.tipo === av.tipo)) continue;
        if (av.tipo === 'cobre') tocar(variante === 'tum' ? 'tambor' : 'onda');
        if (av.tipo === 'rangeu') tocar('falha');
        if (av.tipo === 'vigia') tocar('pergunta');
        if (av.tipo === 'clique') tocar('martelo');
        if (av.tipo === 'vigiaVem') tocar('passos');
        if (av.tipo === 'estalo') tocar('quebra');
        if (av.tipo === 'falsa') tocar('remo');
      }
      setJogo(novo);
      if (novo.fim === 'feito') {
        tocar('fanfarra');
        setEtapa('fim');
        return;
      }
      if (novo.fim === 'pego') {
        tocar('derrota');
        setEtapa('perdeu');
        return;
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [etapa, pausado]);

  const p = PADROES[variante];
  const coberto = dentro(p.cobre, jogo.t);
  const vigia = dentro(p.vigia, jogo.t);
  // o vigia dá sinal antes: AVISO_VIGIA segundos de passos e luz chegando (0 = longe, 1 = chegou)
  const proxVigia = p.vigia.find((j) => j.fim > jogo.t);
  const vem = vigia ? 1 : proxVigia && proxVigia.ini - jogo.t <= AVISO_VIGIA ? 1 - (proxVigia.ini - jogo.t) / AVISO_VIGIA : 0;
  const ultimoVigia = [...p.vigia].reverse().find((j) => j.fim <= jogo.t);
  const indo = !vigia && ultimoVigia && jogo.t - ultimoVigia.fim < 1.6 ? (jogo.t - ultimoVigia.fim) / 1.6 : null;
  const rangeu = jogo.avisos.find((a) => a.tipo === 'rangeu' && jogo.t - a.t < 0.4);
  const estalo = jogo.avisos.find((a) => a.tipo === 'estalo' && jogo.t - a.t < 0.9);
  const prog = progresso(jogo);
  const proxCobre = p.cobre.find((j) => j.fim > jogo.t);
  // a onda chegando ao cais: 0 = longe, 1 = batendo
  const chegando = proxCobre ? (jogo.t >= proxCobre.ini ? 1 : Math.max(0, 1 - (proxCobre.ini - jogo.t) / 3)) : 0;
  // a onda falsa: cresce igual, mas quebra antes do cais
  const falsa = p.falsas.find((f) => jogo.t > f - 1.8 && jogo.t < f + 0.5);
  const fFalsa = falsa !== undefined ? Math.min(1, (jogo.t - (falsa - 1.8)) / 1.8) : 0;
  const naFaixa = (j: { ini: number; fim: number }) => ({ left: `${12 + ((j.ini - jogo.t) / JANELA_VISTA) * 88}%`, width: `${((j.fim - j.ini) / JANELA_VISTA) * 88}%` });
  // o ícone de cada bloco fica sempre à vista (não some na beirada da esquerda)
  const rotuloNaFaixa = (j: { ini: number; fim: number }) => {
    const l = 12 + ((j.ini - jogo.t) / JANELA_VISTA) * 88;
    const r = 12 + ((j.fim - jogo.t) / JANELA_VISTA) * 88;
    return { left: `${Math.min(Math.max(l, 0.5), r - 3)}%` };
  };
  const cobertoNome = variante === 'tum' ? 'TUM' : 'ONDA';
  const tremerVigia = vem > 0.6 && !vigia;
  const aviso = vigia ? 'NÃO GIRE!' : estalo ? 'CRAC!' : coberto ? 'GIRE!' : null;

  // o tamanho da cena (a engrenagem e o herói lado a lado, sem se cobrir)
  const palcoRef = useRef<HTMLDivElement>(null);
  const [tela, setTela] = useState({ w: 800, h: 450 });
  useEffect(() => {
    const el = palcoRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => el.clientWidth > 0 && setTela({ w: el.clientWidth, h: el.clientHeight });
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [etapa]);
  const engPx = Math.min(tela.h * 0.46, tela.w * 0.3);
  const heroiPx = engPx * 0.5;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          {variante === 'tum' ? 'A COMPORTA' : 'O GUINCHO'} - {Math.round(prog * 100)}%
        </p>
        <span className="inline-flex shrink-0 items-center gap-1" aria-label={`Barulho ${Math.round(jogo.barulho * 100)}%`}>
          <Icone nome="som" className="inline-block w-3.5 align-middle" />
          <span className="block h-2.5 w-20 overflow-hidden rounded-full border border-[#3a2a1a] bg-black/60 sm:w-28">
            <span className={`block h-full ${jogo.barulho > 0.7 ? 'bg-[#ff5a4a]' : 'bg-[#f2c14e]'}`} style={{ width: `${jogo.barulho * 100}%` }} />
          </span>
        </span>
      </div>
      <Palco lugar={lugar} className={(rangeu && jogo.barulho > 0.7) || estalo ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div ref={palcoRef} aria-label={objetivo} className={`absolute inset-0 z-[5] overflow-hidden ${variante === 'tum' ? 'bg-[#0a0806]/80' : 'bg-[#06101e]/70'}`}>
            {/* o lado direito: a corrente descendo na água, ou a comporta subindo */}
            {variante === 'onda' ? (
              <>
                <div className="absolute inset-x-0 bottom-[22%] h-[24%] bg-[#0e2a44]" />
                {/* o cais */}
                <div className="absolute bottom-[40%] left-0 h-[6%] w-[58%] bg-[#6a4a2a]" style={{ backgroundImage: 'linear-gradient(90deg, #4a2a10 2px, transparent 2px)', backgroundSize: '24px 100%' }} />
                {/* a corrente */}
                <div
                  className="absolute bottom-[22%] left-[52%] top-[30%] w-[3%]"
                  style={{ backgroundImage: 'repeating-linear-gradient(#9a9aa4 0 8px, #3a3a42 8px 10px, transparent 10px 14px)', backgroundPositionY: `${(jogo.ang * 0.4) % 14}px` }}
                />
                {/* a onda vindo bater no cais */}
                <div className="absolute bottom-[34%] h-[18%] w-[30%]" style={{ left: `${96 - chegando * 42}%`, opacity: proxCobre ? 0.4 + chegando * 0.6 : 0 }}>
                  <OndaDesenho />
                </div>
                {/* a onda falsa: cresce, mas desmancha antes do cais */}
                {falsa !== undefined && (
                  <div className="absolute bottom-[34%] h-[12%] w-[20%]" style={{ left: `${96 - fFalsa * 24}%`, opacity: jogo.t < falsa ? 0.35 + fFalsa * 0.5 : Math.max(0, 0.85 - (jogo.t - falsa) * 2), transform: `scaleY(${jogo.t < falsa ? 1 : Math.max(0.2, 1 - (jogo.t - falsa) * 1.6)})`, transformOrigin: 'bottom' }}>
                    <OndaDesenho />
                  </div>
                )}
                {coberto && <div className="absolute bottom-[38%] left-[46%] h-[22%] w-[18%] rounded-[50%] bg-[#e8f4ff]/50 blur-sm" aria-hidden />}
                {/* a luz da lanterna do guarda chegando pela direita (antes dele) */}
                {vem > 0 && <div className="pointer-events-none absolute inset-y-0 right-0 w-[45%]" style={{ background: `radial-gradient(ellipse at 100% 55%, rgba(255,214,110,${0.1 + vem * 0.28}), transparent 70%)` }} aria-hidden />}
                {/* o guarda: vem andando nos segundos antes (dá para ver chegando), para, e vai embora */}
                <div className="absolute bottom-[45%] w-[11%]" style={{ left: `${indo !== null ? 62 + indo * 42 : 104 - vem * 42}%` }}>
                  <div className={vigia ? 'respirar' : 'andar'}>
                    <Retrato quem="guarda" espelhar={indo === null} />
                  </div>
                  <span className="absolute left-[-18%] top-[34%] block w-[36%]">
                    <Icone nome="lanterna" className="w-full" />
                  </span>
                  {vigia && (
                    <span className="absolute -top-[30%] left-1/2 block w-[40%] -translate-x-1/2">
                      <Icone nome="olho" className="w-full" />
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* a comporta subindo */}
                <div className={`absolute bottom-[22%] left-[58%] top-[14%] w-[34%] overflow-hidden rounded-t border-4 border-[#2a2018] bg-[#04060a] ${tremerVigia ? 'tremer' : ''}`}>
                  <div
                    className="absolute inset-x-0 bottom-0 bg-[#5a4a3a]"
                    style={{ height: `${(1 - prog) * 100}%`, backgroundImage: 'repeating-linear-gradient(90deg, #4a3a2a 0 3px, transparent 3px 22px), repeating-linear-gradient(#3a2a1a 0 3px, transparent 3px 30px)' }}
                  />
                  {/* o olho lá dentro: vai aparecendo antes de abrir */}
                  <div className="absolute left-1/2 top-[18%] w-[40%] -translate-x-1/2" style={{ opacity: vigia ? 1 : vem * 0.55 }}>
                    <Icone nome="olho" className="w-full" />
                  </div>
                </div>
                {/* o TUM */}
                {coberto && (
                  <span className="absolute left-[75%] top-[48%] -translate-x-1/2 -translate-y-1/2 font-pixel text-2xl text-[#ff7a4a] sm:text-4xl" style={{ scale: `${1 + Math.max(0, 0.3 - (jogo.t - (proxCobre?.ini ?? 0)))}` }}>
                    TUM
                  </span>
                )}
                {/* o eco falso: um "tuc" baixinho, que não cobre nada */}
                {falsa !== undefined && Math.abs(jogo.t - falsa) < 0.45 && (
                  <span className="absolute left-[75%] top-[60%] -translate-x-1/2 font-pixel text-sm text-[#8a6a5a]" style={{ opacity: 1 - Math.abs(jogo.t - falsa) * 2 }}>
                    tuc
                  </span>
                )}
                {coberto && <div className="pointer-events-none absolute inset-0 bg-[#ff7a4a]/10" aria-hidden />}
              </>
            )}
            {/* a engrenagem, o termômetro dela, e o herói AO LADO (sem cobrir) */}
            <div className="absolute bottom-[24%] flex items-end" style={{ left: '3%', gap: engPx * 0.06 }}>
              <Calor calor={jogo.calor} altura={engPx * 0.8} />
              <div className={`relative ${estalo ? 'tremer-forte' : ''}`} style={{ width: engPx, height: engPx }}>
                <Engrenagem ang={jogo.ang} quente={jogo.calor} />
                {rangeu && !estalo && <span className="absolute -top-2 left-1/2 -translate-x-1/2 font-pixel text-[10px] text-[#ff9a7a]">NHÉÉC!</span>}
                {jogo.calor > 0.7 && <Fumaca />}
              </div>
              <div style={{ width: heroiPx }}>
                <div className={jogo.vel > 5 ? 'andar' : 'respirar'}>
                  <Retrato quem={heroi} espelhar />
                </div>
              </div>
            </div>
            {/* a faixa do que vem (no toque, para antes do botão GIRAR) */}
            <div className="absolute bottom-[4%] left-[3%] h-[13%] overflow-hidden rounded border-2 border-[#3a2a1a] bg-black/60" style={{ right: toque ? 'calc(9.5rem + 1.2rem)' : '3%' }}>
              {p.vigia
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <div key={`v${j.ini}`} className="absolute inset-y-0 bg-[#8a1c24]/70" style={naFaixa(j)} />
                ))}
              {p.cobre
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <div key={`c${j.ini}`} className={`absolute inset-y-[18%] rounded ${variante === 'tum' ? 'bg-[#c85a2a]' : 'bg-[#2a7aba]'}`} style={naFaixa(j)} />
                ))}
              {/* os ícones de cada bloco (sempre inteiros à vista) */}
              {p.vigia
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <span key={`vi${j.ini}`} className="absolute top-0 block h-[34%] max-h-[1.4rem] opacity-90" style={rotuloNaFaixa(j)}>
                    <Icone nome={variante === 'tum' ? 'olho' : 'lanterna'} className="h-full w-auto" />
                  </span>
                ))}
              {p.cobre
                .filter((j) => j.fim > jogo.t && j.ini < jogo.t + JANELA_VISTA)
                .map((j) => (
                  <span key={`ci${j.ini}`} className="absolute top-1/2 block h-[48%] max-h-[2rem] -translate-y-1/2" style={rotuloNaFaixa(j)} aria-label={cobertoNome}>
                    <Icone nome={variante === 'tum' ? 'tambor' : 'respingo'} className="h-full w-auto" />
                  </span>
                ))}
              {/* o agora */}
              <div className="absolute inset-y-0 left-[12%] w-1 bg-[#ffe08a]" />
              <span className="absolute left-[12%] top-0 -translate-x-1/2 border-x-[5px] border-t-[6px] border-x-transparent border-t-[#ffe08a]" aria-hidden />
            </div>
            {/* só o aviso curtinho, embaixo do placar */}
            {aviso && etapa === 'jogo' && (
              <p className={`pointer-events-none absolute left-1/2 top-[max(14%,2.8rem)] -translate-x-1/2 whitespace-nowrap rounded px-3 py-1 font-pixel text-[10px] sm:text-xs ${vigia || estalo ? 'bg-[#3a1010]/90 text-[#ffb0a0]' : 'bg-[#0e2a44]/90 text-[#bfe4ff]'}`}>
                {aviso}
              </p>
            )}
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ff7a6a]">{variante === 'tum' ? 'ELE OUVIU!' : 'O PORTO OUVIU!'}</p>
                <p className="max-w-sm text-sm text-white/80">Gire só no {cobertoNome.toLowerCase()} da faixa, solte um pouco antes do fim e pare no vermelho. Deixe a engrenagem esfriar.</p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => {
                    setJogo(novoJogo(variante, quantos));
                    segurar(false);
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
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Girar a manivela (segure)"
            className={`controle-toque flex min-w-[9.5rem] select-none items-center justify-center gap-2 rounded-lg border-2 px-4 font-pixel text-[11px] ${segurando ? 'border-[#f2c14e] bg-[#c8962a]/40 text-[#f2c14e]' : 'border-[#c8962a] bg-black/55 text-[#f4e2b4]'}`}
            style={{ touchAction: 'none', minHeight: '3.8rem' }}
            onPointerDown={(ev) => {
              ev.preventDefault();
              ev.currentTarget.setPointerCapture?.(ev.pointerId);
              desbloquear();
              segurar(true);
            }}
            onPointerUp={() => segurar(false)}
            onPointerCancel={() => segurar(false)}
            onLostPointerCapture={() => segurar(false)}
            onContextMenu={(ev) => ev.preventDefault()}
          >
            <Icone nome="engrenagem" className="w-5" />
            GIRAR
          </button>
        </div>
      )}
      {!toque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: segure espaço (ou seta dir.) para girar</p>}
    </div>
  );
}
