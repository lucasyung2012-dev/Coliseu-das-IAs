import type { QuadroGolpe } from '@/ui/pixel/sprites';
import type { Expressao } from '@/ui/pixel/expressoes';
import Icone from '@/ui/pixel/Icones';
import type { Falante } from '@/game/historia/roteiro';
import { Retrato } from './Cenarios';
import { COR_DA_RARIDADE, raridadeDaRara } from '@/game/historia/extrasEquipamento';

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

/** O desenho da ombreira (três placas com rebites), na cor do chefão. Serve para a tela e para a Roma 3D. */
export function svgDaOmbreira(cor: string, extra = '', traco = 1): string {
  const t = (n: number) => +(n * traco).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 14" ${extra}>` +
    `<path d="M1 7 Q2 1 10 1 Q18 1 19 7 L17 8 Q10 4 3 8 Z" fill="${cor}" stroke="#140c22" stroke-width="${t(0.8)}"/>` +
    `<path d="M2 9 Q10 5 18 9 L17 11 Q10 8 3 11 Z" fill="${cor}" stroke="#140c22" stroke-width="${t(0.8)}" opacity="0.85"/>` +
    `<path d="M3 12 Q10 9.5 17 12 L16 13.5 Q10 11.5 4 13.5 Z" fill="${cor}" stroke="#140c22" stroke-width="${t(0.7)}" opacity="0.7"/>` +
    `<rect x="3" y="5.5" width="1.2" height="1.2" fill="#fff6c0"/><rect x="15.8" y="5.5" width="1.2" height="1.2" fill="#fff6c0"/>` +
    `<path d="M5 3 Q10 1.6 15 3" stroke="#ffffff88" stroke-width="0.6" fill="none"/></svg>`;
}

/**
 * A ombreira com o símbolo do chefão, por cima do ombro (vai junto quando o gladiador vira).
 * (16/12/2026) Brilha na cor da RARIDADE (azul, roxo ou dourado); a LENDÁRIA pulsa devagar.
 */
export function PecaVestida({ rara, espelhar = false }: { rara?: string; espelhar?: boolean }) {
  if (!rara) return null;
  const v = visualDaRara(rara);
  const r = raridadeDaRara(rara);
  const brilho = COR_DA_RARIDADE[r];
  return (
    <span className={`peca-vestida pointer-events-none absolute block ${r === 'lendaria' ? 'peca-lendaria' : ''}`} style={{ top: '41%', width: '30%', [espelhar ? 'right' : 'left']: '22%', filter: `drop-shadow(0 0 1.5px ${brilho}) drop-shadow(0 0 3px ${brilho}aa)` }} aria-hidden>
      <span className="block w-full" style={{ transform: espelhar ? 'scaleX(-1)' : undefined }} dangerouslySetInnerHTML={{ __html: svgDaOmbreira(v.cor, 'class="block w-full"') }} />
      {/* o símbolo do chefão no meio da ombreira */}
      <span className="absolute left-1/2 top-[6%] block w-[34%] -translate-x-1/2 rounded-full border border-black bg-black/60 p-[4%]">
        <Icone nome={v.icone} className="w-full" />
      </span>
    </span>
  );
}

/** O gladiador com a peça que ele está vestindo. */
export function GladiadorVestido({ quem, espelhar, expressao, peca, quadro, vivo }: { quem: Falante; espelhar?: boolean; expressao?: Expressao; peca?: string; quadro?: QuadroGolpe; vivo?: number }) {
  return (
    <div className="relative">
      <Retrato quem={quem} espelhar={espelhar} expressao={expressao} quadro={quadro} vivo={vivo} />
      <PecaVestida rara={peca} espelhar={espelhar} />
    </div>
  );
}
