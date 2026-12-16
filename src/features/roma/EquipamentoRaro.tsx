import type { ReactNode } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { MAX_EMBLEMAS } from '@/game/historia/arvore';
import { emblemasDe, type PecaDoBau } from '@/game/roma/bau';
import type { SaveHistoria } from '@/game/historia/saves';
import { NOME_DO_HEROI } from '@/game/roma/romaNova';
import Icone from '@/ui/pixel/Icones';
import { GladiadorVestido, visualDaRara } from '../coliseu/PecaVestida';

/**
 * AS PEÇAS RARAS DESENHADAS (16/12/2026, o baú e a mochila): cada peça num quadradinho com o brilho da cor do
 * chefão (a raridade), o símbolo grande no meio e as plaquinhas de quem usa (VESTINDO, EMBLEMA). E o gladiador
 * com o que ele está usando agora: a peça no ombro e os 2 emblemas.
 */
export const COR_DO_HEROI: Record<Quem, string> = { cassius: '#e0782c', octavius: '#4ad46a', helios: '#7ad0ff' };

/** Uma plaquinha pequena (VESTINDO, EMBLEMA, o nome de quem usa). */
export function Plaquinha({ cor, children }: { cor: string; children: ReactNode }) {
  return (
    <span className="pointer-events-none whitespace-nowrap rounded-[2px] border px-[3px] font-pixel text-[6px] leading-[10px] text-[#1a0e04] shadow-[0_1px_0_#0008] lg:text-[8px] lg:leading-[13px]" style={{ background: cor, borderColor: '#1a0e04' }}>
      {children}
    </span>
  );
}

