import type { Planta } from './plantas';

/**
 * As casas do sul por dentro (08/12/2026): o Palatino lá em cima e a rua das Termas lá embaixo, do mesmo
 * jeito das da Baixada e do Fórum. Cada casa com a sua planta, a entrada (ou a loja, ou a recepção) embaixo,
 * a escada para os outros andares e cada andar com a sua parede. O Templo de Apolo fica de fora: a escada
 * do Oráculo sai do chão de dentro dele. As falas e o que tem guardado são RASCUNHO para o Lucas.
 */

// os chãos
const TABUA = { tipo: 'tabuas' as const, cor: '#a8885a', cor2: '#7a6040' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#d0b080', cor2: '#a88858' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5a4434', cor2: '#3a2a1e' };
const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#b08458', cor2: '#8a6440' };
const TABUA_VINHO = { tipo: 'tabuas' as const, cor: '#7a4a3a', cor2: '#5a3428' };
const TERRA = { tipo: 'terra' as const, cor: '#7a6a44', cor2: '#5e5234' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4e3e2e', cor2: '#2e241a' };
const TERRA_ARGILA = { tipo: 'terra' as const, cor: '#a06a44', cor2: '#c88a5a' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a8e7e', cor2: '#7a6e60' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6e6a64', cor2: '#56524c' };
const PEDRA_CLARA = { tipo: 'pedra' as const, cor: '#c8c0b0', cor2: '#a8a090' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#c8784a', cor2: '#b0663c' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#5a6a8a', cor2: '#c8d0e0' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#6a8a6a', cor2: '#d8e0c8' };
const LADRILHO_ROSA = { tipo: 'ladrilho' as const, cor: '#d89a8a', cor2: '#f0dcd0' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#ece0c8', cor2: '#8a3a2a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#d0e0e8', cor2: '#3a6a9a' };
const MOSAICO_SOL = { tipo: 'mosaico' as const, cor: '#f0e4c4', cor2: '#c8a040' };
const MOSAICO_ROXO = { tipo: 'mosaico' as const, cor: '#f0e0d0', cor2: '#9a5a7a' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#f0ece0', cor2: '#5a8aa4' };
const XADREZ_ESCURO = { tipo: 'xadrez' as const, cor: '#d8c8a8', cor2: '#4a3a2a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#f2ece0', cor2: '#dcd2c0' };
const MARMORE_AZUL = { tipo: 'marmore' as const, cor: '#e8e4dc', cor2: '#7a9ab0' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a89050' };
const PALHA_VERDE = { tipo: 'palha' as const, cor: '#b8a868', cor2: '#6a7a3a' };

export const PLANTAS_SUL: Record<string, Planta> = {
  // A CASA DOS ÁUGURES: embaixo a entrada, a sala do augúrio (onde a Áurea lê o céu), o galinheiro sagrado,
  // o arquivo dos voos e a copa; em cima a casa da Áurea, o quarto da aprendiz e o terraço de olhar o céu
  augures: {
    porta: 9,
    parede: '#e0d6c4',
    escadas: [{ x: 9, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a sala dos voos',
        w: 18,
        h: 13,
        parede: '#9a8e7e',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'entrada', r: [6, 8, 12, 11], piso: PEDRA, moveis: [[6, 8, 'banco-espera'], [12, 8, 'vaso-grande'], [6, 11, 'cesto-penas'], [12, 11, 'louros-pendurados'], [9, 9, 'tapete']] },
          {
            nome: 'sala do augúrio',
            r: [1, 1, 10, 6],
            piso: MOSAICO_SOL,
            moveis: [[1, 1, 'banco-augure'], [3, 1, 'ceu-augure'], [4, 1, 'ceu-augure'], [6, 1, 'lituo'], [10, 1, 'estante'], [4, 3, 'mesa-augurio'], [5, 3, 'mesa-augurio'], [1, 6, 'incensario'], [10, 6, 'vaso-grande'], [1, 4, 'pilha-rolos'], [6, 5, 'tapete']],
          },
          { nome: 'galinheiro sagrado', r: [12, 1, 16, 6], piso: PALHA, moveis: [[12, 1, 'gaiola-galinhas'], [13, 1, 'gaiola-galinhas'], [16, 1, 'saco-milho'], [16, 6, 'bebedouro-aves'], [12, 6, 'ninho-palha'], [14, 4, 'feno'], [16, 3, 'sementes-aves']] },
          { nome: 'arquivo dos voos', r: [1, 8, 4, 11], piso: TABUA_ESCURA, moveis: [[1, 8, 'estante-alta'], [3, 8, 'pilha-mapas'], [1, 11, 'pilha-rolos'], [4, 11, 'caixote-livros']] },
          { nome: 'copa', r: [14, 8, 16, 11], piso: LADRILHO, moveis: [[16, 8, 'fogareiro'], [15, 8, 'panelas-penduradas'], [16, 11, 'barril'], [14, 11, 'cesto-legumes']] },
        ],
        semPorta: [[0, 2], [1, 3], [2, 4]],
      },
      {
        nome: 'a casa da Áurea',
        w: 18,
        h: 13,
        parede: '#e8d8b8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [6, 1, 12, 6], piso: TABUA_CLARA, moveis: [[6, 1, 'larario'], [12, 1, 'estante'], [6, 6, 'vaso-grande'], [12, 6, 'braseiro'], [8, 4, 'mesa'], [10, 4, 'banco'], [11, 2, 'tapete-azul']] },
          { nome: 'quarto da Áurea', r: [1, 1, 4, 6], piso: TABUA, moveis: [[1, 1, 'cama'], [4, 1, 'comoda'], [1, 6, 'bau-remendado'], [4, 6, 'cesto-roupa'], [2, 3, 'tapete']] },
          {
            nome: 'terraço do céu',
            r: [1, 8, 16, 11],
            piso: PEDRA_CLARA,
            moveis: [[1, 8, 'vasos-mudas'], [16, 8, 'vasos-mudas'], [1, 11, 'cesto-louro'], [4, 11, 'banco-augure'], [7, 11, 'poleiro'], [12, 11, 'vaso-oliveira'], [16, 11, 'regador-mudas'], [5, 8, 'cesto-flores'], [13, 8, 'bebedouro-aves'], [4, 9, 'esteira'], [12, 10, 'tapete'], [8, 10, 'banco']],
          },
          { nome: 'quarto da aprendiz', r: [14, 1, 16, 6], piso: PALHA_VERDE, moveis: [[16, 1, 'cama-palha'], [15, 1, 'lamparina-pendurada'], [16, 6, 'comoda'], [14, 6, 'cesto-penas']] },
        ],
        semPorta: [[1, 2], [3, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 1, x: 8, y: 10 }],
    mover: { 'dentro-augures': { andar: 0, x: 4, y: 4 } },
    olhar: [
      { andar: 0, x: 3, y: 2, texto: 'O mapa do céu, dividido em quatro partes. A Áurea risca nele por onde cada bando passou. Hoje o desenho parece um ponto de interrogação.' },
      { andar: 0, x: 6, y: 2, texto: 'O lítuo, o bastão torto dos áugures. Com ele a Áurea desenha no ar o pedaço do céu que vai ler.' },
      { andar: 0, x: 13, y: 2, texto: 'As galinhas sagradas. Se comem com vontade, o dia vai ser bom. Hoje elas comeram tudo e ainda pediram mais.' },
      { andar: 0, x: 15, y: 9, texto: 'Uma panelinha de mingau no fogareiro. Do lado, um prato para a Áurea e um pratinho para as galinhas.' },
      { andar: 1, x: 9, y: 9, texto: 'Do terraço dá para ver o céu inteiro de Roma, sem telhado na frente. De vez em quando passa um pombo-correio com pressa.' },
      { andar: 1, x: 15, y: 2, texto: 'O quarto da aprendiz. Na parede, desenhos de pássaros feitos com carvão, cada vez mais bonitos.' },
      { andar: 1, x: 7, y: 2, texto: 'O altarzinho da casa, com uma pena branca e um ovo pintado de azul.' },
      { andar: 0, x: 2, y: 10, texto: 'Atrás da pilha de rolos, uma tabuinha escondida: UM DIA EU VI TRÊS ESTRELAS VOANDO JUNTAS. NÃO ERAM PÁSSAROS.', escondida: true },
      {
        andar: 0, x: 1, y: 8, texto: '',
        abrir: { titulo: 'O arquivo dos voos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro do inverno', icone: 'livro', texto: 'Os voos de um inverno inteiro. Quase só corvos. A Áurea anotou: FRIO, FRIO, FRIO, SOL.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pena de águia', icone: 'ave', texto: 'Uma pena de águia enorme. Caiu no terraço num dia em que ninguém esperava.' }, { nome: 'Mapa dos ventos', icone: 'mapa', texto: 'Um mapa com setas para todo lado. Uma seta aponta para o Coliseu e tem um ponto de exclamação.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 4, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Áurea', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Óculos de pedra', icone: 'lupa', texto: 'Uma pedra transparente e lisa. A Áurea olha o céu através dela quando o sol está forte.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Capa de lã', icone: 'capa', texto: 'A capa para as noites frias no terraço. Tem penas grudadas por todo lado.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta antiga', icone: 'pagina', texto: 'Uma carta do mestre dela: O CÉU NÃO MANDA EM NINGUÉM. ELE SÓ CONTA O QUE ESTÁ VINDO.' }] },
        ] },
      },
      {
        andar: 1, x: 1, y: 6, texto: '',
        abrir: { titulo: 'O baú da Áurea', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor bordado com quarenta passarinhos. Um para cada ano de trabalho.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Ovo de pedra', icone: 'pedra', texto: 'Um ovo de pedra, liso e pesado. Ninguém sabe de que pássaro seria.' }] },
        ] },
      },
    ],
  },

  // A CASA DA SIBILA: embaixo a recepção, a oficina dos relógios de água, a sala dos relógios parados e a
  // cozinha; no meio a casa dela e a biblioteca; lá em cima a torre do tempo, com o relógio grande
  'casa-sibila': {
    porta: 10,
    parede: '#d8d4c8',
    escadas: [{ x: 17, y: 1, de: 0, ate: 2 }],
    elevador: { x: 12, y: 8 },
    andares: [
      {
        nome: 'a oficina dos relógios',
        w: 20,
        h: 14,
        parede: '#5a6a8a',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'recepção', r: [7, 8, 13, 12], piso: LADRILHO_AZUL, moveis: [[7, 8, 'banco-espera'], [9, 8, 'clepsidra-grande'], [7, 12, 'vaso-grande'], [8, 12, 'ampulheta-grande'], [13, 12, 'relogios-parede'], [10, 10, 'tapete']] },
          {
            nome: 'oficina',
            r: [1, 1, 18, 6],
            piso: TABUA_ESCURA,
            moveis: [
              [1, 1, 'relogio-agua'], [2, 1, 'relogio-agua'], [3, 1, 'relogio-agua'], [5, 1, 'parede-engrenagens'], [7, 1, 'mesa-relojoeiro'], [8, 1, 'mesa-relojoeiro'], [11, 1, 'pendulo-sibila'], [13, 1, 'engrenagens-caixa'], [15, 1, 'caixa-parafusos'], [18, 1, 'estante'],
              [1, 6, 'clepsidra-quebrada'], [4, 6, 'bancada-engrenagens'], [14, 6, 'mesa-engrenagens'], [15, 6, 'mesa-engrenagens'], [18, 6, 'pilha-sucata'], [5, 4, 'mesa-engrenagens'], [12, 4, 'tapete'], [8, 3, 'esteira'],
            ],
          },
          { nome: 'sala dos relógios parados', r: [1, 8, 5, 12], piso: PEDRA_ESCURA, moveis: [[1, 8, 'relogios-parede'], [5, 8, 'lampada-azul'], [1, 12, 'clepsidra-quebrada'], [5, 12, 'caixa-lembrancas'], [3, 10, 'mesa']] },
          { nome: 'cozinha', r: [15, 8, 18, 12], piso: LADRILHO, moveis: [[18, 8, 'fogao'], [18, 12, 'despensa'], [15, 12, 'tanque-agua'], [17, 10, 'mesa']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa da Sibila',
        w: 20,
        h: 14,
        parede: '#d8d4c8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [7, 5, 13, 12], piso: MOSAICO_AZUL, moveis: [[7, 5, 'estante'], [13, 5, 'larario'], [7, 12, 'vaso-grande'], [13, 12, 'braseiro'], [9, 9, 'mesa-familia'], [9, 10, 'banco'], [7, 8, 'pilha-almofadas'], [10, 7, 'tapete-azul'], [11, 11, 'relogio-agua']] },
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA, moveis: [[1, 1, 'vaso-grande'], [5, 1, 'lamparina-pendurada'], [9, 1, 'relogios-parede'], [13, 1, 'banco'], [1, 3, 'vaso-papiro'], [7, 3, 'tocheiro'], [13, 3, 'cesto-flores'], [6, 2, 'tapete'], [12, 2, 'tapete-azul']] },
          { nome: 'quarto da Sibila', r: [1, 5, 5, 12], piso: TABUA_CLARA, moveis: [[1, 5, 'cama'], [5, 5, 'comoda'], [1, 9, 'estante'], [5, 9, 'cesto-roupa'], [1, 12, 'bau-remendado'], [3, 12, 'clepsidra-grande'], [5, 12, 'espelho-bronze'], [3, 9, 'tapete']] },
          { nome: 'biblioteca', r: [15, 5, 18, 12], piso: TABUA_MEL, moveis: [[15, 5, 'estante-alta'], [18, 5, 'estante-alta'], [16, 8, 'mesa-leitura'], [18, 9, 'lamparina-copista'], [17, 10, 'tapete'], [15, 12, 'caixote-livros'], [18, 12, 'pilha-rolos']] },
        ],
        semPorta: [[0, 2], [0, 3]],
      },
      {
        nome: 'a torre do tempo',
        w: 20,
        h: 14,
        parede: '#e8e4dc',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'sala do relógio grande', r: [7, 5, 13, 12], piso: MARMORE, moveis: [[7, 5, 'clepsidra-grande'], [8, 5, 'pendulo-sibila'], [11, 5, 'relogios-parede'], [13, 5, 'parede-engrenagens'], [7, 9, 'banco'], [9, 8, 'relogio-agua'], [10, 10, 'tapete'], [7, 12, 'engrenagens-caixa'], [13, 12, 'ampulheta-grande']] },
          { nome: 'patamar', r: [1, 1, 18, 3], piso: PEDRA_CLARA, moveis: [[1, 1, 'lampada-azul'], [5, 1, 'vaso-grande'], [9, 1, 'relogios-parede'], [13, 1, 'lamparina-pendurada'], [1, 3, 'banco'], [7, 3, 'vaso-oliveira'], [13, 3, 'cesto-flores'], [8, 2, 'esteira'], [12, 2, 'tapete']] },
          { nome: 'sala das horas da noite', r: [1, 5, 5, 12], piso: LADRILHO_AZUL, moveis: [[1, 5, 'mapa-estrelas'], [5, 5, 'globo-celeste'], [1, 9, 'ampulheta-grande'], [5, 9, 'lampada-bronze'], [3, 9, 'mesa-calculos'], [3, 11, 'tapete-azul'], [1, 12, 'banco-augure'], [5, 12, 'estante']] },
          { nome: 'depósito das peças', r: [15, 5, 18, 12], piso: PEDRA_ESCURA, moveis: [[15, 5, 'caixa-parafusos'], [18, 5, 'pilha-sucata'], [17, 9, 'clepsidra-quebrada'], [16, 10, 'esteira'], [15, 12, 'engrenagens-caixa'], [18, 12, 'bau-pecas']] },
        ],
        semPorta: [[0, 2], [0, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 5 }],
    sentar: [{ andar: 1, x: 9, y: 10 }],
    mover: { 'dentro-casa-sibila': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 11, y: 2, texto: 'O pêndulo da Sibila balança devagar. Ela diz que é o único relógio de Roma que o Censor nunca pediu para ver.' },
      { andar: 0, x: 7, y: 2, texto: 'A mesa do relojoeiro, cheia de peças miúdas. Cada uma tem um lugar desenhado na madeira. Uma rodinha está fora do lugar, de propósito.' },
      { andar: 0, x: 3, y: 9, texto: 'A sala dos relógios parados. Cada um parou numa hora diferente. Embaixo de cada um, um papelzinho: O DIA EM QUE ALGUÉM FOI EMBORA.' },
      { andar: 0, x: 9, y: 9, texto: 'O relógio grande da recepção. Tem um aviso pendurado: AQUI A HORA É A CERTA. NÃO ACEITAMOS RECLAMAÇÃO DO PALÁCIO.' },
      { andar: 1, x: 10, y: 9, texto: 'A mesa da Sibila. Uma xícara de chá frio e uma tabuinha com uma conta enorme, que termina com um ponto de interrogação.' },
      { andar: 1, x: 16, y: 9, texto: 'Um livro aberto sobre relógios de sol, de água e de areia. Na margem, a Sibila escreveu: E O RELÓGIO DO CORAÇÃO?' },
      { andar: 2, x: 9, y: 9, texto: 'O relógio maior da casa. Quando ele pinga, todos os outros da casa pingam junto, um segundo depois.' },
      { andar: 2, x: 3, y: 6, texto: 'O mapa das estrelas, com as horas da noite marcadas em cada uma. Três estrelas estão circuladas com tinta azul.' },
      { andar: 2, x: 16, y: 9, texto: 'Dentro do relógio quebrado, enrolado bem fininho: um papel com uma hora escrita e a palavra AGORA. Ninguém sabe que hora é essa.', escondida: true },
      {
        andar: 0, x: 18, y: 1, texto: '',
        abrir: { titulo: 'A estante da oficina', tipo: 'estante', cor: '#3a4a6a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rodinha dentada', icone: 'engrenagem', texto: 'Uma rodinha de bronze com um dente a menos. É a que faz os relógios do Censor adiantarem.' }] },
          { nome: 'no meio', itens: [{ nome: 'Lista de consertos', icone: 'pagina', texto: 'TERMAS: ATRASADO. FÓRUM: ADIANTADO. COLISEU: PARADO HÁ SETE DIAS. Do lado: NÃO CONSERTAR AINDA.' }, { nome: 'Gota de vidro', icone: 'gota', texto: 'Uma gota de vidro azul. A Sibila usa para ver se a água do relógio está limpa.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Ferramentas', icone: 'mao', texto: 'Pinças, agulhas e um martelinho do tamanho de um dedo.' }] },
        ] },
      },
      {
        andar: 1, x: 5, y: 5, texto: '',
        abrir: { titulo: 'A cômoda da Sibila', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Ampulheta pequena', icone: 'relogio', texto: 'Uma ampulheta do tamanho de um polegar. Demora exatamente o tempo de um suspiro.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Véu azul', icone: 'capa', texto: 'O véu que ela usa para ir ao Oráculo. Cheira a fumaça e a óleo velho.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta sem data', icone: 'pagina', texto: 'Uma carta que diz: QUANDO VOCÊ LER ISSO, JÁ VAI SER TARDE OU CEDO. NUNCA NA HORA.' }] },
        ] },
      },
      {
        andar: 0, x: 18, y: 12, texto: '',
        abrir: { titulo: 'A despensa da Sibila', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Chá de hortelã', icone: 'folha', texto: 'Folhas de hortelã secas. A Sibila toma uma xícara a cada hora cheia.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Biscoitos', icone: 'saco', texto: 'Biscoitos redondos como mostradores. Cada um tem doze furinhos.' }] },
        ] },
      },
    ],
  },

  // O VIVEIRO DO PALÁCIO: embaixo a entrada, o aviário grande, a sala do tratador e a enfermaria das aves;
  // em cima a casa do tratador e a varanda onde os passarinhos tomam sol
  viveiro: {
    porta: 9,
    parede: '#e8e0c8',
    escadas: [{ x: 2, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o viveiro',
        w: 19,
        h: 13,
        parede: '#7a5a3a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'entrada', r: [7, 9, 11, 11], piso: PALHA, moveis: [[7, 9, 'cesto-penas'], [11, 9, 'vaso-grande'], [7, 11, 'banco'], [11, 11, 'sementes-saquinhos']] },
          {
            nome: 'aviário',
            r: [1, 1, 17, 7],
            piso: PALHA_VERDE,
            moveis: [
              [4, 1, 'gaiola-grande'], [5, 1, 'gaiola-grande'], [8, 1, 'poleiro'], [11, 1, 'ninhos-pombo'], [14, 1, 'gaiola-grande'], [17, 1, 'poleiro'], [1, 4, 'bebedouro-aves'], [17, 4, 'ninho-palha'], [1, 7, 'saco-milho'],
              [5, 7, 'vaso-oliveira'], [13, 7, 'vasos-mudas'], [17, 7, 'sementes-aves'], [5, 4, 'poleiro'], [13, 4, 'gaiola-pombos'], [9, 4, 'bebedouro-aves'], [3, 5, 'feno'], [11, 6, 'esteira'], [15, 3, 'balde-agua'],
            ],
          },
          { nome: 'sala do tratador', r: [1, 9, 5, 11], piso: TABUA, moveis: [[1, 9, 'escrivaninha'], [3, 9, 'estante'], [1, 11, 'balde-agua'], [3, 11, 'cesto-roupa']] },
          { nome: 'enfermaria das aves', r: [13, 9, 17, 11], piso: LADRILHO_VERDE, moveis: [[15, 9, 'mesa'], [17, 9, 'gaiola-pombos'], [17, 11, 'frascos-remedio'], [13, 11, 'ninho-palha']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa do tratador',
        w: 19,
        h: 13,
        parede: '#e8e0c8',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'patamar', r: [1, 1, 7, 4], piso: TABUA_CLARA, moveis: [[5, 1, 'lamparina-pendurada'], [7, 1, 'vaso-grande'], [1, 4, 'banco'], [7, 4, 'cesto-flores']] },
          { nome: 'sala', r: [9, 1, 17, 4], piso: MOSAICO, moveis: [[9, 1, 'larario'], [12, 1, 'gaiola-pombos'], [17, 1, 'estante'], [9, 4, 'vaso-papiro'], [17, 4, 'braseiro'], [12, 3, 'mesa-familia'], [15, 2, 'tapete']] },
          { nome: 'quarto', r: [1, 6, 7, 11], piso: TABUA, moveis: [[1, 6, 'cama'], [3, 6, 'comoda'], [7, 6, 'cesto-roupa'], [1, 9, 'gaiola-pombos'], [1, 11, 'bau-remendado'], [7, 11, 'espelho-bronze'], [4, 9, 'tapete-azul']] },
          {
            nome: 'varanda dos passarinhos',
            r: [9, 6, 17, 11],
            piso: PEDRA,
            moveis: [[9, 6, 'poleiro'], [11, 6, 'cesto-penas'], [15, 6, 'varal-dentro'], [17, 6, 'vasos-mudas'], [10, 10, 'banco'], [12, 11, 'bebedouro-aves'], [14, 11, 'regador-mudas'], [17, 11, 'vaso-girassol'], [13, 9, 'esteira'], [16, 9, 'ninho-palha']],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 1, x: 10, y: 10 }],
    mover: { 'dentro-viveiro': { andar: 0, x: 4, y: 2 } },
    olhar: [
      { andar: 0, x: 11, y: 2, texto: 'Os ninhos na parede. Cada um tem um ovinho ou dois. Num deles, alguém pôs uma pedrinha redonda, e a mãe está chocando a pedra também.' },
      { andar: 0, x: 9, y: 5, texto: 'O bebedouro do meio. Os passarinhos tomam banho nele e espirram água em quem passa.' },
      { andar: 0, x: 15, y: 10, texto: 'A enfermaria das aves. Um pardal com a asa enfaixada olha para você muito sério.' },
      { andar: 0, x: 2, y: 10, texto: 'A escrivaninha do tratador. Ele anota o nome de cada passarinho. O que só canta se chama PERGUNTA.' },
      { andar: 1, x: 12, y: 2, texto: 'A gaiola da sala está aberta. O pombo de dentro não vai embora. Ele mora aqui porque quer.' },
      { andar: 1, x: 13, y: 8, texto: 'Da varanda se vê o jardim do Estádio. De manhã, o tratador solta os passarinhos aqui para tomar sol.' },
      { andar: 1, x: 4, y: 8, texto: 'O quarto do tratador tem penas por todo lado. Até no travesseiro.' },
      { andar: 1, x: 16, y: 8, texto: 'Dentro do ninho de palha, um apito de madeira em forma de passarinho. Soprando, ele canta igualzinho ao pássaro que só canta.', escondida: true },
      {
        andar: 0, x: 3, y: 9, texto: '',
        abrir: { titulo: 'A estante do tratador', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro das aves', icone: 'livro', texto: 'O livro com o desenho de cada ave do palácio. Algumas páginas têm penas coladas.' }] },
          { nome: 'no meio', itens: [{ nome: 'Alpiste', icone: 'saco', texto: 'Um saquinho de alpiste misturado com sementes de girassol. O favorito de todos.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Luva grossa', icone: 'mao', texto: 'Uma luva de couro grosso, cheia de bicadas. Para segurar o falcão do palácio.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 6, texto: '',
        abrir: { titulo: 'A cômoda do tratador', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Apito', icone: 'som', texto: 'O apito de chamar os pombos. Um assobio curto: COMIDA. Dois: PARA CASA.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pena azul', icone: 'ave', texto: 'Uma pena azul de um pássaro que ninguém em Roma conhece. Veio de longe, num navio.' }] },
        ] },
      },
    ],
  },

  // A ESCOLA DE MÚSICA DE APOLO: embaixo a recepção, a sala das flautas, a dos tambores, o guarda-instrumentos e
  // a copa; no meio as salas de aula (a harpa, o coro, o ensaio e a sala do mestre); em cima o terraço, o
  // dormitório dos alunos, a sala de copiar partituras e o quarto que espera a Eco
  'escola-musica': {
    porta: 11,
    parede: '#f0e4cc',
    escadas: [{ x: 20, y: 1, de: 0, ate: 2 }],
    elevador: { x: 14, y: 9 },
    andares: [
      {
        nome: 'a entrada e as flautas',
        w: 22,
        h: 15,
        parede: '#a0603a',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'recepção', r: [8, 9, 14, 13], piso: TABUA_MEL, moveis: [[8, 9, 'banco-espera'], [12, 9, 'caixa-musica'], [8, 12, 'estandarte'], [8, 13, 'vaso-grande'], [14, 13, 'partituras-parede'], [10, 11, 'tapete']] },
          {
            nome: 'sala das flautas',
            r: [1, 1, 10, 7],
            piso: TABUA_CLARA,
            moveis: [[1, 1, 'estante-flautas'], [2, 1, 'estante-flautas'], [5, 1, 'partituras-parede'], [8, 1, 'harpa'], [10, 1, 'busto-poeta'], [1, 4, 'pilha-almofadas'], [4, 4, 'mesa-mestre'], [7, 3, 'tapete'], [6, 5, 'tapete-azul'], [1, 7, 'bancos-alunos'], [4, 7, 'bancos-alunos'], [10, 7, 'vaso-grande']],
          },
          {
            nome: 'sala dos tambores',
            r: [12, 1, 20, 7],
            piso: TABUA_ESCURA,
            moveis: [[12, 1, 'tambores-musica'], [13, 1, 'tambores-musica'], [16, 1, 'cimbalos'], [18, 1, 'trombeta-parede'], [15, 4, 'tapete'], [18, 4, 'pilha-almofadas'], [16, 6, 'esteira'], [12, 7, 'tambores-musica'], [17, 7, 'banco-comprido'], [20, 7, 'caixa-musica']],
          },
          { nome: 'guarda-instrumentos', r: [1, 9, 6, 13], piso: TABUA, moveis: [[1, 9, 'estante-alta'], [6, 9, 'bau-pecas'], [1, 11, 'tambores-musica'], [3, 11, 'esteira'], [1, 13, 'harpa'], [6, 13, 'caixote-livros']] },
          { nome: 'copa dos alunos', r: [16, 9, 20, 13], piso: LADRILHO, moveis: [[17, 9, 'cesto-paes'], [20, 9, 'fogareiro'], [18, 11, 'mesa'], [16, 13, 'barril'], [20, 13, 'despensa']] },
        ],
        semPorta: [[0, 2], [1, 3], [2, 4]],
      },
      {
        nome: 'as salas de aula',
        w: 22,
        h: 15,
        parede: '#8a6440',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sala da harpa', r: [8, 9, 14, 13], piso: MOSAICO_SOL, moveis: [[8, 9, 'harpa'], [10, 9, 'harpa'], [11, 11, 'tapete-azul'], [8, 13, 'estante-flautas'], [12, 13, 'partituras-parede'], [14, 13, 'banco']] },
          { nome: 'corredor', r: [1, 1, 20, 3], piso: TABUA, moveis: [[1, 1, 'busto-poeta'], [5, 1, 'lamparina-pendurada'], [9, 1, 'partituras-parede'], [13, 1, 'vaso-grande'], [16, 1, 'banco-espera'], [1, 3, 'vaso-papiro'], [7, 3, 'tocheiro'], [15, 3, 'cesto-flores'], [5, 2, 'tapete'], [14, 2, 'tapete-azul']] },
          { nome: 'sala do coro', r: [1, 5, 6, 13], piso: TABUA_CLARA, moveis: [[1, 5, 'bancos-alunos'], [2, 5, 'bancos-alunos'], [5, 5, 'estante'], [1, 9, 'bancos-alunos'], [3, 9, 'tapete'], [6, 8, 'mesa-mestre'], [4, 12, 'caixa-musica'], [1, 13, 'pilha-almofadas'], [6, 13, 'vaso-grande']] },
          { nome: 'sala do mestre', r: [16, 5, 20, 13], piso: TABUA_VINHO, moveis: [[16, 5, 'escrivaninha'], [20, 5, 'cama'], [16, 9, 'partituras-parede'], [18, 9, 'tapete'], [20, 9, 'harpa'], [16, 13, 'bau-remendado'], [18, 13, 'comoda'], [20, 13, 'estante']] },
          { nome: 'sala de ensaio', r: [8, 5, 14, 7], piso: XADREZ_ESCURO, moveis: [[8, 5, 'cortina-ensaio'], [14, 5, 'tambores-musica'], [8, 7, 'cimbalos'], [14, 7, 'estante-flautas']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
      {
        nome: 'os quartos dos alunos',
        w: 22,
        h: 15,
        parede: '#c8c0b0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'terraço do ensaio', r: [8, 9, 14, 13], piso: PEDRA_CLARA, moveis: [[8, 9, 'vasos-mudas'], [10, 9, 'vaso-girassol'], [11, 11, 'esteira'], [8, 13, 'banco'], [12, 13, 'harpa'], [14, 13, 'vaso-oliveira']] },
          { nome: 'patamar', r: [1, 1, 20, 3], piso: PEDRA, moveis: [[1, 1, 'vaso-grande'], [5, 1, 'lampada-bronze'], [9, 1, 'estandarte'], [13, 1, 'banco'], [16, 1, 'lamparina-pendurada'], [1, 3, 'cesto-flores'], [7, 3, 'vaso-papiro'], [15, 3, 'tocheiro'], [6, 2, 'tapete'], [13, 2, 'esteira']] },
          { nome: 'dormitório dos alunos', r: [1, 5, 6, 13], piso: TABUA_MEL, moveis: [[1, 5, 'beliche'], [5, 5, 'beliche'], [1, 9, 'beliche'], [3, 9, 'tapete-azul'], [6, 8, 'comoda'], [1, 13, 'bau-viajante'], [4, 13, 'estante-flautas'], [6, 13, 'cesto-roupa']] },
          { nome: 'quarto da Eco', r: [16, 5, 20, 13], piso: TABUA_CLARA, moveis: [[16, 5, 'cama-crianca'], [20, 5, 'comoda'], [16, 9, 'janela-noite'], [18, 9, 'tapete'], [20, 9, 'estante-flautas'], [16, 13, 'caixa-lembrancas'], [18, 13, 'bau-remendado'], [20, 13, 'cesto-brinquedos']] },
          { nome: 'sala das partituras', r: [8, 5, 14, 7], piso: TABUA_ESCURA, moveis: [[8, 5, 'mesa-copista'], [14, 5, 'prateleira-tinteiros'], [8, 7, 'pilha-rolos'], [14, 7, 'penas-escrever']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
    ],
    camas: [{ andar: 1, x: 20, y: 5 }],
    sentar: [{ andar: 0, x: 8, y: 9 }, { andar: 2, x: 13, y: 1 }],
    mover: { 'dentro-escola-musica': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 4, y: 5, texto: 'A mesa do mestre de flauta. Uma tabuinha com a lição do dia: TOQUE A PERGUNTA. DEPOIS, TOQUE A RESPOSTA. DEPOIS, TOQUE OUTRA PERGUNTA.' },
      { andar: 0, x: 15, y: 2, texto: 'Os tambores da escola. O maior tem um remendo de couro. Diz a lenda que foi furado por uma batida forte demais.' },
      { andar: 0, x: 12, y: 10, texto: 'A caixinha de música da recepção. Ela toca três notas e para. Ninguém sabe como é o resto da música.' },
      { andar: 1, x: 9, y: 10, texto: 'As duas harpas da sala. Uma tem todas as cordas. A outra tem só sete, e soa mais bonita.' },
      { andar: 1, x: 3, y: 8, texto: 'A sala do coro. No quadro, a letra de uma canção sem palavras: só LA, LA, LA. A Lei não tem o que proibir.' },
      { andar: 1, x: 17, y: 6, texto: 'A escrivaninha do mestre. Uma carta pela metade para um aluno que foi embora. Termina em: VOLTE QUANDO QUISER, A PORTA NÃO TEM TRANCA.' },
      { andar: 2, x: 18, y: 10, texto: 'O quarto da Eco. A cama está feita e a flauta pequena está em cima do travesseiro, esperando.' },
      { andar: 2, x: 3, y: 10, texto: 'O dormitório dos alunos. Cada beliche tem um nome riscado e um desenho de instrumento.' },
      { andar: 2, x: 11, y: 10, texto: 'Do terraço se ouve a cidade inteira: martelos, pombos, sinos. O mestre diz que isso também é música.' },
      { andar: 2, x: 17, y: 12, texto: 'Dentro da caixa de lembranças, uma partitura com uma música inteira. No alto: A MÚSICA PROIBIDA. Embaixo, em letra de criança: É A MAIS BONITA.', escondida: true },
      {
        andar: 0, x: 1, y: 9, texto: '',
        abrir: { titulo: 'O armário dos instrumentos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Flauta dupla', icone: 'som', texto: 'Uma flauta com dois canos. Tocando os dois juntos, parece que são duas pessoas conversando.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pandeiro', icone: 'tambor', texto: 'Um pandeiro com guizos de bronze. Faltam dois guizos.' }, { nome: 'Cordas de harpa', icone: 'corda', texto: 'Um rolo de cordas de tripa, para trocar as que arrebentam.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Sino pequeno', icone: 'sino', texto: 'O sino do fim da aula. Os alunos dizem que é o instrumento mais bonito da escola.' }] },
        ] },
      },
      {
        andar: 1, x: 18, y: 13, texto: '',
        abrir: { titulo: 'A cômoda do mestre', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lista de alunos', icone: 'pagina', texto: 'Os alunos da escola. O nome do Calisto tem uma estrelinha do lado.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Túnica de concerto', icone: 'capa', texto: 'A túnica bordada de dourado que o mestre usava nos concertos do palácio. Faz tempo que não sai da gaveta.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Lira quebrada', icone: 'peca', texto: 'Os pedaços de uma lira pequena. Ele guarda para consertar um dia.' }] },
        ] },
      },
      {
        andar: 0, x: 20, y: 13, texto: '',
        abrir: { titulo: 'A despensa da copa', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Mel', icone: 'gota', texto: 'Mel para a garganta dos cantores. Tem um aviso: SÓ ANTES DO ENSAIO.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Pão doce', icone: 'saco', texto: 'Pãezinhos de mel. O mestre dá um para quem tocar sem errar.' }] },
        ] },
      },
    ],
  },

  // A CASA DOS AFRESCOS: embaixo o vestíbulo, a galeria grande das pinturas, o ateliê e o depósito das tintas;
  // em cima a casa do Mirão, com a sala, o quarto, a cozinha e a sala dos esboços
  afrescos: {
    porta: 10,
    parede: '#c84a3a',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a galeria',
        w: 20,
        h: 14,
        parede: '#c84a3a',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'vestíbulo', r: [7, 9, 13, 12], piso: MOSAICO, moveis: [[7, 9, 'banco-espera'], [13, 9, 'vaso-grande'], [7, 12, 'pedestal'], [13, 12, 'busto-poeta'], [10, 10, 'tapete']] },
          {
            nome: 'galeria',
            r: [1, 1, 18, 7],
            piso: MARMORE,
            moveis: [
              [1, 1, 'afresco'], [2, 1, 'afresco'], [3, 1, 'afresco'], [6, 1, 'afresco'], [7, 1, 'afresco'], [8, 1, 'afresco'], [12, 1, 'afresco'], [13, 1, 'afresco'], [14, 1, 'afresco'],
              [1, 4, 'diva'], [6, 4, 'diva'], [9, 4, 'tapete'], [12, 4, 'banco-marmore'], [18, 4, 'banco-marmore'], [9, 6, 'escada-pintor'], [1, 7, 'pedestal'], [5, 7, 'estatua-maos'], [15, 7, 'pedestal-vazio'], [18, 7, 'vaso-grande'],
            ],
          },
          { nome: 'ateliê', r: [1, 9, 5, 12], piso: TERRA, moveis: [[1, 9, 'mesa-pintura'], [3, 9, 'potes-tinta'], [3, 11, 'esteira'], [1, 12, 'esbocos-chao'], [5, 12, 'escada-pintor']] },
          { nome: 'depósito das tintas', r: [15, 9, 18, 12], piso: PEDRA_ESCURA, moveis: [[16, 9, 'tina-cal'], [18, 9, 'potes-tinta-preta'], [15, 12, 'baldes-cal'], [18, 12, 'caldeirao-tinta']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa do Mirão',
        w: 20,
        h: 14,
        parede: '#e0c8a8',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'patamar', r: [12, 1, 18, 4], piso: TABUA, moveis: [[12, 1, 'vaso-grande'], [15, 1, 'lamparina-pendurada'], [12, 4, 'banco'], [18, 4, 'cesto-flores']] },
          { nome: 'sala', r: [1, 1, 10, 4], piso: MOSAICO_SOL, moveis: [[1, 1, 'estante'], [4, 1, 'afresco'], [5, 1, 'afresco'], [10, 1, 'larario'], [1, 4, 'braseiro'], [7, 3, 'mesa'], [6, 4, 'banco'], [3, 2, 'tapete-azul']] },
          { nome: 'quarto', r: [1, 6, 7, 12], piso: TABUA_CLARA, moveis: [[1, 6, 'cama'], [3, 6, 'comoda'], [7, 6, 'cesto-roupa'], [1, 9, 'estante'], [4, 9, 'tapete'], [7, 9, 'escada-pintor'], [1, 12, 'bau-remendado'], [7, 12, 'espelho-bronze']] },
          { nome: 'cozinha', r: [9, 6, 13, 12], piso: LADRILHO, moveis: [[10, 6, 'fogao'], [13, 6, 'panelas-penduradas'], [9, 9, 'barril'], [11, 9, 'mesa-familia'], [9, 12, 'cesto-legumes'], [13, 12, 'despensa']] },
          { nome: 'sala dos esboços', r: [15, 6, 18, 12], piso: TABUA_ESCURA, moveis: [[15, 6, 'esbocos-chao'], [18, 6, 'mesa-pintura'], [16, 9, 'esteira'], [15, 12, 'pilha-rolos'], [18, 12, 'potes-tinta']] },
        ],
        semPorta: [[0, 3], [2, 3], [3, 4]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 0, x: 12, y: 4 }],
    mover: { 'dentro-afrescos': { andar: 0, x: 7, y: 2 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'O primeiro afresco: o Tibre, com barquinhos e um pescador dormindo. Alguém desenhou um peixe roubando a isca dele.' },
      { andar: 0, x: 13, y: 2, texto: 'O afresco das Termas, cheio de gente conversando no vapor. Cada boca está aberta. Ninguém está calado.' },
      { andar: 0, x: 15, y: 6, texto: 'Um pedestal vazio. A plaquinha diz: O PRÓXIMO. O Mirão diz que está esperando alguém que mereça.' },
      { andar: 0, x: 3, y: 10, texto: 'O ateliê do Mirão. Pincéis de pelo de cabra e potes de tinta feita de terra, de flor e de carvão.' },
      { andar: 0, x: 17, y: 10, texto: 'O depósito das tintas. Tem um balde enorme de tinta cinza, ainda fechado. Em cima, alguém escreveu: NÃO.' },
      { andar: 1, x: 4, y: 2, texto: 'Na sala, um afresco pequeno: uma mulher rindo. É a única pintura da casa que não tem cinza por cima.' },
      { andar: 1, x: 16, y: 8, texto: 'Os esboços espalhados no chão. São rostos da cidade: o padeiro, a costureira, um gladiador de cabelo curto.' },
      { andar: 1, x: 11, y: 8, texto: 'Na mesa da cozinha, um prato com restos de tinta. O Mirão às vezes esquece e come com o pincel do lado.' },
      { andar: 0, x: 8, y: 6, texto: 'Bem embaixo da escada de pintor, num cantinho da parede, um desenho pequeno de três estrelas. A tinta é nova.', escondida: true },
      {
        andar: 1, x: 3, y: 6, texto: '',
        abrir: { titulo: 'A cômoda do Mirão', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pincel fino', icone: 'mao', texto: 'O pincel mais fino da casa, de um pelo só. Para pintar cílios.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Recibo', icone: 'moeda', texto: 'O recibo da tinta cinza. A MAIS BARATA QUE TIVER, está escrito na letra do Mirão.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Retrato', icone: 'quadro', texto: 'Um retratinho da mesma mulher do afresco da sala. Atrás: PARA LEMBRAR COMO É RIR.' }] },
        ] },
      },
      {
        andar: 1, x: 1, y: 9, texto: '',
        abrir: { titulo: 'A estante do quarto', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro das cores', icone: 'livro', texto: 'Um livro com cem tons de vermelho. A página do cinza foi arrancada.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pigmento azul', icone: 'gota', texto: 'Um pó azul caríssimo, que vem do outro lado do mar. Só um saquinho.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 13, y: 12, texto: '',
        abrir: { titulo: 'A despensa do Mirão', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Ovos', icone: 'gota', texto: 'Ovos. Metade é para comer, metade é para misturar com a tinta.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Um pão com uma mancha verde. É tinta, não mofo. Provavelmente.' }] },
        ] },
      },
    ],
  },

  // AS COZINHAS DO PALÁCIO: embaixo a copa, a cozinha grande, a despensa e a sala de lavar; no meio o salão do
  // banquete, a sala dos vinhos e a dos músicos; em cima os quartos dos cozinheiros e a sala do garum
  'cozinha-palacio': {
    porta: 11,
    parede: '#d4bc98',
    escadas: [{ x: 20, y: 1, de: 0, ate: 2 }],
    elevador: { x: 9, y: 9 },
    andares: [
      {
        nome: 'as cozinhas',
        w: 22,
        h: 15,
        parede: '#b06a48',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'copa', r: [8, 9, 14, 13], piso: LADRILHO, moveis: [[12, 9, 'banco-espera'], [14, 9, 'mesa-pratos'], [12, 11, 'tapete'], [8, 12, 'pratos-barro'], [8, 13, 'cesto-paes'], [14, 13, 'balcao-potes']] },
          {
            nome: 'cozinha grande',
            r: [1, 1, 20, 7],
            piso: TERRA_ESCURA,
            moveis: [
              [1, 1, 'grelha'], [2, 1, 'grelha'], [4, 1, 'fogao'], [5, 1, 'fogao'], [7, 1, 'forno-pedra'], [9, 1, 'panelas-penduradas'], [10, 1, 'panelas-penduradas'], [13, 1, 'forno-pao'], [15, 1, 'caldeirao'], [17, 1, 'pilha-lenha'],
              [1, 4, 'mesa-massa'], [5, 4, 'mesa-sova'], [6, 4, 'mesa-sova'], [10, 4, 'tapete'], [14, 4, 'mesa-banquete'], [15, 4, 'mesa-banquete'], [18, 4, 'pilao'],
              [1, 7, 'sacos-farinha'], [5, 7, 'cesto-legumes'], [8, 7, 'anforas-garum'], [14, 7, 'tanque-agua'], [20, 7, 'balde-agua'],
            ],
          },
          { nome: 'despensa', r: [1, 9, 6, 13], piso: TERRA, moveis: [[1, 9, 'anforas-garum'], [2, 9, 'anforas-vinho'], [6, 9, 'despensa'], [3, 11, 'cesto-uvas'], [1, 13, 'sacos-grao'], [4, 13, 'barril'], [6, 13, 'peixes-pendurados']] },
          { nome: 'sala de lavar', r: [16, 9, 20, 13], piso: LADRILHO_AZUL, moveis: [[16, 9, 'tanque-lavar'], [20, 9, 'tanque-lavar'], [18, 11, 'balde-agua'], [16, 13, 'pratos-barro'], [20, 13, 'pilha-toalhas']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'o salão do banquete',
        w: 22,
        h: 15,
        parede: '#e8dcc4',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'antessala', r: [8, 9, 14, 13], piso: MARMORE, moveis: [[12, 9, 'banco-espera'], [14, 9, 'pedestal'], [12, 11, 'tapete-azul'], [8, 12, 'busto-poeta'], [8, 13, 'vaso-grande'], [14, 13, 'vaso-grande']] },
          {
            nome: 'salão do banquete',
            r: [1, 1, 20, 7],
            piso: MOSAICO,
            moveis: [
              [1, 1, 'estatua-ninfa'], [10, 1, 'harpa'], [1, 7, 'vaso-grande'], [20, 7, 'vaso-grande'], [10, 4, 'tapete'], [11, 4, 'tapete'],
              [4, 3, 'leito-mesa'], [6, 3, 'leito-mesa'], [8, 3, 'leito-mesa'], [13, 3, 'leito-mesa'], [15, 3, 'leito-mesa'], [17, 3, 'leito-mesa'],
              [4, 4, 'mesa-banquete'], [5, 4, 'mesa-banquete'], [6, 4, 'mesa-banquete'], [7, 4, 'mesa-banquete'], [8, 4, 'mesa-banquete'], [13, 4, 'mesa-banquete'], [14, 4, 'mesa-banquete'], [15, 4, 'mesa-banquete'], [16, 4, 'mesa-banquete'], [17, 4, 'mesa-banquete'],
              [4, 5, 'leito-mesa'], [6, 5, 'leito-mesa'], [8, 5, 'leito-mesa'], [13, 5, 'leito-mesa'], [15, 5, 'leito-mesa'], [17, 5, 'leito-mesa'],
            ],
          },
          { nome: 'sala dos vinhos', r: [1, 9, 6, 13], piso: TABUA_VINHO, moveis: [[1, 9, 'barris-vinho'], [2, 9, 'barris-vinho'], [6, 9, 'quadro-vinhos'], [3, 11, 'tapete'], [1, 13, 'anforas-vinho'], [6, 13, 'balcao-degustacao']] },
          { nome: 'sala dos músicos', r: [16, 9, 20, 13], piso: TABUA_MEL, moveis: [[16, 9, 'harpa'], [20, 9, 'tambores-musica'], [18, 11, 'pilha-almofadas'], [16, 13, 'estante-flautas'], [20, 13, 'banco-comprido']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'os quartos dos cozinheiros',
        w: 22,
        h: 15,
        parede: '#7a5040',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sala comum', r: [8, 9, 14, 13], piso: TABUA, moveis: [[12, 9, 'lamparina-pendurada'], [14, 9, 'barril'], [12, 11, 'esteira'], [8, 12, 'cesto-roupa'], [8, 13, 'mesa-dados'], [14, 13, 'banco']] },
          { nome: 'corredor', r: [1, 1, 20, 3], piso: TABUA_CLARA, moveis: [[1, 1, 'vaso-grande'], [5, 1, 'lamparina-pendurada'], [9, 1, 'pilha-toalhas'], [13, 1, 'cesto-roupa'], [16, 1, 'banco'], [1, 3, 'barril'], [7, 3, 'tocheiro'], [15, 3, 'vaso-papiro'], [5, 2, 'tapete'], [14, 2, 'esteira']] },
          { nome: 'quarto do Apício', r: [1, 5, 6, 13], piso: TABUA_ESCURA, moveis: [[1, 5, 'cama-grande'], [5, 5, 'comoda'], [6, 6, 'braseiro'], [1, 9, 'escrivaninha'], [3, 9, 'tapete-azul'], [6, 8, 'espelho-bronze'], [1, 13, 'bau-viajante'], [4, 13, 'cesto-ervas'], [6, 13, 'estante']] },
          { nome: 'sala do garum', r: [16, 5, 20, 13], piso: TERRA_ESCURA, moveis: [[16, 5, 'anforas-garum'], [17, 5, 'anforas-garum'], [20, 5, 'gaveta-lacrada'], [16, 9, 'sacos-grao'], [18, 9, 'mesa-oficina'], [20, 9, 'potes-ervas'], [18, 12, 'balanca-grande'], [16, 13, 'barril'], [20, 13, 'peixes-pendurados']] },
          { nome: 'quarto dos ajudantes', r: [8, 5, 14, 7], piso: PALHA, moveis: [[8, 5, 'beliche'], [10, 5, 'lamparina-pendurada'], [14, 5, 'beliche'], [8, 7, 'bau-remendado'], [14, 7, 'cesto-roupa']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
    ],
    camas: [{ andar: 2, x: 1, y: 5 }],
    sentar: [{ andar: 1, x: 4, y: 5 }],
    mover: { 'dentro-cozinha-palacio': { andar: 1, x: 10, y: 2 } },
    olhar: [
      { andar: 0, x: 3, y: 2, texto: 'As grelhas do palácio, enormes. Já assaram um boi inteiro. Hoje assam três pães.' },
      { andar: 0, x: 15, y: 2, texto: 'O caldeirão da sopa. Dentro, água, uma cebola e um nabo. O Apício olha para ele com saudade de outros tempos.' },
      { andar: 0, x: 8, y: 6, texto: 'As ânforas de garum, o molho de peixe. Tem cheiro de mar e de coisa velha. O Apício diz que é o cheiro do sabor.' },
      { andar: 0, x: 18, y: 10, texto: 'A sala de lavar. Pilhas de pratos limpos que ninguém usa. O ajudante lava assim mesmo, todo dia.' },
      { andar: 1, x: 10, y: 6, texto: 'O salão do banquete. Os sofás de comer deitado estão cobertos de pano, para não pegar poeira.' },
      { andar: 1, x: 4, y: 11, texto: 'A sala dos vinhos. Cada barril tem o nome de uma festa que ainda não aconteceu.' },
      { andar: 1, x: 18, y: 12, texto: 'A sala dos músicos que tocavam no banquete. Os instrumentos estão afinados, esperando a próxima festa.' },
      { andar: 2, x: 18, y: 10, texto: 'A mesa do garum secreto. Peixe, sal, sol e uma coisa que o Apício risca da receita toda vez que escreve.' },
      { andar: 2, x: 11, y: 6, texto: 'O quarto dos ajudantes. Dois beliches, e um bilhete na parede: QUEM ACORDAR PRIMEIRO ACENDE O FORNO.' },
      { andar: 2, x: 19, y: 6, texto: 'Embaixo da gaveta lacrada, colado com cera, um papelzinho: O SEGREDO É UMA PITADA DE PACIÊNCIA. E MEL.', escondida: true },
      {
        andar: 0, x: 6, y: 9, texto: '',
        abrir: { titulo: 'A despensa do palácio', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pimenta', icone: 'saco', texto: 'Um saquinho de pimenta, que vale mais que ouro. Está trancado com cadeado.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Figos secos', icone: 'folha', texto: 'Figos secos de Óstia. O Apício conta quantos tem toda noite.' }, { nome: 'Queijo', icone: 'gota', texto: 'Um queijo do tamanho de uma roda de carroça.' }] },
          { nome: 'no chão', itens: [{ nome: 'Sal', icone: 'saco', texto: 'Um saco de sal grosso. Para o garum, para o pão e para jogar por cima do ombro, para dar sorte.' }] },
        ] },
      },
      {
        andar: 2, x: 5, y: 5, texto: '',
        abrir: { titulo: 'A cômoda do Apício', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Livro de receitas', icone: 'livro', texto: 'O livro de receitas do Apício. Cem receitas riscadas. Ao lado de cada uma: PROIBIDA, MAS GOSTOSA.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Avental', icone: 'capa', texto: 'O avental de festa, branco, com uma mancha de molho que nunca sai.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Colher de prata', icone: 'mao', texto: 'A colher de provar. Tem um dente marcado de tanto ser mordida.' }] },
        ] },
      },
      {
        andar: 2, x: 1, y: 12, texto: '',
        abrir: { titulo: 'O baú do Apício', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Chapéu de cozinheiro', icone: 'coroa', texto: 'Um chapéu alto de pano. Ele usava nas festas grandes, para todo mundo saber quem mandava na cozinha.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Menu da última festa', icone: 'pagina', texto: 'O menu do último banquete antes da Lei: quarenta pratos. O último era só: SOBREMESA SURPRESA.' }] },
        ] },
      },
    ],
  },

  // A GUARITA DO PALÁCIO: embaixo o posto, a sala das armas, a sala do descanso e a cela; em cima o
  // dormitório dos guardas e a sala do capitão
  guarita: {
    porta: 7,
    parede: '#a8a090',
    escadas: [{ x: 12, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o posto',
        w: 14,
        h: 11,
        parede: '#a8a090',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'posto', r: [4, 6, 10, 9], piso: PEDRA_ESCURA, moveis: [[4, 6, 'mesa-dados'], [10, 6, 'escudo-guarda'], [8, 8, 'tapete'], [4, 9, 'balde-agua-guarda'], [10, 9, 'lancas-posto']] },
          { nome: 'sala das armas', r: [1, 1, 6, 4], piso: PEDRA, moveis: [[1, 1, 'suporte-lancas'], [3, 1, 'suporte-armas'], [6, 1, 'escudos-parede'], [3, 3, 'pedra-afiar-mo'], [1, 4, 'bau-pecas']] },
          { nome: 'sala do descanso', r: [8, 1, 12, 4], piso: TABUA, moveis: [[8, 1, 'catre'], [10, 1, 'lanterna-reserva'], [8, 4, 'mesa-dados'], [12, 4, 'barril']] },
          { nome: 'cela', r: [1, 6, 2, 9], piso: TERRA_ESCURA, moveis: [[1, 6, 'catre-guarda'], [2, 6, 'lamparina-pendurada'], [1, 9, 'balde-agua']] },
        ],
      },
      {
        nome: 'o dormitório',
        w: 14,
        h: 11,
        parede: '#6e6a64',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'patamar', r: [8, 1, 12, 4], piso: TABUA_ESCURA, moveis: [[8, 1, 'vaso-grande'], [8, 3, 'banco'], [12, 4, 'lanterna-reserva']] },
          { nome: 'dormitório', r: [1, 1, 6, 9], piso: TABUA, moveis: [[1, 1, 'catre-guarda'], [3, 1, 'catre-guarda'], [5, 1, 'catre-guarda'], [6, 4, 'balde-agua'], [1, 5, 'nichos-roupa'], [3, 5, 'mesa'], [6, 5, 'escudo-redondo'], [4, 7, 'esteira'], [1, 9, 'catre-guarda'], [6, 9, 'bau-viajante']] },
          { nome: 'sala do capitão', r: [8, 6, 12, 9], piso: XADREZ_ESCURO, moveis: [[9, 6, 'mapa-galerias'], [12, 6, 'cama'], [8, 9, 'escrivaninha'], [12, 9, 'estante']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 12, y: 6 }],
    sentar: [{ andar: 1, x: 8, y: 3 }],
    mover: { 'dentro-guarita': { andar: 0, x: 8, y: 3 } },
    olhar: [
      { andar: 0, x: 5, y: 7, texto: 'A mesa do posto. Um dado de osso está de pé, apoiado na quina. Ninguém tem coragem de mexer.' },
      { andar: 0, x: 2, y: 2, texto: 'As lanças do palácio, brilhando de tão limpas. Faz anos que ninguém precisa usar.' },
      { andar: 0, x: 3, y: 4, texto: 'A pedra de afiar. O Severo afia a lança toda noite, mesmo sem precisar. Diz que ajuda a pensar.' },
      { andar: 0, x: 2, y: 7, texto: 'A cela da guarita. A porta não tem tranca. Lá dentro, só um gato dormindo no catre.' },
      { andar: 1, x: 4, y: 6, texto: 'O dormitório dos guardas. Quatro catres, quatro cobertores dobrados do mesmo jeito. Um deles está mais torto.' },
      { andar: 1, x: 10, y: 7, texto: 'O mapa dos corredores do palácio. Uma porta está pintada de preto e escrita: NÃO.' },
      { andar: 1, x: 9, y: 2, texto: 'Da janela do patamar se vê a rua do palácio. Daqui o Severo vigia quem passa. Quase ninguém passa.' },
      { andar: 1, x: 2, y: 9, texto: 'Embaixo do catre do canto, uma tabuinha com doze riscos. Onze estão apagados. Alguém está pagando os turnos do Severo em segredo.', escondida: true },
      {
        andar: 0, x: 1, y: 4, texto: '',
        abrir: { titulo: 'O baú das armas', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Elmo de festa', icone: 'escudo', texto: 'Um elmo com penacho vermelho. Só para desfile. O penacho está meio careca.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Corneta', icone: 'som', texto: 'A corneta de alarme. Tem um bilhete enrolado dentro: SÓ SE FOR SÉRIO MESMO.' }] },
        ] },
      },
      {
        andar: 1, x: 12, y: 9, texto: '',
        abrir: { titulo: 'A estante do capitão', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro dos turnos', icone: 'livro', texto: 'Quem vigia, quando vigia. O nome do Severo aparece em quase todas as noites.' }] },
          { nome: 'no meio', itens: [{ nome: 'Chave do palácio', icone: 'chave', texto: 'Uma chave enorme de ferro. O capitão diz que não abre nada. Mas está polida.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Dados novos', icone: 'peca', texto: 'Um par de dados novinhos, ainda sem marca de uso. Presente para o Severo, para quando ele quitar a dívida.' }] },
        ] },
      },
    ],
  },

  // A CASA DO JARDINEIRO: embaixo a entrada, a estufa das mudas, o depósito das ferramentas e a cozinha; em
  // cima a casa da Flora, com o quarto, o secadouro das sementes e a sala
  jardineiro: {
    porta: 8,
    parede: '#d8cca8',
    escadas: [{ x: 15, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a estufa',
        w: 17,
        h: 12,
        parede: '#8a6a4a',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'entrada', r: [6, 8, 10, 10], piso: TERRA, moveis: [[6, 8, 'regador-mudas'], [10, 8, 'vaso-grande'], [6, 10, 'cesto-flores'], [10, 10, 'balde-agua']] },
          {
            nome: 'estufa',
            r: [1, 1, 15, 6],
            piso: PALHA_VERDE,
            moveis: [[1, 1, 'vasos-mudas'], [2, 1, 'vasos-mudas'], [3, 1, 'vasos-mudas'], [6, 1, 'vaso-oliveira'], [9, 1, 'cesto-louro'], [12, 1, 'ramos-secando'], [4, 4, 'mesa-flores'], [5, 4, 'mesa-flores'], [8, 3, 'esteira'], [11, 4, 'mesa-flores'], [15, 4, 'vaso-papiro'], [1, 6, 'vaso-girassol'], [4, 6, 'vasos-mudas'], [12, 6, 'carrinho-terra'], [15, 6, 'vasos-mudas']],
          },
          { nome: 'depósito das ferramentas', r: [1, 8, 4, 10], piso: TERRA_ESCURA, moveis: [[1, 8, 'ferramentas-jardim'], [3, 8, 'carrinho-terra'], [1, 10, 'sementes-saquinhos'], [4, 10, 'balde-agua']] },
          { nome: 'cozinha', r: [12, 8, 15, 10], piso: LADRILHO, moveis: [[13, 8, 'panelas-penduradas'], [15, 8, 'fogareiro'], [12, 10, 'cesto-legumes'], [15, 10, 'despensa']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa da Flora',
        w: 17,
        h: 12,
        parede: '#c8b890',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'patamar', r: [10, 1, 15, 4], piso: TABUA, moveis: [[10, 1, 'vaso-grande'], [13, 1, 'lamparina-pendurada'], [10, 4, 'banco'], [14, 4, 'cesto-flores']] },
          { nome: 'quarto', r: [1, 1, 8, 4], piso: TABUA_CLARA, moveis: [[1, 1, 'cama'], [3, 1, 'comoda'], [8, 1, 'cesto-roupa'], [5, 3, 'tapete'], [1, 4, 'bau-remendado'], [8, 4, 'vaso-girassol']] },
          { nome: 'secadouro das sementes', r: [1, 6, 8, 10], piso: PALHA, moveis: [[1, 6, 'ramos-secando'], [3, 6, 'ervas-penduradas'], [8, 6, 'sementes-saquinhos'], [4, 8, 'mesa'], [6, 9, 'esteira'], [1, 10, 'cesto-trigo'], [3, 10, 'peneira-grande'], [8, 10, 'sacos-grao']] },
          { nome: 'sala', r: [10, 6, 15, 10], piso: MOSAICO, moveis: [[10, 6, 'estante'], [15, 6, 'larario'], [13, 8, 'mesa-familia'], [13, 9, 'banco'], [10, 10, 'vaso-oliveira'], [15, 10, 'braseiro']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 1, x: 13, y: 9 }],
    mover: { 'dentro-jardineiro': { andar: 0, x: 9, y: 2 } },
    olhar: [
      { andar: 0, x: 3, y: 2, texto: 'As mudas de louro, enfileiradas. Cada vasinho tem o nome de quem encomendou. Um diz: O CENSOR. Esse está meio murcho.' },
      { andar: 0, x: 12, y: 2, texto: 'Ramos de alecrim e lavanda secando de cabeça para baixo. A estufa inteira cheira a domingo.' },
      { andar: 0, x: 12, y: 5, texto: 'O carrinho de terra, com uma roda torta. A Flora diz que ele anda melhor assim.' },
      { andar: 0, x: 2, y: 9, texto: 'As ferramentas penduradas, cada uma no seu desenho na parede. A tesoura de podar reto está com a lâmina virada para a parede.' },
      { andar: 1, x: 4, y: 7, texto: 'Sementes de tudo, separadas em saquinhos: trigo, louro, girassol, flor-de-lis. Um saquinho diz só: SURPRESA.' },
      { andar: 1, x: 12, y: 8, texto: 'Na mesa da sala, uma planta torta dentro de um copo. Ela cresce para o lado, procurando a janela.' },
      { andar: 1, x: 7, y: 2, texto: 'Embaixo do travesseiro da Flora, uma folha de louro seca. Ela também quer sonhar com a resposta.' },
      { andar: 1, x: 14, y: 3, texto: 'Dentro do cesto de flores, um vasinho com três sementes plantadas em triângulo, com uma plaquinha: AS TRÊS ESTRELAS VÃO FLORIR.', escondida: true },
      {
        andar: 0, x: 15, y: 10, texto: '',
        abrir: { titulo: 'A despensa da Flora', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Mel de flor', icone: 'gota', texto: 'Um pote de mel feito pelas abelhas do jardim do Estádio.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Tomates', icone: 'tomate', texto: 'Tomates tortos, mas docinhos. Plantados escondidos atrás dos louros.' }, { nome: 'Pão de ervas', icone: 'saco', texto: 'Um pão com alecrim por cima.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Flora', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Luvas', icone: 'mao', texto: 'As luvas de jardinagem, com um furo em cada dedo indicador.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Lista de mudas', icone: 'pagina', texto: 'TRIGO PARA O BRUTUS. Do lado: ELE DISSE QUE É PARA UM AMIGO. EU ACHO QUE É PARA ELE.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Coroa de flores', icone: 'folha', texto: 'Uma coroa de flores secas, de uma festa da primavera de muito tempo atrás.' }] },
        ] },
      },
    ],
  },

  // AS VELAS DA LUCINA: embaixo a loja das velas, a oficina da cera, o depósito e a sala das oferendas; em
  // cima a casa da Lucina
  velas: {
    porta: 7,
    parede: '#ecdcc0',
    escadas: [{ x: 13, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a loja das velas',
        w: 15,
        h: 11,
        parede: '#e8d0a8',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'loja', r: [4, 5, 10, 9], piso: LADRILHO_ROSA, moveis: [[4, 5, 'prateleira-velas'], [5, 5, 'prateleira-velas'], [9, 5, 'prateleira-velas'], [10, 5, 'velas-penduradas'], [7, 7, 'tapete'], [5, 8, 'lamparina-votiva'], [4, 9, 'cesto-oferendas'], [10, 9, 'balcao']] },
          { nome: 'oficina da cera', r: [1, 1, 13, 3], piso: TERRA, moveis: [[1, 1, 'tacho-cera'], [3, 1, 'velas-penduradas'], [5, 1, 'cesto-pavios'], [9, 1, 'mesa-cera'], [11, 1, 'velas-penduradas'], [6, 2, 'esteira'], [1, 3, 'pilha-lenha'], [4, 3, 'mesa-pavio'], [10, 3, 'barril']] },
          { nome: 'depósito', r: [1, 5, 2, 9], piso: TERRA_ESCURA, moveis: [[1, 5, 'barril'], [2, 5, 'sacos-grao'], [1, 9, 'cesto-pavios'], [2, 9, 'velas-penduradas']] },
          { nome: 'sala das oferendas', r: [12, 5, 13, 9], piso: MOSAICO_SOL, moveis: [[13, 5, 'altar'], [13, 7, 'velas-chao'], [12, 9, 'lamparina-votiva'], [13, 9, 'cesto-oferendas']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa da Lucina',
        w: 15,
        h: 11,
        parede: '#e8c8a0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'patamar', r: [9, 1, 13, 3], piso: TABUA, moveis: [[9, 1, 'vaso-grande'], [9, 3, 'banco']] },
          { nome: 'quarto', r: [1, 1, 7, 3], piso: TABUA_CLARA, moveis: [[1, 1, 'cama'], [3, 1, 'comoda'], [7, 1, 'cesto-roupa'], [1, 3, 'bau-remendado']] },
          { nome: 'sala', r: [1, 5, 8, 9], piso: MOSAICO, moveis: [[1, 5, 'larario'], [8, 5, 'estante'], [6, 6, 'tapete-azul'], [3, 7, 'mesa-familia'], [3, 8, 'banco'], [1, 9, 'velas-chao'], [5, 9, 'castical'], [8, 9, 'braseiro']] },
          { nome: 'cozinha', r: [10, 5, 13, 9], piso: LADRILHO, moveis: [[13, 5, 'fogao'], [12, 7, 'mesa'], [10, 9, 'cesto-legumes'], [13, 9, 'despensa']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 1, x: 3, y: 8 }],
    mover: { 'dentro-velas': { andar: 0, x: 5, y: 9 } },
    olhar: [
      { andar: 0, x: 7, y: 6, texto: 'As velas da loja, da menor para a maior. A maior é da altura de uma criança. Ninguém nunca comprou.' },
      { andar: 0, x: 2, y: 2, texto: 'O tacho da cera derretida, borbulhando devagar. A Lucina mergulha o pavio cem vezes para fazer uma vela só.' },
      { andar: 0, x: 9, y: 2, texto: 'A mesa da cera, com velas em formato de mão, de pé e de coração. Uma está em formato de ponto de interrogação.' },
      { andar: 0, x: 12, y: 6, texto: 'O altarzinho das oferendas, cheio de velas acesas. Cada chama treme de um jeito, como se cada uma tivesse um pedido diferente.' },
      { andar: 1, x: 4, y: 6, texto: 'A mesa da Lucina. Um prato, uma colher e uma vela. Ela janta sempre à luz da vela que não vendeu.' },
      { andar: 1, x: 6, y: 8, texto: 'Velas no chão da sala, apagadas, em fila. Uma para cada pedido que ela ouviu no dia.' },
      { andar: 1, x: 11, y: 2, texto: 'Do patamar sai um cheiro de cera morna. A casa inteira tem esse cheiro, até as cobertas.' },
      { andar: 0, x: 2, y: 7, texto: 'No fundo do depósito, uma vela preta, sem pavio. Gravado nela: PARA O DIA EM QUE O CENSOR FOR EMBORA. ACENDER COM A LUZ DE TODOS.', escondida: true },
      {
        andar: 1, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Lucina', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos pedidos', icone: 'livro', texto: 'Os pedidos que as pessoas contam na loja. A Lucina escreve todos, para não esquecer de ninguém.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Xale', icone: 'capa', texto: 'Um xale de lã cheio de pinguinhos de cera.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas do velho', icone: 'moeda', texto: 'As moedas do velho que comprou todas as velas. Ela não gastou nenhuma.' }] },
        ] },
      },
      {
        andar: 1, x: 8, y: 5, texto: '',
        abrir: { titulo: 'A estante da sala', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Vela de casamento', icone: 'vela', texto: 'Uma vela branca com duas fitas. A da festa de casamento dos pais dela.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pavios', icone: 'corda', texto: 'Um rolo de pavio de linho, bem enrolado.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Isqueiro de pedra', icone: 'fogo', texto: 'Duas pedras de fazer faísca. A Lucina acende tudo com elas, nunca erra.' }] },
        ] },
      },
    ],
  },

  // OS EX-VOTOS DO RUFIÃO: embaixo a loja dos pés, mãos e olhos de barro, a oficina, o forno e a secagem; em
  // cima a casa do Rufião
  'ex-votos': {
    porta: 8,
    parede: '#dcc8a8',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a loja dos ex-votos',
        w: 16,
        h: 12,
        parede: '#b07a50',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'loja', r: [5, 6, 11, 10], piso: TABUA_MEL, moveis: [[5, 6, 'prateleira-exvotos'], [6, 6, 'prateleira-exvotos'], [10, 6, 'prateleira-exvotos'], [11, 6, 'pes-barro-parede'], [8, 8, 'tapete'], [10, 9, 'cesta-oferenda'], [5, 10, 'oferenda-barro'], [11, 10, 'balcao']] },
          { nome: 'oficina', r: [1, 1, 14, 4], piso: TERRA_ARGILA, moveis: [[1, 1, 'monte-argila'], [3, 1, 'roda-oleiro'], [5, 1, 'mesa-barro'], [6, 1, 'mesa-barro'], [10, 1, 'prateleira-vasos'], [12, 1, 'jarra-agua-oleiro'], [9, 3, 'esteira'], [1, 4, 'baldes-cal'], [5, 4, 'cinzel-parede'], [11, 4, 'mesa-barro'], [14, 4, 'vasos-secando']] },
          { nome: 'forno', r: [1, 6, 3, 10], piso: TERRA_ESCURA, moveis: [[1, 6, 'forno-pequeno-barro'], [1, 8, 'pa-forno'], [1, 10, 'pilha-lenha'], [3, 10, 'jarros-fuligem']] },
          { nome: 'secagem', r: [13, 6, 14, 10], piso: PALHA, moveis: [[14, 6, 'vasos-secando'], [14, 8, 'oferenda-barro'], [13, 10, 'pes-barro-parede'], [14, 10, 'prateleira-vasos']] },
        ],
        semPorta: [[1, 3]],
      },
      {
        nome: 'a casa do Rufião',
        w: 16,
        h: 12,
        parede: '#a86a4a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'patamar', r: [10, 1, 14, 4], piso: TABUA, moveis: [[10, 1, 'vaso-grande'], [10, 4, 'banco'], [14, 4, 'cesto-flores']] },
          { nome: 'sala', r: [1, 1, 8, 4], piso: MOSAICO, moveis: [[1, 1, 'larario'], [4, 1, 'estante'], [8, 1, 'prateleira-miniaturas'], [5, 3, 'mesa'], [1, 4, 'braseiro'], [7, 4, 'pilha-almofadas']] },
          { nome: 'quarto', r: [1, 6, 6, 10], piso: TABUA_CLARA, moveis: [[1, 6, 'cama'], [6, 6, 'comoda'], [3, 8, 'tapete-azul'], [6, 8, 'espelho-bronze'], [1, 10, 'bau-remendado'], [6, 10, 'cesto-roupa']] },
          { nome: 'cozinha', r: [8, 6, 14, 10], piso: LADRILHO, moveis: [[8, 6, 'fogao'], [14, 6, 'panelas-penduradas'], [11, 8, 'mesa-familia'], [11, 9, 'banco'], [8, 10, 'cesto-legumes'], [14, 10, 'despensa']] },
        ],
        semPorta: [[1, 3], [2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 1, x: 11, y: 9 }],
    mover: { 'dentro-ex-votos': { andar: 0, x: 6, y: 2 } },
    olhar: [
      { andar: 0, x: 8, y: 7, texto: 'As prateleiras da loja: pés, mãos, olhos, orelhas de barro. Quem tem dor num lugar compra o pedaço e leva para o templo.' },
      { andar: 0, x: 3, y: 2, texto: 'A roda do oleiro, ainda molhada. Em cima, uma orelha de barro pela metade.' },
      { andar: 0, x: 2, y: 8, texto: 'O forno pequeno, quentinho. O Rufião cozinha os ex-votos aqui e, de vez em quando, uma batata.' },
      { andar: 0, x: 13, y: 8, texto: 'Os ex-votos secando. Um coração de barro está rachado no meio. O Rufião não jogou fora: diz que coração rachado também se pede para curar.' },
      { andar: 1, x: 7, y: 2, texto: 'As miniaturas do Rufião: uma Roma inteira de barro, do tamanho de uma mesa. Falta só o Coliseu.' },
      { andar: 1, x: 3, y: 9, texto: 'O quarto do Rufião. Até a cama tem pezinhos de barro.' },
      { andar: 1, x: 12, y: 8, texto: 'A mesa da cozinha tem marcas de dedo de barro em toda a beirada.' },
      { andar: 0, x: 12, y: 2, texto: 'Dentro da jarra de água, no fundo, uma boquinha de barro já pronta. Tem um sorriso. Ainda ninguém veio buscar.', escondida: true },
      {
        andar: 0, x: 11, y: 10, texto: '',
        abrir: { titulo: 'A gaveta do balcão', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Encomendas', icone: 'pagina', texto: 'UM PÉ ESQUERDO. DUAS MÃOS. UM OLHO, O DIREITO. E a última linha: UMA BOCA. PARA O MEU PAI VOLTAR A FALAR.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas', icone: 'moeda', texto: 'Moedas pequenas. Quem não pode pagar, deixa um pão no lugar.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 1, texto: '',
        abrir: { titulo: 'A estante do Rufião', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Primeiro ex-voto', icone: 'mao', texto: 'Uma mãozinha de barro torta, feita quando ele era menino. Para curar a mão da avó.' }] },
          { nome: 'no meio', itens: [{ nome: 'Estatueta', icone: 'boneco', texto: 'Um gladiador de barro com o braço levantado. Embaixo: PARA QUEM VAI LUTAR.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 14, y: 10, texto: '',
        abrir: { titulo: 'A despensa do Rufião', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas. O pote é dele, feito no forno lá de baixo.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Batatas', icone: 'pedra', texto: 'Batatas assadas no forno dos ex-votos. Têm gosto de fumaça.' }] },
        ] },
      },
    ],
  },

  // AS TERMAS DO PALÁCIO: embaixo o vestíbulo, o tepidário com a ninfa, o frigidário e o caldário; no meio as
  // salas de conversa (a de massagem, a dos senadores, a dos unguentos); em cima o solário e a casa do banhista
  'termas-palatino': {
    porta: 11,
    parede: '#ece8dc',
    escadas: [{ x: 1, y: 1, de: 0, ate: 2 }],
    elevador: { x: 13, y: 9 },
    andares: [
      {
        nome: 'os banhos',
        w: 22,
        h: 15,
        parede: '#ece8dc',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'vestíbulo', r: [8, 9, 14, 13], piso: XADREZ, moveis: [[8, 9, 'banco-marmore'], [10, 9, 'sandalias-banho'], [10, 11, 'tapete-azul'], [8, 12, 'ganchos-toalha'], [8, 13, 'vaso-grande'], [14, 13, 'pedestal']] },
          {
            nome: 'tepidário',
            r: [1, 1, 20, 7],
            piso: MARMORE_AZUL,
            moveis: [
              [3, 1, 'estatua-ninfa'], [6, 1, 'tanque-frio'], [7, 1, 'tanque-frio'], [10, 1, 'banco-marmore'], [13, 1, 'jarros-oleo'], [16, 1, 'unguentos-termas'], [20, 1, 'vaso-grande'],
              [3, 4, 'estrigil'], [5, 4, 'tanque-frio'], [6, 4, 'tanque-frio'], [10, 4, 'tapete'], [12, 4, 'tapete-azul'], [15, 4, 'tanque-frio'], [16, 4, 'tanque-frio'], [20, 4, 'ganchos-toalha'],
              [1, 7, 'vaso-oliveira'], [5, 7, 'banco-banho'], [8, 7, 'toalhas-termas'], [14, 7, 'banco-banho'], [20, 7, 'jarros-oleo'],
            ],
          },
          { nome: 'frigidário', r: [1, 9, 6, 13], piso: MOSAICO_AZUL, moveis: [[1, 9, 'tanque-frio'], [2, 9, 'tanque-frio'], [4, 9, 'balde-agua'], [6, 9, 'jarros-agua-flor'], [3, 11, 'esteira'], [1, 13, 'banco-marmore'], [6, 13, 'toalhas-termas']] },
          { nome: 'caldário', r: [16, 9, 20, 13], piso: LADRILHO, moveis: [[16, 9, 'braseiro-pedras'], [20, 9, 'pedras-quentes'], [18, 11, 'pedras-quentes'], [16, 13, 'banco-suor'], [20, 13, 'banco-suor']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'as salas de conversa',
        w: 22,
        h: 15,
        parede: '#6a8aa4',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'sala de espera', r: [8, 9, 14, 13], piso: MOSAICO_SOL, moveis: [[8, 9, 'banco-espera'], [10, 9, 'vaso-papiro'], [11, 11, 'tapete'], [8, 13, 'vaso-grande'], [12, 13, 'banco-marmore'], [14, 13, 'pilha-toalhas']] },
          { nome: 'galeria', r: [1, 1, 20, 3], piso: MARMORE, moveis: [[5, 1, 'lampada-bronze'], [9, 1, 'bustos-oradores'], [13, 1, 'vaso-grande'], [16, 1, 'banco-marmore'], [20, 1, 'vaso-oliveira'], [1, 3, 'cesto-flores'], [7, 3, 'tocheiro'], [15, 3, 'vaso-papiro'], [5, 2, 'tapete'], [14, 2, 'tapete-azul']] },
          { nome: 'sala de massagem', r: [1, 5, 6, 13], piso: TABUA, moveis: [[1, 5, 'maca'], [5, 5, 'braseiro-pedras'], [1, 9, 'maca'], [3, 9, 'esteira'], [6, 8, 'prateleira-unguentos'], [1, 13, 'jarros-oleo'], [4, 13, 'pedras-quentes'], [6, 13, 'pilha-toalhas']] },
          { nome: 'sala dos senadores', r: [16, 5, 20, 13], piso: XADREZ_ESCURO, moveis: [[16, 5, 'leito-mesa'], [20, 5, 'leito-mesa'], [16, 9, 'leito-mesa'], [18, 9, 'tapete'], [20, 9, 'busto-poeta'], [16, 13, 'mesa-tacas'], [20, 13, 'banco-marmore']] },
          { nome: 'sala dos unguentos', r: [8, 5, 14, 7], piso: LADRILHO_ROSA, moveis: [[8, 5, 'prateleira-unguentos'], [14, 5, 'unguentos-termas'], [8, 7, 'jarros-perfume'], [14, 7, 'pilao-perfume']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
      {
        nome: 'o solário',
        w: 22,
        h: 15,
        parede: '#d8d0c0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'sala de descanso', r: [8, 9, 14, 13], piso: PALHA, moveis: [[8, 9, 'pilha-almofadas'], [10, 9, 'vasos-mudas'], [11, 11, 'esteira'], [8, 13, 'vaso-grande'], [12, 13, 'cesto-flores'], [14, 13, 'banco']] },
          { nome: 'terraço', r: [1, 1, 20, 3], piso: PEDRA_CLARA, moveis: [[5, 1, 'vaso-girassol'], [9, 1, 'vasos-mudas'], [13, 1, 'vaso-oliveira'], [16, 1, 'banco-marmore'], [20, 1, 'vaso-grande'], [1, 3, 'varal-dentro'], [7, 3, 'regador-mudas'], [15, 3, 'cesto-flores'], [5, 2, 'esteira'], [14, 2, 'esteira']] },
          { nome: 'solário', r: [1, 5, 6, 13], piso: PEDRA, moveis: [[1, 5, 'banco-banho'], [5, 5, 'vaso-girassol'], [1, 9, 'banco-banho'], [3, 9, 'esteira'], [6, 8, 'varal-dentro'], [1, 13, 'pilha-toalhas'], [4, 13, 'vasos-mudas'], [6, 13, 'balde-agua']] },
          { nome: 'casa do banhista', r: [16, 5, 20, 13], piso: TABUA_CLARA, moveis: [[16, 5, 'cama'], [20, 5, 'comoda'], [16, 9, 'mesa'], [18, 9, 'tapete'], [20, 9, 'fogareiro'], [16, 13, 'despensa'], [20, 13, 'bau-remendado']] },
          { nome: 'depósito das toalhas', r: [8, 5, 14, 7], piso: TABUA_MEL, moveis: [[8, 5, 'pilha-toalhas'], [14, 5, 'toalhas-mornas'], [8, 7, 'cesto-roupa'], [14, 7, 'varal-lencois']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
    ],
    camas: [{ andar: 2, x: 16, y: 5 }],
    sentar: [{ andar: 0, x: 8, y: 9 }, { andar: 1, x: 16, y: 9 }],
    mover: { 'dentro-termas-palatino': { andar: 0, x: 3, y: 2 } },
    olhar: [
      { andar: 0, x: 6, y: 2, texto: 'Os tanques de água morna. A água está tão parada que dá para ver o teto pintado refletido nela.' },
      { andar: 0, x: 3, y: 5, texto: 'O estrígil, a raspadeira de bronze. Primeiro passa óleo, depois raspa. Os senadores chamavam isso de banho.' },
      { andar: 0, x: 3, y: 10, texto: 'O frigidário. A água é tão fria que quem entra solta um grito. Os guardas lá fora já se acostumaram.' },
      { andar: 0, x: 18, y: 10, texto: 'O caldário, cheio de vapor. As pedras quentes chiam quando alguém joga água. Aqui se fala baixinho.' },
      { andar: 1, x: 18, y: 10, texto: 'A sala dos senadores. Os sofás estão virados um para o outro, bem pertinho, para ninguém de fora ouvir.' },
      { andar: 1, x: 9, y: 2, texto: 'Os bustos dos oradores antigos. Um deles tem a boca tampada com um pano. Ninguém sabe quem pôs.' },
      { andar: 1, x: 3, y: 7, texto: 'A sala de massagem. A maca é de madeira lisa, gasta no formato de muitas costas cansadas.' },
      { andar: 2, x: 11, y: 2, texto: 'Do terraço se vê as Termas lá embaixo e o vapor subindo. Daqui, os boatos parecem nuvens.' },
      { andar: 2, x: 18, y: 10, texto: 'A casa do banhista, o homem que esquenta a água. Ele dorme pertinho do calor. Diz que nunca passou frio na vida.' },
      { andar: 1, x: 17, y: 12, texto: 'Embaixo da mesa das taças, riscado na pedra: AQUI DECIDIRAM A LEI. AQUI VÃO DESFAZER. As letras estão bem apagadas.', escondida: true },
      {
        andar: 1, x: 6, y: 8, texto: '',
        abrir: { titulo: 'A prateleira dos unguentos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Óleo de pinho', icone: 'gota', texto: 'O óleo que dá o cheiro de pinho na água. O banhista põe três gotas, nunca quatro.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pomada verde', icone: 'folha', texto: 'Uma pomada para dor nas costas. Na tampa: PARA SENADOR QUE FICA MUITO TEMPO SENTADO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pente de osso', icone: 'mao', texto: 'Um pente esquecido. Tem um fio de cabelo branco preso nele.' }] },
        ] },
      },
      {
        andar: 2, x: 20, y: 5, texto: '',
        abrir: { titulo: 'A cômoda do banhista', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lista de banhos', icone: 'pagina', texto: 'Quem veio, quando veio. O Cornélio vem todo dia, sempre sozinho, sempre falando.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Toalha bordada', icone: 'capa', texto: 'Uma toalha com o nome de um senador bordado. Ele nunca veio buscar.' }] },
        ] },
      },
      {
        andar: 2, x: 16, y: 13, texto: '',
        abrir: { titulo: 'A despensa do banhista', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Ovos cozidos', icone: 'gota', texto: 'Ovos cozidos na água quente das termas. O banhista diz que ficam mais gostosos.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Lenha seca', icone: 'brasa', texto: 'Uns gravetos bem secos, para quando o fogo da caldeira quiser apagar.' }] },
        ] },
      },
    ],
  },

  // O VESTIÁRIO DAS TERMAS: embaixo a entrada, o vestiário com os nichos, os achados e perdidos e a sala das
  // toalhas; em cima a casa do guardião das roupas, com a lavanderia
  'vestiario-termas': {
    porta: 9,
    parede: '#ece6d8',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o vestiário',
        w: 18,
        h: 12,
        parede: '#7a9ab0',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'entrada', r: [6, 7, 12, 10], piso: MARMORE_AZUL, moveis: [[6, 7, 'banco-espera'], [12, 7, 'vaso-grande'], [9, 8, 'tapete'], [6, 10, 'sandalias-banho'], [12, 10, 'cesto-roupa']] },
          {
            nome: 'vestiário',
            r: [1, 1, 16, 5],
            piso: XADREZ,
            moveis: [[1, 1, 'nichos-roupa'], [2, 1, 'nichos-roupa'], [3, 1, 'nichos-roupa'], [6, 1, 'nichos-roupa'], [7, 1, 'nichos-roupa'], [11, 1, 'espelho-vestiario'], [13, 1, 'ganchos-toalha'], [5, 3, 'banco-vestiario'], [8, 3, 'tapete-azul'], [11, 3, 'banco-vestiario'], [1, 5, 'banco-vestiario'], [4, 5, 'banco-vestiario'], [13, 5, 'banco-vestiario'], [16, 5, 'sandalias-fila']],
          },
          { nome: 'achados e perdidos', r: [1, 7, 4, 10], piso: TABUA, moveis: [[1, 7, 'cesto-esquecidos'], [3, 7, 'lista-perdidos'], [1, 10, 'bau-viajante'], [4, 10, 'cesto-roupa']] },
          { nome: 'sala das toalhas', r: [14, 7, 16, 10], piso: LADRILHO_AZUL, moveis: [[15, 7, 'toalhas-termas'], [16, 7, 'pilha-toalhas'], [14, 10, 'varal-dentro'], [16, 10, 'toalhas-mornas']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa do guardião',
        w: 18,
        h: 12,
        parede: '#d8ccb4',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'patamar', r: [11, 1, 16, 4], piso: TABUA_CLARA, moveis: [[11, 1, 'vaso-grande'], [14, 1, 'lamparina-pendurada'], [11, 4, 'banco'], [16, 4, 'cesto-roupa']] },
          { nome: 'sala', r: [1, 1, 9, 4], piso: MOSAICO, moveis: [[1, 1, 'larario'], [5, 1, 'estante'], [9, 1, 'braseiro'], [3, 2, 'tapete'], [6, 3, 'mesa-familia'], [6, 4, 'banco'], [1, 4, 'pilha-almofadas']] },
          { nome: 'quarto', r: [1, 6, 7, 10], piso: TABUA_ESCURA, moveis: [[1, 6, 'cama'], [3, 6, 'comoda'], [7, 6, 'cesto-roupa'], [4, 8, 'tapete-azul'], [1, 10, 'bau-remendado'], [7, 10, 'espelho-bronze']] },
          { nome: 'lavanderia', r: [9, 6, 16, 10], piso: PEDRA, moveis: [[9, 6, 'tanque-lavar'], [10, 6, 'tanque-lavar'], [16, 6, 'varal-dentro'], [12, 8, 'varal-lencois'], [14, 9, 'esteira'], [9, 10, 'sabao-cinza'], [12, 10, 'prensa-roupa'], [16, 10, 'cesto-roupa']] },
        ],
        semPorta: [[1, 3], [2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 0, x: 5, y: 3 }],
    mover: { 'dentro-vestiario-termas': { andar: 0, x: 2, y: 8 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'Os nichos das roupas, cada um com um número. O número treze não existe: pula do doze para o catorze.' },
      { andar: 0, x: 11, y: 2, texto: 'O espelho de bronze do vestiário. Está tão polido que dá para ver a nuca de quem está atrás.' },
      { andar: 0, x: 15, y: 8, texto: 'As toalhas mornas, dobradas em quadrado. O guardião esquenta uma por uma no vapor.' },
      { andar: 0, x: 3, y: 8, texto: 'A lista dos perdidos: UMA SANDÁLIA, UM ANEL, UM SENADOR (ACHADO DORMINDO NO VAPOR).' },
      { andar: 1, x: 12, y: 7, texto: 'A lavanderia das termas. Os lençóis secando têm cheiro de sabão de cinza e de pinho.' },
      { andar: 1, x: 6, y: 2, texto: 'A mesa do guardião. Ele joga pedrinhas sozinho, contra ele mesmo. Diz que sempre ganha.' },
      { andar: 1, x: 4, y: 9, texto: 'O quarto do guardião. Na parede, pendurada, uma túnica de cada tamanho, para quem esqueceu a sua.' },
      { andar: 0, x: 14, y: 2, texto: 'Pendurada atrás dos ganchos, uma toalha pequena com três estrelas bordadas. Não é de ninguém que venha aqui.', escondida: true },
      {
        andar: 0, x: 1, y: 10, texto: '',
        abrir: { titulo: 'O baú dos esquecidos', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Sandália de criança', icone: 'etiqueta', texto: 'Uma sandália pequena, só a esquerda. A direita deve estar com alguém que anda pulando.' }, { nome: 'Anel', icone: 'coroa', texto: 'Um anel de senador, com um selo. O guardião não sabe de quem é. Ou sabe e não conta.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Bilhete', icone: 'pagina', texto: 'AMANHÃ, NO VAPOR, NA HORA DE SEMPRE. Outro bilhete igual, de outro dia. E outro. E outro.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 6, texto: '',
        abrir: { titulo: 'A cômoda do guardião', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Chaves dos nichos', icone: 'chave', texto: 'Um molho de chaves pequenas. Uma para cada nicho, menos o treze.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Sabão', icone: 'gota', texto: 'Um pedaço de sabão de cinza e azeite. Faz pouca espuma e limpa muito.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'O desenho de uma criança: o guardião cheio de toalhas na cabeça. Ele achou tão bonito que guardou.' }] },
        ] },
      },
    ],
  },

  // ÓLEOS E PERFUMES DA FLÁVIA: embaixo a loja dos vidrinhos, o laboratório, o cantinho das flores secando e o
  // provador de cheiros; em cima a casa da Flávia, com o jardim de ervas
  'oleos-flavia': {
    porta: 8,
    parede: '#f0dcc8',
    escadas: [{ x: 15, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a loja',
        w: 17,
        h: 12,
        parede: '#f0dcc8',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'loja', r: [4, 6, 12, 10], piso: MOSAICO_ROXO, moveis: [[4, 6, 'prateleira-vidrinhos'], [5, 6, 'prateleira-vidrinhos'], [11, 6, 'prateleira-vidrinhos'], [12, 6, 'jarras-flavia'], [6, 8, 'tapete'], [10, 8, 'tapete-azul'], [4, 10, 'cesto-petalas'], [11, 10, 'frascos-cores'], [12, 10, 'balcao']] },
          { nome: 'laboratório', r: [1, 1, 15, 4], piso: LADRILHO_ROSA, moveis: [[1, 1, 'alambique-flavia'], [3, 1, 'alambique'], [5, 1, 'pilao-perfume'], [7, 1, 'jarros-perfume'], [10, 1, 'prateleira-frascos'], [12, 1, 'pote-mirra'], [5, 3, 'mesa-oficina'], [10, 2, 'esteira'], [1, 4, 'rosas-secando'], [4, 4, 'balde-rosas'], [12, 4, 'cesto-flores'], [15, 4, 'jarras-amostra']] },
          { nome: 'flores secando', r: [1, 6, 2, 10], piso: PALHA, moveis: [[1, 6, 'rosas-secando'], [2, 6, 'ramos-secando'], [1, 10, 'cesto-petalas'], [2, 10, 'ervas-secas']] },
          { nome: 'provador de cheiros', r: [14, 6, 15, 10], piso: MARMORE, moveis: [[15, 6, 'espelho-bronze'], [15, 8, 'banco'], [14, 10, 'jarros-perfume'], [15, 10, 'frascos-cores']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
      {
        nome: 'a casa da Flávia',
        w: 17,
        h: 12,
        parede: '#e8c8d0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'patamar', r: [11, 1, 15, 4], piso: TABUA, moveis: [[11, 1, 'vaso-grande'], [11, 4, 'banco'], [15, 4, 'cesto-flores']] },
          { nome: 'quarto', r: [1, 1, 9, 4], piso: TABUA_CLARA, moveis: [[1, 1, 'cama-florida'], [3, 1, 'comoda'], [6, 1, 'jarros-perfume'], [9, 1, 'espelho-bronze'], [5, 3, 'tapete'], [1, 4, 'bau-remendado'], [9, 4, 'cesto-roupa']] },
          { nome: 'jardim de ervas', r: [1, 6, 9, 10], piso: TERRA, moveis: [[1, 6, 'vasos-mudas'], [2, 6, 'vasos-mudas'], [5, 6, 'vaso-girassol'], [9, 6, 'cesto-ervas'], [4, 8, 'esteira'], [7, 8, 'mesa-flores'], [1, 10, 'regador-mudas'], [5, 10, 'vaso-oliveira'], [9, 10, 'balde-rosas']] },
          { nome: 'sala', r: [11, 6, 15, 10], piso: MOSAICO, moveis: [[11, 6, 'estante'], [15, 6, 'larario'], [13, 8, 'mesa'], [11, 10, 'pilha-almofadas'], [15, 10, 'braseiro']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 15, y: 8 }],
    mover: { 'dentro-oleos-flavia': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 8, y: 7, texto: 'Os vidrinhos da loja, cada um de uma cor. Nos rótulos: CORAGEM, SONO, SAUDADE, ESQUECER. O de CORAGEM é o que mais vende.' },
      { andar: 0, x: 5, y: 2, texto: 'O pilão de amassar pétalas. Tem pétala de rosa grudada até no cabo.' },
      { andar: 0, x: 12, y: 2, texto: 'O pote de mirra, a resina mais cara da loja. A Flávia usa uma lasca do tamanho de uma unha por vidro.' },
      { andar: 0, x: 14, y: 8, texto: 'O provador. Cheirando três vidros seguidos, o nariz cansa. Por isso tem um pote de grãos de café do lado.' },
      { andar: 1, x: 6, y: 8, texto: 'O jardim de ervas da Flávia, no alto da casa. Hortelã, lavanda, alecrim e uma planta que ela não diz o nome.' },
      { andar: 1, x: 13, y: 7, texto: 'Na mesa da sala, um vidro sem rótulo, com um líquido dourado. Do lado, um bilhete: AINDA NÃO SEI PARA QUE SERVE. MAS O CHEIRO É DE MANHÃ.' },
      { andar: 1, x: 5, y: 2, texto: 'O quarto da Flávia cheira a jasmim. Até o travesseiro.' },
      { andar: 0, x: 2, y: 8, texto: 'No meio das rosas secando, um vidrinho minúsculo escondido. O rótulo diz LEMBRAR. Está cheio até a boca.', escondida: true },
      {
        andar: 0, x: 10, y: 1, texto: '',
        abrir: { titulo: 'A prateleira dos frascos', tipo: 'estante', cor: '#7a4a6a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Vidro de esquecer', icone: 'gota', texto: 'Quase vazio. Na lista de quem comprou, o mesmo nome aparece dez vezes, e depois some.' }] },
          { nome: 'no meio', itens: [{ nome: 'Vidro de coragem', icone: 'gota', texto: 'Cheira a pimenta e a mar. A Flávia diz que não faz milagre, só lembra a pessoa do que ela já tem.' }, { nome: 'Vidro de sono', icone: 'lua', texto: 'Cheira a lavanda. Basta abrir a tampa para dar um bocejo.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Funil', icone: 'peca', texto: 'Um funil de vidro bem fininho, para não perder nenhuma gota.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Flávia', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de receitas', icone: 'livro', texto: 'Receitas de cheiros. Uma diz: CHEIRO DE CHUVA. Do lado, riscado: QUASE.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Lenço', icone: 'capa', texto: 'Um lenço de seda que guarda o cheiro de todos os perfumes que ela já fez.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Flor prensada', icone: 'folha', texto: 'Uma flor prensada num papel. Embaixo: A PRIMEIRA.' }] },
        ] },
      },
    ],
  },

  // A CASA DE MASSAGEM DO TÍCIO: embaixo a recepção, a sala das macas, a sala das pedras quentes, a dos óleos e
  // o banho; em cima a casa do Tício
  'massagem-ticio': {
    porta: 8,
    parede: '#e0d4b8',
    escadas: [{ x: 15, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a casa de massagem',
        w: 17,
        h: 12,
        parede: '#8a6a44',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'recepção', r: [6, 7, 10, 10], piso: TABUA, moveis: [[6, 7, 'banco-espera'], [10, 7, 'vaso-grande'], [6, 10, 'pilha-toalhas'], [10, 10, 'sandalias-banho']] },
          { nome: 'sala das macas', r: [1, 1, 9, 5], piso: TABUA_CLARA, moveis: [[1, 1, 'maca-ticio'], [2, 1, 'maca-ticio'], [5, 1, 'maca'], [9, 1, 'prateleira-unguentos'], [4, 3, 'maca-ticio'], [7, 3, 'esteira'], [1, 5, 'jarros-oleo'], [4, 5, 'pilha-toalhas'], [9, 5, 'braseiro']] },
          { nome: 'sala das pedras quentes', r: [11, 1, 15, 5], piso: PEDRA, moveis: [[11, 1, 'braseiro-pedras'], [13, 1, 'pedras-quentes'], [13, 4, 'pedras-quentes'], [11, 5, 'banco-suor'], [15, 5, 'balde-agua']] },
          { nome: 'sala dos óleos', r: [1, 7, 4, 10], piso: LADRILHO_VERDE, moveis: [[1, 7, 'prateleira-unguentos'], [3, 7, 'jarros-oleo'], [1, 10, 'pilao-ervas'], [4, 10, 'ervas-penduradas']] },
          { nome: 'banho', r: [12, 7, 15, 10], piso: LADRILHO_AZUL, moveis: [[14, 7, 'toalhas-mornas'], [15, 7, 'tanque-frio'], [12, 10, 'balde-agua'], [15, 10, 'ganchos-toalha']] },
        ],
        semPorta: [[1, 3], [2, 4]],
      },
      {
        nome: 'a casa do Tício',
        w: 17,
        h: 12,
        parede: '#b87a58',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'patamar', r: [11, 1, 15, 4], piso: TABUA_ESCURA, moveis: [[11, 1, 'vaso-grande'], [11, 4, 'banco'], [15, 4, 'cesto-roupa']] },
          { nome: 'sala', r: [1, 1, 9, 4], piso: MOSAICO, moveis: [[1, 1, 'larario'], [5, 1, 'estante'], [9, 1, 'braseiro'], [3, 2, 'tapete-azul'], [6, 3, 'mesa'], [1, 4, 'pilha-almofadas'], [9, 4, 'vaso-grande']] },
          { nome: 'quarto', r: [1, 6, 6, 10], piso: TABUA, moveis: [[1, 6, 'cama'], [6, 6, 'comoda'], [1, 8, 'estante'], [3, 8, 'tapete'], [1, 10, 'bau-remendado'], [6, 10, 'cesto-roupa']] },
          { nome: 'cozinha', r: [8, 6, 15, 10], piso: LADRILHO, moveis: [[8, 6, 'fogao'], [10, 6, 'panelas-penduradas'], [15, 6, 'despensa'], [12, 8, 'mesa-familia'], [12, 9, 'banco'], [8, 10, 'cesto-legumes'], [15, 10, 'barril']] },
        ],
        semPorta: [[1, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 1, x: 12, y: 9 }],
    mover: { 'dentro-massagem-ticio': { andar: 0, x: 11, y: 2 } },
    olhar: [
      { andar: 0, x: 3, y: 2, texto: 'As macas do Tício, de madeira lisa e com um furo para o rosto. Deitado aqui, dá para ver só o chão e os pés dele.' },
      { andar: 0, x: 13, y: 2, texto: 'As pedras quentes, enfileiradas da maior para a menor. O Tício põe uma em cada costa, como quem arruma um jogo.' },
      { andar: 0, x: 2, y: 8, texto: 'A sala dos óleos. Cada pote tem o desenho de uma parte do corpo: costas, pé, ombro, cabeça.' },
      { andar: 0, x: 14, y: 9, texto: 'O tanque de água fria, para depois da massagem. O Tício diz que o grito de quem entra faz parte do tratamento.' },
      { andar: 0, x: 8, y: 8, texto: 'Na parede da recepção, uma placa: AQUI NINGUÉM FALA DE TRABALHO. O Tício quebra a regra o tempo todo.' },
      { andar: 1, x: 6, y: 2, texto: 'A mesa da sala do Tício, com um jogo de pedrinhas montado. Ele joga com os clientes que não querem ir embora.' },
      { andar: 1, x: 12, y: 7, texto: 'Na cozinha, uma panela de sopa de grão-de-bico. O Tício diz que sopa também é massagem, só que por dentro.' },
      { andar: 0, x: 12, y: 3, texto: 'Bem embaixo do braseiro, no chão, as três estrelinhas riscadas. Do lado, menor ainda: EU TAMBÉM ESPERO.', escondida: true },
      {
        andar: 0, x: 1, y: 7, texto: '',
        abrir: { titulo: 'A prateleira dos óleos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Óleo de arnica', icone: 'gota', texto: 'Para machucado de lutador. O Tício diz que os gladiadores são os clientes mais chorões.' }] },
          { nome: 'no meio', itens: [{ nome: 'Óleo de louro', icone: 'folha', texto: 'Cheira a Palatino. Os senadores pedem sempre este.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pedra lisa', icone: 'pedra', texto: 'Uma pedra do rio, lisinha. A favorita do Tício. Ele carrega no bolso.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 6, texto: '',
        abrir: { titulo: 'A cômoda do Tício', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos boatos', icone: 'livro', texto: 'Tudo que os clientes contam deitados na maca. O Tício diz que não lê. Mas o caderno está cheio.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Túnica limpa', icone: 'capa', texto: 'As túnicas de trabalho, todas brancas, todas com cheiro de óleo.' }] },
        ] },
      },
      {
        andar: 1, x: 15, y: 6, texto: '',
        abrir: { titulo: 'A despensa do Tício', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Grão-de-bico', icone: 'saco', texto: 'Um saco de grão-de-bico, que ele deixa de molho desde a noite anterior.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Um pão redondo, ainda macio.' }] },
        ] },
      },
    ],
  },

  // A TABERNA DO VAPOR: embaixo o salão (o balcão, a lousa, a lareira e as mesas de dados), a cozinha, a adega,
  // o cantinho dos boatos e o canto dos dados; em cima os quartos e a casa do taberneiro
  'taberna-vapor': {
    porta: 9,
    parede: '#e8d8b4',
    escadas: [{ x: 17, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o salão',
        w: 19,
        h: 13,
        parede: '#8a4a2e',
        paredeEstilo: 'madeira',
        comodos: [
          {
            nome: 'salão',
            r: [4, 6, 14, 11],
            piso: LADRILHO,
            moveis: [[4, 6, 'anforas-vapor'], [6, 6, 'balcao-vapor'], [7, 6, 'balcao-vapor'], [12, 7, 'gato-taberna'], [13, 6, 'lousa-vapor'], [14, 6, 'barrilete-vapor'], [9, 8, 'tapete'], [7, 9, 'mesa-dados-vapor'], [11, 9, 'mesa-taverna'], [7, 10, 'banco-comprido'], [11, 10, 'banco-comprido'], [4, 11, 'banco-canto'], [14, 11, 'lareira-taverna']],
          },
          { nome: 'cozinha', r: [1, 1, 7, 4], piso: TERRA, moveis: [[1, 1, 'fogao'], [3, 1, 'caldeirao'], [7, 1, 'panelas-penduradas'], [3, 3, 'mesa-massa'], [1, 4, 'pilha-lenha'], [7, 4, 'despensa']] },
          { nome: 'adega', r: [9, 1, 17, 4], piso: TERRA_ESCURA, moveis: [[9, 1, 'barris-vinho'], [11, 1, 'barris-vinho'], [13, 1, 'anforas-vapor'], [13, 3, 'anforas-vinho'], [9, 4, 'barril'], [14, 4, 'nicho-anfora'], [17, 4, 'barril-pequeno-tras']] },
          { nome: 'cantinho dos boatos', r: [1, 6, 2, 11], piso: TABUA_ESCURA, moveis: [[1, 6, 'banco-canto'], [1, 9, 'banco'], [1, 11, 'mesa'], [2, 11, 'lamparina-pendurada']] },
          { nome: 'canto dos dados', r: [16, 6, 17, 11], piso: TABUA_VINHO, moveis: [[17, 6, 'mesa-dados'], [17, 9, 'castical'], [16, 11, 'banco'], [17, 11, 'dados-ossos']] },
        ],
        semPorta: [[1, 3], [2, 4]],
      },
      {
        nome: 'os quartos de cima',
        w: 19,
        h: 13,
        parede: '#e8d8b4',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 17, 3], piso: TABUA, moveis: [[1, 1, 'vaso-grande'], [5, 1, 'lamparina-pendurada'], [9, 1, 'banco'], [13, 1, 'cesto-roupa'], [6, 2, 'tapete'], [12, 2, 'tapete-azul'], [1, 3, 'vaso-papiro'], [7, 3, 'tocheiro'], [12, 3, 'pilha-toalhas']] },
          { nome: 'quarto do viajante', r: [1, 5, 5, 11], piso: TABUA_CLARA, moveis: [[1, 5, 'cama-hospedaria'], [5, 5, 'bau-viajante'], [3, 8, 'tapete'], [5, 8, 'espelho-bronze'], [1, 11, 'comoda'], [5, 11, 'malas-viajantes']] },
          { nome: 'quarto do dorminhoco', r: [7, 5, 11, 11], piso: TABUA_MEL, moveis: [[7, 5, 'cama-hospedaria'], [11, 5, 'cesto-roupa'], [9, 8, 'tapete-azul'], [11, 8, 'lamparina-pendurada'], [7, 11, 'bau-remendado'], [11, 11, 'nichos-roupa']] },
          { nome: 'casa do taberneiro', r: [13, 5, 17, 11], piso: TABUA_ESCURA, moveis: [[13, 5, 'estante-contas'], [17, 5, 'cama'], [15, 8, 'mesa'], [17, 8, 'tigela-moedas'], [13, 11, 'comoda'], [17, 11, 'bau-remendado']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 17, y: 5 }],
    sentar: [{ andar: 0, x: 7, y: 10 }],
    mover: { 'dentro-taberna-vapor': { andar: 0, x: 8, y: 9 } },
    olhar: [
      { andar: 0, x: 13, y: 7, texto: 'A lousa da taberna. Em vez dos preços, os boatos do dia: O CENSOR ESPIRROU. O COLISEU ESTÁ CHEIO DE IAS. O BRUTUS RIU (NÃO CONFIRMADO).' },
      { andar: 0, x: 6, y: 7, texto: 'O balcão de mármore, sempre molhado. O taberneiro limpa e limpa e ele continua molhado. É o vapor que sobe das termas.' },
      { andar: 0, x: 2, y: 8, texto: 'O cantinho dos boatos. Dois bancos e uma mesinha. Quem senta aqui fala baixo, e quem passa finge que não ouve.' },
      { andar: 0, x: 16, y: 8, texto: 'O canto dos dados. Os dados da Lei são todos iguais. Mesmo assim, alguém sempre ganha.' },
      { andar: 0, x: 3, y: 3, texto: 'A cozinha da taberna. No caldeirão, um caldo de peixe que nunca acaba: o taberneiro só vai pondo mais água.' },
      { andar: 0, x: 12, y: 2, texto: 'A adega. Os barris têm nomes: o Calmo, o Bravo e o Mentiroso. O Mentiroso é o mais pedido.' },
      { andar: 1, x: 3, y: 7, texto: 'O quarto do viajante. As malas estão sempre prontas, como se ele fosse embora a qualquer momento. Faz um ano que ele está aqui.' },
      { andar: 1, x: 9, y: 7, texto: 'O quarto do dorminhoco. Ele chegou para passar uma noite e dorme desde a semana passada.' },
      { andar: 1, x: 14, y: 8, texto: 'A mesa do taberneiro, com as contas da casa. Na coluna DEVEM, o nome do Severo aparece com um desenho de dado.' },
      { andar: 1, x: 16, y: 10, texto: 'Dentro do baú do taberneiro, embaixo das roupas, um dado com sete pontos. É o dado da Lei que alguém pintou. Ele confiscou e guardou de lembrança.', escondida: true },
      {
        andar: 0, x: 7, y: 4, texto: '',
        abrir: { titulo: 'A despensa da taberna', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Azeitonas para dar de petisco. Quanto mais salgadas, mais vinho se vende.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Salame', icone: 'corda', texto: 'Um salame pendurado, com uma mordida. O gato jura que não foi ele.' }] },
          { nome: 'no chão', itens: [{ nome: 'Barril de água', icone: 'barril', texto: 'Um barrilzinho de água. Às vezes vai um pouco para dentro do vinho. Ninguém fala disso.' }] },
        ] },
      },
      {
        andar: 1, x: 13, y: 5, texto: '',
        abrir: { titulo: 'A estante das contas', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro dos fiados', icone: 'livro', texto: 'O livro de quem bebeu e não pagou. Algumas páginas estão riscadas com um PERDOADO.' }] },
          { nome: 'no meio', itens: [{ nome: 'Balança pequena', icone: 'balanca', texto: 'Uma balança para pesar moedas. Uma delas é de mentira, feita de chumbo pintado.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Chave da adega', icone: 'chave', texto: 'A chave da adega, presa num cordão. O taberneiro dorme com ela.' }] },
        ] },
      },
    ],
  },
};
