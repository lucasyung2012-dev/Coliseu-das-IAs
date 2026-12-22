import type { IaId } from '../personagens';
import type { ArvoreSave } from './arvore';
import { ATRIBUTOS_INICIAIS, type AtributosLuta, type Estilo, type Tecnica } from './luta';

/** O jeito de lutar de cada gladiador (Cassius guardião, Octavius estrategista, Helios vidente). */
export const ESTILO_DA_IA: Record<IaId, Estilo> = { claude: 'guardiao', chatgpt: 'estrategista', gemini: 'vidente' };

/**
 * Saves do modo História (docs/HISTORIA.md). Quantos o jogador quiser; cada save é
 * uma história com um gladiador. Ficam dentro do Progresso, então vão junto com a
 * conta da nuvem (Google Drive ou Dropbox). O jogo salva sozinho no começo de cada cena.
 * A partir do Capítulo 3 (o Ludus), o save guarda também os atributos, os golpes
 * aprendidos com o Brutus, as peças de máquina e o equipamento do ferreiro.
 */
export interface SaveHistoria {
  id: string;
  gladiador: IaId;
  /** Capítulo atual (1 a 7; o 7 é o final) e a cena dentro dele (índice no roteiro do capítulo). */
  capitulo: number;
  cena: number;
  /** Capítulos terminados. */
  concluidos: number[];
  criadoEm: string;
  atualizadoEm: string;
  /** Treinos de atributo (+1 cada): força, defesa, vida e carisma. */
  treinos?: Partial<Record<Treino, number>>;
  /** Treinos feitos, por capítulo ("3:forca"), para cada um valer uma vez por visita ao Ludus. */
  feitos?: string[];
  tecnicas?: Tecnica[];
  pecas?: number;
  equipamento?: Equipamento[];
  /** O que o jogador escolheu nas ESCOLHAS do capítulo (ex.: a rota no Mercado das Engrenagens). */
  escolhas?: Record<string, string>;
  /** O capítulo secreto, Os Três (os três gladiadores juntos; o `gladiador` é só quem começa). */
  secreto?: boolean;
  /** A HISTÓRIA ÚNICA (versão 2, 22/11/2026): os três juntos; `capitulo` é o ato. */
  unica?: boolean;
  /** Save do MODO TESTE (criado pelo Lucas para testar): não conta para prêmios. */
  teste?: boolean;
  /** A melhor nota da plateia (1 a 7) em cada chefão já vencido. */
  notas?: Record<string, number>;
  /** Quantas vezes caiu (e levantou) em cada luta vencida, pelo id do inimigo (o pior dia fica). As falas que lembram usam. */
  quedas?: Record<string, number>;
  /** As lembranças que os personagens já comentaram (lembrancas.ts): cada uma aparece uma vez. */
  lembrou?: string[];
  /** Já viu a explicação das notas. */
  notaVista?: boolean;
  /** Os bairros vivos de Roma: segredos achados e pedidos feitos (pelo id do bairro). */
  roma?: { segredos?: string[]; pedidos?: string[]; foragidos?: string[]; missoes?: string[] };
  /** A ÁRVORE de cada gladiador na forja do Ludus (arvore.ts): os degraus comprados e as escolhas. */
  arvore?: ArvoreSave;
  /** As PEÇAS RARAS dos chefões ("fornalha", e "fornalha+" pela revanche com nota 5 ou mais) e quantas já foram usadas. */
  raras?: string[];
  /** A PEÇA DO CHEFÃO que cada gladiador está VESTINDO (29/11/2026): aparece no ombro dele. */
  vestidas?: Partial<Record<'cassius' | 'octavius' | 'helios', string>>;
  /** OS EMBLEMAS (29/11/2026): até 2 peças raras equipadas em cada gladiador, cada uma com um poder. */
  emblemas?: Partial<Record<'cassius' | 'octavius' | 'helios', string[]>>;
  rarasGastas?: number;
  /** O Ludus melhor (28/11/2026): a melhor medalha do revezamento (1 a 3) e os desafios do Brutus já cobrados. */
  ludus?: { medalha?: number; desafios?: string[]; revividos?: Record<string, string> };
  /** O QUADRO DE DESAFIOS DO BRUTUS (desafios.ts): a semana, a contagem das lutas e os desafios já pagos. */
  quadro?: { semana: string; conta: Record<string, number>; pagos: string[] };
  /** AS ONDAS DO COLISEU (ondasColiseu.ts): o recorde de ondas vencidas e o dia de verdade em que as peças já vieram. */
  ondas?: { recorde: number; dia?: string };
  /** Versão da ordem das cenas (2 = capítulo 1 do Cassius com o treino no começo; 3 = a fuga do mercado no capítulo 2). */
  ordem?: number;
}

