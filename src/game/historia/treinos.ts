import { ANIMO_MAX, inimigoDaHistoria, novaLutaHistoria, type Adereco, type EstadoAcao } from '../acao/motor';
import type { Quem } from '../acao/golpes';
import { ADERECOS, type DefAdereco } from '../acao/temas';
import { INIMIGOS } from './inimigos';
import { noDe, poderesDe, TREINO_DO_NIVEL } from './arvore';
import { atributosDoSave } from './saves';
import type { Lugar } from './roteiro';
import type { SaveHistoria } from './saves';

/**
 * OS 36 TREINOS DA FORJA (plano docs/PLANO-LUDUS-FORJA.md, seção 3; 06/12/2026). No EVOLUIR, o Brutus diz "Mostra
 * que sabe usar isso" e os dois vão até o lugar do treino. O treino é a luta de ação de verdade, com o nível novo
 * já ligado, e uma META. Passou: cobra as peças e o nível acende. Saiu ou não deu: não gasta nada.
 *
 * As metas contam os eventos da luta (motor.ts). "meta:x" são os acertos: pelo jeito do golpe (golpe, forte, ar,
 * correndo, devolver, giro, especial, cenario) ou pelo nome (INVESTIDA, CONTRA-GOLPE, DESABOU, EXPLOSÃO, barril,
 * raio, pagina, LANÇA LONGA). Os bonecos que caem levantam de novo (a luta só acaba quando a meta for feita),
 * menos nas provas de vencer.
 */
export interface MetaTreino {
  eventos: string[];
  quantos: number;
  rotulo: string;
  janela?: number;
  distintos?: boolean;
  zeraCom?: string[];
  chegarX?: number;
  corda?: number;
  tempo?: number;
  vencer?: boolean;
}
export interface DefTreino {
  lugar: Lugar;
  escuro?: boolean;
  /** Os bonecos (ids de INIMIGOS) e onde ficam (a arena tem 20 de largura). */
  inimigos: [string, number][];
  heroiX?: number;
  /** As coisas do cenário (nome de ADERECOS, ou um poste) e onde ficam. */
  aderecos?: [DefAdereco, number][];
  /** Começa com o ânimo cheio (os golpes finais precisam do especial). */
  animoCheio?: boolean;
  meta: MetaTreino;
  /** O que o Brutus fala antes (rascunho: o Lucas reescreve). */
  fala: string;
}

const PATIO: Lugar = 'ludus-patio';
const ESCURO: Lugar = 'ludus-patio-noite';
const acha = (nome: string): DefAdereco => Object.values(ADERECOS).flat().find((a) => a.nome === nome)!;
const POSTE: DefAdereco = { nome: 'POSTE', efeito: 'mastro', desenho: 'mastro' };
const TOCHA = acha('TOCHA');
const BARRIL = acha('BARRIL');
const ARMAS = acha('SUPORTE DE ARMAS');
const BALDE = acha('BALDE DO BRUTUS');
const GOLPES_DIFERENTES = ['meta:golpe', 'meta:forte', 'meta:ar', 'meta:correndo', 'meta:devolver', 'meta:giro', 'meta:especial'];

