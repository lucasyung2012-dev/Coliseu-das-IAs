import { useEffect, useMemo } from 'react';
import { dica } from '@/ui/toque';
import { luzDaLua, nomeDaLua, pixelsDaLua, type CartaoTempo as Cartao } from '@/game/historia/cartoesTempo';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Palco } from './Cenas';

/** As cores da lua em pixel: fora, o lado escuro (contorno fraco), o aceso e as crateras. */
const CORES_LUA = ['transparent', '#1c2236', '#f1ead2', '#c9bf9e'];

/** A lua em pixel art (uma grade de quadradinhos), com a fase da noite. */
export function LuaPixel({ luz, className = '' }: { luz: number; className?: string }) {
  const grade = useMemo(() => pixelsDaLua(luz, 16), [luz]);
  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden>
      {grade.flatMap((linha, y) => linha.map((c, x) => (c ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={CORES_LUA[c]} /> : null)))}
    </svg>
  );
}

/** Umas estrelinhas fixas no fundo do cartão (quadradinhos, sem sorteio: o cartão é sempre igual). */
const ESTRELAS = [
  [8, 14], [22, 30], [35, 9], [61, 18], [78, 11], [90, 27], [14, 72], [83, 70], [70, 86], [28, 88], [50, 80], [94, 52], [5, 45],
] as const;

/**
 * O CARTÃO DE TEMPO: tela escura, a lua do dia e uma frase curta. Aparece devagar (fade), passa sozinho
 * depois de uns segundos, e um toque pula. Ver cartoesTempo.ts.
 */
export function CartaoTempo({ cartao, onFim }: { cartao: Cartao; onFim: () => void }) {
  const luz = luzDaLua(cartao.dia);
  useEffect(() => {
    const id = window.setTimeout(onFim, 4200);
    return () => window.clearTimeout(id);
  }, [cartao.antesDe]);
  return (
    <Palco lugar="roma-noite">
      <button
        type="button"
        autoFocus
        data-cartao-tempo={cartao.antesDe}
        aria-label={`${cartao.frase}. ${nomeDaLua(cartao.dia)}. Toque para seguir.`}
        onClick={() => {
          desbloquear();
          tocar('pagina');
          onFim();
        }}
        className="cartao-tempo absolute inset-0 z-20 flex flex-col items-center justify-center gap-[3vmin] bg-[#05060c] text-center"
      >
        {ESTRELAS.map(([x, y], i) => (
          <span key={i} className="absolute block h-[0.6vmin] w-[0.6vmin] bg-white/60" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden />
        ))}
        <span className="cartao-tempo-lua relative block w-[22vmin] max-w-[140px]" style={{ filter: `drop-shadow(0 0 2.4vmin rgba(241,234,210,${(0.08 + 0.3 * luz).toFixed(2)}))` }}>
          <LuaPixel luz={luz} className="block h-auto w-full" />
        </span>
        <span className="cartao-tempo-frase relative max-w-[80%] bg-[#05060c] px-[2vmin] py-[1vmin] font-pixel text-[3vmin] leading-relaxed text-[#f1ead2] [text-shadow:0.3vmin_0.3vmin_0_#000]">
          {cartao.frase.toUpperCase()}
        </span>
        <span className="cartao-tempo-toque absolute bottom-[5%] font-pixel text-[1.7vmin] text-white/40">{dica('TOQUE PARA SEGUIR')}</span>
      </button>
    </Palco>
  );
}
