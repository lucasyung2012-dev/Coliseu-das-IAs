import type { BairroId } from '../historia/roma';
import { CENAS_CIDADE } from './cenas';
import { CURIOSIDADES } from './curiosidades';
import { TITULOS_BAIRROS_VIVOS } from './curiosidadesBairrosVivos';
import { avisarMudancaRoma } from '@/game/dadosRoma';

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
    avisarMudancaRoma();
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
  'curiosidade-pesqueiro-gaivota': 'A gaivota do anel',
  'curiosidade-pesqueiro-fumaca': 'A fumaça que pergunta',
  'curiosidade-moinho-meia-noite': 'A volta lenta da roda',
  'curiosidade-prisca-batente': 'Os riscos do batente',
  'curiosidade-armazem-caixa': 'O caixote sem selo',
  'curiosidade-mergulhador-pegadas': 'As pegadas que não voltam',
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
  'curiosidade-alto-pombo': 'O pombo do bilhete',
  'curiosidade-alto-pedestal': 'Os pezinhos no muro',
  'curiosidade-alto-mastro': 'A bandeira do mastro',
  'curiosidade-alto-cabaca': 'A cabaça do Aqueduto',
  'curiosidade-noite-vidente': 'A estrela caindo',
  'curiosidade-maquinas-relogio': 'O relógio que anda para trás',
  'curiosidade-maquinas-boneco': 'O boneco que mudou de lugar',
  'curiosidade-ceu-relogio-sol': 'A hora que a Lei não conta',
  'curiosidade-editor-pena': 'A pena dourada',
  'curiosidade-lenda-sino': 'O sino sem badalo',
  'curiosidade-antiga-lei': 'A Lei raspada',
  'curiosidade-lenda-tartaruga': 'A tartaruga velha',
  // (14/12/2026) as tarefas dos bairros vivos
  ...TITULOS_BAIRROS_VIVOS,
  // (14/12/2026) a Rua do Teatro e a Rua dos Livros
  'curiosidade-teatro-palma': 'O aplauso ensaiado',
  'curiosidade-feira-dedicatoria': 'A dedicatória sem nome',
  'curiosidade-aplauso-noite': 'A última nota',
  'curiosidade-obra-tijolo': 'O tijolo da coruja',
};

/**
 * (10/12/2026) A DICA DO CADERNO: das curiosidades que faltam, quantas são só de noite, só de manhã ou lá no
 * alto (só pulando). Não diz onde (pista é desenho, não marca no mapa): só o jeito de procurar.
 */
export function faltandoPorJeito(achados: readonly string[]): { noite: number; manha: number; alto: number; outras: number } {
  const conta = { noite: 0, manha: 0, alto: 0, outras: 0 };
  for (const k of CURIOSIDADES) {
    if (achados.includes(`curiosidade-${k.id}`)) continue;
    if (k.alto) conta.alto++;
    else if (k.hora === 'noite') conta.noite++;
    else if (k.hora === 'manha') conta.manha++;
    else conta.outras++;
  }
  return conta;
}

/** Os bairros que já viu (a cena da primeira chegada), na ordem do mapa, com o nome de cada um. */
export function bairrosVistos(vistas: readonly string[]): { id: string; nome: string; visto: boolean }[] {
  return CENAS_CIDADE.map((c) => ({ id: c.id, nome: c.nome.replace(/^(O|A|OS|AS) /, ''), visto: vistas.includes(c.id) }));
}
