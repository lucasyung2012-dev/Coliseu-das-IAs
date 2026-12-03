import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { PERGUNTAS, TIPOS, VOZ, XESCUDO, XLIVIA, alvo, novoJogo, passo, posicao, type Jogo, type Tipo } from '@/game/historia/minigames/tribuna';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * O ESCUDO DA TRIBUNA (refeito em 03/12/2026; era o "proteger"). Você é o Cassius: arraste para
 * cima e para baixo (ou setas) e ele leva o escudo até o alvo de cada coisa jogada na Lívia.
 * Lógica em game/historia/minigames/tribuna.ts.
 */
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
            {/* a tribuna e a Lívia lendo */}
            <div className="pointer-events-none absolute border-2 border-[#8a7e6a] bg-[#d8ccb4]" style={{ left: `${sx(XLIVIA) - 9}%`, width: '18%', bottom: 0, height: `${sy(0.22)}%` }}>
              <div className="absolute inset-x-0 top-0 h-[14%] bg-[#f0e6d0]" />
              <div className="absolute left-[12%] top-[35%] h-[40%] w-[14%] bg-[#a8742a]" />
              <div className="absolute right-[12%] top-[35%] h-[40%] w-[14%] bg-[#a8742a]" />
            </div>
            <div className="pointer-events-none absolute -translate-x-1/2" style={{ left: `${sx(XLIVIA)}%`, bottom: `${sy(0.22) - 1}%`, width: '9%', minWidth: '2.4rem' }}>
              <div className={ai ? 'tremer' : 'respirar'}>
                <Retrato quem="livia" />
              </div>
              <span className="absolute -right-[10%] top-[40%] block w-[40%]">
                <Icone nome="livro" className="w-full" />
              </span>
            </div>
            {/* os alvos: onde cada coisa vai cruzar a linha do escudo */}
            {j.voando
              .filter((v) => !v.passou)
              .map((v) => {
                const p = (j.t - v.t0) / TIPOS[v.tipo].dur;
                return (
                  <span
                    key={`a${v.id}`}
                    className="pointer-events-none absolute h-7 w-7 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px] sm:h-10 sm:w-10"
                    style={{ left: `${sx(XESCUDO) + 3}%`, bottom: `${sy(alvo(v.tipo, v.y0))}%`, borderColor: COR[v.tipo], opacity: 0.4 + Math.min(0.6, p), boxShadow: `0 0 6px ${COR[v.tipo]}` }}
                  />
                );
              })}
            {/* o Cassius com o escudo (a sombra no chão mostra que ele está pulando) */}
            <span className="pointer-events-none absolute h-[3%] w-[8%] -translate-x-1/2 rounded-[50%] bg-black/45" style={{ left: `${sx(XESCUDO) - 2}%`, bottom: `${BAIXO - 4}%` }} />
            <div className="pointer-events-none absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${sx(XESCUDO) - 2}%`, bottom: `${sy(j.y)}%`, width: '10%', minWidth: '2.6rem' }}>
              <div className={bateu ? 'pose-escudo' : ''} style={{ filter: bateu ? 'drop-shadow(0 0 8px #ffe08a)' : undefined }}>
                <Retrato quem="cassius" espelhar />
              </div>
            </div>
            {/* o que está voando */}
            {j.voando.map((v) => {
              const p = Math.min(1, (j.t - v.t0) / TIPOS[v.tipo].dur);
              const pos = posicao(v.tipo, v.y0, p);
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
