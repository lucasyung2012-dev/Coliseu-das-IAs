import { inimigoDaHistoria, novaLutaHistoria, type EstadoAcao, type Inimigo } from '../acao/motor';
import type { Quem } from '../acao/golpes';
import { CHEFES_ACAO } from '../acao/chefesAcao';
import { INIMIGOS } from './inimigos';
import { poderesDe } from './arvore';
import { atributosDoSave, diaDeVerdade, type SaveHistoria } from './saves';

/**
 * AS ONDAS DO COLISEU (06/12/2026, o plano do Ludus: "luta sem fim, com recorde").
 * O gongo de bronze no meio da arena chama as ondas: cada onda vencida, entra a próxima, maior e mais forte,
 * e o gladiador recupera um pouco de vida (20%). Acaba quando ele cai; o RECORDE é quantas ondas venceu.
 * - de 5 em 5 ondas vem um CAMPEÃO (um inimigo mais duro) com a turma dele;
 * - ONDAS INFINITAS: os inimigos começam fracos e ficam mais fortes a cada onda, sem limite (mais vida e mais dano) e chegam os mais difíceis da história;
 * - SEM FARM: as peças pegas no chão só valem na primeira vez do dia de verdade; bater o recorde
 *   dá peças sempre (3 por onda acima do recorde antigo).
 */

/**
 * A LISTA DAS ONDAS (06/12/2026, o Lucas: "faz uma lista de todos os bichos, todos os inimigos, do mais fraco até
 * o mais forte. E aí essa vai ser a lista das ondas"). Todos os inimigos da história, menos os bonecos de treino:
 * primeiro os comuns, do mais fraco ao mais forte, depois os chefões, até o mais difícil (o Núcleo).
 * A força de cada um é a conta: vida × (1 + golpe mais forte / 30) × (1 + 0,2 por fase a mais).
 * A lista com os números está em docs/ONDAS-LISTA.md.
 */
export const LISTA_DAS_ONDAS: string[] = [
  // os comuns (78)
  'incinerador', 'apagador', 'marinheiro-ferro', 'incinerador-veloz', 'morcego-mecanico', 'incinerador-lanca-chamas',
  'marinheiro-arpao', 'pretoriano-noturno', 'vigia-noturno', 'guarda-chicote', 'apagador-grande',
  'pretoriano-batedor', 'incinerador-duplo', 'morcego-gigante', 'marinheiro-canhao', 'rato-engrenagem',
  'morcego-enxame', 'pretoriano-besteiro', 'cozinheiro-bordo', 'cacador-aprendiz', 'marujo-ferro',
  'pretoriano-lanceiro', 'valentao-celas', 'gato-telhado', 'feirante-automato', 'carcereiro-noturno',
  'guarda-aqueduto', 'limpador-esgoto', 'vigia-telhado', 'apagador-espiao', 'morcego-aqueduto', 'patrulha-catacumba',
  'guarda-feira', 'capitao-incinerador', 'contramestre-ferro', 'pretoriano-escudeiro', 'jacare-esgoto',
  'guarda-comporta', 'sentinela-cais', 'apagador-aqueduto', 'pretoriano-incendiario', 'guarda-cofre', 'estatua-viva',
  'sacerdote-bronze', 'sacerdote-incenso', 'gato-ferro', 'pretoriano-noturno-elite', 'pretoriano-veterano',
  'rato-rei', 'pretoriano-eclipse', 'mergulhador', 'retiario-mecanico', 'capataz', 'pretoriano-lanceiro-elite',
  'estatua-arqueira', 'apagador-colosso', 'tritao-mecanico', 'gladiador-sombra', 'caes-de-ferro',
  'mergulhador-elite', 'morcego-eclipse', 'patrulha-sargento', 'feirante-chefe', 'jacare-rei', 'touro-bronze',
  'imediato-ferro', 'vigia-chefe', 'sombra-octavius', 'gladiador-de-sucata', 'dimaquero', 'sombra-cassius',
  'sacerdote-supremo', 'centuriao-de-aco', 'mirmilao-bronze', 'sombra-helios', 'campeao-naval', 'campeao-sombrio',
  'guardiao-nucleo',
  // os chefões (16)
  'eclipse', 'cacador-sombras', 'almirante-ferrugem', 'pretor-de-aco', 'feitor-tambor', 'arquivista', 'fornalha',
  'cobrador', 'guardiao-aqueduto', 'sibila-corrompida', 'almirante-aco', 'gigante-sombras', 'leviata',
  'leao-mecanico', 'censor-tita', 'nucleo',
];

/** Os inimigos de cada faixa (do mais fácil ao mais difícil). Só os comuns da história, nada de chefão. */
export const FAIXAS: string[][] = [
  ['incinerador', 'pretoriano-batedor', 'rato-engrenagem', 'marinheiro-ferro'],
  ['incinerador-veloz', 'pretoriano-lanceiro', 'caes-de-ferro', 'gato-ferro', 'marujo-ferro', 'morcego-mecanico'],
  ['pretoriano-veterano', 'pretoriano-escudeiro', 'marinheiro-arpao', 'guarda-chicote', 'retiario-mecanico', 'pretoriano-besteiro'],
  ['centuriao-de-aco', 'mirmilao-bronze', 'dimaquero', 'pretoriano-lanceiro-elite', 'mergulhador-elite', 'pretoriano-noturno'],
];
/** Os campeões (de 5 em 5 ondas). */
export const CAMPEOES = ['capitao-incinerador', 'patrulha-sargento', 'contramestre-ferro', 'vigia-chefe', 'imediato-ferro', 'feirante-chefe'];

