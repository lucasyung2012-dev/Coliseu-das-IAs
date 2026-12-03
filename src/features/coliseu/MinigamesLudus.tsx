import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fala, Lugar } from '@/game/historia/roteiro';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Falas, Palco } from './Cenas';
import { Retrato } from './Cenarios';

/**
 * Os minigames do Ludus no Capítulo 3 (docs/HISTORIA.md, seção 6), pedido do Lucas
 * em 21/11/2026: dois só de cada gladiador e um dos três juntos.
 * - Cassius: A FORJA DO BRUTUS (martelar no ritmo) e MEMÓRIA DOS GOLPES (repetir a sequência);
 * - Octavius: CORRIDA DO PÁTIO (pular e abaixar) e TORRE DE CAIXOTES (empilhar balançando);
 * - Os três: OS TRÊS CONTRA A MURALHA (cada um cuida de uma faixa; você joga a sua).
 */

type Fase = 'antes' | 'jogo' | 'ok' | 'perdeu';

function Perdeu({ titulo, dica, onDeNovo }: { titulo: string; dica: string; onDeNovo: () => void }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/80 p-3 text-center">
      <p className="font-pixel text-sm text-[#ff5a5a] sm:text-base">{titulo}</p>
      <p className="max-w-sm text-sm text-white/80">{dica}</p>
      <button type="button" autoFocus onClick={onDeNovo} className="pixel-box pixel-hover px-4 py-2 font-pixel text-[10px] text-accent">
        ↻ TENTAR DE NOVO
      </button>
    </div>
  );
}

function useTique(ligado: boolean, ms: number, fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!ligado) return;
    const id = window.setInterval(() => ref.current(), ms);
    return () => window.clearInterval(id);
  }, [ligado, ms]);
}

function BotaoGrande({ children, onApertar, disabled, cor = '#f2c14e' }: { children: ReactNode; onApertar: () => void; disabled?: boolean; cor?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(ev) => {
        ev.preventDefault();
        desbloquear();
        onApertar();
      }}
      className="pixel-box select-none py-4 font-pixel text-xs active:translate-y-0.5 disabled:opacity-40"
      style={{ color: cor, boxShadow: `0 0 0 2px ${cor}` }}
    >
      {children}
    </button>
  );
}

interface Base {
  lugar: Lugar;
  antes?: Fala[];
  depois: Fala[];
  onFim: () => void;
}

// ---------- OCTAVIUS 2: TORRE DE CAIXOTES ----------
// O caixote balança no guindaste; solte em cima da torre. O que sobrar para fora, cai.
const ALTURA_TORRE = 8;

