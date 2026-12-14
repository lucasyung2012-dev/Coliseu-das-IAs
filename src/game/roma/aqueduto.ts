import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * O AQUEDUTO (Lote 10 da Roma nova, 04/12/2026, noite). A faixa alta no nordeste, por cima dos
 * telhados da Subura, onde a água de Roma chega dos montes em cima dos arcos de pedra e cai no
 * CASTELO DA ÁGUA, que divide tudo em três canos: o das fontes, o das termas e o das casas.
 * Chega-se por dois lados:
 * - pelos degraus de tufo que sobem do beco da lavanderia, na rua de cima da Subura;
 * - pela ponta leste do terraço do Observatório (a rua do aqueduto continua de onde o terraço acaba).
 * Lá:
 * - a rua do aqueduto: tufo cinza com musgo e a canaleta de água correndo do lado;
 * - a fileira dos prédios: o fazedor de canos de chumbo, a casa do aquário (o fiscal da água), o
 *   moinho (a roda gira com a água que sobra do castelo) e o Castelo da Água;
 * - os ARCOS: dá para passar por baixo deles até o brejo atrás, onde a água vaza pela bica e os
 *   meninos pegam girinos.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira dos prédios (a frente na linha 12, a rua embaixo).
const A = { y: 6, h: 6, alto: 2 };

export const AQUEDUTO: Predio[] = [
  { id: 'oficina-canos', nome: 'Canos de Chumbo do Plúmbio', x: 131, w: 9, ...A, tipo: 'casa', jeito: 'oficina-canos', telhado: '#5a5e66', parede: '#cfc8bc', porta: 135 },
  { id: 'casa-aquario', nome: 'Casa do Aquário Caio', x: 141, w: 8, ...A, tipo: 'casa', jeito: 'casa-aquario', telhado: '#3a6a7a', parede: '#e2dccc', porta: 143 },
  { id: 'moinho', nome: 'Moinho da Ceres', x: 150, w: 10, ...A, tipo: 'casa', jeito: 'moinho', telhado: '#8a6a3a', parede: '#e8dcc0', porta: 154 },
  { id: 'castelo-agua', nome: 'O Castelo da Água', x: 162, w: 12, y: 4, h: 8, alto: 2, tipo: 'pequeno', jeito: 'castelo-agua', telhado: '#4a7a8a', parede: '#e4ded0', porta: 167 },
];

/** A rua, os degraus, os becos e o brejo dos arcos (antes dos prédios). */
export function montarAqueduto(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a rua do aqueduto: da ponta do terraço do Observatório até o fim dos arcos
  R(126, 12, 196, 14, RUA.TUFO);
  // os degraus de tufo que sobem do beco da lavanderia da Subura (passando pelo muro)
  R(145, 15, 146, 19, RUA.DEGRAU_TUFO);
  // os becos curtos entre os prédios
  R(140, 8, 140, 11, RUA.TUFO);
  R(149, 8, 149, 11, RUA.TUFO);
  R(174, 8, 174, 11, RUA.TUFO);
  // o brejo atrás e embaixo dos arcos (a água que vaza do canal)
  R(175, 6, 196, 11, RUA.BREJO);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_AQUEDUTO: Record<string, [number, number, TipoMovel][]> = {
  'oficina-canos': [[0, 0, 'forno-chumbo'], [1, 0, 'forno-chumbo'], [5, 0, 'canos-parede'], [6, 0, 'canos-parede'], [5, 2, 'bancada-canos']],
  'casa-aquario': [[3, 0, 'mapa-canos'], [4, 0, 'mapa-canos'], [5, 2, 'cama-aquario'], [0, 2, 'jarras-amostra']],
  moinho: [[0, 0, 'mo-pedra'], [1, 0, 'mo-pedra'], [6, 0, 'sacos-moinho'], [7, 0, 'sacos-moinho'], [7, 2, 'peneira-grande']],
  'castelo-agua': [
    [2, 1, 'tanque-divisor'], [3, 1, 'tanque-divisor'], [7, 1, 'tanque-divisor'], [8, 1, 'tanque-divisor'],
    [0, 0, 'roda-comporta'], [10, 0, 'roda-comporta'],
    [0, 5, 'canos-saida'], [10, 5, 'canos-saida'],
  ],
};

/** O chão de dentro de cada prédio do Aqueduto (nenhum repete o par de cores de outro). */
export const PISOS_AQUEDUTO: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'oficina-canos': { tipo: 'pedra', cor: '#6e6c6a', cor2: '#585654' },
  'casa-aquario': { tipo: 'ladrilho', cor: '#4a7a86', cor2: '#38606c' },
  moinho: { tipo: 'palha', cor: '#e4d4a8', cor2: '#c8b484' },
  'castelo-agua': { tipo: 'mosaico', cor: '#2e6a86', cor2: '#e8f0ec' },
};

