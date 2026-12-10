import { ANGULOS_PORTOES, ARENA, beiraDoOval, dentroDoOval, inimigoDaHistoria, lugarNoPortao, ovalDaArena, novaLutaHistoria, type Adereco, type EstadoAcao, type Inimigo } from '../acao/motor';
import type { Quem } from '../acao/golpes';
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
  // os comuns (80: os dois últimos que entraram foram o Caranguejo de Ferro e o Coveiro Mecânico)
  'incinerador', 'apagador', 'marinheiro-ferro', 'incinerador-veloz', 'morcego-mecanico', 'caranguejo-ferro', 'incinerador-lanca-chamas',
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
  'mergulhador-elite', 'morcego-eclipse', 'coveiro-mecanico', 'patrulha-sargento', 'feirante-chefe', 'jacare-rei', 'touro-bronze',
  'imediato-ferro', 'vigia-chefe', 'sombra-octavius', 'gladiador-de-sucata', 'dimaquero', 'sombra-cassius',
  'sacerdote-supremo', 'centuriao-de-aco', 'mirmilao-bronze', 'sombra-helios', 'campeao-naval', 'campeao-sombrio',
  'guardiao-nucleo',
  // os chefões (16)
  'eclipse', 'cacador-sombras', 'almirante-ferrugem', 'pretor-de-aco', 'feitor-tambor', 'arquivista', 'fornalha',
  'cobrador', 'guardiao-aqueduto', 'sibila-corrompida', 'almirante-aco', 'gigante-sombras', 'leviata',
  'leao-mecanico', 'censor-tita', 'nucleo',
];

/** Os comuns (os 80 primeiros da lista) e os chefões (os 16 do fim). */
export const COMUNS = LISTA_DAS_ONDAS.filter((id) => !INIMIGOS[id]?.chefao);
export const CHEFOES = LISTA_DAS_ONDAS.filter((id) => INIMIGOS[id]?.chefao);

/** Uma onda: quem vem e se é a do treino. */
export interface OndaDaLista {
  ids: string[];
  chefao?: string;
  treino?: boolean;
}

/**
 * A ORDEM DAS ONDAS (06/12/2026, o Lucas: "vem os 4 primeiros. Aí depois vem os próximos 4 até chegar no último.
 * Aí depois vem os 4 com o chefão [...] quando acabar, vai aumentando o número").
 * - onda 1: o TREINO, com os 4 primeiros bem fracos (para aprender);
 * - depois os comuns de 4 em 4, na ordem da lista, até o fim (20 ondas);
 * - depois cada chefão (do mais fraco ao Núcleo) com mais 4 comuns: 1 a 4 + o 1º chefão, 5 a 8 + o 2º...;
 * - acabou o Núcleo: 5 comuns + cada chefão, depois 6, depois 7... para sempre.
 */
export function ondaDaLista(n: number): OndaDaLista {
  const C = COMUNS.length;
  const pega = (de: number, quantos: number) => Array.from({ length: quantos }, (_, k) => COMUNS[(de + k) % C]!);
  if (n === 0) return { ids: pega(0, 4), treino: true };
  const comuns = Math.ceil(C / 4);
  if (n <= comuns) return { ids: pega((n - 1) * 4, 4) };
  const resto = n - comuns - 1;
  const volta = Math.floor(resto / CHEFOES.length);
  const b = resto % CHEFOES.length;
  const quantos = 4 + volta;
  return { ids: [...pega(b * quantos, quantos), CHEFOES[b]!], chefao: CHEFOES[b] };
}

/**
 * A DIFICULDADE sobe um pouquinho a cada onda (os bichos da lista já vão ficando mais fortes e vêm mais deles).
 * Nas Ondas eles vêm em turma, então começam com metade da vida da história; o treino é bem mais fraco.
 */
export const forcaDaOnda = (n: number) => (n === 0 ? 0.3 : 0.5 + 0.012 * n);
export const danoDaOnda = (n: number) => (n === 0 ? 0.5 : 0.8 + 0.01 * n);

/** Os inimigos prontos de uma onda (o motor põe cada um no lado certo quando ela entra). */
export function inimigosDaOnda(n: number): Inimigo[] {
  const onda = ondaDaLista(n);
  const f = forcaDaOnda(n);
  const d = danoDaOnda(n);
  return onda.ids.map((id, k) => {
    const def = INIMIGOS[id]!;
    const i = inimigoDaHistoria(def, 12 + k * 1.6, `onda-${id}`, 1.4 + k * 0.4);
    // o chefão vem com um pouco mais de vida que os comuns da onda (ele aguenta a turma toda)
    const vida = Math.max(1, Math.round(i.vidaMax * (def.chefao ? Math.min(1, f + 0.2) : f)));
    const gen = i.gen && { ...i.gen, fases: i.gen.fases.map((fase) => fase.map((a) => ({ ...a, dano: Math.max(1, Math.round(a.dano * d)) }))) };
    // o ataque próprio (ataquesProprios.ts) fica mais forte com a onda, e avisa conforme o lugar dele na lista
    const forcaGolpe = Math.max(1, Math.round((i.forcaGolpe ?? 12) * d));
    const lista: [number, number] = [Math.max(0, LISTA_DAS_ONDAS.indexOf(id)), LISTA_DAS_ONDAS.length];
    return { ...i, vida, vidaMax: vida, forcaGolpe, lista, ...(gen ? { gen } : {}) };
  });
}

