import { RUA, SALA, criarGrade, retangulo, type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type SalaRoma, type TipoMovel } from './romaNova';

/**
 * A ILHA DO TIBRE (Lote 11 da Roma nova, 04/12/2026, noite). O rio que corta Roma pelo oeste, com a ilha
 * no meio, que tem a forma de um navio (a proa de pedra na ponta de baixo e o obelisco no lugar do
 * mastro). Três pedaços:
 * - o CAIS DO PORTO (a margem da cidade): o templo de Portuno (o deus dos portos), a casa do barqueiro e
 *   o mercado dos bois, com o boi de bronze no meio do cais. Chega-se pela rua sul do Campo de Marte
 *   (descendo entre o templo e a casa do barqueiro) ou pela ponta oeste do Fórum. Daqui sai o barco
 *   para Óstia (rio abaixo);
 * - a ILHA, pela Ponte Fabrício: o templo de Esculápio (o deus que cura, com a cobra no bastão) e a casa
 *   das curas da Hígia;
 * - o TRASTEVERE, do outro lado, pela Ponte Céstio: a taberna e a casa do pescador.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

const A = { h: 6, alto: 2 };

export const TIBRE: Predio[] = [
  // o cais do porto (a fileira de cima: a frente na linha 69)
  { id: 'templo-portuno', nome: 'Templo de Portuno', x: 51, w: 7, y: 63, ...A, tipo: 'casa', jeito: 'templo-portuno', telhado: '#8a5a3a', parede: '#ece4d0', porta: 54 },
  { id: 'casa-barqueiro', nome: 'Casa do Glauco, o barqueiro', x: 59, w: 8, y: 63, ...A, tipo: 'casa', jeito: 'casa-barqueiro', telhado: '#3a5a7a', parede: '#d8ccb4', porta: 62 },
  // o mercado dos bois (no fim do cais, a frente na linha 110)
  { id: 'mercado-boi', nome: 'Mercado dos Bois do Bóvio', x: 53, w: 12, y: 104, ...A, tipo: 'casa', jeito: 'mercado-boi', telhado: '#7a4a2a', parede: '#e0d0b0', porta: 59 },
  // a ilha (a frente na linha 88)
  { id: 'templo-esculapio', nome: 'Templo de Esculápio', x: 30, w: 9, y: 82, ...A, tipo: 'casa', jeito: 'templo-esculapio', telhado: '#4a7a5a', parede: '#f2ece0', porta: 34 },
  { id: 'casa-curas', nome: 'Casa das Curas da Hígia', x: 39, w: 7, y: 82, ...A, tipo: 'casa', jeito: 'casa-curas', telhado: '#6a8a4a', parede: '#e8e0c8', porta: 42 },
  // o Trastevere
  { id: 'taberna-trastevere', nome: 'Taberna da Pórcia', x: 13, w: 9, y: 70, ...A, tipo: 'casa', jeito: 'taberna-trastevere', telhado: '#9a4a2a', parede: '#e4c89a', porta: 17 },
  { id: 'casa-pescador', nome: 'Casa do Dorião, o pescador', x: 13, w: 9, y: 104, ...A, tipo: 'casa', jeito: 'casa-pescador', telhado: '#5a6a5a', parede: '#cfc4ac', porta: 17 },
];

/** O rio, a ilha, as pontes e as margens (antes dos prédios). */
export function montarTibre(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // o rio, com a mureta de pedra embaixo da rua do Campo de Marte
  R(25, 61, 50, 124, RUA.RIO);
  R(25, 61, 50, 61, RUA.MURETA);
  // a ilha em forma de navio (os cantos de baixo fazem a proa)
  R(29, 80, 46, 104, RUA.ILHA);
  R(29, 80, 29, 88, RUA.RIO);
  R(46, 80, 46, 88, RUA.RIO);
  R(29, 101, 29, 104, RUA.RIO);
  R(46, 101, 46, 104, RUA.RIO);
  R(30, 103, 30, 104, RUA.RIO);
  R(45, 103, 45, 104, RUA.RIO);
  // as pontes: a Fabrício (ilha - cais) e a Céstio (ilha - Trastevere)
  R(47, 92, 50, 94, RUA.PONTE);
  R(25, 92, 28, 94, RUA.PONTE);
  // o cais do porto: da rua do Campo (entre o templo e a casa do barqueiro) até o mercado dos bois
  R(51, 69, 66, 112, RUA.CAIS);
  R(58, 61, 58, 68, RUA.CAIS);
  R(67, 72, 67, 74, RUA.CAIS); // a passagem para a ponta oeste do Fórum
  // o Trastevere
  R(12, 64, 24, 122, RUA.TRASTEVERE);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_TIBRE: Record<string, [number, number, TipoMovel][]> = {
  'templo-portuno': [[0, 0, 'ancora-votiva'], [4, 0, 'ancora-votiva'], [1, 0, 'altar-portuno'], [3, 0, 'chave-portuno']],
  'casa-barqueiro': [[0, 0, 'remos-parede'], [1, 0, 'remos-parede'], [4, 0, 'rede-cama'], [5, 0, 'rede-cama'], [5, 2, 'mesa-barqueiro']],
  'mercado-boi': [[0, 0, 'cercado-boi'], [1, 0, 'cercado-boi'], [2, 0, 'cercado-boi'], [7, 0, 'feno-mercado'], [8, 0, 'feno-mercado'], [9, 2, 'balanca-grande']],
  'templo-esculapio': [[2, 0, 'cobra-bastao'], [4, 0, 'oferenda-barro'], [0, 1, 'leito-cura'], [0, 2, 'leito-cura'], [6, 1, 'leito-cura'], [6, 2, 'leito-cura']],
  'casa-curas': [[0, 0, 'ervas-secas'], [1, 0, 'ervas-secas'], [4, 0, 'cama-doente'], [4, 2, 'pilao-ervas']],
  'taberna-trastevere': [[0, 0, 'tonel-trastevere'], [1, 0, 'tonel-trastevere'], [5, 0, 'balcao-trastevere'], [6, 0, 'balcao-trastevere'], [1, 2, 'mesa-jogo-dados'], [5, 2, 'mesa-jogo-dados']],
  'casa-pescador': [[0, 0, 'cesto-peixe'], [1, 0, 'cesto-peixe'], [5, 0, 'anzois'], [6, 2, 'barco-quebrado']],
};

/** O chão de dentro de cada prédio do Tibre (nenhum repete o par de cores de outro). */
export const PISOS_TIBRE: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'templo-portuno': { tipo: 'mosaico', cor: '#e8e0cc', cor2: '#2e5a7a' },
  'casa-barqueiro': { tipo: 'tabuas', cor: '#7a6a54', cor2: '#5a4c3a' },
  'mercado-boi': { tipo: 'palha', cor: '#d8c47a', cor2: '#a88c4a' },
  'templo-esculapio': { tipo: 'xadrez', cor: '#f0ece0', cor2: '#6a9a7a' },
  'casa-curas': { tipo: 'terra', cor: '#8a7a5a', cor2: '#5a7a3a' },
  'taberna-trastevere': { tipo: 'ladrilho', cor: '#b05a3a', cor2: '#8a4028' },
  'casa-pescador': { tipo: 'pedra', cor: '#7a7e74', cor2: '#5c6058' },
};

