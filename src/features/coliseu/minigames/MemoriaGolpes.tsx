import { useEffect, useRef, useState } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { SEQUENCIAS, VIDAS, mostrando, novoJogo, passo, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar, type SomHistoria } from '@/ui/somHistoria';
import { Retrato } from '../Cenarios';
import { Falas, Palco } from '../Cenas';
import { usePausado } from '../Pausa';

/**
 * A MEMÓRIA DOS GOLPES (refeito em 03/12/2026). O Brutus golpeia de um lado (cor e som de cada
 * lado); depois você repete na ordem com as quatro setas (aqui elas fazem falta: são 4 lados).
 * Lógica em game/historia/minigames/memoria.ts.
 */
const COR: Record<Golpe, string> = { cima: '#ffd04a', dir: '#e04a3a', baixo: '#4ad46a', esq: '#5ab0ff' };
const SOM: Record<Golpe, SomHistoria> = { cima: 'espadas', dir: 'escudoMetal', baixo: 'tambor', esq: 'martelo' };
const NOME: Record<Golpe, string> = { cima: 'de cima', dir: 'da direita', baixo: 'de baixo', esq: 'da esquerda' };
const TECLA: Record<string, Golpe> = { arrowup: 'cima', w: 'cima', arrowdown: 'baixo', s: 'baixo', arrowleft: 'esq', a: 'esq', arrowright: 'dir', d: 'dir' };
// o risco do golpe (um arco) em volta de quem bate
const ARCO: Record<Golpe, string> = { cima: 'M10 40 Q40 0 70 40', baixo: 'M10 40 Q40 80 70 40', esq: 'M40 10 Q0 40 40 70', dir: 'M40 10 Q80 40 40 70' };

function Risco({ g }: { g: Golpe }) {
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2 z-[2] block w-[160%] -translate-x-1/2 -translate-y-1/2">
      <svg viewBox="0 0 80 80" className="surgir w-full">
        <path d={ARCO[g]} fill="none" stroke={COR[g]} strokeWidth="7" strokeLinecap="round" opacity="0.9" />
        <path d={ARCO[g]} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
      </svg>
    </span>
  );
}

