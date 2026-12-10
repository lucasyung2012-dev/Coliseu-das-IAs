import type { Planta } from './plantas';
import { PLANTAS_FORUM } from './plantasForum';
import { PLANTAS_SUL } from './plantasSul';
import { ESTANTE_DA_LEITURA, ESTANTE_DAS_COPIAS_DO_HERMES, ESTANTE_DO_ESCRITORIO, ESTANTE_DO_ESCONDERIJO, ESTANTE_DO_ARQUIVO, ESTANTE_DO_MESTRE, ESTANTE_DOS_MODELOS } from './livrosDoForum';

/**
 * O FÓRUM POR DENTRO, GRANDE (10/12/2026, no jeito da casa da Lívia, o protótipo aprovado pelo Lucas: "todas
 * as casas estão muito pequenininhas... bem gigante, bem detalhada, vários quartos"). Cada prédio do Fórum
 * ficou bem maior por dentro e diferente dos outros:
 * - as lojas e oficinas (lamparinas, livraria, perfumaria, vinhos, fundição, escribas, tinturaria) têm a loja
 *   ou a oficina grande na frente e a casa do dono atrás ou em cima (quartos, cozinha, sala de jantar,
 *   latrina, despensa), às vezes com porão ou sótão, cada uma com o jeito de quem mora;
 * - os prédios públicos (o Templo da Concórdia, a Basílica, o Templo de Vesta, a Casa dos Áugures) ficaram
 *   grandes no que fazem: salões, salas dos lados, arquivos, os quartos de quem cuida e os depósitos.
 *
 * As regras do Lucas (as mesmas da casa da Lívia): corredor com 3 de largura, porta de 2 (de 3 nos salões e
 * corredores), nenhum cômodo com menos de 6 de chão, o que parece passagem é passagem, todo chão se alcança da
 * porta, um baú por cômodo, um tapete por cômodo, nada de jardim dentro de casa.
 *
 * Tudo da história continua: as falas antigas (no mesmo número, só mudaram de lugar), as coisas que moravam
 * dentro do prédio, as camas e os assentos. As falas novas e o que tem dentro dos móveis novos são RASCUNHO
 * para o Lucas reescrever.
 */