/** O que olhar dentro de cada prédio do Tibre (rascunho). [dx, dy, texto] */
export const OLHAR_TIBRE: Record<string, [number, number, string]> = {
  'templo-portuno': [3, 1, 'Portuno segura uma chave grande: a chave de todos os portos. Os marinheiros deixam âncoras pequenas aqui, para voltar. Tem uma âncora nova, de criança, feita de barro.'],
  'casa-barqueiro': [5, 1, 'Na mesa do Glauco, um mapa do rio até o mar, com as curvas marcadas a carvão. Numa curva, perto de Óstia, um X e a palavra: ESCONDERIJO.'],
  'mercado-boi': [9, 1, 'A balança dos bois. Um peso de bronze tem um olho gravado: o peso da Lei. Quem pesa com ele sempre paga mais.'],
  'templo-esculapio': [3, 1, 'Nos leitos do templo, os doentes dormem esperando um sonho que diga a cura. Numa parede, plaquinhas de agradecimento: OBRIGADO PELA PERNA. OBRIGADO PELO OLHO. OBRIGADO POR ME OUVIR.'],
  'casa-curas': [3, 2, 'O pilão da Hígia, com ervas pela metade. Na parede, uma lista: para febre, para tosse, para tristeza. A última está riscada e escrita de novo, mais forte.'],
  'taberna-trastevere': [3, 2, 'Os dados da taberna. Um deles tem três faces com estrelas no lugar dos números. A Pórcia diz que é o dado da sorte. Ninguém sabe de quem é.'],
  'casa-pescador': [5, 2, 'Um barco velho, rachado no meio, guardado dentro de casa. O Dorião diz que foi o primeiro barco dele. Ainda tem o nome pintado: ESPERANÇA.'],
};

