import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * AS TERMAS (05/12/2026, no lugar do Circo Máximo; o Lucas: "as termas, o principal lugar de boatos").
 * O vale embaixo do Palatino. Desce pela escadinha do canto do jardim do Estádio (ou pelo beco do leste,
 * que sai na rua das Termas). Lá embaixo:
 * - a rua das Termas, com o vestiário, a loja de óleos e perfumes, a casa de massagem e a taberna do vapor;
 * - a PALESTRA (o pátio de areia onde se faz exercício antes do banho), no oeste;
 * - a NATATIO, a piscina grande ao ar livre, com bancos, a fonte e o loureiro;
 * - o FRIGIDÁRIO, a piscina fria, com o chão de mosaico;
 * - o CALDÁRIO, a piscina quente, com o vapor subindo (é ali que se fala baixinho o que não se fala na rua).
 * Cada dia da semana vai um grupo diferente (isso entra com as rotinas). Tudo medido no mapa de antes.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira da rua das Termas (a frente na linha 122, a rua embaixo).
const C = { y: 117, h: 6, alto: 2 };

export const TERMAS: Predio[] = [
  { id: 'vestiario-termas', nome: 'Vestiário das Termas', x: 127, w: 8, ...C, tipo: 'casa', jeito: 'vestiario-termas', telhado: '#6a8aa0', parede: '#ece6d8', porta: 130 },
  { id: 'oleos-flavia', nome: 'Óleos e Perfumes da Flávia', x: 135, w: 8, ...C, tipo: 'casa', jeito: 'oleos-flavia', telhado: '#9a5a7a', parede: '#f0dcc8', porta: 138 },
  { id: 'massagem-ticio', nome: 'Casa de Massagem do Tício', x: 143, w: 8, ...C, tipo: 'casa', jeito: 'massagem-ticio', telhado: '#5a7a5a', parede: '#e0d4b8', porta: 146 },
  { id: 'taberna-vapor', nome: 'Taberna do Vapor', x: 151, w: 7, ...C, tipo: 'casa', jeito: 'taberna-vapor', telhado: '#a8643a', parede: '#e8d8b4', porta: 154 },
];

/** O chão das Termas: a rua, o muro baixo, a palestra e as três piscinas (antes dos prédios). */
export function montarTermas(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a escadinha que desce do canto do jardim do Estádio e o beco do leste (sai na rua das Termas)
  R(118, 124, 121, 126, RUA.SUBIDA);
  R(126, 119, 126, 125, RUA.CASCALHO);
  // a rua das Termas e a calçada de mármore que vai da escadinha até ela
  R(126, 123, 158, 125, RUA.CALCADA);
  R(122, 126, 157, 126, RUA.MARMORE);
  // o muro baixo de mármore em volta das Termas, com as entradas
  R(68, 127, 157, 127, RUA.MURETA);
  R(68, 137, 157, 137, RUA.MURETA);
  for (const x of [119, 120, 130, 146]) R(x, 127, x, 127, RUA.MARMORE);
  // o chão de dentro: mármore em tudo, e cada parte com o seu
  R(68, 128, 157, 136, RUA.MARMORE);
  // a PALESTRA: o pátio de areia do exercício
  R(69, 128, 89, 136, RUA.AREIA);
  // as paredes de dentro (cada uma com a passagem no meio)
  for (const x of [90, 123, 137]) {
    R(x, 128, x, 136, RUA.MURETA);
    R(x, 131, x, 133, RUA.MARMORE);
  }
  // a NATATIO: a piscina grande ao ar livre
  R(94, 130, 119, 134, RUA.PISCINA);
  // o FRIGIDÁRIO: o chão de mosaico e a piscina fria
  R(124, 128, 136, 136, RUA.MOSAICO);
  R(126, 130, 134, 134, RUA.PISCINA);
  // o CALDÁRIO: o chão de caco de telha quente e a piscina quente
  R(138, 128, 157, 136, RUA.CACO);
  R(141, 130, 153, 134, RUA.PISCINA);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_TERMAS: Record<string, [number, number, TipoMovel][]> = {
  'vestiario-termas': [[0, 0, 'nichos-roupa'], [1, 0, 'nichos-roupa'], [4, 0, 'banco-vestiario'], [5, 2, 'cesto-esquecidos']],
  'oleos-flavia': [[0, 0, 'prateleira-vidrinhos'], [1, 0, 'prateleira-vidrinhos'], [5, 0, 'jarras-flavia'], [4, 2, 'alambique-flavia']],
  'massagem-ticio': [[0, 0, 'maca-ticio'], [1, 0, 'maca-ticio'], [5, 2, 'braseiro-pedras']],
  'taberna-vapor': [[0, 0, 'anforas-vapor'], [3, 0, 'balcao-vapor'], [4, 0, 'balcao-vapor'], [4, 2, 'mesa-dados-vapor']],
};

/** O chão de dentro de cada prédio das Termas (nenhum repete o par de cores de outro). */
export const PISOS_TERMAS: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'vestiario-termas': { tipo: 'marmore', cor: '#e8e4dc', cor2: '#7a9ab0' },
  'oleos-flavia': { tipo: 'mosaico', cor: '#f0e0d0', cor2: '#9a5a7a' },
  'massagem-ticio': { tipo: 'tabuas', cor: '#a8885a', cor2: '#7a6040' },
  'taberna-vapor': { tipo: 'ladrilho', cor: '#c8784a', cor2: '#8a4a2e' },
};

