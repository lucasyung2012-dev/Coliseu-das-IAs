import { useMemo, useRef, useState } from 'react';
import { ganharRara, poderesDe } from '@/game/historia/arvore';
import { CHEFES } from '@/game/historia/chefoesDefs';
import { chefoesVencidos } from '@/game/historia/historiaUnica';
import { INIMIGOS } from '@/game/historia/inimigos';
import { ESTILO_DO_HEROI, type AtributosLuta } from '@/game/historia/luta';
import { CORES_NOTA, NOMES_NOTA } from '@/game/historia/notas';
import type { ConversaLudus, Falante } from '@/game/historia/roteiro';
import { atributosDoSave, cobrarDesafio, ganharMedalha, guardarNota, pecasDaRevanche, type SaveHistoria } from '@/game/historia/saves';
import { desafioDoAto, MEDALHAS, medalhaDoTempo, mundoDaCasa } from '@/game/historia/ludusCasa';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { ChefaoEmEtapas } from './ChefaoEmEtapas';
import { LutaHistoria } from './Luta';
import { Ludus } from './Ludus';
import { LutaAcaoHistoria } from '../acao/LutaAcaoHistoria';
import { lutaAcaoLigada } from '../acao/modoLuta';

/**
 * O LUDUS COMO CASA (24/11/2026, combinado com o Lucas): depois do Encontro, o Ludus é a casa
 * dos três. Dá para entrar quando quiser (pelo mapa de Roma): o PÁTIO (andar, conversar, o
 * boneco de treino e a forja) e a ARENA DE REVANCHE (lutar de novo com os chefões já vencidos,
 * só pela nota da plateia; a história não muda). Falas em rascunho (o Lucas reescreve).
 */
const CONVERSAS_DA_CASA: ConversaLudus[] = [
  {
    quem: 'brutus',
    rotulo: 'Brutus',
    falas: [
      { quem: 'brutus', texto: 'Treino de manhã, forja de tarde, revanche quando quiserem. Mingau, sempre.' },
      { quem: 'brutus', texto: 'A plateia lembra de cada luta. Quer uma nota melhor? Vai lá na arena de revanche e luta de novo.' },
    ],
  },
  { quem: 'cassius', rotulo: 'Cassius', falas: [{ quem: 'cassius', texto: 'Aqui dentro, pela primeira vez, ninguém manda a gente calar a boca. Só o Brutus, na hora do mingau.' }] },
  { quem: 'octavius', rotulo: 'Octavius', falas: [{ quem: 'octavius', texto: 'Descobri que a Bússola dorme em cima do boneco de treino. O boneco não reclamou.' }] },
  { quem: 'helios', rotulo: 'Helios', falas: [{ quem: 'helios', texto: 'De noite, dá para ver as três estrelas daqui do pátio. Eu conto todo dia. Ainda são três.' }] },
];

/** Os três com o jeito de lutar de cada um (a revanche é sempre depois do Encontro: dá para trocar). */
function equipeDoSave(save: SaveHistoria): Record<'cassius' | 'octavius' | 'helios', AtributosLuta> {
  const base = atributosDoSave(save);
  return { cassius: { ...base, estilo: ESTILO_DO_HEROI.cassius }, octavius: { ...base, estilo: ESTILO_DO_HEROI.octavius }, helios: { ...base, estilo: ESTILO_DO_HEROI.helios } };
}

