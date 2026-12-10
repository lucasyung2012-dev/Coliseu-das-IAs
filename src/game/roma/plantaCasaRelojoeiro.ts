import type { Planta } from './plantas';
import { ESTANTE_DA_BIBLIOTECA, ESTANTE_DA_SALA, ESTANTE_DAS_ESTRELAS, ESTANTE_DAS_LICOES, ESTANTE_DO_AVO, ESTANTE_DO_QUARTO_DOS_NETOS, ESTANTE_DOS_SALVOS, ESTANTE_ESCONDIDA } from './livrosDaLivia';

/**
 * A CASA DO RELOJOEIRO (10/12/2026, a correção aprovada pelo Lucas). Esta casa grande era a "casa da Lívia", mas
 * a HISTORIA.md diz que a Lívia é órfã e foi criada DENTRO da Grande Biblioteca. Então a Lívia voltou a morar lá
 * (no cantinho dela: cantinhoDaLivia.ts) e esta casa virou a de outra família: a DONA CALPÚRNIA, viúva, e os dois
 * netos, a CLÉLIA e o PÉRSIO. O marido dela, o TEÓFILO (já morreu), era o relojoeiro do bairro: foi ele quem
 * escondeu a engrenagem número 1 da Dédala num dos barris do porão. Desde que a Lei fechou a escola do Mestre Lino,
 * a Dona Calpúrnia ensina as crianças do bairro na sala das lições ("a professora"). Os nomes e as falas novas são
 * RASCUNHO para o Lucas reescrever.
 *
 * A CASA GRANDE (09/12/2026, o protótipo aprovado pelo Lucas: "todas as casas estão muito
 * pequenininhas... A ideia é casa ser tipo uma planta de um andar bem gigante, bem detalhada, vários
 * quartos, uma sala... podia ter um porão, um sótão"). Uma casa de um andar só, bem grande, mais o porão
 * (pela despensa) e o sótão (pela escada no fim do corredor).
 *
 * 09/12/2026, de novo (o Lucas: "os corredores e as passagens são estreitos demais"): tudo mais largo. O
 * corredor tem 3 de largura, as portas do átrio e do corredor têm 3, as outras 2, e nenhum cômodo tem menos
 * de 6 de chão de um lado ao outro (a câmera de trás do gladiador precisa de espaço). E o jardim saiu (o
 * Lucas: jardim só nas casas que têm espaço de verdade na cidade): no lugar dele, a sala das lições e a sala
 * de brinquedos.
 *
 * - no FUNDO (longe da porta da rua): a despensa (com o alçapão do porão), a cozinha, o lavatório, a sala das
 *   lições (onde a Dona Calpúrnia ensina as crianças do bairro) e a sala de brinquedos;
 * - embaixo deles, o corredor comprido (e a escada do sótão no fim);
 * - no meio: a sala de jantar, o átrio (que vai da porta da rua até o corredor), o quarto da avó e o dos netos;
 * - na frente: a sala da família, a sala de costura da avó e a biblioteca (pelo quarto dos netos);
 * - o porão: a adega do avô, o depósito das coisas velhas e, atrás dos barris, o esconderijo dos livros (dos
 *   Copistas: a Lívia vem copiar aqui de vez em quando);
 * - o sótão: os baús da família e o canto da janela, onde os netos olham as estrelas pela luneta do avô.
 *
 * Tudo da casa antiga continua (as falas, o que tem dentro das gavetas, a cama, o assento e a estante da
 * história). As falas novas e o que tem dentro dos móveis novos são RASCUNHO para o Lucas reescrever.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#9a8a70', cor2: '#6a5a44' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#e4e0d4', cor2: '#3a5a8a' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e8dcc4', cor2: '#6a4a3a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };

export const CASA_RELOJOEIRO: Planta = {
  porta: 20,
  parede: '#ead8b4',
  paredeEstilo: 'afresco',
  escadas: [
    // o alçapão da despensa desce para a adega
    { x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a escada no fim do corredor sobe para o sótão (pula o porão, que fica na lista entre os dois)
    { x: 45, y: 10, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'casa',
      w: 48,
      h: 34,
      // as portas do átrio e do corredor com 3 de largura, as outras com 2
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o átrio comprido, da porta da rua até o corredor: as duas fileiras de colunas com o caminho largo
        // no meio, o busto do avô, o altarzinho da família e os bancos de esperar
        {
          nome: 'átrio',
          r: [16, 14, 24, 32],
          piso: MOSAICO,
          moveis: [
            [16, 14, 'busto-poeta'], [22, 14, 'afresco'], [23, 14, 'vaso-girassol'], [24, 14, 'vaso-grande'],
            [16, 15, 'banco-marmore', 'leste'], [16, 21, 'lamparina-pendurada', 'leste'], [16, 22, 'vaso-grande'], [16, 23, 'afresco', 'leste'], [16, 24, 'banco-espera', 'leste'], [16, 31, 'vaso-oliveira'], [16, 32, 'cesto-flores'],
            [24, 16, 'lamparina-pendurada', 'oeste'], [24, 19, 'castical', 'oeste'], [24, 20, 'larario', 'oeste'], [24, 22, 'vaso-girassol', 'oeste'], [24, 32, 'vaso-oliveira'],
            [18, 17, 'coluna-interna'], [22, 17, 'coluna-interna'], [18, 21, 'coluna-interna'], [22, 21, 'coluna-interna'],
            [18, 25, 'coluna-interna'], [22, 25, 'coluna-interna'], [18, 29, 'coluna-interna'], [22, 29, 'coluna-interna'],
            [22, 32, 'mesa-flores', 'norte'],
            [20, 27, 'passadeira', 'leste'],
          ],
        },
        // 1: o corredor comprido e largo que liga tudo: a cozinha, o lavatório, a sala das lições e a de
        // brinquedos de um lado; a sala de jantar, o átrio e os quartos do outro (e a escada do sótão no fim)
        {
          nome: 'corredor',
          r: [1, 10, 46, 12],
          piso: TABUA,
          moveis: [
            [1, 10, 'vaso-grande'], [6, 10, 'afresco'], [16, 10, 'lamparina-pendurada'], [24, 10, 'vaso-girassol'], [35, 10, 'lamparina-pendurada'],
            [1, 12, 'banco-espera', 'norte'], [24, 12, 'vaso-girassol'], [46, 12, 'vaso-grande'],
            [20, 11, 'passadeira'],
          ],
        },
        // 2: a cozinha: o balcão inteiro na parede do fundo (fogão, forno, bancada, tanque), a mesa de sovar no
        // meio e as panelas e ervas penduradas
        {
          nome: 'cozinha',
          r: [8, 1, 16, 8],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [8, 1, 'fogao'], [10, 1, 'forno-pao'], [12, 1, 'balcao-potes'], [14, 1, 'tanque-agua'], [16, 1, 'pilha-lenha'],
            [8, 7, 'prateleira-vasos', 'leste'], [16, 3, 'ervas-penduradas'], [16, 4, 'panelas-penduradas'], [16, 5, 'potes-ervas'],
            [11, 4, 'mesa-massa'], [11, 5, 'banco', 'norte'], [12, 5, 'banco', 'norte'],
            [9, 8, 'cesto-paes'], [14, 8, 'caldeirao'], [15, 8, 'cesto-legumes'], [16, 8, 'sacos-farinha'],
          ],
        },
        // 3: a despensa (só pela cozinha), com o alçapão do porão no canto
        {
          nome: 'despensa',
          r: [1, 1, 6, 8],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[3, 1, 'despensa'], [1, 4, 'prateleira-vasos', 'leste'], [3, 5, 'barril'], [6, 7, 'raizes-penduradas'], [1, 8, 'barril'], [2, 8, 'sacos-grao'], [3, 8, 'anforas-trigo'], [4, 8, 'cesto-legumes']],
        },
        // 4: o lavatório (a latrina com água corrente, a pia, o espelho e as toalhas)
        {
          nome: 'lavatório',
          r: [18, 1, 23, 8],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[18, 1, 'latrina'], [20, 1, 'espelho-bronze'], [22, 1, 'tanque-lavar'], [23, 3, 'bacia-barbeiro'], [23, 4, 'pilha-toalhas'], [18, 4, 'ganchos-toalha'], [18, 7, 'balde-agua'], [23, 7, 'jarros-perfume'], [20, 5, 'banco-banho'], [19, 2, 'tapete-azul']],
        },
        // 5: o quarto da avó (a cama de casal com as velas dos dois lados, um baú só no pé da cama, a cômoda
        // com o espelho e o canto da roca)
        {
          nome: 'quarto da avó',
          r: [26, 14, 35, 22],
          piso: TABUA_ESCURA,
          parede: '#e4c8b0',
          paredeEstilo: 'reboco',
          moveis: [
            [26, 14, 'comoda'], [28, 14, 'espelho-bronze'], [32, 14, 'castical'], [33, 14, 'cama-grande'], [35, 14, 'castical'],
            [33, 16, 'bau-viajante', 'sul'], [35, 18, 'afresco'], [26, 19, 'vaso-grande'], [26, 22, 'cesto-roupa'], [28, 22, 'estante'], [35, 22, 'roca'],
            [29, 17, 'tapete'],
          ],
        },
        // 6: o quarto dos netos, arrumado (09/12, o Lucas: "muito bagunçado, 2 baús no mesmo quarto, monte de
        // brinquedo jogado"): a cama com o baú do lado, a estante e a cômoda na parede, a mesa de estudar na
        // janela, os brinquedos todos no canto (o cesto e a prateleira) e só a boneca esquecida do lado da cama
        {
          nome: 'quarto dos netos',
          r: [37, 14, 46, 22],
          piso: TABUA,
          parede: '#d8e0c8',
          paredeEstilo: 'reboco',
          moveis: [
            [37, 14, 'bau-viajante', 'sul'], [38, 14, 'cama'], [39, 14, 'afresco'], [43, 14, 'comoda'], [45, 14, 'janela-arco'], [46, 14, 'vaso-girassol'],
            [39, 15, 'boneca-pano'], [37, 17, 'estante', 'leste'],
            [46, 17, 'escrivaninha', 'oeste'], [45, 17, 'cadeira', 'leste'],
            [37, 22, 'cesto-brinquedos'], [38, 22, 'prateleira-brinquedos'], [44, 22, 'estante-tabuinhas'], [46, 22, 'caixote-livros'],
            [40, 17, 'tapete-azul'],
          ],
        },
        // 7: a sala de jantar (a mesa comprida com os quatro lugares, os divãs, a cômoda das toalhas)
        {
          nome: 'sala de jantar',
          r: [1, 14, 14, 22],
          piso: XADREZ,
          parede: '#e8d0a8',
          paredeEstilo: 'afresco',
          moveis: [
            [1, 14, 'vaso-grande'], [2, 14, 'comoda'], [10, 14, 'afresco'], [11, 14, 'prateleira-vasos'], [14, 15, 'afresco', 'oeste'],
            [1, 17, 'leito-mesa', 'leste'], [6, 18, 'mesa-comprida'], [6, 17, 'cadeira'], [8, 17, 'cadeira'], [6, 19, 'cadeira', 'norte'], [8, 19, 'cadeira', 'norte'], [10, 18, 'leito-mesa', 'oeste'],
            [1, 22, 'cesto-paes'], [4, 22, 'braseiro'], [12, 22, 'anforas-vinho'], [14, 22, 'vaso-grande'], [5, 17, 'tapete-grande'],
          ],
        },
        // 8: a sala da família (o sofá, o divã, a mesinha, as estantes, o jogo do moinho e o gato no braseiro)
        {
          nome: 'sala da família',
          r: [1, 24, 14, 32],
          piso: MOSAICO_VERDE,
          moveis: [
            [1, 24, 'vaso-oliveira'], [2, 24, 'estante'], [4, 24, 'estante'], [10, 24, 'afresco'], [11, 24, 'lamparina-pendurada'], [12, 24, 'prateleira-miniaturas'], [14, 24, 'vaso-grande'],
            [1, 26, 'sofa', 'leste'], [3, 27, 'mesa'], [6, 26, 'diva', 'oeste'],
            [10, 28, 'mesa-dados'], [10, 27, 'banco'], [11, 27, 'banco'], [10, 29, 'banco', 'norte'], [11, 29, 'banco', 'norte'],
            [1, 32, 'pilha-almofadas'], [6, 32, 'braseiro'], [7, 32, 'gato-taberna'], [14, 31, 'harpa'],
            [2, 26, 'tapete-grande'],
          ],
        },
        // 9: a sala das lições (09/12, no lugar do jardim): a mesa da Dona Calpúrnia na frente, os banquinhos das
        // crianças do bairro em duas turmas, as tabuinhas e os rolos
        {
          nome: 'sala das lições',
          r: [25, 1, 35, 8],
          piso: TABUA_CLARA,
          parede: '#e8dcb8',
          paredeEstilo: 'reboco',
          moveis: [
            [25, 1, 'estante-tabuinhas'], [28, 1, 'lamparina-pendurada'], [31, 1, 'afresco'], [35, 1, 'caixote-livros'],
            [30, 2, 'cadeira'], [30, 3, 'escrivaninha'],
            [26, 5, 'banco', 'norte'], [27, 5, 'banco', 'norte'], [26, 6, 'banco', 'norte'], [27, 6, 'banco', 'norte'],
            [33, 5, 'banco', 'norte'], [34, 5, 'banco', 'norte'], [33, 6, 'banco', 'norte'], [34, 6, 'banco', 'norte'],
            [25, 8, 'pilha-rolos'], [35, 8, 'vaso-grande'],
          ],
        },
        // 10: a biblioteca (pela porta do quarto dos netos: as estantes do avô, a escrivaninha das lições, o
        // globo do céu)
        {
          nome: 'biblioteca',
          r: [37, 24, 46, 32],
          piso: TABUA_CLARA,
          parede: '#7a5a3a',
          paredeEstilo: 'madeira',
          moveis: [
            [37, 24, 'estante'], [39, 24, 'estante-alta'], [43, 24, 'estante'], [45, 24, 'escada-biblioteca'], [46, 24, 'vaso-papiro'],
            [46, 26, 'estante-copias', 'oeste'], [46, 29, 'lamparina-pendurada', 'oeste'], [37, 28, 'pilha-rolos'], [37, 29, 'caixote-livros'],
            [40, 28, 'escrivaninha'], [40, 29, 'cadeira', 'norte'], [43, 30, 'globo-celeste'], [38, 32, 'castical'],
            [39, 26, 'tapete'],
          ],
        },
        // 11: a sala de costura da avó (o tear, a mesa de cortar, o canto da roca, as tinas de tingir)
        {
          nome: 'sala de costura',
          r: [26, 24, 35, 32],
          piso: MOSAICO_AZUL,
          parede: '#e0d0e0',
          paredeEstilo: 'reboco',
          moveis: [
            [27, 24, 'tear'], [29, 24, 'tecidos-coloridos'], [30, 24, 'rolos-fio'], [31, 24, 'comoda'], [35, 24, 'vaso-grande'],
            [29, 28, 'mesa-costura'], [29, 29, 'banco', 'norte'], [30, 29, 'banco', 'norte'],
            [35, 26, 'tina-azul'], [35, 27, 'tina-vermelha'], [35, 28, 'tina-amarela'],
            [26, 30, 'roca'], [26, 31, 'novelos'], [26, 32, 'cesto-roupa'], [29, 32, 'prensa-roupa'], [31, 32, 'agulhas-almofada'], [32, 32, 'figurinos'],
            [28, 26, 'tapete'],
          ],
        },
        // 12: a sala de brinquedos (09/12, no lugar do jardim): o cavalinho, a prateleira e o cesto dos
        // brinquedos, a mesinha de jogar com os banquinhos e as almofadas
        {
          nome: 'sala de brinquedos',
          r: [37, 1, 46, 8],
          piso: TABUA,
          parede: '#e8d8c0',
          paredeEstilo: 'reboco',
          moveis: [
            [37, 1, 'cavalinho-pau'], [38, 1, 'prateleira-brinquedos'], [40, 1, 'cesto-brinquedos'], [42, 1, 'janela-arco'], [44, 1, 'estante'], [46, 1, 'pilha-almofadas'],
            [41, 4, 'mesa'], [41, 3, 'banco'], [41, 5, 'banco', 'norte'], [42, 5, 'banco', 'norte'],
            [46, 5, 'caixote-livros'], [37, 8, 'cesto-roupa'], [46, 8, 'vaso-grande'],
            [40, 3, 'tapete'],
          ],
        },
      ],
      // a despensa só pela cozinha; o lavatório não se abre na cozinha nem na sala das lições; os quartos não se
      // abrem um no outro nem no átrio; a biblioteca só pelo quarto dos netos; a costura só pelo átrio
      semPorta: [[1, 3], [2, 4], [4, 9], [0, 5], [5, 6], [5, 11], [10, 11]],
    },
    {
      // o PORÃO (embaixo da casa, pela escada da despensa)
      nome: 'porão',
      nivel: -1,
      w: 26,
      h: 16,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        {
          nome: 'adega',
          r: [1, 1, 10, 14],
          piso: PEDRA,
          moveis: [
            [3, 1, 'barris-vinho'], [5, 1, 'barris-vinho'], [7, 1, 'quadro-vinhos'], [8, 1, 'barris-vinho'], [10, 1, 'anforas-pontudas'],
            [1, 4, 'barris-vinho', 'leste'], [1, 7, 'barris-vinho', 'leste'], [1, 10, 'barris-vinho', 'leste'], [5, 6, 'prensa-uva'], [10, 8, 'lamparina-pendurada', 'oeste'],
            [4, 14, 'cesto-uvas'], [10, 14, 'barril'], [7, 14, 'mesa-tacas', 'norte'],
          ],
        },
        {
          // as coisas velhas juntas: as caixas empilhadas num canto, as tábuas e as rodas no outro
          nome: 'depósito das coisas velhas',
          r: [12, 1, 24, 7],
          piso: TERRA,
          moveis: [
            [12, 1, 'caixas-velhas'], [13, 1, 'caixas-velhas'], [14, 1, 'tabuas-empilhadas'], [17, 1, 'louca-velha'], [19, 1, 'rodas-empilhadas'], [20, 1, 'bau-remendado'], [24, 1, 'balde-goteira'],
            [18, 4, 'escora-viga'], [24, 4, 'cesto-esquecidos'], [17, 7, 'caixa-lembrancas'], [12, 7, 'caixas-velhas'], [21, 6, 'cama-abandonada', 'norte'], [23, 7, 'tabuas-empilhadas', 'norte'],
          ],
        },
        {
          nome: 'esconderijo dos livros',
          r: [12, 9, 24, 14],
          piso: TABUA_VELHA,
          parede: '#6a5a44',
          paredeEstilo: 'madeira',
          moveis: [
            [12, 9, 'castical'], [13, 9, 'estante-salvos'], [17, 9, 'lamparina-copista'], [19, 9, 'estante-salvos'], [24, 9, 'castical'],
            [17, 11, 'mesa-leitura'], [17, 12, 'banco', 'norte'], [12, 14, 'pilha-rolos'], [24, 14, 'caixote-livros'], [21, 14, 'livros-queimados'],
          ],
        },
      ],
      // o esconderijo só pela adega (atrás dos barris)
      semPorta: [[1, 2]],
    },
    {
      // o SÓTÃO (em cima de tudo, pela escada do fim do corredor)
      nome: 'sótão',
      nivel: 1,
      w: 48,
      h: 13,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        {
          // um baú só (o dos brinquedos), com o cesto e o cavalinho do lado; as caixas empilhadas no canto;
          // a cadeira de balanço e a roca da avó do outro lado
          nome: 'sótão dos baús',
          r: [26, 1, 38, 11],
          piso: TABUA_VELHA,
          moveis: [
            [26, 1, 'caixas-velhas'], [27, 1, 'caixas-velhas'], [28, 1, 'caixas-velhas'], [30, 1, 'cesto-brinquedos'], [31, 1, 'bau-remendado'], [32, 1, 'cavalinho-pau'], [33, 1, 'berco-vazio'], [34, 1, 'espelho-coberto'], [36, 1, 'malas-viajantes'], [37, 1, 'caixas-velhas'], [38, 1, 'caixas-velhas'],
            [26, 5, 'cadeira-balanco', 'leste'], [26, 7, 'roca'], [26, 11, 'pilha-almofadas'], [38, 4, 'rodas-empilhadas'], [31, 8, 'cama-abandonada', 'norte'],
            [33, 6, 'louca-velha'], [34, 11, 'tabuas-empilhadas'], [38, 11, 'balde-goteira'], [38, 9, 'manequim-armadura'],
          ],
        },
        {
          nome: 'canto da janela',
          r: [40, 1, 46, 11],
          piso: TABUA,
          moveis: [
            [40, 1, 'cesto-estrelas'], [41, 1, 'caixote-livros'], [42, 1, 'pilha-almofadas'], [43, 1, 'janela-arco'], [44, 1, 'telescopio-pequeno'],
            [40, 4, 'mapa-estrelas'], [43, 5, 'caixa-lembrancas'], [46, 6, 'balde-goteira'], [40, 9, 'caixas-velhas'], [40, 10, 'caixas-velhas'], [40, 11, 'caixas-velhas'],
            [42, 3, 'esteira'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 0, x: 38, y: 15 }],
  sentar: [{ andar: 0, x: 1, y: 28 }],
  // (a estante da história, a do carimbo RECOLHIDO, foi com a Lívia para o cantinho dela na Biblioteca)
  // os livros escritos à mão das estantes da casa (10/12/2026; as do quarto, da sala e do esconderijo estão
  // no `abrir` delas, lá embaixo)
  estantes: [
    { andar: 0, x: 37, y: 24, titulo: 'A estante da biblioteca', livros: ESTANTE_DA_BIBLIOTECA },
    { andar: 0, x: 39, y: 24, titulo: 'A estante alta do avô', livros: ESTANTE_DO_AVO },
    { andar: 0, x: 43, y: 24, titulo: 'A estante das estrelas', livros: ESTANTE_DAS_ESTRELAS },
    { andar: 0, x: 25, y: 1, titulo: 'A estante das lições', livros: ESTANTE_DAS_LICOES },
    { andar: 1, x: 19, y: 9, titulo: 'A estante dos livros salvos', livros: ESTANTE_DOS_SALVOS },
  ],
  olhar: [
    // ---- as falas da casa antiga (no lugar novo)
    { andar: 0, x: 24, y: 20, texto: 'O altarzinho da família. Uma vela acesa, um pão pequeno e três bonequinhos de barro. Um quarto bonequinho está deitado, embrulhado num pano.' },
    { andar: 0, x: 16, y: 14, texto: 'O busto de pedra do Teófilo, o relojoeiro, de nariz comprido e cara séria. Alguém pôs uma coroinha de flores na cabeça dele.' },
    { andar: 0, x: 7, y: 18, texto: 'A mesa da família, com quatro pratos. Só três estão usados. O quarto prato fica sempre limpo, esperando alguém.' },
    { andar: 0, x: 9, y: 1, texto: 'Uma panela de lentilhas no fogo, ainda morna. Do lado, um bilhete: COMA ANTES DE ESFRIAR. E LEIA O CAPÍTULO DOIS.' },
    { andar: 0, x: 39, y: 14, texto: 'Um desenho pendurado na parede: dois netos e uma avó na frente de um relógio de água. Embaixo, em letra de criança: A NOSSA CASA.' },
    { andar: 0, x: 40, y: 28, texto: 'A escrivaninha cheia de tabuinhas de cera: lições para crianças, com letras grandes. Numa delas, uma pergunta só: POR QUÊ?' },
    { andar: 0, x: 37, y: 15, texto: 'Embaixo da cama, encostada na parede, uma tabuinha escondida com três estrelas riscadas e um nome apagado.', escondida: true },
    {
      andar: 0, x: 37, y: 17, texto: '',
      abrir: { titulo: 'A estante dos netos', tipo: 'estante', partes: [
        { nome: 'em cima', livros: ESTANTE_DO_QUARTO_DOS_NETOS[0], itens: [{ nome: 'Ampulheta', icone: 'relogio', texto: 'Uma ampulheta que o avô fez. A Clélia vira ela para saber quanto tempo falta para o Pérsio devolver o pião.' }] },
        { nome: 'no meio', livros: ESTANTE_DO_QUARTO_DOS_NETOS[1], itens: [{ nome: 'Livro grosso', icone: 'livro', texto: 'Um livro sobre as estrelas. A página das TRÊS ESTRELAS está marcada com uma pena.' }] },
        { nome: 'embaixo', livros: ESTANTE_DO_QUARTO_DOS_NETOS[2], itens: [] },
      ] },
    },
    {
      andar: 0, x: 43, y: 14, texto: '',
      abrir: { titulo: 'A cômoda dos netos', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Fita vermelha', icone: 'etiqueta', texto: 'Uma fita vermelha de cabelo, da Clélia. Está com um nó que ninguém consegue desfazer.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com um dente quebrado.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'As túnicas dos dois, dobradas pela avó. As do Pérsio têm remendo no joelho.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Pedras de rio', icone: 'pedra', texto: 'Uma coleção de pedras lisas do Tibre. Cada uma tem um nome escrito a carvão.' }] },
      ] },
    },
    {
      andar: 0, x: 37, y: 14, texto: '',
      abrir: { titulo: 'O baú dos netos', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor de lã para as noites frias, grande o bastante para os dois.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Moeda velha', icone: 'moeda', texto: 'Uma moeda de um imperador que ninguém lembra mais. O Pérsio diz que é um tesouro.' }] },
      ] },
    },
    {
      andar: 0, x: 2, y: 24, texto: '',
      abrir: { titulo: 'A estante da sala', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Livro de receitas', icone: 'livro', texto: 'O livro de receitas da Dona Calpúrnia. A página do bolo de mel tem mais manchas que letras.' }, { nome: 'Fábulas', icone: 'pagina', texto: 'Um rolo de fábulas para ler em voz alta depois do jantar. A da tartaruga tem um desenho de lebre cansada na margem.' }] },
        { nome: 'no meio', livros: ESTANTE_DA_SALA[1], itens: [{ nome: 'Histórias de família', icone: 'livro', texto: 'Um livro onde cada um da casa escreve uma coisa por ano. A letra do avô para no meio de uma frase.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Tabuinhas', icone: 'quadro', texto: 'As tabuinhas de quando os netos aprenderam a escrever. A primeira palavra do Pérsio é ROMA, com o R ao contrário.' }] },
      ] },
    },
    {
      andar: 0, x: 2, y: 14, texto: '',
      abrir: { titulo: 'A cômoda da sala de jantar', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lamparina', icone: 'lanterna', texto: 'A lamparina boa, de bronze, que só acende quando tem visita.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Jogo de pedras', icone: 'pedra', texto: 'Um tabuleiro e as pedrinhas do jogo do moinho. A família joga depois do jantar.' }, { nome: 'Sino', icone: 'sino', texto: 'Um sininho para chamar todo mundo para a mesa.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Toalha de festa', icone: 'capa', texto: 'A toalha de mesa bordada. Só sai daqui em dia de festa.' }] },
      ] },
    },
    {
      andar: 0, x: 26, y: 14, texto: '',
      abrir: { titulo: 'A cômoda da avó', tipo: 'gaveteiro', cor: '#6a4024', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Anel', icone: 'coroa', texto: 'O anel de casamento da Dona Calpúrnia, guardado num paninho. Ela só tira para sovar o pão.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Contas', icone: 'moeda', texto: 'As contas da casa, anotadas com cuidado. Na última linha: TINTA E PERGAMINHO PARA A LÍVIA, e um número grande.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'Um desenho de criança: quatro pessoas de mão dada na frente de uma casa.' }] },
      ] },
    },
    {
      andar: 0, x: 3, y: 1, texto: '',
      abrir: { titulo: 'A despensa', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo de cabra embrulhado em folha de figo. Fica no alto, longe dos ratos.' }, { nome: 'Mel', icone: 'gota', texto: 'Um pote de mel com uma colher dentro. Alguém anda roubando de colherada.' }] },
        { nome: 'prateleira do meio', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas em salmoura. O cheiro sobe quando abre.' }, { nome: 'Tomates', icone: 'tomate', texto: 'Tomates maduros do Bairro das Máquinas. A avó diz que não confia, mas compra toda semana.' }] },
        { nome: 'no chão', itens: [{ nome: 'Pote fresco', icone: 'gota', texto: 'Um pote de barro dentro de um balde de água fria: é assim que se guarda o leite sem estragar.' }] },
      ] },
    },
    // ---- as falas novas da casa grande (RASCUNHO)
    { andar: 0, x: 18, y: 1, texto: 'A latrina da casa, de pedra, com água correndo embaixo. Quase ninguém no bairro tem uma dentro de casa. Foi o Teófilo que fez o cano. A Dona Calpúrnia fala dela para as visitas mais do que fala do tempo.' },
    // (as marcas de altura da Lívia foram com ela para a Biblioteca: estão riscadas na coluna do cantinho dela)
    { andar: 0, x: 43, y: 12, texto: 'No batente da porta do quarto dos netos, um relógio de sol pequenininho, pregado torto. Não funciona aqui dentro. O avô pregou assim mesmo, para eles aprenderem as horas.' },
    { andar: 0, x: 10, y: 28, texto: 'O tabuleiro do jogo do moinho, com uma partida parada no meio. Faltam três pedrinhas pretas. Ninguém mexe: dizem que é a vez de alguém que não está.' },
    { andar: 0, x: 27, y: 24, texto: 'O tear da Dona Calpúrnia, com um pano azul pela metade. O desenho tem três estrelinhas brancas no canto.' },
    { andar: 0, x: 7, y: 32, texto: 'O gato da casa, enrolado no chão quente perto do braseiro. Ele abre um olho para você e decide que você não é importante.' },
    // ---- o porão
    { andar: 1, x: 5, y: 1, texto: 'Os barris do avô Teófilo. Cada um tem um ano escrito a giz. Em dois deles, em vez do ano, tem uma engrenagem desenhada.' },
    { andar: 1, x: 10, y: 10, texto: 'Atrás dos barris, uma passagem estreita que alguém tentou esconder com uma cortina velha. Dela sai uma luzinha de lamparina.' },
    { andar: 1, x: 18, y: 4, texto: 'A escora de madeira segura o teto do porão. Alguém pendurou nela uma plaquinha: NÃO TIRE. É SÉRIO. A letra é do avô.' },
    { andar: 1, x: 17, y: 11, texto: 'A mesa de ler do esconderijo. Uma lamparina, uma pena e um livro aberto na página em que o Censor mandou cortar. Alguém dos Copistas copiou a página de novo, à mão, inteirinha. A letra é redondinha: a da Lívia.' },
    { andar: 1, x: 21, y: 9, texto: 'Riscadas bem pequenas na parede, atrás da estante: três estrelas. Embaixo delas, uma lista de nomes. Alguns têm um risco por cima. O último não tem.', escondida: true },
    {
      andar: 1, x: 13, y: 9, texto: '',
      abrir: { titulo: 'A estante escondida', tipo: 'estante', cor: '#5a4030', partes: [
        { nome: 'em cima', livros: ESTANTE_ESCONDIDA[0], itens: [{ nome: 'Livro cortado', icone: 'livro', texto: 'Um livro com as páginas cortadas pela Lei. Do lado de cada corte, alguém anotou o que estava escrito antes.' }, { nome: 'Poemas proibidos', icone: 'pagina', texto: 'Um rolo de poemas que falam de gente livre. O papel está mole de tanto que já foi lido.' }] },
        { nome: 'no meio', itens: [{ nome: 'Mapa do céu', icone: 'mapa', texto: 'Um mapa das estrelas com três delas ligadas por um traço de tinta. Do lado: É AQUI QUE A GENTE SE ENCONTRA.' }, { nome: 'Lista de leitores', icone: 'quadro', texto: 'Uma tabuinha com nomes de crianças do bairro e, do lado de cada um, o livro que levou emprestado.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Cópias velhas', icone: 'livro', texto: 'Livros copiados à mão pelos Copistas. Estes já foram lidos por meio bairro e voltaram para cá, esperando o próximo leitor.' }] },
      ] },
    },
    // ---- o sótão
    { andar: 2, x: 43, y: 1, texto: 'A janelinha redonda do sótão. Daqui se veem os telhados do bairro, as chaminés e, à noite, três estrelas bem em cima do Coliseu. Os netos sobem aqui para olhar pela luneta do avô.' },
    { andar: 2, x: 33, y: 1, texto: 'Um berço pequeno, vazio, com um paninho dobrado dentro. Está limpo. Alguém sobe aqui para tirar a poeira dele.' },
    { andar: 2, x: 32, y: 1, texto: 'Um cavalinho de pau, de rodinhas. Na sela, um nome gravado com a ponta de um prego. O nome está riscado, mas dá para ver que começa com M.' },
    {
      andar: 2, x: 31, y: 1, texto: '',
      abrir: { titulo: 'O baú dos brinquedos', tipo: 'bau', cor: '#5a4030', partes: [
        { nome: 'em cima', itens: [{ nome: 'Pião', icone: 'peca', texto: 'Um pião de madeira com a corda enrolada. Ainda gira, meio torto.' }, { nome: 'Bonequinho de barro', icone: 'boneco', texto: 'Um bonequinho de barro igual aos do altarzinho lá embaixo. Este tem um sorriso pintado.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Espadinha de pau', icone: 'gladio', texto: 'Uma espadinha de madeira com o cabo enrolado em pano. Alguém aqui queria ser gladiador.' }, { nome: 'Desenho dobrado', icone: 'quadro', texto: 'O desenho de duas crianças olhando as estrelas pela janela do sótão. A maior está apontando. A menor está rindo.' }] },
      ] },
    },
    {
      andar: 2, x: 43, y: 5, texto: '',
      abrir: { titulo: 'A caixa de lembranças da janela', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Desenhos do céu', icone: 'estrela', texto: 'Folhas e folhas de desenhos do céu, feitos por uma criança. Em todos, as três estrelas aparecem maiores que as outras.' }, { nome: 'Vela pela metade', icone: 'vela', texto: 'Uma vela gasta pela metade. Era para ler escondido depois da hora de dormir.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Bilhete', icone: 'pagina', texto: 'Um bilhete em letra de criança: QUANDO EU VOLTAR A GENTE TERMINA O JOGO. Embaixo, outra letra, de gente grande: EU ESPERO.' }] },
      ] },
    },
    // ---- a sala das lições (RASCUNHO; fica no fim da lista para não mudar o número das outras)
    { andar: 0, x: 30, y: 3, texto: 'A mesa da Dona Calpúrnia na sala das lições. Em cima, uma pilha de tabuinhas para corrigir e uma vara de apontar. Na madeira, alguém pequeno escreveu: A PROFESSORA É BRAVA. Embaixo, com a letra dela: MAS É JUSTA.' },
  ],
};
