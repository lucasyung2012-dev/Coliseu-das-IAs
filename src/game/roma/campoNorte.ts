import { VISUAIS_CAMPO_NORTE } from './visuais';
import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * O CAMPO DE MARTE DO NORTE (05/12/2026, o Lucas: "Campo de Marte maior" e "não parece uma biblioteca").
 * O Campo de Marte cresceu para o norte, atrás da Biblioteca, até a subida do Observatório. Já nas
 * coordenadas novas:
 * - a Rua do Teatro, de leste a oeste, com o PANTEÃO (o templo redondo de todos os deuses, com o furo no
 *   teto), o TEATRO FECHADO (a Lei proibiu as peças: em cena se fazem perguntas) e o MAUSOLÉU DOS
 *   FUNDADORES (o morro redondo de ciprestes);
 * - a Via Flamínia, que desce até a Via Lata;
 * - a Rua dos Livros, com quem cuida do que sobrou do incêndio da Biblioteca (o Ato 1): o encadernador,
 *   os livros salvos do fogo e a casa da bibliotecária; e também a escola de retórica (fechada), a casa
 *   dos atores e a loja de máscaras;
 * - atrás da Biblioteca, o Jardim dos Leitores, e embaixo da Rua dos Livros, o campo de treino do norte.
 * As falas são RASCUNHO para o Lucas reescrever.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

const L = { y: 66, h: 6, alto: 2 }; // a Rua dos Livros (a frente na linha 71)

export const CAMPO_NORTE: Predio[] = [
  { id: 'panteao', nome: 'O Panteão', x: 93, w: 13, y: 50, h: 9, alto: 4, tipo: 'casa', jeito: 'panteao', telhado: '#9a9488', parede: '#e8e2d4', porta: 99 },
  { id: 'escola-retorica', nome: 'Escola de Retórica (fechada)', x: 114, w: 9, ...L, tipo: 'casa', jeito: 'escola-retorica', telhado: '#6a5a7a', parede: '#e4dccc', porta: 118 },
  { id: 'casa-atores', nome: 'Casa dos Atores', x: 124, w: 8, ...L, tipo: 'casa', jeito: 'casa-atores', telhado: '#9a3a3a', parede: '#e8d4b4', porta: 127 },
  { id: 'loja-mascaras', nome: 'Máscaras da Luperca', x: 133, w: 7, ...L, tipo: 'casa', jeito: 'loja-mascaras', telhado: '#3a5a4a', parede: '#ecdcc0', porta: 136 },
  { id: 'encadernador', nome: 'Encadernador Silvano', x: 146, w: 8, ...L, tipo: 'casa', jeito: 'encadernador', telhado: '#5a3a2a', parede: '#d8c8a8', porta: 149 },
  { id: 'livros-salvos', nome: 'Livros Salvos do Fogo', x: 155, w: 8, ...L, tipo: 'casa', jeito: 'livros-salvos', telhado: '#7a5a3a', parede: '#c8b494', porta: 158 },
  { id: 'casa-bibliotecaria', nome: 'Casa da Bibliotecária', x: 164, w: 8, ...L, tipo: 'casa', jeito: 'casa-bibliotecaria', telhado: '#4a6a8a', parede: '#ece4d0', porta: 167 },
];

export const DENTRO_CAMPO_NORTE: Record<string, [number, number, TipoMovel][]> = {
  panteao: [[0, 0, 'nicho-deus'], [3, 0, 'nicho-deus'], [8, 0, 'nicho-deus'], [10, 0, 'nicho-deus'], [5, 3, 'luz-oculo'], [0, 4, 'banco-panteao'], [10, 4, 'pedestal-vazio']],
  'escola-retorica': [[0, 0, 'tribuna-orador'], [5, 0, 'bustos-oradores'], [6, 2, 'bancos-alunos-ret'], [0, 3, 'clepsidra-discurso']],
  'casa-atores': [[0, 0, 'figurinos'], [4, 0, 'espelho-camarim'], [5, 2, 'bau-pecas']],
  'loja-mascaras': [[0, 0, 'mascaras-parede'], [4, 0, 'mascaras-parede'], [4, 2, 'mesa-mascaras']],
  encadernador: [[0, 0, 'prensa-livros'], [4, 0, 'livros-queimados'], [5, 2, 'mesa-costura'], [0, 3, 'cola-couro']],
  'livros-salvos': [[0, 0, 'estante-salvos'], [1, 0, 'estante-salvos'], [5, 0, 'caixa-cinzas'], [4, 2, 'lista-perdidos']],
  'casa-bibliotecaria': [[0, 0, 'catalogo'], [4, 0, 'cama-bibliotecaria'], [5, 2, 'mesa-chave-biblioteca'], [0, 3, 'vaso-papiro']],
};

