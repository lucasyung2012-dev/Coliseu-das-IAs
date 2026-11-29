import { useState } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { novaLutaHistoria } from '@/game/acao/motor';
import { INIMIGOS } from '@/game/historia/inimigos';
import type { AtributosLuta, EventoLuta } from '@/game/historia/luta';
import type { Fala, Falante, Lugar } from '@/game/historia/roteiro';
import { Falas, Palco } from '../coliseu/Cenas';
import { ArenaAcao } from './LutaAcao';

/**
 * AS LUTAS DA HISTÓRIA NA LUTA DE AÇÃO (28/11/2026, o Lucas: "levar para a história"). As falas de antes, a
 * luta de ação no cenário do lugar, e as falas de depois. Os treinos viram objetivos ("faça 2 defesas
 * perfeitas") e não dá para perder neles. Dá para voltar à luta clássica no MENU, em OPÇÕES.
 */
const EVENTOS_DO_TREINO: Partial<Record<EventoLuta['tipo'], string[]>> = {
  pagina: ['perfeito'],
  bloqueio: ['perfeito', 'bloqueio'],
  luz: ['perfeito'],
  reflexo: ['perfeito', 'reflexo'],
  tropeco: ['perfeito'],
  esquiva: ['esquivou', 'perfeito'],
  riposta: ['golpe:devolver'],
  quebra: ['golpe:forte'],
  especial: ['especial'],
  muralha: ['especial'],
  planob: ['especial'],
  eclipse: ['especial'],
  citacao: ['carga'],
  arremate: ['acerto'],
  lampejo: ['golpe:forte'],
};

const TRES: Quem[] = ['cassius', 'octavius', 'helios'];

export function LutaAcaoHistoria({
  lugar,
  inimigo,
  heroi,
  equipe,
  atributos,
  antes,
  depois,
  treino,
  onVitoria,
  onFim,
}: {
  lugar: Lugar;
  inimigo: string;
  heroi: Falante;
  equipe: Quem[];
  atributos: AtributosLuta;
  antes?: Fala[];
  depois?: Fala[];
  treino?: { evento: EventoLuta['tipo']; quantos: number; rotulo: string };
  onVitoria?: (pecas: number) => void;
  onFim: () => void;
}) {
  const [fase, setFase] = useState<'antes' | 'luta' | 'depois'>(antes?.length ? 'antes' : 'luta');
  const def = INIMIGOS[inimigo];
  const quem: Quem = (TRES as string[]).includes(heroi) ? (heroi as Quem) : 'cassius';

  if (fase === 'antes' && antes?.length)
    return (
      <Palco lugar={lugar}>
        <Falas falas={antes} onFim={() => setFase('luta')} />
      </Palco>
    );
  if (fase === 'depois' && depois?.length)
    return (
      <Palco lugar={lugar}>
        <Falas falas={depois} onFim={onFim} />
      </Palco>
    );
  return (
    <ArenaAcao
      inicial={() =>
        novaLutaHistoria({
          quem,
          equipe: equipe.length ? equipe : [quem],
          inimigos: def ? [def] : [],
          vida: atributos.vida,
          forca: atributos.forca,
          defesa: atributos.defesa,
          treino: !!treino,
          escuro: !!def?.escuro,
        })
      }
      lugar={lugar}
      objetivo={treino ? { eventos: EVENTOS_DO_TREINO[treino.evento] ?? ['acerto'], quantos: treino.quantos, rotulo: treino.rotulo } : undefined}
      onFim={() => {
        if (!treino) onVitoria?.(def?.pecas ?? (def?.chefao ? 6 : 2));
        if (depois?.length) setFase('depois');
        else onFim();
      }}
    />
  );
}
