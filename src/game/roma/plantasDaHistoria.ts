import type { Planta } from './plantas';
import { PLANTAS_LUDUS } from './plantasLudus';

/**
 * OS LUGARES DA HISTÓRIA POR DENTRO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios").
 * Até aqui, os lugares que os atos usam tinham ficado de fora das plantas grandes: a Cúria do Senado, o Cofre
 * do Cobrador, o Coliseu, o Observatório, o Tabulário da Lei, o Templo de Apolo e o Ludus inteiro. Agora cada
 * um tem o prédio todo, com vários cômodos e mais de um andar, do jeito das outras casas grandes.
 *
 * As salas feitas à mão que as cenas usam (o plenário da Cúria, o cofre redondo, a arena, as celas, a forja)
 * NÃO mudaram: continuam com o mesmo id, as mesmas pessoas e as mesmas coisas no mesmo lugar. Elas viraram
 * uma ALA do prédio (`alas`): uma porta de dentro leva até elas, e a porta de baixo delas volta para o prédio.
 * As falas e o que tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 */

const MARMORE = { tipo: 'marmore' as const, cor: '#e8e2d4', cor2: '#c8bca8' };
const MARMORE_ESCURO = { tipo: 'marmore' as const, cor: '#b8aa98', cor2: '#8a7a68' };
const MOSAICO_CURIA = { tipo: 'mosaico' as const, cor: '#e4dccc', cor2: '#8a4a34' };
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e8dcc4', cor2: '#6a4a3a' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };

/** Quem mora (ou dorme) no prédio: esses têm cama, quarto e sala. Os outros são lugar de trabalho. */
export const MORADORES_DA_HISTORIA = new Set<string>(['senado', 'quarto-cassius', 'quarto-octavius', 'quarto-helios', 'sala-brutus']);

