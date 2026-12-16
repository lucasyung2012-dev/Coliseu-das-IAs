import type { Fala, Falante } from '../historia/roteiro';
import type { EstadoObjetos, Objeto, Pedido, Resultado } from './objetosDaHistoria';

/**
 * O LIVRO DO FEDRO (14/12/2026): a missão pequena da Rua dos Livros, ligada à Biblioteca queimada.
 *
 * A Sulpícia, a bibliotecária, conta que falta um livro na estante dos salvos: as fábulas do Fedro, com a
 * coruja da Biblioteca carimbada. Alguém vendeu na feira. A Fábia, do sebo, comprou (ela compra todos os que
 * têm a coruja). Ela dá o livro, mas ele está desmanchando: o Silvano, o encadernador, costura. Com o livro
 * costurado de volta, a Sulpícia dá o cartão de leitor da Biblioteca.
 *
 * Fica guardado junto com os objetos da história (os marcos e a mochila, no aparelho; nada novo no save).
 * Não resolve nenhum mistério da história: é um favor de vizinho. As falas são RASCUNHO para o Lucas.
 */

export const MARCO_PEDIDO_FEDRO = 'pedido-fedro';
export const MARCO_FEDRO_DEVOLVIDO = 'fedro-devolvido';

export const OBJETOS_LIVROS: Objeto[] = [
  {
    id: 'fabulas-queimadas', nome: 'As fábulas do Fedro', icone: 'livro', tipo: 'entrega',
    texto: 'Um livro de fábulas com a borda preta de fumaça e a coruja da Biblioteca carimbada na primeira folha. As folhas estão soltas: segure com cuidado.',
    onde: 'No sebo da Fábia, na Rua dos Livros.',
    paraQue: 'Levar para o Silvano, o encadernador, costurar. Depois devolver para a Sulpícia.',
  },
  {
    id: 'fabulas-costuradas', nome: 'As fábulas do Fedro (costuradas)', icone: 'livro', tipo: 'entrega',
    texto: 'O mesmo livro de fábulas, agora costurado com linha nova. A borda continua preta. O Silvano disse que a fumaça faz parte da história do livro.',
    onde: 'Costurado pelo Silvano, o encadernador.',
    paraQue: 'Devolver para a Sulpícia, a bibliotecária, na estante dos livros salvos.',
  },
  {
    id: 'cartao-de-leitor', nome: 'Cartão de leitor', icone: 'etiqueta', tipo: 'lembranca',
    texto: 'Uma tabuinha pequena com a coruja da Biblioteca e o seu nome escrito pela Sulpícia. Embaixo: "pode levar um livro de cada vez. E trazer de volta".',
    onde: 'Dado pela Sulpícia, a bibliotecária.',
    paraQue: 'Lembrança: você ajudou um livro da Biblioteca a voltar para casa.',
  },
];

// o mesmo jeito de mexer na mochila do objetosDaHistoria.ts (sem mudar nada lá)
const mais = (l: string[], id: string) => (l.includes(id) ? l : [...l, id]);
const sem = (l: string[], id: string) => l.filter((x) => x !== id);
const ganhar = (e: EstadoObjetos, id: string): EstadoObjetos => ({ ...e, tem: mais(e.tem, id) });
const largar = (e: EstadoObjetos, id: string): EstadoObjetos => ({ ...e, tem: sem(e.tem, id), emprestados: sem(e.emprestados, id), foram: mais(e.foram, id) });
const marcar = (e: EstadoObjetos, m: string): EstadoObjetos => ({ ...e, marcos: mais(e.marcos, m) });
const tem = (e: EstadoObjetos, id: string) => e.tem.includes(id);
// (16/12/2026: o que está guardado num baú também já foi pego)
const jaPegou = (e: EstadoObjetos, id: string) => e.tem.includes(id) || e.foram.includes(id) || !!e.bau?.[id];
const marco = (e: EstadoObjetos, m: string) => e.marcos.includes(m);

const QUEM: Record<string, { quem: Falante; nome: string }> = {
  sulpicia: { quem: 'arquivista', nome: 'Sulpícia, a bibliotecária' },
  fabia: { quem: 'feirante', nome: 'Fábia, a do sebo' },
  silvano: { quem: 'copista', nome: 'Silvano, o encadernador' },
};
const narra = (texto: string): Fala => ({ quem: 'narrador', texto });

