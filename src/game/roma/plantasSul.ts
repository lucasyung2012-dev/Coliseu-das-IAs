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
          { nome: 'entrada', r: [6, 8, 12, 11], piso: PEDRA, moveis: [[6, 11, 'louros-pendurados'], [11, 8, 'banco-espera'], [10, 8, 'cesto-penas'], [12, 11, 'vaso-grande'], [6, 8, 'estante'], [8, 9, 'tapete']] },
          {
            nome: 'sala do augúrio',
            r: [1, 1, 10, 6],
            piso: MOSAICO_SOL,
            moveis: [[5, 1, 'estante'], [1, 1, 'ceu-augure'], [2, 1, 'ceu-augure'], [3, 1, 'lituo'], [5, 3, 'mesa-augurio'], [5, 4, 'banco-augure', 'norte'], [4, 1, 'pilha-rolos'], [1, 6, 'vaso-grande'], [10, 6, 'incensario'], [1, 3, 'banco-espera'], [5, 3, 'tapete']],
          },
          { nome: 'galinheiro sagrado', r: [12, 1, 16, 6], piso: PALHA, moveis: [[14, 3, 'altar', 'leste'], [13, 1, 'feno'], [12, 1, 'saco-milho'], [15, 1, 'gaiola-galinhas'], [16, 1, 'gaiola-galinhas'], [12, 6, 'bebedouro-aves'], [12, 5, 'ninho-palha'], [16, 6, 'sementes-aves']] },
          { nome: 'arquivo dos voos', r: [1, 8, 4, 11], piso: TABUA_ESCURA, moveis: [[1, 8, 'estante-alta'], [1, 11, 'caixote-livros'], [4, 11, 'pilha-mapas'], [4, 8, 'pilha-rolos'], [1, 9, 'tapete', 'sul']] },
          { nome: 'copa', r: [14, 8, 16, 11], piso: LADRILHO, moveis: [[16, 8, 'panelas-penduradas'], [14, 11, 'fogareiro'], [16, 11, 'barril'], [14, 8, 'cesto-legumes'], [14, 9, 'tapete', 'sul']] },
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
          { nome: 'sala', r: [6, 1, 11, 11], piso: TABUA_CLARA, moveis: [[6, 1, 'estante'], [8, 1, 'larario'], [8, 8, 'mesa'], [8, 9, 'banco', 'norte'], [6, 11, 'braseiro'], [11, 11, 'vaso-grande'], [10, 1, 'banco-espera'], [8, 8, 'tapete-azul']] },
          { nome: 'quarto da Áurea', r: [13, 1, 16, 6], piso: TABUA, moveis: [[13, 1, 'cama'], [14, 1, 'comoda'], [16, 1, 'bau-remendado'], [13, 6, 'cesto-roupa'], [13, 3, 'tapete', 'sul']] },
          {
            nome: 'terraço do céu',
            r: [1, 1, 4, 11],
            piso: PEDRA_CLARA,
            moveis: [[1, 1, 'poleiro'], [1, 9, 'vaso-oliveira'], [2, 4, 'mesa-flores'], [2, 11, 'banco-augure'], [2, 3, 'banco', 'leste'], [2, 1, 'cesto-louro'], [3, 1, 'bebedouro-aves'], [1, 8, 'vasos-mudas'], [1, 7, 'vasos-mudas'], [1, 6, 'regador-mudas'], [1, 5, 'cesto-flores'], [1, 3, 'banco-marmore'], [4, 1, 'vaso-grande'], [1, 1, 'esteira']],
          },
          { nome: 'quarto da aprendiz', r: [13, 8, 16, 11], piso: PALHA_VERDE, moveis: [[16, 8, 'cama-palha'], [13, 8, 'lamparina-pendurada'], [16, 10, 'comoda'], [15, 8, 'cesto-penas'], [14, 9, 'esteira']] },
        ],
        semPorta: [[1, 2], [3, 2]],
      },
    ],
    camas: [{ andar: 1, x: 13, y: 2 }],
    sentar: [{ andar: 1, x: 2, y: 4 }],
    mover: { 'dentro-augures': { andar: 0, x: 5, y: 3 } },
    olhar: [
      { andar: 0, x: 1, y: 1, texto: 'O mapa do céu, dividido em quatro partes. A Áurea risca nele por onde cada bando passou. Hoje o desenho parece um ponto de interrogação.' },
      { andar: 0, x: 3, y: 1, texto: 'O lítuo, o bastão torto dos áugures. Com ele a Áurea desenha no ar o pedaço do céu que vai ler.' },
      { andar: 0, x: 16, y: 1, texto: 'As galinhas sagradas. Se comem com vontade, o dia vai ser bom. Hoje elas comeram tudo e ainda pediram mais.' },
      { andar: 0, x: 16, y: 8, texto: 'Uma panelinha de mingau no fogareiro. Do lado, um prato para a Áurea e um pratinho para as galinhas.' },
      { andar: 1, x: 3, y: 3, texto: 'Do terraço dá para ver o céu inteiro de Roma, sem telhado na frente. De vez em quando passa um pombo-correio com pressa.' },
      { andar: 1, x: 13, y: 8, texto: 'O quarto da aprendiz. Na parede, desenhos de pássaros feitos com carvão, cada vez mais bonitos.' },
      { andar: 1, x: 8, y: 1, texto: 'O altarzinho da casa, com uma pena branca e um ovo pintado de azul.' },
      { andar: 0, x: 4, y: 8, texto: 'Atrás da pilha de rolos, uma tabuinha escondida: UM DIA EU VI TRÊS ESTRELAS VOANDO JUNTAS. NÃO ERAM PÁSSAROS.', escondida: true },
      {
        andar: 0, x: 1, y: 8, texto: '',
        abrir: { titulo: 'O arquivo dos voos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro do inverno', icone: 'livro', texto: 'Os voos de um inverno inteiro. Quase só corvos. A Áurea anotou: FRIO, FRIO, FRIO, SOL.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pena de águia', icone: 'ave', texto: 'Uma pena de águia enorme. Caiu no terraço num dia em que ninguém esperava.' }, { nome: 'Mapa dos ventos', icone: 'mapa', texto: 'Um mapa com setas para todo lado. Uma seta aponta para o Coliseu e tem um ponto de exclamação.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 14, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Áurea', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Óculos de pedra', icone: 'lupa', texto: 'Uma pedra transparente e lisa. A Áurea olha o céu através dela quando o sol está forte.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Capa de lã', icone: 'capa', texto: 'A capa para as noites frias no terraço. Tem penas grudadas por todo lado.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta antiga', icone: 'pagina', texto: 'Uma carta do mestre dela: O CÉU NÃO MANDA EM NINGUÉM. ELE SÓ CONTA O QUE ESTÁ VINDO.' }] },
        ] },
      },
      {
        andar: 1, x: 16, y: 1, texto: '',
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
    andares: [
      {
        nome: 'a oficina dos relógios',
        w: 20,
        h: 14,
        parede: '#5a6a8a',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'recepção', r: [7, 8, 13, 12], piso: LADRILHO_AZUL, moveis: [[7, 8, 'clepsidra-grande'], [8, 8, 'relogios-parede'], [9, 9, 'mesa', 'leste'], [12, 8, 'banco-espera'], [9, 8, 'ampulheta-grande'], [7, 12, 'vaso-grande'], [9, 9, 'tapete', 'leste']] },
          {
            nome: 'oficina',
            r: [1, 1, 18, 6],
            piso: TABUA_ESCURA,
            moveis: [[9, 1, 'relogio-agua'], [10, 1, 'relogio-agua'], [6, 1, 'prateleira-miniaturas'], [12, 1, 'parede-engrenagens'], [14, 1, 'pendulo-sibila'], [9, 4, 'mesa-relojoeiro'], [4, 1, 'bancada-engrenagens'], [3, 3, 'mesa-engrenagens'], [15, 3, 'mesa-engrenagens'], [15, 1, 'relogio-agua'], [1, 1, 'relogio-agua'], [2, 1, 'relogio-agua'], [3, 1, 'engrenagens-caixa'], [11, 1, 'caixa-parafusos'], [16, 1, 'clepsidra-quebrada'], [1, 6, 'pilha-sucata'], [1, 5, 'ferramentas-parede'], [9, 4, 'tapete']],
          },
          { nome: 'sala dos relógios parados', r: [1, 8, 5, 12], piso: PEDRA_ESCURA, moveis: [[1, 8, 'relogios-parede'], [5, 8, 'lampada-azul'], [2, 10, 'mesa'], [2, 11, 'banco', 'norte'], [1, 12, 'caixa-lembrancas'], [1, 11, 'clepsidra-quebrada'], [2, 10, 'tapete']] },
          { nome: 'cozinha', r: [15, 8, 18, 12], piso: LADRILHO, moveis: [[16, 8, 'despensa'], [17, 10, 'mesa', 'leste'], [18, 10, 'fogao'], [18, 8, 'tanque-agua', 'oeste'], [17, 10, 'tapete', 'leste']] },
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
          { nome: 'sala', r: [7, 5, 13, 12], piso: MOSAICO_AZUL, moveis: [[7, 5, 'estante'], [13, 5, 'larario'], [10, 8, 'mesa-familia', 'leste'], [10, 10, 'banco', 'norte'], [7, 12, 'braseiro'], [12, 5, 'pilha-almofadas'], [11, 5, 'relogio-agua'], [13, 12, 'vaso-grande'], [7, 8, 'banco-espera'], [13, 8, 'comoda'], [10, 8, 'tapete-azul', 'leste']] },
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA, moveis: [[9, 1, 'relogios-parede'], [10, 1, 'tocheiro'], [1, 1, 'relogios-parede'], [1, 3, 'vaso-papiro'], [18, 1, 'tocheiro'], [2, 1, 'banco'], [3, 1, 'vaso-grande'], [8, 2, 'passadeira']] },
          { nome: 'quarto da Sibila', r: [1, 5, 5, 12], piso: TABUA_CLARA, moveis: [[1, 5, 'cama'], [5, 8, 'estante'], [5, 5, 'clepsidra-grande'], [2, 5, 'espelho-bronze'], [3, 8, 'mesa', 'leste'], [5, 10, 'comoda'], [3, 10, 'banco', 'norte'], [1, 12, 'cesto-roupa'], [1, 11, 'bau-remendado'], [3, 8, 'tapete', 'leste']] },
          { nome: 'biblioteca', r: [15, 5, 18, 12], piso: TABUA_MEL, moveis: [[15, 8, 'estante-alta'], [15, 10, 'estante-alta'], [17, 8, 'mesa-leitura', 'leste'], [17, 10, 'banco', 'norte'], [17, 7, 'banco'], [18, 5, 'caixote-livros'], [18, 7, 'pilha-rolos'], [15, 12, 'lamparina-copista'], [16, 7, 'tapete-grande', 'leste']] },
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
          { nome: 'sala do relógio grande', r: [6, 1, 12, 12], piso: MARMORE, moveis: [[9, 1, 'ampulheta-grande'], [10, 1, 'clepsidra-grande'], [6, 1, 'parede-engrenagens'], [6, 2, 'clepsidra-grande'], [12, 1, 'pendulo-sibila'], [8, 1, 'relogios-parede'], [9, 6, 'mesa', 'leste'], [9, 8, 'banco', 'norte'], [11, 1, 'relogio-agua'], [6, 12, 'engrenagens-caixa'], [6, 10, 'ampulheta-grande'], [6, 7, 'estante'], [9, 6, 'tapete', 'leste']] },
          { nome: 'patamar', r: [14, 1, 18, 4], piso: PEDRA_CLARA, moveis: [[14, 1, 'relogios-parede'], [14, 4, 'lampada-azul'], [18, 1, 'lamparina-pendurada'], [15, 1, 'banco'], [16, 1, 'vaso-grande'], [15, 3, 'passadeira']] },
          { nome: 'sala das horas da noite', r: [1, 1, 4, 12], piso: LADRILHO_AZUL, moveis: [[1, 6, 'estante'], [1, 1, 'mapa-estrelas'], [4, 1, 'lampada-bronze'], [2, 6, 'mesa-calculos', 'leste'], [2, 8, 'banco-augure', 'norte'], [2, 1, 'globo-celeste'], [1, 12, 'ampulheta-grande'], [2, 6, 'tapete-azul', 'leste']] },
          { nome: 'depósito das peças', r: [14, 6, 18, 12], piso: PEDRA_ESCURA, moveis: [[15, 8, 'tabuas-empilhadas', 'leste'], [18, 6, 'bau-pecas'], [14, 8, 'caixa-parafusos'], [14, 9, 'pilha-sucata'], [14, 12, 'clepsidra-quebrada'], [14, 11, 'engrenagens-caixa'], [18, 9, 'tabuas-empilhadas']] },
        ],
        semPorta: [[0, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 1, x: 10, y: 10 }],
    mover: { 'dentro-casa-sibila': { andar: 0, x: 1, y: 1 } },
    olhar: [
      { andar: 0, x: 14, y: 1, texto: 'O pêndulo da Sibila balança devagar. Ela diz que é o único relógio de Roma que o Censor nunca pediu para ver.' },
      { andar: 0, x: 9, y: 4, texto: 'A mesa do relojoeiro, cheia de peças miúdas. Cada uma tem um lugar desenhado na madeira. Uma rodinha está fora do lugar, de propósito.' },
      { andar: 0, x: 2, y: 10, texto: 'A sala dos relógios parados. Cada um parou numa hora diferente. Embaixo de cada um, um papelzinho: O DIA EM QUE ALGUÉM FOI EMBORA.' },
      { andar: 0, x: 7, y: 8, texto: 'O relógio grande da recepção. Tem um aviso pendurado: AQUI A HORA É A CERTA. NÃO ACEITAMOS RECLAMAÇÃO DO PALÁCIO.' },
      { andar: 1, x: 10, y: 8, texto: 'A mesa da Sibila. Uma xícara de chá frio e uma tabuinha com uma conta enorme, que termina com um ponto de interrogação.' },
      { andar: 1, x: 17, y: 8, texto: 'Um livro aberto sobre relógios de sol, de água e de areia. Na margem, a Sibila escreveu: E O RELÓGIO DO CORAÇÃO?' },
      { andar: 2, x: 11, y: 1, texto: 'O relógio maior da casa. Quando ele pinga, todos os outros da casa pingam junto, um segundo depois.' },
      { andar: 2, x: 3, y: 3, texto: 'O mapa das estrelas, com as horas da noite marcadas em cada uma. Três estrelas estão circuladas com tinta azul.' },
      { andar: 2, x: 14, y: 12, texto: 'Dentro do relógio quebrado, enrolado bem fininho: um papel com uma hora escrita e a palavra AGORA. Ninguém sabe que hora é essa.', escondida: true },
      {
        andar: 0, x: 6, y: 1, texto: '',
        abrir: { titulo: 'A prateleira da oficina', tipo: 'estante', cor: '#3a4a6a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rodinha dentada', icone: 'engrenagem', texto: 'Uma rodinha de bronze com um dente a menos. É a que faz os relógios do Censor adiantarem.' }] },
          { nome: 'no meio', itens: [{ nome: 'Lista de consertos', icone: 'pagina', texto: 'TERMAS: ATRASADO. FÓRUM: ADIANTADO. COLISEU: PARADO HÁ SETE DIAS. Do lado: NÃO CONSERTAR AINDA.' }, { nome: 'Gota de vidro', icone: 'gota', texto: 'Uma gota de vidro azul. A Sibila usa para ver se a água do relógio está limpa.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Ferramentas', icone: 'mao', texto: 'Pinças, agulhas e um martelinho do tamanho de um dedo.' }] },
        ] },
      },
      {
        andar: 1, x: 5, y: 10, texto: '',
        abrir: { titulo: 'A cômoda da Sibila', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Ampulheta pequena', icone: 'relogio', texto: 'Uma ampulheta do tamanho de um polegar. Demora exatamente o tempo de um suspiro.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Véu azul', icone: 'capa', texto: 'O véu que ela usa para ir ao Oráculo. Cheira a fumaça e a óleo velho.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta sem data', icone: 'pagina', texto: 'Uma carta que diz: QUANDO VOCÊ LER ISSO, JÁ VAI SER TARDE OU CEDO. NUNCA NA HORA.' }] },
        ] },
      },
      {
        andar: 0, x: 16, y: 8, texto: '',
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
          { nome: 'entrada', r: [7, 9, 11, 11], piso: PALHA, moveis: [[7, 9, 'banco'], [11, 9, 'cesto-penas'], [7, 11, 'sementes-saquinhos'], [11, 11, 'vaso-grande'], [9, 10, 'esteira', 'sul']] },
          {
            nome: 'aviário',
            r: [1, 1, 17, 7],
            piso: PALHA_VERDE,
            moveis: [[17, 1, 'poleiro'], [16, 1, 'ninhos-pombo'], [15, 1, 'poleiro'], [14, 1, 'poleiro'], [1, 7, 'vaso-oliveira'], [12, 1, 'feno'], [8, 4, 'feno'], [17, 7, 'saco-milho'], [11, 1, 'gaiola-grande'], [10, 1, 'gaiola-grande'], [9, 1, 'gaiola-grande'], [8, 1, 'bebedouro-aves'], [7, 1, 'ninho-palha'], [6, 1, 'sementes-aves'], [5, 1, 'gaiola-pombos'], [4, 1, 'bebedouro-aves'], [3, 1, 'balde-agua'], [1, 6, 'vasos-mudas'], [1, 4, 'feno'], [17, 6, 'saco-milho'], [1, 1, 'bebedouro-aves'], [1, 3, 'ninho-palha'], [17, 3, 'feno']],
          },
          { nome: 'sala do tratador', r: [1, 9, 5, 11], piso: TABUA, moveis: [[2, 9, 'estante'], [2, 10, 'escrivaninha'], [1, 9, 'cesto-roupa'], [5, 9, 'balde-agua'], [2, 10, 'tapete', 'sul']] },
          { nome: 'enfermaria das aves', r: [13, 9, 17, 11], piso: LADRILHO_VERDE, moveis: [[15, 10, 'mesa'], [17, 9, 'gaiola-pombos'], [16, 9, 'frascos-remedio'], [13, 9, 'ninho-palha'], [15, 10, 'tapete', 'sul']] },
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
          { nome: 'patamar', r: [1, 1, 7, 4], piso: TABUA_CLARA, moveis: [[1, 4, 'lamparina-pendurada'], [7, 4, 'banco'], [1, 1, 'vaso-grande'], [3, 3, 'passadeira']] },
          { nome: 'sala', r: [9, 1, 17, 4], piso: MOSAICO, moveis: [[12, 1, 'estante'], [17, 1, 'larario'], [9, 4, 'vaso-papiro'], [14, 2, 'mesa-familia'], [14, 3, 'banco', 'norte'], [15, 3, 'banco', 'norte'], [17, 4, 'braseiro'], [14, 1, 'gaiola-pombos'], [14, 2, 'tapete']] },
          { nome: 'quarto', r: [1, 6, 7, 11], piso: TABUA, moveis: [[1, 6, 'cama'], [2, 6, 'espelho-bronze'], [4, 8, 'mesa', 'leste'], [6, 6, 'comoda'], [4, 10, 'banco', 'norte'], [1, 11, 'cesto-roupa'], [1, 10, 'bau-remendado'], [3, 6, 'gaiola-pombos'], [4, 8, 'tapete-azul', 'leste']] },
          {
            nome: 'varanda dos passarinhos',
            r: [9, 6, 17, 11],
            piso: PEDRA,
            moveis: [[10, 6, 'varal-dentro'], [9, 6, 'poleiro'], [17, 6, 'vaso-girassol'], [13, 8, 'mesa-flores', 'leste'], [13, 10, 'banco', 'norte'], [12, 6, 'cesto-penas'], [9, 11, 'bebedouro-aves'], [9, 10, 'ninho-palha'], [16, 6, 'vasos-mudas'], [15, 6, 'regador-mudas'], [13, 9, 'esteira', 'leste']],
          },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 7 }],
    sentar: [{ andar: 1, x: 13, y: 10 }],
    mover: { 'dentro-viveiro': { andar: 0, x: 11, y: 1 } },
    olhar: [
      { andar: 0, x: 16, y: 1, texto: 'Os ninhos na parede. Cada um tem um ovinho ou dois. Num deles, alguém pôs uma pedrinha redonda, e a mãe está chocando a pedra também.' },
      { andar: 0, x: 4, y: 1, texto: 'O bebedouro do meio. Os passarinhos tomam banho nele e espirram água em quem passa.' },
      { andar: 0, x: 15, y: 10, texto: 'A enfermaria das aves. Um pardal com a asa enfaixada olha para você muito sério.' },
      { andar: 0, x: 2, y: 10, texto: 'A escrivaninha do tratador. Ele anota o nome de cada passarinho. O que só canta se chama PERGUNTA.' },
      { andar: 1, x: 14, y: 1, texto: 'A gaiola da sala está aberta. O pombo de dentro não vai embora. Ele mora aqui porque quer.' },
      { andar: 1, x: 13, y: 8, texto: 'Da varanda se vê o jardim do Estádio. De manhã, o tratador solta os passarinhos aqui para tomar sol.' },
      { andar: 1, x: 4, y: 8, texto: 'O quarto do tratador tem penas por todo lado. Até no travesseiro.' },
      { andar: 1, x: 9, y: 10, texto: 'Dentro do ninho de palha, um apito de madeira em forma de passarinho. Soprando, ele canta igualzinho ao pássaro que só canta.', escondida: true },
      {
        andar: 0, x: 3, y: 9, texto: '',
        abrir: { titulo: 'A estante do tratador', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro das aves', icone: 'livro', texto: 'O livro com o desenho de cada ave do palácio. Algumas páginas têm penas coladas.' }] },
          { nome: 'no meio', itens: [{ nome: 'Lista das aves', icone: 'pagina', texto: 'A lista das aves do palácio, com o que cada uma come. O falcão tem uma linha só: NÃO DAR NA MÃO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Tabuinha dos ninhos', icone: 'quadro', texto: 'Na cera, quantos ovos tem em cada ninho. Alguém desenhou um passarinho do lado de cada número.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 6, texto: '',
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
    andares: [
      {
        nome: 'a entrada e as flautas',
        w: 22,
        h: 15,
        parede: '#a0603a',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'recepção', r: [8, 9, 14, 13], piso: TABUA_MEL, moveis: [[12, 9, 'harpa'], [13, 9, 'partituras-parede'], [8, 13, 'estandarte'], [14, 13, 'partituras-parede'], [10, 10, 'mesa-leitura'], [8, 9, 'banco-espera', 'leste'], [11, 9, 'caixa-musica'], [14, 9, 'vaso-grande'], [8, 9, 'tapete-grande']] },
          {
            nome: 'sala das flautas',
            r: [1, 1, 10, 7],
            piso: TABUA_CLARA,
            moveis: [[5, 1, 'estante-flautas'], [1, 1, 'partituras-parede'], [5, 4, 'mesa-mestre'], [5, 5, 'bancos-alunos', 'norte'], [5, 3, 'bancos-alunos'], [2, 1, 'harpa'], [3, 1, 'busto-poeta'], [4, 1, 'pilha-almofadas'], [10, 1, 'vaso-grande'], [7, 1, 'estante'], [1, 3, 'escrivaninha'], [5, 3, 'tapete', 'leste']],
          },
          {
            nome: 'sala dos tambores',
            r: [12, 1, 20, 7],
            piso: TABUA_ESCURA,
            moveis: [[12, 1, 'trombeta-parede'], [15, 4, 'mesa-leitura'], [15, 5, 'banco-comprido', 'norte'], [13, 1, 'tambores-musica'], [14, 1, 'tambores-musica'], [15, 1, 'cimbalos'], [16, 1, 'pilha-almofadas'], [17, 1, 'tambores-musica'], [18, 1, 'caixa-musica'], [20, 4, 'estante'], [15, 4, 'tapete']],
          },
          { nome: 'guarda-instrumentos', r: [1, 9, 6, 13], piso: TABUA, moveis: [[3, 9, 'estante-flautas'], [3, 11, 'mesa-leitura'], [3, 12, 'banco', 'norte'], [4, 12, 'banco', 'norte'], [1, 9, 'bau-pecas'], [2, 9, 'caixote-livros'], [3, 13, 'tambores-musica'], [6, 9, 'harpa'], [3, 11, 'esteira']] },
          { nome: 'copa dos alunos', r: [16, 9, 20, 13], piso: LADRILHO, moveis: [[17, 9, 'despensa'], [18, 11, 'mesa'], [18, 12, 'banco', 'norte'], [16, 9, 'fogareiro'], [20, 9, 'cesto-paes'], [16, 13, 'barril'], [18, 11, 'tapete']] },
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
          { nome: 'sala da harpa', r: [8, 9, 14, 13], piso: MOSAICO_SOL, moveis: [[12, 9, 'caixa-musica'], [13, 9, 'harpa'], [8, 9, 'estante-flautas'], [8, 13, 'partituras-parede'], [10, 11, 'mesa-leitura'], [10, 12, 'banco', 'norte'], [14, 13, 'harpa'], [14, 12, 'harpa'], [10, 11, 'tapete-azul']] },
          { nome: 'corredor', r: [1, 1, 20, 3], piso: TABUA, moveis: [[1, 1, 'partituras-parede'], [1, 3, 'vaso-papiro'], [2, 1, 'tocheiro'], [10, 1, 'banco-espera'], [9, 1, 'busto-poeta'], [9, 2, 'passadeira']] },
          { nome: 'sala do coro', r: [1, 5, 6, 13], piso: TABUA_CLARA, moveis: [[5, 5, 'estante'], [3, 9, 'mesa-mestre'], [3, 10, 'bancos-alunos', 'norte'], [3, 8, 'bancos-alunos'], [1, 5, 'caixa-musica'], [2, 5, 'pilha-almofadas'], [1, 13, 'vaso-grande'], [1, 8, 'escrivaninha'], [3, 8, 'tapete', 'leste']] },
          { nome: 'sala do mestre', r: [16, 5, 20, 13], piso: TABUA_VINHO, moveis: [[16, 5, 'cama'], [16, 9, 'estante'], [20, 5, 'partituras-parede'], [18, 8, 'escrivaninha', 'leste'], [16, 11, 'comoda'], [18, 10, 'banco', 'norte'], [18, 7, 'banco'], [16, 13, 'bau-remendado'], [17, 5, 'harpa'], [17, 7, 'tapete-grande', 'leste']] },
          { nome: 'sala de ensaio', r: [8, 5, 14, 7], piso: XADREZ_ESCURO, moveis: [[8, 5, 'estante-flautas'], [14, 5, 'cortina-ensaio'], [13, 5, 'tambores-musica'], [12, 5, 'cimbalos'], [10, 6, 'tapete', 'sul']] },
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
          { nome: 'terraço do ensaio', r: [8, 9, 14, 13], piso: PEDRA_CLARA, moveis: [[12, 9, 'vaso-oliveira'], [13, 9, 'vaso-girassol'], [8, 9, 'vaso-girassol'], [9, 9, 'vaso-oliveira'], [10, 11, 'mesa-flores'], [10, 12, 'banco', 'norte'], [8, 13, 'harpa'], [10, 9, 'vasos-mudas'], [10, 11, 'esteira']] },
          { nome: 'patamar', r: [16, 1, 20, 4], piso: PEDRA, moveis: [[16, 1, 'estandarte'], [16, 4, 'vaso-papiro'], [17, 1, 'lampada-bronze'], [18, 1, 'tocheiro'], [19, 1, 'banco'], [17, 3, 'passadeira']] },
          { nome: 'dormitório dos alunos', r: [1, 1, 6, 13], piso: TABUA_MEL, moveis: [[1, 1, 'beliche'], [2, 1, 'beliche'], [6, 1, 'beliche'], [1, 6, 'estante-flautas'], [3, 7, 'mesa'], [1, 9, 'comoda'], [3, 8, 'banco', 'norte'], [4, 8, 'banco', 'norte'], [1, 13, 'bau-viajante'], [1, 12, 'cesto-roupa'], [3, 7, 'tapete-azul']] },
          { nome: 'quarto da Eco', r: [16, 6, 20, 13], piso: TABUA_CLARA, moveis: [[16, 6, 'cama-crianca'], [16, 9, 'estante-flautas'], [20, 6, 'janela-noite'], [18, 9, 'mesa', 'leste'], [16, 11, 'comoda'], [18, 11, 'banco', 'norte'], [16, 8, 'caixa-lembrancas'], [16, 13, 'bau-remendado'], [17, 6, 'cesto-brinquedos'], [18, 9, 'tapete', 'leste']] },
          { nome: 'sala das partituras', r: [8, 1, 14, 7], piso: TABUA_ESCURA, moveis: [[8, 1, 'prateleira-tinteiros'], [11, 5, 'mesa-copista'], [12, 7, 'banco'], [13, 7, 'pilha-rolos'], [8, 7, 'penas-escrever'], [11, 5, 'tapete'], [10, 1, 'estante'], [12, 1, 'caixote-livros'], [13, 1, 'prateleira-tinteiros']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
    ],
    camas: [{ andar: 1, x: 16, y: 6 }],
    sentar: [{ andar: 0, x: 8, y: 10 }, { andar: 2, x: 19, y: 1 }],
    mover: { 'dentro-escola-musica': { andar: 0, x: 5, y: 1 } },
    olhar: [
      { andar: 0, x: 5, y: 4, texto: 'A mesa do mestre de flauta. Uma tabuinha com a lição do dia: TOQUE A PERGUNTA. DEPOIS, TOQUE A RESPOSTA. DEPOIS, TOQUE OUTRA PERGUNTA.' },
      { andar: 0, x: 15, y: 1, texto: 'Os tambores da escola. O maior tem um remendo de couro. Diz a lenda que foi furado por uma batida forte demais.' },
      { andar: 0, x: 11, y: 9, texto: 'A caixinha de música da recepção. Ela toca três notas e para. Ninguém sabe como é o resto da música.' },
      { andar: 1, x: 14, y: 13, texto: 'As duas harpas da sala. Uma tem todas as cordas. A outra tem só sete, e soa mais bonita.' },
      { andar: 1, x: 3, y: 8, texto: 'A sala do coro. No quadro, a letra de uma canção sem palavras: só LA, LA, LA. A Lei não tem o que proibir.' },
      { andar: 1, x: 18, y: 8, texto: 'A escrivaninha do mestre. Uma carta pela metade para um aluno que foi embora. Termina em: VOLTE QUANDO QUISER, A PORTA NÃO TEM TRANCA.' },
      { andar: 2, x: 18, y: 11, texto: 'O quarto da Eco. A cama está feita e a flauta pequena está em cima do travesseiro, esperando.' },
      { andar: 2, x: 3, y: 8, texto: 'O dormitório dos alunos. Cada beliche tem um nome riscado e um desenho de instrumento.' },
      { andar: 2, x: 8, y: 9, texto: 'Do terraço se ouve a cidade inteira: martelos, pombos, sinos. O mestre diz que isso também é música.' },
      { andar: 2, x: 16, y: 8, texto: 'Dentro da caixa de lembranças, uma partitura com uma música inteira. No alto: A MÚSICA PROIBIDA. Embaixo, em letra de criança: É A MAIS BONITA.', escondida: true },
      {
        andar: 0, x: 3, y: 9, texto: '',
        abrir: { titulo: 'O armário dos instrumentos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Flauta dupla', icone: 'som', texto: 'Uma flauta com dois canos. Tocando os dois juntos, parece que são duas pessoas conversando.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pandeiro', icone: 'tambor', texto: 'Um pandeiro com guizos de bronze. Faltam dois guizos.' }, { nome: 'Cordas de harpa', icone: 'corda', texto: 'Um rolo de cordas de tripa, para trocar as que arrebentam.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Sino pequeno', icone: 'sino', texto: 'O sino do fim da aula. Os alunos dizem que é o instrumento mais bonito da escola.' }] },
        ] },
      },
      {
        andar: 1, x: 16, y: 11, texto: '',
        abrir: { titulo: 'A cômoda do mestre', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lista de alunos', icone: 'pagina', texto: 'Os alunos da escola. O nome do Calisto tem uma estrelinha do lado.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Túnica de concerto', icone: 'capa', texto: 'A túnica bordada de dourado que o mestre usava nos concertos do palácio. Faz tempo que não sai da gaveta.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Lira quebrada', icone: 'peca', texto: 'Os pedaços de uma lira pequena. Ele guarda para consertar um dia.' }] },
        ] },
      },
      {
        andar: 0, x: 17, y: 9, texto: '',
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
          { nome: 'vestíbulo', r: [7, 9, 13, 12], piso: MOSAICO, moveis: [[7, 9, 'banco-espera'], [7, 12, 'pedestal'], [13, 12, 'busto-poeta'], [9, 11, 'passadeira']] },
          {
            nome: 'galeria',
            r: [1, 1, 18, 7],
            piso: MARMORE,
            moveis: [[1, 1, 'afresco'], [2, 1, 'afresco'], [3, 1, 'afresco'], [4, 1, 'escada-pintor'], [5, 1, 'banco-marmore'], [7, 1, 'pedestal-vazio'], [8, 4, 'passadeira']],
          },
          { nome: 'ateliê', r: [1, 9, 5, 12], piso: TERRA, moveis: [[1, 9, 'potes-tinta'], [2, 9, 'escada-pintor'], [3, 10, 'mesa-pintura', 'leste'], [3, 9, 'banco'], [1, 12, 'esbocos-chao'], [3, 10, 'esteira', 'leste']] },
          { nome: 'depósito das tintas', r: [15, 9, 18, 12], piso: PEDRA_ESCURA, moveis: [[18, 9, 'caldeirao-tinta'], [15, 12, 'tina-cal'], [18, 12, 'potes-tinta-preta'], [18, 11, 'baldes-cal'], [15, 10, 'tapete', 'sul']] },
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
          { nome: 'patamar', r: [12, 1, 18, 4], piso: TABUA, moveis: [[12, 4, 'lamparina-pendurada'], [18, 4, 'banco'], [12, 1, 'vaso-grande'], [14, 3, 'passadeira']] },
          { nome: 'sala', r: [1, 1, 10, 4], piso: MOSAICO_SOL, moveis: [[5, 1, 'estante'], [1, 1, 'afresco'], [2, 1, 'afresco'], [3, 1, 'larario'], [5, 3, 'mesa'], [5, 4, 'banco'], [1, 4, 'braseiro'], [5, 3, 'tapete-azul', 'sul']] },
          { nome: 'quarto', r: [1, 6, 7, 12], piso: TABUA_CLARA, moveis: [[1, 6, 'cama'], [6, 6, 'estante'], [2, 6, 'escada-pintor'], [3, 6, 'espelho-bronze'], [3, 9, 'mesa'], [7, 8, 'comoda'], [3, 10, 'banco', 'norte'], [1, 12, 'cesto-roupa'], [1, 11, 'bau-remendado'], [3, 9, 'tapete']] },
          { nome: 'cozinha', r: [9, 6, 13, 12], piso: LADRILHO, moveis: [[13, 6, 'panelas-penduradas'], [11, 6, 'despensa'], [11, 8, 'mesa-familia', 'leste'], [9, 8, 'fogao'], [11, 10, 'banco', 'norte'], [12, 8, 'banco', 'oeste'], [9, 12, 'barril'], [13, 8, 'cesto-legumes'], [11, 8, 'tapete', 'leste']] },
          { nome: 'sala dos esboços', r: [15, 6, 18, 12], piso: TABUA_ESCURA, moveis: [[18, 6, 'potes-tinta'], [16, 9, 'mesa-pintura'], [16, 10, 'banco', 'norte'], [15, 9, 'esbocos-chao'], [15, 10, 'pilha-rolos'], [18, 11, 'estante'], [16, 9, 'esteira']] },
        ],
        semPorta: [[0, 3], [2, 3], [3, 4]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 7 }],
    sentar: [{ andar: 0, x: 5, y: 1 }],
    mover: { 'dentro-afrescos': { andar: 0, x: 2, y: 1 } },
    olhar: [
      { andar: 0, x: 1, y: 1, texto: 'O primeiro afresco: o Tibre, com barquinhos e um pescador dormindo. Alguém desenhou um peixe roubando a isca dele.' },
      { andar: 0, x: 3, y: 1, texto: 'O afresco das Termas, cheio de gente conversando no vapor. Cada boca está aberta. Ninguém está calado.' },
      { andar: 0, x: 7, y: 1, texto: 'Um pedestal vazio. A plaquinha diz: O PRÓXIMO. O Mirão diz que está esperando alguém que mereça.' },
      { andar: 0, x: 1, y: 9, texto: 'O ateliê do Mirão. Pincéis de pelo de cabra e potes de tinta feita de terra, de flor e de carvão.' },
      { andar: 0, x: 15, y: 12, texto: 'O depósito das tintas. Tem um balde enorme de tinta cinza, ainda fechado. Em cima, alguém escreveu: NÃO.' },
      { andar: 1, x: 1, y: 1, texto: 'Na sala, um afresco pequeno: uma mulher rindo. É a única pintura da casa que não tem cinza por cima.' },
      { andar: 1, x: 16, y: 8, texto: 'Os esboços espalhados no chão. São rostos da cidade: o padeiro, a costureira, um gladiador de cabelo curto.' },
      { andar: 1, x: 11, y: 8, texto: 'Na mesa da cozinha, um prato com restos de tinta. O Mirão às vezes esquece e come com o pincel do lado.' },
      { andar: 0, x: 4, y: 1, texto: 'Bem embaixo da escada de pintor, num cantinho da parede, um desenho pequeno de três estrelas. A tinta é nova.', escondida: true },
      {
        andar: 1, x: 7, y: 8, texto: '',
        abrir: { titulo: 'A cômoda do Mirão', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pincel fino', icone: 'mao', texto: 'O pincel mais fino da casa, de um pelo só. Para pintar cílios.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Recibo', icone: 'moeda', texto: 'O recibo da tinta cinza. A MAIS BARATA QUE TIVER, está escrito na letra do Mirão.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Retrato', icone: 'quadro', texto: 'Um retratinho da mesma mulher do afresco da sala. Atrás: PARA LEMBRAR COMO É RIR.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 6, texto: '',
        abrir: { titulo: 'A estante do quarto', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro das cores', icone: 'livro', texto: 'Um livro com cem tons de vermelho. A página do cinza foi arrancada.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pigmento azul', icone: 'gota', texto: 'Um pó azul caríssimo, que vem do outro lado do mar. Só um saquinho.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 11, y: 6, texto: '',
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
    andares: [
      {
        nome: 'as cozinhas',
        w: 22,
        h: 15,
        parede: '#b06a48',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'copa', r: [8, 9, 14, 13], piso: LADRILHO, moveis: [[9, 9, 'balcao-potes'], [13, 9, 'balcao-potes'], [12, 10, 'mesa-pratos', 'leste'], [8, 12, 'banco-espera'], [12, 9, 'cesto-paes'], [14, 13, 'pratos-barro'], [12, 10, 'tapete', 'leste']] },
          {
            nome: 'cozinha grande',
            r: [1, 1, 20, 7],
            piso: TERRA_ESCURA,
            moveis: [[1, 1, 'panelas-penduradas'], [2, 1, 'panelas-penduradas'], [10, 3, 'mesa-banquete'], [10, 1, 'forno-pedra'], [8, 1, 'forno-pao'], [6, 1, 'fogao'], [3, 5, 'mesa-massa'], [17, 5, 'mesa-sova'], [3, 1, 'tanque-agua'], [10, 5, 'banco', 'norte'], [3, 6, 'banco', 'norte'], [5, 1, 'grelha'], [12, 1, 'grelha'], [13, 1, 'caldeirao'], [1, 7, 'pilha-lenha'], [20, 7, 'sacos-farinha'], [20, 6, 'anforas-garum'], [14, 1, 'pilao'], [15, 1, 'cesto-legumes'], [16, 1, 'balde-agua'], [10, 4, 'esteira', 'leste']],
          },
          { nome: 'despensa', r: [1, 9, 6, 13], piso: TERRA, moveis: [[3, 9, 'despensa'], [1, 9, 'peixes-pendurados'], [3, 11, 'tabuas-empilhadas'], [6, 9, 'anforas-garum'], [5, 9, 'anforas-vinho'], [1, 13, 'sacos-grao'], [1, 12, 'barril'], [2, 9, 'cesto-uvas']] },
          { nome: 'sala de lavar', r: [16, 9, 20, 13], piso: LADRILHO_AZUL, moveis: [[20, 10, 'tanque-lavar'], [20, 12, 'tanque-lavar'], [20, 9, 'balde-agua'], [16, 9, 'pratos-barro'], [17, 9, 'pilha-toalhas'], [17, 11, 'tapete']] },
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
          { nome: 'antessala', r: [9, 9, 14, 13], piso: MARMORE, moveis: [[9, 9, 'pedestal'], [10, 9, 'busto-poeta'], [11, 11, 'mesa-familia'], [14, 9, 'banco-espera', 'oeste'], [13, 9, 'pedestal'], [9, 13, 'busto-poeta'], [14, 13, 'vaso-grande'], [12, 9, 'vaso-grande'], [11, 11, 'tapete-azul']] },
          {
            nome: 'salão do banquete',
            r: [1, 1, 7, 13],
            piso: MOSAICO,
            moveis: [[1, 1, 'estatua-ninfa'], [2, 8, 'mesa-banquete'], [4, 9, 'mesa-banquete'], [3, 6, 'mesa-banquete'], [4, 11, 'mesa-banquete'], [2, 1, 'mesa-banquete'], [5, 1, 'leito-mesa'], [1, 4, 'leito-mesa'], [1, 8, 'leito-mesa'], [1, 12, 'leito-mesa'], [7, 8, 'leito-mesa'], [7, 12, 'leito-mesa'], [4, 8, 'banco', 'norte'], [2, 10, 'banco', 'norte'], [7, 5, 'harpa'], [4, 6, 'tapete', 'leste']],
          },
          { nome: 'sala dos vinhos', r: [16, 1, 20, 13], piso: TABUA_VINHO, moveis: [[17, 1, 'balcao-degustacao'], [16, 1, 'quadro-vinhos'], [17, 8, 'mesa-familia'], [16, 5, 'barris-vinho'], [17, 9, 'banco', 'norte'], [18, 9, 'banco', 'norte'], [16, 13, 'anforas-vinho'], [17, 8, 'tapete']] },
          { nome: 'sala dos músicos', r: [9, 1, 14, 7], piso: TABUA_MEL, moveis: [[14, 2, 'estante-flautas'], [14, 6, 'banco-comprido'], [9, 1, 'harpa'], [14, 1, 'tambores-musica'], [10, 1, 'pilha-almofadas'], [11, 4, 'tapete'], [12, 4, 'mesa-leitura']] },
        ],
        
      },
      {
        nome: 'os quartos dos cozinheiros',
        w: 22,
        h: 15,
        parede: '#7a5040',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sala comum', r: [8, 9, 14, 13], piso: TABUA, moveis: [[9, 9, 'barril'], [10, 9, 'cesto-roupa'], [14, 9, 'lamparina-pendurada'], [11, 11, 'mesa-dados'], [11, 12, 'banco', 'norte'], [8, 13, 'cesto-roupa'], [14, 13, 'barril'], [11, 11, 'esteira']] },
          { nome: 'corredor', r: [1, 1, 20, 3], piso: TABUA_CLARA, moveis: [[1, 1, 'vaso-papiro'], [1, 3, 'tocheiro'], [2, 1, 'banco'], [3, 1, 'barril'], [4, 1, 'vaso-grande'], [9, 2, 'passadeira']] },
          { nome: 'quarto do Apício', r: [1, 5, 6, 13], piso: TABUA_ESCURA, moveis: [[5, 5, 'cama-grande'], [1, 8, 'estante'], [1, 5, 'espelho-bronze'], [3, 9, 'escrivaninha'], [1, 10, 'comoda'], [3, 10, 'banco', 'norte'], [1, 13, 'braseiro'], [6, 13, 'bau-viajante'], [2, 5, 'cesto-ervas'], [3, 9, 'tapete-azul']] },
          { nome: 'sala do garum', r: [16, 5, 20, 13], piso: TERRA_ESCURA, moveis: [[16, 5, 'potes-ervas'], [20, 5, 'peixes-pendurados'], [18, 8, 'mesa-oficina', 'leste'], [16, 8, 'balanca-grande'], [18, 10, 'banco', 'norte'], [18, 7, 'banco'], [16, 13, 'anforas-garum'], [16, 12, 'anforas-garum'], [16, 11, 'sacos-grao'], [16, 10, 'barril'], [16, 7, 'gaveta-lacrada'], [18, 8, 'esteira', 'leste']] },
          { nome: 'quarto dos ajudantes', r: [8, 5, 14, 7], piso: PALHA, moveis: [[8, 5, 'beliche'], [9, 5, 'beliche'], [14, 5, 'lamparina-pendurada'], [14, 7, 'bau-remendado'], [13, 5, 'cesto-roupa'], [8, 6, 'esteira', 'sul']] },
        ],
        semPorta: [[2, 4], [4, 3], [0, 3]],
      },
    ],
    camas: [{ andar: 2, x: 5, y: 6 }],
    sentar: [{ andar: 1, x: 5, y: 1 }],
    mover: { 'dentro-cozinha-palacio': { andar: 1, x: 7, y: 5 } },
    olhar: [
      { andar: 0, x: 12, y: 1, texto: 'As grelhas do palácio, enormes. Já assaram um boi inteiro. Hoje assam três pães.' },
      { andar: 0, x: 13, y: 1, texto: 'O caldeirão da sopa. Dentro, água, uma cebola e um nabo. O Apício olha para ele com saudade de outros tempos.' },
      { andar: 0, x: 20, y: 6, texto: 'As ânforas de garum, o molho de peixe. Tem cheiro de mar e de coisa velha. O Apício diz que é o cheiro do sabor.' },
      { andar: 0, x: 20, y: 9, texto: 'A sala de lavar. Pilhas de pratos limpos que ninguém usa. O ajudante lava assim mesmo, todo dia.' },
      { andar: 1, x: 4, y: 7, texto: 'O salão do banquete. Os sofás de comer deitado estão cobertos de pano, para não pegar poeira.' },
      { andar: 1, x: 18, y: 8, texto: 'A sala dos vinhos. Cada barril tem o nome de uma festa que ainda não aconteceu.' },
      { andar: 1, x: 10, y: 1, texto: 'A sala dos músicos que tocavam no banquete. Os instrumentos estão afinados, esperando a próxima festa.' },
      { andar: 2, x: 18, y: 8, texto: 'A mesa do garum secreto. Peixe, sal, sol e uma coisa que o Apício risca da receita toda vez que escreve.' },
      { andar: 2, x: 14, y: 5, texto: 'O quarto dos ajudantes. Dois beliches, e um bilhete na parede: QUEM ACORDAR PRIMEIRO ACENDE O FORNO.' },
      { andar: 2, x: 16, y: 7, texto: 'Embaixo da gaveta lacrada, colado com cera, um papelzinho: O SEGREDO É UMA PITADA DE PACIÊNCIA. E MEL.', escondida: true },
      {
        andar: 0, x: 3, y: 9, texto: '',
        abrir: { titulo: 'A despensa do palácio', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pimenta', icone: 'saco', texto: 'Um saquinho de pimenta, que vale mais que ouro. Está trancado com cadeado.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Figos secos', icone: 'folha', texto: 'Figos secos de Óstia. O Apício conta quantos tem toda noite.' }, { nome: 'Queijo', icone: 'gota', texto: 'Um queijo do tamanho de uma roda de carroça.' }] },
          { nome: 'no chão', itens: [{ nome: 'Sal', icone: 'saco', texto: 'Um saco de sal grosso. Para o garum, para o pão e para jogar por cima do ombro, para dar sorte.' }] },
        ] },
      },
      {
        andar: 2, x: 1, y: 10, texto: '',
        abrir: { titulo: 'A cômoda do Apício', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Livro de receitas', icone: 'livro', texto: 'O livro de receitas do Apício. Cem receitas riscadas. Ao lado de cada uma: PROIBIDA, MAS GOSTOSA.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Avental', icone: 'capa', texto: 'O avental de festa, branco, com uma mancha de molho que nunca sai.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Colher de prata', icone: 'mao', texto: 'A colher de provar. Tem um dente marcado de tanto ser mordida.' }] },
        ] },
      },
      {
        andar: 2, x: 6, y: 13, texto: '',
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
          { nome: 'posto', r: [4, 6, 10, 9], piso: PEDRA_ESCURA, moveis: [[4, 9, 'escudo-guarda'], [10, 9, 'lancas-posto'], [8, 8, 'mesa-dados'], [8, 7, 'banco'], [10, 8, 'balde-agua-guarda'], [6, 6, 'estante'], [8, 7, 'tapete']] },
          { nome: 'sala das armas', r: [1, 1, 6, 4], piso: PEDRA, moveis: [[1, 1, 'suporte-lancas'], [2, 1, 'suporte-armas'], [3, 1, 'escudos-parede'], [6, 1, 'bau-pecas'], [4, 1, 'pedra-afiar-mo'], [6, 3, 'estante'], [2, 2, 'tapete']] },
          { nome: 'sala do descanso', r: [8, 1, 12, 4], piso: TABUA, moveis: [[10, 1, 'catre'], [12, 4, 'lanterna-reserva'], [9, 2, 'mesa-dados', 'leste'], [9, 1, 'banco'], [11, 1, 'barril'], [9, 1, 'tapete', 'leste']] },
          { nome: 'cela', r: [1, 6, 2, 9], piso: TERRA_ESCURA, moveis: [[1, 9, 'catre-guarda'], [2, 6, 'lamparina-pendurada']] },
        ],
      },
      {
        nome: 'o dormitório',
        w: 14,
        h: 11,
        parede: '#6e6a64',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'patamar', r: [8, 1, 12, 4], piso: TABUA_ESCURA, moveis: [[8, 1, 'banco'], [8, 4, 'vaso-grande']] },
          { nome: 'dormitório', r: [1, 1, 6, 9], piso: TABUA, moveis: [[1, 1, 'catre-guarda'], [2, 1, 'catre-guarda'], [3, 1, 'catre-guarda'], [4, 1, 'catre-guarda'], [1, 4, 'nichos-roupa'], [5, 1, 'escudo-redondo'], [3, 5, 'mesa'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'], [1, 9, 'bau-viajante'], [6, 1, 'balde-agua'], [3, 5, 'esteira']] },
          { nome: 'sala do capitão', r: [8, 6, 12, 9], piso: XADREZ_ESCURO, moveis: [[8, 6, 'cama'], [12, 7, 'estante'], [12, 6, 'mapa-galerias'], [9, 8, 'escrivaninha'], [9, 7, 'banco'], [9, 7, 'tapete']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 8, y: 7 }],
    sentar: [{ andar: 1, x: 8, y: 1 }],
    mover: { 'dentro-guarita': { andar: 0, x: 9, y: 2 } },
    olhar: [
      { andar: 0, x: 8, y: 8, texto: 'A mesa do posto. Um dado de osso está de pé, apoiado na quina. Ninguém tem coragem de mexer.' },
      { andar: 0, x: 1, y: 1, texto: 'As lanças do palácio, brilhando de tão limpas. Faz anos que ninguém precisa usar.' },
      { andar: 0, x: 4, y: 1, texto: 'A pedra de afiar. O Severo afia a lança toda noite, mesmo sem precisar. Diz que ajuda a pensar.' },
      { andar: 0, x: 2, y: 6, texto: 'A cela da guarita. A porta não tem tranca. Lá dentro, só um gato dormindo no catre.' },
      { andar: 1, x: 3, y: 5, texto: 'O dormitório dos guardas. Quatro catres, quatro cobertores dobrados do mesmo jeito. Um deles está mais torto.' },
      { andar: 1, x: 12, y: 6, texto: 'O mapa dos corredores do palácio. Uma porta está pintada de preto e escrita: NÃO.' },
      { andar: 1, x: 8, y: 4, texto: 'Da janela do patamar se vê a rua do palácio. Daqui o Severo vigia quem passa. Quase ninguém passa.' },
      { andar: 1, x: 4, y: 2, texto: 'Embaixo do catre do canto, uma tabuinha com doze riscos. Onze estão apagados. Alguém está pagando os turnos do Severo em segredo.', escondida: true },
      {
        andar: 0, x: 6, y: 1, texto: '',
        abrir: { titulo: 'O baú das armas', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Elmo de festa', icone: 'escudo', texto: 'Um elmo com penacho vermelho. Só para desfile. O penacho está meio careca.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Corneta', icone: 'som', texto: 'A corneta de alarme. Tem um bilhete enrolado dentro: SÓ SE FOR SÉRIO MESMO.' }] },
        ] },
      },
      {
        andar: 1, x: 12, y: 7, texto: '',
        abrir: { titulo: 'A estante do capitão', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro dos turnos', icone: 'livro', texto: 'Quem vigia, quando vigia. O nome do Severo aparece em quase todas as noites.' }] },
          { nome: 'no meio', itens: [{ nome: 'Mapa das rondas', icone: 'mapa', texto: 'O mapa das rondas da noite. Uma porta do palácio está circulada, sem explicação.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Regulamento da guarda', icone: 'pagina', texto: 'O regulamento da guarda. Na regra 12, NÃO JOGAR DADOS EM SERVIÇO, alguém escreveu do lado: SÓ UM POUQUINHO.' }] },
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
          { nome: 'entrada', r: [6, 8, 10, 10], piso: TERRA, moveis: [[6, 8, 'balde-agua'], [10, 8, 'regador-mudas'], [6, 10, 'vaso-grande'], [10, 10, 'cesto-flores'], [8, 9, 'esteira', 'sul']] },
          {
            nome: 'estufa',
            r: [1, 1, 15, 6],
            piso: PALHA_VERDE,
            moveis: [[1, 1, 'ramos-secando'], [1, 6, 'vaso-oliveira'], [1, 5, 'vaso-papiro'], [1, 4, 'vaso-girassol'], [8, 3, 'mesa-flores', 'leste'], [3, 3, 'mesa-flores'], [8, 5, 'banco', 'norte'], [3, 4, 'banco', 'norte'], [2, 1, 'cesto-louro'], [3, 1, 'carrinho-terra'], [1, 3, 'vasos-mudas'], [15, 6, 'vasos-mudas'], [15, 5, 'vasos-mudas'], [15, 4, 'vasos-mudas'], [15, 3, 'vasos-mudas'], [12, 3, 'mesa-flores'], [12, 4, 'banco', 'norte'], [13, 4, 'banco', 'norte'], [8, 4, 'esteira', 'leste']],
          },
          { nome: 'depósito das ferramentas', r: [1, 8, 4, 10], piso: TERRA_ESCURA, moveis: [[1, 8, 'ferramentas-jardim'], [2, 8, 'carrinho-terra'], [3, 8, 'sementes-saquinhos'], [4, 8, 'balde-agua'], [2, 9, 'esteira', 'sul']] },
          { nome: 'cozinha', r: [12, 8, 15, 10], piso: LADRILHO, moveis: [[15, 8, 'panelas-penduradas'], [13, 8, 'despensa'], [15, 10, 'fogareiro'], [12, 8, 'cesto-legumes'], [12, 9, 'tapete', 'sul']] },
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
          { nome: 'patamar', r: [10, 1, 15, 4], piso: TABUA, moveis: [[10, 4, 'banco'], [15, 4, 'cesto-flores'], [10, 1, 'vaso-grande'], [11, 3, 'passadeira']] },
          { nome: 'quarto', r: [1, 1, 8, 4], piso: TABUA_CLARA, moveis: [[1, 1, 'cama'], [8, 4, 'vaso-girassol'], [4, 2, 'mesa'], [4, 1, 'comoda'], [4, 3, 'banco', 'norte'], [8, 1, 'cesto-roupa'], [7, 1, 'bau-remendado'], [4, 2, 'tapete']] },
          { nome: 'secadouro das sementes', r: [1, 6, 8, 10], piso: PALHA, moveis: [[1, 6, 'ramos-secando'], [2, 6, 'ervas-penduradas'], [4, 8, 'mesa'], [4, 9, 'banco', 'norte'], [5, 9, 'banco', 'norte'], [8, 6, 'sacos-grao'], [3, 6, 'sementes-saquinhos'], [4, 6, 'cesto-trigo'], [5, 6, 'peneira-grande'], [4, 8, 'esteira']] },
          { nome: 'sala', r: [10, 6, 15, 10], piso: MOSAICO, moveis: [[14, 6, 'estante'], [10, 6, 'larario'], [10, 10, 'vaso-oliveira'], [12, 8, 'mesa-familia'], [12, 9, 'banco', 'norte'], [15, 10, 'braseiro'], [12, 8, 'tapete']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 2 }],
    sentar: [{ andar: 1, x: 12, y: 9 }],
    mover: { 'dentro-jardineiro': { andar: 0, x: 2, y: 1 } },
    olhar: [
      { andar: 0, x: 15, y: 5, texto: 'As mudas de louro, enfileiradas. Cada vasinho tem o nome de quem encomendou. Um diz: O CENSOR. Esse está meio murcho.' },
      { andar: 0, x: 1, y: 1, texto: 'Ramos de alecrim e lavanda secando de cabeça para baixo. A estufa inteira cheira a domingo.' },
      { andar: 0, x: 3, y: 1, texto: 'O carrinho de terra, com uma roda torta. A Flora diz que ele anda melhor assim.' },
      { andar: 0, x: 1, y: 8, texto: 'As ferramentas penduradas, cada uma no seu desenho na parede. A tesoura de podar reto está com a lâmina virada para a parede.' },
      { andar: 1, x: 4, y: 8, texto: 'Sementes de tudo, separadas em saquinhos: trigo, louro, girassol, flor-de-lis. Um saquinho diz só: SURPRESA.' },
      { andar: 1, x: 12, y: 8, texto: 'Na mesa da sala, uma planta torta dentro de um copo. Ela cresce para o lado, procurando a janela.' },
      { andar: 1, x: 8, y: 1, texto: 'Embaixo do travesseiro da Flora, uma folha de louro seca. Ela também quer sonhar com a resposta.' },
      { andar: 1, x: 15, y: 4, texto: 'Dentro do cesto de flores, um vasinho com três sementes plantadas em triângulo, com uma plaquinha: AS TRÊS ESTRELAS VÃO FLORIR.', escondida: true },
      {
        andar: 0, x: 13, y: 8, texto: '',
        abrir: { titulo: 'A despensa da Flora', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Mel de flor', icone: 'gota', texto: 'Um pote de mel feito pelas abelhas do jardim do Estádio.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Tomates', icone: 'tomate', texto: 'Tomates tortos, mas docinhos. Plantados escondidos atrás dos louros.' }, { nome: 'Pão de ervas', icone: 'saco', texto: 'Um pão com alecrim por cima.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 1, texto: '',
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
          { nome: 'loja', r: [4, 5, 10, 9], piso: LADRILHO_ROSA, moveis: [[4, 5, 'balcao'], [9, 5, 'prateleira-velas'], [4, 8, 'prateleira-velas'], [10, 9, 'velas-penduradas'], [8, 6, 'mesa', 'leste'], [8, 5, 'cesto-oferendas'], [10, 8, 'lamparina-votiva'], [8, 6, 'tapete', 'leste']] },
          { nome: 'oficina da cera', r: [1, 1, 13, 3], piso: TERRA, moveis: [[1, 1, 'velas-penduradas'], [2, 1, 'velas-penduradas'], [5, 2, 'mesa-cera'], [1, 3, 'pilha-lenha'], [3, 1, 'barril'], [4, 1, 'tacho-cera'], [5, 1, 'cesto-pavios'], [8, 1, 'mesa-pavio'], [5, 2, 'esteira', 'sul']] },
          { nome: 'depósito', r: [1, 5, 2, 9], piso: TERRA_ESCURA, moveis: [[1, 5, 'velas-penduradas'], [2, 5, 'barril'], [1, 9, 'sacos-grao'], [1, 7, 'cesto-pavios']] },
          { nome: 'sala das oferendas', r: [12, 5, 13, 9], piso: MOSAICO_SOL, moveis: [[12, 5, 'altar'], [12, 9, 'cesto-oferendas'], [12, 8, 'lamparina-votiva']] },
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
          { nome: 'patamar', r: [8, 1, 13, 2], piso: TABUA, moveis: [[9, 1, 'banco'], [11, 1, 'vaso-grande']] },
          { nome: 'quarto', r: [8, 4, 13, 5], piso: TABUA_CLARA, moveis: [[8, 4, 'cama', 'leste'], [11, 4, 'comoda'], [13, 4, 'bau-remendado'], [8, 4, 'tapete']] },
          { nome: 'sala', r: [1, 1, 6, 9], piso: MOSAICO, moveis: [[4, 1, 'prateleira-velas'], [1, 1, 'larario'], [3, 6, 'mesa-familia'], [3, 7, 'banco', 'norte'], [3, 1, 'braseiro'], [2, 1, 'velas-chao'], [1, 9, 'castical'], [3, 6, 'tapete-azul']] },
          { nome: 'cozinha', r: [8, 7, 13, 9], piso: LADRILHO, moveis: [[13, 8, 'despensa'], [11, 9, 'mesa', 'sul'], [8, 7, 'fogao'], [11, 8, 'banco'], [13, 7, 'cesto-legumes'], [11, 8, 'tapete', 'sul']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 8, y: 4 }],
    sentar: [{ andar: 1, x: 3, y: 7 }],
    mover: { 'dentro-velas': { andar: 0, x: 10, y: 8 } },
    olhar: [
      { andar: 0, x: 7, y: 6, texto: 'As velas da loja, da menor para a maior. A maior é da altura de uma criança. Ninguém nunca comprou.' },
      { andar: 0, x: 4, y: 1, texto: 'O tacho da cera derretida, borbulhando devagar. A Lucina mergulha o pavio cem vezes para fazer uma vela só.' },
      { andar: 0, x: 5, y: 2, texto: 'A mesa da cera, com velas em formato de mão, de pé e de coração. Uma está em formato de ponto de interrogação.' },
      { andar: 0, x: 12, y: 5, texto: 'O altarzinho das oferendas, cheio de velas acesas. Cada chama treme de um jeito, como se cada uma tivesse um pedido diferente.' },
      { andar: 1, x: 3, y: 6, texto: 'A mesa da Lucina. Um prato, uma colher e uma vela. Ela janta sempre à luz da vela que não vendeu.' },
      { andar: 1, x: 1, y: 9, texto: 'Velas no chão da sala, apagadas, em fila. Uma para cada pedido que ela ouviu no dia.' },
      { andar: 1, x: 11, y: 2, texto: 'Do patamar sai um cheiro de cera morna. A casa inteira tem esse cheiro, até as cobertas.' },
      { andar: 0, x: 2, y: 7, texto: 'No fundo do depósito, uma vela preta, sem pavio. Gravado nela: PARA O DIA EM QUE O CENSOR FOR EMBORA. ACENDER COM A LUZ DE TODOS.', escondida: true },
      {
        andar: 1, x: 11, y: 4, texto: '',
        abrir: { titulo: 'A cômoda da Lucina', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos pedidos', icone: 'livro', texto: 'Os pedidos que as pessoas contam na loja. A Lucina escreve todos, para não esquecer de ninguém.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Xale', icone: 'capa', texto: 'Um xale de lã cheio de pinguinhos de cera.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas do velho', icone: 'moeda', texto: 'As moedas do velho que comprou todas as velas. Ela não gastou nenhuma.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 1, texto: '',
        abrir: { titulo: 'A prateleira da sala', tipo: 'estante', partes: [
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
          { nome: 'loja', r: [5, 6, 11, 10], piso: TABUA_MEL, moveis: [[5, 6, 'balcao'], [10, 6, 'prateleira-exvotos'], [5, 9, 'prateleira-exvotos'], [11, 10, 'pes-barro-parede'], [9, 7, 'mesa', 'leste'], [9, 6, 'cesta-oferenda'], [11, 9, 'oferenda-barro'], [9, 7, 'tapete', 'leste']] },
          { nome: 'oficina', r: [1, 1, 14, 4], piso: TERRA_ARGILA, moveis: [[7, 1, 'prateleira-vasos'], [1, 1, 'cinzel-parede'], [6, 2, 'mesa-barro', 'leste'], [2, 1, 'mesa-barro'], [14, 4, 'jarra-agua-oleiro'], [4, 1, 'monte-argila'], [6, 1, 'roda-oleiro'], [9, 1, 'baldes-cal'], [10, 1, 'vasos-secando'], [6, 2, 'esteira', 'leste']] },
          { nome: 'forno', r: [1, 6, 3, 10], piso: TERRA_ESCURA, moveis: [[1, 10, 'pa-forno'], [3, 10, 'forno-pequeno-barro'], [1, 9, 'pilha-lenha'], [1, 6, 'jarros-fuligem'], [2, 8, 'esteira', 'sul']] },
          { nome: 'secagem', r: [13, 6, 14, 10], piso: PALHA, moveis: [[13, 6, 'prateleira-vasos'], [13, 10, 'pes-barro-parede'], [13, 9, 'oferenda-barro']] },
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
          { nome: 'patamar', r: [7, 1, 14, 2], piso: TABUA, moveis: [[7, 2, 'banco'], [9, 1, 'vaso-grande']] },
          { nome: 'sala', r: [1, 1, 5, 10], piso: MOSAICO, moveis: [[1, 3, 'prateleira-exvotos'], [2, 1, 'prateleira-miniaturas'], [1, 1, 'larario'], [2, 8, 'mesa'], [3, 10, 'banco'], [4, 10, 'banco'], [1, 10, 'braseiro'], [5, 10, 'pilha-almofadas'], [2, 8, 'tapete']] },
          { nome: 'quarto', r: [7, 4, 14, 6], piso: TABUA_CLARA, moveis: [[7, 4, 'cama'], [14, 4, 'espelho-bronze'], [11, 4, 'mesa'], [14, 5, 'comoda'], [11, 5, 'banco', 'norte'], [9, 4, 'bau-remendado'], [8, 4, 'cesto-roupa'], [11, 4, 'tapete-azul']] },
          { nome: 'cozinha', r: [7, 8, 14, 10], piso: LADRILHO, moveis: [[7, 8, 'panelas-penduradas'], [8, 8, 'despensa'], [8, 9, 'mesa-familia'], [11, 8, 'fogao'], [13, 8, 'banco', 'norte'], [14, 8, 'cesto-legumes'], [7, 8, 'tapete']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 7, y: 5 }],
    sentar: [{ andar: 1, x: 13, y: 8 }],
    mover: { 'dentro-ex-votos': { andar: 0, x: 6, y: 2 } },
    olhar: [
      { andar: 0, x: 8, y: 7, texto: 'As prateleiras da loja: pés, mãos, olhos, orelhas de barro. Quem tem dor num lugar compra o pedaço e leva para o templo.' },
      { andar: 0, x: 6, y: 1, texto: 'A roda do oleiro, ainda molhada. Em cima, uma orelha de barro pela metade.' },
      { andar: 0, x: 1, y: 10, texto: 'O forno pequeno, quentinho. O Rufião cozinha os ex-votos aqui e, de vez em quando, uma batata.' },
      { andar: 0, x: 13, y: 9, texto: 'Os ex-votos secando. Um coração de barro está rachado no meio. O Rufião não jogou fora: diz que coração rachado também se pede para curar.' },
      { andar: 1, x: 2, y: 1, texto: 'As miniaturas do Rufião: uma Roma inteira de barro, do tamanho de uma mesa. Falta só o Coliseu.' },
      { andar: 1, x: 11, y: 5, texto: 'O quarto do Rufião. Até a cama tem pezinhos de barro.' },
      { andar: 1, x: 8, y: 9, texto: 'A mesa da cozinha tem marcas de dedo de barro em toda a beirada.' },
      { andar: 0, x: 14, y: 4, texto: 'Dentro da jarra de água, no fundo, uma boquinha de barro já pronta. Tem um sorriso. Ainda ninguém veio buscar.', escondida: true },
      {
        andar: 0, x: 6, y: 6, texto: '',
        abrir: { titulo: 'A gaveta do balcão', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Encomendas', icone: 'pagina', texto: 'UM PÉ ESQUERDO. DUAS MÃOS. UM OLHO, O DIREITO. E a última linha: UMA BOCA. PARA O MEU PAI VOLTAR A FALAR.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas', icone: 'moeda', texto: 'Moedas pequenas. Quem não pode pagar, deixa um pão no lugar.' }] },
        ] },
      },
      {
        andar: 1, x: 1, y: 3, texto: '',
        abrir: { titulo: 'A prateleira do Rufião', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Primeiro ex-voto', icone: 'mao', texto: 'Uma mãozinha de barro torta, feita quando ele era menino. Para curar a mão da avó.' }] },
          { nome: 'no meio', itens: [{ nome: 'Estatueta', icone: 'boneco', texto: 'Um gladiador de barro com o braço levantado. Embaixo: PARA QUEM VAI LUTAR.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 9, y: 8, texto: '',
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
    andares: [
      {
        nome: 'os banhos',
        w: 22,
        h: 15,
        parede: '#ece8dc',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'vestíbulo', r: [8, 9, 14, 13], piso: XADREZ, moveis: [[9, 9, 'ganchos-toalha'], [10, 9, 'pilha-toalhas'], [14, 9, 'ganchos-toalha'], [12, 9, 'banco-marmore'], [8, 13, 'sandalias-banho'], [14, 13, 'pedestal'], [10, 11, 'passadeira']] },
          {
            nome: 'tepidário',
            r: [1, 1, 20, 7],
            piso: MARMORE_AZUL,
            moveis: [[20, 1, 'estatua-ninfa'], [19, 1, 'unguentos-termas'], [18, 1, 'ganchos-toalha'], [1, 7, 'vaso-oliveira'], [10, 3, 'tanque-frio'], [8, 1, 'tanque-frio'], [10, 1, 'tanque-frio'], [6, 1, 'banco-marmore'], [4, 1, 'banco-banho'], [12, 1, 'banco-banho'], [20, 7, 'jarros-oleo'], [20, 6, 'jarros-oleo'], [3, 1, 'estrigil'], [14, 1, 'toalhas-termas'], [1, 6, 'vaso-grande'], [15, 1, 'pilha-toalhas'], [16, 1, 'nichos-roupa']],
          },
          { nome: 'frigidário', r: [1, 9, 6, 13], piso: MOSAICO_AZUL, moveis: [[3, 10, 'tanque-frio'], [1, 9, 'banco-marmore'], [6, 9, 'jarros-agua-flor'], [3, 9, 'balde-agua'], [1, 13, 'toalhas-termas']] },
          { nome: 'caldário', r: [16, 9, 20, 13], piso: LADRILHO, moveis: [[20, 10, 'banco-suor'], [20, 12, 'banco-suor'], [16, 9, 'braseiro-pedras'], [20, 9, 'pedras-quentes'], [16, 13, 'pedras-quentes'], [17, 11, 'tapete']] },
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
          { nome: 'sala de espera', r: [8, 9, 14, 13], piso: MOSAICO_SOL, moveis: [[9, 9, 'banco-marmore'], [14, 9, 'vaso-papiro'], [11, 11, 'mesa-chas'], [9, 13, 'banco-espera'], [11, 13, 'banco-marmore'], [8, 13, 'pilha-toalhas'], [13, 9, 'vaso-grande']] },
          { nome: 'galeria', r: [1, 1, 20, 3], piso: MARMORE, moveis: [[20, 1, 'vaso-papiro'], [20, 3, 'lampada-bronze'], [3, 1, 'tocheiro'], [10, 1, 'banco-marmore'], [9, 1, 'bustos-oradores'], [9, 2, 'passadeira']] },
          { nome: 'sala de massagem', r: [1, 5, 6, 13], piso: TABUA, moveis: [[1, 5, 'maca'], [2, 5, 'maca'], [5, 5, 'prateleira-unguentos'], [3, 8, 'maca', 'sul'], [1, 13, 'braseiro-pedras'], [6, 13, 'jarros-oleo'], [1, 8, 'pedras-quentes'], [1, 9, 'pilha-toalhas']] },
          { nome: 'sala dos senadores', r: [16, 5, 20, 13], piso: XADREZ_ESCURO, moveis: [[18, 8, 'mesa-tacas', 'leste'], [16, 8, 'leito-mesa'], [16, 6, 'leito-mesa'], [16, 10, 'leito-mesa'], [16, 5, 'banco-marmore'], [20, 5, 'busto-poeta'], [18, 8, 'tapete', 'leste']] },
          { nome: 'sala dos unguentos', r: [8, 5, 14, 7], piso: LADRILHO_ROSA, moveis: [[8, 5, 'prateleira-unguentos'], [14, 5, 'unguentos-termas'], [8, 7, 'jarros-perfume'], [13, 5, 'pilao-perfume'], [10, 6, 'tapete', 'sul']] },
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
          { nome: 'sala de descanso', r: [9, 9, 14, 13], piso: PALHA, moveis: [[9, 9, 'pilha-almofadas'], [10, 9, 'vaso-papiro'], [14, 9, 'banco'], [13, 9, 'pilha-almofadas'], [9, 13, 'vasos-mudas'], [14, 13, 'vaso-grande'], [14, 12, 'cesto-flores'], [11, 11, 'mesa-chas']] },
          { nome: 'terraço', r: [9, 1, 14, 7], piso: PEDRA_CLARA, moveis: [[13, 1, 'varal-dentro'], [14, 2, 'vaso-girassol'], [9, 7, 'vaso-oliveira'], [10, 3, 'mesa-flores'], [11, 1, 'banco-marmore'], [9, 5, 'vasos-mudas'], [9, 4, 'vaso-grande'], [9, 3, 'regador-mudas'], [9, 1, 'cesto-flores'], [10, 1, 'vaso-oliveira'], [10, 2, 'esteira']] },
          { nome: 'solário', r: [1, 6, 7, 13], piso: PEDRA, moveis: [[5, 6, 'varal-dentro'], [1, 6, 'vaso-girassol'], [1, 9, 'banco-banho'], [1, 11, 'banco-banho'], [1, 8, 'pilha-toalhas'], [1, 13, 'balde-agua'], [2, 6, 'vasos-mudas'], [4, 10, 'mesa-flores']] },
          { nome: 'casa do banhista', r: [16, 1, 20, 13], piso: TABUA_CLARA, moveis: [[16, 1, 'cama'], [16, 7, 'despensa'], [18, 6, 'mesa', 'leste'], [16, 10, 'comoda'], [18, 8, 'banco', 'norte'], [18, 5, 'banco'], [20, 1, 'fogareiro'], [16, 13, 'bau-remendado'], [17, 5, 'tapete-grande', 'leste']] },
          { nome: 'depósito das toalhas', r: [1, 1, 7, 4], piso: TABUA_MEL, moveis: [[2, 1, 'varal-lencois'], [7, 1, 'cesto-roupa'], [4, 1, 'pilha-toalhas'], [1, 4, 'toalhas-mornas'], [2, 2, 'tapete']] },
        ],
        semPorta: [[2, 4], [0, 3]],
      },
    ],
    camas: [{ andar: 2, x: 16, y: 2 }],
    sentar: [{ andar: 0, x: 12, y: 9 }, { andar: 1, x: 17, y: 5 }],
    mover: { 'dentro-termas-palatino': { andar: 0, x: 20, y: 1 } },
    olhar: [
      { andar: 0, x: 10, y: 4, texto: 'Os tanques de água morna. A água está tão parada que dá para ver o teto pintado refletido nela.' },
      { andar: 0, x: 3, y: 1, texto: 'O estrígil, a raspadeira de bronze. Primeiro passa óleo, depois raspa. Os senadores chamavam isso de banho.' },
      { andar: 0, x: 3, y: 11, texto: 'O frigidário. A água é tão fria que quem entra solta um grito. Os guardas lá fora já se acostumaram.' },
      { andar: 0, x: 16, y: 13, texto: 'O caldário, cheio de vapor. As pedras quentes chiam quando alguém joga água. Aqui se fala baixinho.' },
      { andar: 1, x: 18, y: 10, texto: 'A sala dos senadores. Os sofás estão virados um para o outro, bem pertinho, para ninguém de fora ouvir.' },
      { andar: 1, x: 9, y: 1, texto: 'Os bustos dos oradores antigos. Um deles tem a boca tampada com um pano. Ninguém sabe quem pôs.' },
      { andar: 1, x: 3, y: 7, texto: 'A sala de massagem. A maca é de madeira lisa, gasta no formato de muitas costas cansadas.' },
      { andar: 2, x: 13, y: 2, texto: 'Do terraço se vê as Termas lá embaixo e o vapor subindo. Daqui, os boatos parecem nuvens.' },
      { andar: 2, x: 18, y: 8, texto: 'A casa do banhista, o homem que esquenta a água. Ele dorme pertinho do calor. Diz que nunca passou frio na vida.' },
      { andar: 1, x: 18, y: 8, texto: 'Embaixo da mesa das taças, riscado na pedra: AQUI DECIDIRAM A LEI. AQUI VÃO DESFAZER. As letras estão bem apagadas.', escondida: true },
      {
        andar: 1, x: 5, y: 5, texto: '',
        abrir: { titulo: 'A prateleira dos unguentos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Óleo de pinho', icone: 'gota', texto: 'O óleo que dá o cheiro de pinho na água. O banhista põe três gotas, nunca quatro.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pomada verde', icone: 'folha', texto: 'Uma pomada para dor nas costas. Na tampa: PARA SENADOR QUE FICA MUITO TEMPO SENTADO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pente de osso', icone: 'mao', texto: 'Um pente esquecido. Tem um fio de cabelo branco preso nele.' }] },
        ] },
      },
      {
        andar: 2, x: 16, y: 10, texto: '',
        abrir: { titulo: 'A cômoda do banhista', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lista de banhos', icone: 'pagina', texto: 'Quem veio, quando veio. O Cornélio vem todo dia, sempre sozinho, sempre falando.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Toalha bordada', icone: 'capa', texto: 'Uma toalha com o nome de um senador bordado. Ele nunca veio buscar.' }] },
        ] },
      },
      {
        andar: 2, x: 16, y: 7, texto: '',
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
          { nome: 'entrada', r: [6, 7, 12, 10], piso: MARMORE_AZUL, moveis: [[6, 7, 'banco-espera'], [6, 10, 'cesto-roupa'], [12, 10, 'sandalias-banho'], [12, 7, 'vaso-grande'], [10, 7, 'banco-banho'], [8, 8, 'tapete']] },
          {
            nome: 'vestiário',
            r: [1, 1, 16, 5],
            piso: XADREZ,
            moveis: [[8, 1, 'nichos-roupa'], [6, 1, 'nichos-roupa'], [4, 1, 'nichos-roupa'], [1, 1, 'espelho-vestiario'], [2, 1, 'ganchos-toalha'], [7, 3, 'banco-vestiario'], [10, 1, 'banco-vestiario'], [12, 1, 'banco-vestiario'], [14, 1, 'banco-vestiario'], [5, 5, 'banco-vestiario'], [7, 5, 'banco-vestiario'], [3, 1, 'sandalias-fila']],
          },
          { nome: 'achados e perdidos', r: [1, 7, 4, 10], piso: TABUA, moveis: [[1, 7, 'lista-perdidos'], [1, 10, 'bau-viajante'], [1, 9, 'cesto-roupa'], [2, 7, 'cesto-esquecidos'], [1, 8, 'tapete', 'sul']] },
          { nome: 'sala das toalhas', r: [14, 7, 16, 10], piso: LADRILHO_AZUL, moveis: [[16, 8, 'varal-dentro'], [16, 7, 'toalhas-termas'], [16, 10, 'pilha-toalhas'], [14, 10, 'toalhas-mornas'], [14, 8, 'tapete', 'sul']] },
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
          { nome: 'patamar', r: [9, 1, 16, 2], piso: TABUA_CLARA, moveis: [[11, 1, 'lamparina-pendurada'], [12, 1, 'banco'], [10, 1, 'vaso-grande'], [11, 2, 'passadeira', 'sul']] },
          { nome: 'sala', r: [1, 1, 7, 10], piso: MOSAICO, moveis: [[1, 4, 'estante'], [1, 1, 'larario'], [4, 3, 'mesa-familia', 'leste'], [1, 6, 'banco'], [1, 10, 'braseiro'], [1, 3, 'pilha-almofadas'], [4, 2, 'tapete', 'leste'], [2, 1, 'tear'], [4, 1, 'vaso-grande'], [5, 1, 'estante']] },
          { nome: 'quarto', r: [9, 4, 16, 6], piso: TABUA_ESCURA, moveis: [[9, 4, 'cama'], [10, 4, 'espelho-bronze'], [13, 4, 'mesa'], [15, 4, 'comoda'], [13, 5, 'banco', 'norte'], [16, 6, 'bau-remendado'], [13, 4, 'tapete-azul']] },
          { nome: 'lavanderia', r: [9, 8, 16, 10], piso: PEDRA, moveis: [[13, 8, 'varal-dentro'], [10, 8, 'varal-lencois', 'leste'], [15, 8, 'tanque-lavar'], [12, 9, 'tanque-lavar'], [16, 9, 'prensa-roupa']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 9, y: 5 }],
    sentar: [{ andar: 0, x: 10, y: 1 }],
    mover: { 'dentro-vestiario-termas': { andar: 0, x: 2, y: 7 } },
    olhar: [
      { andar: 0, x: 8, y: 1, texto: 'Os nichos das roupas, cada um com um número. O número treze não existe: pula do doze para o catorze.' },
      { andar: 0, x: 1, y: 1, texto: 'O espelho de bronze do vestiário. Está tão polido que dá para ver a nuca de quem está atrás.' },
      { andar: 0, x: 16, y: 7, texto: 'As toalhas mornas, dobradas em quadrado. O guardião esquenta uma por uma no vapor.' },
      { andar: 0, x: 1, y: 7, texto: 'A lista dos perdidos: UMA SANDÁLIA, UM ANEL, UM SENADOR (ACHADO DORMINDO NO VAPOR).' },
      { andar: 1, x: 10, y: 9, texto: 'A lavanderia das termas. Os lençóis secando têm cheiro de sabão de cinza e de pinho.' },
      { andar: 1, x: 4, y: 3, texto: 'A mesa do guardião. Ele joga pedrinhas sozinho, contra ele mesmo. Diz que sempre ganha.' },
      { andar: 1, x: 14, y: 5, texto: 'O quarto do guardião. Na parede, pendurada, uma túnica de cada tamanho, para quem esqueceu a sua.' },
      { andar: 0, x: 2, y: 1, texto: 'Pendurada atrás dos ganchos, uma toalha pequena com três estrelas bordadas. Não é de ninguém que venha aqui.', escondida: true },
      {
        andar: 0, x: 1, y: 10, texto: '',
        abrir: { titulo: 'O baú dos esquecidos', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Sandália de criança', icone: 'etiqueta', texto: 'Uma sandália pequena, só a esquerda. A direita deve estar com alguém que anda pulando.' }, { nome: 'Anel', icone: 'coroa', texto: 'Um anel de senador, com um selo. O guardião não sabe de quem é. Ou sabe e não conta.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Bilhete', icone: 'pagina', texto: 'AMANHÃ, NO VAPOR, NA HORA DE SEMPRE. Outro bilhete igual, de outro dia. E outro. E outro.' }] },
        ] },
      },
      {
        andar: 1, x: 15, y: 4, texto: '',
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
          { nome: 'loja', r: [4, 6, 12, 10], piso: MOSAICO_ROXO, moveis: [[4, 6, 'balcao'], [10, 6, 'prateleira-vidrinhos'], [12, 6, 'prateleira-vidrinhos', 'oeste'], [6, 8, 'mesa'], [4, 10, 'jarras-flavia'], [7, 6, 'cesto-petalas'], [12, 10, 'frascos-cores'], [6, 8, 'tapete']] },
          { nome: 'laboratório', r: [1, 1, 15, 4], piso: LADRILHO_ROSA, moveis: [[7, 1, 'prateleira-frascos'], [1, 1, 'rosas-secando'], [9, 2, 'mesa-oficina'], [9, 3, 'banco', 'norte'], [10, 3, 'banco', 'norte'], [1, 4, 'jarros-perfume'], [1, 3, 'jarras-amostra'], [2, 1, 'alambique-flavia'], [3, 1, 'alambique'], [4, 1, 'pilao-perfume'], [5, 1, 'pote-mirra'], [6, 1, 'balde-rosas'], [15, 4, 'cesto-flores'], [9, 2, 'esteira']] },
          { nome: 'flores secando', r: [1, 6, 2, 10], piso: PALHA, moveis: [[1, 6, 'rosas-secando'], [2, 6, 'ramos-secando'], [1, 10, 'cesto-petalas'], [1, 9, 'ervas-secas']] },
          { nome: 'provador de cheiros', r: [14, 6, 15, 10], piso: MARMORE, moveis: [[14, 6, 'espelho-bronze'], [15, 6, 'banco'], [14, 10, 'jarros-perfume'], [14, 9, 'frascos-cores']] },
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
          { nome: 'patamar', r: [9, 1, 15, 2], piso: TABUA, moveis: [[9, 2, 'banco'], [11, 1, 'vaso-grande']] },
          { nome: 'quarto', r: [9, 4, 15, 6], piso: TABUA_CLARA, moveis: [[9, 4, 'cama-florida'], [10, 4, 'espelho-bronze'], [15, 4, 'mesa', 'leste'], [13, 4, 'comoda'], [11, 4, 'banco', 'oeste'], [15, 6, 'bau-remendado'], [9, 4, 'tapete']] },
          { nome: 'jardim de ervas', r: [1, 1, 7, 10], piso: TERRA, moveis: [[1, 1, 'vaso-girassol'], [2, 1, 'vaso-oliveira'], [3, 6, 'mesa-flores'], [3, 7, 'banco', 'norte'], [4, 7, 'banco', 'norte'], [3, 10, 'cesto-ervas'], [4, 10, 'balde-rosas'], [3, 1, 'vasos-mudas'], [4, 1, 'vasos-mudas'], [5, 1, 'regador-mudas'], [3, 6, 'esteira']] },
          { nome: 'sala', r: [9, 8, 15, 10], piso: MOSAICO, moveis: [[15, 9, 'estante'], [9, 8, 'larario'], [13, 9, 'mesa', 'leste'], [12, 10, 'banco'], [15, 8, 'braseiro'], [11, 10, 'pilha-almofadas'], [9, 8, 'tapete', 'leste']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 9, y: 5 }],
    sentar: [{ andar: 0, x: 15, y: 6 }],
    mover: { 'dentro-oleos-flavia': { andar: 0, x: 2, y: 1 } },
    olhar: [
      { andar: 0, x: 8, y: 7, texto: 'Os vidrinhos da loja, cada um de uma cor. Nos rótulos: CORAGEM, SONO, SAUDADE, ESQUECER. O de CORAGEM é o que mais vende.' },
      { andar: 0, x: 4, y: 1, texto: 'O pilão de amassar pétalas. Tem pétala de rosa grudada até no cabo.' },
      { andar: 0, x: 5, y: 1, texto: 'O pote de mirra, a resina mais cara da loja. A Flávia usa uma lasca do tamanho de uma unha por vidro.' },
      { andar: 0, x: 14, y: 8, texto: 'O provador. Cheirando três vidros seguidos, o nariz cansa. Por isso tem um pote de grãos de café do lado.' },
      { andar: 1, x: 3, y: 6, texto: 'O jardim de ervas da Flávia, no alto da casa. Hortelã, lavanda, alecrim e uma planta que ela não diz o nome.' },
      { andar: 1, x: 13, y: 9, texto: 'Na mesa da sala, um vidro sem rótulo, com um líquido dourado. Do lado, um bilhete: AINDA NÃO SEI PARA QUE SERVE. MAS O CHEIRO É DE MANHÃ.' },
      { andar: 1, x: 10, y: 5, texto: 'O quarto da Flávia cheira a jasmim. Até o travesseiro.' },
      { andar: 0, x: 2, y: 8, texto: 'No meio das rosas secando, um vidrinho minúsculo escondido. O rótulo diz LEMBRAR. Está cheio até a boca.', escondida: true },
      {
        andar: 0, x: 7, y: 1, texto: '',
        abrir: { titulo: 'A prateleira dos frascos', tipo: 'estante', cor: '#7a4a6a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Vidro de esquecer', icone: 'gota', texto: 'Quase vazio. Na lista de quem comprou, o mesmo nome aparece dez vezes, e depois some.' }] },
          { nome: 'no meio', itens: [{ nome: 'Vidro de coragem', icone: 'gota', texto: 'Cheira a pimenta e a mar. A Flávia diz que não faz milagre, só lembra a pessoa do que ela já tem.' }, { nome: 'Vidro de sono', icone: 'lua', texto: 'Cheira a lavanda. Basta abrir a tampa para dar um bocejo.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Funil', icone: 'peca', texto: 'Um funil de vidro bem fininho, para não perder nenhuma gota.' }] },
        ] },
      },
      {
        andar: 1, x: 13, y: 4, texto: '',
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
          { nome: 'recepção', r: [6, 7, 10, 10], piso: TABUA, moveis: [[6, 9, 'banco-espera'], [10, 10, 'pilha-toalhas'], [10, 7, 'sandalias-banho'], [6, 7, 'vaso-grande'], [7, 8, 'tapete']] },
          { nome: 'sala das macas', r: [1, 1, 9, 5], piso: TABUA_CLARA, moveis: [[1, 1, 'maca-ticio'], [2, 1, 'maca-ticio'], [3, 1, 'maca'], [4, 1, 'maca-ticio'], [5, 1, 'prateleira-unguentos'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte'], [9, 1, 'braseiro'], [1, 5, 'jarros-oleo'], [9, 5, 'pilha-toalhas'], [5, 3, 'esteira']] },
          { nome: 'sala das pedras quentes', r: [11, 1, 15, 5], piso: PEDRA, moveis: [[12, 1, 'banco-suor'], [11, 1, 'braseiro-pedras'], [14, 1, 'pedras-quentes'], [11, 5, 'pedras-quentes'], [15, 5, 'balde-agua'], [12, 3, 'tapete']] },
          { nome: 'sala dos óleos', r: [1, 7, 4, 10], piso: LADRILHO_VERDE, moveis: [[1, 7, 'prateleira-unguentos'], [1, 10, 'ervas-penduradas'], [4, 10, 'jarros-oleo'], [1, 9, 'pilao-ervas'], [1, 8, 'tapete', 'sul']] },
          { nome: 'banho', r: [12, 7, 15, 10], piso: LADRILHO_AZUL, moveis: [[15, 7, 'ganchos-toalha'], [13, 8, 'tanque-frio'], [14, 7, 'toalhas-mornas']] },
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
          { nome: 'patamar', r: [9, 1, 15, 2], piso: TABUA_ESCURA, moveis: [[9, 2, 'banco'], [11, 1, 'vaso-grande']] },
          { nome: 'sala', r: [1, 1, 7, 10], piso: MOSAICO, moveis: [[1, 3, 'estante'], [1, 1, 'larario'], [3, 8, 'mesa'], [4, 10, 'banco'], [5, 10, 'banco'], [1, 10, 'braseiro'], [5, 1, 'pilha-almofadas'], [7, 10, 'vaso-grande'], [3, 8, 'tapete-azul'], [2, 1, 'tear'], [4, 1, 'vaso-grande']] },
          { nome: 'quarto', r: [9, 4, 15, 6], piso: TABUA, moveis: [[10, 4, 'cama'], [12, 5, 'mesa'], [13, 4, 'comoda'], [9, 4, 'banco', 'norte'], [15, 6, 'bau-remendado'], [9, 4, 'tapete']] },
          { nome: 'cozinha', r: [9, 8, 15, 10], piso: LADRILHO, moveis: [[9, 8, 'panelas-penduradas'], [10, 8, 'despensa'], [13, 8, 'mesa-familia'], [15, 8, 'fogao', 'oeste'], [13, 9, 'banco', 'norte'], [9, 10, 'cesto-legumes'], [13, 8, 'tapete']] },
        ],
        semPorta: [[1, 3]],
      },
    ],
    camas: [{ andar: 1, x: 10, y: 5 }],
    sentar: [{ andar: 1, x: 13, y: 9 }],
    mover: { 'dentro-massagem-ticio': { andar: 0, x: 11, y: 1 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'As macas do Tício, de madeira lisa e com um furo para o rosto. Deitado aqui, dá para ver só o chão e os pés dele.' },
      { andar: 0, x: 14, y: 1, texto: 'As pedras quentes, enfileiradas da maior para a menor. O Tício põe uma em cada costa, como quem arruma um jogo.' },
      { andar: 0, x: 1, y: 7, texto: 'A sala dos óleos. Cada pote tem o desenho de uma parte do corpo: costas, pé, ombro, cabeça.' },
      { andar: 0, x: 15, y: 7, texto: 'O tanque de água fria, para depois da massagem. O Tício diz que o grito de quem entra faz parte do tratamento.' },
      { andar: 0, x: 8, y: 8, texto: 'Na parede da recepção, uma placa: AQUI NINGUÉM FALA DE TRABALHO. O Tício quebra a regra o tempo todo.' },
      { andar: 1, x: 3, y: 8, texto: 'A mesa da sala do Tício, com um jogo de pedrinhas montado. Ele joga com os clientes que não querem ir embora.' },
      { andar: 1, x: 13, y: 8, texto: 'Na cozinha, uma panela de sopa de grão-de-bico. O Tício diz que sopa também é massagem, só que por dentro.' },
      { andar: 0, x: 11, y: 5, texto: 'Bem embaixo do braseiro, no chão, as três estrelinhas riscadas. Do lado, menor ainda: EU TAMBÉM ESPERO.', escondida: true },
      {
        andar: 0, x: 2, y: 7, texto: '',
        abrir: { titulo: 'A prateleira dos óleos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Óleo de arnica', icone: 'gota', texto: 'Para machucado de lutador. O Tício diz que os gladiadores são os clientes mais chorões.' }] },
          { nome: 'no meio', itens: [{ nome: 'Óleo de louro', icone: 'folha', texto: 'Cheira a Palatino. Os senadores pedem sempre este.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pedra lisa', icone: 'pedra', texto: 'Uma pedra do rio, lisinha. A favorita do Tício. Ele carrega no bolso.' }] },
        ] },
      },
      {
        andar: 1, x: 13, y: 4, texto: '',
        abrir: { titulo: 'A cômoda do Tício', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos boatos', icone: 'livro', texto: 'Tudo que os clientes contam deitados na maca. O Tício diz que não lê. Mas o caderno está cheio.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Túnica limpa', icone: 'capa', texto: 'As túnicas de trabalho, todas brancas, todas com cheiro de óleo.' }] },
        ] },
      },
      {
        andar: 1, x: 10, y: 8, texto: '',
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
            moveis: [[7, 6, 'balcao-vapor'], [13, 6, 'lareira-taverna'], [6, 6, 'lousa-vapor'], [8, 8, 'mesa-dados-vapor'], [11, 9, 'mesa-taverna'], [7, 9, 'banco-comprido', 'norte'], [11, 10, 'banco-comprido', 'norte'], [11, 8, 'banco-canto'], [4, 11, 'anforas-vapor'], [4, 10, 'barrilete-vapor'], [10, 6, 'gato-taberna'], [7, 8, 'tapete']],
          },
          { nome: 'cozinha', r: [1, 1, 7, 4], piso: TERRA, moveis: [[1, 1, 'panelas-penduradas'], [3, 1, 'despensa'], [3, 3, 'mesa-massa'], [1, 3, 'fogao'], [3, 4, 'banco'], [7, 4, 'caldeirao'], [2, 1, 'pilha-lenha'], [3, 3, 'esteira', 'sul']] },
          { nome: 'adega', r: [9, 1, 17, 4], piso: TERRA_ESCURA, moveis: [[9, 4, 'nicho-anfora'], [13, 2, 'tabuas-empilhadas', 'leste'], [12, 1, 'barris-vinho'], [14, 1, 'barris-vinho'], [11, 1, 'anforas-vapor'], [10, 1, 'anforas-vinho'], [9, 1, 'barril'], [16, 1, 'barril-pequeno-tras']] },
          { nome: 'cantinho dos boatos', r: [1, 6, 2, 11], piso: TABUA_ESCURA, moveis: [[1, 6, 'mesa'], [1, 10, 'banco-canto'], [1, 9, 'banco']] },
          { nome: 'canto dos dados', r: [16, 6, 17, 11], piso: TABUA_VINHO, moveis: [[16, 6, 'mesa-dados'], [16, 11, 'banco'], [16, 10, 'dados-ossos'], [16, 9, 'castical']] },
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
          { nome: 'corredor', r: [13, 1, 17, 11], piso: TABUA, moveis: [[13, 1, 'vaso-papiro'], [13, 11, 'tocheiro'], [14, 1, 'lamparina-pendurada'], [15, 1, 'banco'], [16, 1, 'vaso-grande'], [14, 6, 'passadeira']] },
          { nome: 'quarto do viajante', r: [7, 1, 11, 5], piso: TABUA_CLARA, moveis: [[7, 1, 'cama-hospedaria'], [11, 1, 'espelho-bronze'], [9, 2, 'mesa', 'leste'], [7, 3, 'comoda'], [9, 4, 'banco', 'norte'], [8, 1, 'bau-viajante'], [7, 5, 'malas-viajantes'], [9, 2, 'tapete', 'leste']] },
          { nome: 'quarto do dorminhoco', r: [7, 7, 11, 11], piso: TABUA_MEL, moveis: [[7, 7, 'cama-hospedaria'], [7, 10, 'nichos-roupa'], [11, 7, 'lamparina-pendurada'], [9, 8, 'mesa', 'leste'], [9, 10, 'banco', 'norte'], [9, 7, 'cesto-roupa'], [8, 7, 'bau-remendado'], [9, 8, 'tapete-azul', 'leste']] },
          { nome: 'casa do taberneiro', r: [1, 1, 5, 11], piso: TABUA_ESCURA, moveis: [[1, 1, 'cama'], [5, 5, 'estante-contas'], [3, 4, 'mesa', 'leste'], [5, 1, 'comoda', 'oeste'], [3, 6, 'banco', 'norte'], [3, 3, 'banco'], [1, 11, 'bau-remendado'], [2, 1, 'tigela-moedas'], [2, 3, 'tapete-grande', 'leste']] },
        ],
        semPorta: [[1, 2], [1, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 2 }],
    sentar: [{ andar: 0, x: 7, y: 9 }],
    mover: { 'dentro-taberna-vapor': { andar: 0, x: 8, y: 8 } },
    olhar: [
      { andar: 0, x: 6, y: 6, texto: 'A lousa da taberna. Em vez dos preços, os boatos do dia: O CENSOR ESPIRROU. O COLISEU ESTÁ CHEIO DE IAS. O BRUTUS RIU (NÃO CONFIRMADO).' },
      { andar: 0, x: 8, y: 6, texto: 'O balcão de mármore, sempre molhado. O taberneiro limpa e limpa e ele continua molhado. É o vapor que sobe das termas.' },
      { andar: 0, x: 1, y: 9, texto: 'O cantinho dos boatos. Dois bancos e uma mesinha. Quem senta aqui fala baixo, e quem passa finge que não ouve.' },
      { andar: 0, x: 16, y: 9, texto: 'O canto dos dados. Os dados da Lei são todos iguais. Mesmo assim, alguém sempre ganha.' },
      { andar: 0, x: 3, y: 3, texto: 'A cozinha da taberna. No caldeirão, um caldo de peixe que nunca acaba: o taberneiro só vai pondo mais água.' },
      { andar: 0, x: 14, y: 1, texto: 'A adega. Os barris têm nomes: o Calmo, o Bravo e o Mentiroso. O Mentiroso é o mais pedido.' },
      { andar: 1, x: 9, y: 2, texto: 'O quarto do viajante. As malas estão sempre prontas, como se ele fosse embora a qualquer momento. Faz um ano que ele está aqui.' },
      { andar: 1, x: 9, y: 8, texto: 'O quarto do dorminhoco. Ele chegou para passar uma noite e dorme desde a semana passada.' },
      { andar: 1, x: 3, y: 4, texto: 'A mesa do taberneiro, com as contas da casa. Na coluna DEVEM, o nome do Severo aparece com um desenho de dado.' },
      { andar: 1, x: 1, y: 11, texto: 'Dentro do baú do taberneiro, embaixo das roupas, um dado com sete pontos. É o dado da Lei que alguém pintou. Ele confiscou e guardou de lembrança.', escondida: true },
      {
        andar: 0, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A despensa da taberna', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Azeitonas para dar de petisco. Quanto mais salgadas, mais vinho se vende.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Salame', icone: 'corda', texto: 'Um salame pendurado, com uma mordida. O gato jura que não foi ele.' }] },
          { nome: 'no chão', itens: [{ nome: 'Barril de água', icone: 'barril', texto: 'Um barrilzinho de água. Às vezes vai um pouco para dentro do vinho. Ninguém fala disso.' }] },
        ] },
      },
      {
        andar: 1, x: 5, y: 5, texto: '',
        abrir: { titulo: 'A estante das contas', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro dos fiados', icone: 'livro', texto: 'O livro de quem bebeu e não pagou. Algumas páginas estão riscadas com um PERDOADO.' }] },
          { nome: 'no meio', itens: [{ nome: 'Balança pequena', icone: 'balanca', texto: 'Uma balança para pesar moedas. Uma delas é de mentira, feita de chumbo pintado.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Chave da adega', icone: 'chave', texto: 'A chave da adega, presa num cordão. O taberneiro dorme com ela.' }] },
        ] },
      },
    ],
  },
};
