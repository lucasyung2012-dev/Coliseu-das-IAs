import type { Comodo, MovelDaPlanta, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import { pegadaNoComodo, type Frente } from './tamanhoMovel';

/**
 * AS CASAS DO LUDUS E OS LUGARES PEQUENOS DA HISTÓRIA POR DENTRO (10/12/2026, o Lucas: "deixar 3D todas as
 * casas e prédios, edifícios"). A cozinha do Fabrício, a enfermaria da Gala, a armaria do Cipião, as casas do
 * Cassius, do Octavius e do Helios, a casa do Brutus, o salão escuro, o Observatório, o Tabulário da Lei e o
 * Templo de Apolo tinham só um salãozinho. Agora todos têm o prédio inteiro, com dois andares.
 *
 * Todos usam a mesma divisão (a casa de dois andares do Ludus, igual à da forja do Taurino): embaixo, a sala
 * da entrada, o corredor comprido, três salas atrás dele (a do meio é a maior), um quarto e o lavatório; em
 * cima, o corredor, quatro salas e a despensa. O que muda é o que tem em cada uma: cada prédio com as coisas
 * de quem mora ou trabalha lá. As coisas da história que ficavam no salãozinho (a estátua do Pólux, a cama do
 * Cassius, o telescópio dourado, a gaveta lacrada...) estão no cômodo certo, e a fala de dentro de cada um
 * (`dentro-<id>`) foi junto. As falas novas e o que tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#ece4d4', cor2: '#8aa48a' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#3a3640', cor2: '#24222a' };
const PEDRA_NOITE = { tipo: 'pedra' as const, cor: '#34406a', cor2: '#222a48' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#c8a880', cor2: '#7a3a2a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#f6f0e2', cor2: '#d8b048' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e8e4dc', cor2: '#5a5a64' };
const XADREZ_CEU = { tipo: 'xadrez' as const, cor: '#2a3a5a', cor2: '#d0ccc0' };

type Sala = Omit<Comodo, 'r'>;

/** Os cômodos que são iguais em todas (o corredor de baixo, o lavatório, o corredor de cima e a despensa). */
const CORREDOR_DE_BAIXO: MovelDaPlanta[] = [[1, 11, 'barril'], [9, 11, 'lamparina-pendurada'], [24, 11, 'lamparina-pendurada'], [1, 13, 'pilha-lenha'], [12, 13, 'banco-espera', 'norte'], [22, 13, 'afresco'], [32, 13, 'vaso-grande'], [7, 12, 'passadeira']];
const LAVATORIO: MovelDaPlanta[] = [
  [25, 15, 'tanque-lavar'], [31, 15, 'pilha-toalhas'], [32, 15, 'espelho-bronze'], [25, 19, 'latrina', 'leste'], [32, 19, 'ganchos-toalha', 'oeste'],
  [28, 20, 'banco-banho'], [25, 24, 'balde-agua'], [27, 24, 'sabao-cinza'], [30, 24, 'cesto-roupa'], [32, 24, 'bacia-barbeiro'],
];
const CORREDOR_DE_CIMA: MovelDaPlanta[] = [[30, 1, 'vaso-grande'], [32, 1, 'barril'], [32, 6, 'lamparina-pendurada', 'oeste'], [30, 9, 'afresco', 'leste'], [30, 23, 'banco-espera', 'leste'], [32, 24, 'vaso-grande'], [31, 17, 'passadeira', 'leste']];
const DESPENSA: MovelDaPlanta[] = [
  [17, 19, 'despensa'], [20, 19, 'sacos-farinha'], [22, 19, 'anforas-trigo'], [24, 19, 'pilha-lenha'], [26, 19, 'barril'],
  [21, 22, 'mesa-massa'], [17, 24, 'cesto-paes'], [20, 24, 'cesto-legumes'], [25, 24, 'sacos-grao'], [28, 24, 'raizes-penduradas'],
];

interface Casa {
  /** O nome de cada andar (aparece na placa do andar e no mapa da casa). */
  nomes: [string, string];
  parede: string;
  paredeEstilo: NonNullable<Planta['paredeEstilo']>;
  /** Embaixo: a sala da entrada, as três salas atrás do corredor (a do oeste, a grande do meio, a do leste) e o quarto. */
  entrada: Sala;
  oeste: Sala;
  meio: Sala;
  leste: Sala;
  quarto: Sala;
  /** Em cima: a sala pequena do meio, a sala grande do meio, a sala do oeste de cima e a do oeste de baixo. */
  cima: [Sala, Sala, Sala, Sala];
  olhar: NonNullable<Planta['olhar']>;
  camas?: Planta['camas'];
  sentar?: Planta['sentar'];
  mover?: Planta['mover'];
}

/** A casa de dois andares do Ludus (a mesma divisão da forja do Taurino). A porta da rua na coluna 17. */
function casaDoLudus(c: Casa): Planta {
  return {
    porta: 17,
    parede: c.parede,
    paredeEstilo: c.paredeEstilo,
    escadas: [{ x: 32, y: 11, de: 0, ate: 1, tipo: 'escada-pedra' }],
    andares: [
      {
        nome: c.nomes[0],
        w: 34,
        h: 26,
        larguraDasPortas: 2,
        portasPrincipais: [0, 1],
        larguraPrincipal: 3,
        semPorta: [[0, 5], [0, 6], [2, 3], [3, 4]],
        comodos: [
          { ...c.entrada, r: [11, 15, 23, 24] },
          { nome: 'corredor de baixo', r: [1, 11, 32, 13], piso: PEDRA, moveis: CORREDOR_DE_BAIXO },
          { ...c.oeste, r: [1, 1, 8, 9] },
          { ...c.meio, r: [10, 1, 24, 9] },
          { ...c.leste, r: [26, 1, 32, 9] },
          { ...c.quarto, r: [1, 15, 9, 24] },
          { nome: 'lavatório', r: [25, 15, 32, 24], piso: LADRILHO_AZUL, parede: '#dce4e4', paredeEstilo: 'azulejo', moveis: LAVATORIO },
        ],
      },
      {
        nome: c.nomes[1],
        w: 34,
        h: 26,
        larguraDasPortas: 2,
        portasPrincipais: [0],
        larguraPrincipal: 3,
        semPorta: [[2, 3], [4, 5], [1, 2], [2, 5]],
        comodos: [
          { nome: 'corredor de cima', r: [30, 1, 32, 24], piso: TABUA_ESCURA, moveis: CORREDOR_DE_CIMA },
          { ...c.cima[0], r: [17, 1, 28, 7] },
          { ...c.cima[1], r: [17, 9, 28, 17] },
          { ...c.cima[2], r: [1, 1, 15, 12] },
          { ...c.cima[3], r: [1, 14, 15, 24] },
          { nome: 'despensa', r: [17, 19, 28, 24], piso: TERRA, moveis: DESPENSA },
        ],
      },
    ],
    camas: c.camas,
    sentar: c.sentar,
    mover: c.mover,
    olhar: c.olhar,
  };
}

/** O quarto de baixo de quem ajuda na casa (a cama no canto de cima). */
const quartoDeBaixo = (nome: string, piso: Sala['piso'], extra: [string, string, string, string]): Sala => ({
  nome,
  piso,
  parede: '#d8c8a8',
  paredeEstilo: 'reboco',
  moveis: [
    [1, 15, 'cama'], [2, 15, 'comoda'], [8, 15, extra[0] as TipoMovel], [9, 15, extra[1] as TipoMovel],
    [1, 19, 'bau-viajante', 'leste'], [9, 18, 'estante', 'oeste'], [4, 20, 'mesa'], [4, 21, 'cadeira', 'norte'],
    [1, 24, 'balde-agua'], [3, 24, 'pilha-toalhas'], [7, 24, extra[2] as TipoMovel], [9, 24, extra[3] as TipoMovel],
    [5, 18, 'tapete'],
  ],
});

/**
 * Os lugares dos móveis em cada cômodo (os mesmos da forja do Taurino, que já passaram em todas as regras):
 * cada casa só diz O QUE vai em cada lugar (na ordem), e `null` deixa o lugar vazio. As medidas: na entrada,
 * o 7º é comprido (até 3, de pé na parede), o 8º de 2 e o 10º uma mesa de 2 com o assento embaixo; no meio,
 * o 1º, o 6º, o 8º, o 9º, o 10º e o 12º são de 2; e assim por diante (ver os comentários de cada lista).
 */
type Lugar = [number, number] | [number, number, Frente];
const NA_ENTRADA: Lugar[] = [[11, 15], [12, 15], [13, 15], [21, 15], [22, 15], [23, 15], [11, 18, 'leste'], [23, 18, 'oeste'], [15, 19], [19, 19], [19, 20, 'norte'], [11, 22], [23, 22], [11, 24], [13, 24], [21, 24], [23, 24]];
// o 12º é de 2 (deitado)
const NO_OESTE: Lugar[] = [[1, 1], [2, 1], [4, 1], [6, 1], [8, 1], [1, 4], [1, 6], [4, 5], [8, 5], [8, 7], [1, 9], [7, 9, 'norte']];
const NO_MEIO: Lugar[] = [[10, 1], [13, 1], [15, 1], [17, 1], [19, 1], [21, 1], [24, 1], [10, 4, 'leste'], [24, 4, 'oeste'], [14, 4], [14, 5, 'norte'], [19, 4], [19, 5, 'norte'], [10, 9], [12, 9], [21, 9], [24, 9]];
// o 4º, o 5º e o 6º são de 2
const NO_LESTE: Lugar[] = [[26, 1], [27, 1], [29, 1], [31, 1], [26, 4, 'leste'], [29, 5], [29, 6, 'norte'], [32, 5], [26, 9], [32, 9]];
// o 2º e o 8º são de 2
const EM_CIMA_1: Lugar[] = [[17, 1], [19, 1], [22, 1], [23, 1], [25, 1], [27, 1], [28, 1], [21, 4], [21, 5, 'norte'], [17, 7], [24, 7], [25, 7], [28, 7]];
// o 9º é de 2 (ou uma cama de 1 x 2, sem o 10º)
const EM_CIMA_2: Lugar[] = [[17, 9], [18, 9], [20, 9], [22, 9], [23, 9], [26, 9], [28, 9], [17, 12, 'leste'], [21, 13], [21, 14, 'norte'], [25, 13], [17, 17], [19, 17], [21, 17], [24, 17], [28, 17]];
// o 1º é a cama (até 2 x 2), o 3º, o 5º, o 10º, o 12º e o 15º são de 2
const EM_CIMA_3: Lugar[] = [[1, 1], [3, 1], [5, 1], [8, 1], [10, 1], [13, 1], [15, 1], [1, 5, 'leste'], [1, 8], [15, 8, 'oeste'], [13, 4], [6, 6], [6, 7, 'norte'], [10, 6], [11, 9], [11, 10, 'norte'], [1, 12], [4, 12], [12, 12], [15, 12], [3, 9], [8, 10]];
// o 1º, o 2º, o 5º, o 8º, o 10º e o 12º são de 2
const EM_CIMA_4: Lugar[] = [[1, 14], [4, 14], [11, 14], [13, 14], [1, 17, 'leste'], [1, 21, 'leste'], [13, 17], [5, 19], [5, 20, 'norte'], [10, 19], [10, 20, 'norte'], [15, 19, 'oeste'], [15, 22], [1, 24], [4, 24], [7, 24], [8, 24], [12, 24], [15, 24]];
const T_ENTRADA: MovelDaPlanta = [15, 21, 'tapete'];
const T_MEIO: MovelDaPlanta = [15, 6, 'tapete'];
const T_QUARTO: MovelDaPlanta = [5, 5, 'tapete-grande'];
const PISO_OCTAVIUS = { tipo: 'tabuas' as const, cor: '#8a7a64', cor2: '#5a6a6a' };
const PISO_HELIOS = { tipo: 'ladrilho' as const, cor: '#e8dcb8', cor2: '#b88a2a' };
/** Quem mora em cima: a cama no quarto de cima e a do quarto de hóspede embaixo; o assento da sala da entrada. */
const CAMAS_DOS_DOIS = [{ andar: 1, x: 1, y: 2 }, { andar: 0, x: 1, y: 16 }];
const CAMA_DE_BAIXO = [{ andar: 0, x: 1, y: 16 }];
const SENTAR_NA_ENTRADA = [{ andar: 0, x: 19, y: 20 }];

/** Um cômodo com os móveis nos lugares de sempre. */
function com(nome: string, piso: Sala['piso'], lugares: Lugar[], tipos: (string | null)[], mais: MovelDaPlanta[] = [], extra?: Partial<Sala>): Sala {
  const moveis: MovelDaPlanta[] = [];
  tipos.forEach((t, i) => {
    const l = lugares[i];
    if (!t || !l) return;
    moveis.push(l[2] ? [l[0], l[1], t as TipoMovel, l[2]] : [l[0], l[1], t as TipoMovel]);
  });
  moveis.push(...mais);
  return { nome, piso, moveis, ...extra };
}

const CASAS_DO_LUDUS: Record<string, Planta> = {
  // A COZINHA DO LUDUS (o Fabrício): o refeitório na entrada, a padaria, a cozinha grande do caldeirão, o
  // depósito de lenha, o quarto do ajudante. Em cima: a sala das receitas, a sala das ervas, o dormitório dos
  // ajudantes da cozinha e a sala de jantar do Brutus (quando vem visita).
  refeitorio: casaDoLudus({
    nomes: ['o refeitório', 'as ervas e as receitas'],
    parede: '#d8c4a0',
    paredeEstilo: 'reboco',
    entrada: {
      nome: 'refeitório',
      piso: TERRA,
      moveis: [
        [11, 15, 'panelas-penduradas'], [12, 15, 'pratos-barro'], [13, 15, 'cesto-paes'], [21, 15, 'quadro-vinhos'], [22, 15, 'anforas-vinho'], [23, 15, 'vaso-grande'],
        [11, 18, 'balcao-potes', 'leste'], [23, 18, 'estante', 'oeste'], [15, 19, 'pao-cesto-refeitorio'], [19, 19, 'mesa-comprida'], [19, 20, 'banco-comprido', 'norte'],
        [11, 22, 'balde-agua'], [11, 24, 'barril'], [13, 24, 'cesto-legumes'], [21, 24, 'barril-azul'], [23, 24, 'pilha-lenha'],
        [15, 21, 'tapete'],
      ],
    },
    oeste: {
      nome: 'padaria do Ludus',
      piso: TERRA,
      moveis: [
        [1, 1, 'forno-pequeno-barro'], [2, 1, 'pa-forno'], [4, 1, 'sacos-farinha'], [6, 1, 'sacos-farinha'], [8, 1, 'cesto-trigo'],
        [1, 4, 'pilha-lenha'], [1, 6, 'urna-pao'], [4, 5, 'tabuleiro-paes'], [8, 5, 'peneira-grande'], [8, 7, 'balde-agua'],
        [1, 9, 'cesto-paes'], [7, 9, 'mesa-sova', 'norte'],
      ],
    },
    meio: {
      nome: 'cozinha grande',
      piso: LADRILHO,
      moveis: [
        [10, 1, 'fogao'], [13, 1, 'caldeirao'], [15, 1, 'panelas-penduradas'], [17, 1, 'caldeirao-sopa'], [19, 1, 'potes-ervas'], [21, 1, 'balcao-potes'], [24, 1, 'jarros-oleo'],
        [10, 4, 'prateleira-vasos', 'leste'], [24, 4, 'despensa', 'oeste'], [14, 4, 'mesa-massa'], [14, 5, 'banco', 'norte'], [19, 4, 'mesa-pratos'], [19, 5, 'banco', 'norte'],
        [10, 9, 'pilha-lenha'], [12, 9, 'balde-agua'], [21, 9, 'cesto-legumes'], [24, 9, 'barril'],
        [15, 6, 'tapete'],
      ],
    },
    leste: {
      nome: 'depósito de lenha',
      piso: TERRA,
      moveis: [
        [26, 1, 'pilha-lenha'], [27, 1, 'pilha-lenha'], [29, 1, 'feixes-vime'], [31, 1, 'tabuas-empilhadas'],
        [26, 4, 'barris-vinho', 'leste'], [29, 5, 'mesa-oficina'], [29, 6, 'banco', 'norte'], [32, 5, 'cesto-redes'],
        [26, 9, 'balde-piche'], [32, 9, 'carrinho-terra'],
      ],
    },
    quarto: quartoDeBaixo('quarto do ajudante da cozinha', TABUA, ['vaso-girassol', 'panelas-penduradas', 'cesto-roupa', 'braseiro']),
    cima: [
      {
        nome: 'sala das receitas',
        piso: TABUA_CLARA,
        moveis: [
          [17, 1, 'lista-na-parede'], [19, 1, 'estante'], [22, 1, 'potes-ervas'], [23, 1, 'jarros-oleo'], [25, 1, 'pilha-rolos'], [27, 1, 'ampulheta-grande'], [28, 1, 'vaso-grande'],
          [21, 4, 'mesa-escrivao'], [21, 5, 'cadeira', 'norte'], [17, 7, 'bau-pecas'], [24, 7, 'caixote-livros'], [25, 7, 'cesto-penas'], [28, 7, 'lamparina-copista'],
        ],
      },
      {
        nome: 'sala das ervas',
        piso: TABUA,
        moveis: [
          [17, 9, 'ervas-secas'], [18, 9, 'pilao-ervas'], [20, 9, 'ervas-penduradas'], [22, 9, 'potes-ervas'], [23, 9, 'cesto-ervas'], [26, 9, 'jarros-oleo'], [28, 9, 'raizes-penduradas'],
          [17, 12, 'cesto-ervas', 'leste'], [21, 13, 'mesa-chas'], [21, 14, 'banco', 'norte'], [25, 13, 'pilao'],
          [17, 17, 'sementes-saquinhos'], [19, 17, 'balde-agua'], [21, 17, 'cesto-flores'], [24, 17, 'barril'], [28, 17, 'vaso-grande'],
        ],
      },
      {
        nome: 'dormitório dos ajudantes',
        piso: TABUA_ESCURA,
        parede: '#e0cca8',
        paredeEstilo: 'reboco',
        moveis: [
          [1, 1, 'beliche'], [3, 1, 'castical'], [5, 1, 'comoda'], [8, 1, 'janela-arco'], [10, 1, 'estante'], [13, 1, 'beliche'], [15, 1, 'vaso-girassol'],
          [1, 5, 'bau-viajante', 'leste'], [1, 8, 'cadeira-balanco'], [15, 8, 'estante-alta', 'oeste'], [13, 4, 'gato-taberna'],
          [6, 6, 'mesa'], [6, 7, 'cadeira', 'norte'], [10, 6, 'braseiro'], [11, 9, 'mesa-jogo-dados'], [11, 10, 'banco', 'norte'],
          [1, 12, 'cesto-roupa'], [4, 12, 'pilha-toalhas'], [12, 12, 'balde-agua'], [15, 12, 'bacia-barbeiro'],
          [5, 5, 'tapete-grande'],
        ],
      },
      {
        nome: 'sala de jantar do Brutus',
        piso: MOSAICO,
        moveis: [
          [1, 14, 'quadro-vinhos'], [4, 14, 'estante-copias'], [11, 14, 'estandarte'], [13, 14, 'vaso-oliveira'],
          [1, 17, 'balcao-potes', 'leste'], [1, 21, 'lamparina-pendurada', 'leste'], [13, 17, 'anforas-vinho'],
          [5, 19, 'mesa-banquete'], [5, 21, 'banco', 'norte'], [10, 19, 'mesa-tacas'], [10, 20, 'cadeira', 'norte'], [15, 19, 'prateleira-vasos', 'oeste'], [15, 22, 'cesto-uvas'],
          [1, 24, 'barris-vinho', 'norte'], [4, 24, 'jarros-perfume'], [7, 24, 'castical'], [8, 24, 'vaso-grande'], [12, 24, 'lampada-bronze'], [15, 24, 'cesto-flores'],
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 16 }],
    sentar: [{ andar: 0, x: 19, y: 20 }],
    mover: { 'dentro-refeitorio': { andar: 0, x: 13, y: 2 } },
    olhar: [
      { andar: 0, x: 20, y: 18, texto: 'A mesa comprida do refeitório. Cada um tem o seu lugar, com o nome riscado na madeira. Os três nomes mais novos estão um do lado do outro.' },
      { andar: 0, x: 4, y: 4, texto: 'A padaria do Ludus. O Fabrício acorda antes do sol para o pão estar quente quando o Brutus bater o gongo.' },
      { andar: 1, x: 21, y: 3, texto: 'O livro de receitas do Fabrício. A primeira página diz: "MINGAU DO BRUTUS: aveia, mel, e não reclamar".' },
      { andar: 1, x: 7, y: 21, texto: 'A sala de jantar do Brutus, para quando vem visita. Quase nunca vem. A mesa está posta assim mesmo, todo dia.' },
      { andar: 1, x: 22, y: 12, texto: 'As ervas da cozinha secando. Hortelã para a barriga, alecrim para a memória. E um pote escrito "para quem perdeu a luta".', escondida: true },
    ],
  }),

  // A ENFERMARIA DA GALA: a sala de espera, a sala das ervas, a sala dos leitos, a sala dos curativos e o quarto
  // da Gala. Em cima: a sala dos remédios, a sala das massagens, a enfermaria de cima e a sala dos livros de cura.
  enfermaria: casaDoLudus({
    nomes: ['os leitos', 'os remédios'],
    parede: '#ece4d4',
    paredeEstilo: 'reboco',
    entrada: {
      nome: 'sala de espera da enfermaria',
      piso: LADRILHO_VERDE,
      moveis: [
        [11, 15, 'ervas-penduradas'], [12, 15, 'vaso-oliveira'], [13, 15, 'jarros-agua-flor'], [21, 15, 'ex-voto-cura'], [22, 15, 'cesto-ervas'], [23, 15, 'vaso-grande'],
        [11, 18, 'banco-espera', 'leste'], [23, 18, 'prateleira-unguentos', 'oeste'], [15, 19, 'bacia-curas'], [19, 19, 'mesa-registro'], [19, 20, 'cadeira', 'norte'],
        [11, 22, 'balde-agua'], [23, 22, 'jarros-perfume'], [11, 24, 'cesto-flores'], [13, 24, 'pilha-toalhas'], [21, 24, 'cesto-roupa'], [23, 24, 'vaso-girassol'],
        [15, 21, 'tapete'],
      ],
    },
    oeste: {
      nome: 'sala das ervas da Gala',
      piso: TERRA,
      moveis: [
        [1, 1, 'ervas-secas'], [2, 1, 'potes-ervas'], [4, 1, 'raizes-penduradas'], [6, 1, 'cesto-ervas'], [8, 1, 'cesto-flores'],
        [1, 4, 'sementes-saquinhos'], [1, 6, 'pilao-ervas'], [4, 5, 'mesa-chas'], [8, 5, 'alambique'], [8, 7, 'balde-agua'],
        [1, 9, 'cesto-flores'], [7, 9, 'varal-ervas', 'norte'],
      ],
    },
    meio: {
      nome: 'sala dos leitos',
      piso: LADRILHO_VERDE,
      moveis: [
        [10, 1, 'leito-cura'], [13, 1, 'leito-cura'], [15, 1, 'ervas-penduradas'], [17, 1, 'leito-cura'], [19, 1, 'leito-cura'], [21, 1, 'prateleira-unguentos'], [24, 1, 'balde-agua'],
        [10, 4, 'prateleira-frascos', 'leste'], [24, 4, 'estante', 'oeste'], [14, 4, 'mesa'], [14, 5, 'banco', 'norte'], [19, 4, 'mesa-chas'], [19, 5, 'cadeira', 'norte'],
        [10, 9, 'cesto-roupa'], [12, 9, 'pilha-toalhas'], [21, 9, 'bacia-curas'], [24, 9, 'vaso-girassol'],
        [15, 6, 'tapete'],
      ],
    },
    leste: {
      nome: 'sala dos curativos',
      piso: LADRILHO_VERDE,
      moveis: [
        [26, 1, 'frascos-remedio'], [27, 1, 'jarra-gotas'], [29, 1, 'unguentos-termas'], [31, 1, 'prateleira-unguentos'],
        [26, 4, 'prateleira-vidrinhos', 'leste'], [29, 5, 'mesa-oficina'], [29, 6, 'banco', 'norte'], [32, 5, 'bacia-curas'],
        [26, 9, 'toalhas-mornas'], [32, 9, 'balde-agua'],
      ],
    },
    quarto: quartoDeBaixo('quarto da Gala', TABUA_CLARA, ['vaso-girassol', 'ervas-penduradas', 'cesto-ervas', 'braseiro']),
    cima: [
      {
        nome: 'sala dos remédios',
        piso: TABUA_CLARA,
        moveis: [
          [17, 1, 'lista-na-parede'], [19, 1, 'prateleira-frascos'], [22, 1, 'frascos-remedio'], [23, 1, 'jarra-gotas'], [25, 1, 'potes-ervas'], [27, 1, 'alambique'], [28, 1, 'vaso-grande'],
          [21, 4, 'mesa-calculos'], [21, 5, 'cadeira', 'norte'], [17, 7, 'bau-pecas'], [24, 7, 'cesto-ervas'], [25, 7, 'pilao'], [28, 7, 'lamparina-copista'],
        ],
      },
      {
        nome: 'sala das massagens',
        piso: TABUA,
        moveis: [
          [17, 9, 'pedras-quentes'], [18, 9, 'toalhas-mornas'], [20, 9, 'ervas-penduradas'], [22, 9, 'jarros-oleo'], [23, 9, 'pilha-toalhas'], [26, 9, 'braseiro'], [28, 9, 'ganchos-toalha'],
          [17, 12, 'balde-agua', 'leste'], [21, 13, 'leito-cura'], [25, 13, 'jarros-perfume'], [24, 15, 'jarra-gotas'],
          [17, 17, 'cesto-roupa'], [19, 17, 'bacia-curas'], [21, 17, 'cesto-flores'], [24, 17, 'barril'], [28, 17, 'vaso-grande'],
        ],
      },
      {
        nome: 'enfermaria de cima',
        piso: LADRILHO_VERDE,
        parede: '#ece4d4',
        paredeEstilo: 'reboco',
        moveis: [
          [1, 1, 'leito-cura'], [3, 1, 'castical'], [5, 1, 'leito-cura'], [8, 1, 'janela-arco'], [10, 1, 'leito-cura'], [13, 1, 'leito-cura'], [15, 1, 'vaso-girassol'],
          [1, 5, 'bau-viajante', 'leste'], [1, 8, 'cadeira-balanco'], [15, 8, 'prateleira-unguentos', 'oeste'], [13, 4, 'balde-agua'],
          [6, 6, 'mesa'], [6, 7, 'cadeira', 'norte'], [10, 6, 'braseiro'], [11, 9, 'mesa-chas'], [11, 10, 'banco', 'norte'],
          [1, 12, 'cesto-roupa'], [4, 12, 'pilha-toalhas'], [12, 12, 'bacia-curas'], [15, 12, 'cesto-ervas'],
          [5, 5, 'tapete-grande'],
        ],
      },
      {
        nome: 'sala dos livros de cura',
        piso: TABUA,
        moveis: [
          [1, 14, 'estante-alta'], [4, 14, 'estante-copias'], [11, 14, 'pilha-rolos'], [13, 14, 'pilha-mapas'],
          [1, 17, 'estante', 'leste'], [1, 21, 'lamparina-pendurada', 'leste'], [13, 17, 'cobra-bastao'],
          [5, 19, 'mesa-leitura'], [5, 20, 'banco', 'norte'], [10, 19, 'mesa-copista'], [10, 20, 'cadeira', 'norte'], [15, 19, 'arquivo-gaveteiro', 'oeste'], [15, 22, 'cesto-penas'],
          [1, 24, 'caixote-livros'], [4, 24, 'rolos-pergaminho'], [7, 24, 'banco-desenhista'], [8, 24, 'potes-tinta'], [12, 24, 'lampiao-escrivao'], [15, 24, 'vaso-grande'],
        ],
      },
    ],
    // a cama do quarto da Gala e um leito da sala dos leitos (deitar para sarar)
    camas: [{ andar: 0, x: 1, y: 16 }, { andar: 0, x: 10, y: 2 }],
    sentar: [{ andar: 0, x: 19, y: 20 }],
    mover: { 'dentro-enfermaria': { andar: 0, x: 23, y: 20 } },
    olhar: [
      { andar: 0, x: 20, y: 18, texto: 'O livro da Gala: quem chegou, o que machucou, e o que ela fez. Do lado de cada nome, um desenho pequeno: um sol quando a pessoa sarou.' },
      { andar: 0, x: 15, y: 5, texto: 'Os leitos da enfermaria, de lençol limpo e esticado. A Gala diz que ninguém sara direito numa cama torta.' },
      { andar: 0, x: 4, y: 4, texto: 'As ervas da Gala, cada pote com o nome e o dia em que foi colhida. Um pote vazio diz: "coragem". Ela diz que esse não se colhe, se empresta.' },
      { andar: 1, x: 22, y: 12, texto: 'As pedras quentes da massagem. O Brutus vem aqui toda noite, escondido. A Gala não conta para ninguém. Bom, quase ninguém.' },
      { andar: 1, x: 7, y: 18, texto: 'Os livros de cura, copiados à mão pela Gala. Na primeira página: "Remédio bom é o que a pessoa entende".' },
    ],
  }),

  // A ARMARIA DO LUDUS (o Cipião): o balcão das armas, a sala das redes, a sala dos escudos, a sala das lanças e
  // o quarto do Cipião. Em cima: a sala de consertar, a sala dos arcos, a sala das armaduras e o arquivo das armas.
  armaria: casaDoLudus({
    nomes: ['as armas', 'as armaduras'],
    parede: '#a8a090',
    paredeEstilo: 'pedra',
    entrada: {
      nome: 'balcão das armas',
      piso: PEDRA,
      moveis: [
        [11, 15, 'ferramentas-parede'], [12, 15, 'suporte-armas'], [13, 15, 'lancas-posto'], [21, 15, 'escudo-na-parede'], [22, 15, 'manequim-armadura'], [23, 15, 'vaso-grande'],
        [11, 18, 'balcao', 'leste'], [23, 18, 'estante', 'oeste'], [15, 19, 'escudo-guarda'], [19, 19, 'mesa-registro'], [19, 20, 'banco', 'norte'],
        [11, 22, 'balde-agua'], [23, 22, 'amolador'], [11, 24, 'barril'], [13, 24, 'rolos-corda'], [21, 24, 'caixas-velhas'], [23, 24, 'escudo-guarda'],
        [15, 21, 'tapete'],
      ],
    },
    oeste: {
      nome: 'sala das redes',
      piso: TABUA_ESCURA,
      moveis: [
        [1, 1, 'redes-na-parede'], [2, 1, 'cesto-redes'], [4, 1, 'rolos-corda'], [6, 1, 'boias'], [8, 1, 'anzois-na-parede'],
        [1, 4, 'rolos-corda'], [1, 6, 'cesto-redes'], [4, 5, 'bastidor-rede'], [8, 5, 'barril'], [8, 7, 'balde-piche'],
        [1, 9, 'caixas-velhas'], [7, 9, 'tabuas-empilhadas', 'norte'],
      ],
    },
    meio: {
      nome: 'sala dos escudos',
      piso: PEDRA,
      moveis: [
        [10, 1, 'suporte-armas'], [13, 1, 'escudo-na-parede'], [15, 1, 'escudo-guarda'], [17, 1, 'estandarte'], [19, 1, 'escudo-na-parede'], [21, 1, 'estante'], [24, 1, 'escudo-guarda'],
        [10, 4, 'estante', 'leste'], [24, 4, 'suporte-escudo', 'oeste'], [14, 4, 'mesa-oficina'], [14, 5, 'banco', 'norte'], [19, 4, 'bancada-serra'], [19, 5, 'banco', 'norte'],
        [10, 9, 'manequim-armadura'], [12, 9, 'manequim-armadura'], [21, 9, 'barril'], [24, 9, 'pilha-sucata'],
        [15, 6, 'tapete'],
      ],
    },
    leste: {
      nome: 'sala das lanças',
      piso: PEDRA,
      moveis: [
        [26, 1, 'lancas-posto'], [27, 1, 'suporte-armas'], [29, 1, 'lancas-posto'], [31, 1, 'estante'],
        [26, 4, 'tabuas-empilhadas', 'leste'], [29, 5, 'mesa-flechas'], [29, 6, 'banco', 'norte'], [32, 5, 'amolador'],
        [26, 9, 'barril'], [32, 9, 'pedra-afiar-mo'],
      ],
    },
    quarto: quartoDeBaixo('quarto do Cipião', TABUA, ['escudo-guarda', 'escudo-na-parede', 'cesto-roupa', 'braseiro']),
    cima: [
      {
        nome: 'sala de consertar',
        piso: TABUA,
        moveis: [
          [17, 1, 'ferramentas-parede'], [19, 1, 'estante'], [22, 1, 'pilha-sucata'], [23, 1, 'bigorna'], [25, 1, 'escudo-guarda'], [27, 1, 'suporte-armas'], [28, 1, 'vaso-grande'],
          [21, 4, 'mesa-oficina'], [21, 5, 'cadeira', 'norte'], [17, 7, 'bau-pecas'], [24, 7, 'caixas-velhas'], [25, 7, 'cola-couro'], [28, 7, 'balde-tempera'],
        ],
      },
      {
        nome: 'sala dos arcos',
        piso: PEDRA,
        moveis: [
          [17, 9, 'arcos-na-parede'], [18, 9, 'aljavas-na-parede'], [20, 9, 'penas-flecha'], [22, 9, 'torno-pe'], [23, 9, 'cadinho'], [26, 9, 'balde-agua'], [28, 9, 'escudo-na-parede'],
          [17, 12, 'suporte-armas', 'leste'], [21, 13, 'mesa-flechas'], [21, 14, 'banco', 'norte'], [25, 13, 'alvo-tiro'],
          [17, 17, 'rolos-corda'], [19, 17, 'balde-agua'], [21, 17, 'pilha-sucata'], [24, 17, 'barril'], [28, 17, 'vaso-grande'],
        ],
      },
      {
        nome: 'sala das armaduras',
        piso: PEDRA,
        moveis: [
          [1, 1, 'manequim-armadura'], [2, 1, 'escudo-guarda'], [3, 1, 'manequim-armadura'], [5, 1, 'estante'], [8, 1, 'janela-arco'], [10, 1, 'estante'], [13, 1, 'escudo-na-parede'], [15, 1, 'manequim-armadura'],
          [1, 5, 'bau-viajante', 'leste'], [1, 8, 'escudo-guarda'], [15, 8, 'estante-alta', 'oeste'], [13, 4, 'manequim-armadura'],
          [6, 6, 'mesa'], [6, 7, 'cadeira', 'norte'], [10, 6, 'braseiro'], [13, 6, 'pesos-pedra'], [11, 9, 'mesa-oficina'], [11, 10, 'banco', 'norte'],
          [1, 12, 'caixas-velhas'], [4, 12, 'graxa-rodas'], [12, 12, 'balde-agua'], [15, 12, 'barril'],
          [5, 5, 'tapete-grande'],
        ],
      },
      {
        nome: 'arquivo das armas',
        piso: TABUA_CLARA,
        moveis: [
          [1, 14, 'quadro-engrenagens'], [4, 14, 'estante-copias'], [11, 14, 'estandarte'], [13, 14, 'pilha-mapas'],
          [1, 17, 'estante', 'leste'], [1, 21, 'lamparina-pendurada', 'leste'], [13, 17, 'boneco-corda'],
          [5, 19, 'mesa-registro'], [5, 20, 'banco', 'norte'], [10, 19, 'mesa-calculos'], [10, 20, 'cadeira', 'norte'], [15, 19, 'arquivo-gaveteiro', 'oeste'], [15, 22, 'cesto-penas'],
          [1, 24, 'caixote-livros'], [4, 24, 'rolos-pergaminho'], [7, 24, 'banco-desenhista'], [8, 24, 'potes-tinta'], [12, 24, 'lampiao-escrivao'], [15, 24, 'vaso-grande'],
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 16 }],
    sentar: [{ andar: 0, x: 19, y: 20 }],
    mover: { 'dentro-armaria': { andar: 0, x: 12, y: 16 } },
    olhar: [
      { andar: 0, x: 20, y: 18, texto: 'O livro do Cipião: quem pegou qual arma, e quando devolveu. Ninguém nunca devolveu atrasado. Ninguém tem coragem.' },
      { andar: 0, x: 4, y: 4, texto: 'A sala das redes. Tem uma rede pela metade no bastidor, com um nó que ninguém mais sabe dar. Só o Octavius.' },
      { andar: 0, x: 16, y: 5, texto: 'Os escudos do Ludus, cada um com uma marca diferente pintada por quem usa. O do Cassius ainda está liso. Ele está pensando.' },
      { andar: 1, x: 22, y: 12, texto: 'As flechas do Ludus, todas sem ponta. O Brutus diz que flecha é para acertar alvo, não gente.' },
      { andar: 1, x: 7, y: 18, texto: 'O arquivo das armas: o desenho de cada uma, com quem fez e quem usou. Uma página está em branco, com o título: "a arma que não machuca".' },
    ],
  }),
  // A CASA DO CASSIUS (o que lê e defende): a sala, a sala do escudo, a sala de leitura (os livros salvos da
  // Biblioteca), o depósito e o quarto de hóspede. Em cima: a sala de escrever, a sala de treino, o QUARTO DO
  // CASSIUS (a cama, a bacia, as estantes e o baú dele, os de antes) e a biblioteca dele.
  'quarto-cassius': casaDoLudus({
    nomes: ['a sala', 'o quarto'],
    parede: '#e0cca8',
    paredeEstilo: 'reboco',
    entrada: com('sala do Cassius', TABUA, NA_ENTRADA, ['afresco', 'vaso-grande', 'castical', 'escudo-na-parede', 'busto-poeta', 'vaso-oliveira', 'sofa', 'estante', 'braseiro', 'mesa', 'cadeira', 'cesto-flores', 'lampada-bronze', 'vaso-grande', 'pilha-almofadas', 'cesto-roupa', 'vaso-girassol'], [T_ENTRADA]),
    oeste: com('sala do escudo do Cassius', PEDRA, NO_OESTE, ['suporte-escudo', 'escudo-na-parede', 'escudo-guarda', 'manequim-armadura', 'estandarte', 'pesos-pedra', 'balde-agua', 'boneco-corda', 'barril', 'graxa-rodas', 'caixas-velhas', 'tabuas-empilhadas']),
    meio: com('sala de leitura do Cassius', TABUA_CLARA, NO_MEIO, ['estante', 'busto-poeta', 'castical', 'janela-arco', 'pilha-rolos', 'estante-alta', 'vaso-grande', 'estante', 'estante-copias', 'mesa-leitura', 'banco', 'escrivaninha', 'cadeira', 'caixote-livros', 'livros-chao', 'lampiao-escrivao', 'vaso-girassol'], [T_MEIO]),
    leste: com('depósito do Cassius', TERRA, NO_LESTE, ['caixas-velhas', 'caixas-velhas', 'bau-pecas', 'estante', 'tabuas-empilhadas', 'mesa-oficina', 'banco', 'barril', 'rolos-corda', 'balde-agua']),
    quarto: quartoDeBaixo('quarto de hóspede do Cassius', TABUA, ['vaso-girassol', 'afresco', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala de escrever do Cassius', TABUA, EM_CIMA_1, ['lista-na-parede', 'estante-cadernos', 'tinteiro-azul', 'penas-escrever', 'pilha-rolos', 'castical', 'vaso-grande', 'mesa-copista', 'cadeira', 'bau-pecas', 'caixote-livros', 'rolos-pergaminho', 'lamparina-copista']),
      com('sala de treino do Cassius', PEDRA, EM_CIMA_2, ['suporte-armas', 'escudo-guarda', 'ferramentas-parede', 'manequim-armadura', 'boneco-corda', 'balde-agua', 'escudo-na-parede', 'pesos-pedra', 'mesa', 'banco', 'pesos-pedra', 'barril', 'pilha-toalhas', 'cesto-roupa', 'balde-agua', 'vaso-grande']),
      com('quarto do Cassius', TABUA_ESCURA, EM_CIMA_3, ['cama-cassius', 'bacia-cassius', 'comoda', 'janela-arco', 'estante-cassius', 'suporte-escudo', 'vaso-girassol', 'bau-cassius', 'cadeira-balanco', 'estante-cassius', 'castical', 'mesa', 'cadeira', 'braseiro', 'escrivaninha', 'cadeira', 'cesto-roupa', 'pilha-toalhas', 'balde-agua', 'caixote-livros', 'pilha-rolos', 'livros-chao'], [T_QUARTO], { parede: '#e0cca8', paredeEstilo: 'reboco' }),
      com('biblioteca do Cassius', TABUA_CLARA, EM_CIMA_4, ['estante-alta', 'estante-copias', 'busto-poeta', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'globo-celeste', 'mesa-leitura', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'livros-chao', 'potes-tinta', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMAS_DOS_DOIS,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-quarto-cassius': { andar: 1, x: 8, y: 3 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'O primeiro escudo do Cassius, ainda sem nenhum risco. Ele treina com o velho, de madeira, para não estragar o novo.' },
      { andar: 0, x: 16, y: 3, texto: 'Os livros que o Cassius trouxe da Biblioteca, salvos do fogo. Cada um tem um papelzinho: de onde veio e quem salvou.' },
      { andar: 1, x: 22, y: 3, texto: 'O caderno do Cassius. De um lado, o que ele aprendeu no Ludus. Do outro, o que ainda não entendeu. A segunda lista é maior. Ele diz que isso é bom.' },
      { andar: 1, x: 20, y: 12, texto: 'Um boneco de palha com um escudo pintado na barriga. O Cassius treina defender, não bater.' },
      { andar: 1, x: 7, y: 17, texto: 'Uma prateleira vazia, com uma plaquinha: "OS LIVROS QUE EU AINDA VOU ESCREVER".' },
      { andar: 1, x: 3, y: 10, texto: 'Atrás dos rolos, uma página queimada da Biblioteca, guardada dentro de um livro. Só dá para ler uma palavra: "pergunte".', escondida: true },
    ],
  }),

  // A CASA DO OCTAVIUS (o pescador): a sala, a oficina das redes, a sala dos mapas do mar, o depósito dos remos e
  // o quarto de hóspede. Em cima: a sala das conchas, a sala dos nós, o QUARTO DO OCTAVIUS (a cama, a mesa de
  // mapas, as redes, os remos e o baú dele, os de antes) e a sala das histórias do mar.
  'quarto-octavius': casaDoLudus({
    nomes: ['a sala', 'o quarto'],
    parede: '#d8d0c0',
    paredeEstilo: 'madeira',
    entrada: com('sala do Octavius', PISO_OCTAVIUS, NA_ENTRADA, ['remos-na-parede', 'vaso-grande', 'cesto-peixe', 'redes-na-parede', 'ancora-votiva', 'boias', 'sofa', 'estante', 'braseiro', 'mesa', 'cadeira', 'cesto-redes', 'lampiao-pescador', 'barril', 'rolos-corda', 'cesto-roupa', 'vaso-oliveira'], [[15, 21, 'tapete-azul']]),
    oeste: com('oficina das redes do Octavius', TERRA, NO_OESTE, ['cesto-redes', 'redes-na-parede', 'rolos-corda', 'boias', 'anzois-na-parede', 'rolos-corda', 'cesto-peixe', 'bastidor-rede', 'barril', 'balde-piche', 'caixa-iscas', 'tabuas-empilhadas']),
    meio: com('sala dos mapas do mar', TABUA, NO_MEIO, ['estante', 'mapa-mar', 'castical', 'janela-arco', 'ancora-votiva', 'estante-alta', 'vaso-grande', 'estante', 'arquivo-gaveteiro', 'mesa-barqueiro', 'banco', 'mesa-peixe', 'cadeira', 'pilha-mapas', 'boias', 'lampiao-pescador', 'vaso-girassol'], [[15, 6, 'tapete-azul']]),
    leste: com('depósito dos remos', TERRA, NO_LESTE, ['remos-na-parede', 'rolos-corda', 'bau-pecas', 'estante', 'tabuas-empilhadas', 'mesa-oficina', 'banco', 'barril', 'boias', 'balde-agua']),
    quarto: quartoDeBaixo('quarto de hóspede do Octavius', TABUA, ['vaso-girassol', 'redes-na-parede', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala das conchas', LADRILHO_AZUL, EM_CIMA_1, ['mapa-mar', 'estante', 'caixa-iscas', 'cesto-peixe', 'ancora-votiva', 'castical', 'vaso-grande', 'mesa', 'cadeira', 'bau-pecas', 'caixas-velhas', 'boias', 'lampiao-pescador']),
      com('sala dos nós', TABUA, EM_CIMA_2, ['redes-na-parede', 'rolos-corda', 'anzois-na-parede', 'cesto-redes', 'rolos-corda', 'balde-agua', 'remos-na-parede', 'bastidor-rede', 'mesa', 'banco', 'boias', 'cesto-redes', 'barril', 'caixa-iscas', 'balde-piche', 'vaso-grande']),
      com('quarto do Octavius', PISO_OCTAVIUS, EM_CIMA_3, ['cama-octavius', 'remos-octavius', 'comoda', 'janela-arco', 'mesa-mapas-octavius', 'rede-octavius', 'rede-octavius', 'bau-octavius', 'cesto-redes', 'estante', 'boias', 'mesa', 'cadeira', 'braseiro', 'mesa-peixe', 'banco', 'cesto-roupa', 'pilha-toalhas', 'balde-agua', 'ancora-votiva', 'cesto-peixe', 'rolos-corda'], [T_QUARTO], { parede: '#d8d0c0', paredeEstilo: 'madeira' }),
      com('sala das histórias do mar', TABUA_CLARA, EM_CIMA_4, ['estante-alta', 'estante-copias', 'ancora-votiva', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'globo-celeste', 'mesa-leitura', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'boias', 'potes-tinta', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMAS_DOS_DOIS,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-quarto-octavius': { andar: 1, x: 8, y: 3 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'A rede que o Octavius está fazendo para o Ludus inteiro. Cada um vai ganhar um nó com o seu nome.' },
      { andar: 0, x: 16, y: 3, texto: 'Os mapas do mar do Octavius, desenhados de memória. Em todos, num canto, uma casinha na praia: a casa onde ele nasceu.' },
      { andar: 1, x: 22, y: 3, texto: 'Conchas de todas as cores, cada uma numa caixinha. Ele diz que cada concha é uma onda que ficou com saudade da praia.' },
      { andar: 1, x: 20, y: 12, texto: 'O Octavius ensina nó para quem quiser aprender. O mais difícil se chama "o nó do Brutus": ninguém desata, nem o Brutus.' },
      { andar: 1, x: 7, y: 17, texto: 'Histórias do mar, contadas pelo pai do Octavius e escritas por ele com letra torta. A última termina no meio: "e então o barco..."' },
    ],
  }),

  // A CASA DO HELIOS (o que olha o céu): a sala, a oficina das lentes, a sala das estrelas, o depósito e o quarto
  // de hóspede. Em cima: a sala do relógio de sol, a sala de pintar o céu, o QUARTO DO HELIOS (a cama, a luneta,
  // o céu pintado e o baú dele, os de antes) e a sala dos cadernos do céu.
  'quarto-helios': casaDoLudus({
    nomes: ['a sala', 'o quarto'],
    parede: '#ece0c0',
    paredeEstilo: 'reboco',
    entrada: com('sala do Helios', PISO_HELIOS, NA_ENTRADA, ['disco-sol', 'vaso-girassol', 'castical', 'carta-constelacao', 'vaso-grande', 'vaso-girassol', 'sofa', 'estante-astro', 'braseiro', 'mesa', 'cadeira', 'cesto-flores', 'lampada-azul', 'vaso-grande', 'pilha-almofadas', 'cesto-roupa', 'globo-celeste'], [T_ENTRADA]),
    oeste: com('oficina das lentes do Helios', TABUA, NO_OESTE, ['lentes-prateleira', 'telescopio-pequeno', 'bancada-lentes', 'cristais-brutos', 'caixa-parafusos', 'compassos', 'vaso-girassol', 'lupa-pe', 'barril', 'balde-agua', 'caixas-velhas', 'tabuas-empilhadas']),
    meio: com('sala das estrelas do Helios', XADREZ_CEU, NO_MEIO, ['estante-astro', 'carta-constelacao', 'castical', 'janela-arco', 'carta-constelacao', 'estante', 'globo-celeste', 'estante-astro', 'estante', 'mesa-astronomo', 'banco', 'mesa-desenho-ceu', 'cadeira', 'ampulheta-grande', 'telescopio-pequeno', 'lampada-azul', 'vaso-girassol'], [T_MEIO]),
    leste: com('depósito do Helios', TERRA, NO_LESTE, ['caixas-velhas', 'caixas-velhas', 'bau-pecas', 'estante', 'tabuas-empilhadas', 'mesa-oficina', 'banco', 'barril', 'vasos-mudas', 'regador-mudas']),
    quarto: quartoDeBaixo('quarto de hóspede do Helios', TABUA, ['vaso-girassol', 'carta-constelacao', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala do relógio de sol', LADRILHO, EM_CIMA_1, ['astrolabio-parede', 'estante', 'relogio-de-sol', 'ampulheta-grande', 'clepsidra-grande', 'castical', 'vaso-girassol', 'mesa-calculos', 'cadeira', 'bau-pecas', 'compassos', 'pilha-rolos', 'lampada-azul']),
      com('sala de pintar o céu', TABUA_CLARA, EM_CIMA_2, ['carta-constelacao', 'mapa-estrelas', 'frascos-cores', 'potes-tinta', 'potes-tinta-preta', 'cavalete-pintor', 'carta-constelacao', 'vaso-grande', 'mesa-pintura', 'banco', 'escada-pintor', 'cesto-penas', 'balde-agua', 'esbocos-chao', 'pilha-rolos', 'vaso-girassol']),
      com('quarto do Helios', PISO_HELIOS, EM_CIMA_3, ['cama-helios', 'luneta-helios', 'comoda', 'janela-arco', 'estante-astro', 'ceu-helios', 'ceu-helios', 'bau-helios', 'vaso-girassol', 'estante', 'globo-celeste', 'mesa', 'cadeira', 'braseiro', 'mesa-astronomo', 'banco', 'cesto-roupa', 'pilha-toalhas', 'balde-agua', 'castical', 'ampulheta-grande', 'lampada-azul'], [T_QUARTO], { parede: '#ece0c0', paredeEstilo: 'reboco' }),
      com('sala dos cadernos do céu', TABUA, EM_CIMA_4, ['estante-alta', 'estante-cadernos', 'globo-celeste', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'telescopio-pequeno', 'mesa-desenho-ceu', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'livros-chao', 'potes-tinta', 'lampiao-escrivao', 'vaso-girassol']),
    ],
    camas: CAMAS_DOS_DOIS,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-quarto-helios': { andar: 1, x: 8, y: 3 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'As lentes do Helios, polidas à mão. A melhor ele deu para o Ludus, para quem quiser olhar a lua.' },
      { andar: 0, x: 16, y: 3, texto: 'Um mapa do céu com as estrelas que o Helios achou sozinho. Uma delas tem um nome do lado: "a do Cassius e do Octavius". Ela pisca mais forte.' },
      { andar: 1, x: 22, y: 3, texto: 'O relógio de sol do Helios. Ele diz que sabe a hora sem olhar, pelo calor na nuca. Os outros dois não acreditam.' },
      { andar: 1, x: 20, y: 12, texto: 'O céu pintado no teto, uma estrela de cada vez. O Helios pinta uma por noite, as que conseguiu ver.' },
      { andar: 1, x: 7, y: 17, texto: 'Os cadernos do céu: uma página por noite. Nas noites de nuvem ele escreve só: "hoje o céu estava pensando".' },
    ],
  }),

  // A CASA DO BRUTUS: a sala (o escudo e a armadura dele), a sala de treino (os pesos e o braço de bronze), a
  // SALA DO PÓLUX (a estátua do amigo, com a flor nova todo dia), o depósito e o quarto de hóspede. Em cima: as
  // anotações sobre cada aluno, a sala dos mapas de batalha, o quarto do Brutus e a sala das lembranças.
  'sala-brutus': casaDoLudus({
    nomes: ['a sala do Pólux', 'o quarto'],
    parede: '#c8a880',
    paredeEstilo: 'reboco',
    entrada: com('sala do Brutus', MOSAICO, NA_ENTRADA, ['escudo-brutus', 'vaso-grande', 'castical', 'estandarte', 'armadura-brutus', 'vaso-oliveira', 'sofa', 'estante', 'braseiro', 'mesa', 'cadeira', 'pesos-pedra', 'lampada-bronze', 'vaso-grande', 'pilha-almofadas', 'barril', 'vaso-girassol'], [T_ENTRADA]),
    oeste: com('sala de treino do Brutus', PEDRA, NO_OESTE, ['pesos-pedra', 'braco-bronze', 'suporte-armas', 'manequim-armadura', 'estandarte', 'pesos-pedra', 'balde-agua', 'boneco-corda', 'barril', 'pilha-toalhas', 'caixas-velhas', 'tabuas-empilhadas']),
    meio: com('sala do Pólux', MARMORE, NO_MEIO, ['estante-tabuinhas', 'coroas-flores', 'velas-chao', 'estatua-polux', 'lamparina-votiva', 'estante-alta', 'vaso-grande', 'banco-marmore', 'banco-marmore', 'mesa', 'banco', 'mesa-coroas', 'cadeira', 'cesto-flores', 'vaso-girassol', 'balde-rosas', 'vaso-grande'], [T_MEIO]),
    leste: com('depósito do Brutus', TERRA, NO_LESTE, ['caixas-velhas', 'caixas-velhas', 'bau-pecas', 'estante', 'tabuas-empilhadas', 'mesa-oficina', 'banco', 'barril', 'rolos-corda', 'balde-agua']),
    quarto: quartoDeBaixo('quarto de hóspede do Brutus', TABUA, ['vaso-girassol', 'escudo-na-parede', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala das anotações do Brutus', TABUA, EM_CIMA_1, ['lista-na-parede', 'estante-tabuinhas', 'anotacoes-brutus', 'pilha-rolos', 'penas-escrever', 'castical', 'vaso-grande', 'mesa-escrivao', 'cadeira', 'bau-pecas', 'caixote-livros', 'rolos-pergaminho', 'lamparina-copista']),
      com('sala dos mapas de batalha', TABUA, EM_CIMA_2, ['estandarte', 'pilha-mapas', 'mapa-galerias', 'escudo-guarda', 'manequim-armadura', 'balde-agua', 'escudo-na-parede', 'estante', 'mesa-mapa', null, 'globo-celeste', 'barril', 'caixas-velhas', 'cesto-roupa', 'pilha-rolos', 'vaso-grande']),
      com('quarto do Brutus', TABUA_ESCURA, EM_CIMA_3, ['cama-grande', 'castical', 'comoda', 'janela-arco', 'estante', 'escudo-na-parede', 'vaso-girassol', 'bau-brutus', 'cadeira-balanco', 'estante-tabuinhas', 'gato-taberna', 'mesa', 'cadeira', 'braseiro', 'mesa-oficina', 'banco', 'cesto-roupa', 'pilha-toalhas', 'balde-agua', 'bacia-barbeiro', 'pesos-pedra', 'coroas-flores'], [T_QUARTO], { parede: '#e0cca8', paredeEstilo: 'reboco' }),
      com('sala das lembranças do Brutus', MOSAICO, EM_CIMA_4, ['estante-alta', 'estante-tabuinhas', 'coroa-palmas', 'coroa-ferro', 'estante', 'lamparina-pendurada', 'elmos-votivos', 'mesa-leitura', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'livros-chao', 'escudo-guarda', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMAS_DOS_DOIS,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-sala-brutus': { andar: 0, x: 17, y: 2 } },
    olhar: [
      { andar: 0, x: 18, y: 7, texto: 'Na frente da estátua do Pólux, dois bancos e uma mesinha de flores. O Brutus vem aqui toda manhã, antes do gongo, e não diz nada. Só fica.' },
      { andar: 0, x: 4, y: 4, texto: 'Os pesos de pedra do Brutus. Um deles tem duas marcas de mão, uma grande e uma menor. A menor era do Pólux.' },
      { andar: 1, x: 22, y: 3, texto: 'As anotações do Brutus sobre cada aluno. Na página do Cassius: "pensa demais". Embaixo, riscado: "pensa bem".' },
      { andar: 1, x: 20, y: 11, texto: 'O mapa das batalhas antigas do Brutus, com pedrinhas no lugar dos soldados. Ele não ganhou nenhuma. Diz que foi lá que aprendeu.' },
      { andar: 1, x: 7, y: 17, texto: 'As coroas que o Brutus ganhou na arena, todas penduradas de cabeça para baixo. Ele diz que não tem orgulho delas.' },
    ],
  }),

  // O SALÃO ESCURO (o treino de olhos fechados): a antessala, a sala das vendas, O SALÃO (as tochas apagadas e as
  // sombras de guarda), a sala dos sons e a sala de descanso. Em cima: as velas apagadas, a sala do eco, a sala de
  // meditação e a sala das sombras pintadas.
  'salao-escuro': casaDoLudus({
    nomes: ['o salão', 'o silêncio'],
    parede: '#5a5460',
    paredeEstilo: 'pedra',
    entrada: com('antessala do salão escuro', PEDRA, NA_ENTRADA, ['tocha-salao', 'vaso-grande', 'castical', 'estandarte', 'tocha-salao', 'vaso-grande', 'banco-espera', 'estante', 'braseiro', 'mesa', 'banco', 'balde-agua', 'lampada-bronze', 'cesto-roupa', 'pilha-toalhas', 'barril', 'caixas-velhas'], [T_ENTRADA]),
    oeste: com('sala das vendas', PEDRA_ESCURA, NO_OESTE, ['venda-olhos', 'ganchos-toalha', 'cesto-roupa', 'venda-olhos', 'estandarte', 'caixas-velhas', 'balde-agua', 'boneco-corda', 'barril', 'castical', 'cesto-penas', 'tabuas-empilhadas']),
    meio: com('o salão escuro', PEDRA_ESCURA, NO_MEIO, ['estante', 'guarda-sombra', 'tocha-salao', 'venda-olhos', 'guarda-sombra', 'estante-alta', 'tocha-salao', 'banco-comprido', 'banco-comprido', 'mesa', 'banco', 'mesa-oficina', 'cadeira', 'velas-chao', 'castical', 'boneco-corda', 'balde-agua'], [T_MEIO]),
    leste: com('sala dos sons', TABUA_ESCURA, NO_LESTE, ['tambores-musica', 'cimbalos', 'sinos-bronze', 'estante', 'banco-comprido', 'mesa', 'banco', 'caixa-musica', 'barril', 'balde-agua']),
    quarto: quartoDeBaixo('sala de descanso do salão', TABUA, ['vaso-grande', 'castical', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala das velas apagadas', TABUA_ESCURA, EM_CIMA_1, ['prateleira-velas', 'estante', 'velas-chao', 'castical', 'cabide-velas', 'lamparina-votiva', 'vaso-grande', 'mesa', 'cadeira', 'bau-pecas', 'caixas-velhas', 'velas-chao', 'lamparina-copista']),
      com('sala do eco', PEDRA, EM_CIMA_2, ['tocha-salao', 'sinos-bronze', 'afresco', 'tambores-musica', 'cimbalos', 'balde-agua', 'escudo-na-parede', 'banco-comprido', 'mesa', 'banco', 'guarda-sombra', 'barril', 'pilha-toalhas', 'cesto-roupa', 'caixas-velhas', 'vaso-grande']),
      com('sala de meditação', TABUA_CLARA, EM_CIMA_3, ['pilha-almofadas', 'castical', 'comoda', 'janela-arco', 'estante', 'incensario', 'vaso-girassol', 'bau-viajante', 'cadeira-balanco', 'estante-tabuinhas', 'incensario', 'mesa', 'banco', 'braseiro', 'mesa-chas', 'banco', 'pilha-almofadas', 'pilha-toalhas', 'balde-agua', 'velas-chao', 'castical', 'cesto-flores'], [T_QUARTO]),
      com('sala das sombras pintadas', TABUA, EM_CIMA_4, ['estante-alta', 'estante-copias', 'mascaras-na-parede', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'cavalete-pintor', 'mesa-pintura', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'potes-tinta', 'caixote-livros', 'rolos-pergaminho', 'livros-chao', 'potes-tinta-preta', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMA_DE_BAIXO,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-salao-escuro': { andar: 0, x: 17, y: 4 }, 'porta-salao-escuro': { andar: 0, x: 17, y: 22 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'Vendas de pano preto, cada uma com um nome bordado. A do Helios está novinha. Ele ainda não conseguiu usar até o fim.' },
      { andar: 0, x: 29, y: 3, texto: 'Tambores, sinos e pratos. O Brutus toca um de cada vez, no escuro, e quem treina tem que dizer de onde veio o som.' },
      { andar: 1, x: 22, y: 3, texto: 'Velas apagadas, todas pela metade. Aqui se aprende a acender a luz só quando precisa.' },
      { andar: 1, x: 20, y: 12, texto: 'Nesta sala, a voz volta três vezes. O Octavius já tentou conversar com o eco. Diz que ele é bom de ouvir.' },
      { andar: 1, x: 7, y: 17, texto: 'Sombras pintadas na parede, de gente lutando. Olhando de perto, ninguém está batendo: todo mundo está se defendendo.' },
    ],
  }),

  // O OBSERVATÓRIO (o Eclipse, Ato 1): o átrio, a oficina das lentes, a SALA DO TELESCÓPIO DOURADO (o
  // planetário, as cartas de constelação e o telescópio, como na cena), a sala dos relógios do céu e o quarto do
  // astrônomo de plantão. Em cima: os mapas do céu, as lunetas, a biblioteca das estrelas e as contas do céu.
  observatorio: casaDoLudus({
    nomes: ['o telescópio', 'os mapas do céu'],
    parede: '#e8e2d4',
    paredeEstilo: 'pedra',
    entrada: com('átrio do observatório', PEDRA_NOITE, NA_ENTRADA, ['carta-constelacao', 'vaso-grande', 'castical', 'carta-constelacao', 'globo-celeste', 'vaso-grande', 'banco-espera', 'estante-astro', 'relogio-agua', 'mesa', 'cadeira', 'lampada-azul', 'ampulheta-grande', 'vaso-girassol', 'pilha-rolos', 'cesto-penas', 'castical'], [T_ENTRADA]),
    oeste: com('oficina das lentes do observatório', TABUA, NO_OESTE, ['lentes-prateleira', 'lupa-pe', 'bancada-lentes', 'cristais-brutos', 'caixa-parafusos', 'compassos', 'telescopio-pequeno', 'lupa-pe', 'barril', 'balde-agua', 'caixas-velhas', 'tabuas-empilhadas']),
    meio: com('sala do telescópio dourado', PEDRA_NOITE, NO_MEIO, ['estante-astro', 'carta-constelacao', 'astrolabio-parede', 'telescopio-dourado', 'carta-constelacao', 'estante-astro', 'janela-arco', 'estante', 'estante-cadernos', 'mesa-astronomo', 'banco', 'mesa-desenho-ceu', 'cadeira', 'globo-celeste', 'castical', 'ampulheta-grande', 'lampada-azul'], [[17, 6, 'planetario']]),
    leste: com('sala dos relógios do céu', LADRILHO, NO_LESTE, ['clepsidra-grande', 'ampulheta-grande', 'relogio-de-sol', 'estante', 'estante-cadernos', 'mesa-calculos', 'cadeira', 'compassos', 'castical', 'balde-agua']),
    quarto: quartoDeBaixo('quarto do astrônomo de plantão', TABUA, ['vaso-girassol', 'mapa-estrelas', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala dos mapas do céu do observatório', XADREZ_CEU, EM_CIMA_1, ['mapa-estrelas', 'estante', 'carta-constelacao', 'carta-constelacao', 'pilha-mapas', 'castical', 'vaso-grande', 'mesa-desenho-ceu', 'cadeira', 'bau-pecas', 'pilha-rolos', 'compassos', 'lampada-azul']),
      com('sala das lunetas', PEDRA, EM_CIMA_2, ['telescopio-pequeno', 'telescopio-pequeno', 'janela-arco', 'lentes-prateleira', 'lupa-pe', 'balde-agua', 'carta-constelacao', 'estante', 'mesa-astronomo', 'banco', 'globo-celeste', 'caixas-velhas', 'cesto-penas', 'barril', 'pilha-rolos', 'vaso-grande']),
      com('biblioteca das estrelas', TABUA_ESCURA, EM_CIMA_3, ['estante-astro', 'castical', 'estante', 'janela-arco', 'estante-cadernos', 'carta-constelacao', 'vaso-girassol', 'bau-viajante', 'cadeira-balanco', 'estante-alta', 'globo-celeste', 'mesa-leitura', 'cadeira', 'braseiro', 'mesa-copista', 'banco', 'caixote-livros', 'pilha-rolos', 'livros-chao', 'cesto-penas', 'lamparina-copista', 'ampulheta-grande'], [T_QUARTO]),
      com('sala das contas do céu', TABUA_CLARA, EM_CIMA_4, ['quadro-engrenagens', 'estante-copias', 'abaco', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'globo-celeste', 'mesa-calculos', 'banco', 'mesa-astronomo', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'livros-chao', 'potes-tinta', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMA_DE_BAIXO,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-observatorio': { andar: 0, x: 17, y: 2 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'A oficina das lentes do Observatório. A maior lente está embrulhada num pano, com um bilhete: "para quando a Lei deixar olhar de perto de novo".' },
      { andar: 0, x: 29, y: 3, texto: 'Relógios de água, de areia e de sol, todos marcando a mesma hora. Menos um, parado na hora do Eclipse.' },
      { andar: 1, x: 22, y: 3, texto: 'O mapa do céu do Observatório. Tem um buraco redondo no meio, onde o Sol deveria estar no dia do Eclipse.' },
      { andar: 1, x: 20, y: 12, texto: 'As lunetas do Observatório, todas tampadas com o selo da Lei. Uma está com o selo rasgado, e apontada para o Ludus.' },
      { andar: 1, x: 7, y: 5, texto: 'Os livros das estrelas, com as páginas do Eclipse arrancadas. Na lombada, alguém escreveu à mão: "ainda lembramos".' },
    ],
  }),

  // O TABULÁRIO DA LEI: a sala de registro, o arquivo das máquinas proibidas, a SALA DAS LEIS DE BRONZE (com a
  // gaveta lacrada das máquinas de antes da Lei), a sala dos selos e o quarto do arquivista. Em cima: os copistas,
  // o arquivo das leis velhas, a sala dos processos e a sala dos apagados.
  tabulario: casaDoLudus({
    nomes: ['as leis de bronze', 'os arquivos'],
    parede: '#ece8e0',
    paredeEstilo: 'marmore',
    entrada: com('sala de registro do Tabulário', XADREZ, NA_ENTRADA, ['selo-lei-parede', 'vaso-grande', 'castical', 'selo-lei-parede', 'estatua-guardiao', 'vaso-grande', 'balcao', 'arquivo-gaveteiro', 'balanca-lei', 'mesa-registro', 'cadeira', 'lampada-bronze', 'pilha-rolos', 'tocheiro', 'cesto-penas', 'pilha-mapas', 'tocheiro'], [T_ENTRADA]),
    oeste: com('arquivo das máquinas', PEDRA, NO_OESTE, ['caixas-velhas', 'engrenagens-caixa', 'caixa-parafusos', 'caixas-velhas', 'engrenagens-parede', 'pilha-sucata', 'rodas-empilhadas', 'mesa-engrenagens', 'barril', 'graxa-rodas', 'pilha-rolos', 'tabuas-empilhadas']),
    meio: com('sala das leis de bronze', XADREZ, NO_MEIO, ['armario-leis', 'tabuas-bronze', 'castical', 'tabuas-bronze', 'tabuas-bronze', 'armario-leis', 'gaveta-lacrada', 'armario-leis', 'armario-leis', 'mesa-registro', 'banco', 'mesa-selos', 'cadeira', 'tabuas-bronze', 'balanca-lei', 'tocheiro', 'vaso-grande'], [T_MEIO]),
    leste: com('sala dos selos', TABUA_ESCURA, NO_LESTE, ['selo-lei-parede', 'tinteiro-azul', 'penas-escrever', 'estante', 'arquivo-gaveteiro', 'mesa-escrivao', 'cadeira', 'lampiao-escrivao', 'pilha-rolos', 'cesto-penas']),
    quarto: quartoDeBaixo('quarto do arquivista', TABUA, ['vaso-oliveira', 'selo-lei-parede', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala dos copistas da lei', TABUA, EM_CIMA_1, ['lista-na-parede', 'estante-copias', 'tinteiro-azul', 'penas-escrever', 'pilha-rolos', 'castical', 'vaso-grande', 'mesa-copista', 'cadeira', 'bau-pecas', 'caixote-livros', 'rolos-copiados', 'lamparina-copista']),
      com('arquivo das leis velhas', PEDRA, EM_CIMA_2, ['tabuas-bronze', 'pilha-rolos', 'selo-lei-parede', 'caixas-velhas', 'caixas-velhas', 'balde-agua', 'afresco', 'arquivo-gaveteiro', 'mesa-registro', 'banco', 'pilha-mapas', 'caixote-livros', 'livros-chao', 'pilha-rolos', 'barril', 'vaso-grande']),
      com('sala dos processos', TABUA_ESCURA, EM_CIMA_3, ['arquivo-processos', 'castical', 'estante', 'janela-arco', 'arquivo-processos', 'selo-lei-parede', 'vaso-grande', 'bau-viajante', 'cadeira-balanco', 'estante-alta', 'balanca-lei', 'mesa-registro', 'cadeira', 'braseiro', 'mesa-escrivao', 'banco', 'caixote-livros', 'pilha-rolos', 'pilha-mapas', 'cesto-penas', 'lampiao-escrivao', 'livros-chao'], [T_QUARTO]),
      com('sala dos apagados', TABUA_CLARA, EM_CIMA_4, ['estante-alta', 'estante-copias', 'lista-na-parede', 'pilha-mapas', 'estante', 'lamparina-pendurada', 'velas-chao', 'mesa-leitura', 'banco', 'mesa-copista', 'cadeira', 'arquivo-gaveteiro', 'cesto-penas', 'caixote-livros', 'rolos-pergaminho', 'livros-queimados', 'potes-tinta', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMA_DE_BAIXO,
    sentar: SENTAR_NA_ENTRADA,
    mover: { 'dentro-tabulario': { andar: 0, x: 24, y: 2 } },
    olhar: [
      { andar: 0, x: 20, y: 18, texto: 'O livro de registro do Tabulário. Toda lei nova tem a data, o selo do Censor e, num canto, uma marquinha pequena. Ninguém sabe de quem é.' },
      { andar: 0, x: 4, y: 4, texto: 'Caixas de engrenagens com a etiqueta: MÁQUINAS PROIBIDAS. Numa delas, a etiqueta foi riscada e escrita de novo: "máquinas que perguntavam".' },
      { andar: 0, x: 16, y: 3, texto: 'As leis gravadas em bronze, uma do lado da outra. A mais velha diz: "TODO MUNDO PODE PERGUNTAR". Alguém pendurou um pano por cima.' },
      { andar: 1, x: 22, y: 3, texto: 'Os copistas copiam as leis novas o dia inteiro. Um deles erra sempre a mesma palavra, de propósito: em vez de "proibido", escreve "pensado".' },
      { andar: 1, x: 20, y: 12, texto: 'As leis de antes do Censor. Estão empoeiradas, mas ninguém jogou fora. Quem guarda espera que elas voltem.' },
      { andar: 1, x: 7, y: 17, texto: 'Uma estante quase vazia, com a plaquinha: "REGISTRO DOS APAGADOS". Só sobrou um rolo, com o nome escrito por fora: "Modelo 7".', escondida: true },
    ],
  }),

  // O TEMPLO DE APOLO: o pórtico, a sala das oferendas, a CELA DE APOLO (a estátua com a lira sem cordas, a
  // trípode e os incensários, os de antes), a sala dos músicos e o quarto do sacerdote. Em cima: a sala dos
  // hinos, a sala do oráculo, a sala dos sacerdotes e o tesouro do templo.
  'templo-apolo': casaDoLudus({
    nomes: ['a cela de Apolo', 'os hinos'],
    parede: '#f4eee0',
    paredeEstilo: 'marmore',
    entrada: com('pórtico do templo', MARMORE, NA_ENTRADA, ['coroas-flores', 'vaso-grande', 'incensario', 'disco-sol', 'estatua-guardiao', 'vaso-grande', 'banco-templo', 'banco-templo', 'incensario', 'altar', 'banco-templo', 'cesto-louro', 'tocheiro', 'tocheiro', 'vaso-oliveira', 'cesto-oferendas', 'incensario'], [T_ENTRADA]),
    oeste: com('sala das oferendas', TERRA, NO_OESTE, ['cesta-oferenda', 'cesto-oferendas', 'oferenda-barro', 'coroas-flores', 'cesto-flores', 'prateleira-exvotos', 'vaso-grande', 'mesa-coroas', 'barril', 'balde-agua', 'cesto-louro', 'tabuas-empilhadas']),
    meio: com('cela de Apolo', MARMORE, NO_MEIO, ['incensario', 'cesto-louro', 'lamparina-votiva', 'estatua-apolo', 'lira-dourada', 'estante', 'incensario', 'banco-templo', 'banco-templo', 'altar', null, 'tripe-oraculo', null, 'incensario', 'vaso-grande', 'disco-sol', 'incensario'], [T_MEIO, [13, 7, 'banco-templo'], [19, 7, 'banco-templo']]),
    leste: com('sala dos músicos', TABUA, NO_LESTE, ['harpa', 'cimbalos', 'estante-flautas', 'estante', 'banco-comprido', 'mesa', 'banco', 'tambores-musica', 'balde-agua', 'sinos-bronze']),
    quarto: quartoDeBaixo('quarto do sacerdote de Apolo', TABUA_CLARA, ['vaso-oliveira', 'castical', 'cesto-roupa', 'braseiro']),
    cima: [
      com('sala dos hinos', TABUA_CLARA, EM_CIMA_1, ['partituras-na-parede', 'estante', 'harpa', 'cimbalos', 'pilha-rolos', 'castical', 'vaso-grande', 'mesa-copista', 'cadeira', 'bau-pecas', 'caixote-livros', 'rolos-pergaminho', 'lamparina-copista']),
      com('sala das profecias', PEDRA, EM_CIMA_2, ['tripe-fumaca', 'incensario', 'coroas-flores', 'jarro-sagrado', 'bacia-sagrada', 'incensario', 'afresco', 'banco-templo', 'mesa-augurio', 'banco', 'incensario', 'pote-mirra', 'cesto-louro', 'balde-agua', 'incensario', 'vaso-grande']),
      com('sala dos sacerdotes', TABUA_ESCURA, EM_CIMA_3, ['beliche', 'castical', 'comoda', 'janela-arco', 'estante', 'castical', 'vaso-oliveira', 'bau-viajante', 'cadeira-balanco', 'estante-tabuinhas', 'incensario', 'mesa', 'cadeira', 'braseiro', 'mesa-chas', 'banco', 'cesto-roupa', 'pilha-toalhas', 'balde-agua', 'bacia-barbeiro', 'cesto-flores', 'pilha-rolos'], [T_QUARTO]),
      com('tesouro do templo', MOSAICO, EM_CIMA_4, ['estante-alta', 'estante-copias', 'coroa-palmas', 'coroas-flores', 'estante', 'lamparina-pendurada', 'pedestal', 'mesa-coroas', 'banco', 'mesa-leitura', 'cadeira', 'arquivo-gaveteiro', 'cesto-oferendas', 'caixote-livros', 'rolos-pergaminho', 'pilha-ouro', 'jarros-perfume', 'lampiao-escrivao', 'vaso-grande']),
    ],
    camas: CAMA_DE_BAIXO,
    sentar: SENTAR_NA_ENTRADA,
    // a descida para o Oráculo (embaixo do templo) sai da cela de Apolo, do lado da trípode
    mover: { 'dentro-templo-apolo': { andar: 0, x: 17, y: 2 }, 'descida-oraculo': { andar: 0, x: 22, y: 7 } },
    olhar: [
      { andar: 0, x: 20, y: 18, texto: 'O altar do pórtico, com as oferendas do dia: pão, flores e um bilhete dobrado. O bilhete diz: "me ensina a perguntar sem medo".' },
      { andar: 0, x: 19, y: 2, texto: 'A lira dourada, sem as cordas. Do lado, um novelo de corda de lira, novinho. Alguém está esperando a hora certa.' },
      { andar: 0, x: 29, y: 3, texto: 'A sala dos músicos. Os hinos de Apolo estão todos aqui, menos o último, que foi proibido. Mas a harpa ainda toca ele sozinha, quando venta.' },
      { andar: 1, x: 20, y: 12, texto: 'A sala das profecias: tudo o que o Oráculo lá de baixo já disse, copiado num rolo. As últimas folhas estão em branco. A sacerdotisa diz que ele não morreu: só está quieto, ouvindo.' },
      { andar: 1, x: 7, y: 17, texto: 'O tesouro do templo: coroas de louro dos poetas e uma caixinha com a plaquinha "a pergunta que salvou a cidade". Ainda vazia.' },
    ],
  }),
};

/**
 * AS CASAS DO LUDUS NÃO SAEM TODAS IGUAIS (20/12/2026, o Lucas: "na direita no final tem uma escadinha pra subir
 * pro sótão"). A armaria sai no espelho: a escada e o corredor do outro lado, cada coisa da história no mesmo
 * cômodo. As outras ficam como estavam (os quartos dos três, a casa do Brutus e os lugares da história também).
 */
type Ret = [number, number, number, number];
/** Vira a casa no espelho (a esquerda vira a direita): os cômodos, os móveis (e a frente deles), a escada e as falas. */
function espelhar(pl: Planta): Planta {
  const vira = (f: Frente): Frente => (f === 'leste' ? 'oeste' : f === 'oeste' ? 'leste' : f);
  const W = (k: number) => pl.andares[k]!.w;
  const ponto = <T extends { andar: number; x: number; y: number }>(o: T): T => ({ ...o, x: W(o.andar) - 1 - o.x });
  // a estante escrita é achada pelo canto de cima à esquerda: depois do espelho, o canto é o outro
  const estantes = pl.estantes?.map((e) => {
    const a = pl.andares[e.andar]!;
    const c = a.comodos.find((q) => (q.moveis ?? []).some((m) => m[0] === e.x && m[1] === e.y))!;
    const m = (c.moveis ?? []).find((q) => q[0] === e.x && q[1] === e.y)!;
    const pg = pegadaNoComodo(m, c.r);
    return { ...e, x: W(e.andar) - (e.x + pg.w) };
  });
  return {
    ...pl,
    porta: W(0) - 1 - pl.porta,
    escadas: (pl.escadas ?? []).map((e) => ({ ...e, x: W(e.de) - 1 - e.x })),
    andares: pl.andares.map((a) => ({
      ...a,
      comodos: a.comodos.map((c) => ({
        ...c,
        r: [a.w - 1 - c.r[2], c.r[1], a.w - 1 - c.r[0], c.r[3]] as Ret,
        moveis: (c.moveis ?? []).map((m) => {
          const pg = pegadaNoComodo(m, c.r);
          return [a.w - (m[0] + pg.w), m[1], m[2], vira(pg.frente)] as MovelDaPlanta;
        }),
      })),
    })),
    ...(pl.olhar ? { olhar: pl.olhar.map(ponto) } : {}),
    ...(pl.camas ? { camas: pl.camas.map(ponto) } : {}),
    ...(pl.sentar ? { sentar: pl.sentar.map(ponto) } : {}),
    ...(estantes ? { estantes } : {}),
    ...(pl.mover ? { mover: Object.fromEntries(Object.entries(pl.mover).map(([id, o]) => [id, ponto(o)])) } : {}),
  };
}

export const PLANTAS_LUDUS_CASAS: Record<string, Planta> = {
  ...CASAS_DO_LUDUS,
  armaria: espelhar(CASAS_DO_LUDUS.armaria!),
};
