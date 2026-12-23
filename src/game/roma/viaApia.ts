import { RUA, SALA, criarGrade, retangulo, type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type SalaRoma, type TipoMovel } from './romaNova';

/**
 * A VIA ÁPIA E AS CATACUMBAS (Lote 7 da Roma nova, 04/12/2026, noite). Onde antes ficava o tapume, no
 * fim do caminho do Ludus, agora começa a Via Ápia: a estrada comprida de lajes pretas que sai de Roma
 * para o sul. Em Roma, os mortos ficam fora da cidade, na beira da estrada. Por isso:
 * - na fileira do norte, os túmulos que parecem casinhas: o columbário (o pombal de urnas), o túmulo
 *   do padeiro (com os buracos de forno na parede), a casa do coveiro e as flores para os mortos;
 * - no sul, a grama com os ciprestes, o mausoléu redondo, os sarcófagos de pedra e a escada que desce
 *   para as CATACUMBAS: os corredores de baixo da terra, com os nichos nas paredes, os peixes pintados
 *   e as lamparinas (é por aqui que o Helios passa no trecho escuro, e onde o povo guardava o que a Lei
 *   mandou esquecer).
 * O caminho de terra do Ludus desce até a estrada, e um pedacinho de calçada liga a rua das cocheiras
 * do Circo ao caminho (antes era tudo fechado).
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira dos túmulos (a frente na linha 133, a estrada embaixo).
const T = { y: 128, h: 5, alto: 1 };

export const VIA_APIA: Predio[] = [
  { id: 'columbario', nome: 'Columbário dos Libertos', x: 166, w: 8, ...T, tipo: 'casa', jeito: 'columbario', telhado: '#8a7a6a', parede: '#e0d4bc', porta: 169 },
  { id: 'tumba-padeiro', nome: 'Túmulo do Padeiro Eurísaces', x: 174, w: 8, ...T, tipo: 'casa', jeito: 'tumba-padeiro', telhado: '#9a8a70', parede: '#d8c8a0', porta: 177 },
  { id: 'casa-fossor', nome: 'Casa do Coveiro', x: 182, w: 7, ...T, tipo: 'casa', jeito: 'casa-fossor', telhado: '#5a4a3a', parede: '#a89a84', porta: 185 },
  { id: 'flores-mortos', nome: 'Flores da Dona Pompônia', x: 189, w: 6, ...T, tipo: 'casa', jeito: 'flores-mortos', telhado: '#7a4a6a', parede: '#e8dcd0', porta: 191 },
];

/** O caminho, a estrada, a grama do sul e a escada das catacumbas (antes dos prédios). */
export function montarViaApia(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // o caminho do Ludus continua para o sul (sem o tapume) e a calçadinha que vem do Circo
  R(160, 125, 164, 132, RUA.PISADO);
  R(159, 124, 159, 125, RUA.CALCADA);
  // a Via Ápia: lajes pretas de basalto com o meio-fio alto
  R(160, 133, 197, 135, RUA.APIA);
  // a grama do sul, onde ficam os ciprestes e os sarcófagos
  R(160, 136, 197, 137, RUA.GRAMA);
  // a escada das catacumbas, com a mureta em volta (aberta para a estrada)
  R(178, 136, 182, 137, RUA.MURETA);
  R(179, 136, 181, 137, RUA.ESCADARIA);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_APIA: Record<string, [number, number, TipoMovel][]> = {
  columbario: [[0, 0, 'nichos-urnas'], [1, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [5, 0, 'nichos-urnas'], [0, 2, 'lamparina-votiva'], [5, 2, 'lamparina-votiva']],
  'tumba-padeiro': [[0, 0, 'relevo-padeiro'], [1, 0, 'relevo-padeiro'], [5, 0, 'urna-pao'], [4, 2, 'cesta-oferenda']],
  'casa-fossor': [[0, 0, 'pas-coveiro'], [2, 0, 'catre-coveiro'], [4, 2, 'mapa-galerias']],
  'flores-mortos': [[0, 0, 'coroas-flores'], [3, 0, 'balde-rosas'], [3, 2, 'mesa-coroas']],
};

/** O chão de dentro de cada prédio da Via Ápia (nenhum repete o par de cores de outro). */
export const PISOS_APIA: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  columbario: { tipo: 'mosaico', cor: '#d8ccb4', cor2: '#3a3a3a' },
  'tumba-padeiro': { tipo: 'pedra', cor: '#b8aa8c', cor2: '#9a8c70' },
  'casa-fossor': { tipo: 'terra', cor: '#5a4a38', cor2: '#40342a' },
  'flores-mortos': { tipo: 'ladrilho', cor: '#d8b8c0', cor2: '#c09aa4' },
};

/** O que olhar dentro de cada prédio da Via Ápia (rascunho). [dx, dy, texto] */
export const OLHAR_APIA: Record<string, [number, number, string]> = {
  columbario: [4, 0, 'Centenas de nichos com urnas, cada um com um nome. Em alguns, além do nome, uma frase: "gostava de figo", "cantava errado", "perguntava demais".'],
  'tumba-padeiro': [0, 0, 'Na parede, a história do padeiro esculpida: ele peneirando a farinha, amassando, assando. Ele quis ser lembrado pelo pão. Ninguém mandou raspar pão.'],
  'casa-fossor': [4, 2, 'O mapa das galerias de baixo, desenhado a carvão. Uma delas está marcada com um peixinho e uma palavra: GUARDADO.'],
  'flores-mortos': [3, 2, 'Coroas de flores prontas. Num cartão: "para quem não tem ninguém". A Dona Pompônia leva uma por dia, para um nicho diferente.'],
};

export const ENFEITES_APIA: Enfeite[] = [
  // o caminho e o marco
  { id: 'marco-miliario', tipo: 'marco', x: 160, y: 131 },
  { id: 'cipreste-caminho', tipo: 'cipreste', x: 165, y: 131 },
  // a estrada
  { id: 'lampiao-apia-1', tipo: 'lampiao', x: 173, y: 133 },
  { id: 'lampiao-apia-2', tipo: 'lampiao', x: 188, y: 133 },
  { id: 'vaso-flores-mortos', tipo: 'vaso', x: 195, y: 133 },
  // a grama do sul
  { id: 'mausoleu', tipo: 'mausoleu', x: 166, y: 137 },
  { id: 'cipreste-apia-1', tipo: 'cipreste', x: 161, y: 137 },
  { id: 'cipreste-apia-2', tipo: 'cipreste', x: 171, y: 137 },
  { id: 'sarcofago-1', tipo: 'sarcofago', x: 174, y: 137 },
  { id: 'cipreste-apia-3', tipo: 'cipreste', x: 184, y: 137 },
  { id: 'sarcofago-2', tipo: 'sarcofago', x: 187, y: 137 },
  { id: 'cipreste-apia-4', tipo: 'cipreste', x: 191, y: 137 },
  { id: 'banco-apia', tipo: 'banco', x: 194, y: 136 },
];

/** Onde cada enfeite novo da Via Ápia fica sólido (o criarRoma chama). */
export function enfeiteDaApia(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'marco') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'mausoleu') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'sarcofago') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
}

