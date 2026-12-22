/**
 * O FORTE E O TERRÍVEL NAS ONDAS (22/12/2026, parte 2 dos três tipos de ataque). Na História (golpesPesados.ts)
 * todo inimigo já tinha o ataque FRACO (os golpes de sempre), o ATAQUE FORTE (brilha amarelo, quebra a defesa
 * comum: só a defesa na hora certa ou a esquiva) e o GOLPE TERRÍVEL (brilha vermelho com o anel no chão, não se
 * defende: só pulando ou saindo de perto; depois ele fica cansado). Nas Ondas, os 80 comuns ganham os dois também,
 * do mesmo jeito (o motor é o mesmo: motor.ts, passoPesado), com nomes que combinam com cada turma:
 * - cada TURMA (o jeito e a arma deles) tem um forte e um terrível; alguns que se destacam têm os seus;
 * - o ataque próprio de cada um (ataquesProprios.ts) continua; o forte e o terrível vêm de vez em quando, com
 *   tempo de espera, então ele ainda faz mais o fraco e o golpe dele;
 * - A CURVA (RITMO_ONDAS): nas primeiras ondas não tem terrível e o forte é raro; vai apertando com a onda.
 *   O terrível é raro, avisa sempre pelo menos AVISO_TERRIVEL_MIN segundos e nunca vem colado em outro pesado.
 * Os 16 chefões não entram aqui (eles têm o golpe de arena deles).
 */

export interface PesadoDaTurma {
  nome: string;
  /** O dano em relação ao golpe mais forte dele (forcaGolpe; a curva da onda multiplica depois). */
  dano?: number;
}
export interface TurmaDasOndas {
  /** Quem é a turma (só para ler o código). */
  turma: string;
  ids: string[];
  forte: PesadoDaTurma;
  terrivel: PesadoDaTurma;
}

/** O dano de sempre (em relação ao golpe mais forte dele). */
export const DANO_PADRAO = { forte: 1.3, terrivel: 1.8 };
/** O terrível nunca avisa menos que isto (segundos): dá para ver o vermelho e pular ou sair. */
export const AVISO_TERRIVEL_MIN = 1.2;

