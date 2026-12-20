import type { CSSProperties } from 'react';
import { dica } from '@/ui/toque';
import type { Apresentacao } from '@/game/acao/entrada';

/**
 * A ENTRADA DE CINEMA na tela (29/11/2026): as faixas pretas, o clarão da cor do inimigo e o nome.
 * Chefão: cartão grande embaixo, com o nome enorme e o título. Comum: faixa curta em cima.
 * O inimigo chegando (cai do teto, sai da sombra...) é desenhado na própria arena, com a classe `entrada-*`.
 */
export function EntradaCinema({ a, onPular }: { a: Apresentacao; onPular: () => void }) {
  return (
    <div
      className="controle-toque absolute inset-0 z-[62] cursor-pointer"
      style={{ '--dura': `${a.dura}s`, touchAction: 'none' } as CSSProperties}
      onPointerDown={(ev) => {
        ev.preventDefault();
        onPular();
      }}
      role="button"
      aria-label="Pular a entrada"
    >
      <span className="entra-barra absolute inset-x-0 top-0 block h-[13%] origin-top bg-black" />
      <span className="entra-barra absolute inset-x-0 bottom-0 block h-[13%] origin-bottom bg-black" />
      {a.chefao ? (
        <>
          <div className="entra-escuro pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at 60% 55%, transparent 30%, ${a.cor}33 60%, #000a 100%)` }} />
          <span className="entra-risco pointer-events-none absolute left-0 top-[63%] block h-[1.2vmin] w-full" style={{ background: `linear-gradient(90deg, transparent, ${a.cor}, #fff, ${a.cor}, transparent)` }} />
          <div className="entra-cartao pointer-events-none absolute bottom-[15%] left-[4%] max-w-[70%] border-l-[1vmin] bg-black/80 px-[2.4vmin] py-[1.4vmin]" style={{ borderColor: a.cor }}>
            <p className="font-pixel text-[6vmin] leading-none" style={{ color: a.cor, textShadow: '0.5vmin 0.5vmin 0 #000' }}>
              {a.nome}
            </p>
            {a.titulo && <p className="mt-[1vmin] font-pixel text-[2.4vmin] text-[#f4e2b4]">{a.titulo}</p>}
          </div>
        </>
      ) : (
        <div className="entra-faixa pointer-events-none absolute inset-x-0 top-[15%] flex justify-center">
          <span className="border-y-[0.5vmin] bg-black/80 px-[3vmin] py-[1vmin] font-pixel text-[3vmin]" style={{ borderColor: a.cor, color: '#f4e2b4', textShadow: '0.3vmin 0.3vmin 0 #000' }}>
            CHEGOU: <span style={{ color: a.cor }}>{a.nome}</span>
          </span>
        </div>
      )}
      <span className="pointer-events-none absolute bottom-[3%] right-[3%] font-pixel text-[1.6vmin] text-white/60">{dica('TOQUE PARA PULAR')}</span>
    </div>
  );
}
