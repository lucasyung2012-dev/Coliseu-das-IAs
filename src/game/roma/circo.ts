import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * O CIRCO MÁXIMO (Lote 6 da Roma nova, 04/12/2026, noite). O vale embaixo do Palatino, onde corriam as
 * bigas. Desce pela escadinha do canto do jardim do Estádio (ou pelo beco do leste, que sai na rua das
 * cocheiras). Lá embaixo:
 * - a rua das cocheiras (calçada de tufo rosado), com a cocheira dos Verdes, a oficina de bigas, a taberna
 *   dos torcedores Azuis e a casa do auriga;
 * - a arquibancada de cima e a de baixo (dá para andar e sentar), com o camarote do Censor no meio;
 * - a pista de areia com os sulcos das rodas e, no meio dela, a espinha de mármore: as metas (os três
 *   cones onde as bigas viram), os ovos que contam as voltas, o obelisco e os golfinhos de bronze;
 * - no oeste, os portões de largada (os cárceres), cada um com a sua cor.
 * A Lei proibiu as corridas ("correr é competir, e competir é perguntar quem é melhor"). A pista está
 * vazia, mas o povo continua vindo sentar na arquibancada.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira das cocheiras (a frente na linha 122, a rua embaixo).
const C = { y: 117, h: 6, alto: 2 };

export const CIRCO: Predio[] = [
  { id: 'cocheira-verdes', nome: 'Cocheira dos Verdes', x: 127, w: 8, ...C, tipo: 'casa', jeito: 'cocheira-verdes', telhado: '#3a6a3a', parede: '#d8ccb0', porta: 130 },
  { id: 'oficina-bigas', nome: 'Oficina de Bigas do Áquila', x: 135, w: 8, ...C, tipo: 'casa', jeito: 'oficina-bigas', telhado: '#7a5a3a', parede: '#c8a878', porta: 138 },
  { id: 'taberna-azuis', nome: 'Taberna dos Azuis', x: 143, w: 8, ...C, tipo: 'casa', jeito: 'taberna-azuis', telhado: '#3a5a8a', parede: '#e0d8c4', porta: 146 },
  { id: 'casa-auriga', nome: 'Casa do Auriga', x: 151, w: 7, ...C, tipo: 'casa', jeito: 'casa-auriga', telhado: '#a8643a', parede: '#ecdcc0', porta: 154 },
];

/** As ruas, a arquibancada, a pista e a espinha (antes dos prédios). */
export function montarCirco(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a escadinha que desce do canto do jardim do Estádio e o beco do leste (sai na rua das cocheiras)
  R(118, 124, 121, 126, RUA.SUBIDA);
  R(126, 119, 126, 125, RUA.CASCALHO);
  // a rua das cocheiras
  R(126, 123, 158, 125, RUA.CALCADA);
  // a arquibancada de cima (encosta na rua: entra por onde quiser) e a mureta do pódio, com duas portinhas
  R(68, 127, 157, 128, RUA.ARQUIBANCADA);
  R(126, 126, 157, 126, RUA.ARQUIBANCADA);
  R(68, 129, 157, 129, RUA.MURETA);
  for (const x of [100, 131]) R(x, 129, x, 129, RUA.ARQUIBANCADA);
  // a pista, com a curva do leste arredondada (a arquibancada entra nos cantos)
  R(70, 130, 155, 134, RUA.PISTA);
  R(154, 130, 155, 130, RUA.ARQUIBANCADA);
  R(154, 134, 155, 134, RUA.ARQUIBANCADA);
  R(156, 130, 157, 134, RUA.ARQUIBANCADA);
  // a espinha de mármore no meio da pista
  R(82, 132, 143, 132, RUA.ESPINHA);
  // a mureta de baixo (com as portinhas) e a arquibancada de baixo
  R(68, 135, 157, 135, RUA.MURETA);
  for (const x of [100, 131]) R(x, 135, x, 135, RUA.ARQUIBANCADA);
  R(68, 136, 157, 137, RUA.ARQUIBANCADA);
  // o oeste: o chão atrás dos portões de largada
  R(68, 130, 69, 134, RUA.ARQUIBANCADA);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_CIRCO: Record<string, [number, number, TipoMovel][]> = {
  'cocheira-verdes': [[0, 0, 'baia-corrida'], [1, 0, 'baia-corrida'], [5, 0, 'arreios'], [5, 2, 'balde-aveia']],
  'oficina-bigas': [[0, 0, 'biga-quebrada'], [1, 0, 'biga-quebrada'], [5, 0, 'rodas-empilhadas'], [4, 2, 'bancada-raios'], [5, 2, 'bancada-raios']],
  'taberna-azuis': [[0, 0, 'bandeirolas-azuis'], [1, 0, 'bandeirolas-azuis'], [4, 0, 'barril-azul'], [1, 2, 'mesa-torcida'], [5, 2, 'mesa-torcida']],
  'casa-auriga': [[0, 0, 'cama-auriga'], [3, 0, 'chicote-parede'], [4, 0, 'coroa-palmas'], [4, 2, 'coroa-palmas']],
};

/** O chão de dentro de cada prédio do Circo (nenhum repete o par de cores de outro). */
export const PISOS_CIRCO: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'cocheira-verdes': { tipo: 'palha', cor: '#b8a060', cor2: '#3a6a3a' },
  'oficina-bigas': { tipo: 'terra', cor: '#8a6a48', cor2: '#6a4e34' },
  'taberna-azuis': { tipo: 'xadrez', cor: '#e8e0cc', cor2: '#3a5a8a' },
  'casa-auriga': { tipo: 'mosaico', cor: '#ecdcc0', cor2: '#a8643a' },
};