// RASCUNHO: os nomes das turmas e dos golpes (o Lucas reescreve)
export const TURMAS_DAS_ONDAS: TurmaDasOndas[] = [
  {
    turma: 'fogo: incineradores, cozinheiro e incendiário',
    ids: ['incinerador', 'incinerador-veloz', 'incinerador-lanca-chamas', 'incinerador-duplo', 'cozinheiro-bordo', 'capitao-incinerador', 'pretoriano-incendiario'],
    forte: { nome: 'Soco de brasa' },
    terrivel: { nome: 'Caldeira estourando' },
  },
  {
    turma: 'sombra: apagadores e os pretorianos da noite',
    ids: ['apagador', 'apagador-grande', 'apagador-espiao', 'apagador-aqueduto', 'apagador-colosso', 'pretoriano-noturno', 'pretoriano-noturno-elite', 'pretoriano-eclipse', 'gladiador-sombra'],
    forte: { nome: 'Corte no escuro' },
    terrivel: { nome: 'Poço de sombra' },
  },
  {
    turma: 'legião: soldados, marinheiros, lanceiros e vigias',
    ids: ['marinheiro-ferro', 'pretoriano-batedor', 'marujo-ferro', 'pretoriano-lanceiro', 'guarda-aqueduto', 'pretoriano-lanceiro-elite', 'vigia-noturno', 'vigia-telhado', 'patrulha-catacumba', 'sentinela-cais'],
    forte: { nome: 'Estocada firme' },
    terrivel: { nome: 'Pisão da legião' },
  },
  {
    turma: 'escudos: os guardas de escudo grande',
    ids: ['pretoriano-escudeiro', 'guarda-feira', 'guarda-comporta', 'guarda-cofre'],
    forte: { nome: 'Escudada', dano: 1.2 },
    terrivel: { nome: 'Escudo no chão', dano: 1.7 },
  },
  {
    turma: 'chefes de turma: capatazes, sargentos e veteranos',
    ids: ['capataz', 'contramestre-ferro', 'patrulha-sargento', 'feirante-chefe', 'imediato-ferro', 'vigia-chefe', 'pretoriano-veterano', 'centuriao-de-aco'],
    forte: { nome: 'Bastão de comando' },
    terrivel: { nome: 'Grito de comando' },
  },
  {
    turma: 'atiradores: besta, arpão, canhão e arco',
    ids: ['marinheiro-arpao', 'marinheiro-canhao', 'pretoriano-besteiro', 'estatua-arqueira'],
    forte: { nome: 'Coronhada', dano: 1.2 },
    terrivel: { nome: 'Disparo no chão' },
  },
  {
    turma: 'feras de chão: ratos, gatos e cães',
    ids: ['rato-engrenagem', 'gato-telhado', 'gato-ferro', 'caes-de-ferro'],
    forte: { nome: 'Bote', dano: 1.25 },
    terrivel: { nome: 'Rodopio de garras' },
  },
  {
    turma: 'voadores: os morcegos',
    ids: ['morcego-mecanico', 'morcego-gigante', 'morcego-enxame', 'morcego-aqueduto', 'morcego-eclipse'],
    forte: { nome: 'Mergulho de asa', dano: 1.2 },
    terrivel: { nome: 'Guincho que treme', dano: 1.7 },
  },
  {
    turma: 'água: esgoto, mergulhadores e bichos do rio',
    ids: ['caranguejo-ferro', 'limpador-esgoto', 'jacare-esgoto', 'mergulhador', 'mergulhador-elite', 'tritao-mecanico'],
    forte: { nome: 'Pancada da maré' },
    terrivel: { nome: 'Redemoinho' },
  },
  {
    turma: 'máquinas: autômatos, estátua e sucata',
    ids: ['feirante-automato', 'estatua-viva', 'coveiro-mecanico', 'gladiador-de-sucata'],
    forte: { nome: 'Martelada' },
    terrivel: { nome: 'Superaquecer', dano: 1.9 },
  },
  {
    turma: 'sacerdotes',
    ids: ['sacerdote-bronze', 'sacerdote-incenso', 'sacerdote-supremo'],
    forte: { nome: 'Cajado sagrado' },
    terrivel: { nome: 'Círculo de incenso' },
  },
  {
    turma: 'arena: gladiadores, chicote e carcereiros',
    ids: ['guarda-chicote', 'valentao-celas', 'carcereiro-noturno', 'retiario-mecanico', 'dimaquero', 'mirmilao-bronze', 'campeao-naval', 'campeao-sombrio', 'cacador-aprendiz'],
    forte: { nome: 'Golpe de campeão' },
    terrivel: { nome: 'Roda da arena' },
  },
];

// RASCUNHO: os que se destacam têm o forte e o terrível só deles (o Lucas reescreve)
export const PESADOS_PROPRIOS_ONDAS: Record<string, { forte: PesadoDaTurma; terrivel: PesadoDaTurma }> = {
  'rato-rei': { forte: { nome: 'Mordida real', dano: 1.3 }, terrivel: { nome: 'Chamado dos ratos' } },
  'jacare-rei': { forte: { nome: 'Bocada do rei', dano: 1.4 }, terrivel: { nome: 'Rolada do rei', dano: 1.9 } },
  'touro-bronze': { forte: { nome: 'Chifrada', dano: 1.4 }, terrivel: { nome: 'Estouro do touro', dano: 1.9 } },
  'guardiao-nucleo': { forte: { nome: 'Punho do núcleo', dano: 1.3 }, terrivel: { nome: 'Descarga do núcleo' } },
  'sombra-cassius': { forte: { nome: 'Escudada sombria' }, terrivel: { nome: 'Muralha sombria' } },
  'sombra-octavius': { forte: { nome: 'Tridente sombrio' }, terrivel: { nome: 'Rede sombria' } },
  'sombra-helios': { forte: { nome: 'Espelho sombrio' }, terrivel: { nome: 'Sol apagado' } },
};