export const ENFEITES_TIBRE: Enfeite[] = [
  // a ilha
  { id: 'mastro-ilha', tipo: 'obelisco', x: 37, y: 97 },
  { id: 'proa-ilha', tipo: 'proa-ilha', x: 36, y: 104 },
  { id: 'estatua-cobra', tipo: 'estatua-cobra', x: 33, y: 92 },
  { id: 'banco-ilha', tipo: 'banco', x: 40, y: 97 },
  { id: 'cipreste-ilha-1', tipo: 'cipreste', x: 31, y: 99 },
  { id: 'cipreste-ilha-2', tipo: 'cipreste', x: 44, y: 99 },
  // o cais
  { id: 'boi-bronze', tipo: 'boi-bronze', x: 58, y: 90 },
  { id: 'cabeco-1', tipo: 'cabeco', x: 51, y: 76 },
  { id: 'cabeco-2', tipo: 'cabeco', x: 51, y: 86 },
  { id: 'cabeco-3', tipo: 'cabeco', x: 51, y: 101 },
  { id: 'rede-secando', tipo: 'rede-secando', x: 60, y: 78 },
  { id: 'anforas-cais', tipo: 'anforas-cais', x: 63, y: 86 },
  { id: 'lampiao-cais', tipo: 'lampiao', x: 56, y: 95 },
  // 07/12/2026 (bairros fracos com mais detalhe): o cais cheio de trabalho
  { id: 'barris-cais-1', tipo: 'barris', x: 64, y: 71 },
  { id: 'lampiao-cais-2', tipo: 'lampiao', x: 56, y: 75 },
  { id: 'banca-cais', tipo: 'banca', x: 55, y: 82 },
  { id: 'barris-cais-2', tipo: 'barris', x: 64, y: 80 },
  { id: 'rede-cais-2', tipo: 'rede-secando', x: 60, y: 84 },
  { id: 'bandeira-cais', tipo: 'bandeira', x: 66, y: 90 },
  { id: 'lampiao-cais-3', tipo: 'lampiao', x: 65, y: 95 },
  { id: 'carroca-cais', tipo: 'carroca', x: 60, y: 98 },
  { id: 'anforas-cais-2', tipo: 'anforas-cais', x: 63, y: 101 },
  // os barcos no rio
  { id: 'barco-rio-1', tipo: 'barco-rio', x: 47, y: 76 },
  { id: 'barco-rio-2', tipo: 'barco-rio', x: 50, y: 101 },
  { id: 'barco-rio-3', tipo: 'barco-rio', x: 25, y: 110 },
  // o Trastevere
  { id: 'poco-trastevere', tipo: 'poco', x: 17, y: 88 },
  { id: 'pinheiro-trastevere', tipo: 'pinheiro', x: 21, y: 118 },
  { id: 'rede-trastevere', tipo: 'rede-secando', x: 18, y: 113 },
  // 07/12/2026 (o Lucas: refazer os bairros fracos com mais detalhe): o Trastevere era uma praça vazia; agora é
  // o bairro do povo do rio, com varal, barris da taberna, a banca de peixe, a carroça, lampiões na beira e a
  // pérgola de uva no fim da rua
  { id: 'loureiro-trastevere', tipo: 'loureiro', x: 15, y: 65 },
  { id: 'cipreste-trastevere-1', tipo: 'cipreste', x: 23, y: 65 },
  { id: 'vaso-taberna-1', tipo: 'vaso', x: 13, y: 77 },
  { id: 'vaso-taberna-2', tipo: 'vaso', x: 21, y: 77 },
  { id: 'barris-taberna', tipo: 'barris', x: 22, y: 79 },
  { id: 'varal-trastevere', tipo: 'varal', x: 14, y: 81 },
  { id: 'banca-peixe-trastevere', tipo: 'banca', x: 19, y: 84 },
  { id: 'lampiao-trastevere-1', tipo: 'lampiao', x: 23, y: 85 },
  { id: 'banco-poco', tipo: 'banco', x: 14, y: 89 },
  { id: 'carroca-trastevere', tipo: 'carroca', x: 19, y: 98 },
  { id: 'barris-trastevere', tipo: 'barris', x: 14, y: 99 },
  { id: 'lampiao-trastevere-2', tipo: 'lampiao', x: 23, y: 100 },
  { id: 'altar-trastevere', tipo: 'altar-esquina', x: 22, y: 103 },
  { id: 'vaso-pescador', tipo: 'vaso', x: 13, y: 111 },
  { id: 'banco-pescador', tipo: 'banco', x: 14, y: 114 },
  { id: 'lampiao-trastevere-3', tipo: 'lampiao', x: 23, y: 116 },
  { id: 'pergola-trastevere', tipo: 'pergola', x: 14, y: 120 },
  { id: 'cipreste-trastevere-2', tipo: 'cipreste', x: 23, y: 121 },
];

