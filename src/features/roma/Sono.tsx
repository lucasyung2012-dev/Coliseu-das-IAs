import { useMemo } from 'react';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { fracaoDoDia } from '@/game/roma/romaNova';

/**
 * DORMIR NA CAMA (06/12/2026, o plano do Ludus): o gladiador deita (Mundo3D), a lamparina apaga, pela janela
 * a luz da cidade muda com a hora, saem uns ZZZ e às vezes um sonho rápido.
 * Tudo desenhado em quadradinhos, sem emoji.
 */
const SONHOS: NomeIcone[] = ['estadio', 'gladio', 'coroa', 'barco', 'trofeu', 'engrenagem', 'estrela', 'templo'];

export function SonoNaCama({ relogio, semente }: { relogio: number; semente: number }) {
  const f = fracaoDoDia(relogio);
  // o sonho: um em cada três sonos, no meio da noite
  const sonho = useMemo(() => (semente % 3 === 0 ? SONHOS[semente % SONHOS.length]! : null), [semente]);
  return (
    <div className="pointer-events-none absolute inset-0 z-[489]" aria-live="polite" aria-label="Dormindo">
      {/* a lamparina apaga: o quarto escurece devagar */}
      <div className="sono-apaga absolute inset-0 bg-[#05060e]" />
      {/* os ZZZ saindo do gladiador deitado */}
      <div className="absolute left-[52%] top-[42%]">
        {[0, 1, 2].map((k) => (
          <span key={k} className="sono-z absolute font-pixel text-[#c8d0f0]" style={{ animationDelay: `${k * 0.7}s`, fontSize: `${10 + k * 4}px` }}>
            Z
          </span>
        ))}
      </div>
      {/* o sonho rápido: um balão com um desenho da história */}
      {sonho && f > 0.8 && f < 0.92 && (
        <div className="surgir absolute left-[58%] top-[22%] flex items-center gap-1">
          <span className="block h-2 w-2 bg-[#e8e4f0]" />
          <span className="block h-3 w-3 bg-[#e8e4f0]" />
          <span className="pixel-box block w-12 bg-[#e8e4f0] p-1.5 sm:w-16">
            <Icone nome={sonho} className="w-full" />
          </span>
        </div>
      )}
      <span className="absolute bottom-[8%] left-1/2 -translate-x-1/2 font-pixel text-[10px] tracking-widest text-[#8a90b0] sm:text-sm">DORMINDO...</span>
    </div>
  );
}

/** Acordou: o nome do dia aparece grande enquanto ele se espreguiça. */
export function Acordou({ dia, hora }: { dia: string; hora: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[489] flex items-start justify-center pt-[9%]" aria-live="polite">
      <div className="surgir border-y-2 border-[#c8962a] bg-black/75 px-6 py-2 text-center">
        <p className="font-pixel text-sm text-[#ffe9b0] sm:text-xl" style={{ textShadow: '2px 2px 0 #000' }}>
          {dia}
        </p>
        <p className="mt-1 font-pixel text-[9px] tracking-widest text-[#f2c14e] sm:text-xs">{hora}</p>
      </div>
    </div>
  );
}
