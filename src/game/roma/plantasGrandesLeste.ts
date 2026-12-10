import type { Comodo, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';
import type { Livro } from './livrosDaEstante';

/**
 * OS PRÉDIOS GRANDES DO LESTE (10/12/2026, no jeito da casa da Lívia, o protótipo que o Lucas aprovou: "cada
 * casa diferente", "bem gigante e bem detalhada"). Dezesseis prédios que ainda tinham o lado de dentro antigo
 * (um cômodo só, pequenininho) ganharam a planta grande:
 * - na praça do Coliseu: as Lembranças do Celso, as Apostas do Tércio, a casa do Arauto e as Almofadas da Víbia
 *   (a loja ou a sala de trabalho na frente, a casa da família atrás e um sótão ou porão);
 * - na Via Ápia: o Columbário, o Túmulo do Padeiro e o Túmulo dos Gladiadores (lugares de lembrar: quietos,
 *   cheios de nomes, com o quarto de quem cuida), a casa do Coveiro, as Flores da Dona Pompônia, o Posto da Porta,
 *   a Pousada da Última Milha, o Lapidário do Ápio e a Casa das Carpideiras;
 * - no Monte do Observatório: as Lentes do Pólio, a casa do Lumen (a coruja de bronze do Helios, que olha a luz do
 *   Observatório) e os Mapas do Céu da Urânia (as duas com estantes de livros escritos à mão).
 *
 * As regras que o Lucas tirou testando a casa da Lívia valem em todos (tests/casasGrandesLeste.test.ts):
 * corredor com 3 de largura, portas de 2 (3 no corredor e no salão da frente), nenhum cômodo com menos de 6 de
 * chão, todo chão que parece de andar se anda e se alcança da porta da rua, nenhum móvel encostado no outro só
 * pela quina, um baú e um tapete por cômodo, nem vazio nem entulhado, nada de jardim dentro e escada (não
 * elevador). A fala que já morava dentro de cada prédio continua, em cima do móvel de que ela fala.
 *
 * As falas novas e o que tem dentro dos móveis são RASCUNHO para o Lucas reescrever.
 *
 * Os móveis são escritos contados do canto do cômodo: [dx, dy, tipo] ou [dx, dy, tipo, frente]. O dx negativo
 * conta da parede da direita (-1 é a última coluna) e o dy negativo da parede de baixo (-1 é a última linha).
 */

type R = [number, number, number, number];
type M = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
type Piso = Comodo['piso'];
type Abrir = NonNullable<NonNullable<Planta['olhar']>[number]['abrir']>;

/** O quadradinho da sala contado do canto do cômodo (o negativo conta da direita e de baixo). */
const em = (r: R, dx: number, dy: number): [number, number] => [dx < 0 ? r[2] + 1 + dx : r[0] + dx, dy < 0 ? r[3] + 1 + dy : r[1] + dy];
/** Um cômodo, com os móveis contados do canto dele. */
function comodo(nome: string, r: R, piso: Piso, ms: M[], extra: Partial<Comodo> = {}): Comodo {
  return {
    nome,
    r,
    piso,
    moveis: ms.map(([dx, dy, t, f]) => {
      const [x, y] = em(r, dx, dy);
      return f ? ([x, y, t, f] as const) : ([x, y, t] as const);
    }) as Comodo['moveis'],
    ...extra,
  };
}
/** Uma fala (ou um segredo, ou um móvel que abre) no quadradinho contado do canto do cômodo. */
const olhe = (andar: number, r: R, dx: number, dy: number, texto: string, mais: { escondida?: boolean; abrir?: Abrir } = {}) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, texto, ...mais };
};
const lugar = (andar: number, r: R, dx: number, dy: number) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y };
};
/** Uma estante escrita à mão (o canto de cima à esquerda dela, contado do canto do cômodo). */
const estante = (andar: number, r: R, dx: number, dy: number, titulo: string, livros: Livro[][]) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, titulo, livros };
};