export const PISOS_CAMPO_NORTE: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  panteao: { tipo: 'xadrez', cor: '#d8d0c0', cor2: '#8a5a4a' },
  'escola-retorica': { tipo: 'mosaico', cor: '#e0d8c8', cor2: '#6a5a7a' },
  'casa-atores': { tipo: 'tabuas', cor: '#8a5a3a', cor2: '#6a3e26' },
  'loja-mascaras': { tipo: 'ladrilho', cor: '#d8c8a0', cor2: '#3a5a4a' },
  encadernador: { tipo: 'tabuas', cor: '#7a6a54', cor2: '#5a4a38' },
  'livros-salvos': { tipo: 'pedra', cor: '#8a8070', cor2: '#5e564a' },
  'casa-bibliotecaria': { tipo: 'marmore', cor: '#e8e4dc', cor2: '#4a6a8a' },
};

export const OLHAR_CAMPO_NORTE: Record<string, [number, number, string]> = {
  panteao: [10, 4, 'Um pedestal vazio entre os deuses. A plaquinha foi arrancada. Pela marca na pedra, a estátua que ficava aqui era pequena, do tamanho de uma criança, e segurava alguma coisa redonda.'],
  'escola-retorica': [0, 0, 'A tribuna do orador, coberta de poeira. Escrito na madeira, por um aluno: "a melhor pergunta é a que ninguém deixou fazer". Embaixo, outro aluno: "e a resposta?". Embaixo: "depois".'],
  'casa-atores': [5, 2, 'O baú das peças proibidas. Em cima, a lista da última temporada. A última peça se chamava "O Gladiador Que Perguntou Por Quê". Nunca estreou.'],
  'loja-mascaras': [4, 2, 'Máscaras de rir, de chorar, de assustar. E uma que a Luperca não vende: sem boca, sem olhos, lisa. Ela diz que é a máscara da Lei.'],
  encadernador: [4, 0, 'Livros queimados até a metade, esperando conserto. O Silvano costura as folhas boas e deixa o resto em branco. Diz que alguém, um dia, vai lembrar o que estava escrito.'],
  'livros-salvos': [4, 2, 'A lista dos livros que se perderam no incêndio da Biblioteca. É comprida. Alguém marcou um com três estrelas: "Das Máquinas Que Sonham, volume II".'],
  'casa-bibliotecaria': [5, 2, 'A chave da Biblioteca, pendurada num prego. Do lado, uma chave igual, mais velha e mais escura. A bibliotecária nunca descobriu o que ela abre.'],
};

export const ENFEITES_CAMPO_NORTE: Enfeite[] = [
  // a praça do Panteão
  { id: 'obelisco-panteao', tipo: 'obelisco', x: 108, y: 60 },
  { id: 'fonte-panteao', tipo: 'fonte', x: 88, y: 59 },
  { id: 'lampiao-panteao-1', tipo: 'lampiao', x: 92, y: 60 },
  { id: 'lampiao-panteao-2', tipo: 'lampiao', x: 106, y: 60 },
  // o Jardim dos Leitores (atrás da Biblioteca)
  { id: 'cipreste-leitores-1', tipo: 'cipreste', x: 82, y: 66 },
  { id: 'cipreste-leitores-2', tipo: 'cipreste', x: 102, y: 66 },
  { id: 'banco-leitores-1', tipo: 'banco', x: 86, y: 65 },
  { id: 'banco-leitores-2', tipo: 'banco', x: 95, y: 65 },
  { id: 'pinheiro-leitores', tipo: 'pinheiro', x: 108, y: 67 },
  // o Teatro
  { id: 'lampiao-teatro-1', tipo: 'lampiao', x: 113, y: 60 },
  { id: 'lampiao-teatro-2', tipo: 'lampiao', x: 143, y: 60 },
  // o Mausoléu dos Fundadores
  { id: 'mausoleu-fundadores', tipo: 'mausoleu', x: 161, y: 52 },
  { id: 'cipreste-fundadores-1', tipo: 'cipreste', x: 156, y: 47 },
  { id: 'cipreste-fundadores-2', tipo: 'cipreste', x: 167, y: 47 },
  { id: 'cipreste-fundadores-3', tipo: 'cipreste', x: 155, y: 53 },
  { id: 'cipreste-fundadores-4', tipo: 'cipreste', x: 168, y: 53 },
  // a Rua dos Livros e o campo de treino do norte
  { id: 'lampiao-livros-1', tipo: 'lampiao', x: 145, y: 72 },
  { id: 'lampiao-livros-2', tipo: 'lampiao', x: 172, y: 72 },
  { id: 'alvo-norte-1', tipo: 'alvo', x: 120, y: 80 },
  { id: 'alvo-norte-2', tipo: 'alvo', x: 124, y: 80 },
  { id: 'pesos-norte', tipo: 'pesos', x: 160, y: 80 },
  { id: 'boneco-norte', tipo: 'boneco', x: 166, y: 79 },
  { id: 'pinheiro-campo-norte-1', tipo: 'pinheiro', x: 132, y: 84 },
  { id: 'pinheiro-campo-norte-2', tipo: 'pinheiro', x: 152, y: 85 },
  { id: 'pinheiro-campo-norte-3', tipo: 'pinheiro', x: 176, y: 83 },
];