/** O desenho de uma peça rara: a moeda com o símbolo, na cor do chefão, com o brilho em volta. */
export function DesenhoDaRara({ id, apagado, className = '' }: { id: string; apagado?: boolean; className?: string }) {
  const v = visualDaRara(id);
  const ovacao = id.endsWith('+');
  return (
    <span
      className={`relative block aspect-square rounded-full border-[3px] p-[16%] ${apagado ? 'opacity-40 grayscale' : ''} ${className}`}
      style={{ borderColor: ovacao ? '#f2c14e' : '#1a0e04', background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${v.cor} 45%, ${v.cor}88 75%, #1a0e04aa)`, boxShadow: apagado ? 'none' : `0 0 10px ${v.cor}, inset 0 -3px 0 #0006` }}
      aria-hidden
    >
      <span className="block rounded-full bg-black/45 p-[10%]">
        <Icone nome={v.icone} className="w-full" />
      </span>
      {ovacao && <span className="absolute -right-[4px] -top-[4px] block w-[38%] rounded-full border border-[#1a0e04] bg-[#f2c14e] p-[4%]"><Icone nome="estrela" className="w-full" /></span>}
    </span>
  );
}

/** Um quadradinho com uma peça rara (tocar abre o painel dela). */
export function SlotDaRara({ p, escolhida, dono, onEscolher }: { p: PecaDoBau; escolhida?: boolean; dono?: Quem; onEscolher: () => void }) {
  const v = visualDaRara(p.id);
  const usaAqui = !!dono && (p.vestidaPor === dono || p.emblemaDe === dono);
  return (
    <button
      type="button"
      onClick={onEscolher}
      aria-pressed={escolhida}
      aria-label={[p.nome, p.vestidaPor ? `vestida pelo ${NOME_DO_HEROI[p.vestidaPor]}` : '', p.emblemaDe ? `emblema do ${NOME_DO_HEROI[p.emblemaDe]}` : ''].filter(Boolean).join(', ')}
      className={`bau-slot relative flex aspect-square flex-col items-center justify-center rounded-[5px] border-2 p-[14%] transition-transform active:translate-y-[1px] ${escolhida ? 'z-[1] scale-[1.06]' : ''}`}
      style={{
        borderColor: escolhida ? '#f8e08a' : usaAqui ? COR_DO_HEROI[dono!] : '#140a04',
        background: `radial-gradient(circle at 50% 45%, ${v.cor}55, #2a1608 70%)`,
        boxShadow: `${escolhida ? '0 0 0 2px #f2c14e, ' : ''}inset 0 0 0 2px #00000066, inset 0 3px 6px #0009${usaAqui ? `, 0 0 10px ${COR_DO_HEROI[dono!]}` : ''}`,
      }}
    >
      <span className="bau-brilho pointer-events-none absolute inset-[18%] rounded-full" style={{ boxShadow: `0 0 14px 4px ${v.cor}88` }} aria-hidden />
      <DesenhoDaRara id={p.id} className="w-full" />
      <span className="absolute -top-[6px] left-1/2 flex -translate-x-1/2 gap-[2px]">
        {p.vestidaPor && <Plaquinha cor={COR_DO_HEROI[p.vestidaPor]}>{p.vestidaPor === dono ? 'VESTINDO' : NOME_DO_HEROI[p.vestidaPor].slice(0, 3).toUpperCase()}</Plaquinha>}
      </span>
      <span className="absolute -bottom-[6px] left-1/2 flex -translate-x-1/2 gap-[2px]">
        {p.emblemaDe && <Plaquinha cor={p.emblemaDe === dono ? '#f2c14e' : '#c8b890'}>{p.emblemaDe === dono ? 'EMBLEMA' : `EMB. ${NOME_DO_HEROI[p.emblemaDe].slice(0, 3).toUpperCase()}`}</Plaquinha>}
      </span>
    </button>
  );
}

/** Um lugar do gladiador (a peça vestida ou um emblema): cheio, mostra a peça; vazio, o contorno tracejado. */
function Lugar({ rotulo, rara, cor, onAbrir }: { rotulo: string; rara?: string; cor: string; onAbrir?: (r: string) => void }) {
  return (
    <button
      type="button"
      disabled={!rara || !onAbrir}
      onClick={() => rara && onAbrir?.(rara)}
      className="flex min-w-0 flex-col items-center gap-[2px]"
      aria-label={rara ? `${rotulo}: abrir` : `${rotulo}: vazio`}
    >
      <span className={`relative block w-9 rounded-[5px] border-2 p-[3px] sm:w-10 lg:w-14 ${rara ? '' : 'border-dashed'}`} style={{ borderColor: rara ? cor : '#8a6a4a', background: rara ? '#1a0e06' : '#1a0e0688', boxShadow: rara ? `0 0 8px ${cor}88` : 'none' }}>
        {rara ? <DesenhoDaRara id={rara} className="w-full" /> : <span className="block aspect-square w-full" />}
      </span>
      <span className="font-pixel text-[6px] leading-none lg:text-[8px]" style={{ color: rara ? cor : '#a08a6a' }}>{rotulo}</span>
    </button>
  );
}

/** O GLADIADOR COM O QUE ELE USA: o retrato com a peça no ombro, o lugar da peça vestida e os 2 emblemas. */
export function EquipadoDoHeroi({ save, quem, onAbrir, deitado }: { save: SaveHistoria | null; quem: Quem; onAbrir?: (r: string) => void; /** Lado a lado (a mochila) em vez de em pé (o baú). */ deitado?: boolean }) {
  const vestida = save?.vestidas?.[quem];
  const emb = emblemasDe(save, quem);
  const cor = COR_DO_HEROI[quem];
  return (
    <div className={`flex items-center gap-2 ${deitado ? 'flex-row' : 'flex-col'}`}>
      <span className="relative block w-14 shrink-0 rounded-full border-[3px] bg-[#1a120c] p-1 sm:w-16 lg:w-24" style={{ borderColor: cor, boxShadow: `0 0 12px ${cor}66` }}>
        <GladiadorVestido quem={quem} peca={vestida} />
      </span>
      <div className={`flex ${deitado ? 'flex-row items-end' : 'flex-col items-center'} gap-1.5`}>
        <Lugar rotulo="VESTINDO" rara={vestida} cor={cor} onAbrir={onAbrir} />
        <div className="flex gap-1.5">
          {Array.from({ length: MAX_EMBLEMAS }, (_, k) => (
            <Lugar key={k} rotulo={`EMBLEMA ${k + 1}`} rara={emb[k]} cor="#f2c14e" onAbrir={onAbrir} />
          ))}
        </div>
      </div>
    </div>
  );
}
