import { NOMES, type Fala } from '@/game/historia/roteiro';
import type { DePerto as Coisa } from '@/game/roma/objetosDaHistoria';
import Icone from '@/ui/pixel/Icones';

/**
 * PEGAR E OLHAR DE PERTO (10/12/2026, os objetos da história): o retrato da Lívia, o tear, os brinquedos e o tabuleiro
 * do moinho da Casa do Relojoeiro. A coisa aparece grande, em pixel, numa mesa de madeira, com o que se vê de perto
 * e, embaixo, o comentário de quem estiver junto (o gladiador, ou a dona da casa se estiver em casa).
 */
export function LinhaDeFala({ fala }: { fala: Fala }) {
  return (
    <p className="border-t-2 border-dashed border-[#c8962a]/60 pt-1.5 font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:text-[11px]">
      <span className="text-[#f2c14e]">{(fala.nome ?? NOMES[fala.quem]).toUpperCase()}: </span>
      {fala.texto}
    </p>
  );
}

export default function DePerto({ coisa, onFechar }: { coisa: Coisa; onFechar: () => void }) {
  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center p-2" style={{ background: 'radial-gradient(ellipse at 50% 40%, #4a3424 0%, #1a120c 65%, #0a0705 100%)' }} role="dialog" aria-label={coisa.nome}>
      <div className="flex max-h-full w-full max-w-[620px] items-center gap-3 border-4 border-[#2a1808] bg-[#3a2616] p-3 shadow-[0_6px_0_#120a04] lg:gap-5 lg:p-5">
        {/* a coisa, grande, em cima de um paninho */}
        <div className="flex aspect-square w-[34%] max-w-[180px] shrink-0 items-center justify-center rounded-[50%] bg-[#5a3a20] shadow-[inset_0_-6px_0_#2a1808]">
          <span className="block w-[70%] drop-shadow-[0_4px_0_#1a0e04]">
            <Icone nome={coisa.icone} className="w-full" />
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2 className="font-pixel text-[10px] text-[#f2c14e] lg:text-[14px]">{coisa.nome.toUpperCase()}</h2>
          <p className="font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:text-[11px]">{coisa.texto}</p>
          {coisa.fala && <LinhaDeFala fala={coisa.fala} />}
          <button type="button" autoFocus onClick={onFechar} className="self-end border-2 border-[#c8962a] bg-black/60 px-3 py-1.5 font-pixel text-[8px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:text-[11px]">
            PÔR NO LUGAR
          </button>
        </div>
      </div>
    </div>
  );
}
