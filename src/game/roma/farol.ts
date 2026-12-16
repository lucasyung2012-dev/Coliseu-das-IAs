import { FAROL } from './geografia';
import { SALA, criarGrade, retangulo, type CoisaRoma, type Passagem, type SalaRoma } from './romaNova';

/**
 * O FAROL POR DENTRO, ANDAR POR ANDAR (07/12/2026, o Lucas: "farol ele dá pra subir andares e tal, e subir lá
 * em cima. Porque senão não adianta de nada"). Antes era uma sala só, com um botão que levava direto para a
 * vista. Agora são três andares ligados pela escada em caracol:
 * - o TÉRREO (o prédio na pedra do mar): a lenha, a roldana e o pé da escada;
 * - o MEIO DA TORRE: a corda da roldana passando, as janelinhas para o mar, o óleo e a lenha guardada;
 * - a SALA DO FOGO, lá no alto: o braseiro, o espelho de bronze que gira e, dali, a vista de Roma inteira.
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */

/** O pé da escada no térreo (na frente da escada em caracol, que fica na parede do fundo). */
const PE_DA_ESCADA = { x: FAROL.x, y: FAROL.y - 1 };

/** Um andar redondo da torre: paredes em volta, o chão no meio, a escada que sobe e a que desce. */
function andar(id: string, nome: string, moveis: SalaRoma['moveis'], nivel: number): SalaRoma {
  const w = 9;
  const h = 9;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  // os cantos ficam de parede: a torre é redonda
  for (const [x, y] of [[1, 2], [7, 2], [1, 7], [7, 7]] as const) g[y * w + x] = SALA.PAREDE;
  retangulo(g, w, 3, 4, 5, 6, SALA.TAPETE);
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  return { id, nome, estilo: 'farol', w, h, grade: g, entrada: [4, 6], moveis, nivel };
}

export function salaDoMeioDoFarol(): SalaRoma {
  return andar('farol-meio', 'Farol: o meio da torre', [
    { x: 4, y: 2, tipo: 'escada-caracol' }, // a que sobe
    { x: 4, y: 7, tipo: 'escada-caracol' }, // a que desce
    { x: 2, y: 2, tipo: 'janela-noite' },
    { x: 6, y: 2, tipo: 'janela-noite' },
    { x: 2, y: 4, tipo: 'roldana-farol' },
    { x: 6, y: 4, tipo: 'lenha-farol' },
    { x: 6, y: 5, tipo: 'lenha-farol' },
    { x: 2, y: 6, tipo: 'lanterna-reserva' },
  ], 1);
}

export function salaDoFogoDoFarol(): SalaRoma {
  return andar('farol-fogo', 'Farol: a sala do fogo', [
    { x: 4, y: 2, tipo: 'espelho-farol' },
    { x: 4, y: 3, tipo: 'braseiro-farol' },
    { x: 4, y: 7, tipo: 'escada-caracol' }, // a que desce
    { x: 2, y: 3, tipo: 'lenha-farol' },
    { x: 6, y: 3, tipo: 'luneta-mirante' }, // (16/12) a luneta do mirante: anda até ela e OLHA (lunetas.ts)
    { x: 2, y: 6, tipo: 'oleo-farol' },
  ], 2);
}

export const PASSAGENS_FAROL: Passagem[] = [
  { id: 'farol-sobe-1', tipo: 'escada', a: { andar: 'rua', ...PE_DA_ESCADA }, b: { andar: 'sala:farol-meio', x: 4, y: 6 } },
  { id: 'farol-sobe-2', tipo: 'escada', a: { andar: 'sala:farol-meio', x: 4, y: 3 }, b: { andar: 'sala:farol-fogo', x: 4, y: 6 } },
];

export const COISAS_FAROL: CoisaRoma[] = [
  { id: 'farol-janela', andar: 'sala:farol-meio', x: 3, y: 3, falas: [{ quem: 'narrador', texto: 'Pela janelinha da torre, só o mar, de todos os lados. Lá embaixo, as ondas batem na pedra do farol e voltam brancas.' }] },
  { id: 'farol-roldana', andar: 'sala:farol-meio', x: 3, y: 5, falas: [{ quem: 'narrador', texto: 'A corda da roldana passa por um buraco no chão e some por um buraco no teto. É por ela que a lenha sobe até o fogo, um feixe de cada vez. Alguém amarrou um laço vermelho na corda, na altura de uma mão pequena.' }] },
  { id: 'farol-fogo', andar: 'sala:farol-fogo', x: 3, y: 4, falas: [{ quem: 'narrador', texto: 'O braseiro do farol, quente de não dar para chegar perto. Atrás dele, o espelho de bronze gira devagar e joga a luz no mar, longe, para os barcos acharem o caminho de casa.' }] },
  { id: 'farol-luneta', andar: 'sala:farol-fogo', x: 5, y: 4, mirante: 'farol', falas: [{ quem: 'narrador', texto: 'Uma luneta velha, presa na janela. Apontada para longe no mar, para onde o mapa acaba. Na madeira, riscado: ELE VOLTA.' }] },
];
