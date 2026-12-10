import type { Planta } from './plantas';

/**
 * O LUDUS POR DENTRO (10/12/2026, o Lucas: "deixar 3D todas as casas e prédios, edifícios"). Cada prédio do
 * Ludus ganha a planta inteira, do tamanho das outras casas grandes (ver plantasDaHistoria.ts). As salas dos
 * atos (as celas onde os três se conheceram e a forja do Taurino) continuam iguais, como alas. As falas e o que
 * tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#5a564e', cor2: '#3e3a34' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const AREIA = { tipo: 'terra' as const, cor: '#c8b080', cor2: '#a8905e' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };

export const PLANTAS_LUDUS: Record<string, Planta> = {
  // A FORJA DO LUDUS: a oficina da entrada (onde chega o que quebrou no pátio), o corredor com a porta da
  // FORJA (a sala dos atos, do forno de pedra e da bigorna do Taurino, igualzinha), o depósito de carvão, a sala
  // dos moldes, o quarto do aprendiz e o lavatório. Em cima: as encomendas, a sala de afiar, o quarto do
  // Taurino, a sala de desenho das armas e a despensa.
  'forja-ludus': {
    porta: 17,
    parede: '#6a5a4a',
    paredeEstilo: 'tijolo',
    escadas: [{ x: 32, y: 11, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'forja', andar: 0, x: 17, y: 10, rotulo: 'A FORJA' }],
    andares: [
      {
        nome: 'a oficina',
        w: 34,
        h: 26,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        semPorta: [[0, 4], [0, 5]],
        comodos: [
          {
            nome: 'oficina da entrada',
            r: [11, 15, 23, 24],
            piso: PEDRA_ESCURA,
            moveis: [
              [11, 15, 'ferramentas-parede'], [12, 15, 'suporte-armas'], [13, 15, 'lancas-posto'], [21, 15, 'escudo-na-parede'], [22, 15, 'manequim-armadura'], [23, 15, 'vaso-grande'],
              [11, 18, 'balcao', 'leste'], [23, 18, 'estante', 'oeste'], [15, 19, 'bigorna'], [19, 19, 'mesa-oficina'], [19, 20, 'banco', 'norte'],
              [11, 22, 'balde-agua'], [23, 22, 'amolador'], [11, 24, 'balde-tempera'], [13, 24, 'pilha-lenha'], [21, 24, 'carvao-ferraria'], [23, 24, 'barril'],
              [15, 21, 'tapete'],
            ],
          },
          {
            nome: 'corredor da forja',
            r: [1, 11, 32, 13],
            piso: PEDRA,
            moveis: [[1, 11, 'barril'], [9, 11, 'lamparina-pendurada'], [24, 11, 'lamparina-pendurada'], [1, 13, 'pilha-lenha'], [12, 13, 'banco-espera', 'norte'], [22, 13, 'afresco'], [32, 13, 'vaso-grande'], [7, 12, 'passadeira']],
          },
          {
            nome: 'depósito de carvão',
            r: [1, 1, 8, 9],
            piso: TERRA,
            moveis: [
              [1, 1, 'carvao-ferraria'], [2, 1, 'carvao-bronze'], [4, 1, 'lingotes'], [6, 1, 'barras-bronze'], [8, 1, 'pilha-sucata'],
              [1, 4, 'pilha-lenha'], [1, 6, 'pa-forno'], [4, 5, 'carrinho-terra'], [8, 5, 'barril'], [8, 7, 'balde-piche'],
              [1, 9, 'bau-pecas'], [7, 9, 'tabuas-empilhadas', 'norte'],
            ],
          },
          {
            nome: 'sala dos moldes',
            r: [26, 1, 32, 9],
            piso: AREIA,
            moveis: [
              [26, 1, 'moldes-areia'], [27, 1, 'molde-lamparina'], [29, 1, 'molde-censor'], [31, 1, 'estante'],
              [26, 4, 'prateleira-vasos', 'leste'], [29, 5, 'mesa-oficina'], [29, 6, 'banco', 'norte'], [32, 5, 'cadinho'],
              [26, 9, 'monte-argila'], [32, 9, 'cadinho-bronze'],
            ],
          },
          {
            nome: 'quarto do aprendiz',
            r: [1, 15, 9, 24],
            piso: TABUA,
            parede: '#d8c8a8',
            paredeEstilo: 'reboco',
            moveis: [
              [1, 15, 'cama'], [2, 15, 'comoda'], [8, 15, 'vaso-girassol'], [9, 15, 'escudo-na-parede'],
              [1, 19, 'bau-viajante', 'leste'], [9, 18, 'estante', 'oeste'], [4, 20, 'mesa'], [4, 21, 'cadeira', 'norte'],
              [1, 24, 'balde-agua'], [3, 24, 'pilha-toalhas'], [7, 24, 'cesto-roupa'], [9, 24, 'braseiro'],
              [5, 18, 'tapete'],
            ],
          },
          {
            nome: 'lavatório',
            r: [25, 15, 32, 24],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [
              [25, 15, 'tanque-lavar'], [31, 15, 'pilha-toalhas'], [32, 15, 'espelho-bronze'], [25, 19, 'latrina', 'leste'], [32, 19, 'ganchos-toalha', 'oeste'],
              [28, 20, 'banco-banho'], [25, 24, 'balde-agua'], [27, 24, 'sabao-cinza'], [30, 24, 'cesto-roupa'], [32, 24, 'bacia-barbeiro'],
            ],
          },
        ],
      },
      {
        nome: 'a casa do Taurino',
        w: 34,
        h: 26,
        parede: '#8a7a68',
        paredeEstilo: 'madeira',
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[2, 3], [4, 5], [1, 2], [2, 5]],
        comodos: [
          {
            nome: 'corredor de cima',
            r: [30, 1, 32, 24],
            piso: TABUA_ESCURA,
            moveis: [[30, 1, 'vaso-grande'], [32, 1, 'barril'], [32, 6, 'lamparina-pendurada', 'oeste'], [30, 9, 'afresco', 'leste'], [30, 23, 'banco-espera', 'leste'], [32, 24, 'vaso-grande'], [31, 17, 'passadeira', 'leste']],
          },
          {
            nome: 'sala das encomendas',
            r: [17, 1, 28, 7],
            piso: TABUA,
            moveis: [
              [17, 1, 'lista-na-parede'], [19, 1, 'estante'], [22, 1, 'manequim-armadura'], [23, 1, 'manequim-armadura'], [25, 1, 'escudo-guarda'], [27, 1, 'suporte-armas'], [28, 1, 'vaso-grande'],
              [21, 4, 'mesa-registro'], [21, 5, 'cadeira', 'norte'], [17, 7, 'bau-pecas'], [24, 7, 'caixas-velhas'], [25, 7, 'caixas-velhas'], [28, 7, 'malas-viajantes'],
            ],
          },
          {
            nome: 'sala de afiar',
            r: [17, 9, 28, 17],
            piso: PEDRA,
            moveis: [
              [17, 9, 'amolador'], [18, 9, 'pedra-afiar-mo'], [20, 9, 'ferramentas-parede'], [22, 9, 'torno-pe'], [23, 9, 'cadinho'], [26, 9, 'balde-tempera'], [28, 9, 'escudo-na-parede'],
              [17, 12, 'suporte-armas', 'leste'], [21, 13, 'bancada-serra'], [21, 14, 'banco', 'norte'], [25, 13, 'bigorna'],
              [17, 17, 'carvao-ferraria'], [19, 17, 'balde-agua'], [21, 17, 'pilha-sucata'], [24, 17, 'barril'], [28, 17, 'vaso-grande'],
            ],
          },
          {
            nome: 'quarto do Taurino',
            r: [1, 1, 15, 12],
            piso: TABUA_ESCURA,
            parede: '#e0cca8',
            paredeEstilo: 'reboco',
            moveis: [
              [1, 1, 'cama-grande'], [3, 1, 'castical'], [5, 1, 'comoda'], [8, 1, 'janela-arco'], [10, 1, 'estante'], [13, 1, 'escudo-na-parede'], [15, 1, 'vaso-girassol'],
              [1, 5, 'bau-viajante', 'leste'], [1, 8, 'cadeira-balanco'], [15, 8, 'estante-tabuinhas', 'oeste'], [13, 4, 'gato-taberna'],
              [6, 6, 'mesa'], [6, 7, 'cadeira', 'norte'], [10, 6, 'braseiro'], [11, 9, 'mesa-oficina'], [11, 10, 'banco', 'norte'],
              [1, 12, 'cesto-roupa'], [4, 12, 'pilha-toalhas'], [12, 12, 'balde-agua'], [15, 12, 'bacia-barbeiro'],
              [5, 5, 'tapete-grande'],
            ],
          },
          {
            nome: 'sala de desenho das armas',
            r: [1, 14, 15, 24],
            piso: TABUA_CLARA,
            moveis: [
              [1, 14, 'quadro-engrenagens'], [4, 14, 'estante-copias'], [11, 14, 'cavalete-pintor'], [13, 14, 'pilha-mapas'],
              [1, 17, 'estante', 'leste'], [1, 21, 'lamparina-pendurada', 'leste'], [13, 17, 'boneco-corda'],
              [5, 19, 'mesa-pintura'], [5, 20, 'banco', 'norte'], [10, 19, 'mesa-calculos'], [10, 20, 'cadeira', 'norte'], [15, 19, 'arquivo-gaveteiro', 'oeste'], [15, 22, 'cesto-penas'],
              [1, 24, 'caixote-livros'], [4, 24, 'rolos-pergaminho'], [7, 24, 'banco-desenhista'], [8, 24, 'potes-tinta'], [12, 24, 'lampiao-escrivao'], [15, 24, 'vaso-grande'],
            ],
          },
          {
            nome: 'despensa',
            r: [17, 19, 28, 24],
            piso: TERRA,
            moveis: [
              [17, 19, 'despensa'], [20, 19, 'sacos-farinha'], [22, 19, 'anforas-trigo'], [24, 19, 'pilha-lenha'], [26, 19, 'barril'],
              [21, 22, 'mesa-massa'], [17, 24, 'cesto-paes'], [20, 24, 'cesto-legumes'], [25, 24, 'sacos-grao'], [28, 24, 'raizes-penduradas'],
            ],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 2 }, { andar: 0, x: 1, y: 16 }],
    sentar: [{ andar: 0, x: 19, y: 20 }],
    olhar: [
      { andar: 0, x: 16, y: 19, texto: 'A bigorna da entrada, onde o Taurino conserta o que chega quebrado do pátio. Tem um amassado em forma de mão. Dizem que é do Brutus, novinho.' },
      { andar: 0, x: 28, y: 4, texto: 'Um molde do rosto do Censor, quebrado ao meio com uma marretada. Do lado, um molde novo, pequeno: uma estrela.' },
      { andar: 0, x: 4, y: 4, texto: 'O carvão da forja em dois montes: o de todo dia, e o bom, para quando o Taurino faz alguma coisa que importa.' },
      { andar: 1, x: 21, y: 3, texto: 'A lista das encomendas: um escudo novo para o Cassius, uma rede com peso para o Octavius, uma tira de bronze polido para o Helios. Em cima de tudo: "SEM PRESSA. BEM FEITO."' },
      { andar: 1, x: 8, y: 6, texto: 'O quarto do Taurino tem cheiro de ferro e de pão. Pendurado em cima da cama, o primeiro martelo que ele usou, do tamanho de uma colher.' },
      { andar: 1, x: 7, y: 18, texto: 'Os desenhos das armas, todos com uma regra escrita no canto: "a arma protege quem segura E quem está do outro lado".' },
      {
        andar: 1, x: 5, y: 1, texto: '',
        abrir: { titulo: 'A cômoda do Taurino', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Luvas de couro', icone: 'mao', texto: 'As luvas de couro do Taurino, duras de tanto fogo. Têm o formato da mão dele mesmo quando estão vazias.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Desenho de criança', icone: 'quadro', texto: 'Um desenho de criança: um homem grande na frente de um fogo, sorrindo. Embaixo: "o tio da forja".' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Peça de bronze', icone: 'engrenagem', texto: 'Uma peça de bronze que ele fez e nunca soube para que serve. Ele diz que um dia alguém vai saber.' }] },
        ] },
      },
    ],
  },

  // AS CELAS VELHAS: a sala do carcereiro (que hoje ninguém tranca), o corredor comprido com a porta das CELAS
  // (a sala dos atos, onde os três se conheceram, igualzinha), o depósito das correntes velhas, a sala das
  // lembranças, a sala de guarda e o lavatório. Em cima: a sala dos nomes, o quarto do vigia, as armas velhas e
  // a enfermaria velha.
  celas: {
    porta: 15,
    parede: '#8a8478',
    paredeEstilo: 'pedra',
    escadas: [{ x: 30, y: 12, de: 0, ate: 1, tipo: 'escada-pedra' }],
    alas: [{ sala: 'celas', andar: 0, x: 15, y: 11, rotulo: 'AS CELAS' }],
    andares: [
      {
        nome: 'a guarda',
        w: 32,
        h: 26,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        semPorta: [[0, 4], [0, 5]],
        comodos: [
          {
            nome: 'sala do carcereiro',
            r: [10, 16, 21, 24],
            piso: PEDRA,
            moveis: [
              [10, 16, 'chaves-quartos'], [12, 16, 'arquivo-gaveteiro'], [18, 16, 'estante'], [21, 16, 'vaso-grande'],
              [10, 19, 'banco-espera', 'leste'], [21, 19, 'escudo-guarda'], [21, 20, 'suporte-armas'],
              [13, 20, 'braseiro'], [17, 20, 'mesa-registro'], [17, 21, 'cadeira', 'norte'],
              [10, 24, 'balde-agua'], [12, 24, 'pilha-lenha'], [19, 24, 'lanterna-fossor'], [21, 24, 'barril'],
              [14, 21, 'tapete'],
            ],
          },
          {
            nome: 'corredor das celas',
            r: [1, 12, 30, 14],
            piso: PEDRA_ESCURA,
            moveis: [[1, 12, 'vaso-grande'], [9, 12, 'lamparina-pendurada'], [21, 12, 'lamparina-pendurada'], [1, 14, 'balde-agua'], [10, 14, 'banco-espera', 'norte'], [20, 14, 'afresco'], [6, 13, 'passadeira']],
          },
          {
            nome: 'depósito das correntes',
            r: [1, 1, 8, 10],
            piso: TERRA,
            moveis: [
              [1, 1, 'pilha-sucata'], [3, 1, 'ferramentas-parede'], [5, 1, 'caixas-velhas'], [6, 1, 'caixas-velhas'], [8, 1, 'barril'],
              [1, 4, 'bau-pecas', 'leste'], [1, 7, 'rodas-empilhadas'], [4, 5, 'mesa-oficina'], [4, 6, 'banco', 'norte'], [8, 5, 'bigorna'], [8, 8, 'escora-viga'],
              [1, 10, 'balde-piche'], [7, 10, 'lanterna-fossor'],
            ],
          },
          {
            nome: 'sala das lembranças',
            r: [23, 1, 30, 10],
            piso: MOSAICO,
            parede: '#d8ccb8',
            paredeEstilo: 'reboco',
            moveis: [
              [23, 1, 'estante-tabuinhas'], [26, 1, 'relevo-na-parede'], [28, 1, 'pedestal'], [30, 1, 'vaso-girassol'],
              [23, 5, 'banco-marmore', 'leste'], [30, 4, 'estante', 'oeste'], [26, 5, 'mesa-leitura'], [26, 6, 'banco', 'norte'],
              [30, 8, 'lamparina-votiva'], [23, 10, 'caixa-lembrancas'], [30, 10, 'velas-chao'],
              [27, 8, 'tapete'],
            ],
          },
          {
            nome: 'sala de guarda',
            r: [1, 16, 8, 24],
            piso: TABUA_ESCURA,
            moveis: [
              [1, 16, 'suporte-armas'], [6, 16, 'escudo-na-parede'], [8, 16, 'barril'], [1, 19, 'catre-guarda', 'leste'],
              [4, 20, 'mesa-dados'], [4, 21, 'banco', 'norte'], [5, 21, 'banco', 'norte'], [8, 20, 'tocheiro'],
              [1, 24, 'balde-agua-guarda'], [4, 24, 'bau-remendado'], [8, 24, 'escudo-guarda'],
            ],
          },
          {
            nome: 'lavatório',
            r: [23, 16, 30, 24],
            piso: LADRILHO_AZUL,
            parede: '#dce4e4',
            paredeEstilo: 'azulejo',
            moveis: [
              [23, 16, 'latrina'], [28, 16, 'espelho-bronze'], [30, 16, 'pilha-toalhas'], [30, 19, 'tanque-lavar', 'oeste'], [23, 20, 'ganchos-toalha', 'leste'],
              [26, 20, 'banco-banho'], [23, 24, 'balde-agua'], [25, 24, 'cesto-roupa'], [30, 24, 'bacia-barbeiro'],
            ],
          },
        ],
      },
      {
        nome: 'a sala dos nomes',
        w: 32,
        h: 26,
        parede: '#a89c88',
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[2, 3]],
        comodos: [
          {
            nome: 'corredor de cima',
            r: [28, 1, 30, 24],
            piso: TABUA,
            moveis: [[28, 1, 'vaso-grande'], [30, 1, 'barril'], [30, 6, 'lamparina-pendurada', 'oeste'], [28, 11, 'afresco', 'leste'], [28, 23, 'banco-espera', 'leste'], [30, 24, 'vaso-grande'], [29, 15, 'passadeira', 'leste']],
          },
          {
            nome: 'sala dos nomes',
            r: [1, 1, 12, 10],
            piso: TABUA_CLARA,
            moveis: [
              [1, 1, 'estante-alta'], [4, 1, 'lista-na-parede'], [5, 1, 'lista-na-parede'], [7, 1, 'relevo-na-parede'], [9, 1, 'estante-tabuinhas'], [12, 1, 'castical'],
              [1, 4, 'estante', 'leste'], [1, 8, 'caixote-livros'], [5, 5, 'mesa-copista'], [5, 6, 'banco', 'norte'], [9, 7, 'mesa-leitura'], [9, 8, 'cadeira', 'norte'],
              [12, 9, 'pilha-rolos'], [1, 10, 'vaso-grande'], [3, 10, 'lamparina-copista'],
            ],
          },
          {
            nome: 'quarto do vigia',
            r: [1, 12, 12, 24],
            piso: TABUA,
            parede: '#e0d0b0',
            paredeEstilo: 'reboco',
            moveis: [
              [1, 12, 'cama'], [2, 12, 'comoda'], [4, 12, 'janela-arco'], [10, 12, 'vaso-girassol'], [12, 12, 'estante', 'oeste'],
              [1, 16, 'bau-viajante', 'leste'], [12, 16, 'afresco', 'oeste'], [1, 20, 'cesto-roupa'], [3, 21, 'cesto-penas'],
              [5, 18, 'mesa'], [5, 19, 'cadeira', 'norte'], [10, 21, 'cadeira-balanco'], [12, 22, 'estante-tabuinhas', 'oeste'],
              [1, 24, 'balde-agua'], [3, 24, 'pilha-toalhas'], [6, 24, 'espelho-bronze'], [8, 24, 'banco-espera', 'norte'], [12, 24, 'braseiro'],
              [8, 17, 'tapete'],
            ],
          },
          {
            nome: 'sala das armas velhas',
            r: [14, 1, 26, 12],
            piso: PEDRA,
            moveis: [
              [14, 1, 'suporte-armas'], [15, 1, 'suporte-armas'], [17, 1, 'escudo-na-parede'], [18, 1, 'escudo-na-parede'], [20, 1, 'manequim-armadura'], [21, 1, 'manequim-armadura'],
              [23, 1, 'arcos-na-parede'], [24, 1, 'aljavas-na-parede'], [26, 1, 'barril'], [14, 3, 'estandarte'], [26, 3, 'escudo-guarda'],
              [18, 6, 'mesa-flechas'], [18, 7, 'banco', 'norte'], [22, 6, 'amolador'], [17, 9, 'boneco-corda'], [22, 9, 'mesa-oficina'],
              [14, 9, 'bau-pecas', 'leste'], [26, 10, 'lancas-posto'], [14, 12, 'pesos-pedra'], [16, 12, 'pesos-pedra'], [24, 12, 'rodas-empilhadas'], [26, 12, 'vaso-grande'],
              [16, 4, 'tapete-grande'],
            ],
          },
          {
            nome: 'enfermaria velha',
            r: [14, 14, 26, 24],
            piso: LADRILHO,
            moveis: [
              [16, 14, 'leito-cura'], [18, 14, 'leito-cura'], [23, 14, 'leito-cura'], [25, 14, 'leito-cura'],
              [14, 16, 'ervas-penduradas', 'leste'], [14, 22, 'bau-viajante', 'leste'], [19, 19, 'mesa'], [19, 20, 'banco', 'norte'], [23, 19, 'leito-cura'],
              [14, 24, 'prateleira-unguentos', 'norte'], [17, 24, 'frascos-remedio'], [19, 24, 'bacia-curas'], [22, 24, 'cesto-ervas'], [26, 22, 'pilao-ervas'], [26, 24, 'vaso-grande'],
            ],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 13 }],
    sentar: [{ andar: 0, x: 10, y: 20 }],
    olhar: [
      { andar: 0, x: 17, y: 19, texto: 'O livro do carcereiro. A última página diz: "três novos: um que lê, um que pesca, um que olha o céu". Riscado por cima, com outra letra: "três amigos".' },
      { andar: 0, x: 4, y: 4, texto: 'As correntes velhas do Ludus, todas abertas. O Brutus mandou nunca mais fechar nenhuma. Agora servem para pendurar panela.' },
      { andar: 0, x: 26, y: 4, texto: 'Na sala das lembranças, uma tabuinha para cada um que passou pelas celas. As mais novas têm três nomes juntos, escritos pela mesma mão.' },
      { andar: 1, x: 5, y: 4, texto: 'A parede dos nomes: quem entrou no Ludus preso e saiu livre. A lista começa com o Brutus e o Pólux, um do lado do outro.' },
      { andar: 1, x: 20, y: 6, texto: 'As armas de antes do Brutus: pesadas, feias e sem fio. Ele guarda para lembrar de como NÃO se treina ninguém.' },
      { andar: 1, x: 21, y: 19, texto: 'A enfermaria velha, de quando a Gala ainda não existia. Na parede, uma lista de remédios. Metade é chá. A outra metade também.' },
      {
        andar: 0, x: 23, y: 10, texto: '',
        abrir: { titulo: 'A caixa das lembranças', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Pedaço de rede', icone: 'corda', texto: 'Um pedaço de rede de pesca, do tamanho de uma mão. Tem um nó que só o Octavius sabe dar.' }] },
          { nome: 'no meio', itens: [{ nome: 'Página arrancada', icone: 'pagina', texto: 'Uma página de livro, dobrada em quatro. Alguém sublinhou uma frase só: "quem pergunta, já começou a sair".' }] },
          { nome: 'no fundo', itens: [{ nome: 'Caco de vidro', icone: 'estrela', texto: 'Um caco de vidro redondo, polido, que alguém usou de lente. Ainda dá para ver uma estrela por ele.' }] },
        ] },
      },
    ],
  },
};