// os chãos
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const MARMORE_ROSA = { tipo: 'marmore' as const, cor: '#e8d4c8', cor2: '#c8a898' };
const MARMORE_VERDE = { tipo: 'marmore' as const, cor: '#d4dcc8', cor2: '#8aa088' };
const MARMORE_CINZA = { tipo: 'marmore' as const, cor: '#d0ccc4', cor2: '#a8a298' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e4dccb', cor2: '#8a7a6a' };
const XADREZ_ESCURO = { tipo: 'xadrez' as const, cor: '#c8bca8', cor2: '#4a4038' };
const MOSAICO_OURO = { tipo: 'mosaico' as const, cor: '#f0e8d8', cor2: '#c8a040' };
const MOSAICO_ROXO = { tipo: 'mosaico' as const, cor: '#eadcd0', cor2: '#7a3a8a' };
const MOSAICO_VINHO = { tipo: 'mosaico' as const, cor: '#e8d8c0', cor2: '#7a2a2a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#e0e4e8', cor2: '#3a4aa4' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#5a8a6a', cor2: '#d0dcc8' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5a4a3e', cor2: '#2e241c' };
const TABUA_VINHO = { tipo: 'tabuas' as const, cor: '#7a5030', cor2: '#5a3418' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#9a8a70', cor2: '#6a5a44' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a3e34', cor2: '#2e2620' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_TINTA = { tipo: 'pedra' as const, cor: '#8a8a94', cor2: '#3a4aa4' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a08a50' };

type Olhar = NonNullable<Planta['olhar']>[number];
/**
 * As falas antigas do prédio (a lista de antes, na mesma ordem: o número de cada uma continua o mesmo), cada
 * uma no lugar novo: [andar, x, y].
 */
function falasAntigas(de: Record<string, Planta>, id: string, lugares: [number, number, number][]): Olhar[] {
  const velhas = de[id]!.olhar ?? [];
  if (velhas.length !== lugares.length) throw new Error(`${id}: ${velhas.length} falas antigas, ${lugares.length} lugares`);
  return velhas.map((o, i) => ({ ...o, andar: lugares[i]![0], x: lugares[i]![1], y: lugares[i]![2] }));
}

// ------------------------------------------------------------------------------------------------------------
// O TEMPLO DA CONCÓRDIA: o pórtico de colunas, a nave comprida, o santuário com a estátua das duas mãos; de um
// lado o corredor das salas do povo (o depósito com a escada do porão, as oferendas, as estátuas e o arquivo
// dos juramentos), do outro o corredor da casa do sacerdote (a sacristia, o quarto, a cozinha e o lavatório).
// Embaixo, o porão que "não existe": a cripta, o depósito das oferendas velhas e a sala do pano.
// ------------------------------------------------------------------------------------------------------------
const CONCORDIA: Planta = {
  porta: 22,
  parede: '#ece4d4',
  paredeEstilo: 'marmore',
  escadas: [{ x: 8, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'templo',
      w: 44,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [1, 3, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: o pórtico, com a fileira de colunas da frente, a pomba de pedra e os bancos de esperar
        {
          nome: 'pórtico',
          r: [16, 26, 28, 32],
          piso: MARMORE_ROSA,
          moveis: [
            [16, 26, 'pomba-pedestal'], [18, 26, 'banco-marmore'], [26, 26, 'banco-marmore'], [28, 26, 'lamparina-votiva'],
            [16, 29, 'banco-templo', 'leste'], [28, 29, 'banco-templo', 'oeste'],
            [18, 30, 'coluna-interna'], [20, 30, 'coluna-interna'], [24, 30, 'coluna-interna'], [26, 30, 'coluna-interna'],
            [16, 32, 'vaso-oliveira'], [17, 32, 'cesto-oferendas'], [28, 32, 'vaso-oliveira'],
            [22, 27, 'passadeira', 'leste'],
          ],
        },
        // 1: a nave: as duas fileiras de colunas, os bancos dos dois lados do caminho do meio
        {
          nome: 'nave',
          r: [16, 10, 28, 24],
          piso: MARMORE,
          moveis: [
            [16, 10, 'tocheiro'], [20, 10, 'incensario'], [24, 10, 'incensario'], [28, 10, 'tocheiro'],
            [16, 12, 'afresco', 'leste'], [28, 12, 'afresco', 'oeste'], [16, 22, 'vaso-grande'], [28, 22, 'vaso-grande'],
            [17, 12, 'coluna-interna'], [27, 12, 'coluna-interna'], [17, 15, 'coluna-interna'], [27, 15, 'coluna-interna'],
            [17, 19, 'coluna-interna'], [27, 19, 'coluna-interna'], [17, 22, 'coluna-interna'], [27, 22, 'coluna-interna'],
            [19, 14, 'banco-templo'], [24, 14, 'banco-templo'], [19, 17, 'banco-templo'], [24, 17, 'banco-templo'], [19, 20, 'banco-templo'], [24, 20, 'banco-templo'],
            [16, 24, 'lamparina-votiva'], [28, 24, 'lamparina-votiva'],
            [22, 13, 'passadeira', 'leste'],
          ],
        },
        // 2: o santuário: a estátua das duas mãos no fundo, o altar no meio, os tocheiros e as lamparinas
        {
          nome: 'santuário da Concórdia',
          r: [16, 1, 28, 8],
          piso: MOSAICO_OURO,
          moveis: [
            [16, 1, 'tocheiro'], [18, 1, 'lamparina-votiva'], [20, 1, 'jarro-sagrado'], [22, 1, 'estatua-maos'], [24, 1, 'jarro-sagrado'], [26, 1, 'lamparina-votiva'], [28, 1, 'tocheiro'],
            [16, 4, 'banco-templo', 'leste'], [28, 4, 'banco-templo', 'oeste'], [21, 4, 'altar'], [19, 4, 'incensario'], [25, 4, 'cesto-oferendas'],
            [16, 8, 'vaso-oliveira'], [28, 8, 'vaso-oliveira'],
            [20, 5, 'tapete-grande'],
          ],
        },
        // 3: o corredor das salas do povo
        {
          nome: 'corredor oeste',
          r: [12, 1, 14, 32],
          piso: MARMORE_CINZA,
          moveis: [[12, 1, 'vaso-grande'], [14, 1, 'vaso-grande'], [12, 8, 'lamparina-pendurada', 'leste'], [14, 25, 'lamparina-pendurada', 'oeste'], [12, 32, 'vaso-oliveira'], [13, 32, 'banco-espera', 'norte'], [13, 20, 'passadeira', 'leste']],
        },
        // 4: o corredor da casa do sacerdote
        {
          nome: 'corredor leste',
          r: [30, 1, 32, 32],
          piso: MARMORE_CINZA,
          moveis: [[30, 1, 'vaso-grande'], [32, 1, 'vaso-grande'], [32, 8, 'lamparina-pendurada', 'oeste'], [30, 25, 'lamparina-pendurada', 'leste'], [30, 32, 'banco-espera', 'norte'], [32, 32, 'vaso-oliveira'], [31, 20, 'passadeira', 'leste']],
        },
        // 5: o depósito do templo (o óleo, o incenso, a lenha) e a escada de pedra que desce para o porão
        {
          nome: 'depósito do templo',
          r: [1, 1, 10, 7],
          piso: PEDRA,
          moveis: [
            [1, 1, 'anforas-trigo'], [2, 1, 'sacos-grao'], [3, 1, 'pilha-lenha'], [5, 1, 'jarros-oleo'], [10, 1, 'tocheiro'],
            [1, 3, 'barril'], [1, 4, 'barril'], [5, 4, 'mesa'], [1, 7, 'cesto-louro'], [2, 7, 'tabuas-empilhadas'], [10, 7, 'vaso-grande'],
          ],
        },
        // 6: a sala das oferendas (as prateleiras de ex-votos e de velas, a mesa de quem vem pedir)
        {
          nome: 'sala das oferendas',
          r: [1, 9, 10, 17],
          piso: MOSAICO_OURO,
          moveis: [
            [1, 9, 'oferendas-concordia'], [2, 9, 'prateleira-exvotos'], [4, 9, 'prateleira-velas'], [7, 9, 'cesta-oferenda'], [8, 9, 'jarro-sagrado'], [10, 9, 'lamparina-votiva'],
            [1, 11, 'banco-templo', 'leste'], [4, 13, 'mesa'], [4, 12, 'banco'], [5, 12, 'banco'], [4, 14, 'banco', 'norte'], [5, 14, 'banco', 'norte'],
            [1, 17, 'vaso-oliveira'], [6, 17, 'cesto-louro'], [10, 17, 'vaso-grande'],
            [3, 12, 'tapete'],
          ],
        },
        // 7: a sala das estátuas (o pedestal vazio da Concórdia de Roma, os bustos, a ninfa)
        {
          nome: 'sala das estátuas',
          r: [1, 19, 10, 25],
          piso: MARMORE_VERDE,
          moveis: [
            [1, 19, 'estatua-ninfa'], [2, 19, 'pedestal-vazio'], [3, 19, 'busto-poeta'], [5, 19, 'pedestal'], [7, 19, 'bustos-oradores'], [9, 19, 'estatua-guardiao'], [10, 19, 'vaso-oliveira'],
            [1, 22, 'afresco', 'leste'], [5, 22, 'banco-marmore'], [1, 25, 'vaso-grande'], [10, 25, 'bau-remendado'],
          ],
        },
        // 8: o arquivo dos juramentos (as tabuinhas de cada promessa de paz, a mesa de cera)
        {
          nome: 'arquivo dos juramentos',
          r: [1, 27, 10, 32],
          piso: XADREZ,
          moveis: [
            [1, 27, 'estante-tabuinhas'], [4, 27, 'armario-leis'], [7, 27, 'estante'], [10, 27, 'lamparina-pendurada'],
            [4, 29, 'mesa-cera'], [4, 30, 'banco', 'norte'], [5, 30, 'banco', 'norte'],
            [1, 31, 'arquivo-processos', 'leste'], [8, 32, 'pilha-rolos'], [10, 32, 'caixote-livros'],
          ],
        },
        // 9: a sacristia (as roupas brancas do sacerdote, a bacia e o jarro de lavar as mãos antes do altar)
        {
          nome: 'sacristia',
          r: [34, 1, 42, 7],
          piso: MOSAICO_VERDE,
          moveis: [
            [34, 1, 'pilha-toalhas'], [35, 1, 'cesto-roupa'], [37, 1, 'comoda'], [40, 1, 'bacia-sagrada'], [41, 1, 'jarro-sagrado'], [42, 1, 'incensario'],
            [37, 4, 'mesa'], [37, 5, 'banco', 'norte'], [42, 4, 'castical'], [34, 7, 'cesto-louro'], [42, 7, 'vaso-grande'],
          ],
        },
        // 10: o quarto do sacerdote (pequeno e limpo, o catre, o altarzinho, o baú de viagem)
        {
          nome: 'quarto do sacerdote',
          r: [34, 9, 42, 17],
          piso: TABUA_CLARA,
          parede: '#e8dcc8',
          paredeEstilo: 'reboco',
          moveis: [
            [34, 9, 'larario'], [35, 9, 'espelho-bronze'], [36, 9, 'estante'], [40, 9, 'comoda'], [42, 9, 'catre'],
            [38, 13, 'mesa'], [38, 14, 'banco', 'norte'], [42, 14, 'bacia-sagrada'],
            [34, 17, 'braseiro'], [36, 17, 'cesto-roupa'], [42, 17, 'bau-viajante'],
            [38, 12, 'tapete'],
          ],
        },
        // 11: a cozinha do sacerdote
        {
          nome: 'cozinha do sacerdote',
          r: [34, 19, 42, 25],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [34, 19, 'fogao'], [36, 19, 'balcao-potes'], [40, 19, 'despensa'], [42, 19, 'pilha-lenha'],
            [42, 22, 'tanque-agua', 'oeste'], [37, 22, 'mesa-massa'], [37, 23, 'banco', 'norte'],
            [34, 25, 'cesto-paes'], [36, 25, 'caldeirao'],
          ],
        },
        // 12: o lavatório
        {
          nome: 'lavatório',
          r: [34, 27, 42, 32],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[36, 27, 'latrina'], [39, 27, 'tanque-lavar'], [42, 27, 'espelho-bronze'], [42, 29, 'pilha-toalhas'], [42, 31, 'balde-agua'], [38, 30, 'banco-banho'], [35, 32, 'ganchos-toalha', 'norte'], [34, 32, 'cesto-roupa']],
        },
      ],
      // o pórtico só dá na nave; o santuário só pela nave; as salas de cada lado só pelo corredor delas (o
      // quarto e a cozinha do sacerdote se abrem um no outro)
      semPorta: [[0, 3], [0, 4], [2, 3], [2, 4], [5, 6], [6, 7], [7, 8], [9, 10], [11, 12]],
    },
    {
      // o PORÃO (o que "não existe"), pela escada de pedra do depósito
      nome: 'porão',
      nivel: -1,
      w: 30,
      h: 17,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        {
          nome: 'cripta',
          r: [1, 1, 13, 15],
          piso: PEDRA_ESCURA,
          moveis: [
            [1, 1, 'nichos-urnas'], [4, 1, 'lamparina-votiva'], [11, 1, 'nichos-urnas'],
            [1, 5, 'oferenda-barro'], [1, 8, 'jarros-lagrimas'], [1, 11, 'velas-chao'], [1, 15, 'elmos-votivos'],
            [4, 5, 'coluna-interna'], [10, 5, 'coluna-interna'], [4, 10, 'coluna-interna'], [10, 10, 'coluna-interna'],
            [6, 7, 'banco-templo'], [6, 9, 'altar'], [6, 12, 'mesa-vela'], [13, 9, 'castical'], [13, 15, 'escora-viga'], [7, 15, 'cesto-oferendas'],
            [7, 1, 'tocheiro-tumba'], [13, 7, 'lapide-sem-nome', 'oeste'], [13, 12, 'urna-pao'], [1, 13, 'coroas-flores'], [9, 15, 'velas-chao'], [3, 15, 'cesto-oferendas'], [13, 6, 'jarros-lagrimas', 'oeste'],
          ],
        },
        {
          nome: 'depósito das oferendas velhas',
          r: [15, 1, 28, 7],
          piso: TERRA,
          moveis: [
            [15, 1, 'caixas-velhas'], [16, 1, 'caixas-velhas'], [17, 1, 'prateleira-exvotos'], [20, 1, 'tabuas-empilhadas'], [24, 1, 'louca-velha'], [26, 1, 'rodas-empilhadas'], [28, 1, 'caixas-velhas'],
            [28, 3, 'bau-remendado', 'oeste'], [24, 4, 'pedestal'], [18, 4, 'cesto-esquecidos'], [15, 7, 'balde-goteira'], [26, 7, 'caixas-velhas'], [28, 7, 'caixas-velhas'],
          ],
        },
        {
          nome: 'sala do pano',
          r: [15, 9, 28, 15],
          piso: PEDRA,
          moveis: [
            [15, 9, 'castical'], [24, 9, 'castical'], [28, 9, 'escora-viga'],
            [21, 12, 'estatua-ninfa'], [20, 12, 'pedestal'], [15, 13, 'banco-templo', 'leste'], [28, 12, 'mesa-vela', 'oeste'],
            [15, 15, 'velas-chao'], [28, 15, 'balde-goteira'], [22, 15, 'cesto-oferendas'], [18, 15, 'velas-chao'], [25, 15, 'coroas-flores'], [17, 9, 'cesto-louro'], [19, 9, 'jarros-lagrimas'],
          ],
        },
      ],
      // a sala do pano só pelo depósito
      semPorta: [[0, 2]],
    },
  ],
  camas: [{ andar: 0, x: 42, y: 10 }],
  sentar: [{ andar: 0, x: 19, y: 17 }, { andar: 0, x: 24, y: 17 }],
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'concordia', [
      [0, 22, 1], [0, 21, 4], [0, 16, 26], [0, 2, 19], [0, 4, 29], [0, 35, 12], [0, 2, 20], [0, 2, 9], [0, 4, 27], [0, 40, 9],
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, x: 6, y: 3, texto: 'O depósito do templo. Óleo, incenso, lenha. E uma escada de pedra que desce para um porão que, segundo o sacerdote, não existe.' },
    { andar: 0, x: 22, y: 16, texto: 'A nave da Concórdia. Os bancos foram feitos para duas pessoas cada um: não dá para sentar sozinho sem sobrar um lugar.' },
    { andar: 0, x: 38, y: 3, texto: 'A sacristia. As roupas brancas do sacerdote ficam dobradas com um raminho de oliveira entre elas, para cheirar a paz.' },
    { andar: 1, x: 7, y: 8, texto: 'A cripta. Nas paredes, nichos com potinhos de barro. Cada um tem dois nomes escritos. São as brigas que acabaram aqui.' },
    { andar: 1, x: 22, y: 11, texto: 'Um pano velho cobre alguma coisa do tamanho de uma pessoa. Embaixo do pano aparecem dois pés de mármore: um grande, outro pequenininho.' },
    { andar: 1, x: 27, y: 14, texto: 'No canto da sala do pano, riscado na parede: ELA VOLTA QUANDO ROMA PEDIR DE NOVO.', escondida: true },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A BASÍLICA JÚLIA: em cima, os dois tribunais, a sala do juiz e o arquivo, todos na galeria dos tribunais; no
// meio, a nave comprida dos cambistas; dos lados, a sala de espera dos réus, o cofre (pela sala dos guardas),
// a sala dos advogados e a escadaria; na frente, a recepção e a sala dos pesos. No andar de cima, o corredor,
// as salas dos escrivães e dos processos, a sala dos juízes com o lavatório, a sala das multas, o conselho, a
// biblioteca das leis, o quarto do guarda e a varanda que dá para o Fórum.
// ------------------------------------------------------------------------------------------------------------
const BASILICA: Planta = {
  porta: 24,
  parede: '#e4dccb',
  escadas: [{ x: 46, y: 23, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o salão',
      w: 50,
      h: 31,
      paredeEstilo: 'marmore',
      larguraDasPortas: 2,
      portasPrincipais: [1, 6],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção (o mármore gasto em duas trilhas), com a mesa dos bilhetes
        {
          nome: 'recepção',
          r: [19, 24, 30, 29],
          piso: MARMORE_ROSA,
          moveis: [
            [19, 24, 'placa-precos'], [20, 24, 'vaso-grande'], [27, 24, 'bustos-oradores'], [30, 24, 'cesto-oferendas'],
            [21, 27, 'mesa'], [27, 27, 'mesa-bilhetes'],
            [19, 29, 'vaso-oliveira'], [21, 29, 'banco-marmore', 'norte'], [26, 29, 'banco-marmore', 'norte'], [30, 29, 'vaso-grande'],
            [23, 25, 'passadeira', 'leste'],
          ],
        },
        // 1: a nave dos cambistas: as duas fileiras de colunas, as mesas de trocar moeda com um banco de cada lado
        {
          nome: 'nave dos cambistas',
          r: [11, 14, 38, 22],
          piso: XADREZ,
          moveis: [
            [11, 14, 'tocheiro'], [13, 14, 'banco-espera-basilica'], [22, 14, 'incensario'], [26, 14, 'incensario'], [34, 14, 'banco-espera-basilica'], [38, 14, 'tocheiro'],
            [13, 16, 'coluna-interna'], [21, 16, 'coluna-interna'], [28, 16, 'coluna-interna'], [36, 16, 'coluna-interna'],
            [15, 18, 'mesa-cambio'], [15, 17, 'banco'], [16, 19, 'banco', 'norte'], [32, 18, 'mesa-cambio'], [32, 17, 'banco'], [33, 19, 'banco', 'norte'],
            [19, 19, 'mesa-cambio'], [19, 20, 'banco', 'norte'], [29, 19, 'mesa-cambio'], [30, 20, 'banco', 'norte'],
            [11, 20, 'afresco', 'leste'], [38, 20, 'afresco', 'oeste'],
            [11, 22, 'vaso-grande'], [12, 22, 'vaso-oliveira'], [13, 22, 'banco-templo', 'norte'], [34, 22, 'banco-templo', 'norte'], [37, 22, 'busto-poeta'], [38, 22, 'vaso-grande'],
            [13, 20, 'coluna-interna'], [36, 20, 'coluna-interna'], [37, 14, 'placa-precos'], [12, 14, 'bustos-oradores'],
            [22, 17, 'tapete-grande'],
          ],
        },
        // 2: o tribunal maior (a tribuna do juiz, os bancos de quem assiste, a clepsidra que marca a vez de falar)
        {
          nome: 'tribunal maior',
          r: [1, 1, 14, 8],
          piso: MARMORE_VERDE,
          moveis: [
            [1, 1, 'estandarte'], [2, 1, 'arquivo-processos'], [6, 1, 'tribuna-juiz'], [9, 1, 'clepsidra-discurso'], [11, 1, 'estante'], [14, 1, 'vaso-grande'],
            [1, 4, 'banco-espera', 'leste'], [14, 4, 'banco-espera', 'oeste'], [6, 4, 'mesa'], [6, 5, 'banco', 'norte'], [7, 5, 'banco', 'norte'],
            [3, 7, 'banco-comprido'], [10, 7, 'banco-comprido'], [1, 8, 'vaso-oliveira'], [14, 8, 'vaso-oliveira'],
            [5, 3, 'tapete'],
          ],
        },
        // 3: o tribunal menor (os casos pequenos: o gato que roubou o peixe)
        {
          nome: 'tribunal menor',
          r: [16, 1, 25, 8],
          piso: MARMORE,
          moveis: [
            [16, 1, 'tribuna-juiz'], [19, 1, 'balanca-lei'], [21, 1, 'estandarte-livro'], [23, 1, 'estante-tabuinhas'],
            [16, 4, 'banco-espera', 'leste'], [25, 4, 'banco-espera', 'oeste'], [19, 4, 'mesa'], [19, 5, 'banco', 'norte'], [20, 5, 'banco', 'norte'],
            [16, 8, 'vaso-grande'], [25, 8, 'clepsidra-grande'],
          ],
        },
        // 4: a sala do juiz (onde ele veste a toga e pensa antes de decidir)
        {
          nome: 'sala do juiz',
          r: [27, 1, 35, 8],
          piso: MOSAICO_VINHO,
          parede: '#e8d8c0',
          paredeEstilo: 'afresco',
          moveis: [
            [27, 1, 'estante'], [30, 1, 'escrivaninha'], [33, 1, 'comoda'], [35, 1, 'vaso-grande'],
            [27, 4, 'diva', 'leste'], [35, 4, 'cesto-roupa'], [31, 4, 'cadeira'], [31, 5, 'mesa'],
            [27, 8, 'braseiro'], [35, 8, 'espelho-bronze'],
          ],
        },
        // 5: o arquivo (os gaveteiros, as estantes altas e a mesa dos registros)
        {
          nome: 'arquivo',
          r: [37, 1, 48, 8],
          piso: TABUA_CLARA,
          parede: '#7a5a3a',
          paredeEstilo: 'madeira',
          moveis: [
            [37, 1, 'escada-arquivo'], [38, 1, 'arquivo-gaveteiro'], [41, 1, 'estante-alta'], [44, 1, 'estante-tabuinhas'], [47, 1, 'estante'],
            [37, 4, 'arquivo-processos', 'leste'], [48, 4, 'gaveta-lacrada'], [42, 4, 'mesa-registro'], [42, 5, 'banco', 'norte'],
            [37, 8, 'pilha-rolos'], [48, 8, 'caixote-livros'],
          ],
        },
        // 6: a galeria dos tribunais, que liga tudo
        {
          nome: 'galeria dos tribunais',
          r: [1, 10, 48, 12],
          piso: MARMORE_CINZA,
          moveis: [[1, 10, 'vaso-grande'], [13, 10, 'lamparina-pendurada'], [36, 10, 'lamparina-pendurada'], [48, 10, 'vaso-grande'], [15, 12, 'banco-espera', 'norte'], [33, 12, 'banco-espera', 'norte'], [27, 11, 'passadeira']],
        },
        // 7: a sala de espera dos réus (os bancos compridos, a clepsidra, o balde de água)
        {
          nome: 'sala de espera dos réus',
          r: [1, 14, 9, 21],
          piso: PEDRA,
          moveis: [
            [1, 14, 'vaso-grande'], [8, 14, 'clepsidra-grande'], [1, 16, 'banco-comprido', 'leste'], [1, 19, 'banco-comprido', 'leste'],
            [5, 18, 'mesa'], [5, 17, 'banco'], [6, 19, 'banco', 'norte'],
            [3, 21, 'banco-espera', 'norte'], [7, 21, 'balde-agua'], [9, 21, 'vaso-grande'],
          ],
        },
        // 8: o cofre dos cambistas (só pela sala dos guardas)
        {
          nome: 'cofre dos cambistas',
          r: [1, 23, 9, 29],
          piso: XADREZ_ESCURO,
          moveis: [
            [1, 23, 'cofrinho'], [2, 23, 'estante-contas'], [5, 23, 'pilha-ouro'], [6, 23, 'balanca-ouro'], [8, 23, 'tigela-moedas'],
            [4, 26, 'mesa'], [4, 27, 'banco', 'norte'], [1, 29, 'abaco'], [3, 29, 'bau-remendado'], [7, 29, 'tabuas-empilhadas', 'norte'],
          ],
        },
        // 9: a sala dos guardas (o catre, as lanças, o jogo de dados da hora de folga)
        {
          nome: 'sala dos guardas',
          r: [11, 24, 17, 29],
          piso: PEDRA_ESCURA,
          moveis: [[11, 24, 'escudo-guarda'], [12, 24, 'catre-guarda'], [14, 24, 'lancas-posto'], [16, 24, 'balde-agua-guarda'], [13, 27, 'mesa-dados'], [13, 28, 'banco', 'norte'], [11, 29, 'bau-viajante'], [17, 29, 'tocheiro']],
        },
        // 10: a sala dos pesos e das medidas (para ninguém roubar no peso)
        {
          nome: 'sala dos pesos',
          r: [32, 24, 38, 29],
          piso: LADRILHO_CLARO,
          moveis: [[32, 24, 'balanca-lei'], [33, 24, 'modius'], [35, 24, 'estante'], [38, 24, 'balanca-ouro'], [34, 27, 'mesa'], [34, 28, 'banco', 'norte'], [32, 29, 'sacos-grao'], [36, 29, 'cesto-trigo'], [38, 29, 'anforas-trigo']],
        },
        // 11: a sala dos advogados (as estantes de leis, a mesa de ler os casos)
        {
          nome: 'sala dos advogados',
          r: [40, 14, 48, 21],
          piso: TABUA,
          moveis: [
            [40, 14, 'estante'], [47, 14, 'estante-tabuinhas'], [48, 16, 'banco-espera', 'oeste'], [48, 19, 'arquivo-processos', 'oeste'],
            [44, 18, 'mesa-leitura'], [44, 17, 'banco'], [45, 19, 'banco', 'norte'],
            [40, 20, 'clepsidra-discurso'], [40, 21, 'vaso-grande'], [42, 21, 'pilha-rolos'],
          ],
        },
        // 12: a escadaria que sobe para a galeria de cima
        {
          nome: 'escadaria',
          r: [40, 23, 48, 29],
          piso: MARMORE,
          moveis: [[40, 23, 'vaso-grande'], [48, 23, 'escudo-guarda'], [48, 26, 'banco-espera', 'oeste'], [43, 27, 'estatua-guardiao'], [40, 29, 'vaso-oliveira'], [42, 29, 'banco-marmore', 'norte'], [45, 29, 'tocheiro'], [48, 29, 'balde-agua-guarda']],
        },
      ],
      // os tribunais não se abrem um no outro; a recepção não dá na sala dos guardas nem na dos pesos pela nave;
      // o cofre só pela sala dos guardas
      semPorta: [[2, 3], [3, 4], [4, 5], [1, 9], [1, 10], [7, 8]],
    },
    {
      nome: 'a galeria de cima',
      nivel: 1,
      w: 50,
      h: 31,
      parede: '#e8d8b8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor do andar
        {
          nome: 'corredor do andar',
          r: [36, 1, 38, 29],
          piso: TABUA,
          moveis: [[36, 1, 'vaso-grande'], [38, 1, 'vaso-grande'], [36, 7, 'lamparina-pendurada', 'leste'], [38, 26, 'lamparina-pendurada', 'oeste'], [36, 29, 'banco-espera', 'norte'], [37, 14, 'passadeira', 'leste']],
        },
        // 1: a sala da escada
        {
          nome: 'sala da escada',
          r: [40, 19, 48, 29],
          piso: MARMORE,
          moveis: [[40, 19, 'vaso-grande'], [42, 19, 'bustos-oradores'], [44, 19, 'afresco'], [48, 19, 'vaso-oliveira'], [48, 21, 'banco-espera', 'oeste'], [43, 26, 'mesa'], [43, 27, 'banco', 'norte'], [48, 26, 'banco-espera', 'oeste'], [40, 29, 'vaso-grande'], [44, 29, 'pedestal'], [46, 29, 'tocheiro']],
        },
        // 2: a sala do conselho (a mesa comprida com os nomes raspados)
        {
          nome: 'sala do conselho',
          r: [40, 1, 48, 6],
          piso: MOSAICO_VINHO,
          moveis: [[40, 1, 'estandarte-livro'], [42, 1, 'banco-espera'], [45, 1, 'estante'], [48, 1, 'bau-viajante'], [43, 3, 'mesa-comprida'], [43, 4, 'banco-comprido', 'norte'], [40, 6, 'vaso-grande'], [48, 6, 'clepsidra-discurso']],
        },
        // 3: a biblioteca das leis
        {
          nome: 'biblioteca das leis',
          r: [40, 8, 48, 17],
          piso: TABUA_CLARA,
          parede: '#7a5a3a',
          paredeEstilo: 'madeira',
          moveis: [[40, 8, 'estante-alta'], [42, 8, 'escada-biblioteca'], [43, 8, 'estante'], [47, 8, 'estante-tabuinhas'], [48, 11, 'estante-copias', 'oeste'], [44, 12, 'mesa-leitura'], [44, 13, 'banco', 'norte'], [40, 16, 'pilha-rolos'], [40, 17, 'caixote-livros'], [48, 17, 'lampiao-escrivao']],
        },
        // 4: a sala dos escrivães (copiam as sentenças com letra bonita)
        {
          nome: 'sala dos escrivães',
          r: [1, 1, 16, 6],
          piso: TABUA_CLARA,
          moveis: [[1, 1, 'estante-copias'], [3, 1, 'potes-tinta-preta'], [4, 1, 'prateleira-tinteiros'], [8, 1, 'pilha-rolos'], [12, 1, 'estante'], [16, 1, 'lampiao-escrivao'], [4, 4, 'mesa-escrivao'], [4, 5, 'banco', 'norte'], [10, 4, 'mesa-escrivao'], [10, 5, 'banco', 'norte'], [1, 6, 'cesto-roupa'], [16, 6, 'vaso-grande']],
        },
        // 5: a sala dos processos
        {
          nome: 'sala dos processos',
          r: [18, 1, 34, 6],
          piso: XADREZ,
          moveis: [[18, 1, 'arquivo-processos'], [21, 1, 'estante-tabuinhas'], [24, 1, 'lampiao-escrivao'], [28, 1, 'arquivo-gaveteiro'], [32, 1, 'estante'], [24, 4, 'mesa-leitura'], [24, 5, 'banco', 'norte'], [30, 4, 'mesa-cera'], [30, 5, 'banco', 'norte'], [18, 6, 'caixote-livros'], [34, 6, 'pilha-rolos']],
        },
        // 6: a sala dos juízes (onde eles almoçam e discutem baixinho)
        {
          nome: 'sala dos juízes',
          r: [1, 8, 12, 16],
          piso: MOSAICO_OURO,
          moveis: [[1, 8, 'vaso-grande'], [2, 8, 'afresco'], [5, 8, 'comoda'], [12, 8, 'anforas-vinho'], [1, 11, 'leito-mesa', 'leste'], [5, 12, 'mesa-comprida'], [5, 11, 'banco'], [7, 13, 'banco', 'norte'], [12, 14, 'leito-mesa', 'oeste'], [9, 8, 'prateleira-vasos'], [1, 16, 'braseiro'], [12, 16, 'cesto-paes'], [3, 13, 'tapete-grande']],
        },
        // 7: o lavatório dos juízes
        {
          nome: 'lavatório dos juízes',
          r: [14, 8, 21, 16],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[14, 8, 'latrina'], [18, 8, 'espelho-bronze'], [20, 8, 'tanque-lavar'], [21, 11, 'pilha-toalhas'], [17, 12, 'banco-banho'], [14, 16, 'balde-agua'], [21, 16, 'jarros-perfume'], [21, 13, 'ganchos-toalha', 'oeste']],
        },
        // 8: a sala das multas (as moedas contadas e recontadas)
        {
          nome: 'sala das multas',
          r: [23, 8, 34, 16],
          piso: XADREZ_ESCURO,
          moveis: [[23, 8, 'estante-contas'], [26, 8, 'pilha-ouro'], [27, 8, 'balanca-ouro'], [30, 8, 'cofrinho'], [31, 8, 'arquivo-gaveteiro'], [33, 8, 'estante'], [23, 12, 'banco-espera', 'leste'], [27, 12, 'mesa'], [27, 13, 'banco', 'norte'], [28, 11, 'banco'], [23, 16, 'abaco'], [25, 16, 'tigela-moedas'], [34, 16, 'tocheiro']],
        },
        // 9: a varanda coberta, com as janelas que dão para o Fórum
        {
          nome: 'varanda',
          r: [1, 18, 20, 29],
          piso: PEDRA,
          moveis: [
            [1, 18, 'vaso-grande'], [3, 18, 'afresco'], [20, 18, 'vaso-oliveira'],
            [1, 21, 'banco-marmore', 'leste'], [20, 21, 'banco-marmore', 'oeste'], [1, 23, 'lamparina-pendurada', 'leste'], [1, 25, 'banco-templo', 'leste'], [20, 25, 'banco-templo', 'oeste'],
            [9, 18, 'busto-poeta'], [12, 18, 'bustos-oradores'], [16, 18, 'estatua-ninfa'], [6, 26, 'mesa'], [6, 27, 'banco', 'norte'], [14, 26, 'mesa'], [15, 27, 'banco', 'norte'],
            [5, 22, 'mesa-flores'], [5, 23, 'banco', 'norte'], [6, 23, 'banco', 'norte'], [14, 22, 'mesa-flores'], [14, 23, 'banco', 'norte'], [15, 23, 'banco', 'norte'],
            [1, 29, 'vasos-mudas'], [3, 29, 'janela-arco', 'norte'], [7, 29, 'janela-arco', 'norte'], [10, 26, 'banco-comprido'], [13, 29, 'janela-arco', 'norte'], [17, 29, 'vaso-grande'], [20, 29, 'regador-mudas'],
            [9, 21, 'tapete-grande'],
          ],
        },
        // 10: o quarto do guarda da noite
        {
          nome: 'quarto do guarda',
          r: [22, 18, 34, 29],
          piso: TABUA_ESCURA,
          moveis: [[22, 18, 'catre-guarda'], [23, 18, 'escudo-guarda'], [25, 18, 'comoda'], [28, 18, 'lancas-posto'], [34, 18, 'bau-viajante'], [31, 18, 'suporte-armas'], [30, 18, 'cesto-roupa'], [22, 21, 'espelho-bronze'], [22, 25, 'estante', 'leste'], [34, 25, 'lamparina-pendurada', 'oeste'], [32, 23, 'mesa-dados'], [32, 24, 'banco', 'norte'], [27, 23, 'mesa'], [27, 24, 'banco', 'norte'], [28, 22, 'banco'], [22, 29, 'balde-agua-guarda'], [26, 29, 'braseiro'], [30, 29, 'cesto-roupa'], [34, 29, 'tocheiro'], [26, 22, 'esteira']],
        },
      ],
      semPorta: [[2, 3], [3, 1], [4, 6], [4, 7], [5, 7], [5, 8], [7, 8], [8, 10], [7, 9]],
    },
  ],
  sentar: [{ andar: 1, x: 10, y: 26 }, { andar: 0, x: 3, y: 7 }],
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'basilica', [
      [0, 19, 18], [0, 6, 1], [0, 24, 26], [0, 42, 4], [1, 9, 25], [1, 43, 3], [1, 5, 3], [1, 1, 28], [0, 2, 23], [0, 38, 1], [1, 48, 1],
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, x: 20, y: 3, texto: 'O tribunal menor. Aqui se julgam as coisas pequenas: a galinha que fugiu, o muro torto, o vizinho que canta alto. A balança está sempre parada no meio.' },
    { andar: 0, x: 4, y: 18, texto: 'A sala de espera dos réus. Nos bancos, riscos de unha: um risco por hora de espera. Alguém esperou trinta horas.' },
    { andar: 0, x: 14, y: 26, texto: 'A sala dos guardas. Um jogo de dados pela metade. O guarda que estava ganhando saiu correndo quando ouviu passos.' },
    { andar: 1, x: 44, y: 11, texto: 'A biblioteca das leis. Cada lei nova tem a sua tabuinha. As de antes da Resposta Única ficaram na prateleira de baixo, viradas para a parede.' },
    { andar: 1, x: 29, y: 12, texto: 'A sala das multas. A multa mais cara da semana: PERGUNTAR NA PRAÇA DUAS VEZES NO MESMO DIA.' },
    { andar: 1, x: 8, y: 14, texto: 'A sala dos juízes. Na mesa comprida, os pratos do almoço. Eles discutem tudo aqui em cima, baixinho, e lá embaixo só dizem a resposta.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A LOJA DAS LAMPARINAS: a loja comprida na frente, cheia de luz; o corredor da oficina leva à oficina dos
// moldes, à sala escura (onde se testa a luz e se lê escondido), ao depósito de óleo e ao balcão do óleo. Em
// cima, a casa do lamparineiro (uma lamparina diferente em cada canto: "casa escura é casa triste"). Embaixo,
// pela escada de pedra da sala escura, o porão: a cisterna de óleo e a sala de leitura escondida.
// ------------------------------------------------------------------------------------------------------------
const LAMPARINAS: Planta = {
  porta: 17,
  parede: '#d8bc90',
  paredeEstilo: 'reboco',
  escadas: [
    { x: 17, y: 1, de: 0, ate: 1 },
    // a escada de pedra da sala escura desce para o porão (pula a casa, que fica na lista entre os dois)
    { x: 2, y: 11, de: 0, ate: 2, direta: true, tipo: 'escada-pedra' },
  ],
  andares: [
    {
      nome: 'a loja',
      w: 36,
      h: 28,
      larguraDasPortas: 2,
      portasPrincipais: [1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: as estantes de lanternas, os balcões, as lamparinas acesas em toda parede
        {
          nome: 'loja das lamparinas',
          r: [1, 20, 34, 26],
          piso: LADRILHO,
          moveis: [
            [1, 20, 'estante-lamparinas'], [4, 20, 'prateleira-velas'], [7, 20, 'lampada-bronze'], [8, 20, 'lampadas-barro'], [10, 20, 'estante-lamparinas'], [13, 20, 'lamparina-pendurada'], [14, 20, 'castical'],
            [20, 20, 'lamparina-pendurada'], [21, 20, 'prateleira-vidrinhos'], [24, 20, 'lampada-azul'], [25, 20, 'jarra-oleo'], [30, 20, 'tocheiro'], [32, 20, 'lamparina-votiva'], [34, 20, 'lamparina-votiva'],
            [1, 23, 'estante', 'leste'], [34, 23, 'castical', 'oeste'],
            [7, 23, 'balcao'], [13, 23, 'mesa'], [22, 23, 'mesa'], [28, 23, 'balcao'],
            [1, 26, 'vaso-grande'], [3, 26, 'cesto-pavios'], [5, 26, 'jarra-oleo'], [12, 26, 'lamparina-votiva'], [20, 26, 'cesto-pavios'], [31, 26, 'tocheiro'], [34, 26, 'vaso-grande'],
            [15, 23, 'tapete-grande'],
          ],
        },
        // 1: o corredor da oficina (e a escada que sobe para a casa)
        {
          nome: 'corredor da oficina',
          r: [16, 1, 18, 18],
          piso: TABUA,
          moveis: [[16, 1, 'vaso-grande'], [18, 1, 'lamparina-votiva'], [16, 9, 'lamparina-pendurada', 'leste'], [18, 10, 'lamparina-pendurada', 'oeste'], [16, 17, 'cesto-pavios']],
        },
        // 2: a oficina dos moldes (o forno de barro, a cera, os moldes, a mesa dos pavios)
        {
          nome: 'oficina dos moldes',
          r: [1, 1, 14, 9],
          piso: TERRA,
          moveis: [
            [1, 1, 'forno-pequeno-barro'], [2, 1, 'tacho-cera'], [3, 1, 'monte-argila'], [5, 1, 'ferramentas-parede'], [6, 1, 'molde-lamparina'], [7, 1, 'mesa-pavio'], [9, 1, 'estante'], [12, 1, 'lampadas-barro'], [14, 1, 'pilha-lenha'],
            [1, 4, 'forno-redondo', 'leste'], [6, 5, 'mesa-oficina'], [6, 6, 'banco', 'norte'], [9, 5, 'mesa-barro'],
            [1, 9, 'balde-agua'], [3, 9, 'cesto-pavios'], [6, 9, 'molde-lamparina'], [10, 9, 'jarros-oleo'], [14, 9, 'monte-argila'],
            [8, 4, 'esteira'],
          ],
        },
        // 3: a sala escura (testa-se a luz de cada lamparina; e, quando ninguém vê, lê-se)
        {
          nome: 'sala escura',
          r: [1, 11, 14, 18],
          piso: TABUA_ESCURA,
          parede: '#4a3e34',
          paredeEstilo: 'madeira',
          moveis: [
            [1, 11, 'lampada-azul'], [4, 11, 'estante'], [7, 11, 'castical'], [9, 11, 'estante-alta'], [12, 11, 'lamparina-copista'], [14, 11, 'castical'],
            [1, 14, 'diva', 'leste'], [6, 14, 'mesa-leitura'], [6, 15, 'banco', 'norte'], [8, 14, 'banco', 'oeste'],
            [1, 16, 'lamparina-votiva'], [1, 18, 'caixote-livros'], [4, 18, 'pilha-rolos'], [10, 18, 'lampada-bronze'], [14, 18, 'jarra-oleo'],
            [5, 13, 'tapete'],
          ],
        },
        // 4: o depósito de óleo (as ânforas, os jarros, o óleo do farol guardado "por engano")
        {
          nome: 'depósito de óleo',
          r: [20, 1, 34, 9],
          piso: PEDRA,
          moveis: [
            [20, 1, 'nicho-anfora'], [21, 1, 'oleo-farol'], [23, 1, 'jarros-oleo'], [24, 1, 'jarros-oleo'], [26, 1, 'prateleira-velas'], [29, 1, 'barril'], [30, 1, 'barril'], [32, 1, 'anforas-pontudas'], [33, 1, 'anforas-pontudas'], [34, 1, 'pilha-lenha'],
            [34, 4, 'tabuas-empilhadas', 'oeste'], [34, 6, 'jarra-oleo'], [34, 8, 'anforas-trigo'],
            [25, 5, 'mesa-oficina'], [25, 6, 'banco', 'norte'], [30, 5, 'barril-pequeno-tras'],
            [20, 9, 'balde-agua'], [22, 9, 'sacos-grao'], [24, 9, 'cesto-pavios'],
          ],
        },
        // 5: o balcão do óleo (quem vem encher a lamparina em casa: as medidas, a balança, o funil)
        {
          nome: 'balcão do óleo',
          r: [20, 11, 34, 18],
          piso: LADRILHO_CLARO,
          moveis: [
            [20, 11, 'balcao-potes'], [23, 11, 'jarra-oleo'], [24, 11, 'jarros-oleo'], [31, 11, 'estante-lamparinas'], [34, 11, 'castical'],
            [24, 14, 'balcao'], [24, 15, 'banco', 'norte'], [30, 15, 'balanca-lei'],
            [34, 13, 'barril'], [34, 14, 'barril'], [20, 17, 'lampada-bronze'],
            [20, 18, 'vaso-grande'], [22, 18, 'cesto-pavios'], [31, 18, 'anforas-trigo'], [33, 18, 'lamparina-votiva'],
          ],
        },
      ],
      // a loja não dá direto na sala escura (só pelo corredor); a oficina não se abre na sala escura
      semPorta: [[0, 3], [2, 3]],
    },
    {
      // A CASA DO LAMPARINEIRO (em cima da loja)
      nome: 'a casa do lamparineiro',
      nivel: 1,
      w: 36,
      h: 28,
      parede: '#e8d4b0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        {
          nome: 'corredor de cima',
          r: [1, 13, 34, 15],
          piso: TABUA,
          moveis: [[1, 13, 'vaso-grande'], [11, 13, 'lamparina-pendurada'], [24, 13, 'lamparina-pendurada'], [34, 13, 'vaso-grande'], [1, 15, 'banco-espera', 'norte'], [10, 14, 'passadeira']],
        },
        // 1: a sala de estar (o sofá, o divã, a harpa e as lamparinas de todo jeito)
        {
          nome: 'sala de estar',
          r: [13, 1, 23, 11],
          piso: MOSAICO_OURO,
          moveis: [
            [13, 1, 'estante'], [15, 1, 'lamparina-pendurada'], [16, 1, 'castical'], [18, 1, 'castical'], [19, 1, 'janela-arco'], [21, 1, 'lampada-bronze'], [22, 1, 'harpa'], [23, 1, 'vaso-grande'],
            [13, 3, 'sofa', 'leste'], [23, 3, 'diva', 'oeste'], [18, 6, 'mesa'], [18, 5, 'banco'], [19, 7, 'banco', 'norte'],
            [13, 9, 'prateleira-miniaturas', 'leste'], [13, 11, 'lamparina-votiva'], [15, 11, 'braseiro'], [21, 11, 'pilha-almofadas'], [23, 11, 'vaso-oliveira'],
            [17, 5, 'tapete-grande'],
          ],
        },
        // 2: a sala de jantar
        {
          nome: 'sala de jantar',
          r: [1, 1, 11, 11],
          piso: XADREZ,
          moveis: [
            [1, 1, 'comoda'], [4, 1, 'afresco'], [5, 1, 'janela-arco'], [7, 1, 'prateleira-vasos'], [10, 1, 'lamparina-pendurada'], [11, 1, 'vaso-grande'],
            [1, 4, 'leito-mesa', 'leste'], [4, 5, 'mesa-comprida'], [4, 4, 'cadeira'], [6, 4, 'cadeira'], [4, 6, 'cadeira', 'norte'], [6, 6, 'cadeira', 'norte'], [11, 3, 'leito-mesa', 'oeste'],
            [1, 8, 'estante', 'leste'], [1, 11, 'cesto-paes'], [3, 11, 'braseiro'], [9, 11, 'anforas-vinho'], [11, 11, 'vaso-grande'],
            [3, 4, 'tapete'],
          ],
        },
        // 3: a cozinha
        {
          nome: 'cozinha',
          r: [25, 1, 34, 11],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [25, 1, 'fogao'], [27, 1, 'forno-pao'], [29, 1, 'balcao-potes'], [31, 1, 'tanque-agua'], [33, 1, 'panelas-penduradas'], [34, 1, 'pilha-lenha'],
            [34, 4, 'ervas-penduradas', 'oeste'], [34, 5, 'potes-ervas', 'oeste'], [29, 5, 'mesa-massa'], [29, 6, 'banco', 'norte'], [30, 6, 'banco', 'norte'],
            [25, 11, 'cesto-legumes'], [26, 11, 'sacos-farinha'], [32, 11, 'caldeirao'], [34, 11, 'cesto-paes'],
          ],
        },
        // 4: o quarto do lamparineiro (a cama, a escrivaninha das encomendas, uma luz azul para dormir)
        {
          nome: 'quarto do lamparineiro',
          r: [1, 17, 11, 26],
          piso: TABUA_CLARA,
          parede: '#e4d0b0',
          paredeEstilo: 'reboco',
          moveis: [
            [1, 17, 'cama'], [2, 17, 'castical'], [3, 17, 'lamparina-pendurada'], [9, 17, 'comoda'], [11, 17, 'castical'],
            [11, 20, 'estante', 'oeste'], [1, 21, 'bau-remendado'], [5, 21, 'mesa'], [6, 22, 'banco', 'norte'],
            [1, 26, 'cesto-roupa'], [4, 26, 'escrivaninha', 'norte'], [4, 25, 'cadeira'], [8, 26, 'lampada-azul'], [9, 26, 'espelho-bronze'], [11, 26, 'janela-arco', 'norte'],
            [4, 19, 'tapete'],
          ],
        },
        // 5: a latrina e o lavatório
        {
          nome: 'latrina',
          r: [13, 17, 19, 26],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[13, 17, 'latrina'], [18, 17, 'tanque-lavar'], [19, 20, 'pilha-toalhas'], [19, 22, 'espelho-bronze'], [13, 21, 'ganchos-toalha', 'leste'], [13, 24, 'balde-agua'], [16, 22, 'banco-banho'], [13, 26, 'jarros-perfume'], [19, 26, 'cesto-roupa'], [16, 26, 'lamparina-votiva']],
        },
        // 6: o quarto do aprendiz
        {
          nome: 'quarto do aprendiz',
          r: [21, 17, 27, 26],
          piso: TABUA,
          moveis: [[21, 17, 'catre'], [22, 17, 'lamparina-pendurada'], [27, 17, 'comoda', 'oeste'], [21, 22, 'bau-viajante'], [27, 22, 'estante', 'oeste'], [24, 21, 'mesa'], [24, 22, 'banco', 'norte'], [21, 26, 'cesto-roupa'], [24, 26, 'lampadas-barro'], [27, 26, 'balde-agua']],
        },
        // 7: a despensa
        {
          nome: 'despensa',
          r: [29, 17, 34, 26],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[29, 17, 'sacos-grao'], [33, 17, 'despensa'], [29, 19, 'anforas-trigo'], [29, 20, 'barril'], [29, 23, 'cesto-legumes'], [29, 26, 'sacos-farinha'], [34, 20, 'prateleira-vasos', 'oeste'], [34, 24, 'jarros-oleo'], [34, 26, 'barril'], [31, 22, 'mesa']],
        },
      ],
      // os quartos de baixo não se abrem um no outro (só pelo corredor)
      semPorta: [[4, 5], [5, 6], [6, 7]],
    },
    {
      // O PORÃO (pela escada de pedra da sala escura): a cisterna de óleo e, atrás dela, a sala de ler escondida
      nome: 'porão',
      nivel: -1,
      w: 24,
      h: 20,
      parede: '#7a7064',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        {
          nome: 'leitura escondida',
          r: [1, 11, 10, 18],
          piso: TABUA_VELHA,
          parede: '#6a5a44',
          paredeEstilo: 'madeira',
          moveis: [
            [1, 11, 'castical'], [4, 11, 'estante'], [7, 11, 'lamparina-copista'], [9, 11, 'estante-alta'],
            [1, 14, 'diva', 'leste'], [4, 14, 'mesa-leitura'], [4, 15, 'banco', 'norte'], [8, 16, 'banco'],
            [1, 18, 'caixote-livros'], [3, 18, 'pilha-rolos'], [6, 18, 'velas-chao'], [10, 18, 'lampada-azul'],
          ],
        },
        {
          nome: 'cisterna de óleo',
          r: [12, 1, 22, 18],
          piso: PEDRA_ESCURA,
          moveis: [
            [12, 1, 'nicho-anfora'], [13, 1, 'anforas-pontudas'], [14, 1, 'anforas-pontudas'], [15, 1, 'anforas-pontudas'], [17, 1, 'barril'], [18, 1, 'barril'], [20, 1, 'jarros-oleo'], [21, 1, 'jarros-oleo'], [22, 1, 'nicho-anfora'],
            [22, 4, 'anforas-pontudas'], [22, 5, 'anforas-pontudas'], [22, 6, 'anforas-pontudas'], [22, 10, 'tabuas-empilhadas', 'oeste'], [22, 15, 'jarra-oleo'], [22, 18, 'balde-agua'],
            [12, 9, 'lamparina-votiva'], [12, 11, 'castical'], [16, 5, 'tanque-divisor'], [16, 11, 'tanque-agua'], [16, 14, 'mesa-oficina'], [16, 15, 'banco', 'norte'],
            [12, 18, 'escora-viga'], [14, 18, 'anforas-trigo'], [17, 18, 'sacos-grao'], [19, 18, 'cesto-pavios'],
          ],
        },
        {
          nome: 'depósito do porão',
          r: [1, 1, 10, 9],
          piso: TERRA,
          moveis: [
            [1, 1, 'caixas-velhas'], [2, 1, 'caixas-velhas'], [3, 1, 'lampadas-barro'], [5, 1, 'tabuas-empilhadas'], [8, 1, 'rodas-empilhadas'], [10, 1, 'caixas-velhas'],
            [1, 4, 'cesto-esquecidos'], [1, 6, 'louca-velha'], [5, 5, 'mesa'], [1, 9, 'balde-goteira'], [3, 9, 'caixas-velhas'], [6, 9, 'bau-remendado'], [10, 9, 'molde-lamparina'],
          ],
        },
      ],
      // a leitura escondida não se abre no depósito: só pela cisterna (e pela escada)
      semPorta: [[0, 2]],
    },
  ],
  sentar: [{ andar: 0, x: 6, y: 15 }, { andar: 1, x: 19, y: 7 }],
  camas: [{ andar: 1, x: 1, y: 18 }],
  mover: { 'dentro-lamparinas': { andar: 0, x: 7, y: 1 } },
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'lamparinas', [
      [0, 9, 21], [0, 6, 5], [0, 21, 1], [0, 4, 13], [0, 27, 13], [0, 8, 14], [0, 1, 20], [0, 7, 5], [0, 4, 11],
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 1, x: 16, y: 6, texto: 'A sala do lamparineiro. Uma lamparina diferente em cada canto, todas acesas, até de dia. Ele diz que casa escura é casa triste.' },
    { andar: 1, x: 6, y: 20, texto: 'Na mesa do quarto, uma lista de encomendas. A última: UMA LUZ PEQUENA, QUE CAIBA NO BOLSO, PARA LER DEBAIXO DA COBERTA.' },
    { andar: 2, x: 6, y: 13, texto: 'A sala de ler do porão. Uma lamparina sem fumaça, uma almofada gasta e uma pilha de livros sem capa. Aqui embaixo, ninguém vê a luz.' },
    { andar: 2, x: 18, y: 8, texto: 'A cisterna de óleo. O cheiro é tão forte que dá para sentir na boca. Os ratos daqui brilham no escuro, de tão bem alimentados.' },
    { andar: 2, x: 9, y: 17, texto: 'Riscado na parede, atrás do banco: H. ESTEVE AQUI. LEU TRÊS LIVROS. DEVOLVEU DOIS.', escondida: true },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// O TEMPLO DE VESTA: o vestíbulo de colunas, o santuário redondo com o fogo no meio e o anel de colunas em