export const TREINOS: Record<string, DefTreino> = {
  // ---------- Cassius ----------
  'cassius.escudo.1': { lugar: PATIO, inimigos: [['boneco-arqueiro', 15], ['boneco-arqueiro', 17.5]], meta: { eventos: ['perfeito'], quantos: 6, rotulo: 'DEFESAS PERFEITAS' }, fala: 'Lá de cima eu jogo pedra. Escudo na hora certa, seis vezes.' },
  'cassius.escudo.2': { lugar: PATIO, inimigos: [['boneco-arqueiro', 14], ['boneco-arqueiro', 16], ['boneco-arqueiro', 18]], meta: { eventos: ['reflexo:DEVOLVEU!'], quantos: 5, rotulo: 'TIROS DEVOLVIDOS' }, fala: 'Esses arqueiros de palha atiram. Devolve cinco tiros na cara deles.' },
  'cassius.escudo.3': { lugar: PATIO, inimigos: [['boneco-de-treino', 12]], meta: { eventos: ['meta:CONTRA-GOLPE'], quantos: 5, rotulo: 'CONTRA-GOLPES' }, fala: 'Eu ataco. Você defende perfeito e responde na hora. Cinco vezes.' },
  'cassius.livros.1': { lugar: PATIO, inimigos: [['aprendiz-ludus', 12]], meta: { eventos: GOLPES_DIFERENTES, quantos: 4, distintos: true, rotulo: 'GOLPES DIFERENTES' }, fala: 'Esse aprendiz decora o que você faz. Acerta ele com quatro golpes diferentes.' },
  'cassius.livros.2': { lugar: PATIO, inimigos: [['boneco-arqueiro', 16.5], ['boneco-arqueiro', 18.5]], heroiX: 4, meta: { eventos: ['meta:pagina'], quantos: 4, corda: 9, rotulo: 'ALVOS COM PÁGINAS' }, fala: 'Tem uma vala no meio. Não passa da corda: segura o golpe e solta, a página voa até os alvos.' }, // RASCUNHO
  'cassius.livros.3': { lugar: PATIO, inimigos: [['guarda-de-treino', 12], ['guarda-de-treino', 15]], meta: { eventos: ['ponto'], quantos: 5, rotulo: 'PONTO FRACO' }, fala: 'Deixa tonto e acerta onde brilha. Cinco vezes.' },
  'cassius.gladio.1': { lugar: PATIO, inimigos: [['boneco-palha', 6.5], ['boneco-palha', 13.5]], heroiX: 10, meta: { eventos: ['meta:giro'], quantos: 4, rotulo: 'GIROS QUE ACERTARAM' }, fala: 'Cercado dos dois lados. A sequência inteira termina no giro: acerta o giro quatro vezes.' },
  'cassius.gladio.2': { lugar: PATIO, inimigos: [['boneco-blindado', 12], ['boneco-blindado', 15], ['boneco-blindado', 18]], meta: { eventos: ['quebrou:ESCUDO QUEBRADO!'], quantos: 3, rotulo: 'ESCUDOS QUEBRADOS' }, fala: 'Segura o golpe até a barra encher e quebra o escudo dos três.' }, // RASCUNHO
  'cassius.gladio.3': { lugar: PATIO, inimigos: [['boneco-palha', 9], ['boneco-palha', 10], ['boneco-palha', 11], ['boneco-palha', 12], ['boneco-palha', 13]], heroiX: 3, meta: { eventos: ['meta:INVESTIDA'], quantos: 5, janela: 1, rotulo: 'NUMA INVESTIDA SÓ' }, fala: 'A fila. Corre e passa por cima dos cinco numa investida só.' },
  'cassius.final.1': { lugar: PATIO, inimigos: [['boneco-arqueiro', 17.5], ['boneco-arqueiro', 18.5], ['boneco-arqueiro', 19.3]], heroiX: 1.2, animoCheio: true, meta: { eventos: [], quantos: 1, chegarX: 16, zeraCom: ['dano'], rotulo: 'ATRAVESSE SEM APANHAR' }, fala: 'Chuva de pedra no pátio. Atravessa até a marca sem levar nenhuma: a muralha anda com você.' },
  'cassius.final.2': { lugar: PATIO, inimigos: [['boneco-palha', 12.5], ['boneco-palha', 13.5], ['boneco-palha', 14.5], ['boneco-palha', 15.5]], animoCheio: true, meta: { eventos: ['meta:DESABOU'], quantos: 4, janela: 1, rotulo: 'DERRUBADOS PELOS LIVROS' }, fala: 'Levanta a muralha perto deles e deixa os livros caírem em cima dos quatro.' },
  'cassius.final.3': { lugar: PATIO, inimigos: [['brutus-prova', 13]], animoCheio: true, meta: { eventos: [], quantos: 1, vencer: true, rotulo: 'VENÇA O BRUTUS' }, fala: 'Agora sou eu. Sem espada de pau. Mostra a biblioteca inteira.' },

  // ---------- Octavius ----------
  'octavius.rede.1': { lugar: PATIO, inimigos: [['rato-engrenagem', 9], ['rato-engrenagem', 12], ['rato-engrenagem', 15], ['rato-engrenagem', 18]], meta: { eventos: ['preso'], quantos: 5, rotulo: 'RATOS PRESOS' }, fala: 'Os ratos de engrenagem fugiram do depósito. Prende cinco com a rede, de longe.' },
  'octavius.rede.2': { lugar: PATIO, inimigos: [['boneco-palha', 15], ['boneco-palha', 18]], heroiX: 4, meta: { eventos: ['puxou:PUXOU!'], quantos: 4, rotulo: 'PUXADOS PARA PERTO' }, fala: 'Lá longe tem boneco. Joga a rede e puxa para perto de você. Quatro vezes.' },
  'octavius.rede.3': { lugar: PATIO, inimigos: [['boneco-palha', 13], ['boneco-palha', 13.9], ['boneco-palha', 17]], heroiX: 4, meta: { eventos: ['meta:rede-dupla'], quantos: 3, rotulo: 'DOIS NUMA REDE' }, fala: 'Uma rede, dois bonecos. Três vezes.' },
  'octavius.planos.1': { lugar: PATIO, inimigos: [['boneco-palha', 17]], aderecos: [[BARRIL, 5], [ARMAS, 10], [BALDE, 14]], meta: { eventos: ['meta:adereco'], quantos: 6, tempo: 45, rotulo: 'COISAS DO CENÁRIO' }, fala: 'Antes da ampulheta acabar: usa seis coisas do cenário.' },
  'octavius.planos.2': { lugar: PATIO, inimigos: [['rato-engrenagem', 12], ['rato-engrenagem', 15], ['rato-engrenagem', 18]], meta: { eventos: ['laco:PRESO NO LAÇO!'], quantos: 3, rotulo: 'PEGOS NO LAÇO' }, fala: 'Eles correm. Rola, deixa o laço no chão e espera eles pisarem. Três.' },
  'octavius.planos.3': { lugar: PATIO, inimigos: [['boneco-palha', 11.5], ['boneco-palha', 13.5], ['boneco-palha', 15.5], ['boneco-palha', 17.5]], aderecos: [[BARRIL, 8.5]], heroiX: 4, meta: { eventos: ['meta:EXPLOSÃO'], quantos: 4, janela: 2.5, rotulo: 'NUMA REAÇÃO SÓ' }, fala: 'Um barril, quatro bonecos. Faz o barril pular de um para o outro.' },
  'octavius.tridente.1': { lugar: PATIO, inimigos: [['boneco-de-treino', 12]], meta: { eventos: ['contra:CONTRA!'], quantos: 5, rotulo: 'ROLOU NA HORA' }, fala: 'Rola por baixo do meu golpe bem na hora e contra-ataca. Cinco vezes.' },
  'octavius.tridente.2': { lugar: PATIO, inimigos: [['boneco-palha', 19]], aderecos: [[POSTE, 7], [POSTE, 12], [POSTE, 16.5]], heroiX: 2, meta: { eventos: ['gancho'], quantos: 3, rotulo: 'POSTES FISGADOS' }, fala: 'Finge que o chão é água. De poste em poste, puxado pelo arpão.' },
  'octavius.tridente.3': { lugar: PATIO, inimigos: [['guarda-de-treino', 12], ['guarda-de-treino', 15]], meta: { eventos: ['contra:FINALIZOU!'], quantos: 5, rotulo: 'FINALIZADOS' }, fala: 'Prende na rede e finaliza com o tridente. Cinco vezes.' },
  'octavius.final.1': { lugar: PATIO, inimigos: [['boneco-palha', 10], ['boneco-palha', 14], ['boneco-palha', 18]], animoCheio: true, meta: { eventos: ['meta:barril'], quantos: 3, rotulo: 'BARRIS NO ALVO' }, fala: 'Mira e solta o barril em cima deles. Três acertos.' },
  'octavius.final.2': { lugar: PATIO, inimigos: [['boneco-palha', 7.5], ['boneco-palha', 8.1], ['boneco-palha', 12.2], ['boneco-palha', 12.8], ['boneco-palha', 16.8], ['boneco-palha', 17.4]], animoCheio: true, meta: { eventos: ['meta:barril'], quantos: 6, janela: 2.5, rotulo: 'NUMA CHUVA SÓ' }, fala: 'Seis bonecos espalhados. Uma chuva de barris só.' },
  'octavius.final.3': { lugar: PATIO, inimigos: [['brutus-prova', 14], ['aprendiz-ludus', 11], ['aprendiz-ludus', 17]], animoCheio: true, meta: { eventos: [], quantos: 1, vencer: true, rotulo: 'VENÇA O BRUTUS E OS APRENDIZES' }, fala: 'Eu e dois aprendizes. Quero ver esse plano B.' },

  // ---------- Helios ----------
  'helios.luz.1': { lugar: ESCURO, escuro: true, inimigos: [['guarda-de-treino', 11], ['guarda-de-treino', 13.5], ['guarda-de-treino', 16]], meta: { eventos: ['cego:LAMPEJO'], quantos: 3, rotulo: 'GUARDAS CEGADOS' }, fala: 'Salão escuro. Defende perfeito com o espelho e cega três guardas.' },
  'helios.luz.2': { lugar: PATIO, inimigos: [['boneco-palha', 10], ['boneco-palha', 11.5], ['boneco-palha', 13], ['boneco-palha', 14.5], ['boneco-palha', 16]], heroiX: 4, meta: { eventos: ['meta:raio'], quantos: 5, janela: 0.8, rotulo: 'NUM FEIXE SÓ' }, fala: 'Cinco em fila. Um feixe só atravessa todos.' },
  'helios.luz.3': { lugar: ESCURO, escuro: true, inimigos: [], aderecos: [[TOCHA, 3], [TOCHA, 8], [TOCHA, 13], [TOCHA, 18]], heroiX: 10, meta: { eventos: ['meta:tocha-0', 'meta:tocha-1', 'meta:tocha-2', 'meta:tocha-3'], quantos: 4, distintos: true, tempo: 30, rotulo: 'TOCHAS ACESAS' }, fala: 'Acende as quatro tochas do salão antes da vela acabar.' },
  'helios.lanca.1': { lugar: PATIO, inimigos: [['boneco-palha', 13], ['boneco-palha', 16], ['boneco-palha', 19]], heroiX: 4, meta: { eventos: ['meta:LANÇA LONGA'], quantos: 5, corda: 9, rotulo: 'ACERTOS DE LONGE' }, fala: 'Não passa da corda. A lança chega lá.' },
  'helios.lanca.2': { lugar: PATIO, inimigos: [['boneco-palha', 7], ['boneco-palha', 9], ['boneco-palha', 11], ['boneco-palha', 13]], heroiX: 4, meta: { eventos: ['quicou:QUICOU!'], quantos: 4, rotulo: 'QUICADAS' }, fala: 'O chão é de espeto. Cai com a lança em cima deles e quica de um para o outro.' },
  'helios.lanca.3': { lugar: PATIO, inimigos: [['boneco-blindado', 13], ['boneco-blindado', 16]], meta: { eventos: [], quantos: 1, vencer: true, rotulo: 'VENÇA OS BLINDADOS' }, fala: 'Armadura de bronze. A lança atravessa?' },
  'helios.sombra.1': { lugar: PATIO, inimigos: [['guarda-de-treino', 7], ['guarda-de-treino', 11], ['guarda-de-treino', 15]], heroiX: 1.2, meta: { eventos: [], quantos: 1, chegarX: 18.5, zeraCom: ['dano'], rotulo: 'ATRAVESSE SEM APANHAR' }, fala: 'O corredor. Passa desviando de tudo, sem levar nenhuma.' },
  'helios.sombra.2': { lugar: PATIO, inimigos: [['boneco-de-treino', 12]], meta: { eventos: ['meta:sombra'], quantos: 3, rotulo: 'BATEU NA SOMBRA' }, fala: 'Me engana. Quero bater na sua sombra três vezes.' },
  'helios.sombra.3': { lugar: PATIO, inimigos: [['guarda-de-treino', 12], ['guarda-de-treino', 16]], meta: { eventos: ['costas'], quantos: 5, rotulo: 'PELAS COSTAS' }, fala: 'Esquiva para trás deles e bate nas costas. Cinco vezes.' },
  'helios.final.1': { lugar: ESCURO, escuro: true, inimigos: [['guarda-de-treino', 10], ['guarda-de-treino', 12.5], ['guarda-de-treino', 15], ['guarda-de-treino', 17.5]], animoCheio: true, meta: { eventos: ['meta:caiu-cego'], quantos: 4, rotulo: 'DERRUBADOS CEGOS' }, fala: 'Apaga o sol e derruba os quatro enquanto ainda estão cegos.' },
  'helios.final.2': { lugar: ESCURO, escuro: true, inimigos: [['guarda-de-treino', 8], ['guarda-de-treino', 11], ['guarda-de-treino', 14], ['guarda-de-treino', 17]], heroiX: 1.2, animoCheio: true, meta: { eventos: [], quantos: 1, chegarX: 18.5, zeraCom: ['dano'], rotulo: 'ATRAVESSE SEM SER TOCADO' }, fala: 'Atravessa a sala no eclipse. Ninguém pode encostar em você.' },
  'helios.final.3': { lugar: ESCURO, escuro: true, inimigos: [['brutus-prova', 13]], animoCheio: true, meta: { eventos: [], quantos: 1, vencer: true, rotulo: 'VENÇA O BRUTUS NO ESCURO' }, fala: 'No escuro, eu e você. Mostra o eclipse.' },
};

