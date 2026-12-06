import type { BairroId } from '../historia/roma';

/**
 * O CADERNO DO EXPLORADOR (06/12/2026): guarda as marcas da trilha das estrelas com o desenho de cada
 * pista, os foragidos e as missões, as curiosidades achadas e os treinos. O que se acha na Roma fica
 * anotado aqui numa chave própria (fora do save). Os segredos e foragidos do save também aparecem.
 */
export const CHAVE_CADERNO = 'coliseu.roma-nova.caderno';

export function lerCaderno(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CADERNO) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Anota no caderno (se ainda não estava). */
export function anotar(id: string): string[] {
  const tem = lerCaderno();
  if (tem.includes(id)) return tem;
  const novo = [...tem, id];
  try {
    localStorage.setItem(CHAVE_CADERNO, JSON.stringify(novo));
  } catch {
    // sem lugar para guardar
  }
  return novo;
}

/** Vai para o caderno? (os segredos, o Refúgio e as curiosidades) */
export const vaiProCaderno = (id: string) => id.startsWith('roma-segredo-') || id.startsWith('curiosidade-') || id === 'refugio-estrelas';

/** O desenho (ícone de pixel) de cada pista da trilha: o lugar do próximo segredo. */
export const DESENHO_DA_PISTA: Partial<Record<BairroId, string>> = {
  forum: 'corda', // o beco com roupa no varal (a Subura)
  subura: 'estadio', // o arco cheio de buracos (o Coliseu)
  coliseu: 'lanterna', // a estrada dos túmulos (as Catacumbas)
  catacumbas: 'templo', // o telhado de colunas (o Templo)
  templo: 'barco', // o barco amarrado (o Porto)
  porto: 'livro', // os livros com a vela (a Biblioteca)
  biblioteca: 'olho', // a luneta no morro (o Observatório)
  observatorio: 'gota', // os arcos com água (o Aqueduto)
  aqueduto: 'estrela', // o bueiro com as estrelas (o Salão)
};

/** O nome curto de cada curiosidade no caderno. */
export const TITULO_DA_CURIOSIDADE: Record<string, string> = {
  'curiosidade-eco-apagados': 'Os nomes azuis do Tabulário',
  'curiosidade-eco-canos': 'A música no cano',
  'curiosidade-eco-polux': 'A sombra no muro do Ludus',
  'curiosidade-editor-cartaz': 'A pena e a coroa',
  'curiosidade-editor-voz': 'A voz no Coliseu fechado',
  'curiosidade-editor-boato': 'O muro de recados',
  'curiosidade-antiga-guerra': 'A estátua de duas cabeças',
  'curiosidade-antiga-zero': 'Guardião 0',
  'curiosidade-antiga-nucleo': 'Os riscos do Núcleo',
  'curiosidade-alto-ninho': 'O ninho no galho',
  'curiosidade-alto-toldo': 'A moeda no toldo',
  'curiosidade-alto-coluna': 'A frase no alto da coluna',
  'curiosidade-alto-pipa': 'A pipa no varal',
  'curiosidade-lenda-loba': 'As pegadas da loba',
  'curiosidade-lenda-gaivota': 'A gaivota Ladra',
  'curiosidade-lenda-fantasma': 'A luz nos arcos',
};
