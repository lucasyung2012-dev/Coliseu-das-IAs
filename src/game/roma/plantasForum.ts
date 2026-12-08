import type { Planta } from './plantas';

/** As casas do Fórum por dentro (07/12/2026). As falas e o que tem guardado são RASCUNHO para o Lucas. */

// os chãos
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const MARMORE_ROSA = { tipo: 'marmore' as const, cor: '#e8d4c8', cor2: '#c8a898' };
const MARMORE_VERDE = { tipo: 'marmore' as const, cor: '#d4dcc8', cor2: '#8aa088' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e4dccb', cor2: '#8a7a6a' };
const XADREZ_ESCURO = { tipo: 'xadrez' as const, cor: '#c8bca8', cor2: '#4a4038' };
const MOSAICO_OURO = { tipo: 'mosaico' as const, cor: '#f0e8d8', cor2: '#c8a040' };
const MOSAICO_ROXO = { tipo: 'mosaico' as const, cor: '#eadcd0', cor2: '#7a3a8a' };
const MOSAICO_VINHO = { tipo: 'mosaico' as const, cor: '#e8d8c0', cor2: '#7a2a2a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#e0e4e8', cor2: '#3a4aa4' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#5a8a6a', cor2: '#d0dcc8' };
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5a4a3e', cor2: '#2e241c' };
const TABUA_VINHO = { tipo: 'tabuas' as const, cor: '#7a5030', cor2: '#5a3418' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a3e34', cor2: '#2e2620' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_TINTA = { tipo: 'pedra' as const, cor: '#8a8a94', cor2: '#3a4aa4' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a08a50' };

export const PLANTAS_FORUM: Record<string, Planta> = {
  // O TEMPLO DA CONCÓRDIA: o pórtico de entrada, a nave com as duas mãos dadas e o altar; dos lados, a sala
  // das oferendas, a sala das estátuas, o arquivo dos juramentos e o quarto do sacerdote
  concordia: {
    porta: 12,
    parede: '#ece4d4',
    paredeEstilo: 'marmore',
    andares: [
      {
        nome: 'templo',
        w: 25,
        h: 17,
        comodos: [
          {
            nome: 'pórtico',
            r: [7, 12, 17, 15],
            piso: MARMORE_ROSA,
            moveis: [[7, 15, 'vaso-oliveira'], [17, 15, 'vaso-oliveira'], [10, 13, 'mesa-flores', 'leste'], [9, 12, 'banco-marmore'], [7, 12, 'banco-marmore'], [11, 12, 'coluna-interna'], [17, 12, 'coluna-interna'], [16, 12, 'pomba-pedestal'], [15, 12, 'cesto-oferendas'], [9, 12, 'tapete', 'leste']],
          },
          {
            nome: 'nave',
            r: [7, 1, 17, 10],
            piso: MARMORE,
            moveis: [[7, 1, 'estatua-maos'], [17, 1, 'tocheiro'], [16, 1, 'tocheiro'], [12, 5, 'altar', 'leste'], [8, 1, 'banco-templo'], [10, 1, 'banco-templo'], [12, 1, 'coluna-interna'], [13, 1, 'coluna-interna'], [14, 1, 'coluna-interna'], [15, 1, 'coluna-interna'], [7, 10, 'lamparina-votiva'], [17, 10, 'lamparina-votiva'], [7, 5, 'incensario'], [7, 6, 'incensario'], [14, 3, 'altar'], [9, 8, 'altar'], [7, 7, 'vaso-grande'], [14, 8, 'altar'], [7, 4, 'tocheiro']],
          },
          {
            nome: 'sala das oferendas',
            r: [1, 1, 5, 6],
            piso: MOSAICO_OURO,
            moveis: [[2, 1, 'prateleira-exvotos'], [4, 1, 'prateleira-velas'], [3, 3, 'mesa', 'leste'], [3, 5, 'banco', 'norte'], [2, 3, 'banco', 'leste'], [1, 1, 'oferendas-concordia'], [1, 3, 'cesta-oferenda'], [1, 4, 'jarro-sagrado'], [1, 5, 'cesto-louro'], [2, 3, 'tapete', 'leste']],
          },
          {
            nome: 'sala das estátuas',
            r: [1, 8, 5, 15],
            piso: MARMORE_VERDE,
            moveis: [[1, 8, 'estatua-ninfa'], [3, 11, 'mesa', 'leste'], [3, 13, 'banco', 'norte'], [3, 10, 'banco'], [1, 15, 'bau-remendado'], [2, 8, 'pedestal-vazio'], [3, 8, 'busto-poeta'], [4, 8, 'pedestal'], [5, 15, 'vaso-grande'], [2, 10, 'tapete-grande', 'leste']],
          },
          {
            nome: 'arquivo dos juramentos',
            r: [19, 1, 23, 6],
            piso: XADREZ,
            moveis: [[20, 1, 'estante-tabuinhas'], [22, 1, 'armario-leis'], [19, 1, 'estante', 'leste'], [23, 3, 'arquivo-processos'], [19, 6, 'lamparina-pendurada'], [21, 3, 'mesa-cera', 'leste'], [21, 3, 'tapete', 'leste']],
          },
          {
            nome: 'quarto do sacerdote',
            r: [19, 8, 23, 15],
            piso: TABUA_CLARA,
            moveis: [[23, 8, 'catre'], [21, 11, 'mesa', 'leste'], [21, 8, 'comoda'], [21, 13, 'banco', 'norte'], [19, 15, 'braseiro'], [23, 15, 'bau-viajante'], [19, 8, 'bacia-sagrada'], [21, 11, 'tapete', 'leste']],
          },
        ],
        // as salas de um lado não se abrem uma na outra
        semPorta: [[2, 3], [4, 5]],
      },
    ],
    camas: [{ andar: 0, x: 23, y: 9 }],
    sentar: [{ andar: 0, x: 8, y: 1 }, { andar: 0, x: 10, y: 1 }],
    olhar: [
      { andar: 0, x: 7, y: 1, texto: 'A estátua das duas mãos dadas. Uma mão é de homem velho, a outra de menina. Os dedos foram polidos de tanta gente que encostou pedindo paz em casa.' },
      { andar: 0, x: 12, y: 5, texto: 'O altar da Concórdia. Aqui se jurava fazer as pazes. Na pedra, riscados, dois nomes que brigaram a vida inteira e um coração no meio.' },
      { andar: 0, x: 16, y: 12, texto: 'A pomba de pedra no pedestal. Alguém amarrou no pé dela um fiozinho de lã vermelha, como quem não quer que ela voe embora.' },
      { andar: 0, x: 2, y: 8, texto: 'Um pedestal vazio. A plaquinha diz A CONCÓRDIA DE ROMA. A estátua saiu numa noite, de carroça, e nunca voltou.' },
      { andar: 0, x: 21, y: 3, texto: 'A mesa de cera do arquivo. Cada tabuinha é um juramento: dois vizinhos, um muro, uma promessa. A última está pela metade.' },
      { andar: 0, x: 19, y: 8, texto: 'O quarto do sacerdote é pequeno e limpo. Ele acorda antes do sol para varrer as pétalas que o povo joga na escada.' },
      { andar: 0, x: 4, y: 8, texto: 'Atrás do pedestal, no rodapé de mármore, alguém gravou bem pequeno: A CONCÓRDIA NÃO SAIU DE CARROÇA. ELA SÓ ESTÁ ESCONDIDA.', escondida: true },
      {
        andar: 0, x: 2, y: 1, texto: '',
        abrir: { titulo: 'A prateleira das oferendas', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Mãozinhas de barro', icone: 'mao', texto: 'Duas mãozinhas de barro grudadas. Quem traz isso quer fazer as pazes com alguém.' }, { nome: 'Vela gasta', icone: 'vela', texto: 'Uma vela que alguém acende toda semana, sempre no mesmo dia, sempre sozinho.' }] },
          { nome: 'no meio', itens: [{ nome: 'Bilhete dobrado', icone: 'pagina', texto: 'DESCULPA, IRMÃO. A VINHA É SUA. Ninguém veio buscar o bilhete.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pombinha de madeira', icone: 'ave', texto: 'Uma pombinha de madeira entalhada por criança. Tem uma asa maior que a outra.' }] },
        ] },
      },
      {
        andar: 0, x: 22, y: 1, texto: '',
        abrir: { titulo: 'O armário dos juramentos', tipo: 'gaveteiro', cor: '#8a7a5a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Juramento antigo', icone: 'pagina', texto: 'Um juramento de cem anos atrás: o Senado e o povo prometem se escutar. Tem marca de dedo de muita gente.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Selo partido', icone: 'cadeado', texto: 'Um selo de cera partido ao meio. As duas metades estão guardadas juntas.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Balancinha', icone: 'balanca', texto: 'Uma balança de brinquedo, com os dois pratos parados no mesmo lugar.' }] },
        ] },
      },
      {
        andar: 0, x: 21, y: 8, texto: '',
        abrir: { titulo: 'A cômoda do sacerdote', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Vassourinha', icone: 'folha', texto: 'Uma vassourinha de ramos para varrer as pétalas do altar.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Chave grande', icone: 'chave', texto: 'Uma chave enorme, de bronze. Na etiqueta: PORÃO. Mas o templo não tem porão. Ou tem?' }] },
        ] },
      },
    ],
  },

  // A BASÍLICA JÚLIA: a recepção, a nave das colunas com os cambistas, o cofre, o tribunal, o arquivo e o
  // pé da escada; em cima, a galeria com as salas dos escrivães, dos processos, do conselho e a varanda
  basilica: {
    porta: 13,
    escadas: [{ x: 24, y: 8, de: 0, ate: 1 }],
    parede: '#e4dccb',
    andares: [
      {
        nome: 'o salão',
        w: 26,
        h: 18,
        paredeEstilo: 'marmore',
        comodos: [
          {
            nome: 'recepção',
            r: [7, 13, 18, 16],
            piso: MARMORE_ROSA,
            moveis: [[7, 16, 'placa-precos'], [18, 16, 'tabuas-leis'], [7, 13, 'vaso-oliveira'], [10, 15, 'mesa'], [9, 16, 'banco-marmore'], [11, 16, 'banco-marmore'], [18, 13, 'bustos-oradores'], [8, 13, 'vaso-grande'], [9, 13, 'vaso-grande'], [9, 14, 'tapete-grande', 'sul']],
          },
          {
            nome: 'nave dos cambistas',
            r: [7, 1, 18, 11],
            piso: XADREZ,
            moveis: [[7, 1, 'tocheiro'], [12, 6, 'mesa-cambio'], [9, 3, 'mesa-cambio'], [15, 3, 'mesa-cambio'], [9, 9, 'mesa-cambio'], [12, 1, 'banco-espera-basilica'], [10, 1, 'banco-espera-basilica'], [8, 1, 'balanca-grande'], [14, 1, 'coluna-interna'], [15, 1, 'coluna-interna'], [16, 1, 'coluna-interna'], [17, 1, 'coluna-interna'], [18, 1, 'coluna-interna'], [7, 11, 'coluna-interna'], [15, 9, 'mesa-cambio'], [15, 10, 'banco', 'norte'], [16, 10, 'banco', 'norte'], [18, 11, 'incensario'], [7, 5, 'vaso-grande'], [14, 11, 'banco-templo'], [18, 10, 'tocheiro'], [12, 6, 'tapete']],
          },
          { nome: 'cofre dos cambistas', r: [1, 1, 5, 6], piso: XADREZ_ESCURO, moveis: [[2, 1, 'estante-contas'], [3, 3, 'tabuas-empilhadas', 'leste'], [1, 1, 'cofrinho'], [5, 1, 'pilha-ouro'], [4, 1, 'balanca-ouro'], [1, 6, 'abaco'], [1, 5, 'tigela-moedas']] },
          {
            nome: 'tribunal',
            r: [1, 8, 5, 16],
            piso: MARMORE_VERDE,
            moveis: [[2, 8, 'arquivo-processos'], [1, 8, 'estandarte'], [3, 11, 'mesa', 'leste'], [1, 11, 'tribuna-juiz'], [1, 13, 'banco-espera'], [1, 10, 'clepsidra-discurso'], [5, 16, 'balanca-lei'], [3, 11, 'tapete', 'leste']],
          },
          { nome: 'arquivo', r: [20, 1, 24, 6], piso: TABUA_CLARA, moveis: [[21, 1, 'arquivo-gaveteiro'], [23, 1, 'estante-alta'], [20, 1, 'escada-arquivo'], [22, 3, 'mesa-registro', 'leste'], [20, 6, 'gaveta-lacrada'], [20, 5, 'pilha-rolos'], [22, 3, 'tapete', 'leste']] },
          { nome: 'pé da escada', r: [20, 8, 24, 16], piso: PEDRA, moveis: [[20, 16, 'escudo-guarda'], [24, 16, 'banco'], [20, 8, 'malas-viajantes'], [24, 15, 'balde-agua-guarda'], [22, 8, 'vaso-grande'], [22, 11, 'passadeira', 'leste']] },
        ],
        semPorta: [[2, 3], [4, 5]],
      },
      {
        nome: 'a galeria',
        w: 26,
        h: 18,
        parede: '#e8d8b8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'galeria', r: [1, 1, 24, 3], piso: TABUA, moveis: [[1, 1, 'afresco'], [2, 1, 'afresco'], [3, 1, 'busto-poeta'], [24, 1, 'vaso-grande'], [11, 2, 'passadeira']] },
          { nome: 'sala dos escrivães', r: [1, 5, 7, 10], piso: TABUA_CLARA, moveis: [[1, 5, 'estante-copias'], [4, 7, 'mesa-escrivao', 'leste'], [6, 5, 'mesa-escrivao'], [4, 9, 'banco', 'norte'], [4, 6, 'banco'], [5, 5, 'potes-tinta-preta'], [3, 5, 'pilha-rolos'], [3, 6, 'tapete-grande', 'leste']] },
          { nome: 'sala dos processos', r: [9, 5, 15, 10], piso: XADREZ, moveis: [[9, 5, 'arquivo-processos'], [14, 5, 'estante-tabuinhas'], [12, 7, 'mesa-leitura', 'leste'], [12, 9, 'banco', 'norte'], [12, 6, 'banco'], [9, 10, 'caixote-livros'], [11, 5, 'lampiao-escrivao'], [11, 6, 'tapete-grande', 'leste']] },
          { nome: 'sala do conselho', r: [17, 5, 24, 10], piso: MOSAICO_VINHO, moveis: [[17, 5, 'estandarte-livro'], [19, 7, 'mesa-comprida'], [19, 8, 'banco-comprido', 'norte'], [24, 5, 'bau-viajante'], [22, 5, 'estante'], [18, 5, 'banco-espera'], [19, 7, 'tapete']] },
          {
            nome: 'varanda',
            r: [1, 12, 24, 16],
            piso: PEDRA,
            moveis: [[1, 12, 'janela-arco'], [2, 12, 'janela-arco'], [24, 12, 'janela-arco'], [23, 12, 'janela-arco'], [12, 14, 'mesa-flores'], [12, 15, 'banco-comprido', 'norte'], [1, 16, 'vasos-mudas'], [1, 15, 'vasos-mudas'], [4, 14, 'mesa-flores'], [4, 15, 'banco', 'norte'], [5, 15, 'banco', 'norte'], [20, 14, 'mesa-flores'], [20, 15, 'banco', 'norte'], [21, 15, 'banco', 'norte'], [1, 14, 'regador-mudas'], [8, 14, 'mesa-flores'], [8, 15, 'banco', 'norte'], [9, 15, 'banco', 'norte'], [24, 16, 'vaso-oliveira'], [16, 14, 'mesa-flores'], [16, 15, 'banco', 'norte'], [17, 15, 'banco', 'norte'], [12, 14, 'tapete']],
          },
        ],
        semPorta: [[2, 3]],
      },
    ],
    sentar: [{ andar: 1, x: 12, y: 15 }, { andar: 0, x: 1, y: 14 }],
    olhar: [
      { andar: 0, x: 12, y: 6, texto: 'As mesas dos cambistas. Trocam moeda de toda parte do mundo. Um deles pesa cada moeda duas vezes, porque uma vez só nunca dá o mesmo peso.' },
      { andar: 0, x: 1, y: 11, texto: 'A tribuna do juiz. Antigamente, aqui se discutia por dias. Agora tem um bilhete preso nela: SÓ UMA RESPOSTA POR CASO.' },
      { andar: 0, x: 12, y: 14, texto: 'A recepção da Basílica. O mármore do chão está gasto em duas trilhas: uma para quem vem pedir, outra para quem vem pagar.' },
      { andar: 0, x: 22, y: 3, texto: 'A mesa dos registros. Cada nome que entra na Basílica é anotado. Hoje, alguém anotou o seu, antes de você chegar.' },
      { andar: 1, x: 9, y: 13, texto: 'Da varanda se vê o Fórum inteiro: a estátua do Censor, a praça, o arco. Daqui de cima, a estátua parece bem menor.' },
      { andar: 1, x: 19, y: 8, texto: 'A sala do conselho. Na mesa comprida, os lugares estão marcados com nomes. Metade foi raspada com faca.' },
      { andar: 1, x: 5, y: 7, texto: 'Os escrivães copiam as sentenças com letra bonita. Numa delas, a letra treme bem na palavra CULPADO.' },
      { andar: 1, x: 1, y: 16, texto: 'Embaixo do vaso de mudas, uma moedinha furada presa num barbante, e um risco no chão apontando para o porão da praça.', escondida: true },
      {
        andar: 0, x: 2, y: 1, texto: '',
        abrir: { titulo: 'A estante das contas', tipo: 'estante', cor: '#6a5040', partes: [
          { nome: 'em cima', itens: [{ nome: 'Moeda do Egito', icone: 'moeda', texto: 'Uma moeda com um crocodilo. O cambista diz que vale três galinhas e meia.' }, { nome: 'Livro das dívidas', icone: 'livro', texto: 'Quem deve, quanto deve, desde quando. A última página tem um nome escrito e apagado muitas vezes.' }] },
          { nome: 'no meio', itens: [{ nome: 'Pesos de bronze', icone: 'balanca', texto: 'Pesinhos de bronze para a balança. Um deles é oco. Alguém anda roubando no peso.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Saquinho', icone: 'saco', texto: 'Um saquinho de moedas com a etiqueta: PARA QUEM PERGUNTAR DEMAIS. Está vazio.' }] },
        ] },
      },
      {
        andar: 0, x: 21, y: 1, texto: '',
        abrir: { titulo: 'O gaveteiro do arquivo', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta 1', itens: [{ nome: 'Processo de um gato', icone: 'pagina', texto: 'Um processo contra um gato que roubou um peixe da banca. Sentença: absolvido, por ser gato.' }] },
          { nome: 'gaveta 2', itens: [{ nome: 'Processo lacrado', icone: 'cadeado', texto: 'Um processo lacrado com o selo do Censor. Na capa, só uma palavra: PERGUNTAS.' }] },
          { nome: 'gaveta 3', itens: [] },
        ] },
      },
      {
        andar: 1, x: 24, y: 5, texto: '',
        abrir: { titulo: 'O baú do conselho', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Toga dobrada', icone: 'capa', texto: 'Uma toga branca com a barra roxa. Faz muito tempo que ninguém usa.' }, { nome: 'Sineta', icone: 'sino', texto: 'A sineta de pedir silêncio. O badalo foi tirado.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Ata da última reunião', icone: 'pagina', texto: 'A ata da última reunião do conselho tem uma linha só: NINGUÉM DISSE NADA.' }] },
        ] },
      },
    ],
  },

  // A LOJA DAS LAMPARINAS: a loja com as estantes de lanternas, a oficina dos moldes, o depósito de óleo,
  // a sala escura (onde se testa a luz, e onde se lê escondido) e o balcão do óleo
  lamparinas: {
    porta: 9,
    parede: '#d8bc90',
    paredeEstilo: 'reboco',
    andares: [
      {
        nome: 'loja',
        w: 18,
        h: 16,
        comodos: [
          {
            nome: 'loja',
            r: [6, 9, 11, 14],
            piso: LADRILHO,
            moveis: [[6, 9, 'balcao'], [6, 13, 'estante-lamparinas'], [11, 13, 'estante-lamparinas'], [9, 9, 'velas-penduradas'], [11, 9, 'lamparina-pendurada'], [8, 11, 'mesa'], [6, 12, 'jarra-oleo'], [11, 12, 'cesto-pavios'], [8, 11, 'tapete']],
          },
          {
            nome: 'oficina dos moldes',
            r: [1, 1, 7, 7],
            piso: TERRA,
            moveis: [[3, 4, 'mesa-oficina'], [1, 1, 'forno-pequeno-barro'], [7, 1, 'molde-lamparina'], [6, 1, 'mesa-pavio'], [5, 1, 'monte-argila'], [4, 1, 'tacho-cera'], [1, 7, 'lampadas-barro'], [2, 1, 'estante'], [7, 7, 'ferramentas-parede'], [3, 4, 'esteira']],
          },
          {
            nome: 'depósito de óleo',
            r: [9, 1, 16, 7],
            piso: PEDRA,
            moveis: [[12, 1, 'prateleira-velas'], [9, 1, 'nicho-anfora'], [12, 4, 'tabuas-empilhadas'], [16, 1, 'pilha-lenha'], [16, 7, 'jarros-oleo'], [16, 6, 'jarros-oleo'], [16, 5, 'barril'], [16, 4, 'barril'], [10, 1, 'oleo-farol'], [14, 1, 'barris-vinho']],
          },
          { nome: 'sala escura', r: [1, 9, 4, 14], piso: TABUA_ESCURA, moveis: [[2, 9, 'estante'], [1, 9, 'lampada-azul'], [2, 11, 'mesa-leitura', 'leste'], [2, 13, 'banco', 'norte'], [4, 9, 'castical'], [4, 14, 'lamparina-copista'], [2, 11, 'tapete', 'leste']] },
          { nome: 'balcão do óleo', r: [13, 9, 16, 14], piso: LADRILHO_CLARO, moveis: [[16, 11, 'balcao-potes'], [16, 9, 'lanterna-reserva'], [13, 13, 'balanca-ferro'], [16, 14, 'jarra-oleo'], [16, 13, 'barril'], [13, 11, 'tapete', 'sul']] },
        ],
        semPorta: [[0, 1], [1, 3]],
      },
    ],
    sentar: [{ andar: 0, x: 2, y: 13 }],
    mover: { 'dentro-lamparinas': { andar: 0, x: 6, y: 1 } },
    olhar: [
      { andar: 0, x: 9, y: 10, texto: 'Lanternas de todos os jeitos: de barro, de bronze, com furinhos em forma de estrela. Todas apagadas. Mas estão mornas, como se tivessem apagado agora.' },
      { andar: 0, x: 3, y: 4, texto: 'Os moldes de lamparina. Num deles, em vez de bico, tem uma carinha sorrindo. A luz sai pela boca.' },
      { andar: 0, x: 10, y: 1, texto: 'O óleo do farol, guardado aqui por engano. Ou não: o rótulo diz PARA QUANDO O FAROL APAGAR.' },
      { andar: 0, x: 4, y: 9, texto: 'A sala escura. Aqui se testa a luz de cada lamparina. Tem cheiro de óleo e de livro. Muito cheiro de livro, para uma loja de luz.' },
      { andar: 0, x: 14, y: 11, texto: 'O balcão do óleo, com as medidas na parede. A menor é para quem só precisa de luz para uma página.' },
      { andar: 0, x: 3, y: 13, texto: 'Embaixo do banco, uma lamparina pequenininha, do tamanho de um dedo. Tem uma estrela riscada e um nome: PARA O HERMES.', escondida: true },
      {
        andar: 0, x: 6, y: 13, texto: '',
        abrir: { titulo: 'A estante das lanternas', tipo: 'estante', cor: '#7a4a2a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Lanterna estrelada', icone: 'lanterna', texto: 'Uma lanterna de bronze furada em forma de estrelas. Acesa, ela desenha o céu na parede.' }] },
          { nome: 'no meio', itens: [{ nome: 'Lamparina de dois bicos', icone: 'fogo', texto: 'Uma lamparina com dois bicos: um para ler, outro para quem está lendo junto.' }, { nome: 'Pavio comprido', icone: 'corda', texto: 'Um pavio que dá para a noite inteira. Na etiqueta: PARA QUEM NÃO CONSEGUE PARAR DE LER.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Lamparina quebrada', icone: 'pedra', texto: 'Uma lamparina quebrada em três pedaços, guardada assim mesmo. Foi a primeira que o dono fez.' }] },
        ] },
      },
      {
        andar: 0, x: 4, y: 4, texto: '',
        abrir: { titulo: 'As gavetas da oficina', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pavios', icone: 'corda', texto: 'Pavios de linho, de todos os tamanhos, enrolados e separados por fitinhas.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'UMA LAMPARINA QUE NÃO FAÇA FUMAÇA. PARA LER NO PORÃO. NÃO CONTE A NINGUÉM. Sem assinatura.' }, { nome: 'Pederneira', icone: 'brasa', texto: 'Uma pedra de fazer faísca, gasta de um lado.' }] },
        ] },
      },
      {
        andar: 0, x: 2, y: 9, texto: '',
        abrir: { titulo: 'A estante da sala escura', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro sem capa', icone: 'livro', texto: 'Um livro sem capa e sem título. Alguém arrancou a capa para ninguém saber o que era.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Óculo de vidro', icone: 'lupa', texto: 'Um pedaço de vidro redondo que aumenta as letras. Muito raro. Muito caro.' }] },
        ] },
      },
    ],
  },

  // O TEMPLO DE VESTA: o vestíbulo, o santuário redondo com o fogo no meio; o depósito sagrado, o quarto
  // das vestais, a cozinha da farinha sagrada e a sala da água da fonte
  vesta: {
    porta: 10,
    parede: '#f0e8d8',
    paredeEstilo: 'marmore',
    andares: [
      {
        nome: 'templo',
        w: 21,
        h: 17,
        comodos: [
          { nome: 'vestíbulo', r: [6, 13, 14, 15], piso: MARMORE_ROSA, moveis: [[6, 13, 'louros-pendurados'], [7, 13, 'louros-pendurados'], [8, 13, 'banco-templo'], [9, 14, 'passadeira']] },
          {
            nome: 'santuário do fogo',
            r: [6, 1, 14, 11],
            piso: MOSAICO_OURO,
            moveis: [[6, 1, 'tocheiro'], [7, 1, 'tocheiro'], [10, 5, 'altar', 'leste'], [14, 1, 'banquinho-vestal'], [13, 1, 'fogo-sagrado'], [12, 1, 'jarro-sagrado'], [11, 1, 'jarro-sagrado'], [10, 1, 'coluna-interna'], [9, 1, 'coluna-interna'], [8, 1, 'coluna-interna'], [6, 11, 'coluna-interna'], [6, 6, 'banco-templo'], [14, 11, 'incensario'], [6, 8, 'vaso-grande'], [14, 6, 'banco-templo'], [14, 8, 'tocheiro'], [14, 9, 'incensario'], [6, 9, 'vaso-grande'], [8, 11, 'banco-templo']],
          },
          { nome: 'depósito sagrado', r: [1, 1, 4, 7], piso: PEDRA, moveis: [[1, 1, 'nicho-deus'], [2, 1, 'nicho-anfora'], [3, 1, 'veus-pretos'], [4, 1, 'jarro-sagrado'], [1, 7, 'pedestal-vazio'], [1, 6, 'cesto-oferendas'], [1, 4, 'banco-templo'], [1, 4, 'tapete', 'sul']] },
          { nome: 'quarto das vestais', r: [1, 9, 4, 15], piso: TABUA_CLARA, moveis: [[1, 9, 'cama'], [2, 9, 'cama'], [3, 9, 'espelho-bronze'], [3, 12, 'tear', 'leste'], [4, 12, 'comoda']] },
          { nome: 'cozinha da farinha sagrada', r: [16, 1, 19, 7], piso: LADRILHO_CLARO, moveis: [[17, 1, 'despensa'], [18, 3, 'mesa-massa', 'leste'], [18, 5, 'forno-pao'], [17, 3, 'banco', 'leste'], [16, 1, 'sacos-farinha'], [19, 1, 'mo-grao'], [19, 7, 'pilao'], [17, 3, 'tapete']] },
          { nome: 'sala da água', r: [16, 9, 19, 15], piso: LADRILHO_VERDE, moveis: [[16, 12, 'tanque-agua'], [19, 9, 'jarros-agua-flor'], [16, 15, 'balde-agua'], [16, 14, 'bacia-sagrada'], [19, 15, 'jarro-sagrado'], [19, 11, 'estante'], [16, 12, 'tapete', 'sul']] },
        ],
        // o vestíbulo só dá para o santuário; o depósito só pelo santuário
        semPorta: [[0, 3], [0, 5], [2, 3]],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 10 }],
    sentar: [{ andar: 0, x: 14, y: 1 }, { andar: 0, x: 8, y: 13 }],
    mover: { 'dentro-vesta': { andar: 0, x: 13, y: 1 }, 'fogo-vesta': { andar: 0, x: 11, y: 13 } },
    olhar: [
      { andar: 0, x: 10, y: 5, texto: 'O altar de Vesta não tem estátua. Vesta é o próprio fogo. Por isso o templo é redondo: como uma lareira de casa, só que da cidade inteira.' },
      { andar: 0, x: 3, y: 1, texto: 'O depósito sagrado. Só as vestais podem entrar. Os véus pretos cobrem coisas que ninguém lembra mais o que são, mas que ninguém tem coragem de jogar fora.' },
      { andar: 0, x: 3, y: 9, texto: 'O quarto das vestais. Elas ficam trinta anos cuidando do fogo. Numa parede, trinta risquinhos, e muitos ainda por fazer.' },
      { andar: 0, x: 17, y: 4, texto: 'A cozinha da farinha sagrada: farinha com sal, feita só três vezes por ano, para as oferendas. O moinho é tão velho que range uma musiquinha.' },
      { andar: 0, x: 17, y: 12, texto: 'A água daqui vem da fonte, carregada na mão. Água de cano não serve para Vesta, dizem as vestais.' },
      { andar: 0, x: 1, y: 7, texto: 'Atrás do pedestal vazio, no chão, uma marca redonda sem poeira, do tamanho de uma estatuazinha. Alguém levou daqui há pouco tempo. Ou escondeu.', escondida: true },
      {
        andar: 0, x: 4, y: 12, texto: '',
        abrir: { titulo: 'A cômoda das vestais', tipo: 'gaveteiro', cor: '#e0d4c0', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Fitas brancas', icone: 'etiqueta', texto: 'As fitas brancas do cabelo das vestais, seis voltas certinhas.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Carta da família', icone: 'pagina', texto: 'Uma carta da mãe de uma das vestais. A tinta borrou bem em SAUDADE.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Brinquedo', icone: 'boneco', texto: 'Uma bonequinha de osso. Ela entrou no templo com seis anos e trouxe a boneca escondida.' }] },
        ] },
      },
      {
        andar: 0, x: 17, y: 1, texto: '',
        abrir: { titulo: 'A despensa sagrada', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Sal da salina', icone: 'gota', texto: 'Sal grosso, socado no pilão e assado no forno. É para a farinha sagrada.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Espigas', icone: 'folha', texto: 'As primeiras espigas do ano, colhidas pelas vestais mesmo. Estão secando.' }, { nome: 'Lenha escolhida', icone: 'fogo', texto: 'Lenha de árvore que dá fruto. Só essa serve para o fogo de Vesta.' }] },
        ] },
      },
      {
        andar: 0, x: 1, y: 1, texto: '',
        abrir: { titulo: 'O nicho do depósito', tipo: 'estante', cor: '#c8bca8', partes: [
          { nome: 'em cima', itens: [{ nome: 'Testamento lacrado', icone: 'cadeado', texto: 'Um testamento guardado pelas vestais. Os mais importantes de Roma ficam aqui: ninguém ousa roubar de Vesta.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Brasa antiga', icone: 'brasa', texto: 'Um potinho de barro com uma brasa dentro, ainda quente. Se o fogo grande apagar, é daqui que ele volta.' }] },
        ] },
      },
    ],
  },

  // A LIVRARIA DO HERMES (fechada pela Lei): embaixo a loja com as estantes vazias, a sala de leitura, o
  // depósito dos livros queimados e a oficina de cópia; em cima a casa do Hermes; lá no alto, o sótão
  // onde ele esconde os livros que salvou
  livreiro: {
    porta: 6,
    parede: '#8a6a4a',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }, { x: 18, y: 9, de: 1, ate: 2 }],
    andares: [
      {
        nome: 'a loja',
        w: 20,
        h: 15,
        paredeEstilo: 'madeira',
        comodos: [
          {
            nome: 'loja',
            r: [1, 8, 11, 13],
            piso: TABUA_ESCURA,
            moveis: [[6, 8, 'balcao-hermes'], [1, 8, 'estante-hermes'], [1, 10, 'estante-hermes'], [1, 12, 'estante-queimada'], [5, 8, 'cortina-rasgada'], [5, 10, 'mesa'], [11, 12, 'tabuas-empilhadas'], [1, 13, 'caixote-livros'], [9, 8, 'livros-chao'], [5, 10, 'tapete']],
          },
          { nome: 'sala de leitura', r: [13, 8, 18, 13], piso: TABUA, moveis: [[15, 8, 'estante-nova'], [13, 8, 'vaso-papiro'], [15, 10, 'mesa-leitura'], [15, 11, 'banco-canto', 'norte'], [18, 8, 'busto-poeta'], [13, 13, 'lamparina-copista'], [15, 10, 'tapete']] },
          { nome: 'depósito', r: [1, 1, 7, 6], piso: TERRA, moveis: [[5, 1, 'tabuas-empilhadas'], [2, 1, 'estante'], [3, 4, 'tabuas-empilhadas'], [1, 3, 'prensa-livros'], [1, 1, 'caixote-livros'], [1, 6, 'caixote-livros'], [1, 5, 'livros-queimados'], [7, 6, 'caixa-cinzas'], [7, 5, 'pilha-rolos']] },
          { nome: 'oficina de cópia', r: [9, 1, 18, 6], piso: TABUA_CLARA, moveis: [[13, 1, 'estante-copias'], [9, 1, 'rolos-copiados'], [13, 3, 'mesa-copista'], [10, 1, 'mesa-copista'], [15, 1, 'mesa-costura'], [12, 1, 'potes-tinta-preta'], [17, 1, 'penas-escrever'], [18, 6, 'cola-couro'], [9, 3, 'estante'], [13, 3, 'tapete']] },
        ],
        semPorta: [[1, 3], [2, 3]],
      },
      {
        nome: 'a casa do Hermes',
        w: 20,
        h: 15,
        parede: '#e0cca8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [14, 1, 18, 6], piso: MOSAICO_VINHO, moveis: [[16, 1, 'estante'], [15, 3, 'mesa'], [14, 1, 'leito-mesa'], [15, 4, 'banco', 'norte'], [16, 4, 'banco', 'norte'], [18, 6, 'braseiro'], [14, 2, 'vaso-grande'], [15, 3, 'tapete']] },
          { nome: 'quarto', r: [1, 1, 6, 13], piso: TABUA, moveis: [[5, 1, 'escrivaninha'], [1, 1, 'cama'], [2, 1, 'espelho-bronze'], [4, 1, 'lamparina-pendurada'], [2, 11, 'mesa'], [6, 4, 'comoda'], [3, 13, 'banco'], [1, 13, 'bau-remendado'], [6, 13, 'cesto-roupa'], [3, 1, 'pilha-rolos'], [2, 11, 'tapete']] },
          { nome: 'cozinha', r: [8, 1, 12, 13], piso: LADRILHO, moveis: [[8, 1, 'panelas-penduradas'], [11, 1, 'despensa'], [10, 8, 'mesa'], [9, 1, 'fogao'], [8, 3, 'tanque-agua'], [10, 9, 'banco', 'norte'], [11, 9, 'banco', 'norte'], [8, 13, 'barril'], [12, 13, 'cesto-legumes'], [12, 11, 'gato-taberna'], [8, 5, 'balcao-potes'], [10, 8, 'esteira']] },
          { nome: 'escritório', r: [14, 8, 18, 13], piso: TABUA_ESCURA, moveis: [[14, 8, 'estante-salvos'], [14, 13, 'lista-perdidos'], [15, 11, 'escrivaninha'], [18, 13, 'caixote-livros'], [14, 12, 'catalogo'], [15, 11, 'tapete']] },
        ],
        semPorta: [[2, 3]],
      },
      {
        nome: 'o sótão',
        w: 20,
        h: 15,
        parede: '#6e5a4a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sótão', r: [15, 5, 18, 13], piso: TABUA_ESCURA, moveis: [[15, 5, 'escora-viga'], [16, 9, 'mesa'], [16, 10, 'banco', 'norte'], [17, 10, 'banco', 'norte'], [15, 6, 'caixote-livros'], [17, 5, 'livros-chao'], [18, 5, 'balde-goteira'], [15, 13, 'velas-chao'], [18, 12, 'estante'], [16, 9, 'tapete']] },
          { nome: 'esconderijo dos livros', r: [9, 5, 13, 13], piso: PALHA, moveis: [[9, 5, 'catre'], [12, 5, 'estante-salvos'], [13, 6, 'estante-salvos'], [11, 9, 'mesa-leitura', 'leste'], [11, 11, 'banco', 'norte'], [11, 8, 'banco'], [9, 10, 'bau-cassius'], [10, 5, 'livros-chao'], [9, 13, 'castical'], [11, 9, 'esteira', 'leste']] },
          { nome: 'canto das goteiras', r: [1, 5, 7, 13], piso: TABUA, moveis: [[1, 5, 'escora-viga'], [3, 10, 'mesa'], [2, 5, 'tabuas-empilhadas'], [3, 11, 'banco', 'norte'], [4, 11, 'banco', 'norte'], [7, 5, 'caixote-livros'], [6, 5, 'bau-remendado'], [4, 5, 'balde-goteira'], [3, 10, 'tapete']] },
          { nome: 'janela do telhado', r: [1, 1, 18, 3], piso: TABUA_CLARA, moveis: [[5, 1, 'banco-marmore'], [1, 1, 'janela-noite'], [11, 1, 'mesa-flores'], [11, 2, 'banco', 'norte'], [12, 2, 'banco', 'norte'], [18, 1, 'saco-milho'], [3, 1, 'gaiola-pombos'], [7, 1, 'cesto-penas'], [1, 2, 'vaso-oliveira'], [1, 3, 'vasos-mudas'], [9, 1, 'banco-marmore'], [11, 1, 'tapete']] },
        ],
        semPorta: [[2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 2 }, { andar: 2, x: 9, y: 6 }],
    sentar: [{ andar: 0, x: 15, y: 11 }],
    mover: { 'dentro-livreiro': { andar: 0, x: 7, y: 8 } },
    olhar: [
      { andar: 0, x: 4, y: 9, texto: 'As estantes da loja estão vazias. Nas tábuas ficou a marca de cada livro, mais clara, como sombra ao contrário.' },
      { andar: 0, x: 1, y: 5, texto: 'Um monte de livros queimados pela metade. A Lei mandou queimar. Alguém tirou do fogo antes de acabar e guardou as cinzas numa caixa, com cuidado.' },
      { andar: 0, x: 11, y: 3, texto: 'A oficina de cópia. Os rolos aqui são de poesia, de receita de bolo, de conta de somar. Tudo proibido agora: tudo tinha pergunta dentro.' },
      { andar: 0, x: 15, y: 10, texto: 'A sala de leitura. Na mesa, um livro aberto numa página só: a do fim. Quem lê o fim primeiro, dizia o Hermes, tem coragem para o resto.' },
      { andar: 1, x: 15, y: 3, texto: 'A sala do Hermes. Tudo tem cara de quem saiu correndo: a almofada amassada, um copo pela metade, o braseiro ainda com cinza.' },
      { andar: 1, x: 10, y: 8, texto: 'Na cozinha, um gato gordo dorme em cima de um livro de receitas. Ele não sai de cima de jeito nenhum. Parece que guarda alguma coisa.' },
      { andar: 1, x: 15, y: 11, texto: 'A lista dos livros perdidos: o nome de cada um que a Lei levou. Do lado de vários, o Hermes escreveu: EU SEI DE COR.' },
      { andar: 2, x: 11, y: 9, texto: 'O esconderijo dos livros. Estantes cheias, um catre e uma vela. O Hermes não fugiu de Roma. Ele subiu.' },
      { andar: 2, x: 12, y: 1, texto: 'Pela janelinha do telhado se vê a Via Sacra inteira. Os pombos daqui levam bilhetes. Num ninho, um papel enrolado: AINDA ESTOU AQUI.' },
      { andar: 2, x: 18, y: 5, texto: 'Na goteira do sótão, embaixo do balde, uma tábua solta. Dentro, um livrinho minúsculo do tamanho de uma noz: O LIVRO DAS PERGUNTAS, VOLUME ZERO.', escondida: true },
      {
        andar: 0, x: 2, y: 1, texto: '',
        abrir: { titulo: 'A estante do depósito', tipo: 'estante', cor: '#4a3a2a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rolo chamuscado', icone: 'pagina', texto: 'Um rolo de poesia com a ponta queimada. Dá para ler o último verso: E O CÉU NÃO RESPONDEU, MAS ESCUTOU.' }] },
          { nome: 'no meio', itens: [{ nome: 'Recibo', icone: 'moeda', texto: 'Um recibo da Lei: CONFISCADOS, 312 LIVROS. Embaixo, a letra do Hermes: E UM NÃO.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 6, y: 4, texto: '',
        abrir: { titulo: 'A cômoda do Hermes', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Óculos de vidro', icone: 'lupa', texto: 'Dois vidrinhos redondos presos num arame. O Hermes enxerga mal e lê de nariz encostado.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Chave pequena', icone: 'chave', texto: 'Uma chave pequenininha com um fio. Abre alguma coisa lá em cima.' }] },
        ] },
      },
      {
        andar: 1, x: 11, y: 1, texto: '',
        abrir: { titulo: 'A despensa do Hermes', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão duro', icone: 'saco', texto: 'Um pão de muitos dias. Do lado, uma tigela de leite para o gato, cheia: alguém continua enchendo.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Figos secos', icone: 'folha', texto: 'Figos secos num barbante. Faltam os de cima, comidos de noite.' }] },
        ] },
      },
      {
        andar: 2, x: 9, y: 10, texto: '',
        abrir: { titulo: 'O baú do esconderijo', tipo: 'bau', cor: '#5a4030', partes: [
          { nome: 'em cima', itens: [{ nome: 'Cobertor de lã', icone: 'capa', texto: 'Um cobertor velho, com cheiro de gente. Usado ontem.' }, { nome: 'Lista de leitores', icone: 'pagina', texto: 'Nomes de quem pegou livro emprestado escondido. Tem crianças, velhos, até um guarda.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Livro inteiro', icone: 'livro', texto: 'Um livro inteiro, sem queimadura nenhuma. Na primeira página: PARA QUEM CHEGAR ATÉ AQUI.' }] },
        ] },
      },
    ],
  },

  // A PERFUMARIA DA SELENE: a loja dos frascos, o laboratório do alambique, a sala das flores, o provador e o
  // depósito; em cima, a casa da Selene, as essências raras e o terraço onde secam as pétalas
  perfumista: {
    porta: 9,
    parede: '#eadcd0',
    escadas: [{ x: 17, y: 7, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a perfumaria',
        w: 19,
        h: 14,
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'loja', r: [6, 7, 12, 12], piso: MOSAICO_ROXO, moveis: [[6, 10, 'balcao'], [12, 10, 'balcao'], [8, 7, 'prateleira-frascos'], [6, 7, 'prateleira-frascos', 'leste'], [12, 7, 'prateleira-vidrinhos', 'oeste'], [8, 9, 'mesa'], [10, 7, 'jarros-perfume'], [8, 12, 'cesto-petalas'], [10, 12, 'cesto-flores'], [8, 9, 'tapete']] },
          { nome: 'laboratório', r: [1, 1, 9, 5], piso: LADRILHO_VERDE, moveis: [[1, 1, 'potes-ervas'], [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'], [9, 1, 'braseiro'], [4, 5, 'alambique'], [5, 5, 'pilao-perfume'], [9, 5, 'frascos-cores'], [9, 4, 'pote-mirra'], [4, 3, 'tapete']] },
          { nome: 'sala das flores', r: [11, 1, 17, 5], piso: TERRA, moveis: [[11, 1, 'rosas-secando'], [12, 1, 'ramos-secando'], [13, 1, 'ervas-penduradas'], [13, 3, 'mesa'], [13, 4, 'banco', 'norte'], [14, 4, 'banco', 'norte'], [17, 1, 'jarros-agua-flor'], [17, 5, 'vasos-mudas'], [13, 3, 'esteira']] },
          { nome: 'provador', r: [1, 7, 4, 12], piso: MARMORE_ROSA, moveis: [[1, 9, 'prateleira-unguentos'], [4, 7, 'espelho-bronze'], [2, 11, 'mesa-chas'], [1, 11, 'banco'], [3, 10, 'banco'], [3, 7, 'pilha-almofadas'], [1, 10, 'tapete', 'sul']] },
          { nome: 'depósito', r: [14, 7, 17, 12], piso: PEDRA, moveis: [[14, 7, 'nicho-anfora'], [14, 12, 'barril'], [14, 11, 'sacos-farinha'], [17, 12, 'cesto-flores'], [17, 10, 'barris-vinho'], [14, 9, 'tapete', 'sul']] },
        ],
        semPorta: [[2, 4]],
      },
      {
        nome: 'a casa da Selene',
        w: 19,
        h: 14,
        parede: '#e8d8e0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [13, 7, 17, 12], piso: MOSAICO_ROXO, moveis: [[17, 10, 'tear'], [14, 9, 'mesa'], [13, 7, 'leito-mesa'], [14, 10, 'banco', 'norte'], [15, 10, 'banco', 'norte'], [13, 12, 'vaso-grande'], [14, 9, 'tapete']] },
          { nome: 'quarto', r: [7, 1, 11, 12], piso: TABUA_CLARA, moveis: [[7, 1, 'cama-florida'], [8, 1, 'espelho-bronze'], [7, 5, 'vaso-girassol'], [8, 6, 'mesa'], [10, 1, 'comoda'], [8, 7, 'banco', 'norte'], [7, 12, 'cesto-roupa'], [9, 1, 'novelos'], [7, 10, 'bau-remendado'], [11, 2, 'estante'], [8, 6, 'tapete-azul']] },
          { nome: 'terraço das pétalas', r: [1, 1, 5, 12], piso: PEDRA, moveis: [[1, 3, 'varal-dentro'], [3, 1, 'varal-dentro'], [2, 8, 'mesa-flores'], [2, 9, 'banco', 'norte'], [3, 9, 'banco', 'norte'], [1, 1, 'vasos-mudas'], [2, 1, 'regador-mudas'], [5, 1, 'vaso-oliveira'], [2, 8, 'tapete']] },
          { nome: 'sala das essências raras', r: [13, 1, 17, 5], piso: MOSAICO_OURO, moveis: [[15, 1, 'prateleira-vidrinhos'], [15, 3, 'mesa'], [15, 4, 'banco', 'norte'], [16, 4, 'banco', 'norte'], [13, 1, 'bau-helios'], [17, 1, 'alambique-flavia'], [13, 5, 'castical'], [17, 5, 'incensario'], [15, 3, 'esteira']] },
        ],
        semPorta: [[1, 3]],
      },
    ],
    camas: [{ andar: 1, x: 7, y: 2 }],
    sentar: [{ andar: 0, x: 1, y: 11 }, { andar: 1, x: 13, y: 7 }],
    mover: { 'dentro-perfumista': { andar: 0, x: 4, y: 5 } },
    olhar: [
      { andar: 0, x: 6, y: 7, texto: 'Frascos de todas as cores: rosa, jasmim, cidreira, mirra. Num frasco sem rótulo, só uma etiqueta: CHEIRO DE CASA.' },
      { andar: 0, x: 15, y: 3, texto: 'A sala das flores. As rosas secam de cabeça para baixo, para o cheiro descer e ficar nas pétalas.' },
      { andar: 0, x: 3, y: 9, texto: 'O provador. Aqui a Selene cheira o pulso de cada cliente e escolhe o perfume certo. Ela diz que cada pessoa já tem um cheiro de saudade, e o perfume só ajuda.' },
      { andar: 0, x: 15, y: 10, texto: 'O depósito da perfumaria: caixas de flores do campo, ânforas de óleo de amêndoa e um saco de farinha que ninguém sabe o que faz aqui.' },
      { andar: 1, x: 2, y: 8, texto: 'O terraço das pétalas. O vento leva o cheiro para a Via Sacra inteira. Por isso, quem passa na frente sempre sorri sem saber por quê.' },
      { andar: 1, x: 15, y: 3, texto: 'As essências raras: uma gota custa um mês de trabalho. Num frasquinho azul, a etiqueta diz CORAGEM. Está quase vazio.' },
      { andar: 1, x: 8, y: 6, texto: 'O quarto da Selene tem cheiro de chuva. Ela faz esse perfume só para ela, e nunca vendeu.' },
      { andar: 0, x: 2, y: 11, texto: 'Embaixo do divã, um vidrinho caído com uma estrela pintada. Destampado, não cheira a nada. Mas dá vontade de lembrar de alguém.', escondida: true },
      {
        andar: 0, x: 8, y: 7, texto: '',
        abrir: { titulo: 'A prateleira dos frascos', tipo: 'estante', cor: '#7a4a6a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Água de rosas', icone: 'gota', texto: 'Água de rosas para o rosto. A mais vendida, desde sempre.' }, { nome: 'Óleo de jasmim', icone: 'gota', texto: 'Tão forte que uma gota perfuma uma casa. A Selene diz: só uma gota. Ninguém escuta.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Encomenda do Censor', icone: 'etiqueta', texto: 'Um frasco com o selo do Censor: PERFUME QUE NÃO LEMBRE NADA. Ela não conseguiu fazer.' }] },
        ] },
      },
      {
        andar: 0, x: 4, y: 3, texto: '',
        abrir: { titulo: 'As gavetas do laboratório', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Receita', icone: 'pagina', texto: 'Uma receita de perfume escrita de trás para frente, para ninguém copiar.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pétalas prensadas', icone: 'folha', texto: 'Pétalas prensadas dentro de um livrinho, uma de cada flor de Roma.' }] },
        ] },
      },
      {
        andar: 1, x: 10, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Selene', tipo: 'gaveteiro', cor: '#a07a90', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lenço bordado', icone: 'capa', texto: 'Um lenço bordado com uma letra que não é a dela. Ainda tem um cheiro que não está à venda.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Cartas perfumadas', icone: 'pagina', texto: 'Cartas que ela escreve e borrifa, mas não manda. Todas começam igual: VOCÊ AINDA LEMBRA DESTE CHEIRO?' }] },
        ] },
      },
      {
        andar: 1, x: 13, y: 1, texto: '',
        abrir: { titulo: 'O baú das essências', tipo: 'bau', cor: '#5a3a5a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Âmbar', icone: 'pedra', texto: 'Um pedaço de âmbar do norte, com uma formiguinha dentro, parada para sempre.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Frasco de coragem', icone: 'coracao', texto: 'O vidro da coragem, igual ao da prateleira, mas cheio. Este ela guarda para um dia muito difícil.' }] },
        ] },
      },
    ],
  },

  // OS VINHOS DA FÚLVIA: a sala de provar, o lagar das uvas, a cozinha dela, a sala dos barris e o
  // escritório das contas; pela escada de pedra se desce para a adega, com a cave do segredo no fundo
  vinhos: {
    porta: 15,
    paraBaixo: true,
    parede: '#d8b48c',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
    andares: [
      {
        nome: 'a loja',
        w: 22,
        h: 15,
        paredeEstilo: 'reboco',
        comodos: [
          {
            nome: 'sala de provar',
            r: [11, 7, 20, 13],
            piso: TABUA_VINHO,
            moveis: [[14, 7, 'balcao-degustacao'], [20, 7, 'quadro-vinhos'], [15, 10, 'mesa-taverna'], [20, 9, 'mesa-taverna'], [20, 11, 'barris-taverna'], [11, 12, 'mesa-tacas'], [16, 11, 'banco', 'norte'], [14, 10, 'banco', 'leste'], [20, 13, 'anforas-pontudas'], [11, 7, 'barril-pequeno-tras'], [14, 10, 'tapete']],
          },
          { nome: 'lagar', r: [1, 7, 9, 13], piso: LADRILHO, moveis: [[5, 7, 'prensa-uva'], [4, 10, 'mesa-oficina'], [7, 7, 'tonel-trastevere'], [9, 7, 'barris-vinho', 'oeste'], [4, 11, 'banco', 'norte'], [5, 11, 'banco', 'norte'], [1, 7, 'cesto-uvas'], [2, 7, 'cesto-uvas'], [4, 7, 'cesto-uvas'], [1, 13, 'balde-agua'], [4, 10, 'tapete']] },
          { nome: 'cozinha da Fúlvia', r: [1, 1, 6, 5], piso: LADRILHO_CLARO, moveis: [[1, 1, 'panelas-penduradas'], [3, 1, 'despensa'], [3, 3, 'mesa-familia'], [5, 1, 'fogao'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'], [1, 5, 'anforas-vinho'], [3, 3, 'tapete']] },
          { nome: 'sala dos barris', r: [8, 1, 14, 5], piso: TABUA_ESCURA, moveis: [[10, 3, 'mesa'], [10, 1, 'barris-vinho'], [8, 1, 'barris-vinho'], [10, 4, 'banco', 'norte'], [11, 4, 'banco', 'norte'], [8, 5, 'pilha-lenha'], [12, 1, 'anforas-pontudas'], [13, 1, 'barril'], [10, 3, 'tapete']] },
          { nome: 'escritório das contas', r: [16, 1, 20, 5], piso: TABUA, moveis: [[17, 1, 'estante-contas'], [19, 1, 'arquivo-gaveteiro'], [18, 3, 'escrivaninha'], [16, 1, 'cofrinho'], [20, 3, 'abaco'], [18, 3, 'tapete']] },
        ],
        semPorta: [[1, 3], [2, 3]],
      },
      {
        nome: 'a adega',
        w: 22,
        h: 15,
        parede: '#5a4a40',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'corredor da adega', r: [12, 1, 15, 13], piso: PEDRA_ESCURA, moveis: [[12, 1, 'barril'], [13, 1, 'barril'], [12, 13, 'velas-chao'], [15, 13, 'castical'], [14, 6, 'passadeira', 'leste']] },
          { nome: 'adega velha', r: [1, 1, 5, 13], piso: TERRA_ESCURA, moveis: [[1, 1, 'escora-viga'], [3, 6, 'tabuas-empilhadas'], [1, 3, 'barris-vinho'], [3, 1, 'barris-vinho'], [1, 5, 'barris-vinho'], [2, 1, 'barril'], [5, 1, 'barril'], [1, 7, 'balde-agua'], [1, 13, 'sacos-grao'], [1, 11, 'anforas-trigo']] },
          { nome: 'adega das ânforas', r: [7, 1, 10, 13], piso: TERRA, moveis: [[7, 1, 'nicho-anfora'], [8, 8, 'mesa-tacas'], [8, 9, 'banco', 'norte'], [9, 9, 'banco', 'norte'], [7, 9, 'anforas-pontudas'], [7, 8, 'anforas-pontudas'], [7, 6, 'anforas-vinho'], [7, 5, 'anforas-pontudas'], [7, 4, 'anforas-pontudas'], [7, 3, 'anforas-vinho'], [9, 1, 'barris-vinho'], [8, 1, 'sacos-grao'], [8, 8, 'esteira']] },
          { nome: 'cave do segredo', r: [17, 1, 20, 5], piso: PEDRA, moveis: [[18, 1, 'estante'], [17, 1, 'bau-remendado'], [20, 1, 'barril-pequeno-tras'], [17, 5, 'castical'], [20, 3, 'barris-vinho'], [17, 3, 'tapete', 'sul']] },
          { nome: 'sala de envelhecer', r: [17, 7, 20, 13], piso: PEDRA_ESCURA, moveis: [[18, 11, 'tonel-trastevere', 'leste'], [17, 12, 'barris-vinho'], [18, 7, 'barris-vinho'], [17, 7, 'velas-chao']] },
        ],
        semPorta: [[3, 4]],
      },
    ],
    sentar: [{ andar: 0, x: 16, y: 11 }, { andar: 0, x: 14, y: 10 }],
    olhar: [
      { andar: 0, x: 15, y: 7, texto: 'O balcão de provar. A Fúlvia serve um golinho em copo de barro e espera você dizer alguma coisa. Se disser só BOM, ela serve de novo, até sair uma palavra melhor.' },
      { andar: 0, x: 20, y: 7, texto: 'O quadro dos vinhos: cada um tem nome de gente. O mais caro chama MEU AVÔ. O mais barato chama SEGUNDA-FEIRA.' },
      { andar: 0, x: 3, y: 9, texto: 'O lagar. Na época da colheita, as crianças da Via Sacra pisam as uvas aqui cantando. O chão ainda é roxo nos cantos.' },
      { andar: 0, x: 3, y: 3, texto: 'A cozinha da Fúlvia: um caldo de lentilha no fogo e pão para quem bebe demais. Ela diz que vinho sem comida é briga na certa.' },
      { andar: 0, x: 13, y: 1, texto: 'Os barris do ano. Cada um tem uma data e um desenho a giz: um sol, uma chuva, uma lua. É o tempo que fez no dia da colheita.' },
      { andar: 1, x: 14, y: 5, texto: 'A adega é fresca e escura. Cheira a terra molhada e a madeira velha. Lá em cima, o barulho da Via Sacra some de repente.' },
      { andar: 1, x: 20, y: 11, texto: 'A sala de envelhecer. Um barril tem escrito: ABRIR QUANDO ROMA PUDER PERGUNTAR DE NOVO.' },
      { andar: 1, x: 1, y: 1, texto: 'Atrás da escora da adega velha, um tijolo solto. Atrás dele, uma ânfora pequenininha com um bilhete: O VINHO DA CONCÓRDIA. SÓ PARA BRINDAR À PAZ.', escondida: true },
      {
        andar: 0, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A despensa da Fúlvia', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Queijo duro', icone: 'gota', texto: 'Um queijo de ovelha, duro feito pedra. Com vinho, amolece. A Fúlvia jura.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Uvas passas', icone: 'folha', texto: 'Uvas passas num pote de mel. Ela dá um punhado para cada criança que passa.' }] },
          { nome: 'no chão', itens: [{ nome: 'Vinagre', icone: 'barril', texto: 'Um barrilzinho de vinagre: o vinho que não deu certo. Nada se perde na casa da Fúlvia.' }] },
        ] },
      },
      {
        andar: 0, x: 19, y: 1, texto: '',
        abrir: { titulo: 'O gaveteiro das contas', tipo: 'gaveteiro', cor: '#6a3a28', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Fiado', icone: 'pagina', texto: 'A lista do fiado. É comprida. Do lado de muitos nomes, ela escreveu: ESQUECE.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Imposto do Censor', icone: 'moeda', texto: 'Um aviso: IMPOSTO SOBRE VINHO QUE FAZ RIR. A Fúlvia desenhou uma careta embaixo.' }] },
          { nome: 'gaveta de baixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 17, y: 1, texto: '',
        abrir: { titulo: 'O baú da cave', tipo: 'bau', cor: '#4a3020', partes: [
          { nome: 'em cima', itens: [{ nome: 'Taça de prata', icone: 'trofeu', texto: 'Uma taça de prata, a única da casa. Foi do casamento da Fúlvia. Ela nunca bebeu nela.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Mapa da adega', icone: 'mapa', texto: 'Um mapa desenhado a carvão: a adega, e um risco que continua pela parede até o porão da praça.' }, { nome: 'Rolha', icone: 'pedra', texto: 'Uma rolha de cortiça com um nome riscado: HERMES. Ele vinha aqui ler escondido.' }] },
        ] },
      },
    ],
  },

  // A FUNDIÇÃO DE BRONZE: o pátio de carga, a sala do forno, a sala dos moldes (com o molde do Censor), a
  // oficina de acabamento (onde está o Censor sem cabeça) e o depósito do metal, onde o aprendiz dorme
  bronze: {
    porta: 5,
    parede: '#8a6a58',
    paredeEstilo: 'tijolo',
    andares: [
      {
        nome: 'fundição',
        w: 23,
        h: 16,
        comodos: [
          { nome: 'pátio de carga', r: [1, 10, 9, 14], piso: TERRA_ESCURA, moveis: [[2, 12, 'mesa-flores'], [1, 10, 'balanca-grande', 'leste'], [2, 13, 'banco', 'norte'], [3, 13, 'banco', 'norte'], [9, 10, 'pilha-lenha'], [1, 12, 'carvao-bronze'], [9, 14, 'carvao-bronze'], [9, 13, 'barras-bronze'], [3, 10, 'pilha-sucata'], [2, 12, 'esteira']] },
          {
            nome: 'sala do forno',
            r: [1, 1, 9, 8],
            piso: TERRA,
            moveis: [[4, 1, 'forno-fundicao'], [2, 1, 'fornalha-bronze'], [1, 1, 'ferramentas-parede'], [5, 4, 'bigorna'], [9, 1, 'bau-remendado'], [1, 8, 'cadinho'], [1, 7, 'cadinho-bronze'], [1, 6, 'balde-tempera'], [1, 5, 'lingotes'], [1, 4, 'carvao-ferraria']],
          },
          { nome: 'sala dos moldes', r: [11, 1, 21, 6], piso: PEDRA, moveis: [[11, 1, 'pes-barro-parede'], [12, 1, 'cinzel-parede'], [16, 3, 'mesa-oficina', 'leste'], [13, 1, 'mesa-barro'], [16, 5, 'banco', 'norte'], [16, 2, 'banco'], [15, 1, 'molde-censor'], [16, 1, 'moldes-areia'], [21, 1, 'moldes-areia'], [20, 1, 'monte-argila'], [18, 1, 'estante'], [21, 3, 'banco-espera'], [15, 2, 'tapete-grande', 'leste']] },
          { nome: 'oficina de acabamento', r: [11, 8, 16, 14], piso: PEDRA_ESCURA, moveis: [[11, 8, 'serpentes-bronze'], [13, 11, 'mesa-oficina'], [15, 8, 'roda-polir'], [12, 8, 'braco-bronze'], [14, 8, 'pedestal'], [11, 14, 'amolador'], [16, 14, 'caixa-parafusos'], [11, 10, 'estante'], [13, 11, 'tapete']] },
          { nome: 'depósito do metal', r: [18, 8, 21, 14], piso: TERRA_ESCURA, moveis: [[18, 8, 'catre'], [19, 8, 'prateleira-miniaturas'], [21, 8, 'barras-bronze'], [18, 14, 'lingotes'], [18, 13, 'pilha-sucata'], [18, 10, 'esteira', 'sul']] },
        ],
        semPorta: [[1, 3], [2, 4]],
      },
    ],
    camas: [{ andar: 0, x: 18, y: 9 }],
    mover: { 'dentro-bronze': { andar: 0, x: 15, y: 1 }, 'censor-bronze': { andar: 0, x: 14, y: 8 } },
    olhar: [
      { andar: 0, x: 5, y: 4, texto: 'O forno da fundição nunca esfria de todo. O bronze derretido brilha como um pôr do sol dentro de um pote.' },
      { andar: 0, x: 5, y: 12, texto: 'O pátio de carga: carvão, lenha, e um monte de sucata. No meio da sucata, sinos velhos, panelas, até uma lamparina. Tudo vai virar Censor.' },
      { andar: 0, x: 13, y: 1, texto: 'Os moldes de areia. Um tem a forma de uma mão aberta, outro de uma mão fechada. O fundidor diz que ainda não decidiram qual vai na estátua.' },
      { andar: 0, x: 12, y: 8, texto: 'Um braço de bronze apontando para cima. Era para uma estátua de um poeta. Agora está aqui, esperando outro corpo.' },
      { andar: 0, x: 19, y: 11, texto: 'O depósito do metal. O aprendiz dorme aqui no catre, para vigiar o bronze. Tem um cobertor e um desenho de passarinho pregado na parede.' },
      { andar: 0, x: 1, y: 5, texto: 'Na parede do forno, escondido na fuligem, um passarinho de bronze do tamanho de uma unha, fundido escondido. Na asa: PARA VOAR, NÃO PARA OBEDECER.', escondida: true },
      {
        andar: 0, x: 9, y: 1, texto: '',
        abrir: { titulo: 'O baú do fundidor', tipo: 'bau', cor: '#4a3a30', partes: [
          { nome: 'em cima', itens: [{ nome: 'Luvas de couro', icone: 'mao', texto: 'Luvas grossas de couro, queimadas na ponta dos dedos.' }, { nome: 'Avental', icone: 'capa', texto: 'Um avental de couro com furinhos de faísca. Parece um céu estrelado.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'A encomenda do Censor: CEM ESTÁTUAS IGUAIS. TODAS OLHANDO PARA A MESMA DIREÇÃO.' }] },
        ] },
      },
      {
        andar: 0, x: 16, y: 3, texto: '',
        abrir: { titulo: 'As gavetas dos moldes', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Desenho do rosto', icone: 'quadro', texto: 'O desenho do rosto do Censor, muitas vezes. Em cada um, a boca está mais fechada.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Cinzel fino', icone: 'engrenagem', texto: 'Um cinzel para detalhes. A ponta está gasta de tanto riscar coisas pequenas.' }] },
        ] },
      },
      {
        andar: 0, x: 19, y: 8, texto: '',
        abrir: { titulo: 'A prateleira do aprendiz', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Sino rachado', icone: 'sino', texto: 'Um sino de templo, rachado. Veio na carroça da sucata. O aprendiz escondeu, para não derreter.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Cabeça pequena', icone: 'boneco', texto: 'Uma cabecinha de bronze, treino do aprendiz. É o rosto de uma menina sorrindo. Nada a ver com o Censor.' }] },
        ] },
      },
    ],
  },

  // A CASA DOS ESCRIBAS: a antessala (só com hora marcada), o salão das cópias, a sala de espera, a sala
  // das tintas e a sala do mestre; em cima, o arquivo, o dormitório, a sala de lacrar e o lavatório
  escriba: {
    porta: 10,
    parede: '#e8e0cc',
    escadas: [{ x: 1, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'as cópias',
        w: 20,
        h: 18,
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'antessala', r: [7, 12, 12, 16], piso: XADREZ, moveis: [[9, 14, 'mesa-bilhetes', 'leste'], [11, 12, 'banco-espera'], [7, 12, 'relogio-agua'], [7, 16, 'vaso-grande'], [12, 15, 'estante'], [9, 14, 'tapete', 'leste']] },
          {
            nome: 'salão das cópias',
            r: [1, 1, 12, 10],
            piso: TABUA_CLARA,
            moveis: [[6, 1, 'estante-copias'], [4, 1, 'estante-copias'], [8, 1, 'prateleira-tinteiros'], [12, 1, 'selo-lei-parede'], [6, 5, 'mesa-copista'], [3, 8, 'mesa-copista'], [9, 8, 'mesa-copista'], [3, 3, 'mesa-copista'], [9, 3, 'mesa-copista'], [10, 1, 'mesa-copista'], [1, 5, 'mesa-copista'], [1, 7, 'mesa-copista'], [6, 6, 'banco', 'norte'], [9, 9, 'banco', 'norte'], [1, 4, 'pilha-rolos'], [1, 9, 'pilha-rolos'], [1, 10, 'lamparina-copista'], [6, 5, 'tapete']],
          },
          { nome: 'sala de espera', r: [1, 12, 5, 16], piso: TABUA, moveis: [[1, 12, 'clepsidra-grande'], [2, 12, 'banco-comprido'], [4, 12, 'banco-comprido'], [1, 16, 'vaso-grande'], [2, 14, 'tapete']] },
          { nome: 'sala das tintas', r: [14, 12, 18, 16], piso: LADRILHO, moveis: [[14, 12, 'potes-tinta'], [16, 14, 'mesa-oficina'], [16, 15, 'banco', 'norte'], [18, 12, 'caldeirao-tinta'], [14, 16, 'jarros-fuligem'], [18, 14, 'pilao-fuligem'], [18, 15, 'tinteiro-azul'], [16, 14, 'tapete']] },
          { nome: 'sala do mestre', r: [14, 1, 18, 10], piso: MOSAICO_AZUL, moveis: [[14, 1, 'cama-escrivao'], [15, 1, 'estante'], [17, 1, 'armario-leis'], [16, 5, 'escrivaninha', 'leste'], [16, 7, 'banco', 'norte'], [16, 4, 'banco'], [14, 10, 'bau-remendado'], [18, 10, 'gaveta-lacrada'], [18, 9, 'busto-poeta'], [15, 4, 'tapete-grande', 'leste']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'o arquivo',
        w: 20,
        h: 18,
        parede: '#e0d0a8',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'arquivo', r: [1, 1, 9, 10], piso: TABUA_ESCURA, moveis: [[4, 1, 'estante-tabuinhas'], [6, 1, 'estante-alta'], [8, 1, 'estante-alta'], [2, 1, 'arquivo-gaveteiro'], [1, 5, 'estante-tabuinhas'], [1, 10, 'escada-arquivo'], [5, 5, 'mesa-registro', 'leste'], [9, 10, 'caixote-livros'], [1, 9, 'pilha-rolos'], [1, 7, 'estante'], [3, 3, 'escrivaninha', 'leste'], [5, 5, 'tapete-azul', 'leste']] },
          { nome: 'dormitório', r: [11, 1, 18, 7], piso: TABUA, moveis: [[11, 1, 'beliche'], [12, 1, 'beliche'], [13, 1, 'beliche'], [14, 1, 'nichos-roupa'], [14, 4, 'mesa'], [14, 5, 'banco', 'norte'], [15, 5, 'banco', 'norte'], [18, 1, 'cesto-roupa'], [17, 1, 'bau-viajante'], [11, 7, 'bacia-barbeiro'], [14, 4, 'tapete']] },
          { nome: 'sala de lacrar', r: [11, 9, 18, 16], piso: MOSAICO_AZUL, moveis: [[14, 9, 'estante-tabuinhas'], [14, 12, 'mesa-selos'], [16, 9, 'mesa-cera'], [14, 13, 'banco', 'norte'], [15, 13, 'banco', 'norte'], [18, 9, 'tabuas-bronze'], [11, 16, 'tacho-cera'], [18, 16, 'balanca-lei'], [12, 9, 'estante'], [18, 14, 'banco-espera'], [14, 12, 'tapete']] },
          { nome: 'lavatório', r: [1, 12, 9, 16], piso: LADRILHO_VERDE, moveis: [[1, 12, 'espelho-bronze'], [2, 12, 'tanque-lavar'], [4, 14, 'tanque-lavar'], [9, 12, 'pilha-toalhas'], [8, 12, 'bacia-cassius'], [7, 12, 'balde-agua'], [1, 14, 'varal-dentro']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 0, x: 14, y: 2 }, { andar: 1, x: 11, y: 2 }],
    sentar: [{ andar: 0, x: 2, y: 12 }, { andar: 0, x: 11, y: 12 }],
    mover: { 'dentro-escriba': { andar: 0, x: 6, y: 5 } },
    olhar: [
      { andar: 0, x: 9, y: 8, texto: 'O salão das cópias. Oito mesas, oito escribas, a mesma Lei copiada oito vezes por dia. O único barulho é o das penas, como chuva fininha.' },
      { andar: 0, x: 9, y: 14, texto: 'A antessala. Na mesa, o livro das horas marcadas, cheio até daqui a três anos. Tem um nome escrito em todas as páginas: o do Censor.' },
      { andar: 0, x: 3, y: 14, texto: 'A sala de espera. Tem gente que espera aqui desde a manhã. Um velho dormiu sentado, com o pedido no colo: QUERO SABER POR QUÊ.' },
      { andar: 0, x: 16, y: 14, texto: 'A tinta preta é feita aqui: fuligem, goma e água. O escriba mais novo tem as mãos pretas até o cotovelo.' },
      { andar: 0, x: 16, y: 6, texto: 'A sala do mestre dos escribas. Ele copia mais rápido que todos e nunca erra. Dizem que não lê o que copia, para não ter que pensar.' },
      { andar: 1, x: 6, y: 7, texto: 'O arquivo: cada cópia da Lei tem a sua tabuinha, numerada. Faltam a 7, a 23 e a 101. Ninguém sabe onde estão.' },
      { andar: 1, x: 14, y: 11, texto: 'A sala de lacrar. Cada cópia sai daqui com o selo do Censor em cera vermelha. O selo é pesado e frio, mesmo no verão.' },
      { andar: 1, x: 5, y: 14, texto: 'Atrás do espelho do lavatório, colado na parede, um passarinho de papel, igual ao da margem das cópias. Embaixo da asa, um número: 7.', escondida: true },
      {
        andar: 0, x: 17, y: 1, texto: '',
        abrir: { titulo: 'O armário do mestre', tipo: 'gaveteiro', cor: '#6a5a4a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pena de ouro', icone: 'pagina', texto: 'Uma pena com a ponta de ouro, presente do Censor. Nunca foi usada.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Lista de palavras', icone: 'proibido', texto: 'A lista das palavras que não se pode mais copiar. A primeira é POR QUÊ. A última é TALVEZ.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Cópia errada', icone: 'quadro', texto: 'Uma cópia da Lei com um passarinho na margem. O mestre tirou da pilha, mas não teve coragem de jogar fora.' }] },
        ] },
      },
      {
        andar: 1, x: 2, y: 1, texto: '',
        abrir: { titulo: 'O gaveteiro do arquivo', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta 1', itens: [{ nome: 'Tabuinha 23', icone: 'etiqueta', texto: 'A tabuinha 23, guardada na gaveta errada. Em vez da Lei, tem uma receita de sopa.' }] },
          { nome: 'gaveta 2', itens: [{ nome: 'Lacre partido', icone: 'cadeado', texto: 'Um lacre do Censor partido, de uma cópia que alguém abriu para ler antes de entregar.' }] },
          { nome: 'gaveta 3', itens: [] },
        ] },
      },
      {
        andar: 1, x: 17, y: 1, texto: '',
        abrir: { titulo: 'O baú do escriba novo', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Túnica manchada', icone: 'capa', texto: 'Uma túnica com manchas de tinta preta. As manchas formam um desenho, se olhar de longe: uma estrela.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Cópia escondida', icone: 'livro', texto: 'Uma cópia de um poema proibido, feita de noite, letra por letra. Faltam só três versos para acabar.' }] },
        ] },
      },
    ],
  },

  // A TINTURARIA: a entrada com os panos à venda, a sala das tinas, a sala de enxaguar, a sala das cores e a
  // lavagem; em cima, o terraço onde os panos secam ao sol, a varanda dos varais, o quarto e o depósito
  tinturaria: {
    porta: 18,
    parede: '#d4c0a8',
    escadas: [{ x: 23, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'as tinas',
        w: 25,
        h: 13,
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'entrada', r: [15, 6, 23, 11], piso: PEDRA_TINTA, moveis: [[23, 7, 'balcao'], [23, 10, 'panos-secando'], [23, 6, 'tecidos-coloridos'], [20, 8, 'mesa-costura', 'leste'], [20, 10, 'banco', 'norte'], [20, 7, 'banco'], [15, 11, 'cesto-roupa'], [19, 6, 'rolos-fio'], [19, 7, 'tapete-grande', 'leste']] },
          { nome: 'sala das tinas', r: [1, 1, 13, 6], piso: PEDRA, moveis: [[7, 3, 'tanque-lavar', 'leste'], [1, 1, 'caldeirao-tinta'], [2, 1, 'braseiro'], [1, 6, 'pilha-lenha'], [13, 6, 'tina-azul'], [13, 5, 'tina-vermelha'], [13, 4, 'tina-amarela'], [13, 1, 'tina-vermelha'], [12, 1, 'tina-azul'], [11, 1, 'tina-amarela'], [3, 3, 'tanque-lavar'], [9, 1, 'varal-dentro'], [10, 3, 'tanque-lavar'], [8, 1, 'balde-agua']] },
          { nome: 'sala de enxaguar', r: [1, 8, 13, 11], piso: LADRILHO_VERDE, moveis: [[4, 8, 'varal-dentro'], [2, 8, 'tanque-lavar'], [1, 8, 'tanque-lavar', 'leste'], [6, 10, 'tanque-lavar'], [1, 10, 'prensa-roupa'], [13, 11, 'cesto-roupa'], [6, 8, 'balde-agua'], [13, 8, 'sabao-cinza']] },
          { nome: 'sala das cores', r: [15, 1, 18, 4], piso: MOSAICO_AZUL, moveis: [[17, 1, 'prateleira-frascos'], [18, 4, 'potes-tinta'], [18, 3, 'frascos-cores'], [15, 1, 'pilao'], [16, 1, 'cesto-ervas'], [15, 2, 'tapete', 'sul']] },
          { nome: 'lavagem', r: [20, 1, 23, 4], piso: LADRILHO, moveis: [[20, 1, 'tanque-agua'], [23, 4, 'balde-agua'], [23, 3, 'pilha-toalhas'], [20, 2, 'tapete', 'sul']] },
        ],
        semPorta: [[0, 1], [3, 4]],
      },
      {
        nome: 'o terraço',
        w: 25,
        h: 13,
        parede: '#c8b8a0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'terraço de secar', r: [12, 1, 23, 7], piso: PEDRA, moveis: [[17, 1, 'varal-dentro'], [15, 1, 'varal-dentro'], [13, 1, 'varal-dentro'], [19, 1, 'panos-secando'], [12, 1, 'ramos-secando'], [17, 4, 'mesa-flores'], [17, 5, 'banco', 'norte'], [18, 5, 'banco', 'norte'], [23, 7, 'vasos-mudas'], [14, 3, 'mesa-flores'], [14, 4, 'banco', 'norte'], [15, 4, 'banco', 'norte'], [15, 4, 'tapete-grande']] },
          { nome: 'quarto do tintureiro', r: [1, 1, 10, 5], piso: TABUA, moveis: [[1, 1, 'cama'], [5, 3, 'tear'], [5, 1, 'comoda'], [10, 1, 'cesto-roupa'], [9, 1, 'bau-remendado'], [2, 1, 'roca'], [3, 1, 'estante']] },
          { nome: 'depósito de panos', r: [1, 7, 10, 11], piso: TABUA_ESCURA, moveis: [[7, 7, 'nichos-roupa'], [1, 7, 'tecidos-coloridos'], [5, 9, 'tabuas-empilhadas'], [2, 7, 'novelos'], [3, 7, 'rolos-fio'], [4, 7, 'couro-rolos'], [1, 11, 'agulhas-almofada'], [1, 9, 'panos-secando']] },
          { nome: 'varanda dos varais', r: [12, 9, 23, 11], piso: PEDRA_TINTA, moveis: [[19, 9, 'varal-lencois'], [21, 9, 'varal-lencois'], [15, 10, 'mesa-flores'], [14, 10, 'banco', 'leste'], [12, 9, 'cesto-roupa'], [23, 9, 'vasos-mudas'], [15, 10, 'esteira', 'sul']] },
        ],
        semPorta: [[2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 2 }],
    sentar: [{ andar: 1, x: 14, y: 10 }],
    mover: { 'dentro-tinturaria': { andar: 0, x: 13, y: 5 } },
    olhar: [
      { andar: 0, x: 19, y: 10, texto: 'Na entrada, os panos à venda: azul do mar, vermelho de romã, amarelo de açafrão. Por cima de todos, um aviso novo: SÓ CINZA, POR ORDEM DA LEI.' },
      { andar: 0, x: 7, y: 3, texto: 'As tinas fervem devagar. O vapor sobe colorido e mancha o teto: um arco-íris sujo de fumaça.' },
      { andar: 0, x: 7, y: 10, texto: 'A sala de enxaguar. A água que sai daqui desce para o esgoto em três cores. Lá embaixo, dizem, os ratos são azuis.' },
      { andar: 0, x: 17, y: 1, texto: 'A sala das cores: pó de raiz, de casca, de concha de caramujo. O roxo do caramujo é tão caro que só tem uma colherzinha.' },
      { andar: 1, x: 17, y: 6, texto: 'Do terraço, os panos coloridos balançam no vento e dá para ver as pessoas da Via Sacra olhando para cima. É a única coisa colorida que sobrou na rua.' },
      { andar: 1, x: 17, y: 10, texto: 'Os lençóis dos vizinhos também secam aqui. O tintureiro não cobra. Diz que pano branco é pano esperando cor.' },
      { andar: 1, x: 5, y: 3, texto: 'O quarto do tintureiro. As mãos dele são de três cores e não saem nunca. Ele diz que é para não esquecer como era Roma antes.' },
      { andar: 1, x: 22, y: 6, texto: 'No canto do terraço, um paninho azul amarrado na grade, quase escondido. Bordado nele: QUANDO TUDO FOR CINZA, PROCURE O AZUL.', escondida: true },
      {
        andar: 0, x: 18, y: 1, texto: '',
        abrir: { titulo: 'A prateleira das cores', tipo: 'estante', cor: '#3a4a7a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Pó de açafrão', icone: 'sol', texto: 'Um saquinho de açafrão. Um punhado tinge um rio de amarelo, quase.' }, { nome: 'Concha roxa', icone: 'gota', texto: 'Uma concha de caramujo do mar. Mil delas dão um pano roxo para um senador.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pó cinza', icone: 'nuvem', texto: 'Um saco enorme de pó cinza, mandado pela Lei. Ainda fechado. O tintureiro não tem pressa.' }] },
        ] },
      },
      {
        andar: 1, x: 5, y: 1, texto: '',
        abrir: { titulo: 'A cômoda do tintureiro', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Retalhos', icone: 'etiqueta', texto: 'Retalhos de cada cor que ele já fez na vida, amarrados num cordão. São mais de cem.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pano da filha', icone: 'capa', texto: 'Um paninho de criança pintado de todas as cores ao mesmo tempo. A filha dele que fez, quando era pequena.' }] },
        ] },
      },
      {
        andar: 1, x: 7, y: 7, texto: '',
        abrir: { titulo: 'Os nichos dos panos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Pano vermelho', icone: 'bandeira', texto: 'Um pano vermelho do tamanho de uma bandeira, guardado dobrado. Para um dia de festa que ainda não chegou.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Encomenda azul', icone: 'pagina', texto: 'UM PANO AZUL PARA A LÍVIA. PAGO. Ele ainda não entregou: azul agora é proibido.' }] },
        ] },
      },
    ],
  },
};