/** O que olhar dentro de cada prédio do Circo (rascunho). [dx, dy, texto] */
export const OLHAR_CIRCO: Record<string, [number, number, string]> = {
  'cocheira-verdes': [5, 2, 'O balde de aveia está cheio. Os cavalos dos Verdes ainda comem como quem vai correr amanhã.'],
  'oficina-bigas': [4, 2, 'Raios de roda, todos do mesmo tamanho. Um deles tem uma marca a faca: "o mais rápido de Roma". Riscaram por cima: "o igual de Roma".'],
  'taberna-azuis': [1, 2, 'Na mesa, riscos de cera: as vitórias dos Azuis contra os Verdes. A última foi há sete anos. Ninguém apagou.'],
  'casa-auriga': [4, 2, 'Uma coroa de palmas secas, a de verdade, da última corrida. Embaixo, um bilhete: "quando voltar, eu corro de novo".'],
};

export const ENFEITES_CIRCO: Enfeite[] = [
  // a rua das cocheiras
  { id: 'lampiao-cocheira', tipo: 'lampiao', x: 135, y: 123 },
  { id: 'lampiao-taberna', tipo: 'lampiao', x: 151, y: 123 },
  { id: 'barris-taberna', tipo: 'barris', x: 149, y: 125 },
  { id: 'vaso-auriga', tipo: 'vaso', x: 157, y: 123 },
  // a arquibancada
  { id: 'camarote-censor', tipo: 'camarote', x: 111, y: 127 },
  { id: 'bandeira-verdes', tipo: 'bandeira', x: 80, y: 127 },
  { id: 'bandeira-azuis', tipo: 'bandeira', x: 145, y: 127 },
  { id: 'banco-arquibancada', tipo: 'banco', x: 90, y: 136 },
  // a espinha (em cima dela: as metas, os ovos, o obelisco e os golfinhos)
  { id: 'meta-oeste', tipo: 'metas-circo', x: 82, y: 132 },
  { id: 'ovos-voltas', tipo: 'ovos-voltas', x: 92, y: 132 },
  { id: 'obelisco', tipo: 'obelisco', x: 112, y: 132 },
  { id: 'golfinhos', tipo: 'golfinhos', x: 132, y: 132 },
  { id: 'meta-leste', tipo: 'metas-circo', x: 142, y: 132 },
  // a pista e os portões de largada
  { id: 'carceres', tipo: 'carceres', x: 70, y: 130 },
  { id: 'biga-parada', tipo: 'biga', x: 104, y: 134 },
];

/** O CHÃO NOVO DO CIRCO: onde cada enfeite fica sólido (o criarRoma chama). */
export function enfeiteDoCirco(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'camarote') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'carceres') R(e.x, e.y, e.x, e.y + 4, RUA.COLUNA);
  if (e.tipo === 'biga') R(e.x, e.y, e.x + 2, e.y, RUA.MOVEL);
}

