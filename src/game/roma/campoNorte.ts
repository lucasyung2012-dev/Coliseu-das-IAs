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
 *
 * OS BAIRROS A 10 (14/12/2026, o Lucas: "todos têm que ficar com 10", e depois: "podem ter áreas livres, mas tem
 * que fazer sentido, sem poluição só para preencher"). Cada coisa nova tem o seu porquê:
 * - na Rua do Teatro: a loja das OFERENDAS (quem vem ao Panteão traz flor, vela e incenso para o seu deus) e as
 *   duas bancas do outro lado da rua; os BASTIDORES do Teatro (a porta dos artistas, com o palco, os cenários e
 *   o alçapão, por dentro); os FIGURINOS da Vênia (quem costurava as roupas das peças); a TABERNA DO APLAUSO
 *   (onde ator e plateia comiam depois da peça); o palco com a cortina e o baú, gente na arquibancada; o
 *   Mausoléu com o jardim de ciprestes, os bancos e o altar dos fundadores; o horto da zeladora atrás do Panteão;
 * - na Rua dos Livros: a FEIRA DOS LIVROS USADOS na frente das lojas, e a segunda fileira, virada para a Via Lata
 *   (as estantes do Marcial, as iluminuras da Prisca, os papiros do Anúbio, o escrevedor de cartas e o sebo da
 *   Fábia); o campo de treino do norte, de areia, com quem treina nele;
 * - no Campo de Marte: a OBRA da Biblioteca (o andaime, as estantes novas e a viga queimada que ficou) e o
 *   Jardim dos Leitores de verdade (a pérgola, o busto do poeta, a mesa de ler).
 * As falas são RASCUNHO para o Lucas reescrever.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

const L = { y: 66, h: 6, alto: 2 }; // a Rua dos Livros (a frente na linha 71)
/** As casas novas (14/12/2026): a fachada de cada uma (nenhuma repete a de outra casa da cidade). */
const C = { h: 6, alto: 2, tipo: 'fundo' as const, jeito: 'cidade' as const };
const e = (teto: string, parede: string, janela: string, porta: string) => ({ teto, parede, janela, porta });
/** A segunda fileira da Rua dos Livros: a frente na linha 86, virada para a Via Lata. */
const F2 = 81;

export const CAMPO_NORTE: Predio[] = [
  { id: 'panteao', nome: 'O Panteão', x: 93, w: 13, y: 50, h: 9, alto: 4, tipo: 'casa', jeito: 'panteao', telhado: '#9a9488', parede: '#e8e2d4', porta: 99 },
  { id: 'escola-retorica', nome: 'Escola de Retórica (fechada)', x: 114, w: 9, ...L, tipo: 'casa', jeito: 'escola-retorica', telhado: '#6a5a7a', parede: '#e4dccc', porta: 118 },
  { id: 'casa-atores', nome: 'Casa dos Atores', x: 124, w: 8, ...L, tipo: 'casa', jeito: 'casa-atores', telhado: '#9a3a3a', parede: '#e8d4b4', porta: 127 },
  { id: 'loja-mascaras', nome: 'Máscaras da Luperca', x: 133, w: 7, ...L, tipo: 'casa', jeito: 'loja-mascaras', telhado: '#3a5a4a', parede: '#ecdcc0', porta: 136 },
  { id: 'encadernador', nome: 'Encadernador Silvano', x: 146, w: 8, ...L, tipo: 'casa', jeito: 'encadernador', telhado: '#5a3a2a', parede: '#d8c8a8', porta: 149 },
  { id: 'livros-salvos', nome: 'Livros Salvos do Fogo', x: 155, w: 8, ...L, tipo: 'casa', jeito: 'livros-salvos', telhado: '#7a5a3a', parede: '#c8b494', porta: 158 },
  { id: 'casa-bibliotecaria', nome: 'Casa da Bibliotecária', x: 164, w: 8, ...L, tipo: 'casa', jeito: 'casa-bibliotecaria', telhado: '#4a6a8a', parede: '#ece4d0', porta: 167 },
  // ---- 14/12/2026: a Rua do Teatro de verdade
  { id: 'norte-oferendas', nome: 'Oferendas da Pórcia', x: 81, w: 9, y: 53, ...C, telhado: '#8a5a3a', parede: '#efe2c8', porta: 85, estilo: e('listrada', 'cal', 'grade', 'cortina') },
  { id: 'norte-bastidores', nome: 'Bastidores do Teatro', x: 106, w: 6, y: 53, ...C, telhado: '#6a2a2a', parede: '#e0cfb0', porta: 108, estilo: e('velha', 'enxaimel', 'tabuas', 'dupla') },
  { id: 'norte-figurinos', nome: 'Figurinos da Vênia', x: 145, w: 6, y: 55, ...C, telhado: '#7a3a6a', parede: '#f0e0d0', porta: 147, estilo: e('listrada', 'reboco', 'dupla', 'arco') },
  { id: 'norte-taberna', nome: 'Taberna do Aplauso', x: 174, w: 8, y: 55, ...C, telhado: '#9a4a2a', parede: '#e6cfa8', porta: 177, estilo: e('telha', 'tijolo', 'veneziana', 'dupla') },
  // ---- 14/12/2026: a segunda fileira da Rua dos Livros (de frente para a Via Lata, de costas para a feira)
  { id: 'livros-estantes', nome: 'Estantes do Marcial', x: 113, w: 8, y: F2, ...C, telhado: '#6a4a2a', parede: '#dcc49c', porta: 116, estilo: e('tabuas', 'faixa', 'tabuas', 'tabuas') },
  { id: 'livros-iluminuras', nome: 'Iluminuras da Prisca', x: 122, w: 8, y: F2, ...C, telhado: '#3a4a7a', parede: '#f2e8d4', porta: 125, estilo: e('terraco', 'cal', 'redonda', 'arco') },
  { id: 'livros-papiros', nome: 'Papiros do Anúbio', x: 131, w: 9, y: F2, ...C, telhado: '#a8844a', parede: '#e8d8a8', porta: 135, estilo: e('lajes', 'pedra', 'arco', 'cortina') },
  { id: 'livros-cartas', nome: 'Cartas do Lúcio, o escrevedor', x: 146, w: 7, y: F2, ...C, telhado: '#5a6a4a', parede: '#e4dcc4', porta: 149, estilo: e('terraco', 'reboco', 'tabuas', 'meia') },
  { id: 'livros-sebo', nome: 'O Sebo da Fábia', x: 154, w: 8, y: F2, ...C, telhado: '#7a4a4a', parede: '#e0ccb0', porta: 157, estilo: e('velha', 'tijolo', 'veneziana', 'cortina') },
  // ---- 14/12/2026: o Campo de Marte: o barracão da obra da Biblioteca e o alojamento dos aprendizes de copista
  { id: 'obra-barracao', nome: 'Barracão da Obra', x: 104, w: 6, y: 74, ...C, telhado: '#7a6a5a', parede: '#d8c8a8', porta: 106, estilo: e('tabuas', 'enxaimel', 'grade', 'ferro') },
  { id: 'copistas-alojamento', nome: 'Alojamento dos Aprendizes', x: 69, w: 8, y: 73, ...C, telhado: '#8a6a4a', parede: '#ece0c8', porta: 72, estilo: e('telha', 'cal', 'veneziana', 'tabuas') },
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

/** Um móvel de verdade na rua (o modelo 3D de dentro de casa): a banca de livros, o andaime, a cortina do palco. */
const movel = (id: string, modelo: TipoMovel, x: number, y: number, w = 1, h = 1, frente = 0): Enfeite => ({ id, tipo: 'movel', modelo, x, y, w, h, frente });

export const ENFEITES_CAMPO_NORTE: Enfeite[] = [
  // a praça do Panteão
  { id: 'obelisco-panteao', tipo: 'obelisco', x: 108, y: 60 },
  { id: 'fonte-panteao', tipo: 'fonte', x: 88, y: 59 },
  { id: 'lampiao-panteao-1', tipo: 'lampiao', x: 92, y: 60 },
  { id: 'lampiao-panteao-2', tipo: 'lampiao', x: 106, y: 60 },
  // (14/12) as duas bancas de oferendas, do outro lado da rua, viradas para o Panteão
  { id: 'banca-oferendas-panteao', tipo: 'banca', x: 86, y: 65 },
  { id: 'banca-estatuetas-deuses', tipo: 'banca', x: 102, y: 65 },
  // (14/12) o horto da zeladora, atrás do Panteão (a Vestalina mora na zeladoria, no fundo do templo)
  { id: 'pergola-horto-panteao', tipo: 'pergola', x: 88, y: 43 },
  movel('vasos-horto-panteao', 'vasos-mudas', 86, 43),
  // (14/12) as mudas na boca da trilha da zeladora, do lado da praça: quem está na praça vê que ali tem horta
  movel('vasos-trilha-horto', 'vasos-mudas', 90, 58),
  movel('regador-horto-panteao', 'balde-agua', 94, 43),
  // o Jardim dos Leitores (atrás da Biblioteca)
  { id: 'cipreste-leitores-1', tipo: 'cipreste', x: 82, y: 66 },
  { id: 'cipreste-leitores-2', tipo: 'cipreste', x: 110, y: 67 },
  { id: 'banco-leitores-1', tipo: 'banco', x: 84, y: 69 },
  { id: 'banco-leitores-2', tipo: 'banco', x: 97, y: 69 },
  { id: 'pinheiro-leitores', tipo: 'pinheiro', x: 108, y: 69 },
  // (14/12) a pérgola de ler, o busto do poeta e a mesa de leitura (o jardim de verdade)
  { id: 'pergola-leitores', tipo: 'pergola', x: 88, y: 67 },
  movel('busto-leitores', 'busto-poeta', 95, 66),
  movel('mesa-leitores', 'mesa-leitura', 101, 68, 2, 1),
  // o Teatro
  { id: 'lampiao-teatro-1', tipo: 'lampiao', x: 113, y: 60 },
  { id: 'lampiao-teatro-2', tipo: 'lampiao', x: 143, y: 60 },
  // (14/12) o palco: a cortina de ensaio de cada lado e o baú das peças (ninguém tirou do lugar)
  movel('cortina-palco-1', 'cortina-ensaio', 121, 60),
  movel('cortina-palco-2', 'cortina-ensaio', 135, 60),
  movel('bau-palco', 'bau-pecas', 134, 59),
  // (14/12) os cartazes das peças, na frente dos bastidores e dos figurinos
  { id: 'cartaz-teatro-1', tipo: 'cartaz', x: 111, y: 59 },
  { id: 'cartaz-teatro-2', tipo: 'cartaz', x: 150, y: 61 },
  // o Mausoléu dos Fundadores (14/12: o anel é de cerca viva, com os ciprestes em volta)
  { id: 'mausoleu-fundadores', tipo: 'mausoleu', x: 161, y: 52 },
  { id: 'cipreste-fundadores-1', tipo: 'cipreste', x: 156, y: 47 },
  { id: 'cipreste-fundadores-2', tipo: 'cipreste', x: 167, y: 47 },
  { id: 'cipreste-fundadores-3', tipo: 'cipreste', x: 155, y: 53 },
  { id: 'cipreste-fundadores-4', tipo: 'cipreste', x: 168, y: 53 },
  { id: 'cipreste-fundadores-5', tipo: 'cipreste', x: 161, y: 44 },
  { id: 'cipreste-fundadores-6', tipo: 'cipreste', x: 157, y: 57 },
  { id: 'cipreste-fundadores-7', tipo: 'cipreste', x: 166, y: 57 },
  // (14/12) o jardim de dentro: dois bancos de mármore, o altar dos fundadores e as flores
  { id: 'banco-fundadores-1', tipo: 'banco', x: 157, y: 53 },
  { id: 'banco-fundadores-2', tipo: 'banco', x: 165, y: 53 },
  { id: 'altar-fundadores', tipo: 'altar-esquina', x: 164, y: 56 },
  { id: 'vaso-fundadores', tipo: 'vaso', x: 159, y: 56 },
  // (14/12) a taberna: os barris na porta
  { id: 'barris-taberna-aplauso', tipo: 'barris', x: 172, y: 59 },
  // a Rua dos Livros
  { id: 'lampiao-livros-1', tipo: 'lampiao', x: 145, y: 72 },
  { id: 'lampiao-livros-2', tipo: 'lampiao', x: 172, y: 72 },
  // (14/12) A FEIRA DOS LIVROS USADOS: as bancas na frente das lojas
  { id: 'banca-livros-poemas', tipo: 'banca', x: 115, y: 76 },
  { id: 'banca-tabuinhas', tipo: 'banca', x: 123, y: 76 },
  { id: 'banca-livros-mapas', tipo: 'banca', x: 131, y: 76 },
  { id: 'banca-livros-fabia', tipo: 'banca', x: 147, y: 76 },
  { id: 'banca-livros-criancas', tipo: 'banca', x: 155, y: 76 },
  movel('caixotes-feira-1', 'caixote-livros', 137, 76),
  movel('caixotes-feira-2', 'caixote-livros', 160, 76),
  // o campo de treino do norte (14/12: de areia, embaixo da feira)
  { id: 'alvo-norte-1', tipo: 'alvo', x: 170, y: 76 },
  { id: 'alvo-norte-2', tipo: 'alvo', x: 175, y: 76 },
  { id: 'pesos-norte', tipo: 'pesos', x: 177, y: 84 },
  { id: 'boneco-norte', tipo: 'boneco', x: 166, y: 84 },
  movel('lancas-norte', 'suporte-lancas', 180, 77),
  // (14/12) a sombra do campo: a pérgola com o banco embaixo, o bebedouro e as pedras de levantar; os bonecos de couro e de escudo
  { id: 'pergola-treino-norte', tipo: 'pergola', x: 175, y: 81 },
  { id: 'banco-treino-norte', tipo: 'banco', x: 176, y: 81 },
  { id: 'bebedouro-treino-norte', tipo: 'bebedouro', x: 167, y: 77 },
  { id: 'pedras-treino-norte', tipo: 'pedras-treino', x: 178, y: 77 },
  { id: 'boneco-couro-norte', tipo: 'boneco-couro', x: 170, y: 84 },
  { id: 'pinheiro-campo-norte-3', tipo: 'pinheiro', x: 164, y: 88 },
  // (14/12) A OBRA DA BIBLIOTECA (Campo de Marte): o andaime na parede, as estantes novas e a viga que sobrou do fogo
  movel('andaime-obra-1', 'andaime', 100, 74),
  movel('andaime-obra-2', 'andaime', 100, 79),
  movel('estantes-obra', 'estante-obra', 100, 76, 2, 1),
  movel('tabuas-obra', 'tabuas-empilhadas', 110, 79),
  movel('viga-obra', 'viga-queimada', 103, 82, 2, 1),
  movel('corda-obra', 'rolos-corda', 109, 81),
  // (14/12) o quintal do alojamento dos aprendizes: as páginas copiadas secando no varal
  { id: 'varal-copistas', tipo: 'varal', x: 73, y: 79, ate: 76 },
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
    // (14/12) no palco, que é o lugar dele
    id: 'roscio', nome: 'Róscio, o ator sem palco', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[123, 60], [132, 60]],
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
    // (14/12) de manhã ela rega o horto atrás do templo; depois volta para a praça
    id: 'vestalina', nome: 'Vestalina, a zeladora do Panteão', quem: 'sacerdote', andar: 'rua', pausa: 6500, velocidade: 0.3,
    rota: [[95, 60], [103, 60], [103, 61], [91, 61], [91, 45], [86, 45], [95, 45], [91, 45], [91, 61], [95, 61]],
    falas: [
      { quem: 'sacerdote', texto: 'O Panteão é a casa de todos os deuses. Todos cabem. Até os que ainda não nasceram: por isso tem um lugar vazio.' },
      { quem: 'sacerdote', texto: 'Quando chove, a água entra pelo furo do teto e escorre pelos buracos do chão. Ninguém se molha se ficar na beira. A Lei devia aprender com o Panteão.' },
    ],
  },
  // ---- 14/12/2026: a Rua do Teatro de verdade
  {
    id: 'porcia', nome: 'Pórcia, a das oferendas', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.45,
    rota: [[82, 59], [86, 59]],
    falas: [
      { quem: 'feirante', texto: 'Uma vela para Marte, uma flor para Vênus, um pão para Ceres! Aqui tem oferenda para todos os deuses. Até para os que ninguém lembra o nome.' },
      { quem: 'feirante', texto: 'Tem gente que vem de longe só para deixar um bilhete no pedestal vazio lá de dentro. Ninguém sabe para quem é. Mas o bilhete some no dia seguinte.', emocao: 'pensando' },
    ],
  },
  {
    id: 'peregrina-panteao', nome: 'Hélvia, a peregrina', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.4,
    rota: [[96, 61], [111, 62], [111, 61], [96, 62]],
    falas: [
      { quem: 'povo', texto: 'Andei doze dias, desde a minha aldeia, para ver o furo no teto do Panteão. Valeu. O céu entra lá dentro como se morasse ali.' },
      { quem: 'povo', texto: 'Na minha terra tem um deus do rio, um da colheita e um das cabras. Aqui no Panteão eu achei um lugar para cada um. Até para o das cabras.', emocao: 'feliz' },
    ],
  },
  {
    id: 'talia', nome: 'Dona Tália, a da plateia', quem: 'povo', andar: 'rua', pausa: 9000, velocidade: 0.2,
    rota: [[118, 53], [119, 53]],
    falas: [
      { quem: 'povo', texto: 'Venho toda tarde e sento no mesmo degrau, faz trinta anos. Quando o teatro abrir de novo, o meu lugar está guardado.' },
      { quem: 'povo', texto: 'O Róscio ensaia para os pombos. Eu bato palma para ele. Alguém tem que bater.', emocao: 'feliz' },
    ],
  },
  {
    id: 'caio-teatro', nome: 'Caio, o menino que faz o leão', quem: 'crianca', andar: 'rua', pausa: 1500, velocidade: 0.9,
    rota: [[125, 57], [131, 57]],
    falas: [
      { quem: 'crianca', texto: 'A gente brinca de teatro aqui embaixo! Eu sou o leão. A Lélia é o gladiador. O leão sempre ganha, mas depois eles viram amigos.' },
      { quem: 'crianca', texto: 'O guarda disse que não pode fazer peça. A gente disse que não é peça, é brincadeira. Ele foi embora coçando a cabeça.' },
    ],
  },
  {
    id: 'lelia-teatro', nome: 'Lélia, a menina que faz o gladiador', quem: 'crianca', andar: 'rua', pausa: 2000, velocidade: 0.8,
    rota: [[129, 56], [127, 58]],
    falas: [
      { quem: 'crianca', texto: 'Eu sou o gladiador. Na minha versão, ele não luta: ele pergunta para o leão por que ele está bravo. O leão fica sem graça.' },
      { quem: 'crianca', texto: 'Quando eu crescer vou escrever a peça que nunca estreou. Só que com final feliz.' },
    ],
  },
  {
    id: 'venia', nome: 'Vênia, a dos figurinos', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[146, 62], [150, 62]],
    falas: [
      { quem: 'feirante', texto: 'Eu costurava as roupas das peças: a capa do rei, a túnica do herói, o rabo do leão. Agora costuro roupa de festa e de casamento. Dá no mesmo: todo mundo quer ser outra pessoa por um dia.' },
      { quem: 'feirante', texto: 'Ainda tenho guardada a roupa do gladiador da última peça. Nunca ninguém vestiu. Fica pendurada lá dentro, esperando.', emocao: 'pensando' },
    ],
  },
  {
    id: 'tacito-mausoleu', nome: 'Tácito, o guarda dos ciprestes', quem: 'zelador', andar: 'rua', pausa: 6000, velocidade: 0.3,
    rota: [[159, 55], [165, 55]],
    falas: [
      { quem: 'zelador', texto: 'Eu podo os ciprestes e varro o caminho. Os fundadores não reclamam. Nunca. É o melhor patrão que eu já tive.' },
      { quem: 'zelador', texto: 'O nome raspado da porta... meu avô dizia que era o de quem fundou a cidade junto com os outros e depois foi esquecido de propósito. Ele nunca disse o nome. Acho que nem sabia.', emocao: 'pensando' },
    ],
  },
  {
    id: 'baco-taberna', nome: 'Baco, o da Taberna do Aplauso', quem: 'cozinheiro', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[175, 62], [181, 62]],
    falas: [
      { quem: 'cozinheiro', texto: 'Depois de cada peça, ator e plateia vinham todos para cá. Quem tinha chorado comia o dobro. Agora só vêm os atores velhos, contar as peças de antes.' },
      { quem: 'cozinheiro', texto: 'O prato da casa é o ensopado do aplauso: leva um pouco de tudo, como uma peça boa. Tem dia que não leva quase nada, como uma peça ruim.', emocao: 'feliz' },
    ],
  },
  // ---- 14/12/2026: a feira e a segunda fileira da Rua dos Livros
  {
    id: 'fabia', nome: 'Fábia, a do sebo', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.45,
    rota: [[147, 75], [152, 75]],
    falas: [
      { quem: 'feirante', texto: 'Livro usado é o melhor livro: já foi lido, já foi chorado, já foi riscado. Vem com o dono antigo dentro, de graça.' },
      { quem: 'feirante', texto: 'Depois do incêndio apareceu muito livro chamuscado aqui na feira. Tem um que ninguém compra: tem o carimbo da Biblioteca. Livro de biblioteca não se vende. Fica aí, esperando quem é dono.', emocao: 'pensando' },
    ],
  },
  {
    id: 'flora-feira', nome: 'Flora, a menina que lê de pé', quem: 'crianca', andar: 'rua', pausa: 3500, velocidade: 0.6,
    rota: [[115, 75], [133, 75]],
    falas: [
      { quem: 'crianca', texto: 'Eu não tenho dinheiro para comprar livro. Então eu leio um pedaço em cada banca. Já li meio livro de mapas, um terço de poemas e as figuras inteiras de um de bichos.' },
      { quem: 'crianca', texto: 'O vendedor dos mapas finge que não vê. Ele até deixa o livro aberto na página certa no dia seguinte.', emocao: 'feliz' },
    ],
  },
  {
    id: 'marcial', nome: 'Marcial, o das estantes', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[114, 87], [120, 87]],
    falas: [
      { quem: 'povo', texto: 'Eu faço estante. Estante de canto, estante de parede, estante que gira. A Biblioteca nova encomendou duzentas. Estou na de número trinta e um.' },
      { quem: 'povo', texto: 'Estante boa não range e não entorta. Mas a melhor de todas é a que fica cheia. Estante vazia é só uma escada deitada.' },
    ],
  },
  {
    id: 'prisca', nome: 'Prisca, a iluminadora', quem: 'copista', andar: 'rua', pausa: 5500, velocidade: 0.4,
    rota: [[123, 87], [129, 87]],
    falas: [
      { quem: 'copista', texto: 'O copista escreve. Eu pinto a primeira letra de cada capítulo: grande, com ouro, com um bicho escondido dentro. Para a criança querer ler o resto.' },
      { quem: 'copista', texto: 'Num livro de leis, a Lei mandou a primeira letra ser sem bicho, sem flor, sem nada. Eu pintei sem nada. Mas pintei a letra bem pequenininha.', emocao: 'pensando' },
    ],
  },
  {
    id: 'anubio', nome: 'Anúbio, o dos papiros', quem: 'feirante', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[132, 87], [139, 87]],
    falas: [
      { quem: 'feirante', texto: 'Papiro do Egito, chegou por Óstia! Fica bom para carta, para conta, para poema. Para lei também, mas aí eu cobro o dobro.' },
      { quem: 'feirante', texto: 'O Átalo do pergaminho diz que papiro queima fácil. É verdade. Por isso a gente escreve duas vezes.' },
    ],
  },
  {
    id: 'lucio-cartas', nome: 'Lúcio, o escrevedor de cartas', quem: 'copista', andar: 'rua', pausa: 6000, velocidade: 0.35,
    rota: [[147, 87], [152, 87]],
    falas: [
      { quem: 'copista', texto: 'Quem não sabe escrever me conta, eu escrevo. Carta para a mãe, carta de amor, carta de desculpa. A de desculpa é a mais comprida.' },
      { quem: 'copista', texto: 'Hoje uma senhora me pediu uma carta para o filho que foi para a arena. Eu escrevi. Ela pediu para eu ler em voz alta três vezes antes de lacrar.', emocao: 'triste' },
    ],
  },
  {
    id: 'galo-treino', nome: 'Galo, o treinador do campo', quem: 'sargento', andar: 'rua', pausa: 4000, velocidade: 0.6,
    rota: [[167, 79], [178, 79]],
    falas: [
      { quem: 'sargento', texto: 'Um, dois! Escudo em cima, pé firme! Aqui treina quem quer entrar na guarda, e quem só quer ficar forte para carregar livro.' },
      { quem: 'sargento', texto: 'A Biblioteca do lado e o campo de treino do lado. Eu digo para os meninos: braço forte e cabeça cheia. Um sem o outro não aguenta a arena.' },
    ],
  },
  {
    id: 'atalanta-treino', nome: 'Atalanta, a que corre com peso', quem: 'povo', andar: 'rua', pausa: 1500, velocidade: 0.9,
    rota: [[167, 86], [180, 86], [180, 83], [167, 83]],
    falas: [
      { quem: 'povo', texto: 'Dez voltas com as pedras nas costas! Quero entrar na guarda da Biblioteca nova. Ninguém mais põe fogo nela comigo de vigia.' },
      { quem: 'povo', texto: 'Ufa. Fala depois. Faltam seis voltas.' },
    ],
  },
  // ---- 14/12/2026: o Campo de Marte (a obra e o Jardim dos Leitores)
  {
    id: 'rufo-obra', nome: 'Rufo, o aprendiz de pedreiro', quem: 'capataz', andar: 'rua', pausa: 3500, velocidade: 0.6,
    rota: [[102, 75], [102, 81], [107, 81], [102, 81]],
    falas: [
      { quem: 'capataz', texto: 'O Aulo levanta a parede, eu carrego as tábuas. Já carreguei tanta tábua que sonho com estante.' },
      { quem: 'capataz', texto: 'Aquela viga preta é do teto velho. O Aulo não deixou jogar fora. Disse que vai pôr de volta lá em cima, preta mesmo, para ninguém esquecer.', emocao: 'pensando' },
    ],
  },
  {
    id: 'cornelia-leitora', nome: 'Cornélia, a que lê em voz alta', quem: 'povo', andar: 'rua', pausa: 7000, velocidade: 0.3,
    rota: [[93, 67], [99, 67]],
    falas: [
      { quem: 'povo', texto: 'Toda tarde eu leio em voz alta aqui no jardim, para quem não sabe ler. Hoje é um livro de viagem: um homem que levou dez anos para voltar para casa.' },
      { quem: 'povo', texto: 'Antes eu lia lá dentro da Biblioteca. Depois do incêndio, venho para cá. O livro é o mesmo; o teto agora é o céu.' },
    ],
  },
  // ---- 14/12/2026: os recrutas do campo de treino e o aprendiz de copista
  {
    id: 'decio-treino', nome: 'Décio, o recruta', quem: 'povo', andar: 'rua', pausa: 1800, velocidade: 0.7,
    rota: [[171, 85], [173, 85]],
    falas: [
      { quem: 'povo', texto: 'Esquerda, direita, abaixa! O Galo diz que eu bato no boneco como quem pede desculpa.' },
      { quem: 'povo', texto: 'Quero ser vigia da Biblioteca nova. Para isso tem que aguentar uma noite inteira acordado. E ler a lista dos livros. Ler é a parte difícil.' },
    ],
  },
  {
    id: 'cloe-treino', nome: 'Cloé, a recruta', quem: 'povo', andar: 'rua', pausa: 2200, velocidade: 0.6,
    rota: [[166, 85], [168, 85]],
    falas: [
      { quem: 'povo', texto: 'Escudo alto, pé firme. Eu já derrubei o boneco três vezes hoje. Ele não revida, mas mesmo assim.' },
      { quem: 'povo', texto: 'Depois do treino a gente senta embaixo da pérgola e a Atalanta lê o que está escrito na cerca. Ela finge que não sabe ler para a gente ler junto.' },
    ],
  },
  {
    id: 'piso-aprendiz', nome: 'Piso, o aprendiz de copista', quem: 'crianca', andar: 'rua', pausa: 3500, velocidade: 0.5,
    rota: [[69, 80], [76, 80]],
    falas: [
      { quem: 'crianca', texto: 'Cuidado com o varal! São as páginas de hoje. A tinta tem que secar no sol, senão borra e a Sabina me faz copiar tudo de novo.' },
      { quem: 'crianca', texto: 'A gente dorme aqui atrás da Casa dos Copistas. De noite dá para ouvir a pena das meninas no outro quarto. Elas copiam mais rápido. Eu copio mais bonito.' },
    ],
  },
];