export function MemoriaGolpes({ lugar, antes, depois, onFim }: { lugar: Lugar; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'jogo' | 'perdeu' | 'fim'>(antes?.length ? 'antes' : 'jogo');
  const [jogo, setJogo] = useState<Jogo>(novoJogo);
  const jogoRef = useRef(jogo);
  const toque = useRef<Golpe | null>(null);
  const pausado = usePausado();
  const temToque = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  useEffect(() => {
    const baixo = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement | null)?.closest?.('button, input, textarea')) return;
      const g = TECLA[ev.key.toLowerCase()];
      if (!g || ev.repeat) return;
      ev.preventDefault();
      desbloquear();
      toque.current = g;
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
      // só vale apertar na sua vez (antes disso o toque é jogado fora)
      const novo = passo(velho, velho.etapa === 'vez' ? toque.current : null, dt);
      toque.current = null;
      for (const av of novo.avisos) {
        if (av.t <= velho.t) continue;
        if ((av.tipo === 'mostra' || av.tipo === 'acertou') && av.g) tocar(SOM[av.g]);
        if (av.tipo === 'errou') tocar('falha');
        if (av.tipo === 'vez') tocar('pergunta');
        if (av.tipo === 'rodada') tocar('selecionar');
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
  const seq = SEQUENCIAS[j.rodada]!;
  const brutus = mostrando(j);
  const meu = j.avisos.filter((a) => a.tipo === 'acertou' && j.t - a.t < 0.35).pop()?.g ?? null;
  const errei = j.etapa === 'errou';
  const vez = j.etapa === 'vez';
  const apertar = (g: Golpe) => {
    desbloquear();
    toque.current = g;
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">
          MEMÓRIA · RODADA {j.rodada + 1}/{SEQUENCIAS.length}
        </p>
        <span className="inline-flex items-center gap-0.5" aria-label={`Vidas: ${j.vidas} de ${VIDAS}`}>
          {Array.from({ length: VIDAS }, (_, k) => (
            <span key={k} className={k < j.vidas ? '' : 'opacity-25 grayscale'}>
              <Icone nome="coracao" className="inline-block w-3.5 align-middle" />
            </span>
          ))}
        </span>
      </div>
      <Palco lugar={lugar} className={errei && j.t - j.etapaT < 0.4 ? 'tremer' : ''}>
        {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('jogo')} />}
        {(etapa === 'jogo' || etapa === 'perdeu') && (
          <div className="absolute inset-0 z-[5] overflow-hidden bg-black/35">
            {/* as placas da sequência (acendem com o que você acertou) */}
            <div className="pointer-events-none absolute inset-x-0 top-[12%] flex justify-center gap-1 sm:gap-2">
              {seq.map((g, k) => {
                const feito = k < j.resposta.length;
                const vista = j.etapa === 'mostra' && k < j.mostrado;
                return (
                  <span key={k} className="flex aspect-square w-6 items-center justify-center rounded border-2 sm:w-10" style={{ borderColor: feito ? COR[g] : '#6a5a48', background: feito ? `${COR[g]}55` : vista ? '#ffffff22' : '#00000088' }}>
                    {feito && <Icone nome={g} className="w-[70%]" />}
                  </span>
                );
              })}
            </div>
            <p className="pointer-events-none absolute inset-x-0 top-[23%] text-center font-pixel text-[9px] text-white [text-shadow:2px_2px_0_#000] sm:text-sm">
              {errei ? 'ERROU! OLHE DE NOVO.' : j.etapa === 'certo' ? 'ISSO!' : vez ? 'SUA VEZ!' : 'OLHE O BRUTUS...'}
            </p>
            {/* o Cassius e o Brutus, frente a frente */}
            <div className="pointer-events-none absolute bottom-[10%] left-[22%] w-[12%] min-w-[2.8rem] -translate-x-1/2">
              {meu && <Risco key={`m${j.resposta.length}`} g={meu} />}
              <div className={errei ? 'tropeca' : meu ? 'pose-golpe' : 'respirar'}>
                <Retrato quem="cassius" />
              </div>
            </div>
            <div className="pointer-events-none absolute bottom-[10%] left-[58%] w-[13%] min-w-[3rem] -translate-x-1/2">
              {brutus && <Risco key={`b${j.rodada}-${j.mostrado}`} g={brutus} />}
              {brutus && (
                <span className="absolute -top-[42%] left-1/2 flex aspect-square w-[50%] -translate-x-1/2 items-center justify-center rounded-full border-4 border-black" style={{ background: COR[brutus], boxShadow: `0 0 16px ${COR[brutus]}` }}>
                  <Icone nome={brutus} className="w-[62%]" />
                </span>
              )}
              <div key={`p${j.mostrado}`} className={brutus ? 'pose-golpe' : 'respirar'}>
                <Retrato quem="brutus" espelhar />
              </div>
            </div>
            {etapa === 'perdeu' && (
              <div className="absolute inset-0 z-[40] flex flex-col items-center justify-center gap-3 bg-black/85 p-3 text-center">
                <p className="font-pixel text-sm text-[#ffb84a]">"ESQUECEU, LATA?"</p>
                <p className="max-w-sm text-sm text-white/80">Dica: cada lado tem uma cor e um som. Fale baixinho: "cima, direita, baixo..." enquanto o Brutus golpeia.</p>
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
        <div className="flex justify-end">
          <div className="grid grid-cols-3 gap-1" style={{ touchAction: 'none' }}>
            {(
              [
                [null, 'cima', null],
                ['esq', null, 'dir'],
                [null, 'baixo', null],
              ] as const
            ).flatMap((linha, r) =>
              linha.map((g, c) =>
                g ? (
                  <button
                    key={`${r}${c}`}
                    type="button"
                    aria-label={`Golpe ${NOME[g]}`}
                    onPointerDown={(ev) => {
                      ev.preventDefault();
                      apertar(g);
                    }}
                    onContextMenu={(ev) => ev.preventDefault()}
                    className="controle-toque flex h-12 w-12 select-none items-center justify-center rounded-lg border-2 bg-black/60 sm:h-14 sm:w-14"
                    style={{ borderColor: COR[g], opacity: vez ? 1 : 0.45, boxShadow: meu === g ? `0 0 12px ${COR[g]}` : undefined }}
                  >
                    <Icone nome={g} className="w-6" />
                  </button>
                ) : (
                  <span key={`${r}${c}`} />
                ),
              ),
            )}
          </div>
        </div>
      )}
      {!temToque && etapa === 'jogo' && <p className="text-center text-[10px] text-muted">Teclado: setas ou WASD</p>}
    </div>
  );
}