/** Onde cada enfeite novo do Tibre fica sólido (o criarRoma chama). */
export function enfeiteDoTibre(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.id === 'mastro-ilha') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'proa-ilha') R(e.x, e.y, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'estatua-cobra' || e.tipo === 'cabeco') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'boi-bronze' || e.tipo === 'rede-secando' || e.tipo === 'anforas-cais' || e.tipo === 'poco') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
}

export const PESSOAS_TIBRE: PessoaRoma[] = [
  {
    id: 'glauco', nome: 'Glauco, o barqueiro', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[52, 74], [52, 104]],
    falas: [
      { quem: 'feirante', texto: 'Eu levo gente até Óstia, rio abaixo, até onde o rio vira mar. O barco está ali no cabeço. Volta? Volta. O rio é que nunca volta.' },
      { quem: 'feirante', texto: 'O rio não pergunta quem você é. Ele só leva. Por isso eu gosto dele.' },
    ],
  },
  {
    id: 'bovio', nome: 'Bóvio, o vendedor de bois', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.45,
    rota: [[54, 111], [64, 111]],
    falas: [
      { quem: 'feirante', texto: 'Esse boi de bronze aí está no cais desde antes do meu avô. Dizem que dá sorte passar a mão no focinho. O focinho é a única parte brilhante.' },
      { quem: 'feirante', texto: 'Um boi não mente sobre o peso. Já a balança do fiscal...' },
    ],
  },
  {
    id: 'cocles', nome: 'Cócles, o guarda da ponte', quem: 'guarda', andar: 'rua', pausa: 6500, velocidade: 0.4,
    rota: [[51, 93], [57, 93]],
    falas: [
      { quem: 'guarda', texto: 'Um antepassado meu segurou uma ponte sozinho contra um exército inteiro. Eu seguro esta contra turista.' },
      { quem: 'guarda', texto: 'A ordem é anotar quem atravessa para a ilha. Eu anoto. Só que escrevo tão mal que ninguém consegue ler.' },
    ],
  },
  {
    id: 'eutiquio', nome: 'Eutíquio, o sacerdote de Esculápio', quem: 'arquivista', andar: 'rua', pausa: 7000, velocidade: 0.3,
    rota: [[32, 90], [38, 90]],
    falas: [
      { quem: 'arquivista', texto: 'Quem dorme no templo sonha com a cura. Eu só escuto o sonho e digo o que ele quer dizer. A maioria dos sonhos diz: descanse.' },
      { quem: 'arquivista', texto: 'A Lei mandou proibir sonhos com perguntas. Eu disse que ia avisar os sonhos. Até agora eles não obedeceram.' },
    ],
  },
  {
    id: 'higia', nome: 'Hígia, a curandeira', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[40, 89], [45, 95]],
    falas: [
      { quem: 'povo', texto: 'Para cada dor tem uma erva. Para a dor de não poder perguntar, eu ainda estou procurando.' },
      { quem: 'povo', texto: 'Os gladiadores do Ludus vêm aqui de noite, escondidos, para costurar os cortes. Eu não pergunto nada. Eles me contam tudo.', emocao: 'pensando' },
    ],
  },
  {
    id: 'porcia', nome: 'Pórcia, a dona da taberna', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[14, 76], [22, 76]], // 10/12: um passo para cima (na linha de baixo tinha a mesa da taberna no caminho)
    falas: [
      { quem: 'povo', texto: 'Do lado de cá do rio, a Lei chega atrasada. Atravessar a ponte cansa até os guardas.' },
      { quem: 'povo', texto: 'Aqui no Trastevere a gente canta alto de noite. Se alguém perguntar, é só cantoria. Às vezes é.' },
    ],
  },
  {
    id: 'doriao', nome: 'Dorião, o pescador', quem: 'feirante', andar: 'rua', pausa: 6000, velocidade: 0.4,
    rota: [[24, 111], [24, 99]], // 10/12: na beira do cais (antes cortava pelo meio do caixote)
    falas: [
      { quem: 'feirante', texto: 'O peixe do Tibre tem gosto de cidade. O do mar tem gosto de longe. Eu prefiro o de longe.' },
      { quem: 'feirante', texto: 'Ontem a rede veio com um livro dentro. Molhado, mas inteiro. Alguém jogou no rio para salvar. Eu sequei e guardei.' },
    ],
  },
  {
    id: 'tiberia', nome: 'Tibéria, a menina das pedrinhas', quem: 'crianca', andar: 'rua', pausa: 2500, velocidade: 0.85,
    rota: [[13, 94], [23, 94]],
    falas: [
      { quem: 'crianca', texto: 'Eu jogo pedrinhas no rio e conto quantos pulos. O recorde é sete. A pedrinha do recorde eu guardei no bolso, para não perder.' },
      { quem: 'crianca', texto: 'Minha mãe diz que a ilha é um navio de pedra que encalhou. Eu acho que ele só está esperando a hora de ir embora.' },
    ],
  },
];