/** O que olhar dentro de cada prédio do Aqueduto (rascunho). [dx, dy, texto] */
export const OLHAR_AQUEDUTO: Record<string, [number, number, string]> = {
  'oficina-canos': [5, 2, 'Canos de chumbo enrolados como cobras. Cada um tem um nome gravado: o da casa para onde vai a água. Num deles, raspado e escrito de novo: LUDUS.'],
  'casa-aquario': [3, 1, 'O mapa de todos os canos de Roma, desenhado à mão. Tem um cano a lápis que não está em nenhum outro mapa: ele desce do castelo e some embaixo do Fórum.'],
  moinho: [7, 1, 'Uma peneira do tamanho de uma roda de carroça. A farinha que sai daqui faz o pão da Baixada inteira. A Ceres diz que a água do aqueduto deixa o pão mais macio.'],
  'castelo-agua': [5, 2, 'O tanque grande onde a água chega e se divide em três: FONTES, TERMAS, CASAS. Alguém virou a placa das CASAS para dentro, e o cano delas está quase seco.'],
};

export const ENFEITES_AQUEDUTO: Enfeite[] = [
  // os arcos: cada um com o pilar na esquerda (o último pilar fecha a fila)
  { id: 'arco-aqueduto-1', tipo: 'arco-aqueduto', x: 175, y: 11 },
  { id: 'arco-aqueduto-2', tipo: 'arco-aqueduto', x: 179, y: 11 },
  { id: 'arco-aqueduto-3', tipo: 'arco-aqueduto', x: 183, y: 11 },
  { id: 'arco-aqueduto-4', tipo: 'arco-aqueduto', x: 187, y: 11 },
  { id: 'arco-aqueduto-5', tipo: 'arco-aqueduto', x: 191, y: 11 },
  { id: 'pilar-aqueduto', tipo: 'pilar-aqueduto', x: 195, y: 11 },
  // a roda do moinho, entre o moinho e o castelo (gira com a água que sobra)
  { id: 'roda-agua', tipo: 'roda-agua', x: 160, y: 11 },
  // o brejo
  { id: 'bica-aqueduto', tipo: 'bica-aqueduto', x: 184, y: 7 },
  { id: 'junco-1', tipo: 'junco', x: 177, y: 7 },
  { id: 'junco-2', tipo: 'junco', x: 190, y: 8 },
  { id: 'junco-3', tipo: 'junco', x: 194, y: 6 },
  // a rua
  { id: 'canos-empilhados', tipo: 'canos-empilhados', x: 137, y: 12 },
  { id: 'carrinho-farinha', tipo: 'carrinho-farinha', x: 157, y: 12 },
  { id: 'cipo-agua', tipo: 'cipo-agua', x: 172, y: 12 },
  { id: 'lampiao-aqueduto-1', tipo: 'lampiao', x: 130, y: 14 },
  { id: 'lampiao-aqueduto-2', tipo: 'lampiao', x: 176, y: 14 },
  { id: 'cipreste-aqueduto', tipo: 'cipreste', x: 128, y: 12 },
  { id: 'banco-aqueduto', tipo: 'banco', x: 131, y: 12 },
  // ---- 14/12/2026 (os bairros a 10; o Lucas: "sem poluição só para preencher"): a vida embaixo dos arcos,
  // toda por causa da água que vaza do canal
  // a lavadeira usa a água da bica: o tanque de lavar, o cesto e as roupas secando
  { id: 'tanque-bica', tipo: 'peca', x: 186, y: 7, modelo: { tipo: 'tanque-lavar', w: 2 } },
  { id: 'cesto-lavadeira', tipo: 'peca', x: 188, y: 7, modelo: { tipo: 'cesto-roupa' } },
  { id: 'varal-arcos', tipo: 'peca', x: 180, y: 6, modelo: { tipo: 'varal-roupa', w: 2 } },
  // o consertador do canal: a escada encostada no pilar e os baldes de piche para tapar o furo
  { id: 'escada-canal', tipo: 'peca', x: 192, y: 10, modelo: { tipo: 'escada-pedra' } },
  { id: 'piche-canal', tipo: 'peca', x: 193, y: 10, modelo: { tipo: 'balde-piche' } },
  // a mula da Sérvia bebe na bica antes de subir com os baldes para o alto da Baixada
  { id: 'mula-aguadeira', tipo: 'peca', x: 176, y: 9, modelo: { tipo: 'baia-mula', w: 2, h: 2 } },
];

