import type { EstadoAcao } from '@/game/acao/motor';
import type { Falante } from './roteiro';
import { avisarMudancaRoma } from '@/game/dadosRoma';

/**
 * OS TUTORIAIS (07/12/2026, o Lucas: "tudo que a gente for fazer, pegar engrenagem ou até outras batalhas, tem
 * que ter algum tutorial, alguém explicando"). Cada coisa nova tem alguém que explica, uma vez só:
 *
 * - AULA NA LUTA: um professor fala no canto da tela e espera o jogador FAZER (andar, bater, defender...).
 *   Passa sozinho quando o jogador fez, ou depois de um tempo se for só um aviso.
 * - AULA NO MENU: no quadro do Brutus, na forja, na mochila: um balão com o rosto, toque para seguir.
 *
 * O que já foi explicado fica no save (`tutoriais`), para não repetir. As falas são rascunho (o Lucas reescreve).
 */

export interface PassoAula {
  quem: Falante;
  nome: string;
  texto: string;
  /** Passa quando isto acontecer (o jogador fez). Sem isto, passa depois de `dura` segundos. */
  feito?: (s: EstadoAcao, comeco: EstadoAcao) => boolean;
  /** Segundos até passar sozinho (se `feito` existir, é o tempo máximo de espera). */
  dura?: number;
  /** O professor reage quando o jogador erra (o texto troca por um instante): os tipos de evento e a fala. */
  erros?: { tipos: string[]; texto: string }[];
}

export interface AulaLuta {
  id: string;
  /** Começa quando isto for verdade (sem isto, começa junto com a luta). */
  comeca?: (s: EstadoAcao) => boolean;
  passos: PassoAula[];
}

export interface FalaAula {
  quem: Falante;
  nome: string;
  texto: string;
}

/** Aconteceu um evento deste tipo desde o começo do passo? */
const teve = (s: EstadoAcao, c: EstadoAcao, ...tipos: string[]) => s.eventos.some((e) => e.t >= c.t && tipos.includes(e.tipo));

const brutus = (texto: string, feito?: PassoAula['feito'], dura?: number): PassoAula => ({ quem: 'brutus', nome: 'Brutus', texto, feito, dura });

/** AS ONDAS DO COLISEU, a primeira vez: o Brutus na beira da arena, durante a onda de treino. */
export const AULA_ONDAS: AulaLuta = {
  id: 'ondas',
  comeca: (s) => s.onda === 0,
  passos: [
    brutus('Escuta aqui. Esta arena é redonda e tem fundo. Anda para cima e para baixo, sente o chão.', (s, c) => Math.abs((s.heroi.z ?? 0) - (c.heroi.z ?? 0)) > 2 || Math.abs(s.heroi.x - c.heroi.x) > 3, 14),
    brutus('Agora bate num deles. Chega perto: o golpe de perto só pega quem está na sua linha.', (s, c) => teve(s, c, 'acerto'), 18),
    brutus('Viu um deles brilhar? Vai atacar. Defende na hora, ou sai da frente.', (s, c) => teve(s, c, 'bloqueio', 'perfeito', 'esquivou'), 16),
    brutus('Olha a barra azul, a dos pulmões: é o FÔLEGO. Pular, esquivar, golpe forte e segurar pancada no escudo gastam. Para um instante que ele volta.', undefined, 9),
    brutus('Gastou tudo? Fica CANSADO: lento, sem pulo, sem esquiva, e a guarda quebra. Gladiador esperto respira antes de acabar.', undefined, 8),
    brutus('Aqui ninguém deixa engrenagem no chão. Quem paga é a arena: uma por onda vencida, uma vez por dia.', undefined, 8),
    brutus('Só dois atacam de cada vez. Os outros ficam rondando, esperando a vez. Fica de olho neles.', undefined, 7),
    brutus('Cansou de um? Troca de gladiador. Cada um luta de um jeito.', (s, c) => teve(s, c, 'troca'), 9),
    brutus('E a plateia gosta de show. Defesa perfeita, empurrão, golpe bonito: escuta o grito.', undefined, 6),
    brutus('Depois do treino vem onda atrás de onda. Só acaba quando você cair. Vai!', undefined, 5),
  ],
};

/** A PRIMEIRA LUTA DE AÇÃO (fora dos treinos): o Brutus explica o básico no canto, enquanto a luta anda. */
export const AULA_LUTA: AulaLuta = {
  id: 'luta',
  passos: [
    brutus('Primeira luta de verdade. Respira. Anda para chegar perto dele.', (s, c) => Math.abs(s.heroi.x - c.heroi.x) > 1.5 || Math.abs((s.heroi.z ?? 0) - (c.heroi.z ?? 0)) > 1.5, 10),
    brutus('Bate! Segurando o golpe, ele sai forte.', (s, c) => teve(s, c, 'acerto'), 14),
    brutus('Quando ele brilhar, defende. Na hora certinha, é defesa PERFEITA.', (s, c) => teve(s, c, 'bloqueio', 'perfeito', 'esquivou'), 16),
    brutus('E olha o FÔLEGO, a barra azul. Pulou e esquivou demais, cansa: fica lento e a guarda quebra. Respira um pouco que ele volta.', undefined, 9),
    brutus('Bater e defender enche o seu Ânimo. Cheio, solta o ESPECIAL.', (s, c) => teve(s, c, 'especial'), 12),
  ],
};

