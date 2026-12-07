import { useState } from 'react';
import type { Guardado, ItemGuardado } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import { tocar } from '@/ui/somHistoria';

/**
 * O MÓVEL DE PERTO (07/12/2026, pedido do Lucas: "quando você for abrir gaveta... dá meio um zoomão na
 * gaveta... aí você pode abrir as gavetas e ver o que tem dentro"). Some a cidade, fica só o móvel na
 * tela: toca numa gaveta (porta, prateleira, tampa) e ela abre; toca numa coisa e lê o que é.
 * Tudo desenhado em blocos (nada de emoji).
 */
export default function AbrirGuardado({ g, onFechar }: { g: Guardado; onFechar: () => void }) {
  const [abertas, setAbertas] = useState<number[]>([]);
  const [lendo, setLendo] = useState<ItemGuardado | null>(null);
  const madeira = g.cor ?? (g.tipo === 'bau' ? '#7a4e2a' : g.tipo === 'despensa' ? '#8a6a44' : '#9a6a3c');
  const abrir = (i: number) => {
    tocar('pagina');
    setLendo(null);
    setAbertas((a) => (a.includes(i) ? a.filter((k) => k !== i) : [...a, i]));
  };
  const puxador = g.tipo === 'gaveteiro' ? 'PUXAR' : g.tipo === 'bau' ? 'LEVANTAR' : g.tipo === 'despensa' ? 'ABRIR A PORTA' : 'OLHAR';

  return (
    <div className="absolute inset-0 z-[500] flex flex-col items-center gap-2 bg-[#0c0a08]/95 p-3" role="dialog" aria-label={g.titulo}>
      <div className="flex w-full max-w-[560px] items-center justify-between gap-2">
        <p className="font-pixel text-[10px] text-[#f2c14e] lg:text-[13px]">{g.titulo.toUpperCase()}</p>
        <button type="button" onClick={onFechar} className="border-2 border-[#c8962a] bg-black/60 px-3 py-1 font-pixel text-[9px] text-[#f4e2b4] active:bg-[#c8962a]/40 lg:text-[11px]">
          FECHAR
        </button>
      </div>
      <div className="flex min-h-0 w-full max-w-[560px] shrink gap-3">
        {/* o móvel */}
        <div className="flex flex-1 flex-col gap-[6px] overflow-y-auto border-4 p-2" style={{ background: madeira, borderColor: '#3a2410', boxShadow: 'inset 0 0 0 3px rgba(255,255,255,0.08), 6px 6px 0 #000' }}>
          {g.tipo === 'bau' && <div className="h-3 border-b-4 border-[#3a2410]" style={{ background: 'repeating-linear-gradient(90deg, #c8962a 0 6px, transparent 6px 40px)' }} />}
          {g.partes.map((p, i) => {
            const aberta = abertas.includes(i);
            return (
              <div key={p.nome} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => abrir(i)}
                  className="relative flex h-9 items-center justify-center border-2 font-pixel text-[8px] text-[#f4e2b4] lg:h-11 lg:text-[10px]"
                  style={{ background: aberta ? '#2a1a0c' : 'rgba(0,0,0,0.18)', borderColor: '#3a2410', boxShadow: aberta ? 'none' : 'inset 2px 2px 0 rgba(255,255,255,0.12), inset -2px -2px 0 rgba(0,0,0,0.3)' }}
                >
                  <span className="absolute left-2 opacity-70">{p.nome.toUpperCase()}</span>
                  {/* o puxador: uma argola de bronze */}
                  {!aberta && <span className="block h-[8px] w-[14px] border-2 border-[#e0b050] bg-[#7a5418]" aria-hidden />}
                  {aberta && <span className="opacity-60">EMPURRAR</span>}
                </button>
                {aberta && (
                  <div className="flex min-h-[56px] flex-wrap items-center gap-2 border-x-2 border-b-2 border-[#3a2410] bg-[#1c1208] p-2" style={{ boxShadow: 'inset 0 6px 0 rgba(0,0,0,0.5)' }}>
                    {p.itens.length === 0 && <span className="font-pixel text-[8px] text-[#8a7458]">VAZIO. SÓ POEIRA.</span>}
                    {p.itens.map((it) => (
                      <button
                        key={it.nome}
                        type="button"
                        onClick={() => {
                          tocar('selecionar');
                          setLendo(it);
                        }}
                        className="flex w-[64px] flex-col items-center gap-1 border-2 p-1 font-pixel text-[7px] leading-tight text-[#f4e2b4] lg:w-[80px] lg:text-[8px]"
                        style={{ borderColor: lendo === it ? '#f2c14e' : '#4a3018', background: '#2a1c10' }}
                      >
                        <Icone nome={it.icone} className="h-7 w-7 lg:h-9 lg:w-9" />
                        <span className="text-center">{it.nome.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex min-h-[44px] w-full max-w-[560px] shrink-0 items-center border-2 border-[#c8962a] bg-black/70 p-2 font-pixel text-[8px] leading-relaxed text-[#f4e2b4] lg:text-[10px]">
        {lendo ? lendo.texto : `Toque para ${puxador.toLowerCase()}. Toque numa coisa para ver de perto.`}
      </div>
    </div>
  );
}