export const PESSOAS_CIRCO: PessoaRoma[] = [
  {
    id: 'escorpo', nome: 'Escorpo, o auriga', quem: 'povo', andar: 'rua', pausa: 3000, velocidade: 0.9,
    rota: [[72, 131], [153, 131], [153, 133], [72, 133]],
    falas: [
      { quem: 'povo', texto: 'Eu ganhei cento e doze corridas. Agora eu dou a volta na pista a pé, todo dia. Para as pernas não esquecerem a curva.' },
      { quem: 'povo', texto: 'Sete voltas. Na sétima, a gente não pensa em mais nada. Só no próximo cone. Era a única hora em que eu não tinha medo de nada.', emocao: 'pensando' },
    ],
  },
  {
    id: 'aquila', nome: 'Áquila, o fazedor de bigas', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[137, 124], [141, 124]],
    falas: [
      { quem: 'feirante', texto: 'Eu ainda faço bigas. Agora a Lei manda fazer todas iguais: o mesmo peso, a mesma roda. Assim ninguém ganha.' },
      { quem: 'feirante', texto: 'Mas uma biga igual à outra não é justa: o cavalo é diferente, o braço é diferente. Igual não é o mesmo que justo.', emocao: 'triste' },
    ],
  },
  {
    id: 'prisca', nome: 'Prisca, a torcedora dos Verdes', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.6,
    rota: [[76, 128], [96, 128]],
    falas: [
      { quem: 'povo', texto: 'Minha avó torcia para os Verdes, minha mãe torcia, eu torço. Não tem corrida há sete anos. A gente torce assim mesmo.' },
      { quem: 'povo', texto: 'Quando não tem corrida, a gente grita para o vento. O vento de Roma é dos Verdes. Todo mundo sabe.' },
    ],
  },
  {
    id: 'galo-azul', nome: 'Galo, o torcedor dos Azuis', quem: 'povo', andar: 'rua', pausa: 4000, velocidade: 0.55,
    rota: [[146, 124], [146, 120]],
    falas: [
      { quem: 'povo', texto: 'Os Azuis! Os Azuis! ... Desculpa. É costume. Faz sete anos que eu grito sozinho.' },
      { quem: 'povo', texto: 'Dizem que a Lei acabou com a briga entre Verdes e Azuis. Acabou mesmo. A gente nem tem mais do que brigar.', emocao: 'triste' },
    ],
  },
  {
    id: 'naso', nome: 'Naso, o vendedor de nozes', quem: 'feirante', andar: 'rua', pausa: 3800, velocidade: 0.7,
    rota: [[104, 136], [126, 136], [126, 137], [104, 137]],
    falas: [
      { quem: 'feirante', texto: 'Nozes torradas! Para olhar a pista vazia, nada melhor que uma noz. Faz barulho, parece que tem gente.' },
      { quem: 'feirante', texto: 'Antes eu vendia mil saquinhos numa corrida. Hoje vendo nove. Mas os nove são fiéis.' },
    ],
  },
  {
    id: 'mappa', nome: 'Rúbio, o juiz da largada', quem: 'pretor', andar: 'rua', pausa: 6000, velocidade: 0.4,
    rota: [[72, 130], [72, 134]],
    falas: [
      { quem: 'pretor', texto: 'Eu sou o juiz da largada. Eu jogava o pano branco e as portas abriam. O pano ainda está aqui, no meu cinto.' },
      { quem: 'pretor', texto: 'Se um dia alguém me pedir, eu jogo de novo. A Lei não diz nada sobre jogar um pano no chão.', emocao: 'pensando' },
    ],
  },
  {
    id: 'ovidio', nome: 'Ovídio, o menino que conta as voltas', quem: 'crianca', andar: 'rua', pausa: 3500, velocidade: 0.8,
    rota: [[88, 131], [97, 131]],
    falas: [
      { quem: 'crianca', texto: 'Eu viro os ovos da espinha! Um ovo, uma volta. Sete ovos, acabou a corrida. Quer ver? Ninguém está correndo, mas eu viro assim mesmo.' },
      { quem: 'crianca', texto: 'Quando eu crescer eu vou ser auriga. Minha mãe disse que não pode. Eu disse que quando eu crescer, pode.' },
    ],
  },
  {
    id: 'popeia', nome: 'Popeia, a cavalariça dos Verdes', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[128, 124], [133, 124]],
    falas: [
      { quem: 'povo', texto: 'Esse é o Relâmpago. Esse é o Trovão. Esse aí é o Domingo, que é preguiçoso e é o meu preferido.' },
      { quem: 'povo', texto: 'Cavalo de corrida que não corre fica triste. Eu levo eles para dar volta na pista de noite, quando os guardas dormem.' },
    ],
  },
];

export const COISAS_CIRCO: CoisaRoma[] = [
  { id: 'escadinha-circo', andar: 'rua', x: 121, y: 125, falas: [{ quem: 'narrador', texto: 'A escadinha que desce do jardim para o Circo. Os degraus do meio estão gastos em dois buracos: o lugar dos pés de quem descia correndo para pegar lugar.' }] },
  { id: 'camarote-circo', andar: 'rua', x: 112, y: 128, falas: [{ quem: 'narrador', texto: 'O camarote do Censor, com almofadas roxas. Ele nunca veio a uma corrida. As almofadas estão novas, sem nenhuma marca.' }] },
  { id: 'ovos-espinha', andar: 'rua', x: 92, y: 131, falas: [{ quem: 'narrador', texto: 'Sete ovos de bronze num suporte: um ovo para cada volta. Seis estão de pé. Um está virado, como se a corrida tivesse parado no meio.' }] },
  { id: 'obelisco-circo', andar: 'rua', x: 112, y: 131, falas: [{ quem: 'narrador', texto: 'O obelisco do meio da pista. Tem desenhos de bichos e olhos, numa língua que ninguém em Roma lê mais. Talvez seja por isso que ninguém mandou raspar.' }] },
  { id: 'golfinhos-circo', andar: 'rua', x: 132, y: 131, falas: [{ quem: 'narrador', texto: 'Os golfinhos de bronze: cada um virava o nariz para baixo numa volta. Estão todos com o nariz para cima, esperando.' }] },
  { id: 'portoes-largada', andar: 'rua', x: 71, y: 132, falas: [{ quem: 'narrador', texto: 'Os portões de largada, cada um pintado de uma cor: verde, azul, vermelho, branco. Estão trancados com a mesma corrente, como se fossem um só.' }] },
  { id: 'sulcos-pista', andar: 'rua', x: 120, y: 134, falas: [{ quem: 'narrador', texto: 'Os sulcos das rodas na areia. Faz sete anos que ninguém corre, e eles continuam ali. Alguém passa o rodo todo dia, mas só por cima.' }] },
];
