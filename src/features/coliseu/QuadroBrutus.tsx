import { useState } from 'react';
import { dica } from '@/ui/toque';

import VerMais from '@/ui/pixel/VerMais';
import { cobrarDoQuadro, desafiosDaSemana, diasParaTrocar, feitoDe, quadroDe } from '@/game/historia/desafios';
import type { SaveHistoria } from '@/game/historia/saves';
import Icone from '@/ui/pixel/Icones';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { AULA_QUADRO } from '@/game/historia/tutoriais';
import { AulaUmaVez } from './Professor';

/**
 * O QUADRO DE DESAFIOS DO BRUTUS (06/12/2026): uma tábua de madeira com três papéis pregados, escritos a carvão.
 * Cada papel mostra quanto falta. Cumpriu: o papel brilha; tocando, o Brutus risca e paga as engrenagens.
 * Toda semana (de verdade) os papéis trocam.
 */
export function QuadroBrutus({ save, onGravar, onFechar }: { save: SaveHistoria; onGravar: (s: SaveHistoria) => void; onFechar: () => void }) {
  const q = quadroDe(save);
  const lista = desafiosDaSemana(q.semana);
  const [pago, setPago] = useState<string | null>(null);
  const dias = diasParaTrocar();
  const cobrar = (id: string) => {
    const novo = cobrarDoQuadro(save, id);
    if (novo === save) {
      tocar('pagina');
      return;
    }
    desbloquear();
    tocar('fanfarra');
    setPago(id);
    onGravar(novo);
  };
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/75 p-3" role="dialog" aria-modal="true" aria-label="O quadro do Brutus">
      <AulaUmaVez id="quadro" falas={AULA_QUADRO} />
      <div className="quadro-madeira relative w-full max-w-3xl rounded-md border-4 border-[#3a2412] p-3 sm:p-5" style={{ background: 'repeating-linear-gradient(90deg, #7a4a24 0 46px, #6a3e1c 46px 48px)', boxShadow: 'inset 0 0 24px #0008, 0 6px 0 #1a0e06' }}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-pixel text-xs text-[#f4e2b4] sm:text-sm" style={{ textShadow: '2px 2px 0 #000' }}>DESAFIOS DA SEMANA</p>
          <p className="font-pixel text-[9px] text-[#f4e2b4]/80 sm:text-[10px]">{dias <= 1 ? 'TROCA AMANHÃ' : `TROCA EM ${dias} DIAS`}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {lista.map((d, k) => {
            const feito = feitoDe(q, d);
            const pronto = feito >= d.quantos;
            const riscado = q.pagos.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => cobrar(d.id)}
                className={`papel-quadro relative flex flex-col gap-2 p-3 text-left ${pronto && !riscado ? 'papel-pronto' : ''}`}
                style={{ background: '#efe2bf', rotate: `${[-2, 1.5, -1][k]}deg`, boxShadow: '3px 4px 0 #0006', color: '#2a1a0a' }}
                aria-label={`${d.texto} ${riscado ? 'Pago.' : pronto ? 'Cumprido: toque para receber.' : `${feito} de ${d.quantos}.`}`}
              >
                {/* o prego */}
                <span className="absolute left-1/2 top-1 block h-2 w-2 -translate-x-1/2 rounded-full bg-[#5a5a60] shadow-[1px_1px_0_#000]" />
                <span className={`mt-2 text-sm leading-snug ${riscado ? 'line-through opacity-60' : ''}`} style={{ fontFamily: 'inherit' }}>
                  {d.texto}
                </span>
                <span className="block h-2 w-full overflow-hidden rounded bg-[#2a1a0a]/20">
                  <span className="block h-full bg-[#c8962a]" style={{ width: `${(feito / d.quantos) * 100}%` }} />
                </span>
                <span className="flex items-center justify-between font-pixel text-[9px]">
                  <span>{riscado ? 'PAGO' : pronto ? dica('TOQUE PARA RECEBER') : `${feito}/${d.quantos}`}</span>
                  <span className="flex items-center gap-1">
                    <span className="block w-4"><Icone nome="engrenagem" className="w-full" /></span>+{d.pecas}
                  </span>
                </span>
                {riscado && <span className="pointer-events-none absolute inset-x-2 top-1/2 h-[3px] -rotate-12 bg-[#2a1a0a]/70" />}
                {pago === d.id && <span className="pointer-events-none absolute right-2 top-2 font-pixel text-[11px] text-[#c8962a]" style={{ textShadow: '1px 1px 0 #000' }}>+{d.pecas}</span>}
              </button>
            );
          })}
        </div>
        <VerMais icone="grafico" className="mt-3 text-xs text-[#f4e2b4]/85" curto="Conta todas as lutas de ação.">
          Conta tudo o que vocês fazem nas lutas de ação: história, treinos da forja e sala das batalhas.
        </VerMais>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={onFechar} className="pixel-box px-4 py-2 font-pixel text-[10px] text-[#f4e2b4]">
            FECHAR
          </button>
        </div>
      </div>
    </div>
  );
}