/** Onde cada enfeite novo do Aqueduto fica sólido (o criarRoma chama). */
export function enfeiteDoAqueduto(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'arco-aqueduto' || e.tipo === 'pilar-aqueduto') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'roda-agua') R(e.x, e.y - 3, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'bica-aqueduto') R(e.x, e.y, e.x + 1, e.y, RUA.FONTE);
  if (e.tipo === 'canos-empilhados' || e.tipo === 'carrinho-farinha') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'cipo-agua') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
}

export const PESSOAS_AQUEDUTO: PessoaRoma[] = [
  {
    id: 'plumbio', nome: 'Plúmbio, o fazedor de canos', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[132, 13], [139, 13]],
    falas: [
      { quem: 'feirante', texto: 'Chumbo é bom porque dobra. Cano duro racha no primeiro inverno. Gente também.' },
      { quem: 'feirante', texto: 'Mandaram eu fazer um cano novo, grosso, que sai do castelo e desce sem nome. Eu fiz. Não me disseram para onde vai. Eu sei para onde vai.' },
    ],
  },
  {
    id: 'caio-aquario', nome: 'Caio, o aquário', quem: 'arquivista', andar: 'rua', pausa: 6000, velocidade: 0.4,
    rota: [[142, 13], [148, 13]],
    falas: [
      { quem: 'arquivista', texto: 'Aquário é quem cuida da água, não é peixe. Todo mundo faz essa piada. Todo mundo.' },
      { quem: 'arquivista', texto: 'Eu conto quanta água entra e quanta sai. Faz um mês que a conta não fecha. Tem água indo para algum lugar que não está no mapa.', emocao: 'pensando' },
    ],
  },
  {
    id: 'ceres-moleira', nome: 'Ceres, a moleira', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.55,
    rota: [[151, 13], [159, 13]],
    falas: [
      { quem: 'povo', texto: 'A roda gira com a água que o castelo não quer. Tudo o que sobra serve para alguma coisa, se alguém deixar.' },
      { quem: 'povo', texto: 'Quando a roda para, a Baixada fica sem pão. Por isso eu fico de olho na água. E por isso eu sei que ela anda diminuindo.' },
    ],
  },
  {
    id: 'frontino', nome: 'Frontino, o curador das águas', quem: 'arquivista', andar: 'rua', pausa: 7000, velocidade: 0.3,
    rota: [[163, 13], [171, 13]],
    falas: [
      { quem: 'arquivista', texto: 'Escrevi um livro inteiro sobre os aquedutos de Roma. A Lei recolheu. Disse que saber de onde vem a água é perigoso.' },
      { quem: 'arquivista', texto: 'Água é como pergunta: se você tampa de um lado, ela sai do outro. Sempre sai.' },
    ],
  },
  {
    id: 'servia', nome: 'Sérvia, a aguadeira', quem: 'povo', andar: 'rua', pausa: 3500, velocidade: 0.45,
    rota: [[132, 13], [146, 13]],
    falas: [
      { quem: 'povo', texto: 'Eu levo água para quem mora lá no alto da Baixada, onde o cano não chega. Sobe e desce, sobe e desce, o dia inteiro.' },
      { quem: 'povo', texto: 'Antes a fonte da praça jorrava alto. Agora pinga. Dizem que é a seca. Não choveu menos. Alguém está bebendo mais.' },
    ],
  },
  {
    id: 'nevio', nome: 'Névio, o menino dos girinos', quem: 'crianca', andar: 'rua', pausa: 2500, velocidade: 0.85,
    rota: [[178, 9], [193, 9]],
    falas: [
      { quem: 'crianca', texto: 'Embaixo dos arcos é o melhor lugar de Roma. Tem girino, tem eco, e ninguém vem mandar a gente sair.' },
      { quem: 'crianca', texto: 'Se você gritar embaixo do arco do meio, ele grita de volta. Eu gritei POR QUÊ e ele respondeu POR QUÊ. Até o arco quer saber.' },
    ],
  },
  {
    id: 'mamerco', nome: 'Mamerco, o guarda do castelo', quem: 'guarda', andar: 'rua', pausa: 6500, velocidade: 0.4,
    rota: [[175, 13], [190, 13]],
    falas: [
      { quem: 'guarda', texto: 'A ordem é: ninguém sobe no canal. Ninguém mexe nas comportas. Ninguém pergunta para onde vai o cano novo.' },
      { quem: 'guarda', texto: 'A terceira ordem é a mais difícil. As pessoas perguntam com os olhos.' },
    ],
  },
  // ---- 14/12/2026 (os bairros a 10): embaixo dos arcos
  {
    // a lavadeira da bica: lava a roupa de meia Baixada com a água que vaza do canal
    id: 'lavinia', nome: 'Lavínia, a lavadeira da bica', quem: 'povo', andar: 'rua', pausa: 4000, velocidade: 0.45,
    visual: { corpo: 'mulher', cabelo: 'lenco', rosto: 'sardas', roupa: 'avental', carrega: 'cesto', pele: '#c89068', corCabelo: '#4a7a86', corRoupa: '#d8d0c0', corDetalhe: '#4a7a86', corCoisa: '#c8a060' },
    rota: [[180, 8], [185, 8]],
    falas: [
      { quem: 'povo', texto: 'A água que vaza da bica é a mais limpa de Roma. Vem direto do monte. Eu lavo aqui e a roupa sai cheirando a neve.' },
      { quem: 'povo', texto: 'Antes vazava pouco. Agora vaza muito. Alguém furou o canal lá em cima. Eu não reclamo: a minha roupa agradece.' },
    ],
  },
  {
    // o consertador do canal: tapa o furo de dia; de noite alguém fura de novo
    id: 'poncio', nome: 'Pôncio, o consertador do canal', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.4,
    visual: { corpo: 'magro', cabelo: 'capuz', rosto: 'barba', roupa: 'tunica-curta', carrega: 'balde', pele: '#a86a40', corCabelo: '#3a3a3a', corRoupa: '#5a5e66', corDetalhe: '#2a2a2a', corCoisa: '#2a2420' },
    rota: [[188, 10], [191, 10]],
    falas: [
      { quem: 'povo', texto: 'Eu tapo o furo do canal com piche. De manhã está tapado. De noite alguém fura de novo. Faz um mês.' },
      { quem: 'povo', texto: 'O furo é sempre do mesmo tamanho. Do tamanho de uma mão pequena. Quem fura quer que a água caia aqui, para a Baixada. Eu acho que eu também quero.', emocao: 'pensando' },
    ],
  },
];