/** As chaves com que um evento conta para a meta ("tipo", "tipo:texto"; os acertos: "meta:jeito" e "meta:NOME"). */
export function chavesDoEvento(ev: { tipo: string; texto?: string }): string[] {
  if (ev.tipo === 'meta') return (ev.texto ?? '').split('|').map((x) => `meta:${x}`);
  return ev.texto === undefined ? [ev.tipo] : [ev.tipo, `${ev.tipo}:${ev.texto}`];
}

/** Conta a meta numa lista de eventos (o mesmo jeito da tela: janela, coisas diferentes, zerar). */
export function contarMeta(meta: MetaTreino, eventos: { tipo: string; texto?: string; t: number }[]): number {
  let n = 0;
  let ultima = -99;
  const dif = new Set<string>();
  let melhor = 0;
  for (const ev of eventos) {
    const ch = chavesDoEvento(ev);
    if (meta.zeraCom?.some((z) => ch.includes(z))) {
      n = 0;
      dif.clear();
      continue;
    }
    const achou = ch.find((c) => meta.eventos.includes(c));
    if (!achou) continue;
    if (meta.distintos) {
      dif.add(achou);
      n = dif.size;
    } else n = meta.janela !== undefined && ev.t - ultima > meta.janela ? 1 : n + 1;
    ultima = ev.t;
    melhor = Math.max(melhor, n);
  }
  return melhor;
}