/** Quantas ondas ficam prontas na fila: o treino, os comuns, os chefões e mais 6 voltas (até 10 comuns + chefão). */
export const ONDAS_NA_FILA = 1 + Math.ceil(COMUNS.length / 4) + CHEFOES.length * 7;

/**
 * Espalha as coisas do cenário pela OVAL do Coliseu: o lugar da esquerda para a direita (na luta da história)
 * vira o lugar da esquerda para a direita da tela, e cada uma ganha uma fundura (umas mais no fundo, outras na frente).
 */
const FUNDURAS = [0.42, -0.3, 0.12, 0.58, -0.5, 0.02];
function espalhar(as: Adereco[], k: number): Adereco[] {
  const L = LARGURA_ONDAS;
  const o = ovalDaArena(L, FUNDURA);
  const largo = (s0: number) => s0 * k; // a largura da luta da história, já na escala das Ondas
  // as GRADES das jaulas (o Leão) ficam em dois portões do fundo
  let grades = 0;
  return as.map((a, n) => {
    if (a.def.desenho === 'grade') {
      const g = beiraDoOval(L, FUNDURA, ANGULOS_PORTOES[grades++ % 2 ? 2 : 1]!, 0.4);
      return { ...a, x: g.x, z: g.z };
    }
    const f = Math.max(0, Math.min(1, largo(a.x) / L));
    const u = (f - 0.5) * 2 * o.ru * 0.78;
    const v = FUNDURAS[n % FUNDURAS.length]! * o.rv;
    const p = dentroDoOval(L, FUNDURA, o.cx + (u + v) * Math.SQRT1_2, o.cz + (v - u) * Math.SQRT1_2, 1.6);
    return { ...a, x: p.x, z: p.z, ...(a.origem !== undefined ? { origem: p.x + (a.origem - a.x) * k } : {}) };
  });
}

/** As coisas que cada chefão traz para a arena (a luta dele montada sozinha, só para pegar o cenário). */
function cenaDoChefao(id: string, largura: number): { aderecos: Adereco[]; escuro: boolean } {
  const s = novaLutaHistoria({ quem: 'cassius', equipe: ['cassius'], inimigos: [INIMIGOS[id]!], lugar: 'coliseu-arena' });
  const k = largura / (s.largura ?? 20);
  return { aderecos: espalhar(s.aderecos, k), escuro: s.escuro };
}

/** A ARENA NA DIAGONAL DAS ONDAS: o Coliseu (a oval cabe num quadrado de 36 x 36), visto na diagonal. */
export const LARGURA_ONDAS = 36;
export const FUNDURA = 36;
/** Onde o gladiador começa: no meio, um pouco para a frente (os portões ficam no fundo). */
export const COMECO_ONDAS = { x: LARGURA_ONDAS / 2 - 3.6, z: FUNDURA / 2 - 3.6 };

/** Uma luta das Ondas a partir de uma onda qualquer (para testar e para o modo teste). */
export function montarOndas(save: SaveHistoria, quem: Quem, comeco = 0): EstadoAcao {
  const atr = atributosDoSave(save);
  // primeiro o cenário de cada chefão (montar a luta dele mexe na largura da arena), depois a arena das Ondas
  const largura = LARGURA_ONDAS;
  const cenas: Record<number, { aderecos: Adereco[]; escuro: boolean }> = {};
  const porChefao: Record<string, { aderecos: Adereco[]; escuro: boolean }> = {};
  for (let n = 0; n < ONDAS_NA_FILA; n++) {
    const c = ondaDaLista(n).chefao;
    if (c) cenas[n] = porChefao[c] ??= cenaDoChefao(c, largura);
  }
  const s = novaLutaHistoria({ quem, equipe: ['cassius', 'octavius', 'helios'], inimigos: [], vida: atr.vida, forca: atr.forca, defesa: atr.defesa, lugar: 'coliseu-arena', arvore: poderesDe(save) });
  // a arena das Ondas é maior que a das lutas da história (cabe mais gente)
  const k = largura / (s.largura ?? 20);
  ARENA.largura = largura;
  const arena = { aderecos: espalhar(s.aderecos, k), escuro: s.escuro };
  cenas[-1] = arena;
  for (let n = 0; n < ONDAS_NA_FILA; n++) cenas[n] ??= arena;
  const fila = Array.from({ length: ONDAS_NA_FILA }, (_, n) => inimigosDaOnda(n));
  const primeira = cenas[comeco] ?? arena;
  return {
    ...s,
    nomeArena: 'AS ONDAS DO COLISEU',
    heroi: { ...s.heroi, x: COMECO_ONDAS.x, dir: 1, z: COMECO_ONDAS.z },
    inimigos: fila[comeco]!.map((i, n) => {
      const lugar = lugarNoPortao(largura, FUNDURA, n, COMECO_ONDAS.x, COMECO_ONDAS.z);
      return { ...i, id: `${i.id}-${comeco}-${n}`, ...lugar, dir: (lugar.x > COMECO_ONDAS.x ? -1 : 1) as 1 | -1 };
    }),
    largura,
    profundo: FUNDURA,
    aderecos: primeira.aderecos.map((a) => ({ ...a })),
    escuro: primeira.escuro,
    semFim: fila,
    semFimVolta: CHEFOES.length,
    semFimCenas: cenas,
    onda: comeco,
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