/** O que olhar dentro de cada prédio das Termas (rascunho). [dx, dy, texto] */
export const OLHAR_TERMAS: Record<string, [number, number, string]> = {
  'vestiario-termas': [5, 2, 'O cesto das roupas esquecidas. Uma túnica de senador, uma sandália de criança e um bilhete dobrado: "amanhã, no vapor, na hora de sempre".'],
  'oleos-flavia': [4, 2, 'O alambique da Flávia pinga devagar. Cada vidrinho tem um nome escrito: "coragem", "sono", "esquecer". O de "esquecer" está quase vazio.'],
  'massagem-ticio': [5, 2, 'O braseiro esquenta as pedras da massagem. Embaixo dele, riscado no chão: três estrelas pequenas.'],
  'taberna-vapor': [4, 2, 'A mesa de dados da taberna. Os dados são todos iguais, por causa da Lei. Alguém pintou um ponto a mais num deles, bem pequenininho.'],
};

export const ENFEITES_TERMAS: Enfeite[] = [
  // a rua das Termas
  { id: 'lampiao-vestiario', tipo: 'lampiao', x: 135, y: 123 },
  { id: 'lampiao-taberna-vapor', tipo: 'lampiao', x: 151, y: 123 },
  { id: 'barris-taberna-vapor', tipo: 'barris', x: 149, y: 125 },
  { id: 'vaso-termas-rua', tipo: 'vaso', x: 157, y: 123 },
  // a palestra
  { id: 'pesos-palestra-1', tipo: 'pesos', x: 72, y: 129 },
  { id: 'pesos-palestra-2', tipo: 'pesos', x: 80, y: 135 },
  { id: 'boneco-palestra', tipo: 'boneco', x: 86, y: 129 },
  { id: 'bebedouro-palestra', tipo: 'bebedouro', x: 75, y: 136 },
  // a natatio
  { id: 'fonte-natatio', tipo: 'fonte', x: 106, y: 128 },
  { id: 'loureiro-natatio-1', tipo: 'loureiro', x: 92, y: 128 },
  { id: 'loureiro-natatio-2', tipo: 'loureiro', x: 121, y: 136 },
  { id: 'banco-natatio-1', tipo: 'banco', x: 96, y: 135 },
  { id: 'banco-natatio-2', tipo: 'banco', x: 112, y: 135 },
  // o frigidário
  { id: 'vaso-frigidario-1', tipo: 'vaso', x: 124, y: 128 },
  { id: 'vaso-frigidario-2', tipo: 'vaso', x: 136, y: 136 },
  // o caldário: o vapor subindo da piscina quente
  { id: 'vapor-1', tipo: 'vapor', x: 143, y: 131 },
  { id: 'vapor-2', tipo: 'vapor', x: 147, y: 133 },
  { id: 'vapor-3', tipo: 'vapor', x: 151, y: 131 },
];

