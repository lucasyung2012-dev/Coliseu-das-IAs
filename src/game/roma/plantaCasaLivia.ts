import type { Planta } from './plantas';

/**
 * A CASA DA LÍVIA, GRANDE (09/12/2026, o protótipo aprovado pelo Lucas: "todas as casas estão muito
 * pequenininhas... A ideia é casa ser tipo uma planta de um andar bem gigante, bem detalhada, vários
 * quartos, uma sala... podia ter um porão, um sótão"). Uma casa de um andar só, bem grande, mais o porão
 * (pela despensa) e o sótão (pela escada no fim do corredor):
 *
 * - no FUNDO (longe da porta da rua): a despensa (com o alçapão do porão), a cozinha, o lavatório e o JARDIM,
 *   o quintal ao ar livre, com o muro baixo (09/12, o Lucas: "por que tem um jardim no meio da casa? Não é pra
 *   estar tipo no fundo?");
 * - embaixo deles, o corredor comprido (e a escada do sótão);
 * - no meio: a sala de jantar, o átrio (que vai da porta da rua até o corredor), o quarto dos pais e o da Lívia;
 * - na frente: a sala da família, a sala de costura da mãe e a biblioteca (pelo quarto da Lívia);
 * - o porão: a adega do avô, o depósito das coisas velhas e, atrás dos barris, o esconderijo dos livros;
 * - o sótão: os baús da família e o canto da janela, onde a Lívia ia olhar as estrelas.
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
const GRAMA = { tipo: 'grama' as const, cor: '#6a9a4a', cor2: '#5a8a3e' };
const CAMINHO = { tipo: 'caminho' as const, cor: '#c8bca4', cor2: '#7a6a4a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };

export const CASA_LIVIA: Planta = {
  porta: 19,
  parede: '#ead8b4',
  paredeEstilo: 'afresco',
  escadas: [
    // o alçapão da despensa desce para a adega
    { x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a escada do corredor sobe para o sótão (pula o porão, que fica na lista entre os dois)
    { x: 37, y: 10, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'casa',
      w: 44,
      h: 32,
      comodos: [
        // 0: o átrio comprido, da porta da rua até o corredor: o altarzinho da família perto da porta, as
        // colunas, os bancos de esperar e, no fim, o busto do avô
        {
          nome: 'átrio',
          r: [16, 13, 23, 30],
          piso: MOSAICO,
          moveis: [
            [16, 13, 'vaso-grande'], [17, 13, 'busto-poeta'], [22, 13, 'afresco'], [23, 13, 'vaso-grande'], [23, 17, 'lamparina-pendurada', 'oeste'],
            [16, 18, 'banco-marmore', 'leste'], [16, 22, 'lamparina-pendurada', 'leste'], [16, 24, 'afresco', 'leste'],
            [18, 16, 'coluna-interna'], [21, 16, 'coluna-interna'], [19, 20, 'mesa-flores'], [18, 24, 'coluna-interna'], [21, 24, 'coluna-interna'],
            [23, 22, 'castical', 'oeste'], [23, 23, 'larario', 'oeste'], [23, 15, 'vaso-girassol', 'oeste'],
            [16, 28, 'banco-espera', 'leste'], [16, 30, 'vaso-oliveira'], [22, 30, 'cesto-flores'], [23, 30, 'vaso-oliveira'],
            [19, 25, 'passadeira', 'leste'],
          ],
        },
        // 1: o corredor comprido que liga tudo: a cozinha, o lavatório e o jardim do fundo de um lado; a sala
        // de jantar, o átrio e os quartos do outro (e a escada do sótão)
        {
          nome: 'corredor',
          r: [1, 10, 42, 11],
          piso: TABUA,
          moveis: [[1, 10, 'vaso-grande'], [5, 10, 'afresco'], [14, 10, 'lamparina-pendurada'], [24, 10, 'vaso-girassol'], [34, 10, 'lamparina-pendurada'], [42, 10, 'vaso-grande'], [20, 11, 'passadeira']],
        },
        // 2: a cozinha: o balcão inteiro na parede do fundo (fogão, forno, bancada, tanque), a mesa de sovar no
        // meio e as panelas e ervas penduradas
        {
          nome: 'cozinha',
          r: [6, 1, 13, 8],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [6, 1, 'fogao'], [8, 1, 'forno-pao'], [10, 1, 'balcao-potes'], [12, 1, 'tanque-agua'],
            [6, 2, 'pilha-lenha'], [6, 6, 'prateleira-vasos'], [13, 3, 'ervas-penduradas'], [13, 4, 'panelas-penduradas'], [13, 5, 'potes-ervas'],
            [9, 4, 'mesa-massa'], [9, 5, 'banco', 'norte'], [10, 5, 'banco', 'norte'],
            [6, 8, 'cesto-paes'], [8, 8, 'caldeirao'], [11, 8, 'cesto-legumes'], [12, 8, 'pilao'], [13, 8, 'sacos-farinha'],
          ],
        },
        // 3: a despensa (só pela cozinha), com o alçapão do porão no canto
        {
          nome: 'despensa',
          r: [1, 1, 4, 8],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[3, 1, 'despensa'], [1, 4, 'prateleira-vasos'], [3, 5, 'barril'], [4, 6, 'raizes-penduradas'], [1, 8, 'barril'], [2, 8, 'sacos-grao'], [3, 8, 'anforas-trigo'], [4, 8, 'cesto-legumes']],
        },
        // 4: o lavatório (a latrina com água corrente, a pia, o espelho e as toalhas)
        {
          nome: 'lavatório',
          r: [15, 1, 19, 8],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[15, 1, 'latrina'], [17, 1, 'espelho-bronze'], [18, 1, 'tanque-lavar'], [19, 3, 'bacia-barbeiro'], [19, 4, 'pilha-toalhas'], [15, 4, 'ganchos-toalha'], [15, 7, 'balde-agua'], [19, 7, 'jarros-perfume'], [16, 5, 'banco-banho'], [16, 2, 'tapete-azul']],
        },
        // 5: o quarto dos pais (a cama de casal com as velas dos dois lados, um baú só no pé da cama, a cômoda
        // da mãe com o espelho e o canto da roca)
        {
          nome: 'quarto dos pais',
          r: [25, 13, 32, 20],
          piso: TABUA_ESCURA,
          parede: '#e4c8b0',
          paredeEstilo: 'reboco',
          moveis: [
            [25, 13, 'comoda'], [27, 13, 'espelho-bronze'], [29, 13, 'castical'], [30, 13, 'cama-grande'], [32, 13, 'castical'],
            [30, 15, 'bau-viajante', 'sul'], [32, 17, 'afresco'], [25, 18, 'vaso-grande'], [25, 20, 'cesto-roupa'], [32, 20, 'roca'],
            [27, 16, 'tapete'],
          ],
        },
        // 6: o quarto da Lívia, arrumado (09/12, o Lucas: "muito bagunçado, 2 baús no mesmo quarto, monte de
        // brinquedo jogado"): a cama com o baú dela do lado, a estante e a cômoda na parede, a mesa de
        // estudar na janela, os brinquedos todos no canto (o cesto e a prateleira) e só a boneca esquecida
        // do lado da cama
        {
          nome: 'quarto da Lívia',
          r: [34, 13, 42, 20],
          piso: TABUA,
          parede: '#d8e0c8',
          paredeEstilo: 'reboco',
          moveis: [
            [34, 13, 'bau-livia', 'sul'], [35, 13, 'cama'], [36, 13, 'retrato-livia'], [39, 13, 'janela-arco'], [40, 13, 'comoda'], [42, 13, 'vaso-girassol'],
            [36, 14, 'boneca-pano'], [34, 16, 'estante'],
            [42, 16, 'escrivaninha'], [41, 16, 'cadeira', 'leste'], [42, 20, 'caixote-livros'],
            [34, 20, 'cesto-brinquedos'], [35, 20, 'prateleira-brinquedos'], [40, 20, 'estante-tabuinhas'],
            [37, 16, 'tapete-azul'],
          ],
        },
        // 7: a sala de jantar (a mesa comprida com os quatro lugares, o divã, a cômoda das toalhas)
        {
          nome: 'sala de jantar',
          r: [1, 13, 14, 20],
          piso: XADREZ,
          parede: '#e8d0a8',
          paredeEstilo: 'afresco',
          moveis: [
            [1, 13, 'vaso-grande'], [2, 13, 'comoda'], [5, 13, 'afresco'], [10, 13, 'prateleira-vasos'],
            [1, 16, 'leito-mesa'], [6, 16, 'mesa-comprida'], [6, 15, 'cadeira'], [8, 15, 'cadeira'], [6, 17, 'cadeira', 'norte'], [8, 17, 'cadeira', 'norte'],
            [1, 20, 'cesto-paes'], [4, 20, 'braseiro'], [12, 20, 'anforas-vinho'], [14, 20, 'vaso-grande'], [5, 15, 'tapete-grande'],
          ],
        },
        // 8: a sala da família (o sofá, o divã, a mesinha, as estantes, o jogo do moinho e o gato no braseiro)
        {
          nome: 'sala da família',
          r: [1, 22, 14, 30],
          piso: MOSAICO_VERDE,
          moveis: [
            [1, 22, 'vaso-oliveira'], [2, 22, 'estante'], [4, 22, 'estante'], [9, 22, 'afresco'], [10, 22, 'lamparina-pendurada'], [12, 22, 'prateleira-miniaturas'], [14, 22, 'vaso-grande'],
            [1, 24, 'sofa'], [3, 25, 'mesa'], [6, 24, 'diva', 'oeste'],
            [10, 26, 'mesa-dados'], [10, 25, 'banco'], [11, 25, 'banco'], [10, 27, 'banco', 'norte'], [11, 27, 'banco', 'norte'],
            [1, 30, 'pilha-almofadas'], [6, 30, 'braseiro'], [7, 30, 'gato-taberna'], [14, 29, 'harpa'],
            [2, 24, 'tapete-grande'],
          ],
        },
        // 9: O JARDIM DO FUNDO (09/12, o Lucas: "isso não é jardim, só pintou o chão de verde... Não é pra
        // estar tipo no fundo?"): o quintal sem teto, atrás da casa, com o muro baixo. A oliveira do avô no fim
        // do caminho de pedra, o banco, os canteiros de flores, a cerca viva, a horta e as ervas da mãe, o
        // poço, a bacia dos passarinhos, a figueira e o limoeiro nos cantos
        {
          nome: 'jardim',
          r: [21, 1, 42, 8],
          piso: GRAMA,
          aoArLivre: true,
          parede: '#c8b08a',
          paredeEstilo: 'pedra',
          trechos: [
            { r: [30, 2, 32, 2], piso: CAMINHO },
            { r: [31, 3, 31, 8], piso: CAMINHO },
            { r: [22, 5, 40, 5], piso: CAMINHO },
          ],
          moveis: [
            [21, 1, 'arvore-fruta'], [22, 1, 'cerca-viva'], [24, 1, 'cerca-viva'], [28, 1, 'canteiro-flores'], [31, 1, 'oliveira'], [33, 1, 'canteiro-flores'],
            [36, 1, 'cerca-viva'], [38, 1, 'cerca-viva'], [40, 1, 'arbusto'], [42, 1, 'arvore-fruta'],
            [22, 3, 'canteiro-ervas'], [26, 3, 'poco'], [32, 3, 'banco-marmore'], [36, 4, 'banho-passaros'], [38, 3, 'arbusto'], [42, 4, 'estatua-ninfa', 'oeste'],
            [21, 6, 'regador-mudas', 'leste'], [21, 7, 'ferramentas-jardim', 'leste'], [21, 8, 'vasos-mudas', 'leste'], [23, 6, 'horta'], [24, 8, 'carrinho-terra'],
            [28, 7, 'canteiro-flores'], [33, 7, 'canteiro-flores'], [36, 7, 'arbusto'], [40, 7, 'arbusto'],
          ],
        },
        // 10: a biblioteca (o estudo da Lívia, pela porta do quarto dela: as estantes do avô, a escrivaninha
        // das lições, o globo do céu)
        {
          nome: 'biblioteca',
          r: [34, 22, 42, 30],
          piso: TABUA_CLARA,
          parede: '#7a5a3a',
          paredeEstilo: 'madeira',
          moveis: [
            [34, 22, 'estante'], [36, 22, 'estante-alta'], [39, 22, 'estante'], [41, 22, 'escada-biblioteca'], [42, 22, 'vaso-papiro'],
            [42, 24, 'estante-copias'], [42, 27, 'lamparina-pendurada', 'oeste'], [34, 26, 'pilha-rolos'], [34, 27, 'caixote-livros'],
            [37, 26, 'escrivaninha'], [37, 27, 'cadeira', 'norte'], [40, 28, 'globo-celeste'], [35, 30, 'castical'],
            [36, 25, 'tapete'],
          ],
        },
        // 11: a sala de costura da mãe (o tear, a mesa de cortar, o canto da roca, as tinas de tingir)
        {
          nome: 'sala de costura',
          r: [25, 22, 32, 30],
          piso: MOSAICO_AZUL,
          parede: '#e0d0e0',
          paredeEstilo: 'reboco',
          moveis: [
            [26, 22, 'tear'], [28, 22, 'tecidos-coloridos'], [29, 22, 'rolos-fio'], [30, 22, 'comoda'], [32, 22, 'vaso-grande'],
            [28, 25, 'mesa-costura'], [28, 26, 'banco', 'norte'], [29, 26, 'banco', 'norte'],
            [32, 24, 'tina-azul'], [32, 25, 'tina-vermelha'], [32, 26, 'tina-amarela'],
            [25, 28, 'roca'], [25, 29, 'novelos'], [25, 30, 'cesto-roupa'], [28, 30, 'prensa-roupa'], [30, 30, 'agulhas-almofada'], [31, 30, 'figurinos'],
            [27, 24, 'tapete'],
          ],
        },
      ],
      // a despensa só pela cozinha; o lavatório não se abre na cozinha nem no jardim; os quartos não se abrem
      // um no outro nem no átrio; a biblioteca só pelo quarto da Lívia; a costura só pelo átrio
      semPorta: [[1, 3], [2, 4], [4, 9], [0, 5], [5, 6], [5, 11], [10, 11]],
    },
    {
      // o PORÃO (embaixo da casa, pela escada da despensa)
      nome: 'porão',
      nivel: -1,
      w: 24,
      h: 14,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      comodos: [
        {
          nome: 'adega',
          r: [1, 1, 10, 12],
          piso: PEDRA,
          moveis: [
            [3, 1, 'barris-vinho'], [5, 1, 'barris-vinho'], [7, 1, 'quadro-vinhos'], [8, 1, 'barris-vinho'], [10, 1, 'anforas-pontudas'],
            [1, 4, 'barris-vinho'], [1, 7, 'barris-vinho'], [1, 10, 'barris-vinho'], [5, 6, 'prensa-uva'], [10, 6, 'lamparina-pendurada'],
            [4, 12, 'cesto-uvas'], [10, 12, 'barril'], [7, 12, 'mesa-tacas', 'norte'],
          ],
        },
        {
          // as coisas velhas juntas: as caixas empilhadas num canto, as tábuas e as rodas no outro
          nome: 'depósito das coisas velhas',
          r: [12, 1, 22, 6],
          piso: TERRA,
          moveis: [
            [12, 1, 'caixas-velhas'], [13, 1, 'caixas-velhas'], [14, 1, 'tabuas-empilhadas'], [16, 1, 'louca-velha'], [18, 1, 'rodas-empilhadas'], [19, 1, 'bau-remendado'], [22, 1, 'balde-goteira'],
            [17, 4, 'escora-viga'], [22, 4, 'cesto-esquecidos'], [16, 6, 'caixa-lembrancas'], [12, 6, 'caixas-velhas'], [20, 5, 'cama-abandonada', 'norte'],
          ],
        },
        {
          nome: 'esconderijo dos livros',
          r: [12, 8, 22, 12],
          piso: TABUA_VELHA,
          parede: '#6a5a44',
          paredeEstilo: 'madeira',
          moveis: [
            [13, 8, 'estante-salvos'], [16, 8, 'lamparina-copista'], [18, 8, 'estante-salvos'], [22, 8, 'castical'],
            [16, 10, 'mesa-leitura'], [16, 11, 'banco', 'norte'], [12, 12, 'pilha-rolos'], [22, 12, 'caixote-livros'], [20, 12, 'livros-queimados'],
          ],
        },
      ],
      // o esconderijo só pela adega (atrás dos barris)
      semPorta: [[1, 2]],
    },
    {
      // o SÓTÃO (em cima de tudo, pela escada do corredor)
      nome: 'sótão',
      nivel: 1,
      w: 40,
      h: 13,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      comodos: [
        {
          // um baú só (o dos brinquedos), com o cesto e o cavalinho do lado; as caixas empilhadas no canto;
          // a cadeira de balanço e a roca da avó do outro lado
          nome: 'sótão dos baús',
          r: [22, 1, 30, 11],
          piso: TABUA_VELHA,
          moveis: [
            [22, 1, 'cesto-brinquedos'], [23, 1, 'bau-remendado'], [24, 1, 'cavalinho-pau'], [25, 1, 'berco-vazio'], [26, 1, 'espelho-coberto'], [28, 1, 'malas-viajantes'], [29, 1, 'caixas-velhas'], [30, 1, 'caixas-velhas'],
            [22, 5, 'cadeira-balanco', 'leste'], [22, 7, 'roca'], [22, 11, 'pilha-almofadas'],
            [25, 6, 'louca-velha'], [26, 11, 'tabuas-empilhadas'], [30, 11, 'balde-goteira'], [30, 8, 'manequim-armadura'],
          ],
        },
        {
          nome: 'canto da janela',
          r: [32, 1, 38, 11],
          piso: TABUA,
          moveis: [
            [32, 1, 'cesto-estrelas'], [33, 1, 'caixote-livros'], [34, 1, 'pilha-almofadas'], [35, 1, 'janela-arco'], [36, 1, 'telescopio-pequeno'],
            [32, 4, 'mapa-estrelas'], [35, 5, 'caixa-lembrancas'], [38, 6, 'balde-goteira'], [32, 9, 'caixas-velhas'], [32, 10, 'caixas-velhas'], [32, 11, 'caixas-velhas'],
            [34, 3, 'esteira'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 0, x: 35, y: 14 }],
  sentar: [{ andar: 0, x: 1, y: 26 }],
  // a estante da história (a do carimbo RECOLHIDO) fica na biblioteca
  mover: { 'estante-livia': { andar: 0, x: 34, y: 22 } },
  olhar: [
    // ---- as falas da casa antiga (no lugar novo)
    { andar: 0, x: 23, y: 23, texto: 'O altarzinho da família. Uma vela acesa, um pão pequeno e três bonequinhos de barro. Um quarto bonequinho está deitado, embrulhado num pano.' },
    { andar: 0, x: 17, y: 13, texto: 'O busto de pedra do avô da Lívia, de nariz comprido e cara séria. Alguém pôs uma coroinha de flores na cabeça dele.' },
    { andar: 0, x: 7, y: 16, texto: 'A mesa da família, com quatro pratos. Só três estão usados. O quarto prato fica sempre limpo, esperando alguém.' },
    { andar: 0, x: 7, y: 1, texto: 'Uma panela de lentilhas no fogo, ainda morna. Do lado, um bilhete: COMA ANTES DE ESFRIAR. E LEIA O CAPÍTULO DOIS.' },
    { andar: 0, x: 36, y: 13, texto: 'O retrato da Lívia pequena, com um livro maior que ela no colo. Alguém escreveu embaixo: A PROFESSORA.' },
    { andar: 0, x: 37, y: 26, texto: 'A escrivaninha cheia de tabuinhas de cera: lições para crianças, com letras grandes. Numa delas, uma pergunta só: POR QUÊ?' },
    { andar: 0, x: 34, y: 14, texto: 'Embaixo da cama, encostada na parede, uma tabuinha escondida com três estrelas riscadas e um nome apagado.', escondida: true },
    {
      andar: 0, x: 34, y: 16, texto: '',
      abrir: { titulo: 'A estante da Lívia', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Rolo da história', icone: 'pagina', texto: 'A HISTÓRIA DE ROMA, VOLUME 3. Cheio de anotações na margem: ISSO NÃO FOI BEM ASSIM.' }, { nome: 'Ampulheta', icone: 'relogio', texto: 'Uma ampulheta de areia. A Lívia vira ela para as crianças saberem quanto tempo falta para o recreio.' }] },
        { nome: 'no meio', itens: [{ nome: 'Livro grosso', icone: 'livro', texto: 'Um livro sobre as estrelas. A página das TRÊS ESTRELAS está marcada com uma pena.' }, { nome: 'Caderno de lições', icone: 'quadro', texto: 'As tabuinhas das primeiras aulas dela. Na primeira, escrito pequeno: DO DIA EM QUE EU DECIDI ENSINAR.' }] },
        { nome: 'embaixo', itens: [] },
      ] },
    },
    {
      andar: 0, x: 40, y: 13, texto: '',
      abrir: { titulo: 'A cômoda da Lívia', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Fita azul', icone: 'etiqueta', texto: 'Uma fita azul de cabelo, bem gasta. Ela não usa mais, mas também não joga fora.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com um dente quebrado.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'As túnicas dobradas certinho. A de dia de festa está embaixo de todas.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Cartas', icone: 'pagina', texto: 'Um maço de cartas amarradas com barbante. Todas do mesmo remetente. Nenhuma foi aberta.' }] },
      ] },
    },
    {
      andar: 0, x: 34, y: 13, texto: '',
      abrir: { titulo: 'O baú da Lívia', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor de lã para as noites frias, dobrado em quatro.' }, { nome: 'Boneca', icone: 'boneco', texto: 'Uma boneca de pano sem um olho. O nome dela está bordado no pé: MINERVA.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Caixinha', icone: 'presente', texto: 'Uma caixinha trancada. A chave não está aqui.' }, { nome: 'Moeda velha', icone: 'moeda', texto: 'Uma moeda de um imperador que ninguém lembra mais.' }] },
      ] },
    },
    {
      andar: 0, x: 2, y: 22, texto: '',
      abrir: { titulo: 'A estante da sala', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Livro de receitas', icone: 'livro', texto: 'O livro de receitas da avó. A página do bolo de mel tem mais manchas que letras.' }, { nome: 'Fábulas', icone: 'pagina', texto: 'Um rolo de fábulas para ler em voz alta depois do jantar. A da tartaruga tem um desenho de lebre cansada na margem.' }] },
        { nome: 'no meio', itens: [{ nome: 'Histórias de família', icone: 'livro', texto: 'Um livro onde cada um da casa escreve uma coisa por ano. A letra do avô para no meio de uma frase.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Tabuinhas', icone: 'quadro', texto: 'As tabuinhas de quando a Lívia aprendeu a escrever. A primeira palavra é ROMA, com o R ao contrário.' }] },
      ] },
    },
    {
      andar: 0, x: 2, y: 13, texto: '',
      abrir: { titulo: 'A cômoda da sala de jantar', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lamparina', icone: 'lanterna', texto: 'A lamparina boa, de bronze, que só acende quando tem visita.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Jogo de pedras', icone: 'pedra', texto: 'Um tabuleiro e as pedrinhas do jogo do moinho. A família joga depois do jantar.' }, { nome: 'Sino', icone: 'sino', texto: 'Um sininho para chamar todo mundo para a mesa.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Toalha de festa', icone: 'capa', texto: 'A toalha de mesa bordada. Só sai daqui em dia de festa.' }] },
      ] },
    },
    {
      andar: 0, x: 25, y: 13, texto: '',
      abrir: { titulo: 'A cômoda dos pais', tipo: 'gaveteiro', cor: '#6a4024', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Anel', icone: 'coroa', texto: 'O anel de casamento da mãe, guardado num paninho. Ela só tira para sovar o pão.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Contas', icone: 'moeda', texto: 'As contas da casa, anotadas com cuidado. Na última linha: LIVROS DA LÍVIA, e um número grande.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'Um desenho de criança: quatro pessoas de mão dada na frente de uma casa.' }] },
      ] },
    },
    {
      andar: 0, x: 3, y: 1, texto: '',
      abrir: { titulo: 'A despensa', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo de cabra embrulhado em folha de figo. Fica no alto, longe dos ratos.' }, { nome: 'Mel', icone: 'gota', texto: 'Um pote de mel com uma colher dentro. Alguém anda roubando de colherada.' }] },
        { nome: 'prateleira do meio', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas em salmoura. O cheiro sobe quando abre.' }, { nome: 'Tomates', icone: 'tomate', texto: 'Tomates maduros do Bairro das Máquinas. A mãe diz que não confia, mas compra toda semana.' }] },
        { nome: 'no chão', itens: [{ nome: 'Pote fresco', icone: 'gota', texto: 'Um pote de barro dentro de um balde de água fria: é assim que se guarda o leite sem estragar.' }] },
      ] },
    },
    // ---- as falas novas da casa grande (RASCUNHO)
    { andar: 0, x: 15, y: 1, texto: 'A latrina da casa, de pedra, com água correndo embaixo. Quase ninguém no bairro tem uma dentro de casa. O pai da Lívia fala dela para as visitas mais do que fala do tempo.' },
    { andar: 0, x: 31, y: 1, texto: 'A oliveira do jardim. Na casca, a altura de uma criança marcada a faca, ano depois de ano. As marcas param na altura do seu ombro.' },
    { andar: 0, x: 10, y: 26, texto: 'O tabuleiro do jogo do moinho, com uma partida parada no meio. Faltam três pedrinhas pretas. Ninguém mexe: dizem que é a vez de alguém que não está.' },
    { andar: 0, x: 26, y: 22, texto: 'O tear da mãe da Lívia, com um pano azul pela metade. O desenho tem três estrelinhas brancas no canto.' },
    { andar: 0, x: 7, y: 30, texto: 'O gato da casa, enrolado no chão quente perto do braseiro. Ele abre um olho para você e decide que você não é importante.' },
    // ---- o porão
    { andar: 1, x: 5, y: 1, texto: 'Os barris do avô. Cada um tem um ano escrito a giz. O último ano está escrito com outra letra, mais redondinha: a da Lívia.' },
    { andar: 1, x: 10, y: 11, texto: 'Atrás dos barris, uma passagem estreita que alguém tentou esconder com uma cortina velha. Dela sai uma luzinha de lamparina.' },
    { andar: 1, x: 17, y: 4, texto: 'A escora de madeira segura o teto do porão. Alguém pendurou nela uma plaquinha: NÃO TIRE. É SÉRIO. A letra é do avô.' },
    { andar: 1, x: 16, y: 10, texto: 'A mesa de ler do esconderijo. Uma lamparina, uma pena e um livro aberto na página em que o Censor mandou cortar. A Lívia copiou a página de novo, à mão, inteirinha.' },
    { andar: 1, x: 21, y: 9, texto: 'Riscadas bem pequenas na parede, atrás da estante: três estrelas. Embaixo delas, uma lista de nomes. Alguns têm um risco por cima. O último não tem.', escondida: true },
    {
      andar: 1, x: 13, y: 8, texto: '',
      abrir: { titulo: 'A estante escondida', tipo: 'estante', cor: '#5a4030', partes: [
        { nome: 'em cima', itens: [{ nome: 'Livro recolhido', icone: 'livro', texto: 'Um livro com o carimbo RECOLHIDO na capa. Por dentro, alguém anotou do lado de cada página cortada o que estava escrito antes.' }, { nome: 'Poemas proibidos', icone: 'pagina', texto: 'Um rolo de poemas que falam de gente livre. O papel está mole de tanto que já foi lido.' }] },
        { nome: 'no meio', itens: [{ nome: 'Mapa do céu', icone: 'mapa', texto: 'Um mapa das estrelas com três delas ligadas por um traço de tinta. Do lado: É AQUI QUE A GENTE SE ENCONTRA.' }, { nome: 'Lista de leitores', icone: 'quadro', texto: 'Uma tabuinha com nomes de crianças do bairro e, do lado de cada um, o livro que levou emprestado.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Cópias novas', icone: 'livro', texto: 'Livros copiados à mão, com a tinta ainda cheirando. Estão prontos para sair daqui escondidos dentro de cestos de pão.' }] },
      ] },
    },
    // ---- o sótão
    { andar: 2, x: 35, y: 1, texto: 'A janelinha redonda do sótão. Daqui se veem os telhados do bairro, as chaminés e, à noite, três estrelas bem em cima do Coliseu.' },
    { andar: 2, x: 25, y: 1, texto: 'Um berço pequeno, vazio, com um paninho dobrado dentro. Está limpo. Alguém sobe aqui para tirar a poeira dele.' },
    { andar: 2, x: 24, y: 1, texto: 'Um cavalinho de pau, de rodinhas. Na sela, um nome gravado com a ponta de um prego. O nome está riscado, mas dá para ver que começa com M.' },
    {
      andar: 2, x: 23, y: 1, texto: '',
      abrir: { titulo: 'O baú dos brinquedos', tipo: 'bau', cor: '#5a4030', partes: [
        { nome: 'em cima', itens: [{ nome: 'Pião', icone: 'peca', texto: 'Um pião de madeira com a corda enrolada. Ainda gira, meio torto.' }, { nome: 'Bonequinho de barro', icone: 'boneco', texto: 'Um bonequinho de barro igual aos do altarzinho lá embaixo. Este tem um sorriso pintado.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Espadinha de pau', icone: 'gladio', texto: 'Uma espadinha de madeira com o cabo enrolado em pano. Alguém aqui queria ser gladiador.' }, { nome: 'Desenho dobrado', icone: 'quadro', texto: 'O desenho de duas crianças olhando as estrelas pela janela do sótão. A maior está apontando. A menor está rindo.' }] },
      ] },
    },
    {
      andar: 2, x: 35, y: 5, texto: '',
      abrir: { titulo: 'A caixa de lembranças da janela', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Desenhos do céu', icone: 'estrela', texto: 'Folhas e folhas de desenhos do céu, feitos por uma criança. Em todos, as três estrelas aparecem maiores que as outras.' }, { nome: 'Vela pela metade', icone: 'vela', texto: 'Uma vela gasta pela metade. Era para ler escondido depois da hora de dormir.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Bilhete', icone: 'pagina', texto: 'Um bilhete em letra de criança: QUANDO EU VOLTAR A GENTE TERMINA O JOGO. Embaixo, outra letra, de gente grande: EU ESPERO.' }] },
      ] },
    },
    // ---- o jardim do fundo (RASCUNHO)
    { andar: 0, x: 26, y: 3, texto: 'O poço do quintal. Lá no fundo, a água brilha. Na borda, riscado: NÃO SE DEBRUCE.' },
    { andar: 0, x: 24, y: 6, texto: 'A horta da mãe: repolho, alface, cenoura e feijão nas varas. Uma cenoura foi plantada de volta, de cabeça para baixo.' },
    { andar: 0, x: 36, y: 4, texto: 'A bacia dos passarinhos. Um pardal toma banho e nem liga para você.' },
  ],
};
