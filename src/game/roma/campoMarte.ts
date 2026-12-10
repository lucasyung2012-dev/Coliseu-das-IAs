import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';
import { MOVEIS_DO_CANTINHO, coisasDoCantinho } from './cantinhoDaLivia';

/**
 * O CAMPO DE MARTE (Lote 8 da Roma nova, 04/12/2026, noite). O campo aberto a oeste do Fórum, na curva
 * do Tibre, onde os jovens treinavam e onde fica a BIBLIOTECA (a do Ato 1: queimou no incêndio, e agora
 * estão consertando, com as estantes novas ao lado das queimadas). Sai do Fórum pela rua de saibro
 * vermelho do oeste. Lá:
 * - a fileira do norte: a casa dos copistas, a Biblioteca (a cúpula que se vê de longe; lá dentro, no lado
 *   direito do salão, o cantinho onde a Lívia mora: cantinhoDaLivia.ts) e o pergaminheiro;
 * - o campo no meio: grama, o relógio de sol gigante (o obelisco com as linhas no chão), o Altar da Paz,
 *   o alvo dos arqueiros e a pista de corrida dos meninos;
 * - a fileira do sul: as termas de Agripa, o arqueiro e o tinteiro.
 * Pela ponta leste da rua de cima sobe a escadaria do Observatório.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira do norte (a frente na linha 40) e a do sul (a frente na linha 57).
const N = { y: 34, h: 6, alto: 2 };
const S = { y: 51, h: 6, alto: 2 };

export const CAMPO_MARTE: Predio[] = [
  { id: 'copistas', nome: 'Casa dos Copistas', x: 27, w: 9, ...N, tipo: 'casa', jeito: 'copistas', telhado: '#8a6a4a', parede: '#e8dcc4', porta: 31 },
  { id: 'biblioteca', nome: 'A Biblioteca', x: 38, w: 18, y: 22, h: 18, alto: 3, tipo: 'pequeno', jeito: 'biblioteca', inteiro: true, telhado: '#6a8a9a', parede: '#ece4d0', porta: 46 },
  { id: 'pergaminheiro', nome: 'Pergaminhos do Átalo', x: 57, w: 7, ...N, tipo: 'casa', jeito: 'pergaminheiro', telhado: '#a8844a', parede: '#e0d0b0', porta: 60 },
  { id: 'termas-agripa', nome: 'Termas de Agripa', x: 26, w: 11, ...S, tipo: 'casa', jeito: 'termas-agripa', telhado: '#5a7a8a', parede: '#e4e0d4', porta: 31 },
  { id: 'arqueiro', nome: 'Arcos do Cílon', x: 39, w: 7, ...S, tipo: 'casa', jeito: 'arqueiro', telhado: '#6a4a2a', parede: '#c8b48c', porta: 42 },
  { id: 'tinteiro', nome: 'Tintas da Ênia', x: 48, w: 7, ...S, tipo: 'casa', jeito: 'tinteiro', telhado: '#3a3a5a', parede: '#d8d0c4', porta: 51 },
];

/** O canto de dentro da Biblioteca (o primeiro quadradinho depois das paredes): onde começa o cantinho da Lívia. */
const BIBLIOTECA = CAMPO_MARTE.find((p) => p.id === 'biblioteca')!;
const BIB_X = BIBLIOTECA.x + 1;
const BIB_Y = BIBLIOTECA.y + 1;

