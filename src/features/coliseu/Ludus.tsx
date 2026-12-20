import { useEffect, useMemo, useState } from 'react';
import Icone from '@/ui/pixel/Icones';
import type { EventoLuta, Tecnica } from '@/game/historia/luta';
import type { ConversaLudus, Falante, Lugar } from '@/game/historia/roteiro';
import {
  aprender,
  atributosDoSave,
  ganharEquipamento,
  treinar,
  treinoFeito,
  type Equipamento,
  type SaveHistoria,
  type Treino,
} from '@/game/historia/saves';
import { desbloquear } from '@/ui/som';
import { tocar } from '@/ui/somHistoria';
import { MundoAberto } from './MundoAberto';
import { mundoDoLudus } from '@/game/historia/mundos';
import { nivelDe, rarasLivres } from '@/game/historia/arvore';
import type { Quem } from '@/game/acao/golpes';
import { ArvoreForja } from './ArvoreForja';
import { contadoresDoLudus } from '@/game/historia/aosPoucos';
import VerMais from '@/ui/pixel/VerMais';

/** O gladiador da forja: o herói da cena (o povo e os outros caem no Cassius). */
const quemDe = (f: Falante): Quem => (f === 'octavius' || f === 'helios' ? f : 'cassius');
import type { Mundo } from '@/game/historia/mundo';
import { LutaHistoria } from './Luta';

/**
 * O Ludus, a base (docs/HISTORIA.md, seção 6): conversar com quem está no pátio,
 * treinar com o Brutus (golpes novos e atributos), forjar equipamento com as peças
 * das máquinas e, quando quiser, SEGUIR com o capítulo. Cada treino de atributo vale
 * uma vez por capítulo; os golpes ficam aprendidos para sempre no save.
 */
interface DefTreino {
  id: Treino | Tecnica;
  nome: string;
  icone: string;
  efeito: string;
  evento: EventoLuta['tipo'];
  quantos: number;
  rotulo: string;
  explica: string;
}

const TREINOS_GOLPE: Record<Tecnica, DefTreino> = {
  'contra-ataque': {
    id: 'contra-ataque',
    nome: 'CONTRA-ATAQUE',
    icone: 'raio',
    efeito: 'Golpe logo depois de bloquear: dano dobrado e ele fica tonto',
    evento: 'riposta',
    quantos: 3,
    rotulo: 'CONTRA-ATAQUES',
    explica: 'Segura o ESCUDO quando a espada vier e, assim que bloquear, DEVOLVER na hora! Três vezes.',
  },
  'quebra-guarda': {
    id: 'quebra-guarda',
    nome: 'QUEBRA-GUARDA',
    icone: 'explosao',
    efeito: 'Três golpes seguidos na guarda quebram a defesa dele',
    evento: 'quebra',
    quantos: 2,
    rotulo: 'GUARDAS QUEBRADAS',
    explica: 'Enquanto eu estiver na guarda (sem sinal, sem ABERTO): GOLPE, GOLPE, GOLPE, rápido! Duas vezes.',
  },
  'espelho-de-sol': {
    id: 'espelho-de-sol',
    nome: 'ESPELHO DE SOL',
    icone: 'sol',
    efeito: 'Escudo levantado bem na hora do golpe reflete o ataque de volta (até o fogo)',
    evento: 'reflexo',
    quantos: 3,
    rotulo: 'REFLEXOS',
    explica: 'Vidente, você vê as coisas antes de acontecer, né? Então levanta o ESPELHO BEM na hora em que a minha espada chegar. Nem antes, nem depois. Três vezes.',
  },
  'esquiva-dupla': {
    id: 'esquiva-dupla',
    nome: 'ROLAMENTO DUPLO',
    icone: 'rolar',
    efeito: 'O ROLAR recarrega na metade do tempo: dá para rolar duas vezes seguidas',
    evento: 'riposta',
    quantos: 3,
    rotulo: 'ROLA E GOLPE',
    explica: 'Tagarela, você é rápido de boca. Agora seja rápido de perna: ROLA do meu golpe e, na hora, GOLPE pelas costas! Três vezes.',
  },
};

