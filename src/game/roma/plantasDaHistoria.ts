import type { Planta } from './plantas';
import { PLANTAS_LUDUS } from './plantasLudus';
import { PLANTAS_LUDUS_CASAS } from './plantasLudusCasas';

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
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };

/** Quem mora (ou dorme) no prédio: esses têm cama, quarto e sala. Os outros são lugar de trabalho. */
export const MORADORES_DA_HISTORIA = new Set<string>(['senado', 'forja-ludus', 'quarto-cassius', 'quarto-octavius', 'quarto-helios', 'sala-brutus']);

export const PLANTAS_DA_HISTORIA: Record<string, Planta> = {
  ...PLANTAS_LUDUS,
  ...PLANTAS_LUDUS_CASAS,

  // O COFRE DO COBRADOR: o salão de cobrança com o balcão e a fila, o corredor comprido (com a porta redonda
  // do COFRE, a sala dos atos, igualzinha), o escritório do Cobrador, a sala dos guardas, a sala de espera dos
  // devedores e o dormitório dos guardas. Embaixo, nos porões: as penhoras (o que ele tomou de quem não pagou),
  // a sala das moedas, o arquivo das dívidas, a adega, o lavatório e a despensa.
  cofre: {
    porta: 18,
    parede: '#6a5040',
    paredeEstilo: 'madeira',
    escadas: [{ x: 35, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'cofre', andar: 0, x: 18, y: 12, rotulo: 'COFRE' }],
    andares: [
      {
        nome: 'a cobrança',
        w: 38,
        h: 30,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        semPorta: [[0, 5]],
        comodos: [
          {
            nome: 'salão de cobrança',
            r: [12, 17, 25, 28],
            piso: XADREZ,
            moveis: [
              [12, 17, 'vaso-grande'], [25, 17, 'estandarte'], [15, 18, 'mesa-cambio'], [22, 18, 'balanca-sacos'],
              [12, 19, 'arquivo-gaveteiro', 'leste'], [14, 20, 'balcao'], [21, 20, 'balcao'], [25, 20, 'lamparina-pendurada', 'oeste'],
              [16, 24, 'banco-comprido'], [20, 24, 'banco-comprido'],
              [12, 25, 'banco-espera', 'leste'], [25, 25, 'banco-espera', 'oeste'],
              [12, 28, 'vaso-grande'], [22, 28, 'tocheiro'], [25, 28, 'placa-precos'],
              [17, 22, 'tapete-grande'],
            ],
          },
          {
            nome: 'corredor do cofre',
            r: [1, 13, 36, 15],
            piso: TABUA_ESCURA,
            moveis: [[1, 13, 'vaso-grande'], [10, 13, 'lamparina-pendurada'], [24, 13, 'afresco'], [36, 13, 'vaso-grande'], [1, 14, 'banco-espera', 'leste'], [23, 15, 'escudo-guarda'], [36, 15, 'barril'], [12, 14, 'passadeira']],
          },
          {
            nome: 'escritório do cobrador',
            r: [1, 1, 10, 11],
            piso: MOSAICO_CURIA,
            moveis: [
              [1, 1, 'estante-contas'], [4, 1, 'abaco'], [5, 1, 'engrenagens-parede'], [7, 1, 'cofrinho'], [9, 1, 'arquivo-processos'],
              [1, 5, 'estante', 'leste'], [10, 4, 'lampada-bronze'],
              [5, 4, 'cadeira'], [5, 5, 'mesa-calculos'], [6, 6, 'banco', 'norte'],
              [1, 11, 'vaso-grande'], [10, 8, 'pilha-mapas'], [10, 11, 'pilha-rolos'],
              [4, 8, 'tapete'],
            ],
          },
          {
            nome: 'sala dos guardas',
            r: [25, 1, 36, 11],
            piso: PEDRA,
            paredeEstilo: 'pedra',
            parede: '#8a8478',
            moveis: [
              [25, 1, 'suporte-armas'], [26, 1, 'escudo-guarda'], [28, 1, 'escudo-na-parede'], [30, 1, 'suporte-armas'], [33, 1, 'barril'], [36, 1, 'tocheiro'],
              [29, 4, 'banco'], [30, 4, 'banco'], [29, 5, 'mesa-dados'], [29, 6, 'banco', 'norte'], [30, 6, 'banco', 'norte'], [33, 5, 'lancas-posto'],
              [25, 8, 'manequim-armadura'], [36, 5, 'bau-viajante', 'oeste'], [36, 8, 'manequim-armadura'],
              [25, 11, 'balde-agua-guarda'], [27, 11, 'barril'], [36, 11, 'escudo-guarda'],
            ],
          },
          {
            nome: 'sala dos devedores',
            r: [1, 17, 10, 28],
            piso: TABUA,
            moveis: [
              [1, 17, 'vaso-grande'], [2, 17, 'afresco'], [8, 17, 'lista-na-parede'], [10, 18, 'relogio-agua'],
              [1, 19, 'banco-espera', 'leste'], [1, 24, 'banco-espera', 'leste'], [5, 22, 'mesa-bilhetes'], [5, 23, 'banco', 'norte'],
              [10, 24, 'pilha-rolos'], [10, 26, 'vaso-grande'],
              [1, 28, 'balde-goteira'], [3, 28, 'banco-comprido', 'norte'], [7, 28, 'banco-comprido', 'norte'], [10, 28, 'cesto-paes'],
            ],
          },
          {
            nome: 'dormitório dos guardas',
            r: [27, 17, 36, 28],
            piso: TABUA_ESCURA,
            parede: '#d8c8a8',
            paredeEstilo: 'reboco',
            moveis: [
              [27, 17, 'bau-remendado'], [34, 17, 'catre-guarda'], [36, 17, 'catre-guarda'],
              [27, 22, 'escudo-na-parede'], [31, 22, 'mesa'], [31, 23, 'banco', 'norte'], [36, 22, 'balde-agua'],
              [28, 27, 'catre-guarda', 'norte'], [30, 27, 'catre-guarda', 'norte'], [32, 27, 'catre-guarda', 'norte'], [34, 27, 'catre-guarda', 'norte'], [36, 28, 'pilha-toalhas'],
            ],
          },
        ],
      },
      {
        nome: 'os porões',
        nivel: -1,
        w: 38,
        h: 30,
        parede: '#7a7064',
        paredeEstilo: 'pedra',
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[2, 5], [3, 5], [5, 6], [3, 6]],
        comodos: [
          {
            nome: 'corredor de baixo',
            r: [33, 1, 35, 28],
            piso: PEDRA,
            moveis: [[33, 1, 'barril'], [33, 9, 'lamparina-pendurada', 'leste'], [35, 10, 'raizes-penduradas', 'oeste'], [33, 28, 'balde-agua'], [35, 28, 'pilha-lenha'], [34, 18, 'passadeira', 'leste']],
          },
          {
            nome: 'depósito das penhoras',
            r: [1, 1, 15, 8],
            piso: TERRA,
            moveis: [
              [1, 1, 'caixas-velhas'], [2, 1, 'caixas-velhas'], [3, 1, 'caixas-velhas'], [5, 1, 'harpa'], [7, 1, 'tear'], [10, 1, 'estatua-ninfa'], [12, 1, 'cadeira-balanco'], [14, 1, 'gaiola-pombos'], [15, 1, 'boneca-pano'],
              [1, 4, 'bau-remendado'], [1, 6, 'roca'], [1, 8, 'cavalinho-pau'], [6, 4, 'mesa'], [11, 5, 'carrinho-terra'],
              [4, 8, 'caixa-musica'], [12, 8, 'cavalete-pintor'], [15, 8, 'vaso-grande'],
            ],
          },
          {
            nome: 'sala das moedas',
            r: [17, 1, 31, 8],
            piso: PEDRA,
            moveis: [
              [18, 1, 'pilha-ouro'], [19, 1, 'pilha-ouro'], [21, 1, 'balanca-ouro'], [23, 1, 'estante-contas'], [26, 1, 'cofrinho'], [28, 1, 'moedas-cunho'], [30, 1, 'barras-bronze'],
              [22, 4, 'mesa-cambio'], [22, 5, 'cadeira', 'norte'], [26, 4, 'tigela-moedas'], [29, 5, 'carvao-bronze'],
              [17, 8, 'lingotes'], [21, 8, 'abaco'], [25, 8, 'balanca-sacos'], [31, 8, 'vaso-grande'],
              [21, 3, 'tapete'],
            ],
          },
          {
            nome: 'arquivo das dívidas',
            r: [1, 10, 15, 18],
            piso: TABUA_ESCURA,
            moveis: [
              [1, 10, 'arquivo-processos'], [3, 10, 'arquivo-processos'], [11, 10, 'estante-copias'], [14, 10, 'arquivo-gaveteiro'],
              [1, 13, 'estante', 'leste'], [15, 13, 'estante', 'oeste'],
              [6, 14, 'mesa-escrivao'], [6, 15, 'cadeira', 'norte'], [11, 14, 'mesa-registro'], [11, 15, 'banco', 'norte'],
              [1, 18, 'pilha-rolos'], [4, 18, 'caixote-livros'], [13, 18, 'catalogo'], [15, 18, 'lampiao-escrivao'],
            ],
          },
          {
            nome: 'adega do cobrador',
            r: [1, 20, 15, 28],
            piso: TERRA,
            moveis: [
              [1, 20, 'barris-vinho'], [4, 20, 'barris-vinho'], [11, 20, 'anforas-vinho'], [12, 20, 'anforas-vinho'], [14, 20, 'barris-taverna'],
              [1, 23, 'barril', 'leste'], [1, 25, 'barril', 'leste'], [6, 24, 'mesa-tacas'], [6, 25, 'banco', 'norte'],
              [1, 28, 'prateleira-vasos', 'norte'], [5, 28, 'cesto-uvas'], [9, 27, 'prensa-uva'], [13, 28, 'barril-azul'], [15, 28, 'vaso-grande'],
            ],
          },
          {
            nome: 'lavatório',
            r: [17, 10, 31, 16],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [
              [17, 10, 'latrina'], [20, 10, 'latrina'], [23, 10, 'espelho-bronze'], [25, 10, 'tanque-lavar'], [28, 10, 'pilha-toalhas'], [30, 10, 'sabao-cinza'],
              [17, 14, 'balde-agua'], [22, 13, 'banco-banho'], [17, 16, 'cesto-roupa'], [24, 16, 'pilha-toalhas'], [27, 16, 'bacia-barbeiro'], [29, 16, 'jarros-perfume'], [31, 16, 'ganchos-toalha'],
            ],
          },
          {
            nome: 'despensa',
            r: [17, 18, 31, 28],
            piso: TERRA,
            moveis: [
              [17, 18, 'despensa'], [20, 18, 'sacos-farinha'], [21, 18, 'sacos-farinha'], [23, 18, 'anforas-trigo'], [25, 18, 'prateleira-vasos'], [28, 18, 'sacos-grao'], [30, 18, 'barril'], [31, 18, 'cesto-legumes'],
              [17, 21, 'pilha-lenha'], [17, 26, 'raizes-penduradas', 'leste'], [22, 23, 'mesa-massa'], [22, 24, 'banco', 'norte'], [26, 23, 'balanca-sacos'], [29, 23, 'sacos-moinho'], [31, 26, 'barril-pequeno-tras'],
              [17, 28, 'cesto-paes'], [20, 28, 'anforas-garum'], [23, 28, 'paes-prateleira'], [26, 28, 'cesto-trigo'], [28, 28, 'mo-grao'], [31, 28, 'vaso-grande'],
            ],
          },
        ],
      },
    ],
    sentar: [{ andar: 0, x: 12, y: 26 }],
    olhar: [
      { andar: 0, x: 15, y: 21, texto: 'O balcão de cobrança. A madeira tem marcas de mão de tanto os devedores apertarem enquanto esperam. Tem mão de criança também.' },
      { andar: 0, x: 7, y: 5, texto: 'A mesa de contas do Cobrador. Os números estão todos certos, sem nenhum borrão. É isso que dá medo.' },
      { andar: 0, x: 4, y: 21, texto: 'Na parede da sala de espera, riscado com a unha: tracinhos, um por dia. Do lado: "esperando para pagar o que eu não devo".' },
      { andar: 0, x: 31, y: 5, texto: 'O jogo de dados dos guardas. Os dados são viciados, mas para o lado de quem perde. Nem os guardas gostam do Cobrador.' },
      { andar: 1, x: 7, y: 5, texto: 'As coisas que o Cobrador tomou de quem não pagou: uma harpa, um tear, uma boneca de pano. Cada uma com uma etiqueta com o nome do dono.' },
      { andar: 1, x: 24, y: 5, texto: 'A mesa de trocar moedas. Uma pilha só de moedas com o rosto do Censor, e outra, bem menor, das antigas, com uma coruja.' },
      { andar: 1, x: 14, y: 27, texto: 'Num canto da adega, alguém escreveu a lista ao contrário: o que o Cobrador ficou devendo para a cidade. A lista não cabe na parede.', escondida: true },
      {
        andar: 0, x: 12, y: 19, texto: '',
        abrir: { titulo: 'As fichas dos devedores', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Ficha do padeiro', icone: 'pagina', texto: 'DEVE: três sacos de farinha. MOTIVO: perguntou por que o pão ficou menor.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Ficha da costureira', icone: 'pagina', texto: 'DEVE: dez moedas. MOTIVO: costurou uma pergunta na barra de uma túnica.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Ficha em branco', icone: 'pagina', texto: 'Uma ficha em branco, com o carimbo já batido. Só falta o nome.' }] },
        ] },
      },
    ],
  },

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
        nome: 'o vestíbulo',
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
  // O COLISEU: a ARENA (a sala dos atos, igualzinha, com o gongo, o camarote, o Albino e o Sabino) fica no meio;
  // em volta dela, embaixo das arquibancadas, o átrio dos portões, a galeria de baixo (a porta de dentro dá na
  // areia), a bilheteria, o vestiário dos gladiadores, a enfermaria da arena, a sala de descanso, o depósito dos
  // cenários e o lavatório. Em cima, nas arquibancadas: a sala do arauto, o camarote dos convidados, a sala dos
  // estandartes, a despensa e o quarto do zelador da arena.
  coliseu: {
    porta: 20,
    parede: '#c8b898',
    paredeEstilo: 'pedra',
    escadas: [{ x: 38, y: 15, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'arena', andar: 0, x: 20, y: 14, rotulo: 'ARENA' }],
    andares: [
      {
        nome: 'os portões',
        w: 40,
        h: 30,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        comodos: [
          {
            nome: 'átrio dos portões',
            r: [14, 19, 26, 28],
            piso: MARMORE,
            moveis: [
              [14, 19, 'estatua-guardiao'], [16, 19, 'placa-precos'], [17, 19, 'estandarte'], [23, 19, 'estandarte'], [24, 19, 'placa-precos'], [26, 19, 'estatua-guardiao'],
              [16, 21, 'coluna-interna'], [24, 21, 'coluna-interna'], [19, 23, 'mesa-bilhetes'], [16, 26, 'coluna-interna'], [24, 26, 'coluna-interna'],
              [14, 28, 'vaso-grande'], [26, 28, 'vaso-grande'],
              [15, 28, 'tocheiro'], [17, 28, 'banco-espera'], [22, 28, 'banco-espera'], [25, 28, 'tocheiro'], [18, 19, 'lamparina-pendurada'],
              [18, 22, 'tapete-grande'],
            ],
          },
          {
            nome: 'galeria de baixo',
            r: [1, 15, 38, 17],
            piso: PEDRA,
            moveis: [
              [1, 15, 'vaso-grande'], [12, 15, 'estatua-guardiao'], [16, 15, 'lamparina-pendurada'], [24, 15, 'lamparina-pendurada'], [27, 15, 'estatua-guardiao'],
              [1, 17, 'banco-espera', 'norte'], [11, 17, 'vaso-grande'], [27, 17, 'vaso-grande'], [36, 17, 'barril'], [14, 16, 'passadeira'],
            ],
          },
          {
            nome: 'bilheteria',
            r: [1, 19, 12, 28],
            piso: TABUA,
            moveis: [
              [1, 19, 'estante-contas'], [9, 19, 'arquivo-gaveteiro'], [12, 19, 'cofrinho'],
              [1, 22, 'banco-espera', 'leste'], [4, 23, 'balcao'], [5, 24, 'cadeira', 'norte'], [1, 25, 'abaco'], [12, 26, 'placa-precos'],
              [1, 28, 'vaso-grande'], [4, 28, 'pilha-rolos'], [8, 27, 'banco'], [8, 28, 'mesa-bilhetes'], [12, 28, 'lampada-bronze'],
              [6, 20, 'tapete'],
            ],
          },
          {
            nome: 'vestiário dos gladiadores',
            r: [28, 19, 38, 28],
            piso: PEDRA,
            paredeEstilo: 'pedra',
            parede: '#8a8478',
            moveis: [
              [28, 19, 'suporte-armas'], [30, 19, 'escudo-na-parede'], [36, 19, 'manequim-armadura'], [37, 19, 'escudo-guarda'], [38, 19, 'tocheiro'],
              [38, 21, 'banco-vestiario', 'oeste'], [31, 23, 'banco-vestiario'], [35, 24, 'bau-viajante'], [38, 25, 'manequim-armadura'], [28, 26, 'pesos-pedra'],
              [28, 28, 'balde-agua'], [30, 28, 'pilha-toalhas'], [33, 28, 'estante'], [38, 28, 'cesto-roupa'],
            ],
          },
          {
            nome: 'enfermaria da arena',
            r: [1, 1, 10, 6],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'reboco',
            moveis: [[1, 1, 'leito-cura'], [3, 1, 'leito-cura'], [7, 1, 'prateleira-vasos'], [10, 1, 'balde-agua'], [5, 3, 'mesa'], [10, 4, 'cesto-roupa'], [1, 6, 'pilha-toalhas'], [9, 6, 'bau-remendado']],
          },
          {
            nome: 'sala de descanso dos gladiadores',
            r: [1, 8, 10, 13],
            piso: TABUA_ESCURA,
            moveis: [[1, 8, 'catre-guarda'], [8, 8, 'catre-guarda'], [10, 8, 'catre-guarda'], [1, 12, 'catre-guarda'], [4, 10, 'mesa-dados'], [4, 11, 'banco', 'norte'], [10, 12, 'barril'], [10, 13, 'balde-agua'], [8, 13, 'bau-remendado']],
          },
          {
            nome: 'depósito dos cenários',
            r: [29, 1, 38, 6],
            piso: TERRA,
            moveis: [[29, 1, 'cenario-pintado'], [31, 1, 'carrinho-terra'], [32, 1, 'lancas-posto'], [35, 1, 'caixas-velhas'], [36, 1, 'caixas-velhas'], [38, 1, 'estandarte'], [29, 4, 'tabuas-empilhadas', 'leste'], [33, 4, 'rodas-empilhadas'], [38, 5, 'barril'], [36, 6, 'escudo-guarda']],
          },
          {
            nome: 'lavatório',
            r: [29, 8, 38, 13],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [[29, 8, 'latrina'], [31, 8, 'latrina'], [36, 8, 'tanque-lavar'], [38, 10, 'pilha-toalhas'], [29, 12, 'balde-agua'], [33, 10, 'banco-banho'], [36, 12, 'espelho-bronze'], [38, 13, 'cesto-roupa']],
          },
        ],
      },
      {
        nome: 'as arquibancadas',
        w: 40,
        h: 18,
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[3, 5]],
        comodos: [
          {
            nome: 'galeria de cima',
            r: [36, 1, 38, 16],
            piso: PEDRA,
            moveis: [[36, 1, 'vaso-grande'], [38, 1, 'estandarte'], [38, 8, 'lamparina-pendurada'], [36, 16, 'balde-agua'], [37, 8, 'passadeira', 'leste']],
          },
          {
            nome: 'sala do arauto',
            r: [1, 1, 11, 9],
            piso: TABUA,
            moveis: [
              [1, 1, 'estante'], [4, 1, 'trombeta-parede'], [6, 1, 'tabela-corridas'], [9, 1, 'quadrinhos-coliseu'], [11, 1, 'lampada-bronze'],
              [1, 3, 'estante', 'leste'], [5, 4, 'mesa-escrivao'], [5, 5, 'cadeira', 'norte'], [9, 4, 'cavalete-pintor'], [1, 6, 'pilha-rolos'],
              [1, 9, 'vaso-grande'], [9, 9, 'bau-viajante'], [11, 8, 'relogio-agua'],
            ],
          },
          {
            nome: 'quarto do zelador da arena',
            r: [1, 11, 11, 16],
            piso: TABUA_ESCURA,
            parede: '#d8c8a8',
            paredeEstilo: 'reboco',
            moveis: [[1, 11, 'cama'], [3, 11, 'comoda'], [9, 11, 'estante'], [11, 11, 'lamparina-pendurada'], [5, 14, 'mesa'], [5, 15, 'banco', 'norte'], [1, 16, 'bau-remendado'], [3, 16, 'balde-agua'], [9, 16, 'cesto-roupa']],
          },
          {
            nome: 'camarote dos convidados',
            r: [13, 1, 34, 9],
            piso: MOSAICO_CURIA,
            moveis: [
              [14, 1, 'janela-arco'], [17, 1, 'janela-arco'], [20, 1, 'janela-arco'], [23, 1, 'janela-arco'], [26, 1, 'janela-arco'], [29, 1, 'janela-arco'], [32, 1, 'janela-arco'],
              [13, 1, 'tocheiro'], [34, 1, 'tocheiro'],
              [15, 3, 'banco-templo'], [18, 3, 'banco-templo'], [21, 3, 'banco-templo'], [24, 3, 'banco-templo'], [27, 3, 'banco-templo'], [30, 3, 'banco-templo'],
              [15, 5, 'banco-templo'], [18, 5, 'banco-templo'], [21, 5, 'banco-templo'], [24, 5, 'banco-templo'], [27, 5, 'banco-templo'], [30, 5, 'banco-templo'],
              [22, 8, 'mesa-pratos'], [26, 8, 'anforas-vinho'], [13, 9, 'vaso-grande'], [34, 9, 'vaso-grande'],
            ],
          },
          {
            nome: 'sala dos estandartes',
            r: [13, 11, 23, 16],
            piso: TABUA,
            moveis: [[13, 11, 'estandarte'], [15, 11, 'estandarte'], [20, 11, 'suporte-armas'], [22, 11, 'escudo-na-parede'], [17, 14, 'mesa'], [21, 14, 'manequim-armadura'], [13, 16, 'caixas-velhas'], [15, 16, 'caixas-velhas'], [20, 16, 'bau-viajante'], [23, 16, 'vaso-grande']],
          },
          {
            nome: 'despensa da arena',
            r: [25, 11, 34, 16],
            piso: TERRA,
            moveis: [[26, 11, 'sacos-farinha'], [27, 11, 'sacos-farinha'], [29, 11, 'anforas-vinho'], [31, 11, 'prateleira-vasos'], [34, 11, 'barril'], [29, 14, 'mesa-massa'], [25, 16, 'cesto-paes'], [27, 16, 'barril'], [32, 16, 'pilha-lenha'], [34, 16, 'cesto-legumes']],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 12 }],
    olhar: [
      { andar: 0, x: 24, y: 26, texto: 'Uma placa de madeira pregada na coluna: "ARENA - AS ONDAS", com uma seta. A seta aponta reto: o átrio, a galeria de baixo e o arco grande. Lá dentro, na areia, o gongo.' },
      { andar: 0, x: 20, y: 22, texto: 'A mesa dos bilhetes. Hoje é de graça: "PÃO E JOGOS, OFERTA DO CENSOR". Embaixo, em letra pequena: "quem entra, aplaude".' },
      { andar: 0, x: 5, y: 22, texto: 'O livro de quem entrou. Cada nome tem um risquinho do lado: aplaudiu. Alguns nomes não têm risquinho. Esses foram copiados numa outra folha.' },
      { andar: 0, x: 31, y: 22, texto: 'No banco do vestiário, nomes riscados na madeira: um para cada gladiador que sentou aqui antes de entrar na areia. Alguns têm uma estrelinha do lado.' },
      { andar: 0, x: 5, y: 4, texto: 'Faixas limpas dobradas, um pote de mel para os cortes e um bilhete: "Aqui não importa de que lado você lutou."' },
      { andar: 1, x: 23, y: 7, texto: 'Da janela do camarote se vê a arena inteira, lá embaixo. Daqui de cima a areia parece pequena. Quem está lá dentro, não.' },
      { andar: 1, x: 6, y: 6, texto: 'O rolo do arauto com o programa dos jogos. A última linha foi raspada e escrita de novo, com outra tinta: "e no fim, a surpresa do Censor".' },
      { andar: 1, x: 6, y: 13, texto: 'Embaixo da mesa do zelador, uma caixinha com coisas achadas na areia: uma sandália, um dente de leão, uma estrela de pano igual à do Quintino.', escondida: true },
    ],
  },
};