/** As ruas e o campo (antes dos prédios). */
export function montarCampoMarte(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a rua de cima, de saibro vermelho, na frente da Biblioteca
  R(25, 40, 66, 42, RUA.SAIBRO);
  // o campo aberto, com a pista de corrida dos meninos (terra batida) atravessada
  R(25, 43, 66, 50, RUA.GRAMA);
  R(25, 46, 66, 46, RUA.TERRA);
  // o beco do leste (liga o campo à rua de baixo) e a rua de baixo, que entra no Fórum pelo oeste
  R(56, 51, 66, 56, RUA.GRAMA);
  R(25, 57, 67, 60, RUA.SAIBRO);
  // o relógio de sol gigante: as linhas das horas no chão do campo (o obelisco é um enfeite)
  R(34, 44, 52, 44, RUA.LINHA_HORA);
  R(43, 45, 43, 49, RUA.LINHA_HORA);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_CAMPO: Record<string, [number, number, TipoMovel][]> = {
  copistas: [[0, 0, 'mesa-copiar'], [1, 0, 'mesa-copiar'], [5, 0, 'potes-tinta-preta'], [6, 2, 'mesa-copiar'], [0, 3, 'rolos-copiados']],
  // A BIBLIOTECA (igual às cenas dos atos, e maior por fora também): as estantes da parede do fundo com a
  // escada de pedra no canto, duas fileiras de estantes com corredores e escadinhas, as mesas de leitura com
  // vela, o salão das colunas com a estátua de bronze entre os estandartes e as estantes dos lados da porta.
  // 10/12/2026: as duas mesas de leitura da direita deram lugar ao cantinho da Lívia (cantinhoDaLivia.ts)
  biblioteca: [
    [0, 0, 'estante-alta'], [1, 0, 'estante-escada'], [2, 0, 'estante-alta'], [3, 0, 'estante-alta'], [4, 0, 'janela-arco'], [5, 0, 'estante-alta'], [6, 0, 'estante-alta'], [7, 0, 'estante-alta'], [8, 0, 'estante-alta'], [9, 0, 'estante-alta'], [10, 0, 'estante-alta'], [11, 0, 'janela-arco'], [12, 0, 'estante-alta'], [13, 0, 'estante-escada'], [14, 0, 'estante-alta'], [15, 0, 'escada-pedra'],
    [0, 2, 'estante-alta'], [1, 2, 'estante-escada'], [2, 2, 'estante-alta'], [4, 2, 'estante-alta'], [5, 2, 'estante-escada'], [6, 2, 'estante-alta'], [9, 2, 'estante-alta'], [10, 2, 'estante-escada'], [11, 2, 'estante-alta'], [13, 2, 'estante-alta'], [14, 2, 'estante-escada'], [15, 2, 'estante-alta'],
    [0, 4, 'estante-alta'], [1, 4, 'estante-escada'], [2, 4, 'estante-alta'], [4, 4, 'estante-alta'], [5, 4, 'estante-escada'], [6, 4, 'estante-alta'], [9, 4, 'estante-alta'], [10, 4, 'estante-escada'], [11, 4, 'estante-alta'], [13, 4, 'estante-alta'], [14, 4, 'estante-escada'], [15, 4, 'estante-alta'],
    [1, 6, 'mesa-vela'], [2, 6, 'mesa-vela'],
    ...MOVEIS_DO_CANTINHO,
    [3, 7, 'coluna-salao'], [12, 7, 'coluna-salao'],
    [6, 8, 'estandarte-livro'], [7, 8, 'estatua-guardiao'], [8, 8, 'estandarte-livro'],
    [3, 10, 'coluna-salao'], [5, 10, 'mesa-vela'], [6, 10, 'mesa-vela'], [9, 10, 'mesa-vela'], [10, 10, 'mesa-vela'], [12, 10, 'coluna-salao'],
    [0, 12, 'estante-alta'], [1, 12, 'estante-alta'], [2, 12, 'estante-alta'], [13, 12, 'estante-alta'], [14, 12, 'estante-alta'], [15, 12, 'estante-alta'],
    [3, 13, 'coluna-salao'], [12, 13, 'coluna-salao'],
    [0, 14, 'estante-alta'], [1, 14, 'estante-alta'], [2, 14, 'estante-alta'], [5, 14, 'estante-alta'], [6, 14, 'estante-alta'], [8, 14, 'estante-alta'], [9, 14, 'estante-alta'], [13, 14, 'estante-alta'], [14, 14, 'estante-alta'], [15, 14, 'estante-alta'],
  ],
  pergaminheiro: [[0, 0, 'peles-esticadas'], [1, 0, 'peles-esticadas'], [4, 2, 'mesa-raspar']],
  'termas-agripa': [[0, 0, 'tanque-frio'], [1, 0, 'tanque-frio'], [2, 0, 'tanque-frio'], [7, 0, 'banco-suor'], [8, 0, 'banco-suor'], [8, 3, 'estrigil']],
  arqueiro: [[0, 0, 'arcos-parede'], [1, 0, 'arcos-parede'], [4, 0, 'aljavas'], [4, 2, 'mesa-flechas']],
  tinteiro: [[0, 0, 'caldeirao-tinta'], [3, 0, 'prateleira-tinteiros'], [4, 0, 'prateleira-tinteiros'], [3, 2, 'pilao-fuligem']],
};

/** O chão de dentro de cada prédio do Campo de Marte (nenhum repete o par de cores de outro). */
export const PISOS_CAMPO: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  copistas: { tipo: 'tabuas', cor: '#c09868', cor2: '#9a7448' },
  biblioteca: { tipo: 'xadrez', cor: '#6a6070', cor2: '#4a4252' },
  pergaminheiro: { tipo: 'pedra', cor: '#c8b898', cor2: '#a89878' },
  'termas-agripa': { tipo: 'mosaico', cor: '#e4e0d4', cor2: '#3a7a9a' },
  arqueiro: { tipo: 'terra', cor: '#8a7050', cor2: '#6a5238' },
  tinteiro: { tipo: 'ladrilho', cor: '#7a7a8a', cor2: '#5a5a6a' },
};

