import type { MutableRefObject } from 'react';
import Icone from '@/ui/pixel/Icones';
import { semClaroes, usePreferencias } from '@/ui/preferencias';
import type { Interativo } from '@/game/roma/interativos';
import type { Projetor } from './Mundo3D';
import { ALTO_DA_GENTE, FOLGA_DO_ICONE } from './iconeNaTela';

/**
 * OS ÍCONES DO QUE DÁ PARA USAR (21/12/2026, interativos.ts): a poucos passos do gladiador, um desenho pequeno em
 * pixel em cima de cada coisa que dá para usar (as 1 a 3 mais perto), pulsando de leve. O do que o botão usa
 * agora fica maior e com a borda acesa. "Sem flashes" ou "menos movimento" nas Configurações: parado.
 */
export default function IconesPerto({ itens, atual, projetorRef }: { itens: Interativo[]; atual: string | null; projetorRef: MutableRefObject<Projetor | null> }) {
  usePreferencias();
  const parado = semClaroes();
  return (
    <>
      {itens.map((it) => {
        const proj = projetorRef.current;
        // (23/12) a pessoa: bem em cima da cabeça, no topo do desenho dela (que inclina com a câmera: iconeNaTela.ts)
        const p = it.alvo.tipo === 'pessoa' ? proj?.(it.x, it.y, (proj.altoDe?.(it.alvo.p.id) ?? ALTO_DA_GENTE) + FOLGA_DO_ICONE, true) : proj?.(it.x, it.y, it.alt);
        if (!p || p.x < -5 || p.x > 105 || p.y < -5 || p.y > 105) return null;
        const aceso = it.id === atual;
        return (
          <span
            key={it.id}
            className={`icone-perto pointer-events-none absolute z-[20] block ${parado ? '' : 'icone-perto-pulsa'} ${aceso ? 'icone-perto-aceso' : ''}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            data-icone={it.icone}
            aria-hidden
          >
            <Icone nome={it.icone} className="block w-full" />
          </span>
        );
      })}
    </>
  );
}