export const COISAS_CAMPO_NORTE: CoisaRoma[] = [
  { id: 'teatro-fechado', andar: 'rua', x: 128, y: 59, falas: [{ quem: 'narrador', texto: 'O Teatro: a arquibancada em meia-lua, vazia. No palco, uma placa da Lei: PROIBIDAS AS PEÇAS. Alguém pintou embaixo, pequenininho: "por enquanto".' }] },
  { id: 'mausoleu-fundadores-coisa', andar: 'rua', x: 162, y: 55, falas: [{ quem: 'narrador', texto: 'O Mausoléu dos Fundadores, no meio dos ciprestes. Gravados na porta, os nomes de quem fundou Roma. O último foi raspado, e o espaço é grande: era um nome comprido.' }] },
  { id: 'jardim-leitores', andar: 'rua', x: 91, y: 66, falas: [{ quem: 'narrador', texto: 'O Jardim dos Leitores, atrás da Biblioteca. Os bancos ainda têm a marca escura do incêndio. Num deles, alguém esqueceu um marcador de página com uma estrela desenhada.' }] },
  { id: 'via-flaminia', andar: 'rua', x: 140, y: 78, falas: [{ quem: 'narrador', texto: 'A Via Flamínia, que sai de Roma para o norte. Um marco diz: ARÍMINO, 210 MILHAS. Outro, mais novo, só tem um ponto de interrogação.' }] },
  // ---- 14/12/2026
  { id: 'palco-teatro', andar: 'rua', x: 133, y: 59, falas: [{ quem: 'narrador', texto: 'O baú das peças, no canto do palco. Ninguém tirou do lugar desde que a Lei fechou o teatro. Na tampa, riscado com prego: ESTREIA ADIADA. Embaixo, outra letra: ADIADA NÃO É CANCELADA.' }] },
  { id: 'cartaz-peca', andar: 'rua', x: 110, y: 59, falas: [{ quem: 'narrador', texto: 'Um cartaz velho, desbotado, colado na parede dos bastidores: "HOJE! O GLADIADOR QUE PERGUNTOU POR QUÊ". Alguém colou uma tira por cima: ADIADO. Por cima da tira, outra pessoa desenhou três estrelas.' }] },
  { id: 'cartaz-figurinos', andar: 'rua', x: 149, y: 61, falas: [{ quem: 'narrador', texto: 'Um cartaz da Vênia: CONSERTO DE CAPA, TÚNICA E RABO DE LEÃO. Embaixo, menor: ROUPA DE GLADIADOR, SÓ POR ENCOMENDA.' }] },
  { id: 'altar-fundadores-coisa', andar: 'rua', x: 163, y: 57, falas: [{ quem: 'narrador', texto: 'O altarzinho dos fundadores, com flores frescas. São seis potinhos de barro, um para cada nome da porta. Tem um sétimo potinho, sem nome, e é o que tem mais flor.' }] },
  { id: 'horto-panteao', andar: 'rua', x: 90, y: 42, falas: [{ quem: 'narrador', texto: 'O horto da zeladora, atrás do Panteão: hortelã, alecrim e uma parreira em cima da pérgola. Uma plaquinha de madeira: AS ERVAS SÃO DOS DEUSES. O CHÁ É DA VESTALINA.' }] },
  { id: 'feira-livros', andar: 'rua', x: 140, y: 75, falas: [{ quem: 'narrador', texto: 'A FEIRA DOS LIVROS USADOS: livro de poema, de mapa, de bicho, de conta; livro sem capa, livro sem fim, livro com o nome de outro dono escrito na primeira página. Uma placa: LEIA ANTES. COMPRE SE GOSTAR.' }] },
  { id: 'campo-treino-norte', andar: 'rua', x: 172, y: 79, falas: [{ quem: 'narrador', texto: 'O campo de treino do norte, de areia batida. Na cerca, escrito a carvão: QUEM TREINA AQUI TAMBÉM LÊ. E embaixo, com outra letra: OU PELO MENOS OLHA AS FIGURAS.' }] },
  { id: 'varal-paginas', andar: 'rua', x: 77, y: 80, falas: [{ quem: 'narrador', texto: 'No quintal do alojamento, páginas copiadas secando no varal, presas com prendedor de roupa. Uma delas tem uma letra borrada e, do lado, a mão de uma criança desenhou uma cara triste.' }] },
  { id: 'obra-biblioteca', andar: 'rua', x: 103, y: 77, falas: [{ quem: 'narrador', texto: 'A obra da Biblioteca: o andaime encostado na parede, as estantes novas esperando a vez, cheirando a madeira. No meio, uma viga preta do teto velho, guardada com cuidado. Escrito nela a giz: VOLTA PARA CIMA.' }] },
];