// volta; dos lados, o depósito sagrado, a sala dos testamentos (os de Roma inteira, guardados pelas vestais), a
// sala da água e a cozinha da farinha sagrada. Atrás, o corredor das vestais e a casa delas: o refeitório, a
// cozinha, o quarto das vestais, o lavatório e o quarto da vestal mais velha. Em cima, o andar das noviças.
// ------------------------------------------------------------------------------------------------------------
const VESTA: Planta = {
  porta: 21,
  parede: '#f0e8d8',
  paredeEstilo: 'marmore',
  escadas: [{ x: 42, y: 9, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'templo',
      w: 44,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [1, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo (as colunas da frente, os jarros da água, os cestos de oferenda)
        {
          nome: 'vestíbulo',
          r: [11, 27, 32, 32],
          piso: MARMORE_ROSA,
          moveis: [
            [11, 27, 'cesto-louro'], [12, 27, 'banco-templo'], [17, 27, 'lamparina-votiva'], [24, 27, 'lamparina-votiva'], [29, 27, 'banco-templo'], [32, 27, 'vaso-oliveira'],
            [13, 29, 'coluna-interna'], [16, 29, 'coluna-interna'], [26, 29, 'coluna-interna'], [29, 29, 'coluna-interna'],
            [11, 30, 'tocheiro'], [32, 30, 'tocheiro'],
            [11, 32, 'vaso-grande'], [13, 32, 'jarro-sagrado'], [18, 32, 'cesto-oferendas'], [24, 32, 'cesto-oferendas'], [30, 32, 'jarro-sagrado'], [32, 32, 'vaso-grande'],
            [21, 28, 'passadeira', 'leste'],
          ],
        },
        // 1: o santuário do fogo: o fogo que nunca apaga no meio, o banquinho da vestal de guarda, o anel de colunas
        {
          nome: 'santuário do fogo',
          r: [11, 13, 32, 25],
          piso: MOSAICO_OURO,
          moveis: [
            [11, 13, 'tocheiro'], [13, 13, 'banco-templo'], [16, 13, 'incensario'], [26, 13, 'incensario'], [28, 13, 'banco-templo'], [32, 13, 'tocheiro'],
            [17, 15, 'coluna-interna'], [26, 15, 'coluna-interna'], [15, 19, 'coluna-interna'], [28, 19, 'coluna-interna'], [17, 23, 'coluna-interna'], [26, 23, 'coluna-interna'],
            [14, 17, 'coluna-interna'], [29, 17, 'coluna-interna'], [14, 21, 'coluna-interna'], [29, 21, 'coluna-interna'],
            [21, 17, 'pilha-lenha'], [19, 19, 'jarro-sagrado'], [21, 19, 'fogo-sagrado'], [23, 19, 'banquinho-vestal'], [21, 21, 'altar'],
            [11, 19, 'lamparina-votiva'], [32, 19, 'lamparina-votiva'], [11, 20, 'cesto-oferendas'], [32, 20, 'vaso-grande'], [11, 14, 'jarro-sagrado'], [32, 14, 'jarro-sagrado'], [32, 21, 'cesto-oferendas'], [20, 19, 'banquinho-vestal'], [32, 24, 'lamparina-votiva'],
            [11, 25, 'tocheiro'], [13, 25, 'banco-templo', 'norte'], [28, 25, 'banco-templo', 'norte'], [32, 25, 'tocheiro'],
            [19, 14, 'lamparina-votiva'], [24, 14, 'lamparina-votiva'], [19, 24, 'lamparina-votiva'], [24, 24, 'lamparina-votiva'],
          ],
        },
        // 2: o corredor das vestais (e a escada para o andar das noviças)
        {
          nome: 'corredor das vestais',
          r: [1, 9, 42, 11],
          piso: MARMORE_CINZA,
          moveis: [[1, 9, 'vaso-grande'], [9, 9, 'lamparina-pendurada'], [17, 9, 'lamparina-pendurada'], [28, 9, 'lamparina-pendurada'], [35, 9, 'lamparina-pendurada'], [1, 11, 'banco-templo', 'norte'], [40, 11, 'vaso-oliveira'], [21, 10, 'passadeira']],
        },
        // 3: o depósito sagrado (só as vestais entram: o nicho, as ânforas, o pedestal vazio)
        {
          nome: 'depósito sagrado',
          r: [1, 13, 9, 20],
          piso: PEDRA,
          moveis: [
            [1, 13, 'nicho-deus'], [2, 13, 'nicho-anfora'], [7, 13, 'jarro-sagrado'], [9, 13, 'cesto-oferendas'],
            [1, 16, 'pedestal-vazio'], [5, 17, 'mesa'], [1, 19, 'tabuas-empilhadas', 'leste'], [9, 19, 'lamparina-votiva'],
            [4, 20, 'bau-remendado'], [6, 20, 'caixas-velhas'], [9, 20, 'jarros-lagrimas'],
          ],
        },
        // 4: a sala dos testamentos (os de Roma inteira: ninguém ousa roubar de Vesta)
        {
          nome: 'sala dos testamentos',
          r: [1, 22, 9, 32],
          piso: XADREZ,
          moveis: [
            [1, 22, 'arquivo-gaveteiro'], [5, 22, 'estante-tabuinhas'], [8, 22, 'gaveta-lacrada'],
            [1, 25, 'armario-leis', 'leste'], [1, 29, 'estante', 'leste'], [9, 27, 'arquivo-processos', 'oeste'], [9, 30, 'tocheiro'],
            [5, 27, 'mesa-cera'], [5, 28, 'banco', 'norte'],
            [1, 32, 'jarro-sagrado'], [4, 32, 'caixote-livros'], [6, 32, 'pilha-rolos'], [9, 32, 'castical'],
            [4, 26, 'tapete'],
          ],
        },
        // 5: a sala da água (a água da fonte, carregada na mão)
        {
          nome: 'sala da água',
          r: [34, 13, 42, 20],
          piso: LADRILHO_VERDE,
          moveis: [[34, 13, 'jarros-agua-flor'], [35, 13, 'balde-agua'], [41, 13, 'bacia-sagrada'], [42, 13, 'jarro-sagrado'], [42, 15, 'tanque-agua', 'oeste'], [37, 17, 'tanque-lavar'], [42, 19, 'estante', 'oeste'], [34, 20, 'jarro-sagrado'], [36, 20, 'balde-agua']],
        },
        // 6: a cozinha da farinha sagrada (o moinho velho, o pilão do sal, o forno)
        {
          nome: 'cozinha da farinha sagrada',
          r: [34, 22, 42, 32],
          piso: LADRILHO_CLARO,
          moveis: [
            [34, 22, 'despensa'], [36, 22, 'sacos-farinha'], [41, 22, 'mo-grao'], [42, 22, 'pilao'],
            [41, 25, 'forno-pao'], [42, 29, 'pilha-lenha'], [34, 26, 'balcao-potes', 'leste'], [37, 27, 'mesa-massa'], [37, 28, 'banco', 'norte'],
            [34, 32, 'cesto-trigo'], [36, 32, 'anforas-trigo'], [40, 32, 'sacos-grao'], [42, 32, 'balde-agua'],
          ],
        },
        // 7: o refeitório das vestais
        {
          nome: 'refeitório das vestais',
          r: [1, 1, 8, 7],
          piso: MOSAICO_VERDE,
          moveis: [[1, 1, 'comoda'], [4, 1, 'afresco'], [5, 1, 'prateleira-vasos'], [8, 1, 'vaso-grande'], [3, 4, 'mesa-comprida'], [3, 3, 'banco'], [5, 3, 'banco'], [4, 5, 'banco', 'norte'], [1, 7, 'cesto-paes'], [7, 7, 'jarro-sagrado']],
        },
        // 8: a cozinha das vestais
        {
          nome: 'cozinha das vestais',
          r: [10, 1, 16, 7],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [[10, 1, 'fogao'], [12, 1, 'balcao-potes'], [15, 1, 'tanque-agua'], [16, 4, 'panelas-penduradas', 'oeste'], [16, 5, 'caldeirao'], [13, 4, 'mesa-massa'], [10, 7, 'cesto-legumes'], [16, 7, 'pilha-lenha']],
        },
        // 9: o quarto das vestais (quatro camas, a cômoda das fitas brancas)
        {
          nome: 'quarto das vestais',
          r: [18, 1, 27, 7],
          piso: TABUA_CLARA,
          parede: '#f0e8e0',
          paredeEstilo: 'reboco',
          moveis: [[18, 1, 'cama'], [20, 1, 'catre'], [22, 1, 'espelho-bronze'], [23, 1, 'larario'], [25, 1, 'cama'], [27, 1, 'catre'], [22, 4, 'mesa'], [22, 5, 'banco', 'norte'], [18, 7, 'comoda', 'norte'], [25, 7, 'cesto-roupa'], [27, 6, 'bau-remendado']],
        },
        // 10: o lavatório
        {
          nome: 'lavatório',
          r: [29, 1, 34, 7],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[29, 1, 'latrina'], [32, 1, 'tanque-lavar'], [34, 3, 'pilha-toalhas'], [34, 5, 'espelho-bronze'], [29, 4, 'ganchos-toalha', 'leste'], [29, 5, 'balde-agua'], [31, 4, 'banco-banho'], [34, 7, 'jarros-perfume']],
        },
        // 11: o quarto da vestal mais velha
        {
          nome: 'quarto da vestal máxima',
          r: [36, 1, 42, 7],
          piso: TABUA,
          parede: '#f0e8e0',
          paredeEstilo: 'reboco',
          moveis: [[36, 1, 'cama'], [37, 1, 'larario'], [39, 1, 'estante'], [42, 1, 'castical'], [42, 4, 'comoda', 'oeste'], [36, 5, 'bau-viajante'], [39, 4, 'escrivaninha'], [39, 5, 'cadeira', 'norte'], [36, 7, 'cesto-roupa'], [42, 7, 'vaso-grande']],
        },
      ],
      // o vestíbulo só dá no santuário; a cozinha sagrada só pela sala da água; os testamentos só pelo santuário;
      // os quartos de cima não se abrem um no outro
      semPorta: [[0, 4], [0, 6], [3, 4], [1, 6], [8, 9], [9, 10], [10, 11]],
    },
    {
      // O ANDAR DAS NOVIÇAS (as meninas que chegam para aprender a cuidar do fogo)
      nome: 'o andar das noviças',
      nivel: 1,
      w: 44,
      h: 12,
      parede: '#f0e4d0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      comodos: [
        {
          nome: 'sala de tecer',
          r: [1, 1, 9, 10],
          piso: MOSAICO_AZUL,
          moveis: [[1, 1, 'tear'], [4, 1, 'tear'], [7, 1, 'novelos'], [8, 1, 'rolos-fio'], [9, 1, 'cesto-roupa'], [1, 4, 'roca'], [1, 6, 'tecidos-coloridos'], [4, 6, 'mesa-costura'], [4, 7, 'banco', 'norte'], [1, 10, 'cesto-roupa'], [6, 10, 'comoda', 'norte'], [9, 10, 'agulhas-almofada']],
        },
        {
          nome: 'sala de estudo das noviças',
          r: [11, 1, 22, 10],
          piso: TABUA_CLARA,
          moveis: [
            [11, 1, 'estante-tabuinhas'], [14, 1, 'estante'], [17, 1, 'afresco'], [19, 1, 'mapa-estrelas'], [22, 1, 'vaso-grande'],
            [14, 4, 'mesa'], [14, 5, 'banco', 'norte'], [18, 4, 'mesa'], [18, 5, 'banco', 'norte'], [14, 8, 'escrivaninha'], [14, 9, 'banco', 'norte'], [18, 8, 'escrivaninha'], [18, 9, 'banco', 'norte'],
            [11, 8, 'cesto-louro'], [11, 10, 'caixote-livros'], [22, 10, 'pilha-rolos'],
          ],
        },
        {
          nome: 'quarto das noviças',
          r: [24, 1, 35, 10],
          piso: TABUA,
          moveis: [
            [24, 1, 'cama-palha'], [26, 1, 'cama-palha'], [28, 1, 'beliche'], [30, 1, 'beliche'], [32, 1, 'beliche'], [35, 1, 'comoda', 'oeste'],
            [29, 6, 'mesa'], [30, 5, 'banco'], [29, 7, 'banco', 'norte'],
            [24, 10, 'bau-remendado'], [26, 10, 'cesto-roupa'], [33, 10, 'espelho-bronze'], [35, 10, 'vaso-grande'],
            [28, 5, 'tapete-azul'],
          ],
        },
        {
          nome: 'sala da vigília',
          r: [37, 1, 42, 10],
          piso: MOSAICO_OURO,
          moveis: [[37, 1, 'larario'], [38, 1, 'lamparina-votiva'], [40, 1, 'castical'], [42, 1, 'jarro-sagrado'], [42, 4, 'banco-templo', 'oeste'], [39, 6, 'braseiro'], [37, 10, 'cesto-louro'], [39, 10, 'pilha-almofadas']],
        },
      ],
    },
  ],
  camas: [{ andar: 0, x: 18, y: 2 }],
  sentar: [{ andar: 0, x: 23, y: 19 }, { andar: 0, x: 13, y: 13 }],
  mover: { 'dentro-vesta': { andar: 0, x: 21, y: 19 }, 'fogo-vesta': { andar: 0, x: 21, y: 30 } },
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'vesta', [
      [0, 21, 21], [0, 3, 15], [0, 21, 3], [0, 39, 25], [0, 36, 15], [0, 1, 17], [0, 18, 7], [0, 34, 22], [0, 1, 13],
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, x: 4, y: 4, texto: 'O refeitório das vestais. Seis pratos, seis copos, e um sino pequeno: quem toca o sino vai olhar o fogo enquanto as outras comem.' },
    { andar: 0, x: 5, y: 25, texto: 'A sala dos testamentos. Gente rica, gente pobre: todo mundo deixa aqui o papel do que vai ficar para quem. O do Censor também está aqui. Lacrado três vezes.' },
    { andar: 1, x: 39, y: 4, texto: 'A sala da vigília. Aqui a vestal de guarda descansa os olhos, mas nunca dorme: do banco, pelo buraco do chão, ela vê a luz do fogo lá embaixo.' },
    { andar: 1, x: 16, y: 6, texto: 'A sala de estudo das noviças. Na tabuinha de uma delas: O FOGO NÃO PODE APAGAR. POR QUÊ? E embaixo, com outra letra: PORQUE A GENTE NÃO DEIXA.' },
    { andar: 1, x: 34, y: 9, texto: 'Embaixo do beliche, uma brasa de barro pintada de vermelho. Uma noviça fez para treinar. Ela ainda não sabe que o fogo de verdade queima.', escondida: true },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A LIVRARIA DO HERMES: a livraria comprida na frente (as estantes vazias, a marca dos livros nas tábuas); o
