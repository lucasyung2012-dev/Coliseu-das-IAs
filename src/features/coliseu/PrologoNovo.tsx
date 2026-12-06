import { useState } from 'react';
import { ATRIBUTOS_INICIAIS, ESTILO_DO_HEROI } from '@/game/historia/luta';
import { EXPLOSAO_E_VOLTA, LICOES_DO_BRUTUS, ROMA_ETERNA } from '@/game/historia/prologoNovo';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Cutscene } from './Cenas';
import { LutaAcaoHistoria } from '../acao/LutaAcaoHistoria';

/**
 * O COMEÇO NOVO (06/12/2026): o filme da Roma Eterna, o treino do Brutus na véspera dos Grandes Jogos (quatro
 * lições jogando) e a explosão no portão, com o "Três semanas antes...". No fim, o save nasce (onFim).
 * Dá para pular a qualquer hora (quem já viu não precisa ver de novo).
 */
type Etapa = { tipo: 'filme' } | { tipo: 'licao'; n: number } | { tipo: 'explosao' };

export function PrologoNovo({ onFim }: { onFim: () => void }) {
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'filme' });
  const pular = (
    <button
      type="button"
      onClick={() => {
        desbloquear();
        tocar('pagina');
        onFim();
      }}
      className="pixel-box pixel-hover self-end px-3 py-1 font-pixel text-[9px] text-[#c8b890] sm:text-[10px]"
    >
      PULAR O COMEÇO
    </button>
  );
  if (etapa.tipo === 'filme')
    return (
      <div className="flex flex-col gap-2">
        {pular}
        <Cutscene quadros={ROMA_ETERNA} onFim={() => setEtapa({ tipo: 'licao', n: 0 })} />
      </div>
    );
  if (etapa.tipo === 'licao') {
    const l = LICOES_DO_BRUTUS[etapa.n]!;
    const seguir = () => setEtapa(etapa.n + 1 < LICOES_DO_BRUTUS.length ? { tipo: 'licao', n: etapa.n + 1 } : { tipo: 'explosao' });
    return (
      <div className="flex flex-col gap-2">
        {pular}
        <LutaAcaoHistoria
          key={l.id}
          lugar="ludus-patio-noite"
          inimigo="boneco-de-treino"
          heroi={l.heroi}
          equipe={['cassius', 'octavius', 'helios']}
          atributos={{ ...ATRIBUTOS_INICIAIS, estilo: ESTILO_DO_HEROI[l.heroi] }}
          treino={l.treino}
          antes={l.antes}
          depois={l.depois}
          onFim={seguir}
        />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {pular}
      <Cutscene quadros={EXPLOSAO_E_VOLTA} onFim={onFim} />
    </div>
  );
}
