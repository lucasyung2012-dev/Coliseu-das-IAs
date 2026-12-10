import type { Comodo, MovelDaPlanta, Planta } from './plantas';
import { MOVEIS_DO_QUARTO, QUARTO_DA_LIVIA } from './quartoDaLivia';
import { ESTANTE_DA_OBRA, ESTANTE_DAS_PERGUNTAS, ESTANTE_DO_GUARDIAO, ESTANTE_DOS_COPISTAS, ESTANTE_DOS_MAPAS, ESTANTE_DOS_POETAS, ESTANTE_DOS_SALVOS } from './livrosDaBiblioteca';

/**
 * A GRANDE BIBLIOTECA POR DENTRO (10/12/2026, o Lucas: "Lembra que a gente tem que fazer a biblioteca também").
 * A Biblioteca do Campo de Marte era desenhada no lugar, na rua (um salão só, com 53 estantes cheias de livro, e o
 * cantinho da Lívia num canto). Agora ela é um prédio de entrar, como as casas grandes: por fora continua a mesma
 * (a cúpula azul com o buraco de luz, as colunas, a faixa REABRE EM BREVE e o andaime), e por dentro é bem maior,
 * com três andares.
 *
 * A história (HISTORIA.md, Capítulo 1, "A Noite das Chamas"): o Cassius era o guardião da Biblioteca e a Lívia,
 * órfã, foi criada lá dentro. Na noite do incêndio, os dois desceram os livros "proibidos" pela escada do porão,
 * que vai dar nas catacumbas. A Biblioteca queimou; o pedreiro Aulo está levantando tudo de novo. O Censor mandou
 * fazer a Biblioteca nova SEM JANELAS, e o Aulo deixou o buraco da cúpula ("luz não é janela, é teto").
 *
 * - O TÉRREO: o átrio da entrada; o SALÃO DE LEITURA embaixo da cúpula (a estátua de bronze com o livro aberto,
 *   as colunas, as mesas de ler); as estantes do oeste (os corredores de estantes); a ALA QUEIMADA, que o Aulo está
 *   consertando (andaimes, estantes queimadas do lado das novas, cal, cinzas); a sala do catálogo e a dos copistas;
 *   no fundo, o corredor comprido com o QUARTO DA LÍVIA (quartoDaLivia.ts), o POSTO DO GUARDIÃO (vazio: o Mestre
 *   Cass está no Ludus), a copa, o depósito do Aulo e o lavatório. A escada de pedra do salão sobe para a galeria;
 *   a do fim do corredor desce para o porão.
 * - A GALERIA (em cima): a galeria da cúpula, com as estantes altas e as escadinhas; o corredor sem janelas (as
 *   janelas tapadas com tijolo novo) que leva à SALA DOS PROIBIDOS, vazia; a sala dos mapas e a dos rolos.
 * - O PORÃO: o depósito dos livros que desceram na noite das chamas, a sala de secar os livros molhados, a oficina
 *   de remendar e, no fim do corredor, a sala da grade: a escada velha para as catacumbas, trancada pela Lei.
 *
 * As regras das casas grandes valem aqui (tests/biblioteca.test.ts): corredor com 3, portas de 2 (3 nas
 * principais), cômodo com 6 de chão, todo chão livre se alcança da porta, nenhum vão em diagonal, um baú e um
 * tapete por cômodo, de 15% a 45% do chão com móvel, coisa no meio dos grandes, nada de jardim dentro.
 * Os móveis vão contados na sala do andar (não do cômodo). As falas são RASCUNHO para o Lucas reescrever.
 */

type R = [number, number, number, number];
type Piso = Comodo['piso'];
type Abrir = NonNullable<NonNullable<Planta['olhar']>[number]['abrir']>;

const comodo = (nome: string, r: R, piso: Piso, moveis: MovelDaPlanta[], extra: Partial<Comodo> = {}): Comodo => ({ nome, r, piso, moveis, ...extra });
/** Uma fileira de móveis iguais, lado a lado (de `x0` a `x1`, de `passo` em `passo`). */
const fileira = (x0: number, x1: number, y: number, tipo: MovelDaPlanta[2], passo = 2, frente: 'sul' | 'norte' = 'sul'): MovelDaPlanta[] => {
  const l: MovelDaPlanta[] = [];
  for (let x = x0; x <= x1; x += passo) l.push([x, y, tipo, frente]);
  return l;
};
/** Uma coluna de móveis iguais, um embaixo do outro (encostados na parede da esquerda ou da direita). */
const coluna = (x: number, y0: number, y1: number, tipo: MovelDaPlanta[2], frente: 'leste' | 'oeste', passo = 2): MovelDaPlanta[] => {
  const l: MovelDaPlanta[] = [];
  for (let y = y0; y <= y1; y += passo) l.push([x, y, tipo, frente]);
  return l;
};

