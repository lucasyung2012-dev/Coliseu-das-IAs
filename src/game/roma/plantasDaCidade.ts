import type { Planta } from './plantas';
import { PLANTAS_FORUM } from './plantasForum';
import { PLANTAS_BAIXADA } from './plantasBaixada';
import { PLANTAS_SUL } from './plantasSul';

/**
 * AS PLANTAS DE CADA PRÉDIO (o teste, 07/12/2026): primeiro duas, para o Lucas ver o jeito antes de fazer
 * todas. Uma casa (a da Lívia) e um prédio de andares com recepção (a Hospedaria dos Lutadores).
 * Segunda versão (pedido do Lucas): cômodos bem maiores, parede própria de cada casa, mais móveis e os
 * que abrem de perto (gaveta, baú, estante, despensa). As falas e o que tem dentro são RASCUNHO.
 */

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c09a68', cor2: '#9a7648' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#8a6440', cor2: '#5e4226' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#e0c8a0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a9a', cor2: '#d8e4e8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };

export const PLANTAS: Record<string, Planta> = {
  ...PLANTAS_FORUM,
  ...PLANTAS_BAIXADA,
  ...PLANTAS_SUL,
  // A CASA DA LÍVIA: entra pelo átrio (o altarzinho da família, o banco e o busto do avô; 08/12/2026, o Lucas:
  // o tanque da chuva no meio era "uma fonte no meio do nada" e saiu); à esquerda a sala da família, à direita
  // a cozinha e a despensa; em cima o quarto dela, o dos pais e o estudo
  'casa-livia': {
    porta: 11,
    parede: '#ead8b4',
    paredeEstilo: 'afresco',
    andares: [
      {
        nome: 'casa',
        w: 22,
        h: 16,
        comodos: [
          { nome: 'átrio', r: [10, 8, 13, 14], piso: MOSAICO, moveis: [[13, 14, 'larario'], [10, 12, 'banco-espera'], [13, 11, 'busto-poeta'], [10, 8, 'vaso-grande'], [13, 8, 'vaso-grande'], [11, 10, 'passadeira', 'leste']] },
          {
            nome: 'sala da família',
            r: [1, 8, 8, 14],
            piso: MOSAICO_VERDE,
            moveis: [[5, 8, 'estante'], [7, 8, 'tear'], [4, 11, 'mesa-familia'], [1, 10, 'leito-mesa'], [4, 12, 'banco', 'norte'], [1, 8, 'braseiro'], [1, 12, 'cesto-brinquedos'], [1, 14, 'vaso-grande'], [8, 13, 'banco-espera'], [2, 14, 'comoda'], [4, 11, 'tapete']],
          },
          {
            nome: 'cozinha',
            r: [15, 8, 20, 11],
            piso: LADRILHO,
            moveis: [[19, 9, 'mesa-massa', 'leste'], [15, 10, 'forno-pao'], [19, 8, 'fogao'], [15, 8, 'tanque-agua'], [19, 9, 'tapete', 'leste']],
          },
          { nome: 'despensa', r: [15, 13, 20, 14], piso: TERRA, moveis: [[19, 13, 'despensa'], [15, 13, 'potes-ervas'], [16, 13, 'sacos-farinha'], [18, 13, 'barril']] },
          {
            nome: 'quarto da Lívia',
            r: [1, 1, 6, 6],
            piso: TABUA,
            moveis: [[1, 1, 'cama'], [3, 1, 'estante'], [2, 1, 'retrato-livia'], [3, 3, 'mesa'], [5, 1, 'comoda'], [3, 4, 'banco', 'norte'], [1, 6, 'bau-livia'], [1, 5, 'cesto-roupa'], [3, 3, 'tapete']],
          },
          { nome: 'quarto dos pais', r: [8, 1, 13, 6], piso: TABUA_ESCURA, moveis: [[8, 1, 'cama'], [9, 1, 'espelho-bronze'], [10, 3, 'mesa'], [10, 1, 'comoda'], [10, 4, 'banco', 'norte'], [13, 1, 'bau-remendado'], [12, 1, 'cesto-roupa'], [10, 3, 'tapete']] },
          {
            nome: 'estudo',
            r: [15, 1, 20, 6],
            piso: TABUA_CLARA,
            moveis: [[17, 1, 'estante'], [15, 1, 'estante'], [20, 1, 'lamparina-pendurada'], [17, 3, 'escrivaninha'], [15, 6, 'caixote-livros'], [20, 6, 'pilha-rolos'], [17, 3, 'tapete']],
          },
        ],
        // a despensa só pela cozinha; os quartos não se abrem um no outro
        semPorta: [[0, 3], [1, 5], [4, 5], [5, 6]],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 2 }],
    sentar: [{ andar: 0, x: 4, y: 12 }],
    olhar: [
      { andar: 0, x: 13, y: 14, texto: 'O altarzinho da família. Uma vela acesa, um pão pequeno e três bonequinhos de barro. Um quarto bonequinho está deitado, embrulhado num pano.' },
      { andar: 0, x: 13, y: 11, texto: 'O busto de pedra do avô da Lívia, de nariz comprido e cara séria. Alguém pôs uma coroinha de flores na cabeça dele.' },
      { andar: 0, x: 4, y: 11, texto: 'A mesa da família, com quatro pratos. Só três estão usados. O quarto prato fica sempre limpo, esperando alguém.' },
      { andar: 0, x: 19, y: 8, texto: 'Uma panela de lentilhas no fogo, ainda morna. Do lado, um bilhete: COMA ANTES DE ESFRIAR. E LEIA O CAPÍTULO DOIS.' },
      { andar: 0, x: 2, y: 1, texto: 'O retrato da Lívia pequena, com um livro maior que ela no colo. Alguém escreveu embaixo: A PROFESSORA.' },
      { andar: 0, x: 17, y: 3, texto: 'A escrivaninha cheia de tabuinhas de cera: lições para crianças, com letras grandes. Numa delas, uma pergunta só: POR QUÊ?' },
      { andar: 0, x: 2, y: 2, texto: 'Embaixo da cama, encostada na parede, uma tabuinha escondida com três estrelas riscadas e um nome apagado.', escondida: true },
      {
        andar: 0, x: 3, y: 1, texto: '',
        abrir: { titulo: 'A estante da Lívia', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rolo da história', icone: 'pagina', texto: 'A HISTÓRIA DE ROMA, VOLUME 3. Cheio de anotações na margem: ISSO NÃO FOI BEM ASSIM.' }, { nome: 'Ampulheta', icone: 'relogio', texto: 'Uma ampulheta de areia. A Lívia vira ela para as crianças saberem quanto tempo falta para o recreio.' }] },
          { nome: 'no meio', itens: [{ nome: 'Livro grosso', icone: 'livro', texto: 'Um livro sobre as estrelas. A página das TRÊS ESTRELAS está marcada com uma pena.' }, { nome: 'Caderno de lições', icone: 'quadro', texto: 'As tabuinhas das primeiras aulas dela. Na primeira, escrito pequeno: DO DIA EM QUE EU DECIDI ENSINAR.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 0, x: 5, y: 1, texto: '',
        abrir: { titulo: 'A cômoda da Lívia', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Fita azul', icone: 'etiqueta', texto: 'Uma fita azul de cabelo, bem gasta. Ela não usa mais, mas também não joga fora.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com um dente quebrado.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'As túnicas dobradas certinho. A de dia de festa está embaixo de todas.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Cartas', icone: 'pagina', texto: 'Um maço de cartas amarradas com barbante. Todas do mesmo remetente. Nenhuma foi aberta.' }] },
        ] },
      },
      {
        andar: 0, x: 1, y: 6, texto: '',
        abrir: { titulo: 'O baú da Lívia', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Cobertor', icone: 'capa', texto: 'Um cobertor de lã para as noites frias, dobrado em quatro.' }, { nome: 'Boneca', icone: 'boneco', texto: 'Uma boneca de pano sem um olho. O nome dela está bordado no pé: MINERVA.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Caixinha', icone: 'presente', texto: 'Uma caixinha trancada. A chave não está aqui.' }, { nome: 'Moeda velha', icone: 'moeda', texto: 'Uma moeda de um imperador que ninguém lembra mais.' }] },
        ] },
      },
      {
        andar: 0, x: 5, y: 8, texto: '',
        abrir: { titulo: 'A estante da sala', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro de receitas', icone: 'livro', texto: 'O livro de receitas da avó. A página do bolo de mel tem mais manchas que letras.' }, { nome: 'Fábulas', icone: 'pagina', texto: 'Um rolo de fábulas para ler em voz alta depois do jantar. A da tartaruga tem um desenho de lebre cansada na margem.' }] },
          { nome: 'no meio', itens: [{ nome: 'Histórias de família', icone: 'livro', texto: 'Um livro onde cada um da casa escreve uma coisa por ano. A letra do avô para no meio de uma frase.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Tabuinhas', icone: 'quadro', texto: 'As tabuinhas de quando a Lívia aprendeu a escrever. A primeira palavra é ROMA, com o R ao contrário.' }] },
        ] },
      },
      {
        andar: 0, x: 2, y: 14, texto: '',
        abrir: { titulo: 'A cômoda da sala', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lamparina', icone: 'lanterna', texto: 'A lamparina boa, de bronze, que só acende quando tem visita.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Jogo de pedras', icone: 'pedra', texto: 'Um tabuleiro e as pedrinhas do jogo do moinho. A família joga depois do jantar.' }, { nome: 'Sino', icone: 'sino', texto: 'Um sininho para chamar todo mundo para a mesa.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Toalha de festa', icone: 'capa', texto: 'A toalha de mesa bordada. Só sai daqui em dia de festa.' }] },
        ] },
      },
      {
        andar: 0, x: 10, y: 1, texto: '',
        abrir: { titulo: 'A cômoda dos pais', tipo: 'gaveteiro', cor: '#6a4024', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Anel', icone: 'coroa', texto: 'O anel de casamento da mãe, guardado num paninho. Ela só tira para sovar o pão.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Contas', icone: 'moeda', texto: 'As contas da casa, anotadas com cuidado. Na última linha: LIVROS DA LÍVIA, e um número grande.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'Um desenho de criança: quatro pessoas de mão dada na frente de uma casa.' }] },
        ] },
      },
      {
        andar: 0, x: 19, y: 13, texto: '',
        abrir: { titulo: 'A despensa', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo de cabra embrulhado em folha de figo. Fica no alto, longe dos ratos.' }, { nome: 'Mel', icone: 'gota', texto: 'Um pote de mel com uma colher dentro. Alguém anda roubando de colherada.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas em salmoura. O cheiro sobe quando abre.' }, { nome: 'Tomates', icone: 'tomate', texto: 'Tomates maduros do Bairro das Máquinas. A mãe diz que não confia, mas compra toda semana.' }] },
          { nome: 'no chão', itens: [{ nome: 'Pote fresco', icone: 'gota', texto: 'Um pote de barro dentro de um balde de água fria: é assim que se guarda o leite sem estragar.' }] },
        ] },
      },
    ],
  },

  // A HOSPEDARIA DOS LUTADORES: embaixo a recepção, o salão de comer, a cozinha e o lavatório; a escada
  // sobe para o corredor dos quartos (cada hóspede deixou o seu jeito no quarto) e, lá em cima, o terraço
  hospedaria: {
    porta: 12,
    escadas: [{ x: 12, y: 2, de: 0, ate: 1 }, { x: 14, y: 2, de: 1, ate: 2 }],
    andares: [
      {
        nome: 'térreo',
        w: 24,
        h: 18,
        parede: '#8a6440',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'recepção', r: [9, 11, 15, 16], piso: MOSAICO, moveis: [[9, 11, 'balcao'], [15, 11, 'chaves-quartos'], [11, 13, 'mesa'], [13, 11, 'banco-espera'], [9, 16, 'malas-viajantes'], [15, 16, 'livro-hospedes'], [9, 15, 'vaso-grande'], [11, 13, 'tapete']] },
          { nome: 'pé da escada', r: [9, 1, 15, 9], piso: PEDRA, moveis: [[10, 1, 'banco-espera'], [15, 1, 'escudo-guarda'], [9, 9, 'bau-viajante'], [15, 9, 'vaso-grande'], [12, 4, 'passadeira', 'leste']] },
          {
            nome: 'salão de comer',
            r: [1, 1, 7, 16],
            piso: TABUA_ESCURA,
            moveis: [[3, 1, 'lareira-taverna'], [4, 7, 'mesa-comprida', 'leste'], [3, 12, 'mesa-comprida', 'leste'], [5, 1, 'barris-taverna'], [3, 7, 'banco-comprido', 'leste'], [2, 12, 'banco-comprido', 'leste'], [5, 7, 'banco-comprido', 'oeste'], [4, 12, 'banco-comprido', 'oeste'], [7, 1, 'anforas-vinho'], [3, 3, 'mesa-comprida', 'leste'], [3, 6, 'banco', 'norte'], [2, 4, 'banco', 'leste'], [5, 10, 'mesa-comprida', 'leste'], [5, 13, 'banco', 'norte'], [5, 9, 'banco'], [3, 6, 'tapete-grande', 'leste']],
          },
          { nome: 'cozinha', r: [17, 1, 22, 9], piso: LADRILHO, moveis: [[19, 1, 'despensa'], [19, 5, 'mesa-massa'], [17, 1, 'fogao'], [19, 6, 'banco', 'norte'], [20, 6, 'banco', 'norte'], [22, 1, 'caldeirao'], [17, 9, 'pilha-lenha'], [22, 9, 'anforas-vinho'], [22, 8, 'sacos-farinha'], [19, 5, 'tapete']] },
          { nome: 'lavatório', r: [17, 11, 22, 16], piso: LADRILHO_AZUL, moveis: [[17, 11, 'espelho-bronze'], [18, 11, 'tanque-lavar'], [19, 13, 'tanque-lavar'], [20, 11, 'bacia-barbeiro'], [21, 11, 'pilha-toalhas'], [22, 11, 'varal-dentro', 'oeste']] },
        ],
        semPorta: [[3, 4]],
      },
      {
        nome: 'os quartos',
        w: 24,
        h: 18,
        parede: '#b06a48',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'corredor', r: [9, 1, 15, 16], piso: TABUA, moveis: [[10, 1, 'banco-espera'], [15, 1, 'banco'], [9, 16, 'vaso-grande'], [12, 7, 'passadeira', 'leste']] },
          { nome: 'quarto do gaulês', r: [1, 1, 7, 4], piso: TABUA_ESCURA, moveis: [[1, 1, 'cama-hospedaria'], [2, 1, 'escudos-parede'], [1, 4, 'bau-viajante'], [3, 1, 'bacia-barbeiro'], [4, 1, 'comoda'], [1, 3, 'tapete', 'sul']] },
          { nome: 'quarto da trácia', r: [1, 6, 7, 10], piso: TERRA, moveis: [[1, 6, 'cama-hospedaria'], [2, 6, 'suporte-lancas'], [3, 6, 'alvo-palha'], [3, 8, 'mesa'], [4, 6, 'comoda'], [3, 9, 'banco', 'norte'], [3, 8, 'esteira']] },
          { nome: 'quarto do velho', r: [1, 12, 7, 16], piso: TABUA, moveis: [[1, 12, 'cama-hospedaria'], [3, 12, 'estante'], [3, 14, 'escrivaninha'], [3, 15, 'banco', 'norte'], [2, 12, 'pilha-rolos'], [3, 14, 'tapete']] },
          { nome: 'quarto do poeta', r: [17, 1, 22, 6], piso: TABUA_CLARA, moveis: [[22, 1, 'cama-hospedaria'], [19, 3, 'mesa-copista'], [19, 4, 'banco', 'norte'], [21, 1, 'penas-escrever'], [20, 1, 'rolos-pergaminho'], [18, 1, 'comoda'], [19, 3, 'tapete-azul']] },
          { nome: 'quarto vazio', r: [17, 8, 22, 16], piso: PEDRA, moveis: [[17, 8, 'cama-hospedaria'], [19, 12, 'mesa'], [19, 13, 'banco', 'norte'], [22, 8, 'bau-remendado'], [19, 8, 'comoda'], [22, 11, 'estante'], [18, 8, 'espelho-bronze'], [21, 8, 'cesto-roupa'], [19, 12, 'tapete']] },
        ],
        semPorta: [[1, 2], [2, 3], [4, 5]],
      },
      {
        nome: 'o terraço',
        w: 24,
        h: 18,
        parede: '#c8c0b0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'terraço', r: [3, 1, 20, 16], piso: PEDRA, moveis: [[10, 1, 'vasos-mudas'], [11, 1, 'vaso-oliveira'], [13, 1, 'varal-dentro'], [15, 1, 'varal-dentro'], [11, 8, 'mesa-flores'], [11, 9, 'banco', 'norte'], [17, 1, 'pilha-toalhas'], [3, 1, 'vasos-mudas'], [4, 1, 'vasos-mudas'], [5, 10, 'mesa-flores'], [5, 11, 'banco', 'norte'], [6, 11, 'banco', 'norte'], [17, 10, 'mesa-flores'], [17, 11, 'banco', 'norte'], [18, 11, 'banco', 'norte'], [5, 1, 'regador-mudas'], [9, 14, 'mesa-flores'], [9, 15, 'banco', 'norte'], [10, 15, 'banco', 'norte'], [6, 1, 'vaso-oliveira'], [7, 4, 'mesa-flores'], [7, 5, 'banco', 'norte'], [8, 5, 'banco', 'norte'], [18, 1, 'banco-marmore'], [16, 3, 'mesa-flores'], [16, 4, 'banco', 'norte'], [17, 4, 'banco', 'norte'], [7, 1, 'vaso-grande'], [13, 12, 'mesa-flores'], [13, 13, 'banco', 'norte'], [14, 13, 'banco', 'norte'], [8, 1, 'vasos-mudas'], [15, 7, 'mesa-flores'], [15, 8, 'banco', 'norte'], [16, 8, 'banco', 'norte'], [20, 1, 'regador-mudas'], [11, 8, 'esteira']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 17, y: 9 }],
    sentar: [{ andar: 0, x: 3, y: 8 }, { andar: 2, x: 11, y: 9 }],
    olhar: [
      { andar: 0, x: 15, y: 16, texto: 'O livro dos hóspedes. Lutadores de tudo quanto é canto. Uma página tem só uma marca de mão, grande.' },
      { andar: 0, x: 3, y: 7, texto: 'O salão de comer. Na mesa comprida, cada lugar tem um nome riscado na madeira. Alguns foram riscados por cima, de novo, com uma cruz.' },
      { andar: 0, x: 22, y: 1, texto: 'O caldeirão da sopa da hospedaria: tem de tudo e ninguém pergunta o quê. Lutador come duas vezes.' },
      { andar: 1, x: 2, y: 1, texto: 'O quarto do gaulês. Os escudos na parede têm marcas de muitas lutas. Num deles, pintado por dentro, o desenho de uma casa com chaminé.' },
      { andar: 1, x: 2, y: 6, texto: 'O quarto da trácia. As lanças estão em ordem, da menor para a maior.' },
      { andar: 1, x: 2, y: 12, texto: 'O quarto do velho lutador, cheio de rolos. Ele escreve o nome de cada um que conheceu na arena, para ninguém ser esquecido.' },
      { andar: 1, x: 19, y: 3, texto: 'O quarto do poeta. Ele não luta: escreve as lutas dos outros. Na mesa, um verso riscado dez vezes.' },
      { andar: 1, x: 18, y: 9, texto: 'O quarto vazio. A cama está feita há muito tempo. O dono da hospedaria diz que é de alguém que vai voltar. Dá para deitar e descansar.' },
      { andar: 2, x: 12, y: 8, texto: 'Do terraço da hospedaria se vê o Coliseu inteiro, pertinho. De noite, dizem, dá para ouvir a areia da arena chiando no vento.' },
      { andar: 2, x: 17, y: 1, texto: 'Atrás das toalhas, alguém riscou na parede uma contagem: dias, muitos dias. A última marca é uma estrela.', escondida: true },
      {
        andar: 0, x: 14, y: 16, texto: '',
        abrir: { titulo: 'O quadro das chaves', tipo: 'estante', cor: '#6a4a2a', partes: [
          { nome: 'gancho 1', itens: [{ nome: 'Chave grande', icone: 'chave', texto: 'A chave do quarto do gaulês. Tem um nó de corda vermelha.' }] },
          { nome: 'gancho 2', itens: [{ nome: 'Chave fina', icone: 'chave', texto: 'A chave da trácia. Ela pediu para trocar a fechadura duas vezes.' }] },
          { nome: 'gancho 3', itens: [] },
          { nome: 'gancho 4', itens: [{ nome: 'Chave velha', icone: 'chave', texto: 'A chave do quarto vazio, com poeira. Ninguém pega, ninguém tira daqui.' }] },
        ] },
      },
      {
        andar: 0, x: 19, y: 1, texto: '',
        abrir: { titulo: 'A despensa da hospedaria', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Salsichas', icone: 'corda', texto: 'Uma corda de salsichas penduradas. Contadas: o cozinheiro sabe se sumir uma.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Pão duro', icone: 'saco', texto: 'Pão de três dias. Vai para a sopa amanhã.' }, { nome: 'Ovos', icone: 'gota', texto: 'Uma cesta de ovos. Lutador come seis de uma vez.' }] },
          { nome: 'no chão', itens: [{ nome: 'Saco de lentilha', icone: 'saco', texto: 'Um saco de lentilhas maior que uma criança.' }] },
        ] },
      },
      {
        andar: 1, x: 1, y: 4, texto: '',
        abrir: { titulo: 'O baú do gaulês', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Capa de pele', icone: 'capa', texto: 'Uma capa de pele de urso, grande demais para o calor de Roma.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Carta da mãe', icone: 'pagina', texto: 'Uma carta numa língua que ninguém aqui lê. Está dobrada e desdobrada tantas vezes que parece pano.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 6, texto: '',
        abrir: { titulo: 'A cômoda da trácia', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Pedra de afiar', icone: 'pedra', texto: 'A pedra de afiar dela, gasta no meio de tanto uso.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Fitas', icone: 'etiqueta', texto: 'Fitas coloridas para amarrar o cabelo antes da luta. Uma de cada vitória.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta', icone: 'pagina', texto: 'Uma carta que ela nunca mandou. Começa com DESCULPA e para no meio.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 12, texto: '',
        abrir: { titulo: 'A estante do velho lutador', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Rolo dos nomes', icone: 'pagina', texto: 'O rolo dos nomes. Começa há quarenta anos. O último nome ainda está com a tinta molhada.' }] },
          { nome: 'no meio', itens: [{ nome: 'Livro das lutas', icone: 'livro', texto: 'Cada luta dele numa página, com o nome de quem lutou com ele. Do lado de cada nome, escrito depois: VIVO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Poema da vitória', icone: 'pagina', texto: 'Um poema que um menino escreveu para ele depois da última vitória. Tem uma folha de louro seca guardada dentro.' }] },
        ] },
      },
      {
        andar: 1, x: 22, y: 8, texto: '',
        abrir: { titulo: 'O baú do quarto vazio', tipo: 'bau', cor: '#5a4030', partes: [
          { nome: 'em cima', itens: [{ nome: 'Túnica dobrada', icone: 'capa', texto: 'Uma túnica de criança, pequena. Bem dobrada, como se alguém fosse usar amanhã.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Estrela de bronze', icone: 'estrela', texto: 'Uma estrela de bronze com um furo para pendurar. É igual às estrelas riscadas pela cidade.' }] },
        ] },
      },
    ],
  },
};