export function CasaLudus({ save, heroi, onGravar, onSair, lutarDireto, onFimDireto }: {
  save: SaveHistoria;
  heroi: Falante;
  onGravar: (s: SaveHistoria) => void;
  onSair: () => void;
  /** Veio do mosaico da Sala das Batalhas (Roma nova): começa já na luta e, no fim, volta para lá. */
  lutarDireto?: string;
  onFimDireto?: () => void;
}) {
  const [aba, setAba] = useState<'patio' | 'revanche'>('patio');
  const [lutando, setLutandoEstado] = useState<string | null>(lutarDireto ?? null);
  const setLutando = (v: string | null) => {
    setLutandoEstado(v);
    if (v === null && lutarDireto) onFimDireto?.();
  };
  const [revezando, setRevezando] = useState(false);
  const segundosRef = useRef(0);
  // O aviso por cima da casa (o desafio do quadro, a medalha nova).
  const [aviso, setAviso] = useState<{ titulo: string; texto: string } | null>(null);
  const vencidos = chefoesVencidos(save.capitulo, save.cena);
  const equipe = equipeDoSave(save);
  // A casa muda quando muda o ato, os troféus, as notas ou a medalha.
  const chave = `${save.capitulo}|${vencidos.join(',')}|${JSON.stringify(save.notas ?? {})}|${save.ludus?.medalha ?? 0}`;
  const casa = useMemo(() => {
    const m = mundoDaCasa({ ato: save.capitulo, vencidos, save });
    // os outros dois gladiadores ficam cada um no seu canto, com a conversa de sempre
    const cantos: Record<string, [number, number]> = { cassius: [3, 3], octavius: [7, 3], helios: [14, 3] };
    const deles = CONVERSAS_DA_CASA.filter((c) => c.quem !== heroi && cantos[c.quem]).map((c) => ({ id: `canto-de-${c.quem}`, quem: c.quem, rota: [cantos[c.quem]!], falas: c.falas }));
    return { ...m, pessoas: [...m.pessoas, ...deles] };
  }, [chave, heroi]);

  const examinar = (id: string): boolean => {
    if (id === 'revanche') {
      desbloquear();
      tocar('portao');
      setAba('revanche');
      return true;
    }
    if (id === 'revezamento') {
      desbloquear();
      tocar('trombeta');
      setRevezando(true);
      return true;
    }
    if (id === 'quadro') {
      desbloquear();
      const d = desafioDoAto(save.capitulo);
      if (!d) return false;
      const cobrado = (save.ludus?.desafios ?? []).includes(d.id);
      if (!cobrado && d.feito(save, vencidos)) {
        tocar('fanfarra');
        onGravar(cobrarDesafio(save, d.id, d.pecas));
        setAviso({ titulo: `DESAFIO CUMPRIDO: +${d.pecas} PEÇAS`, texto: `"${d.texto}" O Brutus risca o papel do quadro e resmunga: "Hunf. Amanhã tem outro."` });
      } else {
        tocar('pagina');
        setAviso({ titulo: cobrado ? 'DESAFIO DESTE ATO: FEITO' : `DESAFIO DO BRUTUS (+${d.pecas} PEÇAS)`, texto: cobrado ? `"${d.texto}" Riscado. O próximo aparece no ato seguinte.` : `"${d.texto}"` });
      }
      return true;
    }
    return false;
  };

  // O POSTE DO REVEZAMENTO: três golpes de revezamento; a medalha sai pelo tempo.
  if (revezando) {
    return (
      <LutaHistoria
        key="revezamento"
        lugar="ludus-patio"
        inimigo="boneco-de-treino"
        heroi={heroi}
        atributos={equipe[heroi as 'cassius'] ?? atributosDoSave(save)}
        equipe={equipe}
        treino={{ evento: 'revezamento', quantos: 3, rotulo: 'REVEZAMENTOS' }}
        antes={[
          { quem: 'brutus', texto: 'O poste do revezamento. Defendam BEM o meu golpe e, logo depois, TROQUEM. Quem entra chega batendo.' },
          { quem: 'brutus', texto: 'Três revezamentos. Rápido é ouro, devagar é bronze. Lerdo é mingau dobrado.' },
        ]}
        depois={[{ quem: 'brutus', texto: 'Hunf. Vamos ver que medalha isso vale.' }]}
        onTreinoFeito={(s) => {
          segundosRef.current = s;
        }}
        onFim={() => {
          const segundos = segundosRef.current;
          const m = medalhaDoTempo(segundos || 999);
          const melhor = m > (save.ludus?.medalha ?? 0);
          onGravar(ganharMedalha(save, m));
          tocar(m === 3 ? 'fanfarra' : 'palmas');
          setAviso({ titulo: `MEDALHA DE ${MEDALHAS[m - 1]}${melhor ? '!' : ''}`, texto: `${Math.round(segundos)} segundos. ${m === 3 ? 'O Brutus fica olhando a medalha de ouro um tempão antes de entregar. "Eu nunca tinha dado uma dessas."' : m === 2 ? 'Prata. Ouro é até 45 segundos.' : 'Bronze. Prata é até 80 segundos; ouro, até 45.'}${melhor ? '' : ' (A sua melhor medalha continua a mesma.)'}` });
          setRevezando(false);
        }}
      />
    );
  }

  // Com a luta de ação, a revanche vai direto para a arena de ação.
  if (lutando && CHEFES[lutando] && lutaAcaoLigada())
    return (
      <LutaAcaoHistoria
        arvore={poderesDe(save)}
        rarasJa={save.raras ?? []}
        vestidas={save.vestidas}
        key={`revanche-${lutando}`}
        lugar={CHEFES[lutando]!.arena.lugar}
        inimigo={lutando}
        heroi={heroi}
        equipe={['cassius', 'octavius', 'helios']}
        atributos={equipe[heroi as 'cassius'] ?? atributosDoSave(save)}
        antes={[{ quem: 'brutus', texto: 'REVANCHE! A plateia quer ver de novo. Aqui só vale a nota.', jeito: 'grito' }]}
        depois={[{ quem: 'brutus', texto: 'Hunf. Vamos ver o que a plateia achou desta vez.' }]}
        onVitoria={(pecas, nota) => onGravar(pecasDaRevanche(ganharRara(guardarNota(save, lutando, nota), lutando, true, nota ?? 0), lutando, pecas ?? 0))}
        onFim={() => setLutando(null)}
      />
    );
  if (lutando && CHEFES[lutando]) {
    const def = CHEFES[lutando]!;
    return (
      <ChefaoEmEtapas
        key={`revanche-${lutando}`}
        def={def}
        heroi={heroi}
        antes={[{ quem: 'brutus', texto: 'REVANCHE! A plateia quer ver de novo. Aqui só vale a nota.', jeito: 'grito' }]}
        duelo={(quedas) =>
          lutaAcaoLigada() ? (
            <LutaAcaoHistoria
              arvore={poderesDe(save)}
              rarasJa={save.raras ?? []}
              vestidas={save.vestidas}
              lugar={def.arena.lugar}
              inimigo={lutando}
              heroi={heroi}
              equipe={['cassius', 'octavius', 'helios']}
              atributos={equipe[heroi as 'cassius'] ?? atributosDoSave(save)}
              antes={[{ quem: heroi, texto: 'Mais uma vez. Agora pela plateia.' }]}
              depois={[{ quem: 'brutus', texto: 'Hunf. Vamos ver o que a plateia achou desta vez.' }]}
              vidaInicial={def.vidaNoDuelo}
              quedasAntes={quedas}
              onVitoria={(pecas, nota) => onGravar(pecasDaRevanche(ganharRara(guardarNota(save, lutando, nota), lutando, true, nota ?? 0), lutando, pecas ?? 0))}
              onFim={() => setLutando(null)}
            />
          ) : (
          <LutaHistoria
            lugar={def.arena.lugar}
            inimigo={lutando}
            heroi={heroi}
            antes={[{ quem: heroi, texto: 'Mais uma vez. Agora pela plateia.' }]}
            depois={[{ quem: 'brutus', texto: 'Hunf. Vamos ver o que a plateia achou desta vez.' }]}
            atributos={equipe[heroi as 'cassius'] ?? atributosDoSave(save)}
            equipe={equipe}
            vidaInicial={def.vidaNoDuelo}
            semEntrada
            quedasAntes={quedas}
            onVitoria={(pecas, nota) => onGravar(pecasDaRevanche(ganharRara(guardarNota(save, lutando, nota), lutando, true, nota ?? 0), lutando, pecas ?? 0))}
            onFim={() => setLutando(null)}
          />
          )
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* O LUDUS SEM BOTÕES (29/11/2026): tudo é coisa do pátio; o portão de grade abre a arena de revanche por cima */}
      <>
          {aviso && (
            <button type="button" onClick={() => setAviso(null)} className="border-2 border-[#f2c14e] bg-black/90 p-3 text-center">
              <span className="block font-pixel text-[10px] text-[#f2c14e] sm:text-sm">{aviso.titulo}</span>
              <span className="mt-1 block text-xs text-white/85">{aviso.texto}</span>
              <span className="mt-1 block text-[10px] text-white/50">toque para fechar</span>
            </button>
          )}
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-pixel text-[8px] sm:text-[9px]">
            <span className="text-[#f2c14e]">TROFÉUS {vencidos.filter((v) => casa.coisas.some((c) => c.id === `trofeu-${v}`)).length}</span>
            <span style={{ color: ['#8a8276', '#c8864a', '#c8d0d8', '#f2c14e'][save.ludus?.medalha ?? 0] }}>MEDALHA: {save.ludus?.medalha ? MEDALHAS[save.ludus.medalha - 1] : 'NENHUMA'}</span>
            <span>DESAFIOS {(save.ludus?.desafios ?? []).length}</span>
          </p>
          <Ludus
            save={save}
            heroi={heroi}
            lugar="ludus-patio"
            objetivo={casa.objetivo}
            conversas={CONVERSAS_DA_CASA.filter((c) => c.quem !== heroi)}
            mundo={casa}
            onCoisaExtra={examinar}
            onSairRua={onSair}
            onGravar={onGravar}
            onFim={onSair}
          />
      </>
      {aba === 'revanche' && (
        <div className="fixed inset-0 z-[85] overflow-y-auto bg-[#0b0810]/95 p-3" role="dialog" aria-modal="true" aria-label="A arena de revanche">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-pixel text-sm text-[#f2c14e] sm:text-base">A ARENA DE REVANCHE</p>
              <p className="text-[11px] text-white/60">Lute de novo com um chefão já vencido. Nota OVAÇÃO ou melhor dá uma PEÇA RARA a mais (uma vez por chefão).</p>
            </div>
            <button type="button" onClick={() => setAba('patio')} className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f4e2b4]">
              VOLTAR
            </button>
          </div>
          {vencidos.length === 0 ? (
            <p className="pixel-box p-3 text-center text-sm text-muted">Nenhum chefão vencido ainda.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2" aria-label="Chefões vencidos">
              {vencidos.map((id) => {
                const nota = save.notas?.[id];
                return (
                  <li key={id} className="pixel-box flex items-center justify-between gap-2 p-2">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-pixel text-[9px] text-[#f4e2b4] sm:text-[10px]">{(INIMIGOS[id]?.nome ?? id).toUpperCase()}</span>
                      <span className="font-pixel text-[8px] sm:text-[9px]" style={{ color: nota ? CORES_NOTA[nota - 1] : '#8a8276' }}>
                        {nota ? `MELHOR NOTA: ${NOMES_NOTA[nota - 1]}` : 'SEM NOTA AINDA'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        desbloquear();
                        tocar('trombeta');
                        setLutando(id);
                      }}
                      className="pixel-box shrink-0 px-3 py-1.5 font-pixel text-[9px] text-[#f2c14e]"
                    >
                      LUTAR
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        </div>
      )}
    </div>
  );
}
