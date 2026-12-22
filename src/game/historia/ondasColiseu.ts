import { ANGULOS_PORTOES, ARENA, ANIMO_MAX, beiraDoOval, CARTA_MAX, CARTAS, dentroDoOval, FOLEGO_MAX, inimigoDaHistoria, lugarNoPortao, ovalDaArena, novaLutaHistoria, quantasVantagens, type Adereco, type EstadoAcao, type Inimigo } from '../acao/motor';
import type { Quem } from '../acao/golpes';
import { INIMIGOS } from './inimigos';
import { pesadosDaOnda, ritmoPesadoDaOnda } from '../acao/pesadosOndas';
import { PESADOS_DE_CHEFE, ritmoDoChefe } from '../acao/pesadosChefes';
import { poderesDe } from './arvore';
import { atributosDoSave, diaDeVerdade, type SaveHistoria } from './saves';

/**
 * AS ONDAS DO COLISEU (06/12/2026, o plano do Ludus: "luta sem fim, com recorde").
 * O gongo de bronze no meio da arena chama as ondas: cada onda vencida, entra a próxima, maior e mais forte,
 * e o gladiador recupera um pouco de vida (20%). Acaba quando ele cai; o RECORDE é quantas ondas venceu.
 * - de 5 em 5 ondas vem um CAMPEÃO (um inimigo mais duro) com a turma dele;
 * - ONDAS INFINITAS: os inimigos começam fracos e ficam mais fortes a cada onda, sem limite (mais vida e mais dano) e chegam os mais difíceis da história;
 * - SEM FARM (11/12/2026, rebalanceado): nas Ondas ninguém solta peça no chão; a arena paga 1 engrenagem por
 *   onda vencida (o chefão vale 3), só na primeira ida do dia de verdade; bater o recorde paga sempre
 *   (1 por onda acima do recorde antigo). Veja premioDasOndas.
 * - O INTERVALO (11/12/2026): de 5 em 5 ondas (de 10 em 10 nos chefões) a arena para e o jogador escolhe uma vantagem.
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
 * - onda 1: o TREINO, com os 3 primeiros bem fracos (para aprender): entram 2 e, quando sobra 1, chega o terceiro
 *   (20/12/2026, os jogadores de teste: "o treino com 4 de uma vez é difícil demais");
 * - depois os comuns de 4 em 4, na ordem da lista, até o fim (20 ondas);
 * - depois cada chefão (do mais fraco ao Núcleo) com mais 4 comuns: 1 a 4 + o 1º chefão, 5 a 8 + o 2º...;
 * - acabou o Núcleo: 5 comuns + cada chefão, depois 6, depois 7... para sempre.
 */
