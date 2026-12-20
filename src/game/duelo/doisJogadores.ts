import type { IaId } from '@/game/personagens';
import { ESTILOS, validarBaralho, baralhoInicial, type EstiloIa, type TipoCarta } from './motor';

/**
 * DUELO DE 2 JOGADORES (pedido de um pai que jogou com o filho, 20/12/2026): os dois escolhem o herói e o
 * baralho do mesmo jeito (ninguém fica com um baralho fixo), e um placar da sessão mostra quem está ganhando.
 * O placar fica só na sessão do navegador (não toca no save de ninguém).
 */

/** O baralho de um jogador: o montado na Sala do Duelo ou um dos baralhos prontos (todos igualmente bons). */
export type EscolhaBaralho = 'salvo' | EstiloIa;
export const ESCOLHAS_BARALHO: EscolhaBaralho[] = ['salvo', ...(Object.keys(ESTILOS) as EstiloIa[])];

export function nomeDaEscolha(escolha: EscolhaBaralho): string {
  return escolha === 'salvo' ? 'Montado na Sala' : ESTILOS[escolha].nome;
}

/** As 8 cartas de uma escolha. O "salvo" é o baralho da Sala do Duelo (ou o inicial da IA da Sala, se não houver): igual para os dois jogadores. */
export function cartasDaEscolha(escolha: EscolhaBaralho, salvo: unknown, ia: IaId): TipoCarta[] {
  return escolha === 'salvo' ? validarBaralho(salvo, baralhoInicial(ia)) : [...ESTILOS[escolha].cartas];
}

export interface Placar2J {
  j1: number;
  j2: number;
  empates: number;
}
export const PLACAR_VAZIO: Placar2J = { j1: 0, j2: 0, empates: 0 };
const CHAVE = 'coliseu.duelo2j.placar';

export function lerPlacar(armazem: Pick<Storage, 'getItem'> | undefined = typeof sessionStorage === 'undefined' ? undefined : sessionStorage): Placar2J {
  try {
    const bruto = JSON.parse(armazem?.getItem(CHAVE) ?? 'null') as Partial<Placar2J> | null;
    const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
    return bruto ? { j1: n(bruto.j1), j2: n(bruto.j2), empates: n(bruto.empates) } : { ...PLACAR_VAZIO };
  } catch {
    return { ...PLACAR_VAZIO };
  }
}

export function salvarPlacar(placar: Placar2J, armazem: Pick<Storage, 'setItem'> | undefined = typeof sessionStorage === 'undefined' ? undefined : sessionStorage) {
  try {
    armazem?.setItem(CHAVE, JSON.stringify(placar));
  } catch {
    /* sem armazenamento: o placar vale só enquanto a tela está aberta */
  }
}

/** Soma o resultado de uma partida: 'eu' = Jogador 1, 'rival' = Jogador 2, null = empate. */
export function somarResultado(placar: Placar2J, vencedor: 'eu' | 'rival' | null): Placar2J {
  if (vencedor === 'eu') return { ...placar, j1: placar.j1 + 1 };
  if (vencedor === 'rival') return { ...placar, j2: placar.j2 + 1 };
  return { ...placar, empates: placar.empates + 1 };
}