export type Treino = 'forca' | 'defesa' | 'vida' | 'carisma';
export type Equipamento = 'bracelete' | 'escudo-reforcado' | 'capa-vermelha' | 'peitoral' | 'elmo-brutus';

/** O que o ferreiro faz com as peças de máquina (só vale na História). */
export const FERREIRO: { id: Equipamento; nome: string; icone: string; custo: number; efeito: string }[] = [
  { id: 'bracelete', nome: 'Bracelete de bronze', icone: 'corrente', custo: 6, efeito: '+1 Força' },
  { id: 'escudo-reforcado', nome: 'Escudo reforçado', icone: 'escudo', custo: 8, efeito: '+1 Defesa' },
  { id: 'capa-vermelha', nome: 'Capa vermelha', icone: 'capa', custo: 8, efeito: '+1 Carisma (a plateia te ama)' },
  { id: 'peitoral', nome: 'Peitoral de engrenagens', icone: 'engrenagem', custo: 12, efeito: '+20 Vida' },
];

/** Caminhos que já dá para jogar. */
export const CAMINHOS_ABERTOS: IaId[] = ['claude', 'chatgpt', 'gemini'];

export const NOME_DO_CAMINHO: Record<IaId, string> = {
  claude: 'Os Livros Não Queimam',
  chatgpt: 'Plano B',
  gemini: 'As Três Estrelas',
};

export function criarSave(gladiador: IaId, agora = new Date()): SaveHistoria {
  const quando = agora.toISOString();
  return { id: `h-${agora.getTime()}-${Math.random().toString(36).slice(2, 6)}`, gladiador, capitulo: 1, cena: 0, concluidos: [], criadoEm: quando, atualizadoEm: quando, ordem: ORDEM_ATUAL };
}

/** O save da história única (os três juntos, em construção). */
export function criarSaveUnica(agora = new Date()): SaveHistoria {
  return { ...criarSave('claude', agora), unica: true };
}

/** O save do capítulo secreto: abre pela grade escondida, com os três pedaços da chave. */
export function criarSaveSecreto(agora = new Date()): SaveHistoria {
  return { ...criarSave('claude', agora), secreto: true };
}

/**
 * 22/11/2026: o capítulo 1 do Cassius mudou de ordem (a luta de treino veio para o começo
 * e entrou a cena do alçapão). Save antigo: a cena antiga vira a cena nova equivalente.
 */
const ORDEM_NOVA_CAP1_CASSIUS = [0, 1, 2, 5, 6, 8, 9, 3, 4, 10, 11, 12];
export function ajustarOrdem(s: SaveHistoria): SaveHistoria {
  const ordem = s.ordem ?? 1;
  if (ordem >= ORDEM_ATUAL) return s;
  const cassius = s.gladiador === 'claude' && !s.secreto && !s.unica;
  let cena = s.cena;
  if (ordem < 2 && cassius && s.capitulo === 1) cena = ORDEM_NOVA_CAP1_CASSIUS[cena] ?? cena + 1;
  // 3: a fuga do mercado entrou no capítulo 2 antes da luta no mercado (que era a cena 6).
  if (ordem < 3 && cassius && s.capitulo === 2 && cena >= 6) cena += 1;
  // 4: os túneis alagados entraram no capítulo 4 logo depois da descida (antes da cena 2).
  if (ordem < 4 && cassius && s.capitulo === 4 && cena >= 2) cena += 1;
  // 5: o caminho até a tribuna entrou no capítulo 5 depois do Fórum (antes da cena 3).
  if (ordem < 5 && cassius && s.capitulo === 5 && cena >= 3) cena += 1;
  // 6: a fuga pelos barcos entrou no capítulo 1 do Octavius depois do alarme (antes da cena 15).
  if (ordem < 6 && s.gladiador === 'chatgpt' && !s.secreto && s.capitulo === 1 && cena >= 15) cena += 1;
  // 7: o convés na tempestade entrou no capítulo 2 do Octavius (antes da cena 10).
  if (ordem < 7 && s.gladiador === 'chatgpt' && !s.secreto && s.capitulo === 2 && cena >= 10) cena += 1;
  // 8: uma fase para cada caminho do capítulo 4 do Octavius (antes das cenas 4, 9 e 14).
  if (ordem < 8 && s.gladiador === 'chatgpt' && !s.secreto && s.capitulo === 4) cena += (cena >= 4 ? 1 : 0) + (cena >= 9 ? 1 : 0) + (cena >= 14 ? 1 : 0);
  // 9: a abordagem entrou no capítulo 5 do Octavius (antes da cena 6).
  if (ordem < 9 && s.gladiador === 'chatgpt' && !s.secreto && s.capitulo === 5 && cena >= 6) cena += 1;
  // 10: a Naumaquia entrou no capítulo 6 do Octavius (antes da cena 3).
  if (ordem < 10 && s.gladiador === 'chatgpt' && !s.secreto && s.capitulo === 6 && cena >= 3) cena += 1;
  // 11: as fases do Helios (capítulos 1, 2, 4, 5 e 6).
  if (ordem < 11 && s.gladiador === 'gemini' && !s.secreto) {
    const antesDe: Record<number, number> = { 1: 9, 2: 12, 4: 12, 5: 9, 6: 12 };
    const corte = antesDe[s.capitulo];
    if (corte !== undefined && cena >= corte) cena += 1;
  }
  return { ...s, cena, ordem: ORDEM_ATUAL };
}
/** A versão atual da ordem das cenas (save novo já nasce nela). */
export const ORDEM_ATUAL = 13;

