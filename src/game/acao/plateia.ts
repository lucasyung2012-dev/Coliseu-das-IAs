/**
 * A PLATEIA DO COLISEU (as Ondas, 10/12/2026, o pedido do Lucas: "plateia com gritos, aplausos e ola + detalhar a
 * arena. Sem jogar coisas"). A cabeça da plateia, sem desenho e sem som: recebe o que aconteceu na luta (os
 * eventos, a onda que acabou, o chefão que entrou) e devolve como a plateia reage (o que a arquibancada faz) e o
 * que ela grita (os sons). A plateia só torce: não joga nada na arena.
 *
 * As reações, da mais forte para a mais fraca (uma mais forte passa por cima de uma mais fraca):
 * - OLA: a onda de gente de pé dando a volta na arquibancada (quando uma onda acaba, um pouco depois das palmas);
 * - EM PÉ: o chefão entrou; todo mundo levanta com os braços para cima e a arena ruge;
 * - APLAUDE: a onda acabou; palmas e braços para cima;
 * - VIBRA: um lance bonito (defesa perfeita, especial, cenário, vários caindo juntos, combo grande); pulam e gritam;
 * - OH: o gladiador apanhou forte; a plateia leva a mão na cabeça ("ohhh");
 * - MURMURA: o resto do tempo, conversando baixinho (o murmúrio de fundo).
 */

export type ReacaoPlateia = 'murmura' | 'oh' | 'vibra' | 'aplaude' | 'empe' | 'ola';
/** Os sons da plateia (os nomes são os do banco de sons do modo História). */
export type SomPlateia = 'murmurio' | 'viva' | 'grito' | 'oh' | 'aplausos' | 'ola' | 'rugido';
/** O que sobe escrito da arquibancada (cada um tem a sua lista de palavras). */
export type GritoPlateia = 'uhu' | 'oh' | 'ola' | 'chefao';

/** A força de cada reação (a mais forte ganha) e quanto ela dura (s). */
export const FORCA: Record<ReacaoPlateia, number> = { murmura: 0, oh: 1, vibra: 2, aplaude: 3, empe: 4, ola: 5 };
export const DURA: Record<ReacaoPlateia, number> = { murmura: 0, oh: 1.2, vibra: 1.1, aplaude: 2, empe: 2.6, ola: 5.8 };

/** Os eventos da luta que fazem a plateia vibrar. */
const BONITOS = new Set(['perfeito', 'especial', 'grade', 'quebrou', 'empurrou', 'fisgou', 'acendeu', 'plateia']);
/** Apanhar com isso (ou mais) de dano de uma vez faz a plateia dizer "ohhh". */
export const DANO_FORTE = 15;
/** Um grito não emenda no outro: espera isso (s) entre um e outro (a ola, as palmas e o rugido não esperam). */
export const ESPERA_SOM = 1.1;
/** De quanto em quanto tempo (s) volta o murmúrio de fundo (um emenda no outro, sem buraco). */
export const MURMURIO_CADA = 3.4;
/** A ola começa um pouquinho depois das palmas. */
export const OLA_DEPOIS = 0.6;
/** Dois (ou mais) caindo dentro desse tempo (s) é um lance bonito. */
const JANELA_QUEDAS = 1.5;

export interface EstadoPlateia {
  reacao: ReacaoPlateia;
  /** Quando a reação começou e até quando vai (no tempo da luta). */
  desde: number;
  ate: number;
  /** Quantas olas já passaram (para a animação recomeçar a cada uma). */
  olas: number;
  /** O último evento da luta que a plateia já viu. */
  vistoEv: number;
  /** O último tempo visto (se voltar para trás, a luta recomeçou: a plateia também). */
  tVisto: number;
  ultimoSom: number;
  ultimoMurmurio: number;
  /** Quando a próxima ola vai começar (depois das palmas). */
  olaEm: number | null;
  /** A onda estava em andamento no quadro anterior (para pegar o momento em que ela acaba). */
  emOnda: boolean;
  /** O último múltiplo de 10 do combo que já foi festejado. */
  comboFesta: number;
  /** Quando caíram os últimos inimigos (para os vários caindo juntos). */
  quedas: number[];
  /** O chefão que já foi recebido em pé (para não rugir de novo pelo mesmo). */
  chefaoVisto: string | null;
}