/** Só entra quem existe e não é chefão (os chefões têm luta própria). */
const serve = (id: string) => !!INIMIGOS[id] && !INIMIGOS[id]!.chefao && !CHEFES_ACAO[id];

/** Um sorteio que dá sempre a mesma sequência para a mesma semente. */
function sorteador(semente: number) {
  let a = semente >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Quem vem na onda `n` (0 = a primeira): os ids dos inimigos. */
export function idsDaOnda(n: number, semente = 1): string[] {
  const sorte = sorteador(semente * 1009 + n * 7919);
  const faixa = Math.min(FAIXAS.length - 1, Math.floor(n / 4));
  // as faixas de agora e a de antes (a de antes fica mais rara)
  const pool = [...FAIXAS[faixa]!, ...FAIXAS[faixa]!, ...(faixa > 0 ? FAIXAS[faixa - 1]! : [])].filter(serve);
  const quantos = Math.min(4, 1 + Math.floor(n / 2));
  const pega = () => pool[Math.floor(sorte() * pool.length)]!;
  if ((n + 1) % 5 === 0) {
    const campeoes = CAMPEOES.filter(serve);
    const campeao = campeoes[Math.floor(n / 5) % campeoes.length]!;
    return [campeao, ...Array.from({ length: Math.max(0, quantos - 2) }, pega)];
  }
  return Array.from({ length: quantos }, pega);
}

/**
 * A vida deles: as lutas da história são um contra um e longas; nas Ondas eles vêm em turma, então começam
 * com menos da metade da vida e vão ganhando a cada onda, SEM LIMITE (a vida inteira lá pela onda 12).
 */
export const forcaDaOnda = (n: number) => 0.45 + 0.05 * n;

/** E batem mais forte a cada onda, sem limite (o dobro na onda 17). */
export const danoDaOnda = (n: number) => 1 + 0.06 * n;

/** Os inimigos prontos de uma onda (o motor põe cada um no lado certo quando ela entra). */
export function inimigosDaOnda(n: number, semente = 1): Inimigo[] {
  const f = forcaDaOnda(n);
  const d = danoDaOnda(n);
  return idsDaOnda(n, semente).map((id, k) => {
    const i = inimigoDaHistoria(INIMIGOS[id]!, 12 + k * 1.6, `onda-${id}`, 1.4 + k * 0.4);
    const vida = Math.round(i.vidaMax * f);
    const gen = i.gen && { ...i.gen, fases: i.gen.fases.map((fase) => fase.map((a) => ({ ...a, dano: Math.round(a.dano * d) }))) };
    return { ...i, vida, vidaMax: vida, ...(gen ? { gen } : {}) };
  });
}

/** Quantas ondas ficam prontas na fila. Depois disso não acaba: o motor repete as últimas 10, cada vez mais fortes. */
export const ONDAS_NA_FILA = 60;

/** A luta das Ondas: os três (troca quando quiser), com a árvore da forja; a primeira onda já na arena. */
export function montarOndas(save: SaveHistoria, quem: Quem, semente = Date.now() % 100000): EstadoAcao {
  const atr = atributosDoSave(save);
  const s = novaLutaHistoria({ quem, equipe: ['cassius', 'octavius', 'helios'], inimigos: [], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, lugar: 'coliseu-arena', arvore: poderesDe(save) });
  const fila = Array.from({ length: ONDAS_NA_FILA }, (_, n) => inimigosDaOnda(n, semente));
  return {
    ...s,
    nomeArena: 'AS ONDAS DO COLISEU',
    heroi: { ...s.heroi, x: 4, dir: 1 },
    inimigos: fila[0]!.map((i, k) => ({ ...i, id: `${i.id}-0-${k}`, x: 13 + k * 1.6 })),
    semFim: fila,
    onda: 0,
  };
}

/** O resultado de uma ida às Ondas. */
export interface PremioOndas {
  pecas: number;
  /** As peças pegas no chão valeram (primeira vez hoje). */
  pegasValeram: boolean;
  recordeAntes: number;
  recordeNovo: boolean;
}

/** Quanto ganha: as peças do chão (só a primeira vez do dia de verdade, até 40) e 3 por onda acima do recorde. */
export function premioDasOndas(save: SaveHistoria, ondas: number, pegas: number, hoje = diaDeVerdade()): PremioOndas {
  const recordeAntes = save.ondas?.recorde ?? 0;
  const pegasValeram = save.ondas?.dia !== hoje && ondas > 0;
  const pecas = (pegasValeram ? Math.min(40, pegas) : 0) + 3 * Math.max(0, ondas - recordeAntes);
  return { pecas, pegasValeram, recordeAntes, recordeNovo: ondas > recordeAntes };
}

/** Guarda o recorde e as peças (o dia só conta se venceu ao menos uma onda). */
export function guardarOndas(save: SaveHistoria, ondas: number, pegas: number, hoje = diaDeVerdade()): SaveHistoria {
  const p = premioDasOndas(save, ondas, pegas, hoje);
  return {
    ...save,
    pecas: (save.pecas ?? 0) + p.pecas,
    ondas: { recorde: Math.max(p.recordeAntes, ondas), dia: p.pegasValeram ? hoje : save.ondas?.dia },
  };
}
