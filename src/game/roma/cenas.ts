import type { Fala } from '@/game/historia/roteiro';
import { deAntes } from './blocos';

/**
 * AS CENAS DA CIDADE (04/12/2026, pedido do Lucas): na primeira vez que você chega num bairro grande,
 * o jogo para, a câmera passeia até o lugar principal dele, aparece o nome e uma fala curta, e depois
 * volta para você. Cada cena aparece uma vez só (guardado no aparelho).
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */
export interface CenaCidade {
  id: string;
  nome: string;
  /** Onde ela começa: chegar a menos de `raio` quadradinhos deste ponto (na rua ou no telhado). */
  perto: [number, number];
  raio: number;
  /** Para onde a câmera vai. */
  foco: [number, number];
  falas: Fala[];
}

/** (as posições abaixo são do mapa de antes; deAntes leva para o mapa novo) */
const CENAS_ANTES: CenaCidade[] = [
  { id: 'subura', nome: 'A BAIXADA', perto: [140, 34], raio: 9, foco: [140, 30], falas: [{ quem: 'narrador', texto: 'Ruas tortas, varais de lado a lado e gente demais para pouco chão. Aqui todo mundo sabe de tudo, e ninguém viu nada.' }] },
  { id: 'coliseu', nome: 'O COLISEU', perto: [176, 72], raio: 10, foco: [176, 70], falas: [{ quem: 'narrador', texto: 'Dá para ouvir a plateia mesmo com ele vazio. Foi aqui que tudo começou.' }] },
  { id: 'ludus', nome: 'O LUDUS', perto: [182, 106], raio: 8, foco: [182, 103], falas: [{ quem: 'narrador', texto: 'A casa, o pátio de treino e a voz do Brutus, que alcança a rua.' }] },
  { id: 'campo-marte', nome: 'O CAMPO DE MARTE', perto: [44, 48], raio: 10, foco: [47, 42], falas: [{ quem: 'narrador', texto: 'Grama, templos e a cúpula azul da Biblioteca, ainda com a marca do fogo.' }] },
  { id: 'observatorio', nome: 'O MONTE DO OBSERVATÓRIO', perto: [104, 18], raio: 9, foco: [104, 14], falas: [{ quem: 'narrador', texto: 'Lá de cima, o Helios diz que dá para ler o céu como um livro.' }] },
  { id: 'aqueduto', nome: 'O AQUEDUTO', perto: [178, 14], raio: 9, foco: [184, 9], falas: [{ quem: 'narrador', texto: 'A água de Roma corre lá no alto, em cima dos arcos, sem parar nunca.' }] },
  { id: 'palatino', nome: 'O PALATINO', perto: [110, 98], raio: 9, foco: [110, 94], falas: [{ quem: 'narrador', texto: 'Os palácios dos ricos. Até as estátuas parecem olhar de cima.' }] },
  { id: 'termas', nome: 'AS TERMAS', perto: [104, 124], raio: 10, foco: [106, 131], falas: [{ quem: 'narrador', texto: 'As Termas. Vapor, água morna e gente falando baixo. Aqui, ninguém guarda segredo por muito tempo.' }] },
  { id: 'tibre', nome: 'A ILHA DO TIBRE', perto: [22, 92], raio: 10, foco: [22, 96], falas: [{ quem: 'narrador', texto: 'O rio corta Roma pelo oeste, e a ilha parece um barco de pedra parado no meio dele.' }] },
  { id: 'via-apia', nome: 'A VIA ÁPIA', perto: [174, 128], raio: 9, foco: [176, 130], falas: [{ quem: 'narrador', texto: 'A estrada que sai de Roma para o sul, com os túmulos na beira e as catacumbas embaixo.' }] },
];
export const CENAS_CIDADE: CenaCidade[] = CENAS_ANTES.map((c) => ({ ...c, perto: deAntes(...c.perto), foco: deAntes(...c.foco) }));

/** A cena que começa aqui (ainda não vista), ou nada. */
export function cenaAqui(x: number, y: number, andar: string, vistas: readonly string[]): CenaCidade | null {
  if (andar !== 'rua' && andar !== 'telhado') return null;
  return CENAS_CIDADE.find((c) => !vistas.includes(c.id) && Math.hypot(x - c.perto[0], y - c.perto[1]) < c.raio) ?? null;
}