const TREINOS_ATRIBUTO: DefTreino[] = [
  { id: 'forca', nome: 'FORÇA', icone: 'gladio', efeito: '+1 Força (mais dano)', evento: 'acerto', quantos: 10, rotulo: 'GOLPES', explica: 'Acerta dez golpes em mim. Bate no ABERTO, que entra mais!' },
  { id: 'defesa', nome: 'DEFESA', icone: 'escudo', efeito: '+1 Defesa (apanha menos)', evento: 'bloqueio', quantos: 5, rotulo: 'BLOQUEIOS', explica: 'Bloqueia cinco golpes meus. Cuidado com as fintas!' },
  { id: 'vida', nome: 'RESISTÊNCIA', icone: 'coracao', efeito: '+10 Vida', evento: 'esquiva', quantos: 5, rotulo: 'ESQUIVAS', explica: 'Esquiva cinco golpes meus. Pernas leves!' },
  { id: 'carisma', nome: 'CARISMA', icone: 'estrela', efeito: '+1 Carisma (Ânimo e plateia enchem mais rápido)', evento: 'especial', quantos: 1, rotulo: 'ESPECIAIS', explica: 'Enche o Ânimo com boas jogadas e solta o SEU especial em mim: a Muralha do Lata de Biblioteca, a Rede do Tagarela ou o Eclipse do Vidente.' },
];

/** Os treinos de atributo falam da defesa de cada gladiador (o Cassius não esquiva, o Octavius não bloqueia). */
function treinoDoHeroi(t: DefTreino, heroi: Falante): DefTreino {
  if (heroi === 'cassius' && t.id === 'vida') return { ...t, rotulo: 'BLOQUEIOS', explica: 'Segura cinco golpes meus no escudo. Braço firme!' };
  if (heroi === 'octavius' && t.id === 'defesa') return { ...t, rotulo: 'ROLAMENTOS', explica: 'Rola de cinco golpes meus. Cuidado com as fintas!' };
  if (heroi === 'octavius' && t.id === 'vida') return { ...t, rotulo: 'ROLAMENTOS', explica: 'Rola de cinco golpes meus. Pernas leves!' };
  if (heroi === 'helios' && t.id === 'vida') return { ...t, rotulo: 'PASSOS DE SOMBRA', explica: 'Some de cinco golpes meus com o passo de sombra.' };
  if (heroi === 'helios' && t.id === 'defesa') return { ...t, rotulo: 'NO ESPELHO', explica: 'Segura cinco golpes meus no espelho. Cuidado com as fintas!' };
  return t;
}

const NOME_HEROI: Partial<Record<Falante, string>> = { cassius: 'Lata', octavius: 'Tagarela', helios: 'Vidente' };