export const PESSOAS_TERMAS: PessoaRoma[] = [
  {
    id: 'flavia-oleos', nome: 'Flávia, a dos óleos', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[137, 124], [141, 124]],
    falas: [
      { quem: 'feirante', texto: 'Óleo de oliva com lavanda, para a pele. Óleo de rosa, para o humor. Óleo de nada, para quem não quer cheirar a nada, como manda a Lei.' },
      { quem: 'feirante', texto: 'Aqui nas Termas todo mundo fica sem toga. Sem toga, um senador é só um homem molhado. É por isso que aqui se fala o que não se fala lá fora.', emocao: 'pensando' },
    ],
  },
  {
    id: 'ticio-massagista', nome: 'Tício, o massagista', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[145, 124], [148, 124]],
    falas: [
      { quem: 'povo', texto: 'Eu conheço as costas de metade de Roma. As costas contam muita coisa. As do Censor? Nunca vieram aqui. Devem ser duras como pedra.' },
      { quem: 'povo', texto: 'Deita, relaxa e não fala nada. Ou fala. Eu não conto para ninguém. Quer dizer... só no vapor.' },
    ],
  },
  {
    id: 'balbo-banhista', nome: 'Balbo, o que nada todo dia', quem: 'povo', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[93, 129], [120, 129], [120, 136], [93, 136]],
    falas: [
      { quem: 'povo', texto: 'Dez voltas na natatio, todo dia, desde menino. Antes eu apostava corrida com o meu irmão. Agora a gente nada lado a lado, devagar.' },
      { quem: 'povo', texto: 'Ouvi no vapor que tem gente pintando estrelas nos muros de noite. Três estrelas. Não sei o que quer dizer. Mas gostei.', emocao: 'pensando' },
    ],
  },
  {
    id: 'hortensia-fofoca', nome: 'Hortênsia, que sabe de tudo', quem: 'povo', andar: 'rua', pausa: 5500, velocidade: 0.45,
    rota: [[139, 129], [139, 135]],
    falas: [
      { quem: 'povo', texto: 'Senta aqui, no vapor. Mais perto. Você soube da padeira? Não? E do barqueiro? Também não? Menino, você vive em outra Roma.' },
      { quem: 'povo', texto: 'Dizem que as caixas que chegam no porto têm um olho pintado. Dizem que de noite elas fazem barulho. Eu não digo nada. Só repito.' },
    ],
  },
  {
    id: 'cornelio-senador', nome: 'Cornélio, o senador sem toga', quem: 'pretor', andar: 'rua', pausa: 6000, velocidade: 0.35,
    rota: [[128, 129], [133, 129]],
    falas: [
      { quem: 'pretor', texto: 'No Senado eu digo sim para tudo. Aqui, na água fria, eu penso o não. É o único lugar de Roma em que a cabeça esfria o suficiente.' },
      { quem: 'pretor', texto: 'Não conte para ninguém que eu disse isso. Na verdade, eu não disse nada. A água disse.', emocao: 'triste' },
    ],
  },
  {
    id: 'milo-lutador', nome: 'Milo, o lutador da palestra', quem: 'povo', andar: 'rua', pausa: 3500, velocidade: 0.7,
    rota: [[71, 131], [87, 131], [87, 133], [71, 133]],
    falas: [
      { quem: 'povo', texto: 'Levantar peso não é competir. Eu levanto o mesmo peso todo dia, para não ser mais forte que ninguém. Só que hoje eu levantei um pouquinho mais.' },
      { quem: 'povo', texto: 'Vocês são do Ludus? Dá para ver pelo jeito de andar. Gladiador anda como quem vai ser olhado.' },
    ],
  },
  {
    id: 'lucila-toalhas', nome: 'Lucila, a das toalhas', quem: 'crianca', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[126, 126], [140, 126]],
    falas: [
      { quem: 'crianca', texto: 'Toalha seca! Toalha quente! Eu sei de quem é cada toalha pelo cheiro. Essa aqui é do homem que chora no vapor.' },
      { quem: 'crianca', texto: 'Quando ninguém está olhando eu pulo na piscina grande. Não pode correr na beira. Pular pode? Ninguém disse.' },
    ],
  },
  {
    id: 'saturnino-taberneiro', nome: 'Saturnino, o da taberna do vapor', quem: 'cozinheiro', andar: 'rua', pausa: 4800, velocidade: 0.5,
    rota: [[153, 124], [157, 124]],
    falas: [
      { quem: 'cozinheiro', texto: 'Depois do banho, todo mundo tem fome. Ovo cozido, azeitona e vinho com água. E uma conversa, que é de graça.' },
      { quem: 'cozinheiro', texto: 'Minha taberna escuta tudo que sai do vapor. Se a parede falasse, o Censor fechava a taberna.', emocao: 'pensando' },
    ],
  },
];

export const COISAS_TERMAS: CoisaRoma[] = [
  { id: 'escadinha-termas', andar: 'rua', x: 121, y: 125, falas: [{ quem: 'narrador', texto: 'A escadinha que desce do jardim para as Termas. Os degraus de baixo estão sempre molhados: quem sobe, sobe pingando.' }] },
  { id: 'natatio-termas', andar: 'rua', x: 100, y: 129, falas: [{ quem: 'narrador', texto: 'A natatio, a piscina grande, a céu aberto. No fundo, um mosaico de peixes. Um dos peixes nada para o lado contrário de todos os outros.' }] },
  { id: 'frigidario-termas', andar: 'rua', x: 130, y: 129, falas: [{ quem: 'narrador', texto: 'O frigidário: a água é tão fria que tira o fôlego. Dizem que quem entra aqui sai com as ideias mais claras. O Censor nunca entrou.' }] },
  { id: 'caldario-termas', andar: 'rua', x: 147, y: 129, falas: [{ quem: 'narrador', texto: 'O caldário: o vapor sobe da água quente e ninguém vê o rosto de ninguém. Só as vozes, baixinho. O lugar mais falado de Roma.' }] },
  { id: 'palestra-termas', andar: 'rua', x: 79, y: 128, falas: [{ quem: 'narrador', texto: 'A palestra: o pátio de areia onde se faz exercício antes do banho. Os pesos de pedra têm números riscados. Alguém riscou os números, para ninguém saber quem levanta mais.' }] },
];