export const PASSAGENS_APIA: Passagem[] = [
  { id: 'descida-catacumbas', tipo: 'descida', a: { andar: 'rua', x: 180, y: 136 }, b: { andar: 'sala:catacumbas', x: 12, y: 10 } },
];

/**
 * AS CATACUMBAS: os corredores estreitos debaixo da Via Ápia, com nichos (os lóculos) dos dois lados,
 * peixes pintados na parede, lamparinas nos nichos e, no fundo, a sala redonda onde o povo escondeu os
 * livros, as liras e os brinquedos que a Lei mandou queimar.
 */
export function salaDasCatacumbas(): SalaRoma {
  const w = 25;
  const h = 14;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  // as paredes de dentro: três corredores que se ligam (um labirintinho)
  retangulo(g, w, 6, 2, 6, 9, SALA.PAREDE);
  retangulo(g, w, 17, 5, 17, 12, SALA.PAREDE);
  // a sala redonda do fundo (o tapete é o chão de mosaico velho)
  retangulo(g, w, 19, 2, 23, 6, SALA.TAPETE);
  const moveis: SalaRoma['moveis'] = [
    { x: 2, y: 2, tipo: 'loculos' }, { x: 3, y: 2, tipo: 'loculos' }, { x: 4, y: 2, tipo: 'peixe-parede' },
    { x: 1, y: 6, tipo: 'loculos' }, { x: 1, y: 7, tipo: 'loculos' },
    { x: 8, y: 2, tipo: 'loculos' }, { x: 9, y: 2, tipo: 'peixe-parede' }, { x: 10, y: 2, tipo: 'loculos' },
    { x: 14, y: 2, tipo: 'loculos' }, { x: 15, y: 2, tipo: 'loculos' }, { x: 16, y: 2, tipo: 'loculos' },
    { x: 14, y: 11, tipo: 'loculos' }, { x: 16, y: 11, tipo: 'peixe-parede' },
    // o ARQUIVO do fundo (igual à cena dos atos): os gaveteiros até o teto, a escada encostada e, no meio, a
    // máquina com o olho roxo que lê os papéis; as caixas dos esquecidos e a lira ficam no canto
    { x: 19, y: 2, tipo: 'arquivo-gaveteiro' }, { x: 20, y: 2, tipo: 'escada-arquivo' }, { x: 21, y: 2, tipo: 'maquina-olho' },
    { x: 22, y: 2, tipo: 'arquivo-gaveteiro' }, { x: 23, y: 2, tipo: 'arquivo-gaveteiro' },
    { x: 23, y: 4, tipo: 'caixa-esquecidos' }, { x: 23, y: 5, tipo: 'caixa-esquecidos' }, { x: 20, y: 6, tipo: 'lira-escondida' },
    // (23/12/2026) mais gaveteiros na parede da direita (a gaveta "P" da cena c4-gavetas) e, no canto de baixo, a
    // escada que sobe do Ninho dos Ratos (catacumbasFundas.ts)
    { x: 23, y: 8, tipo: 'arquivo-gaveteiro' }, { x: 23, y: 9, tipo: 'arquivo-gaveteiro' }, { x: 23, y: 10, tipo: 'arquivo-gaveteiro' },
    { x: 3, y: 1, tipo: 'tocha' }, { x: 9, y: 1, tipo: 'tocha' }, { x: 15, y: 1, tipo: 'tocha' }, { x: 21, y: 1, tipo: 'tocha' },
  ];
  for (const m of moveis) if (m.tipo !== 'tocha') g[m.y * w + m.x] = SALA.MOVEL;
  return { id: 'catacumbas', nome: 'As Catacumbas', estilo: 'catacumbas', embaixo: true, w, h, grade: g, entrada: [12, 9], moveis };
}