/** A luta do treino de um nível: só o gladiador dele, com o nível novo já ligado. */
export function montarTreino(save: SaveHistoria, id: string): EstadoAcao {
  const t = TREINOS[id]!;
  const quem = id.split('.')[0] as Quem;
  const arvore = poderesDe(save);
  const dele = arvore[quem];
  arvore[quem] = { nivel: dele.nivel + 1, poderes: [...new Set([...dele.poderes, id])] };
  const atr = atributosDoSave(save);
  const s = novaLutaHistoria({ quem, equipe: [quem], inimigos: [], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, treino: true, escuro: !!t.escuro, lugar: t.lugar, arvore });
  const inimigos = t.inimigos.map(([def, x], k) => ({ ...inimigoDaHistoria(INIMIGOS[def]!, x, `treino-${def}-${k}`, 1.4 + k * 0.3), dir: -1 as const }));
  const aderecos: Adereco[] = t.aderecos ? t.aderecos.map(([def, x], k) => ({ id: def.efeito === 'clarao' ? `tocha-${k}` : `adereco-${k}`, def, x, prontoEm: 0 })) : [];
  return {
    ...s,
    // o lugar de treino é plano e do tamanho de sempre (as marcas da meta contam com 20 de largura)
    largura: 20,
    degraus: [],
    nomeArena: TREINO_DO_NIVEL[id]?.onde.toUpperCase(),
    heroi: { ...s.heroi, x: t.heroiX ?? 3, dir: 1, animo: t.animoCheio ? ANIMO_MAX : s.heroi.animo },
    inimigos,
    aderecos,
    renasce: t.meta.vencer ? undefined : inimigos.map((i) => ({ ...i })),
    animoLivre: !!t.animoCheio && !t.meta.vencer,
    fundo: { proximo: 9999 },
  };
}

/** O nome do nível e o treino dele (para o cartão e a cena do Brutus). */
export const treinoDe = (id: string) => ({ no: noDe(id), ...TREINO_DO_NIVEL[id]!, def: TREINOS[id]! });
