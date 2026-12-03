import { useState } from 'react';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { Falas, Palco } from '../Cenas';

/** PROVISÓRIO: minigame novo em construção (03/12/2026). */
export function SombrasChamines({ lugar, antes, depois, onFim }: { lugar: Lugar; heroi?: Falante; antes?: Fala[]; depois: Fala[]; onFim: () => void }) {
  const [etapa, setEtapa] = useState<'antes' | 'fim'>(antes?.length ? 'antes' : 'fim');
  return (
    <Palco lugar={lugar}>
      {etapa === 'antes' && antes && <Falas falas={antes} onFim={() => setEtapa('fim')} />}
      {etapa === 'fim' && <Falas falas={depois} onFim={onFim} />}
    </Palco>
  );
}