/** Avança o save para uma cena (ou para o próximo capítulo, marcando o atual como concluído). */
export function avancarSave(s: SaveHistoria, capitulo: number, cena: number, agora = new Date()): SaveHistoria {
  const concluidos = capitulo > s.capitulo && !s.concluidos.includes(s.capitulo) ? [...s.concluidos, s.capitulo] : s.concluidos;
  return { ...s, capitulo, cena, concluidos, atualizadoEm: agora.toISOString() };
}

/** Os atributos de luta do save: base + treinos + equipamento + golpes aprendidos. */
export function atributosDoSave(s: SaveHistoria): AtributosLuta {
  const t = s.treinos ?? {};
  const eq = s.equipamento ?? [];
  const tem = (e: Equipamento) => (eq.includes(e) ? 1 : 0);
  return {
    vida: ATRIBUTOS_INICIAIS.vida + (t.vida ?? 0) * 10 + tem('peitoral') * 20 + tem('elmo-brutus') * 20,
    forca: ATRIBUTOS_INICIAIS.forca + (t.forca ?? 0) + tem('bracelete'),
    defesa: ATRIBUTOS_INICIAIS.defesa + (t.defesa ?? 0) + tem('escudo-reforcado') + tem('elmo-brutus'),
    carisma: ATRIBUTOS_INICIAIS.carisma + (t.carisma ?? 0) + tem('capa-vermelha'),
    tecnicas: s.tecnicas ?? [],
    estilo: ESTILO_DA_IA[s.gladiador],
  };
}

/** Terminou um treino de atributo no Ludus (vale uma vez por capítulo). */
export function treinar(s: SaveHistoria, treino: Treino): SaveHistoria {
  const chave = `${s.capitulo}:${treino}`;
  if (s.feitos?.includes(chave)) return s;
  return { ...s, treinos: { ...s.treinos, [treino]: (s.treinos?.[treino] ?? 0) + 1 }, feitos: [...(s.feitos ?? []), chave] };
}

export const treinoFeito = (s: SaveHistoria, treino: Treino | Tecnica) => (s.feitos ?? []).includes(`${s.capitulo}:${treino}`) || (s.tecnicas ?? []).includes(treino as Tecnica);

export function aprender(s: SaveHistoria, t: Tecnica): SaveHistoria {
  return (s.tecnicas ?? []).includes(t) ? s : { ...s, tecnicas: [...(s.tecnicas ?? []), t] };
}

/** Achou um segredo ou fez um pedido num bairro de Roma (id "roma-segredo-x" ou "roma-pedido-x"): guarda e dá as peças. */
export function achouEmRoma(s: SaveHistoria, id: string): SaveHistoria {
  const m = /^roma-(segredo|pedido)-(.+)$/.exec(id);
  if (!m) return s;
  const tipo = m[1] === 'segredo' ? 'segredos' : 'pedidos';
  const bairro = m[2]!;
  const ja = s.roma?.[tipo] ?? [];
  if (ja.includes(bairro)) return s;
  return { ...s, pecas: (s.pecas ?? 0) + (tipo === 'segredos' ? 3 : 5), roma: { ...s.roma, [tipo]: [...ja, bairro] } };
}