/** O que olhar dentro de cada prédio do Campo de Marte (rascunho). [dx, dy, texto] */
export const OLHAR_CAMPO: Record<string, [number, number, string]> = {
  copistas: [6, 2, 'Um livro copiado pela metade. A cópia tem um erro de propósito em cada página: assim, se a Lei mandar queimar, dá para provar qual era o original.'],
  biblioteca: [7, 8, 'A estátua de bronze do salão, de braço erguido segurando um livro aberto. Do jeito que sempre esteve.'],
  pergaminheiro: [4, 2, 'Peles raspadas, prontas para virar pergaminho. Numa delas, ainda dá para ler uma palavra antiga embaixo da raspagem: "POR QUÊ".'],
  'termas-agripa': [8, 3, 'O estrígil, a raspadeira de bronze que tira o óleo e o suor. Diz o banhista que a melhor conversa de Roma acontece com ela na mão.'],
  arqueiro: [4, 2, 'Flechas sem ponta, só para treino. O Cílon diz que a Lei proibiu acertar o meio do alvo. Então todo mundo treina errando de propósito, bem pertinho.'],
  tinteiro: [3, 2, 'O pilão da fuligem: é assim que se faz tinta preta. Na parede: "tinta para os copistas, de graça; para o Censor, o dobro".'],
};

