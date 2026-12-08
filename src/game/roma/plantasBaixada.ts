import type { Planta } from './plantas';

/**
 * As casas da Baixada por dentro (07/12/2026), do mesmo jeito das do Fórum: cada casa com a sua planta, a
 * recepção (ou a loja, ou a entrada) embaixo, a escada para os outros andares e cada andar com a sua parede.
 * As falas e o que tem guardado são RASCUNHO para o Lucas.
 */

// os chãos
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_RUIVA = { tipo: 'tabuas' as const, cor: '#8a5a34', cor2: '#c88a4a' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_CINZA = { tipo: 'tabuas' as const, cor: '#8a8070', cor2: '#5a5448' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_ARGILA = { tipo: 'terra' as const, cor: '#9a6a44', cor2: '#b87a4a' };
const TERRA_CARVAO = { tipo: 'terra' as const, cor: '#3a302a', cor2: '#e8762a' };
const TERRA_POMBO = { tipo: 'terra' as const, cor: '#7a6448', cor2: '#e8e4dc' };
const TERRA_VERDE = { tipo: 'terra' as const, cor: '#6a5a3a', cor2: '#4a7a34' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_RACHADA = { tipo: 'pedra' as const, cor: '#8a7462', cor2: '#5a4434' };
const PEDRA_AZUL = { tipo: 'pedra' as const, cor: '#9aa4a8', cor2: '#6a7a80' };
const PEDRA_CHUMBO = { tipo: 'pedra' as const, cor: '#6e6c6a', cor2: '#585654' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_PAO = { tipo: 'ladrilho' as const, cor: '#c89a6a', cor2: '#f0e8d8' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#5a8a6a', cor2: '#d0dcc8' };
const LADRILHO_FLOR = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#c8604a' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#c8d8e0', cor2: '#3a7a9a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MOSAICO_FUNDO = { tipo: 'mosaico' as const, cor: '#2e6a86', cor2: '#e8f0ec' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e6d6b8', cor2: '#5a3a2a' };
const XADREZ_VERMELHO = { tipo: 'xadrez' as const, cor: '#c8b08a', cor2: '#9a5040' };
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a08a50' };
const PALHA_FENO = { tipo: 'palha' as const, cor: '#d8b848', cor2: '#7a5a3a' };
const PALHA_POMBO = { tipo: 'palha' as const, cor: '#b8a060', cor2: '#e8e4dc' };

export const PLANTAS_BAIXADA: Record<string, Planta> = {
  // A ÍNSULA DOS POMBOS: embaixo a entrada com as caixinhas de recado, a casa da zeladora, a sala da sopa e o
  // pátio dos pombos-correio; em cima os apartamentos; lá no alto, o sótão dos pombos
  'insula-pombos': {
    porta: 10,
    parede: '#d4b892',
    escadas: [{ x: 17, y: 1, de: 0, ate: 1 }, { x: 2, y: 1, de: 1, ate: 2 }],
    elevador: { x: 15, y: 9 },
    andares: [
      {
        nome: 'o térreo',
        w: 20,
        h: 15,
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'entrada', r: [7, 9, 13, 13], piso: TERRA_POMBO, moveis: [[7, 9, 'nichos-cartas'], [13, 9, 'vaso-grande'], [7, 13, 'banco'], [13, 13, 'cesto-penas'], [10, 11, 'tapete']] },
          { nome: 'casa da zeladora', r: [1, 9, 5, 13], piso: TABUA_VELHA, moveis: [[1, 9, 'cama-palha'], [3, 9, 'comoda'], [5, 9, 'fogareiro'], [1, 13, 'bau-remendado'], [5, 13, 'cesto-roupa'], [1, 11, 'mesa']] },
          { nome: 'sala da sopa', r: [15, 9, 18, 13], piso: LADRILHO, moveis: [[16, 9, 'mesa-comprida'], [17, 9, 'mesa-comprida'], [18, 12, 'fogao'], [18, 13, 'caldeirao-sopa'], [16, 10, 'banco-comprido'], [17, 10, 'banco-comprido']] },
          {
            nome: 'pátio dos pombos',
            r: [1, 1, 18, 7],
            piso: TERRA,
            moveis: [[1, 1, 'gaiola-pombos'], [2, 1, 'gaiola-pombos'], [5, 1, 'poleiro'], [9, 4, 'bebedouro-aves'], [1, 7, 'saco-milho'], [12, 1, 'varal-dentro'], [13, 1, 'varal-dentro'], [7, 7, 'vaso-grande'], [18, 7, 'sementes-aves'], [13, 6, 'esteira'], [4, 5, 'feno'], [8, 1, 'balde-agua'], [1, 4, 'ninhos-pombo'], [18, 4, 'ninho-palha'], [10, 1, 'cesto-penas'], [15, 1, 'saco-milho'], [3, 7, 'balde-agua']],
          },
        ],
        semPorta: [[1, 3]],
      },
      {
        nome: 'os apartamentos',
        w: 20,
        h: 15,
        parede: '#b87a58',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA, moveis: [[5, 1, 'banco'], [9, 1, 'lamparina-pendurada'], [13, 1, 'vaso-grande'], [11, 2, 'tapete-azul'], [7, 3, 'vaso-oliveira'], [14, 3, 'tocheiro']] },
          { nome: 'casa da família Pompônia', r: [1, 5, 5, 13], piso: TABUA_CLARA, moveis: [[1, 5, 'beliche'], [5, 5, 'comoda'], [1, 13, 'mesa-familia'], [5, 13, 'fogareiro'], [1, 9, 'cesto-brinquedos'], [5, 9, 'bau-remendado'], [3, 8, 'mesa']] },
          { nome: 'quarto do carteiro', r: [7, 5, 12, 13], piso: PALHA_POMBO, moveis: [[7, 5, 'mesa-bilhetes'], [11, 5, 'mapa-rotas-pombo'], [12, 5, 'estante'], [7, 13, 'cama-palha'], [12, 13, 'gaiola-pombos'], [12, 9, 'cesto-penas'], [9, 9, 'mesa'], [7, 8, 'cesto-roupa']] },
          { nome: 'quarto da costureira', r: [14, 5, 18, 13], piso: TABUA_RUIVA, moveis: [[14, 5, 'mesa-costura'], [18, 5, 'novelos'], [18, 13, 'cama'], [14, 13, 'cesto-roupa'], [18, 9, 'espelho-bronze'], [16, 9, 'tapete-azul'], [14, 8, 'roca']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
      {
        nome: 'o sótão dos pombos',
        w: 20,
        h: 15,
        parede: '#8a6a4a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sótão dos pombos', r: [1, 1, 18, 7], piso: PALHA, moveis: [[4, 1, 'ninhos-pombo'], [5, 1, 'ninhos-pombo'], [6, 1, 'ninhos-pombo'], [10, 1, 'gaiola-grande'], [18, 1, 'poleiro'], [18, 7, 'saco-milho'], [1, 7, 'ninho-palha'], [9, 4, 'feno'], [14, 4, 'esteira'], [5, 5, 'poleiro'], [11, 7, 'cesto-penas'], [13, 1, 'balde-agua'], [1, 4, 'sementes-aves'], [18, 4, 'bebedouro-aves'], [8, 7, 'gaiola-pombos'], [15, 1, 'poleiro'], [6, 7, 'ninho-palha']] },
          { nome: 'quartinho do menino', r: [1, 9, 8, 13], piso: TABUA_ESCURA, moveis: [[1, 9, 'rede-cama'], [8, 9, 'caixa-lembrancas'], [1, 13, 'pilha-almofadas'], [8, 13, 'gaiola-pombos'], [4, 11, 'tapete-azul'], [5, 13, 'comoda']] },
          { nome: 'varanda', r: [10, 9, 18, 13], piso: PEDRA, moveis: [[10, 13, 'vasos-mudas'], [18, 13, 'vasos-mudas'], [18, 9, 'varal-dentro'], [14, 12, 'banco'], [11, 9, 'lampada-bronze'], [16, 9, 'vaso-grande'], [18, 11, 'lamparina-pendurada']] },
        ],
      },
    ],
    camas: [{ andar: 2, x: 1, y: 9 }],
    sentar: [{ andar: 0, x: 16, y: 10 }, { andar: 2, x: 14, y: 12 }],
    mover: { 'dentro-insula-pombos': { andar: 0, x: 7, y: 10 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'As gaiolas dos pombos-correio. Cada pombo tem uma plaquinha com o nome e o caminho que sabe fazer: FÓRUM, CAIS, LUDUS. Um deles só sabe voltar para cá.' },
      { andar: 0, x: 17, y: 12, texto: 'O caldeirão da sopa do prédio. Cada morador põe uma coisa. Hoje alguém pôs só uma cebola e um bilhete: AMANHÃ EU PONHO MAIS.' },
      { andar: 0, x: 9, y: 5, texto: 'O bebedouro dos pombos. A água é trocada todo dia pela zeladora, antes de ela tomar a própria água.' },
      { andar: 1, x: 11, y: 6, texto: 'O mapa das rotas do carteiro. Linhas de carvão ligam a Baixada a toda Roma. Uma linha vai até o Coliseu e para no meio, sem ponta.' },
      { andar: 1, x: 3, y: 10, texto: 'A casa da família Pompônia: cinco pessoas num quarto só. Na parede, a altura de cada criança riscada com a data. Os riscos sobem rápido.' },
      { andar: 2, x: 8, y: 2, texto: 'O sótão é dos pombos. Eles olham para você todos ao mesmo tempo, como se você tivesse entrado na casa errada. E entrou.' },
      { andar: 2, x: 14, y: 10, texto: 'Da varanda se vê os telhados da Baixada inteira. Os varais ligam uma casa na outra, como se o bairro inteiro estivesse de mão dada.' },
      { andar: 2, x: 7, y: 12, texto: 'Embaixo da pilha de almofadas, um pombo de madeira com a asa colada. Na barriga dele, riscado: PARA QUANDO OS DE VERDADE NÃO VOLTAREM.', escondida: true },
      {
        andar: 0, x: 3, y: 10, texto: '',
        abrir: { titulo: 'A cômoda da zeladora', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Molho de chaves', icone: 'chave', texto: 'As chaves de todos os quartos do prédio. A do sótão é a mais gasta: ela sobe lá para conversar com os pombos.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Caderno do aluguel', icone: 'livro', texto: 'Quem pagou, quem não pagou. Do lado de alguns nomes ela escreveu: ESTE MÊS NÃO PRECISA.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pena branca', icone: 'ave', texto: 'Uma pena branca, guardada num paninho. Do primeiro pombo que ela criou.' }] },
        ] },
      },
      {
        andar: 1, x: 12, y: 6, texto: '',
        abrir: { titulo: 'A estante do carteiro', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Bilhetes sem dono', icone: 'pagina', texto: 'Bilhetes que voltaram porque ninguém estava lá para receber. Ele guarda todos, por via das dúvidas.' }] },
          { nome: 'no meio', itens: [{ nome: 'Anel de pombo', icone: 'etiqueta', texto: 'Anelzinhos de cobre para a perna dos pombos. Cada um tem um número. O número 1 está faltando.' }, { nome: 'Milho', icone: 'saco', texto: 'Um saquinho de milho para o pombo que chega cansado.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 1, x: 14, y: 6, texto: '',
        abrir: { titulo: 'A mesa da costureira', tipo: 'gaveteiro', cor: '#8a5a3a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Agulhas', icone: 'mao', texto: 'Agulhas de osso, de bronze e uma de prata, que ela só usa em vestido de casamento.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Túnica pequena', icone: 'capa', texto: 'Uma túnica de criança pela metade. A medida foi tirada há três anos. A criança já deve estar maior.' }] },
        ] },
      },
    ],
  },

  // A LAVANDERIA DA RUFINA: embaixo o balcão das roupas, a sala dos tanques, a prensa e o quintal dos varais;
  // em cima a casa da Rufina, com a cozinha e a sala de passar
  lavanderia: {
    porta: 11,
    parede: '#e0d4bc',
    escadas: [{ x: 19, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a lavanderia',
        w: 22,
        h: 14,
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'balcão das roupas', r: [8, 9, 14, 12], piso: PEDRA_AZUL, moveis: [[8, 9, 'balcao'], [14, 9, 'cesto-roupa'], [8, 11, 'banco-espera'], [14, 12, 'nichos-roupa']] },
          {
            nome: 'sala dos tanques',
            r: [1, 1, 14, 7],
            piso: LADRILHO_AZUL,
            moveis: [[1, 1, 'tanque-lavar'], [2, 1, 'tanque-lavar'], [3, 1, 'tanque-lavar'], [6, 1, 'tanque-lavar'], [7, 1, 'tanque-lavar'], [10, 1, 'sabao-cinza'], [14, 1, 'balde-agua'], [1, 7, 'tina-cal'], [14, 7, 'cesto-roupa'], [7, 4, 'tina-azul'], [12, 4, 'banco-banho'], [5, 7, 'toalhas-termas'], [9, 7, 'jarros-oleo'], [1, 4, 'unguentos-termas']],
          },
          { nome: 'sala da prensa', r: [1, 9, 6, 12], piso: PEDRA, moveis: [[1, 9, 'prensa-roupa'], [6, 9, 'pilha-toalhas'], [1, 12, 'mesa-costura'], [4, 12, 'panos-remendo']] },
          { nome: 'quintal dos varais', r: [16, 1, 20, 12], piso: TERRA, moveis: [[16, 1, 'varal-lencois'], [18, 1, 'varal-lencois'], [20, 1, 'varal-dentro'], [20, 6, 'varal-dentro'], [20, 12, 'ganchos-toalha'], [16, 12, 'tanque-agua'], [18, 8, 'banco'], [16, 6, 'regador-mudas']] },
        ],
      },
      {
        nome: 'a casa da Rufina',
        w: 22,
        h: 14,
        parede: '#e8d8c0',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala', r: [12, 1, 20, 6], piso: MOSAICO, moveis: [[12, 1, 'estante'], [15, 1, 'larario'], [20, 6, 'braseiro'], [15, 4, 'mesa'], [16, 4, 'banco'], [12, 6, 'cesto-roupa'], [17, 1, 'pilha-almofadas']] },
          { nome: 'quarto', r: [1, 1, 10, 6], piso: TABUA_CLARA, moveis: [[1, 1, 'cama'], [3, 1, 'comoda'], [6, 1, 'espelho-bronze'], [10, 1, 'bau-remendado'], [1, 6, 'cesto-roupa'], [10, 6, 'nichos-roupa'], [5, 3, 'banco'], [7, 6, 'pilha-almofadas'], [8, 1, 'castical']] },
          { nome: 'cozinha', r: [1, 8, 10, 12], piso: LADRILHO, moveis: [[1, 8, 'fogao'], [3, 8, 'panelas-penduradas'], [8, 8, 'despensa'], [10, 8, 'tanque-agua'], [5, 11, 'mesa-familia'], [1, 12, 'cesto-legumes'], [10, 12, 'barril'], [7, 12, 'sacos-farinha']] },
          { nome: 'sala de passar', r: [12, 8, 20, 12], piso: TABUA, moveis: [[12, 8, 'mesa-costura'], [20, 8, 'pilha-toalhas'], [20, 12, 'varal-dentro'], [12, 12, 'cesto-roupa'], [18, 12, 'novelos'], [15, 10, 'banco'], [14, 8, 'braseiro']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 8, y: 11 }],
    mover: { 'dentro-lavanderia': { andar: 0, x: 2, y: 10 } },
    olhar: [
      { andar: 0, x: 4, y: 2, texto: 'Os tanques de lavar, cheios de espuma cinza. A Rufina faz o sabão com cinza e gordura. Cheira mal no começo e bem no fim, igual a muita coisa.' },
      { andar: 0, x: 11, y: 10, texto: 'O balcão das roupas. Cada trouxa tem um nó diferente, e a Rufina sabe de quem é cada nó sem olhar o nome.' },
      { andar: 0, x: 18, y: 6, texto: 'O quintal dos varais. Os lençóis secando parecem velas de navio. Quando venta, a lavanderia inteira parece que vai sair navegando pela Baixada.' },
      { andar: 1, x: 15, y: 2, texto: 'O altarzinho da Rufina. Em vez de flor, um sabonete novo, todo mês. Ela diz que os deuses também gostam de coisa limpa.' },
      { andar: 1, x: 16, y: 9, texto: 'A mesa de passar. Uma pedra quente embrulhada num pano. A toga do Cobrador está aqui, branca, sem uma mancha. A Rufina passa ela de luva.' },
      { andar: 1, x: 6, y: 10, texto: 'A mesa da cozinha tem só um prato, mas três cadeiras. As outras duas são para a roupa que espera ser dobrada.' },
      { andar: 0, x: 19, y: 11, texto: 'Pendurada num gancho, escondida atrás das toalhas, uma túnica de soldado com um furo nas costas, bem remendado. Ninguém veio buscar.', escondida: true },
      {
        andar: 0, x: 13, y: 12, texto: '',
        abrir: { titulo: 'As roupas esperando dono', tipo: 'estante', cor: '#9a8a70', partes: [
          { nome: 'em cima', itens: [{ nome: 'Toga branca', icone: 'capa', texto: 'Uma toga de senador, dobrada. Tinha vinho no peito. Agora não tem mais. O senador nunca vai saber.' }] },
          { nome: 'no meio', itens: [{ nome: 'Túnica de lutador', icone: 'capa', texto: 'Uma túnica rasgada no ombro, com cheiro de areia da arena. A Rufina costurou e não cobrou.' }, { nome: 'Etiqueta', icone: 'etiqueta', texto: 'Um pedaço de pano com um nome: TITO. São as meias dele. De vinte cores.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Lençol', icone: 'capa', texto: 'Um lençol de criança, com um gladiador bordado. Dono: alguém da Ínsula dos Varais.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 2, texto: '',
        abrir: { titulo: 'A cômoda da Rufina', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Moedas achadas', icone: 'moeda', texto: 'As moedas que ela acha nos bolsos, cada uma num papelzinho com o nome do dono. Todo sábado ela devolve.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Lista das manchas', icone: 'pagina', texto: 'Uma lista: VINHO, SANGUE, TINTA, LÁGRIMA. Do lado de LÁGRIMA ela escreveu: NÃO SAI COM SABÃO.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Fita de cabelo', icone: 'etiqueta', texto: 'Uma fita vermelha de menina. A Rufina já foi menina. Ninguém acredita.' }] },
        ] },
      },
      {
        andar: 1, x: 8, y: 9, texto: '',
        abrir: { titulo: 'A despensa da Rufina', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Um pão do Forno Velho, trocado por uma túnica lavada. Na Baixada é assim.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas que a Ópia deu. Na tampa: PARA A DOR NAS MÃOS. São só azeitonas.' }, { nome: 'Mel', icone: 'gota', texto: 'Um potinho de mel, quase vazio.' }] },
        ] },
      },
    ],
  },

  // A ÍNSULA RACHADA: um prédio de três andares que vai cair, cheio de escoras. Embaixo a entrada e dois
  // quartos; no meio a casa da Sabina e uma casa vazia; em cima o sótão torto e o quarto da Nona
  'insula-rachada': {
    porta: 9,
    parede: '#c4a888',
    escadas: [{ x: 13, y: 1, de: 0, ate: 1 }, { x: 3, y: 1, de: 1, ate: 2 }],
    // FORA DE SERVIÇO (decisão do Lucas, 08/12): a placa pendurada na porta; sobe-se pela escada
    elevador: { x: 10, y: 10, foraDeServico: 'FORA DE SERVIÇO. Embaixo, escrito menor: pausa para o almoço.' },
    andares: [
      {
        nome: 'o térreo',
        w: 18,
        h: 16,
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'entrada', r: [6, 10, 12, 14], piso: PEDRA_RACHADA, moveis: [[6, 10, 'escora-viga'], [12, 10, 'escora-viga'], [6, 14, 'balde-rachada'], [12, 14, 'reboco-caido'], [9, 12, 'tapete']] },
          { nome: 'quarto da família Séxtia', r: [1, 10, 4, 14], piso: TABUA_VELHA, moveis: [[1, 10, 'beliche-rachado'], [4, 10, 'comoda'], [1, 14, 'fogareiro'], [4, 14, 'bau-remendado']] },
          { nome: 'quarto do velho Ápio', r: [14, 10, 16, 14], piso: TERRA, moveis: [[16, 10, 'catre'], [14, 10, 'lamparina-pendurada'], [16, 14, 'balde-goteira'], [14, 14, 'cesto-roupa']] },
          { nome: 'corredor rachado', r: [1, 1, 16, 8], piso: PEDRA, moveis: [[1, 1, 'escora-viga'], [5, 1, 'reboco-caido'], [10, 1, 'escora-viga'], [16, 1, 'baldes-cal'], [1, 8, 'tabuas-empilhadas'], [16, 8, 'andaime'], [8, 4, 'tapete-azul'], [12, 6, 'tapete'], [4, 5, 'tapete'], [7, 8, 'tocheiro'], [1, 4, 'banco-espera'], [16, 4, 'vaso-papiro'], [4, 8, 'cesto-flores'], [11, 8, 'castical'], [3, 1, 'lampada-bronze'], [7, 1, 'vaso-grande'], [1, 6, 'banco'], [16, 6, 'lamparina-pendurada']] },
        ],
      },
      {
        nome: 'o primeiro andar',
        w: 18,
        h: 16,
        parede: '#d0b49a',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 16, 3], piso: TABUA, moveis: [[7, 1, 'escora-viga'], [16, 3, 'balde-rachada'], [9, 2, 'tapete-azul'], [1, 3, 'cesto-flores'], [6, 3, 'castical']] },
          { nome: 'casa da Sabina', r: [1, 5, 7, 13], piso: TABUA_CLARA, moveis: [[1, 5, 'cama'], [7, 5, 'comoda'], [1, 13, 'mesa-familia'], [7, 13, 'fogareiro'], [1, 9, 'cesto-brinquedos'], [7, 9, 'escora-viga'], [4, 9, 'tapete-azul'], [4, 13, 'bau-remendado'], [1, 7, 'lamparina-pendurada']] },
          { nome: 'casa vazia', r: [9, 5, 16, 13], piso: PEDRA_ESCURA, moveis: [[16, 5, 'beliche-rachado'], [9, 13, 'reboco-caido'], [16, 13, 'cortina-rasgada'], [12, 9, 'balde-goteira'], [9, 5, 'escora-viga'], [13, 6, 'tapete-azul'], [16, 9, 'bau-remendado'], [9, 8, 'lamparina-pendurada'], [12, 13, 'pilha-almofadas'], [16, 7, 'castical'], [9, 10, 'vaso-grande']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'o último andar',
        w: 18,
        h: 16,
        parede: '#8a7058',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sótão torto', r: [1, 1, 16, 6], piso: TABUA_ESCURA, moveis: [[1, 1, 'escora-viga'], [8, 1, 'balde-goteira'], [12, 1, 'balde-goteira'], [16, 1, 'tabuas-empilhadas'], [1, 6, 'reboco-caido'], [16, 6, 'escora-viga'], [9, 4, 'cesto-esquecidos'], [5, 5, 'esteira'], [11, 6, 'bau-remendado'], [7, 6, 'pilha-sucata'], [5, 1, 'caixote-livros'], [10, 1, 'pilha-almofadas'], [14, 1, 'cama-palha']] },
          { nome: 'quarto da Nona', r: [1, 8, 8, 13], piso: TABUA_RUIVA, moveis: [[1, 8, 'cama-palha'], [8, 8, 'bau-remendado'], [1, 13, 'vaso-grande'], [8, 13, 'lamparina-pendurada'], [4, 10, 'banco'], [4, 13, 'pilha-almofadas'], [6, 8, 'castical']] },
          { nome: 'janela da rachadura', r: [10, 8, 16, 13], piso: PEDRA_RACHADA, moveis: [[16, 8, 'escora-viga'], [16, 13, 'balde-rachada'], [10, 12, 'banco'], [13, 10, 'tapete'], [10, 8, 'vaso-oliveira'], [13, 13, 'castical']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 2, x: 1, y: 8 }],
    sentar: [{ andar: 2, x: 10, y: 12 }],
    mover: { 'dentro-insula-rachada': { andar: 0, x: 7, y: 11 } },
    olhar: [
      { andar: 0, x: 10, y: 2, texto: 'As escoras seguram o teto do corredor. Cada uma tem o nome de quem trouxe a madeira. O prédio está de pé porque a Baixada inteira está segurando junto.' },
      { andar: 0, x: 15, y: 11, texto: 'O quarto do velho Ápio. Ele não sai daqui de jeito nenhum. Diz que nasceu neste prédio e que os dois vão juntos, quando for a hora.' },
      { andar: 1, x: 12, y: 8, texto: 'A casa vazia. A família saiu com medo da rachadura. A goteira pinga no balde, devagar, como um relógio que ninguém olha.' },
      { andar: 1, x: 3, y: 10, texto: 'A casa da Sabina, arrumadinha, com cortina e flor. Ela diz que, se o prédio cair, pelo menos vai cair limpo.' },
      { andar: 2, x: 12, y: 10, texto: 'Pela rachadura da parede dá para ver a rua lá embaixo. A Nona diz que é a melhor janela do prédio e que não pagou nada por ela.' },
      { andar: 2, x: 8, y: 3, texto: 'O sótão é todo torto. Uma bola de gude colocada no chão sai rolando sozinha até o canto. Lá no canto já tem umas vinte.' },
      { andar: 0, x: 2, y: 3, texto: 'Atrás da escora do canto, um tijolo solto. Dentro, um bilhete: SE CAIR, A GENTE CONSTRÓI DE NOVO. E uma colher de pedreiro pequena.', escondida: true },
      {
        andar: 0, x: 3, y: 11, texto: '',
        abrir: { titulo: 'A cômoda dos Séxtios', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Contrato', icone: 'pagina', texto: 'O contrato do aluguel. Diz que o dono do prédio conserta tudo. Do lado, a letra da mãe: DESDE QUANDO?' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pedrinhas', icone: 'pedra', texto: 'Pedacinhos de reboco que caíram do teto, guardados pelas crianças. Elas chamam de pedras preciosas.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 6, texto: '',
        abrir: { titulo: 'A cômoda da Sabina', tipo: 'gaveteiro', cor: '#8a6a4a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Colher de pau', icone: 'mao', texto: 'Uma colher de pau, gasta de um lado só. A Sabina é canhota.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Toalhinhas', icone: 'capa', texto: 'Toalhinhas bordadas com flores. Uma para cada dia da semana.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Carta', icone: 'pagina', texto: 'Uma carta para o dono do prédio. Muito educada. Já é a décima.' }] },
        ] },
      },
      {
        andar: 2, x: 7, y: 9, texto: '',
        abrir: { titulo: 'O baú da Nona', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Xale', icone: 'capa', texto: 'Um xale de lã que a Nona tricotou quando era moça. Já tem mais remendo que lã.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Desenho do prédio', icone: 'quadro', texto: 'Um desenho do prédio novinho, sem rachadura nenhuma. Embaixo: O DIA EM QUE A GENTE CHEGOU.' }] },
        ] },
      },
    ],
  },

  // A SAPATARIA DO TITO: embaixo a loja das sandálias de vinte cores, a oficina, o depósito do couro e o
  // provador; em cima a casa do Tito e o quarto onde ele guarda as sandálias que não vende
  sapataria: {
    porta: 8,
    parede: '#dcc8a8',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a loja',
        w: 18,
        h: 13,
        paredeEstilo: 'madeira',
        parede: '#8a5a34',
        comodos: [
          { nome: 'loja', r: [4, 7, 12, 11], piso: TABUA_RUIVA, moveis: [[4, 7, 'sandalias-parede'], [5, 7, 'sandalias-parede'], [11, 7, 'sandalias-fila'], [12, 7, 'sandalias-fila'], [4, 10, 'banco-espera'], [12, 11, 'balcao'], [8, 9, 'mesa']] },
          {
            nome: 'oficina',
            r: [1, 1, 16, 5],
            piso: TABUA,
            moveis: [[1, 1, 'banco-sapateiro'], [3, 1, 'forma-sandalias'], [4, 1, 'forma-sandalias'], [7, 1, 'ferramentas-parede'], [10, 1, 'couro-rolos'], [11, 1, 'couro-rolos'], [16, 1, 'cola-couro'], [1, 5, 'banco-couro'], [16, 5, 'tacho-cera'], [8, 3, 'bancada-serra'], [5, 4, 'esteira']],
          },
          { nome: 'depósito do couro', r: [1, 7, 2, 11], piso: TERRA, moveis: [[1, 7, 'peles-esticadas'], [1, 11, 'bau-pecas'], [2, 7, 'anforas-pontudas']] },
          { nome: 'provador', r: [14, 7, 16, 11], piso: XADREZ, moveis: [[14, 7, 'espelho-bronze'], [16, 7, 'cesto-roupa'], [16, 11, 'banco']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'a casa do Tito',
        w: 18,
        h: 13,
        parede: '#e0c8a0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [9, 1, 16, 5], piso: MOSAICO_VERDE, moveis: [[9, 1, 'estante'], [11, 1, 'larario'], [16, 1, 'vaso-grande'], [12, 4, 'mesa'], [16, 5, 'braseiro']] },
          { nome: 'quarto', r: [1, 1, 7, 5], piso: TABUA_CLARA, moveis: [[1, 1, 'cama'], [3, 1, 'comoda'], [7, 1, 'bau-remendado'], [1, 5, 'cesto-roupa'], [7, 5, 'nichos-roupa'], [4, 3, 'tapete-azul']] },
          { nome: 'cozinha', r: [1, 7, 7, 11], piso: LADRILHO, moveis: [[1, 7, 'fogao'], [3, 7, 'panelas-penduradas'], [7, 7, 'despensa'], [1, 11, 'cesto-legumes'], [5, 10, 'mesa-familia'], [7, 11, 'barril']] },
          { nome: 'quarto das sandálias', r: [9, 7, 16, 11], piso: TABUA_ESCURA, moveis: [[9, 7, 'sandalias-parede'], [10, 7, 'sandalias-parede'], [16, 7, 'prateleira-miniaturas'], [16, 11, 'caixa-lembrancas'], [9, 11, 'forma-sandalias'], [12, 9, 'tapete']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 4, y: 10 }],
    mover: { 'dentro-sapataria': { andar: 0, x: 11, y: 8 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'O banco do sapateiro, com o assento afundado no formato exato do Tito. Ninguém mais senta aqui. Não cabe.' },
      { andar: 0, x: 10, y: 2, texto: 'Rolos de couro de todas as cores. A Lei diz: um modelo só. A Lei não disse nada sobre cor. O Tito leu a Lei com muita atenção.' },
      { andar: 0, x: 15, y: 8, texto: 'O provador. Um espelho e um banquinho. No chão, a marca de muitos pés descalços, todos do mesmo tamanho: o tamanho da Baixada.' },
      { andar: 1, x: 12, y: 8, texto: 'O quarto das sandálias que o Tito não vende. Uma de cada cor que ele já inventou. A última cor não tem nome ainda.' },
      { andar: 1, x: 12, y: 2, texto: 'Na sala, um par de sandálias pequenininhas no altar da família. O primeiro par que o Tito fez, com sete anos. Torto e bonito.' },
      { andar: 1, x: 15, y: 10, texto: 'Dentro da caixinha, uma sandália de ouro de verdade. Embaixo, um bilhete: PARA QUANDO A ARENA ACABAR E ALGUÉM SAIR DE LÁ ANDANDO.', escondida: true },
      {
        andar: 0, x: 1, y: 10, texto: '',
        abrir: { titulo: 'O baú das peças', tipo: 'bau', cor: '#6a4a2a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Fivelas', icone: 'engrenagem', texto: 'Fivelas de bronze, todas iguais. Uma é de ouro. Está misturada de propósito, para quem tiver sorte.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Sola gasta', icone: 'pedra', texto: 'A sola de uma sandália que andou de Óstia até aqui. O dono pediu para guardar. Diz que ela sabe o caminho de volta.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Tito', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lista de cores', icone: 'pagina', texto: 'VERMELHO, AZUL, VERDE, COR DE AMORA, COR DE CÉU ÀS CINCO DA TARDE... A lista continua pelas costas da folha.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Meias', icone: 'capa', texto: 'Meias de lã. Cada pé de uma cor. Nenhum par combina, e o Tito acha isso ótimo.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Aviso da Lei', icone: 'aviso', texto: 'O aviso da Lei sobre o modelo único de sandália. Tem um desenho por cima, de lápis de cor.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 7, texto: '',
        abrir: { titulo: 'A despensa do Tito', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo duro, de comer com faca boa. O Tito usa a faca de cortar couro. Ninguém conta para ele.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Linguiça', icone: 'corda', texto: 'Uma linguiça do Prisco, trocada por um par de sandálias. Cor de linguiça, claro.' }] },
        ] },
      },
    ],
  },

  // A TAVERNA DO CANECO TORTO: embaixo o salão (o balcão, a lareira, as mesas e o banco do canto), a cozinha,
  // a adega e a sala dos jogos nos fundos; em cima os quartos de aluguel; lá no alto o sótão do Marcelo
  taverna: {
    porta: 12,
    parede: '#c89a6a',
    escadas: [{ x: 17, y: 1, de: 0, ate: 1 }, { x: 3, y: 1, de: 1, ate: 2 }],
    elevador: { x: 8, y: 6 },
    andares: [
      {
        nome: 'o salão',
        w: 24,
        h: 16,
        parede: '#6a4428',
        paredeEstilo: 'madeira',
        comodos: [
          {
            nome: 'salão',
            r: [5, 6, 18, 14],
            piso: TABUA_ESCURA,
            moveis: [
              [5, 6, 'balcao-canecos'], [6, 6, 'balcao-canecos'], [7, 6, 'barris-taverna'], [15, 6, 'quadro-vinhos'], [18, 6, 'lareira-taverna'],
              [8, 10, 'mesa-taverna'], [14, 10, 'mesa-taverna'], [8, 11, 'banco-comprido'], [14, 11, 'banco-comprido'], [5, 13, 'banco-canto'], [18, 14, 'mesa-dados'], [18, 12, 'gato-taberna'], [10, 14, 'braseiro'], [14, 14, 'vaso-oliveira'], [7, 14, 'castical'], [13, 6, 'cesto-roupa'], [5, 8, 'pilha-almofadas'], [18, 8, 'lampada-bronze'],
            ],
          },
          { nome: 'cozinha', r: [1, 6, 3, 14], piso: LADRILHO, moveis: [[1, 6, 'fogao'], [3, 6, 'caldeirao'], [1, 9, 'panelas-penduradas'], [1, 12, 'pilha-lenha'], [1, 14, 'sacos-farinha'], [3, 14, 'despensa']] },
          { nome: 'adega', r: [20, 6, 22, 14], piso: TERRA_ESCURA, moveis: [[20, 6, 'barris-vinho'], [22, 6, 'barris-vinho'], [22, 9, 'anforas-vinho'], [22, 12, 'nicho-anfora'], [20, 14, 'barril'], [22, 14, 'barril-pequeno-tras']] },
          { nome: 'sala dos jogos', r: [5, 1, 18, 4], piso: TABUA, moveis: [[5, 1, 'mesa-jogo-dados'], [6, 1, 'banco'], [10, 1, 'dados-ossos'], [13, 1, 'mesa-tacas'], [5, 4, 'banco-canto'], [11, 3, 'tapete'], [15, 4, 'barris-taverna']] },
        ],
      },
      {
        nome: 'os quartos de aluguel',
        w: 24,
        h: 16,
        parede: '#a06048',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'corredor', r: [1, 1, 22, 3], piso: TABUA_VELHA, moveis: [[10, 1, 'lamparina-pendurada'], [22, 1, 'vaso-grande'], [12, 2, 'tapete'], [6, 3, 'vaso-oliveira'], [1, 3, 'tocheiro'], [15, 3, 'banco-espera'], [20, 3, 'vaso-papiro'], [7, 1, 'cesto-flores']] },
          { nome: 'quarto do viajante', r: [1, 5, 6, 14], piso: TABUA_CLARA, moveis: [[1, 5, 'cama-hospedaria'], [6, 5, 'bau-viajante'], [1, 14, 'malas-viajantes'], [6, 14, 'bacia-barbeiro'], [3, 9, 'tapete'], [6, 10, 'nichos-roupa'], [1, 11, 'espelho-bronze'], [1, 8, 'pilha-almofadas'], [6, 7, 'castical']] },
          { nome: 'quarto do músico', r: [8, 5, 13, 14], piso: TABUA_RUIVA, moveis: [[13, 5, 'cama-hospedaria'], [8, 5, 'harpa'], [8, 14, 'partituras-parede'], [13, 14, 'comoda'], [10, 9, 'banco'], [13, 10, 'castical'], [8, 11, 'vaso-grande'], [8, 8, 'estante'], [13, 7, 'novelos']] },
          { nome: 'quarto do Galba', r: [15, 5, 22, 14], piso: TERRA, moveis: [[22, 5, 'cama-hospedaria'], [15, 5, 'barril'], [22, 14, 'cesto-roupa'], [15, 14, 'bau-remendado'], [18, 9, 'banco'], [19, 6, 'tapete'], [22, 9, 'lamparina-pendurada'], [15, 10, 'nichos-roupa'], [18, 14, 'pilha-almofadas'], [15, 7, 'castical'], [22, 7, 'vaso-grande'], [22, 11, 'estante']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
      {
        nome: 'o sótão do Marcelo',
        w: 24,
        h: 16,
        parede: '#d8c0a0',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'casa do Marcelo', r: [1, 1, 12, 8], piso: MOSAICO, moveis: [[1, 1, 'cama'], [6, 1, 'comoda'], [12, 1, 'estante'], [12, 8, 'braseiro'], [1, 8, 'bau-remendado'], [7, 5, 'mesa'], [3, 5, 'tapete-azul'], [8, 8, 'pilha-almofadas'], [9, 1, 'castical'], [4, 8, 'vaso-grande'], [1, 4, 'novelos'], [1, 6, 'cesto-roupa'], [12, 6, 'lamparina-pendurada']] },
          { nome: 'depósito dos canecos', r: [14, 1, 22, 8], piso: TABUA_CINZA, moveis: [[14, 1, 'prateleira-vasos'], [18, 1, 'canecas-azuis'], [22, 1, 'barris-taverna'], [22, 8, 'pratos-barro'], [14, 8, 'rolos-corda'], [18, 4, 'mesa'], [16, 6, 'barril'], [22, 4, 'jarros-oleo'], [16, 1, 'sacos-grao'], [20, 1, 'anforas-vinho'], [14, 6, 'tabuas-empilhadas']] },
          { nome: 'janela da placa', r: [1, 10, 22, 14], piso: PEDRA, moveis: [[1, 14, 'vasos-mudas'], [22, 14, 'varal-dentro'], [11, 12, 'banco'], [22, 10, 'escada-pintor'], [17, 12, 'tapete'], [4, 12, 'mesa'], [1, 10, 'cesto-roupa'], [8, 10, 'pilha-almofadas'], [14, 10, 'lampada-bronze'], [7, 14, 'vaso-grande'], [14, 14, 'bau-remendado'], [19, 14, 'braseiro'], [10, 14, 'vaso-oliveira'], [3, 10, 'castical'], [10, 10, 'estante'], [12, 10, 'lamparina-pendurada']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 22, y: 5 }],
    sentar: [{ andar: 0, x: 5, y: 13 }, { andar: 2, x: 11, y: 12 }],
    olhar: [
      { andar: 0, x: 15, y: 7, texto: 'O quadro dos vinhos: o que tem, o que acabou e o que o Marcelo jura que vai chegar amanhã. O FALERNO está riscado faz um ano.' },
      { andar: 0, x: 9, y: 12, texto: 'As mesas da taverna. Cada risco na madeira é uma história mal contada. Uma delas tem um tabuleiro de jogo entalhado com faca.' },
      { andar: 0, x: 6, y: 13, texto: 'O banco do canto. É o lugar de quem quer ver a porta sem ser visto. Está gasto de tanto gente quieta.' },
      { andar: 0, x: 17, y: 12, texto: 'O gato da taverna dorme perto da lareira. Ele tem um caneco de barro só dele. Ninguém sabe se ele bebe.' },
      { andar: 0, x: 21, y: 9, texto: 'A adega é fria e escura. Os barris têm nomes de gente: o MARCO, o JÚLIO, a TIA. O da Tia é o mais forte.' },
      { andar: 0, x: 10, y: 2, texto: 'Os dados de osso. Um deles cai sempre no seis. O Marcelo diz que não sabe de quem é. O Marcelo sabe.' },
      { andar: 1, x: 10, y: 6, texto: 'O quarto do músico. A harpa tem uma corda nova, de outra cor. Ele toca de noite, baixinho, uma música que ninguém conhece.' },
      { andar: 1, x: 18, y: 6, texto: 'O quarto do Galba. Ele dorme aqui de graça desde que esqueceu onde morava. O Marcelo diz que é mais barato que procurar.' },
      { andar: 2, x: 21, y: 11, texto: 'A escada de pintor. Foi dela que o Marcelo caiu quando pendurava a placa. O caneco amassou na queda e ficou torto. Ficou o nome.' },
      { andar: 2, x: 6, y: 12, texto: 'Pela janela do sótão se vê a placa da taverna balançando lá embaixo, com o caneco torto. De noite a lanterna faz a sombra dele virar um gigante.' },
      { andar: 0, x: 2, y: 13, texto: 'Atrás dos sacos de farinha, riscado na parede da cozinha: um mapa pequeno, com uma seta para baixo e a palavra ESGOTO.', escondida: true },
      {
        andar: 0, x: 2, y: 7, texto: '',
        abrir: { titulo: 'A despensa da taverna', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Linguiça', icone: 'corda', texto: 'Linguiça defumada pendurada. Cada pedaço cortado vai para uma lista com o nome de quem comeu. A lista é longa.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo velho que cheira forte. O Marcelo serve com vinho, para o vinho parecer melhor.' }, { nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas. Lá no fundo, uma azeitona de barro. É uma piada antiga do avô do Marcelo.' }] },
          { nome: 'no chão', itens: [{ nome: 'Saco de grão', icone: 'saco', texto: 'Um saco de grão-de-bico. A sopa da casa leva grão-de-bico. A sopa de amanhã também.' }] },
        ] },
      },
      {
        andar: 1, x: 12, y: 13, texto: '',
        abrir: { titulo: 'A cômoda do músico', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Cordas de harpa', icone: 'corda', texto: 'Um rolo de cordas de tripa. Uma delas está marcada com tinta: A NOTA QUE FALTA.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Partitura rasgada', icone: 'pagina', texto: 'Metade de uma música escrita em pontinhos. A outra metade, diz ele, está com alguém da Baixada.' }] },
        ] },
      },
      {
        andar: 2, x: 6, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Marcelo', tipo: 'gaveteiro', cor: '#5a3a24', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de fiado', icone: 'livro', texto: 'Quem bebeu e não pagou. A página do Galba tem desenhos, porque já não cabe mais número.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Caneco reto', icone: 'barril', texto: 'O caneco da placa antiga, antes da queda. Reto, sem graça. O Marcelo prefere o torto.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Recados', icone: 'pagina', texto: 'Recados que os fregueses pediram para entregar a outros fregueses. O Marcelo não lê. Quase nunca.' }] },
        ] },
      },
    ],
  },

  // A FERRARIA DO VULCÁCIO: embaixo o balcão, a forja (os fornos, a bigorna, o amolador), o depósito do ferro e
  // a sala dos olhos de ferro que a Lei encomendou; em cima a casa do ferreiro e o cantinho das rosas de ferro
  ferraria: {
    porta: 10,
    parede: '#9a8470',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a forja',
        w: 20,
        h: 14,
        parede: '#6a5a4a',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'balcão', r: [7, 9, 13, 12], piso: PEDRA_ESCURA, moveis: [[7, 9, 'balcao'], [13, 9, 'ferraduras-parede'], [7, 11, 'banco-espera'], [13, 12, 'pesos-pedra']] },
          {
            nome: 'forja',
            r: [1, 1, 18, 7],
            piso: TERRA_CARVAO,
            moveis: [[1, 1, 'forja-grande'], [4, 1, 'forja'], [5, 1, 'forja'], [8, 1, 'ferramentas-parede'], [12, 1, 'carvao-ferraria'], [14, 4, 'bigorna'], [18, 1, 'balde-tempera'], [1, 7, 'pilha-lenha'], [18, 7, 'pilha-sucata'], [7, 4, 'amolador'], [3, 4, 'mesa-oficina'], [5, 7, 'rolos-corda'], [12, 7, 'tabuas-empilhadas'], [18, 4, 'balde-agua'], [8, 7, 'pedra-afiar-mo'], [10, 1, 'caixa-parafusos'], [14, 1, 'serrotes-parede']],
          },
          { nome: 'depósito do ferro', r: [1, 9, 5, 12], piso: TERRA_ESCURA, moveis: [[1, 9, 'lingotes'], [5, 9, 'rodas-empilhadas'], [1, 12, 'caixa-parafusos'], [4, 12, 'balde-agua']] },
          { nome: 'sala dos olhos', r: [15, 9, 18, 12], piso: PEDRA, moveis: [[15, 9, 'olho-vermelho'], [18, 9, 'maquina-olho'], [18, 12, 'bau-pecas'], [15, 12, 'engrenagens-caixa']] },
        ],
      },
      {
        nome: 'a casa do Vulcácio',
        w: 20,
        h: 14,
        parede: '#9a6a50',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'sala', r: [12, 1, 18, 6], piso: MOSAICO, moveis: [[12, 1, 'estante'], [18, 1, 'larario'], [14, 4, 'mesa'], [18, 6, 'braseiro'], [12, 6, 'vaso-grande']] },
          { nome: 'quarto', r: [1, 1, 10, 6], piso: TABUA_ESCURA, moveis: [[1, 1, 'cama-grande'], [4, 1, 'comoda'], [10, 1, 'escudo-redondo'], [1, 6, 'bau-remendado'], [10, 6, 'cesto-roupa'], [5, 3, 'tapete-azul'], [7, 6, 'novelos'], [7, 1, 'braseiro'], [1, 3, 'lamparina-pendurada']] },
          { nome: 'cozinha', r: [1, 8, 10, 12], piso: LADRILHO, moveis: [[1, 8, 'fogao'], [3, 8, 'panelas-penduradas'], [9, 8, 'despensa'], [1, 12, 'cesto-legumes'], [5, 11, 'mesa-familia'], [10, 12, 'barril'], [7, 12, 'balde-agua'], [7, 8, 'pratos-barro']] },
          { nome: 'cantinho das rosas', r: [12, 8, 18, 12], piso: TABUA_CLARA, moveis: [[12, 8, 'roda-polir'], [18, 8, 'balde-rosas'], [18, 12, 'rosas-secando'], [12, 12, 'cesto-flores'], [15, 9, 'esteira']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 7, y: 11 }],
    mover: { 'dentro-ferraria': { andar: 0, x: 14, y: 5 } },
    olhar: [
      { andar: 0, x: 3, y: 2, texto: 'A forja grande respira fogo. O calor bate no rosto como uma porta abrindo. O Vulcácio diz que o ferro só conta a verdade quando está vermelho.' },
      { andar: 0, x: 7, y: 5, texto: 'O amolador, uma pedra redonda que gira com o pé. Os gládios da arena vêm afiar aqui. O Vulcácio afia e pede, baixinho: VOLTA INTEIRO.' },
      { andar: 0, x: 16, y: 10, texto: 'A sala dos olhos. Novecentos e noventa e nove olhos de ferro encomendados pela Lei, empilhados. Um deles, no topo, parece que pisca quando você vira as costas.' },
      { andar: 0, x: 10, y: 10, texto: 'As ferraduras na parede. Uma é enorme, de cavalo de guerra. Outra é pequenininha. O Vulcácio fez para uma cabra que mancava.' },
      { andar: 1, x: 15, y: 10, texto: 'O cantinho das rosas. Rosas de ferro em todos os cantos, cada uma com as pétalas finas como papel. Ele faz uma por noite, quando a forja esfria.' },
      { andar: 1, x: 9, y: 2, texto: 'Um escudo redondo pendurado no quarto, amassado no meio. O Vulcácio fez para um lutador. O lutador devolveu com um bilhete: SALVOU MINHA VIDA.' },
      { andar: 0, x: 17, y: 11, texto: 'Embaixo do baú de peças, um olho de ferro com a pálpebra fechada, como quem dorme. Riscado do lado: ESTE NÃO VAI VIGIAR NINGUÉM.', escondida: true },
      {
        andar: 0, x: 17, y: 10, texto: '',
        abrir: { titulo: 'O baú de peças', tipo: 'bau', cor: '#4a4038', partes: [
          { nome: 'em cima', itens: [{ nome: 'Engrenagem', icone: 'engrenagem', texto: 'Uma engrenagem pequena, encomendada pelo Fio. O pedido dizia só: TEM QUE GIRAR SEM BARULHO.' }, { nome: 'Pregos', icone: 'espeto', texto: 'Um punhado de pregos tortos que ainda vão endireitar.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Pedido da Lei', icone: 'aviso', texto: 'O pedido dos mil olhos de ferro. Do lado do número, o Vulcácio escreveu: MENOS UM.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Vulcácio', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Luvas de couro', icone: 'mao', texto: 'Luvas de couro grosso, queimadas na ponta dos dedos. O par novo ele nunca usou.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Rosa de ferro', icone: 'folha', texto: 'Uma rosa de ferro pequenininha, com um laço de fita. Pronta para dar. Falta a coragem.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Martelo pequeno', icone: 'peca', texto: 'O primeiro martelo dele, de criança. Ainda serve para pregar quadro.' }] },
        ] },
      },
      {
        andar: 1, x: 9, y: 9, texto: '',
        abrir: { titulo: 'A despensa do ferreiro', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão grande', icone: 'saco', texto: 'Um pão do tamanho de uma bigorna. Ferreiro come muito.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Cebolas', icone: 'tomate', texto: 'Uma réstia de cebolas. Ele come cebola crua, como maçã. A forja já cheira forte mesmo.' }] },
        ] },
      },
    ],
  },

  // A ÍNSULA DAS FLORES: embaixo a entrada, o pátio das flores, o quarto da florista e a sala das sementes; no
  // meio os apartamentos; em cima o jardim do telhado, a estufa e o mirante
  'insula-flores': {
    porta: 10,
    parede: '#e8d4b4',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1, tipo: 'escada-flores' }, { x: 2, y: 1, de: 1, ate: 2, tipo: 'escada-flores' }],
    elevador: { x: 12, y: 11 },
    andares: [
      {
        nome: 'o pátio das flores',
        w: 20,
        h: 16,
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'entrada', r: [7, 11, 13, 14], piso: LADRILHO_FLOR, moveis: [[7, 11, 'vaso-grande'], [13, 11, 'vaso-girassol'], [7, 14, 'jarros-agua-flor'], [13, 14, 'cesto-petalas']] },
          {
            nome: 'pátio',
            r: [1, 1, 18, 9],
            piso: TERRA_VERDE,
            moveis: [[1, 1, 'mesa-flores'], [4, 1, 'cesto-flores'], [8, 1, 'vasos-mudas'], [9, 1, 'vasos-mudas'], [14, 5, 'tanque-agua'], [1, 9, 'regador-mudas'], [18, 9, 'balde-rosas'], [5, 5, 'vaso-oliveira'], [18, 4, 'ferramentas-jardim'], [9, 7, 'varal-lencois'], [10, 4, 'banco'], [13, 9, 'vaso-girassol'], [1, 5, 'varal-dentro'], [5, 9, 'balde-agua'], [12, 1, 'cesto-ervas'], [8, 9, 'panos-secando'], [6, 1, 'vasos-mudas'], [14, 1, 'vaso-girassol'], [18, 1, 'regador-mudas'], [1, 3, 'ferramentas-jardim'], [18, 6, 'cesto-flores'], [1, 7, 'varal-dentro'], [7, 3, 'esteira']],
          },
          { nome: 'quarto da florista', r: [1, 11, 5, 14], piso: TABUA_CLARA, moveis: [[1, 11, 'cama-florida'], [5, 11, 'comoda'], [1, 14, 'cesto-roupa'], [5, 14, 'rosas-secando']] },
          { nome: 'sala das sementes', r: [15, 11, 18, 14], piso: TERRA, moveis: [[18, 11, 'sementes-saquinhos'], [15, 14, 'sacos-grao'], [18, 14, 'estante']] },
        ],
      },
      {
        nome: 'os apartamentos',
        w: 20,
        h: 16,
        parede: '#e0c4a0',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA, moveis: [[6, 1, 'vaso-grande'], [10, 1, 'guirlanda-parede'], [18, 3, 'vasos-mudas'], [8, 2, 'tapete'], [13, 1, 'lamparina-pendurada'], [11, 3, 'vaso-oliveira']] },
          { nome: 'casa da Flávia e das filhas', r: [1, 5, 8, 14], piso: LADRILHO_CLARO, moveis: [[1, 5, 'beliche'], [8, 5, 'comoda'], [1, 14, 'mesa-familia'], [8, 14, 'fogareiro'], [1, 9, 'cesto-brinquedos'], [8, 9, 'vasos-mudas'], [4, 9, 'tapete-azul'], [5, 12, 'banco'], [4, 14, 'bau-remendado'], [6, 5, 'lamparina-pendurada'], [1, 7, 'nichos-roupa'], [8, 7, 'espelho-bronze']] },
          { nome: 'casa do seu Damião', r: [10, 5, 18, 14], piso: TABUA_RUIVA, moveis: [[18, 5, 'cama'], [10, 5, 'estante'], [18, 14, 'vaso-girassol'], [10, 14, 'braseiro'], [14, 9, 'mesa'], [15, 9, 'banco'], [10, 9, 'cesto-roupa'], [14, 14, 'bau-remendado'], [18, 10, 'lamparina-pendurada'], [12, 5, 'nichos-roupa'], [16, 5, 'espelho-bronze'], [10, 7, 'pilha-almofadas'], [18, 7, 'castical']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'o jardim do telhado',
        w: 20,
        h: 16,
        parede: '#c8c0b0',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'jardim suspenso', r: [1, 1, 18, 9], piso: PEDRA, moveis: [[5, 1, 'vasos-mudas'], [6, 1, 'vasos-mudas'], [10, 1, 'vaso-oliveira'], [18, 1, 'cesto-flores'], [1, 9, 'regador-mudas'], [18, 8, 'banco'], [9, 5, 'balde-rosas'], [13, 5, 'vaso-girassol'], [5, 7, 'esteira'], [3, 4, 'mesa-flores'], [11, 9, 'cesto-ervas'], [14, 1, 'frascos-remedio'], [18, 4, 'ervas-penduradas'], [8, 9, 'rosas-secando'], [1, 6, 'prateleira-frascos'], [16, 9, 'ervas-secas'], [8, 1, 'potes-ervas'], [12, 1, 'pilao-ervas'], [16, 1, 'cesto-ervas'], [1, 4, 'frascos-remedio'], [18, 6, 'ervas-penduradas'], [6, 9, 'cesto-flores'], [6, 4, 'vasos-mudas']] },
          { nome: 'estufa', r: [1, 11, 8, 14], piso: LADRILHO_VERDE, moveis: [[1, 11, 'mesa-flores'], [8, 11, 'jarros-agua-flor'], [1, 14, 'sementes-saquinhos'], [8, 14, 'ramos-secando'], [4, 12, 'esteira']] },
          { nome: 'mirante', r: [10, 11, 18, 14], piso: MARMORE, moveis: [[18, 13, 'banco-marmore'], [10, 14, 'vaso-grande'], [18, 11, 'coroas-flores'], [13, 12, 'mesa-flores'], [15, 14, 'cesto-ervas'], [11, 11, 'panos-secando']] },
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 11 }],
    sentar: [{ andar: 2, x: 18, y: 8 }, { andar: 2, x: 18, y: 13 }, { andar: 1, x: 15, y: 9 }],
    mover: { 'dentro-insula-flores': { andar: 0, x: 8, y: 2 } },
    olhar: [
      { andar: 0, x: 14, y: 6, texto: 'O tanque do pátio. A água é a mesma de regar e de lavar o rosto. As flores parecem preferir.' },
      { andar: 0, x: 5, y: 6, texto: 'Uma oliveira num vaso, no meio do pátio. Ela é mais velha que o prédio. Construíram as paredes em volta dela para não ter que arrancar.' },
      { andar: 0, x: 3, y: 12, texto: 'O quarto da florista. A cama tem flores pintadas na cabeceira e flores de verdade num copo do lado. Ela acorda e a primeira coisa que faz é cheirar.' },
      { andar: 0, x: 17, y: 12, texto: 'Saquinhos de semente com nomes escritos à mão: GIRASSOL, ALECRIM, ESPERANÇA. O último saquinho está vazio. Alguém já plantou.' },
      { andar: 1, x: 4, y: 10, texto: 'A casa da Flávia e das filhas. Cada menina tem um vasinho na janela com o próprio nome. Quem cuida melhor ganha a flor no fim do mês.' },
      { andar: 1, x: 14, y: 8, texto: 'O seu Damião foi soldado. Hoje ele só rega o girassol e conta para ele as histórias da guerra. O girassol não reclama.' },
      { andar: 2, x: 12, y: 7, texto: 'O jardim do telhado. Daqui o céu parece mais perto e a Lei parece mais longe. As abelhas sobem até aqui sem pedir licença.' },
      { andar: 2, x: 14, y: 13, texto: 'Do mirante se vê o Coliseu de um lado e o aqueduto do outro. No fim da tarde, as duas sombras se encostam bem em cima da Baixada.' },
      { andar: 2, x: 2, y: 13, texto: 'Num dos saquinhos de semente, uma semente enorme e preta. A etiqueta diz: NÃO SEI O QUE É. PLANTAR NO DIA CERTO.', escondida: true },
      {
        andar: 0, x: 4, y: 12, texto: '',
        abrir: { titulo: 'A cômoda da florista', tipo: 'gaveteiro', cor: '#c89a7a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Flor prensada', icone: 'folha', texto: 'Uma flor azul prensada num livro. Não nasce em Roma. Alguém trouxe de muito longe.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Tesourinha', icone: 'mao', texto: 'Uma tesourinha de podar, afiadíssima. A florista corta só o que precisa.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Bilhetes', icone: 'pagina', texto: 'Bilhetes de quem comprou flor para pedir desculpa. Ela guarda todos. Diz que é o livro mais bonito de Roma.' }] },
        ] },
      },
      {
        andar: 0, x: 17, y: 14, texto: '',
        abrir: { titulo: 'A estante das sementes', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Sementes de girassol', icone: 'sol', texto: 'Um pote de sementes de girassol. Elas viram para o sol até dentro do pote, dizem.' }] },
          { nome: 'no meio', itens: [{ nome: 'Bulbos', icone: 'pedra', texto: 'Bulbos que parecem cebola. Não são. A Rufina já comeu um por engano.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Regador furado', icone: 'gota', texto: 'Um regador com um furo. Ainda serve para as plantas que gostam de pouca água.' }] },
        ] },
      },
    ],
  },

  // A PADARIA DO FORNO VELHO: embaixo a loja dos pães, a sala dos fornos, o moinho de grão e a sala da massa;
  // em cima a casa do padeiro, o quarto dos aprendizes e o terraço onde o pão esfria
  padaria: {
    porta: 11,
    parede: '#e8d0a8',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a padaria',
        w: 22,
        h: 14,
        parede: '#c89070',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'loja', r: [8, 9, 14, 12], piso: LADRILHO_PAO, moveis: [[8, 9, 'balcao'], [9, 9, 'cesto-paes'], [14, 9, 'paes-prateleira'], [8, 11, 'banco-espera'], [14, 12, 'tabuleiro-paes']] },
          {
            nome: 'sala dos fornos',
            r: [1, 1, 14, 7],
            piso: LADRILHO,
            moveis: [[1, 1, 'forno-pao'], [2, 1, 'forno-pao'], [5, 1, 'forno-redondo'], [8, 1, 'pa-forno'], [10, 1, 'lenha-padaria'], [14, 1, 'pilha-lenha'], [6, 4, 'mesa-sova'], [1, 7, 'urna-pao'], [14, 7, 'balde-agua'], [10, 6, 'esteira'], [5, 7, 'cesto-paes'], [1, 4, 'potes-ervas'], [8, 7, 'sacos-farinha'], [12, 1, 'pratos-barro']],
          },
          { nome: 'moinho de grão', r: [1, 9, 6, 12], piso: TERRA, moveis: [[1, 9, 'mo-grao'], [6, 9, 'sacos-farinha'], [1, 12, 'sacos-farinha'], [6, 12, 'sacos-grao']] },
          { nome: 'sala da massa', r: [16, 1, 20, 12], piso: PEDRA, moveis: [[16, 1, 'mesa-massa'], [20, 1, 'sacos-farinha'], [20, 6, 'tanque-agua'], [16, 12, 'despensa'], [20, 12, 'mesa-massa'], [18, 8, 'tabuleiro-paes'], [16, 6, 'balde-agua'], [20, 9, 'pratos-barro']] },
        ],
      },
      {
        nome: 'a casa do padeiro',
        w: 22,
        h: 14,
        parede: '#ead8b8',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala', r: [12, 1, 20, 6], piso: MOSAICO, moveis: [[12, 1, 'estante'], [15, 1, 'relevo-padeiro'], [20, 6, 'braseiro'], [15, 4, 'mesa-familia'], [12, 6, 'vaso-grande'], [20, 3, 'vaso-oliveira'], [20, 1, 'castical']] },
          { nome: 'quarto do casal', r: [1, 1, 10, 6], piso: TABUA_CLARA, moveis: [[1, 1, 'cama-grande'], [4, 1, 'comoda'], [10, 1, 'espelho-bronze'], [1, 6, 'bau-remendado'], [10, 6, 'cesto-roupa'], [5, 3, 'banco'], [7, 6, 'pilha-almofadas'], [7, 1, 'castical'], [1, 3, 'vaso-grande']] },
          { nome: 'quarto dos aprendizes', r: [1, 8, 10, 12], piso: TABUA_VELHA, moveis: [[1, 8, 'beliche'], [3, 8, 'beliche'], [10, 8, 'nichos-roupa'], [1, 12, 'bau-viajante'], [10, 12, 'lamparina-pendurada'], [7, 10, 'banco'], [4, 12, 'pilha-almofadas'], [7, 8, 'castical']] },
          { nome: 'terraço do pão', r: [12, 8, 20, 12], piso: TERRA, moveis: [[12, 8, 'tabuleiro-paes'], [20, 8, 'varal-dentro'], [20, 12, 'vasos-mudas'], [12, 11, 'banco'], [16, 9, 'esteira'], [15, 12, 'cesto-paes'], [14, 8, 'potes-ervas']] },
        ],
        semPorta: [[2, 3]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 8, y: 11 }, { andar: 1, x: 12, y: 11 }],
    mover: { 'dentro-padaria': { andar: 0, x: 2, y: 10 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'Os fornos velhos, que deram o nome à padaria. Nunca apagam. O padeiro diz que, se apagar, o pão de amanhã fica triste.' },
      { andar: 0, x: 6, y: 5, texto: 'A mesa de sovar. A madeira tem duas covas, do tamanho das mãos do padeiro, de tanto apertar massa toda madrugada.' },
      { andar: 0, x: 11, y: 10, texto: 'O balcão dos pães. Pão redondo, pão com sal, pão com semente. E um pãozinho torto, de graça, para quem chegar com fome e sem moeda.' },
      { andar: 0, x: 18, y: 6, texto: 'A sala da massa. A massa descansa embaixo de um pano, inchando devagar. Parece que respira.' },
      { andar: 1, x: 15, y: 2, texto: 'Um relevo de pedra na parede da sala: um padeiro com a pá do forno, sorrindo. É o avô. A padaria tem o mesmo sorriso há três gerações.' },
      { andar: 1, x: 5, y: 10, texto: 'O quarto dos aprendizes. Dois meninos que acordam antes do sol. Nas tábuas da cama, riscado: QUEM DORMIR PRIMEIRO LAVA OS TABULEIROS.' },
      { andar: 1, x: 16, y: 10, texto: 'O terraço do pão. Aqui os pães esfriam no vento da manhã, e o cheiro desce para a rua e acorda a Baixada inteira.' },
      { andar: 0, x: 16, y: 11, texto: 'Embaixo da despensa, uma forma de pão em formato de estrela. Nunca foi usada. Na forma, gravado: PARA O DIA DA FESTA.', escondida: true },
      {
        andar: 0, x: 17, y: 12, texto: '',
        abrir: { titulo: 'A despensa da padaria', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Fermento', icone: 'gota', texto: 'Um pote de fermento vivo. O padeiro dá comida para ele todo dia, como um bicho de estimação. Ele tem nome: BOLHA.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Sementes', icone: 'folha', texto: 'Gergelim, erva-doce e papoula, em potinhos. Para os pães de festa.' }, { nome: 'Sal', icone: 'saco', texto: 'Um saco de sal de Óstia. Vem de barco pelo Tibre.' }] },
          { nome: 'no chão', itens: [{ nome: 'Mel', icone: 'gota', texto: 'Uma ânfora de mel para os bolos de sábado.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do padeiro', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Receita do avô', icone: 'pagina', texto: 'A receita do pão do avô. A última linha está borrada de farinha. O padeiro diz que é de propósito.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Lista do fiado', icone: 'livro', texto: 'Quem levou pão e não pagou. Tem muito nome. Nenhum está riscado como dívida: estão riscados como AMIGO.' }] },
        ] },
      },
      {
        andar: 1, x: 2, y: 11, texto: '',
        abrir: { titulo: 'O baú dos aprendizes', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Avental', icone: 'capa', texto: 'Dois aventais cheios de farinha. Um deles tem uma mancha de geleia que ninguém assume.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Pão de barro', icone: 'pedra', texto: 'Um pão de barro, feito de brincadeira para enganar o padeiro. Ele mordeu. Tem a marca do dente.' }] },
        ] },
      },
    ],
  },

  // A OFICINA DO OLEIRO: embaixo a loja dos potes, a oficina da roda, o forno e o quartinho da secagem; em
  // cima a sala de pintar os potes, o quarto e a cozinha (onde dorme o gato)
  oleiro: {
    porta: 9,
    parede: '#dcc0a0',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a olaria',
        w: 20,
        h: 14,
        parede: '#c8a080',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'loja dos potes', r: [6, 9, 12, 12], piso: TERRA_ARGILA, moveis: [[6, 9, 'prateleira-vasos'], [7, 9, 'prateleira-vasos'], [12, 9, 'pratos-barro'], [6, 12, 'lampadas-barro'], [12, 12, 'vaso-grande']] },
          {
            nome: 'oficina da roda',
            r: [1, 1, 18, 7],
            piso: TERRA,
            moveis: [[1, 1, 'monte-argila'], [4, 1, 'jarra-agua-oleiro'], [7, 3, 'roda-oleiro'], [11, 1, 'mesa-barro'], [14, 1, 'vasos-secando'], [15, 1, 'vasos-secando'], [1, 7, 'baldes-cal'], [18, 7, 'gato-taberna'], [12, 5, 'bancada-serra'], [4, 5, 'esteira'], [7, 7, 'pilha-sucata'], [1, 4, 'balde-tempera'], [18, 4, 'rolos-corda'], [14, 7, 'tabuas-empilhadas'], [8, 1, 'balde-agua'], [11, 7, 'pilha-lenha'], [6, 1, 'pedra-afiar-mo']],
          },
          { nome: 'forno', r: [1, 9, 4, 12], piso: PEDRA_ESCURA, moveis: [[1, 9, 'forno-pequeno-barro'], [1, 12, 'pilha-lenha'], [4, 12, 'pa-forno']] },
          { nome: 'quartinho da secagem', r: [14, 9, 18, 12], piso: PALHA, moveis: [[18, 9, 'anforas-pontudas'], [18, 12, 'pes-barro-parede'], [14, 12, 'oferenda-barro']] },
        ],
      },
      {
        nome: 'a casa do oleiro',
        w: 20,
        h: 14,
        parede: '#dcc0a0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala de pintar os potes', r: [1, 1, 18, 4], piso: TABUA_CLARA, moveis: [[1, 1, 'mesa-pintura'], [4, 1, 'potes-tinta'], [8, 1, 'prateleira-vasos'], [12, 1, 'vasos-secando'], [1, 3, 'banco-desenhista'], [16, 4, 'lampadas-barro'], [10, 2, 'mesa'], [6, 3, 'tapete-azul'], [15, 1, 'lampada-bronze'], [12, 4, 'vaso-grande']] },
          { nome: 'quarto', r: [1, 6, 8, 12], piso: TABUA, moveis: [[1, 6, 'cama'], [8, 6, 'comoda'], [1, 12, 'bau-remendado'], [8, 12, 'cesto-roupa'], [1, 9, 'larario'], [4, 9, 'tapete'], [8, 9, 'nichos-roupa'], [4, 12, 'pilha-almofadas']] },
          { nome: 'cozinha', r: [10, 6, 18, 12], piso: LADRILHO, moveis: [[10, 6, 'forno-pedra'], [12, 6, 'panelas-penduradas'], [18, 6, 'despensa'], [14, 10, 'mesa-familia'], [10, 12, 'jarra-agua-oleiro'], [18, 12, 'ninho-palha'], [10, 9, 'balde-agua'], [18, 9, 'pratos-barro'], [13, 12, 'jarra-oleo']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 1, x: 1, y: 3 }],
    mover: { 'dentro-oleiro': { andar: 0, x: 7, y: 4 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'O monte de argila, molhado e frio. Tem marcas de mão por todo lado, umas grandes e umas bem pequenas. O oleiro deixa as crianças da rua brincarem com o que sobra.' },
      { andar: 0, x: 15, y: 2, texto: 'Os potes secando em fila, ainda cinzentos. Amanhã vão para o forno e saem vermelhos. Um deles tem um rosto desenhado com o dedo.' },
      { andar: 0, x: 17, y: 7, texto: 'O gato do oleiro. Dizem que ele já quebrou mais vaso do que o oleiro já fez. Ele olha para você como quem não lembra de nada disso.' },
      { andar: 0, x: 2, y: 10, texto: 'O forninho de barro, ainda quente. O oleiro coloca uma pedrinha na porta para saber se o fogo está bom: se a pedra estala, está.' },
      { andar: 0, x: 16, y: 11, texto: 'Pés de barro pendurados na parede: promessas para o templo da cura. Alguém pediu para andar de novo. Do lado, um par de pés de criança.' },
      { andar: 1, x: 3, y: 2, texto: 'A sala de pintar. Os potes ganham cor aqui: lutadores, golfinhos, uvas. Num deles, pela metade, três figuras de mão dada na frente do Coliseu.' },
      { andar: 1, x: 17, y: 11, texto: 'Um ninho de palha num caixote: a cama do gato. Ele tem uma cama melhor que a do oleiro e sabe disso.' },
      { andar: 0, x: 15, y: 11, texto: 'Atrás das oferendas, um vaso pequeno fechado com cera. Dentro, sacudindo, faz barulho de moeda. No vaso está escrito: PARA A ESCOLA DO MESTRE LINO, QUANDO REABRIR.', escondida: true },
      {
        andar: 1, x: 7, y: 7, texto: '',
        abrir: { titulo: 'A cômoda do oleiro', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Estecas', icone: 'mao', texto: 'As ferramentas de alisar o barro, de osso e de madeira. A preferida é uma colher sem cabo.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Encomendas', icone: 'pagina', texto: 'Uma lista de encomendas: 40 ÂNFORAS PARA O CAIS. 1 VASO TORTO PARA A SENHORA DO TERCEIRO ANDAR, QUE GOSTA DE TORTO.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Caco pintado', icone: 'quadro', texto: 'Um caco de um vaso que o gato quebrou. Era o mais bonito. O oleiro guardou o pedaço com o desenho.' }] },
        ] },
      },
      {
        andar: 1, x: 17, y: 7, texto: '',
        abrir: { titulo: 'A despensa do oleiro', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Peixe seco', icone: 'saco', texto: 'Um peixe seco embrulhado e amarrado bem alto. Escondido do gato. Por enquanto.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Lentilhas', icone: 'saco', texto: 'Lentilhas num pote que o próprio oleiro fez. O pote é mais bonito que a comida.' }, { nome: 'Vinho', icone: 'gota', texto: 'Um jarro de vinho aguado. Bom para o calor do forno.' }] },
        ] },
      },
    ],
  },

  // A BARBEARIA DO COSME: embaixo a sala de espera, as cadeiras dos espelhos, o lavatório e a salinha onde o
  // Cosme também arranca dente; em cima a casa dele e o quarto da mãe
  barbeiro: {
    porta: 9,
    parede: '#e6d6b8',
    escadas: [{ x: 11, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a barbearia',
        w: 18,
        h: 13,
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'sala de espera', r: [6, 8, 12, 11], piso: XADREZ, moveis: [[6, 8, 'banco-espera'], [7, 8, 'banco-espera'], [12, 8, 'placa-precos'], [6, 11, 'vaso-grande'], [12, 11, 'ganchos-toalha']] },
          {
            nome: 'as cadeiras',
            r: [1, 1, 16, 6],
            piso: MOSAICO,
            moveis: [[1, 1, 'bacia-barbeiro'], [3, 1, 'espelho-bronze'], [3, 2, 'cadeira-barbeiro'], [8, 1, 'espelho-vestiario'], [8, 2, 'cadeira-barbeiro'], [13, 1, 'tesouras-parede'], [14, 1, 'toalhas-barbeiro'], [16, 1, 'toalhas-mornas'], [1, 6, 'braseiro'], [16, 6, 'caixa-dentes'], [11, 6, 'pilha-almofadas'], [6, 6, 'lampada-bronze'], [5, 1, 'vaso-grande']],
          },
          { nome: 'lavatório', r: [1, 8, 4, 11], piso: LADRILHO_AZUL, moveis: [[1, 8, 'tanque-agua'], [4, 8, 'pilha-toalhas'], [1, 11, 'balde-agua'], [4, 11, 'unguentos-termas']] },
          { nome: 'sala dos dentes', r: [14, 8, 16, 11], piso: PEDRA, moveis: [[16, 8, 'maca'], [14, 11, 'prateleira-frascos'], [16, 11, 'bacia-curas']] },
        ],
      },
      {
        nome: 'a casa do Cosme',
        w: 18,
        h: 13,
        parede: '#d8c4a4',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala', r: [1, 1, 16, 4], piso: TABUA_CLARA, moveis: [[1, 1, 'estante'], [5, 1, 'leito-mesa'], [16, 1, 'larario'], [8, 3, 'mesa'], [16, 4, 'braseiro'], [2, 4, 'cesto-roupa'], [6, 4, 'pilha-almofadas'], [10, 4, 'lampada-bronze'], [3, 1, 'vaso-grande']] },
          { nome: 'quarto do Cosme', r: [1, 6, 7, 11], piso: TABUA, moveis: [[1, 6, 'cama'], [7, 6, 'comoda'], [1, 11, 'bau-remendado'], [7, 11, 'espelho-bronze'], [4, 8, 'tapete-azul'], [4, 11, 'novelos']] },
          { nome: 'quarto da mãe', r: [9, 6, 16, 11], piso: MOSAICO_VERDE, moveis: [[16, 6, 'cama-doente'], [9, 6, 'tear'], [16, 11, 'cesto-roupa'], [9, 11, 'vaso-grande'], [12, 9, 'banco'], [13, 11, 'comoda'], [14, 6, 'bau-remendado']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 6 }],
    sentar: [{ andar: 0, x: 6, y: 8 }, { andar: 0, x: 3, y: 2 }],
    mover: { 'dentro-barbeiro': { andar: 0, x: 3, y: 3 } },
    olhar: [
      { andar: 0, x: 10, y: 9, texto: 'A tabela de preços: BARBA, CABELO, DENTE. O dente é o mais barato. Ninguém sabe se isso é bom ou ruim.' },
      { andar: 0, x: 8, y: 3, texto: 'A outra cadeira, a do espelho grande. É aqui que os senadores sentam quando vêm escondidos. A barba de senador é igual à de todo mundo.' },
      { andar: 0, x: 13, y: 2, texto: 'As tesouras na parede, da maior para a menor. A menorzinha é de cortar o cabelo das crianças, que choram de qualquer jeito.' },
      { andar: 0, x: 15, y: 9, texto: 'A sala dos dentes. Uma caixa cheia de dentes arrancados, cada um com o nome do dono. O Cosme diz que é para devolver, se alguém pedir.' },
      { andar: 0, x: 2, y: 9, texto: 'O lavatório. A água é quente, a toalha é morna, e o Cosme fala sem parar. Na Baixada, a barbearia é o lugar onde todas as notícias chegam primeiro.' },
      { andar: 1, x: 13, y: 8, texto: 'O quarto da mãe do Cosme. Ela não sai mais da cama, mas ainda tece no tear quando o Cosme ajuda a sentar. Todo pano que ela faz vira toalha da barbearia.' },
      { andar: 1, x: 8, y: 2, texto: 'Na mesa da sala, uma tabuinha com todas as fofocas da semana, anotadas para não esquecer. A última diz: ALGUÉM NOVO NA BAIXADA. FORTE. CALADO.' },
      { andar: 0, x: 15, y: 5, texto: 'Embaixo da caixa dos dentes, um dente enorme, de bicho. A etiqueta diz: ELEFANTE. NÃO PERGUNTE.', escondida: true },
      {
        andar: 0, x: 14, y: 2, texto: '',
        abrir: { titulo: 'O armário das toalhas', tipo: 'estante', cor: '#c8b898', partes: [
          { nome: 'em cima', itens: [{ nome: 'Navalha', icone: 'gladio', texto: 'A navalha boa, de ferro do Vulcácio. Corta um fio de cabelo no ar.' }] },
          { nome: 'no meio', itens: [{ nome: 'Óleo de barba', icone: 'gota', texto: 'Um vidrinho de óleo com cheiro de cedro. Para os fregueses que pagam a mais.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com o nome COSME entalhado.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Toalhas da mãe', icone: 'capa', texto: 'Toalhas tecidas pela mãe dele. Cada uma tem um pontinho vermelho num canto. É a assinatura dela.' }] },
        ] },
      },
      {
        andar: 1, x: 6, y: 7, texto: '',
        abrir: { titulo: 'A cômoda do Cosme', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Cachos', icone: 'presente', texto: 'Cachinhos de cabelo amarrados com fita: o primeiro corte de cada criança da Baixada. Os pais pediram para guardar.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas de senador', icone: 'moeda', texto: 'Umas moedas brilhantes, separadas. Gorjeta de senador. O Cosme não gasta: diz que dá azar.' }] },
        ] },
      },
    ],
  },

  // A OFICINA DO FIO: embaixo a bancada da frente, a sala dos canos que tocam, o depósito de peças e o canto do
  // vento; em cima onde o Fio dorme, o cantinho da irmã, a cozinha e a janela dos canos
  'oficina-fio': {
    porta: 11,
    parede: '#b8a890',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a oficina',
        w: 22,
        h: 15,
        parede: '#7a7468',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'bancada da frente', r: [7, 9, 15, 13], piso: PEDRA_ESCURA, moveis: [[7, 9, 'mesa-oficina'], [8, 9, 'mesa-oficina'], [15, 9, 'caixa-ferramentas-fio'], [7, 13, 'rolos-fio'], [15, 13, 'caixa-parafusos'], [11, 11, 'tapete'], [13, 9, 'bau-remendado']] },
          {
            nome: 'sala dos canos',
            r: [1, 1, 20, 7],
            piso: PEDRA,
            moveis: [[1, 1, 'canos'], [2, 1, 'canos'], [3, 1, 'canos'], [7, 1, 'canos-parede'], [12, 1, 'bancada-engrenagens'], [15, 1, 'engrenagens-parede'], [20, 1, 'tambores-musica'], [1, 7, 'cimbalos'], [20, 7, 'harpa'], [9, 4, 'mesa-oficina'], [5, 5, 'bancada-canos'], [13, 5, 'mesa-mapa'], [16, 7, 'medidor-agua'], [8, 7, 'nivel-agua'], [1, 4, 'pilha-canos'], [20, 4, 'ferramentas-encanador'], [5, 1, 'balde-agua'], [9, 1, 'mapa-canos'], [5, 7, 'cano-chumbo']],
          },
          { nome: 'depósito de peças', r: [1, 9, 5, 13], piso: TERRA_ESCURA, moveis: [[1, 9, 'pilha-sucata'], [5, 9, 'engrenagens-caixa'], [1, 13, 'bau-pecas'], [5, 13, 'rodas-empilhadas']] },
          { nome: 'canto do vento', r: [17, 9, 20, 13], piso: TABUA_CINZA, moveis: [[20, 9, 'caixa-musica'], [20, 13, 'partituras-parede'], [17, 13, 'passaro-mecanico']] },
        ],
      },
      {
        nome: 'onde o Fio dorme',
        w: 22,
        h: 15,
        parede: '#8a7a68',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'quarto do Fio', r: [12, 1, 20, 6], piso: TABUA_VELHA, moveis: [[12, 1, 'cama-palha'], [15, 1, 'bau-remendado'], [20, 6, 'lamparina-pendurada'], [12, 6, 'estante-cadernos'], [16, 3, 'tapete-azul'], [20, 3, 'rolos-fio'], [20, 1, 'tecidos-coloridos']] },
          { nome: 'cantinho da irmã', r: [1, 1, 10, 6], piso: TABUA_CLARA, moveis: [[1, 1, 'cama-crianca'], [4, 1, 'caixa-lembrancas'], [10, 1, 'estante-flautas'], [1, 6, 'cesto-brinquedos'], [10, 6, 'lira-dourada'], [6, 3, 'tapete'], [7, 6, 'comoda'], [7, 1, 'cesto-roupa'], [1, 3, 'bau-remendado']] },
          { nome: 'cozinha', r: [1, 8, 10, 13], piso: LADRILHO, moveis: [[1, 8, 'fogareiro'], [3, 8, 'panelas-penduradas'], [10, 8, 'despensa'], [5, 11, 'mesa'], [1, 13, 'barril'], [10, 13, 'cesto-legumes'], [7, 8, 'ervas-penduradas'], [7, 13, 'jarra-oleo'], [4, 13, 'pilha-lenha']] },
          { nome: 'janela dos canos', r: [12, 8, 20, 13], piso: TABUA, moveis: [[20, 8, 'canos-saida'], [20, 13, 'mesa-calculos'], [12, 13, 'esbocos-chao'], [12, 8, 'janela-arco'], [16, 11, 'bancada-canos'], [15, 13, 'canos'], [14, 8, 'pilha-canos'], [18, 8, 'ferramentas-encanador']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 12, y: 1 }],
    mover: { 'cano-fio': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 10, y: 5, texto: 'A mesa do meio, cheia de canos cortados, cada um de um tamanho. Do lado de cada um, uma letra: DÓ, RÉ, MI. Falta uma letra no fim da fila.' },
      { andar: 0, x: 12, y: 2, texto: 'A bancada das engrenagens. Peças pequenas, encomendadas ao Vulcácio, arrumadas por tamanho. O Fio não diz para que servem. Ainda.' },
      { andar: 0, x: 19, y: 12, texto: 'A música escrita na parede do canto do vento: linhas e pontinhos. É parecida com a que alguém riscou lá embaixo, no esgoto.' },
      { andar: 0, x: 18, y: 12, texto: 'Um passarinho de metal. Dando corda, ele abre o bico e toca três notas. Depois para, como se esperasse a quarta.' },
      { andar: 0, x: 3, y: 10, texto: 'O depósito de peças. Sucata da cidade inteira: um pedaço de roda de biga, uma trombeta amassada, uma chave sem porta.' },
      { andar: 1, x: 5, y: 3, texto: 'O cantinho da irmã do Fio. A cama pequena está arrumada, com uma flauta em cima do travesseiro. Ninguém dorme nela. Ninguém tira a flauta.' },
      { andar: 1, x: 15, y: 10, texto: 'Pela janela dos canos entra o vento da Baixada. Os canos pendurados lá fora tocam sozinhos. De noite, a música desce pela rua inteira.' },
      { andar: 1, x: 13, y: 3, texto: 'O quarto do Fio. Uma cama de palha e uma estante cheia de cadernos. Em todos, a mesma coisa: notas, riscadas e escritas de novo.' },
      { andar: 0, x: 2, y: 12, texto: 'No fundo do baú de peças, embrulhado em pano, um apito de barro em forma de pássaro. Pintado nele, com letra de criança: DA IRMÃ PARA O FIO.', escondida: true },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A caixinha da irmã', tipo: 'bau', cor: '#a07a5a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Fita', icone: 'etiqueta', texto: 'Uma fita amarela de cabelo, bem gasta, dobrada com cuidado.' }, { nome: 'Flautinha', icone: 'som', texto: 'Uma flautinha de osso. Só tem três furos. Toca três notas.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'Um desenho de duas crianças tocando música na frente de uma casa. Uma tem um cano na mão. A outra, uma flauta.' }] },
        ] },
      },
      {
        andar: 1, x: 13, y: 5, texto: '',
        abrir: { titulo: 'A estante dos cadernos', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Caderno das notas', icone: 'livro', texto: 'Um caderno de notas musicais. Cada página tenta uma quarta nota diferente. Todas riscadas.' }] },
          { nome: 'no meio', itens: [{ nome: 'Desenho de máquina', icone: 'engrenagem', texto: 'O desenho de uma máquina de canos que toca sozinha com o vento. Embaixo: QUANDO ACHAR A NOTA.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Pedido ao ferreiro', icone: 'pagina', texto: 'Um pedido para o Vulcácio: UMA ENGRENAGEM QUE GIRE SEM BARULHO. O ferreiro escreveu embaixo: PRONTA.' }] },
        ] },
      },
      {
        andar: 1, x: 9, y: 9, texto: '',
        abrir: { titulo: 'A despensa do Fio', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Meio pão duro. O Fio esquece de comer quando está montando alguma coisa.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Figos', icone: 'folha', texto: 'Figos que a vizinha deixa na porta toda semana, sem bater.' }] },
        ] },
      },
    ],
  },

  // OS BANHOS BARATOS: embaixo a entrada, a piscina quente, o vestiário e a sala fria; em cima a sala de
  // massagem, a casa do dono e a lavanderia das toalhas
  banhos: {
    porta: 12,
    parede: '#d8ccb4',
    escadas: [{ x: 22, y: 8, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'os banhos',
        w: 24,
        h: 15,
        parede: '#c8d8e0',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'entrada', r: [9, 10, 14, 13], piso: MOSAICO_AGUA, moveis: [[9, 10, 'banco'], [14, 10, 'placa-precos'], [9, 13, 'sandalias-banho'], [14, 13, 'pilha-toalhas']] },
          {
            nome: 'piscina quente',
            r: [1, 1, 14, 8],
            piso: MOSAICO_FUNDO,
            moveis: [[5, 3, 'tanque-frio'], [6, 3, 'tanque-frio'], [7, 3, 'tanque-frio'], [5, 4, 'tanque-frio'], [6, 4, 'tanque-frio'], [7, 4, 'tanque-frio'], [1, 1, 'braseiro-pedras'], [14, 1, 'banco-banho'], [1, 8, 'pedras-quentes'], [14, 8, 'jarros-oleo'], [10, 1, 'toalhas-mornas'], [9, 8, 'sabao-cinza'], [1, 4, 'toalhas-termas'], [6, 8, 'unguentos-termas'], [4, 1, 'sandalias-banho'], [7, 1, 'jarros-perfume']],
          },
          { nome: 'vestiário', r: [1, 10, 7, 13], piso: TABUA_CINZA, moveis: [[1, 10, 'nichos-roupa'], [7, 10, 'banco-vestiario'], [1, 13, 'espelho-vestiario'], [7, 13, 'sandalias-fila']] },
          { nome: 'sala fria', r: [16, 1, 22, 13], piso: LADRILHO_AZUL, moveis: [[18, 4, 'tanque-frio'], [19, 4, 'tanque-frio'], [18, 5, 'tanque-frio'], [19, 5, 'tanque-frio'], [22, 1, 'estrigil'], [22, 13, 'balde-agua'], [16, 12, 'banco-suor'], [16, 1, 'unguentos-termas'], [16, 8, 'braseiro'], [19, 1, 'vaso-oliveira'], [22, 4, 'castical'], [19, 13, 'cesto-roupa']] },
        ],
      },
      {
        nome: 'em cima dos banhos',
        w: 24,
        h: 15,
        parede: '#d8ccb4',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala de massagem', r: [14, 1, 22, 9], piso: MOSAICO_VERDE, moveis: [[14, 1, 'maca'], [17, 1, 'maca'], [20, 1, 'prateleira-unguentos'], [22, 1, 'jarra-oleo'], [14, 9, 'toalhas-termas'], [18, 5, 'mesa-massa'], [16, 7, 'mesa-pratos'], [19, 9, 'cesto-paes'], [22, 4, 'potes-ervas'], [14, 5, 'sacos-farinha'], [22, 6, 'balde-agua']] },
          { nome: 'casa do dono', r: [1, 1, 12, 6], piso: TABUA, moveis: [[1, 1, 'cama'], [4, 1, 'comoda'], [8, 1, 'cofrinho'], [12, 1, 'estante'], [1, 6, 'bau-remendado'], [6, 4, 'mesa'], [10, 5, 'tapete'], [4, 6, 'vaso-grande'], [8, 6, 'novelos'], [12, 6, 'braseiro'], [6, 1, 'cesto-roupa']] },
          { nome: 'lavanderia das toalhas', r: [1, 8, 12, 13], piso: PEDRA_AZUL, moveis: [[1, 8, 'tanque-lavar'], [3, 8, 'varal-dentro'], [12, 13, 'pilha-toalhas'], [1, 13, 'cesto-roupa'], [8, 8, 'ganchos-toalha'], [6, 10, 'esteira'], [9, 11, 'tina-azul'], [5, 13, 'toalhas-termas'], [11, 8, 'banco-banho'], [12, 10, 'jarros-oleo'], [8, 13, 'unguentos-termas']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 16, y: 12 }, { andar: 0, x: 7, y: 10 }],
    mover: { 'dentro-banhos': { andar: 0, x: 6, y: 5 } },
    olhar: [
      { andar: 0, x: 12, y: 11, texto: 'A tabela da entrada: BANHO, UMA MOEDA. BANHO COM TOALHA, DUAS. BANHO COM CONVERSA, DE GRAÇA. A conversa é sempre de graça na Baixada.' },
      { andar: 0, x: 2, y: 2, texto: 'O braseiro de pedras quentes. Jogando água nelas sobe um vapor que embaça tudo. Dentro do vapor, todo mundo fica igual: ninguém é rico, ninguém é pobre.' },
      { andar: 0, x: 19, y: 6, texto: 'A piscina fria. Quem sai da quente e pula aqui solta um grito que se ouve da rua. É o grito oficial dos Banhos Baratos.' },
      { andar: 0, x: 21, y: 2, texto: 'Os estrígilos, uns raspadores curvos de bronze para tirar o suor e o óleo da pele. Um deles é de madeira. É o da criançada.' },
      { andar: 0, x: 2, y: 11, texto: 'Os nichos de roupa do vestiário. Cada um tem um desenho em vez de número: um peixe, uma lua, uma bota. Quem não sabe ler acha o seu do mesmo jeito.' },
      { andar: 1, x: 16, y: 4, texto: 'A sala de massagem. O massagista tem as mãos enormes e cantarola enquanto trabalha. Os lutadores da arena dormem na maca antes da música acabar.' },
      { andar: 1, x: 7, y: 2, texto: 'O cofrinho do dono, um porquinho de barro bem gordo. Ele diz que um dia vai abrir uma terma de verdade. O porquinho ainda não acha.' },
      { andar: 1, x: 6, y: 11, texto: 'A lavanderia das toalhas. Elas secam penduradas no vapor que sobe dos banhos. Nunca secam direito. Ninguém reclama.' },
      { andar: 0, x: 6, y: 2, texto: 'No fundo da piscina quente, perto do peixe com cara de senador, alguém desenhou outro bem pequeno: um peixe de coroa, com cara de Censor, fugindo.', escondida: true },
      {
        andar: 0, x: 2, y: 12, texto: '',
        abrir: { titulo: 'Os nichos de roupa', tipo: 'estante', cor: '#8a8070', partes: [
          { nome: 'nicho do peixe', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'Uma túnica de pescador, cheirando a rio. O dono está lá dentro, no vapor, há duas horas.' }] },
          { nome: 'nicho da lua', itens: [{ nome: 'Sandálias', icone: 'mao', texto: 'Um par de sandálias do Tito, uma de cada cor.' }] },
          { nome: 'nicho da bota', itens: [{ nome: 'Capacete de guarda', icone: 'escudo', texto: 'Um capacete de guarda. Até guarda toma banho. Sem capacete.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do dono', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Desenho da terma', icone: 'quadro', texto: 'O desenho de uma terma enorme, com colunas e estátuas. Em cima, a letra dele: OS BANHOS CAROS. UM DIA.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Sabão bom', icone: 'gota', texto: 'Um sabão de azeite, cheiroso. O dono guarda para ele. Os fregueses usam o da Rufina.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Achados', icone: 'chave', texto: 'Coisas esquecidas nos banhos: um anel, uma chave, um dente de leite. Tudo esperando dono.' }] },
        ] },
      },
    ],
  },

  // A ÍNSULA REMENDADA: embaixo a entrada, o salão comum onde todos comem, o quarto dos Remendos e a oficina do
  // conserto; no meio três casas; em cima o sótão das goteiras e o quarto do remendão
  'insula-remendada': {
    porta: 10,
    parede: '#c8ac8c',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1, tipo: 'escada-remendada' }, { x: 2, y: 1, de: 1, ate: 2, tipo: 'escada-remendada' }],
    elevador: { x: 11, y: 11 },
    andares: [
      {
        nome: 'o térreo',
        w: 20,
        h: 16,
        parede: '#6e5a44',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'entrada', r: [7, 11, 13, 14], piso: TABUA_VELHA, moveis: [[7, 11, 'panos-remendo'], [13, 11, 'balde-goteira'], [7, 14, 'bau-remendado'], [13, 14, 'tabuas-empilhadas']] },
          {
            nome: 'salão comum',
            r: [1, 1, 18, 9],
            piso: TABUA,
            moveis: [[1, 1, 'fogareiro'], [5, 1, 'mesa-comprida'], [6, 1, 'mesa-comprida'], [5, 2, 'banco-comprido'], [6, 2, 'banco-comprido'], [12, 1, 'varal-dentro'], [13, 1, 'varal-dentro'], [18, 9, 'cesto-roupa'], [1, 9, 'balde-goteira'], [18, 4, 'panos-secando'], [10, 8, 'tapete'], [14, 6, 'mesa'], [6, 9, 'pilha-almofadas'], [1, 5, 'lampada-bronze'], [13, 9, 'vaso-grande'], [9, 1, 'banco'], [3, 1, 'estante'], [18, 1, 'lamparina-pendurada'], [1, 3, 'bau-remendado'], [18, 6, 'braseiro'], [1, 7, 'vaso-oliveira'], [8, 9, 'castical'], [8, 5, 'tapete-azul']],
          },
          { nome: 'quarto dos Remendos', r: [1, 11, 5, 14], piso: TABUA_RUIVA, moveis: [[1, 11, 'beliche'], [5, 11, 'comoda'], [1, 14, 'cesto-brinquedos'], [5, 14, 'fogareiro']] },
          { nome: 'oficina do conserto', r: [15, 11, 18, 14], piso: TERRA, moveis: [[18, 11, 'serrote-parede'], [18, 14, 'tabuas-curvas'], [15, 14, 'caixa-parafusos']] },
        ],
      },
      {
        nome: 'o meio',
        w: 20,
        h: 16,
        parede: '#c8ac8c',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA_CINZA, moveis: [[9, 1, 'lamparina-pendurada'], [13, 1, 'vaso-grande'], [11, 2, 'tapete-azul'], [5, 3, 'banco'], [18, 3, 'vaso-oliveira'], [6, 1, 'tocheiro']] },
          { nome: 'casa da Júlia', r: [1, 5, 5, 14], piso: TABUA_CLARA, moveis: [[1, 5, 'cama'], [5, 5, 'comoda'], [1, 14, 'tear'], [5, 14, 'fogareiro'], [5, 9, 'vaso-grande'], [3, 8, 'banco'], [1, 11, 'castical'], [1, 7, 'estante']] },
          { nome: 'casa dos irmãos', r: [7, 5, 12, 14], piso: TABUA_ESCURA, moveis: [[7, 5, 'beliche'], [12, 5, 'beliche'], [7, 14, 'mesa-dados'], [12, 14, 'bau-remendado'], [12, 9, 'escudo-redondo'], [10, 9, 'mesa'], [7, 10, 'estante'], [7, 7, 'novelos'], [12, 7, 'braseiro']] },
          { nome: 'casa sem porta', r: [14, 5, 18, 14], piso: PEDRA, moveis: [[18, 5, 'cama-palha'], [14, 14, 'balde-goteira'], [18, 14, 'tabuas-empilhadas'], [14, 5, 'lamparina-pendurada'], [16, 8, 'banco'], [14, 11, 'braseiro'], [18, 11, 'comoda'], [14, 7, 'cesto-roupa']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
      {
        nome: 'o telhado remendado',
        w: 20,
        h: 16,
        parede: '#a07050',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'sótão das goteiras', r: [1, 1, 18, 8], piso: TABUA_VELHA, moveis: [[6, 1, 'balde-goteira'], [11, 1, 'balde-goteira'], [18, 1, 'escora-viga'], [1, 8, 'panos-remendo'], [18, 8, 'tabuas-empilhadas'], [9, 5, 'baldes-cal'], [14, 5, 'bau-remendado'], [4, 5, 'cesto-esquecidos'], [7, 8, 'pilha-sucata'], [11, 8, 'caixote-livros'], [1, 4, 'pilha-almofadas'], [14, 1, 'cama-palha'], [18, 4, 'bau-remendado'], [4, 1, 'pilha-sucata'], [8, 1, 'balde-goteira'], [16, 1, 'caixote-livros'], [1, 6, 'cesto-esquecidos'], [18, 6, 'tabuas-empilhadas'], [3, 8, 'pilha-almofadas'], [9, 8, 'cama-palha']] },
          { nome: 'quarto do remendão', r: [1, 10, 9, 14], piso: PALHA, moveis: [[1, 10, 'cama-palha'], [9, 10, 'bau-remendado'], [1, 14, 'mesa-costura'], [9, 14, 'novelos'], [5, 12, 'tapete-azul'], [4, 14, 'rolos-fio'], [3, 10, 'tecidos-coloridos']] },
          { nome: 'ninho das goteiras', r: [11, 10, 18, 14], piso: TABUA, moveis: [[18, 10, 'balde-goteira'], [11, 14, 'vasos-mudas'], [18, 14, 'varal-dentro'], [13, 12, 'poleiro'], [11, 10, 'balde-agua'], [15, 14, 'sementes-aves']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 2, x: 1, y: 10 }],
    sentar: [{ andar: 0, x: 5, y: 2 }],
    mover: { 'dentro-insula-remendada': { andar: 0, x: 7, y: 13 } },
    olhar: [
      { andar: 0, x: 6, y: 3, texto: 'A mesa comprida do salão comum. Ela é feita de sete mesas diferentes pregadas juntas. Cada família trouxe a sua. Aqui todo mundo janta junto.' },
      { andar: 0, x: 17, y: 4, texto: 'Panos secando no varal de dentro: todos remendados, com pedaços de outras roupas. Uma túnica tem um pedaço de toga de senador. Ninguém sabe como.' },
      { andar: 0, x: 16, y: 12, texto: 'A oficina do conserto. Aqui se conserta tudo: cadeira, panela, sandália, brinquedo. Menos a porta da frente, que ninguém consegue.' },
      { andar: 1, x: 3, y: 10, texto: 'A casa da Júlia. Ela tece colchas com os retalhos que sobram do prédio inteiro. Cada colcha conta quem morou aqui.' },
      { andar: 1, x: 9, y: 10, texto: 'A casa dos irmãos. Dois beliches, quatro irmãos e um escudo de madeira na parede. Eles treinam para ser gladiadores. A mãe treina para não deixar.' },
      { andar: 1, x: 16, y: 10, texto: 'A casa sem porta. Ninguém lembra de ter visto porta aqui. Quem precisa de um lugar para dormir entra e dorme. De manhã, deixa um remendo.' },
      { andar: 2, x: 9, y: 3, texto: 'O sótão tem mais balde que telhado. Quando chove, as goteiras tocam uma música diferente em cada balde.' },
      { andar: 2, x: 15, y: 12, texto: 'No ninho das goteiras alguém plantou mudas para aproveitar a água que cai. As plantas cresceram melhor que em qualquer jardim.' },
      { andar: 0, x: 12, y: 13, texto: 'Embaixo das tábuas empilhadas, uma porta nova, pronta, com dobradiça e tudo. Riscado nela: PRESENTE PARA O PRÉDIO. QUANDO EU TIVER CORAGEM DE PENDURAR.', escondida: true },
      {
        andar: 0, x: 4, y: 12, texto: '',
        abrir: { titulo: 'A cômoda dos Remendos', tipo: 'gaveteiro', cor: '#6a4a30', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Agulha grossa', icone: 'mao', texto: 'Uma agulha grossa de costurar couro e lona. Aqui ela costura de tudo.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Retalhos', icone: 'capa', texto: 'Retalhos de todas as cores, separados por tamanho. Um deles é de seda. Ninguém sabe de onde veio.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Receita de bolo', icone: 'pagina', texto: 'A receita do bolo prometido para quem consertar a porta. Está pronta há anos. O bolo também, quase.' }] },
        ] },
      },
      {
        andar: 2, x: 8, y: 11, texto: '',
        abrir: { titulo: 'O baú do remendão', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Linha', icone: 'corda', texto: 'Novelos de linha de todas as cores. O remendão diz que nenhuma roupa está perdida enquanto tiver linha.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Colcha velha', icone: 'capa', texto: 'Uma colcha feita com um retalho de cada morador que já passou por aqui. Tem retalho de mais de cem pessoas.' }, { nome: 'Dedal', icone: 'coroa', texto: 'Um dedal de prata, a única coisa de valor do remendão. Ele usa todo dia.' }] },
        ] },
      },
    ],
  },

  // A CASA DO TECELÃO: embaixo a loja dos panos, a sala dos teares, a tinturaria pequena e a novelaria; em
  // cima a casa do tecelão e a sala dos mapas de pano
  tecelao: {
    porta: 8,
    parede: '#e4d4b4',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a tecelagem',
        w: 18,
        h: 14,
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'loja dos panos', r: [5, 9, 11, 12], piso: PALHA, moveis: [[5, 9, 'tecidos-coloridos'], [11, 9, 'balcao'], [5, 12, 'novelos'], [11, 12, 'cesto-roupa']] },
          {
            nome: 'sala dos teares',
            r: [1, 1, 16, 7],
            piso: TABUA_CLARA,
            moveis: [[2, 1, 'tear'], [3, 1, 'tear'], [7, 1, 'tear'], [11, 1, 'roca'], [16, 1, 'novelos'], [1, 7, 'cesto-roupa'], [16, 7, 'mesa-costura'], [13, 4, 'banco'], [6, 6, 'tapete-azul'], [9, 4, 'tear'], [11, 7, 'rolos-fio'], [1, 4, 'tecidos-coloridos'], [16, 4, 'panos-remendo'], [4, 7, 'prensa-roupa'], [5, 1, 'agulhas-almofada']],
          },
          { nome: 'tinturaria pequena', r: [1, 9, 3, 12], piso: PEDRA, moveis: [[1, 9, 'tina-azul'], [1, 12, 'tina-vermelha'], [3, 12, 'panos-secando']] },
          { nome: 'novelaria', r: [13, 9, 16, 12], piso: TABUA, moveis: [[16, 9, 'novelos'], [16, 12, 'roca'], [13, 12, 'cesto-roupa']] },
        ],
      },
      {
        nome: 'a casa do tecelão',
        w: 18,
        h: 14,
        parede: '#e0c8a8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [9, 1, 16, 6], piso: MOSAICO, moveis: [[9, 1, 'estante'], [11, 1, 'leito-mesa'], [16, 6, 'braseiro'], [12, 4, 'mesa'], [16, 1, 'larario'], [9, 6, 'lamparina-pendurada']] },
          { nome: 'quarto', r: [1, 1, 7, 6], piso: TABUA, moveis: [[1, 1, 'cama'], [3, 1, 'comoda'], [7, 1, 'bau-remendado'], [1, 6, 'cesto-roupa'], [7, 6, 'tear'], [4, 3, 'mesa']] },
          { nome: 'sala dos mapas de pano', r: [1, 8, 16, 12], piso: TABUA_ESCURA, moveis: [[1, 8, 'tecidos-coloridos'], [8, 10, 'mesa-mapa'], [16, 8, 'novelos'], [1, 12, 'pilha-mapas'], [16, 12, 'varal-dentro'], [12, 10, 'mesa-leitura'], [5, 12, 'rolos-pergaminho'], [6, 8, 'prateleira-tinteiros'], [10, 8, 'livros-chao'], [10, 12, 'castical'], [13, 12, 'pilha-rolos'], [14, 8, 'caixote-livros']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 13, y: 4 }],
    mover: { 'dentro-tecelao': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 7, y: 2, texto: 'O tear grande. O tecelão diz que tecer é como pensar: um fio de cada vez, para lá e para cá, até virar uma coisa só.' },
      { andar: 0, x: 11, y: 2, texto: 'A roca de fiar, girando devagar. A lã vira fio, o fio vira pano, o pano vira roupa. A roupa vira trapo e volta para cá virar tapete.' },
      { andar: 0, x: 2, y: 10, texto: 'As tinas de tinta: azul de planta, vermelho de bicho. As mãos do tecelão são de duas cores. Nunca saem.' },
      { andar: 0, x: 8, y: 10, texto: 'Os panos da loja: listrado, xadrez, liso. Um deles tem um desenho de estrelas que, olhando bem, formam um caminho.' },
      { andar: 1, x: 8, y: 9, texto: 'A sala dos mapas de pano. Cada pano é um bairro de Roma, bordado ponto por ponto. O da Baixada é o mais completo: tem até as goteiras.' },
      { andar: 1, x: 12, y: 2, texto: 'Na sala, um tapete de retalhos. Cada retalho veio de uma roupa de alguém do bairro. O tecelão sabe a história de cada um.' },
      { andar: 1, x: 2, y: 11, texto: 'Na pilha de mapas, um pano dobrado bem pequeno. Aberto, é um mapa do esgoto, com uma estrela bordada num lugar que não é nenhuma rua.', escondida: true },
      {
        andar: 0, x: 15, y: 10, texto: '',
        abrir: { titulo: 'Os novelos', tipo: 'estante', cor: '#a08a60', partes: [
          { nome: 'em cima', itens: [{ nome: 'Novelo azul', icone: 'corda', texto: 'Um novelo azul da cor do céu do meio-dia. É o mais pedido.' }] },
          { nome: 'no meio', itens: [{ nome: 'Novelo dourado', icone: 'estrela', texto: 'Um novelo de fio dourado, caríssimo. Só para bordar coisa importante.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Novelo preto', icone: 'corda', texto: 'Um novelo preto que ninguém compra. O tecelão usa para bordar as ruas nos mapas.' }] },
        ] },
      },
      {
        andar: 1, x: 3, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do tecelão', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Agulhas de bordar', icone: 'mao', texto: 'Agulhas fininhas, de bordar mapa. A mais fina é de espinho de peixe.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'Um pedido: UM MAPA DA BAIXADA, COM TODOS OS BECOS. Sem nome. Pago adiantado. O tecelão achou estranho e fez assim mesmo.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Pano de criança', icone: 'capa', texto: 'O primeiro pano que ele teceu, torto e cheio de buraco. Guardado como um troféu.' }] },
        ] },
      },
    ],
  },

  // A ÍNSULA ESCURA: a família saiu no meio do jantar e não voltou. Embaixo a entrada, a sala com os pratos
  // na mesa, a cozinha fria e o quarto dos fundos; no meio duas casas vazias; em cima o sótão e o esconderijo
  'insula-escura': {
    porta: 10,
    parede: '#8a7a6a',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }, { x: 2, y: 1, de: 1, ate: 2 }],
    elevador: { x: 11, y: 11 },
    andares: [
      {
        nome: 'o térreo',
        w: 20,
        h: 16,
        parede: '#5a4e44',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'entrada', r: [7, 11, 13, 14], piso: TERRA_ESCURA, moveis: [[7, 11, 'cortina-rasgada'], [13, 11, 'balde-agua'], [7, 14, 'lanterna-reserva'], [13, 14, 'reboco-caido']] },
          {
            nome: 'sala da família',
            r: [1, 1, 18, 9],
            piso: TABUA_ESCURA,
            moveis: [[3, 4, 'mesa-pratos'], [1, 1, 'cama-abandonada'], [18, 1, 'berco-vazio'], [8, 1, 'larario'], [12, 1, 'estante'], [1, 9, 'cesto-brinquedos'], [18, 9, 'fogareiro'], [14, 6, 'banco'], [8, 8, 'tapete-azul'], [10, 4, 'tapete'], [18, 5, 'lamparina-pendurada'], [12, 9, 'bau-remendado'], [5, 9, 'braseiro'], [4, 1, 'vaso-oliveira'], [1, 6, 'castical'], [6, 1, 'cesto-roupa'], [10, 1, 'pilha-almofadas'], [14, 1, 'lampada-bronze'], [1, 3, 'vaso-grande'], [18, 3, 'banco'], [18, 7, 'estante'], [14, 9, 'bau-remendado'], [6, 5, 'mesa']],
          },
          { nome: 'cozinha fria', r: [1, 11, 5, 14], piso: LADRILHO, moveis: [[1, 11, 'fogao'], [5, 11, 'panelas-penduradas'], [1, 14, 'despensa'], [5, 14, 'barril']] },
          { nome: 'quarto dos fundos', r: [15, 11, 18, 14], piso: TERRA, moveis: [[18, 11, 'cama-abandonada'], [18, 14, 'cortina-rasgada'], [15, 14, 'bau-remendado']] },
        ],
      },
      {
        nome: 'o primeiro andar',
        w: 20,
        h: 16,
        parede: '#6a5a4e',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 18, 3], piso: TABUA_VELHA, moveis: [[6, 1, 'reboco-caido'], [12, 1, 'balde-goteira'], [9, 2, 'tapete'], [18, 3, 'vaso-papiro'], [7, 3, 'cesto-flores'], [11, 3, 'castical']] },
          { nome: 'casa vazia', r: [1, 5, 8, 14], piso: PEDRA_ESCURA, moveis: [[1, 5, 'cama-abandonada'], [8, 5, 'comoda'], [1, 14, 'mesa-pratos'], [8, 14, 'balde-goteira'], [1, 9, 'cortina-rasgada'], [5, 9, 'mesa'], [4, 6, 'tapete-azul'], [8, 10, 'estante'], [4, 14, 'novelos'], [6, 5, 'braseiro'], [1, 7, 'cesto-roupa'], [8, 7, 'bau-remendado']] },
          { nome: 'casa do recado', r: [10, 5, 18, 14], piso: TABUA_CINZA, moveis: [[18, 5, 'beliche'], [10, 5, 'estante'], [18, 14, 'bau-remendado'], [14, 10, 'mesa'], [11, 13, 'tapete-azul'], [10, 9, 'estante-tabuinhas'], [18, 9, 'pilha-rolos'], [14, 14, 'caixote-livros'], [12, 5, 'lamparina-copista'], [16, 5, 'arquivo-gaveteiro'], [10, 7, 'rolos-pergaminho'], [18, 7, 'prateleira-tinteiros'], [10, 11, 'livros-chao']] },
        ],
        semPorta: [[1, 2]],
      },
      {
        nome: 'o último andar',
        w: 20,
        h: 16,
        parede: '#4a3e34',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sótão escuro', r: [1, 1, 18, 8], piso: TABUA_ESCURA, moveis: [[7, 1, 'escora-viga'], [18, 1, 'bau-pecas'], [1, 8, 'velas-chao'], [18, 8, 'cama-palha'], [10, 5, 'castical'], [14, 3, 'bau-remendado'], [5, 5, 'cesto-esquecidos'], [13, 8, 'tabuas-empilhadas'], [11, 1, 'pilha-almofadas'], [7, 8, 'pilha-sucata'], [1, 4, 'balde-goteira'], [18, 4, 'caixote-livros'], [4, 8, 'cesto-esquecidos'], [15, 1, 'tabuas-empilhadas'], [4, 1, 'pilha-almofadas'], [9, 1, 'cama-palha'], [13, 1, 'bau-remendado'], [1, 6, 'pilha-sucata'], [18, 6, 'balde-goteira'], [11, 8, 'caixote-livros']] },
          { nome: 'esconderijo', r: [1, 10, 18, 14], piso: TERRA_ESCURA, moveis: [[1, 10, 'catre'], [18, 10, 'lanterna-fossor'], [1, 14, 'mapa-galerias'], [18, 14, 'cesto-esquecidos'], [9, 14, 'mesa'], [9, 12, 'tapete-azul'], [14, 12, 'banco'], [5, 10, 'novelos'], [5, 14, 'braseiro'], [11, 10, 'comoda'], [12, 14, 'cesto-roupa'], [15, 10, 'bau-remendado'], [15, 14, 'pilha-almofadas']] },
        ],
      },
    ],
    camas: [{ andar: 2, x: 1, y: 10 }],
    sentar: [{ andar: 0, x: 14, y: 6 }],
    mover: { 'dentro-insula-escura': { andar: 0, x: 3, y: 5 } },
    olhar: [
      { andar: 0, x: 17, y: 2, texto: 'Um berço vazio, com um paninho dobrado dentro. Alguém dobrou com muito cuidado antes de sair. Ou alguém veio dobrar depois.' },
      { andar: 0, x: 8, y: 2, texto: 'O altarzinho da família, sem vela. Só os bonequinhos de barro, todos virados para a porta, como se esperassem alguém entrar.' },
      { andar: 0, x: 3, y: 12, texto: 'A cozinha fria. A panela ainda no fogão apagado, com a colher dentro. A comida virou pedra.' },
      { andar: 0, x: 10, y: 12, texto: 'A entrada está escura até de dia. Dá para ouvir a rua lá fora, bem baixinho, como se a Baixada falasse de outro lugar.' },
      { andar: 1, x: 14, y: 9, texto: 'Na casa do recado, alguém riscou na mesa com faca: ESTAMOS BEM. NÃO PROCUREM. E embaixo, com outra letra: PROCUREM.' },
      { andar: 1, x: 4, y: 10, texto: 'A outra casa vazia. A mesma mesa posta, os mesmos pratos. Duas famílias saíram na mesma noite.' },
      { andar: 2, x: 10, y: 6, texto: 'Um castiçal com a vela gasta até o fim. Alguém ficou aqui em cima muito tempo, no escuro, esperando a hora de sair.' },
      { andar: 2, x: 2, y: 13, texto: 'O mapa das galerias embaixo de Roma, desenhado a carvão. Uma seta sai daqui, desce até o esgoto e vai longe. No fim da seta: ONDE A LEI NÃO OLHA.' },
      { andar: 2, x: 17, y: 13, texto: 'No fundo do cesto, embaixo de tudo, uma sandália de criança e um bilhete: VOLTO PARA BUSCAR. O bilhete é recente.', escondida: true },
      {
        andar: 0, x: 12, y: 2, texto: '',
        abrir: { titulo: 'A estante da família', tipo: 'estante', cor: '#4a3a2e', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro sem capa', icone: 'livro', texto: 'Um livro com a capa arrancada. Dentro, perguntas e mais perguntas, todas sublinhadas. Foi por isso, talvez.' }] },
          { nome: 'no meio', itens: [{ nome: 'Brinquedo', icone: 'boneco', texto: 'Um cavalinho de pau com uma rodinha faltando.' }] },
          { nome: 'embaixo', itens: [] },
        ] },
      },
      {
        andar: 0, x: 15, y: 13, texto: '',
        abrir: { titulo: 'O baú dos fundos', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Roupa de inverno', icone: 'capa', texto: 'Roupas de frio, todas deixadas. Saíram com pressa, no calor, e não pensaram no inverno.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Aviso da Lei', icone: 'aviso', texto: 'Um aviso da Lei com um nome desta casa. Embaixo, a data. Foi o dia do jantar.' }] },
        ] },
      },
      {
        andar: 2, x: 17, y: 2, texto: '',
        abrir: { titulo: 'A caixa do sótão', tipo: 'bau', cor: '#3a2e24', partes: [
          { nome: 'em cima', itens: [{ nome: 'Lanterna', icone: 'lanterna', texto: 'Uma lanterna pequena, de quem precisa andar no escuro sem ser visto.' }, { nome: 'Corda', icone: 'corda', texto: 'Uma corda com nós a cada palmo, para descer por um buraco.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Estrela de barro', icone: 'estrela', texto: 'Uma estrelinha de barro furada no meio, igual às que aparecem riscadas pela cidade.' }] },
        ] },
      },
    ],
  },

  // A CASA DO POMBAL: embaixo o balcão dos recados, a sala dos pombos, o quartinho do pombeiro e o quarto das
  // penas; em cima o telhado dos pombos e a sala dos mapas das rotas
  pombal: {
    porta: 8,
    parede: '#dcc8a8',
    escadas: [{ x: 13, y: 1, de: 0, ate: 1, tipo: 'escada-pintor' }],
    andares: [
      {
        nome: 'o pombal de baixo',
        w: 16,
        h: 13,
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'balcão dos recados', r: [5, 8, 11, 11], piso: PALHA_POMBO, moveis: [[5, 8, 'mesa-bilhetes'], [11, 8, 'nichos-cartas'], [5, 11, 'banco-espera'], [11, 11, 'saco-milho']] },
          {
            nome: 'sala dos pombos',
            r: [1, 1, 14, 6],
            piso: TERRA_POMBO,
            moveis: [[1, 1, 'ninhos-pombo'], [2, 1, 'ninhos-pombo'], [3, 1, 'ninhos-pombo'], [7, 1, 'gaiola-grande'], [10, 1, 'poleiro'], [11, 1, 'mapa-rotas-pombo'], [14, 6, 'bebedouro-aves'], [1, 6, 'sementes-aves'], [8, 3, 'feno'], [5, 5, 'esteira'], [10, 6, 'gaiola-pombos']],
          },
          { nome: 'quartinho do pombeiro', r: [1, 8, 3, 11], piso: TABUA_VELHA, moveis: [[1, 8, 'cama-palha'], [1, 11, 'bau-remendado'], [3, 11, 'lamparina-pendurada']] },
          { nome: 'quarto das penas', r: [13, 8, 14, 11], piso: PALHA, moveis: [[14, 8, 'cesto-penas'], [14, 11, 'ninho-palha'], [14, 9, 'cesto-roupa']] },
        ],
      },
      {
        nome: 'o pombal de cima',
        w: 16,
        h: 13,
        parede: '#a08a6a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'telhado dos pombos', r: [1, 1, 14, 6], piso: PALHA, moveis: [[1, 1, 'ninhos-pombo'], [5, 1, 'ninhos-pombo'], [9, 1, 'poleiro'], [1, 6, 'saco-milho'], [14, 6, 'gaiola-pombos'], [8, 4, 'feno'], [4, 4, 'esteira'], [11, 6, 'bebedouro-aves'], [5, 6, 'ninho-palha'], [3, 1, 'cesto-penas'], [7, 1, 'balde-agua']] },
          { nome: 'sala dos mapas', r: [1, 8, 14, 11], piso: TABUA, moveis: [[1, 8, 'mesa-mapa'], [14, 8, 'pilha-mapas'], [1, 11, 'estante'], [14, 11, 'cesto-penas'], [7, 10, 'banco'], [10, 8, 'rolos-pergaminho'], [4, 8, 'prateleira-tinteiros'], [4, 11, 'livros-chao']] },
        ],
      },
    ],
    camas: [{ andar: 0, x: 1, y: 8 }],
    sentar: [{ andar: 1, x: 7, y: 10 }],
    mover: { 'dentro-pombal': { andar: 0, x: 6, y: 9 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'Os ninhos dos pombos, um em cima do outro, como uma ínsula de pombo. Cada ninho tem um nome escrito embaixo. Os pombos não sabem ler, mas sabem qual é o seu.' },
      { andar: 0, x: 7, y: 2, texto: 'Na gaiola grande ficam os pombos que acabaram de chegar. Um deles ainda tem o bilhetinho amarrado na pata, esperando alguém tirar.' },
      { andar: 0, x: 11, y: 2, texto: 'O mapa das rotas dos pombos. Cada linha é um caminho que eles sabem de cor. Uma linha nova, a lápis, vai até o alto do Palatino.' },
      { andar: 0, x: 10, y: 9, texto: 'As caixinhas de recado. Quem não sabe escrever fala o recado para o pombeiro, e ele escreve. Ele nunca conta o que escreveu.' },
      { andar: 1, x: 7, y: 3, texto: 'Do telhado, os pombos saem voando todos juntos, dão uma volta em cima da Baixada e voltam. O pombeiro diz que é para eles não esquecerem onde moram.' },
      { andar: 1, x: 2, y: 9, texto: 'A mesa dos mapas. Um mapa de Roma inteira, com as torres e os telhados onde os pombos podem pousar. As casas da Lei estão marcadas com um X: lá não.' },
      { andar: 1, x: 13, y: 10, texto: 'Embaixo do cesto de penas, um bilhetinho que nunca foi mandado: PARA O LUDUS. ELES NÃO ESTÃO SOZINHOS.', escondida: true },
      {
        andar: 0, x: 2, y: 10, texto: '',
        abrir: { titulo: 'O baú do pombeiro', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Fitas de pata', icone: 'etiqueta', texto: 'Fitinhas de cores para amarrar na pata dos pombos: vermelho é urgente, azul é saudade, verde é só bom dia.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Bilhetes guardados', icone: 'pagina', texto: 'Os bilhetes mais bonitos que já passaram por aqui. O pombeiro guardou uma cópia. Um diz só: AINDA LEMBRO DA SUA RISADA.' }] },
        ] },
      },
      {
        andar: 1, x: 2, y: 10, texto: '',
        abrir: { titulo: 'A estante dos mapas', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Mapa do céu', icone: 'mapa', texto: 'Um mapa do céu de noite. Os pombos voam pelo sol, mas o pombeiro diz que os bons voam pelas estrelas.' }] },
          { nome: 'no meio', itens: [{ nome: 'Milho especial', icone: 'saco', texto: 'Um saquinho de milho com mel, só para os pombos que voltam de longe.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Apito', icone: 'som', texto: 'Um apito de chamar pombo. Soprando, todos os pombos olham para você ao mesmo tempo.' }] },
        ] },
      },
    ],
  },

  // A COMIDA DE RUA DO PRISCO: embaixo o balcão dos potes, a cozinha, o depósito e a mesinha do avô; em cima a
  // casa do Prisco, a despensa grande e a varanda das linguiças
  termopolio: {
    porta: 10,
    parede: '#e0c49a',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o balcão',
        w: 20,
        h: 13,
        parede: '#c87a4a',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'balcão de comer', r: [6, 8, 14, 11], piso: LADRILHO, moveis: [[6, 8, 'balcao-potes'], [7, 8, 'balcao-potes'], [8, 8, 'balcao-potes'], [14, 8, 'anforas-vinho'], [6, 10, 'banco-comprido'], [14, 11, 'mesa-taverna'], [10, 9, 'mesa-massa']] },
          {
            nome: 'cozinha',
            r: [1, 1, 18, 6],
            piso: LADRILHO_CLARO,
            moveis: [[1, 1, 'fogao'], [2, 1, 'fogao'], [5, 1, 'caldeirao-sopa'], [8, 1, 'panelas-penduradas'], [12, 1, 'grelha'], [18, 1, 'pilha-lenha'], [1, 6, 'cesto-legumes'], [18, 6, 'mesa-massa'], [14, 4, 'mesa'], [6, 5, 'esteira'], [12, 6, 'anforas-trigo'], [4, 6, 'cesto-uvas'], [8, 6, 'cesto-cogumelos'], [15, 6, 'cesto-paes'], [10, 1, 'potes-ervas']],
          },
          { nome: 'depósito', r: [1, 8, 4, 11], piso: TERRA, moveis: [[1, 8, 'anforas-pontudas'], [4, 8, 'sacos-grao'], [1, 11, 'barril'], [4, 11, 'despensa']] },
          { nome: 'mesinha do avô', r: [16, 8, 18, 11], piso: MOSAICO, moveis: [[18, 8, 'nicho-deus'], [18, 10, 'banco-canto'], [16, 11, 'velas-chao']] },
        ],
      },
      {
        nome: 'a casa do Prisco',
        w: 20,
        h: 13,
        parede: '#e0c49a',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala', r: [10, 1, 18, 6], piso: XADREZ_VERMELHO, moveis: [[10, 1, 'estante'], [13, 1, 'larario'], [18, 6, 'braseiro'], [13, 4, 'mesa-familia'], [10, 6, 'vaso-grande'], [18, 3, 'lamparina-pendurada'], [18, 1, 'bau-remendado']] },
          { nome: 'quarto', r: [1, 1, 8, 6], piso: TABUA, moveis: [[1, 1, 'cama'], [4, 1, 'comoda'], [8, 1, 'bau-remendado'], [1, 6, 'cesto-roupa'], [8, 6, 'barril-pequeno-tras'], [4, 3, 'tapete-azul'], [6, 1, 'lamparina-pendurada']] },
          { nome: 'despensa grande', r: [1, 8, 8, 11], piso: TERRA_ESCURA, moveis: [[1, 8, 'peixes-pendurados'], [3, 8, 'anforas-garum'], [8, 8, 'despensa'], [1, 11, 'sacos-farinha'], [8, 11, 'cesto-legumes'], [5, 10, 'mesa-massa']] },
          { nome: 'varanda das linguiças', r: [10, 8, 18, 11], piso: PEDRA, moveis: [[10, 8, 'varal-peixe-seco'], [18, 8, 'vasos-mudas'], [18, 11, 'banco'], [10, 11, 'ervas-secas'], [14, 10, 'esteira'], [12, 8, 'regador-mudas']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 6, y: 10 }, { andar: 0, x: 18, y: 10 }],
    mover: { 'dentro-termopolio': { andar: 0, x: 7, y: 9 } },
    olhar: [
      { andar: 0, x: 5, y: 2, texto: 'O caldeirão da sopa do Prisco. Ferve desde de manhã. Ele diz que sopa boa é igual conversa boa: precisa de tempo.' },
      { andar: 0, x: 12, y: 2, texto: 'A grelha das linguiças. A fumaça sai pela janela e vai até a esquina. Ninguém resiste. É o melhor anúncio da Baixada.' },
      { andar: 0, x: 13, y: 10, texto: 'A mesa dos fregueses. Lutador, guarda, lavadeira e senador disfarçado: todo mundo come em pé ou nesse banco, um do lado do outro.' },
      { andar: 0, x: 17, y: 9, texto: 'A mesinha do avô do Prisco. Um nicho com um deusinho de barro, uma vela e uma colher de pau. Era a colher do avô. A receita começou com ela.' },
      { andar: 1, x: 14, y: 9, texto: 'A varanda das linguiças. Elas secam penduradas no vento, como uma cortina que dá fome.' },
      { andar: 1, x: 4, y: 9, texto: 'A despensa grande. Ânforas de molho de peixe, sacos de grão e um cheiro forte que não sai da roupa.' },
      { andar: 0, x: 3, y: 10, texto: 'Atrás das ânforas, num tijolo solto, uma tabuinha com a receita da surpresa. Ela diz só: LINGUIÇA. E, embaixo: E CARINHO.', escondida: true },
      {
        andar: 0, x: 3, y: 11, texto: '',
        abrir: { titulo: 'A despensa do balcão', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Grão-de-bico', icone: 'saco', texto: 'Um saco de grão-de-bico, já de molho para amanhã.' }] },
          { nome: 'prateleira do meio', itens: [{ nome: 'Pimenta', icone: 'brasa', texto: 'Um potinho de pimenta que vem de longe, pelo mar. O Prisco usa uma pitada só. É caríssima.' }, { nome: 'Linguiça', icone: 'corda', texto: 'Uma corda de linguiças. A surpresa de amanhã.' }] },
          { nome: 'no chão', itens: [{ nome: 'Vinho quente', icone: 'gota', texto: 'Uma ânfora de vinho com mel e canela, para esquentar no inverno.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Prisco', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Avental do avô', icone: 'capa', texto: 'O avental do avô, cheio de manchas antigas. O Prisco não lava. Diz que é o tempero.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Pedido da Lei', icone: 'aviso', texto: 'A Lei pediu a receita por escrito. O Prisco escreveu: UMA COLHER DE CADA COISA. A Lei não entendeu.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas do dia', icone: 'moeda', texto: 'As moedas do dia, contadas. Faltam três. O Prisco sabe quem não pagou e finge que não sabe.' }] },
        ] },
      },
    ],
  },

  // A ERVANÁRIA DA VELHA ÓPIA: embaixo o balcão, a sala das ervas (com o pilão), o secadouro e o canto dos
  // remédios; em cima a casa da Ópia e a horta da janela
  ervanaria: {
    porta: 9,
    parede: '#d4c4a0',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a ervanária',
        w: 18,
        h: 14,
        parede: '#6a5a3a',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'balcão', r: [6, 9, 12, 12], piso: TERRA_VERDE, moveis: [[6, 9, 'balcao'], [12, 9, 'potes-ervas'], [6, 11, 'banco-espera'], [12, 12, 'cesto-ervas']] },
          {
            nome: 'sala das ervas',
            r: [1, 1, 16, 7],
            piso: TERRA,
            moveis: [[1, 1, 'ervas-penduradas'], [2, 1, 'ervas-penduradas'], [5, 1, 'raizes-penduradas'], [8, 1, 'prateleira-frascos'], [12, 1, 'pilao-ervas'], [16, 1, 'cesto-cogumelos'], [1, 7, 'mesa-chas'], [16, 7, 'frascos-remedio'], [6, 4, 'pilao'], [10, 5, 'mesa-flores'], [13, 4, 'esteira'], [5, 7, 'ervas-secas'], [1, 4, 'potes-ervas'], [16, 4, 'cesto-ervas'], [13, 7, 'cesto-flores']],
          },
          { nome: 'secadouro', r: [1, 9, 4, 12], piso: PALHA, moveis: [[1, 9, 'ervas-secas'], [4, 9, 'ramos-secando'], [1, 12, 'cesto-flores']] },
          { nome: 'canto dos remédios', r: [14, 9, 16, 12], piso: LADRILHO_VERDE, moveis: [[16, 9, 'prateleira-unguentos'], [16, 11, 'leito-cura'], [14, 12, 'jarra-gotas']] },
        ],
      },
      {
        nome: 'a casa da Ópia',
        w: 18,
        h: 14,
        parede: '#d4c4a0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'sala', r: [10, 1, 16, 6], piso: MOSAICO_VERDE, moveis: [[10, 1, 'estante'], [16, 1, 'larario'], [12, 4, 'mesa-chas'], [16, 6, 'braseiro'], [10, 6, 'vasos-mudas']] },
          { nome: 'quarto', r: [1, 1, 8, 6], piso: TABUA_VELHA, moveis: [[1, 1, 'cama'], [4, 1, 'comoda'], [8, 1, 'ervas-penduradas'], [1, 6, 'bau-remendado'], [8, 6, 'gato-taberna'], [5, 3, 'mesa'], [6, 1, 'estante']] },
          { nome: 'horta da janela', r: [1, 8, 16, 12], piso: TERRA_VERDE, moveis: [[1, 8, 'vasos-mudas'], [2, 8, 'vasos-mudas'], [8, 8, 'regador-mudas'], [16, 8, 'sementes-saquinhos'], [1, 12, 'ferramentas-jardim'], [16, 12, 'cesto-ervas'], [9, 10, 'banco'], [5, 10, 'mesa-flores'], [12, 12, 'vaso-girassol'], [11, 8, 'prateleira-frascos'], [7, 12, 'ervas-secas'], [4, 12, 'potes-ervas']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }, { andar: 0, x: 16, y: 11 }],
    sentar: [{ andar: 0, x: 6, y: 11 }, { andar: 1, x: 9, y: 10 }],
    mover: { 'dentro-ervanaria': { andar: 0, x: 6, y: 5 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'As ervas penduradas de cabeça para baixo: alecrim, hortelã, sálvia, arruda. O teto inteiro cheira a jardim depois da chuva.' },
      { andar: 0, x: 5, y: 2, texto: 'Raízes penduradas que parecem gente pequena e torta. A Ópia jura que uma delas mexe de noite. Ela dá bom dia para ela.' },
      { andar: 0, x: 2, y: 6, texto: 'A mesa dos chás. Cada xícara tem uma etiqueta: PARA DORMIR, PARA ACORDAR, PARA ESQUECER. A última está sem nada escrito.' },
      { andar: 0, x: 15, y: 11, texto: 'O canto dos remédios, com uma cama estreita. Quem não pode pagar o médico vem aqui. A Ópia cobra em história.' },
      { andar: 0, x: 3, y: 10, texto: 'O secadouro. Flores e ramos secando na palha. O ar aqui é tão cheiroso que dá sono.' },
      { andar: 1, x: 8, y: 9, texto: 'A horta da janela: ervas plantadas em panelas velhas, canecos e um capacete furado. A Ópia diz que tudo serve para plantar, até coisa de guerra.' },
      { andar: 1, x: 8, y: 5, texto: 'O gato da Ópia dorme num cesto de ervas. Ele cheira a hortelã e é o gato mais calmo da Baixada.' },
      { andar: 0, x: 15, y: 2, texto: 'No meio dos cogumelos, um vidrinho azul com rolha. O rótulo diz: ALECRIM FORTE. PARA LEMBRAR DO QUE A LEI MANDOU ESQUECER.', escondida: true },
      {
        andar: 0, x: 8, y: 2, texto: '',
        abrir: { titulo: 'A prateleira dos frascos', tipo: 'estante', cor: '#5a4a2a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Óleo de arnica', icone: 'gota', texto: 'Para pancada. Os lutadores da arena compram de três em três.' }, { nome: 'Mel com limão', icone: 'gota', texto: 'Para garganta. O arauto do Coliseu toma uma colher antes de cada anúncio.' }] },
          { nome: 'no meio', itens: [{ nome: 'Chá de camomila', icone: 'folha', texto: 'Para dormir. A Ópia toma dois por noite e dorme como pedra.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Frasco sem nome', icone: 'interrogacao', texto: 'Um frasco sem etiqueta, com um líquido verde. A Ópia diz que é para quem perguntar demais. E ri.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda da Ópia', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de receitas', icone: 'livro', texto: 'As receitas de chá da mãe da Ópia, e da avó, e da bisavó. Quatro letras diferentes no mesmo caderno.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Sementes raras', icone: 'folha', texto: 'Sementes embrulhadas em papel, cada uma com o nome de quem trouxe.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Retrato', icone: 'quadro', texto: 'O retrato de uma moça bonita com flores no cabelo. Embaixo: ÓPIA, 17 ANOS. Ela não deixa ninguém ver.' }] },
        ] },
      },
    ],
  },

  // A ESCOLA DO MESTRE LINO: fechada pela Lei por ensinar a perguntar. Embaixo a entrada, a sala de aula, a
  // bibliotequinha e o pátio do recreio; em cima a casa do mestre e a sala das perguntas
  escola: {
    porta: 11,
    parede: '#e0d4c0',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a escola',
        w: 22,
        h: 15,
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'entrada', r: [8, 10, 14, 13], piso: LADRILHO_CLARO, moveis: [[8, 10, 'nichos-roupa'], [14, 10, 'cesto-brinquedos'], [8, 13, 'banco'], [14, 13, 'selo-lei-parede']] },
          {
            nome: 'sala de aula',
            r: [1, 1, 20, 8],
            piso: TABUA_CLARA,
            moveis: [
              [5, 1, 'lousa-lino'], [6, 1, 'lousa-lino'], [10, 1, 'mesa-mestre'], [3, 4, 'bancos-escola'], [6, 4, 'bancos-escola'], [9, 4, 'bancos-escola'], [3, 6, 'bancos-escola'], [6, 6, 'bancos-escola'], [9, 6, 'bancos-escola'],
              [1, 8, 'abaco-escola'], [20, 8, 'globo-celeste'], [15, 1, 'estante'], [20, 1, 'mapa-estrelas'], [14, 8, 'vaso-grande'], [1, 1, 'bancos-alunos'], [20, 4, 'estante-cadernos'], [1, 5, 'cesto-brinquedos'], [5, 8, 'caixote-livros'], [8, 8, 'vaso-grande'], [3, 1, 'lamparina-pendurada'], [8, 1, 'vaso-grande'], [12, 1, 'bancos-alunos'],
            ],
          },
          { nome: 'bibliotequinha', r: [1, 10, 6, 13], piso: TABUA, moveis: [[1, 10, 'estante'], [6, 10, 'caixote-livros'], [1, 13, 'pilha-rolos'], [6, 13, 'mesa-leitura']] },
          { nome: 'pátio do recreio', r: [16, 10, 20, 13], piso: TERRA, moveis: [[20, 10, 'boneco-corda'], [20, 13, 'tanque-agua'], [16, 13, 'vaso-oliveira']] },
        ],
      },
      {
        nome: 'a casa do Mestre Lino',
        w: 22,
        h: 15,
        parede: '#e8dcc8',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'estudo', r: [12, 1, 20, 7], piso: TABUA_ESCURA, moveis: [[12, 1, 'escrivaninha'], [14, 1, 'estante-cadernos'], [20, 1, 'estante'], [20, 7, 'pilha-rolos'], [12, 7, 'lamparina-copista'], [16, 4, 'mesa-leitura'], [20, 4, 'caixote-livros'], [16, 1, 'arquivo-gaveteiro']] },
          { nome: 'quarto', r: [1, 1, 10, 7], piso: TABUA, moveis: [[1, 1, 'catre'], [4, 1, 'comoda'], [10, 1, 'bau-remendado'], [1, 7, 'cesto-roupa'], [10, 7, 'vaso-grande'], [5, 4, 'banco'], [9, 4, 'tapete'], [7, 1, 'lamparina-pendurada'], [1, 4, 'nichos-roupa'], [7, 7, 'pilha-almofadas']] },
          { nome: 'sala das perguntas', r: [1, 9, 20, 13], piso: MOSAICO, moveis: [[1, 9, 'estante-tabuinhas'], [8, 9, 'mesa-cera'], [20, 9, 'caixote-livros'], [1, 13, 'pilha-rolos'], [20, 13, 'cesto-esquecidos'], [12, 11, 'banco-comprido'], [16, 10, 'tapete'], [6, 13, 'abaco-escola'], [15, 13, 'cesto-brinquedos'], [9, 13, 'vaso-grande'], [11, 9, 'bancos-alunos'], [14, 9, 'estante-cadernos'], [3, 9, 'lamparina-pendurada'], [18, 9, 'vaso-grande'], [1, 11, 'bancos-alunos']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 3, y: 4 }, { andar: 1, x: 12, y: 11 }],
    mover: { 'dentro-escola': { andar: 0, x: 5, y: 2 } },
    olhar: [
      { andar: 0, x: 13, y: 12, texto: 'O selo da Lei, pregado na parede: ESCOLA FECHADA POR ENSINAR PERGUNTAS. Alguém escreveu embaixo, bem pequeno: QUAIS?' },
      { andar: 0, x: 10, y: 2, texto: 'A mesa do Mestre Lino. Uma tabuinha ainda está ali: a lista de chamada. Todos os nomes têm um risquinho de presente. No último dia, todos vieram.' },
      { andar: 0, x: 6, y: 5, texto: 'Os bancos das crianças. Num deles, riscado com unha: EU VOU VOLTAR. No outro: EU TAMBÉM. E assim por diante, banco por banco.' },
      { andar: 0, x: 19, y: 7, texto: 'O globo do céu, com as estrelas pintadas. As crianças rodavam para ver onde o sol dorme. Ainda gira, se você empurrar.' },
      { andar: 0, x: 18, y: 11, texto: 'O pátio do recreio. Uma corda pendurada num boneco de palha: era a brincadeira do lutador. Ninguém ganhava. Todo mundo ria.' },
      { andar: 1, x: 16, y: 5, texto: 'O estudo do mestre. A mesa de leitura tem um livro aberto numa página só, com uma frase sublinhada: QUEM PERGUNTA, NÃO SE PERDE.' },
      { andar: 1, x: 8, y: 10, texto: 'A sala das perguntas. Tabuinhas de cera com perguntas das crianças: POR QUE A LUA MUDA? POR QUE O CENSOR NUNCA SORRI? O mestre respondia todas.' },
      { andar: 1, x: 19, y: 12, texto: 'No cesto dos esquecidos, uma tabuinha nova, com a cera fresca. Uma criança entrou aqui depois que a escola fechou e escreveu: AINDA TENHO PERGUNTAS.', escondida: true },
      {
        andar: 0, x: 2, y: 11, texto: '',
        abrir: { titulo: 'A estante da bibliotequinha', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro das letras', icone: 'livro', texto: 'Um livro de aprender a ler, com uma letra por página e um bicho para cada letra. O E é de ELEFANTE.' }] },
          { nome: 'no meio', itens: [{ nome: 'Tabuinha de contas', icone: 'quadro', texto: 'Contas de somar. Uma delas está errada de propósito, com um bilhete do mestre: QUEM ACHAR O ERRO, GANHA UM FIGO.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Mapa do mundo', icone: 'globo', texto: 'Um mapa do mundo pintado pelas crianças. Roma está bem grande no meio. O resto do mundo está meio torto.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Mestre Lino', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Óculos', icone: 'lupa', texto: 'Uma lente redonda presa num cabo, de ler letra miúda. O mestre esqueceu quando saiu.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Carta da Lei', icone: 'aviso', texto: 'A carta que fechou a escola. Embaixo da assinatura do Censor, o mestre escreveu a lápis: E POR QUÊ?' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Desenhos', icone: 'quadro', texto: 'Desenhos que as crianças deram para o mestre. Em quase todos, ele está com um ponto de interrogação em cima da cabeça.' }] },
        ] },
      },
    ],
  },

  // A ÍNSULA DOS VARAIS: embaixo a entrada, o pátio dos varais, a casa da família grande e o quarto da avó; no
  // meio os quartos das crianças e a sala de brincar; em cima o terraço cheio de lençóis
  'insula-varais': {
    porta: 11,
    parede: '#dcc4a0',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }, { x: 2, y: 1, de: 1, ate: 2 }],
    elevador: { x: 10, y: 11 },
    andares: [
      {
        nome: 'o pátio dos varais',
        w: 22,
        h: 16,
        parede: '#c8a880',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'entrada', r: [8, 11, 14, 14], piso: XADREZ_VERMELHO, moveis: [[8, 11, 'tanque-agua'], [14, 11, 'vaso-grande'], [8, 14, 'balde-agua'], [14, 14, 'cesto-roupa']] },
          {
            nome: 'pátio',
            r: [1, 1, 20, 9],
            piso: TERRA,
            moveis: [[3, 1, 'varal-dentro'], [4, 1, 'varal-dentro'], [8, 1, 'varal-lencois'], [9, 1, 'varal-lencois'], [14, 1, 'varal-dentro'], [1, 9, 'tanque-lavar'], [20, 9, 'cesto-roupa'], [6, 5, 'mesa-familia'], [7, 5, 'banco'], [20, 4, 'regador-mudas'], [13, 8, 'esteira'], [16, 5, 'mesa-flores'], [8, 9, 'vaso-oliveira'], [1, 5, 'balde-agua'], [16, 9, 'cesto-ervas'], [5, 9, 'panos-secando'], [1, 2, 'vasos-mudas'], [6, 1, 'vaso-girassol'], [11, 1, 'ferramentas-jardim'], [16, 1, 'cesto-flores'], [20, 1, 'varal-dentro'], [20, 6, 'banco'], [1, 7, 'vaso-oliveira'], [11, 5, 'vaso-oliveira'], [5, 3, 'balde-agua']],
          },
          { nome: 'casa da família grande', r: [1, 11, 6, 14], piso: TABUA_CLARA, moveis: [[1, 11, 'cama-crianca'], [6, 11, 'cama-crianca'], [1, 14, 'bercinho'], [6, 14, 'cesto-brinquedos']] },
          { nome: 'quarto da avó', r: [16, 11, 20, 14], piso: TABUA_RUIVA, moveis: [[20, 11, 'cama'], [20, 14, 'tear'], [16, 14, 'larario']] },
        ],
      },
      {
        nome: 'o andar das crianças',
        w: 22,
        h: 16,
        parede: '#dcc4a0',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'corredor', r: [1, 1, 20, 3], piso: TABUA, moveis: [[6, 1, 'vaso-grande'], [10, 1, 'lamparina-pendurada'], [12, 2, 'tapete'], [15, 3, 'banco'], [8, 3, 'vaso-oliveira'], [20, 3, 'tocheiro'], [14, 1, 'banco-espera']] },
          { nome: 'quarto dos meninos', r: [1, 5, 6, 14], piso: TABUA_VELHA, moveis: [[1, 5, 'beliche'], [6, 5, 'beliche'], [1, 14, 'bau-remendado'], [6, 14, 'boneco-corda'], [6, 9, 'escudo-redondo'], [4, 9, 'tapete'], [1, 10, 'cesto-brinquedos'], [1, 7, 'pilha-almofadas'], [6, 7, 'caixa-musica']] },
          { nome: 'quarto das meninas', r: [8, 5, 13, 14], piso: LADRILHO_FLOR, moveis: [[8, 5, 'beliche'], [13, 5, 'beliche'], [8, 14, 'cesto-brinquedos'], [13, 14, 'comoda'], [13, 9, 'espelho-bronze'], [11, 9, 'tapete'], [8, 10, 'pilha-almofadas'], [8, 7, 'caixa-musica'], [13, 7, 'bau-remendado']] },
          { nome: 'sala de brincar', r: [15, 5, 20, 14], piso: MOSAICO, moveis: [[20, 5, 'pilha-almofadas'], [15, 14, 'caixa-musica'], [20, 14, 'cesto-brinquedos'], [18, 9, 'mesa'], [15, 5, 'bau-remendado'], [15, 10, 'cesto-roupa'], [20, 11, 'abaco-escola'], [20, 8, 'lamparina-pendurada'], [15, 7, 'comoda']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
      {
        nome: 'o terraço dos varais',
        w: 22,
        h: 16,
        parede: '#c8bca8',
        paredeEstilo: 'pedra',
        comodos: [
          {
            nome: 'terraço',
            r: [1, 1, 20, 14],
            piso: PEDRA,
            moveis: [[5, 1, 'varal-lencois'], [6, 1, 'varal-lencois'], [10, 1, 'varal-dentro'], [11, 1, 'varal-dentro'], [15, 1, 'varal-lencois'], [20, 1, 'vasos-mudas'], [1, 14, 'cesto-roupa'], [20, 13, 'banco'], [10, 8, 'tanque-agua'], [5, 8, 'vasos-mudas'], [17, 7, 'esteira'], [14, 12, 'mesa-flores'], [7, 12, 'varal-lencois'], [13, 5, 'banco'], [2, 5, 'esteira'], [1, 9, 'cesto-flores'], [20, 5, 'vaso-oliveira'], [20, 9, 'balde-agua'], [10, 14, 'cesto-ervas'], [17, 14, 'panos-secando'], [4, 14, 'vaso-girassol'], [13, 14, 'regador-mudas'], [8, 1, 'ferramentas-jardim'], [13, 1, 'cesto-flores'], [17, 1, 'varal-dentro'], [20, 3, 'banco'], [1, 7, 'vaso-oliveira'], [20, 7, 'balde-agua'], [1, 11, 'cesto-ervas'], [20, 11, 'panos-secando'], [6, 14, 'vasos-mudas'], [8, 14, 'vaso-girassol'], [15, 14, 'regador-mudas'], [7, 5, 'vaso-girassol'], [16, 4, 'regador-mudas'], [14, 8, 'cesto-flores'], [11, 11, 'banco'], [10, 4, 'vaso-oliveira'], [17, 10, 'balde-agua']],
          },
        ],
      },
    ],
    camas: [{ andar: 0, x: 20, y: 11 }],
    sentar: [{ andar: 0, x: 7, y: 5 }, { andar: 2, x: 20, y: 13 }],
    mover: { 'dentro-insula-varais': { andar: 0, x: 6, y: 13 } },
    olhar: [
      { andar: 0, x: 8, y: 2, texto: 'Os lençóis do pátio, pendurados de parede a parede. Andar aqui é como andar dentro de uma nuvem que cheira a sabão.' },
      { andar: 0, x: 6, y: 6, texto: 'A mesa do pátio, onde as famílias almoçam juntas no domingo. Cada uma traz um prato. Sempre sobra, e a sobra vai para a Ínsula Remendada.' },
      { andar: 0, x: 18, y: 12, texto: 'O quarto da avó. Ela tece no tear o dia inteiro e sabe o nome de todas as crianças do prédio. São vinte e três.' },
      { andar: 0, x: 3, y: 12, texto: 'A casa da família grande: duas caminhas, um bercinho e uma mãe que não dorme. O pai trabalha no cais e só volta no fim de semana.' },
      { andar: 1, x: 3, y: 9, texto: 'O quarto dos meninos. O escudo de madeira na parede tem uma estrela pintada e um nome: o de um gladiador de verdade, que eles viram na arena.' },
      { andar: 1, x: 10, y: 9, texto: 'O quarto das meninas. Na parede, um desenho de três lutadores enfrentando um gigante de bronze. As meninas desenharam elas mesmas na plateia, torcendo.' },
      { andar: 1, x: 17, y: 10, texto: 'A sala de brincar. A caixinha de música toca uma canção que a avó ensinou. Quando acaba, as crianças dão corda de novo. E de novo.' },
      { andar: 2, x: 12, y: 6, texto: 'O terraço dos varais. Daqui se vê o bairro inteiro com roupa pendurada, como bandeiras. Cada família tem as suas cores.' },
      { andar: 2, x: 2, y: 13, texto: 'No fundo do cesto de roupa, uma túnica pequenininha com uma estrela bordada no peito e o nome bordado: AINDA VAI SERVIR.', escondida: true },
      {
        andar: 1, x: 12, y: 13, texto: '',
        abrir: { titulo: 'A cômoda das meninas', tipo: 'gaveteiro', cor: '#c88a6a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Fitas', icone: 'etiqueta', texto: 'Fitas de cabelo de todas as cores, emboladas. Ninguém sabe qual é de quem. Todo dia tem briga.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Boneca de pano', icone: 'boneco', texto: 'Uma boneca de pano vestida de gladiadora, com um escudinho de casca de noz.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Diário', icone: 'livro', texto: 'Um diário com cadeado de barbante. Na capa: NÃO LEIA. Na primeira página: EU DISSE PARA NÃO LER.' }] },
        ] },
      },
      {
        andar: 1, x: 2, y: 13, texto: '',
        abrir: { titulo: 'O baú dos meninos', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Espada de pau', icone: 'gladio', texto: 'Uma espada de madeira, lascada de tanto treino contra a parede.' }, { nome: 'Bola de pano', icone: 'pedra', texto: 'Uma bola de pano costurada pela avó. Já foi costurada quatro vezes.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Gladiador sem cabeça', icone: 'boneco', texto: 'A cabeça do gladiador de barro do cesto lá de baixo! Estava aqui o tempo todo. Ninguém confessa.' }] },
        ] },
      },
    ],
  },

  // A CARPINTARIA: embaixo o balcão (com o banco feito da porta velha), a oficina das serras, o depósito de
  // madeira e a sala dos móveis prontos; em cima a casa do carpinteiro, com a mesa grande que ele fez
  carpintaria: {
    porta: 10,
    parede: '#c8b090',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a oficina',
        w: 20,
        h: 14,
        parede: '#a07a50',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'balcão', r: [7, 9, 13, 12], piso: TABUA_CLARA, moveis: [[7, 9, 'balcao'], [13, 9, 'banco-porta-velha'], [7, 12, 'tabuas-curvas'], [13, 12, 'cola-quente']] },
          {
            nome: 'oficina das serras',
            r: [1, 1, 18, 7],
            piso: TABUA,
            moveis: [[1, 1, 'tabuas-empilhadas'], [2, 1, 'tabuas-empilhadas'], [6, 1, 'serrotes-parede'], [9, 1, 'bancada-serra'], [10, 1, 'bancada-serra'], [14, 1, 'torno-pe'], [18, 1, 'cinzel-parede'], [1, 7, 'caixa-parafusos'], [18, 7, 'pilha-lenha'], [6, 4, 'mesa-oficina'], [12, 6, 'esteira'], [15, 4, 'mesa-oficina'], [8, 7, 'pedra-afiar-mo'], [1, 4, 'pilha-sucata'], [18, 4, 'balde-tempera'], [5, 7, 'rolos-corda'], [14, 7, 'balde-agua']],
          },
          { nome: 'depósito de madeira', r: [1, 9, 5, 12], piso: TERRA, moveis: [[1, 9, 'tabuas-empilhadas'], [5, 9, 'rodas-empilhadas'], [1, 12, 'andaime'], [5, 12, 'pilha-lenha']] },
          { nome: 'móveis prontos', r: [15, 9, 18, 12], piso: TABUA_RUIVA, moveis: [[18, 9, 'comoda'], [18, 12, 'bau-viajante'], [15, 12, 'estante']] },
        ],
      },
      {
        nome: 'a casa do carpinteiro',
        w: 20,
        h: 14,
        parede: '#d8b878',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala da mesa grande', r: [1, 1, 18, 5], piso: TABUA_ESCURA, moveis: [[1, 1, 'estante'], [5, 1, 'larario'], [9, 3, 'mesa-comprida'], [10, 3, 'mesa-comprida'], [9, 4, 'banco-comprido'], [10, 4, 'banco-comprido'], [18, 5, 'braseiro'], [1, 5, 'pilha-lenha'], [13, 1, 'cesto-roupa'], [8, 1, 'pilha-almofadas'], [18, 2, 'lampada-bronze'], [7, 5, 'vaso-grande']] },
          { nome: 'quarto', r: [1, 7, 9, 12], piso: TABUA, moveis: [[1, 7, 'cama-grande'], [4, 7, 'comoda'], [9, 7, 'bau-remendado'], [1, 12, 'cesto-roupa'], [9, 12, 'espelho-bronze'], [5, 9, 'tapete'], [4, 12, 'pilha-almofadas'], [7, 7, 'castical']] },
          { nome: 'quarto das crianças', r: [11, 7, 18, 12], piso: TABUA_CLARA, moveis: [[11, 7, 'bercinho'], [18, 7, 'cama-crianca'], [18, 12, 'prateleira-miniaturas'], [11, 12, 'cesto-brinquedos'], [14, 9, 'tapete'], [14, 12, 'pilha-almofadas'], [16, 7, 'caixa-musica']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 7 }],
    sentar: [{ andar: 0, x: 13, y: 9 }, { andar: 1, x: 9, y: 4 }],
    mover: { 'dentro-carpintaria': { andar: 0, x: 13, y: 10 } },
    olhar: [
      { andar: 0, x: 10, y: 2, texto: 'As bancadas da serra. O chão em volta é um tapete de serragem fofa. As crianças da rua vêm pegar para fazer cama de gato.' },
      { andar: 0, x: 14, y: 2, texto: 'O torno de pé. O carpinteiro pedala e a madeira gira, e de dentro dela sai uma perna de cadeira, um pião, um cabo de vassoura.' },
      { andar: 0, x: 6, y: 5, texto: 'Na mesa do meio, uma cadeira pela metade. Ela tem um encosto alto e um desenho entalhado: três estrelas. A encomenda é do Mestre Lino, para quando a escola abrir.' },
      { andar: 0, x: 16, y: 11, texto: 'Os móveis prontos esperando o dono: uma cômoda, um baú de viagem, uma estante. Todos com o nome riscado embaixo, onde ninguém vê.' },
      { andar: 0, x: 3, y: 11, texto: 'O depósito de madeira. Cada tábua tem uma marca a carvão: de onde veio. Uma delas diz: NAVIO VELHO DE ÓSTIA. Cheira a mar até hoje.' },
      { andar: 1, x: 12, y: 3, texto: 'A mesa grande da sala, feita pelo carpinteiro. Cabem doze pessoas. Moram quatro. Ele diz que mesa grande chama visita.' },
      { andar: 1, x: 17, y: 11, texto: 'Miniaturas de madeira na prateleira das crianças: uma biga, um navio, um Coliseu inteiro com as portinhas que abrem.' },
      { andar: 0, x: 2, y: 2, texto: 'Entre as tábuas empilhadas, uma chave antiga de ferro, presa num prego. É a chave da fechadura do banco da porta velha. Ainda abre. O quê, ninguém sabe.', escondida: true },
      {
        andar: 0, x: 16, y: 9, texto: '',
        abrir: { titulo: 'A cômoda pronta', tipo: 'gaveteiro', cor: '#a07040', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Bilhete do dono', icone: 'pagina', texto: 'Um bilhete: PARA A MINHA FILHA, QUANDO CASAR. O carpinteiro pôs uma flor de madeira dentro, de presente.' }] },
          { nome: 'gaveta do meio', itens: [] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Serragem', icone: 'folha', texto: 'Um pouco de serragem esquecida. Cheira a pinho.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 8, texto: '',
        abrir: { titulo: 'A cômoda do carpinteiro', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lápis de carpinteiro', icone: 'pagina', texto: 'Um lápis grosso e chato, que não rola da bancada. O carpinteiro tem doze. Sempre perde onze.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Desenho da casa', icone: 'quadro', texto: 'O desenho de uma casa no campo, com um quintal e uma árvore. Embaixo: QUANDO AS CRIANÇAS CRESCEREM.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Fechadura velha', icone: 'cadeado', texto: 'Uma fechadura enferrujada, sem chave. É a irmã da que está no banco da porta velha.' }] },
        ] },
      },
    ],
  },

  // O ESTÁBULO DAS MULAS: embaixo a entrada, as baias, a sala dos arreios e o quarto do tratador; em cima o
  // palheiro, o quartinho do menino que cuida das mulas e o galinheiro
  estabulo: {
    porta: 10,
    parede: '#b89a70',
    escadas: [{ x: 17, y: 1, de: 0, ate: 1, tipo: 'escada-pintor' }],
    andares: [
      {
        nome: 'o estábulo',
        w: 20,
        h: 14,
        parede: '#8a6a48',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'entrada', r: [7, 9, 13, 12], piso: PALHA_FENO, moveis: [[7, 9, 'sela'], [13, 9, 'arreios'], [7, 12, 'balde-aveia'], [13, 12, 'escova-cavalo']] },
          {
            nome: 'baias',
            r: [1, 1, 18, 7],
            piso: PALHA,
            moveis: [[1, 1, 'baia-mula'], [2, 1, 'baia-mula'], [5, 1, 'baia-mula'], [6, 1, 'baia-mula'], [13, 1, 'baia-corrida'], [14, 1, 'baia-corrida'], [1, 7, 'cocho'], [18, 7, 'feno'], [9, 4, 'cocho-boi'], [13, 6, 'esteira'], [5, 5, 'cocho'], [8, 7, 'sela'], [9, 1, 'arreios'], [1, 4, 'escova-cavalo'], [18, 4, 'pilha-lenha'], [11, 1, 'balde-agua'], [5, 7, 'saco-milho']],
          },
          { nome: 'sala dos arreios', r: [1, 9, 5, 12], piso: TABUA_VELHA, moveis: [[1, 9, 'arreios'], [5, 9, 'chicote-parede'], [1, 12, 'graxa-rodas'], [5, 12, 'sela']] },
          { nome: 'quarto do tratador', r: [15, 9, 18, 12], piso: TERRA, moveis: [[18, 9, 'catre'], [18, 12, 'bau-remendado'], [15, 12, 'lamparina-pendurada']] },
        ],
      },
      {
        nome: 'o palheiro',
        w: 20,
        h: 14,
        parede: '#9a7a50',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'palheiro', r: [1, 1, 18, 7], piso: PALHA_FENO, moveis: [[1, 1, 'feno'], [2, 1, 'feno'], [3, 1, 'feno'], [8, 1, 'sacos-grao'], [12, 1, 'feno-mercado'], [1, 7, 'feno'], [9, 4, 'ninho-palha'], [18, 7, 'rolos-corda'], [14, 5, 'esteira'], [5, 5, 'cocho'], [11, 7, 'balde-aveia'], [1, 4, 'sela'], [18, 4, 'arreios'], [8, 7, 'escova-cavalo'], [5, 1, 'pilha-lenha'], [10, 1, 'balde-agua'], [14, 1, 'saco-milho']] },
          { nome: 'quartinho do menino das mulas', r: [1, 9, 8, 12], piso: TABUA, moveis: [[1, 9, 'cama-palha'], [8, 9, 'bau-remendado'], [1, 12, 'lanterna-reserva'], [8, 12, 'pilha-almofadas'], [5, 10, 'tapete']] },
          { nome: 'galinheiro', r: [10, 9, 18, 12], piso: TERRA, moveis: [[18, 9, 'gaiola-galinhas'], [10, 12, 'saco-milho'], [18, 12, 'ninho-palha'], [10, 9, 'balde-aveia'], [14, 11, 'esteira'], [12, 9, 'poleiro']] },
        ],
        semPorta: [[1, 2]],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 9 }, { andar: 0, x: 18, y: 9 }],
    mover: { 'dentro-estabulo': { andar: 0, x: 2, y: 2 } },
    olhar: [
      { andar: 0, x: 6, y: 2, texto: 'As baias das mulas. Cada uma tem o nome pintado na porta: TEIMOSA, MAIS TEIMOSA, A PIOR e DOCINHO. A Docinho é a que morde.' },
      { andar: 0, x: 14, y: 2, texto: 'Duas baias mais limpas, com palha nova. São para os cavalos de corrida que passam a noite aqui antes de ir para o Circo. As mulas olham com inveja.' },
      { andar: 0, x: 9, y: 5, texto: 'O cocho grande, onde todas comem juntas. Tem marcas de dente na borda. As mulas brigam pela comida e fazem as pazes logo depois.' },
      { andar: 0, x: 3, y: 10, texto: 'A sala dos arreios. Tudo pendurado em ordem, do maior para o menor. O tratador é bagunceiro com tudo, menos com isso.' },
      { andar: 0, x: 16, y: 10, texto: 'O quarto do tratador. Ele dorme aqui embaixo para ouvir as mulas de noite. Diz que elas conversam. E que falam mal dele.' },
      { andar: 1, x: 6, y: 4, texto: 'O palheiro. O feno espeta, mas é quentinho. Do buraco do chão dá para ver as mulas lá embaixo, mastigando devagar.' },
      { andar: 1, x: 4, y: 10, texto: 'O quartinho do menino que cuida das mulas. Ele tem uma lanterna, um baú e uma mula de madeira que ele mesmo entalhou. Ficou parecendo um cachorro.' },
      { andar: 1, x: 14, y: 10, texto: 'O galinheiro. As galinhas dormem num poleiro em cima das mulas, porque é mais quente. As mulas não gostam nada disso.' },
      { andar: 1, x: 2, y: 2, texto: 'No meio do feno, um ninho com três ovos de ouro pintado. Uma brincadeira de alguém. Ou não.', escondida: true },
      {
        andar: 0, x: 17, y: 12, texto: '',
        abrir: { titulo: 'O baú do tratador', tipo: 'bau', partes: [
          { nome: 'em cima', itens: [{ nome: 'Escova', icone: 'mao', texto: 'Uma escova de mula, a preferida da Docinho. Ela só deixa escovar com essa.' }, { nome: 'Cenouras', icone: 'tomate', texto: 'Cenouras guardadas para subornar as mulas nos dias difíceis.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Ferradura de prata', icone: 'ancora', texto: 'Uma ferradura pintada de prata. Diz o tratador que é da primeira mula dele, que carregou pedra para o Coliseu.' }] },
        ] },
      },
      {
        andar: 1, x: 7, y: 10, texto: '',
        abrir: { titulo: 'O baú do menino', tipo: 'bau', cor: '#7a5a3a', partes: [
          { nome: 'em cima', itens: [{ nome: 'Mula de madeira', icone: 'cavalo', texto: 'A mula de madeira que parece cachorro. O menino diz que é uma mula muito especial.' }] },
          { nome: 'no fundo', itens: [{ nome: 'Moedas', icone: 'moeda', texto: 'Cinco moedas embrulhadas num pano. Ele está juntando para comprar uma mula só dele.' }] },
        ] },
      },
    ],
  },

  // OS CANOS DE CHUMBO DO PLÚMBIO: embaixo o balcão, a oficina dos fornos e dos canos, o depósito do chumbo e a
  // sala onde se grava o nome de cada cano; em cima a casa do Plúmbio, com a sala dos mapas da água
  'oficina-canos': {
    porta: 10,
    parede: '#cfc8bc',
    escadas: [{ x: 16, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'a oficina',
        w: 20,
        h: 14,
        parede: '#6e6c6a',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'balcão', r: [7, 9, 13, 12], piso: PEDRA, moveis: [[7, 9, 'balcao'], [13, 9, 'pilha-canos'], [7, 12, 'balanca-ferro'], [13, 12, 'registro-saidas']] },
          {
            nome: 'oficina dos canos',
            r: [1, 1, 18, 7],
            piso: PEDRA_CHUMBO,
            moveis: [[1, 1, 'forno-chumbo'], [2, 1, 'forno-chumbo'], [6, 1, 'canos-parede'], [7, 1, 'canos-parede'], [11, 1, 'cano-chumbo'], [14, 1, 'ferramentas-encanador'], [18, 1, 'balde-piche'], [6, 4, 'bancada-canos'], [1, 7, 'moldes-areia'], [18, 7, 'pilha-canos'], [10, 5, 'mesa-mapa'], [14, 6, 'esteira'], [5, 7, 'nivel-agua'], [1, 4, 'canos'], [18, 4, 'balde-agua'], [8, 7, 'medidor-agua'], [12, 7, 'nivel-agua']],
          },
          { nome: 'depósito do chumbo', r: [1, 9, 5, 12], piso: TERRA_ESCURA, moveis: [[1, 9, 'lingotes'], [5, 9, 'barras-bronze'], [1, 12, 'cadinho'], [5, 12, 'balde-agua']] },
          { nome: 'sala dos nomes', r: [15, 9, 18, 12], piso: TABUA_CINZA, moveis: [[18, 9, 'estante-contas'], [18, 12, 'mesa-selos'], [15, 12, 'arquivo-gaveteiro']] },
        ],
      },
      {
        nome: 'a casa do Plúmbio',
        w: 20,
        h: 14,
        parede: '#cfc8bc',
        paredeEstilo: 'reboco',
        comodos: [
          { nome: 'sala dos mapas da água', r: [1, 1, 10, 12], piso: LADRILHO_AZUL, moveis: [[1, 1, 'mapa-canos'], [2, 1, 'mapa-canos'], [6, 1, 'estante'], [10, 1, 'pilha-mapas'], [5, 6, 'mesa-mapa'], [1, 12, 'nivel-agua'], [10, 12, 'larario'], [1, 8, 'arquivo-processos'], [6, 10, 'bancada-canos'], [9, 5, 'esteira'], [1, 4, 'medidor-agua'], [4, 12, 'canos'], [10, 7, 'pilha-canos'], [7, 12, 'balde-agua'], [4, 1, 'cano-chumbo'], [8, 1, 'canos-parede'], [1, 6, 'ferramentas-encanador'], [1, 10, 'balde-agua']] },
          { nome: 'quarto', r: [12, 1, 18, 5], piso: TABUA, moveis: [[12, 1, 'cama'], [14, 1, 'comoda'], [18, 1, 'bau-remendado'], [18, 5, 'espelho-bronze'], [12, 5, 'cesto-roupa'], [15, 3, 'tapete-azul']] },
          { nome: 'cozinha', r: [12, 7, 18, 12], piso: LADRILHO, moveis: [[12, 7, 'fogareiro'], [14, 7, 'panelas-penduradas'], [18, 7, 'despensa'], [15, 11, 'mesa-familia'], [12, 12, 'barril'], [18, 12, 'tanque-agua']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 12, y: 1 }],
    mover: { 'dentro-oficina-canos': { andar: 0, x: 6, y: 5 } },
    olhar: [
      { andar: 0, x: 2, y: 2, texto: 'Os fornos de derreter chumbo. O chumbo vira um líquido prateado que parece água. O Plúmbio avisa: não encosta, e não respira em cima.' },
      { andar: 0, x: 2, y: 6, texto: 'Os moldes de areia, compridos, onde o chumbo derretido vira folha. Depois a folha é enrolada e vira cano. Assim a água chega em Roma.' },
      { andar: 0, x: 11, y: 2, texto: 'Um cano de chumbo pronto, comprido como dois homens. Gravado nele: SENADO. É o cano mais grosso. O do Senado sempre é.' },
      { andar: 0, x: 16, y: 11, texto: 'A sala dos nomes. Cada cano ganha uma placa com o nome do dono. Na gaveta, as placas velhas de quem não paga mais a água: muitas da Baixada.' },
      { andar: 0, x: 10, y: 10, texto: 'O balcão do Plúmbio. Uma balança de ferro para pesar o chumbo e um livro onde cada cano vendido é anotado. A letra dele é toda torta, como cano.' },
      { andar: 1, x: 3, y: 2, texto: 'Os mapas da água de Roma, desenhados pelo Plúmbio. Cada cano que ele fez tem um pontinho vermelho. A cidade inteira está cheia de pontinhos.' },
      { andar: 1, x: 5, y: 7, texto: 'Na mesa dos mapas, um cano novo desenhado a lápis, saindo do Castelo da Água direto para o Ludus. Do lado: QUEM PEDIU? NINGUÉM ASSINOU.' },
      { andar: 1, x: 15, y: 10, texto: 'A cozinha do Plúmbio. A água sai de um cano dele mesmo, numa bica de bronze. Ele bebe e diz: ESSA É DA BOA.' },
      { andar: 0, x: 17, y: 2, texto: 'Atrás do balde de piche, um pedaço de cano com um nome raspado. Dá para ler, com esforço: CASA DA LÍVIA. O cano foi cortado.', escondida: true },
      {
        andar: 0, x: 15, y: 11, texto: '',
        abrir: { titulo: 'O arquivo das placas', tipo: 'gaveteiro', cor: '#5a5856', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Placa do Ludus', icone: 'etiqueta', texto: 'Uma placa de cano: LUDUS. Raspada e escrita de novo três vezes. Alguém quer muito que a água chegue lá.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Placas cortadas', icone: 'etiqueta', texto: 'Placas de casas que perderam a água. Ínsula Rachada, Ínsula Escura, Escola do Mestre Lino.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Selo da Lei', icone: 'cadeado', texto: 'Um selo de cera da Lei, usado para fechar canos. Este nunca foi usado. O Plúmbio diz que perdeu.' }] },
        ] },
      },
      {
        andar: 1, x: 14, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Plúmbio', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Luvas grossas', icone: 'mao', texto: 'Luvas grossas de couro, com furinhos de gota de chumbo queimado.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Medalha', icone: 'trofeu', texto: 'Uma medalha de bronze: MELHOR CANO DE ROMA. Foi o próprio Plúmbio quem mandou fazer.' }] },
        ] },
      },
      {
        andar: 1, x: 17, y: 8, texto: '',
        abrir: { titulo: 'A despensa do Plúmbio', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão do moinho', icone: 'saco', texto: 'Um pão feito com a farinha do Moinho da Ceres. Macio, por causa da água do aqueduto.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Água', icone: 'gota', texto: 'Uma jarra de água da bica. O Plúmbio diz que é a melhor bebida do mundo. Para ele, é.' }] },
        ] },
      },
    ],
  },

  // A CASA DO AQUÁRIO CAIO, o fiscal da água: embaixo a recepção, a sala do mapa dos canos, o laboratório das
  // amostras e o arquivo; em cima onde o Caio mora e a sala dos canos secretos
  'casa-aquario': {
    porta: 9,
    parede: '#e2dccc',
    escadas: [{ x: 14, y: 1, de: 0, ate: 1 }],
    andares: [
      {
        nome: 'o escritório da água',
        w: 18,
        h: 14,
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'recepção', r: [6, 9, 12, 12], piso: LADRILHO_AZUL, moveis: [[6, 9, 'mesa-registro'], [12, 9, 'banco-espera'], [6, 12, 'vaso-grande'], [12, 12, 'relogio-agua']] },
          {
            nome: 'sala do mapa',
            r: [1, 1, 16, 7],
            piso: MOSAICO_AGUA,
            moveis: [[4, 1, 'mapa-canos'], [5, 1, 'mapa-canos'], [9, 1, 'pilha-mapas'], [12, 1, 'arquivo-gaveteiro'], [16, 1, 'estante'], [8, 4, 'mesa-mapa'], [1, 7, 'jarras-amostra'], [16, 7, 'nivel-agua'], [12, 6, 'tapete-azul'], [4, 5, 'mesa-leitura'], [1, 3, 'caixote-livros'], [7, 7, 'lamparina-copista'], [16, 4, 'rolos-pergaminho'], [1, 1, 'prateleira-tinteiros'], [7, 1, 'livros-chao']],
          },
          { nome: 'laboratório das amostras', r: [1, 9, 4, 12], piso: LADRILHO_VERDE, moveis: [[1, 9, 'bacia-amostras'], [4, 9, 'prateleira-vidrinhos'], [1, 12, 'jarras-amostra'], [4, 12, 'lupa-pe']] },
          { nome: 'arquivo', r: [14, 9, 16, 12], piso: TABUA_CINZA, moveis: [[16, 9, 'arquivo-processos'], [16, 12, 'caixote-livros'], [14, 12, 'pilha-rolos']] },
        ],
      },
      {
        nome: 'onde o Caio mora',
        w: 18,
        h: 14,
        parede: '#d8e0e0',
        paredeEstilo: 'afresco',
        comodos: [
          { nome: 'quarto', r: [1, 1, 8, 6], piso: TABUA_CLARA, moveis: [[1, 1, 'cama-aquario'], [4, 1, 'comoda'], [8, 1, 'estante'], [1, 6, 'bau-remendado'], [8, 6, 'medidor-agua'], [5, 3, 'banco'], [6, 1, 'lamparina-pendurada']] },
          { nome: 'sala', r: [10, 1, 16, 6], piso: MOSAICO, moveis: [[10, 1, 'larario'], [16, 1, 'vaso-papiro'], [12, 4, 'mesa'], [16, 6, 'braseiro'], [10, 6, 'tanque-agua']] },
          { nome: 'sala dos canos secretos', r: [1, 8, 16, 12], piso: TABUA_ESCURA, moveis: [[1, 8, 'mesa-calculos'], [8, 8, 'mapa-galerias'], [16, 8, 'pilha-mapas'], [1, 12, 'esbocos-chao'], [16, 12, 'lanterna-reserva'], [8, 10, 'esteira'], [12, 10, 'bancada-canos'], [5, 12, 'canos'], [10, 12, 'pilha-canos'], [11, 8, 'ferramentas-encanador'], [13, 12, 'balde-agua'], [6, 8, 'mapa-canos']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 1 }],
    sentar: [{ andar: 0, x: 12, y: 9 }],
    mover: { 'dentro-casa-aquario': { andar: 0, x: 4, y: 2 } },
    olhar: [
      { andar: 0, x: 9, y: 10, texto: 'A recepção do fiscal da água. Quem tem queixa de cano senta e espera. O relógio de água pinga as horas. A fila é sempre comprida.' },
      { andar: 0, x: 8, y: 5, texto: 'A mesa do mapa, com pedrinhas coloridas marcando onde falta água. Quase todas as pedrinhas vermelhas estão na Baixada.' },
      { andar: 0, x: 2, y: 10, texto: 'O laboratório das amostras. Potinhos de água de cada fonte de Roma, com etiqueta. A da fonte do leão sem nariz tem um girino dentro. Está vivo.' },
      { andar: 0, x: 15, y: 10, texto: 'O arquivo do fiscal. Cada queixa de cano tem um rolo. O rolo da Ínsula Rachada é o mais grosso.' },
      { andar: 1, x: 3, y: 2, texto: 'O quarto do Caio. A cama tem um canozinho do lado, com uma torneira, para ele beber água de noite sem levantar.' },
      { andar: 1, x: 8, y: 9, texto: 'O mapa das galerias embaixo de Roma, copiado com muito cuidado. Os canos da cidade passam por cima. Por baixo dos canos, tem outros caminhos.' },
      { andar: 1, x: 12, y: 5, texto: 'Na mesa da sala, uma xícara de água e uma carta pela metade para o Senado: OS CANOS DAS CASAS ESTÃO SECANDO. ALGUÉM VIROU A PLACA. O resto está em branco.' },
      { andar: 1, x: 15, y: 11, texto: 'Embaixo da lanterna, uma tabuinha com uma conta: QUANTA ÁGUA ENTRA NO CASTELO. QUANTA SAI. A diferença está circulada três vezes.', escondida: true },
      {
        andar: 0, x: 12, y: 2, texto: '',
        abrir: { titulo: 'O arquivo do fiscal', tipo: 'gaveteiro', cor: '#7a8a8a', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Queixas', icone: 'pagina', texto: 'Queixas de cano: NÃO CHEGA ÁGUA. CHEGA ÁGUA DEMAIS. CHEGA ÁGUA COM PEIXE.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Chave do castelo', icone: 'chave', texto: 'Uma cópia da chave do Castelo da Água. O Caio deveria ter devolvido. Não devolveu.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Ordem da Lei', icone: 'aviso', texto: 'Uma ordem da Lei: MENOS ÁGUA PARA AS CASAS, MAIS PARA AS TERMAS DO PALÁCIO. O Caio escreveu atrás: NÃO.' }] },
        ] },
      },
      {
        andar: 1, x: 4, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do Caio', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lupa', icone: 'lupa', texto: 'Uma lente de vidro para olhar a água bem de perto. O Caio diz que a água conta tudo, para quem olha direito.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho do castelo', icone: 'mapa', texto: 'Um desenho do Castelo da Água por dentro, com uma seta numa parede e a palavra: OCO?' }] },
        ] },
      },
    ],
  },

  // O MOINHO DA CERES: embaixo a entrada, a sala das mós (a roda d'água lá fora gira tudo), o depósito do trigo
  // e a sala da Ceres; no meio a sala dos sacos, o quarto e a cozinha; em cima o funil e a janela da roda
  moinho: {
    porta: 11,
    parede: '#e8dcc0',
    escadas: [{ x: 18, y: 1, de: 0, ate: 1 }, { x: 2, y: 1, de: 1, ate: 2 }],
    elevador: { x: 13, y: 10 },
    andares: [
      {
        nome: 'a sala das mós',
        w: 22,
        h: 15,
        parede: '#c8b484',
        paredeEstilo: 'tijolo',
        comodos: [
          { nome: 'entrada', r: [8, 10, 14, 13], piso: PALHA, moveis: [[8, 10, 'balanca-grande'], [14, 10, 'sacos-moinho'], [8, 13, 'carrinho-terra'], [14, 13, 'cesto-trigo']] },
          {
            nome: 'sala das mós',
            r: [1, 1, 20, 8],
            piso: PEDRA,
            moveis: [[1, 1, 'modius'], [3, 3, 'mo-pedra'], [4, 3, 'mo-pedra'], [9, 1, 'engrenagem-moinho'], [10, 1, 'engrenagem-moinho'], [15, 4, 'peneira-grande'], [20, 1, 'pedra-afiar-mo'], [1, 8, 'sacos-farinha'], [20, 8, 'sacos-moinho'], [8, 6, 'sacos-grao'], [13, 8, 'balde-agua'], [5, 8, 'saco-milho'], [14, 1, 'anforas-trigo'], [20, 4, 'sacos-moinho'], [16, 8, 'sacos-farinha'], [6, 1, 'peneira-grande'], [1, 5, 'balde-agua'], [9, 8, 'sacos-grao'], [3, 1, 'saco-milho'], [12, 1, 'anforas-trigo'], [16, 1, 'sacos-moinho'], [1, 3, 'sacos-farinha']],
          },
          { nome: 'depósito do trigo', r: [1, 10, 6, 13], piso: TERRA, moveis: [[1, 10, 'anforas-trigo'], [6, 10, 'sacos-grao'], [1, 13, 'saco-milho'], [6, 13, 'cesto-trigo']] },
          { nome: 'sala da Ceres', r: [16, 10, 20, 13], piso: TABUA_CLARA, moveis: [[20, 10, 'escrivaninha'], [20, 13, 'estante-contas'], [16, 13, 'cofrinho']] },
        ],
      },
      {
        nome: 'os sacos',
        w: 22,
        h: 15,
        parede: '#a08a60',
        paredeEstilo: 'madeira',
        comodos: [
          { nome: 'sala dos sacos', r: [1, 1, 20, 8], piso: TABUA, moveis: [[5, 1, 'sacos-moinho'], [6, 1, 'sacos-moinho'], [7, 1, 'sacos-farinha'], [12, 1, 'roldana-farol'], [20, 8, 'rolos-corda'], [1, 8, 'peneira-grande'], [10, 5, 'mesa-massa'], [15, 6, 'barril'], [5, 6, 'sacos-grao'], [18, 5, 'mesa'], [8, 8, 'anforas-vinho'], [12, 8, 'tabuas-empilhadas'], [1, 4, 'saco-milho'], [15, 1, 'barris-vinho'], [20, 3, 'anforas-pontudas'], [17, 8, 'jarros-oleo'], [9, 1, 'barril'], [20, 1, 'sacos-grao'], [20, 5, 'anforas-vinho'], [1, 6, 'tabuas-empilhadas'], [3, 8, 'anforas-trigo']] },
          { nome: 'quarto da Ceres', r: [1, 10, 9, 13], piso: TABUA_RUIVA, moveis: [[1, 10, 'cama'], [9, 10, 'comoda'], [1, 13, 'bau-remendado'], [9, 13, 'espelho-bronze'], [5, 11, 'esteira'], [4, 13, 'cesto-paes']] },
          { nome: 'cozinha', r: [11, 10, 20, 13], piso: LADRILHO_PAO, moveis: [[20, 10, 'fogao'], [11, 10, 'despensa'], [20, 13, 'forno-pao'], [15, 12, 'mesa-familia'], [11, 13, 'tanque-agua'], [17, 10, 'cesto-paes']] },
        ],
      },
      {
        nome: 'o alto do moinho',
        w: 22,
        h: 15,
        parede: '#b8a888',
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'funil do trigo', r: [1, 1, 20, 7], piso: TABUA_ESCURA, moveis: [[8, 1, 'engrenagem-moinho'], [9, 1, 'engrenagens-parede'], [14, 1, 'sacos-grao'], [20, 1, 'cesto-trigo'], [20, 7, 'balde-agua'], [1, 7, 'ferramentas-parede'], [11, 4, 'roda-comporta'], [5, 5, 'mo-pedra'], [16, 5, 'esteira'], [8, 7, 'sacos-farinha'], [13, 7, 'peneira-grande'], [5, 1, 'saco-milho'], [17, 1, 'anforas-trigo'], [1, 4, 'sacos-moinho'], [20, 4, 'sacos-farinha'], [4, 7, 'peneira-grande'], [17, 7, 'balde-agua'], [11, 1, 'sacos-grao'], [6, 7, 'saco-milho']] },
          { nome: 'janela da roda', r: [1, 9, 20, 13], piso: PEDRA, moveis: [[1, 13, 'janela-arco'], [10, 13, 'janela-arco'], [20, 12, 'banco'], [20, 9, 'ninho-palha'], [1, 9, 'rolos-corda'], [10, 11, 'esteira'], [15, 11, 'mesa-oficina'], [6, 9, 'pilha-lenha'], [5, 13, 'pedra-afiar-mo'], [12, 9, 'caixa-parafusos'], [17, 9, 'serrotes-parede'], [13, 13, 'pilha-sucata'], [17, 13, 'balde-tempera'], [3, 9, 'ferramentas-parede'], [8, 9, 'tabuas-empilhadas']] },
        ],
      },
    ],
    camas: [{ andar: 1, x: 1, y: 10 }],
    sentar: [{ andar: 2, x: 20, y: 12 }],
    mover: { 'dentro-moinho': { andar: 0, x: 15, y: 5 } },
    olhar: [
      { andar: 0, x: 4, y: 4, texto: 'As duas mós de pedra, girando uma em cima da outra. O chão inteiro treme devagar. Quem fica muito tempo aqui sai andando no ritmo delas.' },
      { andar: 0, x: 10, y: 2, texto: 'As engrenagens de madeira que vêm da roda d’água lá de fora. Cada dente foi trocado muitas vezes. A Ceres sabe o barulho de cada um.' },
      { andar: 0, x: 11, y: 11, texto: 'A balança grande da entrada. Cada saco de trigo que chega é pesado, e cada saco de farinha que sai também. O que falta no meio, diz a Ceres, é o que os ratos comem.' },
      { andar: 0, x: 18, y: 11, texto: 'A sala da Ceres. As contas do moinho em tabuinhas, bem arrumadas. Do lado, um bilhete: FARINHA DE GRAÇA PARA A ÍNSULA DOS POMBOS. DE NOVO.' },
      { andar: 1, x: 12, y: 2, texto: 'A roldana que sobe os sacos do térreo até aqui. Quando a corda range, os meninos da rua gritam lá de baixo: SOBE!' },
      { andar: 1, x: 15, y: 11, texto: 'A cozinha da Ceres. Ela assa o próprio pão no forninho, com a primeira farinha do dia. Diz que é para provar. Come o pão inteiro.' },
      { andar: 2, x: 11, y: 5, texto: 'O funil por onde o trigo cai até as mós. Do alto do moinho, dá para ouvir a água do aqueduto correndo bem perto, por cima dos arcos.' },
      { andar: 2, x: 10, y: 12, texto: 'Pela janela se vê a roda d’água girando, toda molhada e verde de musgo. As gotas que voam dela fazem um arco-íris de manhã.' },
      { andar: 2, x: 19, y: 9, texto: 'No ninho de palha, perto da janela, uma pomba dorme em cima de um bilhete enrolado. O bilhete diz: A ÁGUA DAS CASAS ESTÁ SENDO DESVIADA. AVISA O FISCAL.', escondida: true },
      {
        andar: 0, x: 19, y: 13, texto: '',
        abrir: { titulo: 'A estante das contas', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Livro do moinho', icone: 'livro', texto: 'O livro do moinho, com o peso de cada saco desde que a Ceres era menina. As primeiras páginas são da letra do pai dela.' }] },
          { nome: 'no meio', itens: [{ nome: 'Espiga de ouro', icone: 'folha', texto: 'Uma espiga de trigo seca, pintada de dourado. É para a deusa da colheita, que tem o mesmo nome da Ceres.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Saquinho de farinha', icone: 'saco', texto: 'Um saquinho de farinha bem fina, com a etiqueta: PARA O PADEIRO DO FORNO VELHO. A DE SEMPRE.' }] },
        ] },
      },
      {
        andar: 1, x: 8, y: 11, texto: '',
        abrir: { titulo: 'A cômoda da Ceres', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Lenço de cabeça', icone: 'capa', texto: 'Lenços para segurar o cabelo e não encher de farinha. Não funciona. A Ceres vive branca.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Dente de engrenagem', icone: 'engrenagem', texto: 'Um dente de madeira da engrenagem, o primeiro que quebrou. Ela guardou como lembrança do dia em que aprendeu a consertar.' }] },
        ] },
      },
      {
        andar: 1, x: 12, y: 11, texto: '',
        abrir: { titulo: 'A despensa do moinho', tipo: 'despensa', partes: [
          { nome: 'prateleira de cima', itens: [{ nome: 'Pão da manhã', icone: 'saco', texto: 'Metade do pão que a Ceres assou hoje. A outra metade já foi.' }] },
          { nome: 'prateleira de baixo', itens: [{ nome: 'Ovos', icone: 'gota', texto: 'Ovos das galinhas do estábulo, trocados por farinha.' }, { nome: 'Queijo', icone: 'gota', texto: 'Um queijinho fresco embrulhado em folha.' }] },
        ] },
      },
    ],
  },

  // O CASTELO DA ÁGUA: embaixo a entrada, a sala do tanque que divide a água em três, a sala das comportas e a
  // casa da guarda; no meio a galeria dos três canos (fontes, termas, casas); em cima a sala do engenheiro,
  // o quarto do guarda-água e o terraço de onde se vê o aqueduto
  'castelo-agua': {
    porta: 13,
    parede: '#e4ded0',
    escadas: [{ x: 21, y: 1, de: 0, ate: 1 }, { x: 3, y: 1, de: 1, ate: 2 }],
    elevador: { x: 14, y: 13 },
    andares: [
      {
        nome: 'o tanque',
        w: 26,
        h: 18,
        paredeEstilo: 'pedra',
        comodos: [
          { nome: 'entrada', r: [9, 13, 17, 16], piso: PEDRA, moveis: [[9, 13, 'registro-saidas'], [17, 13, 'banco-espera'], [9, 16, 'balde-agua-guarda'], [17, 16, 'lampada-azul'], [13, 15, 'tapete-azul'], [11, 13, 'tocheiro']] },
          {
            nome: 'sala do tanque',
            r: [1, 1, 24, 11],
            piso: MOSAICO_FUNDO,
            moveis: [
              [10, 4, 'tanque-divisor'], [11, 4, 'tanque-divisor'], [12, 4, 'tanque-divisor'], [13, 4, 'tanque-divisor'], [10, 5, 'tanque-divisor'], [11, 5, 'tanque-divisor'], [12, 5, 'tanque-divisor'], [13, 5, 'tanque-divisor'],
              [16, 4, 'medidor-agua'], [1, 1, 'canos-saida'], [2, 1, 'canos-saida'], [23, 1, 'canos-saida'], [24, 1, 'canos-saida'], [6, 8, 'roda-comporta'], [18, 8, 'roda-comporta'], [1, 11, 'cano-chumbo'], [24, 11, 'ferramentas-aguadeiro'], [11, 11, 'jarros-perfume'], [1, 6, 'pilha-toalhas'], [24, 6, 'ganchos-toalha'], [7, 1, 'balde-agua'], [15, 11, 'sabao-cinza'], [14, 1, 'toalhas-termas'], [7, 11, 'banco-banho'], [19, 11, 'jarros-oleo'], [10, 1, 'unguentos-termas'], [17, 1, 'sandalias-banho'], [4, 1, 'jarros-perfume'], [12, 1, 'pilha-toalhas'], [19, 1, 'ganchos-toalha'], [1, 3, 'balde-agua'], [24, 3, 'sabao-cinza'], [1, 8, 'toalhas-termas'], [24, 8, 'banco-banho'], [9, 11, 'jarros-oleo'], [17, 11, 'unguentos-termas'], [20, 5, 'esteira'],
            ],
          },
          { nome: 'sala das comportas', r: [1, 13, 7, 16], piso: PEDRA_AZUL, moveis: [[1, 13, 'roda-comporta'], [7, 13, 'roda-comporta'], [1, 16, 'mapa-canos'], [7, 16, 'nivel-agua']] },
          { nome: 'casa da guarda', r: [19, 13, 24, 16], piso: PEDRA_ESCURA, moveis: [[24, 13, 'catre-guarda'], [24, 16, 'escudo-guarda'], [19, 16, 'lancas-posto'], [21, 16, 'vaso-grande']] },
        ],
      },
      {
        nome: 'a galeria dos canos',
        w: 26,
        h: 18,
        parede: '#c8d8d8',
        paredeEstilo: 'azulejo',
        comodos: [
          { nome: 'galeria', r: [1, 1, 24, 4], piso: LADRILHO_AZUL, moveis: [[8, 1, 'canos-parede'], [14, 1, 'canos-parede'], [24, 4, 'balde-agua'], [12, 2, 'tapete'], [17, 3, 'tapete-azul'], [1, 4, 'banco-espera'], [6, 4, 'vaso-papiro'], [24, 1, 'cesto-flores'], [9, 4, 'castical'], [14, 4, 'lampada-bronze'], [18, 1, 'vaso-grande'], [19, 4, 'banco']] },
          { nome: 'cano das fontes', r: [1, 6, 7, 16], piso: MOSAICO_AGUA, moveis: [[1, 6, 'canos-saida'], [7, 6, 'medidor-agua'], [1, 16, 'tanque-agua'], [7, 16, 'ferramentas-encanador'], [3, 10, 'mesa-mapa'], [6, 12, 'esteira'], [7, 9, 'nivel-agua'], [1, 13, 'canos-parede'], [4, 16, 'canos'], [1, 9, 'pilha-canos'], [1, 11, 'balde-agua']] },
          { nome: 'cano das termas', r: [9, 6, 16, 16], piso: MOSAICO_VERDE, moveis: [[9, 6, 'canos-saida'], [16, 6, 'medidor-agua'], [9, 16, 'toalhas-termas'], [16, 16, 'tanque-frio'], [12, 11, 'roda-comporta'], [12, 7, 'esteira'], [16, 10, 'sabao-cinza'], [9, 10, 'banco-banho'], [9, 13, 'jarros-oleo'], [16, 13, 'unguentos-termas'], [12, 16, 'sandalias-banho'], [14, 6, 'jarros-perfume'], [9, 8, 'pilha-toalhas']] },
          { nome: 'cano das casas', r: [18, 6, 24, 16], piso: PEDRA_RACHADA, moveis: [[18, 6, 'canos-saida'], [24, 6, 'medidor-agua'], [24, 16, 'balde-rachada'], [18, 16, 'roda-comporta'], [21, 10, 'esteira'], [21, 14, 'bancada-canos'], [18, 12, 'cano-chumbo'], [24, 12, 'nivel-agua'], [18, 9, 'canos-parede'], [24, 9, 'canos'], [18, 14, 'pilha-canos']] },
        ],
        semPorta: [[1, 2], [2, 3]],
      },
      {
        nome: 'o mirante do aqueduto',
        w: 26,
        h: 18,
        parede: '#ece4d4',
        paredeEstilo: 'marmore',
        comodos: [
          { nome: 'sala do engenheiro', r: [1, 1, 12, 8], piso: MARMORE, moveis: [[6, 1, 'mesa-calculos'], [9, 1, 'estante'], [12, 1, 'compassos'], [1, 8, 'pilha-mapas'], [12, 8, 'globo-celeste'], [7, 5, 'banco-desenhista'], [3, 5, 'banco'], [8, 8, 'castical'], [4, 8, 'cesto-roupa'], [1, 3, 'pilha-almofadas'], [1, 1, 'lampada-bronze'], [1, 5, 'vaso-grande'], [12, 6, 'lamparina-pendurada']] },
          { nome: 'quarto do guarda-água', r: [14, 1, 24, 8], piso: TABUA, moveis: [[24, 1, 'cama'], [20, 1, 'comoda'], [24, 8, 'bau-viajante'], [14, 8, 'lamparina-pendurada'], [14, 1, 'espelho-bronze'], [19, 4, 'esteira'], [16, 5, 'bancada-canos'], [17, 1, 'cano-chumbo'], [24, 4, 'medidor-agua'], [17, 8, 'nivel-agua'], [21, 8, 'canos'], [22, 1, 'pilha-canos'], [14, 6, 'ferramentas-encanador']] },
          { nome: 'terraço', r: [1, 10, 24, 16], piso: PEDRA, moveis: [[1, 16, 'janela-arco'], [8, 16, 'janela-arco'], [16, 16, 'janela-arco'], [24, 16, 'janela-arco'], [12, 13, 'banco-marmore'], [1, 10, 'vasos-mudas'], [24, 10, 'vaso-oliveira'], [19, 12, 'mesa-flores'], [5, 12, 'varal-lencois'], [9, 12, 'banco'], [15, 10, 'vaso-girassol'], [20, 16, 'regador-mudas'], [12, 10, 'ferramentas-jardim'], [1, 13, 'cesto-flores'], [24, 13, 'varal-dentro'], [4, 16, 'balde-agua'], [11, 16, 'cesto-ervas'], [21, 10, 'panos-secando'], [4, 10, 'vasos-mudas'], [8, 10, 'vaso-girassol'], [10, 10, 'regador-mudas'], [17, 10, 'ferramentas-jardim'], [6, 16, 'cesto-flores'], [13, 16, 'banco']] },
        ],
      },
    ],
    camas: [{ andar: 2, x: 24, y: 1 }, { andar: 0, x: 24, y: 13 }],
    sentar: [{ andar: 2, x: 12, y: 13 }, { andar: 0, x: 17, y: 13 }],
    mover: { 'dentro-castelo-agua': { andar: 0, x: 11, y: 6 } },
    olhar: [
      { andar: 0, x: 16, y: 5, texto: 'O medidor da água: uma régua de bronze dentro do tanque. Tem três marcas: CHEIO, BOM e PERIGO. A água está entre o BOM e o PERIGO.' },
      { andar: 0, x: 6, y: 7, texto: 'A roda da comporta das fontes. Girando para um lado, mais água para as fontes da cidade. Para o outro, menos. Ela está travada com uma corrente nova.' },
      { andar: 0, x: 18, y: 7, texto: 'A roda da comporta das casas. Alguém amarrou nela um pano vermelho, como quem marca um lugar. A roda está quase toda fechada.' },
      { andar: 0, x: 13, y: 14, texto: 'O registro das saídas: quanta água vai para cada lado, anotada todo dia. Os números das casas diminuem, semana após semana.' },
      { andar: 0, x: 22, y: 14, texto: 'A casa da guarda. Um catre, um escudo e um guarda que dorme mais do que vigia. Ele diz que a água não foge. Mas alguém mexe nela.' },
      { andar: 1, x: 4, y: 11, texto: 'O cano das fontes. A água corre forte, fazendo barulho de riacho. É a água que enche a boca do leão sem nariz, lá na Baixada.' },
      { andar: 1, x: 12, y: 9, texto: 'O cano das termas. Grosso e cheio, quase transbordando. Uma placa nova diz: TERMAS DO PALÁCIO. PRIORIDADE.' },
      { andar: 1, x: 21, y: 11, texto: 'O cano das casas. Quase seco. Encostando o ouvido dá para ouvir só um fiozinho de água, lá no fundo, como alguém sussurrando.' },
      { andar: 2, x: 6, y: 3, texto: 'A mesa de cálculos do engenheiro, cheia de contas e desenhos de canos. Num canto, uma esfera desenhada com canos saindo para todos os lados.' },
      { andar: 2, x: 12, y: 12, texto: 'Do terraço do Castelo se vê o aqueduto chegando dos montes, arco depois de arco, trazendo a água de longe. Lá embaixo, a Baixada inteira espera por ela.' },
      { andar: 2, x: 23, y: 7, texto: 'Embaixo do baú do guarda-água, uma placa de pedra arrancada da parede. Está escrito: CASAS. É a placa que alguém virou lá embaixo. A de lá é falsa.', escondida: true },
      {
        andar: 0, x: 2, y: 15, texto: '',
        abrir: { titulo: 'O armário das comportas', tipo: 'gaveteiro', cor: '#6a7a80', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Chave da comporta', icone: 'chave', texto: 'A chave grande das comportas. Está com um barbante novo e uma etiqueta: SÓ COM ORDEM DO PALÁCIO.' }] },
          { nome: 'gaveta do meio', itens: [{ nome: 'Ordem', icone: 'aviso', texto: 'Uma ordem para fechar mais um pouco o cano das casas. Sem assinatura. Só um selo com um olho.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Corrente', icone: 'corrente', texto: 'Um pedaço de corrente e um cadeado. O cadeado está aberto.' }] },
        ] },
      },
      {
        andar: 2, x: 9, y: 2, texto: '',
        abrir: { titulo: 'A estante do engenheiro', tipo: 'estante', partes: [
          { nome: 'em cima', itens: [{ nome: 'Planta do castelo', icone: 'mapa', texto: 'A planta do Castelo da Água. Tem um cômodo desenhado embaixo do tanque que não tem porta em lugar nenhum.' }] },
          { nome: 'no meio', itens: [{ nome: 'Compasso', icone: 'engrenagem', texto: 'Um compasso de bronze, enorme. Dá para desenhar um círculo do tamanho de uma roda.' }, { nome: 'Esquadro', icone: 'peca', texto: 'Um esquadro de madeira, com as medidas gastas de tanto usar.' }] },
          { nome: 'embaixo', itens: [{ nome: 'Diário do engenheiro', icone: 'livro', texto: 'O diário do primeiro engenheiro do aqueduto. A última página diz: A ÁGUA SABE O CAMINHO. NÃO DEIXEM MUDAR.' }] },
        ] },
      },
      {
        andar: 2, x: 20, y: 2, texto: '',
        abrir: { titulo: 'A cômoda do guarda-água', tipo: 'gaveteiro', partes: [
          { nome: 'gaveta de cima', itens: [{ nome: 'Apito', icone: 'som', texto: 'Um apito de bronze para avisar quando a água sobe demais. Nunca foi usado.' }] },
          { nome: 'gaveta de baixo', itens: [{ nome: 'Lanterna azul', icone: 'lanterna', texto: 'Uma lanterna de vidro azul, para ver a água de noite. A luz faz o tanque parecer o céu.' }] },
        ] },
      },
    ],
  },
};
