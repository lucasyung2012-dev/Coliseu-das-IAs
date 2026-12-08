import type { Planta } from './plantas';

/**
 * A CASA DA LÍVIA, GRANDE (09/12/2026, o protótipo aprovado pelo Lucas: "todas as casas estão muito
 * pequenininhas... A ideia é casa ser tipo uma planta de um andar bem gigante, bem detalhada, vários
 * quartos, uma sala... podia ter um porão, um sótão"). Uma casa de um andar só, bem grande, mais o porão
 * (pela despensa) e o sótão (pela escada no fim do corredor):
 *
 * - em cima, de um lado ao outro: a despensa (com o alçapão do porão), a cozinha, o lavatório, o quarto dos
 *   pais e o quarto da Lívia; embaixo deles, o corredor comprido (e a escada do sótão, no fim);
 * - no meio: a sala de jantar, o jardim de dentro (com a oliveira do avô e o varal) e a biblioteca;
 * - na frente: a sala da família, o átrio (a porta da rua) e a sala de costura da mãe;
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
const GRAMA = { tipo: 'terra' as const, cor: '#7a9a5a', cor2: '#5a7a40' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };

export const CASA_LIVIA: Planta = {
  porta: 19,
  parede: '#ead8b4',
  paredeEstilo: 'afresco',
  escadas: [
    // o alçapão da despensa desce para a adega
    { x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a escada do fim do corredor sobe para o sótão (pula o porão, que fica na lista entre os dois)
    { x: 37, y: 10, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'casa',
      w: 40,
      h: 30,
      comodos: [
        // 0: a entrada (a porta da rua): o altarzinho da família, o busto do avô, o banco de esperar
        {
          nome: 'átrio',
          r: [16, 21, 23, 28],
          piso: MOSAICO,
          moveis: [[16, 21, 'vaso-grande'], [17, 21, 'busto-poeta'], [21, 21, 'larario'], [22, 21, 'afresco'], [23, 21, 'vaso-grande'], [16, 23, 'lamparina-pendurada', 'leste'], [16, 26, 'banco-espera'], [23, 27, 'castical'], [21, 25, 'mesa-flores'], [17, 28, 'cesto-flores'], [22, 28, 'vaso-oliveira'], [19, 23, 'passadeira', 'leste']],
        },
        // 1: o corredor comprido que liga a frente da casa aos quartos (e a escada do sótão no fim)
        {
          nome: 'corredor',
          r: [1, 10, 38, 11],
          piso: TABUA,
          moveis: [[1, 10, 'vaso-grande'], [5, 10, 'afresco'], [14, 10, 'lamparina-pendurada'], [22, 10, 'cesto-roupa'], [29, 10, 'lamparina-pendurada'], [31, 10, 'vaso-girassol'], [24, 11, 'passadeira']],
        },
        // 2: a cozinha: o balcão inteiro na parede do fundo (fogão, forno, bancada, tanque) e a mesa de sovar no meio
        {
          nome: 'cozinha',
          r: [6, 1, 15, 8],
          piso: LADRILHO,
          parede: '#e8e4d8',
          paredeEstilo: 'azulejo',
          moveis: [
            [6, 1, 'fogao'], [8, 1, 'forno-pao'], [10, 1, 'balcao-potes'], [12, 1, 'tanque-agua'], [14, 1, 'mesa-sova'],
            [6, 2, 'pilha-lenha'], [6, 6, 'prateleira-vasos'], [15, 3, 'ervas-penduradas'], [15, 4, 'panelas-penduradas'], [15, 5, 'potes-ervas'],
            [10, 4, 'mesa-massa'], [10, 5, 'banco', 'norte'], [11, 5, 'banco', 'norte'],
            [8, 8, 'caldeirao'], [7, 8, 'cesto-paes'], [12, 8, 'cesto-legumes'], [13, 8, 'pilao'], [14, 8, 'anforas-vinho'], [15, 8, 'sacos-farinha'],
            [9, 4, 'esteira'],
          ],
        },
        // 3: a despensa (só pela cozinha), com o alçapão do porão no canto
        {
          nome: 'despensa',
          r: [1, 1, 4, 8],
          piso: TERRA,
          parede: '#c8b898',
          paredeEstilo: 'pedra',
          moveis: [[3, 1, 'despensa'], [1, 4, 'prateleira-vasos'], [1, 7, 'barril'], [2, 8, 'sacos-grao'], [3, 8, 'anforas-trigo'], [4, 7, 'cesto-legumes'], [4, 6, 'raizes-penduradas'], [3, 5, 'barril']],
        },
        // 4: o lavatório (a latrina com água corrente, a pia, o espelho e as toalhas)
        {
          nome: 'lavatório',
          r: [17, 1, 21, 8],
          piso: LADRILHO_AZUL,
          parede: '#dce4e4',
          paredeEstilo: 'azulejo',
          moveis: [[17, 1, 'latrina'], [19, 1, 'espelho-bronze'], [20, 1, 'tanque-lavar'], [21, 3, 'bacia-barbeiro'], [21, 4, 'pilha-toalhas'], [17, 4, 'ganchos-toalha'], [17, 6, 'balde-agua'], [21, 7, 'jarros-perfume'], [18, 5, 'banco-banho'], [18, 3, 'tapete-azul']],
        },
        // 5: o quarto dos pais (a cama de casal, o baú no pé da cama, a cômoda da mãe)
        {
          nome: 'quarto dos pais',
          r: [23, 1, 29, 8],
          piso: TABUA_ESCURA,
          parede: '#e4c8b0',
          paredeEstilo: 'reboco',
          moveis: [[25, 1, 'cama-grande'], [23, 1, 'espelho-bronze'], [24, 1, 'castical'], [27, 1, 'castical'], [28, 1, 'comoda'], [23, 4, 'bau-viajante'], [29, 4, 'cesto-roupa'], [29, 3, 'afresco'], [23, 8, 'vaso-grande'], [29, 8, 'roca'], [26, 3, 'bau-remendado'], [25, 5, 'tapete']],
        },
        // 6: o quarto da Lívia (a cama, a escrivaninha, os livros, a janela e as coisas dela)
        {
          nome: 'quarto da Lívia',
          r: [31, 1, 38, 8],
          piso: TABUA,
          parede: '#d8e0c8',
          paredeEstilo: 'reboco',
          moveis: [
            [31, 1, 'cama'], [32, 1, 'retrato-livia'], [33, 1, 'estante'], [35, 1, 'janela-arco'], [36, 1, 'comoda'], [38, 1, 'vaso-girassol'],
            [31, 6, 'bau-livia'], [38, 4, 'escrivaninha'], [37, 4, 'cadeira', 'leste'], [35, 5, 'caixote-livros'], [34, 6, 'livros-chao'],
            [31, 8, 'cesto-roupa'], [32, 8, 'cesto-brinquedos'], [37, 8, 'estante-tabuinhas'], [33, 4, 'tapete-azul'],
          ],
        },
        // 7: a sala de jantar (a mesa comprida com os quatro lugares, o divã, a cômoda das toalhas)
        {
          nome: 'sala de jantar',
          r: [1, 13, 14, 18],
          piso: XADREZ,
          parede: '#e8d0a8',
          paredeEstilo: 'afresco',
          moveis: [
            [1, 13, 'vaso-grande'], [2, 13, 'comoda'], [5, 13, 'afresco'], [12, 13, 'prateleira-vasos'],
            [1, 15, 'leito-mesa'], [9, 15, 'mesa-comprida'], [9, 14, 'cadeira'], [11, 14, 'cadeira'], [9, 16, 'cadeira', 'norte'], [11, 16, 'cadeira', 'norte'],
            [1, 18, 'cesto-paes'], [4, 18, 'braseiro'], [13, 18, 'anforas-vinho'], [14, 18, 'vaso-grande'], [8, 14, 'tapete-grande'],
          ],
        },
        // 8: a sala da família (o sofá, o divã, a mesinha, as estantes, o jogo do moinho e o gato)
        {
          nome: 'sala da família',
          r: [1, 20, 14, 28],
          piso: MOSAICO_VERDE,
          moveis: [
            [1, 20, 'vaso-oliveira'], [2, 20, 'estante'], [4, 20, 'estante'], [9, 20, 'afresco'], [10, 20, 'lamparina-pendurada'], [12, 20, 'prateleira-miniaturas'], [14, 20, 'vaso-grande'],
            [1, 22, 'sofa'], [4, 23, 'mesa'], [7, 22, 'diva', 'oeste'], [4, 25, 'banco', 'norte'],
            [10, 25, 'mesa-dados'], [10, 26, 'banco', 'norte'], [11, 26, 'banco', 'norte'], [10, 24, 'banco'],
            [1, 27, 'cesto-brinquedos'], [1, 28, 'pilha-almofadas'], [6, 28, 'braseiro'], [12, 28, 'gato-taberna'], [14, 27, 'harpa'],
            [3, 22, 'tapete-grande'],
          ],
        },
        // 9: o jardim de dentro (a oliveira do avô, o banco de mármore, o varal, as mudas e o bebedouro dos passarinhos)
        {
          nome: 'jardim',
          r: [16, 13, 27, 19],
          piso: GRAMA,
          parede: '#e8dcc0',
          paredeEstilo: 'tijolo',
          moveis: [
            [17, 13, 'varal-lencois'], [19, 13, 'cesto-roupa'], [23, 13, 'vaso-girassol'], [25, 13, 'varal-dentro'], [27, 13, 'vaso-grande'],
            [16, 17, 'cesto-flores'], [16, 19, 'vasos-mudas'], [17, 19, 'regador-mudas'], [27, 19, 'ferramentas-jardim'], [27, 18, 'vasos-mudas'],
            [24, 15, 'vaso-oliveira'], [23, 17, 'banco-marmore', 'norte'], [21, 16, 'bebedouro-aves'], [18, 16, 'estatua-ninfa'],
          ],
        },
        // 10: a biblioteca (o estudo da Lívia: as estantes do avô, a escrivaninha das lições, o globo do céu)
        {
          nome: 'biblioteca',
          r: [29, 13, 38, 19],
          piso: TABUA_CLARA,
          parede: '#7a5a3a',
          paredeEstilo: 'madeira',
          moveis: [
            [29, 13, 'estante'], [31, 13, 'estante'], [34, 13, 'estante-alta'], [36, 13, 'estante'], [38, 13, 'lamparina-pendurada'],
            [31, 14, 'escada-biblioteca'], [38, 15, 'estante-copias'], [33, 16, 'escrivaninha'], [33, 17, 'cadeira', 'norte'], [36, 17, 'globo-celeste'],
            [29, 19, 'caixote-livros'], [30, 19, 'pilha-rolos'], [37, 19, 'castical'], [38, 19, 'vaso-papiro'], [32, 15, 'tapete'],
          ],
        },
        // 11: a sala de costura da mãe (o tear, a roda de fiar, as tinas de tingir, o varal dos panos)
        {
          nome: 'sala de costura',
          r: [25, 21, 38, 28],
          piso: MOSAICO_AZUL,
          parede: '#e0d0e0',
          paredeEstilo: 'reboco',
          moveis: [
            [25, 21, 'vaso-grande'], [26, 21, 'tear'], [29, 21, 'tecidos-coloridos'], [30, 21, 'rolos-fio'], [32, 21, 'comoda'], [35, 21, 'janela-arco'], [38, 21, 'vaso-grande'],
            [30, 24, 'mesa-costura'], [30, 25, 'banco', 'norte'], [31, 25, 'banco', 'norte'], [34, 24, 'roca'], [34, 25, 'novelos'],
            [38, 23, 'tina-azul'], [38, 24, 'tina-vermelha'], [38, 25, 'tina-amarela'], [38, 27, 'varal-dentro'],
            [25, 28, 'cesto-roupa'], [26, 28, 'pilha-almofadas'], [30, 28, 'prensa-roupa'], [33, 28, 'agulhas-almofada'], [25, 26, 'figurinos'],
            [29, 24, 'tapete'],
          ],
        },
      ],
      // a despensa só pela cozinha; os quartos e o lavatório não se abrem um no outro; a costura só pelo átrio
      semPorta: [[1, 3], [2, 4], [4, 5], [5, 6], [9, 11], [10, 11]],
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
            [1, 4, 'barris-vinho'], [1, 7, 'barris-vinho'], [1, 10, 'tonel-trastevere'], [5, 6, 'prensa-uva'], [10, 6, 'lamparina-pendurada'],
            [4, 12, 'cesto-uvas'], [10, 12, 'barril'], [7, 12, 'mesa-tacas', 'norte'],
          ],
        },
        {
          nome: 'depósito das coisas velhas',
          r: [12, 1, 22, 6],
          piso: TERRA,
          moveis: [
            [13, 1, 'caixas-velhas'], [14, 1, 'tabuas-empilhadas'], [16, 1, 'louca-velha'], [18, 1, 'rodas-empilhadas'], [19, 1, 'bau-remendado'], [21, 1, 'caixas-velhas'], [22, 1, 'balde-goteira'],
            [17, 4, 'escora-viga'], [22, 4, 'cesto-esquecidos'], [16, 6, 'caixa-lembrancas'], [13, 6, 'caixas-velhas'], [20, 5, 'cama-abandonada', 'norte'],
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
          nome: 'sótão dos baús',
          r: [22, 1, 30, 11],
          piso: TABUA_VELHA,
          moveis: [
            [22, 1, 'caixas-velhas'], [23, 1, 'bau-remendado'], [25, 1, 'berco-vazio'], [26, 1, 'espelho-coberto'], [28, 1, 'malas-viajantes'], [29, 1, 'bau-remendado'], [30, 1, 'caixas-velhas'],
            [22, 4, 'cadeira-balanco', 'leste'], [22, 7, 'roca'], [22, 10, 'cesto-brinquedos'], [22, 11, 'pilha-almofadas'],
            [26, 5, 'cavalinho-pau'], [24, 8, 'caixas-velhas'], [26, 11, 'tabuas-empilhadas'], [30, 11, 'balde-goteira'], [30, 9, 'manequim-armadura'],
          ],
        },
        {
          nome: 'canto da janela',
          r: [32, 1, 38, 11],
          piso: TABUA,
          moveis: [
            [32, 1, 'cesto-estrelas'], [34, 1, 'pilha-almofadas'], [35, 1, 'janela-arco'], [36, 1, 'telescopio-pequeno'], [38, 1, 'caixas-velhas'],
            [32, 4, 'mapa-estrelas'], [35, 5, 'caixa-lembrancas'], [38, 6, 'balde-goteira'], [38, 8, 'caixas-velhas'], [32, 11, 'caixas-velhas'], [33, 11, 'cesto-roupa'],
            [34, 3, 'esteira'],
          ],
        },
      ],
    },
  ],
  camas: [{ andar: 0, x: 31, y: 2 }],
  sentar: [{ andar: 0, x: 1, y: 24 }],
  // a estante da história (a do carimbo RECOLHIDO) fica na biblioteca
  mover: { 'estante-livia': { andar: 0, x: 29, y: 13 } },
  olhar: [
    // ---- as falas da casa antiga (no lugar novo)
    { andar: 0, x: 21, y: 21, texto: 'O altarzinho da família. Uma vela acesa, um pão pequeno e três bonequinhos de barro. Um quarto bonequinho está deitado, embrulhado num pano.' },
    { andar: 0, x: 17, y: 21, texto: 'O busto de pedra do avô da Lívia, de nariz comprido e cara séria. Alguém pôs uma coroinha de flores na cabeça dele.' },
    { andar: 0, x: 10, y: 15, texto: 'A mesa da família, com quatro pratos. Só três estão usados. O quarto prato fica sempre limpo, esperando alguém.' },
    { andar: 0, x: 7, y: 1, texto: 'Uma panela de lentilhas no fogo, ainda morna. Do lado, um bilhete: COMA ANTES DE ESFRIAR. E LEIA O CAPÍTULO DOIS.' },
    { andar: 0, x: 32, y: 1, texto: 'O retrato da Lívia pequena, com um livro maior que ela no colo. Alguém escreveu embaixo: A PROFESSORA.' },
    { andar: 0, x: 33, y: 16, texto: 'A escrivaninha cheia de tabuinhas de cera: lições para crianças, com letras grandes. Numa delas, uma pergunta só: POR QUÊ?' },
    { andar: 0, x: 32, y: 2, texto: 'Embaixo da cama, encostada na parede, uma tabuinha escondida com três estrelas riscadas e um nome apagado.', escondida: true },
    {
      andar: 0, x: 33, y: 1, texto: '',
      abrir: { titulo: 'A estante da Lívia', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Rolo da história', icone: 'pagina', texto: 'A HISTÓRIA DE ROMA, VOLUME 3. Cheio de anotações na margem: ISSO NÃO FOI BEM ASSIM.' }, { nome: 'Ampulheta', icone: 'relogio', texto: 'Uma ampulheta de areia. A Lívia vira ela para as crianças saberem quanto tempo falta para o recreio.' }] },
        { nome: 'no meio', itens: [{ nome: 'Livro grosso', icone: 'livro', texto: 'Um livro sobre as estrelas. A página das TRÊS ESTRELAS está marcada com uma pena.' }, { nome: 'Caderno de lições', icone: 'quadro', texto: 'As tabuinhas das primeiras aulas dela. Na primeira, escrito pequeno: DO DIA EM QUE EU DECIDI ENSINAR.' }] },
        { nome: 'embaixo', itens: [] },
      ] },
    },
    {
      andar: 0, x: 36, y: 1, texto: '',
      abrir: { titulo: 'A cômoda da Lívia', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Fita azul', icone: 'etiqueta', texto: 'Uma fita azul de cabelo, bem gasta. Ela não usa mais, mas também não joga fora.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com um dente quebrado.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'As túnicas dobradas certinho. A de dia de festa está embaixo de todas.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Cartas', icone: 'pagina', texto: 'Um maço de cartas amarradas com barbante. Todas do mesmo remetente. Nenhuma foi aberta.' }] },
      ] },
    },
    {
      andar: 0, x: 31, y: 6, texto: '',
      abrir: { titulo: 'O baú da Lívia', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor de lã para as noites frias, dobrado em quatro.' }, { nome: 'Boneca', icone: 'boneco', texto: 'Uma boneca de pano sem um olho. O nome dela está bordado no pé: MINERVA.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Caixinha', icone: 'presente', texto: 'Uma caixinha trancada. A chave não está aqui.' }, { nome: 'Moeda velha', icone: 'moeda', texto: 'Uma moeda de um imperador que ninguém lembra mais.' }] },
      ] },
    },
    {
      andar: 0, x: 2, y: 20, texto: '',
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
      andar: 0, x: 28, y: 1, texto: '',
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
    { andar: 0, x: 17, y: 1, texto: 'A latrina da casa, de pedra, com água correndo embaixo. Na Subura quase ninguém tem uma dentro de casa. O pai da Lívia fala dela para as visitas mais do que fala do tempo.' },
    { andar: 0, x: 24, y: 15, texto: 'A oliveira do jardim. Na casca, a altura de uma criança marcada a faca, ano depois de ano. As marcas param na altura do seu ombro.' },
    { andar: 0, x: 10, y: 25, texto: 'O tabuleiro do jogo do moinho, com uma partida parada no meio. Faltam três pedrinhas pretas. Ninguém mexe: dizem que é a vez de alguém que não está.' },
    { andar: 0, x: 26, y: 21, texto: 'O tear da mãe da Lívia, com um pano azul pela metade. O desenho tem três estrelinhas brancas no canto.' },
    { andar: 0, x: 12, y: 28, texto: 'O gato da casa, enrolado no chão quente perto do braseiro. Ele abre um olho para você e decide que você não é importante.' },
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
        { nome: 'no meio', itens: [{ nome: 'Mapa do céu', icone: 'mapa', texto: 'Um mapa das estrelas com três delas ligadas por um traço de tinta. Do lado: É AQUI QUE A GENTE SE ENCONTRA.' }, { nome: 'Lista de leitores', icone: 'quadro', texto: 'Uma tabuinha com nomes de crianças da Subura e, do lado de cada um, o livro que levou emprestado.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Cópias novas', icone: 'livro', texto: 'Livros copiados à mão, com a tinta ainda cheirando. Estão prontos para sair daqui escondidos dentro de cestos de pão.' }] },
      ] },
    },
    // ---- o sótão
    { andar: 2, x: 35, y: 1, texto: 'A janelinha redonda do sótão. Daqui se veem os telhados da Subura, as chaminés e, à noite, três estrelas bem em cima do Coliseu.' },
    { andar: 2, x: 25, y: 1, texto: 'Um berço pequeno, vazio, com um paninho dobrado dentro. Está limpo. Alguém sobe aqui para tirar a poeira dele.' },
    { andar: 2, x: 26, y: 5, texto: 'Um cavalinho de pau, de rodinhas. Na sela, um nome gravado com a ponta de um prego. O nome está riscado, mas dá para ver que começa com M.' },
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
  ],
};