/** O chão: a Rua do Teatro, a praça do Panteão, o Teatro, o Mausoléu, a Via Flamínia e a Rua dos Livros. */
export function montarCampoNorte(rua: Uint8Array, W: number, R: Ret, Rf: Ret) {
  const um = (x: number, y: number, v: number) => (rua[y * W + x] = v);
  // a grama do Campo de Marte do Norte
  Rf(80, 40, 182, 88, RUA.GRAMA);
  // a Rua do Teatro (de oeste a leste, até a subida do Observatório)
  R(84, 61, 182, 63, RUA.PEDRA);
  // a praça do Panteão (14/12: vai até a porta das oferendas)
  R(81, 59, 112, 60, RUA.MARMORE);
  // o Jardim dos Leitores, atrás da Biblioteca (o caminho de terra pisada, o chão da pérgola de cascalho)
  R(84, 64, 110, 64, RUA.PISADO);
  R(88, 66, 94, 68, RUA.CASCALHO);
  // o horto da zeladora, atrás do Panteão
  R(85, 42, 95, 47, RUA.PISADO);
  // (14/12) a trilha da zeladora: da praça, entre as Oferendas e o Panteão, até o horto
  R(91, 48, 91, 58, RUA.PISADO);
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
  // O MAUSOLÉU DOS FUNDADORES (14/12: o jardim de ciprestes): o caminho redondo em volta do mausoléu, o jardim
  // com os bancos, a cerca viva em anel (com os ciprestes) e a entrada do sul
  const mx = 162;
  const my = 51.5;
  for (let y = 42; y <= 60; y++)
    for (let x = 152; x <= 172; x++) {
      const dx = x + 0.5 - mx;
      const d = Math.hypot(dx, y + 0.5 - my);
      if (d <= 2.6) um(x, y, RUA.GRAMA);
      else if (d <= 3.6) um(x, y, RUA.PISADO);
      else if (d <= 6) um(x, y, RUA.GRAMA);
      else if (d <= 7.4) um(x, y, Math.abs(dx) < 1.6 && y > my ? RUA.PISADO : RUA.SEBE);
      else if (d <= 8.6) um(x, y, RUA.PISADO);
    }
  // a Via Flamínia, descendo até a Via Lata, e a Rua dos Livros na frente das casas
  R(141, 64, 144, 88, RUA.PEDRA);
  R(112, 72, 182, 73, RUA.CALCADA);
  // (14/12) a feira dos livros usados: lajotas dos dois lados da Via Flamínia, até as costas da segunda fileira
  R(112, 74, 140, 80, RUA.LAJOTA);
  R(145, 74, 162, 80, RUA.LAJOTA);
  // (14/12) a calçada da segunda fileira, na beira da Via Lata
  R(112, 87, 162, 88, RUA.CALCADA);
  // (14/12) o campo de treino do norte: areia batida, com a grama em volta
  R(165, 75, 181, 87, RUA.AREIA);
  // (14/12) a mureta baixa em volta do campo, com as três entradas (da calçada, da feira e da Via Lata)
  R(165, 75, 181, 75, RUA.MURETA);
  R(165, 87, 181, 87, RUA.MURETA);
  R(165, 75, 165, 87, RUA.MURETA);
  R(181, 75, 181, 87, RUA.MURETA);
  R(172, 75, 174, 75, RUA.AREIA);
  R(165, 80, 165, 82, RUA.AREIA);
  R(172, 87, 174, 87, RUA.AREIA);
  R(181, 80, 181, 82, RUA.AREIA);
  // (14/12) a obra da Biblioteca, do lado leste dela: terra batida
  R(100, 73, 110, 82, RUA.TERRA);
  // (14/12) o quintal do alojamento dos aprendizes, atrás da Casa dos Copistas (era névoa): o chão pisado e o
  // portão no muro, para o beco entre a Casa dos Copistas e a Biblioteca
  R(69, 73, 76, 78, RUA.PISADO);
  R(68, 79, 78, 80, RUA.PISADO);
  R(77, 79, 79, 80, RUA.PISADO);
  // a névoa que sobrou do lado da Casa dos Copistas vira a cerca viva entre o quintal e o bosque
  R(68, 81, 69, 81, RUA.SEBE);
  R(67, 82, 69, 88, RUA.SEBE);
  // (14/12) a sebe baixa encostada nas costas da Biblioteca: o jardim acaba antes da parede (a câmera não entra na Biblioteca)
  R(82, 71, 99, 71, RUA.SEBE);
}