/** Achou um foragido em Roma à noite (id "foragido-x"): guarda e dá 5 peças (uma vez cada). */
export function acharForagido(s: SaveHistoria, id: string): SaveHistoria {
  if (!id.startsWith('foragido-')) return s;
  const ja = s.roma?.foragidos ?? [];
  if (ja.includes(id)) return s;
  return { ...s, pecas: (s.pecas ?? 0) + 5, roma: { ...s.roma, foragidos: [...ja, id] } };
}

/**
 * Fez a 2ª ou a 3ª missão de um foragido na Roma nova (id "missao-foragido-x-2", ver roma/missoes.ts): guarda e dá
 * as peças da missão (uma vez cada). Campo novo e opcional: save antigo continua igual.
 */
export function pagarMissao(s: SaveHistoria, id: string, pecas: number): SaveHistoria {
  if (!id.startsWith('missao-') || !(pecas > 0)) return s;
  const ja = s.roma?.missoes ?? [];
  if (ja.includes(id)) return s;
  return { ...s, pecas: (s.pecas ?? 0) + pecas, roma: { ...s.roma, missoes: [...ja, id] } };
}

/** Guarda a nota da plateia (fica a melhor de cada chefão). */
export function guardarNota(s: SaveHistoria, inimigo: string, nota?: number): SaveHistoria {
  if (!nota) return s;
  const antes = s.notas?.[inimigo] ?? 0;
  return { ...s, notaVista: true, notas: { ...s.notas, [inimigo]: Math.max(antes, nota) } };
}

/** O dia de verdade (do aparelho), para as engrenagens da revanche valerem uma vez por dia. */
export function diaDeVerdade(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/**
 * REVIVER UMA LUTA (a Sala das Batalhas, 06/12/2026): quem vence ganha as engrenagens daquele chefão uma vez por
 * dia de verdade (o dia do jogo não serve: dormindo, ele passa em segundos). Perder não dá nada.
 */
export function pecasDaRevanche(s: SaveHistoria, chefe: string, pecas: number, hoje = diaDeVerdade()): SaveHistoria {
  if (!pecas || s.ludus?.revividos?.[chefe] === hoje) return s;
  return { ...s, pecas: (s.pecas ?? 0) + pecas, ludus: { ...s.ludus, revividos: { ...s.ludus?.revividos, [chefe]: hoje } } };
}

/** Guarda quantas vezes caiu numa luta que venceu (fica o maior número). */
export function guardarQuedas(s: SaveHistoria, inimigo: string, quedas?: number): SaveHistoria {
  if (!quedas) return s;
  const antes = s.quedas?.[inimigo] ?? 0;
  return quedas > antes ? { ...s, quedas: { ...s.quedas, [inimigo]: quedas } } : s;
}

/** O treino do revezamento: guarda a melhor medalha (1 bronze, 2 prata, 3 ouro). */
export function ganharMedalha(s: SaveHistoria, m: number): SaveHistoria {
  if ((s.ludus?.medalha ?? 0) >= m) return s;
  return { ...s, ludus: { ...s.ludus, medalha: m } };
}

/** O desafio do Brutus cumprido: as peças entram uma vez só. */
export function cobrarDesafio(s: SaveHistoria, id: string, pecas: number): SaveHistoria {
  if ((s.ludus?.desafios ?? []).includes(id)) return s;
  return { ...s, pecas: (s.pecas ?? 0) + pecas, ludus: { ...s.ludus, desafios: [...(s.ludus?.desafios ?? []), id] } };
}

export function ganharPecas(s: SaveHistoria, n: number): SaveHistoria {
  return { ...s, pecas: (s.pecas ?? 0) + n };
}

/** O ferreiro forja uma peça de equipamento (se der e se ainda não tiver). */
export function forjar(s: SaveHistoria, id: Equipamento): SaveHistoria {
  const item = FERREIRO.find((f) => f.id === id);
  const eq = s.equipamento ?? [];
  if (!item || eq.includes(id) || (s.pecas ?? 0) < item.custo) return s;
  return { ...s, pecas: (s.pecas ?? 0) - item.custo, equipamento: [...eq, id] };
}

export function ganharEquipamento(s: SaveHistoria, id: Equipamento): SaveHistoria {
  const eq = s.equipamento ?? [];
  return eq.includes(id) ? s : { ...s, equipamento: [...eq, id] };
}