export const COISAS_AQUEDUTO: CoisaRoma[] = [
  { id: 'tres-bocas', andar: 'rua', x: 166, y: 12, falas: [{ quem: 'narrador', texto: 'Na frente do castelo, três bocas de bronze com cabeça de leão: FONTES, TERMAS, CASAS. Das duas primeiras sai um fio de água. A das casas está seca e alguém pôs uma flor dentro.' }] },
  { id: 'inscricao-aqueduto', andar: 'rua', x: 185, y: 12, falas: [{ quem: 'narrador', texto: 'No arco do meio, letras grandes: A ÁGUA É DE TODOS. Por cima, mais novo e torto: A ÁGUA É DA LEI. A tinta nova está descascando.' }] },
  { id: 'canaleta-aqueduto', andar: 'rua', x: 152, y: 14, falas: [{ quem: 'narrador', texto: 'A canaleta da rua corre limpa e gelada. Nela boia um barquinho de casca de pinheiro, com uma vela de pano onde alguém desenhou três estrelas.' }] },
  // 14/12/2026 (os bairros a 10)
  { id: 'lavadouro-bica', andar: 'rua', x: 186, y: 8, falas: [{ quem: 'narrador', texto: 'O tanque de lavar embaixo da bica. A água cai gelada, faz espuma no sabão de cinza e escorre para o brejo. Os girinos do Névio moram no sabão.' }] },
  { id: 'furo-do-canal', andar: 'rua', x: 192, y: 9, falas: [{ quem: 'narrador', texto: 'Lá em cima, no canal, uma mancha preta de piche. No meio dela, um furo novo, redondo, do tamanho de uma mão pequena. A água escapa por ele e cai direto na bica.' }] },
  { id: 'mula-da-bica', andar: 'rua', x: 178, y: 10, falas: [{ quem: 'narrador', texto: 'A mula da Sérvia, bebendo devagar. Nas costas, dois baldes vazios. Ela já sabe o caminho do alto da Baixada sozinha: a Sérvia só vai junto para conversar.' }] },
  { id: 'historia-tabuinha-no-brejo', andar: 'rua', x: 182, y: 10, falas: [{ quem: 'narrador', texto: 'Uma tabuinha de cera caída no junco, embaixo do arco.' }], historia: 'tabuinha-no-brejo', objetoNoChao: 'tabuinha-da-agua' },
  { id: 'subida-canal', andar: 'rua', x: 196, y: 10, falas: [{ quem: 'narrador', texto: 'Pelo último pilar dá para ver o canal lá em cima, com a água correndo. A única escada fica no beco do Castelo da Água, enrolada lá no alto.' }] },
  { id: 'degraus-tufo', andar: 'rua', x: 146, y: 15, falas: [{ quem: 'narrador', texto: 'Os degraus de tufo que descem para a Baixada. Cada um está gasto no meio, de tanta gente subindo com balde.' }] },
];