/** O forte e o terrível deste comum nas Ondas (undefined: não é um comum das Ondas). */
export function pesadosDaOnda(id: string): { forte: Required<PesadoDaTurma>; terrivel: Required<PesadoDaTurma>; turma: string } | undefined {
  const proprio = PESADOS_PROPRIOS_ONDAS[id];
  const t = proprio ? { turma: id, ...proprio } : TURMAS_DAS_ONDAS.find((g) => g.ids.includes(id));
  if (!t) return undefined;
  return {
    turma: t.turma,
    forte: { nome: t.forte.nome, dano: t.forte.dano ?? DANO_PADRAO.forte },
    terrivel: { nome: t.terrivel.nome, dano: t.terrivel.dano ?? DANO_PADRAO.terrivel },
  };
}

/**
 * A CURVA DO FORTE E DO TERRÍVEL NAS ONDAS (n = a onda; 0 é o treino; 1 a 20 os comuns; depois os chefões).
 * Cada par [começo, fim] vai do começo (na primeira onda em que aparece) até o fim (na onda 20, e daí em diante).
 * - primeiro: quantos segundos depois de entrar ele pode soltar o primeiro; cada: o tempo entre um e outro dele;
 * - arena: depois de um pesado de qualquer um, quanto tempo a arena inteira espera para o próximo forte (e, depois
 *   de um terrível, para o próximo terrível): com 4 na arena, não vira chuva de pesados;
 * - aviso: quanto tempo ele brilha antes de bater; forca: quanto do dano da turma ele tira (menos nas primeiras).
 * Antes da onda do terrível, nem a memória responde com ele (vem o forte no lugar).
 */
export const RITMO_ONDAS = {
  /** A primeira onda com forte (a 1 e o treino não têm) e a primeira com terrível. */
  forteDesde: 3,
  terrivelDesde: 7,
  forte: { primeiro: [24, 7], cada: [40, 12], arena: [24, 5], aviso: [1.1, 0.85], forca: [0.75, 1] },
  terrivel: { primeiro: [30, 16], cada: [60, 30], arena: [50, 18], aviso: [1.6, 1.3], forca: [0.75, 1] },
  /** A onda em que a curva chega ao fim. */
  ate: 20,
} as const;

export interface RitmoPesado {
  primeiro: number;
  cada: number;
  arena: number;
  aviso: number;
  forca: number;
}
const entre = ([a, b]: readonly [number, number], f: number) => a + (b - a) * f;
function ritmo(r: (typeof RITMO_ONDAS)['forte'] | (typeof RITMO_ONDAS)['terrivel'], desde: number, n: number): RitmoPesado {
  const f = Math.max(0, Math.min(1, (n - desde) / Math.max(1, RITMO_ONDAS.ate - desde)));
  const q = (x: number) => Math.round(x * 100) / 100;
  return { primeiro: q(entre(r.primeiro, f)), cada: q(entre(r.cada, f)), arena: q(entre(r.arena, f)), aviso: q(entre(r.aviso, f)), forca: q(entre(r.forca, f)) };
}

/** O ritmo do forte e do terrível dos comuns na onda n (sem o campo: aquele não vem nesta onda). */
export function ritmoPesadoDaOnda(n: number): { forte?: RitmoPesado; terrivel?: RitmoPesado } {
  const out: { forte?: RitmoPesado; terrivel?: RitmoPesado } = {};
  if (n >= RITMO_ONDAS.forteDesde) out.forte = ritmo(RITMO_ONDAS.forte, RITMO_ONDAS.forteDesde, n);
  if (n >= RITMO_ONDAS.terrivelDesde) {
    const t = ritmo(RITMO_ONDAS.terrivel, RITMO_ONDAS.terrivelDesde, n);
    out.terrivel = { ...t, aviso: Math.max(AVISO_TERRIVEL_MIN, t.aviso) };
  }
  return out;
}