/** A PRIMEIRA ENGRENAGEM numa luta qualquer da história: o Brutus avisa o que fazer com ela. */
export const AULA_ENGRENAGEM: AulaLuta = {
  id: 'engrenagem',
  comeca: (s) => (s.pecas?.length ?? 0) > 0,
  passos: [
    brutus('Caiu engrenagem! Pega antes que ela suma: passa por cima.', (s, c) => teve(s, c, 'peca'), 8),
    brutus('Vai tudo para a sua mochila. Com engrenagem, o ferreiro do Ludus faz golpe novo.', undefined, 6),
  ],
};

/** O QUADRO DO BRUTUS, a primeira vez. */
export const AULA_QUADRO: FalaAula[] = [
  { quem: 'brutus', nome: 'Brutus', texto: 'Este é o meu quadro. Toda semana eu prego três desafios novos aqui.' },
  { quem: 'brutus', nome: 'Brutus', texto: 'Cada desafio pede uma coisa: vencer tantas lutas, defender tantas vezes. A conta anda sozinha em toda luta: história, treino da forja e sala das batalhas.' },
  { quem: 'brutus', nome: 'Brutus', texto: 'Completou? Volta aqui e toca no desafio para receber. Eu pago em engrenagens. Quando a semana vira, desafio novo.' },
];

/** A FORJA, a primeira vez: o Mestre Taurino, o ferreiro. */
export const AULA_FORJA: FalaAula[] = [
  { quem: 'povo', nome: 'Mestre Taurino', texto: 'Ah, clientes. Aqui eu faço golpe novo com as engrenagens que vocês trazem da luta.' },
  { quem: 'povo', nome: 'Mestre Taurino', texto: 'Cada gladiador tem a sua árvore. Escolhe um degrau, paga as engrenagens, e eu forjo. Os degraus de cima pedem peça rara de chefão.' },
  { quem: 'povo', nome: 'Mestre Taurino', texto: 'Depois de forjar, tem um treino rápido para aprender o golpe. E as peças raras também viram emblema: cada gladiador usa dois.' },
];

/** A MOCHILA, a primeira vez. */
export const AULA_MOCHILA: FalaAula[] = [
  { quem: 'brutus', nome: 'Brutus', texto: 'Essa é a mochila. Tudo que vocês carregam está aqui: o caderno, as peças, os emblemas e o equipamento.' },
  { quem: 'brutus', nome: 'Brutus', texto: 'Toca nas abas de cima para trocar. Emblema dá para colocar e tirar aqui mesmo.' },
];

/**
 * O que já foi explicado fica numa CHAVE PRÓPRIA do aparelho, fora dos saves (não mexe em save nenhum):
 * cada explicação aparece uma vez em cada aparelho.
 */
const CHAVE = 'coliseu-tutoriais-vistos';
export function aulasVistas(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
export const jaViu = (id: string) => aulasVistas().includes(id);
export function marcarAula(id: string) {
  try {
    const v = aulasVistas();
    if (!v.includes(id)) localStorage.setItem(CHAVE, JSON.stringify([...v, id]));
    avisarMudancaRoma();
  } catch {
    /* sem armazenamento: explica de novo na próxima vez */
  }
}
/** As aulas da luta que ainda faltam ver. */
export const aulasQueFaltam = (aulas: AulaLuta[]) => {
  const v = aulasVistas();
  return aulas.filter((a) => !v.includes(a.id));
};

/** O passo da aula agora: anda pelos passos conforme o jogador faz (ou o tempo passa). Puro, para testar. */
export interface AndamentoAula {
  passo: number;
  comeco: EstadoAcao;
}
export function andarAula(aula: AulaLuta, a: AndamentoAula | null, s: EstadoAcao): AndamentoAula | null {
  if (!a) return !aula.comeca || aula.comeca(s) ? { passo: 0, comeco: s } : null;
  const p = aula.passos[a.passo];
  if (!p) return a;
  const tempo = s.t - a.comeco.t;
  const fez = p.feito?.(s, a.comeco) ?? false;
  // um aviso fica pelo menos 2,5 s na tela, mesmo se o jogador já fez (dá tempo de ler)
  if ((fez && tempo > 2.5) || tempo > (p.dura ?? 6)) return { passo: a.passo + 1, comeco: s };
  return a;
}
/** O jogador acabou de errar neste passo (nos últimos 1,8 s)? A fala do professor para isso, ou nada. Puro. */
export function erroDoPasso(p: PassoAula | undefined, s: EstadoAcao, comeco: EstadoAcao): string | null {
  if (!p?.erros?.length) return null;
  let ultimo: { t: number; texto: string } | null = null;
  for (const e of s.eventos) {
    if (e.t < comeco.t || s.t - e.t > 1.8) continue;
    const err = p.erros.find((x) => x.tipos.includes(e.tipo));
    if (err && (!ultimo || e.t >= ultimo.t)) ultimo = { t: e.t, texto: err.texto };
  }
  return ultimo?.texto ?? null;
}
export const aulaAcabou = (aula: AulaLuta, a: AndamentoAula | null) => !!a && a.passo >= aula.passos.length;