export const PLANTAS_DA_HISTORIA: Record<string, Planta> = {
  ...PLANTAS_LUDUS,

  // A CÚRIA DO SENADO: o vestíbulo dos bustos leva ao PLENÁRIO (a sala dos atos, igualzinha) e aos dois
  // corredores; de um lado o arquivo das atas, os escribas e o quarto do Ápio (o zelador mora aqui); do outro a
  // sala das togas, a sala de espera dos senadores e o lavatório. Em cima, a tribuna do povo (que olha o
  // plenário pela janela), a biblioteca das leis antigas, a sala do conselho, as cartas das províncias, a sala
  // de reunião e o quarto dos senadores que vêm de longe.
  senado: {
    porta: 20,
    parede: '#e8dcc8',
    paredeEstilo: 'marmore',
    escadas: [{ x: 27, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'senado', andar: 0, x: 20, y: 17, rotulo: 'PLENÁRIO' }],
    andares: [
      {
        nome: 'térreo',
        w: 40,
        h: 30,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1, 2],
        larguraPrincipal: 3,
        semPorta: [[3, 4], [4, 5], [6, 7], [7, 8]],
        comodos: [
          {
            nome: 'vestíbulo dos bustos',
            r: [15, 18, 24, 28],
            piso: MOSAICO_CURIA,
            moveis: [
              [15, 18, 'bustos-oradores'], [18, 18, 'lamparina-pendurada'], [22, 18, 'estandarte'], [24, 18, 'busto-poeta'],
              [15, 20, 'banco-marmore', 'leste'], [24, 20, 'banco-marmore', 'oeste'],
              [17, 20, 'coluna-interna'], [23, 20, 'coluna-interna'], [17, 26, 'coluna-interna'], [23, 26, 'coluna-interna'],
              [18, 23, 'mesa-registro'], [22, 23, 'pedestal'],
              [15, 27, 'vaso-grande'], [24, 28, 'vaso-grande'], [15, 25, 'tocheiro'],
              [20, 19, 'passadeira', 'leste'],
            ],
          },
          {
            nome: 'corredor oeste',
            r: [11, 1, 13, 28],
            piso: MARMORE,
            moveis: [[11, 1, 'vaso-grande'], [13, 1, 'estandarte'], [11, 9, 'lamparina-pendurada', 'leste'], [13, 10, 'afresco', 'oeste'], [11, 19, 'lamparina-pendurada', 'leste'], [13, 27, 'banco-espera', 'oeste'], [11, 28, 'vaso-oliveira'], [12, 16, 'passadeira', 'leste']],
          },
          {
            nome: 'corredor leste',
            r: [26, 1, 28, 28],
            piso: MARMORE,
            moveis: [[26, 1, 'vaso-grande'], [28, 1, 'vaso-oliveira'], [26, 10, 'afresco', 'leste'], [28, 17, 'lamparina-pendurada', 'oeste'], [26, 27, 'banco-espera', 'leste'], [28, 28, 'vaso-grande'], [27, 15, 'passadeira', 'leste']],
          },
          {
            nome: 'arquivo das atas',
            r: [1, 1, 9, 8],
            piso: TABUA_ESCURA,
            parede: '#d8c8a8',
            paredeEstilo: 'madeira',
            moveis: [
              [1, 1, 'arquivo-processos'], [3, 1, 'arquivo-processos'], [6, 1, 'estante-copias'], [8, 1, 'arquivo-gaveteiro'],
              [1, 4, 'estante', 'leste'], [4, 4, 'mesa-escrivao'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
              [1, 8, 'caixote-livros'], [9, 8, 'pilha-rolos'], [3, 3, 'tapete'],
            ],
          },
          {
            nome: 'sala dos escribas',
            r: [1, 10, 9, 18],
            piso: TABUA,
            moveis: [
              [1, 10, 'estante-tabuinhas'], [8, 10, 'prateleira-tinteiros'],
              [2, 12, 'mesa-copista'], [6, 12, 'mesa-copista'], [2, 13, 'banco', 'norte'], [6, 13, 'banco', 'norte'],
              [2, 16, 'mesa-copista'], [6, 16, 'mesa-copista'], [2, 17, 'banco', 'norte'], [6, 17, 'banco', 'norte'],
              [4, 18, 'cesto-penas'], [9, 18, 'pilha-rolos'],
            ],
          },
          {
            nome: 'quarto do zelador',
            r: [1, 20, 9, 28],
            piso: TABUA,
            parede: '#e4d4b8',
            paredeEstilo: 'reboco',
            moveis: [
              [1, 20, 'cama'], [2, 20, 'comoda'], [5, 20, 'afresco'], [9, 20, 'vaso-girassol'],
              [1, 24, 'bau-viajante', 'leste'], [5, 24, 'mesa'], [5, 25, 'cadeira', 'norte'],
              [1, 28, 'balde-agua'], [2, 28, 'pilha-toalhas'], [8, 28, 'estante', 'norte'],
              [4, 23, 'tapete'],
            ],
          },
          {
            nome: 'sala das togas',
            r: [30, 1, 38, 7],
            piso: XADREZ,
            moveis: [
              [31, 1, 'comoda'], [34, 1, 'espelho-bronze'], [36, 1, 'figurinos'], [37, 1, 'figurinos'], [38, 1, 'vaso-grande'],
              [38, 4, 'estante', 'oeste'], [33, 4, 'mesa-costura'], [33, 5, 'banco', 'norte'],
              [30, 7, 'cesto-roupa'], [38, 7, 'bau-viajante'],
            ],
          },
          {
            nome: 'sala de espera dos senadores',
            r: [30, 9, 38, 17],
            piso: MOSAICO_CURIA,
            moveis: [
              [31, 9, 'sofa'], [35, 9, 'afresco'], [37, 9, 'vaso-oliveira'],
              [38, 11, 'diva', 'oeste'], [33, 13, 'mesa-tacas'], [33, 14, 'cadeira', 'norte'], [34, 14, 'cadeira', 'norte'],
              [30, 17, 'vaso-grande'], [36, 17, 'harpa'], [38, 17, 'clepsidra-discurso'],
              [32, 12, 'tapete-grande'],
            ],
          },
          {
            nome: 'lavatório',
            r: [30, 19, 38, 28],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [
              [31, 19, 'latrina'], [34, 19, 'latrina'], [37, 19, 'espelho-bronze'], [38, 19, 'pilha-toalhas'],
              [38, 22, 'tanque-lavar', 'oeste'], [33, 24, 'banco-banho'],
              [30, 28, 'balde-agua'], [31, 28, 'cesto-roupa'], [35, 28, 'ganchos-toalha'], [36, 28, 'bacia-barbeiro'], [38, 28, 'jarros-perfume'],
              [32, 26, 'tapete-azul'],
            ],
          },
        ],
      },
      {
        nome: 'as salas de cima',
        w: 40,
        h: 30,
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[5, 6]],
        comodos: [
          {
            nome: 'corredor de cima',
            r: [26, 1, 28, 28],
            piso: MARMORE,
            moveis: [[26, 1, 'vaso-grande'], [28, 1, 'estandarte'], [26, 13, 'lamparina-pendurada', 'leste'], [28, 15, 'afresco', 'oeste'], [26, 27, 'banco-espera', 'leste'], [28, 28, 'vaso-oliveira'], [27, 12, 'passadeira', 'leste']],
          },
          {
            nome: 'biblioteca das leis antigas',
            r: [1, 1, 12, 12],
            piso: TABUA_ESCURA,
            parede: '#d8c8a8',
            paredeEstilo: 'madeira',
            moveis: [
              [1, 1, 'estante-alta'], [3, 1, 'estante-alta'], [6, 1, 'estante'], [8, 1, 'estante'], [10, 1, 'estante-copias'], [12, 1, 'globo-celeste'],
              [1, 4, 'estante-salvos', 'leste'], [1, 8, 'arquivo-gaveteiro', 'leste'],
              [5, 5, 'mesa-leitura'], [5, 6, 'banco', 'norte'], [6, 6, 'banco', 'norte'],
              [8, 8, 'mesa-copiar'], [8, 9, 'cadeira', 'norte'],
              [12, 10, 'escada-biblioteca'], [1, 12, 'caixote-livros'], [10, 12, 'lampada-bronze'], [12, 12, 'castical'],
              [4, 4, 'tapete'],
            ],
          },
          {
            nome: 'sala do conselho',
            r: [1, 14, 12, 28],
            piso: MOSAICO_CURIA,
            moveis: [
              [1, 14, 'bustos-oradores'], [2, 14, 'afresco'], [11, 14, 'estandarte'], [12, 14, 'vaso-grande'],
              [1, 18, 'banco-marmore', 'leste'], [1, 21, 'lamparina-pendurada', 'leste'], [1, 24, 'banco-marmore', 'leste'],
              [5, 19, 'cadeira'], [6, 19, 'cadeira'], [7, 19, 'cadeira'],
              [5, 20, 'mesa-comprida'], [5, 21, 'mesa-comprida'],
              [5, 22, 'cadeira', 'norte'], [6, 22, 'cadeira', 'norte'], [7, 22, 'cadeira', 'norte'],
              [12, 25, 'tribuna-juiz', 'oeste'],
              [1, 28, 'vaso-oliveira'], [4, 28, 'clepsidra-grande'], [8, 28, 'estante-tabuinhas', 'norte'], [12, 28, 'castical'],
              [4, 19, 'tapete-grande'],
            ],
          },
          {
            nome: 'tribuna do povo',
            r: [14, 1, 24, 12],
            piso: MARMORE_ESCURO,
            moveis: [
              [14, 1, 'vaso-grande'], [18, 1, 'janela-arco'], [20, 1, 'janela-arco'], [24, 1, 'vaso-grande'],
              [16, 3, 'banco-templo'], [19, 3, 'banco-templo'], [22, 3, 'banco-templo'],
              [17, 6, 'banco-templo'], [21, 6, 'banco-templo'],
              [16, 9, 'banco-templo'], [19, 9, 'banco-templo'], [22, 9, 'banco-templo'],
              [14, 12, 'estatua-guardiao'], [24, 12, 'tocheiro'],
            ],
          },
          {
            nome: 'sala das cartas das províncias',
            r: [14, 14, 24, 28],
            piso: TABUA,
            moveis: [
              [14, 14, 'nichos-cartas'], [16, 14, 'nichos-cartas'], [22, 14, 'arquivo-gaveteiro'], [24, 14, 'vaso-grande'],
              [14, 18, 'prateleira-tinteiros', 'leste'], [24, 17, 'pilha-rolos'],
              [18, 18, 'mesa-selos'], [18, 19, 'cadeira', 'norte'], [21, 18, 'pilha-mapas'],
              [18, 24, 'mesa-cera'], [19, 25, 'banco', 'norte'], [22, 21, 'rolos-pergaminho'],
              [14, 25, 'estante', 'leste'], [24, 25, 'estante-copias', 'oeste'],
              [14, 28, 'caixote-livros'], [17, 28, 'tacho-cera'], [21, 28, 'cesto-penas'], [24, 28, 'castical'],
            ],
          },
          {
            nome: 'sala de reunião',
            r: [30, 1, 38, 14],
            piso: XADREZ,
            moveis: [
              [30, 1, 'estandarte'], [31, 1, 'mapa-mar'], [33, 1, 'estante-copias'], [36, 1, 'afresco'], [38, 1, 'vaso-grande'],
              [38, 4, 'estante', 'oeste'], [38, 10, 'arquivo-processos', 'oeste'],
              [33, 6, 'mesa-mapa'], [32, 6, 'cadeira', 'leste'], [32, 7, 'cadeira', 'leste'], [35, 6, 'cadeira', 'oeste'], [35, 7, 'cadeira', 'oeste'],
              [30, 14, 'vaso-oliveira'], [34, 14, 'braseiro'], [38, 14, 'clepsidra-discurso'],
              [32, 5, 'tapete-grande'],
            ],
          },
          {
            nome: 'quarto dos senadores de longe',
            r: [30, 16, 38, 28],
            piso: TABUA_ESCURA,
            parede: '#e4d4b8',
            paredeEstilo: 'reboco',
            moveis: [
              [31, 16, 'cama'], [32, 16, 'castical'], [33, 16, 'cama'], [35, 16, 'comoda'], [38, 16, 'vaso-girassol'],
              [38, 20, 'bau-viajante', 'oeste'], [38, 24, 'estante', 'oeste'],
              [33, 22, 'mesa'], [33, 23, 'cadeira', 'norte'],
              [30, 28, 'cesto-roupa'], [33, 28, 'bacia-barbeiro'], [34, 28, 'espelho-bronze'], [38, 28, 'pilha-toalhas'],
              [32, 19, 'tapete'],
            ],
          },
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 21 }, { andar: 1, x: 31, y: 17 }],
    sentar: [{ andar: 0, x: 15, y: 21 }, { andar: 1, x: 17, y: 6 }],
    olhar: [
      { andar: 0, x: 15, y: 19, texto: 'Os bustos dos oradores antigos, cada um com a boca aberta no meio de uma frase. No último, alguém pôs um dedo de cera em cima da boca.' },
      { andar: 0, x: 18, y: 22, texto: 'O livro de quem entra na Cúria. A última assinatura de um senador é de três anos atrás. Depois, só a letra do Ápio, todo dia: "limpei".' },
      { andar: 0, x: 37, y: 17, texto: 'O relógio de água dos discursos: cada senador falava até a água acabar. A última água secou no meio de uma frase, e ninguém encheu de novo.' },
      { andar: 0, x: 33, y: 12, texto: 'As taças da sala de espera, lavadas toda semana. O Ápio diz que um dia os senadores voltam, e vão voltar com sede.' },
      { andar: 1, x: 19, y: 2, texto: 'Pela janela da tribuna se vê o plenário inteiro, lá embaixo. Riscado no parapeito: "um dia a gente desce e fala também".' },
      { andar: 1, x: 5, y: 4, texto: 'Uma lei antiga, de antes da Lei: "todo cidadão pode fazer uma pergunta ao Senado". Alguém marcou a página com uma fita vermelha.' },
      { andar: 1, x: 33, y: 5, texto: 'O mapa das províncias, cheio de alfinetes. Cada alfinete é uma carta que chegou pedindo resposta e nunca teve.' },
      { andar: 1, x: 37, y: 28, texto: 'Atrás das toalhas, três estrelas riscadas na parede, bem pequenas, uma do lado da outra.', escondida: true },
      {
        andar: 0, x: 1, y: 1, texto: '',
        abrir: { titulo: 'O arquivo das atas', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Ata da última sessão', icone: 'pagina', texto: 'A ata da última sessão do Senado. Tem só uma linha: "a sessão foi suspensa até segunda ordem". A ordem nunca veio.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Lista de presença', icone: 'pagina', texto: 'Trezentos nomes. Do lado de cada um, um risquinho. No fim da lista, com outra letra: "e o Ápio".' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pena quebrada', icone: 'pena', texto: 'A pena que o escriba quebrou no dia em que leram a Lei em voz alta. Ele guardou os dois pedaços.' }] },
        ] },
      },
      {
        andar: 0, x: 1, y: 24, texto: '',
        abrir: { titulo: 'O baú do Ápio', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Espanador', icone: 'pena', texto: 'O espanador de penas do Ápio. Já está careca de tanto tirar pó de cadeira vazia.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Toga velha', icone: 'capa', texto: 'Uma toga de senador, dobrada. Na barra, bordado pequeno: "para quem tiver coragem de sentar".' }] },
        ] },
      },
    ],
  },
};
