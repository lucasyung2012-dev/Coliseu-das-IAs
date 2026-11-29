import type { Expressao } from '@/ui/pixel/expressoes';
import Icone from '@/ui/pixel/Icones';
import type { Falante } from '@/game/historia/roteiro';
import { Retrato } from './Cenarios';

/**
 * A PEÇA DO CHEFÃO NO GLADIADOR (29/11/2026, o Lucas: "detalhe nos escudos"): cada peça rara pode ser VESTIDA
 * (na forja) e aparece no ombro do gladiador, na cor do chefão e com o símbolo dele. Só enfeite: mostra quem
 * você já venceu.
 */
const VISUAL: Record<string, { cor: string; icone: string }> = {
  fornalha: { cor: '#ff8a3a', icone: 'fogo' },
  arquivista: { cor: '#a86ad8', icone: 'pagina' },
  'pretor-de-aco': { cor: '#c0283c', icone: 'escudo' },
  'leao-mecanico': { cor: '#d8a83a', icone: 'coroa' },
  'censor-tita': { cor: '#ff3a3a', icone: 'olho' },
  'almirante-ferrugem': { cor: '#c87a3a', icone: 'ancora' },
  'feitor-tambor': { cor: '#e8d8b0', icone: 'tambor' },
  cobrador: { cor: '#f2c14e', icone: 'moeda' },
  'almirante-aco': { cor: '#5ab0ff', icone: 'explosao' },
  leviata: { cor: '#4a9ad8', icone: 'gota' },
  'censor-tita-octavius': { cor: '#9aa0b0', icone: 'corrente' },
  eclipse: { cor: '#c8a0ff', icone: 'lua' },
  'cacador-sombras': { cor: '#8a8aaa', icone: 'flecha' },
  'guardiao-aqueduto': { cor: '#4ac8ff', icone: 'gota' },
  'sibila-corrompida': { cor: '#a8f0d8', icone: 'olho' },
  'gigante-sombras': { cor: '#8a7ab8', icone: 'eclipse' },
  'censor-tita-helios': { cor: '#fff0a0', icone: 'espelho' },
  nucleo: { cor: '#4ad4a8', icone: 'engrenagem' },
};
export const visualDaRara = (id: string) => VISUAL[id.replace(/\+$/, '')] ?? { cor: '#c8a0ff', icone: 'estrela' };

/** A ombreira com o símbolo do chefão, por cima do ombro (vai junto quando o gladiador vira). */
export function PecaVestida({ rara, espelhar = false }: { rara?: string; espelhar?: boolean }) {
  if (!rara) return null;
  const v = visualDaRara(rara);
  return (
    <span className="peca-vestida pointer-events-none absolute block" style={{ top: '41%', width: '30%', [espelhar ? 'right' : 'left']: '22%' }} aria-hidden>
      <svg viewBox="0 0 20 14" className="block w-full" style={{ transform: espelhar ? 'scaleX(-1)' : undefined }}>
        {/* a ombreira: três placas sobrepostas, com rebites */}
        <path d="M1 7 Q2 1 10 1 Q18 1 19 7 L17 8 Q10 4 3 8 Z" fill={v.cor} stroke="#140c22" strokeWidth="0.8" />
        <path d="M2 9 Q10 5 18 9 L17 11 Q10 8 3 11 Z" fill={v.cor} stroke="#140c22" strokeWidth="0.8" opacity="0.85" />
        <path d="M3 12 Q10 9.5 17 12 L16 13.5 Q10 11.5 4 13.5 Z" fill={v.cor} stroke="#140c22" strokeWidth="0.7" opacity="0.7" />
        <rect x="3" y="5.5" width="1.2" height="1.2" fill="#fff6c0" />
        <rect x="15.8" y="5.5" width="1.2" height="1.2" fill="#fff6c0" />
        <path d="M5 3 Q10 1.6 15 3" stroke="#ffffff88" strokeWidth="0.6" fill="none" />
      </svg>
      {/* o símbolo do chefão no meio da ombreira */}
      <span className="absolute left-1/2 top-[6%] block w-[34%] -translate-x-1/2 rounded-full border border-black bg-black/60 p-[4%]">
        <Icone nome={v.icone} className="w-full" />
      </span>
    </span>
  );
}

/** O gladiador com a peça que ele está vestindo. */
export function GladiadorVestido({ quem, espelhar, expressao, peca }: { quem: Falante; espelhar?: boolean; expressao?: Expressao; peca?: string }) {
  return (
    <div className="relative">
      <Retrato quem={quem} espelhar={espelhar} expressao={expressao} />
      <PecaVestida rara={peca} espelhar={espelhar} />
    </div>
  );
}