export const PESSOAS_APIA: PessoaRoma[] = [
  {
    id: 'eutropio', nome: 'Eutrópio, o coveiro', quem: 'zelador', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[183, 134], [192, 134]],
    falas: [
      { quem: 'zelador', texto: 'Eu cavo as galerias lá de baixo há trinta anos. Lá embaixo é a única parte de Roma onde ninguém escuta o que a gente fala.' },
      { quem: 'zelador', texto: 'Se for descer, leve luz. E conte as curvas. Quem não conta as curvas fica lá embaixo mais tempo do que queria.', emocao: 'pensando' },
    ],
  },
  {
    id: 'pomponia', nome: 'Dona Pompônia, a florista', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.4,
    rota: [[190, 134], [196, 134]],
    falas: [
      { quem: 'feirante', texto: 'Flores para os mortos! ... Os vivos também podem comprar. Mas os mortos agradecem mais.' },
      { quem: 'feirante', texto: 'A Lei proibiu chorar em público. Então o povo vem chorar aqui, que é fora da cidade. Eu vendo lenço também.', emocao: 'triste' },
    ],
  },
  {
    id: 'cesonia', nome: 'Cesônia, a viajante', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.7,
    rota: [[162, 134], [180, 134]],
    falas: [
      { quem: 'povo', texto: 'Eu vim de Cápua a pé, pela Ápia. Três dias de estrada. Em todo marco, alguém tinha riscado uma pergunta. Eu fui respondendo.' },
      { quem: 'povo', texto: 'Na estrada, ninguém fiscaliza o que você pensa. É por isso que a estrada é tão comprida.' },
    ],
  },
  {
    id: 'rufo-guarda', nome: 'Rufo, o guarda da estrada', quem: 'guarda', andar: 'rua', pausa: 5500, velocidade: 0.5,
    rota: [[162, 127], [162, 131]],
    falas: [
      { quem: 'guarda', texto: 'Tiraram o tapume. Agora eu guardo a estrada inteira. A estrada vai até o mar. Eu não vou até o mar.' },
      { quem: 'guarda', texto: 'Ninguém desce nas catacumbas. Pelo menos é o que eu escrevo no relatório. É mais fácil escrever do que descer.' },
    ],
  },
  {
    id: 'deodato', nome: 'Deodato, o menino do columbário', quem: 'crianca', andar: 'rua', pausa: 3500, velocidade: 0.8,
    rota: [[167, 134], [172, 134]],
    falas: [
      { quem: 'crianca', texto: 'Meu avô está ali dentro, no nicho de cima. Eu venho contar para ele como foi o dia. Ele não responde, mas antes também não.' },
      { quem: 'crianca', texto: 'Tem um peixinho pintado na parede lá de baixo. O coveiro disse que é um sinal: quer dizer "aqui é amigo".' },
    ],
  },
  {
    id: 'lalia', nome: 'Lália, a guardiã das catacumbas', quem: 'sibila', andar: 'sala:catacumbas', pausa: 7000, velocidade: 0.35,
    rota: [[13, 4], [16, 4]],
    falas: [
      { quem: 'sibila', texto: 'Tudo o que a Lei mandou queimar, alguém trouxe para cá antes do fogo. Liras, livros, brinquedos, cartas. Eu cuido de tudo.' },
      { quem: 'sibila', texto: 'Não é para esconder para sempre. É só até alguém lá em cima voltar a perguntar.', emocao: 'pensando' },
    ],
  },
];