export function ondaDaLista(n: number): OndaDaLista {
  const C = COMUNS.length;
  const pega = (de: number, quantos: number) => Array.from({ length: quantos }, (_, k) => COMUNS[(de + k) % C]!);
  if (n === 0) return { ids: pega(0, TREINO.total), treino: true };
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
 * (Só o treino usa estas duas contas; as outras ondas seguem A CURVA, logo abaixo.)
 */
// 11/12/2026 (o Lucas: "fácil demais"): um pouco mais de vida e de dano; o treino continua fraquinho
// 20/12/2026 (os jogadores de teste perderam no treino): o treino ficou bem mais fraco, mais lento e avisa com mais calma
// 21/12/2026 (os jogadores de teste: "quase 3 minutos e continuou com 3 inimigos"): o treino com bem menos vida
export const forcaDaOnda = (n: number) => (n === 0 ? 0.1 : 0.55 + 0.015 * n);
export const danoDaOnda = (n: number) => (n === 0 ? 0.35 : 0.85 + 0.012 * n);
/** A ONDA DE TREINO: quantos ao todo, quantos entram de começo, e quanto mais devagar eles andam e avisam. */
export const TREINO = { total: 3, deComeco: 2, vel: 0.7, aviso: 1.5 };

/**
 * A CURVA DAS ONDAS (20/12/2026). Os robôs de teste jogaram todas as ondas (tests/ondasEquilibrioRelatorio.test.ts)
 * e a conta antiga (a vida da história vezes um número que sobe) fazia a dificuldade dar pulos: a lista vai de 42
 * a 240 de vida, então a onda 21 tinha mais de 2000 de vida para tirar e nem o robô bom acabava em 2 minutos.
 * Agora cada onda tem um TAMANHO certo (a vida de um comum e o golpe médio), que sobe um pouquinho a cada onda;
 * dentro da onda, quem é mais forte na lista continua com mais vida e golpe mais forte que os outros.
 * A ordem, a quantidade de ondas e quem vem em cada uma não mudam.
 */
export const CURVA = {
  /** A vida de um comum na onda n (n = 1 a 20): começa em `vida` e sobe `vidaSobe` por onda. */
  vida: 70,
  vidaSobe: 4.5,
  /** O golpe médio dos comuns: começa em `golpe` e sobe `golpeSobe` por onda. */
  golpe: 8,
  golpeSobe: 0.4,
  /** Nas ondas dos chefões (b = 0 para o Eclipse até 15 para o Núcleo): os comuns que vêm junto... */
  vidaComumChefe: 55,
  vidaComumChefeSobe: 3.5,
  golpeComumChefe: 9.5,
  golpeComumChefeSobe: 0.4,
  /** ...e o chefão (a vida dele e o golpe dele). */
  vidaChefe: 280,
  vidaChefeSobe: 16,
  golpeChefe: 13,
  golpeChefeSobe: 0.5,
  /** Depois do Núcleo (cada volta inteira): quanto tudo cresce a mais por volta. */
  volta: 0.12,
};

/** Onde a onda n está na curva: o número da onda dos comuns, ou qual chefão e qual volta. */
function lugarNaCurva(n: number): { comum: number } | { chefe: number; volta: number } {
  const comuns = Math.ceil(COMUNS.length / 4);
  if (n <= comuns) return { comum: n };
  const resto = n - comuns - 1;
  return { chefe: resto % CHEFOES.length, volta: Math.floor(resto / CHEFOES.length) };
}

/** O tamanho da onda n: a vida e o golpe de um comum, e a vida e o golpe do chefão (se tiver). */
export function tamanhoDaOnda(n: number): { vida: number; golpe: number; vidaChefe?: number; golpeChefe?: number } {
  const C = CURVA;
  const l = lugarNaCurva(n);
  if ('comum' in l) return { vida: C.vida + C.vidaSobe * (l.comum - 1), golpe: C.golpe + C.golpeSobe * (l.comum - 1) };
  const m = 1 + C.volta * l.volta;
  return {
    vida: (C.vidaComumChefe + C.vidaComumChefeSobe * l.chefe) * m,
    golpe: (C.golpeComumChefe + C.golpeComumChefeSobe * l.chefe) * m,
    vidaChefe: (C.vidaChefe + C.vidaChefeSobe * l.chefe) * m,
    golpeChefe: (C.golpeChefe + C.golpeChefeSobe * l.chefe) * m,
  };
}

/**
 * O ACERTO DE CADA UM NAS ONDAS (20/12/2026): alguns saíram da curva nos robôs de teste (o jeito deles de lutar
 * os deixa mais fortes ou mais fracos que os números dizem). Aqui, só nas Ondas (a história não muda): vida e dano
 * multiplicam; aviso soma segundos no aviso dos golpes (mais = mais tempo para reagir).
 */
export const ACERTO_NAS_ONDAS: Record<string, { vida?: number; dano?: number; aviso?: number }> = {
  // comuns que batiam muito mais que os vizinhos de lista
  'sombra-cassius': { dano: 0.55 },
  'guardiao-nucleo': { dano: 0.6, vida: 0.8 },
  // a armadura do mirmilão já deixa o golpe comum pela metade
  'mirmilao-bronze': { vida: 0.75 },
  // os chefões que tiravam mais de 100 de vida por minuto do robô bom (o Censor tirava mais de 300)
  'cacador-sombras': { dano: 0.85 },
  'pretor-de-aco': { dano: 0.65, vida: 0.85 },
  'feitor-tambor': { dano: 0.4 },
  fornalha: { dano: 0.75, vida: 0.85 },
  'almirante-aco': { dano: 0.65 },
  // o Gigante só apanha perto de um espelho aceso, e o Censor tem fases em que não apanha: menos vida
  'gigante-sombras': { dano: 0.55, vida: 0.45 },
  'censor-tita': { dano: 0.3, vida: 0.5 },
};

/**
 * O forte e o terrível de um comum na onda n (pesadosOndas.ts): os nomes da turma dele, o dano (em relação ao golpe
 * mais forte dele) e o ritmo da onda. O relógio começa quando ele entra (motor.ts: passoPesado).
 */
function pesadosNasOndas(id: string, n: number, forcaGolpe: number, i: Inimigo): Partial<Inimigo> {
  const p = pesadosDaOnda(id);
  if (!p || !i.pesados) return {};
  const r = ritmoPesadoDaOnda(n);
  return {
    pesados: {
      forte: { nome: p.forte.nome, dano: Math.max(5, Math.round(forcaGolpe * p.forte.dano * (r.forte?.forca ?? 1))), aviso: r.forte?.aviso ?? i.pesados.forte.aviso },
      terrivel: { nome: p.terrivel.nome, dano: Math.max(8, Math.round(forcaGolpe * p.terrivel.dano * (r.terrivel?.forca ?? 1))), aviso: r.terrivel?.aviso ?? i.pesados.terrivel.aviso },
    },
    ritmoPesado: r,
    forteEm: undefined,
    terrivelEm: undefined,
  };
}

/**
 * O forte e o terrível de um CHEFÃO nas Ondas (pesadosChefes.ts): os dele, feitos à mão (o terrível avisa mais, pega
 * num círculo maior e deixa ele cansado mais tempo), com o ritmo de cada fase. O golpe de arena dele continua.
 */
function pesadosDoChefeNasOndas(id: string, forcaGolpe: number, i: Inimigo): Partial<Inimigo> {
  const p = PESADOS_DE_CHEFE[id];
  const fases = ritmoDoChefe(id);
  if (!p || !fases || !i.pesados) return {};
  return {
    pesados: {
      forte: { nome: p.forte.nome, dano: Math.max(5, Math.round(forcaGolpe * p.forte.dano)), aviso: Math.max(0.85, i.pesados.forte.aviso) },
      terrivel: { nome: p.terrivel.nome, dano: Math.max(8, Math.round(forcaGolpe * p.terrivel.dano)), aviso: p.terrivel.aviso, raio: p.terrivel.raio, cansa: p.terrivel.cansa },
    },
    ritmoFases: fases,
    forteEm: undefined,
    terrivelEm: undefined,
  };
}

/** Os inimigos prontos de uma onda (o motor põe cada um no lado certo quando ela entra). */
export function inimigosDaOnda(n: number): Inimigo[] {
  const onda = ondaDaLista(n);
  const crus = onda.ids.map((id, k) => inimigoDaHistoria(INIMIGOS[id]!, 12 + k * 1.6, `onda-${id}`, 1.4 + k * 0.4));
  // o treino: a conta de sempre (fraquinho, com dicas)
  const treino = n === 0;
  const tam = tamanhoDaOnda(n);
  const comuns = crus.filter((_, k) => !INIMIGOS[onda.ids[k]!]!.chefao);
  const media = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  // quanto cada comum desta onda tem de vida e de golpe (a média da onda fica no tamanho certo)
  const kVida = tam.vida / Math.max(1, media(comuns.map((i) => i.vidaMax)));
  const kGolpe = tam.golpe / Math.max(1, media(comuns.map((i) => i.forcaGolpe ?? 12)));
  return crus.map((i, k) => {
    const id = onda.ids[k]!;
    const def = INIMIGOS[id]!;
    const acerto = ACERTO_NAS_ONDAS[id] ?? {};
    const mais = acerto.aviso ?? 0;
    const kv = treino ? forcaDaOnda(0) : def.chefao ? (tam.vidaChefe ?? i.vidaMax) / i.vidaMax : kVida;
    const kd = (treino ? danoDaOnda(0) : def.chefao ? (tam.golpeChefe ?? 12) / (i.forcaGolpe ?? 12) : kGolpe) * (acerto.dano ?? 1);
    const vida = Math.max(1, Math.round(i.vidaMax * kv * (acerto.vida ?? 1)));
    // o treino: o dano dos golpes já vem diminuído (a conta antiga). As outras: TUDO que ele faz passa pelo
    // danoMult (os golpes, o da família, o ataque próprio e os tiros, até os dos chefões feitos à mão)
    const kg = treino ? kd : 1;
    // 20/12/2026: no treino eles andam mais devagar e avisam com mais calma (TREINO)
    const gen = i.gen && { ...i.gen, vel: treino ? i.gen.vel * TREINO.vel : i.gen.vel, fases: i.gen.fases.map((fase) => fase.map((a) => ({ ...a, dano: Math.max(1, Math.round(a.dano * kg)), aviso: Math.max(0.35, (treino ? a.aviso * TREINO.aviso : a.aviso) + mais) }))) };
    // o ataque próprio (ataquesProprios.ts) avisa conforme o lugar dele na lista
    const forcaGolpe = Math.max(1, Math.round((i.forcaGolpe ?? 12) * kg));
    const lista: [number, number] = [Math.max(0, LISTA_DAS_ONDAS.indexOf(id)), LISTA_DAS_ONDAS.length];
    // O FORTE E O TERRÍVEL NAS ONDAS: o da turma dele e o ritmo desta onda (pesadosOndas.ts); o chefão, os dele
    // (pesadosChefes.ts), menos no treino
    const pesados = def.chefao ? (treino ? {} : pesadosDoChefeNasOndas(id, forcaGolpe, i)) : pesadosNasOndas(id, n, forcaGolpe, i);
    return { ...i, vida, vidaMax: vida, forcaGolpe, lista, ...(gen ? { gen } : {}), ...(mais ? { avisoMais: mais } : {}), ...(treino ? {} : { danoMult: Math.round(kd * 1000) / 1000 }), ...pesados };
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
export function montarOndas(save: SaveHistoria, quem: Quem, comeco0 = 0): EstadoAcao {
  // a onda do começo sempre existe na fila (o modo teste pode pedir ?ondas=999)
  const comeco = Math.max(0, Math.min(ONDAS_NA_FILA - 1, Math.floor(Number.isFinite(comeco0) ? comeco0 : 0)));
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
  // o treino: entram 2, o resto vem de reforço (motor.ts: chegarReforco)
  const deComeco = comeco === 0 ? fila[0]!.slice(0, TREINO.deComeco) : fila[comeco]!;
  const reforcos = comeco === 0 ? fila[0]!.slice(TREINO.deComeco) : [];
  return {
    ...s,
    nomeArena: 'AS ONDAS DO COLISEU',
    heroi: { ...s.heroi, x: COMECO_ONDAS.x, dir: 1, z: COMECO_ONDAS.z },
    ...(reforcos.length ? { reforcos } : {}),
    inimigos: deComeco.map((i, n) => {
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

/**
 * AS ENGRENAGENS DAS ONDAS (11/12/2026, o Lucas: "32 engrenagens na onda 3, muito"). A conta de verdade: a forja
 * inteira custa 1440 (12 golpes por gladiador: 15 + 35 + 70 cada galho; docs/PLANO-LUDUS-FORJA.md), e a história,
 * os desafios do Brutus, a sala das batalhas e os segredos pagam o grosso. As Ondas são um extra:
 * - 1 por onda vencida e +2 por chefão vencido, só na PRIMEIRA ida do dia de verdade (até 30);
 * - recorde novo: +1 por onda acima do recorde antigo (até 15 numa ida), sempre.
 * Exemplo: vencer 3 ondas na primeira vez = 3 + 3 (recorde) = 6. Chegar na onda 25 num dia = 25 + 8 (4 chefões) = 30.
 */
export const ENGRENAGENS_ONDAS = { porOnda: 1, porChefao: 2, maxDoDia: 30, porRecorde: 1, maxRecorde: 15 };

/** Quantos chefões ele venceu em `ondas` ondas vencidas (as ondas 0 até ondas - 1). */
export function chefoesVencidos(ondas: number): number {
  let n = 0;
  for (let k = 0; k < ondas; k++) if (ondaDaLista(k).chefao) n += 1;
  return n;
}

/** O resultado de uma ida às Ondas. */
export interface PremioOndas {
  pecas: number;
  /** As engrenagens do dia valeram (primeira ida de hoje). */
  pegasValeram: boolean;
  /** Quanto veio das ondas (do dia) e quanto do recorde. */
  doDia: number;
  doRecorde: number;
  recordeAntes: number;
  recordeNovo: boolean;
  /** Jogou no FÁCIL: o recorde não contou. */
  semRecorde?: boolean;
}

/** Quanto ganha (veja ENGRENAGENS_ONDAS). */
/**
 * `contaRecorde` (21/12/2026, a DIFICULDADE DAS LUTAS): no FÁCIL, o recorde não conta (nem o prêmio do recorde);
 * as engrenagens do dia valem igual.
 */
export function premioDasOndas(save: SaveHistoria, ondas: number, hoje = diaDeVerdade(), contaRecorde = true): PremioOndas {
  const E = ENGRENAGENS_ONDAS;
  const recordeAntes = save.ondas?.recorde ?? 0;
  const pegasValeram = save.ondas?.dia !== hoje && ondas > 0;
  const doDia = pegasValeram ? Math.min(E.maxDoDia, ondas * E.porOnda + chefoesVencidos(ondas) * E.porChefao) : 0;
  const doRecorde = contaRecorde ? Math.min(E.maxRecorde, E.porRecorde * Math.max(0, ondas - recordeAntes)) : 0;
  return { pecas: doDia + doRecorde, pegasValeram, doDia, doRecorde, recordeAntes, recordeNovo: contaRecorde && ondas > recordeAntes, ...(contaRecorde ? {} : { semRecorde: true }) };
}

/** Guarda o recorde e as engrenagens (o dia só conta se venceu ao menos uma onda; no FÁCIL o recorde fica igual). */
export function guardarOndas(save: SaveHistoria, ondas: number, hoje = diaDeVerdade(), contaRecorde = true): SaveHistoria {
  const p = premioDasOndas(save, ondas, hoje, contaRecorde);
  return {
    ...save,
    pecas: (save.pecas ?? 0) + p.pecas,
    ondas: { recorde: contaRecorde ? Math.max(p.recordeAntes, ondas) : p.recordeAntes, dia: p.pegasValeram ? hoje : save.ondas?.dia },
  };
}

/**
 * O INTERVALO (11/12/2026, o Lucas: "uma pausa de 5 em 5 ondas, para não ficar lutando sem parar e ir mais longe").
 * Depois da onda 5, 10, 15... (o treino conta como a 1): a arena para, o Albino anuncia, a plateia festeja, a vida
 * volta metade, e o jogador escolhe 1 de 3 vantagens, que valem até o fim desta ida. Textos em rascunho.
 */
export interface Vantagem {
  id: string;
  nome: string;
  texto: string;
  icone: string;
  cor: string;
}
export const VANTAGENS: Vantagem[] = [
  { id: 'forca', nome: 'BRAÇO FORTE', texto: 'Seus golpes tiram +25%.', icone: 'gladio', cor: '#d0383c' },
  { id: 'defesa', nome: 'PELE DE BRONZE', texto: 'Os golpes deles tiram 20% menos.', icone: 'escudo', cor: '#e0782c' },
  { id: 'vida', nome: 'CORAÇÃO GRANDE', texto: '+25% de vida máxima, e já cura.', icone: 'coracao', cor: '#4ad46a' },
  { id: 'animo', nome: 'PLATEIA DO SEU LADO', texto: 'O especial enche +50% mais rápido.', icone: 'estrela', cor: '#f2c14e' },
  { id: 'folego', nome: 'PULMÃO DE FERRO', texto: '+35% de fôlego, e ele volta mais rápido.', icone: 'pulmao', cor: '#5ab0ff' },
  { id: 'cura', nome: 'ÂNIMO DA VITÓRIA', texto: 'Cada inimigo que cai devolve vida.', icone: 'mais', cor: '#a8f0d8' },
];
export const vantagemDe = (id: string) => VANTAGENS.find((v) => v.id === id);

/** As 3 vantagens oferecidas neste intervalo (mudam de intervalo para intervalo; a carta que já está no máximo sai). */
export function opcoesDoIntervalo(onda: number, ja: string[] = []): Vantagem[] {
  const semente = (onda * 7919 + 13) % 104729;
  const conta = (id: string) => ja.filter((v) => v === id).length;
  return VANTAGENS.filter((v) => conta(v.id) < (CARTA_MAX[v.id] ?? Infinity))
    .map((v) => ({ v, n: ((VANTAGENS.indexOf(v) + 1) * semente * 2654435761) % 4294967296 }))
    .sort((a, b) => a.n - b.n)
    .slice(0, 3)
    .map((x) => x.v);
}

/** O nível de cada carta nesta ida (quantas vezes foi escolhida), na ordem das cartas. */
export function nivelDasCartas(vantagens: string[] | undefined): { v: Vantagem; n: number }[] {
  return VANTAGENS.map((v) => ({ v, n: (vantagens ?? []).filter((x) => x === v.id).length })).filter((c) => c.n > 0);
}
/** O que a carta faz no total com k cartas iguais (para a tela do intervalo). Rascunho: o Lucas reescreve. */
export function efeitoDaCarta(id: string, k: number): string {
  if (id === 'forca') return `+${Math.round((CARTAS.forca(k) - 1) * 100)}% de dano`;
  if (id === 'defesa') return `-${Math.round((1 - CARTAS.defesa(k)) * 100)}% de dano que entra`;
  if (id === 'vida') return `+${Math.round((CARTAS.vida(k) - 1) * 100)}% de vida`;
  if (id === 'animo') return `especial +${Math.round((CARTAS.animo(k) - 1) * 100)}% mais rápido`;
  if (id === 'folego') return `+${Math.round((CARTAS.folegoMax(k) - 1) * 100)}% de fôlego`;
  if (id === 'cura') return `${Math.round(CARTAS.cura(k) * 100)}% da vida por inimigo`;
  return '';
}
/** O nível em número romano (BRAÇO FORTE II). */
export const romano = (n: number) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] ?? String(n);

/**
 * Escolheu: a vantagem vale até o fim da ida, o intervalo acaba e a próxima onda entra daqui a pouco.
 * Cada carta SOMA com as iguais (12/12/2026, o Lucas: "todas as cartas têm que acumular e fazer diferença"):
 * os valores estão em motor.ts (CARTAS).
 */
export function escolherVantagem(s: EstadoAcao, id: string): EstadoAcao {
  if (!s.intervalo || !vantagemDe(id)) return s;
  const h = { ...s.heroi };
  const antes = quantasVantagens(s, id);
  const k = antes + 1;
  let mult = s.mult;
  // o dano e a defesa trocam o multiplicador desta carta (de k-1 para k), sem mexer no que veio do save
  if (id === 'forca') mult = { ...mult, dano: (mult.dano * CARTAS.forca(k)) / CARTAS.forca(antes) };
  if (id === 'defesa') mult = { ...mult, defesa: (mult.defesa * CARTAS.defesa(antes)) / CARTAS.defesa(k) };
  if (id === 'vida') {
    const base = h.vidaMax / CARTAS.vida(antes);
    const mais = Math.round(base * CARTAS.vida(k)) - h.vidaMax;
    h.vidaMax += mais;
    h.vida = Math.min(h.vidaMax, h.vida + mais);
  }
  if (id === 'animo') h.animo = Math.min(ANIMO_MAX, h.animo + 35);
  if (id === 'folego') {
    h.folegoMax = Math.round(FOLEGO_MAX * CARTAS.folegoMax(k));
    h.folego = h.folegoMax;
    h.cansado = false;
  }
  return { ...s, heroi: h, mult, intervalo: undefined, vantagens: [...(s.vantagens ?? []), id], proximaOndaEm: s.t + 1.6 };
}