/** Falar com a Sulpícia, a Fábia ou o Silvano durante a missão. Fora dela: null (as falas de sempre). */
export function falarDaMissaoLivros(pessoa: string, e: EstadoObjetos): Resultado | null {
  const q = QUEM[pessoa];
  if (!q) return null;
  const com = (novo: EstadoObjetos, textos: string[], extra: Fala[] = []): Resultado => ({ e: novo, falas: [...textos.map((texto) => ({ quem: q.quem, nome: q.nome, texto })), ...extra], pessoa });
  if (pessoa === 'sulpicia') {
    if (tem(e, 'fabulas-costuradas'))
      return com(marcar(ganhar(largar(e, 'fabulas-costuradas'), 'cartao-de-leitor'), MARCO_FEDRO_DEVOLVIDO), ['O Fedro! Com a coruja e tudo. E costurado: isso é a linha do Silvano, eu conheço o nó.', 'Esse livro estava na estante da frente, na noite do fogo. Eu achei que tinha virado cinza.', 'Toma: um cartão de leitor. Quando a Biblioteca abrir de novo, você entra pela porta da frente.'], [narra('O CARTÃO DE LEITOR foi para a mochila.')]);
    if (marco(e, MARCO_FEDRO_DEVOLVIDO) || jaPegou(e, 'fabulas-queimadas')) return null;
    if (!marco(e, MARCO_PEDIDO_FEDRO))
      return com(marcar(e, MARCO_PEDIDO_FEDRO), ['Falta um livro na estante dos salvos. As fábulas do Fedro, com a coruja carimbada.', 'Alguém pegou no meio da fumaça e vendeu. Livro com a coruja não se vende: se devolve.', 'Se você vir esse livro na Rua dos Livros, traz para mim? A Fábia, do sebo, conhece todos os livros que passam por lá.']);
    return null;
  }
  if (pessoa === 'fabia') {
    if (marco(e, MARCO_PEDIDO_FEDRO) && !jaPegou(e, 'fabulas-queimadas'))
      return com(ganhar(e, 'fabulas-queimadas'), ['O Fedro com a coruja? Comprei ontem, de um rapaz que nem sabia ler o título.', 'É da Sulpícia, então leva. Mas cuidado: as folhas estão soltando. Passa no Silvano antes, ele costura qualquer coisa.'], [narra('AS FÁBULAS DO FEDRO foram para a mochila.')]);
    if (tem(e, 'fabulas-queimadas')) return com(e, ['Passa no Silvano antes de devolver. Ele fica na frente da casa do encadernador, aqui na Rua dos Livros.']);
    return null;
  }
  // o Silvano
  if (tem(e, 'fabulas-queimadas'))
    return com(ganhar(largar(e, 'fabulas-queimadas'), 'fabulas-costuradas'), ['Deixa eu ver. O Fedro... a lombada aguentou, só a linha queimou.', 'Pronto: linha nova, nó de encadernador. Agora ele aguenta mais cem leitores.', 'Leva para a Sulpícia. E não deixa ela chorar em cima, que estraga a cola.'], [narra('AS FÁBULAS DO FEDRO estão costuradas.')]);
  return null;
}

/** Os pedidos da missão que ainda valem (para a aba dos PEDIDOS da mochila). */
export function pedidosDosLivros(e: EstadoObjetos): Pedido[] {
  if (tem(e, 'fabulas-costuradas')) return [{ id: 'fedro', quem: 'Sulpícia', texto: 'Devolver as fábulas do Fedro, já costuradas, para a Sulpícia (na Rua dos Livros, na frente da casa dela).' }];
  if (tem(e, 'fabulas-queimadas')) return [{ id: 'fedro', quem: 'Sulpícia', texto: 'Levar as fábulas do Fedro para o Silvano costurar. Depois devolver para a Sulpícia.' }];
  if (marco(e, MARCO_PEDIDO_FEDRO) && !jaPegou(e, 'fabulas-queimadas')) return [{ id: 'fedro', quem: 'Sulpícia', texto: 'Achar as fábulas do Fedro (com a coruja da Biblioteca) na Rua dos Livros. A Fábia, do sebo, pode saber.' }];
  return [];
}