export const COISAS_APIA: CoisaRoma[] = [
  { id: 'marco', andar: 'rua', x: 160, y: 132, falas: [{ quem: 'narrador', texto: 'O marco da Via Ápia: "ROMA I". Embaixo, riscado a faca por algum viajante: "e depois do I, o que vem?".' }] },
  { id: 'mausoleu-redondo', andar: 'rua', x: 167, y: 135, falas: [{ quem: 'narrador', texto: 'O mausoléu redondo, alto como uma torre. O nome da mulher que está lá dentro foi raspado. Alguém escreveu de novo, a carvão, por cima.' }] },
  { id: 'sarcofago', andar: 'rua', x: 175, y: 135, falas: [{ quem: 'narrador', texto: 'Um sarcófago de pedra com crianças brincando esculpidas em volta. Uma delas segura um pião. A Lei proibiu o pião (girar é perguntar para onde).' }] },
  { id: 'escada-catacumbas', andar: 'rua', x: 181, y: 135, falas: [{ quem: 'narrador', texto: 'A escada que desce para as catacumbas. Do fundo sobe um ar frio e o cheiro de vela apagada.' }] },
  { id: 'peixe-catacumba', andar: 'sala:catacumbas', x: 9, y: 3, falas: [{ quem: 'narrador', texto: 'Um peixe pintado na parede, com três riscos. Embaixo, em letrinha pequena: "por aqui".' }] },
  { id: 'maquina-arquivo', andar: 'sala:catacumbas', x: 21, y: 3, falas: [{ quem: 'narrador', texto: 'A máquina do Arquivo, com o olho roxo no meio. Ela lê cada papel que entra e diz em qual gaveta ele vai. Ainda está quente.' }] },
  { id: 'esquecidos', andar: 'sala:catacumbas', x: 22, y: 4, falas: [{ quem: 'narrador', texto: 'Caixas e caixas: liras sem corda, piões, tabuleiros de jogo, cartas de amor. Tudo com etiqueta, tudo com o nome do dono. Ninguém roubou nada.' }] },
  { id: 'lira-catacumba', andar: 'sala:catacumbas', x: 20, y: 5, falas: [{ quem: 'narrador', texto: 'Uma lira de madeira, a única com todas as cordas. Alguém afina ela toda semana.' }] },
];