export const COISAS_TIBRE: CoisaRoma[] = [
  { id: 'ilha-navio', andar: 'rua', x: 37, y: 102, falas: [{ quem: 'narrador', texto: 'A ponta da ilha é uma proa de navio esculpida em pedra, com a cobra de Esculápio enrolada no bastão. O obelisco no meio da ilha faz o papel do mastro.' }] },
  { id: 'ponte-fabricio', andar: 'rua', x: 49, y: 92, falas: [{ quem: 'narrador', texto: 'Na ponte, letras antigas: LÚCIO FABRÍCIO FEZ ESTA PONTE. Embaixo, riscado de faca: E O POVO ATRAVESSA.' }] },
  { id: 'ponte-cestio', andar: 'rua', x: 26, y: 94, falas: [{ quem: 'narrador', texto: 'A Ponte Céstio, mais velha e mais torta. Do meio dela, olhando rio abaixo, dá para ver a fumaça dos barcos indo para Óstia.' }] },
  { id: 'boi-cais', andar: 'rua', x: 58, y: 91, falas: [{ quem: 'narrador', texto: 'O boi de bronze do cais, gasto de tanta mão no focinho. Alguém amarrou uma fitinha vermelha no chifre dele.' }] },
  { id: 'rio-tibre', andar: 'rua', x: 24, y: 80, falas: [{ quem: 'narrador', texto: 'O Tibre corre barrento e rápido. Boiando, passa uma tabuinha de escrever, apagada pela água. Ainda dá para ler uma letra: um P.' }] },
];

/** O barco do Glauco: do cais do porto, rio abaixo, até Óstia (e de volta). */
export const PASSAGENS_TIBRE: Passagem[] = [
  { id: 'barco-ostia', tipo: 'barco', a: { andar: 'rua', x: 52, y: 100 }, b: { andar: 'sala:ostia', x: 15, y: 10 } },
];

/**
 * O PORTO DE ÓSTIA (Lote 12 da Roma nova, 04/12/2026, noite): onde o Tibre encontra o mar. Chega-se pelo
 * barco do Glauco. O cais comprido de travertino, os armazéns de trigo (os hórreos) no fundo, o guindaste
 * de roda, as ânforas esperando navio, a praça das corporações com o mosaico dos navios no chão e, longe
 * no mar, o farol de Óstia. Num canto, o esconderijo marcado no mapa do Glauco.
 */
export function salaDeOstia(): SalaRoma {
  const w = 30;
  const h = 15;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, 10, SALA.PISO);
  // a praça das corporações: o mosaico dos navios no chão
  retangulo(g, w, 11, 3, 18, 6, SALA.TAPETE);
  const moveis: SalaRoma['moveis'] = [
    { x: 3, y: 3, tipo: 'guindaste' },
    { x: 2, y: 8, tipo: 'anforas-ostia' }, { x: 3, y: 8, tipo: 'anforas-ostia' }, { x: 26, y: 8, tipo: 'anforas-ostia' },
    { x: 24, y: 2, tipo: 'fardos-trigo' }, { x: 25, y: 2, tipo: 'fardos-trigo' }, { x: 26, y: 2, tipo: 'fardos-trigo' },
    { x: 8, y: 2, tipo: 'balcao-guilda' }, { x: 21, y: 2, tipo: 'balcao-guilda' },
    { x: 27, y: 5, tipo: 'caixa-estrelas' },
    { x: 15, y: 11, tipo: 'barco-glauco' },
    { x: 5, y: 1, tipo: 'tocha' }, { x: 12, y: 1, tipo: 'tocha' }, { x: 18, y: 1, tipo: 'tocha' }, { x: 24, y: 1, tipo: 'tocha' },
  ];
  for (const m of moveis) if (m.tipo !== 'tocha' && m.tipo !== 'barco-glauco') g[m.y * w + m.x] = SALA.MOVEL;
  return { id: 'ostia', nome: 'O Porto de Óstia', estilo: 'ostia', w, h, grade: g, entrada: [15, 9], moveis };
}

