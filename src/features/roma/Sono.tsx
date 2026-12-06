import { useMemo } from 'react';
import Icone, { type NomeIcone } from '@/ui/pixel/Icones';
import { fracaoDoDia } from '@/game/roma/romaNova';

/**
 * DORMIR NA CAMA (06/12/2026, o plano do Ludus): o gladiador deita (Mundo3D), a lamparina apaga, pela janela
 * o céu passa (o sol desce, a lua sobe e as estrelas giram), saem uns ZZZ e às vezes um sonho rápido.
 * Tudo desenhado em quadradinhos, sem emoji.
 */
const SONHOS: NomeIcone[] = ['estadio', 'gladio', 'coroa', 'barco', 'trofeu', 'engrenagem', 'estrela', 'templo'];

/** A cor do céu pela janela em cada parte do dia (0 = começo da manhã, 1 = fim da noite). */
function corDoCeu(f: number): string {
  if (f < 0.08) return '#e8a070'; // amanhecendo
  if (f < 0.6) return '#7ab8e0'; // dia
  if (f < 0.68) return '#d87a4a'; // pôr do sol
  if (f < 0.74) return '#4a3a6a';
  return '#141a34'; // noite
}

export function SonoNaCama({ relogio, semente }: { relogio: number; semente: number }) {
  const f = fracaoDoDia(relogio);
  // o sonho: um em cada três sonos, no meio da noite
  const sonho = useMemo(() => (semente % 3 === 0 ? SONHOS[semente % SONHOS.length]! : null), [semente]);
  const noite = f >= 0.66;
  // o sol anda pelo arco de dia; a lua, pelo arco de noite (0 a 1 dentro de cada um)
  const arco = (t: number) => ({ left: `${8 + t * 76}%`, top: `${70 - Math.sin(t * Math.PI) * 55}%` });
  const tSol = Math.min(1, f / 0.66);
  const tLua = Math.max(0, (f - 0.66) / 0.34);
  const giro = f * 720;
  return (
    <div className="pointer-events-none absolute inset-0 z-[489]" aria-live="polite" aria-label="Dormindo">
      {/* a lamparina apaga: o quarto escurece devagar */}
      <div className="sono-apaga absolute inset-0 bg-[#05060e]" />
      {/* a janela do quarto */}
      <div className="absolute left-[17%] top-[30%] h-[30%] w-[19%] border-4 border-[#5a3a1e] shadow-[0_0_0_3px_#2a1a0a]" style={{ background: corDoCeu(f), transition: 'background 1.2s' }}>
        <div className="absolute inset-0 overflow-hidden">
          {noite &&
            [...Array(9)].map((_, k) => {
              const a = ((k * 40 + giro) * Math.PI) / 180;
              const raio = 18 + (k % 3) * 14;
              return <span key={k} className="absolute block h-[3px] w-[3px] bg-[#f0e8a0]" style={{ left: `${50 + Math.cos(a) * raio}%`, top: `${60 + Math.sin(a) * raio}%` }} />;
            })}
          {!noite && <span className="absolute block h-[16%] w-[13%] -translate-x-1/2 bg-[#f8d860] shadow-[0_0_0_2px_#f0a030]" style={arco(tSol)} />}
          {noite && <span className="absolute block h-[14%] w-[11%] -translate-x-1/2 bg-[#e8e4d0] shadow-[inset_-4px_0_0_#141a34]" style={arco(tLua)} />}
        </div>
        {/* a cruz de madeira da janela */}
        <span className="absolute left-1/2 top-0 block h-full w-[4px] -translate-x-1/2 bg-[#5a3a1e]" />
        <span className="absolute left-0 top-1/2 block h-[4px] w-full -translate-y-1/2 bg-[#5a3a1e]" />
      </div>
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