// corredor dos livros leva à sala de leitura, ao depósito dos queimados, à oficina de cópia, à encadernação e
// à sala dos rolos. Em cima, a casa do Hermes (a sala, o escritório dos livros que ele sabe de cor, o quarto,
// a cozinha do gato). No alto, o sótão: o esconderijo dos livros salvos e a janela dos pombos.
// ------------------------------------------------------------------------------------------------------------
const LIVREIRO: Planta = {
  porta: 21,
  parede: '#8a6a4a',
  paredeEstilo: 'madeira',
  escadas: [
    { x: 18, y: 1, de: 0, ate: 1 },
    { x: 17, y: 10, de: 1, ate: 2 },
  ],
  andares: [
    {
      nome: 'a livraria',
      w: 44,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a livraria (as estantes vazias, o balcão do Hermes, a placa virada)
        {
          nome: 'livraria',
          r: [1, 20, 42, 28],
          piso: TABUA_ESCURA,
          moveis: [
            [1, 20, 'estante-hermes'], [3, 20, 'estante-hermes'], [5, 20, 'lamparina-pendurada'], [11, 20, 'estante-queimada'], [12, 20, 'busto-poeta'], [14, 20, 'vaso-papiro'],
            [21, 20, 'estante'], [23, 20, 'estante'], [26, 20, 'catalogo'], [27, 20, 'cortina-rasgada'], [36, 20, 'estante-alta'], [38, 20, 'estante-alta'], [42, 20, 'vaso-grande'],
            [1, 24, 'prateleira-vasos', 'leste'], [42, 23, 'estante-nova', 'oeste'],
            [4, 24, 'mesa'], [4, 25, 'banco', 'norte'], [8, 24, 'balcao-hermes'], [14, 24, 'mesa'], [14, 23, 'banco'], [15, 25, 'banco', 'norte'],
            [26, 24, 'mesa-leitura'], [26, 25, 'banco', 'norte'], [32, 24, 'tabuas-empilhadas'], [36, 24, 'mesa-copiar'], [36, 25, 'banco', 'norte'],
            [1, 28, 'caixote-livros'], [3, 28, 'livros-chao'], [5, 28, 'vaso-grande'], [10, 28, 'banco-espera', 'norte'], [32, 28, 'banco-espera', 'norte'], [38, 28, 'livros-chao'], [40, 28, 'pilha-rolos'], [42, 28, 'vaso-papiro'],
            [1, 21, 'castical'], [42, 25, 'estante-escada', 'oeste'], [30, 22, 'balcao'], [39, 24, 'caixote-livros'], [40, 22, 'pilha-almofadas'], [13, 27, 'tabuas-empilhadas'], [28, 27, 'catalogo'], [24, 27, 'escada-biblioteca'], [34, 26, 'pilha-mapas'], [6, 22, 'lamparina-copista'],
            [13, 23, 'tapete-grande'],
          ],
        },
        // 1: o corredor dos livros (e a escada da casa)
        {
          nome: 'corredor dos livros',
          r: [17, 1, 19, 18],
          piso: TABUA,
          moveis: [[17, 1, 'vaso-papiro'], [19, 1, 'lamparina-votiva'], [17, 12, 'lamparina-pendurada', 'leste'], [19, 10, 'busto-poeta'], [18, 8, 'passadeira', 'leste']],
        },
        // 2: o depósito dos queimados (o que a Lei mandou queimar e alguém tirou do fogo)
        {
          nome: 'depósito dos queimados',
          r: [1, 1, 15, 9],
          piso: TERRA,
          moveis: [
            [1, 1, 'caixote-livros'], [2, 1, 'estante'], [4, 1, 'estante-queimada'], [5, 1, 'tabuas-empilhadas'], [8, 1, 'prensa-livros'], [11, 1, 'caixa-cinzas'], [12, 1, 'pilha-rolos'], [14, 1, 'livros-queimados'],
            [1, 5, 'livros-queimados'], [1, 6, 'caixote-livros'], [15, 8, 'escora-viga'],
            [6, 5, 'mesa-oficina'], [6, 6, 'banco', 'norte'],
            [1, 9, 'balde-agua'], [3, 9, 'caixa-cinzas'], [10, 9, 'tabuas-empilhadas'], [13, 9, 'pilha-rolos'],
          ],
        },
        // 3: a sala de leitura (o livro aberto na última página)
        {
          nome: 'sala de leitura',
          r: [1, 11, 15, 18],
          piso: TABUA,
          moveis: [
            [1, 11, 'estante-nova'], [4, 11, 'vaso-papiro'], [8, 11, 'busto-poeta'], [10, 11, 'estante'], [13, 11, 'lamparina-copista'],
            [1, 14, 'escada-biblioteca'], [6, 14, 'mesa-leitura'], [6, 15, 'banco-canto', 'norte'],
            [1, 17, 'diva', 'leste'], [12, 18, 'pilha-almofadas'], [14, 18, 'caixote-livros'], [10, 15, 'mesa'], [10, 16, 'banco', 'norte'], [4, 18, 'vaso-grande'],
            [5, 13, 'tapete'],
          ],
        },
        // 4: a oficina de cópia (as mesas dos copistas, as tintas, as penas)
        {
          nome: 'oficina de cópia',
          r: [21, 1, 31, 9],
          piso: TABUA_CLARA,
          moveis: [
            [21, 1, 'rolos-copiados'], [22, 1, 'estante-copias'], [25, 1, 'potes-tinta-preta'], [26, 1, 'penas-escrever'], [27, 1, 'mesa-copista'], [30, 1, 'lamparina-copista'],
            [25, 5, 'mesa-copista'], [25, 6, 'banco', 'norte'], [26, 4, 'banco'],
            [21, 9, 'pilha-rolos'], [24, 9, 'caixote-livros'], [28, 9, 'mesa-costura'], [31, 9, 'cesto-penas'],
            [24, 4, 'tapete'],
          ],
        },
        // 5: a sala de encadernação (a prensa, a cola, o couro)
        {
          nome: 'sala de encadernação',
          r: [33, 1, 42, 9],
          piso: TABUA_VELHA,
          moveis: [
            [33, 1, 'prensa-livros'], [36, 1, 'cola-couro'], [37, 1, 'couro-rolos'], [38, 1, 'ferramentas-parede'], [40, 1, 'estante-cadernos'], [42, 1, 'vaso-grande'],
            [42, 5, 'cola-quente'], [37, 5, 'mesa-costura'], [37, 6, 'banco', 'norte'],
            [33, 9, 'tabuas-empilhadas', 'norte'], [40, 9, 'balde-agua'], [42, 9, 'novelos'],
          ],
        },
        // 6: a sala dos rolos (os mapas, os pergaminhos, o globo do céu)
        {
          nome: 'sala dos rolos',
          r: [21, 11, 42, 18],
          piso: XADREZ_ESCURO,
          moveis: [
            [21, 11, 'pilha-mapas'], [22, 11, 'rolos-pergaminho'], [28, 11, 'estante-tabuinhas'], [30, 11, 'nicho-anfora'], [32, 11, 'mapa-mar'], [33, 11, 'pilha-rolos'], [40, 11, 'estante-escada'], [42, 11, 'globo-celeste'],
            [26, 14, 'mesa-mapa'], [25, 15, 'banco', 'leste'], [35, 14, 'mesa-leitura'], [35, 15, 'banco', 'norte'], [42, 14, 'arquivo-gaveteiro', 'oeste'],
            [22, 18, 'caixote-livros'], [24, 18, 'vaso-papiro'], [27, 18, 'livros-chao'], [36, 18, 'pilha-rolos'], [42, 18, 'lupa-pe'], [38, 18, 'caixote-livros'], [42, 17, 'escada-biblioteca'], [33, 18, 'rolos-copiados'],
            [34, 13, 'tapete'],
          ],
        },
      ],
      // o depósito não se abre na sala de leitura
      semPorta: [[2, 3]],
    },
    {
      // A CASA DO HERMES (em cima da livraria)
      nome: 'a casa do Hermes',
      nivel: 1,
      w: 44,
      h: 30,
      parede: '#e0cca8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor da casa
        {
          nome: 'corredor da casa',
          r: [1, 13, 42, 15],
          piso: TABUA,
          moveis: [[1, 13, 'vaso-grande'], [42, 13, 'vaso-grande'], [12, 13, 'lamparina-pendurada'], [30, 13, 'lamparina-pendurada'], [22, 14, 'passadeira']],
        },
        // 1: o corredor da escada (sobe da livraria e sobe para o sótão)
        {
          nome: 'corredor da escada',
          r: [17, 1, 19, 11],
          piso: TABUA_ESCURA,
          moveis: [[17, 1, 'lamparina-votiva'], [19, 1, 'vaso-papiro']],
        },
        // 2: a sala do Hermes (cara de quem saiu correndo)
        {
          nome: 'sala do Hermes',
          r: [1, 1, 15, 11],
          piso: MOSAICO_VINHO,
          moveis: [
            [1, 1, 'estante'], [4, 1, 'janela-arco'], [5, 1, 'leito-mesa'], [8, 1, 'afresco'], [9, 1, 'braseiro'], [11, 1, 'pilha-almofadas'], [13, 1, 'vaso-grande'],
            [1, 5, 'diva', 'leste'], [6, 6, 'mesa'], [6, 5, 'banco'], [7, 7, 'banco', 'norte'],
            [1, 11, 'caixote-livros'], [13, 11, 'castical'], [15, 11, 'livros-chao'], [1, 8, 'estante', 'leste'], [11, 8, 'mesa-dados'], [11, 9, 'banco', 'norte'], [3, 11, 'cesto-roupa'], [11, 11, 'braseiro'], [15, 1, 'castical'], [12, 1, 'lampada-bronze'],
            [5, 5, 'tapete'],
          ],
        },
        // 3: o escritório (os livros que ele sabe de cor, a lista dos perdidos)
        {
          nome: 'escritório do Hermes',
          r: [21, 1, 30, 11],
          piso: TABUA_ESCURA,
          moveis: [
            [21, 1, 'estante-salvos'], [24, 1, 'janela-arco'], [25, 1, 'estante-alta'], [28, 1, 'catalogo'], [29, 1, 'lampiao-escrivao'],
            [24, 5, 'escrivaninha'], [24, 6, 'cadeira', 'norte'],
            [21, 9, 'pilha-rolos'], [21, 11, 'caixote-livros'], [29, 11, 'arquivo-gaveteiro'], [30, 8, 'estante', 'oeste'], [23, 11, 'pilha-mapas'], [26, 5, 'lupa-pe'], [21, 3, 'catalogo', 'leste'],
          ],
        },
        // 4: o lavatório e a latrina
        {
          nome: 'lavatório',
          r: [32, 1, 42, 11],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [
            [32, 1, 'latrina'], [35, 1, 'tanque-lavar'], [38, 1, 'espelho-bronze'], [39, 1, 'ganchos-toalha'], [41, 1, 'pilha-toalhas'],
            [42, 5, 'balde-agua'], [36, 6, 'banco-banho'], [33, 11, 'jarros-perfume'], [42, 11, 'cesto-roupa'], [32, 8, 'tanque-lavar', 'leste'], [42, 8, 'pilha-toalhas'], [40, 11, 'sandalias-banho'], [42, 1, 'unguentos-termas'], [37, 1, 'jarra-agua-oleiro'], [39, 6, 'banco-banho'],
          ],
        },
        // 5: o quarto do Hermes (a cama desfeita, a cômoda dos óculos)
        {
          nome: 'quarto do Hermes',
          r: [1, 17, 11, 28],
          piso: TABUA,
          moveis: [
            [1, 17, 'cama'], [2, 17, 'lamparina-pendurada'], [3, 17, 'castical'], [9, 17, 'comoda'],
            [11, 20, 'estante', 'oeste'], [1, 24, 'livros-chao'], [5, 22, 'mesa'], [5, 23, 'banco', 'norte'],
            [1, 28, 'bau-remendado'], [3, 28, 'cesto-roupa'], [6, 28, 'escrivaninha', 'norte'], [6, 27, 'cadeira'], [10, 28, 'pilha-rolos'], [1, 21, 'estante-cadernos', 'leste'], [8, 28, 'espelho-bronze'],
            [2, 19, 'tapete'],
          ],
        },
        // 6: a sala de jantar (um prato só, e o do gato)
        {
          nome: 'sala de jantar',
          r: [13, 17, 23, 28],
          piso: XADREZ,
          moveis: [
            [13, 17, 'prateleira-vasos'], [22, 17, 'anforas-vinho'], [23, 17, 'vaso-grande'],
            [17, 22, 'mesa-comprida'], [17, 21, 'cadeira'], [19, 21, 'cadeira'], [17, 23, 'cadeira', 'norte'], [19, 23, 'cadeira', 'norte'],
            [13, 25, 'leito-mesa', 'leste'], [23, 25, 'leito-mesa', 'oeste'], [13, 21, 'comoda', 'leste'], [23, 21, 'prateleira-vasos', 'oeste'],
            [13, 28, 'cesto-paes'], [16, 28, 'braseiro'], [20, 28, 'louca-velha'], [23, 28, 'vaso-grande'],
            [16, 21, 'tapete-grande'],
          ],
        },
        // 7: a cozinha (o gato gordo em cima do livro de receitas)
        {
          nome: 'cozinha',
          r: [25, 17, 33, 28],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [25, 17, 'fogao'], [32, 17, 'forno-pao'], [25, 20, 'panelas-penduradas', 'leste'], [25, 25, 'tanque-agua', 'leste'], [33, 20, 'pilha-lenha'],
            [28, 22, 'mesa-massa'], [28, 23, 'banco', 'norte'], [29, 21, 'gato-taberna'],
            [25, 28, 'despensa', 'norte'], [28, 28, 'barril'], [30, 28, 'cesto-legumes'], [33, 28, 'caldeirao'],
          ],
        },
        // 8: a despensa
        {
          nome: 'despensa',
          r: [35, 17, 42, 28],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [
            [35, 17, 'sacos-grao'], [36, 17, 'anforas-trigo'], [41, 17, 'barril'], [42, 20, 'prateleira-vasos', 'oeste'], [42, 24, 'saco-milho'],
            [38, 23, 'mesa'], [35, 26, 'sacos-farinha'], [35, 28, 'cesto-legumes'], [38, 28, 'anforas-vinho'], [42, 28, 'pilha-lenha'], [35, 19, 'barril'], [36, 28, 'anforas-pontudas'], [37, 28, 'anforas-pontudas'], [42, 26, 'sacos-grao'],
          ],
        },
      ],
      semPorta: [[5, 6], [6, 7]],
    },
    {
      // O SÓTÃO (as vigas, as goteiras, o esconderijo dos livros e a janela dos pombos)
      nome: 'o sótão',
      nivel: 2,
      w: 44,
      h: 30,
      parede: '#6e5a4a',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o sótão das vigas (o meio do telhado, por onde se chega)
        {
          nome: 'sótão das vigas',
          r: [12, 1, 25, 13],
          piso: TABUA_ESCURA,
          moveis: [
            [12, 1, 'escora-viga'], [13, 1, 'caixas-velhas'], [14, 1, 'caixas-velhas'], [15, 1, 'caixas-velhas'], [20, 1, 'tabuas-empilhadas'], [22, 1, 'caixote-livros'], [23, 1, 'malas-viajantes'], [25, 1, 'escora-viga'],
            [12, 4, 'tabuas-empilhadas', 'leste'], [16, 5, 'mesa'], [16, 4, 'banco'], [17, 6, 'banco', 'norte'], [21, 6, 'balde-goteira'], [24, 4, 'barril-pequeno-tras'], [14, 8, 'cesto-esquecidos'],
            [25, 9, 'estante', 'oeste'], [12, 9, 'caixas-velhas', 'leste'], [21, 9, 'tabuas-curvas'], [22, 9, 'rolos-corda'], [20, 9, 'pilha-lenha'],
            [12, 13, 'cavalinho-pau'], [14, 13, 'louca-velha'], [23, 13, 'cadeira-balanco'], [25, 13, 'caixa-lembrancas'], [13, 11, 'saco-milho'],
          ],
        },
        // 1: o esconderijo dos livros (o Hermes não fugiu: subiu)
        {
          nome: 'esconderijo dos livros',
          r: [27, 1, 42, 13],
          piso: PALHA,
          moveis: [
            [27, 1, 'catre'], [28, 1, 'castical'], [30, 1, 'estante-salvos'], [33, 1, 'estante-salvos'], [36, 1, 'livros-chao'], [38, 1, 'caixote-livros'], [40, 1, 'estante-alta'], [42, 1, 'velas-chao'],
            [42, 3, 'lampada-bronze'], [42, 5, 'caixote-livros'], [42, 8, 'pilha-rolos'], [27, 9, 'estante-salvos', 'leste'],
            [34, 6, 'mesa-leitura'], [34, 7, 'banco', 'norte'], [35, 5, 'banco'], [30, 8, 'mesa'], [30, 9, 'banco', 'norte'], [39, 6, 'pilha-almofadas'], [38, 10, 'tabuas-empilhadas'],
            [27, 13, 'bau-cassius'], [28, 13, 'cesto-pavios'], [33, 13, 'lamparina-copista'], [32, 13, 'velas-chao'], [37, 13, 'livros-queimados'], [36, 13, 'cesto-roupa'], [42, 11, 'balde-agua'],
            [34, 6, 'esteira'],
          ],
        },
        // 2: o canto das goteiras
        {
          nome: 'canto das goteiras',
          r: [1, 1, 10, 13],
          piso: TABUA,
          moveis: [
            [1, 1, 'escora-viga'], [2, 1, 'tabuas-empilhadas'], [5, 1, 'balde-goteira'], [7, 1, 'caixote-livros'], [8, 1, 'bau-remendado'], [10, 1, 'escora-viga'],
            [1, 4, 'balde-agua'], [1, 6, 'rolos-corda'], [1, 9, 'tabuas-curvas'], [4, 6, 'mesa'], [4, 7, 'banco', 'norte'], [5, 5, 'banco'], [9, 4, 'pilha-lenha'], [7, 9, 'caixas-velhas'], [8, 9, 'caixas-velhas'],
            [1, 13, 'balde-rachada'], [3, 13, 'caixas-velhas'], [8, 13, 'livros-chao'], [10, 13, 'balde-goteira'],
          ],
        },
        // 3: o quarto das coisas velhas
        {
          nome: 'quarto das coisas velhas',
          r: [1, 15, 10, 28],
          piso: TABUA_VELHA,
          moveis: [
            [1, 15, 'berco-vazio'], [2, 15, 'cavalinho-pau'], [3, 15, 'caixa-lembrancas'], [1, 17, 'cesto-brinquedos'], [8, 15, 'cama-abandonada'],
            [4, 18, 'tear'], [1, 20, 'cadeira-balanco'], [1, 24, 'malas-viajantes'], [1, 26, 'roca'], [5, 21, 'mesa-pratos'], [5, 22, 'banco', 'norte'], [10, 25, 'prateleira-brinquedos', 'oeste'],
            [1, 28, 'louca-velha'], [3, 28, 'boneca-pano'], [6, 28, 'caixas-velhas'], [8, 28, 'novelos'], [10, 28, 'escora-viga'],
          ],
        },
        // 4: a oficina da memória (o Hermes escrevendo de novo, de cor, os livros que a Lei levou)
        {
          nome: 'oficina da memória',
          r: [12, 15, 25, 28],
          piso: TABUA_CLARA,
          moveis: [
            [12, 15, 'estante-cadernos'], [14, 15, 'lamparina-copista'], [22, 15, 'estante-alta'], [25, 15, 'castical'],
            [12, 18, 'potes-tinta-preta'], [25, 18, 'rolos-copiados'], [12, 25, 'penas-escrever'], [25, 25, 'pilha-almofadas'],
            [15, 19, 'mesa-copista'], [15, 20, 'banco', 'norte'], [20, 19, 'mesa-copista'], [20, 20, 'banco', 'norte'], [17, 24, 'mesa-leitura'], [17, 25, 'banco', 'norte'], [14, 24, 'cesto-penas'], [22, 24, 'lampiao-escrivao'], [21, 24, 'pilha-rolos'], [16, 24, 'cesto-pavios'],
            [12, 28, 'escora-viga'], [13, 28, 'pilha-rolos'], [15, 28, 'caixote-livros'], [18, 28, 'velas-chao'], [20, 28, 'tabuas-empilhadas', 'norte'], [23, 28, 'livros-chao'], [25, 28, 'escora-viga'],
          ],
        },
        // 5: a janela do telhado (dela se vê a Via Sacra inteira)
        {
          nome: 'janela do telhado',
          r: [27, 15, 34, 28],
          piso: TABUA_CLARA,
          moveis: [
            [27, 15, 'janela-arco'], [28, 15, 'telescopio-pequeno'], [33, 15, 'janela-arco'], [34, 15, 'vaso-papiro'], [27, 18, 'mapa-estrelas'], [34, 18, 'pilha-almofadas'],
            [30, 20, 'mesa-flores'], [30, 21, 'banco', 'norte'], [31, 19, 'banco'], [33, 24, 'cadeira'],
            [27, 26, 'banco-marmore', 'leste'], [34, 26, 'banco-marmore', 'oeste'],
            [29, 28, 'vaso-grande'], [30, 28, 'lampada-azul'], [32, 28, 'cesto-penas'], [34, 28, 'castical'],
            [29, 19, 'tapete'],
          ],
        },
        // 6: o pombal do sótão (os pombos que levam os bilhetes do Hermes)
        {
          nome: 'pombal do sótão',
          r: [36, 15, 42, 28],
          piso: PALHA,
          moveis: [
            [36, 15, 'gaiola-pombos'], [37, 15, 'ninhos-pombo'], [38, 15, 'ninhos-pombo'], [41, 15, 'gaiola-pombos'], [42, 15, 'saco-milho'],
            [42, 18, 'poleiro'], [42, 19, 'bebedouro-aves'], [42, 22, 'sementes-aves'], [39, 21, 'mesa-bilhetes'], [39, 22, 'banco', 'norte'],
            [36, 25, 'cesto-penas'], [36, 28, 'saco-milho'], [38, 28, 'ninho-palha'], [40, 28, 'balde-agua'], [42, 28, 'gaiola-grande'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 1, x: 1, y: 18 }, { andar: 2, x: 27, y: 2 }],
  sentar: [{ andar: 0, x: 6, y: 15 }, { andar: 1, x: 7, y: 7 }],
  mover: { 'dentro-livreiro': { andar: 0, x: 25, y: 26 } },
  estantes: [
    { andar: 0, x: 1, y: 11, titulo: 'A estante da sala de leitura', livros: ESTANTE_DA_LEITURA },
    { andar: 0, x: 22, y: 1, titulo: 'A estante das cópias do Hermes', livros: ESTANTE_DAS_COPIAS_DO_HERMES },
    { andar: 1, x: 21, y: 1, titulo: 'Os livros que o Hermes sabe de cor', livros: ESTANTE_DO_ESCRITORIO },
    { andar: 2, x: 30, y: 1, titulo: 'A estante do esconderijo', livros: ESTANTE_DO_ESCONDERIJO },
  ],
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'livreiro', [
      [0, 4, 21], [0, 1, 5], [0, 25, 5], [0, 6, 14], [1, 6, 6], [1, 29, 21], [1, 24, 5], [2, 34, 6], [2, 30, 20], [2, 21, 6],
      [0, 2, 1], [1, 9, 17], [1, 25, 28], [2, 27, 13],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 0, x: 8, y: 24, texto: 'O balcão do Hermes. Embaixo, uma placa virada: FECHADO POR ORDEM DA LEI. Atrás, na letra dele: VOLTO JÁ.' },
    { andar: 0, x: 34, y: 1, texto: 'A prensa de encadernar. Ainda tem um livro preso nela, meio costurado, esperando a capa.' },
    { andar: 0, x: 26, y: 14, texto: 'Um mapa de Roma aberto na mesa. Alguém marcou com tinta as casas onde moram os leitores do Hermes.' },
    { andar: 1, x: 5, y: 22, texto: 'Na mesinha do quarto, uma pilha de tabuinhas: o Hermes escrevendo de novo, de memória, cada livro que a Lei levou.' },
    { andar: 2, x: 17, y: 24, texto: 'Uma mesa de ler no meio das tabuinhas. A vela acabou até o fim. Alguém leu aqui a noite inteira.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A PERFUMARIA DA SELENE: a loja dos perfumes na frente, entre o provador e a sala de embrulhar; o corredor
// das essências leva ao laboratório, à sala das flores, à sala do alambique e ao depósito. Em cima, a casa
// da Selene: a sala das pétalas (onde secam as flores, com as janelas abertas para a Via Sacra), a sala dela,
// o quarto com cheiro de chuva, as essências raras, a cozinha e a sala de jantar.
// ------------------------------------------------------------------------------------------------------------
const PERFUMISTA: Planta = {
  porta: 19,
  parede: '#eadcd0',
  paredeEstilo: 'azulejo',
  escadas: [{ x: 19, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a perfumaria',
      w: 40,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos perfumes (os frascos de todas as cores, os dois balcões)
        {
          nome: 'loja dos perfumes',
          r: [8, 18, 31, 28],
          piso: MOSAICO_ROXO,
          moveis: [
            [8, 18, 'prateleira-frascos'], [10, 18, 'prateleira-vidrinhos'], [12, 18, 'prateleira-frascos'], [14, 18, 'jarros-perfume'], [15, 18, 'frascos-cores'],
            [23, 18, 'prateleira-unguentos'], [26, 18, 'jarros-agua-flor'], [27, 18, 'cesto-petalas'], [29, 18, 'prateleira-vasos'], [31, 18, 'pilao-perfume'],
            [31, 20, 'balcao-potes', 'oeste'], [8, 25, 'prateleira-unguentos', 'leste'],
            [11, 23, 'balcao'], [14, 23, 'jarra-oleo'], [26, 23, 'balcao'], [15, 21, 'mesa'], [22, 21, 'mesa'], [24, 25, 'mesa-chas'], [12, 25, 'cesto-petalas'],
            [8, 28, 'vaso-grande'], [10, 28, 'cesto-flores'], [12, 28, 'banco-espera', 'norte'], [16, 28, 'pote-mirra'], [23, 28, 'incensario'], [25, 28, 'banco-espera', 'norte'], [30, 28, 'cesto-flores'], [31, 28, 'vaso-grande'],
            [18, 23, 'tapete-grande'],
          ],
        },
        // 1: o provador (a Selene cheira o pulso de cada cliente)
        {
          nome: 'provador',
          r: [1, 18, 6, 28],
          piso: MARMORE_ROSA,
          moveis: [
            [1, 18, 'espelho-bronze'], [2, 18, 'prateleira-unguentos'], [5, 18, 'pilha-almofadas'],
            [1, 21, 'diva', 'leste'], [3, 24, 'mesa-chas'], [3, 25, 'banco', 'norte'],
            [1, 28, 'jarros-perfume'], [3, 28, 'vaso-grande'], [6, 28, 'cesto-flores'],
            [1, 25, 'tapete'],
          ],
        },
        // 2: a sala de embrulhar (as encomendas, as fitas, os bilhetes)
        {
          nome: 'sala de embrulhar',
          r: [33, 18, 38, 28],
          piso: TABUA_CLARA,
          moveis: [
            [33, 18, 'mesa-costura'], [36, 18, 'tecidos-coloridos'], [37, 18, 'novelos'], [38, 18, 'cesto-flores'], [38, 21, 'caixas-velhas'], [38, 22, 'caixas-velhas'],
            [35, 24, 'mesa-bilhetes'], [35, 25, 'banco', 'norte'], [36, 28, 'rolos-fio'], [38, 28, 'cesto-roupa'],
          ],
        },
        // 3: o corredor das essências (e a escada da casa)
        {
          nome: 'corredor das essências',
          r: [18, 1, 20, 16],
          piso: MARMORE_ROSA,
          moveis: [[18, 1, 'vaso-grande'], [20, 1, 'jarros-perfume'], [18, 9, 'lamparina-pendurada', 'leste'], [20, 9, 'cesto-petalas'], [19, 10, 'passadeira', 'leste']],
        },
        // 4: o laboratório (o alambique pequeno, as gavetas das receitas)
        {
          nome: 'laboratório',
          r: [1, 1, 16, 8],
          piso: LADRILHO_VERDE,
          moveis: [
            [1, 1, 'potes-ervas'], [2, 1, 'prateleira-frascos'], [5, 1, 'alambique'], [6, 1, 'alambique-flavia'], [8, 1, 'braseiro'], [10, 1, 'comoda'], [13, 1, 'ervas-penduradas'], [14, 1, 'frascos-cores'], [16, 1, 'pote-mirra'],
            [1, 4, 'tanque-agua', 'leste'], [6, 4, 'mesa-oficina'], [6, 5, 'banco', 'norte'], [8, 4, 'pilao-perfume'], [11, 5, 'mesa-oficina'], [11, 6, 'banco', 'norte'],
            [1, 8, 'balde-agua'], [3, 8, 'jarros-agua-flor'], [5, 8, 'cesto-ervas'], [12, 8, 'frascos-remedio'], [14, 8, 'braseiro-pedras'], [16, 8, 'jarra-oleo'],
            [5, 3, 'esteira'],
          ],
        },
        // 5: a sala das flores (as flores chegam do campo e vão para a mesa de escolher)
        {
          nome: 'sala das flores',
          r: [1, 10, 16, 16],
          piso: TERRA,
          moveis: [
            [1, 10, 'ervas-penduradas'], [2, 10, 'cesto-flores'], [3, 10, 'cesto-petalas'], [5, 10, 'jarros-agua-flor'], [11, 10, 'raizes-penduradas'], [12, 10, 'balde-rosas'], [13, 10, 'coroas-flores'], [15, 10, 'escada-flores'],
            [1, 13, 'tanque-agua', 'leste'], [6, 13, 'mesa'], [6, 14, 'banco', 'norte'], [7, 12, 'banco'], [10, 13, 'mesa-coroas'], [10, 14, 'banco', 'norte'],
            [1, 16, 'cesto-flores'], [3, 16, 'balde-agua'], [5, 16, 'cesto-ervas'], [9, 16, 'jarros-agua-flor'], [13, 16, 'cesto-petalas'], [16, 16, 'vaso-grande'],
          ],
        },
        // 6: a sala do alambique grande (o perfume de muitos litros, para as termas)
        {
          nome: 'sala do alambique',
          r: [22, 1, 38, 8],
          piso: LADRILHO,
          moveis: [
            [22, 1, 'forno-pequeno-barro'], [24, 1, 'alambique'], [25, 1, 'alambique-flavia'], [27, 1, 'caldeirao'], [29, 1, 'pilha-lenha'], [31, 1, 'prateleira-frascos'], [34, 1, 'jarras-flavia'], [35, 1, 'potes-ervas'], [38, 1, 'braseiro'],
            [38, 4, 'pilha-lenha'], [27, 4, 'mesa-oficina'], [27, 5, 'banco', 'norte'], [32, 4, 'tanque-agua'], [36, 4, 'barril'],
            [22, 8, 'nicho-anfora'], [24, 8, 'anforas-pontudas'], [25, 8, 'anforas-pontudas'], [35, 8, 'sacos-grao'], [38, 8, 'balde-agua'],
          ],
        },
        // 7: o depósito (as flores do campo, o óleo de amêndoa e o saco de farinha misterioso)
        {
          nome: 'depósito da perfumaria',
          r: [22, 10, 38, 16],
          piso: PEDRA,
          moveis: [
            [24, 10, 'barril'], [25, 10, 'barril'], [33, 10, 'sacos-farinha'], [34, 10, 'sacos-grao'], [36, 10, 'anforas-trigo'], [38, 10, 'cesto-flores'],
            [38, 13, 'tabuas-empilhadas', 'oeste'], [26, 13, 'mesa'], [30, 13, 'caixas-velhas'], [31, 13, 'caixas-velhas'], [33, 13, 'sacos-grao'], [35, 13, 'caixas-velhas'],
            [22, 16, 'jarra-oleo'], [24, 16, 'jarros-oleo'], [27, 16, 'cesto-ervas'], [34, 16, 'saco-milho'], [38, 16, 'vaso-grande'],
          ],
        },
      ],
      // a loja só se abre no provador, na sala de embrulhar e no corredor
      semPorta: [[0, 5], [0, 7], [1, 5], [2, 7]],
    },
    {
      // A CASA DA SELENE (em cima da perfumaria)
      nome: 'a casa da Selene',
      nivel: 1,
      w: 40,
      h: 30,
      parede: '#e8d8e0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor da casa
        {
          nome: 'corredor da Selene',
          r: [18, 1, 20, 28],
          piso: TABUA_CLARA,
          moveis: [[18, 1, 'vaso-grande'], [20, 1, 'castical'], [18, 12, 'lamparina-pendurada', 'leste'], [20, 21, 'lamparina-pendurada', 'oeste'], [19, 8, 'passadeira', 'leste'], [18, 28, 'vaso-grande'], [20, 28, 'jarros-perfume']],
        },
        // 1: a sala das pétalas (as janelas abertas; o vento leva o cheiro para a Via Sacra)
        {
          nome: 'sala das pétalas',
          r: [1, 1, 16, 11],
          piso: PEDRA,
          moveis: [
            [1, 1, 'janela-arco'], [2, 1, 'cesto-petalas'], [3, 1, 'cesto-petalas'], [5, 1, 'janela-arco'], [6, 1, 'panos-secando'], [9, 1, 'ervas-penduradas'], [10, 1, 'panos-secando'], [13, 1, 'janela-arco'], [14, 1, 'cesto-flores'], [16, 1, 'balde-agua'],
            [1, 4, 'tanque-lavar', 'leste'], [6, 6, 'mesa-flores'], [6, 7, 'banco', 'norte'], [7, 5, 'banco'], [10, 5, 'mesa'], [10, 6, 'banco', 'norte'],
            [1, 11, 'cesto-flores'], [3, 11, 'balde-rosas'], [5, 11, 'raizes-penduradas'], [8, 11, 'mesa-coroas'], [12, 11, 'coroas-flores'], [14, 11, 'vasos-secando'], [16, 11, 'jarros-agua-flor'],
          ],
        },
        // 2: a sala da Selene (o tear, a harpa, os divãs)
        {
          nome: 'sala da Selene',
          r: [22, 1, 38, 11],
          piso: MOSAICO_ROXO,
          moveis: [
            [22, 1, 'estante'], [25, 1, 'janela-arco'], [26, 1, 'tear'], [29, 1, 'harpa'], [30, 1, 'afresco'], [31, 1, 'lampada-bronze'], [33, 1, 'janela-arco'], [34, 1, 'prateleira-vasos'], [37, 1, 'vaso-grande'], [38, 1, 'castical'],
            [38, 4, 'diva', 'oeste'], [38, 8, 'pilha-almofadas'], [24, 5, 'cadeira-balanco'],
            [27, 6, 'leito-mesa', 'leste'], [28, 6, 'mesa'], [30, 6, 'leito-mesa', 'oeste'], [28, 7, 'banco', 'norte'],
            [22, 11, 'incensario'], [24, 11, 'braseiro'], [32, 11, 'sofa', 'norte'], [36, 11, 'caixa-musica'], [38, 11, 'vaso-girassol'],
            [27, 5, 'tapete-grande'],
          ],
        },
        // 3: o quarto da Selene (cheiro de chuva)
        {
          nome: 'quarto da Selene',
          r: [1, 13, 16, 20],
          piso: TABUA_CLARA,
          moveis: [
            [1, 13, 'cama-florida'], [2, 13, 'espelho-bronze'], [3, 13, 'castical'], [5, 13, 'comoda'], [8, 13, 'janela-arco'], [9, 13, 'estante'], [12, 13, 'novelos'], [13, 13, 'tear'],
            [1, 17, 'pilha-almofadas'], [7, 17, 'mesa'], [7, 18, 'banco', 'norte'],
            [1, 20, 'bau-remendado'], [3, 20, 'cesto-roupa'], [8, 20, 'vaso-girassol'], [10, 20, 'jarros-perfume'], [12, 20, 'caixa-lembrancas'],
            [6, 16, 'tapete-azul'],
          ],
        },
        // 4: a sala das essências raras (uma gota custa um mês de trabalho)
        {
          nome: 'sala das essências raras',
          r: [22, 13, 38, 20],
          piso: MOSAICO_OURO,
          moveis: [
            [24, 13, 'prateleira-vidrinhos'], [27, 13, 'alambique-flavia'], [28, 13, 'frascos-cores'], [30, 13, 'prateleira-frascos'], [33, 13, 'bau-helios'], [35, 13, 'castical'], [36, 13, 'incensario'], [38, 13, 'pote-mirra'],
            [38, 16, 'estante-alta', 'oeste'], [26, 17, 'pilao-perfume'], [29, 17, 'mesa'], [29, 18, 'banco', 'norte'], [30, 16, 'banco'], [32, 17, 'braseiro-pedras'],
            [22, 20, 'jarros-perfume'], [24, 20, 'cesto-petalas'], [34, 20, 'lupa-pe'], [36, 20, 'cristais-brutos'], [38, 20, 'vaso-grande'],
            [28, 16, 'esteira'],
          ],
        },
        // 5: a latrina (pela porta do quarto)
        {
          nome: 'latrina',
          r: [1, 22, 7, 28],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[1, 22, 'tanque-lavar', 'leste'], [6, 22, 'pilha-toalhas'], [7, 22, 'espelho-bronze'], [7, 25, 'ganchos-toalha', 'oeste'], [4, 25, 'banco-banho'], [1, 28, 'latrina', 'norte'], [4, 28, 'balde-agua'], [7, 28, 'cesto-roupa']],
        },
        // 6: a sala de jantar
        {
          nome: 'sala de jantar',
          r: [9, 22, 16, 28],
          piso: XADREZ,
          moveis: [
            [9, 22, 'prateleira-vasos'], [13, 22, 'afresco'], [14, 22, 'anforas-vinho'], [9, 25, 'comoda', 'leste'],
            [12, 25, 'mesa'], [11, 25, 'cadeira', 'leste'], [14, 25, 'cadeira', 'oeste'], [12, 24, 'cadeira'], [13, 26, 'cadeira', 'norte'],
            [9, 28, 'cesto-paes'], [11, 28, 'braseiro'], [13, 28, 'leito-mesa', 'norte'], [16, 28, 'vaso-grande'],
          ],
        },
        // 7: a cozinha
        {
          nome: 'cozinha',
          r: [22, 22, 30, 28],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [22, 22, 'tanque-agua', 'leste'], [23, 22, 'fogao'], [26, 22, 'panelas-penduradas'], [27, 22, 'forno-pao'], [30, 22, 'pilha-lenha'],
            [25, 25, 'mesa-massa'], [25, 26, 'banco', 'norte'], [22, 28, 'cesto-legumes'], [24, 28, 'caldeirao'], [27, 28, 'sacos-farinha'], [30, 28, 'potes-ervas'],
          ],
        },
        // 8: a despensa
        {
          nome: 'despensa',
          r: [32, 22, 38, 28],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[33, 22, 'despensa'], [36, 22, 'sacos-grao'], [37, 22, 'anforas-trigo'], [38, 22, 'barril'], [38, 25, 'prateleira-vasos', 'oeste'], [35, 25, 'mesa'], [32, 28, 'jarros-oleo'], [34, 28, 'cesto-ervas'], [36, 28, 'barril'], [38, 28, 'anforas-vinho']],
        },
      ],
      semPorta: [[1, 3], [2, 4], [3, 6], [5, 6], [4, 7], [4, 8]],
    },
  ],
  camas: [{ andar: 1, x: 1, y: 14 }],
  sentar: [{ andar: 0, x: 3, y: 25 }, { andar: 1, x: 27, y: 7 }],
  mover: { 'dentro-perfumista': { andar: 0, x: 9, y: 4 } },
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'perfumista', [
      [0, 12, 18], [0, 6, 13], [0, 3, 24], [0, 30, 13], [1, 6, 6], [1, 29, 17], [1, 7, 17], [0, 1, 22],
      [0, 8, 18], [0, 10, 1], [1, 5, 13], [1, 33, 13],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 0, x: 24, y: 1, texto: 'O alambique grande. Ferve o dia inteiro e pinga devagar: uma gota de perfume para cada cem rosas.' },
    { andar: 0, x: 35, y: 24, texto: 'A mesa de embrulhar. Cada frasco sai com uma fita e um bilhete escrito pela Selene: PARA LEMBRAR DE ALGUÉM.' },
    { andar: 0, x: 26, y: 23, texto: 'No balcão, uma fileira de frasquinhos para cheirar. Um deles diz NÃO CHEIRE. Claro que todo mundo cheira.' },
    { andar: 1, x: 32, y: 11, texto: 'O sofá da Selene. Em cima, um livro de receitas de perfume aberto na página: COMO FAZER CHEIRO DE MAR.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// OS VINHOS DA FÚLVIA: a sala de provar na frente (os bancos, as mesas, a lareira), com a cozinha da Fúlvia de
// um lado ("vinho sem comida é briga") e o escritório das contas do outro; o corredor dos barris leva ao lagar,
// à sala dos barris, à sala de engarrafar e ao depósito das ânforas. Pela escada de pedra da sala dos barris se
// desce para a adega (a velha, a das ânforas, a de envelhecer, a dos tonéis e, escondida atrás dela, a cave do
// segredo). Pela escada do corredor se sobe para a casa da Fúlvia (a mesa grande, o quarto de quem bebeu demais).
// ------------------------------------------------------------------------------------------------------------
const VINHOS: Planta = {
  porta: 20,
  parede: '#d8b48c',
  paredeEstilo: 'reboco',
  escadas: [
    // a escada de pedra da sala dos barris DESCE para a adega (a primeira da lista: os testes contam com isso)
    { x: 13, y: 9, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a escada do corredor sobe para a casa da Fúlvia (pula a adega, que fica na lista entre os dois)
    { x: 20, y: 1, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'a loja dos vinhos',
      w: 40,
      h: 28,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala de provar (o balcão, o quadro dos vinhos, as mesas e a lareira)
        {
          nome: 'sala de provar',
          r: [8, 16, 31, 26],
          piso: TABUA_VINHO,
          moveis: [
            [8, 16, 'barril-pequeno-tras'], [10, 16, 'balcao-degustacao'], [14, 16, 'quadro-vinhos'], [15, 16, 'anforas-pontudas'], [16, 16, 'anforas-pontudas'], [24, 16, 'barris-taverna'], [27, 16, 'mesa-tacas'], [30, 16, 'barril'], [31, 16, 'cesto-uvas'],
            [11, 20, 'mesa-taverna'], [11, 19, 'banco'], [12, 21, 'banco', 'norte'], [16, 22, 'mesa-taverna'], [16, 21, 'banco'], [17, 23, 'banco', 'norte'],
            [24, 20, 'mesa-dados'], [24, 21, 'banco', 'norte'], [25, 19, 'banco'], [27, 23, 'mesa'], [27, 24, 'banco', 'norte'], [13, 24, 'barril'], [29, 20, 'cesto-uvas'],
            [8, 24, 'mesa-tacas', 'leste'], [31, 23, 'lareira-taverna', 'oeste'],
            [8, 26, 'vaso-grande'], [10, 26, 'barris-vinho', 'norte'], [14, 26, 'banco-canto', 'norte'], [25, 26, 'banco-canto', 'norte'], [29, 26, 'barris-vinho', 'norte'], [31, 26, 'vaso-grande'],
            [15, 20, 'tapete-grande'],
          ],
        },
        // 1: a cozinha da Fúlvia (o caldo de lentilha e o pão para quem bebe demais)
        {
          nome: 'cozinha da Fúlvia',
          r: [1, 16, 6, 26],
          piso: LADRILHO_CLARO,
          moveis: [
            [1, 16, 'panelas-penduradas'], [2, 16, 'fogao'], [5, 16, 'forno-pao'], [1, 19, 'tanque-agua', 'leste'], [3, 21, 'mesa-familia'], [3, 22, 'banco', 'norte'],
            [1, 26, 'despensa', 'norte'], [4, 26, 'cesto-paes'], [6, 26, 'caldeirao-sopa'],
          ],
        },
        // 2: o escritório das contas (o fiado, o imposto, o ábaco)
        {
          nome: 'escritório das contas',
          r: [33, 16, 38, 26],
          piso: TABUA,
          moveis: [
            [33, 16, 'cofrinho'], [34, 16, 'estante-contas'], [37, 16, 'arquivo-gaveteiro'], [38, 20, 'abaco'], [35, 22, 'escrivaninha'], [35, 23, 'cadeira', 'norte'],
            [33, 26, 'pilha-rolos'], [36, 26, 'balanca-ouro'], [38, 26, 'vaso-grande'],
          ],
        },
        // 3: o corredor dos barris (e a escada da casa)
        {
          nome: 'corredor dos barris',
          r: [19, 1, 21, 14],
          piso: TABUA_ESCURA,
          moveis: [[19, 1, 'barril'], [21, 1, 'cesto-uvas'], [19, 8, 'lamparina-pendurada', 'leste'], [21, 8, 'anforas-pontudas']],
        },
        // 4: o lagar (as prensas; o chão ainda roxo nos cantos)
        {
          nome: 'lagar',
          r: [1, 1, 17, 7],
          piso: LADRILHO,
          moveis: [
            [1, 1, 'cesto-uvas'], [2, 1, 'cesto-uvas'], [4, 1, 'prensa-uva'], [7, 1, 'barris-vinho'], [10, 1, 'prensa-uva'], [13, 1, 'balde-agua'], [15, 1, 'barris-vinho'],
            [1, 4, 'tanque-lavar', 'leste'], [7, 4, 'mesa-oficina'], [7, 5, 'banco', 'norte'], [12, 5, 'tanque-agua'],
            [1, 7, 'balde-agua'], [3, 7, 'anforas-vinho'], [15, 7, 'barril'], [17, 7, 'vaso-grande'],
          ],
        },
        // 5: a sala dos barris (os barris do ano; a escada de pedra desce para a adega)
        {
          nome: 'sala dos barris',
          r: [1, 9, 17, 14],
          piso: TABUA_ESCURA,
          moveis: [
            [1, 9, 'barris-vinho'], [3, 9, 'barris-vinho'], [5, 9, 'barris-vinho'], [11, 9, 'barril'], [15, 9, 'barris-vinho'], [17, 9, 'barril'],
            [1, 12, 'barris-vinho', 'leste'], [6, 12, 'mesa'], [6, 13, 'banco', 'norte'], [7, 11, 'banco'],
            [3, 14, 'pilha-lenha'], [4, 14, 'anforas-pontudas'], [10, 14, 'anforas-vinho'], [12, 14, 'balde-agua'], [15, 14, 'barris-vinho', 'norte'],
          ],
        },
        // 6: a sala de engarrafar (o vinho passa do barril para a ânfora)
        {
          nome: 'sala de engarrafar',
          r: [23, 1, 38, 7],
          piso: LADRILHO_CLARO,
          moveis: [
            [23, 1, 'nicho-anfora'], [24, 1, 'anforas-pontudas'], [25, 1, 'anforas-pontudas'], [27, 1, 'barris-vinho'], [30, 1, 'anforas-vinho'], [32, 1, 'prateleira-vasos'], [35, 1, 'mesa-tacas'], [38, 1, 'barril'],
            [38, 4, 'barril'], [28, 4, 'mesa-oficina'], [28, 5, 'banco', 'norte'], [33, 4, 'tanque-lavar'],
            [23, 7, 'cesto-uvas'], [25, 7, 'anforas-vinho'], [27, 7, 'pilha-lenha'], [35, 7, 'sacos-grao'], [38, 7, 'balde-agua'],
          ],
        },
        // 7: o depósito das ânforas
        {
          nome: 'depósito das ânforas',
          r: [23, 9, 38, 14],
          piso: PEDRA,
          moveis: [
            [24, 9, 'anforas-pontudas'], [25, 9, 'anforas-pontudas'], [26, 9, 'anforas-pontudas'], [28, 9, 'anforas-trigo'], [33, 9, 'barris-vinho'], [36, 9, 'barril'], [38, 9, 'tabuas-empilhadas', 'oeste'],
            [38, 12, 'cesto-uvas'], [29, 12, 'mesa'], [29, 13, 'banco', 'norte'],
            [23, 14, 'caixas-velhas'], [24, 14, 'caixas-velhas'], [33, 14, 'sacos-grao'], [35, 14, 'saco-milho'], [38, 14, 'vaso-grande'],
          ],
        },
      ],
      // a sala de provar só se abre na cozinha, nas contas e no corredor
      semPorta: [[0, 5], [0, 7], [1, 5], [2, 7]],
    },
    {
      // A ADEGA (embaixo da loja, pela escada de pedra da sala dos barris)
      nome: 'a adega',
      nivel: -1,
      w: 34,
      h: 28,
      parede: '#5a4a40',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor da adega
        {
          nome: 'corredor da adega',
          r: [12, 1, 14, 26],
          piso: PEDRA_ESCURA,
          moveis: [[12, 1, 'barril'], [14, 1, 'barril'], [12, 24, 'velas-chao'], [14, 26, 'castical'], [12, 26, 'balde-agua'], [13, 14, 'passadeira', 'leste']],
        },
        // 1: a adega velha (a escora, o tijolo solto)
        {
          nome: 'adega velha',
          r: [1, 1, 10, 12],
          piso: TERRA_ESCURA,
          moveis: [
            [1, 1, 'escora-viga'], [2, 1, 'barris-vinho'], [4, 1, 'barris-vinho'], [6, 1, 'barril'], [7, 1, 'barril'], [10, 1, 'escora-viga'], [10, 3, 'barril-pequeno-tras'],
            [1, 4, 'barris-vinho', 'leste'], [1, 8, 'barris-vinho', 'leste'], [5, 6, 'tabuas-empilhadas'], [8, 10, 'caixas-velhas'],
            [1, 12, 'sacos-grao'], [3, 12, 'anforas-trigo'], [6, 12, 'balde-agua'], [10, 12, 'velas-chao'],
          ],
        },
        // 2: a adega das ânforas
        {
          nome: 'adega das ânforas',
          r: [1, 14, 10, 26],
          piso: TERRA,
          moveis: [
            [1, 14, 'nicho-anfora'], [2, 14, 'anforas-pontudas'], [3, 14, 'anforas-pontudas'], [4, 14, 'anforas-pontudas'], [6, 14, 'anforas-vinho'], [7, 14, 'anforas-vinho'], [9, 14, 'anforas-pontudas'], [10, 14, 'anforas-pontudas'],
            [1, 17, 'anforas-pontudas'], [1, 18, 'anforas-pontudas'], [1, 22, 'jarra-oleo'], [5, 19, 'mesa-tacas'], [5, 20, 'banco', 'norte'], [6, 18, 'banco'], [10, 24, 'barril'],
            [1, 26, 'anforas-trigo'], [3, 26, 'anforas-pontudas'], [4, 26, 'anforas-pontudas'], [7, 26, 'nicho-anfora'], [8, 26, 'balde-agua'], [10, 26, 'castical'],
          ],
        },
        // 3: a sala de envelhecer (ABRIR QUANDO ROMA PUDER PERGUNTAR DE NOVO)
        {
          nome: 'sala de envelhecer',
          r: [16, 1, 32, 10],
          piso: PEDRA_ESCURA,
          moveis: [
            [16, 1, 'velas-chao'], [17, 1, 'barris-vinho'], [19, 1, 'barris-vinho'], [21, 1, 'barris-vinho'], [23, 1, 'barris-vinho'], [25, 1, 'barris-vinho'], [27, 1, 'barris-vinho'], [29, 1, 'barris-vinho'], [31, 1, 'barril'], [32, 1, 'castical'],
            [32, 4, 'barris-vinho', 'oeste'], [32, 8, 'barris-vinho', 'oeste'], [22, 6, 'barris-vinho'], [25, 6, 'barril'],
            [16, 10, 'balde-agua'], [18, 10, 'barris-vinho', 'norte'], [21, 10, 'velas-chao'], [24, 10, 'barril-pequeno-tras'],
          ],
        },
        // 4: a cave do segredo (só se chega pela sala dos tonéis; o Hermes vinha ler aqui)
        {
          nome: 'cave do segredo',
          r: [16, 12, 22, 26],
          piso: PEDRA,
          moveis: [
            [16, 12, 'bau-remendado'], [17, 12, 'estante'], [20, 12, 'barril-pequeno-tras'], [21, 12, 'pilha-lenha'], [22, 12, 'castical'],
            [16, 16, 'barris-vinho', 'leste'], [16, 20, 'pilha-almofadas'], [19, 17, 'mesa-leitura'], [19, 18, 'banco', 'norte'], [16, 24, 'cesto-roupa'], [22, 23, 'anforas-vinho'],
            [16, 26, 'velas-chao'], [18, 26, 'caixote-livros'], [20, 26, 'pilha-rolos'], [22, 26, 'barril'],
          ],
        },
        // 5: a sala dos tonéis (os barris grandes; atrás deles, a passagem da cave)
        {
          nome: 'sala dos tonéis',
          r: [24, 12, 32, 26],
          piso: TERRA_ESCURA,
          moveis: [
            [24, 12, 'barris-vinho'], [31, 12, 'barris-vinho'], [24, 15, 'barris-vinho', 'leste'], [32, 15, 'barris-vinho', 'oeste'], [32, 19, 'barris-vinho', 'oeste'], [32, 23, 'barris-vinho', 'oeste'], [24, 23, 'pilha-lenha'],
            [27, 20, 'mesa'], [27, 21, 'banco', 'norte'], [28, 19, 'banco'],
            [24, 26, 'balde-agua'], [26, 26, 'velas-chao'], [28, 26, 'barril'], [30, 26, 'barril'], [32, 26, 'castical'],
          ],
        },
      ],
      // a cave do segredo só se abre na sala dos tonéis
      semPorta: [[0, 4], [1, 2], [3, 4]],
    },
    {
      // A CASA DA FÚLVIA (em cima da loja)
      nome: 'a casa da Fúlvia',
      nivel: 1,
      w: 40,
      h: 28,
      parede: '#ead8c0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor da casa
        {
          nome: 'corredor da Fúlvia',
          r: [19, 1, 21, 26],
          piso: TABUA,
          moveis: [[19, 1, 'vaso-grande'], [21, 1, 'castical'], [20, 14, 'passadeira', 'leste'], [19, 26, 'vaso-grande'], [21, 26, 'anforas-vinho']],
        },
        // 1: a sala da Fúlvia (o tear, o larário, os brinquedos para as crianças da rua)
        {
          nome: 'sala da Fúlvia',
          r: [1, 1, 17, 10],
          piso: MOSAICO_VINHO,
          moveis: [
            [1, 1, 'estante'], [4, 1, 'janela-arco'], [5, 1, 'leito-mesa'], [8, 1, 'afresco'], [9, 1, 'larario'], [11, 1, 'tear'], [14, 1, 'janela-arco'], [15, 1, 'cadeira-balanco'], [17, 1, 'vaso-grande'],
            [1, 5, 'diva', 'leste'], [7, 5, 'mesa'], [7, 4, 'banco'], [8, 6, 'banco', 'norte'], [12, 5, 'mesa-dados'], [12, 6, 'banco', 'norte'],
            [1, 10, 'cesto-brinquedos'], [3, 10, 'braseiro'], [6, 10, 'pilha-almofadas'], [10, 10, 'sofa', 'norte'], [15, 10, 'gato-taberna'], [17, 10, 'vaso-girassol'],
            [6, 4, 'tapete'],
          ],
        },
        // 2: o quarto da Fúlvia
        {
          nome: 'quarto da Fúlvia',
          r: [1, 12, 17, 18],
          piso: TABUA_CLARA,
          moveis: [
            [1, 12, 'cama-grande'], [3, 12, 'castical'], [5, 12, 'comoda'], [8, 12, 'afresco'], [9, 12, 'janela-arco'], [11, 12, 'estante-alta'], [14, 12, 'espelho-bronze'], [17, 12, 'vaso-grande'],
            [7, 15, 'mesa'], [7, 16, 'banco', 'norte'],
            [1, 18, 'bau-remendado'], [3, 18, 'cesto-roupa'], [6, 18, 'novelos'], [9, 18, 'roca'], [12, 18, 'caixa-lembrancas'], [15, 18, 'pilha-almofadas'],
          ],
        },
        // 3: o quarto de quem bebeu demais (a Fúlvia não deixa ninguém voltar tonto para casa)
        {
          nome: 'quarto de quem bebeu demais',
          r: [1, 20, 17, 26],
          piso: TABUA,
          moveis: [
            [1, 20, 'cama-hospedaria'], [3, 20, 'cama-hospedaria'], [5, 20, 'cama-hospedaria'], [8, 20, 'balde-agua'], [10, 20, 'jarra-agua-oleiro'], [13, 20, 'cama-hospedaria'], [15, 20, 'cama-hospedaria'], [17, 20, 'castical'],
            [8, 23, 'mesa'], [8, 24, 'banco', 'norte'],
            [1, 26, 'cesto-roupa'], [3, 26, 'pilha-toalhas'], [6, 26, 'balde-agua'], [12, 26, 'cesto-paes'], [15, 26, 'bau-viajante'], [17, 26, 'vaso-grande'],
          ],
        },
        // 4: a sala de jantar (a mesa grande: vinho sem comida é briga)
        {
          nome: 'sala de jantar',
          r: [23, 1, 38, 10],
          piso: XADREZ,
          moveis: [
            [23, 1, 'prateleira-vasos'], [26, 1, 'janela-arco'], [27, 1, 'quadro-vinhos'], [29, 1, 'anforas-vinho'], [30, 1, 'anforas-vinho'], [32, 1, 'afresco'], [33, 1, 'comoda'], [36, 1, 'janela-arco'], [38, 1, 'vaso-grande'],
            [28, 5, 'mesa-banquete'], [27, 5, 'cadeira', 'leste'], [27, 6, 'cadeira', 'leste'], [30, 5, 'cadeira', 'oeste'], [30, 6, 'cadeira', 'oeste'], [28, 7, 'cadeira', 'norte'], [29, 7, 'cadeira', 'norte'],
            [38, 4, 'leito-mesa', 'oeste'],
            [23, 10, 'cesto-paes'], [25, 10, 'braseiro'], [33, 10, 'louca-velha'], [36, 10, 'pratos-barro'], [38, 10, 'cesto-uvas'],
            [27, 4, 'tapete-grande'],
          ],
        },
        // 5: a despensa
        {
          nome: 'despensa',
          r: [23, 12, 38, 18],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [
            [24, 12, 'despensa'], [27, 12, 'sacos-grao'], [28, 12, 'sacos-farinha'], [30, 12, 'anforas-trigo'], [32, 12, 'barril'], [33, 12, 'barril'], [35, 12, 'prateleira-vasos'], [38, 12, 'cesto-legumes'],
            [38, 15, 'pilha-lenha'], [30, 15, 'mesa'],
            [24, 18, 'jarros-oleo'], [26, 18, 'cesto-uvas'], [28, 18, 'saco-milho'], [33, 18, 'anforas-vinho'], [36, 18, 'cesto-paes'], [38, 18, 'potes-ervas'],
          ],
        },
        // 6: o lavatório e a latrina
        {
          nome: 'lavatório',
          r: [23, 20, 38, 26],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [
            [24, 20, 'tanque-lavar'], [27, 20, 'espelho-bronze'], [28, 20, 'ganchos-toalha'], [30, 20, 'pilha-toalhas'], [33, 20, 'latrina'], [36, 20, 'balde-agua'], [38, 20, 'cesto-roupa'],
            [30, 23, 'banco-banho'], [34, 23, 'tanque-agua'], [38, 23, 'jarros-perfume'],
            [24, 26, 'balde-agua'], [27, 26, 'sandalias-banho'], [33, 26, 'pilha-toalhas'], [36, 26, 'unguentos-termas'], [38, 26, 'vaso-grande'],
          ],
        },
      ],
      semPorta: [[1, 2], [2, 3], [4, 5], [5, 6]],
    },
  ],
  camas: [{ andar: 2, x: 1, y: 13 }, { andar: 2, x: 3, y: 21 }],
  sentar: [{ andar: 0, x: 12, y: 21 }, { andar: 0, x: 17, y: 23 }],
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'vinhos', [
      [0, 11, 16], [0, 14, 16], [0, 7, 4], [0, 3, 21], [0, 15, 9], [1, 13, 5], [1, 22, 6], [1, 1, 1],
      [0, 1, 26], [0, 37, 16], [1, 16, 12],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 1, x: 19, y: 17, texto: 'Uma mesinha de ler no fundo da cave. Na cera da vela, alguém riscou com a unha: H. ESTEVE AQUI.' },
    { andar: 2, x: 28, y: 5, texto: 'A mesa grande da Fúlvia, com lugar para oito. Quem chega na hora do jantar, come. Quem chega depois, come também.' },
    { andar: 2, x: 8, y: 23, texto: 'O quarto de quem bebeu demais. Cinco camas arrumadas e um aviso na parede: AMANHÃ VOCÊ AGRADECE.' },
    { andar: 1, x: 27, y: 20, texto: 'Os tonéis grandes. Um deles soa oco quando se bate: não tem vinho dentro.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A FUNDIÇÃO DE BRONZE: o pátio de carga na frente (coberto: carvão, sucata, a mula da carroça), a oficina de
// acabamento (o Censor sem cabeça), o salão do forno, a sala dos moldes, o depósito do metal (onde o aprendiz
// dorme), a sala de esfriar, a sala do carvão e a sala das encomendas. Em cima, a casa do fundidor: a sala da
// lareira, a cozinha, o quarto e a sala das estátuas que ele não teve coragem de derreter.
// ------------------------------------------------------------------------------------------------------------
const BRONZE: Planta = {
  porta: 21,
  parede: '#8a6a58',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 21, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a fundição',
      w: 44,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o pátio de carga (coberto): a carroça descarrega a sucata, o carvão e a lenha
        {
          nome: 'pátio de carga',
          r: [12, 20, 42, 28],
          piso: TERRA_ESCURA,
          moveis: [
            [12, 20, 'carvao-bronze'], [13, 20, 'carvao-bronze'], [14, 20, 'pilha-lenha'], [15, 20, 'pilha-lenha'], [17, 20, 'barras-bronze'], [24, 20, 'pilha-sucata'], [25, 20, 'pilha-sucata'], [27, 20, 'lingotes'], [29, 20, 'rodas-empilhadas'],
            [31, 20, 'caixas-velhas'], [32, 20, 'caixas-velhas'], [36, 20, 'tabuas-empilhadas'], [40, 20, 'carrinho-terra'], [42, 20, 'balde-agua'],
            [42, 23, 'tabuas-empilhadas', 'oeste'], [42, 27, 'rodas-empilhadas'],
            [16, 24, 'mesa-oficina'], [16, 25, 'banco', 'norte'], [24, 26, 'bigorna'], [27, 24, 'cocho'], [30, 26, 'mesa'], [33, 24, 'baia-mula'], [35, 24, 'feno'], [37, 24, 'balde-aveia'], [38, 24, 'barril'], [39, 24, 'barril-azul'],
            [12, 28, 'sacos-grao'], [14, 28, 'barril'], [17, 28, 'barras-bronze'], [25, 28, 'banco-espera', 'norte'], [30, 28, 'lingotes'], [34, 28, 'feno'], [38, 28, 'sela'], [40, 28, 'balde-agua'],
          ],
        },
        // 1: a oficina de acabamento (o Censor sem cabeça no pedestal, o braço do poeta)
        {
          nome: 'oficina de acabamento',
          r: [1, 20, 10, 28],
          piso: PEDRA_ESCURA,
          moveis: [
            [1, 20, 'serpentes-bronze'], [2, 20, 'braco-bronze'], [4, 20, 'pedestal'], [6, 20, 'prateleira-miniaturas'], [9, 20, 'amolador'], [10, 20, 'caixa-parafusos'],
            [1, 24, 'estatua-maos'], [5, 24, 'mesa-oficina'], [5, 25, 'banco', 'norte'],
            [1, 28, 'pedra-meio-gravada'], [3, 28, 'pedestal-vazio'], [6, 28, 'ferramentas-parede'], [8, 28, 'balde-tempera'], [10, 28, 'caixa-ferramentas-fio'],
          ],
        },
        // 2: o salão do forno (o forno nunca esfria de todo)
        {
          nome: 'salão do forno',
          r: [12, 9, 30, 18],
          piso: TERRA,
          moveis: [
            [12, 9, 'ferramentas-parede'], [13, 9, 'fornalha-bronze'], [16, 9, 'forno-fundicao'], [24, 9, 'forno-fundicao'], [27, 9, 'cadinho'], [28, 9, 'cadinho-bronze'], [30, 9, 'bau-remendado'],
            [28, 11, 'tanque-agua'], [12, 16, 'carvao-ferraria'], [30, 16, 'balde-tempera'],
            [18, 14, 'bigorna'], [14, 14, 'lingotes'], [25, 14, 'mesa-oficina'], [25, 15, 'banco', 'norte'],
            [12, 18, 'balde-agua'], [14, 18, 'pilha-lenha'], [15, 18, 'carvao-bronze'], [24, 18, 'cadinho'], [27, 18, 'lingotes'], [30, 18, 'barras-bronze'],
          ],
        },
        // 3: a sala dos moldes (a mão aberta e a mão fechada; o molde do Censor)
        {
          nome: 'sala dos moldes',
          r: [32, 9, 42, 18],
          piso: PEDRA,
          moveis: [
            [33, 9, 'mesa-barro'], [39, 9, 'moldes-areia'], [40, 9, 'molde-censor'], [41, 9, 'comoda'],
            [32, 16, 'moldes-areia'], [42, 12, 'tabuas-empilhadas', 'oeste'], [42, 15, 'barras-bronze'], [36, 13, 'mesa-oficina'], [36, 14, 'banco', 'norte'], [37, 12, 'banco'],
            [32, 18, 'monte-argila'], [34, 18, 'balde-agua'], [36, 18, 'vasos-secando'], [39, 18, 'pilha-sucata'], [42, 18, 'monte-argila'],
          ],
        },
        // 4: o depósito do metal (o aprendiz dorme aqui, para vigiar o bronze)
        {
          nome: 'depósito do metal',
          r: [1, 9, 10, 18],
          piso: TERRA_ESCURA,
          moveis: [
            [1, 9, 'catre'], [2, 9, 'prateleira-miniaturas'], [4, 9, 'lamparina-pendurada'], [5, 9, 'barras-bronze'], [6, 9, 'barras-bronze'], [8, 9, 'lingotes'], [10, 9, 'pilha-sucata'],
            [1, 13, 'bau-viajante'], [10, 16, 'pilha-sucata'], [5, 13, 'mesa'], [5, 14, 'banco', 'norte'],
            [1, 18, 'carvao-bronze'], [3, 18, 'lingotes'], [5, 18, 'caixas-velhas'], [6, 18, 'caixas-velhas'], [8, 18, 'balde-agua'], [10, 18, 'cadinho-bronze'],
            [1, 11, 'esteira'],
          ],
        },
        // 5: a sala de esfriar (as peças recém-fundidas; a escada sobe para a casa)
        {
          nome: 'sala de esfriar',
          r: [12, 1, 30, 7],
          piso: PEDRA_ESCURA,
          moveis: [
            [12, 1, 'braco-bronze'], [13, 1, 'estatua-apolo'], [15, 1, 'pedestal'], [17, 1, 'serpentes-bronze'], [24, 1, 'elmos-votivos'], [26, 1, 'coroa-ferro'], [28, 1, 'tanque-agua'], [30, 1, 'caixa-parafusos'],
            [15, 4, 'mesa-oficina'], [15, 5, 'banco', 'norte'], [18, 4, 'bigorna'], [25, 5, 'moldes-areia'],
            [12, 7, 'balde-tempera'], [14, 7, 'balde-agua'], [17, 7, 'lingotes'], [25, 7, 'barras-bronze'], [28, 7, 'estatua-maos'], [30, 7, 'pilha-sucata'],
          ],
        },
        // 6: a sala do carvão
        {
          nome: 'sala do carvão',
          r: [1, 1, 10, 7],
          piso: TERRA_ESCURA,
          moveis: [
            [1, 1, 'carvao-bronze'], [2, 1, 'carvao-bronze'], [3, 1, 'carvao-ferraria'], [5, 1, 'pilha-lenha'], [6, 1, 'pilha-lenha'], [8, 1, 'sacos-grao'], [10, 1, 'ferramentas-parede'],
            [1, 4, 'carrinho-terra'], [5, 4, 'balde-agua'], [1, 7, 'sacos-grao'], [4, 7, 'tabuas-empilhadas', 'norte'], [8, 7, 'rodas-empilhadas'],
          ],
        },
        // 7: a sala das encomendas (os desenhos, as contas e a encomenda das cem estátuas)
        {
          nome: 'sala das encomendas',
          r: [32, 1, 42, 7],
          piso: TABUA,
          moveis: [
            [32, 1, 'estante-contas'], [35, 1, 'afresco'], [36, 1, 'arquivo-gaveteiro'], [40, 1, 'busto-poeta'], [42, 1, 'vaso-grande'],
            [42, 4, 'pedestal-vazio'], [37, 4, 'mesa-pintura'], [37, 5, 'banco', 'norte'],
            [32, 7, 'pilha-rolos'], [34, 7, 'esbocos-chao'], [40, 7, 'cofrinho'], [42, 7, 'lupa-pe'],
          ],
        },
      ],
      // o acabamento não se abre no depósito; os moldes não se abrem no pátio; o carvão não se abre no depósito
      semPorta: [[1, 4], [0, 3], [4, 6]],
    },
    {
      // A CASA DO FUNDIDOR (em cima da fundição; o chão é quente no inverno)
      nome: 'a casa do fundidor',
      nivel: 1,
      w: 44,
      h: 30,
      parede: '#e0c8b0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor de cima
        {
          nome: 'corredor do fundidor',
          r: [1, 12, 42, 14],
          piso: TABUA,
          moveis: [[1, 12, 'vaso-grande'], [42, 12, 'vaso-grande'], [4, 12, 'lamparina-pendurada'], [32, 12, 'lamparina-pendurada'], [6, 13, 'passadeira'], [1, 14, 'banco-espera', 'norte']],
        },
        // 1: o corredor da escada
        {
          nome: 'corredor da escada quente',
          r: [20, 1, 22, 10],
          piso: TABUA_ESCURA,
          moveis: [[20, 1, 'vaso-grande'], [22, 1, 'lamparina-votiva']],
        },
        // 2: a sala do fundidor (a lareira, a música, as coisas de bronze feitas por gosto)
        {
          nome: 'sala da lareira',
          r: [1, 1, 18, 10],
          piso: MOSAICO_OURO,
          moveis: [
            [1, 1, 'estante'], [4, 1, 'janela-arco'], [5, 1, 'estatua-ninfa'], [7, 1, 'afresco'], [8, 1, 'lareira-taverna'], [11, 1, 'janela-arco'], [12, 1, 'busto-poeta'], [14, 1, 'prateleira-miniaturas'], [17, 1, 'vaso-grande'],
            [1, 4, 'sofa', 'leste'], [18, 8, 'pilha-almofadas'],
            [7, 5, 'mesa'], [7, 4, 'banco'], [8, 6, 'banco', 'norte'], [12, 5, 'mesa-dados'], [12, 6, 'banco', 'norte'], [13, 4, 'banco'],
            [1, 10, 'braseiro'], [3, 10, 'caixa-musica'], [5, 10, 'castical'], [14, 10, 'tambores-musica'], [16, 10, 'harpa'], [18, 10, 'vaso-girassol'],
            [6, 4, 'tapete-grande'],
          ],
        },
        // 3: a sala de jantar
        {
          nome: 'sala de jantar',
          r: [24, 1, 32, 10],
          piso: XADREZ,
          moveis: [
            [24, 1, 'prateleira-vasos'], [27, 1, 'afresco'], [28, 1, 'janela-arco'], [30, 1, 'anforas-vinho'], [32, 1, 'vaso-grande'], [32, 8, 'comoda', 'oeste'],
            [27, 5, 'mesa-familia'], [26, 5, 'cadeira', 'leste'], [29, 5, 'cadeira', 'oeste'], [27, 4, 'cadeira'], [28, 6, 'cadeira', 'norte'],
            [24, 10, 'cesto-paes'], [32, 10, 'braseiro'],
          ],
        },
        // 4: a cozinha
        {
          nome: 'cozinha',
          r: [34, 1, 42, 10],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [34, 1, 'fogao'], [37, 1, 'panelas-penduradas'], [38, 1, 'forno-pao'], [41, 1, 'tanque-agua'], [42, 4, 'pilha-lenha'], [42, 6, 'potes-ervas'],
            [37, 5, 'mesa-massa'], [37, 6, 'banco', 'norte'],
            [34, 10, 'cesto-legumes'], [35, 10, 'caldeirao'], [41, 10, 'cesto-paes'], [42, 10, 'sacos-farinha'],
          ],
        },
        // 5: o quarto do fundidor
        {
          nome: 'quarto do fundidor',
          r: [1, 16, 12, 28],
          piso: TABUA_CLARA,
          moveis: [
            [1, 16, 'cama-grande'], [3, 16, 'castical'], [10, 16, 'comoda'], [12, 16, 'vaso-grande'],
            [12, 20, 'estante-alta', 'oeste'], [12, 24, 'espelho-bronze'], [12, 26, 'cesto-roupa'], [1, 21, 'bau-remendado'], [1, 24, 'pilha-almofadas'],
            [6, 22, 'mesa'], [6, 23, 'banco', 'norte'], [9, 24, 'cadeira-balanco'],
            [1, 28, 'cesto-roupa'], [3, 28, 'escrivaninha', 'norte'], [3, 27, 'cadeira'], [7, 28, 'lampada-bronze'], [9, 28, 'pedestal'], [12, 28, 'vaso-girassol'],
            [3, 19, 'tapete'],
          ],
        },
        // 6: a sala das estátuas guardadas (as que ele não teve coragem de derreter)
        {
          nome: 'sala das estátuas guardadas',
          r: [14, 16, 27, 28],
          piso: MARMORE_CINZA,
          moveis: [
            [14, 16, 'estatua-apolo'], [15, 16, 'lamparina-votiva'], [16, 16, 'estatua-ninfa'], [18, 16, 'pedra-meio-gravada'], [23, 16, 'coroas-flores'], [24, 16, 'estatua-polux'], [25, 16, 'lamparina-votiva'], [26, 16, 'estatua-maos'],
            [14, 20, 'pedestal'], [14, 23, 'busto-poeta'], [14, 26, 'estatua-guardiao'], [27, 18, 'serpentes-bronze'], [27, 20, 'bustos-oradores'], [27, 23, 'pedestal-vazio'], [27, 26, 'elmos-votivos'],
            [18, 21, 'estatua-jano'], [23, 21, 'pomba-pedestal'], [20, 23, 'mesa-oficina'], [20, 24, 'banco', 'norte'], [23, 25, 'tocheiro'],
            [14, 28, 'caixas-velhas'], [16, 28, 'pilha-sucata'], [19, 28, 'lingotes'], [22, 28, 'tabuas-empilhadas', 'norte'], [25, 28, 'balde-agua'], [27, 28, 'vaso-grande'],
          ],
        },
        // 7: a latrina e o lavatório (a fuligem sai com sabão de cinza)
        {
          nome: 'latrina',
          r: [29, 16, 34, 28],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [
            [33, 16, 'tanque-lavar'], [29, 16, 'pilha-toalhas'], [34, 19, 'espelho-bronze'], [29, 20, 'ganchos-toalha', 'leste'], [31, 22, 'banco-banho'], [29, 24, 'tanque-agua', 'leste'], [34, 24, 'sabao-cinza'],
            [29, 28, 'latrina', 'norte'], [32, 28, 'balde-agua'], [34, 28, 'cesto-roupa'],
          ],
        },
        // 8: a despensa
        {
          nome: 'despensa',
          r: [36, 16, 42, 28],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [
            [36, 16, 'sacos-grao'], [42, 16, 'despensa', 'oeste'], [42, 20, 'barril'], [42, 22, 'anforas-trigo'], [42, 25, 'saco-milho'], [36, 20, 'prateleira-vasos', 'leste'], [36, 24, 'sacos-farinha'], [39, 23, 'mesa'],
            [36, 28, 'jarros-oleo'], [38, 28, 'cesto-legumes'], [40, 28, 'anforas-vinho'], [42, 28, 'barril'],
          ],
        },
      ],
      semPorta: [[5, 6], [6, 7], [7, 8]],
    },
  ],
  camas: [{ andar: 0, x: 1, y: 10 }, { andar: 1, x: 1, y: 17 }],
  sentar: [{ andar: 1, x: 8, y: 6 }],
  mover: { 'dentro-bronze': { andar: 0, x: 40, y: 9 }, 'censor-bronze': { andar: 0, x: 4, y: 20 } },
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'bronze', [
      [0, 16, 10], [0, 24, 20], [0, 39, 9], [0, 2, 20], [0, 5, 13], [0, 12, 10],
      [0, 30, 9], [0, 41, 9], [0, 2, 9],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 0, x: 34, y: 24, texto: 'A mula da carroça da sucata come o feno devagar. Ela já carregou sino, panela e lamparina. Não reclama de nada.' },
    { andar: 0, x: 37, y: 4, texto: 'Na mesa das encomendas, cem desenhos do mesmo Censor. No canto de um, bem pequeno, alguém desenhou um passarinho.' },
    { andar: 1, x: 20, y: 23, texto: 'A sala das estátuas que o fundidor não derreteu. Um poeta, uma ninfa, um deus de duas caras. Ele diz que está guardando o bronze. Não está.' },
    { andar: 1, x: 8, y: 1, texto: 'A lareira do fundidor. A grade de bronze na frente do fogo, ele fez só porque quis: tem passarinhos.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A CASA DOS ESCRIBAS: a antessala (só com hora marcada) entre a sala de espera e a sala das tintas; o salão
// das cópias (quinze mesas, a mesma Lei); a sala do mestre; a sala do ditado (onde a Lei é lida em voz alta) e
// a biblioteca dos modelos, pelo corredor da escada. Em cima, o arquivo das tabuinhas, a sala de lacrar, o
// dormitório dos escribas, o quarto do escriba novo, o lavatório (o passarinho atrás do espelho), o refeitório,
// a cozinha e a despensa.
// ------------------------------------------------------------------------------------------------------------
const ESCRIBA: Planta = {
  porta: 21,
  parede: '#c8b8a0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 17, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'as cópias',
      w: 44,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3, 5],
      larguraPrincipal: 3,
      comodos: [
        // 0: a antessala (o livro das horas marcadas)
        {
          nome: 'antessala',
          r: [15, 22, 26, 28],
          piso: XADREZ,
          moveis: [
            [15, 22, 'relogio-agua'], [16, 22, 'vaso-grande'], [17, 22, 'banco-espera'], [25, 22, 'banco-espera'],
            [24, 25, 'mesa-bilhetes'], [24, 26, 'cadeira', 'norte'], [26, 25, 'pilha-rolos'], [15, 27, 'pilha-rolos'],
            [15, 28, 'vaso-grande'], [17, 28, 'clepsidra-grande'], [26, 28, 'vaso-papiro'],
          ],
        },
        // 1: a sala de espera (gente esperando desde a manhã)
        {
          nome: 'sala de espera dos pedidos',
          r: [1, 22, 13, 28],
          piso: TABUA,
          moveis: [
            [1, 22, 'vaso-grande'], [2, 22, 'banco-comprido'], [4, 22, 'banco-comprido'], [7, 22, 'banco-espera'], [10, 22, 'banco-espera'], [13, 22, 'vaso-papiro'],
            [1, 25, 'relogio-agua'], [6, 25, 'mesa'],
            [1, 28, 'vaso-grande'], [3, 28, 'banco-espera-basilica', 'norte'], [6, 28, 'banco-espera-basilica', 'norte'], [10, 28, 'cesto-esquecidos'], [12, 28, 'pilha-almofadas'],
          ],
        },
        // 2: a sala das tintas (fuligem, goma e água)
        {
          nome: 'sala das tintas',
          r: [28, 22, 42, 28],
          piso: LADRILHO,
          moveis: [
            [32, 22, 'potes-tinta'], [33, 22, 'potes-tinta-preta'], [35, 22, 'caldeirao-tinta'], [37, 22, 'jarros-fuligem'], [39, 22, 'pilao-fuligem'], [41, 22, 'prateleira-tinteiros'],
            [28, 25, 'potes-tinta', 'leste'], [42, 25, 'tanque-lavar', 'oeste'], [34, 25, 'mesa-oficina'], [34, 26, 'banco', 'norte'], [37, 25, 'pilao-fuligem'],
            [28, 28, 'balde-agua'], [30, 28, 'braseiro'], [33, 28, 'sacos-grao'], [36, 28, 'jarros-fuligem'], [39, 28, 'tinteiro-azul'], [42, 28, 'pilha-lenha'],
          ],
        },
        // 3: o salão das cópias (quinze mesas, a mesma Lei; o barulho das penas, como chuva fininha)
        {
          nome: 'salão das cópias',
          r: [1, 9, 30, 20],
          piso: TABUA_CLARA,
          moveis: [
            [1, 9, 'estante-copias'], [4, 9, 'estante-copias'], [7, 9, 'prateleira-tinteiros'], [9, 9, 'pilha-rolos'], [11, 9, 'lamparina-copista'], [13, 9, 'estante-alta'], [28, 9, 'pilha-rolos'], [30, 9, 'vaso-grande'],
            [3, 11, 'mesa-copista'], [7, 11, 'mesa-copista'], [11, 11, 'mesa-copista'], [24, 11, 'mesa-copista'], [27, 11, 'mesa-copista'],
            [3, 12, 'banco', 'norte'], [7, 12, 'banco', 'norte'], [11, 12, 'banco', 'norte'], [24, 12, 'banco', 'norte'], [27, 12, 'banco', 'norte'],
            [3, 15, 'mesa-copista'], [7, 15, 'mesa-copista'], [11, 15, 'mesa-copista'], [24, 15, 'mesa-copista'], [27, 15, 'mesa-copista'],
            [3, 16, 'banco', 'norte'], [7, 16, 'banco', 'norte'], [11, 16, 'banco', 'norte'], [24, 16, 'banco', 'norte'], [27, 16, 'banco', 'norte'],
            [3, 18, 'mesa-copista'], [7, 18, 'mesa-copista'], [11, 18, 'mesa-copista'], [24, 18, 'mesa-copista'], [27, 18, 'mesa-copista'],
            [3, 19, 'banco', 'norte'], [7, 19, 'banco', 'norte'], [11, 19, 'banco', 'norte'], [24, 19, 'banco', 'norte'], [27, 19, 'banco', 'norte'],
            [30, 18, 'lamparina-copista'], [1, 20, 'cesto-penas'], [5, 20, 'penas-escrever'],
          ],
        },
        // 4: a sala do mestre (ele copia mais rápido que todos e nunca erra)
        {
          nome: 'sala do mestre',
          r: [32, 9, 42, 20],
          piso: MOSAICO_AZUL,
          moveis: [
            [32, 9, 'cama-escrivao'], [33, 9, 'lampiao-escrivao'], [35, 9, 'estante'], [38, 9, 'armario-leis'], [41, 9, 'janela-arco'], [42, 9, 'vaso-grande'],
            [42, 12, 'estante-alta', 'oeste'], [42, 17, 'relogio-agua'], [32, 17, 'mesa-cera', 'leste'], [37, 14, 'escrivaninha'], [37, 15, 'cadeira', 'norte'],
            [32, 20, 'bau-remendado'], [34, 20, 'cesto-roupa'], [38, 20, 'pilha-rolos'], [40, 20, 'gaveta-lacrada'], [42, 20, 'lupa-pe'],
            [36, 13, 'tapete'],
          ],
        },
        // 5: o corredor da escada
        {
          nome: 'corredor dos escribas',
          r: [16, 1, 18, 7],
          piso: TABUA,
          moveis: [[16, 1, 'vaso-papiro'], [18, 1, 'lamparina-votiva']],
        },
        // 6: a biblioteca dos modelos (os modelos oficiais da Lei e os livros de aprender a letra)
        {
          nome: 'biblioteca dos modelos',
          r: [1, 1, 14, 7],
          piso: TABUA_ESCURA,
          moveis: [
            [1, 1, 'estante'], [3, 1, 'estante-tabuinhas'], [6, 1, 'estante-alta'], [9, 1, 'estante-copias'], [12, 1, 'escada-biblioteca'], [14, 1, 'vaso-papiro'],
            [6, 4, 'mesa-leitura'], [6, 5, 'banco', 'norte'],
            [1, 7, 'pilha-rolos'], [3, 7, 'caixote-livros'], [10, 7, 'rolos-pergaminho'], [12, 7, 'catalogo'], [14, 7, 'busto-poeta'],
          ],
        },
        // 7: a sala do ditado (a Lei lida em voz alta, devagar, para todos copiarem igual)
        {
          nome: 'sala do ditado',
          r: [20, 1, 42, 7],
          piso: MARMORE_CINZA,
          moveis: [
            [21, 1, 'pulpito'], [22, 1, 'estandarte'], [24, 1, 'armario-leis'], [27, 1, 'clepsidra-discurso'], [29, 1, 'bustos-oradores'], [31, 1, 'janela-arco'], [33, 1, 'estante-tabuinhas'], [37, 1, 'tabuas-bronze'], [39, 1, 'arquivo-processos'], [42, 1, 'vaso-grande'],
            [42, 4, 'castical'], [28, 4, 'bancos-alunos'], [32, 4, 'bancos-alunos'], [36, 4, 'mesa-copista'], [36, 5, 'banco', 'norte'],
            [20, 7, 'pilha-rolos'], [22, 7, 'cesto-penas'], [29, 7, 'mesa-registro'], [34, 7, 'banco-espera', 'norte'], [42, 7, 'lamparina-copista'],
          ],
        },
      ],
      // a espera não entra no salão; o mestre não se abre nas tintas nem no ditado; a biblioteca só pelo corredor
      semPorta: [[0, 2], [1, 3], [2, 4], [3, 6], [4, 7]],
    },
    {
      // O ARQUIVO (em cima): as tabuinhas, o lacre, e onde os escribas dormem e comem
      nome: 'o arquivo',
      nivel: 1,
      w: 44,
      h: 30,
      parede: '#e8e0cc',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor do arquivo
        {
          nome: 'corredor do arquivo',
          r: [16, 1, 18, 28],
          piso: TABUA,
          moveis: [[16, 1, 'vaso-grande'], [18, 1, 'castical'], [17, 10, 'passadeira', 'leste'], [16, 28, 'vaso-grande'], [18, 28, 'lamparina-votiva']],
        },
        // 1: o arquivo (cada cópia com a sua tabuinha; faltam a 7, a 23 e a 101)
        {
          nome: 'arquivo das tabuinhas',
          r: [20, 1, 42, 10],
          piso: TABUA_ESCURA,
          moveis: [
            [20, 1, 'arquivo-gaveteiro'], [23, 1, 'estante-tabuinhas'], [26, 1, 'estante-tabuinhas'], [29, 1, 'estante-alta'], [32, 1, 'estante-alta'], [35, 1, 'arquivo-processos'], [38, 1, 'arquivo-processos'], [41, 1, 'escada-arquivo'], [42, 1, 'gaveta-lacrada'],
            [42, 4, 'estante-escada', 'oeste'], [42, 8, 'gaveta-lacrada'],
            [25, 5, 'mesa-registro'], [25, 6, 'banco', 'norte'], [26, 4, 'banco'], [33, 5, 'mesa-registro'], [33, 6, 'banco', 'norte'],
            [20, 10, 'caixote-livros'], [22, 10, 'pilha-rolos'], [24, 10, 'rolos-pergaminho'], [27, 10, 'arquivo-gaveteiro', 'norte'], [31, 10, 'caixas-velhas'], [32, 10, 'caixas-velhas'], [36, 10, 'pilha-mapas'], [39, 10, 'estante-cadernos', 'norte'], [42, 10, 'lampiao-escrivao'],
          ],
        },
        // 2: a sala de lacrar (o selo do Censor em cera vermelha)
        {
          nome: 'sala de lacrar',
          r: [1, 1, 14, 12],
          piso: MOSAICO_AZUL,
          moveis: [
            [1, 1, 'estante-tabuinhas'], [4, 1, 'mesa-cera'], [7, 1, 'tabuas-bronze'], [8, 1, 'tacho-cera'], [10, 1, 'braseiro'], [12, 1, 'lamparina-pendurada'], [13, 1, 'vaso-grande'],
            [1, 5, 'arquivo-gaveteiro', 'leste'], [14, 10, 'pilha-rolos'],
            [6, 6, 'mesa-selos'], [6, 7, 'banco', 'norte'], [7, 5, 'banco'], [10, 6, 'mesa-cera'], [10, 7, 'banco', 'norte'], [4, 9, 'mesa-registro'],
            [1, 12, 'caixote-livros'], [3, 12, 'balde-agua'], [6, 12, 'caixas-velhas'], [8, 12, 'jarra-oleo'], [11, 12, 'cofrinho'], [13, 12, 'pilha-mapas'],
          ],
        },
        // 3: o dormitório dos escribas
        {
          nome: 'dormitório dos escribas',
          r: [20, 12, 33, 19],
          piso: TABUA,
          moveis: [
            [20, 12, 'beliche'], [22, 12, 'beliche'], [24, 12, 'beliche'], [26, 12, 'beliche'], [29, 12, 'cesto-roupa'], [31, 12, 'lamparina-pendurada'], [33, 12, 'beliche'],
            [28, 16, 'mesa'], [28, 15, 'banco'], [29, 17, 'banco', 'norte'],
            [21, 18, 'beliche'], [23, 18, 'beliche'], [25, 18, 'beliche'], [31, 19, 'cesto-roupa'], [33, 19, 'balde-agua'],
          ],
        },
        // 4: o quarto do escriba novo (as mãos pretas até o cotovelo; copia poema de noite)
        {
          nome: 'quarto do escriba novo',
          r: [35, 12, 42, 19],
          piso: TABUA_CLARA,
          moveis: [
            [35, 12, 'catre'], [36, 12, 'lamparina-pendurada'], [40, 12, 'bau-remendado'], [42, 12, 'cesto-roupa'], [42, 15, 'estante', 'oeste'],
            [38, 16, 'mesa'], [38, 17, 'banco', 'norte'], [35, 19, 'pilha-rolos'], [37, 19, 'castical'], [42, 19, 'potes-tinta-preta'],
          ],
        },
        // 5: o lavatório (atrás do espelho, o passarinho de papel)
        {
          nome: 'lavatório',
          r: [1, 14, 14, 20],
          piso: LADRILHO_VERDE,
          parede: '#dce4dc',
          paredeEstilo: 'azulejo',
          moveis: [
            [1, 14, 'espelho-bronze'], [2, 14, 'tanque-lavar'], [5, 14, 'tanque-lavar'], [8, 14, 'pilha-toalhas'], [9, 14, 'balde-agua'], [10, 14, 'bacia-cassius'],
            [1, 17, 'ganchos-toalha', 'leste'], [6, 17, 'banco-banho'],
            [1, 20, 'latrina', 'norte'], [4, 20, 'cesto-roupa'], [8, 20, 'sabao-cinza'], [10, 20, 'balde-agua'], [12, 20, 'jarros-perfume'],
          ],
        },
        // 6: o refeitório dos escribas
        {
          nome: 'refeitório dos escribas',
          r: [1, 22, 14, 28],
          piso: LADRILHO_CLARO,
          moveis: [
            [1, 22, 'prateleira-vasos'], [4, 22, 'pratos-barro'], [6, 22, 'pao-cesto-refeitorio'], [9, 22, 'anforas-vinho'], [12, 22, 'vaso-grande'],
            [5, 25, 'mesa-comprida'], [5, 24, 'banco'], [6, 24, 'banco'], [7, 24, 'banco'], [5, 26, 'banco', 'norte'], [6, 26, 'banco', 'norte'], [7, 26, 'banco', 'norte'], [10, 25, 'mesa'],
            [1, 28, 'cesto-paes'], [3, 28, 'braseiro'], [12, 28, 'jarra-agua-oleiro'], [14, 28, 'vaso-grande'],
          ],
        },
        // 7: a cozinha
        {
          nome: 'cozinha',
          r: [20, 21, 30, 28],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [21, 21, 'fogao'], [24, 21, 'panelas-penduradas'], [25, 21, 'forno-pao'], [28, 21, 'tanque-agua'],
            [24, 25, 'mesa-massa'], [24, 26, 'banco', 'norte'],
            [20, 28, 'cesto-legumes'], [22, 28, 'caldeirao'], [26, 28, 'sacos-farinha'], [28, 28, 'pilha-lenha'], [30, 28, 'potes-ervas'],
          ],
        },
        // 8: a despensa
        {
          nome: 'despensa',
          r: [32, 21, 42, 28],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [
            [32, 21, 'sacos-grao'], [34, 21, 'despensa'], [37, 21, 'anforas-trigo'], [38, 21, 'barril'], [42, 21, 'barril'], [42, 24, 'prateleira-vasos', 'oeste'], [37, 25, 'mesa'],
            [32, 28, 'jarros-oleo'], [34, 28, 'cesto-legumes'], [36, 28, 'anforas-vinho'], [39, 28, 'sacos-farinha'], [42, 28, 'saco-milho'],
          ],
        },
      ],
      semPorta: [[2, 5], [5, 6], [1, 3], [1, 4], [3, 7], [4, 8], [3, 8]],
    },
  ],
  camas: [{ andar: 0, x: 32, y: 10 }, { andar: 1, x: 20, y: 13 }, { andar: 1, x: 35, y: 13 }],
  sentar: [{ andar: 0, x: 2, y: 22 }, { andar: 0, x: 17, y: 22 }],
  mover: { 'dentro-escriba': { andar: 0, x: 24, y: 11 } },
  estantes: [
    { andar: 0, x: 1, y: 1, titulo: 'A estante dos modelos', livros: ESTANTE_DOS_MODELOS },
    { andar: 0, x: 35, y: 9, titulo: 'A estante do mestre', livros: ESTANTE_DO_MESTRE },
    { andar: 1, x: 23, y: 1, titulo: 'As tabuinhas do arquivo', livros: ESTANTE_DO_ARQUIVO },
  ],
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'escriba', [
      [0, 7, 15], [0, 24, 25], [0, 4, 22], [0, 34, 25], [0, 37, 14], [1, 25, 5], [1, 6, 6], [1, 1, 14],
      [0, 38, 9], [1, 20, 1], [1, 40, 12],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 0, x: 21, y: 1, texto: 'O púlpito do ditado. Daqui alguém lê a Lei em voz alta, devagar, para quinze penas escreverem igual.' },
    { andar: 1, x: 28, y: 16, texto: 'O dormitório dos escribas. Nas tábuas da cama de cima, alguém desenhou um passarinho com a unha.' },
    { andar: 1, x: 38, y: 16, texto: 'A mesa do escriba novo. A vela acabou de noite. Do lado, três versos riscados e escritos de novo.' },
    { andar: 1, x: 5, y: 25, texto: 'O refeitório. Na hora de comer é proibido falar da Lei. Então ninguém fala nada.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A TINTURARIA: a entrada dos panos (azul, vermelho, amarelo... e o aviso SÓ CINZA) entre a sala de enxaguar e
// a sala das cores; a passagem das tinas leva à sala das tinas (as fileiras de tinas das três cores), à
// lavagem e à sala de dobrar. Embaixo, pela escada de pedra das tinas, o porão: a cisterna das três cores (onde
// moram os ratos azuis) e o depósito do pó cinza, ainda fechado. Em cima, a casa do tintureiro: o terraço
// coberto onde os panos secam, a sala dos lençóis dos vizinhos, o quarto dele e o quarto da filha, do jeito que
// ela deixou.
// ------------------------------------------------------------------------------------------------------------
const TINTURARIA: Planta = {
  porta: 20,
  parede: '#d4c0a8',
  paredeEstilo: 'tijolo',
  escadas: [
    { x: 39, y: 9, de: 0, ate: 1 },
    // a escada de pedra das tinas desce para o porão (pula a casa, que fica na lista entre os dois)
    { x: 2, y: 1, de: 0, ate: 2, direta: true, tipo: 'escada-pedra' },
  ],
  andares: [
    {
      nome: 'as tinas',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada dos panos (os panos à venda e o aviso novo)
        {
          nome: 'entrada dos panos',
          r: [13, 21, 28, 28],
          piso: PEDRA_TINTA,
          moveis: [
            [13, 21, 'tecidos-coloridos'], [14, 21, 'panos-secando'], [17, 21, 'rolos-fio'], [23, 21, 'panos-secando'], [26, 21, 'tecidos-coloridos'], [27, 21, 'novelos'], [28, 21, 'vaso-grande'],
            [13, 24, 'comoda', 'leste'], [16, 24, 'balcao'], [24, 24, 'mesa-costura'], [24, 25, 'banco', 'norte'], [28, 27, 'cesto-roupa'],
            [13, 28, 'cesto-roupa'], [15, 28, 'agulhas-almofada'], [17, 28, 'banco-espera', 'norte'], [23, 28, 'banco-espera', 'norte'], [26, 28, 'vaso-grande'],
            [19, 23, 'tapete-grande'],
          ],
        },
        // 1: a sala de enxaguar (a água sai daqui em três cores)
        {
          nome: 'sala de enxaguar',
          r: [1, 21, 11, 28],
          piso: LADRILHO_VERDE,
          moveis: [
            [1, 21, 'tanque-lavar'], [9, 21, 'sabao-cinza'], [10, 21, 'balde-agua'], [1, 24, 'tanque-lavar', 'leste'], [11, 24, 'prensa-roupa', 'oeste'], [5, 24, 'tanque-agua'],
            [1, 28, 'cesto-roupa'], [3, 28, 'balde-agua'], [6, 28, 'prensa-roupa', 'norte'], [9, 28, 'pilha-toalhas'], [11, 28, 'cesto-roupa'],
          ],
        },
        // 2: a sala das cores (pó de raiz, de casca, de concha de caramujo)
        {
          nome: 'sala das cores',
          r: [30, 21, 40, 28],
          piso: MOSAICO_AZUL,
          moveis: [
            [30, 21, 'pilao'], [31, 21, 'cesto-ervas'], [32, 21, 'prateleira-frascos'], [38, 21, 'potes-tinta'], [39, 21, 'frascos-cores'], [40, 21, 'pote-mirra'],
            [40, 24, 'prateleira-tinteiros', 'oeste'], [34, 25, 'mesa-oficina'], [34, 26, 'banco', 'norte'],
            [30, 28, 'cesto-petalas'], [32, 28, 'sacos-grao'], [35, 28, 'raizes-penduradas'], [37, 28, 'cristais-brutos'], [40, 28, 'balde-agua'],
          ],
        },
        // 3: a passagem das tinas
        {
          nome: 'passagem das tinas',
          r: [1, 17, 40, 19],
          piso: PEDRA,
          moveis: [[1, 17, 'vaso-grande'], [40, 17, 'vaso-grande'], [1, 19, 'cesto-roupa'], [40, 19, 'pilha-lenha'], [30, 18, 'passadeira']],
        },
        // 4: a sala das tinas (as tinas fervem devagar; o vapor mancha o teto de arco-íris)
        {
          nome: 'sala das tinas',
          r: [1, 1, 22, 15],
          piso: PEDRA,
          moveis: [
            [1, 1, 'caldeirao-tinta'], [4, 1, 'braseiro'], [5, 1, 'pilha-lenha'], [7, 1, 'tina-azul'], [8, 1, 'tina-azul'], [9, 1, 'tina-vermelha'], [10, 1, 'tina-vermelha'], [11, 1, 'tina-amarela'], [12, 1, 'tina-amarela'],
            [14, 1, 'caldeirao-tinta'], [15, 1, 'braseiro'], [17, 1, 'tina-azul'], [18, 1, 'tina-vermelha'], [19, 1, 'tina-amarela'], [21, 1, 'balde-agua'],
            [4, 5, 'tina-azul'], [5, 5, 'tina-azul'], [6, 5, 'tina-azul'], [10, 5, 'tina-vermelha'], [11, 5, 'tina-vermelha'], [12, 5, 'tina-vermelha'], [16, 5, 'tina-amarela'], [17, 5, 'tina-amarela'], [18, 5, 'tina-amarela'],
            [4, 9, 'tanque-lavar'], [6, 9, 'tina-azul'], [10, 9, 'tanque-lavar'], [12, 9, 'tina-vermelha'], [16, 9, 'tanque-agua'], [18, 9, 'tina-amarela'], [1, 9, 'sabao-cinza'], [22, 8, 'potes-tinta'],
            [4, 12, 'mesa-oficina'], [4, 13, 'banco', 'norte'], [16, 12, 'mesa-costura'], [16, 13, 'banco', 'norte'],
            [1, 15, 'carvao-bronze'], [3, 15, 'cesto-roupa'], [6, 15, 'balde-agua'], [9, 15, 'sacos-grao'], [8, 15, 'pilha-toalhas'], [15, 15, 'panos-secando'], [18, 15, 'tecidos-coloridos'], [22, 15, 'balde-tempera'],
          ],
        },
        // 5: a lavagem
        {
          nome: 'lavagem',
          r: [24, 1, 40, 7],
          piso: LADRILHO,
          moveis: [
            [24, 1, 'tanque-agua'], [27, 1, 'tanque-lavar'], [30, 1, 'balde-agua'], [31, 1, 'pilha-toalhas'], [33, 1, 'tanque-lavar'], [36, 1, 'sabao-cinza'], [38, 1, 'cesto-roupa'], [40, 1, 'balde-agua'],
            [40, 4, 'panos-secando', 'oeste'], [31, 4, 'prensa-roupa'],
            [24, 7, 'cesto-roupa'], [26, 7, 'sacos-grao'], [36, 7, 'panos-secando'], [39, 7, 'tecidos-coloridos'],
          ],
        },
        // 6: a sala de dobrar (os panos prontos, dobrados; a escada sobe para a casa)
        {
          nome: 'sala de dobrar',
          r: [24, 9, 40, 15],
          piso: TABUA_CLARA,
          moveis: [
            [25, 9, 'comoda'], [28, 9, 'tecidos-coloridos'], [29, 9, 'rolos-fio'], [35, 9, 'novelos'], [36, 9, 'couro-rolos'], [37, 9, 'agulhas-almofada'],
            [40, 12, 'tear', 'oeste'], [30, 12, 'mesa-costura'], [30, 13, 'banco', 'norte'], [34, 12, 'prensa-roupa'],
            [24, 15, 'cesto-roupa'], [26, 15, 'tecidos-coloridos'], [28, 15, 'panos-secando'], [36, 15, 'rolos-fio'], [38, 15, 'cesto-roupa'], [40, 15, 'balde-agua'],
          ],
        },
      ],
      // a entrada não se abre no enxaguar
      semPorta: [[0, 1]],
    },
    {
      // A CASA DO TINTUREIRO (em cima das tinas)
      nome: 'a casa do tintureiro',
      nivel: 1,
      w: 42,
      h: 30,
      parede: '#e0d0b8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor de cima
        {
          nome: 'corredor do tintureiro',
          r: [1, 9, 40, 11],
          piso: TABUA,
          moveis: [[1, 9, 'vaso-grande'], [40, 11, 'vaso-grande'], [1, 11, 'cesto-roupa'], [26, 9, 'lamparina-pendurada'], [20, 10, 'passadeira']],
        },
        // 1: o terraço coberto (os panos coloridos balançam; a Via Sacra olha para cima)
        {
          nome: 'terraço coberto',
          r: [1, 1, 20, 7],
          piso: PEDRA,
          moveis: [
            [1, 1, 'janela-arco'], [2, 1, 'panos-secando'], [5, 1, 'janela-arco'], [6, 1, 'panos-secando'], [9, 1, 'tecidos-coloridos'], [10, 1, 'panos-secando'], [13, 1, 'panos-secando'], [16, 1, 'cesto-roupa'], [18, 1, 'vaso-girassol'],
            [1, 4, 'tanque-lavar', 'leste'], [7, 4, 'mesa-flores'], [7, 5, 'banco', 'norte'], [8, 5, 'banco', 'norte'], [13, 4, 'mesa-flores'], [13, 5, 'banco', 'norte'],
            [1, 7, 'balde-agua'], [3, 7, 'cesto-roupa'], [16, 7, 'balde-agua'], [20, 7, 'tecidos-coloridos'],
          ],
        },
        // 2: a sala dos lençóis (os dos vizinhos também secam aqui, de graça)
        {
          nome: 'sala dos lençóis',
          r: [22, 1, 40, 7],
          piso: PEDRA_TINTA,
          moveis: [
            [23, 1, 'panos-secando'], [26, 1, 'panos-secando'], [29, 1, 'janela-arco'], [30, 1, 'panos-secando'], [33, 1, 'panos-secando'], [36, 1, 'janela-arco'], [37, 1, 'cesto-roupa'], [39, 1, 'pilha-toalhas'], [40, 1, 'cesto-roupa'],
            [40, 4, 'prensa-roupa', 'oeste'], [30, 4, 'mesa'], [29, 4, 'banco', 'leste'], [32, 4, 'banco', 'oeste'],
            [22, 7, 'balde-agua'], [24, 7, 'sabao-cinza'], [27, 7, 'tanque-lavar'], [35, 7, 'pilha-toalhas'], [38, 7, 'novelos'], [40, 7, 'balde-agua'],
          ],
        },
        // 3: o quarto do tintureiro (as mãos de três cores)
        {
          nome: 'quarto do tintureiro',
          r: [1, 13, 9, 21],
          piso: TABUA,
          moveis: [
            [1, 13, 'cama'], [2, 13, 'lamparina-pendurada'], [7, 13, 'comoda'], [9, 16, 'estante', 'oeste'], [1, 17, 'roca'], [5, 17, 'tear'], [5, 18, 'banco', 'norte'],
            [1, 21, 'bau-remendado'], [7, 21, 'cesto-roupa'], [9, 21, 'tecidos-coloridos'],
          ],
        },
        // 4: a latrina (pela porta do quarto)
        {
          nome: 'latrina',
          r: [1, 23, 9, 28],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[1, 23, 'tanque-lavar', 'leste'], [7, 23, 'pilha-toalhas'], [9, 23, 'espelho-bronze'], [9, 26, 'ganchos-toalha', 'oeste'], [6, 26, 'banco-banho'], [1, 28, 'latrina', 'norte'], [4, 28, 'balde-agua'], [9, 28, 'cesto-roupa']],
        },
        // 5: o quarto da filha (do jeito que ela deixou: tudo de todas as cores)
        {
          nome: 'quarto da filha',
          r: [11, 13, 17, 28],
          piso: TABUA_CLARA,
          moveis: [
            [11, 13, 'cama-crianca'], [12, 13, 'boneca-pano'], [16, 13, 'cesto-brinquedos'], [17, 13, 'vaso-girassol'], [17, 16, 'prateleira-brinquedos', 'oeste'], [11, 17, 'tecidos-coloridos'],
            [13, 19, 'mesa-pintura'], [13, 20, 'banco', 'norte'], [11, 22, 'caixa-lembrancas'], [17, 22, 'espelho-bronze'], [11, 25, 'cavalinho-pau'], [17, 25, 'frascos-cores'],
            [11, 28, 'cesto-roupa'], [13, 28, 'novelos'], [15, 28, 'roca'], [16, 28, 'tear', 'norte'],
            [13, 24, 'tapete-azul'],
          ],
        },
        // 6: a cozinha
        {
          nome: 'cozinha',
          r: [19, 13, 28, 21],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [19, 13, 'fogao'], [21, 13, 'panelas-penduradas'], [27, 13, 'forno-pao'], [28, 17, 'tanque-agua', 'oeste'], [19, 17, 'potes-ervas'], [19, 18, 'ervas-penduradas', 'leste'],
            [23, 17, 'mesa-massa'], [23, 18, 'banco', 'norte'], [19, 21, 'cesto-legumes'], [20, 21, 'caldeirao'], [27, 21, 'sacos-farinha'], [28, 21, 'pilha-lenha'],
          ],
        },
        // 7: a sala de jantar
        {
          nome: 'sala de jantar',
          r: [19, 23, 28, 28],
          piso: XADREZ,
          moveis: [
            [19, 23, 'prateleira-vasos'], [27, 23, 'anforas-vinho'], [28, 23, 'vaso-grande'],
            [23, 26, 'mesa-familia'], [22, 26, 'cadeira', 'leste'], [25, 26, 'cadeira', 'oeste'], [23, 25, 'cadeira'], [24, 27, 'cadeira', 'norte'],
            [19, 28, 'cesto-paes'], [28, 28, 'braseiro'],
          ],
        },
        // 8: o depósito de panos (o pano vermelho da festa; a encomenda azul da Lívia)
        {
          nome: 'depósito de panos',
          r: [30, 13, 40, 21],
          piso: TABUA_ESCURA,
          moveis: [
            [30, 13, 'comoda'], [32, 13, 'tecidos-coloridos'], [38, 13, 'novelos'], [39, 13, 'rolos-fio'], [40, 13, 'couro-rolos'], [40, 16, 'prensa-roupa', 'oeste'], [30, 17, 'tabuas-empilhadas', 'leste'],
            [35, 17, 'mesa-costura'], [35, 18, 'banco', 'norte'],
            [30, 21, 'agulhas-almofada'], [32, 21, 'panos-secando'], [36, 21, 'cesto-roupa'], [38, 21, 'tecidos-coloridos'], [40, 21, 'caixas-velhas'],
          ],
        },
        // 9: a despensa
        {
          nome: 'despensa',
          r: [30, 23, 40, 28],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[31, 23, 'despensa'], [35, 23, 'sacos-grao'], [37, 23, 'anforas-trigo'], [40, 23, 'barril'], [40, 26, 'prateleira-vasos', 'oeste'], [35, 26, 'mesa'], [30, 28, 'jarros-oleo'], [33, 28, 'cesto-legumes'], [36, 28, 'anforas-vinho'], [38, 28, 'sacos-farinha']],
        },
      ],
      semPorta: [[3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [8, 9]],
    },
    {
      // O PORÃO (pela escada de pedra da sala das tinas): a água desce em três cores
      nome: 'o porão das águas',
      nivel: -1,
      w: 24,
      h: 12,
      parede: '#4a4a5a',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // 0: a cisterna das três cores (os ratos azuis)
        {
          nome: 'cisterna das três cores',
          r: [1, 1, 13, 10],
          piso: PEDRA_ESCURA,
          moveis: [
            [1, 1, 'canos-saida'], [4, 1, 'tanque-divisor'], [7, 1, 'tanque-agua'], [10, 1, 'cano-chumbo'], [12, 1, 'balde-agua'],
            [1, 5, 'tina-azul'], [1, 6, 'tina-vermelha'], [1, 7, 'tina-amarela'], [7, 6, 'tanque-divisor'],
            [1, 10, 'balde-agua'], [3, 10, 'velas-chao'], [5, 10, 'ninho-palha'], [9, 10, 'canos-saida'], [13, 10, 'castical'],
          ],
        },
        // 1: o depósito do pó cinza (mandado pela Lei, ainda fechado)
        {
          nome: 'depósito do pó cinza',
          r: [15, 1, 22, 10],
          piso: PEDRA,
          moveis: [
            [15, 1, 'sacos-grao'], [16, 1, 'sacos-grao'], [18, 1, 'sacos-farinha'], [19, 1, 'sacos-farinha'], [21, 1, 'barril'], [22, 1, 'barril'], [22, 4, 'caixas-velhas'], [22, 5, 'caixas-velhas'],
            [18, 5, 'mesa'], [15, 10, 'sacos-moinho'], [17, 10, 'tabuas-empilhadas', 'norte'], [20, 10, 'balde-agua'], [22, 10, 'castical'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 1, x: 1, y: 14 }, { andar: 1, x: 11, y: 14 }],
  sentar: [{ andar: 1, x: 29, y: 4 }, { andar: 0, x: 24, y: 25 }],
  mover: { 'dentro-tinturaria': { andar: 0, x: 11, y: 5 } },
  olhar: [
    ...falasAntigas(PLANTAS_FORUM, 'tinturaria', [
      [0, 23, 21], [0, 10, 9], [0, 5, 24], [0, 34, 25], [1, 7, 4], [1, 30, 4], [1, 5, 17], [1, 20, 2],
      [0, 32, 21], [1, 7, 13], [1, 30, 13],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 2, x: 5, y: 10, texto: 'Um ninho embaixo do cano. Os ratinhos que moram nele são azuis. Um é meio vermelho.' },
    { andar: 2, x: 18, y: 5, texto: 'Os sacos de pó cinza da Lei, um em cima do outro. Num deles, escrito com o dedo na poeira: AINDA NÃO.' },
    { andar: 1, x: 13, y: 19, texto: 'O quarto da filha do tintureiro, do jeito que ela deixou. Na mesa, um desenho de Roma inteira pintada de azul.' },
    { andar: 0, x: 16, y: 24, texto: 'No balcão, uma amostra de cada cor. A do azul tem um pano por cima, como quem cobre uma gaiola.' },
  ],
};

// ------------------------------------------------------------------------------------------------------------
// A CASA DOS ÁUGURES: a entrada (os pedidos de presságio) leva à sala do augúrio, grande, com colunas (o mapa do
// céu, o lítuo, a mesa de ler os voos); dos lados, a sala dos instrumentos, o arquivo dos voos, o galinheiro
// sagrado e o aviário; na frente, a sala de estudo da aprendiz e a copa. Em cima, a casa da Áurea (a sala, o
// quarto dela, o da aprendiz, a cozinha, o quarto de hóspedes). No alto, o mirante do céu e a sala das estrelas.
// ------------------------------------------------------------------------------------------------------------
const AUGURES: Planta = {
  porta: 19,
  parede: '#e0d6c4',
  paredeEstilo: 'pedra',
  escadas: [
    { x: 28, y: 1, de: 0, ate: 1 },
    { x: 34, y: 1, de: 1, ate: 2 },
  ],
  andares: [
    {
      nome: 'a sala dos voos',
      w: 40,
      h: 28,
      parede: '#9a8e7e',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada dos áugures (quem vem pedir um presságio espera aqui)
        {
          nome: 'entrada dos áugures',
          r: [12, 18, 26, 26],
          piso: MARMORE,
          moveis: [
            [12, 18, 'cesto-louro'], [13, 18, 'estante'], [16, 18, 'vaso-grande'], [22, 18, 'vaso-grande'], [23, 18, 'banco-espera'], [26, 18, 'cesto-penas'],
            [12, 24, 'banco-espera-basilica', 'leste'], [26, 21, 'pomba-pedestal'], [26, 24, 'banco-espera', 'oeste'], [15, 23, 'mesa-bilhetes'], [15, 24, 'cadeira', 'norte'], [22, 23, 'pedestal-vazio'],
            [12, 26, 'vaso-oliveira'], [14, 26, 'incensario'], [17, 26, 'vaso-papiro'], [23, 26, 'cesto-oferendas'], [24, 26, 'lamparina-votiva'],
            [18, 21, 'tapete'],
          ],
        },
        // 1: a sala do augúrio (as colunas, o mapa do céu, o lítuo, a mesa de ler os voos)
        {
          nome: 'sala do augúrio',
          r: [10, 1, 28, 16],
          piso: MOSAICO_OURO,
          moveis: [
            [10, 1, 'incensario'], [11, 1, 'mesa-desenho-ceu'], [14, 1, 'estatua-apolo'], [15, 1, 'tripe-oraculo'], [16, 1, 'lamparina-votiva'], [17, 1, 'altar'], [19, 1, 'lamparina-votiva'], [20, 1, 'pedestal'], [21, 1, 'lira-dourada'], [23, 1, 'globo-celeste'], [25, 1, 'incensario'], [26, 1, 'estante'],
            [13, 5, 'coluna-interna'], [25, 5, 'coluna-interna'], [13, 12, 'coluna-interna'], [25, 12, 'coluna-interna'],
            [11, 4, 'clepsidra-grande'], [27, 4, 'ampulheta-grande'], [15, 7, 'cesto-oferendas'], [22, 7, 'cesto-oferendas'], [24, 7, 'banco-augure'],
            [18, 7, 'mesa-augurio'], [18, 8, 'banco-augure', 'norte'], [18, 11, 'tripe-fumaca'],
            [15, 10, 'banco-templo'], [21, 10, 'banco-templo'], [15, 13, 'banco-templo'], [21, 13, 'banco-templo'],
            [10, 7, 'cesto-louro'], [10, 10, 'estatua-guardiao'], [10, 15, 'vaso-grande'], [28, 7, 'poleiro'], [28, 9, 'cesto-penas'],
            [10, 16, 'banco-espera', 'norte'], [14, 16, 'tocheiro'], [24, 16, 'tocheiro'], [26, 16, 'banco-espera', 'norte'],
            [17, 6, 'tapete-grande'],
          ],
        },
        // 2: a sala de estudo dos voos (a aprendiz desenha os pássaros que viu)
        {
          nome: 'sala de estudo dos voos',
          r: [1, 18, 10, 26],
          piso: TABUA_CLARA,
          moveis: [
            [1, 18, 'estante-cadernos'], [3, 18, 'janela-arco'], [7, 18, 'gaiola-pombos'], [9, 18, 'mapa-estrelas'], [10, 18, 'lupa-pe'],
            [1, 22, 'pilha-rolos'], [1, 24, 'cesto-estrelas'], [5, 22, 'mesa-desenho-ceu'], [5, 23, 'banco', 'norte'], [10, 20, 'tinteiro-azul'],
            [1, 26, 'cesto-penas'], [3, 26, 'caixote-livros'], [7, 26, 'esbocos-chao'], [9, 26, 'globo-celeste'],
          ],
        },
        // 3: a copa (o mingau da Áurea e o das galinhas)
        {
          nome: 'copa',
          r: [28, 18, 38, 26],
          piso: LADRILHO,
          moveis: [
            [28, 18, 'panelas-penduradas'], [29, 18, 'fogareiro'], [30, 18, 'cesto-legumes'], [36, 18, 'balcao-potes'], [38, 18, 'barril'], [38, 21, 'sacos-grao'], [38, 22, 'saco-milho'],
            [28, 22, 'tanque-agua', 'leste'], [32, 22, 'mesa'], [32, 23, 'banco', 'norte'],
            [28, 26, 'cesto-paes'], [30, 26, 'sementes-aves'], [33, 26, 'pratos-barro'], [36, 26, 'despensa', 'norte'], [38, 26, 'balde-agua'],
          ],
        },
        // 4: a sala dos instrumentos (a clepsidra, as lentes, os compassos)
        {
          nome: 'sala dos instrumentos',
          r: [1, 1, 8, 8],
          piso: TABUA_ESCURA,
          moveis: [
            [1, 1, 'clepsidra-quebrada'], [2, 1, 'estante-astro'], [5, 1, 'compassos'], [6, 1, 'lentes-prateleira'], [8, 1, 'telescopio-pequeno'],
            [1, 4, 'mesa-calculos', 'leste'], [4, 5, 'ampulheta-grande'], [1, 8, 'globo-celeste'], [3, 8, 'cesto-penas'], [5, 8, 'pedestal'], [8, 8, 'vaso-grande'],
          ],
        },
        // 5: o arquivo dos voos (os voos de cada inverno; atrás dos rolos, a tabuinha das três estrelas)
        {
          nome: 'arquivo dos voos',
          r: [1, 10, 8, 16],
          piso: TABUA_ESCURA,
          moveis: [
            [1, 10, 'estante-alta'], [4, 10, 'pilha-rolos'], [5, 10, 'pilha-mapas'], [7, 10, 'estante-cadernos'], [1, 13, 'caixote-livros'], [4, 13, 'mesa-registro'],
            [1, 16, 'rolos-pergaminho'], [7, 16, 'lampiao-escrivao'], [8, 16, 'cesto-penas'],
          ],
        },
        // 6: o galinheiro sagrado (se comem com vontade, o dia vai ser bom)
        {
          nome: 'galinheiro sagrado',
          r: [30, 1, 38, 8],
          piso: PALHA,
          moveis: [
            [31, 1, 'feno'], [33, 1, 'saco-milho'], [35, 1, 'gaiola-galinhas'], [36, 1, 'gaiola-galinhas'], [37, 1, 'gaiola-galinhas'], [38, 1, 'ninho-palha'],
            [38, 4, 'altar', 'oeste'], [34, 4, 'bebedouro-aves'], [30, 8, 'sementes-aves'], [32, 8, 'ninho-palha'], [36, 8, 'cesto-penas'], [38, 8, 'balde-agua'],
          ],
        },
        // 7: o aviário (os pombos e os pássaros que a Áurea cuida)
        {
          nome: 'aviário',
          r: [30, 10, 38, 16],
          piso: PALHA,
          moveis: [
            [30, 10, 'poleiro'], [31, 10, 'gaiola-grande'], [36, 10, 'gaiola-pombos'], [37, 10, 'ninhos-pombo'], [38, 10, 'poleiro'], [38, 13, 'bebedouro-aves'], [34, 13, 'gaiola-grande'],
            [30, 16, 'saco-milho'], [31, 16, 'sementes-aves'], [36, 16, 'cesto-penas'], [38, 16, 'ninho-palha'],
          ],
        },
      ],
      // a entrada não se abre na copa; os instrumentos não se abrem no arquivo; o augúrio só encosta num canto do estudo e da copa
      semPorta: [[0, 3], [4, 5], [1, 2], [1, 3]],
    },
    {
      // A CASA DA ÁUREA (em cima da sala dos voos)
      nome: 'a casa da Áurea',
      nivel: 1,
      w: 40,
      h: 28,
      parede: '#e8d8b8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor da casa
        {
          nome: 'corredor da Áurea',
          r: [26, 1, 28, 26],
          piso: TABUA,
          moveis: [[26, 1, 'vaso-grande'], [26, 26, 'vaso-grande'], [28, 26, 'lamparina-votiva'], [27, 14, 'passadeira', 'leste']],
        },
        // 1: a sala da Áurea (o larário com a pena branca e o ovo azul)
        {
          nome: 'sala da Áurea',
          r: [1, 1, 24, 8],
          piso: TABUA_CLARA,
          moveis: [
            [1, 1, 'estante'], [4, 1, 'janela-arco'], [5, 1, 'poleiro'], [7, 1, 'larario'], [9, 1, 'afresco'], [10, 1, 'leito-mesa'], [13, 1, 'janela-arco'], [14, 1, 'harpa'], [16, 1, 'prateleira-miniaturas'], [19, 1, 'cadeira-balanco'], [21, 1, 'gaiola-pombos'], [23, 1, 'vaso-grande'],
            [1, 4, 'diva', 'leste'], [9, 5, 'mesa'], [9, 4, 'banco'], [10, 6, 'banco', 'norte'], [17, 5, 'mesa-dados'], [17, 6, 'banco', 'norte'],
            [1, 8, 'braseiro'], [3, 8, 'cesto-penas'], [11, 8, 'vaso-girassol'], [14, 8, 'pilha-almofadas'], [20, 8, 'sofa', 'norte'], [24, 8, 'vaso-grande'],
            [8, 4, 'tapete-azul'],
          ],
        },
        // 2: o quarto da Áurea
        {
          nome: 'quarto da Áurea',
          r: [1, 10, 12, 19],
          piso: TABUA,
          moveis: [
            [1, 10, 'cama'], [2, 10, 'lamparina-pendurada'], [9, 10, 'comoda'], [12, 10, 'bau-remendado'], [12, 13, 'estante-alta', 'oeste'], [1, 14, 'cesto-roupa'], [1, 17, 'roca'],
            [5, 15, 'mesa'], [5, 16, 'banco', 'norte'],
            [1, 19, 'pilha-almofadas'], [3, 19, 'espelho-bronze'], [8, 19, 'caixa-lembrancas'], [9, 19, 'cesto-penas'], [11, 19, 'novelos'], [12, 19, 'vaso-grande'],
            [2, 12, 'tapete'],
          ],
        },
        // 3: o quarto da aprendiz (os desenhos de pássaros a carvão)
        {
          nome: 'quarto da aprendiz',
          r: [14, 10, 24, 19],
          piso: PALHA,
          moveis: [
            [14, 10, 'cama-palha'], [15, 10, 'lamparina-pendurada'], [17, 10, 'esbocos-chao'], [20, 10, 'comoda'], [24, 11, 'cesto-penas'], [24, 17, 'tinteiro-azul'],
            [14, 15, 'estante-cadernos', 'leste'], [18, 14, 'mesa-pintura'], [18, 15, 'banco', 'norte'],
            [14, 19, 'bau-viajante'], [16, 19, 'cesto-roupa'], [20, 19, 'gaiola-pombos'], [22, 19, 'vaso-girassol'], [24, 19, 'balde-agua'],
          ],
        },
        // 4: a latrina (pela porta do quarto da Áurea)
        {
          nome: 'latrina',
          r: [1, 21, 10, 26],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[1, 21, 'tanque-lavar'], [8, 21, 'pilha-toalhas'], [10, 21, 'espelho-bronze'], [10, 24, 'ganchos-toalha', 'oeste'], [5, 24, 'banco-banho'], [1, 26, 'latrina', 'norte'], [4, 26, 'balde-agua'], [8, 26, 'cesto-roupa'], [10, 26, 'jarros-perfume']],
        },
        // 5: a cozinha
        {
          nome: 'cozinha',
          r: [12, 21, 24, 26],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [12, 21, 'fogao'], [15, 21, 'panelas-penduradas'], [16, 21, 'forno-pao'], [20, 21, 'tanque-agua'], [24, 21, 'pilha-lenha'],
            [18, 24, 'mesa-massa'], [19, 25, 'banco', 'norte'], [12, 26, 'cesto-legumes'], [14, 26, 'caldeirao'], [16, 26, 'despensa', 'norte'], [22, 26, 'sacos-farinha'], [24, 26, 'potes-ervas'],
          ],
        },
        // 6: a escada do mirante
        {
          nome: 'escada do mirante',
          r: [30, 1, 38, 8],
          piso: PEDRA,
          moveis: [
            [30, 1, 'vaso-grande'], [31, 1, 'mapa-estrelas'], [32, 1, 'cesto-penas'], [36, 1, 'castical'], [38, 1, 'gaiola-pombos'], [38, 4, 'estante', 'oeste'],
            [34, 5, 'banco-marmore'], [30, 8, 'pilha-almofadas'], [33, 8, 'cesto-roupa'], [36, 8, 'lamparina-votiva'], [38, 8, 'vaso-oliveira'],
          ],
        },
        // 7: o quarto de hóspedes (para os áugures de fora, que vêm ler o céu de Roma)
        {
          nome: 'quarto de hóspedes',
          r: [30, 10, 38, 19],
          piso: TABUA_CLARA,
          moveis: [
            [30, 10, 'cama'], [31, 10, 'castical'], [35, 10, 'comoda'], [38, 10, 'vaso-grande'], [38, 14, 'bau-viajante'], [34, 15, 'mesa'], [34, 16, 'banco', 'norte'],
            [30, 19, 'cesto-roupa'], [33, 19, 'pilha-toalhas'], [36, 19, 'balde-agua'], [38, 18, 'cama'],
          ],
        },
        // 8: a sala de jantar
        {
          nome: 'sala de jantar',
          r: [30, 21, 38, 26],
          piso: XADREZ,
          moveis: [
            [31, 21, 'prateleira-vasos'], [35, 21, 'anforas-vinho'], [37, 21, 'janela-arco'], [38, 21, 'vaso-grande'],
            [34, 24, 'mesa-familia'], [33, 24, 'cadeira', 'leste'], [36, 24, 'cadeira', 'oeste'], [34, 23, 'cadeira'], [35, 25, 'cadeira', 'norte'],
            [30, 26, 'cesto-paes'], [38, 26, 'braseiro'],
          ],
        },
      ],
      semPorta: [[1, 3], [2, 3], [3, 5], [4, 5], [2, 5], [6, 7], [7, 8]],
    },
    {
      // O MIRANTE (no alto): o céu inteiro de Roma, sem telhado na frente
      nome: 'o mirante',
      nivel: 2,
      w: 40,
      h: 12,
      parede: '#e8dcc8',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // 0: o mirante do céu (as janelas grandes; os pássaros passam perto)
        {
          nome: 'mirante do céu',
          r: [24, 1, 38, 10],
          piso: MARMORE,
          moveis: [
            [24, 1, 'janela-arco'], [25, 1, 'luneta-helios'], [27, 1, 'janela-arco'], [29, 1, 'poleiro'], [31, 1, 'cesto-louro'], [32, 1, 'bebedouro-aves'], [36, 1, 'telescopio-pequeno'], [37, 1, 'vaso-grande'], [38, 1, 'cesto-penas'],
            [38, 4, 'banco-marmore', 'oeste'], [38, 8, 'vaso-oliveira'], [24, 9, 'banco-augure'],
            [30, 5, 'mesa-flores'], [30, 6, 'banco', 'norte'], [31, 4, 'banco'],
            [24, 10, 'cesto-flores'], [27, 10, 'banco-marmore', 'norte'], [34, 10, 'lamparina-votiva'], [36, 10, 'vaso-girassol'], [38, 10, 'gaiola-pombos'],
          ],
        },
        // 1: a sala das estrelas (de noite, a Áurea lê o céu sem pássaro nenhum)
        {
          nome: 'sala das estrelas',
          r: [1, 1, 22, 10],
          piso: MOSAICO_AZUL,
          moveis: [
            [1, 1, 'estante-astro'], [4, 1, 'mapa-estrelas'], [5, 1, 'janela-arco'], [7, 1, 'telescopio-pequeno'], [9, 1, 'globo-celeste'], [11, 1, 'janela-arco'], [13, 1, 'planetario'], [15, 1, 'lampada-azul'], [16, 1, 'estante-cadernos'], [19, 1, 'compassos'], [21, 1, 'luneta-helios'], [22, 1, 'castical'],
            [1, 4, 'diva', 'leste'], [1, 8, 'cesto-estrelas'], [7, 5, 'mesa-astronomo'], [7, 6, 'banco', 'norte'], [8, 4, 'banco'], [14, 5, 'mesa-desenho-ceu'], [14, 6, 'banco', 'norte'], [18, 6, 'ampulheta-grande'], [22, 8, 'estatua-ninfa'],
            [1, 10, 'pilha-almofadas'], [3, 10, 'caixote-livros'], [8, 10, 'lampada-azul'], [12, 10, 'cesto-penas'], [16, 10, 'sofa', 'norte'], [20, 10, 'vaso-grande'], [22, 10, 'lamparina-votiva'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 1, x: 1, y: 11 }, { andar: 1, x: 30, y: 11 }],
  sentar: [{ andar: 2, x: 30, y: 6 }, { andar: 0, x: 18, y: 8 }],
  mover: { 'dentro-augures': { andar: 0, x: 18, y: 7 } },
  olhar: [
    ...falasAntigas(PLANTAS_SUL, 'augures', [
      [0, 11, 1], [0, 20, 1], [0, 37, 1], [0, 29, 18], [2, 30, 5], [1, 17, 10], [1, 7, 1], [0, 4, 10],
      [0, 1, 10], [1, 9, 10], [1, 12, 10],
    ]),
    // ---- falas novas (RASCUNHO)
    { andar: 2, x: 7, y: 5, texto: 'A mesa das noites. Num papel, três pontinhos juntos e uma pergunta: ESTRELA VOA?' },
    { andar: 0, x: 15, y: 23, texto: 'O livro dos pedidos. Todo mundo quer saber a mesma coisa: SE VAI CHOVER. Uma criança perguntou: SE O PASSARINHO É FELIZ.' },
    { andar: 0, x: 34, y: 13, texto: 'O aviário. Um pombo de asa machucada mora aqui desde o inverno. A aprendiz deu um nome para ele: CORAGEM.' },
    { andar: 1, x: 34, y: 15, texto: 'O quarto de hóspedes. Às vezes vem um áugure de longe ler o céu de Roma. A Áurea diz que o céu daqui é mais difícil.' },
  ],
};

export const PLANTAS_GRANDES_FORUM: Record<string, Planta> = {
  concordia: CONCORDIA,
  basilica: BASILICA,
  vesta: VESTA,
  augures: AUGURES,
  lamparinas: LAMPARINAS,
  livreiro: LIVREIRO,
  perfumista: PERFUMISTA,
  vinhos: VINHOS,
  bronze: BRONZE,
  escriba: ESCRIBA,
  tinturaria: TINTURARIA,
};
