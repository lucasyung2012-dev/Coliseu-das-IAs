import { useEffect, useState } from 'react';
import type { Quem } from '@/game/acao/golpes';
import { comprarNo, podeComprar } from '@/game/historia/arvore';
import type { SaveHistoria } from '@/game/historia/saves';
import { montarTreino, treinoDe } from '@/game/historia/treinos';
import { BRUTUS, PALETA_BRUTUS } from '@/ui/pixel/historia';
import Sprite from '@/ui/pixel/Sprite';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { ArenaAcao } from '../acao/LutaAcao';
import { Falas, Palco } from './Cenas';
import { GladiadorVestido } from './PecaVestida';

/**
 * O TREINO DE UM NÍVEL (plano, seção 3 e "A forja e a árvore"; 06/12/2026). No EVOLUIR:
 * 1. o Brutus diz "Mostra que sabe usar isso" e conta o treino;
 * 2. os dois ANDAM JUNTOS pelo pátio até o lugar do treino;
 * 3. a luta de ação com a meta (o nível novo já ligado);
 * 4. passou: cobra as peças, o nível acende e o Brutus resmunga. Saiu: não gasta nada.
 * As falas são rascunho (o Lucas reescreve).
 */
export function TreinoForja({ save, id, onGravar, onFim }: { save: SaveHistoria; id: string; onGravar: (s: SaveHistoria) => void; onFim: (feito: boolean) => void }) {
  const [fase, setFase] = useState<'conversa' | 'andando' | 'luta' | 'feito'>('conversa');
  const t = treinoDe(id);
  const quem = id.split('.')[0] as Quem;
  const nome = t.no?.nome ?? '';

  // andando: dois segundos e meio até o lugar do treino (toque pula)
  useEffect(() => {
    if (fase !== 'andando') return;
    const k = window.setTimeout(() => setFase('luta'), 2600);
    return () => window.clearTimeout(k);
  }, [fase]);

  if (fase === 'conversa')
    return (
      <Palco lugar="ludus-forja">
        <Falas
          falas={[
            { quem: 'brutus', texto: `${nome}? Hunf. Mostra que sabe usar isso.` },
            { quem: 'brutus', texto: `${t.nome}. ${t.def.fala}` },
            { quem: 'brutus', texto: `Vem comigo: ${t.onde.toLowerCase()}.` },
          ]}
          onFim={() => setFase('andando')}
        />
      </Palco>
    );

  if (fase === 'andando')
    return (
      <button type="button" className="block w-full text-left" onClick={() => setFase('luta')} aria-label="Pular a caminhada">
        <Palco lugar={t.def.escuro ? 'ludus-patio-noite' : 'ludus-patio'}>
          <div className="treino-andando pointer-events-none absolute bottom-[8%] flex items-end gap-[2%]" style={{ width: '34%' }}>
            <div className="w-1/2 andar-balanco">
              <GladiadorVestido quem={quem} peca={save.vestidas?.[quem]} />
            </div>
            <div className="w-1/2 andar-balanco" style={{ animationDelay: '0.2s' }}>
              <Sprite grade={BRUTUS} paleta={PALETA_BRUTUS} />
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-[22%] text-center">
            <span className="rounded bg-black/70 px-3 py-1 font-pixel text-[10px] text-[#f2c14e] sm:text-xs">A CAMINHO: {t.onde.toUpperCase()}</span>
          </div>
        </Palco>
      </button>
    );

  if (fase === 'feito')
    return (
      <Palco lugar="ludus-forja">
        <Falas
          falas={[
            { quem: 'brutus', texto: 'Hunf. Passou. O ferreiro já está batendo o bronze.' },
            { quem: 'narrador', texto: `${nome}: aprendido!` },
          ]}
          onFim={() => onFim(true)}
        />
      </Palco>
    );

  const def = t.def;
  return (
    <ArenaAcao
      key={id}
      inicial={() => montarTreino(save, id)}
      lugar={def.lugar}
      objetivo={def.meta}
      vestidas={save.vestidas}
      onSair={() => onFim(false)}
      onFim={() => {
        // só agora cobra (se ainda der: as peças podem ter mudado enquanto treinava)
        if (podeComprar(save, id).pode) {
          desbloquear();
          tocar('martelo');
          window.setTimeout(() => tocar('fanfarra'), 350);
          onGravar(comprarNo(save, id));
        }
        setFase('feito');
      }}
    />
  );
}