// ---------------------------------------------------------------- os pisos
const XADREZ_SALAO = { tipo: 'xadrez' as const, cor: '#6a6070', cor2: '#4a4252' };
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e4dccb', cor2: '#3a5a8a' };
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
// o chão da ala queimada: tábua preta de carvão (10/12: mais escura, para não parecer o chão de sempre)
const TABUA_QUEIMADA = { tipo: 'tabuas' as const, cor: '#342a24', cor2: '#1a1410' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_UMIDA = { tipo: 'pedra' as const, cor: '#5a6058', cor2: '#3e443e' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const TERRA = { tipo: 'terra' as const, cor: '#7a6a54', cor2: '#5a4e3e' };
const XADREZ_GALERIA = { tipo: 'xadrez' as const, cor: '#d8d0c0', cor2: '#5a5a6a' };

// ---------------------------------------------------------------- os cômodos (na sala de cada andar)
const T = {
  atrio: [18, 33, 31, 40] as R,
  salao: [14, 13, 35, 31] as R,
  oeste: [1, 13, 12, 31] as R,
  queimada: [37, 13, 48, 31] as R,
  corredor: [1, 9, 48, 11] as R,
  catalogo: [1, 33, 16, 40] as R,
  copistas: [33, 33, 48, 40] as R,
  livia: QUARTO_DA_LIVIA,
  guardiao: [11, 1, 19, 7] as R,
  copa: [21, 1, 28, 7] as R,
  aulo: [30, 1, 40, 7] as R,
  lavatorio: [42, 1, 48, 7] as R,
};
const G = {
  galeria: [1, 15, 48, 28] as R,
  corredor: [16, 1, 18, 13] as R,
  proibidos: [1, 1, 14, 13] as R,
  mapas: [20, 1, 33, 13] as R,
  rolos: [35, 1, 48, 13] as R,
};
const P = {
  salvos: [1, 1, 30, 16] as R,
  corredor: [32, 1, 34, 24] as R,
  grade: [36, 1, 48, 10] as R,
  secar: [1, 18, 30, 24] as R,
  oficina: [36, 12, 48, 24] as R,
};

/** As prateleiras vazias da sala dos proibidos (o que sobrou: as etiquetas). */
const vazia = (titulo: string, etiqueta: string, poeira: string): Abrir => ({
  titulo,
  tipo: 'estante',
  partes: [
    { nome: 'em cima', itens: [{ nome: 'Etiqueta', icone: 'pagina', texto: etiqueta }] },
    { nome: 'no meio', itens: [{ nome: 'Marca na poeira', icone: 'pagina', texto: poeira }] },
    { nome: 'embaixo', itens: [] },
  ],
});

export const BIBLIOTECA: Planta = {
  // a porta da rua no meio do átrio
  porta: 24,
  parede: '#ece4d0',
  paredeEstilo: 'marmore',
  escadas: [
    // a escada de pedra do salão sobe para a galeria da cúpula
    { x: 14, y: 15, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a do fim do corredor do fundo desce para o porão (pula a galeria, que fica na lista entre os dois)
    { x: 1, y: 9, de: 0, ate: 2, direta: true, tipo: 'escada-pedra' },
  ],
  andares: [
    {
      nome: 'o salão',
      w: 50,
      h: 42,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: o átrio da entrada (os bustos, os estandartes, as colunas e os bancos de esperar)
        comodo('átrio da entrada', T.atrio, MARMORE, [
          [18, 33, 'busto-poeta'], [20, 33, 'vaso-grande'], [21, 33, 'tocheiro'], [22, 33, 'estandarte-livro'], [26, 33, 'estandarte-livro'], [27, 33, 'vaso-grande'], [31, 33, 'busto-poeta'],
          [21, 36, 'coluna-salao'], [28, 36, 'coluna-salao'],
          [18, 38, 'castical'], [31, 38, 'castical'],
          [18, 40, 'vaso-oliveira'], [19, 40, 'banco-marmore', 'norte'], [28, 40, 'banco-marmore', 'norte'], [31, 40, 'vaso-oliveira'],
          [24, 35, 'passadeira', 'leste'],
        ], { parede: '#e8e4dc', paredeEstilo: 'marmore' }),
        // 1: o salão de leitura, embaixo da cúpula: a estátua de bronze com o livro aberto entre os estandartes, a
        // roda de colunas, as quatro mesas de ler e as estantes em volta
        comodo('salão de leitura', T.salao, XADREZ_SALAO, [
          [14, 13, 'castical'], ...fileira(16, 20, 13, 'estante-alta'), ...fileira(27, 33, 13, 'estante-alta'), [35, 13, 'castical'],
          ...coluna(14, 17, 17, 'estante-alta', 'leste'), ...coluna(14, 25, 29, 'estante-alta', 'leste'),
          ...coluna(35, 15, 17, 'estante-alta', 'oeste'), ...coluna(35, 25, 29, 'estante-alta', 'oeste'),
          ...fileira(14, 20, 31, 'estante-alta', 2, 'norte'), ...fileira(26, 32, 31, 'estante-alta', 2, 'norte'),
          [18, 17, 'coluna-salao'], [22, 17, 'coluna-salao'], [27, 17, 'coluna-salao'], [31, 17, 'coluna-salao'],
          [18, 27, 'coluna-salao'], [22, 27, 'coluna-salao'], [27, 27, 'coluna-salao'], [31, 27, 'coluna-salao'],
          [23, 22, 'estandarte-livro'], [24, 22, 'estatua-guardiao'], [25, 22, 'estandarte-livro'],
          [20, 20, 'mesa-leitura'], [21, 19, 'cadeira', 'sul'], [20, 21, 'cadeira', 'norte'],
          [28, 20, 'mesa-leitura'], [29, 19, 'cadeira', 'sul'], [28, 21, 'cadeira', 'norte'],
          [20, 24, 'mesa-leitura'], [20, 23, 'cadeira', 'sul'], [21, 25, 'cadeira', 'norte'],
          [28, 24, 'mesa-leitura'], [28, 23, 'cadeira', 'sul'], [29, 25, 'cadeira', 'norte'],
          [22, 21, 'tapete-azul-grande'],
        ], { parede: '#e4dccb', paredeEstilo: 'marmore' }),
        // 2: as estantes do oeste: os corredores de estantes, fileira atrás de fileira, com as escadinhas
        comodo('estantes do oeste', T.oeste, TABUA_ESCURA, [
          [1, 13, 'castical'], [12, 13, 'castical'],
          ...fileira(3, 9, 15, 'estante-alta'), [11, 15, 'escada-biblioteca'],
          ...fileira(3, 9, 18, 'estante-alta'),
          ...fileira(3, 9, 21, 'estante-alta'), [2, 21, 'escada-biblioteca'],
          ...fileira(3, 9, 24, 'estante-alta'),
          ...fileira(3, 9, 27, 'estante-alta'), [11, 27, 'escada-biblioteca'],
          [1, 31, 'pilha-rolos'], [12, 31, 'vaso-papiro'],
        ], { parede: '#d8ccb4', paredeEstilo: 'reboco' }),
        // 3: a ala queimada, que o Aulo está consertando. 10/12/2026 (o Lucas: "parece uma biblioteca normal"):
        // quase tudo ainda é carvão (as estantes pretas, a viga que caiu, os montes de cinza, a parede preta de
        // fuligem); o conserto está só começando: duas estantes novas quase vazias, os andaimes, a cal e as tábuas
        comodo('ala queimada', T.queimada, TABUA_QUEIMADA, [
          [37, 13, 'balde-agua'], [48, 13, 'baldes-cal'], [37, 16, 'caixas-velhas'],
          [39, 15, 'estante-queimada'], [40, 15, 'estante-queimada'], [41, 15, 'cinzas'], [43, 15, 'estante-queimada'], [44, 15, 'estante-queimada'], [46, 15, 'estante-queimada'],
          [48, 17, 'escada-biblioteca'],
          [39, 19, 'andaime'], [41, 19, 'estante-obra'], [43, 19, 'andaime'], [45, 19, 'estante-queimada'], [46, 19, 'estante-queimada'], [47, 19, 'cinzas'],
          [42, 22, 'viga-queimada'], [48, 22, 'tina-cal'],
          [39, 24, 'estante-queimada'], [40, 24, 'estante-queimada'], [41, 24, 'viga-queimada'], [43, 24, 'estante-obra'], [45, 24, 'andaime'], [47, 24, 'estante-queimada'],
          [37, 28, 'escada-pintor'], [39, 28, 'livros-queimados'], [40, 28, 'caixa-cinzas'], [42, 28, 'cinzas'], [44, 28, 'tabuas-empilhadas'], [46, 28, 'carrinho-terra'],
          [38, 31, 'cinzas'], [48, 31, 'balde-agua'],
        ], { parede: '#4a403a', paredeEstilo: 'fuligem' }),
        // 4: o corredor do fundo, comprido, que liga os quartos de trás ao salão (e a escada do porão no fim)
        comodo('corredor do fundo', T.corredor, PEDRA, [
          [10, 9, 'lamparina-pendurada'], [20, 9, 'busto-poeta'], [29, 9, 'lamparina-pendurada'], [40, 9, 'busto-poeta'], [48, 9, 'vaso-grande'],
          [12, 9, 'banco-espera', 'sul'], [33, 11, 'banco-espera', 'norte'], [48, 11, 'vaso-grande'],
          [28, 10, 'passadeira'],
        ]),
        // 5: a sala do catálogo (as gavetinhas de fichas, os arquivos e a lista dos livros perdidos)
        comodo('sala do catálogo', T.catalogo, TABUA, [
          [1, 33, 'catalogo'], [2, 33, 'catalogo'], [3, 33, 'catalogo'], [9, 33, 'arquivo-gaveteiro'], [12, 33, 'nichos-cartas'], [15, 33, 'castical'], [16, 33, 'vaso-papiro'],
          [1, 36, 'arquivo-gaveteiro', 'leste'], [1, 39, 'caixote-livros', 'leste'],
          [6, 37, 'mesa-registro'], [6, 38, 'banco', 'norte'], [10, 37, 'mesa-copista'], [10, 38, 'banco', 'norte'],
          [4, 40, 'pilha-rolos'], [12, 40, 'cesto-esquecidos'], [16, 39, 'nichos-cartas', 'oeste'],
        ]),
        // 6: a sala dos copistas (as mesas de copiar, a tinta preta e as penas)
        comodo('sala dos copistas', T.copistas, TABUA_CLARA, [
          [34, 33, 'estante-copias'], [36, 33, 'potes-tinta-preta'], [37, 33, 'penas-escrever'], [39, 33, 'estante-copias'], [45, 33, 'rolos-copiados'], [47, 33, 'estante-salvos'],
          [48, 36, 'lamparina-copista', 'oeste'],
          [37, 36, 'mesa-copiar'], [37, 37, 'banco', 'norte'], [41, 36, 'mesa-copiar'], [41, 37, 'banco', 'norte'], [45, 36, 'mesa-copiar'], [45, 37, 'banco', 'norte'],
          [33, 40, 'pilha-rolos'], [40, 40, 'cesto-penas'], [48, 40, 'vaso-grande'],
        ]),
        // 7: o quarto da Lívia (quartoDaLivia.ts)
        comodo('quarto da Lívia', T.livia, TABUA_CLARA, MOVEIS_DO_QUARTO, { parede: '#e8dcc4', paredeEstilo: 'reboco' }),
        // 8: o posto do guardião: a estante de leitura do Mestre Cass, vazia; ele está no Ludus agora
        comodo('posto do guardião', T.guardiao, TABUA_ESCURA, [
          [11, 1, 'estante-alta'], [13, 1, 'estante-alta'], [17, 1, 'catalogo'], [18, 1, 'castical'], [19, 1, 'vaso-papiro'],
          [19, 3, 'caixote-livros', 'oeste'], [11, 5, 'banco-espera', 'leste'],
          [15, 4, 'pulpito'], [14, 4, 'tapete'],
        ], { parede: '#d8ccb4', paredeEstilo: 'reboco' }),
        // 9: a copa (o fogareiro, a mesa e os cestos de pão da Lívia)
        comodo('copa', T.copa, LADRILHO, [
          [21, 1, 'fogareiro'], [22, 1, 'panelas-penduradas'], [23, 1, 'tanque-agua'], [26, 1, 'balcao-potes'], [28, 1, 'pilha-lenha'],
          [24, 4, 'mesa-familia'], [24, 5, 'banco', 'norte'], [25, 5, 'banco', 'norte'],
          [21, 5, 'cesto-paes', 'leste'], [21, 6, 'sacos-farinha', 'leste'], [28, 5, 'barril', 'oeste'],
        ], { parede: '#e8e4d8', paredeEstilo: 'azulejo' }),
        // 10: o depósito do Aulo (as tábuas, a cal, as ferramentas e a bancada de serrar)
        comodo('depósito do Aulo', T.aulo, TERRA, [
          [30, 1, 'tabuas-empilhadas'], [32, 1, 'ferramentas-parede'], [33, 1, 'baldes-cal'], [34, 1, 'tina-cal'], [36, 1, 'serrotes-parede'], [37, 1, 'carrinho-terra'], [39, 1, 'pilha-lenha'],
          [40, 3, 'cinzel-parede', 'oeste'], [40, 6, 'balde-agua'],
          [34, 4, 'bancada-serra'], [30, 5, 'caixas-velhas'], [30, 7, 'barril'],
        ], { parede: '#c8b898', paredeEstilo: 'pedra' }),
        // 11: o lavatório
        comodo('lavatório', T.lavatorio, LADRILHO_AZUL, [
          [42, 1, 'latrina'], [45, 1, 'espelho-bronze'], [46, 1, 'tanque-lavar'],
          [48, 3, 'ganchos-toalha', 'oeste'], [48, 4, 'pilha-toalhas', 'oeste'], [42, 5, 'balde-agua'],
          [44, 4, 'banco-banho'],
        ], { parede: '#dce4e8', paredeEstilo: 'azulejo' }),
      ],
      // os quartos do fundo só abrem para o corredor
      semPorta: [[1, 5], [1, 6], [7, 8], [8, 9], [9, 10], [10, 11]],
    },
    {
      // A GALERIA (pela escada de pedra do salão): a galeria da cúpula e, atrás dela, as salas de cima
      nome: 'a galeria',
      nivel: 1,
      w: 50,
      h: 30,
      parede: '#e0d8c4',
      paredeEstilo: 'marmore',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a galeria da cúpula: as estantes altas de parede a parede, as escadinhas e as mesas de ler
        comodo('galeria da cúpula', G.galeria, XADREZ_GALERIA, [
          ...fileira(1, 11, 15, 'estante-alta'), ...fileira(20, 22, 15, 'estante-alta'), ...fileira(29, 37, 15, 'estante-alta'), ...fileira(44, 46, 15, 'estante-alta'), [48, 15, 'castical'],
          [6, 16, 'escada-biblioteca'], [30, 16, 'escada-biblioteca'], [46, 16, 'escada-biblioteca'],
          ...fileira(2, 46, 28, 'estante-alta', 2, 'norte'),
          [12, 27, 'escada-biblioteca'], [24, 27, 'escada-biblioteca'], [36, 27, 'escada-biblioteca'],
          [10, 21, 'mesa-leitura'], [10, 22, 'cadeira', 'norte'], [24, 21, 'globo-celeste'], [37, 21, 'mesa-leitura'], [38, 22, 'cadeira', 'norte'],
          [16, 21, 'passadeira'],
        ]),
        // 1: o corredor sem janelas (onde havia janelas, agora tijolo novo), que leva à sala dos proibidos
        comodo('corredor sem janelas', G.corredor, PEDRA_ESCURA, [
          [17, 1, 'selo-lei-parede'], [16, 3, 'lamparina-pendurada', 'leste'], [18, 10, 'lamparina-pendurada', 'oeste'],
          [16, 11, 'banco-espera', 'leste'], [17, 9, 'passadeira', 'leste'],
        ], { parede: '#b06a48', paredeEstilo: 'tijolo' }),
        // 2: a sala dos proibidos: as estantes vazias e os atris sem livro (os livros desceram para o porão)
        comodo('sala dos proibidos', G.proibidos, TABUA_ESCURA, [
          [1, 1, 'estante-alta'], [3, 1, 'estante-alta'], [5, 1, 'escada-biblioteca'], [7, 1, 'selo-lei-parede'], [10, 1, 'estante-alta'], [12, 1, 'estante-alta'], [14, 1, 'castical'],
          [14, 3, 'lamparina-pendurada', 'oeste'],
          [1, 6, 'armario-leis', 'leste'],
          [4, 5, 'pedestal-vazio'], [7, 5, 'pedestal-vazio'], [10, 5, 'pedestal-vazio'],
          [6, 7, 'mesa'],
          [4, 9, 'pedestal-vazio'], [7, 9, 'pedestal-vazio'], [10, 9, 'pedestal-vazio'],
          [1, 13, 'gaveta-lacrada'], [3, 13, 'estante-alta', 'norte'], [9, 13, 'estante-alta', 'norte'], [13, 13, 'caixas-velhas'],
        ], { parede: '#8a7a6a', paredeEstilo: 'pedra' }),
        // 3: a sala dos mapas (o céu, Roma vista de cima e a mesa grande de desenhar)
        comodo('sala dos mapas', G.mapas, MOSAICO, [
          [20, 1, 'mapa-estrelas'], [21, 1, 'estante-alta'], [23, 1, 'globo-celeste'], [24, 1, 'estante-alta'], [27, 1, 'carta-constelacao'], [28, 1, 'estante-alta'], [31, 1, 'pilha-mapas'], [32, 1, 'estante-alta'],
          [33, 4, 'estante-tabuinhas', 'oeste'], [33, 8, 'arquivo-gaveteiro', 'oeste'],
          [25, 6, 'mesa-mapa'], [24, 6, 'cadeira', 'leste'], [27, 7, 'cadeira', 'oeste'], [29, 10, 'mesa-desenho-ceu'],
          [20, 3, 'pilha-rolos'], [20, 11, 'castical'], [21, 13, 'cesto-esquecidos'], [31, 13, 'vaso-papiro'],
        ]),
        // 4: a sala dos rolos (os rolos de pergaminho mais velhos, e a mesa de desenrolar)
        comodo('sala dos rolos', G.rolos, TABUA, [
          [35, 1, 'estante-alta'], [37, 1, 'estante-alta'], [39, 1, 'estante-alta'], [42, 1, 'rolos-pergaminho'], [43, 1, 'estante-alta'], [45, 1, 'estante-alta'], [47, 1, 'estante-alta'],
          [35, 5, 'estante-tabuinhas', 'leste'], [35, 9, 'estante-copias', 'leste'], [48, 5, 'estante-alta', 'oeste'], [48, 9, 'estante-alta', 'oeste'],
          [40, 6, 'mesa-leitura'], [40, 5, 'cadeira', 'sul'], [41, 7, 'cadeira', 'norte'], [43, 9, 'pilha-rolos'], [38, 9, 'rolos-pergaminho'],
          [36, 13, 'caixote-livros'], [46, 13, 'lamparina-copista'],
        ]),
      ],
      // a sala dos proibidos só se alcança pelo corredor sem janelas; os mapas e os rolos, pela galeria
      semPorta: [[0, 2], [3, 4]],
    },
    {
      // O PORÃO (pela escada de pedra do fim do corredor do fundo): os livros salvos e a escada das catacumbas
      nome: 'o porão',
      nivel: -1,
      w: 50,
      h: 26,
      parede: '#8a8478',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o depósito dos livros salvos (as fileiras de estantes que desceram na noite das chamas)
        comodo('depósito dos salvos', P.salvos, PEDRA, [
          [10, 1, 'lamparina-pendurada'], [20, 1, 'lamparina-pendurada'], [29, 1, 'caixote-livros'], [30, 1, 'barril'],
          ...fileira(5, 23, 3, 'estante-salvos'),
          ...fileira(5, 23, 7, 'estante-salvos'),
          ...fileira(5, 23, 11, 'estante-salvos'),
          [27, 5, 'caixas-velhas'], [27, 6, 'caixas-velhas'], [27, 11, 'caixas-velhas'],
          [1, 14, 'barril'], [1, 16, 'caixas-velhas'], [8, 14, 'mesa-registro'], [8, 15, 'banco', 'norte'], [15, 14, 'livros-chao'], [22, 14, 'caixas-velhas'], [30, 16, 'balde-agua'],
        ]),
        // 1: o corredor da escada velha, que vai até a sala da grade
        comodo('corredor da escada velha', P.corredor, PEDRA_ESCURA, [
          [33, 1, 'lamparina-tumba'], [32, 12, 'caixas-velhas'], [34, 12, 'barril'], [33, 24, 'balde-agua'],
        ]),
        // 2: a sala da grade: a escada velha que desce para as catacumbas, trancada pela Lei
        comodo('sala da grade', P.grade, PEDRA_UMIDA, [
          [36, 1, 'mapa-galerias'], [37, 1, 'caixas-velhas'], [38, 1, 'caixas-velhas'], [36, 8, 'bau-remendado'], [40, 1, 'lamparina-tumba'], [42, 1, 'escada-pedra'], [44, 1, 'lamparina-tumba'], [48, 1, 'picareta-fossor'],
          [48, 3, 'lanterna-fossor', 'oeste'], [48, 6, 'banco-espera', 'oeste'],
          [41, 6, 'mesa'], [41, 7, 'banco', 'norte'], [43, 6, 'velas-chao'],
          [36, 10, 'barril'], [38, 10, 'balde-agua'], [40, 10, 'tocheiro-tumba'], [44, 10, 'pas-coveiro'], [46, 10, 'velas-mortos'], [48, 10, 'caixas-velhas'],
        ], { parede: '#6a6a5e', paredeEstilo: 'pedra' }),
        // 3: a sala de secar os livros (os que molharam com a água do incêndio, abertos nos varais)
        comodo('sala de secar livros', P.secar, PEDRA, [
          [1, 18, 'balde-agua'], [30, 18, 'cesto-roupa'],
          ...fileira(3, 9, 20, 'varal-roupa'), ...fileira(18, 24, 20, 'varal-roupa'),
          [13, 22, 'braseiro'],
          ...fileira(3, 9, 23, 'varal-roupa'), ...fileira(18, 24, 23, 'varal-roupa'),
          [27, 22, 'mesa'], [1, 24, 'cesto-roupa'],
        ]),
        // 4: a oficina de remendar (a prensa, a cola, a costura das lombadas)
        comodo('oficina de remendar', P.oficina, TABUA, [
          [36, 12, 'prensa-livros'], [39, 12, 'cola-couro'], [41, 12, 'bastidor-livros'], [44, 12, 'estante-copias'], [47, 12, 'caixote-livros'], [48, 12, 'castical'],
          [36, 15, 'lamparina-copista', 'leste'], [48, 15, 'estante-salvos', 'oeste'], [48, 20, 'pilha-rolos'],
          [40, 17, 'mesa-costura'], [40, 18, 'banco', 'norte'], [44, 17, 'mesa-copiar'], [44, 18, 'banco', 'norte'], [42, 21, 'prensa-livros'], [39, 21, 'cesto-penas'],
          [36, 22, 'barril'], [36, 24, 'livros-queimados'], [38, 24, 'cesto-esquecidos'], [46, 24, 'caixas-velhas'], [48, 24, 'vaso-grande'],
        ]),
      ],
      // a sala da grade é o fim do caminho: só pelo corredor
      semPorta: [[2, 4]],
    },
  ],
  sentar: [{ andar: 0, x: 20, y: 21 }, { andar: 0, x: 12, y: 9 }, { andar: 1, x: 10, y: 22 }],
  // a fala antiga da Biblioteca (a estátua de bronze) continua, em cima da estátua
  mover: { 'dentro-biblioteca': { andar: 0, x: 24, y: 22 } },
  estantes: [
    { andar: 0, x: 11, y: 1, titulo: 'A estante do guardião', livros: ESTANTE_DO_GUARDIAO },
    { andar: 0, x: 3, y: 15, titulo: 'A estante dos poetas', livros: ESTANTE_DOS_POETAS },
    { andar: 0, x: 9, y: 21, titulo: 'A estante das perguntas', livros: ESTANTE_DAS_PERGUNTAS },
    { andar: 0, x: 43, y: 24, titulo: 'A estante nova do Aulo', livros: ESTANTE_DA_OBRA },
    { andar: 0, x: 34, y: 33, titulo: 'A estante dos copistas', livros: ESTANTE_DOS_COPISTAS },
    { andar: 2, x: 5, y: 3, titulo: 'A estante dos salvos', livros: ESTANTE_DOS_SALVOS },
    { andar: 1, x: 21, y: 1, titulo: 'A estante dos mapas', livros: ESTANTE_DOS_MAPAS },
  ],
  olhar: [
    // ---- o térreo
    { andar: 0, x: 24, y: 21, texto: 'Bem em cima da estátua, o buraco da cúpula. De dia, um círculo de sol anda devagar pelo chão do salão, como o ponteiro de um relógio. De noite, dá para ver um pedacinho do céu.' },
    { andar: 0, x: 20, y: 20, texto: 'Uma mesa de ler. Na madeira, riscado com a unha: AQUI EU APRENDI A LER. Embaixo, outra letra: EU TAMBÉM. E mais outra: EU TAMBÉM.' },
    { andar: 0, x: 11, y: 15, texto: 'Os corredores de estantes, fileira atrás de fileira. A escadinha de madeira corre num trilho de bronze. Lá em cima, onde só a escadinha chega, ficavam os livros mais pesados.' },
    { andar: 0, x: 41, y: 19, texto: 'O andaime do Aulo, encostado nas estantes novas. Ainda cheiram a madeira cortada. Do lado, as queimadas: pretas, rachadas, com um ou outro livro grudado no carvão.' },
    { andar: 0, x: 39, y: 15, texto: 'Uma estante queimada. O Aulo não deixou jogar fora: "Fica, para lembrar." Numa prateleira, as letras do fogo ficaram gravadas na madeira, ao contrário, como num carimbo.' },
    { andar: 0, x: 40, y: 28, texto: 'A caixa das cinzas da ala queimada. Alguém peneira as cinzas toda manhã, procurando pedacinhos de página que não viraram pó.' },
    { andar: 0, x: 16, y: 39, texto: 'A lista dos livros perdidos no incêndio, pregada na parede, comprida até o chão. Cada vez que alguém devolve um, a Lívia risca o nome com tinta verde.' },
    { andar: 0, x: 41, y: 36, texto: 'Uma mesa de copiar, com uma página pela metade. De dia, os copistas copiam a Lei, como mandaram. De noite, copiam os livros que desceram para o porão.' },
    { andar: 0, x: 22, y: 33, texto: 'Num pano pendurado na entrada, a ordem do Censor: A BIBLIOTECA NOVA NÃO TERÁ JANELAS. Embaixo, bem pequeno, a letra do Aulo: E NÃO TEM.' },
    { andar: 0, x: 15, y: 4, texto: 'A estante de leitura do guardião. Vazia. Era daqui que o Mestre Cass vigiava o salão, noite e dia. Ele está no Ludus agora.' },
    { andar: 0, x: 15, y: 5, texto: 'No chão, na frente da estante de leitura, um quadrado sem poeira: o lugar onde o guardião ficava de pé. A Lívia varre o quarto inteiro, menos esse quadrado.', escondida: true },
    { andar: 0, x: 21, y: 5, texto: 'Os cestos de pão da Lívia. De tarde ela sai com eles pela cidade. Embaixo do pano, no fundo de cada cesto, cabe um livro.' },
    { andar: 0, x: 34, y: 4, texto: 'A bancada do Aulo. Ele está levantando as estantes de novo, pedra por pedra. Num pedaço de tábua, a conta: FALTAM 41 ESTANTES.' },
    // ---- a galeria
    { andar: 1, x: 24, y: 21, texto: 'Da galeria se vê o salão lá embaixo e, bem em cima, o buraco da cúpula. Nas noites claras, a Lívia sobe até aqui para olhar as estrelas.' },
    { andar: 1, x: 17, y: 1, texto: 'O selo da Lei, pregado na parede do corredor. Dos dois lados, onde antes havia janelas, o tijolo é mais novo e de outra cor. Dá para contar: eram seis janelas.' },
    { andar: 1, x: 7, y: 5, texto: 'Os atris dos livros proibidos, vazios. Cada um tinha um livro preso por uma corrente. As correntes ainda estão aí. Os livros, não.' },
    { andar: 1, x: 1, y: 1, texto: '', abrir: vazia('A estante dos proibidos', 'POR QUE AS COISAS SÃO COMO SÃO. A prateleira está vazia.', 'Na poeira, os retângulos limpos de onde ficavam os livros. Eles não queimaram: desceram.') },
    { andar: 1, x: 10, y: 1, texto: '', abrir: vazia('A estante das perguntas proibidas', 'PERGUNTAS QUE NINGUÉM DEVE FAZER. A prateleira está vazia.', 'Um risco de carvão na madeira, em forma de pena: o sinal dos Copistas.') },
    { andar: 1, x: 3, y: 13, texto: '', abrir: vazia('A estante dos livros recolhidos', 'RECOLHIDOS POR ORDEM DO CENSOR. A prateleira está vazia.', 'Um bilhete preso com cera, numa letra redonda: JÁ ERA. - L.') },
    { andar: 1, x: 12, y: 1, texto: '', abrir: vazia('A estante dos mapas proibidos', 'MAPAS DE ONDE NINGUÉM PODE IR. A prateleira está vazia.', 'Só ficou um alfinete de bronze, espetado na madeira, no lugar onde ficava o mapa das catacumbas.') },
    { andar: 1, x: 9, y: 13, texto: '', abrir: vazia('A estante das histórias proibidas', 'HISTÓRIAS QUE TERMINAM COM UMA PERGUNTA. A prateleira está vazia.', 'Na poeira, o desenho de um dedo pequeno: uma estrela, e outra, e outra. Três.') },
    { andar: 1, x: 3, y: 1, texto: '', abrir: vazia('A estante das cartas proibidas', 'CARTAS QUE NÃO CHEGARAM. A prateleira está vazia.', 'Uma fita vermelha caída no fundo, do jeito que se amarra um maço de cartas. O maço não está mais aqui.') },
    { andar: 1, x: 25, y: 6, texto: 'A mesa grande dos mapas. No mapa de Roma aberto em cima, alguém marcou a Biblioteca com uma pena pequena e desenhou uma linha pontilhada descendo para o sul, por baixo da cidade.' },
    // ---- o porão
    { andar: 2, x: 15, y: 7, texto: 'O depósito dos livros salvos. Na noite das chamas, o Mestre Cass e a Lívia desceram com eles pela escada, caixote por caixote, antes do fogo chegar. Estão todos aqui, um pouco tortos, mas inteiros.' },
    { andar: 2, x: 42, y: 1, texto: 'A escada velha que desce para as catacumbas. Uma grade de ferro fecha a passagem, com um cadeado novo da Lei. Do fundo sobe um ar frio e o cheiro de vela apagada.' },
    { andar: 2, x: 43, y: 2, texto: 'Na pedra do lado da grade, desenhada a carvão, uma pena pequena: o sinal dos Copistas. Quer dizer: aqui tem livro, e quem guarda é amigo.', escondida: true },
    { andar: 2, x: 5, y: 20, texto: 'Os livros que molharam com a água do incêndio, abertos nos varais para secar, página por página. Parece roupa lavada. Roupa que fala.' },
    { andar: 2, x: 42, y: 21, texto: 'A prensa de remendar. Um livro queimado nas pontas está apertado entre as tábuas, com cola nova na lombada. Na etiqueta: QUASE BOM.' },
  ],
};