export const ENFEITES_CAMPO: Enfeite[] = [
  // a rua de cima
  { id: 'lampiao-biblioteca-1', tipo: 'lampiao', x: 37, y: 40 },
  { id: 'lampiao-biblioteca-2', tipo: 'lampiao', x: 56, y: 40 },
  { id: 'pinheiro-campo-1', tipo: 'pinheiro', x: 26, y: 42 },
  { id: 'vaso-copistas', tipo: 'vaso', x: 35, y: 42 },
  // o campo: o relógio de sol, o Altar da Paz, o alvo e os pinheiros
  { id: 'gnomon', tipo: 'obelisco', x: 43, y: 44 },
  { id: 'ara-paz', tipo: 'ara-paz', x: 60, y: 52 },
  { id: 'alvo-1', tipo: 'alvo', x: 59, y: 44 },
  { id: 'alvo-2', tipo: 'alvo', x: 62, y: 44 },
  { id: 'pinheiro-campo-2', tipo: 'pinheiro', x: 37, y: 48 },
  { id: 'pinheiro-campo-3', tipo: 'pinheiro', x: 65, y: 49 },
  { id: 'banco-campo', tipo: 'banco', x: 47, y: 48 },
  // a rua de baixo
  { id: 'lampiao-campo-sul', tipo: 'lampiao', x: 46, y: 57 },
  { id: 'cipreste-campo', tipo: 'cipreste', x: 25, y: 60 },
  { id: 'fonte-campo', tipo: 'fonte', x: 60, y: 59 },
];

/** Onde cada enfeite novo do Campo de Marte fica sólido (o criarRoma chama). */
export function enfeiteDoCampo(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'ara-paz') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'alvo') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.id === 'gnomon') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
}

export const PESSOAS_CAMPO: PessoaRoma[] = [
  {
    id: 'sabina', nome: 'Sabina, a copista', quem: 'copista', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[29, 41], [35, 41]],
    falas: [
      { quem: 'copista', texto: 'Eu copio um livro por mês. Depois do incêndio, a gente começou a copiar de memória. Eu sabia três de cor. Agora sei quatro.' },
      { quem: 'copista', texto: 'Um livro queimado é uma pena. Um livro esquecido é que é perdido de verdade.', emocao: 'pensando' },
    ],
  },
  {
    id: 'atalo', nome: 'Átalo, o pergaminheiro', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[58, 41], [63, 41]],
    falas: [
      { quem: 'feirante', texto: 'Pergaminho bom aguenta fogo pequeno. Papiro, não. Por isso a Biblioteca nova vai ser toda de pergaminho. Bom para mim.' },
      { quem: 'feirante', texto: 'A Lei mandou raspar tudo o que tinha pergunta. Eu raspo. Mas raspo devagar, e a tinta antiga sempre volta um pouco.' },
    ],
  },
  {
    id: 'nicandro', nome: 'Nicandro, o velho do relógio de sol', quem: 'povo', andar: 'rua', pausa: 6500, velocidade: 0.35,
    rota: [[40, 45], [46, 45]],
    falas: [
      { quem: 'povo', texto: 'A sombra do obelisco anda pelas linhas do chão. No dia do aniversário do imperador, ela caía bem em cima do Altar da Paz.' },
      { quem: 'povo', texto: 'No dia do Eclipse, a sombra sumiu. Eu estava aqui. Por um minuto, ninguém em Roma soube que horas eram. Foi o minuto mais livre da minha vida.', emocao: 'pensando' },
    ],
  },
  {
    id: 'cilon', nome: 'Cílon, o arqueiro', quem: 'sargento', andar: 'rua', pausa: 4000, velocidade: 0.6,
    rota: [[57, 47], [63, 47]],
    falas: [
      { quem: 'sargento', texto: 'Mirar é escolher um ponto e dizer: é ali. A Lei não gosta de quem escolhe sozinho. Então eu ensino a mirar em silêncio.' },
      { quem: 'sargento', texto: 'Quer tentar? ... Brincadeira. Os arcos estão sem corda desde a Lei. A gente treina só a postura.' },
    ],
  },
  {
    id: 'tito-corredor', nome: 'Tito, o menino que corre', quem: 'crianca', andar: 'rua', pausa: 1200, velocidade: 1.1,
    rota: [[26, 46], [65, 46]],
    falas: [
      { quem: 'crianca', texto: 'Eu corro a pista inteira todo dia! Hoje eu fiz em quarenta passos de respiração. Amanhã vou fazer em trinta e nove.' },
      { quem: 'crianca', texto: 'Correr não é competir se não tiver ninguém do lado. É o que eu digo para o guarda.' },
    ],
  },
  {
    id: 'enia', nome: 'Ênia, a tinteira', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[49, 58], [54, 58]],
    falas: [
      { quem: 'feirante', texto: 'Olha minhas mãos: pretas até o cotovelo. Faço tinta para meia Roma escrever. E a outra meia para apagar.' },
      { quem: 'feirante', texto: 'Depois do incêndio, vendi mais tinta que nunca. O povo começou a escrever em casa, escondido. Tinta é a coisa mais teimosa que existe.' },
    ],
  },
  {
    id: 'marcia-banho', nome: 'Márcia, a banhista', quem: 'povo', andar: 'rua', pausa: 5500, velocidade: 0.5,
    rota: [[27, 58], [34, 58]],
    falas: [
      { quem: 'povo', texto: 'Nas termas, todo mundo fica igual: sem toga, sem anel, sem cargo. Por isso as melhores ideias de Roma nasceram de toalha.' },
      { quem: 'povo', texto: 'Dizem que o Censor nunca tomou banho nas termas. Deve ser por isso que ele pensa tão sozinho.' },
    ],
  },
  {
    // a Lívia, em casa: no cantinho dela, dentro da Biblioteca (de tarde ela sai com os cestos de pão)
    id: 'livia-casa', nome: 'Lívia', quem: 'livia', andar: 'rua', pausa: 6000, velocidade: 0.5,
    rota: [[BIB_X + 13, BIB_Y + 8], [BIB_X + 13, BIB_Y + 10]],
    falas: [
      { quem: 'livia', texto: 'Bem-vindo ao meu cantinho. É pequeno, mas tem a Biblioteca inteira de quintal.' },
      { quem: 'livia', texto: 'Aqueles livros na minha estante deviam estar no porão do Fórum. Eu só... esqueci de entregar. Todos.', emocao: 'feliz' },
    ],
  },
  {
    id: 'aulo-obras', nome: 'Aulo, o pedreiro da Biblioteca', quem: 'capataz', andar: 'rua', pausa: 4200, velocidade: 0.55,
    rota: [[44, 41], [49, 41]],
    falas: [
      { quem: 'capataz', texto: 'Estou levantando as estantes de novo. Pedra por pedra. A cúpula aguentou o fogo; foi o que me deu coragem.' },
      { quem: 'capataz', texto: 'O Censor mandou fazer a Biblioteca nova sem janelas. Eu fiz. Mas deixei o buraco da cúpula. Luz não é janela, é teto.' },
    ],
  },
];