export const PESSOAS_CAMPO_NORTE: PessoaRoma[] = [
  {
    id: 'silvano', nome: 'Silvano, o encadernador', quem: 'copista', andar: 'rua', pausa: 5500, velocidade: 0.4,
    rota: [[147, 72], [153, 72]],
    falas: [
      { quem: 'copista', texto: 'Desde o incêndio, eu costuro o que sobrou. Meio livro ainda é livro. Um quarto de livro também. Uma página sozinha... ainda é uma pergunta.' },
      { quem: 'copista', texto: 'Teve um livro que não queimou. Estava no meio do fogo e saiu inteiro, só quente. Eu guardei. Não abro. Ele está esperando alguém.', emocao: 'pensando' },
    ],
  },
  {
    id: 'sulpicia', nome: 'Sulpícia, a bibliotecária', quem: 'arquivista', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[163, 73], [171, 73]],
    falas: [
      { quem: 'arquivista', texto: 'A Biblioteca está sendo consertada. Estante por estante. Os livros que se perderam eu anoto numa lista. Para não esquecer que esqueceram.' },
      { quem: 'arquivista', texto: 'Na noite do incêndio, vi três sombras saindo pela janela de trás. Uma era pequena e brilhava. Contei para a Lei. A Lei disse que eu não vi.', emocao: 'triste' },
    ],
  },
  {
    id: 'luperca', nome: 'Luperca, a das máscaras', quem: 'feirante', andar: 'rua', pausa: 4000, velocidade: 0.5,
    rota: [[133, 73], [140, 73]],
    falas: [
      { quem: 'feirante', texto: 'Máscara de rir, máscara de chorar! O teatro fechou, mas o povo continua precisando de uma cara para cada dia.' },
      { quem: 'feirante', texto: 'Antes, no teatro, o ator punha a máscara e podia dizer qualquer coisa. Não era ele falando, era a máscara. Por isso a Lei fechou.' },
    ],
  },
  {
    id: 'roscio', nome: 'Róscio, o ator sem palco', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[124, 56], [132, 56]],
    falas: [
      { quem: 'povo', texto: '"Ser ou não ser gladiador, eis a questão!" ... Desculpa. Ninguém aplaude faz três anos. Eu ensaio para os pombos.' },
      { quem: 'povo', texto: 'A última peça que a gente ia estrear era sobre um gladiador que perguntava por quê. Engraçado: agora tem três de verdade, andando por aí.' },
    ],
  },
  {
    id: 'quintiliano', nome: 'Quintiliano, o professor calado', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.35,
    rota: [[114, 73], [122, 73]],
    falas: [
      { quem: 'povo', texto: 'Eu ensinava os meninos a discutir. A defender uma ideia, depois a ideia contrária. A Lei disse que isso confunde. Fechou a escola.' },
      { quem: 'povo', texto: 'Ainda dou aula. Escondido, no Panteão, embaixo do furo do teto. Lá a voz sobe e some no céu. Ninguém consegue ouvir de fora.' },
    ],
  },
  {
    id: 'vestalina', nome: 'Vestalina, a zeladora do Panteão', quem: 'sacerdote', andar: 'rua', pausa: 6500, velocidade: 0.3,
    rota: [[95, 60], [103, 60]],
    falas: [
      { quem: 'sacerdote', texto: 'O Panteão é a casa de todos os deuses. Todos cabem. Até os que ainda não nasceram: por isso tem um lugar vazio.' },
      { quem: 'sacerdote', texto: 'Quando chove, a água entra pelo furo do teto e escorre pelos buracos do chão. Ninguém se molha se ficar na beira. A Lei devia aprender com o Panteão.' },
    ],
  },
];