export function solidoCampoNorte(e: Enfeite, R: Ret) {
  if (e.tipo === 'cipreste' || e.tipo === 'pinheiro' || e.tipo === 'lampiao' || e.tipo === 'boneco' || e.tipo === 'boneco-couro') R(e.x, e.y, e.x, e.y, RUA.ARVORE);
  if (e.tipo === 'bebedouro') R(e.x, e.y, e.x + 1, e.y, RUA.FONTE);
  if (e.tipo === 'pedras-treino') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
  if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
  if (e.tipo === 'fonte') R(e.x, e.y, e.x + 1, e.y + 1, RUA.FONTE);
  if (e.tipo === 'obelisco' || e.tipo === 'alvo' || e.tipo === 'altar-esquina' || e.tipo === 'vaso') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'mausoleu') R(e.x, e.y - 1, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'pesos' || e.tipo === 'barris') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
  if (e.tipo === 'banca') R(e.x, e.y, e.x + 2, e.y, RUA.BANCA);
  if (e.tipo === 'pergola') {
    // as duas colunas da pérgola (embaixo das vigas se passa)
    R(e.x, e.y, e.x, e.y, RUA.COLUNA);
    R(e.x + 4, e.y, e.x + 4, e.y, RUA.COLUNA);
  }
  if (e.tipo === 'movel') R(e.x, e.y, e.x + (e.w ?? 1) - 1, e.y + (e.h ?? 1) - 1, RUA.MOVEL);
}

export const pessoasCampoNorte = (): PessoaRoma[] => PESSOAS_CAMPO_NORTE.map((p) => ({ ...p, visual: VISUAIS_CAMPO_NORTE[p.id] }));