export const PESSOAS_OSTIA: PessoaRoma[] = [
  {
    id: 'anio', nome: 'Ânio, o mestre do porto', quem: 'guarda', andar: 'sala:ostia', pausa: 6000, velocidade: 0.4,
    rota: [[6, 6], [9, 9]],
    falas: [
      { quem: 'guarda', texto: 'Todo navio que chega passa por mim. Eu conto as ânforas, o trigo e as pessoas. As pessoas são o mais difícil de contar: elas descem e somem.' },
      { quem: 'guarda', texto: 'A Lei mandou revistar os navios atrás de livros. Eu reviro. Livro molhado de mar não serve para nada, eu digo. Às vezes é mentira.' },
    ],
  },
  {
    id: 'sabina-trigo', nome: 'Sabina, a mercadora de trigo', quem: 'feirante', andar: 'sala:ostia', pausa: 5000, velocidade: 0.45,
    rota: [[20, 8], [24, 8]],
    falas: [
      { quem: 'feirante', texto: 'Esse trigo veio do Egito. Cruzou o mar inteiro para virar pão em Roma. Viajou mais que o Censor em toda a vida dele.' },
      { quem: 'feirante', texto: 'No mosaico da praça tem o desenho de cada corporação: o navio, o peixe, o trigo. O nosso é o mais bonito. Eu não sou suspeita para dizer.' },
    ],
  },
  {
    id: 'fausto', nome: 'Fausto, o estivador', quem: 'povo', andar: 'sala:ostia', pausa: 4000, velocidade: 0.55,
    rota: [[5, 5], [5, 9]],
    falas: [
      { quem: 'povo', texto: 'Eu carrego navio o dia inteiro. Quer dizer, o que tem dentro do navio. O navio mesmo é o guindaste que carrega.' },
      { quem: 'povo', texto: 'Ontem chegou um caixote sem dono, marcado com três estrelas. Ninguém veio buscar. Deixei lá no canto, perto do armazém.', emocao: 'pensando' },
    ],
  },
  {
    id: 'quieta', nome: 'Quieta, a menina do farol', quem: 'crianca', andar: 'sala:ostia', pausa: 2500, velocidade: 0.85,
    rota: [[11, 8], [19, 8]],
    falas: [
      { quem: 'crianca', texto: 'Meu pai acende o farol lá longe. De noite, eu fico aqui contando: um, dois, três... e a luz pisca. Ele sabe que eu estou olhando.' },
      { quem: 'crianca', texto: 'Meu nome é Quieta, mas eu falo muito. Meu pai diz que foi um erro de cálculo.' },
    ],
  },
];

export const COISAS_OSTIA: CoisaRoma[] = [
  { id: 'caixa-tres-estrelas', andar: 'sala:ostia', x: 27, y: 6, falas: [{ quem: 'narrador', texto: 'Um caixote com três estrelas pintadas na tampa. Por uma fresta, dá para ver capas de livro, embrulhadas em pano encerado para não molhar. É o X do mapa do Glauco.' }] },
  { id: 'mosaico-navios', andar: 'sala:ostia', x: 14, y: 7, falas: [{ quem: 'narrador', texto: 'O mosaico da praça: navios, peixes, golfinhos e um farol, em pedrinhas pretas e brancas. Num canto, alguém trocou três pedrinhas por três amarelas, bem pequenas.' }] },
  { id: 'farol-longe', andar: 'sala:ostia', x: 22, y: 10, falas: [{ quem: 'narrador', texto: 'Longe no mar, o farol de Óstia. A luz gira devagar. Daqui ninguém ouve o mar dizer nada, mas parece que ele está perguntando alguma coisa.' }] },
];