// ---------------------------------------------------------------- os pisos
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_ROXA = { tipo: 'tabuas' as const, cor: '#6a5a7a', cor2: '#4a3e5a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_CLARA = { tipo: 'pedra' as const, cor: '#d0ccc4', cor2: '#a8a49c' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_ROSA = { tipo: 'ladrilho' as const, cor: '#d8b8c0', cor2: '#c09aa4' };
const LADRILHO_ROXO = { tipo: 'ladrilho' as const, cor: '#8a7aa8', cor2: '#6e5e8c' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_ESCURO = { tipo: 'mosaico' as const, cor: '#d8ccb4', cor2: '#3a3a3a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#d8dce8', cor2: '#2a3a6a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const MARMORE_CINZA = { tipo: 'marmore' as const, cor: '#c8c0ac', cor2: '#8a7a64' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e6d6b8', cor2: '#5a3a2a' };
const XADREZ_VERDE = { tipo: 'xadrez' as const, cor: '#3a4a3a', cor2: '#c8b898' };
const XADREZ_CEU = { tipo: 'xadrez' as const, cor: '#2a3a5a', cor2: '#d0ccc0' };
const PALHA = { tipo: 'palha' as const, cor: '#e8c890', cor2: '#c86a4a' };

// ================================================================ AS LEMBRANÇAS DOS JOGOS (o Celso)
// A loja comprida na frente (os bonequinhos dos três nas prateleiras), a oficina de pintar de um lado e o forno
// dos bonecos do outro; o corredor sobe no meio. À esquerda, o depósito (onde moram os bonequinhos do Censor que
// ninguém compra), a cozinha, a sala de jantar, a latrina e o quarto do Celso; à direita a sala, o quarto das
// crianças e a sala dos moldes, com a escada do sótão, onde os bonecos secam antes de ir ao forno.
const LB = {
  loja: [12, 23, 28, 30] as R,
  corredor: [19, 1, 21, 21] as R,
  pintura: [1, 23, 10, 30] as R,
  forno: [30, 23, 38, 30] as R,
  deposito: [1, 15, 17, 21] as R,
  cozinha: [1, 8, 9, 13] as R,
  jantar: [11, 8, 17, 13] as R,
  latrina: [1, 1, 7, 6] as R,
  quarto: [9, 1, 17, 6] as R,
  sala: [23, 13, 38, 21] as R,
  criancas: [23, 1, 30, 11] as R,
  moldes: [32, 1, 38, 11] as R,
  secagem: [26, 1, 38, 9] as R,
  caixas: [14, 1, 24, 9] as R,
};
const LEMBRANCAS: Planta = {
  porta: 20,
  parede: '#e8d8b8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 38, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a loja',
      w: 40,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: as prateleiras dos bonequinhos, o balcão do Celso, a mesa das encomendas
        comodo('loja das lembranças', LB.loja, LADRILHO_CLARO, [
          [0, 0, 'prateleira-miniaturas'], [2, 0, 'prateleira-miniaturas'], [4, 0, 'estandarte'], [5, 0, 'vaso-grande'],
          [11, 0, 'prateleira-miniaturas'], [13, 0, 'prateleira-miniaturas'], [15, 0, 'cesto-estrelas'], [16, 0, 'vaso-grande'],
          [2, 3, 'balcao'], [3, 2, 'banco'], [12, 3, 'mesa'],
          [0, -1, 'banco-espera', 'norte'], [4, -1, 'banco-espera', 'norte'], [-3, -1, 'placa-precos', 'norte'], [-2, -1, 'vaso-girassol', 'norte'], [-1, -1, 'caixa-lembrancas', 'norte'],
          [6, 3, 'tapete'],
        ], { paredeEstilo: 'madeira', parede: '#a4523a' }),
        // 1: o corredor
        comodo('corredor', LB.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 11, 'lamparina-pendurada', 'leste'], [2, 9, 'afresco', 'oeste'],
          [1, 13, 'passadeira', 'leste'],
        ]),
        // 2: a oficina de pintar (o pincel do amarelo do Helios é o que mais acaba)
        comodo('oficina de pintar', LB.pintura, TABUA_CLARA, [
          [0, 0, 'prateleira-frascos'], [2, 0, 'frascos-cores'], [8, 0, 'monte-argila'], [9, 0, 'balde-agua'],
          [0, 2, 'mesa-pintura', 'leste'], [1, 3, 'banco'],
          [4, 4, 'mesa-pintura'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [0, -1, 'prateleira-miniaturas', 'norte'], [3, -1, 'esbocos-chao', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 3: o forno dos bonecos
        comodo('sala do forno dos bonecos', LB.forno, TERRA, [
          [0, 0, 'pilha-lenha'], [3, 0, 'vasos-secando'], [4, 0, 'vasos-secando'], [-2, 0, 'forno-redondo'],
          [-1, 3, 'pa-forno', 'oeste'], [-1, 4, 'monte-argila'],
          [3, 3, 'mesa-barro'], [3, 4, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'pilha-lenha', 'norte'],
        ]),
        // 4: o depósito (os bonequinhos do Censor pegando poeira no fundo, as caixas de barro)
        comodo('depósito dos bonecos do Censor', LB.deposito, PEDRA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [5, 0, 'prateleira-miniaturas'], [7, 0, 'prateleira-miniaturas'],
          [10, 0, 'prateleira-vasos'], [13, 0, 'tabuas-empilhadas'], [-1, 0, 'vaso-grande'],
          [0, 3, 'bau-remendado', 'leste'], [7, 3, 'mesa-oficina'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [8, -1, 'monte-argila', 'norte'], [9, -1, 'sacos-grao', 'norte'], [-1, -1, 'cesto-esquecidos', 'norte'],
        ]),
        // 5: a cozinha
        comodo('cozinha', LB.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [5, 0, 'panelas-penduradas'], [6, 0, 'despensa'], [-1, 0, 'balcao-potes', 'oeste'],
          [0, 3, 'tanque-agua', 'leste'], [0, -1, 'pilha-lenha'],
          [3, 3, 'mesa-familia'], [3, 2, 'cadeira', 'sul'], [3, 4, 'cadeira', 'norte'], [4, 4, 'cadeira', 'norte'],
          [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 6: a sala de jantar
        comodo('sala de jantar', LB.jantar, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'afresco'], [3, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [2, 3, 'mesa-comprida'], [2, 2, 'banco'], [4, 2, 'banco'], [3, 4, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
        // 7: a latrina
        comodo('latrina', LB.latrina, LADRILHO_AZUL, [
          [3, 2, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [6, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [0, -1, 'balde-agua'], [-1, 3, 'ganchos-toalha', 'oeste'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 8: o quarto do Celso
        comodo('quarto do Celso', LB.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'prateleira-miniaturas'], [-1, 0, 'vaso-girassol'],
          [0, 3, 'bau-remendado', 'leste'], [0, -1, 'cesto-roupa'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [1, 2, 'tapete'],
        ]),
        // 9: a sala (o altarzinho, o sofá, a mesinha de chá, os brinquedos)
        comodo('sala', LB.sala, MOSAICO_VERDE, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [8, 0, 'janela-arco'], [10, 0, 'vaso-grande'], [-1, 0, 'vaso-oliveira'],
          [0, 2, 'pilha-almofadas'], [0, 7, 'braseiro'],
          [-1, 2, 'sofa', 'oeste'], [-1, 6, 'cesto-brinquedos'],
          [11, 3, 'mesa-chas'], [10, 3, 'cadeira', 'leste'],
          [2, -1, 'prateleira-brinquedos', 'norte'], [6, -1, 'cavalinho-pau', 'norte'], [8, -1, 'comoda', 'norte'], [-3, -1, 'vaso-girassol', 'norte'],
          [9, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#e8d8c0' }),
        // 10: o quarto das crianças
        comodo('quarto das crianças', LB.criancas, TABUA, [
          [0, 0, 'cama-crianca'], [1, 0, 'comoda'], [3, 0, 'janela-arco'], [5, 0, 'cama-crianca'], [6, 0, 'cesto-brinquedos'], [7, 0, 'bau-remendado'],
          [-1, 3, 'prateleira-brinquedos', 'oeste'], [-1, 7, 'boneca-pano'],
          [3, 5, 'mesa'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'],
          [0, 8, 'pilha-almofadas'], [0, -1, 'cavalinho-pau', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [2, 4, 'tapete-azul'],
        ]),
        // 11: a sala dos moldes (as formas de barro de cada herói, e a escada do sótão)
        comodo('sala dos moldes', LB.moldes, TABUA_VELHA, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'caixas-velhas'], [4, 0, 'lamparina-pendurada'],
          [0, 3, 'moldes-areia', 'leste'], [0, 4, 'moldes-areia', 'leste'], [0, 7, 'bau-pecas', 'leste'],
          [-1, 4, 'monte-argila'], [-1, 6, 'jarra-agua-oleiro'],
          [2, 5, 'mesa-barro'], [2, 6, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
      ],
      semPorta: [[4, 0], [5, 8], [5, 4], [6, 4], [8, 7], [8, 6], [9, 3], [9, 0], [10, 9], [11, 10]],
    },
    {
      // o SÓTÃO: os bonequinhos secando em fila antes do forno, e as caixas dos Jogos antigos
      nome: 'o sótão',
      nivel: 1,
      w: 40,
      h: 11,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão dos bonecos secando', LB.secagem, TABUA_VELHA, [
          [0, 0, 'vasos-secando'], [1, 0, 'vasos-secando'], [2, 0, 'vasos-secando'], [3, 0, 'vasos-secando'], [5, 0, 'janela-arco'], [7, 0, 'vasos-secando'], [8, 0, 'vasos-secando'],
          [-1, 3, 'tabuas-empilhadas', 'oeste'], [-1, 6, 'vaso-grande'],
          [4, 4, 'mesa-barro'], [4, 5, 'banco', 'norte'],
          [0, -3, 'cesto-roupa'], [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'cesto-estrelas', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('sótão das caixas dos Jogos', LB.caixas, TABUA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [4, 0, 'janela-arco'], [6, 0, 'malas-viajantes'], [8, 0, 'cesto-esquecidos'], [-1, 0, 'tabuas-empilhadas', 'oeste'],
          [0, 4, 'estandarte'], [5, 4, 'caixa-imagens'],
          [0, -1, 'caixas-velhas', 'norte'], [3, -1, 'escada-pintor', 'norte'], [6, -1, 'pilha-almofadas', 'norte'], [8, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, LB.quarto, 0, 1)],
  sentar: [lugar(0, LB.sala, 10, 3)],
  mover: { 'dentro-lembrancas': lugar(0, LB.loja, 0, 0) },
  olhar: [
    olhe(0, LB.loja, 3, 3, 'O balcão do Celso. Embaixo, uma caixa de bonequinhos com defeito: um Cassius de dois escudos, um Octavius sem rede. Os com defeito ele dá para as crianças.'),
    olhe(0, LB.pintura, 4, 4, 'A mesa de pintar. Um pincel para cada cor, e três só para o amarelo do Helios, que é o que mais acaba.'),
    olhe(0, LB.forno, -2, 2, 'O forno dos bonecos. Cem de uma vez. Quando um racha no fogo, o Celso guarda os pedaços: diz que é um gladiador que perdeu a luta, mas não foi embora.'),
    olhe(0, LB.deposito, 5, 0, 'As prateleiras dos bonequinhos do Censor. Todos iguais, todos com poeira. Um deles está virado para a parede. Ninguém sabe quem virou.', { escondida: true }),
    olhe(0, LB.moldes, 0, 3, 'Os moldes de cada herói. O do Brutus é o maior, e o mais gasto: foi o primeiro molde que o Celso fez, há noventa e nove vitórias.'),
    olhe(1, LB.secagem, 4, 4, 'Os bonequinhos secando em fila, esperando o forno. Daqui de cima parece um exército. Um exército de gente pequena, sorrindo.'),
    olhe(0, LB.loja, -1, -1, '', {
      abrir: { titulo: 'A caixa das encomendas', tipo: 'bau', cor: '#a4523a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'Um pedido escrito por uma criança: UM HELIOS QUE BRILHA DE VERDADE. O Celso ainda está tentando.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Bonequinho sem rosto', icone: 'estrela', texto: 'Um bonequinho sem rosto. Na base: PARA QUEM AINDA VAI APARECER.' }] },
      ] },
    }),
  ],
};

// ================================================================ AS APOSTAS DO TÉRCIO
// Na frente o salão das apostas (as lousas com os nomes e os números, as mesas de apostar), o guichê dos
// pagamentos de um lado e a sala dos dados do outro; o corredor atravessa a casa inteira. Atrás, o escritório do
// Tércio (com a sala do cofre e a escada do porão), a cozinha, a latrina, a sala, a sala de jantar, o quarto e a
// sala dos amuletos da sorte (ele diz que não acredita em sorte). Embaixo, o arquivo das apostas antigas.
const AP = {
  salao: [12, 20, 30, 28] as R,
  corredor: [1, 16, 40, 18] as R,
  guiche: [1, 20, 10, 28] as R,
  dados: [32, 20, 40, 28] as R,
  escritorio: [1, 8, 9, 14] as R,
  cofre: [1, 1, 9, 6] as R,
  cozinha: [11, 8, 18, 14] as R,
  latrina: [11, 1, 18, 6] as R,
  sala: [20, 8, 30, 14] as R,
  jantar: [20, 1, 30, 6] as R,
  quarto: [32, 8, 40, 14] as R,
  amuletos: [32, 1, 40, 6] as R,
  arquivo: [1, 1, 16, 8] as R,
  moedas: [18, 1, 30, 8] as R,
};
const APOSTAS: Planta = {
  porta: 21,
  parede: '#c8b898',
  paredeEstilo: 'reboco',
  escadas: [{ x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa de apostas',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o salão das apostas: as lousas, as tabelas das corridas, as mesas de apostar e o balcão do Tércio
        comodo('salão das apostas', AP.salao, XADREZ_VERDE, [
          [0, 0, 'lousa-apostas'], [1, 0, 'lousa-apostas'], [3, 0, 'tabela-corridas'], [4, 0, 'tabela-corridas'], [6, 0, 'vaso-grande'],
          [12, 0, 'lousa-apostas'], [13, 0, 'lousa-apostas'], [15, 0, 'dados-ossos'], [16, 0, 'mesa-apostas'], [18, 0, 'vaso-grande'],
          [0, 1, 'banco-espera', 'leste'],
          [3, 3, 'mesa-apostas'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'],
          [13, 3, 'mesa-apostas'], [13, 4, 'banco', 'norte'], [14, 4, 'banco', 'norte'],
          [13, 6, 'balcao'], [14, 7, 'banco'],
          [0, -1, 'vaso-girassol', 'norte'], [2, -1, 'banco-espera', 'norte'], [6, -1, 'placa-precos', 'norte'], [-3, -1, 'barril', 'norte'], [-1, -1, 'cofrinho', 'norte'],
          [8, 3, 'tapete-grande'],
        ], { paredeEstilo: 'madeira', parede: '#6a5a4a' }),
        // 1: o corredor de ponta a ponta
        comodo('corredor', AP.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [9, 0, 'lamparina-pendurada'], [30, 2, 'quadrinhos-coliseu', 'norte'],
          [17, 1, 'passadeira'],
        ]),
        // 2: o guichê dos pagamentos
        comodo('guichê dos pagamentos', AP.guiche, MOSAICO, [
          [0, 0, 'arquivo-gaveteiro'], [3, 0, 'nichos-cartas'], [6, 0, 'balanca-ouro'], [-1, 0, 'vaso-grande'], [-1, 1, 'tigela-moedas'],
          [0, 3, 'bau-pecas', 'leste'], [3, 3, 'balcao'], [4, 2, 'banco'],
          [7, 5, 'mesa-cambio'], [7, 6, 'banco', 'norte'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        // 3: a sala dos dados (onde se espera o resultado jogando)
        comodo('sala dos dados', AP.dados, TABUA_ESCURA, [
          [0, 0, 'mesa-dados'], [3, 0, 'quadrinhos-coliseu'], [5, 0, 'barril'], [-1, 0, 'anforas-vinho'],
          [4, 4, 'mesa-jogo-dados'], [4, 3, 'banco'], [3, 4, 'banco'], [5, 5, 'banco', 'norte'],
          [-1, 3, 'barris-vinho', 'oeste'],
          [0, -1, 'banco-espera', 'norte'], [4, -1, 'gato-taberna', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
        // 4: o escritório do Tércio
        comodo('escritório do Tércio', AP.escritorio, TABUA_VELHA, [
          [0, 0, 'escrivaninha'], [1, 1, 'cadeira', 'norte'], [-1, 0, 'arquivo-gaveteiro', 'oeste'],
          [0, 3, 'arquivo-processos', 'leste'], [-1, 3, 'tabela-corridas', 'oeste'], [4, 3, 'mesa'],
          [0, -1, 'cofrinho'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 5: a sala do cofre (com a escada do porão)
        comodo('sala do cofre', AP.cofre, PEDRA_ESCURA, [
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [2, 0, 'arquivo-gaveteiro'], [6, 0, 'pilha-ouro'], [7, 0, 'balanca-ouro'], [8, 0, 'tigela-moedas'],
          [-1, 2, 'bau-remendado', 'oeste'], [0, 3, 'sacos-grao', 'leste'], [0, -1, 'barril'],
        ]),
        // 6: a cozinha
        comodo('cozinha', AP.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [-2, 0, 'despensa'], [-1, 1, 'tanque-agua', 'oeste'],
          [0, 2, 'balcao-potes', 'leste'], [0, -1, 'pilha-lenha'],
          [3, 3, 'mesa'], [3, 4, 'cadeira', 'norte'], [5, 3, 'cadeira', 'oeste'],
          [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 7: a latrina
        comodo('latrina', AP.latrina, LADRILHO_AZUL, [
          [3, 2, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'ganchos-toalha', 'oeste'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 8: a sala
        comodo('sala', AP.sala, MOSAICO_VERDE, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [-2, 0, 'comoda'],
          [-1, 2, 'sofa', 'oeste'], [7, 3, 'mesa-chas'],
          [0, -1, 'braseiro', 'norte'], [1, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [6, 2, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e0d4bc' }),
        // 9: a sala de jantar
        comodo('sala de jantar', AP.jantar, TABUA_CLARA, [
          [0, 0, 'vaso-grande'], [2, 0, 'afresco'], [4, 0, 'janela-arco'], [7, 0, 'prateleira-vasos'], [-1, 0, 'anforas-vinho'],
          [0, 2, 'cesto-paes'], [3, 3, 'mesa-comprida'], [3, 2, 'banco'], [5, 2, 'banco'], [4, 4, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'],
        ]),
        // 10: o quarto do Tércio
        comodo('quarto do Tércio', AP.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'comoda'], [5, 0, 'janela-arco'], [-1, 0, 'vaso-girassol'],
          [-1, 2, 'bau-remendado', 'oeste'], [4, 3, 'mesa'], [4, 2, 'banco'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        // 11: a sala dos amuletos da sorte
        comodo('sala dos amuletos da sorte', AP.amuletos, MOSAICO, [
          [0, 0, 'ferraduras-parede'], [2, 0, 'prateleira-exvotos'], [5, 0, 'prateleira-miniaturas'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'bau-viajante', 'oeste'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'cesto-estrelas', 'norte'], [-1, -1, 'gato-taberna', 'norte'],
        ]),
      ],
      semPorta: [[2, 1], [3, 1], [4, 6], [5, 7], [7, 9], [8, 10], [11, 10]],
    },
    {
      // o PORÃO: o arquivo de todas as apostas (uma caixa para cada luta) e o porão das moedas
      nome: 'o porão',
      nivel: -1,
      w: 32,
      h: 10,
      parede: '#6a645c',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('arquivo das apostas antigas', AP.arquivo, PEDRA, [
          [2, 0, 'arquivo-gaveteiro'], [4, 0, 'arquivo-gaveteiro'], [7, 0, 'caixas-velhas'], [8, 0, 'caixas-velhas'], [10, 0, 'arquivo-processos'], [13, 0, 'lamparina-pendurada'], [-1, 0, 'caixas-velhas'],
          [0, 3, 'caixas-velhas', 'leste'], [5, 4, 'mesa-registro'], [5, 5, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [8, -1, 'pilha-rolos', 'norte'], [10, -1, 'barril', 'norte'], [11, -1, 'sacos-grao', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('porão das moedas', AP.moedas, PEDRA_ESCURA, [
          [0, 0, 'pilha-ouro'], [2, 0, 'bau-pecas'], [4, 0, 'balanca-ouro'], [6, 0, 'tigela-moedas'], [8, 0, 'arquivo-gaveteiro'], [-1, 0, 'lingotes'],
          [5, 4, 'mesa-cambio'], [5, 5, 'banco', 'norte'], [-1, 5, 'cesto-esquecidos'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [3, -1, 'lamparina-pendurada', 'norte'], [-2, -1, 'barril', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, AP.quarto, 0, 1)],
  sentar: [lugar(0, AP.salao, 3, 4)],
  mover: { 'dentro-apostas': lugar(0, AP.salao, 0, 0) },
  olhar: [
    olhe(0, AP.salao, 3, 3, 'As mesas de apostar. Na madeira, riscadas a faca, as contas de cada luta. O Tércio diz que ganha quem perde pouco.'),
    olhe(0, AP.guiche, 3, 3, 'O guichê dos pagamentos. Na parede, escrito grande: NINGUÉM APOSTA O QUE NÃO PODE PERDER. Embaixo, menor: NEM A CASA.'),
    olhe(0, AP.escritorio, 0, 0, 'O livro de contas do Tércio. Na página dos três contra o Censor, uma coluna inteira de zeros. E uma moedinha colada com cera.'),
    olhe(0, AP.amuletos, 4, 3, 'A sala dos amuletos: ferraduras, pés de coelho de pano, uma estrela de bronze. O Tércio diz que não acredita em sorte. Mas não joga nenhum fora.'),
    olhe(0, AP.dados, 4, 4, 'Embaixo da mesa, um dado com as seis faces iguais: três pontinhos em todas. Quem joga com ele sempre tira três.', { escondida: true }),
    olhe(1, AP.arquivo, 5, 4, 'O arquivo das apostas antigas. Cada luta do Brutus tem uma caixa. Noventa e nove caixas cheias. A centésima está vazia, esperando.'),
    olhe(0, AP.escritorio, -1, 0, '', {
      abrir: { titulo: 'O gaveteiro do Tércio', tipo: 'gaveteiro', cor: '#6a5a4a', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Recibo', icone: 'pagina', texto: 'Um recibo de aposta: UMA MOEDA NOS TRÊS. Sem nome. O Tércio guardou do lado das apostas importantes.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Ficha de osso', icone: 'moeda', texto: 'Uma ficha de osso, gasta de tanto girar nos dedos. É o jeito do Tércio pensar.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Conta da Víbia', icone: 'pagina', texto: 'Uma conta: TRÊS ALMOFADAS PARA A ARQUIBANCADA. PAGO EM SORRISO. Riscado e assinado: V.' }] },
      ] },
    }),
  ],
};

// ================================================================ A CASA DO ARAUTO DOS JOGOS (o Albino)
// No meio, o salão de ensaio (o púlpito, as cortinas e os bancos da plateia de mentira); na frente o vestíbulo
// das trombetas, com a sala das trombetas de um lado e a dos anúncios do outro; à esquerda o vestiário dos
// figurinos, à direita a sala dos discursos (com a escada); no fundo a cozinha, a sala de jantar, a latrina e o
// quarto do Albino. Em cima, a sala do eco (onde ele treina a voz) e o quarto dos aprendizes.
const AR = {
  vestibulo: [13, 24, 25, 30] as R,
  ensaio: [12, 11, 26, 22] as R,
  trombetas: [1, 24, 11, 30] as R,
  figurinos: [1, 11, 10, 22] as R,
  anuncios: [27, 24, 36, 30] as R,
  discursos: [28, 11, 36, 22] as R,
  cozinha: [1, 1, 10, 9] as R,
  jantar: [12, 1, 20, 9] as R,
  latrina: [22, 1, 27, 9] as R,
  quarto: [29, 1, 36, 9] as R,
  eco: [26, 4, 36, 12] as R,
  aprendizes: [14, 4, 24, 12] as R,
};
const ARAUTO: Planta = {
  porta: 19,
  parede: '#e0ccb4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 36, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do arauto',
      w: 38,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo das trombetas
        comodo('vestíbulo das trombetas', AR.vestibulo, MOSAICO, [
          [0, 0, 'estandarte'], [1, 0, 'vaso-grande'], [3, 0, 'trombeta-parede'], [-4, 0, 'trombeta-parede'], [-2, 0, 'vaso-grande'], [-1, 0, 'estandarte'],
          [0, 1, 'ganchos-toalha', 'leste'], [-1, 1, 'ganchos-toalha', 'oeste'], [-4, 3, 'clepsidra-discurso'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'rolos-anuncios', 'norte'], [9, -1, 'vaso-girassol', 'norte'], [-2, -1, 'banco-espera', 'norte'],
          [5, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#8a3a4a' }),
        // 1: o salão de ensaio: o púlpito, as cortinas, os bancos da plateia
        comodo('salão de ensaio', AR.ensaio, TABUA_ESCURA, [
          [0, 0, 'castical'], [1, 0, 'vaso-oliveira'], [6, 0, 'bustos-oradores'], [7, 0, 'pulpito'], [8, 0, 'clepsidra-discurso'], [10, 0, 'busto-poeta'], [12, 0, 'harpa'], [-1, 0, 'vaso-grande'],
          [0, 2, 'estandarte'], [0, 8, 'tambores-musica'], [-1, 2, 'trombeta-parede', 'oeste'], [-1, 8, 'cimbalos'], [-1, 9, 'cimbalos'],
          [3, 6, 'bancos-alunos', 'norte'], [9, 6, 'bancos-alunos', 'norte'], [3, 8, 'bancos-alunos', 'norte'], [9, 8, 'bancos-alunos', 'norte'],
          [0, -1, 'vaso-oliveira', 'norte'], [2, -1, 'banco-espera', 'norte'], [-4, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#5a2430' }),
        // 2: a sala das trombetas
        comodo('sala das trombetas', AR.trombetas, TABUA, [
          [0, 0, 'trombeta-parede'], [1, 0, 'trombeta-parede'], [2, 0, 'trombeta-parede'], [4, 0, 'tambores-musica'], [5, 0, 'cimbalos'], [7, 0, 'caixa-musica'], [-1, 0, 'vaso-grande'],
          [0, 3, 'bau-remendado', 'leste'], [3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [4, -1, 'harpa', 'norte'], [6, -1, 'lira-dourada', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 3: o vestiário dos figurinos
        comodo('vestiário dos figurinos', AR.figurinos, TABUA_CLARA, [
          [0, 0, 'figurinos'], [1, 0, 'figurinos'], [3, 0, 'espelho-camarim'], [5, 0, 'nichos-trouxas'], [8, 0, 'cesto-roupa'], [9, 0, 'vaso-grande'],
          [0, 3, 'espelho-vestiario', 'leste'], [0, 4, 'banco-vestiario', 'leste'], [0, 8, 'bau-viajante', 'leste'], [-1, 8, 'nichos-trouxas', 'oeste'],
          [4, 5, 'mesa-mascaras'], [4, 6, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'pilha-toalhas', 'norte'], [5, -1, 'cortina-rasgada', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        // 4: a sala dos anúncios (onde se escreve o que vai ser dito)
        comodo('sala dos anúncios', AR.anuncios, TABUA_VELHA, [
          [0, 0, 'rolos-anuncios'], [1, 0, 'rolos-anuncios'], [3, 0, 'mesa-copista'], [6, 0, 'pilha-rolos'], [7, 0, 'penas-escrever'], [-1, 0, 'vaso-grande'],
          [3, 3, 'mesa-escrivao'], [3, 4, 'banco', 'norte'], [-1, 3, 'nichos-cartas', 'oeste'],
          [3, -1, 'caixote-livros', 'norte'], [6, -1, 'tinteiro-azul', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 5: a sala dos discursos (as estantes com os discursos de cada Jogo, e a escada)
        comodo('sala dos discursos', AR.discursos, MOSAICO_ESCURO, [
          [0, 0, 'estante'], [2, 0, 'estante'], [6, 0, 'janela-arco'],
          [0, 1, 'busto-poeta'], [0, 8, 'caixote-livros', 'leste'], [-1, 3, 'estante-tabuinhas', 'oeste'], [-1, 7, 'estante-alta', 'oeste'],
          [3, 4, 'mesa-leitura'], [3, 5, 'cadeira', 'norte'],
          [0, -1, 'braseiro', 'norte'], [3, -1, 'pilha-rolos', 'norte'], [5, -1, 'castical', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [2, 3, 'tapete'],
        ]),
        // 6: a cozinha (o pote de mel para a garganta)
        comodo('cozinha', AR.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'forno-pequeno-barro'], [4, 0, 'despensa'], [6, 0, 'panelas-penduradas'], [7, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'barril'],
          [4, 4, 'mesa-massa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [3, -1, 'anforas-vinho', 'norte'], [5, -1, 'ervas-penduradas', 'norte'], [-1, -1, 'sacos-grao', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 7: a sala de jantar
        comodo('sala de jantar', AR.jantar, TABUA_CLARA, [
          [0, 0, 'larario'], [1, 0, 'afresco'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'prateleira-vasos', 'oeste'],
          [3, 4, 'mesa-comprida'], [3, 3, 'banco'], [5, 3, 'banco'], [4, 5, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
        // 8: a latrina
        comodo('latrina', AR.latrina, LADRILHO_AZUL, [
          [2, 4, 'balde-agua'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 2, 'ganchos-toalha', 'oeste'], [0, -1, 'banco-banho', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: o quarto do Albino
        comodo('quarto do Albino', AR.quarto, TABUA_ROXA, [
          [0, 0, 'cama-arauto'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'espelho-bronze'], [-1, 0, 'vaso-girassol'],
          [-1, 2, 'bau-remendado', 'oeste'], [-1, 5, 'castical'],
          [4, 4, 'mesa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [1, 2, 'tapete'],
        ]),
      ],
      semPorta: [[2, 3], [4, 5], [6, 3], [8, 7], [8, 1]],
    },
    {
      // EM CIMA: a sala do eco (a voz volta três vezes) e o quarto dos aprendizes de arauto
      nome: 'o andar da voz',
      nivel: 1,
      w: 38,
      h: 14,
      parede: '#c8a888',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sala do eco', AR.eco, TABUA_ESCURA, [
          [0, 0, 'janela-arco'], [2, 0, 'trombeta-parede'], [4, 0, 'pulpito'], [6, 0, 'clepsidra-grande'], [8, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 2, 'estandarte'], [-1, 2, 'tambores-musica'], [-1, 4, 'cimbalos'],
          [4, 4, 'bancos-alunos', 'norte'],
          [0, -1, 'banco-espera', 'norte'], [4, -1, 'harpa', 'norte'], [6, -1, 'vaso-oliveira', 'norte'],
        ]),
        comodo('quarto dos aprendizes de arauto', AR.aprendizes, TABUA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'cama'], [7, 0, 'bau-viajante'], [-1, 0, 'vaso-grande'],
          [0, 4, 'estante', 'leste'], [4, 4, 'mesa-escrivao'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [7, -1, 'rolos-anuncios', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, AR.quarto, 0, 1), lugar(1, AR.aprendizes, 0, 1)],
  sentar: [lugar(0, AR.ensaio, 3, 6)],
  mover: { 'dentro-casa-arauto': lugar(0, AR.ensaio, 7, 0) },
  olhar: [
    olhe(0, AR.vestibulo, 3, 0, 'As duas trombetas da porta. Uma para anunciar os Jogos. A outra, velha e amassada, para anunciar o fim deles. Essa nunca foi tocada.'),
    olhe(0, AR.figurinos, 0, 0, 'As roupas do arauto: a toga branca dos dias de luta, a vermelha das finais. E uma azul, no fundo, que ele nunca teve coragem de usar.'),
    olhe(0, AR.anuncios, 3, 3, 'Os anúncios dos Jogos, escritos pelo próprio Albino. No último, alguém corrigiu à mão: onde dizia O CENSOR APRESENTA, agora diz O POVO APRESENTA.', { escondida: true }),
    olhe(0, AR.discursos, 3, 4, 'Os discursos de cada Jogo, com as respirações marcadas: um risquinho para respirar, dois para esperar o povo gritar.'),
    olhe(0, AR.cozinha, 4, 4, 'Um pote de mel com uma etiqueta: PARA A GARGANTA. Está quase vazio. O ensaio de ontem foi comprido.'),
    olhe(1, AR.eco, 4, 0, 'A sala do eco. Uma palavra aqui volta três vezes. O Albino treina falando devagar, para o eco não atropelar.'),
    olhe(0, AR.quarto, 1, 0, '', {
      abrir: { titulo: 'A cômoda do Albino', tipo: 'gaveteiro', cor: '#8a3a4a', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lista dos nomes difíceis', icone: 'pagina', texto: 'Uma lista de nomes que ele não pode errar no anúncio. O primeiro, sublinhado três vezes: O CENSOR.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Apito de bronze', icone: 'chave', texto: 'Um apito para chamar o silêncio da plateia. Nunca funcionou. A plateia só fica quieta sozinha.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Discurso guardado', icone: 'pagina', texto: 'Um discurso que começa: HOJE NÃO TEM LUTA. HOJE TEM FESTA. Ele escreveu e guardou. Ainda não é o dia.' }] },
      ] },
    }),
  ],
};

// ================================================================ AS ALMOFADAS E TOLDOS DA VÍBIA
// Embaixo é tudo trabalho: a loja na frente, a sala dos tecidos (as tinas de tingir) atrás dela, a sala de
// cortar e o depósito das almofadas prontas no fundo; do outro lado do corredor a oficina de costura, a sala dos
// toldos, a sala das penas (onde neva quando se abre a porta com força) e a latrina. A escada do corredor sobe
// para a casa da Víbia: a sala com o tear, a cozinha, a sala de jantar, os quartos e o lavatório.
const AL = {
  loja: [1, 22, 19, 28] as R,
  corredor: [21, 1, 23, 28] as R,
  costura: [25, 22, 42, 28] as R,
  toldos: [25, 13, 42, 20] as R,
  latrina: [25, 1, 31, 7] as R,
  penas: [33, 1, 42, 11] as R,
  tecidos: [1, 13, 19, 20] as R,
  cortar: [1, 1, 9, 11] as R,
  prontas: [11, 1, 19, 11] as R,
  corredorV: [21, 1, 23, 22] as R,
  corredorH: [25, 10, 42, 12] as R,
  sala: [1, 1, 19, 9] as R,
  cozinha: [1, 11, 10, 22] as R,
  jantar: [12, 11, 19, 22] as R,
  quarto: [25, 1, 33, 8] as R,
  meninas: [35, 1, 42, 8] as R,
  lavatorio: [25, 14, 32, 22] as R,
  mae: [34, 14, 42, 22] as R,
};
const ALMOFADAS: Planta = {
  porta: 10,
  parede: '#ecdcc0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 22, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a oficina das almofadas',
      w: 44,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: as pilhas de almofadas, os toldos enrolados, o balcão da Víbia
        comodo('loja das almofadas', AL.loja, PALHA, [
          [0, 0, 'pilha-almofadas'], [1, 0, 'pilha-almofadas'], [3, 0, 'tecidos-coloridos'], [4, 0, 'toldos-enrolados'], [5, 0, 'toldos-enrolados'],
          [13, 0, 'nichos-trouxas'], [16, 0, 'cesto-penas'], [-1, 0, 'vaso-grande'],
          [0, 3, 'banco-espera', 'leste'], [3, 3, 'balcao'], [4, 2, 'banco'], [13, 3, 'mesa'],
          [0, -1, 'vaso-girassol', 'norte'], [3, -1, 'banco-espera', 'norte'], [13, -1, 'placa-precos', 'norte'], [15, -1, 'agulhas-almofada', 'norte'], [-1, -1, 'bau-remendado', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#b4683a' }),
        // 1: o corredor (com a escada da casa no fim)
        comodo('corredor', AL.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 10, 'lamparina-pendurada', 'leste'], [2, 18, 'lamparina-pendurada', 'oeste'],
          [1, 14, 'passadeira', 'leste'],
        ]),
        // 2: a oficina de costura
        comodo('oficina de costura', AL.costura, TABUA_CLARA, [
          [0, 0, 'tecidos-coloridos'], [2, 0, 'rolos-fio'], [3, 0, 'novelos'], [5, 0, 'mesa-costura'], [9, 0, 'mesa-costura'], [13, 0, 'tear'], [-1, 0, 'cesto-roupa'],
          [5, 1, 'banco', 'norte'], [9, 1, 'banco', 'norte'],
          [5, 4, 'mesa-comprida'], [6, 5, 'banco', 'norte'],
          [-1, 3, 'pilha-almofadas', 'oeste'], [-1, 4, 'cesto-penas', 'oeste'],
          [0, -1, 'roca', 'norte'], [3, -1, 'cesto-penas', 'norte'], [10, -1, 'pilha-almofadas', 'norte'], [13, -1, 'sacos-grao', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 3: a sala dos toldos (as mesas compridas de esticar o pano, as varas)
        comodo('sala dos toldos', AL.toldos, PEDRA, [
          [0, 0, 'toldos-enrolados'], [1, 0, 'toldos-enrolados'], [3, 0, 'varal-roupa'], [6, 0, 'varal-roupa'], [9, 0, 'rolos-corda'], [15, 0, 'escada-pintor'], [-1, 0, 'rolos-corda'],
          [4, 4, 'mesa-comprida'], [10, 4, 'mesa-comprida'], [5, 5, 'banco', 'norte'], [11, 5, 'banco', 'norte'],
          [-1, 3, 'barril'],
          [0, -1, 'balde-piche', 'norte'], [2, -1, 'panos-secando', 'norte'], [6, -1, 'panos-secando', 'norte'], [12, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 4: a latrina
        comodo('latrina', AL.latrina, LADRILHO_AZUL, [
          [3, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [-1, 2, 'tanque-agua', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'espelho-bronze', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 5: a sala das penas (o enchimento das almofadas boas)
        comodo('sala das penas', AL.penas, TABUA_VELHA, [
          [0, 0, 'gaiola-galinhas'], [1, 0, 'gaiola-galinhas'], [3, 0, 'cesto-penas'], [4, 0, 'cesto-penas'], [6, 0, 'sacos-grao'], [7, 0, 'sacos-grao'], [8, 0, 'cesto-flores'], [-1, 0, 'vaso-grande'],
          [0, 3, 'pilha-almofadas', 'leste'], [0, 6, 'bau-remendado', 'leste'], [-1, 3, 'varal-ervas', 'oeste'],
          [4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [-3, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 6: a sala dos tecidos (as tinas de tingir e os panos secando)
        comodo('sala dos tecidos', AL.tecidos, LADRILHO_CLARO, [
          [0, 0, 'tecidos-coloridos'], [1, 0, 'tecidos-coloridos'], [2, 0, 'rolos-fio'], [7, 0, 'nichos-trouxas'], [10, 0, 'nichos-trouxas'],
          [13, 0, 'caldeirao-tinta'], [14, 0, 'tina-azul'], [15, 0, 'tina-vermelha'], [16, 0, 'tina-amarela'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'roca', 'leste'], [0, 5, 'novelos'],
          [4, 3, 'mesa-comprida'], [12, 4, 'varal-roupa'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'banco-comprido', 'norte'], [13, -1, 'balde-agua', 'norte'], [15, -1, 'panos-secando', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 7: a sala de cortar (a mesa comprida, as tesouras na parede, o tear pequeno)
        comodo('sala de cortar', AL.cortar, TABUA, [
          [0, 0, 'mesa-costura'], [1, 1, 'banco', 'norte'], [3, 0, 'tesouras-na-parede'], [5, 0, 'rolos-fio'], [6, 0, 'novelos'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'tear', 'leste'], [0, 7, 'roca', 'leste'], [-1, 2, 'agulhas-almofada'],
          [3, 3, 'mesa-comprida'], [4, 4, 'banco', 'norte'],
          [0, -1, 'cesto-penas', 'norte'], [-1, -1, 'tecidos-coloridos', 'norte'],
        ]),
        // 8: o depósito das almofadas prontas (as trouxas para a arquibancada)
        comodo('depósito das almofadas prontas', AL.prontas, PEDRA_CLARA, [
          [4, 5, 'mesa-oficina'],
          [0, 0, 'pilha-almofadas'], [1, 0, 'pilha-almofadas'], [3, 0, 'nichos-trouxas'], [6, 0, 'nichos-trouxas'], [-1, 0, 'vaso-grande'],
          [0, 2, 'toldos-enrolados'], [0, 8, 'toldos-enrolados'], [-1, 2, 'caixas-velhas'], [-1, 8, 'caixas-velhas'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'malas-viajantes', 'norte'], [4, -1, 'cesto-penas', 'norte'], [6, -1, 'banco-comprido', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
      ],
      semPorta: [[2, 3], [4, 5], [8, 6]],
    },
    {
      // EM CIMA, a casa da Víbia: a sala (com o tear), a cozinha, a sala de jantar, os quartos e o lavatório
      nome: 'a casa da Víbia',
      nivel: 1,
      w: 44,
      h: 24,
      parede: '#e8d0b0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        comodo('corredor da escada', AL.corredorV, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 8, 'lamparina-pendurada', 'leste'],
          [1, 15, 'passadeira', 'leste'],
        ]),
        comodo('corredor dos quartos', AL.corredorH, TABUA, [
          [-1, 0, 'vaso-grande'], [8, 0, 'lamparina-pendurada'],
          [6, 1, 'passadeira'],
        ]),
        comodo('sala', AL.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'janela-arco'], [7, 0, 'estante'], [10, 0, 'janela-arco'], [12, 0, 'tear'], [15, 0, 'vaso-grande'], [-1, 0, 'vaso-oliveira'],
          [0, 2, 'sofa', 'leste'], [0, 6, 'pilha-almofadas'], [2, 3, 'mesa-chas'], [4, 3, 'cadeira', 'oeste'],
          [12, 3, 'mesa-costura'], [12, 4, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [2, -1, 'cesto-brinquedos', 'norte'], [5, -1, 'pilha-almofadas', 'norte'], [8, -1, 'comoda', 'norte'], [11, -1, 'cavalinho-pau', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [1, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#ecd4b0' }),
        comodo('cozinha', AL.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'forno-pequeno-barro'], [4, 0, 'despensa'], [6, 0, 'panelas-penduradas'], [7, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 7, 'barril'], [0, 8, 'barril'], [-1, 2, 'ervas-penduradas', 'oeste'], [-1, 9, 'cesto-legumes'],
          [4, 5, 'mesa-massa'], [4, 6, 'banco', 'norte'],
          [0, -1, 'sacos-grao', 'norte'], [3, -1, 'anforas-vinho', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        comodo('sala de jantar', AL.jantar, TABUA_CLARA, [
          [0, 0, 'afresco'], [1, 0, 'larario'], [-2, 0, 'comoda'], [0, 2, 'vaso-grande'], [-1, 2, 'prateleira-vasos', 'oeste'],
          [2, 8, 'mesa-comprida'], [3, 7, 'banco'], [2, 9, 'banco', 'norte'], [4, 9, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [-1, -2, 'anforas-vinho'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
        comodo('quarto da Víbia', AL.quarto, TABUA_CLARA, [
          [0, 0, 'cama-grande'], [2, 0, 'comoda'], [5, 0, 'janela-arco'], [7, 0, 'espelho-bronze'], [-1, 0, 'vaso-girassol'],
          [-1, 2, 'bau-remendado', 'oeste'], [0, 3, 'mesa-costura', 'leste'], [1, 4, 'banco'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
          [3, 3, 'tapete'],
        ]),
        comodo('quarto das meninas', AL.meninas, TABUA, [
          [0, 0, 'cama-crianca'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'cama-crianca'], [7, 0, 'cesto-brinquedos'],
          [0, 3, 'boneca-pano'], [-1, 3, 'bau-viajante', 'oeste'], [3, 4, 'mesa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        comodo('lavatório', AL.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'ganchos-toalha'], [-1, 0, 'pilha-toalhas'], [0, 3, 'latrina', 'leste'], [-1, 2, 'tanque-agua', 'oeste'], [3, 5, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'espelho-bronze', 'norte'], [4, -1, 'bacia-barbeiro', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        comodo('quarto da mãe da Víbia', AL.mae, TABUA_ESCURA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [-2, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'roca', 'leste'], [-1, 2, 'cadeira-balanco', 'oeste'], [-1, 4, 'pilha-almofadas'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'],
          [0, -1, 'bau-remendado', 'norte'], [3, -1, 'novelos', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
      ],
      semPorta: [[2, 3], [5, 0], [5, 6], [7, 0], [7, 8]],
    },
  ],
  camas: [lugar(1, AL.quarto, 0, 1), lugar(1, AL.mae, 0, 1)],
  sentar: [lugar(0, AL.costura, 5, 1)],
  mover: { 'dentro-almofadas': lugar(0, AL.toldos, 0, 0) },
  olhar: [
    olhe(0, AL.loja, 3, 3, 'As almofadas da arquibancada: de palha, de lã e de pena. A de pena é para o camarote. A de palha é a que mais vende.'),
    olhe(0, AL.costura, 5, 0, 'A mesa de costura da Víbia. Ela borda um nome embaixo de cada almofada, do lado de dentro, onde ninguém vê. Diz que é para a almofada saber de quem é.'),
    olhe(0, AL.penas, 4, 4, 'A sala das penas. É só abrir a porta com força que neva aqui dentro.'),
    olhe(0, AL.tecidos, 14, 0, 'As tinas de tingir: azul, vermelho e amarelo. Misturando as três, a Víbia diz que dá para pintar o céu inteiro.'),
    olhe(1, AL.sala, 12, 0, 'O tear da Víbia. Ela está tecendo um toldo novo, grande, todo remendado de propósito. Para o lugar dos pobres, de novo.'),
    olhe(0, AL.prontas, 0, 2, 'Atrás dos toldos, uma almofada pequenininha, do tamanho de uma mão, bordada com três estrelas. Não está à venda.', { escondida: true }),
    olhe(1, AL.quarto, 2, 0, '', {
      abrir: { titulo: 'A cômoda da Víbia', tipo: 'gaveteiro', cor: '#b4683a', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Dedal de prata', icone: 'moeda', texto: 'O dedal da mãe dela. Está amassado de um lado, do jeito que a mão da mãe apertava.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Medidas', icone: 'pagina', texto: 'As medidas de todos os bancos do Coliseu. Ela mediu um por um, de noite, com uma fita.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Retalho remendado', icone: 'capa', texto: 'Um pedaço do toldo velho do lugar dos pobres. Ela guardou o primeiro remendo.' }] },
      ] },
    }),
  ],
};

// ================================================================ O COLUMBÁRIO DOS LIBERTOS
// Um lugar de lembrar, quieto: o vestíbulo das lamparinas na frente (a sala dos nomes de um lado, a das
// oferendas do outro), a galeria do meio subindo até a escada do hipogeu, as duas câmaras de nichos à esquerda
// (os de baixo, na altura de uma criança, e os de cima, com a escadinha), a sala das lamparinas votivas e o quarto
// do guardião (com a latrina) à direita. Embaixo, os nichos antigos e a sala do peixinho.
const CO = {
  vestibulo: [14, 24, 26, 30] as R,
  nomes: [1, 24, 12, 30] as R,
  oferendas: [28, 24, 38, 30] as R,
  galeria: [18, 1, 22, 22] as R,
  baixos: [1, 13, 16, 22] as R,
  altos: [1, 1, 16, 11] as R,
  votivas: [24, 13, 38, 22] as R,
  guardiao: [24, 1, 31, 11] as R,
  latrina: [33, 1, 38, 11] as R,
  galeriaBaixo: [18, 1, 22, 10] as R,
  antigos: [1, 1, 16, 10] as R,
  peixinho: [24, 1, 38, 10] as R,
};
const COLUMBARIO: Planta = {
  porta: 20,
  parede: '#e0d4bc',
  paredeEstilo: 'pedra',
  escadas: [{ x: 20, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'o columbário',
      w: 40,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo das lamparinas (quem vem visitar acende uma)
        comodo('vestíbulo das lamparinas', CO.vestibulo, MOSAICO_ESCURO, [
          [0, 0, 'lamparina-votiva'], [1, 0, 'lamparina-votiva'], [3, 0, 'cesto-flores'], [-5, 0, 'cesto-flores'], [-4, 0, 'lamparina-votiva'], [2, 3, 'lamparina-votiva'], [-3, 3, 'lamparina-votiva'],
          [0, 1, 'prateleira-velas', 'leste'], [-1, 1, 'prateleira-velas', 'oeste'],
          [0, -1, 'banco-templo', 'norte'], [3, -1, 'vaso-grande', 'norte'], [-4, -1, 'vaso-grande', 'norte'], [-2, -1, 'banco-templo', 'norte'],
          [5, 2, 'tapete-grande'],
        ]),
        // 1: a sala dos nomes (o livro de cada liberto que mora aqui)
        comodo('sala dos nomes', CO.nomes, PEDRA_CLARA, [
          [0, 0, 'nichos-cartas'], [3, 0, 'arquivo-gaveteiro'], [6, 0, 'arquivo-processos'], [-1, 0, 'vaso-grande'],
          [0, 3, 'caixote-livros', 'leste'], [3, 3, 'mesa-registro'], [3, 4, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [4, -1, 'penas-escrever', 'norte'], [5, -1, 'tinteiro-azul', 'norte'], [-1, -1, 'lamparina-votiva', 'norte'],
        ]),
        // 2: a sala das oferendas
        comodo('sala das oferendas', CO.oferendas, MARMORE, [
          [0, 0, 'cesta-oferenda'], [1, 0, 'cesto-flores'], [3, 0, 'oferenda-barro'], [5, 0, 'jarros-agua-flor'], [7, 0, 'cesto-paes'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa-flores'], [-1, 3, 'balde-rosas'],
          [0, -1, 'banco-templo', 'norte'], [4, -1, 'velas-chao', 'norte'], [5, -1, 'velas-chao', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 3: a galeria do meio (até a escada do hipogeu)
        comodo('galeria do meio', CO.galeria, MOSAICO_ESCURO, [
          [0, 0, 'lamparina-votiva'], [-1, 0, 'lamparina-votiva'], [0, 10, 'lamparina-pendurada', 'leste'], [-1, 10, 'lamparina-pendurada', 'oeste'],
          [0, -2, 'banco-templo', 'leste'], [-1, -2, 'banco-templo', 'oeste'],
          [2, 8, 'passadeira', 'leste'],
        ]),
        // 4: a câmara dos nichos baixos (na altura de uma criança: o avô do Deodato)
        comodo('câmara dos nichos baixos', CO.baixos, PEDRA, [
          [0, 0, 'nichos-urnas'], [2, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [8, 0, 'nichos-urnas'], [10, 0, 'nichos-urnas'], [12, 0, 'nichos-urnas'], [14, 0, 'lamparina-votiva'], [15, 0, 'vaso-grande'],
          [0, 2, 'nichos-urnas', 'leste'], [0, 5, 'nichos-urnas', 'leste'], [-1, 7, 'lamparina-votiva'],
          [6, 4, 'banco-templo', 'norte'],
          [0, -1, 'nichos-urnas', 'norte'], [3, -1, 'nichos-urnas', 'norte'], [6, -1, 'banco-templo', 'norte'], [10, -1, 'nichos-urnas', 'norte'], [13, -1, 'lamparina-votiva', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 5: a câmara dos nichos altos (com a escadinha de alcançar os de cima)
        comodo('câmara dos nichos altos', CO.altos, PEDRA, [
          [0, 0, 'nichos-urnas'], [2, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [8, 0, 'nichos-urnas'], [10, 0, 'nichos-urnas'], [12, 0, 'nichos-urnas'], [14, 0, 'escada-pintor'], [15, 0, 'lamparina-votiva'],
          [0, 2, 'nichos-urnas', 'leste'], [0, 5, 'nichos-urnas', 'leste'], [0, 8, 'nichos-urnas', 'leste'],
          [7, 5, 'banco-templo', 'norte'],
          [2, -1, 'nichos-urnas', 'norte'], [5, -1, 'nichos-urnas', 'norte'], [9, -1, 'banco-templo', 'norte'], [12, -1, 'nichos-urnas', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 6: a sala das lamparinas votivas (o altar e o óleo doado)
        comodo('sala das lamparinas votivas', CO.votivas, MARMORE_CINZA, [
          [0, 0, 'prateleira-velas'], [2, 0, 'lamparina-votiva'], [3, 0, 'lamparina-votiva'], [5, 0, 'altar'], [8, 0, 'lamparina-votiva'], [9, 0, 'lamparina-votiva'], [11, 0, 'prateleira-velas'], [-1, 0, 'vaso-grande'],
          [0, 7, 'lamparina-votiva'], [-1, 2, 'cesto-pavios'], [-1, 4, 'jarra-oleo'], [-1, 6, 'jarros-oleo'],
          [5, 4, 'mesa-vela'], [5, 5, 'banco', 'norte'],
          [3, -1, 'velas-chao', 'norte'], [4, -1, 'velas-chao', 'norte'], [7, -1, 'banco-templo', 'norte'], [11, -1, 'bau-remendado', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 7: o quarto do guardião
        comodo('quarto do guardião', CO.guardiao, TABUA_VELHA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'lamparina-votiva'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'prateleira-velas', 'oeste'], [0, 8, 'bau-remendado', 'leste'],
          [3, 8, 'mesa'], [3, 9, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        // 8: a latrina (pelo quarto)
        comodo('latrina', CO.latrina, LADRILHO_AZUL, [
          [2, 5, 'balde-agua'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [-1, 2, 'tanque-agua', 'oeste'], [0, 2, 'espelho-bronze'],
          [-1, 5, 'ganchos-toalha', 'oeste'], [-1, 8, 'balde-agua'], [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'banco-banho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      semPorta: [[0, 4], [1, 4], [4, 5], [6, 2], [6, 7], [8, 6]],
    },
    {
      // O HIPOGEU (embaixo): os nichos mais antigos e a sala do peixinho pintado
      nome: 'o hipogeu',
      nivel: -1,
      w: 40,
      h: 12,
      parede: '#8a7a6a',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        comodo('galeria de baixo', CO.galeriaBaixo, PEDRA_ESCURA, [
          [0, 0, 'lamparina-votiva'], [-1, 0, 'lamparina-votiva'], [0, -2, 'banco-templo', 'leste'], [-1, -1, 'cesto-flores'],
        ]),
        comodo('câmara dos nichos antigos', CO.antigos, PEDRA_ESCURA, [
          [0, 0, 'nichos-urnas'], [2, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [8, 0, 'nichos-urnas'], [10, 0, 'nichos-urnas'], [12, 0, 'nichos-urnas'], [14, 0, 'lamparina-votiva'], [15, 0, 'vaso-grande'],
          [0, 2, 'nichos-urnas', 'leste'], [0, 5, 'nichos-urnas', 'leste'],
          [6, 4, 'banco-templo', 'norte'],
          [2, -1, 'nichos-urnas', 'norte'], [5, -1, 'nichos-urnas', 'norte'], [9, -1, 'nichos-urnas', 'norte'], [12, -1, 'lamparina-votiva', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        comodo('sala do peixinho', CO.peixinho, PEDRA, [
          [0, 0, 'afresco'], [2, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [7, 0, 'afresco'], [9, 0, 'nichos-urnas'], [11, 0, 'nichos-urnas'], [-1, 0, 'lamparina-votiva'],
          [-1, 2, 'nichos-urnas', 'oeste'], [-1, 6, 'cesto-flores'],
          [5, 4, 'banco-templo', 'norte'], [0, 7, 'cesta-oferenda'], [0, 1, 'oferenda-barro'],
          [2, -1, 'lamparina-votiva', 'norte'], [5, -1, 'velas-chao', 'norte'], [8, -1, 'nichos-urnas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, CO.guardiao, 0, 1)],
  sentar: [lugar(0, CO.baixos, 6, 4), lugar(1, CO.peixinho, 5, 4)],
  mover: { 'dentro-columbario': lugar(0, CO.altos, 4, 0) },
  olhar: [
    olhe(0, CO.vestibulo, 0, 0, 'As lamparinas da entrada. Quem vem visitar acende uma. Ninguém apaga a dos outros.'),
    olhe(0, CO.nomes, 3, 3, 'O livro dos nomes. Cada liberto que mora aqui tem o nome escrito duas vezes: o de antes, riscado, e o nome livre, grande, do lado.'),
    olhe(0, CO.baixos, 6, 0, 'O nicho do avô do Deodato, bem na altura de um menino. Na frente, um banquinho gasto de tanto o menino sentar para contar como foi o dia.'),
    olhe(0, CO.votivas, 5, 0, 'O altar das lamparinas. O óleo vem de doação: cada um traz um pouco. Sempre sobra.'),
    olhe(0, CO.guardiao, 6, 0, 'Na parede, a lista das lamparinas que o guardião acende de noite. A última da lista não tem nome: é para quem ninguém vem visitar.'),
    olhe(1, CO.peixinho, 0, 0, 'Um peixinho pintado na parede, pequeno e azul. O coveiro diz que quer dizer: aqui é amigo.'),
    olhe(1, CO.antigos, 6, 0, 'Num nicho antigo, em vez de urna, uma caixinha com um papel: A LEI APAGOU O MEU NOME LÁ EM CIMA. AQUI EMBAIXO ELE CONTINUA.', { escondida: true }),
  ],
};

// ================================================================ O TÚMULO DO PADEIRO EURÍSACES
// O padeiro quis ser lembrado pelo pão: por fora, as bocas de forno de pedra; por dentro, o pórtico dos relevos
// (ele peneirando, amassando, assando), a sala do trigo e a sala do banquete dos mortos na frente; a galeria das
// bocas de forno atravessando; no fundo a câmara do padeiro e da Atístia, a sala da mó e da peneira, a sala das
// cestas de pão (com a escada da cripta), o quarto da guardiã (neta da neta do padeiro), a latrina e a cozinha do
// banquete. Embaixo, a cripta e a sala dos pães de pedra.
const TP = {
  portico: [12, 21, 28, 28] as R,
  galeria: [1, 17, 40, 19] as R,
  trigo: [1, 21, 10, 28] as R,
  banquete: [30, 21, 40, 28] as R,
  camara: [15, 4, 25, 15] as R,
  mo: [1, 9, 13, 15] as R,
  cestas: [1, 1, 13, 7] as R,
  quarto: [27, 9, 40, 15] as R,
  latrina: [27, 1, 32, 7] as R,
  cozinha: [34, 1, 40, 7] as R,
  cripta: [1, 1, 16, 10] as R,
  paes: [18, 1, 30, 10] as R,
};
const TUMBA_PADEIRO: Planta = {
  porta: 20,
  parede: '#d8c8a0',
  paredeEstilo: 'pedra',
  escadas: [{ x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'o túmulo',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o pórtico dos relevos
        comodo('pórtico dos relevos', TP.portico, PEDRA, [
          [0, 0, 'relevo-na-parede'], [1, 0, 'relevo-na-parede'], [3, 0, 'relevo-na-parede'], [5, 0, 'lamparina-tumba'], [-5, 0, 'lamparina-tumba'], [-3, 0, 'relevo-na-parede'], [-1, 0, 'pao-pedra'],
          [-1, 1, 'vaso-grande'], [4, 3, 'urna-pao'], [5, 3, 'urna-pao'], [12, 4, 'altar'],
          [0, -2, 'vaso-grande'], [0, -1, 'banco-marmore', 'norte'], [4, -1, 'cesta-oferenda', 'norte'], [6, -1, 'velas-mortos', 'norte'], [10, -1, 'velas-mortos', 'norte'], [-5, -1, 'cesta-oferenda', 'norte'], [-2, -1, 'banco-marmore', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#d8c8a0' }),
        // 1: a galeria das bocas de forno
        comodo('galeria das bocas de forno', TP.galeria, PEDRA_CLARA, [
          [0, 0, 'lamparina-tumba'], [-1, 0, 'lamparina-tumba'], [10, 0, 'relevo-na-parede'], [27, 0, 'relevo-na-parede'],
          [5, 2, 'banco-marmore', 'norte'], [33, 2, 'banco-marmore', 'norte'],
          [15, 1, 'passadeira'],
        ]),
        // 2: a sala do trigo
        comodo('sala do trigo', TP.trigo, TERRA, [
          [0, 0, 'mo-pedra'], [3, 0, 'sacos-farinha'], [4, 0, 'sacos-farinha'], [6, 0, 'peneira-grande'], [-1, 0, 'relevo-na-parede'],
          [0, 4, 'anforas-trigo', 'leste'], [4, 4, 'mesa-sova'],
          [0, -1, 'cesto-trigo', 'norte'], [3, -1, 'banco-marmore', 'norte'], [-1, -1, 'pao-pedra', 'norte'],
        ]),
        // 3: a sala do banquete dos mortos (um prato a mais na mesa)
        comodo('sala do banquete dos mortos', TP.banquete, MOSAICO, [
          [0, 0, 'afresco'], [8, 0, 'vaso-grande'], [-1, 0, 'anforas-vinho'],
          [4, 1, 'leito-mesa'], [4, 3, 'mesa-banquete'], [7, 3, 'leito-mesa', 'oeste'], [4, 6, 'diva', 'norte'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d8b0' }),
        // 4: a câmara do padeiro e da Atístia
        comodo('câmara do padeiro e da Atístia', TP.camara, MARMORE, [
          [0, 0, 'nichos-urnas'], [3, 0, 'relevo-na-parede'], [4, 0, 'urna-pao'], [5, 0, 'altar'], [7, 0, 'urna-pao'], [8, 0, 'vaso-grande'], [9, 0, 'nichos-urnas'],
          [0, 3, 'lamparina-tumba'], [0, 6, 'tocheiro-tumba'], [-1, 3, 'lamparina-tumba'], [-1, 6, 'tocheiro-tumba'],
          [5, 5, 'urna-pao'],
          [0, -1, 'banco-marmore', 'norte'], [2, -1, 'cesta-oferenda', 'norte'], [-3, -1, 'cesta-oferenda', 'norte'], [-2, -1, 'banco-marmore', 'norte'],
        ]),
        // 5: a sala da mó e da peneira (igual aos relevos lá de fora)
        comodo('sala da mó e da peneira', TP.mo, TERRA, [
          [0, 0, 'mo-pedra'], [3, 0, 'relevo-na-parede'], [4, 0, 'peneira-grande'], [9, 0, 'relevo-na-parede'], [-2, 0, 'forno-pedra'],
          [0, 3, 'sacos-farinha', 'leste'], [-1, 3, 'pilha-lenha', 'oeste'], [2, 3, 'tabuleiro-paes'],
          [0, -1, 'pa-forno', 'norte'], [2, -1, 'banco-marmore', 'norte'], [-4, -1, 'cesta-oferenda', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 6: a sala das cestas de pão (e a escada da cripta)
        comodo('sala das cestas de pão', TP.cestas, PEDRA, [
          [2, 0, 'cesto-paes'], [3, 0, 'cesto-paes'], [5, 0, 'tabuleiro-paes'], [6, 0, 'cesto-trigo'], [8, 0, 'anforas-trigo'], [10, 0, 'relevo-na-parede'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sacos-farinha', 'leste'], [0, 4, 'sacos-farinha', 'leste'], [-1, 3, 'bau-remendado', 'oeste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'cesto-trigo', 'norte'], [3, -1, 'balde-agua', 'norte'], [-1, -1, 'pilha-lenha', 'norte'],
        ]),
        // 7: o quarto da guardiã
        comodo('quarto da guardiã do túmulo', TP.quarto, TABUA_VELHA, [
          [0, 0, 'cama'], [6, 0, 'comoda'], [-1, 0, 'vaso-girassol'],
          [0, 3, 'bau-remendado', 'leste'], [-1, 2, 'prateleira-velas', 'oeste'], [-1, 5, 'braseiro'],
          [8, 3, 'mesa'], [8, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'escada-pintor', 'norte'], [10, -1, 'cesta-oferenda', 'norte'], [-1, -1, 'lamparina-tumba', 'norte'],
          [2, 3, 'tapete'],
        ]),
        // 8: a latrina
        comodo('latrina', TP.latrina, LADRILHO_AZUL, [
          [2, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [-1, 2, 'tanque-agua', 'oeste'], [0, 3, 'balde-agua'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'ganchos-toalha', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a cozinha do banquete (o forno ainda acende uma vez por ano)
        comodo('cozinha do banquete', TP.cozinha, LADRILHO, [
          [3, 3, 'mesa'],
          [0, 0, 'forno-pao'], [3, 0, 'despensa'], [-1, 0, 'pilha-lenha'], [-1, 2, 'balcao-potes', 'oeste'],
          [0, 3, 'tanque-agua', 'leste'], [0, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0c8' }),
      ],
      semPorta: [[2, 1], [3, 1], [6, 4], [5, 4], [4, 7], [8, 4], [8, 9]],
    },
    {
      // A CRIPTA (embaixo): os nichos da família do padeiro e a sala dos pães de pedra
      nome: 'a cripta',
      nivel: -1,
      w: 32,
      h: 12,
      parede: '#9a8a70',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('cripta da família do padeiro', TP.cripta, PEDRA_ESCURA, [
          [6, 4, 'altar'],
          [2, 0, 'nichos-urnas'], [4, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [8, 0, 'nichos-urnas'], [10, 0, 'nichos-urnas'], [12, 0, 'nichos-urnas'], [14, 0, 'lamparina-tumba'], [-1, 0, 'vaso-grande'],
          [0, 3, 'nichos-urnas', 'leste'], [0, 6, 'nichos-urnas', 'leste'],
          [0, -1, 'urna-pao', 'norte'], [1, -1, 'urna-pao', 'norte'], [4, -1, 'banco-marmore', 'norte'], [8, -1, 'nichos-urnas', 'norte'], [12, -1, 'cesta-oferenda', 'norte'], [-1, -1, 'lamparina-tumba', 'norte'],
        ]),
        comodo('sala dos pães de pedra', TP.paes, PEDRA, [
          [0, 0, 'relevo-na-parede'], [1, 0, 'relevo-na-parede'], [3, 0, 'pao-pedra'], [4, 0, 'pao-pedra'], [6, 0, 'forno-redondo'], [9, 0, 'relevo-na-parede'], [-1, 0, 'lamparina-tumba'],
          [0, 2, 'urna-pao'], [0, 7, 'urna-pao'], [-1, 3, 'cesto-paes'], [-1, 6, 'cesto-paes'],
          [5, 5, 'banco-marmore', 'norte'],
          [3, -1, 'tabuleiro-paes', 'norte'], [8, -1, 'cesta-oferenda', 'norte'], [10, -1, 'velas-mortos', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, TP.quarto, 0, 1)],
  sentar: [lugar(0, TP.banquete, 4, 1)],
  mover: { 'dentro-tumba-padeiro': lugar(0, TP.portico, 0, 0) },
  olhar: [
    olhe(0, TP.camara, 4, 0, 'A urna do padeiro Eurísaces e a da mulher dele, a Atístia, lado a lado. A dela tem a forma de um cesto de pão. Foi ele que pediu assim.'),
    olhe(0, TP.mo, 2, 0, 'A mó, a peneira e o forno, iguais aos dos relevos lá de fora. Ninguém mói mais nada aqui. Mas uma vez por ano a família acende o forno.'),
    olhe(0, TP.banquete, 4, 3, 'A mesa do banquete dos mortos. No dia de lembrar, a família do padeiro come aqui, com um prato a mais na mesa.'),
    olhe(0, TP.portico, 5, 0, 'As bocas redondas da parede de fora são fornos de pedra. Aqui dentro, cada uma tem uma lamparina acesa.'),
    olhe(0, TP.quarto, 8, 3, 'O quarto da guardiã do túmulo, neta da neta do padeiro. Ela ainda faz pão. Diz que é o mesmo fermento, passado de mão em mão há cem anos.'),
    olhe(1, TP.paes, 3, 0, 'Um pão de pedra com uma mordida. Alguém esculpiu a mordida de propósito. O padeiro tinha senso de humor.', { escondida: true }),
    olhe(0, TP.cestas, -1, 3, '', {
      abrir: { titulo: 'O baú das receitas', tipo: 'bau', cor: '#9a8a70', partes: [
        { nome: 'em cima', itens: [{ nome: 'Receita do pão', icone: 'pagina', texto: 'A receita do pão do padeiro: farinha, água, sal e paciência. Embaixo, outra letra: E CONTAR UMA HISTÓRIA ENQUANTO ESPERA CRESCER.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Pote de fermento', icone: 'gota', texto: 'Um pote de barro com o fermento velho, ainda vivo. Tem cem anos e cheira a pão quente.' }] },
      ] },
    }),
  ],
};

// ================================================================ A CASA DO COVEIRO (o Eutrópio)
// Na frente a sala das ferramentas (as pás, as picaretas, as escoras), com a sala das lanternas ao lado e o
// depósito das pás (com a escada da primeira galeria) no canto; o corredor atravessa. No fundo, a sala dos mapas
// das galerias, a cozinha, o quarto do Eutrópio, a sala, a latrina e a sala de jantar. Embaixo, o começo das
// galerias que ele cava há trinta anos, com o peixinho pintado na parede.
const CV = {
  ferramentas: [1, 21, 13, 28] as R,
  corredor: [1, 17, 38, 19] as R,
  lanternas: [15, 21, 24, 28] as R,
  pas: [26, 21, 38, 28] as R,
  mapas: [1, 8, 14, 15] as R,
  cozinha: [16, 8, 25, 15] as R,
  quarto: [27, 8, 38, 15] as R,
  sala: [1, 1, 14, 6] as R,
  latrina: [16, 1, 22, 6] as R,
  jantar: [24, 1, 38, 6] as R,
  primeira: [22, 15, 38, 23] as R,
  vazios: [22, 5, 38, 13] as R,
};
const CASA_FOSSOR: Planta = {
  porta: 8,
  parede: '#a89a84',
  paredeEstilo: 'pedra',
  escadas: [{ x: 38, y: 21, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do coveiro',
      w: 40,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala das ferramentas
        comodo('sala das ferramentas', CV.ferramentas, TERRA_ESCURA, [
          [0, 0, 'pas-coveiro'], [1, 0, 'picareta-fossor'], [2, 0, 'ferramentas-parede'], [3, 0, 'carrinho-terra'], [9, 0, 'pas-coveiro'], [10, 0, 'balde-agua'], [-1, 0, 'lanterna-fossor'],
          [0, 3, 'bancada-serra', 'leste'], [3, 4, 'mesa-oficina'], [3, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'rolos-corda', 'norte'], [3, -1, 'escora-viga', 'norte'], [10, -1, 'pilha-lenha', 'norte'], [-1, -1, 'bau-pecas', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#8a7a64' }),
        // 1: o corredor
        comodo('corredor', CV.corredor, TABUA_VELHA, [
          [0, 0, 'lanterna-fossor'], [-1, 0, 'vaso-grande'], [16, 0, 'lamparina-pendurada'], [24, 0, 'lamparina-pendurada'],
          [17, 1, 'passadeira'],
        ]),
        // 2: a sala das lanternas (o óleo, os pavios, as lanternas de reserva)
        comodo('sala das lanternas', CV.lanternas, PEDRA, [
          [0, 0, 'lanterna-fossor'], [1, 0, 'lampadas-barro'], [3, 0, 'prateleira-velas'], [5, 0, 'cesto-pavios'], [6, 0, 'jarra-oleo'], [-1, 0, 'jarros-oleo'],
          [-1, 3, 'lampadas-barro'], [-1, 5, 'cesto-pavios'], [4, 4, 'mesa-pavio'], [5, 4, 'banco'],
          [0, -1, 'barril', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [4, -1, 'caixas-velhas', 'norte'], [-1, -1, 'lanterna-fossor', 'norte'],
        ]),
        // 3: o depósito das pás (e a escada da primeira galeria)
        comodo('depósito das pás e das escoras', CV.pas, TERRA, [
          [0, 0, 'pas-coveiro'], [1, 0, 'picareta-fossor'], [2, 0, 'escora-viga'], [3, 0, 'tabuas-empilhadas'], [9, 0, 'rolos-corda'], [10, 0, 'balde-agua'],
          [0, 3, 'carrinho-terra'], [0, 4, 'sacos-grao'], [5, 4, 'bancada-serra'], [-1, 4, 'lampadas-barro'],
          [0, -1, 'pilha-lenha', 'norte'], [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [8, -1, 'barril', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 4: a sala dos mapas das galerias
        comodo('sala dos mapas', CV.mapas, TABUA_VELHA, [
          [0, 0, 'mapa-galerias'], [3, 0, 'arquivo-gaveteiro'], [9, 0, 'mapa-galerias'], [11, 0, 'pilha-mapas'], [-1, 0, 'vaso-grande'],
          [0, 3, 'caixote-livros', 'leste'], [4, 3, 'mesa-mapa'], [3, 4, 'banco'], [-1, 3, 'lanterna-fossor'], [-1, 4, 'escada-pintor'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'pilha-rolos', 'norte'], [10, -1, 'banco-comprido', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        // 5: a cozinha
        comodo('cozinha', CV.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [5, 0, 'despensa'], [7, 0, 'barril'],
          [0, 2, 'tanque-agua', 'leste'], [0, 5, 'pilha-lenha'], [-1, 2, 'cesto-legumes'], [-1, 4, 'sacos-grao'],
          [5, 3, 'mesa-familia'], [5, 4, 'cadeira', 'norte'], [6, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0dcd0' }),
        // 6: o quarto do Eutrópio (o catre de coveiro, a pá da sorte)
        comodo('quarto do Eutrópio', CV.quarto, TABUA, [
          [0, 0, 'catre-coveiro'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'lanterna-fossor'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'bau-remendado', 'oeste'], [-1, 5, 'braseiro'], [0, 4, 'pas-coveiro'],
          [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'pilha-rolos', 'norte'], [-2, -1, 'escora-viga', 'norte'],
          [1, 3, 'esteira'],
        ]),
        // 7: a sala
        comodo('sala', CV.sala, MOSAICO_ESCURO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [8, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [3, 3, 'mesa-chas'], [-1, 2, 'cadeira-balanco', 'oeste'],
          [9, -1, 'cesto-flores', 'norte'], [-3, -1, 'braseiro', 'norte'], [-1, -1, 'gato-taberna', 'norte'],
        ]),
        // 8: a latrina
        comodo('latrina', CV.latrina, LADRILHO_AZUL, [
          [3, 2, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'balde-agua'], [-1, 2, 'ganchos-toalha', 'oeste'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a sala de jantar
        comodo('sala de jantar', CV.jantar, TABUA_CLARA, [
          [0, 0, 'afresco'], [2, 0, 'comoda'], [5, 0, 'janela-arco'], [8, 0, 'prateleira-vasos'], [-1, 0, 'vaso-grande'], [-1, 2, 'barril'],
          [5, 3, 'mesa-comprida'], [5, 2, 'banco'], [7, 2, 'banco'], [6, 4, 'banco', 'norte'],
          [3, -1, 'braseiro', 'norte'], [-3, -1, 'anforas-vinho', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
      ],
      semPorta: [[2, 1], [2, 3], [4, 5], [5, 6], [8, 7], [8, 9], [6, 9]],
    },
    {
      // EMBAIXO: o começo das galerias (os nichos ainda vazios, o peixinho na parede)
      nome: 'as galerias de baixo',
      nivel: -1,
      w: 40,
      h: 25,
      parede: '#5a4a3a',
      paredeEstilo: 'pedra',
      larguraDasPortas: 3,
      comodos: [
        comodo('a primeira galeria', CV.primeira, TERRA_ESCURA, [
          [0, 0, 'escora-viga'], [2, 0, 'nichos-urnas'], [6, 0, 'afresco'], [11, 0, 'escora-viga'], [13, 0, 'lanterna-fossor'],
          [0, 4, 'carrinho-terra'], [0, -1, 'pas-coveiro', 'norte'], [5, -1, 'nichos-urnas', 'norte'], [10, -1, 'balde-agua', 'norte'], [-3, -1, 'jarra-oleo', 'norte'],
        ]),
        comodo('galeria dos nichos vazios', CV.vazios, TERRA_ESCURA, [
          [0, 0, 'nichos-urnas'], [3, 0, 'nichos-urnas'], [6, 0, 'escora-viga'], [8, 0, 'nichos-urnas'], [11, 0, 'nichos-urnas'], [14, 0, 'lanterna-fossor'],
          [0, 3, 'nichos-urnas', 'leste'], [-1, 3, 'nichos-urnas', 'oeste'], [6, 4, 'banco-comprido', 'norte'],
          [0, -1, 'escora-viga', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, CV.quarto, 0, 1)],
  sentar: [lugar(0, CV.mapas, 3, 4)],
  mover: { 'dentro-casa-fossor': lugar(0, CV.mapas, 0, 0) },
  olhar: [
    olhe(0, CV.ferramentas, 0, 0, 'As pás do Eutrópio, uma para cada tipo de chão: a de terra mole, a de pedra, a de raiz. Cada cabo tem um nome riscado. A mais velha se chama PACIÊNCIA.'),
    olhe(0, CV.lanternas, 4, 4, 'A mesa dos pavios. Lá embaixo, luz é o que separa ir de voltar. O Eutrópio confere cada lanterna duas vezes.'),
    olhe(0, CV.mapas, 4, 3, 'A mesa dos mapas. Cada curva das galerias está contada. Do lado de uma delas, escrito pequeno: AQUI A LÁLIA GUARDA AS CAIXAS.'),
    olhe(0, CV.quarto, 0, 4, 'A pá da sorte, com o cabo enrolado em fita. Foi a primeira que o Eutrópio usou. Ele não cava mais com ela: só segura, quando tem medo.'),
    olhe(1, CV.primeira, 6, 0, 'O peixinho pintado na parede da primeira galeria. Embaixo, riscado com a ponta da pá: AQUI É AMIGO. PODE DESCER.'),
    olhe(1, CV.vazios, 6, 4, 'Os nichos vazios, ainda sem ninguém. O Eutrópio varre eles toda semana. Diz que quem chega merece casa limpa.', { escondida: true }),
    olhe(0, CV.ferramentas, -1, -1, '', {
      abrir: { titulo: 'O baú do coveiro', tipo: 'bau', cor: '#5a4a3a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Novelo de barbante', icone: 'corda', texto: 'Um novelo enorme de barbante. Quem desce amarra a ponta na entrada e vai soltando. Para voltar, é só enrolar.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Pedrinhas brancas', icone: 'pedra', texto: 'Um saquinho de pedrinhas brancas, para marcar as curvas. O Eutrópio conta: tem que ter sempre cem.' }] },
      ] },
    }),
  ],
};

// ================================================================ AS FLORES DA DONA POMPÔNIA
// A loja das flores na frente (as coroas, os baldes de rosas, as velas), a sala das coroas atrás dela, a sala das
// velas e a sala de secar as flores (com a escada do sótão) no fundo; do outro lado do corredor, a casa: a sala,
// o quarto da Dona Pompônia, o quarto da neta, a cozinha e a latrina. Em cima, o sótão das flores secas e o dos
// baldes velhos.
const FL = {
  loja: [22, 21, 38, 28] as R,
  corredor: [18, 1, 20, 28] as R,
  coroas: [22, 11, 38, 19] as R,
  velas: [22, 1, 30, 9] as R,
  secar: [32, 1, 38, 9] as R,
  cozinha: [9, 21, 16, 28] as R,
  latrina: [1, 21, 7, 28] as R,
  sala: [1, 11, 16, 19] as R,
  quarto: [1, 1, 9, 9] as R,
  neta: [11, 1, 16, 9] as R,
  secas: [26, 1, 38, 9] as R,
  baldes: [12, 1, 24, 9] as R,
};
const FLORES_MORTOS: Planta = {
  porta: 30,
  parede: '#e8dcd0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 38, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa das flores',
      w: 40,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja das flores
        comodo('loja das flores para os mortos', FL.loja, LADRILHO_ROSA, [
          [0, 0, 'coroas-flores'], [1, 0, 'coroas-flores'], [3, 0, 'balde-rosas'], [4, 0, 'balde-rosas'], [11, 0, 'cesto-flores'], [12, 0, 'cesto-petalas'], [14, 0, 'rosas-na-parede'], [15, 0, 'vaso-girassol'], [-1, 0, 'vaso-grande'],
          [3, 3, 'balcao'], [4, 2, 'banco'], [12, 3, 'mesa-flores'],
          [0, -1, 'velas-mortos', 'norte'], [1, -1, 'velas-mortos', 'norte'], [3, -1, 'banco-espera', 'norte'], [12, -1, 'jarros-agua-flor', 'norte'], [14, -1, 'placa-precos', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#7a4a6a' }),
        // 1: o corredor
        comodo('corredor', FL.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 11, 'lamparina-pendurada', 'leste'], [2, 18, 'rosas-na-parede', 'oeste'],
          [1, 9, 'passadeira', 'leste'],
        ]),
        // 2: a sala das coroas (as duas mesas de trançar)
        comodo('sala das coroas', FL.coroas, LADRILHO_CLARO, [
          [0, 0, 'coroas-flores'], [1, 0, 'coroas-flores'], [7, 0, 'vaso-grande'], [8, 0, 'rosas-na-parede'], [9, 0, 'prateleira-vasos'], [-1, 0, 'cesto-flores'],
          [0, 7, 'rolos-fio'], [-1, 3, 'balde-rosas'], [-1, 4, 'balde-rosas'], [-1, 6, 'jarros-agua-flor'],
          [3, 4, 'mesa-coroas'], [3, 5, 'banco', 'norte'], [11, 4, 'mesa-coroas'], [11, 5, 'banco', 'norte'],
          [0, -1, 'cesto-petalas', 'norte'], [2, -1, 'banco-comprido', 'norte'], [12, -1, 'cesto-flores', 'norte'], [14, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
        // 3: a sala das velas (uma vela por nome)
        comodo('sala das velas', FL.velas, PEDRA_CLARA, [
          [0, 0, 'tacho-cera'], [1, 0, 'castical'], [3, 0, 'prateleira-velas'], [6, 0, 'cesto-pavios'], [-1, 0, 'jarra-oleo'],
          [0, 3, 'mesa-cera', 'leste'], [1, 4, 'banco'], [-1, 3, 'velas-chao'], [-1, 4, 'velas-chao'],
          [0, -1, 'caixas-velhas', 'norte'], [-1, -1, 'bau-remendado', 'norte'],
        ]),
        // 4: a sala de secar as flores (e a escada do sótão)
        comodo('sala de secar as flores', FL.secar, TABUA_CLARA, [
          [3, 4, 'mesa-flores'],
          [0, 0, 'varal-ervas'], [3, 0, 'cesto-petalas'], [0, 3, 'varal-ervas', 'leste'], [-1, 3, 'cesto-flores'], [-1, 5, 'balde-agua'],
          [0, -1, 'cesto-flores', 'norte'], [-1, -1, 'rosas-na-parede', 'norte'],
        ]),
        // 5: a cozinha
        comodo('cozinha', FL.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'despensa'], [5, 0, 'panelas-penduradas'], [-1, 0, 'pilha-lenha'],
          [3, 6, 'mesa'], [2, 6, 'cadeira', 'leste'],
          [0, -1, 'cesto-legumes', 'norte'], [-2, -1, 'tanque-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#ecdce0' }),
        // 6: a latrina
        comodo('latrina', FL.latrina, LADRILHO_AZUL, [
          [3, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 7: a sala (os lenços bordados, o sofá, a mesa de arrumar flor)
        comodo('sala', FL.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [8, 0, 'afresco'], [10, 0, 'estante'], [13, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [0, 7, 'pilha-almofadas'], [3, 4, 'mesa-chas'], [5, 4, 'cadeira', 'oeste'],
          [10, 5, 'mesa-flores'], [10, 6, 'banco', 'norte'],
          [2, -1, 'cesto-flores', 'norte'], [4, -1, 'braseiro', 'norte'], [7, -1, 'comoda', 'norte'], [12, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [2, 3, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#ecdcd8' }),
        // 8: o quarto da Dona Pompônia
        comodo('quarto da Dona Pompônia', FL.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'vaso-girassol'], [-1, 0, 'cesto-flores'],
          [0, 3, 'bau-remendado', 'leste'], [-1, 3, 'cadeira-balanco', 'oeste'], [-1, 5, 'braseiro'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
        // 9: o quarto da neta
        comodo('quarto da neta', FL.neta, TABUA, [
          [0, 0, 'cama-crianca'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [-1, 0, 'cesto-brinquedos'],
          [0, 3, 'bau-viajante', 'leste'], [2, 5, 'mesa'], [2, 6, 'banco', 'norte'], [0, -1, 'boneca-pano', 'norte'],
        ]),
      ],
      semPorta: [[3, 1], [3, 4], [5, 7], [6, 7], [8, 9], [9, 7]],
    },
    {
      // O SÓTÃO: as flores secas de um ano inteiro e os baldes velhos
      nome: 'o sótão das flores',
      nivel: 1,
      w: 40,
      h: 11,
      parede: '#9a7a6a',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão das flores secas', FL.secas, TABUA_VELHA, [
          [0, 0, 'varal-ervas'], [3, 0, 'cesto-petalas'], [4, 0, 'cesto-flores'], [6, 0, 'janela-arco'], [8, 0, 'varal-ervas'],
          [0, 2, 'rosas-na-parede', 'leste'], [-1, 3, 'caixas-velhas'], [-1, 4, 'caixas-velhas'],
          [4, 4, 'mesa-flores'], [4, 5, 'banco', 'norte'],
          [0, -1, 'cesto-flores', 'norte'], [2, -1, 'balde-goteira', 'norte'], [8, -1, 'caixas-velhas', 'norte'], [10, -1, 'cesto-petalas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('sótão dos baldes velhos', FL.baldes, TABUA_ESCURA, [
          [0, 0, 'balde-rosas'], [1, 0, 'balde-rosas'], [3, 0, 'caixas-velhas'], [4, 0, 'caixas-velhas'], [6, 0, 'janela-arco'], [8, 0, 'escada-pintor'], [-1, 0, 'vaso-grande'],
          [0, 3, 'coroas-flores', 'leste'], [0, 4, 'coroas-flores', 'leste'], [5, 4, 'mesa-oficina'], [5, 5, 'banco', 'norte'],
          [0, -1, 'cesto-esquecidos', 'norte'], [3, -1, 'malas-viajantes', 'norte'], [6, -1, 'tabuas-empilhadas', 'norte'], [9, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, FL.quarto, 0, 1)],
  sentar: [lugar(0, FL.coroas, 3, 5)],
  mover: { 'dentro-flores-mortos': lugar(0, FL.coroas, 3, 4) },
  olhar: [
    olhe(0, FL.loja, 3, 0, 'As flores para os mortos: rosas, violetas e louro. A Dona Pompônia diz que cada flor quer dizer uma coisa. A violeta quer dizer: eu ainda lembro.'),
    olhe(0, FL.velas, 0, 3, 'A mesa das velas. A Dona Pompônia faz uma vela para cada nome. As velas sem nome ela faz mais compridas, para durar mais.'),
    olhe(0, FL.secar, 0, 0, 'As flores secando de cabeça para baixo. Seca devagar, e a flor dura o ano inteiro.'),
    olhe(0, FL.sala, 10, 5, 'Os lenços que a Dona Pompônia borda, com uma flor em cada um. Ela diz que quem chora num lenço bonito chora menos.'),
    olhe(1, FL.baldes, 0, 0, 'Num balde velho, um ramo de flores de papel pintadas à mão e um bilhete: PARA A DONA POMPÔNIA, QUE LEVA FLOR PARA TODO MUNDO E NINGUÉM LEVA PARA ELA.', { escondida: true }),
    olhe(0, FL.quarto, 1, 0, '', {
      abrir: { titulo: 'A cômoda da Dona Pompônia', tipo: 'gaveteiro', cor: '#7a4a6a', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos nichos', icone: 'pagina', texto: 'A lista dos nichos que ela visita, um por dia. Do lado de cada um, a flor que a pessoa gostava. Quando não sabe, escreve: MARGARIDA. Todo mundo gosta.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Sementes', icone: 'saco', texto: 'Um saquinho de sementes de violeta. Para plantar na beira da estrada, onde não tem dono.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Lenço bordado', icone: 'capa', texto: 'O primeiro lenço que ela bordou, torto. Ela nunca vendeu. Usa nos dias difíceis.' }] },
      ] },
    }),
  ],
};

// ================================================================ O POSTO DA PORTA ÁPIA (o Galba e os guardas)
// Na frente a sala do registro das saídas (ninguém sai sem o selo), a sala das bagagens revistadas e a sala dos
// selos; o corredor atravessa. No meio o arsenal, o refeitório dos guardas e a sala do capitão (com a escada da
// torre); no fundo o dormitório, a latrina e a cozinha. Em cima, a torre de vigia, a sala dos sinais e o quarto
// do vigia da noite.
const PO = {
  registro: [1, 21, 18, 28] as R,
  corredor: [1, 17, 40, 19] as R,
  bagagens: [20, 21, 29, 28] as R,
  selos: [31, 21, 40, 28] as R,
  arsenal: [1, 8, 12, 15] as R,
  refeitorio: [14, 8, 30, 15] as R,
  capitao: [32, 8, 40, 15] as R,
  dormitorio: [1, 1, 14, 6] as R,
  latrina: [16, 1, 22, 6] as R,
  cozinha: [24, 1, 40, 6] as R,
  vigia: [1, 1, 13, 10] as R,
  sinais: [15, 1, 28, 10] as R,
  torre: [30, 1, 40, 10] as R,
};
const POSTO_PORTA: Planta = {
  porta: 10,
  parede: '#b8b0a0',
  paredeEstilo: 'pedra',
  escadas: [{ x: 40, y: 8, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'o posto da porta',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala do registro das saídas
        comodo('sala do registro das saídas', PO.registro, PEDRA, [
          [0, 0, 'registro-saidas'], [1, 0, 'arquivo-processos'], [3, 0, 'selo-lei-parede'], [5, 0, 'janela-arco'], [12, 0, 'arquivo-gaveteiro'], [-3, 0, 'estandarte'], [-1, 0, 'lancas-posto'],
          [3, 3, 'balcao'], [11, 3, 'mesa-registro'], [11, 4, 'cadeira', 'norte'], [0, 3, 'escudo-guarda', 'leste'], [-1, 1, 'suporte-armas', 'oeste'], [0, 5, 'cesto-roupa', 'leste'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'banco-espera', 'norte'], [-6, -1, 'pilha-rolos', 'norte'], [-4, -1, 'malas-viajantes', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#9a9488' }),
        // 1: o corredor
        comodo('corredor', PO.corredor, PEDRA_ESCURA, [
          [0, 0, 'estandarte'], [-1, 0, 'vaso-grande'], [11, 0, 'lamparina-pendurada'], [27, 0, 'lamparina-pendurada'], [0, -1, 'banco-espera', 'norte'], [15, -1, 'lamparina-pendurada', 'norte'],
          [14, 1, 'passadeira'],
        ]),
        // 2: a sala das bagagens revistadas
        comodo('sala das bagagens revistadas', PO.bagagens, TABUA_VELHA, [
          [0, 0, 'malas-viajantes'], [1, 0, 'caixas-velhas'], [-2, 0, 'tabuas-empilhadas'],
          [3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'], [-1, 3, 'sela'], [-1, 5, 'vaso-grande'],
          [0, -1, 'sacos-grao', 'norte'], [1, -1, 'barril', 'norte'], [-1, -1, 'rolos-corda', 'norte'],
        ]),
        // 3: a sala dos selos
        comodo('sala dos selos', PO.selos, PEDRA_CLARA, [
          [0, 0, 'arquivo-gaveteiro'], [2, 0, 'selo-lei-parede'], [-2, 0, 'prateleira-tinteiros'],
          [0, 3, 'arquivo-processos', 'leste'], [3, 3, 'mesa-selos'], [3, 4, 'cadeira', 'norte'], [-1, 3, 'estandarte'],
          [0, -1, 'caixote-livros', 'norte'], [2, -1, 'banco-espera', 'norte'], [-3, -1, 'pilha-rolos', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 4: o arsenal
        comodo('arsenal do posto', PO.arsenal, PEDRA_ESCURA, [
          [0, 0, 'lancas-posto'], [1, 0, 'suporte-armas'], [2, 0, 'suporte-escudo'], [-3, 0, 'manequim-armadura'], [-2, 0, 'escudo-guarda'], [-1, 0, 'armadura-brutus'],
          [0, 3, 'suporte-armas', 'leste'], [0, 4, 'pedra-afiar-mo', 'leste'], [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
          [0, -1, 'bau-pecas', 'norte'], [1, -1, 'pesos-pedra', 'norte'], [-2, -1, 'rolos-corda', 'norte'], [-1, -1, 'barril', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#7a7870' }),
        // 5: o refeitório dos guardas
        comodo('refeitório dos guardas', PO.refeitorio, TABUA, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'jarra-oleo'], [7, 0, 'afresco'], [8, 0, 'estandarte'], [-1, 0, 'anforas-vinho'],
          [3, 3, 'mesa-comprida'], [4, 2, 'banco'], [4, 4, 'banco'], [9, 3, 'mesa-comprida'], [10, 2, 'banco'], [10, 4, 'banco'],
          [-1, 3, 'braseiro'], [-1, 4, 'caixas-velhas'], [-1, 5, 'caixas-velhas'],
          [0, -1, 'barril', 'norte'], [1, -1, 'cesto-paes', 'norte'], [-2, -1, 'barril', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ]),
        // 6: a sala do capitão (e a escada da torre)
        comodo('sala do capitão', PO.capitao, MOSAICO_ESCURO, [
          [0, 0, 'arquivo-processos'], [2, 0, 'selo-lei-parede'], [4, 0, 'janela-arco'], [-3, 0, 'estandarte'],
          [0, 3, 'bau-pecas', 'leste'], [3, 3, 'escrivaninha'], [3, 2, 'cadeira'], [-1, 3, 'suporte-escudo'], [-1, 4, 'escudo-guarda'],
          [0, -1, 'vaso-grande', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [-1, -1, 'lancas-posto', 'norte'],
        ]),
        // 7: o dormitório dos guardas
        comodo('dormitório dos guardas', PO.dormitorio, TABUA_VELHA, [
          [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
          [0, 0, 'catre-guarda'], [2, 0, 'catre-guarda'], [4, 0, 'catre-guarda'], [6, 0, 'janela-arco'], [8, 0, 'catre-guarda'], [10, 0, 'catre-guarda'], [12, 0, 'catre-guarda'],
          [0, 3, 'escudo-guarda', 'leste'],
          [0, -1, 'bau-viajante', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [-2, -1, 'comoda', 'norte'],
        ]),
        // 8: a latrina
        comodo('latrina', PO.latrina, LADRILHO_AZUL, [
          [3, 2, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'balde-agua'], [-1, 2, 'ganchos-toalha', 'oeste'],
        ], { paredeEstilo: 'azulejo', parede: '#d8dcdc' }),
        // 9: a cozinha do posto
        comodo('cozinha', PO.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'caldeirao-sopa'], [3, 0, 'panelas-penduradas'], [5, 0, 'despensa'], [8, 0, 'forno-pedra'], [11, 0, 'pilha-lenha'], [-2, 0, 'sacos-grao'], [-1, 0, 'barril'],
          [-1, 2, 'anforas-vinho'], [10, 3, 'mesa'], [10, 4, 'banco', 'norte'],
          [-4, -1, 'cesto-paes', 'norte'], [-2, -1, 'tanque-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0dcd0' }),
      ],
      semPorta: [[7, 5], [7, 8], [8, 9], [9, 6], [5, 6], [2, 3]],
    },
    {
      // EM CIMA: a torre de vigia (a estrada inteira indo embora), a sala dos sinais e o quarto do vigia da noite
      nome: 'a torre de vigia',
      nivel: 1,
      w: 42,
      h: 12,
      parede: '#a8a090',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('quarto do vigia da noite', PO.vigia, TABUA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'janela-arco'], [8, 0, 'cama'], [9, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [0, 4, 'bau-viajante', 'leste'], [-1, 2, 'barril', 'oeste'], [5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [4, 6, 'tapete'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'braseiro', 'norte'], [5, -1, 'prateleira-vasos', 'norte'], [-2, -1, 'escudo-guarda', 'norte'], [-1, -1, 'lancas-posto', 'norte'],
        ]),
        comodo('sala dos sinais', PO.sinais, PEDRA, [
          [0, 0, 'estandarte'], [1, 0, 'bandeira-verde'], [3, 0, 'janela-arco'], [5, 0, 'sino-leilao'], [7, 0, 'jarros-oleo'], [8, 0, 'pilha-lenha'], [-2, 0, 'braseiro-pedras'], [-1, 0, 'tocheiro'],
          [0, 2, 'estandarte', 'leste'], [-1, 2, 'suporte-escudo'], [5, 4, 'mesa-mapa'], [5, 3, 'banco'],
          [0, -1, 'rolos-corda', 'norte'], [1, -1, 'pilha-lenha', 'norte'], [2, -1, 'jarros-oleo', 'norte'], [4, -1, 'caixas-velhas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [-2, -1, 'sacos-grao', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        comodo('torre de vigia', PO.torre, PEDRA_CLARA, [
          [0, 0, 'janela-arco'], [2, 0, 'janela-arco'], [5, 0, 'janela-arco'], [7, 0, 'sino-leilao'], [-2, 0, 'tocheiro'], [-1, 0, 'estandarte'],
          [0, 2, 'banco-comprido', 'leste'], [4, 4, 'mesa-mapa'], [3, 5, 'cadeira', 'leste'], [-1, 3, 'suporte-armas'], [-1, 4, 'cesto-roupa'],
          [0, -1, 'lancas-posto', 'norte'], [1, -1, 'escudo-guarda', 'norte'], [3, -1, 'bau-pecas', 'norte'], [5, -1, 'braseiro', 'norte'], [-3, -1, 'rolos-corda', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(1, PO.vigia, 0, 1)],
  sentar: [lugar(0, PO.refeitorio, 4, 4)],
  mover: { 'dentro-posto-porta': lugar(0, PO.selos, 3, 3) },
  olhar: [
    olhe(0, PO.registro, 0, 0, 'O livro das saídas. Cada linha tem um nome, um destino e um selo. Tem uma coluna para escrever VOLTEI. Quase ninguém escreve.'),
    olhe(0, PO.bagagens, 3, 3, 'A mesa de revistar as bagagens. A Lei manda procurar livros. O Galba abre a mala, olha para o outro lado e fecha.'),
    olhe(0, PO.arsenal, 0, 0, 'As lanças do posto, bem polidas. Nenhuma foi usada. O Galba diz que lança de porta serve para apontar o caminho.'),
    olhe(0, PO.dormitorio, 0, 0, 'Os catres dos guardas. Num deles, riscado na madeira: QUANTO FALTA PARA A FOLGA. Embaixo, um monte de risquinhos.'),
    olhe(1, PO.torre, 4, 4, 'Da torre se vê a estrada inteira indo embora, reta, até sumir. Virando para trás, lá no alto da cidade, a luz do Observatório.'),
    olhe(1, PO.vigia, 5, 4, 'A mesa do vigia da noite. Uma lista do que passou pela estrada de madrugada: uma carroça, um cachorro, uma coruja que brilhava.', { escondida: true }),
    olhe(0, PO.capitao, 0, 3, '', {
      abrir: { titulo: 'O baú do capitão', tipo: 'bau', cor: '#5a5a64', partes: [
        { nome: 'em cima', itens: [{ nome: 'Regulamento da Porta', icone: 'pagina', texto: 'O regulamento: ninguém sai sem selo. Na margem, a letra do Galba: E QUEM ENTRA? Ninguém respondeu.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Carta de casa', icone: 'pagina', texto: 'Uma carta da mãe de um guarda: VOLTA PARA O JANTAR DE DOMINGO. Ele guarda aqui porque tem vergonha de deixar no catre.' }] },
      ] },
    }),
  ],
};

// ================================================================ A POUSADA DA ÚLTIMA MILHA (a Márcia)
// Na frente a recepção (o livro dos viajantes, a escada dos quartos) e o salão da sopa; o corredor atravessa. No
// meio a cozinha, a sala de jantar da casa e o quarto da Márcia; no fundo a despensa, o lavatório dos banhos de
// bacia e a sala das coisas esquecidas. Em cima, os quartos dos viajantes.
const PM = {
  recepcao: [1, 21, 14, 28] as R,
  salao: [16, 21, 38, 28] as R,
  corredor: [1, 17, 38, 19] as R,
  cozinha: [1, 8, 12, 15] as R,
  jantar: [14, 8, 26, 15] as R,
  quarto: [28, 8, 38, 15] as R,
  despensa: [1, 1, 10, 6] as R,
  lavatorio: [12, 1, 20, 6] as R,
  esquecidos: [22, 1, 38, 6] as R,
  patamar: [1, 15, 10, 28] as R,
  corredorCima: [1, 11, 38, 13] as R,
  familias: [12, 15, 24, 28] as R,
  mercadores: [26, 15, 38, 28] as R,
  grande: [1, 1, 20, 9] as R,
  tarde: [22, 1, 38, 9] as R,
};
const POUSADA_MILHA: Planta = {
  porta: 7,
  parede: '#e4d4b4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 1, y: 21, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a pousada',
      w: 40,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção (e a escada dos quartos)
        comodo('recepção da pousada', PM.recepcao, XADREZ, [
          [2, 0, 'chaves-quartos'], [10, 0, 'janela-arco'], [-2, 0, 'malas-viajantes'], [-1, 0, 'vaso-grande'],
          [0, 2, 'pilha-almofadas', 'leste'], [0, 4, 'cesto-roupa', 'leste'], [3, 3, 'balcao'], [9, 3, 'mesa-pousada'], [9, 4, 'banco', 'norte'], [0, 5, 'placa-precos', 'leste'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'vaso-grande', 'norte'], [-4, -1, 'barril', 'norte'], [-3, -1, 'cesto-flores', 'norte'], [-2, -1, 'rolos-corda', 'norte'], [-1, -1, 'sela', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#9a6a44' }),
        // 1: o salão da sopa
        comodo('salão da sopa', PM.salao, TABUA_ESCURA, [
          [0, 0, 'lareira-taverna'], [2, 0, 'caldeirao-sopa'], [4, 0, 'quadro-vinhos'], [6, 0, 'janela-arco'], [-7, 0, 'prateleira-vasos'], [-4, 0, 'janela-arco'], [-2, 0, 'barril'], [-1, 0, 'anforas-vinho'],
          [3, 3, 'mesa-comprida'], [4, 2, 'banco'], [4, 4, 'banco'], [8, 4, 'mesa-familia'], [8, 3, 'banco'], [8, 5, 'banco'], [15, 3, 'mesa'], [15, 2, 'banco'], [15, 4, 'banco'],
          [-1, 3, 'anforas-vinho'],
          [0, -1, 'pilha-lenha', 'norte'], [2, -1, 'banco-comprido', 'norte'], [8, -1, 'cesto-paes', 'norte'], [-8, -1, 'vaso-grande', 'norte'], [-3, -1, 'banco-comprido', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 2: o corredor
        comodo('corredor', PM.corredor, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [12, 0, 'lamparina-pendurada'], [26, 0, 'lamparina-pendurada'], [10, 1, 'passadeira'], [14, -1, 'banco-espera', 'norte'],
        ]),
        // 3: a cozinha
        comodo('cozinha', PM.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'caldeirao-sopa'], [8, 0, 'forno-pao'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 5, 'sacos-grao'], [3, 4, 'mesa-pratos'], [3, 5, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [1, -1, 'barril', 'norte'], [-2, -1, 'cesto-paes', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8dcc8' }),
        // 4: a sala de jantar da casa
        comodo('sala de jantar', PM.jantar, MOSAICO, [
          [0, 0, 'comoda'], [5, 0, 'afresco'], [6, 0, 'prateleira-vasos'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa-comprida'], [4, 2, 'banco'], [6, 2, 'banco'], [5, 4, 'banco'], [-1, 3, 'barril'], [-1, 4, 'anforas-vinho'], [0, 5, 'vaso-grande'],
          [0, -1, 'braseiro', 'norte'], [-3, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d8c0' }),
        // 5: o quarto da Márcia
        comodo('quarto da Márcia', PM.quarto, TABUA_CLARA, [
          [0, 0, 'cama-grande'], [2, 0, 'comoda'], [5, 0, 'janela-arco'], [-2, 0, 'espelho-bronze'], [-1, 0, 'vaso-grande'],
          [1, 2, 'tapete'], [-1, 3, 'bau-viajante', 'oeste'], [-1, 5, 'braseiro'], [4, 4, 'mesa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'comoda', 'norte'], [-1, -1, 'cadeira-balanco', 'norte'],
        ]),
        // 6: a despensa
        comodo('despensa', PM.despensa, TERRA, [
          [4, 3, 'mesa'],
          [0, 0, 'despensa'], [2, 0, 'sacos-grao'], [3, 0, 'sacos-grao'], [5, 0, 'barril'], [6, 0, 'barril'], [-1, 0, 'anforas-vinho'],
          [0, 3, 'cesto-legumes', 'leste'], [-1, 2, 'jarros-oleo'], [0, -1, 'caixas-velhas', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        // 7: o lavatório dos banhos de bacia
        comodo('lavatório dos banhos de bacia', PM.lavatorio, LADRILHO_AZUL, [
          [4, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'balde-agua'], [-1, 2, 'ganchos-toalha', 'oeste'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d8e0e4' }),
        // 8: a sala das coisas esquecidas
        comodo('sala das coisas esquecidas', PM.esquecidos, TABUA_VELHA, [
          [0, 0, 'malas-viajantes'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [4, 0, 'cesto-esquecidos'], [6, 0, 'janela-arco'], [8, 0, 'prateleira-miniaturas'], [10, 0, 'sela'], [11, 0, 'botas-auriga'], [12, 0, 'cesto-brinquedos'], [13, 0, 'boneca-pano'], [-1, 0, 'estandarte'],
          [-1, 2, 'comoda', 'oeste'], [10, 3, 'mesa-oficina'],
          [6, -1, 'rolos-corda', 'norte'], [-3, -1, 'pilha-rolos', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
      ],
      semPorta: [[4, 5], [6, 7], [7, 8], [7, 3], [8, 5]],
    },
    {
      // EM CIMA: os quartos dos viajantes
      nome: 'os quartos dos viajantes',
      nivel: 1,
      w: 40,
      h: 30,
      parede: '#d8c8a8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [1],
      larguraPrincipal: 3,
      comodos: [
        comodo('patamar da escada', PM.patamar, TABUA, [
          [0, 0, 'cesto-roupa'], [-1, 0, 'vaso-grande'], [0, 3, 'bauleiros', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [0, 9, 'banco-espera', 'leste'],
          [-1, 3, 'barril'], [-1, 4, 'balde-agua'], [-1, 6, 'lamparina-pendurada', 'oeste'], [-1, 8, 'jarros-agua-flor'], [-1, 10, 'chaves-quartos', 'oeste'], [-1, 11, 'balde-agua'],
          [4, 7, 'banco'], [4, 8, 'mesa'], [4, 9, 'banco', 'norte'],
          [0, -1, 'cesto-flores', 'norte'], [2, -1, 'vaso-grande', 'norte'], [-2, -1, 'caixas-velhas', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('corredor dos viajantes', PM.corredorCima, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [20, 0, 'lamparina-pendurada'], [14, 1, 'passadeira'], [10, -1, 'lamparina-pendurada', 'norte'], [24, -1, 'lamparina-pendurada', 'norte'],
        ]),
        comodo('quarto das famílias', PM.familias, TABUA_CLARA, [
          [0, 0, 'cama-grande'], [2, 0, 'cama'], [3, 0, 'cama-crianca'], [-3, 0, 'bercinho'], [-2, 0, 'cama-grande'],
          [0, 4, 'bau-viajante', 'leste'], [0, 6, 'cesto-brinquedos', 'leste'], [-1, 4, 'comoda', 'oeste'], [-1, 7, 'cadeira-balanco', 'oeste'],
          [4, 6, 'banco'], [5, 6, 'mesa-familia'], [7, 6, 'banco'], [5, 8, 'tapete'],
          [0, -2, 'camas-viajantes', 'norte'], [2, -2, 'cama', 'norte'], [5, -1, 'cesto-roupa', 'norte'], [-2, -2, 'camas-viajantes', 'norte'],
        ]),
        comodo('quarto dos mercadores', PM.mercadores, TABUA, [
          [0, 0, 'cama-hospedaria'], [1, 0, 'comoda'], [3, 0, 'cama-hospedaria'], [-4, 0, 'comoda'], [-2, 0, 'cama-hospedaria'], [-1, 0, 'cama-hospedaria'],
          [0, 5, 'malas-viajantes', 'leste'], [0, 7, 'sacos-grao', 'leste'], [-1, 5, 'barril'], [-1, 7, 'caixas-velhas'], [-1, 8, 'caixas-velhas'],
          [5, 5, 'banco'], [5, 6, 'mesa'], [5, 7, 'banco', 'norte'], [8, 6, 'pilha-rolos'],
          [0, -2, 'cama-hospedaria', 'norte'], [2, -2, 'cama-hospedaria', 'norte'], [4, -2, 'cama-hospedaria', 'norte'], [-3, -2, 'cama-hospedaria', 'norte'], [-1, -2, 'cama-hospedaria', 'norte'],
        ]),
        comodo('quarto grande dos viajantes', PM.grande, TABUA_ESCURA, [
          [0, 0, 'camas-viajantes'], [3, 0, 'camas-viajantes'], [6, 0, 'camas-viajantes'], [9, 0, 'janela-arco'], [11, 0, 'camas-viajantes'], [14, 0, 'camas-viajantes'], [-1, 0, 'bauleiros'],
          [-1, 3, 'braseiro'], [9, 4, 'mesa'], [9, 5, 'banco', 'norte'],
          [0, -2, 'camas-viajantes', 'norte'], [3, -2, 'camas-viajantes', 'norte'], [13, -2, 'camas-viajantes', 'norte'], [16, -2, 'camas-viajantes', 'norte'],
        ]),
        comodo('quarto dos que chegam tarde', PM.tarde, TABUA_ROXA, [
          [0, 0, 'cama-hospedaria'], [2, 0, 'cama-hospedaria'], [4, 0, 'cama-hospedaria'], [6, 0, 'janela-arco'], [8, 0, 'cama-hospedaria'], [10, 0, 'cama-hospedaria'], [12, 0, 'cama-hospedaria'], [14, 0, 'cama-hospedaria'], [-1, 0, 'vaso-grande'],
          [0, 3, 'pilha-almofadas', 'leste'], [-1, 3, 'bau-viajante', 'oeste'], [-1, 5, 'cesto-roupa'], [8, 4, 'mesa'], [8, 5, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [-3, -1, 'banco-comprido', 'norte'],
        ]),
      ],
      semPorta: [[0, 2], [2, 3], [4, 5]],
    },
  ],
  camas: [lugar(0, PM.quarto, 0, 1)],
  sentar: [lugar(0, PM.salao, 4, 4)],
  mover: { 'dentro-pousada-milha': lugar(0, PM.recepcao, 9, 3) },
  olhar: [
    olhe(0, PM.salao, 2, 0, 'A sopa da Márcia ferve o dia inteiro. Quem chega de noite também come. Quem não pode pagar conta uma história.'),
    olhe(0, PM.esquecidos, 4, 0, 'O cesto das coisas que os viajantes esqueceram: um pente, uma sandália, um mapa sem nenhuma cidade desenhada.'),
    olhe(0, PM.lavatorio, 3, 0, 'As bacias do banho. A água vem quente da cozinha, um balde de cada vez. Quem chega da estrada fica uma hora aqui.'),
    olhe(1, PM.grande, 0, 1, 'Nas camas dos viajantes, cada travesseiro tem bordado o nome de uma cidade. Cápua, Nápoles, Brindisi. Um não tem nome: só um ponto de interrogação.'),
    olhe(1, PM.tarde, 0, 3, 'Este quarto nunca tranca. A Márcia diz que quem chega tarde já sofreu demais na estrada.'),
    olhe(0, PM.quarto, -1, 3, '', {
      abrir: { titulo: 'O baú da Márcia', tipo: 'bau', cor: '#8a5a3a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Caderno das histórias', icone: 'pagina', texto: 'As histórias que os viajantes contam, uma por página. A Márcia anota tudo, até as que ela não acredita. Principalmente essas.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Moeda estrangeira', icone: 'moeda', texto: 'Uma moeda que ninguém em Roma conhece. De um lado, uma roda dentada. Do outro, nada.' }] },
      ] },
    }),
  ],
};

// ================================================================ O TÚMULO DOS GLADIADORES (o Crixo vem todo dia)
// Na frente o pórtico dos elmos; a galeria dos nomes raspados atravessa. No meio a sala da lápide sem nome, entre
// a câmara dos reciários e a dos mirmilões (com a escada da cripta); no fundo a sala das coroas de ferro, a sala
// onde o Crixo conversa com os amigos e o quarto do guardião. Embaixo, a cripta. Quieto e respeitoso.
const TG = {
  portico: [9, 21, 40, 28] as R,
  galeria: [1, 17, 40, 19] as R,
  lapide: [14, 8, 27, 15] as R,
  reciarios: [1, 8, 12, 15] as R,
  mirmiloes: [29, 8, 40, 15] as R,
  coroas: [1, 1, 10, 6] as R,
  amigos: [12, 1, 27, 6] as R,
  guardiao: [29, 1, 40, 6] as R,
  latrina: [1, 21, 7, 28] as R,
  armas: [1, 1, 12, 10] as R,
  semNome: [14, 1, 22, 10] as R,
  juntos: [24, 1, 40, 10] as R,
};
const TUMBA_GLADIADORES: Planta = {
  porta: 24,
  parede: '#d8ccb4',
  paredeEstilo: 'pedra',
  escadas: [{ x: 40, y: 8, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'o túmulo',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o pórtico dos elmos
        comodo('pórtico dos elmos', TG.portico, MARMORE, [
          [0, 0, 'elmos-votivos'], [1, 0, 'elmos-votivos'], [2, 0, 'elmos-votivos'], [3, 0, 'elmos-votivos'], [4, 0, 'elmos-votivos'], [5, 0, 'elmos-votivos'], [6, 0, 'elmos-votivos'], [7, 0, 'elmos-votivos'], [8, 0, 'elmos-votivos'], [9, 0, 'elmos-votivos'],
          [-10, 0, 'elmos-votivos'], [-9, 0, 'elmos-votivos'], [-8, 0, 'elmos-votivos'], [-7, 0, 'elmos-votivos'], [-6, 0, 'elmos-votivos'], [-5, 0, 'elmos-votivos'], [-4, 0, 'elmos-votivos'], [-3, 0, 'elmos-votivos'], [-2, 0, 'elmos-votivos'], [-1, 0, 'elmos-votivos'],
          [0, 2, 'vaso-grande', 'leste'], [0, 3, 'coroa-ferro', 'leste'], [0, 5, 'cesto-flores', 'leste'], [-1, 2, 'vaso-grande'], [-1, 3, 'coroa-palmas'], [-1, 5, 'cesto-flores'],
          [6, 4, 'banco-marmore'], [-9, 4, 'banco-marmore'],
          [0, -1, 'tocheiro-tumba', 'norte'], [1, -1, 'velas-mortos', 'norte'], [3, -1, 'tocheiro-tumba', 'norte'], [6, -1, 'tocheiro-tumba', 'norte'], [9, -1, 'tocheiro-tumba', 'norte'],
          [-10, -1, 'tocheiro-tumba', 'norte'], [-7, -1, 'tocheiro-tumba', 'norte'], [-4, -1, 'tocheiro-tumba', 'norte'], [-2, -1, 'velas-mortos', 'norte'], [-1, -1, 'tocheiro-tumba', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#e0d8c4' }),
        // 1: a galeria dos nomes raspados
        comodo('galeria dos nomes raspados', TG.galeria, MARMORE_CINZA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [12, 0, 'relevo-na-parede'], [27, 0, 'relevo-na-parede'], [7, -1, 'lamparina-pendurada', 'norte'], [14, 1, 'passadeira'],
        ]),
        // 2: a sala da lápide sem nome
        comodo('sala da lápide sem nome', TG.lapide, MARMORE, [
          [3, 2, 'altar'],
          [0, 0, 'tocheiro-tumba'], [1, 0, 'velas-mortos'], [2, 0, 'coroas-flores'], [3, 0, 'lapide-sem-nome'], [4, 0, 'coroas-flores'], [-4, 0, 'elmos-votivos'], [-3, 0, 'elmos-votivos'], [-2, 0, 'velas-mortos'], [-1, 0, 'tocheiro-tumba'],
          [0, 2, 'coroa-ferro', 'leste'], [-1, 2, 'coroa-palmas'], [0, 5, 'vaso-grande', 'leste'], [-1, 5, 'vaso-grande'],
          [0, -1, 'banco-marmore', 'norte'], [3, -1, 'cesto-flores', 'norte'], [-4, -1, 'cesto-flores', 'norte'], [-2, -1, 'banco-marmore', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#e8e0cc' }),
        // 3: a câmara dos reciários (os da rede)
        comodo('câmara dos reciários', TG.reciarios, PEDRA_CLARA, [
          [3, 4, 'altar'],
          [0, 0, 'tocheiro-tumba'], [1, 0, 'nichos-urnas'], [-4, 0, 'nichos-urnas'], [-2, 0, 'tocheiro-tumba'], [-1, 0, 'lamparina-votiva'],
          [0, 3, 'bastidor-rede', 'leste'], [0, 5, 'velas-mortos', 'leste'], [-1, 2, 'coroa-ferro'], [-1, 5, 'vaso-grande'],
          [0, -1, 'banco-marmore', 'norte'], [-2, -1, 'lamparina-votiva', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 4: a câmara dos mirmilões (e a escada da cripta)
        comodo('câmara dos mirmilões', TG.mirmiloes, PEDRA_CLARA, [
          [4, 4, 'altar'],
          [0, 0, 'tocheiro-tumba'], [1, 0, 'nichos-urnas'], [-5, 0, 'elmos-votivos'], [-4, 0, 'tocheiro-tumba'], [-2, 0, 'lamparina-votiva'],
          [-1, 3, 'suporte-escudo'], [-1, 4, 'elmos-votivos'], [0, 5, 'vaso-grande', 'leste'],
          [0, -1, 'banco-marmore', 'norte'], [-4, -1, 'nichos-urnas', 'norte'], [-2, -1, 'velas-mortos', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 5: a sala das coroas de ferro
        comodo('sala das coroas de ferro', TG.coroas, PEDRA, [
          [4, 3, 'tocheiro-tumba'],
          [0, 0, 'coroa-ferro'], [1, 0, 'coroa-ferro'], [3, 0, 'coroa-palmas'], [4, 0, 'coroa-palmas'], [-3, 0, 'coroas-flores'], [-1, 0, 'tocheiro-tumba'],
          [0, 3, 'prateleira-exvotos', 'leste'], [-1, 3, 'estandarte'],
          [0, -1, 'caixas-velhas', 'norte'], [-2, -1, 'velas-mortos', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
        // 6: a sala onde o Crixo conversa com os amigos
        comodo('sala dos amigos do Crixo', TG.amigos, MARMORE_CINZA, [
          [6, 3, 'altar'],
          [0, 0, 'banco-marmore'], [3, 0, 'relevo-na-parede'], [5, 0, 'tocheiro-tumba'], [6, 0, 'nichos-urnas'], [8, 0, 'nichos-urnas'], [-5, 0, 'lamparina-votiva'], [-3, 0, 'banco-marmore'], [-1, 0, 'tocheiro-tumba'],
          [0, 3, 'coroa-palmas', 'leste'],
          [0, -1, 'cesto-flores', 'norte'], [1, -1, 'vaso-grande', 'norte'], [-2, -1, 'vaso-grande', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        // 7: o quarto do guardião do túmulo
        comodo('quarto do guardião', TG.guardiao, TABUA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [-2, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [3, 2, 'banco'], [3, 3, 'mesa'], [-1, 3, 'bau-remendado', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'braseiro', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 8: a latrina
        comodo('latrina', TG.latrina, LADRILHO_AZUL, [
          [3, 4, 'banco-banho'],
          [0, 0, 'vaso-grande'], [0, 3, 'tanque-agua', 'leste'], [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'balde-agua'], [-1, 4, 'cesto-roupa'],
          [0, -1, 'latrina', 'norte'], [3, -1, 'bacia-barbeiro', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce0dc' }),
      ],
      semPorta: [[8, 0], [5, 6], [6, 7], [6, 3]],
    },
    {
      // EMBAIXO: a cripta (as armas deixadas, os sem nome, os que lutaram juntos)
      nome: 'a cripta dos gladiadores',
      nivel: -1,
      w: 42,
      h: 12,
      parede: '#6a5e50',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('sala das armas deixadas', TG.armas, PEDRA_ESCURA, [
          [0, 0, 'suporte-armas'], [1, 0, 'suporte-escudo'], [3, 0, 'manequim-armadura'], [5, 0, 'tocheiro-tumba'], [7, 0, 'suporte-armas'], [8, 0, 'suporte-escudo'], [-1, 0, 'escudo-guarda'],
          [0, 4, 'escudo-guarda', 'leste'], [0, 5, 'lamparina-votiva', 'leste'], [5, 4, 'banco-marmore'], [-1, 2, 'velas-mortos'],
          [0, -1, 'nichos-urnas', 'norte'], [3, -1, 'nichos-urnas', 'norte'], [7, -1, 'nichos-urnas', 'norte'], [-1, -1, 'tocheiro-tumba', 'norte'],
        ]),
        comodo('cripta dos sem nome', TG.semNome, PEDRA_ESCURA, [
          [3, 4, 'altar'],
          [0, 0, 'nichos-urnas'], [3, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [-1, 0, 'lamparina-votiva'],
          [0, -1, 'nichos-urnas', 'norte'], [3, -1, 'nichos-urnas', 'norte'], [6, -1, 'nichos-urnas', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
        comodo('cripta dos que lutaram juntos', TG.juntos, PEDRA, [
          [0, 0, 'nichos-urnas'], [3, 0, 'nichos-urnas'], [6, 0, 'nichos-urnas'], [9, 0, 'nichos-urnas'], [12, 0, 'nichos-urnas'], [-1, 0, 'tocheiro-tumba'],
          [6, 4, 'velas-mortos'], [7, 4, 'altar'], [9, 4, 'velas-mortos'], [-1, 3, 'lamparina-votiva'], [-1, 4, 'lamparina-votiva'],
          [0, -1, 'nichos-urnas', 'norte'], [3, -1, 'nichos-urnas', 'norte'], [6, -1, 'nichos-urnas', 'norte'], [9, -1, 'nichos-urnas', 'norte'], [-1, -1, 'tocheiro-tumba', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, TG.guardiao, 0, 1)],
  sentar: [lugar(0, TG.amigos, -3, 0)],
  mover: { 'dentro-tumba-gladiadores': lugar(0, TG.lapide, 3, 0) },
  olhar: [
    olhe(0, TG.portico, 0, 0, 'Os elmos dos gladiadores, um do lado do outro. Cada um foi trazido por um amigo. O Crixo sabe de quem é cada um.'),
    olhe(0, TG.galeria, 12, 0, 'A Lei mandou raspar os nomes da parede. Mas a pedra guarda a sombra das letras. Com a luz de lado, ainda dá para ler.'),
    olhe(0, TG.amigos, 0, 0, 'O banco onde o Crixo senta todo dia. Ele conversa baixinho com os amigos. Às vezes ri sozinho de uma história antiga.'),
    olhe(0, TG.coroas, 0, 0, 'As coroas de ferro das vitórias. O Crixo diz que a vitória mais difícil não ganhava coroa nenhuma: era voltar para casa.'),
    olhe(1, TG.juntos, 7, 4, 'No altar da cripta, uma espada de madeira: a que se dava ao gladiador quando ele ficava livre. Do lado, escrito: PARA TODOS.', { escondida: true }),
    olhe(0, TG.guardiao, -1, 3, '', {
      abrir: { titulo: 'O baú do guardião', tipo: 'bau', cor: '#6a5a4a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Caderno das flores', icone: 'pagina', texto: 'Quem deixa a flor nova na lápide toda manhã? O guardião anotou: NÃO SEI. CHEGA ANTES DE MIM. Embaixo, outro dia: AINDA NÃO SEI.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Pano de polir', icone: 'capa', texto: 'O pano de polir os elmos. O guardião passa em todos, um por um, toda semana.' }] },
      ] },
    }),
  ],
};

// ================================================================ O LAPIDÁRIO DO ÁPIO (que grava os nomes)
// Embaixo a oficina: na frente a oficina de gravar (a pedra que ficou pela metade) e a sala das lápides prontas; o
// corredor atravessa. Atrás o depósito dos blocos, a sala de serrar e a de polir; um corredor dos fundos sobe até
// a sala dos moldes das letras, a cozinha e a latrina, e tem a escada. Em cima a casa do Ápio: a sala, o quarto
// dele, a sala de jantar, o quarto do aprendiz e a sala onde ele grava de novo os nomes que a Lei mandou raspar.
const LP = {
  oficina: [1, 21, 24, 28] as R,
  prontas: [26, 21, 38, 28] as R,
  corredor: [1, 17, 38, 19] as R,
  fundos: [14, 1, 16, 15] as R,
  deposito: [1, 8, 12, 15] as R,
  serrar: [18, 8, 27, 15] as R,
  polir: [29, 8, 38, 15] as R,
  moldes: [1, 1, 12, 6] as R,
  cozinha: [18, 1, 27, 6] as R,
  latrina: [29, 1, 38, 6] as R,
  cima: [14, 1, 16, 16] as R,
  sala: [1, 1, 12, 8] as R,
  quarto: [1, 10, 12, 16] as R,
  jantar: [18, 1, 27, 8] as R,
  aprendiz: [18, 10, 27, 16] as R,
  nomes: [29, 1, 38, 16] as R,
};
const LAPIDARIO: Planta = {
  porta: 12,
  parede: '#c8c4bc',
  paredeEstilo: 'pedra',
  escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a oficina do lapidário',
      w: 40,
      h: 30,
      larguraDasPortas: 3,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a oficina de gravar
        comodo('oficina de gravar', LP.oficina, PEDRA_CLARA, [
          [0, 0, 'lapides-prontas'], [1, 0, 'lapides-prontas'], [3, 0, 'cinzel-parede'], [5, 0, 'ferramentas-parede'], [7, 0, 'janela-arco'], [-8, 0, 'janela-arco'], [-6, 0, 'pesos-pedra'], [-4, 0, 'pedra-afiar-mo'], [-2, 0, 'balde-agua'], [-1, 0, 'sacos-grao'],
          [0, 3, 'bancada-serra', 'leste'], [0, 5, 'pesos-pedra', 'leste'],
          [4, 3, 'pedra-meio-gravada'], [4, 4, 'banco', 'norte'], [7, 3, 'mesa-oficina'], [7, 4, 'banco', 'norte'], [16, 3, 'mesa-oficina'], [16, 4, 'banco', 'norte'],
          [0, -1, 'lapides-prontas', 'norte'], [1, -1, 'lapides-prontas', 'norte'], [2, -1, 'lapides-prontas', 'norte'], [5, -1, 'carrinho-terra', 'norte'], [7, -1, 'tabuas-empilhadas', 'norte'],
          [-8, -1, 'rolos-corda', 'norte'], [-6, -1, 'caixas-velhas', 'norte'], [-4, -1, 'barril', 'norte'], [-2, -1, 'sacos-grao', 'norte'], [-1, -1, 'pilha-lenha', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#b0aca4' }),
        // 1: a sala das lápides prontas
        comodo('sala das lápides prontas', LP.prontas, MARMORE_CINZA, [
          [0, 0, 'lapides-prontas'], [1, 0, 'lapides-prontas'], [2, 0, 'lapides-prontas'], [3, 0, 'lapides-prontas'], [8, 0, 'lapides-prontas'], [9, 0, 'lapides-prontas'], [10, 0, 'janela-arco'], [11, 0, 'lapides-prontas'], [-1, 0, 'vaso-grande'],
          [3, 3, 'mesa-registro'], [3, 4, 'cadeira', 'norte'], [-1, 3, 'lapides-prontas'], [-1, 4, 'lapides-prontas'],
          [0, -1, 'banco-espera', 'norte'], [-4, -1, 'vaso-grande', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#d8d4cc' }),
        // 2: o corredor
        comodo('corredor', LP.corredor, PEDRA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [12, 0, 'lamparina-pendurada'], [27, 0, 'lamparina-pendurada'], [24, -1, 'lamparina-pendurada', 'norte'], [3, 1, 'passadeira'],
        ]),
        // 3: o corredor dos fundos (com a escada da casa)
        comodo('corredor dos fundos', LP.fundos, TABUA_VELHA, [
          [-1, 0, 'vaso-grande'], [-1, 6, 'vaso-grande'],
        ]),
        // 4: o depósito dos blocos de mármore
        comodo('depósito dos blocos de mármore', LP.deposito, TERRA, [
          [5, 3, 'mesa-oficina'],
          [0, 0, 'lapides-prontas'], [1, 0, 'lapides-prontas'], [2, 0, 'lapides-prontas'], [4, 0, 'pesos-pedra'], [5, 0, 'pesos-pedra'], [7, 0, 'carrinho-terra'], [9, 0, 'rolos-corda'], [-1, 0, 'escora-viga'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [0, 5, 'sacos-grao'], [-1, 1, 'barril'],
          [0, -1, 'lapides-prontas', 'norte'], [1, -1, 'lapides-prontas', 'norte'], [-2, -1, 'caixas-velhas', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 5: a sala de serrar a pedra
        comodo('sala de serrar a pedra', LP.serrar, PEDRA_ESCURA, [
          [0, 0, 'bancada-serra'], [2, 0, 'serrotes-parede'], [3, 0, 'balde-agua'], [5, 0, 'tabuas-empilhadas'], [-2, 0, 'pesos-pedra'], [-1, 0, 'sacos-grao'],
          [3, 4, 'mo-pedra'],
          [0, -1, 'sacos-grao', 'norte'], [1, -1, 'carrinho-terra', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 6: a sala de polir
        comodo('sala de polir', LP.polir, PEDRA_CLARA, [
          [4, 3, 'mesa-oficina'],
          [0, 0, 'tanque-lavar'], [2, 0, 'pedra-afiar-mo'], [4, 0, 'ferramentas-parede'], [5, 0, 'balde-agua'], [7, 0, 'tanque-agua'], [-1, 0, 'pedra-afiar-mo'],
          [-1, 3, 'lapides-prontas'], [-1, 4, 'lapides-prontas'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'sacos-grao', 'norte'], [-2, -1, 'barril', 'norte'], [-1, -1, 'lapides-prontas', 'norte'],
        ]),
        // 7: a sala dos moldes das letras
        comodo('sala dos moldes das letras', LP.moldes, TABUA, [
          [0, 0, 'prateleira-tinteiros'], [3, 0, 'mesa-copista'], [3, 1, 'banco'], [7, 0, 'mesa-copista'], [7, 1, 'banco'], [-1, 0, 'pilha-rolos'],
          [0, 3, 'relevo-na-parede', 'leste'],
          [0, -1, 'arquivo-gaveteiro', 'norte'], [3, -1, 'pilha-mapas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 8: a cozinha
        comodo('cozinha', LP.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'despensa'], [5, 0, 'barril'], [-1, 0, 'pilha-lenha'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [-3, -1, 'tanque-agua', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0dcd4' }),
        // 9: a latrina
        comodo('latrina', LP.latrina, LADRILHO_AZUL, [
          [4, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'balde-agua'],
          [0, -1, 'tanque-agua', 'norte'], [3, -1, 'vaso-grande', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce0e0' }),
      ],
      semPorta: [[4, 7], [5, 8], [6, 9]],
    },
    {
      // EM CIMA: a casa do Ápio
      nome: 'a casa do Ápio',
      nivel: 1,
      w: 40,
      h: 18,
      parede: '#d8d0c4',
      paredeEstilo: 'reboco',
      larguraDasPortas: 3,
      comodos: [
        comodo('corredor de cima', LP.cima, TABUA, [
          [-1, 0, 'vaso-grande'], [-1, 6, 'vaso-grande'],
        ]),
        comodo('sala', LP.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [9, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [3, 4, 'mesa-chas'], [-1, 5, 'cesto-flores'],
          [2, -1, 'cesto-roupa', 'norte'], [5, -1, 'cadeira-balanco', 'norte'], [-4, -1, 'prateleira-vasos', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4dcd0' }),
        comodo('quarto do Ápio', LP.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [5, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [-1, 1, 'lapides-prontas'],
          [0, -1, 'bau-remendado', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [2, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        comodo('sala de jantar', LP.jantar, TABUA, [
          [0, 0, 'comoda'], [3, 0, 'afresco'], [4, 0, 'prateleira-vasos'], [-1, 0, 'vaso-grande'],
          [3, 3, 'mesa-comprida'], [3, 2, 'banco'], [5, 2, 'banco'], [4, 4, 'banco'],
          [0, -1, 'braseiro', 'norte'], [-3, -1, 'anforas-vinho', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ]),
        comodo('quarto do aprendiz', LP.aprendiz, TABUA_VELHA, [
          [-1, 0, 'cama'], [-3, 0, 'comoda'], [3, 0, 'janela-arco'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [-1, 4, 'lapides-prontas'],
          [0, -1, 'bau-viajante', 'norte'], [1, -1, 'cesto-roupa', 'norte'],
        ]),
        comodo('sala dos nomes gravados de novo', LP.nomes, MARMORE_CINZA, [
          [0, 0, 'lapides-prontas'], [1, 0, 'lapides-prontas'], [2, 0, 'lapides-prontas'], [3, 0, 'lapides-prontas'], [4, 0, 'lapides-prontas'], [5, 0, 'lapides-prontas'], [6, 0, 'lapides-prontas'], [7, 0, 'lapides-prontas'], [8, 0, 'lapides-prontas'], [9, 0, 'lapides-prontas'],
          [4, 6, 'banco-marmore'], [4, 10, 'banco-marmore'], [-1, 5, 'lamparina-votiva'], [-1, 8, 'lamparina-votiva'],
          [0, -1, 'lapides-prontas', 'norte'], [1, -1, 'lapides-prontas', 'norte'], [2, -1, 'lapides-prontas', 'norte'], [3, -1, 'lapides-prontas', 'norte'], [4, -1, 'lapides-prontas', 'norte'], [5, -1, 'lapides-prontas', 'norte'], [6, -1, 'lapides-prontas', 'norte'], [7, -1, 'lapides-prontas', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
      ],
      semPorta: [[1, 2], [3, 4], [4, 5]],
    },
  ],
  camas: [lugar(1, LP.quarto, 0, 1)],
  sentar: [lugar(0, LP.moldes, 3, 1)],
  mover: { 'dentro-lapidario': lugar(0, LP.oficina, 4, 3) },
  olhar: [
    olhe(0, LP.oficina, 3, 0, 'Os cinzéis do Ápio, do grosso ao fino. O mais fino ele usa só para o pingo do i.'),
    olhe(0, LP.prontas, 0, 0, 'As lápides prontas, esperando um nome. O Ápio diz que pedra em branco é a coisa mais triste que existe.'),
    olhe(0, LP.moldes, 3, 0, 'Os moldes das letras, desenhados em papiro. O A do Ápio tem um tracinho a mais. É a assinatura dele.'),
    olhe(0, LP.polir, 0, 0, 'A roda de polir. Pedra bem polida brilha que nem água: dá para ver o próprio rosto no nome dos outros.'),
    olhe(1, LP.nomes, 4, 6, 'As pedras com os nomes que a Lei mandou raspar. O Ápio gravou todos de novo, um por um, aqui em cima, onde ninguém olha.', { escondida: true }),
    olhe(1, LP.quarto, 0, -1, '', {
      abrir: { titulo: 'O baú do Ápio', tipo: 'bau', cor: '#7a766e', partes: [
        { nome: 'em cima', itens: [{ nome: 'Lista dos nomes', icone: 'pagina', texto: 'A lista dos nomes que mandaram raspar. Do lado de cada um, um risquinho: GRAVADO DE NOVO. Falta um só: CA...' }] },
        { nome: 'no fundo', itens: [{ nome: 'Cinzel do pai', icone: 'chave', texto: 'O cinzel do pai do Ápio, gasto de tanto uso. Ele não grava mais com ele. Só segura, antes de começar um nome difícil.' }] },
      ] },
    }),
  ],
};

// ================================================================ A CASA DAS CARPIDEIRAS (a Tércia)
// Na frente a sala de ensaio do choro (os bancos, a lista que não cabe na parede) e a sala dos véus; o corredor
// atravessa. No meio a sala dos jarros de lágrimas, um corredor que sobe, o refeitório e a cozinha; em cima do
// meio o corredor dos quartos, com o dormitório das carpideiras, o quarto da Tércia e o lavatório. No sótão os
// véus velhos e as canções de choro.
const CP = {
  ensaio: [1, 25, 24, 32] as R,
  veus: [26, 25, 38, 32] as R,
  corredor: [1, 21, 38, 23] as R,
  meio: [12, 12, 14, 19] as R,
  jarros: [1, 12, 10, 19] as R,
  refeitorio: [16, 12, 27, 19] as R,
  cozinha: [29, 12, 38, 19] as R,
  quartos: [1, 8, 38, 10] as R,
  dormitorio: [1, 1, 14, 6] as R,
  tercia: [16, 1, 26, 6] as R,
  lavatorio: [28, 1, 38, 6] as R,
  veusVelhos: [26, 1, 38, 10] as R,
  cancoes: [14, 1, 24, 10] as R,
};
const CASA_CARPIDEIRAS: Planta = {
  porta: 12,
  parede: '#d8d0c8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 38, y: 8, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa das carpideiras',
      w: 40,
      h: 34,
      larguraDasPortas: 3,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala de ensaio do choro
        comodo('sala de ensaio do choro', CP.ensaio, LADRILHO_ROXO, [
          [0, 0, 'veus-pretos'], [2, 0, 'partituras-na-parede'], [4, 0, 'jarros-lagrimas'], [6, 0, 'janela-arco'], [-7, 0, 'janela-arco'], [-5, 0, 'partituras-na-parede'], [-3, 0, 'banco-canto'], [-1, 0, 'vaso-grande'],
          [0, 3, 'jarros-lagrimas', 'leste'], [0, 5, 'veus-pretos', 'leste'], [-9, 0, 'castical'], [-1, 5, 'cesto-flores'],
          [3, 3, 'banco-choro'], [6, 3, 'banco-choro'], [14, 3, 'banco-choro'], [17, 3, 'banco-choro'], [5, 5, 'banco-choro'], [15, 5, 'banco-choro'],
          [0, -1, 'cesto-flores', 'norte'], [1, -1, 'velas-mortos', 'norte'], [4, -1, 'banco-espera', 'norte'], [-6, -1, 'banco-espera', 'norte'], [-2, -1, 'velas-mortos', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#8a7a8a' }),
        // 1: o corredor
        comodo('corredor', CP.corredor, TABUA_ESCURA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [10, 0, 'lamparina-pendurada'], [27, 0, 'lamparina-pendurada'], [24, -1, 'lamparina-pendurada', 'norte'], [15, 1, 'passadeira'],
        ]),
        // 2: a sala dos véus
        comodo('sala dos véus', CP.veus, TABUA_ROXA, [
          [0, 0, 'veus-pretos'], [1, 0, 'veus-pretos'], [2, 0, 'veus-pretos'], [3, 0, 'veus-pretos'], [4, 0, 'veus-pretos'], [-3, 0, 'espelho-bronze'], [-2, 0, 'comoda'],
          [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [-1, 3, 'veus-pretos', 'oeste'], [-1, 4, 'veus-pretos', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'bau-viajante', 'norte'], [3, -1, 'tear', 'norte'], [-1, -1, 'veus-pretos', 'norte'],
        ]),
        // 3: o corredor do meio (sobe para os quartos)
        comodo('corredor do meio', CP.meio, TABUA_ESCURA, [
          [2, 4, 'vaso-grande'],
          [0, 3, 'lamparina-pendurada', 'leste'],
        ]),
        // 4: a sala dos jarros de lágrimas
        comodo('sala dos jarros de lágrimas', CP.jarros, LADRILHO_ROXO, [
          [0, 0, 'jarros-lagrimas'], [1, 0, 'prateleira-vidrinhos'], [4, 0, 'jarros-perfume'], [6, 0, 'jarros-lagrimas'], [8, 0, 'prateleira-vidrinhos'],
          [0, 3, 'arquivo-gaveteiro', 'leste'], [-1, 3, 'jarros-agua-flor'], [-1, 4, 'cesto-flores'],
          [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
          [0, -1, 'velas-mortos', 'norte'], [-2, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 5: o refeitório das carpideiras
        comodo('refeitório das carpideiras', CP.refeitorio, TABUA, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'afresco'], [5, 0, 'janela-arco'], [7, 0, 'anforas-vinho'], [-1, 0, 'barril'],
          [0, 3, 'braseiro'], [3, 3, 'mesa-comprida'], [3, 2, 'banco'], [5, 2, 'banco'], [3, 4, 'banco'], [5, 4, 'banco'],
          [0, -1, 'cesto-paes', 'norte'], [-2, -1, 'anforas-vinho', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 6: a cozinha
        comodo('cozinha', CP.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'despensa'], [5, 0, 'forno-pequeno-barro'], [-1, 0, 'pilha-lenha'],
          [-1, 3, 'tanque-agua', 'oeste'], [-1, 5, 'sacos-grao'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dcd4d8' }),
        // 7: o corredor dos quartos (com a escada do sótão)
        comodo('corredor dos quartos', CP.quartos, TABUA_ESCURA, [
          [0, 0, 'vaso-grande'], [0, -1, 'vaso-grande', 'norte'], [14, 0, 'lamparina-pendurada'], [26, 0, 'lamparina-pendurada'], [20, 1, 'passadeira'],
        ]),
        // 8: o dormitório das carpideiras
        comodo('dormitório das carpideiras', CP.dormitorio, TABUA_VELHA, [
          [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
          [0, 0, 'beliche'], [2, 0, 'beliche'], [4, 0, 'beliche'], [7, 0, 'janela-arco'], [9, 0, 'beliche'], [11, 0, 'beliche'], [13, 0, 'beliche'],
          [0, -1, 'bau-viajante', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [-1, -1, 'veus-pretos', 'norte'],
        ]),
        // 9: o quarto da Tércia
        comodo('quarto da Tércia', CP.tercia, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'veus-pretos'], [-1, 0, 'vaso-grande'],
          [7, 2, 'mesa'], [7, 3, 'banco', 'norte'], [-1, 3, 'bau-remendado', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        // 10: o lavatório
        comodo('lavatório', CP.lavatorio, LADRILHO_AZUL, [
          [5, 3, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-3, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'balde-agua'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d8dce4' }),
      ],
      semPorta: [[3, 4], [3, 5], [4, 7], [5, 7], [6, 7], [8, 9], [9, 10]],
    },
    {
      // O SÓTÃO: os véus velhos e as canções de choro
      nome: 'o sótão das carpideiras',
      nivel: 1,
      w: 40,
      h: 12,
      parede: '#7a6a7a',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão dos véus velhos', CP.veusVelhos, TABUA_VELHA, [
          [0, 0, 'veus-pretos'], [1, 0, 'veus-pretos'], [2, 0, 'veus-pretos'], [3, 0, 'veus-pretos'], [4, 0, 'veus-pretos'], [6, 0, 'janela-arco'], [8, 0, 'caixas-velhas'], [9, 0, 'caixas-velhas'], [-1, 0, 'malas-viajantes'],
          [0, 2, 'pilha-almofadas', 'leste'], [-1, 3, 'cesto-roupa'], [-1, 4, 'veus-pretos'], [5, 4, 'mesa-oficina'], [5, 5, 'banco', 'norte'],
          [0, -1, 'veus-pretos', 'norte'], [1, -1, 'cesto-esquecidos', 'norte'], [3, -1, 'tear', 'norte'], [-3, -1, 'barril', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('sótão das canções de choro', CP.cancoes, TABUA_ESCURA, [
          [0, 0, 'banco-canto'], [3, 0, 'partituras-na-parede'], [4, 0, 'janela-arco'], [6, 0, 'tambores-musica'], [-1, 0, 'vaso-grande'],
          [0, 3, 'banco-canto', 'leste'], [-1, 2, 'harpa'], [-1, 7, 'cesto-flores'],
          [4, 4, 'mesa-copista'], [4, 5, 'banco', 'norte'], [3, 7, 'tapete'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [2, -1, 'pilha-rolos', 'norte'], [5, -1, 'arquivo-gaveteiro', 'norte'], [-2, -1, 'lira-dourada', 'norte'], [-1, -1, 'velas-mortos', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, CP.tercia, 0, 1)],
  sentar: [lugar(0, CP.ensaio, 6, 3)],
  mover: { 'dentro-casa-carpideiras': lugar(0, CP.ensaio, 3, 3) },
  olhar: [
    olhe(0, CP.ensaio, 2, 0, 'As folhas com os nomes dos que a Lei apagou. Cada carpideira escreve um quando lembra. Começou numa folha só.'),
    olhe(0, CP.veus, 0, 0, 'Os véus pretos, um para cada carpideira. O da Tércia é o mais velho e o mais remendado. Ela não troca por nada.'),
    olhe(0, CP.jarros, 0, 0, 'Os jarrinhos de lágrimas. A Tércia ri: é água com sal. Mas guarda mesmo assim, cada um com uma data.'),
    olhe(0, CP.refeitorio, 3, 3, 'Depois de chorar o dia inteiro, as carpideiras jantam juntas e contam piada. A Tércia diz que é o único jeito.'),
    olhe(1, CP.cancoes, 4, 4, 'As canções de choro, escritas à mão. Uma não tem nome no lugar do nome: só um espaço em branco, para quem a gente não sabe quem é.', { escondida: true }),
    olhe(0, CP.tercia, -1, 3, '', {
      abrir: { titulo: 'O baú da Tércia', tipo: 'bau', cor: '#3a3040', partes: [
        { nome: 'em cima', itens: [{ nome: 'O primeiro véu', icone: 'capa', texto: 'O primeiro véu da Tércia, de quando ela era aprendiz. Pequeno, de menina.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Bilhete', icone: 'pagina', texto: 'Um bilhete com letra de criança: OBRIGADO POR CHORAR PELO MEU AVÔ. EU NÃO CONSEGUIA.' }] },
      ] },
    }),
  ],
};

// ================================================================ AS LENTES DO PÓLIO
// Embaixo a oficina: na frente a loja dos óculos e a oficina de polir; o corredor atravessa. Um corredor da oficina
// sobe pelo meio: de um lado a sala dos cristais brutos e o depósito das areias de polir, do outro a sala de
// cortar o vidro, a sala do forno de vidro e a latrina. Em cima a casa do Pólio: o patamar, a cozinha, a sala da
// lente grande (a que espera a Lei deixar olhar de perto), a sala de jantar, a sala e o quarto. Na oficina não
// tem livro: as estantes ficam na sala e no quarto.
const OL = {
  loja: [1, 21, 18, 28] as R,
  polir: [20, 21, 40, 28] as R,
  corredor: [1, 17, 40, 19] as R,
  oficina: [19, 1, 21, 15] as R,
  cristais: [1, 8, 17, 15] as R,
  areias: [1, 1, 17, 6] as R,
  cortar: [23, 8, 40, 15] as R,
  forno: [23, 1, 32, 6] as R,
  latrina: [34, 1, 40, 6] as R,
  patamar: [15, 1, 25, 8] as R,
  cima: [1, 10, 40, 12] as R,
  cozinha: [1, 1, 13, 8] as R,
  lente: [27, 1, 40, 8] as R,
  jantar: [1, 14, 13, 19] as R,
  sala: [15, 14, 25, 19] as R,
  quarto: [27, 14, 40, 19] as R,
};
const OFICINA_LENTES: Planta = {
  porta: 9,
  parede: '#dcd4c4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 19, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a oficina das lentes',
      w: 42,
      h: 30,
      larguraDasPortas: 3,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos óculos
        comodo('loja dos óculos', OL.loja, TABUA_CLARA, [
          [0, 0, 'lentes-prateleira'], [1, 0, 'lentes-prateleira'], [2, 0, 'lentes-prateleira'], [4, 0, 'janela-arco'], [-6, 0, 'janela-arco'], [-4, 0, 'lupa-pe'], [-2, 0, 'espelho-bronze'], [-1, 0, 'vaso-grande'],
          [0, 3, 'prateleira-vidrinhos', 'leste'], [0, 5, 'caixas-velhas', 'leste'],
          [3, 3, 'balcao'], [4, 2, 'banco'], [11, 3, 'mesa'], [11, 4, 'cadeira', 'norte'],
          [0, -1, 'banco-espera', 'norte'], [4, -1, 'lampadas-barro', 'norte'], [-6, -1, 'banco-espera', 'norte'], [-2, -1, 'cesto-flores', 'norte'], [-1, -1, 'lentes-prateleira', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#7a8a9a' }),
        // 1: a oficina de polir
        comodo('oficina de polir as lentes', OL.polir, TABUA, [
          [0, 0, 'bancada-lentes'], [3, 0, 'pedra-afiar-mo'], [4, 0, 'ferramentas-parede'], [5, 0, 'lentes-prateleira'], [6, 0, 'lentes-prateleira'], [-8, 0, 'janela-arco'], [-7, 0, 'tanque-agua'], [-5, 0, 'balde-agua'], [-3, 0, 'sacos-grao'], [-2, 0, 'sacos-grao'], [-1, 0, 'barril'],
          [3, 3, 'bancada-lentes'], [3, 4, 'banco', 'norte'], [9, 3, 'mesa-oficina'], [9, 4, 'banco', 'norte'], [15, 3, 'lupa-pe'],
          [-1, 3, 'cristais-brutos'], [-1, 4, 'cristais-brutos'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [-6, -1, 'tabuas-empilhadas', 'norte'], [-3, -1, 'balde-agua', 'norte'], [-1, -1, 'jarra-oleo', 'norte'],
        ]),
        // 2: o corredor
        comodo('corredor', OL.corredor, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [17, 0, 'lamparina-pendurada'], [21, 0, 'lamparina-pendurada'], [18, -1, 'lamparina-pendurada', 'norte'], [3, 1, 'passadeira'],
        ]),
        // 3: o corredor da oficina (sobe para a casa)
        comodo('corredor da oficina', OL.oficina, TABUA_VELHA, [
          [0, 6, 'lamparina-pendurada', 'leste'], [2, 6, 'lamparina-pendurada', 'oeste'],
        ]),
        // 4: a sala dos cristais brutos
        comodo('sala dos cristais brutos', OL.cristais, PEDRA, [
          [0, 0, 'cristais-brutos'], [1, 0, 'cristais-brutos'], [3, 0, 'caixas-velhas'], [4, 0, 'caixas-velhas'], [6, 0, 'janela-arco'], [8, 0, 'sacos-grao'], [9, 0, 'sacos-grao'], [11, 0, 'balanca-sacos'], [-2, 0, 'barril'], [-1, 0, 'barril'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [0, 5, 'jarros-oleo', 'leste'], [-1, 5, 'rolos-corda'],
          [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'],
          [0, -1, 'carrinho-terra', 'norte'], [1, -1, 'balde-agua', 'norte'], [-3, -1, 'pesos-pedra', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 5: o depósito das areias de polir
        comodo('depósito das areias de polir', OL.areias, TERRA, [
          [7, 3, 'mesa-oficina'],
          [0, 0, 'sacos-grao'], [1, 0, 'sacos-grao'], [3, 0, 'barril'], [4, 0, 'barril'], [6, 0, 'janela-arco'], [8, 0, 'jarros-oleo'], [10, 0, 'caixas-velhas'], [11, 0, 'caixas-velhas'], [-1, 0, 'vaso-grande'],
          [0, 2, 'carrinho-terra', 'leste'], [-1, 4, 'balde-goteira'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'balde-agua', 'norte'], [3, -1, 'tabuas-empilhadas', 'norte'], [8, -1, 'pilha-lenha', 'norte'], [-1, -1, 'rolos-corda', 'norte'],
        ]),
        // 6: a sala de cortar o vidro
        comodo('sala de cortar o vidro', OL.cortar, TABUA_ESCURA, [
          [0, 0, 'bancada-serra'], [2, 0, 'ferramentas-parede'], [3, 0, 'balde-agua'], [5, 0, 'janela-arco'], [7, 0, 'tabuas-empilhadas'], [9, 0, 'pesos-pedra'], [-2, 0, 'sacos-grao'], [-1, 0, 'barril'],
          [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [10, 3, 'bancada-lentes'], [10, 4, 'banco', 'norte'], [-1, 3, 'cristais-brutos'], [-1, 4, 'lupa-pe'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [-4, -1, 'carrinho-terra', 'norte'], [-2, -1, 'caixas-velhas', 'norte'], [-1, -1, 'jarra-oleo', 'norte'],
        ]),
        // 7: a sala do forno de vidro
        comodo('sala do forno de vidro', OL.forno, PEDRA_ESCURA, [
          [2, 0, 'forno-fundicao'], [5, 0, 'pilha-lenha'], [6, 0, 'sacos-grao'], [-1, 0, 'barril'], [-1, 3, 'balde-agua'],
          [5, 3, 'mesa-oficina'], [0, -1, 'tabuas-empilhadas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#7a6a5a' }),
        // 8: a latrina
        comodo('latrina', OL.latrina, LADRILHO_AZUL, [
          [3, 2, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'], [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'balde-agua'], [-1, 2, 'ganchos-toalha', 'oeste'],
        ], { paredeEstilo: 'azulejo', parede: '#d8e0e4' }),
      ],
      semPorta: [[5, 4], [7, 6], [7, 8]],
    },
    {
      // EM CIMA: a casa do Pólio
      nome: 'a casa do Pólio',
      nivel: 1,
      w: 42,
      h: 21,
      parede: '#dcd4c4',
      paredeEstilo: 'reboco',
      larguraDasPortas: 3,
      comodos: [
        comodo('patamar da escada do Pólio', OL.patamar, TABUA, [
          [0, 0, 'vaso-grande'], [1, 0, 'cesto-roupa'], [2, 0, 'lentes-prateleira'], [6, 0, 'prateleira-vasos'], [-2, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'bau-viajante', 'leste'], [-1, 3, 'comoda', 'oeste'], [3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ]),
        comodo('corredor de cima', OL.cima, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [13, 0, 'lamparina-pendurada'], [25, 0, 'lamparina-pendurada'], [13, -1, 'lamparina-pendurada', 'norte'], [28, 1, 'passadeira'],
        ]),
        comodo('cozinha', OL.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'despensa'], [6, 0, 'janela-arco'], [8, 0, 'forno-pequeno-barro'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'barril'], [8, 3, 'mesa'], [8, 4, 'banco', 'norte'],
          [0, 5, 'cesto-paes', 'leste'], [-3, -1, 'sacos-grao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e4dccc' }),
        comodo('sala da lente grande', OL.lente, TABUA_ESCURA, [
          [0, 0, 'lupa-pe'], [1, 0, 'lentes-prateleira'], [2, 0, 'lentes-prateleira'], [4, 0, 'janela-arco'], [-3, 0, 'cristais-brutos'], [-1, 0, 'caixas-velhas'],
          [6, 2, 'mesa-mapa'], [5, 3, 'cadeira', 'leste'], [-1, 3, 'bau-pecas', 'oeste'], [-1, 5, 'cesto-estrelas'], [0, 3, 'pilha-rolos', 'leste'], [2, -1, 'banco-comprido', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('sala de jantar', OL.jantar, MOSAICO, [
          [0, 0, 'comoda'], [-1, 0, 'vaso-grande'], [0, 3, 'prateleira-vasos', 'leste'], [-1, 3, 'barril'],
          [4, 3, 'mesa-comprida'], [4, 2, 'banco'], [6, 2, 'banco'], [5, 4, 'banco'],
          [0, -1, 'braseiro', 'norte'], [-3, -1, 'anforas-vinho', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d8c4' }),
        comodo('sala', OL.sala, MOSAICO_AZUL, [
          [0, 0, 'larario'], [1, 0, 'estante'], [-3, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [3, 4, 'mesa-chas'], [-1, 3, 'cadeira-balanco', 'oeste'], [-1, -1, 'braseiro', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#dcd8d0' }),
        comodo('quarto do Pólio', OL.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [3, 0, 'estante'], [-3, 0, 'lupa-pe'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'], [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
      ],
      semPorta: [[2, 0], [0, 3], [4, 5], [5, 6]],
    },
  ],
  camas: [lugar(1, OL.quarto, 0, 1)],
  sentar: [lugar(0, OL.polir, 3, 4)],
  mover: { 'dentro-oficina-lentes': lugar(0, OL.polir, 0, 0) },
  olhar: [
    olhe(0, OL.loja, 0, 0, 'Os óculos do Pólio: para ler, para costurar, para enxergar longe. Os de enxergar longe ficam no fundo da gaveta.'),
    olhe(0, OL.cristais, 0, 0, 'Os cristais brutos, ainda sem forma. O Pólio diz que dentro de cada um tem uma lente esperando a gente achar.'),
    olhe(0, OL.cortar, 4, 3, 'A mesa de cortar o vidro. Um risco certo, uma batidinha, e o vidro abre onde a gente quer. Errou, começa de novo.'),
    olhe(0, OL.forno, 2, 0, 'O forno de derreter o vidro. Esquenta tanto que a areia vira uma água que brilha.'),
    olhe(1, OL.lente, 6, 2, 'Embaixo de um pano, a lente maior que o Pólio já fez. Num papel em cima: PRONTA. SÓ FALTA DEIXAREM OLHAR.', { escondida: true }),
    olhe(1, OL.quarto, -1, 3, '', {
      abrir: { titulo: 'O baú do Pólio', tipo: 'bau', cor: '#5a6a7a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Os óculos da mãe', icone: 'chave', texto: 'Os primeiros óculos que o Pólio fez, para a mãe dele. Ela dizia que agora via até as formigas.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Desenho da Lua', icone: 'pagina', texto: 'Um desenho da Lua cheia de buraquinhos, feito olhando por uma lente. Embaixo: NÃO É LISA. NINGUÉM ACREDITA.' }] },
      ] },
    }),
  ],
};

// ================================================================ A CASA DO LUMEN (a coruja de bronze)
// Na frente o vestíbulo das penas e a sala dos cadernos (as noites do Lumen, uma por página, e a lamparina azul
// que nunca apaga); o corredor atravessa. No meio a cozinha, a sala e a sala das engrenagens (o óleo das juntas,
// e a escada da torre); no fundo a despensa, o quarto do Lumen (o telescópio pequeno, apontado para a luz do
// Observatório) e o lavatório. Em cima o quarto de hóspedes, a sala das noites anotadas e a torre do telescópio.
const LU = {
  vestibulo: [1, 23, 14, 30] as R,
  cadernos: [16, 23, 38, 30] as R,
  corredor: [1, 19, 38, 21] as R,
  cozinha: [1, 10, 12, 17] as R,
  sala: [14, 10, 26, 17] as R,
  engrenagens: [28, 10, 38, 17] as R,
  despensa: [1, 1, 8, 8] as R,
  quarto: [10, 1, 24, 8] as R,
  lavatorio: [26, 1, 38, 8] as R,
  hospedes: [1, 1, 10, 12] as R,
  noites: [12, 1, 24, 12] as R,
  torre: [26, 1, 38, 12] as R,
};
const CADERNOS_DO_LUMEN: Livro[][] = [
  [
    { id: 'lumen-noites-1', titulo: 'Caderno das noites (o primeiro)', cor: '#5a4a8a', forma: 'tabuinha', autor: 'Lumen', paginas: ['Uma estrela nova, baixinha, em cima do Coliseu.', 'De novo. Um pouquinho mais alta.', { texto: 'De novo.', nota: 'Desenhado com a ponta da pata.' }] },
    { id: 'lumen-noites-2', titulo: 'Caderno das noites (o do meio)', cor: '#4a5a9a', forma: 'tabuinha', autor: 'Lumen', paginas: ['Agora são três estrelas. Sempre juntas.', 'As três apontam para o norte. Para o alto do monte.', 'Lá no alto tem uma luz acesa. Toda noite.'] },
    { id: 'lumen-noites-3', titulo: 'Caderno das noites (o de agora)', cor: '#3a4a7a', forma: 'tabuinha', autor: 'Lumen', paginas: ['A mesma estrela, mais perto.', 'Uuh.', { texto: 'Mais perto ainda.', nota: 'A última página está em branco, esperando a noite de hoje.' }] },
  ],
];
const LIVROS_DA_CORUJA: Livro[][] = [
  [
    { id: 'lumen-escuro', titulo: 'Como enxergar no escuro', cor: '#2a2a3a', autor: 'uma coruja', paginas: ['Primeiro: não ter medo do escuro.', 'Segundo: olhar devagar. O escuro mostra as coisas aos pouquinhos.', 'Terceiro: piscar só um olho de cada vez.'] },
    { id: 'lumen-corujas', titulo: 'O livro das corujas', cor: '#8a6a3a', paginas: ['A coruja vira a cabeça quase até as costas.', 'A coruja voa sem fazer barulho.', { texto: 'A coruja de bronze faz tlim quando pousa.', nota: 'Esta frase foi escrita depois, com outra letra.' }] },
    { id: 'lumen-oleo', titulo: 'Cuidados com o bronze', cor: '#b08a3a', forma: 'rolo', paginas: ['Uma gota de óleo em cada junta, toda lua nova.', 'Polir as penas com pano macio. Nunca com areia.', 'Se ele disser Uuh duas vezes, é que gostou.'] },
  ],
];
const NOITES_ANOTADAS: Livro[][] = [
  [
    { id: 'lumen-antes', titulo: 'Noites de antes do Eclipse', cor: '#6a5a4a', forma: 'rolo', paginas: ['Céu limpo. Nada de novo.', 'Céu limpo. Nada de novo.', 'Céu limpo. O Lumen ficou olhando mesmo assim.'] },
    { id: 'lumen-eclipse', titulo: 'A noite do Eclipse', cor: '#1a1a2a', forma: 'livro', paginas: ['O Sol sumiu de dia.', 'Todo mundo olhou para cima ao mesmo tempo.', 'Foi a primeira vez que o Lumen não teve medo de ficar sozinho no escuro.'] },
    { id: 'lumen-depois', titulo: 'Noites de depois', cor: '#4a6a8a', forma: 'rolo', paginas: ['A estrela nova apareceu.', 'Ela não está nos mapas da Lei.', 'Está nos mapas da Urânia.'] },
  ],
];
const CASA_LUMEN: Planta = {
  porta: 7,
  parede: '#e4dccc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 38, y: 10, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa do Lumen',
      w: 40,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo das penas
        comodo('vestíbulo das penas', LU.vestibulo, LADRILHO_ROXO, [
          [0, 0, 'cesto-penas'], [1, 0, 'ganchos-toalha'], [3, 0, 'janela-arco'], [-4, 0, 'janela-arco'], [-2, 0, 'vaso-grande'], [-1, 0, 'castical'],
          [0, 3, 'banco-comprido', 'leste'], [0, 5, 'cesto-estrelas', 'leste'], [-1, 6, 'vaso-grande'],
          [10, 3, 'mesa-chas'], [10, 4, 'cadeira', 'norte'], [5, 3, 'tapete'],
          [0, -1, 'pilha-almofadas', 'norte'], [2, -1, 'cesto-roupa', 'norte'], [4, -1, 'lampadas-barro', 'norte'], [-4, -1, 'banco-espera', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#9a8aba' }),
        // 1: a sala dos cadernos (e a lamparina azul)
        comodo('sala dos cadernos do Lumen', LU.cadernos, XADREZ_CEU, [
          [0, 0, 'estante-cadernos'], [2, 0, 'estante-cadernos'], [5, 0, 'estante'], [-5, 0, 'estante-astro'], [-3, 0, 'janela-arco'], [-1, 0, 'lampada-azul'],
          [4, 3, 'mesa-astronomo'], [4, 4, 'banco', 'norte'], [13, 3, 'mesa-mapa'], [12, 3, 'cadeira', 'leste'], [-1, 3, 'globo-celeste'], [-1, 4, 'cesto-estrelas'],
          [0, -1, 'caixote-livros', 'norte'], [1, -1, 'pilha-mapas', 'norte'], [3, -1, 'estante', 'norte'], [6, -1, 'castical', 'norte'], [-6, -1, 'pilha-rolos', 'norte'], [-3, -1, 'banco-comprido', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#3a4a7a' }),
        // 2: o corredor
        comodo('corredor', LU.corredor, TABUA_ROXA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [12, 0, 'lamparina-pendurada'], [26, 0, 'lamparina-pendurada'], [14, -1, 'lamparina-pendurada', 'norte'], [16, 1, 'passadeira'],
        ]),
        // 3: a cozinha
        comodo('cozinha', LU.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [6, 0, 'despensa'], [9, 0, 'forno-pequeno-barro'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 2, 'sacos-grao'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [1, -1, 'barril', 'norte'], [-2, -1, 'cesto-paes', 'norte'], [-1, -1, 'jarra-oleo', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0d8e4' }),
        // 4: a sala
        comodo('sala', LU.sala, MOSAICO_AZUL, [
          [0, 0, 'larario'], [1, 0, 'estante'], [3, 0, 'castical'], [-5, 0, 'afresco'], [-3, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [7, 2, 'mesa-chas'], [7, 3, 'sofa', 'norte'], [-1, 3, 'cadeira-balanco', 'oeste'], [-1, 5, 'braseiro'],
          [0, -1, 'pilha-almofadas', 'norte'], [1, -1, 'cesto-flores', 'norte'], [-3, -1, 'prateleira-vasos', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#d8d0e4' }),
        // 5: a sala das engrenagens do Lumen (e a escada da torre)
        comodo('sala das engrenagens do Lumen', LU.engrenagens, PEDRA, [
          [0, 0, 'mesa-oficina'], [2, 0, 'engrenagens-na-parede'], [3, 0, 'caixa-parafusos'], [5, 0, 'jarra-oleo'], [6, 0, 'jarros-oleo'], [8, 0, 'janela-arco'],
          [0, 3, 'barril', 'leste'], [-1, 3, 'tabuas-bronze'], [-1, 4, 'barras-bronze'], [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [-1, -1, 'bau-pecas', 'norte'],
        ]),
        // 6: a despensa
        comodo('despensa', LU.despensa, TERRA, [
          [3, 3, 'mesa'],
          [0, 0, 'despensa'], [2, 0, 'sacos-grao'], [3, 0, 'sacos-grao'], [5, 0, 'barril'], [-1, 0, 'anforas-vinho'],
          [0, 3, 'cesto-legumes', 'leste'], [-1, 3, 'jarros-oleo'], [0, -1, 'caixas-velhas', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        // 7: o quarto do Lumen
        comodo('quarto do Lumen', LU.quarto, LADRILHO_ROXO, [
          [0, 0, 'cama-lumen'], [1, 0, 'comoda'], [3, 0, 'janela-arco'], [4, 0, 'telescopio-pequeno'], [6, 0, 'estante-cadernos'], [8, 0, 'janela-arco'], [-3, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [0, 4, 'bau-lumen', 'leste'], [-1, 7, 'cesto-estrelas'], [5, 4, 'mesa-chas'], [5, 5, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [2, -1, 'cesto-penas', 'norte'], [-3, -1, 'prateleira-vasos', 'norte'],
        ]),
        // 8: o lavatório (com a banheira de polir o bronze)
        comodo('lavatório', LU.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-3, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [6, 3, 'tanque-lavar'], [6, 4, 'cesto-roupa'], [8, 3, 'jarra-oleo'], [0, 6, 'vaso-grande', 'leste'], [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'balde-agua'],
          [0, -1, 'cesto-roupa', 'norte'], [-4, -1, 'tanque-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d8dce8' }),
      ],
      semPorta: [[4, 5], [6, 7], [7, 3], [8, 5], [8, 4]],
    },
    {
      // EM CIMA: o quarto de hóspedes, as noites anotadas e a torre do telescópio
      nome: 'a torre do Lumen',
      nivel: 1,
      w: 40,
      h: 14,
      parede: '#c8bcd8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      comodos: [
        comodo('quarto de hóspedes', LU.hospedes, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'janela-arco'], [6, 0, 'cama'], [7, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [0, 5, 'cadeira-balanco', 'leste'], [3, 5, 'mesa'], [3, 6, 'banco', 'norte'], [3, 8, 'tapete'],
          [0, -1, 'bau-viajante', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [4, -1, 'estante', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        comodo('sala das noites anotadas', LU.noites, TABUA_ROXA, [
          [0, 0, 'estante-cadernos'], [2, 0, 'estante-cadernos'], [5, 0, 'janela-arco'], [7, 0, 'carta-constelacao'], [9, 0, 'estante'], [-1, 0, 'castical'],
          [0, 3, 'cesto-estrelas', 'leste'], [0, 8, 'pilha-mapas', 'leste'], [-1, 2, 'lampadas-barro'], [-1, 3, 'globo-celeste'], [-1, 9, 'cesto-penas'],
          [4, 3, 'banco'], [4, 4, 'mesa-astronomo'], [4, 5, 'banco', 'norte'], [4, 7, 'tapete'],
          [0, -1, 'estante', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [5, -1, 'pilha-rolos', 'norte'], [-3, -1, 'banco-comprido', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('torre do telescópio', LU.torre, XADREZ_CEU, [
          [0, 0, 'janela-arco'], [2, 0, 'janela-arco'], [5, 0, 'telescopio-pequeno'], [6, 0, 'janela-arco'], [8, 0, 'carta-constelacao'], [9, 0, 'astrolabio-parede'], [-1, 0, 'castical'],
          [0, 3, 'carta-constelacao', 'leste'], [0, 9, 'cesto-roupa', 'leste'], [-1, 3, 'globo-celeste'], [-1, 5, 'cesto-estrelas'], [-1, 7, 'estante-astro', 'oeste'],
          [5, 5, 'mesa-astronomo'], [5, 6, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [3, -1, 'pilha-mapas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [8, -1, 'caixote-livros', 'norte'], [9, -1, 'cesto-penas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, LU.quarto, 0, 1)],
  sentar: [lugar(0, LU.cadernos, 4, 4)],
  mover: { 'dentro-casa-lumen': lugar(0, LU.cadernos, -1, 0) },
  estantes: [
    estante(0, LU.quarto, 6, 0, 'Os cadernos do Lumen', CADERNOS_DO_LUMEN),
    estante(0, LU.cadernos, 0, 0, 'A estante da coruja', LIVROS_DA_CORUJA),
    estante(1, LU.noites, 0, 0, 'As noites anotadas', NOITES_ANOTADAS),
  ],
  olhar: [
    olhe(0, LU.vestibulo, 0, 0, 'Um cesto de penas de bronze. O Lumen troca de pena de vez em quando, que nem coruja de verdade. Elas fazem tlim quando caem.'),
    olhe(0, LU.engrenagens, 0, 0, 'A mesa onde o Lumen é lubrificado. Uma gota de óleo em cada junta, e ele diz: Uuh.'),
    olhe(0, LU.quarto, 4, 0, 'O telescópio pequeno do Lumen, apontado pela janela para o alto do monte: para a luz do Observatório.'),
    olhe(1, LU.noites, 4, 4, 'As noites anotadas: uma página por noite, uma estrela por página. A data mais antiga é de antes do Eclipse.'),
    olhe(1, LU.torre, 5, 5, 'Num caderno aberto, desenhadas com a ponta da pata: três estrelas em cima do Coliseu. Uma seta sai delas e aponta para o norte.', { escondida: true }),
    olhe(0, LU.quarto, 0, 4, '', {
      abrir: { titulo: 'O baú do Lumen', tipo: 'bau', cor: '#7a6a9a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Parafuso dourado', icone: 'moeda', texto: 'Um parafuso dourado, guardado como tesouro. O Lumen não deixa ninguém pegar. Uuh.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Desenho do Helios', icone: 'pagina', texto: 'Um desenho do Helios com o Lumen no ombro. Embaixo, com letra torta: AMIGOS.' }] },
      ] },
    }),
  ],
};

// ================================================================ OS MAPAS DO CÉU DA URÂNIA
// Uma galeria dos mapas atravessa a casa de baixo até em cima, com a escada no fundo. De um lado a loja dos mapas,
// a sala de desenhar o céu, a sala de jantar e a cozinha; do outro o arquivo dos mapas, a sala das constelações
// (as estantes), o quarto da Urânia e o lavatório. Em cima, o sótão dos mapas velhos e a sala da luneta.
const MC = {
  loja: [1, 21, 16, 28] as R,
  galeria: [18, 1, 20, 28] as R,
  desenhar: [1, 11, 16, 19] as R,
  cozinha: [1, 1, 8, 9] as R,
  jantar: [10, 1, 16, 9] as R,
  arquivo: [22, 21, 38, 28] as R,
  constelacoes: [22, 11, 38, 19] as R,
  quarto: [22, 1, 30, 9] as R,
  lavatorio: [32, 1, 38, 9] as R,
  galeriaCima: [18, 1, 20, 12] as R,
  sotao: [1, 1, 16, 12] as R,
  luneta: [22, 1, 38, 12] as R,
};
const ESTANTE_DO_CEU: Livro[][] = [
  [
    { id: 'urania-catalogo', titulo: 'Catálogo das estrelas', cor: '#2a3a5a', autor: 'Urânia', paginas: ['Cada estrela com o seu nome e o seu brilho.', 'As que a Lei apagou dos mapas estão aqui com um risquinho do lado.', { texto: 'Nenhuma estrela foi embora de verdade.', nota: 'Sublinhado duas vezes.' }] },
    { id: 'urania-inverno', titulo: 'O céu de inverno', cor: '#4a6a8a', paginas: ['No inverno o céu fica mais limpo.', 'O Caçador aparece cedo e vai embora tarde.', 'Bom para desenhar com as mãos frias.'] },
    { id: 'urania-verao', titulo: 'O céu de verão', cor: '#c8a050', paginas: ['No verão o Escorpião sobe devagar.', 'Dá para desenhar deitada no telhado.', 'Cuidado com os mosquitos.'] },
  ],
];
const RASCUNHOS_DA_URANIA: Livro[][] = [
  [
    { id: 'urania-tres', titulo: 'Os Três (rascunho)', cor: '#6a3a5a', forma: 'rolo', autor: 'Urânia', paginas: ['Três estrelas novas, juntas, em cima do Coliseu.', 'Uma de cada cor.', { texto: 'Ainda não sei o nome. Sei de quem é.', nota: 'O resto da folha foi apagado e escrito de novo muitas vezes.' }] },
    { id: 'urania-mudam', titulo: 'As estrelas mudam', cor: '#3a5a4a', paginas: ['A Lei diz que o céu não muda.', 'Pus o mapa deste ano em cima do mapa de dez anos atrás.', 'Mudou.'] },
    { id: 'urania-compasso', titulo: 'Como usar o compasso', cor: '#8a8a8a', forma: 'tabuinha', paginas: ['Ponta parada no meio.', 'A outra ponta passeia em volta.', 'Não pode ter pressa.'] },
  ],
];
const MAPAS_CEU: Planta = {
  porta: 8,
  parede: '#d0ccc0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'os mapas do céu',
      w: 40,
      h: 30,
      larguraDasPortas: 3,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos mapas do céu
        comodo('loja dos mapas do céu', MC.loja, XADREZ_CEU, [
          [0, 0, 'mapa-estrelas'], [1, 0, 'mapa-estrelas'], [3, 0, 'carta-constelacao'], [5, 0, 'pilha-mapas'], [-6, 0, 'janela-arco'], [-4, 0, 'globo-celeste'], [-2, 0, 'pilha-mapas'], [-1, 0, 'vaso-grande'],
          [0, 3, 'prateleira-tinteiros', 'leste'], [0, 5, 'cesto-estrelas', 'leste'],
          [4, 3, 'balcao'], [5, 2, 'banco'], [11, 3, 'mesa-mapa'], [10, 4, 'cadeira', 'leste'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'tinteiro-azul', 'norte'], [-4, -1, 'banco-espera', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#3a4a6a' }),
        // 1: a galeria dos mapas (com a escada)
        comodo('galeria dos mapas', MC.galeria, TABUA_ESCURA, [
          [2, 0, 'vaso-grande'], [0, 7, 'mapa-estrelas', 'leste'], [2, 17, 'carta-constelacao', 'oeste'], [0, -1, 'vaso-grande', 'norte'],
        ]),
        // 2: a sala de desenhar o céu
        comodo('sala de desenhar o céu', MC.desenhar, TABUA_CLARA, [
          [0, 0, 'mapa-estrelas'], [1, 0, 'carta-constelacao'], [3, 0, 'janela-arco'], [4, 0, 'compassos'], [5, 0, 'prateleira-tinteiros'], [8, 0, 'janela-arco'], [10, 0, 'pilha-mapas'], [-1, 0, 'vaso-grande'],
          [3, 3, 'mesa-desenho-ceu'], [3, 4, 'banco-desenhista', 'norte'], [9, 3, 'mesa-desenho-ceu'], [9, 4, 'banco-desenhista', 'norte'],
          [0, 4, 'tinteiro-azul', 'leste'], [0, 6, 'potes-tinta', 'leste'], [-1, 6, 'cesto-estrelas'],
          [0, -1, 'caixas-velhas', 'norte'], [2, -1, 'pilha-rolos', 'norte'], [11, -1, 'escada-pintor', 'norte'], [-3, -1, 'banco-comprido', 'norte'], [-1, -1, 'pilha-mapas', 'norte'],
        ]),
        // 3: a cozinha
        comodo('cozinha', MC.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'despensa'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'sacos-grao'], [-1, 2, 'barril'], [-1, 7, 'cesto-legumes'], [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
          [0, -1, 'cesto-paes', 'norte'], [3, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dcdcd4' }),
        // 4: a sala de jantar
        comodo('sala de jantar', MC.jantar, MOSAICO_AZUL, [
          [0, 0, 'comoda'], [3, 0, 'afresco'], [4, 0, 'prateleira-vasos'], [-1, 0, 'vaso-grande'],
          [2, 6, 'mesa'], [2, 7, 'banco', 'norte'], [3, 7, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#d8d8e0' }),
        // 5: o arquivo dos mapas
        comodo('arquivo dos mapas', MC.arquivo, TABUA_VELHA, [
          [0, 0, 'arquivo-gaveteiro'], [2, 0, 'arquivo-gaveteiro'], [4, 0, 'pilha-mapas'], [5, 0, 'pilha-mapas'], [-5, 0, 'janela-arco'], [-3, 0, 'arquivo-processos'], [-1, 0, 'pilha-rolos'],
          [-1, 3, 'pilha-rolos'], [-1, 4, 'caixas-velhas'], [7, 3, 'mesa-mapa'], [6, 4, 'cadeira', 'leste'],
          [0, -1, 'caixote-livros', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [3, -1, 'arquivo-processos', 'norte'], [-3, -1, 'escada-pintor', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 6: a sala das constelações (as estantes)
        comodo('sala das constelações', MC.constelacoes, MOSAICO_AZUL, [
          [0, 0, 'estante'], [2, 0, 'estante'], [4, 0, 'janela-arco'], [5, 0, 'carta-constelacao'], [6, 0, 'carta-constelacao'], [8, 0, 'estante-astro'], [10, 0, 'astrolabio-parede'], [12, 0, 'mapa-estrelas'], [-2, 0, 'estante-astro'],
          [-1, 3, 'globo-celeste'], [-1, 5, 'cesto-estrelas'],
          [6, 3, 'mesa-astronomo'], [6, 4, 'banco', 'norte'], [10, 3, 'mesa-astronomo'], [10, 4, 'banco', 'norte'], [7, 6, 'tapete'],
          [0, -1, 'banco-comprido', 'norte'], [3, -1, 'castical', 'norte'], [-3, -1, 'pilha-mapas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#2a3a5a' }),
        // 7: o quarto da Urânia
        comodo('quarto da Urânia', MC.quarto, TABUA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [3, 0, 'janela-arco'], [5, 0, 'mapa-estrelas'], [6, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [3, 6, 'mesa'], [3, 7, 'banco', 'norte'],
          [0, -1, 'bau-viajante', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [-1, -1, 'braseiro', 'norte'],
        ]),
        // 8: o lavatório
        comodo('lavatório', MC.lavatorio, LADRILHO_AZUL, [
          [3, 4, 'banco-banho'],
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'espelho-bronze'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'balde-agua'], [-1, 5, 'tanque-agua', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d4dce4' }),
      ],
      semPorta: [[2, 3], [2, 4], [6, 7], [6, 8]],
    },
    {
      // EM CIMA: o sótão dos mapas velhos e a sala da luneta
      nome: 'o andar das estrelas',
      nivel: 1,
      w: 40,
      h: 14,
      parede: '#b8b4c8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 3,
      comodos: [
        comodo('galeria de cima', MC.galeriaCima, TABUA_ESCURA, [
          [2, 0, 'vaso-grande'], [0, 9, 'carta-constelacao', 'leste'],
        ]),
        comodo('sótão dos mapas velhos', MC.sotao, TABUA_VELHA, [
          [0, 0, 'pilha-mapas'], [1, 0, 'pilha-mapas'], [3, 0, 'caixas-velhas'], [4, 0, 'caixas-velhas'], [6, 0, 'janela-arco'], [8, 0, 'arquivo-gaveteiro'], [11, 0, 'malas-viajantes'], [13, 0, 'pilha-rolos'], [-1, 0, 'vaso-grande'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [0, 6, 'escada-pintor', 'leste'], [0, 8, 'cesto-esquecidos', 'leste'], [-1, 2, 'balde-goteira'], [-1, 8, 'barril'], [-1, 9, 'mapa-estrelas', 'oeste'],
          [6, 5, 'mesa-oficina'], [6, 6, 'banco', 'norte'], [10, 5, 'mesa-mapa'],
          [0, -1, 'pilha-rolos', 'norte'], [2, -1, 'arquivo-processos', 'norte'], [5, -1, 'cesto-roupa', 'norte'], [7, -1, 'banco-comprido', 'norte'], [10, -1, 'globo-celeste', 'norte'], [-3, -1, 'cesto-estrelas', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('sala da luneta', MC.luneta, XADREZ_CEU, [
          [0, 0, 'janela-arco'], [2, 0, 'janela-arco'], [4, 0, 'janela-arco'], [6, 0, 'telescopio-pequeno'], [8, 0, 'carta-constelacao'], [9, 0, 'carta-constelacao'], [11, 0, 'estante-astro'], [-3, 0, 'astrolabio-parede'], [-1, 0, 'globo-celeste'],
          [0, 2, 'castical', 'leste'], [0, 9, 'cesto-roupa', 'leste'], [-1, 3, 'cesto-estrelas'], [-1, 5, 'mapa-estrelas', 'oeste'], [-1, 7, 'estante-astro', 'oeste'],
          [6, 4, 'mesa-desenho-ceu'], [6, 5, 'banco-desenhista', 'norte'], [11, 4, 'mesa-astronomo'], [11, 5, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [3, -1, 'pilha-mapas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [7, -1, 'arquivo-gaveteiro', 'norte'], [-3, -1, 'banco-comprido', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, MC.quarto, 0, 1)],
  sentar: [lugar(0, MC.desenhar, 3, 4)],
  mover: { 'dentro-mapas-ceu': lugar(0, MC.desenhar, 3, 3) },
  estantes: [
    estante(0, MC.constelacoes, 0, 0, 'A estante do céu', ESTANTE_DO_CEU),
    estante(0, MC.constelacoes, 2, 0, 'Os rascunhos da Urânia', RASCUNHOS_DA_URANIA),
  ],
  olhar: [
    olhe(0, MC.loja, 0, 0, 'Os mapas do céu à venda, com as estrelas como elas são de verdade. Em cima da porta, uma plaquinha: O CÉU NÃO TEM DONO.'),
    olhe(0, MC.arquivo, 0, 0, 'Os mapas velhos, um para cada ano. Pondo um em cima do outro contra a luz, dá para ver as estrelas andando.'),
    olhe(0, MC.desenhar, 4, 0, 'Os compassos da Urânia. O maior desenha círculos do tamanho da mesa. O menor, do tamanho de uma estrela.'),
    olhe(0, MC.quarto, 1, 0, 'A cômoda da Urânia, com a cama do lado, embaixo da janela. Ela dorme de dia e desenha de noite.'),
    olhe(1, MC.luneta, 6, 0, 'Pela luneta da Urânia, as três estrelas novas estão bem em cima do Coliseu. Cada uma de uma cor.', { escondida: true }),
    olhe(0, MC.quarto, 0, -1, '', {
      abrir: { titulo: 'O baú da Urânia', tipo: 'bau', cor: '#2a3a5a', partes: [
        { nome: 'em cima', itens: [{ nome: 'O primeiro mapa', icone: 'pagina', texto: 'O primeiro mapa do céu que a Urânia desenhou, de criança. As estrelas são bolinhas com perninhas.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Carvão de desenhar', icone: 'pedra', texto: 'Um toquinho de carvão, quase acabando. Foi com ele que ela desenhou OS TRÊS pela primeira vez.' }] },
      ] },
    }),
  ],
};

export const PLANTAS_GRANDES_LESTE: Record<string, Planta> = {
  'oficina-lentes': OFICINA_LENTES,
  'casa-lumen': CASA_LUMEN,
  'mapas-ceu': MAPAS_CEU,
  'tumba-gladiadores': TUMBA_GLADIADORES,
  lapidario: LAPIDARIO,
  'casa-carpideiras': CASA_CARPIDEIRAS,
  'posto-porta': POSTO_PORTA,
  'pousada-milha': POUSADA_MILHA,
  'casa-fossor': CASA_FOSSOR,
  'flores-mortos': FLORES_MORTOS,
  columbario: COLUMBARIO,
  'tumba-padeiro': TUMBA_PADEIRO,
  'casa-arauto': ARAUTO,
  almofadas: ALMOFADAS,
  lembrancas: LEMBRANCAS,
  apostas: APOSTAS,
};