export interface EntradaPlateia {
  t: number;
  eventos: readonly { id: number; tipo: string; t: number; valor?: number }[];
  /** Não nulo enquanto a arena espera a próxima onda (a onda de agora acabou). */
  proximaOndaEm: number | null | undefined;
  combo: number;
  /** O chefão que está entrando agora (a chave da entrada), se tiver. */
  chefao?: string | null;
}

export interface SaidaPlateia {
  sons: SomPlateia[];
  gritos: GritoPlateia[];
}

export function novaPlateia(t = 0): EstadoPlateia {
  return { reacao: 'murmura', desde: t, ate: t, olas: 0, vistoEv: 0, tVisto: t, ultimoSom: -99, ultimoMurmurio: -99, olaEm: null, emOnda: true, comboFesta: 0, quedas: [], chefaoVisto: null };
}

/** A reação de agora (passou do tempo, volta a murmurar). */
export function reacaoAgora(p: EstadoPlateia, t: number): ReacaoPlateia {
  return t < p.ate ? p.reacao : 'murmura';
}

/** Um passo da plateia: muda o estado `p` e devolve os sons e os gritos deste quadro. */
export function passoPlateia(p: EstadoPlateia, e: EntradaPlateia): SaidaPlateia {
  const { t } = e;
  const sons: SomPlateia[] = [];
  const gritos: GritoPlateia[] = [];
  // a luta recomeçou (tentar de novo): a plateia também
  const ultimoId = e.eventos.length ? e.eventos[e.eventos.length - 1]!.id : 0;
  if (t < p.tVisto - 0.5 || (e.eventos.length > 0 && ultimoId < p.vistoEv)) Object.assign(p, novaPlateia(t), { vistoEv: 0 });
  p.tVisto = t;

  const reagir = (r: ReacaoPlateia, som: SomPlateia | null, grito: GritoPlateia | null, forcaSom = false) => {
    const atual = reacaoAgora(p, t);
    if (FORCA[r] >= FORCA[atual]) {
      p.reacao = r;
      p.desde = t;
      p.ate = t + DURA[r];
      if (r === 'ola') p.olas += 1;
    }
    if (som && (forcaSom || t - p.ultimoSom >= ESPERA_SOM)) {
      p.ultimoSom = t;
      sons.push(som);
      if (grito) gritos.push(grito);
    }
  };

  // os eventos novos
  let bonito = false;
  let forte = false;
  let caidos = 0;
  for (const ev of e.eventos) {
    if (ev.id <= p.vistoEv) continue;
    if (BONITOS.has(ev.tipo)) bonito = true;
    else if (ev.tipo === 'dano' && (ev.valor ?? 0) >= DANO_FORTE) forte = true;
    else if (ev.tipo === 'caiu') {
      p.quedas.push(ev.t);
      caidos++;
    }
  }
  p.vistoEv = Math.max(p.vistoEv, ultimoId);
  p.quedas = p.quedas.filter((q) => t - q <= JANELA_QUEDAS);

  // o chefão entrou: todo mundo de pé, e a arena ruge
  if (e.chefao && e.chefao !== p.chefaoVisto) {
    p.chefaoVisto = e.chefao;
    reagir('empe', 'rugido', 'chefao', true);
  }
  // a onda acabou: palmas agora, a ola daqui a pouco
  const acabou = e.proximaOndaEm !== null && e.proximaOndaEm !== undefined;
  if (acabou && p.emOnda) {
    p.emOnda = false;
    reagir('aplaude', 'aplausos', 'uhu', true);
    p.olaEm = t + OLA_DEPOIS;
  } else if (!acabou) p.emOnda = true;
  if (p.olaEm !== null && t >= p.olaEm) {
    p.olaEm = null;
    reagir('ola', 'ola', 'ola', true);
  }
  // o lance bonito, vários caindo juntos, o combo grande
  const combo10 = Math.floor(e.combo / 10);
  if (combo10 < p.comboFesta) p.comboFesta = combo10;
  const festaCombo = combo10 > p.comboFesta;
  if (festaCombo) p.comboFesta = combo10;
  if (bonito || festaCombo || (caidos > 0 && p.quedas.length >= 2)) reagir('vibra', 'grito', 'uhu');
  else if (caidos > 0) reagir('vibra', 'viva', null);
  // apanhou forte: "ohhh"
  if (forte) reagir('oh', 'oh', 'oh');
  // o murmúrio de fundo, sempre (baixinho)
  if (t - p.ultimoMurmurio >= MURMURIO_CADA) {
    p.ultimoMurmurio = t;
    sons.push('murmurio');
  }
  return { sons, gritos };
}