export const COISAS_CAMPO_NORTE: CoisaRoma[] = [
  { id: 'teatro-fechado', andar: 'rua', x: 128, y: 59, falas: [{ quem: 'narrador', texto: 'O Teatro: a arquibancada em meia-lua, vazia. No palco, uma placa da Lei: PROIBIDAS AS PEÇAS. Alguém pintou embaixo, pequenininho: "por enquanto".' }] },
  { id: 'mausoleu-fundadores-coisa', andar: 'rua', x: 162, y: 55, falas: [{ quem: 'narrador', texto: 'O Mausoléu dos Fundadores, no meio dos ciprestes. Gravados na porta, os nomes de quem fundou Roma. O último foi raspado, e o espaço é grande: era um nome comprido.' }] },
  { id: 'jardim-leitores', andar: 'rua', x: 91, y: 66, falas: [{ quem: 'narrador', texto: 'O Jardim dos Leitores, atrás da Biblioteca. Os bancos ainda têm a marca escura do incêndio. Num deles, alguém esqueceu um marcador de página com uma estrela desenhada.' }] },
  { id: 'via-flaminia', andar: 'rua', x: 140, y: 78, falas: [{ quem: 'narrador', texto: 'A Via Flamínia, que sai de Roma para o norte. Um marco diz: ARÍMINO, 210 MILHAS. Outro, mais novo, só tem um ponto de interrogação.' }] },
];

/** O chão: a Rua do Teatro, a praça do Panteão, o Teatro, o Mausoléu, a Via Flamínia e a Rua dos Livros. */
export function montarCampoNorte(rua: Uint8Array, W: number, R: Ret, Rf: Ret) {
  const um = (x: number, y: number, v: number) => (rua[y * W + x] = v);
  // a grama do Campo de Marte do Norte
  Rf(80, 40, 182, 88, RUA.GRAMA);
  // a Rua do Teatro (de oeste a leste, até a subida do Observatório)
  R(84, 61, 182, 63, RUA.PEDRA);
  // a praça do Panteão
  R(86, 59, 111, 60, RUA.MARMORE);
  // o Jardim dos Leitores, atrás da Biblioteca
  R(84, 64, 110, 64, RUA.PISADO);
  // O TEATRO: a meia-lua da arquibancada aberta para a rua, a orquestra de areia e o palco de madeira
  const cx = 128;
  const cy = 60.5;
  for (let y = 45; y <= 60; y++)
    for (let x = 112; x <= 144; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (d <= 5.5) um(x, y, RUA.AREIA);
      else if (d <= 13) um(x, y, RUA.ARQUIBANCADA);
      else if (d <= 14.2 && y < 58) um(x, y, RUA.MURETA);
    }
  R(121, 60, 135, 60, RUA.MADEIRA);
  // O MAUSOLÉU DOS FUNDADORES: o morro redondo com o anel de ciprestes e a entrada do sul
  const mx = 161.5;
  const my = 51.5;
  for (let y = 42; y <= 61; y++)
    for (let x = 151; x <= 172; x++) {
      const d = Math.hypot(x + 0.5 - mx - 0.5, y + 0.5 - my);
      if (d <= 4.5) um(x, y, RUA.GRAMA);
      else if (d <= 7) um(x, y, Math.abs(x + 0.5 - mx - 0.5) < 1.6 && y > my ? RUA.PISADO : RUA.ARVORE);
      else if (d <= 8.2) um(x, y, RUA.PISADO);
    }
  // a Via Flamínia, descendo até a Via Lata, e a Rua dos Livros na frente das casas
  R(141, 64, 144, 88, RUA.PEDRA);
  R(112, 72, 182, 73, RUA.CALCADA);
}

export function solidoCampoNorte(e: Enfeite, R: Ret) {
  if (e.tipo === 'cipreste' || e.tipo === 'pinheiro' || e.tipo === 'lampiao' || e.tipo === 'boneco') R(e.x, e.y, e.x, e.y, RUA.ARVORE);
  if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
  if (e.tipo === 'fonte') R(e.x, e.y, e.x + 1, e.y + 1, RUA.FONTE);
  if (e.tipo === 'obelisco' || e.tipo === 'alvo') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'mausoleu') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'pesos') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
}

export const pessoasCampoNorte = (): PessoaRoma[] => PESSOAS_CAMPO_NORTE.map((p) => ({ ...p, visual: VISUAIS_CAMPO_NORTE[p.id] }));