export const COISAS_CAMPO: CoisaRoma[] = [
  // o cantinho da Lívia, dentro da Biblioteca
  ...coisasDoCantinho(BIB_X, BIB_Y),
  { id: 'cupula-biblioteca', andar: 'rua', x: 47, y: 41, falas: [{ quem: 'narrador', texto: 'A Biblioteca, com a cúpula azul que se vê de longe. As paredes ainda têm a marca preta do fogo. Por cima, alguém pintou uma faixa nova: REABRE EM BREVE.' }] },
  { id: 'gnomon-campo', andar: 'rua', x: 43, y: 45, falas: [{ quem: 'narrador', texto: 'O obelisco do relógio de sol do Campo de Marte. A sombra dele risca o chão como o ponteiro de um relógio enorme.' }] },
  { id: 'ara-paz-campo', andar: 'rua', x: 61, y: 53, falas: [{ quem: 'narrador', texto: 'O Altar da Paz, de mármore branco, com uma família esculpida em procissão. Uma criança da procissão puxa a toga do pai, como quem faz uma pergunta.' }] },
  { id: 'alvo-campo', andar: 'rua', x: 59, y: 45, falas: [{ quem: 'narrador', texto: 'O alvo de palha dos arqueiros. O meio está intacto. Em volta do meio, cem furinhos, bem pertinho, sem encostar.' }] },
];
