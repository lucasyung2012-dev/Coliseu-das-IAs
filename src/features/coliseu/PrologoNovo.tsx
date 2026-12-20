import { useState } from 'react';
import { ATRIBUTOS_INICIAIS, ESTILO_DO_HEROI } from '@/game/historia/luta';
import { EXPLOSAO_E_VOLTA, LICOES_DO_BRUTUS, ROMA_ETERNA } from '@/game/historia/prologoNovo';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { Cutscene } from './Cenas';
import Icone from '@/ui/pixel/Icones';
import { LutaAcaoHistoria } from '../acao/LutaAcaoHistoria';

/**
 * O COMEÇO NOVO (06/12/2026): o filme da Roma Eterna, o treino do Brutus na véspera dos Grandes Jogos (quatro
 * lições jogando) e a explosão no portão, com o "Três semanas antes...". No fim, o save nasce (onFim).
 * Dá para pular a qualquer hora (quem já viu não precisa ver de novo).
 */
type Etapa = { tipo: 'filme' } | { tipo: 'licao'; n: number } | { tipo: 'explosao' };

export function PrologoNovo({ onFim }: { onFim: () => void }) {
  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'filme' });
  // (20/12/2026) por cima da cena (antes ficava em cima dela e, no celular deitado, saía da tela): no filme, no
  // canto de cima; no treino, embaixo no meio (entre o joystick e os botões da luta)
  const pularEm = (onde: 'filme' | 'treino') => (
    <button
      type="button"
      onClick={() => {
        desbloquear();
        tocar('pagina');
        onFim();
      }}
      // (20/12/2026, os jogadores de teste: o começo é longo) maior e dourado, para quem já viu achar fácil
      className={`pular-comeco pixel-box pixel-hover z-[700] flex items-center gap-2 border-[#f2c14e] bg-[#140e08]/90 px-4 py-2 font-pixel text-[11px] text-[#f2c14e] sm:text-sm ${onde === 'filme' ? 'absolute right-1 top-1' : 'fixed bottom-2 left-1/2 -translate-x-1/2'}`}
    >
      PULAR O COMEÇO
      <span className="flex w-5 sm:w-6" aria-hidden>
        <Icone nome="dir" className="w-1/2" />
        <Icone nome="dir" className="-ml-px w-1/2" />
      </span>
    </button>
  );
  // O FILME EM TELA CHEIA (20/12/2026, a Fernanda, celular deitado: "a cena vira uma caixa de ~500x290 no meio da
  // tela, e o toque só vale dentro dela"): no celular (e em qualquer tela deitada baixinha) o filme enche a tela, a fala
  // fica por cima da cena e tocar em qualquer lugar segue (.filme-tela-cheia, arcade.css).
  if (etapa.tipo === 'filme')
    return (
      <div className="filme-tela-cheia relative flex flex-col gap-2">
        {pularEm('filme')}
        <Cutscene quadros={ROMA_ETERNA} onFim={() => setEtapa({ tipo: 'licao', n: 0 })} />
      </div>
    );
  if (etapa.tipo === 'licao') {
    const l = LICOES_DO_BRUTUS[etapa.n]!;
    const seguir = () => setEtapa(etapa.n + 1 < LICOES_DO_BRUTUS.length ? { tipo: 'licao', n: etapa.n + 1 } : { tipo: 'explosao' });
    return (
      <div className="flex flex-col gap-2">
        {pularEm('treino')}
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
    <div className="filme-tela-cheia relative flex flex-col gap-2">
      {pularEm('filme')}
      <Cutscene quadros={EXPLOSAO_E_VOLTA} onFim={onFim} />
    </div>
  );
}