export function Ludus({
  save,
  heroi,
  lugar,
  objetivo,
  conversas,
  obrigatorio,
  presente,
  onGravar,
  onFim,
  mundo,
  onCoisaExtra,
  onSairRua,
}: {
  save: SaveHistoria;
  heroi: Falante;
  lugar: Lugar;
  objetivo: string;
  conversas: ConversaLudus[];
  obrigatorio?: Tecnica;
  presente?: Equipamento;
  onGravar: (s: SaveHistoria) => void;
  onFim: () => void;
  /** A casa nova (o Ludus melhor): o mapa maior, com troféus, cantos e visitas. */
  mundo?: Mundo;
  /** O que mais dá para examinar na casa (o poste, o quadro, o portão da revanche). */
  onCoisaExtra?: (id: string) => boolean;
  /** Saiu pela porta da rua. */
  onSairRua?: () => void;
}) {
  const [treinando, setTreinando] = useState<DefTreino | null>(null);
  const [painel, setPainel] = useState<'treinos' | 'ferreiro' | null>(null);
  const [ganhou, setGanhou] = useState<Equipamento | null>(null);
  // O pátio visto de cima (22/11/2026): anda livre, fala com quem está lá, examina o boneco
  // (abre os treinos) e a forja (abre o ferreiro).
  const faltaGolpe = !!obrigatorio && !(save.tecnicas ?? []).includes(obrigatorio);
  // SEM BOTÕES EMBAIXO (29/11/2026): no Ludus da história, seguir é uma placa dentro do mapa; se falta aprender
  // um golpe, o boneco é obrigatório (a placa só aparece depois de passar nele).
  const patio = useMemo(() => {
    if (mundo) return mundo;
    const m = mundoDoLudus(conversas, lugar, objetivo);
    return { ...m, saida: { rotulo: 'SEGUIR A HISTÓRIA' }, coisas: m.coisas.map((c) => (c.id === 'boneco' && faltaGolpe ? { ...c, obrigatorio: true } : c)) };
  }, [mundo, conversas, lugar, objetivo, faltaGolpe]);
  const abrirPainel = (p: 'treinos' | 'ferreiro') => {
    desbloquear();
    tocar('selecionar');
    setPainel(p);
  };

  // O presente (o elmo do Brutus): entra no save assim que chega no Ludus.
  useEffect(() => {
    if (presente && !(save.equipamento ?? []).includes(presente)) {
      onGravar(ganharEquipamento(save, presente));
      setGanhou(presente);
      tocar('fanfarra');
    }
  }, []);

  const at = atributosDoSave(save);
  const mostra = contadoresDoLudus(save, quemDe(heroi));
  const falta = obrigatorio && !(save.tecnicas ?? []).includes(obrigatorio);
  const golpes: DefTreino[] = (Object.keys(TREINOS_GOLPE) as Tecnica[])
    .filter((t) => t === obrigatorio || (save.tecnicas ?? []).includes(t))
    .map((t) => TREINOS_GOLPE[t]);

  if (treinando) {
    const tecnica = treinando.id in TREINOS_GOLPE ? (treinando.id as Tecnica) : undefined;
    // No treino de golpe, o golpe já vale (é assim que se aprende).
    const atributos = tecnica ? { ...at, tecnicas: [...(at.tecnicas ?? []), tecnica] } : at;
    return (
      <LutaHistoria
        lugar="ludus-patio"
        inimigo="boneco-de-treino"
        heroi={heroi}
        atributos={atributos}
        treino={{ evento: treinando.evento, quantos: treinando.quantos, rotulo: treinando.rotulo }}
        antes={[{ quem: 'brutus', texto: treinando.explica }]}
        depois={[{ quem: 'brutus', texto: tecnica ? `Isso! Esse é o ${treinando.nome}. Agora é seu, ${NOME_HEROI[heroi] ?? 'garoto'}.` : `Hunf. ${treinando.efeito}. Amanhã tem mais.` }]}
        onFim={() => {
          onGravar(tecnica ? aprender(save, tecnica) : treinar(save, treinando.id as Treino));
          setTreinando(null);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {/* O presente (o elmo do Brutus) aparece por cima de tudo até tocar */}
      {ganhou && (
        <button type="button" onClick={() => setGanhou(null)} className="aviso-sobre-jogo border-2 border-[#f2c14e] bg-black/90 p-3 text-center">
          <span className="block font-pixel text-[10px] text-[#f2c14e] sm:text-sm">VOCÊ GANHOU: {ganhou === 'elmo-brutus' ? 'O ELMO DAS 99 VITÓRIAS' : ganhou.toUpperCase()}</span>
          <span className="mt-1 block text-xs text-white/80">+20 Vida · +1 Defesa · toque para fechar</span>
        </button>
      )}
      <MundoAberto
        key={patio.mapa.join('')}
        mundo={patio}
        heroi={heroi}
        pecaHeroi={save.vestidas?.[quemDe(heroi)]}
        onFim={onSairRua ?? onFim}
        onCoisa={(id) => {
          if (id === 'boneco') abrirPainel('treinos');
          else if (id === 'forja') abrirPainel('ferreiro');
          else return onCoisaExtra?.(id) ?? false;
          return true;
        }}
      />
      {/* o que tem no Ludus e o que você já juntou (dentro da tela, sem botões embaixo) */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-pixel text-[8px] text-white/70 sm:text-[9px]">
        {/* UM DE CADA VEZ (20/12/2026): cada contador só aparece depois que você tem a coisa. */}
        {mostra.pecas && <span className="text-[#f2c14e]">PEÇAS {save.pecas ?? 0}</span>}
        {mostra.raras && <span className="text-[#c8a0ff]">RARAS {rarasLivres(save)}</span>}
        {mostra.nivel && <span>NV {nivelDe(save, quemDe(heroi))}</span>}
        <span className="flex items-center gap-1 text-white/45">
          <span className="block w-3" aria-hidden>
            <Icone nome="boneco" className="w-full" />
          </span>
          TREINOS
          <span className="ml-1.5 block w-3" aria-hidden>
            <Icone nome="fogo" className="w-full" />
          </span>
          FORJA
        </span>
      </div>

      {/* os treinos com o Brutus: abre quando você examina o boneco */}
      {painel === 'treinos' && (
        <div className="fixed inset-0 z-[85] overflow-y-auto bg-[#0b0810]/95 p-3" role="dialog" aria-modal="true" aria-label="Treinar com o Brutus">
          <div className="mx-auto flex max-w-2xl flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="block h-9 w-9" aria-hidden>
                  <Icone nome="boneco" className="w-full" />
                </span>
                <div>
                  <p className="font-pixel text-sm text-[#f2c14e] sm:text-base">O BONECO DO BRUTUS</p>
                  <VerMais icone="relogio" className="text-[11px] text-white/60" curto="Um treino de cada por ato.">
                    Golpes novos e treinos do dia. Cada treino vale uma vez por ato.{mundo ? ' No pátio também tem: o POSTE (revezamento), o QUADRO (desafio) e o PORTÃO (revanche).' : ''}
                  </VerMais>
                </div>
              </div>
              <button type="button" onClick={() => setPainel(null)} className="pixel-box px-3 py-1.5 font-pixel text-[10px] text-[#f4e2b4]">
                VOLTAR
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-pixel text-[9px] text-white/75">
              <span>VIDA {at.vida}</span>
              <span>FORÇA {at.forca}</span>
              <span>DEFESA {at.defesa}</span>
              <span>CARISMA {at.carisma}</span>
            </div>
            {falta && <p className="text-center text-xs text-[#f2c14e]">Antes de seguir, aprenda o {TREINOS_GOLPE[obrigatorio!].nome}.</p>}
            <ul className="grid gap-2 sm:grid-cols-2">
              {[...golpes, ...TREINOS_ATRIBUTO.map((x) => treinoDoHeroi(x, heroi))].map((t) => {
                const feito = treinoFeito(save, t.id);
                const ehGolpe = t.id in TREINOS_GOLPE;
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      disabled={feito}
                      onClick={() => {
                        desbloquear();
                        tocar('start');
                        setPainel(null);
                        setTreinando(t);
                      }}
                      className="pixel-box pixel-hover flex w-full items-center gap-2 p-2 text-left disabled:opacity-50"
                      style={ehGolpe && !feito ? { boxShadow: '0 0 0 2px #f2c14e' } : undefined}
                    >
                      <span className="text-2xl" aria-hidden>
                        <Icone nome={t.icone} className="inline-block w-[1.4em]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-pixel text-[9px] text-[#f2c14e]">
                          {ehGolpe ? 'GOLPE NOVO: ' : ''}
                          {t.nome}
                          {ehGolpe && t.id === obrigatorio && !feito && ' (OBRIGATÓRIO)'}
                        </span>
                        <span className="block text-xs text-white/60">{t.efeito}</span>
                      </span>
                      <span className="font-pixel text-[8px]">{feito ? (ehGolpe ? 'APRENDIDO' : 'HOJE JÁ FOI') : 'TREINAR'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* a forja: a árvore de cada gladiador */}
      {painel === 'ferreiro' && <ArvoreForja save={save} quemInicial={quemDe(heroi)} onGravar={onGravar} onFechar={() => setPainel(null)} />}
    </div>
  );
}
