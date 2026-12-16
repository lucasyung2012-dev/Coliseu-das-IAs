import { ESPACOS_DA_MOCHILA, MARCO_ABRIU_O_BAU, OBJETOS, espacosUsados, jaPegou, pegos, temMarco, type EstadoObjetos } from './objetosDaHistoria';
import { aindaLa, type Andar, type CoisaRoma, type EstadoRoma, type Heroi, type Roma } from './romaNova';

/**
 * O BRILHO DOS OBJETOS (10/12/2026, o Lucas: "sinalizar onde tá os objetos que dá pra pegar... ou não sinalizar
 * também. Como que a gente faria?"). A decisão: um sinal discreto. Chegando PERTO (uns 2,5 quadradinhos) de um
 * lugar onde ainda dá para pegar ou abrir um objeto da história, aparece um brilhinho dourado, de poucos pixels,
 * piscando devagar. De longe não tem sinal nenhum: explorar continua valendo. O que já foi pego não brilha mais.
 *
 * Aqui fica só a conta (pura, testada): quais lugares estão "vivos" para este jogador agora. O desenho é o
 * BrilhoDosObjetos.tsx, por cima da cena 3D.
 */

/** De quão perto o brilho aparece (quadradinhos). */
export const PERTO_DO_BRILHO = 2.5;
/** De quão perto o baú do gladiador brilha (o quarto inteiro). */
export const PERTO_DO_BAU = 7;

export interface LugarQueBrilha {
  id: string;
  andar: Andar;
  x: number;
  y: number;
  /** Lá no alto (o brilho sobe junto). */
  noAlto?: boolean;
  /** (16/12) O baú do gladiador: brilha mais e mostra "SEU BAÚ" em cima. */
  bau?: boolean;
}

/** Um objeto da história que ainda dá para levar (as coisas "da casa" nunca saem; o que já foi pego, não). */
const daParaLevar = (e: EstadoObjetos, id: string | undefined) => {
  const o = id ? OBJETOS[id] : undefined;
  return !!o && o.tipo !== 'da-casa' && !jaPegou(e, o.id);
};

/**
 * Os pontos da história que dão um objeto (ou levam ele para onde tem que ir), e quando estão valendo: os barris
 * do avô (depois de saber deles, ou com a chave na mão), o tabuleiro (com pedrinha na mochila), a mesa do Mestre
 * Lino (com a cópia na mochila), o caderno do porão (com a grade encostada).
 */
function pontoVivo(c: CoisaRoma, e: EstadoObjetos): boolean {
  switch (c.historia) {
    case 'barris-do-avo':
      return !jaPegou(e, 'engrenagem-numero-1') && (e.tem.includes('chave-do-avo') || temMarco(e, 'livia-contou-dos-barris'));
    case 'tabuleiro':
      return e.tem.some((p) => p.startsWith('pedrinha-'));
    case 'entrega-escola':
      return e.tem.includes('copia-dos-porques');
    case 'caderno-no-porao':
      return temMarco(e, 'grade-do-porao') && !jaPegou(e, 'caderno-da-livia');
    default:
      return false;
  }
}

/** A coisa tem (agora) um objeto da história para pegar, abrir ou deixar? */
export function coisaVale(c: CoisaRoma, e: EstadoObjetos): boolean {
  if (c.guardado) return c.guardado.partes.some((pt) => pt.itens.some((it) => daParaLevar(e, it.objeto)));
  if (c.historia && pontoVivo(c, e)) return true;
  // o que está no chão (o cano, as chaves, o bilhete): o caderno do porão só depois da grade aberta
  if (c.objetoNoChao) return c.historia === 'caderno-no-porao' ? pontoVivo(c, e) : daParaLevar(e, c.objetoNoChao);
  return false;
}

/**
 * O BAÚ DELE BRILHA (16/12/2026, o Lucas: "onde estão os baús"): o baú do gladiador que está andando brilha até a
 * primeira vez que ele abre, e de novo quando a mochila está quase cheia (faltando 2 espaços ou menos). O baú dos
 * outros, não.
 */
export function bauBrilha(c: CoisaRoma, e: EstadoObjetos, heroi?: Heroi): boolean {
  if (!c.bauDe || c.bauDe !== heroi) return false;
  return !temMarco(e, MARCO_ABRIU_O_BAU) || espacosUsados(e) >= ESPACOS_DA_MOCHILA - 2;
}

/** Todos os lugares da cidade que valem agora para este jogador (sem olhar a distância). */
export function lugaresQueBrilham(ro: Pick<Roma, 'coisas'>, e: EstadoObjetos, s?: Pick<EstadoRoma, 'relogio' | 'achados'> & { quem?: Heroi }): LugarQueBrilha[] {
  return ro.coisas
    .filter((c) => (coisaVale(c, e) || bauBrilha(c, e, s ? (s.quem ?? 'cassius') : undefined)) && (!s || aindaLa(c, { ...s, pegos: pegos(e) })))
    .map((c) => ({ id: c.id, andar: c.andar, x: c.x, y: c.y, ...(c.noAlto ? { noAlto: true } : {}), ...(c.bauDe ? { bau: true } : {}) }));
}

/** Os que brilham AGORA: no mesmo andar do gladiador e perto dele (de longe, nada). */
export function brilhosPerto(ro: Pick<Roma, 'coisas'>, s: Pick<EstadoRoma, 'andar' | 'x' | 'y' | 'relogio' | 'achados'> & { quem?: Heroi }, e: EstadoObjetos, raio = PERTO_DO_BRILHO): LugarQueBrilha[] {
  // o baú brilha de mais longe (do outro lado do quarto já se vê)
  return lugaresQueBrilham({ coisas: ro.coisas.filter((c) => c.andar === s.andar && Math.hypot(c.x + 0.5 - s.x, c.y + 0.5 - s.y) <= (c.bauDe ? Math.max(raio, PERTO_DO_BAU) : raio)) }, e, s);
}