export function MinigameTorre({ lugar, antes, depois, onFim }: Base) {
  const [fase, setFase] = useState<Fase>(antes?.length ? 'antes' : 'jogo');
  const [torre, setTorre] = useState<{ x: number; w: number }[]>([{ x: 40, w: 20 }]);
  const [t, setT] = useState(0);
  const [caindo, setCaindo] = useState(false);
  // O pedaço que sobrou para fora e cai girando.
  const [pedaco, setPedaco] = useState<{ x: number; w: number; k: number; id: number } | null>(null);
  const topo = torre[torre.length - 1]!;
  const w = topo.w;
  // Balança de um lado para o outro, cada vez mais rápido.
  const x = 10 + (Math.sin(t * (0.05 + torre.length * 0.008)) + 1) * (80 - w) * 0.5;

  useTique(fase === 'jogo' && !caindo, 30, () => setT((v) => v + 1));

  const soltar = () => {
    if (fase !== 'jogo' || caindo) return;
    const esq = Math.max(x, topo.x);
    const dir = Math.min(x + w, topo.x + topo.w);
    const sobra = dir - esq;
    setCaindo(true);
    window.setTimeout(() => setCaindo(false), 250);
    if (sobra < 3) {
      tocar('falha');
      setFase('perdeu');
      return;
    }
    tocar('escudoMetal');
    // O pedaço que ficou para fora cai.
    if (w - sobra > 0.5) setPedaco({ x: x < topo.x ? x : esq + sobra, w: w - sobra, k: torre.length, id: Date.now() });
    const nova = [...torre, { x: esq, w: sobra }];
    setTorre(nova);
    if (nova.length - 1 >= ALTURA_TORRE) {
      tocar('fanfarra');
      setFase('ok');
    }
  };

  const altura = 8;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="font-pixel text-[9px] text-[#f2c14e] sm:text-[10px]">TORRE DE CAIXOTES: solte o caixote em cima da torre até a janela.</p>
        <span className="font-pixel text-[10px]">
          {torre.length - 1}/{ALTURA_TORRE}
        </span>
      </div>
      <Palco lugar={lugar}>
        {/* A TORRE (redesenhada, 22/11/2026): a janela gradeada da cela lá no alto, com as estrelas;
            caixotes de madeira de verdade; o pedaço que fica para fora cai girando. */}
        <div className="pointer-events-none absolute left-1/2 top-[2%] z-10 h-[12%] w-[14%] -translate-x-1/2 border-4 border-[#3a3030] bg-[#14204a]" aria-hidden>
          {[20, 50, 80].map((px) => (
            <span key={px} className="absolute inset-y-0 block w-[8%] bg-[#4a4a54]" style={{ left: `${px}%` }} />
          ))}
          <span className="absolute left-[30%] top-[30%] block h-[2px] w-[2px] bg-white" />
          <span className="absolute left-[64%] top-[60%] block h-[2px] w-[2px] bg-white" />
          <span className="absolute -bottom-[60%] left-1/2 -translate-x-1/2 whitespace-nowrap font-pixel text-[7px] text-[#4ad46a] [text-shadow:1px_1px_0_#000] sm:text-[9px]">A JANELA</span>
        </div>
        {torre.map((c, k) => (
          <div
            key={k}
            className="caixote-torre absolute z-10"
            style={{ left: `${c.x}%`, width: `${c.w}%`, bottom: `${10 + k * altura}%`, height: `${altura}%`, opacity: k === 0 ? 0.6 : 1 }}
            aria-hidden
          />
        ))}
        {pedaco && (
          <div key={pedaco.id} className="caixote-torre pedaco-cai absolute z-[11]" style={{ left: `${pedaco.x}%`, width: `${pedaco.w}%`, bottom: `${10 + pedaco.k * altura}%`, height: `${altura}%` }} aria-hidden />
        )}
        {fase === 'jogo' && (
          <>
            <div className="absolute top-0 z-10 w-0.5 bg-[#3a3040]" style={{ left: `${x + w / 2}%`, height: `${Math.max(4, 86 - (10 + torre.length * altura) - altura)}%` }} aria-hidden />
            <div
              className="caixote-torre absolute z-10 brightness-125"
              style={{ left: `${x}%`, width: `${w}%`, bottom: `${Math.min(86 - altura, 10 + torre.length * altura + 10)}%`, height: `${altura}%` }}
              aria-hidden
            />
          </>
        )}
        <div className="absolute bottom-[12%] left-[10%] z-10 w-[10%] -translate-x-1/2" aria-hidden>
          <Retrato quem="octavius" />
        </div>
        {fase === 'antes' && antes && <Falas falas={antes} onFim={() => setFase('jogo')} />}
        {fase === 'perdeu' && (
          <Perdeu
            titulo="A TORRE DESABOU"
            dica="Solte quando o caixote estiver bem em cima da torre: o pedaço que fica para fora cai, e o próximo caixote fica menor."
            onDeNovo={() => {
              setTorre([{ x: 40, w: 20 }]);
              setT(0);
              setFase('jogo');
            }}
          />
        )}
        {fase === 'ok' && <Falas falas={depois} onFim={onFim} />}
      </Palco>
      <BotaoGrande disabled={fase !== 'jogo'} onApertar={soltar}>
        SOLTAR!
      </BotaoGrande>
    </div>
  );
}
