import type { Comodo, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';

/**
 * AS CASAS GRANDES DA BAIXADA, PRIMEIRA LEVA (10/12/2026, no jeito da casa da Lívia, que o Lucas aprovou: "a
 * casa ser tipo uma planta de um andar bem gigante, bem detalhada, vários quartos, uma sala... podia ter um
 * porão, um sótão"). Dez casas-loja romanas: a loja ou a oficina na frente (onde se entra da rua) e a casa da
 * família atrás, num andar só, bem grande; algumas com porão, outras com sótão, cada uma do jeito do dono.
 *
 * As regras que o Lucas tirou testando a casa da Lívia valem em todas (tests/casasGrandesBaixada1.test.ts):
 * corredor com 3 de largura, portas de 2 (3 no salão da frente e no corredor), nenhum cômodo com menos de 6
 * de chão de um lado ao outro, todo chão que parece de andar se anda e se alcança da porta da rua, nenhum
 * móvel encostado no outro só pela quina, o desenho do móvel do tamanho da pegada, um baú só por cômodo,
 * um tapete só por cômodo, nada de jardim dentro de casa e escada (não elevador) para o porão e o sótão.
 *
 * Tudo da casa antiga continua (as falas, o que tem dentro das gavetas, a cama e o assento), no lugar novo e
 * na mesma ordem (as falas novas ficam no fim da lista). As falas novas são RASCUNHO para o Lucas reescrever.
 *
 * Os móveis são escritos contados do canto do cômodo (para não errar a conta): [dx, dy, tipo] ou
 * [dx, dy, tipo, frente]. O dx negativo conta da parede da direita (-1 é a última coluna) e o dy negativo da
 * parede de baixo (-1 é a última linha).
 */

type R = [number, number, number, number];
type M = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
type Piso = Comodo['piso'];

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
const olhe = (andar: number, r: R, dx: number, dy: number, texto: string, mais: { escondida?: boolean; abrir?: NonNullable<Planta['olhar']>[number]['abrir'] } = {}) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, texto, ...mais };
};
const lugar = (andar: number, r: R, dx: number, dy: number) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y };
};

// ---------------------------------------------------------------- os pisos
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
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_AZUL = { tipo: 'pedra' as const, cor: '#9aa4a8', cor2: '#6a7a80' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_PAO = { tipo: 'ladrilho' as const, cor: '#c89a6a', cor2: '#f0e8d8' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#c8d8e0', cor2: '#3a7a9a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MOSAICO_FUNDO = { tipo: 'mosaico' as const, cor: '#2e6a86', cor2: '#e8f0ec' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e6d6b8', cor2: '#5a3a2a' };
const XADREZ_VERMELHO = { tipo: 'xadrez' as const, cor: '#c8b08a', cor2: '#9a5040' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a08a50' };

// ================================================================ A LAVANDERIA DA RUFINA
// Na frente o balcão das roupas, com a sala dos tanques de um lado, a sala dos varais do outro e a do sabão
// atrás; o corredor comprido no meio; no fundo a casa da Rufina: a cozinha (com o lavatório), a sala do
// altarzinho, a rouparia (com a escada do sótão), o quarto dela, a sala das roupas esquecidas e a sala de
// passar e remendar. Em cima, o sótão dos lençóis e a janela dos telhados.
const LV = {
  balcao: [15, 27, 28, 34] as R,
  corredor: [1, 16, 42, 18] as R,
  tanques: [1, 20, 13, 34] as R,
  sabao: [15, 20, 28, 25] as R,
  varais: [30, 20, 42, 34] as R,
  cozinha: [1, 8, 10, 14] as R,
  lavatorio: [1, 1, 10, 6] as R,
  sala: [12, 8, 23, 14] as R,
  rouparia: [12, 1, 23, 6] as R,
  quarto: [25, 8, 33, 14] as R,
  esquecidas: [35, 8, 42, 14] as R,
  passar: [25, 1, 42, 6] as R,
  sotao: [1, 1, 17, 8] as R,
  janela: [19, 1, 28, 8] as R,
};
const LAVANDERIA: Planta = {
  porta: 22,
  parede: '#e0d4bc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 12, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a lavanderia',
      w: 44,
      h: 36,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão das roupas: as trouxas esperando dono atrás, a prensa, o balcão no meio e o banco de esperar
        comodo('balcão das roupas', LV.balcao, PEDRA_AZUL, [
          [0, 0, 'cesto-roupa'], [1, 0, 'nichos-trouxas'], [3, 0, 'pilha-toalhas'], [10, 0, 'prensa-roupa'], [12, 0, 'cesto-roupa'], [13, 0, 'vaso-grande'],
          [5, 3, 'balcao'], [6, 2, 'banco'],
          [0, -1, 'vaso-grande'], [1, -1, 'banco-espera', 'norte'], [9, -1, 'placa-precos', 'norte'], [11, -1, 'banco-espera', 'norte'], [13, -1, 'balde-agua'],
          [4, 5, 'tapete'],
        ], { paredeEstilo: 'azulejo' }),
        // 1: o corredor comprido, da casa para a lavanderia
        comodo('corredor', LV.corredor, TABUA, [
          [0, 0, 'ganchos-toalha', 'leste'], [9, 0, 'lamparina-pendurada'], [23, 0, 'vaso-grande'], [32, 0, 'lamparina-pendurada'],
          [12, 2, 'banco-espera', 'norte'], [-1, 2, 'vaso-grande'],
          [23, 1, 'passadeira'],
        ]),
        // 2: a sala dos tanques: três fileiras de tanques com os banquinhos no meio, mais dois na parede, o
        // caldeirão da água quente e a lenha
        comodo('sala dos tanques', LV.tanques, LADRILHO_AZUL, [
          [0, 0, 'sabao-cinza'], [1, 0, 'balde-agua'], [9, 0, 'cesto-roupa'], [11, 0, 'caldeirao'], [12, 0, 'pilha-lenha'],
          [0, 3, 'tanque-lavar', 'leste'], [0, 7, 'tanque-lavar', 'leste'],
          [4, 4, 'tanque-lavar', 'sul'], [6, 4, 'banco', 'leste'], [7, 4, 'tanque-lavar', 'sul'],
          [4, 7, 'tanque-lavar', 'sul'], [6, 7, 'banco', 'leste'], [7, 7, 'tanque-lavar', 'sul'],
          [4, 10, 'tanque-lavar', 'sul'], [6, 10, 'banco', 'leste'], [7, 10, 'tanque-lavar', 'sul'],
          [12, 5, 'varal-roupa', 'oeste'],
          [2, -1, 'tanque-agua', 'norte'], [5, -1, 'balde-agua'], [9, -1, 'cesto-roupa'], [12, -1, 'tina-cal'],
        ], { paredeEstilo: 'azulejo' }),
        // 3: a sala do sabão (atrás do balcão): o caldeirão da gordura com cinza, a mesa de cortar as barras
        comodo('sala do sabão', LV.sabao, PEDRA, [
          [0, 0, 'pilha-lenha'], [1, 0, 'caldeirao'], [2, 0, 'fogareiro'], [9, 0, 'prateleira-vasos'], [12, 0, 'jarra-oleo'], [13, 0, 'tina-cal'],
          [9, 2, 'mesa-oficina'], [9, 3, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [1, -1, 'sabao-cinza', 'norte'], [11, -1, 'balde-agua', 'norte'], [12, -1, 'barril', 'norte'], [13, -1, 'pilha-lenha', 'norte'],
        ]),
        // 4: a sala dos varais: os lençóis em fila, a mesa de dobrar no meio, a escada de mão dos fios altos
        comodo('sala dos varais', LV.varais, PEDRA_AZUL, [
          [0, 0, 'cesto-roupa'], [1, 0, 'balde-agua'], [11, 0, 'escada-pintor'], [12, 0, 'pilha-toalhas'],
          [12, 3, 'ganchos-toalha', 'oeste'], [12, 8, 'janela-arco', 'oeste'],
          [1, 3, 'varal-roupa', 'sul'], [1, 6, 'varal-roupa', 'sul'], [1, 9, 'varal-roupa', 'sul'], [1, 12, 'varal-roupa', 'sul'],
          [9, 3, 'varal-roupa', 'sul'], [9, 6, 'varal-roupa', 'sul'], [9, 9, 'varal-roupa', 'sul'], [9, 12, 'varal-roupa', 'sul'],
          [5, 7, 'mesa-comprida'], [6, 8, 'banco', 'norte'],
          [0, -1, 'pilha-toalhas', 'norte'], [4, -1, 'prensa-roupa', 'norte'], [6, -1, 'banco-espera', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
          [4, 4, 'esteira'],
        ]),
        // 5: a cozinha (só um prato e três cadeiras)
        comodo('cozinha', LV.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'balcao-potes'], [6, 0, 'despensa'], [8, 0, 'panelas-penduradas'], [-1, 1, 'prateleira-vasos', 'oeste'],
          [0, 2, 'tanque-agua', 'leste'], [0, 5, 'pilha-lenha', 'leste'], [0, 6, 'barril', 'norte'],
          [4, 3, 'mesa-familia'], [4, 2, 'cadeira', 'sul'], [5, 2, 'cadeira', 'sul'], [4, 4, 'cadeira', 'norte'],
          [8, -1, 'cesto-legumes', 'norte'], [9, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 6: o lavatório (a latrina com água corrente, pela cozinha, como nas casas romanas)
        comodo('lavatório', LV.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [7, 0, 'tanque-agua'], [9, 0, 'pilha-toalhas'],
          [0, 2, 'balde-agua', 'leste'], [0, 3, 'ganchos-toalha', 'leste'],
          [3, 2, 'banco-banho', 'sul'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'jarros-perfume', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 7: a sala do altarzinho: o sofá, a mesinha, as roupas esperando ser dobradas
        comodo('sala', LV.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [8, 0, 'afresco'], [10, 0, 'comoda'],
          [0, 5, 'pilha-almofadas', 'leste'],
          [-1, 2, 'sofa', 'oeste'], [8, 3, 'mesa'], [7, 3, 'cadeira', 'leste'],
          [0, -1, 'braseiro', 'norte'], [8, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [7, 2, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e8d8c0' }),
        // 8: a rouparia (as roupas limpas da casa, o baú e a escada do sótão no canto)
        comodo('rouparia', LV.rouparia, TABUA_CLARA, [
          [2, 0, 'nichos-trouxas'], [4, 0, 'pilha-toalhas'], [7, 0, 'comoda'], [10, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado', 'leste'], [0, -1, 'cesto-esquecidos', 'norte'],
          [4, 2, 'mesa-costura'], [4, 3, 'banco', 'norte'],
          [8, -1, 'prensa-roupa', 'norte'],
        ]),
        // 9: o quarto da Rufina (a cama de uma pessoa só, a cômoda das moedas achadas, a estante)
        comodo('quarto da Rufina', LV.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'espelho-bronze'], [3, 0, 'comoda'], [6, 0, 'afresco'], [8, 0, 'vaso-girassol'],
          [0, 3, 'bau-remendado', 'leste'], [-1, 2, 'estante', 'oeste'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [-1, -1, 'cesto-roupa', 'norte'],
          [1, 2, 'tapete-azul'],
        ], { paredeEstilo: 'reboco', parede: '#e8d8c0' }),
        // 10: a sala das roupas esquecidas (as que ninguém veio buscar, dobradas como se o dono voltasse amanhã)
        comodo('sala das roupas esquecidas', LV.esquecidas, TABUA, [
          [0, 0, 'figurinos'], [1, 0, 'figurinos'], [6, 0, 'cesto-esquecidos'], [7, 0, 'espelho-vestiario'],
          [0, 3, 'nichos-trouxas', 'leste'], [-1, 3, 'malas-viajantes', 'oeste'],
          [3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 11: a sala de passar e remendar (as duas mesas, a pedra quente, as linhas e as agulhas)
        comodo('sala de passar e remendar', LV.passar, TABUA, [
          [0, 0, 'cesto-roupa'], [1, 0, 'novelos'], [3, 0, 'janela-arco'], [5, 0, 'rolos-fio'], [6, 0, 'agulhas-almofada'], [9, 0, 'tecidos-coloridos'], [10, 0, 'pilha-toalhas'], [13, 0, 'janela-arco'], [16, 0, 'comoda'],
          [-1, 2, 'panos-na-parede', 'oeste'],
          [4, 2, 'mesa-costura'], [4, 3, 'banco', 'norte'], [10, 2, 'mesa-costura'], [10, 3, 'banco', 'norte'],
          [0, -1, 'roca', 'norte'], [7, -1, 'prensa-roupa', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
      ],
      // a sala do sabão não abre nos varais; o lavatório só pela cozinha; o quarto só pelo corredor
      semPorta: [[3, 4], [6, 8], [7, 9], [9, 10], [9, 11]],
    },
    {
      // o SÓTÃO (pela escada da rouparia): os lençóis de inverno secando e a janela dos telhados
      nome: 'sótão',
      nivel: 1,
      w: 30,
      h: 10,
      parede: '#9a7a54',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão dos lençóis', LV.sotao, TABUA_VELHA, [
          [0, 0, 'cesto-roupa'], [1, 0, 'pilha-toalhas'], [4, 0, 'lamparina-pendurada'], [15, 0, 'caixas-velhas'], [16, 0, 'caixas-velhas'],
          [2, 3, 'varal-roupa', 'sul'], [2, 5, 'varal-roupa', 'sul'], [6, 3, 'varal-roupa', 'sul'], [6, 5, 'varal-roupa', 'sul'], [13, 3, 'varal-roupa', 'sul'], [13, 5, 'varal-roupa', 'sul'],
          [0, -1, 'balde-goteira', 'norte'], [4, -1, 'tabuas-empilhadas', 'norte'], [9, -1, 'bau-remendado', 'norte'], [-1, -1, 'cesto-esquecidos', 'norte'],
        ]),
        comodo('janela dos telhados', LV.janela, TABUA, [
          [1, 0, 'vasos-mudas'], [3, 0, 'janela-arco'], [6, 0, 'cesto-roupa'], [-1, 0, 'balde-goteira'],
          [4, 3, 'cadeira-balanco'], [5, 3, 'pilha-almofadas'],
          [-1, 3, 'varal-roupa', 'oeste'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [6, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'escada-pintor', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, LV.quarto, 0, 1)],
  sentar: [lugar(0, LV.tanques, 6, 4)],
  mover: { 'dentro-lavanderia': lugar(0, LV.balcao, 10, 0) },
  olhar: [
    olhe(0, LV.tanques, 4, 4, 'Os tanques de lavar, cheios de espuma cinza. A Rufina faz o sabão com cinza e gordura. Cheira mal no começo e bem no fim, igual a muita coisa.'),
    olhe(0, LV.balcao, 6, 3, 'O balcão das roupas. Cada trouxa tem um nó diferente, e a Rufina sabe de quem é cada nó sem olhar o nome.'),
    olhe(0, LV.varais, 1, 6, 'A sala dos varais. Os lençóis secando parecem velas de navio. Quando venta pela janela, a lavanderia inteira parece que vai sair navegando pela Baixada.'),
    olhe(0, LV.sala, 0, 0, 'O altarzinho da Rufina. Em vez de flor, um sabonete novo, todo mês. Ela diz que os deuses também gostam de coisa limpa.'),
    olhe(0, LV.passar, 4, 2, 'A mesa de passar. Uma pedra quente embrulhada num pano. A toga do Cobrador está aqui, branca, sem uma mancha. A Rufina passa ela de luva.'),
    olhe(0, LV.cozinha, 4, 3, 'A mesa da cozinha tem só um prato, mas três cadeiras. As outras duas são para a roupa que espera ser dobrada.'),
    olhe(0, LV.varais, 12, 3, 'Pendurada num gancho, escondida atrás das toalhas, uma túnica de soldado com um furo nas costas, bem remendado. Ninguém veio buscar.', { escondida: true }),
    olhe(0, LV.balcao, 1, 0, '', {
      abrir: { titulo: 'As roupas esperando dono', tipo: 'estante', cor: '#9a8a70', partes: [
        { nome: 'em cima', itens: [{ nome: 'Toga branca', icone: 'capa', texto: 'Uma toga de senador, dobrada. Tinha vinho no peito. Agora não tem mais. O senador nunca vai saber.' }] },
        { nome: 'no meio', itens: [{ nome: 'Túnica de lutador', icone: 'capa', texto: 'Uma túnica rasgada no ombro, com cheiro de areia da arena. A Rufina costurou e não cobrou.' }, { nome: 'Etiqueta', icone: 'etiqueta', texto: 'Um pedaço de pano com um nome: TITO. São as meias dele. De vinte cores.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Lençol', icone: 'capa', texto: 'Um lençol de criança, com um gladiador bordado. Dono: alguém da Ínsula dos Varais.' }] },
      ] },
    }),
    olhe(0, LV.quarto, 3, 0, '', {
      abrir: { titulo: 'A cômoda da Rufina', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Moedas achadas', icone: 'moeda', texto: 'As moedas que ela acha nos bolsos, cada uma num papelzinho com o nome do dono. Todo sábado ela devolve.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Lista das manchas', icone: 'pagina', texto: 'Uma lista: VINHO, SANGUE, TINTA, LÁGRIMA. Do lado de LÁGRIMA ela escreveu: NÃO SAI COM SABÃO.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Fita de cabelo', icone: 'etiqueta', texto: 'Uma fita vermelha de menina. A Rufina já foi menina. Ninguém acredita.' }] },
      ] },
    }),
    olhe(0, LV.cozinha, 6, 0, '', {
      abrir: { titulo: 'A despensa da Rufina', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Um pão do Forno Velho, trocado por uma túnica lavada. Na Baixada é assim.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas que a Ópia deu. Na tampa: PARA A DOR NAS MÃOS. São só azeitonas.' }, { nome: 'Mel', icone: 'gota', texto: 'Um potinho de mel, quase vazio.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, LV.sabao, 1, 0, 'O caldeirão do sabão: gordura, cinza e água, mexendo devagar a tarde inteira. A Rufina diz que sabão bom é igual conversa boa: demora, e no meio cheira mal.'),
    olhe(0, LV.esquecidas, 3, 3, 'As roupas que ninguém veio buscar, dobradas como se o dono chegasse amanhã. Cada uma tem um bilhete com o dia em que chegou. Algumas chegaram há muitos anos.'),
    olhe(1, LV.janela, 3, 0, 'Da janela do sótão se veem os telhados da Baixada e, em cima deles, os lençóis da Rufina secando. Lá longe, um menino pula de telhado em telhado.'),
  ],
};

// ================================================================ A SAPATARIA DO TITO
// Um corredor comprido de pé (da loja até o fundo, com a escada do porão no fim). Na frente a loja, a oficina
// de um lado e o provador do outro; do lado esquerdo do corredor o depósito do couro, a sala de jantar, a
// cozinha, o lavatório e o quarto de hóspedes; do direito a sala (com o altar das sandálias pequenininhas), o
// quarto do Tito, o quarto das sandálias que ele não vende e a sala das cores (onde o couro ganha as vinte
// cores). Embaixo, o porão das peles e o das formas velhas.
const SP = {
  loja: [12, 27, 28, 34] as R,
  corredor: [19, 1, 21, 25] as R,
  oficina: [1, 22, 10, 34] as R,
  provador: [30, 27, 38, 34] as R,
  couro: [12, 19, 17, 25] as R,
  jantar: [12, 12, 17, 17] as R,
  cozinha: [1, 12, 10, 20] as R,
  lavatorio: [1, 1, 8, 10] as R,
  hospedes: [10, 1, 17, 10] as R,
  sala: [23, 18, 38, 25] as R,
  quarto: [23, 9, 31, 16] as R,
  sandalias: [33, 9, 38, 16] as R,
  cores: [23, 1, 38, 7] as R,
  peles: [1, 1, 13, 10] as R,
  formas: [15, 1, 26, 10] as R,
};
const SAPATARIA: Planta = {
  porta: 20,
  parede: '#dcc8a8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 20, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a sapataria',
      w: 40,
      h: 36,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: as sandálias em fila e penduradas, o balcão do Tito e a mesa de experimentar
        comodo('loja', SP.loja, TABUA_RUIVA, [
          [0, 0, 'vaso-grande'], [1, 0, 'sandalias-fila'], [2, 0, 'sandalias-fila'], [4, 0, 'sandalias-na-parede'], [5, 0, 'sandalias-na-parede'], [11, 0, 'sandalias-na-parede'], [13, 0, 'couro-rolos'], [14, 0, 'forma-sandalias'], [15, 0, 'banco-espera'],
          [2, 4, 'balcao'], [3, 3, 'banco'], [11, 4, 'mesa'], [11, 5, 'banco', 'norte'],
          [0, -1, 'vaso-girassol', 'norte'], [1, -1, 'banco-espera', 'norte'], [12, -1, 'placa-precos', 'norte'], [15, -1, 'forma-sandalias', 'norte'], [16, -1, 'cesto-roupa', 'norte'],
          [5, 5, 'tapete'],
        ], { paredeEstilo: 'madeira', parede: '#8a5a34' }),
        // 1: o corredor comprido de pé, com a escada do porão no fim
        comodo('corredor', SP.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'],
          [0, 8, 'lamparina-pendurada', 'leste'], [0, 17, 'afresco', 'leste'], [2, 16, 'lamparina-pendurada', 'oeste'],
          [2, 6, 'banco-espera', 'oeste'],
          [1, 8, 'passadeira', 'leste'],
        ]),
        // 2: a oficina: o banco afundado do Tito, as mesas, os rolos de couro, a cola e a cera
        comodo('oficina', SP.oficina, TABUA, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'couro-rolos'], [2, 0, 'couro-rolos'], [3, 0, 'cola-couro'], [4, 0, 'tacho-cera'], [6, 0, 'forma-sandalias'], [7, 0, 'forma-sandalias'], [9, 0, 'barril'],
          [0, 3, 'peles-na-parede', 'leste'], [0, 6, 'balde-agua', 'leste'],
          [3, 4, 'mesa-oficina'], [3, 5, 'banco-sapateiro', 'norte'], [3, 8, 'mesa-oficina'], [3, 9, 'banco-couro', 'norte'], [6, 6, 'mesa-raspar'],
          [0, -1, 'barril', 'norte'], [1, -1, 'caixa-parafusos', 'norte'], [4, -1, 'tabuas-empilhadas', 'norte'], [8, -1, 'cesto-roupa', 'norte'], [9, -1, 'balde-agua', 'norte'],
        ]),
        // 3: o provador (o espelho, os banquinhos e o tapete gasto de tanto pé descalço)
        comodo('provador', SP.provador, XADREZ, [
          [0, 0, 'cesto-roupa'], [2, 0, 'espelho-vestiario'], [3, 0, 'espelho-bronze'], [6, 0, 'sandalias-na-parede'], [8, 0, 'vaso-grande'],
          [-1, 3, 'sandalias-fila', 'oeste'], [-1, 4, 'forma-sandalias', 'oeste'],
          [4, 3, 'banco-couro'], [5, 3, 'banco-couro'],
          [0, -1, 'banco-espera', 'norte'], [5, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
          [3, 4, 'tapete-azul'],
        ]),
        // 4: o depósito do couro (o baú das peças, as peles, a mesa de raspar)
        comodo('depósito do couro', SP.couro, TERRA, [
          [0, 0, 'bau-pecas'], [1, 0, 'couro-rolos'], [2, 0, 'couro-rolos'], [4, 0, 'peles-na-parede'], [5, 0, 'barril'],
          [2, 2, 'mesa-raspar'],
          [0, -1, 'sacos-grao', 'norte'], [1, -1, 'tabuas-empilhadas', 'norte'], [4, -1, 'balde-agua', 'norte'], [5, -1, 'cesto-roupa', 'norte'],
        ]),
        // 5: a sala de jantar (a mesa de dois lugares e a cômoda das toalhas)
        comodo('sala de jantar', SP.jantar, XADREZ_VERMELHO, [
          [0, 0, 'anforas-vinho'], [4, 0, 'afresco'], [5, 0, 'vaso-grande'],
          [2, 2, 'mesa-familia'], [2, 1, 'cadeira', 'sul'], [3, 3, 'cadeira', 'norte'],
          [0, -1, 'comoda', 'norte'], [4, -1, 'braseiro', 'norte'], [5, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d0a8' }),
        // 6: a cozinha
        comodo('cozinha', SP.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [5, 0, 'forno-pao'], [7, 0, 'tanque-agua'], [9, 0, 'pilha-lenha'],
          [0, 2, 'panelas-penduradas', 'leste'], [0, 3, 'balcao-potes', 'leste'], [0, 6, 'barril', 'leste'],
          [3, 4, 'mesa-massa'], [3, 5, 'banco', 'norte'],
          [-1, 5, 'despensa', 'oeste'],
          [0, -1, 'cesto-legumes', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [5, -1, 'potes-ervas', 'norte'], [8, -1, 'caldeirao', 'norte'], [9, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 7: o lavatório
        comodo('lavatório', SP.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [6, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [-1, 4, 'jarros-perfume', 'oeste'], [-1, 6, 'balde-agua', 'oeste'],
          [3, 4, 'banco-banho'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 8: o quarto de hóspedes (de quem vem de longe buscar sandália)
        comodo('quarto de hóspedes', SP.hospedes, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [5, 0, 'comoda'], [7, 0, 'vaso-grande'],
          [0, 4, 'bau-viajante', 'leste'], [-1, 7, 'estante', 'oeste'],
          [3, 4, 'mesa'], [3, 5, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'malas-viajantes', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        // 9: a sala (o altar com as sandálias pequenininhas, o sofá, a mesa do jogo de dados)
        comodo('sala', SP.sala, MOSAICO_VERDE, [
          [0, 0, 'larario'], [1, 0, 'castical'], [4, 0, 'afresco'], [6, 0, 'prateleira-miniaturas'], [9, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [5, 3, 'mesa'], [4, 5, 'sofa', 'norte'], [10, 4, 'mesa-dados'], [10, 5, 'banco', 'norte'], [11, 3, 'banco', 'sul'], [-1, 3, 'diva', 'oeste'],
          [0, -1, 'braseiro', 'norte'], [7, -1, 'banco-espera', 'norte'], [14, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [4, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a0' }),
        // 10: o quarto do Tito (as roupas de todas as cores, a mesa de desenhar cor nova)
        comodo('quarto do Tito', SP.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'nichos-trouxas'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [8, 0, 'vaso-girassol'], [-1, 1, 'tecidos-coloridos', 'oeste'],
          [3, 3, 'mesa-pintura'], [3, 4, 'banco-desenhista', 'norte'],
          [0, -1, 'bau-remendado', 'norte'], [1, -1, 'cesto-roupa', 'norte'], [5, -1, 'estante', 'norte'], [-1, -1, 'potes-tinta', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8c8a8' }),
        // 11: o quarto das sandálias que o Tito não vende (uma de cada cor que ele inventou)
        comodo('quarto das sandálias', SP.sandalias, TABUA_ESCURA, [
          [0, 0, 'prateleira-miniaturas'], [2, 0, 'sandalias-na-parede'], [3, 0, 'sandalias-na-parede'], [-1, 0, 'caixa-lembrancas'],
          [-1, 2, 'sandalias-fila', 'oeste'], [-1, 3, 'sandalias-fila', 'oeste'], [-1, 5, 'forma-sandalias', 'oeste'],
          [2, 3, 'mesa'], [2, 4, 'banco', 'norte'],
          [0, -1, 'forma-sandalias', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 12: a sala das cores (as tinas de vermelho, amarelo e azul, o couro pintado secando)
        comodo('sala das cores', SP.cores, PEDRA, [
          [0, 0, 'potes-tinta'], [1, 0, 'potes-tinta'], [3, 0, 'tina-vermelha'], [4, 0, 'tina-amarela'], [5, 0, 'tina-azul'], [7, 0, 'janela-arco'], [9, 0, 'panos-secando'], [12, 0, 'panos-secando'], [-1, 0, 'balde-agua'],
          [5, 3, 'mesa-pintura'], [5, 4, 'banco', 'norte'], [10, 3, 'mesa-oficina'], [10, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'couro-rolos', 'norte'], [4, -1, 'couro-rolos', 'norte'], [9, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
      semPorta: [[0, 4], [0, 9], [2, 6], [4, 5], [4, 6], [5, 8], [6, 8], [7, 8], [9, 10], [3, 9], [10, 12], [11, 12]],
    },
    {
      // o PORÃO (pela escada no fim do corredor): as peles de molho na cal e as formas de antes da Lei
      nome: 'porão',
      nivel: -1,
      w: 28,
      h: 12,
      parede: '#8a7a64',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão das formas velhas', SP.formas, TERRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [7, 0, 'barril'], [8, 0, 'barril'], [10, 0, 'anforas-vinho'], [-1, 0, 'lamparina-pendurada'],
          [-1, 2, 'rodas-empilhadas', 'oeste'], [-1, 4, 'bau-remendado', 'oeste'],
          [5, 4, 'mesa'], [5, 5, 'banco', 'norte'],
          [0, -1, 'forma-sandalias', 'norte'], [1, -1, 'forma-sandalias', 'norte'], [2, -1, 'forma-sandalias', 'norte'], [6, -1, 'tabuas-empilhadas', 'norte'], [9, -1, 'anforas-trigo', 'norte'], [10, -1, 'sacos-grao', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('porão das peles', SP.peles, TERRA, [
          [0, 0, 'tina-cal'], [1, 0, 'tina-cal'], [3, 0, 'peles-na-parede'], [4, 0, 'peles-na-parede'], [6, 0, 'panos-secando'], [9, 0, 'peles-na-parede'], [11, 0, 'barril'], [12, 0, 'barril'],
          [0, 3, 'couro-rolos', 'leste'], [0, 4, 'couro-rolos', 'leste'],
          [4, 4, 'mesa-raspar'], [4, 5, 'banco', 'norte'], [8, 4, 'panos-secando'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'tanque-lavar', 'norte'], [7, -1, 'tabuas-empilhadas', 'norte'], [11, -1, 'caixa-parafusos', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, SP.quarto, 0, 1)],
  sentar: [lugar(0, SP.loja, 15, 0)],
  mover: { 'dentro-sapataria': lugar(0, SP.loja, 1, 0) },
  olhar: [
    olhe(0, SP.oficina, 3, 5, 'O banco do sapateiro, com o assento afundado no formato exato do Tito. Ninguém mais senta aqui. Não cabe.'),
    olhe(0, SP.oficina, 1, 0, 'Rolos de couro de todas as cores. A Lei diz: um modelo só. A Lei não disse nada sobre cor. O Tito leu a Lei com muita atenção.'),
    olhe(0, SP.provador, 3, 0, 'O provador. Um espelho e um banquinho. No chão, a marca de muitos pés descalços, todos do mesmo tamanho: o tamanho da Baixada.'),
    olhe(0, SP.sandalias, 2, 3, 'O quarto das sandálias que o Tito não vende. Uma de cada cor que ele já inventou. A última cor não tem nome ainda.'),
    olhe(0, SP.sala, 0, 0, 'Na sala, um par de sandálias pequenininhas no altar da família. O primeiro par que o Tito fez, com sete anos. Torto e bonito.'),
    olhe(0, SP.sandalias, -1, 0, 'Dentro da caixinha, uma sandália de ouro de verdade. Embaixo, um bilhete: PARA QUANDO A ARENA ACABAR E ALGUÉM SAIR DE LÁ ANDANDO.', { escondida: true }),
    olhe(0, SP.couro, 0, 0, '', {
      abrir: { titulo: 'O baú das peças', tipo: 'bau', cor: '#6a4a2a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Fivelas', icone: 'engrenagem', texto: 'Fivelas de bronze, todas iguais. Uma é de ouro. Está misturada de propósito, para quem tiver sorte.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Sola gasta', icone: 'pedra', texto: 'A sola de uma sandália que andou de Óstia até aqui. O dono pediu para guardar. Diz que ela sabe o caminho de volta.' }] },
      ] },
    }),
    olhe(0, SP.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda do Tito', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lista de cores', icone: 'pagina', texto: 'VERMELHO, AZUL, VERDE, COR DE AMORA, COR DE CÉU ÀS CINCO DA TARDE... A lista continua pelas costas da folha.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Meias', icone: 'capa', texto: 'Meias de lã. Cada pé de uma cor. Nenhum par combina, e o Tito acha isso ótimo.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Aviso da Lei', icone: 'aviso', texto: 'O aviso da Lei sobre o modelo único de sandália. Tem um desenho por cima, de lápis de cor.' }] },
      ] },
    }),
    olhe(0, SP.cozinha, -1, 5, '', {
      abrir: { titulo: 'A despensa do Tito', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo duro, de comer com faca boa. O Tito usa a faca de cortar couro. Ninguém conta para ele.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Linguiça', icone: 'corda', texto: 'Uma linguiça do Prisco, trocada por um par de sandálias. Cor de linguiça, claro.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, SP.cores, 4, 0, 'As tinas de cor do Tito: vermelho, amarelo e azul. Misturando, sai qualquer cor. Na parede, riscada a carvão, a lista das cores que ele ainda vai inventar.'),
    olhe(1, SP.formas, 0, -1, 'As formas de sandália de antes da Lei, cada uma de um pé diferente. O Tito guarda todas. Diz que um dia a Lei esquece, e ele lembra.'),
    olhe(1, SP.peles, 0, 0, 'As peles de molho na água de cal, para o couro ficar macio. O cheiro sobe pela escada. O Tito diz que é o cheiro de trabalho bem feito.'),
  ],
};

// ================================================================ A TAVERNA DO CANECO TORTO
// Na frente o salão grande (o balcão, a lareira com o gato, as mesas compridas e o banco do canto), a cozinha
// e a despensa do lado; o corredor atrás do salão; no fundo os quartos de aluguel (o do viajante, o do músico
// e o do Galba), o lavatório, a sala dos jogos e, atrás dela, a casa do Marcelo (a sala e o quarto, com a
// escada do sótão); o depósito dos canecos tem a escada da adega. Embaixo a adega dos barris com nome, o canto
// do esgoto e o depósito do avô; em cima o sótão da placa.
const TV = {
  salao: [1, 21, 30, 34] as R,
  corredor: [1, 17, 44, 19] as R,
  cozinha: [32, 21, 44, 27] as R,
  despensa: [32, 29, 44, 34] as R,
  jogos: [1, 9, 12, 15] as R,
  salaMarcelo: [1, 1, 12, 7] as R,
  quartoMarcelo: [14, 1, 21, 7] as R,
  viajante: [14, 9, 21, 15] as R,
  musico: [23, 9, 30, 15] as R,
  galba: [32, 9, 37, 15] as R,
  lavatorio: [39, 9, 44, 15] as R,
  canecos: [23, 1, 44, 7] as R,
  adega: [14, 1, 30, 10] as R,
  esgoto: [1, 1, 12, 10] as R,
  avo: [32, 1, 38, 10] as R,
  sotao: [1, 1, 16, 8] as R,
  placa: [18, 1, 28, 8] as R,
};
const TAVERNA: Planta = {
  porta: 23,
  parede: '#c89a6a',
  paredeEstilo: 'madeira',
  escadas: [
    // a escada de pedra do depósito dos canecos desce para a adega
    { x: 25, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a do quarto do Marcelo sobe para o sótão da placa (pula a adega, que fica na lista entre os dois)
    { x: 14, y: 1, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'o salão',
      w: 46,
      h: 36,
      parede: '#6a4428',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o salão: o balcão dos canecos com os barris atrás, a lareira e o gato, sete mesas compridas, a mesa
        // dos dados e o banco do canto (de onde se vê a porta sem ser visto)
        comodo('salão', TV.salao, TABUA_ESCURA, [
          [0, 0, 'vaso-grande'], [2, 0, 'afresco'], [5, 0, 'lamparina-pendurada'], [9, 0, 'prateleira-vasos'], [18, 0, 'lamparina-pendurada'], [23, 0, 'barris-taverna'], [25, 0, 'barris-taverna'], [27, 0, 'quadro-vinhos'], [28, 0, 'anforas-vinho'],
          [0, 1, 'pilha-lenha', 'leste'], [0, 2, 'lareira-taverna', 'leste'], [0, 4, 'gato-taberna', 'leste'], [0, 11, 'banco-canto', 'leste'],
          [23, 3, 'balcao-canecos'],
          [5, 4, 'banco-comprido', 'sul'], [5, 5, 'mesa-taverna'], [5, 6, 'banco-comprido', 'norte'],
          [10, 4, 'banco-comprido', 'sul'], [10, 5, 'mesa-taverna'], [10, 6, 'banco-comprido', 'norte'],
          [5, 8, 'banco-comprido', 'sul'], [5, 9, 'mesa-taverna'], [5, 10, 'banco-comprido', 'norte'],
          [10, 8, 'banco-comprido', 'sul'], [10, 9, 'mesa-taverna'], [10, 10, 'banco-comprido', 'norte'],
          [16, 8, 'banco-comprido', 'sul'], [16, 9, 'mesa-taverna'], [16, 10, 'banco-comprido', 'norte'],
          [23, 8, 'banco-comprido', 'sul'], [23, 9, 'mesa-taverna'], [23, 10, 'banco-comprido', 'norte'],
          [17, 5, 'mesa-dados'], [17, 4, 'banco', 'sul'], [18, 6, 'banco', 'norte'],
          [3, -1, 'barril', 'norte'], [4, -1, 'barril', 'norte'], [7, -1, 'vaso-grande', 'norte'], [25, -1, 'banco-espera', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ]),
        // 1: o corredor de trás (dos quartos de aluguel, da cozinha e da casa do Marcelo)
        comodo('corredor', TV.corredor, TABUA_VELHA, [
          [0, 0, 'lamparina-pendurada', 'leste'], [10, 0, 'afresco'], [20, 0, 'lamparina-pendurada'], [29, 0, 'quadro-vinhos'],
          [0, 2, 'barril', 'norte'], [9, 2, 'banco-comprido', 'norte'], [29, 2, 'banco-comprido', 'norte'], [-1, 2, 'vaso-grande', 'norte'],
          [19, 1, 'passadeira'],
        ]),
        // 2: a cozinha (o caldeirão da sopa de grão-de-bico, o forno e a mesa de cortar)
        comodo('cozinha', TV.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'caldeirao'], [3, 0, 'panelas-penduradas'], [9, 0, 'forno-pao'], [11, 0, 'pilha-lenha'], [12, 0, 'potes-ervas'],
          [-1, 2, 'tanque-agua', 'oeste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [1, -1, 'pilha-lenha', 'norte'], [4, -1, 'cesto-legumes', 'norte'], [9, -1, 'balcao-potes', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 3: a despensa da taverna (as linguiças contadas, o queijo forte, os sacos)
        comodo('despensa da taverna', TV.despensa, TERRA, [
          [0, 0, 'despensa'], [2, 0, 'raizes-penduradas'], [3, 0, 'sacos-grao'], [4, 0, 'anforas-trigo'], [9, 0, 'prateleira-vasos'], [-1, 0, 'barril'],
          [0, 2, 'barril', 'leste'],
          [5, 3, 'mesa'],
          [0, -1, 'sacos-farinha', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [8, -1, 'cesto-legumes', 'norte'], [9, -1, 'cesto-paes', 'norte'], [11, -1, 'anforas-vinho', 'norte'], [12, -1, 'anforas-garum', 'norte'],
        ]),
        // 4: a sala dos jogos (os dados de osso, as duas mesas de jogo, o banco do canto de trás)
        comodo('sala dos jogos', TV.jogos, TABUA, [
          [0, 0, 'barris-taverna'], [3, 0, 'dados-ossos'], [8, 0, 'mesa-tacas'], [-1, 0, 'anforas-vinho'],
          [0, 3, 'banco-canto', 'leste'],
          [4, 3, 'mesa-jogo-dados'], [4, 2, 'banco', 'sul'], [5, 4, 'banco', 'norte'],
          [8, 3, 'mesa-dados'], [8, 4, 'banco', 'norte'], [9, 2, 'banco', 'sul'],
          [-1, 3, 'castical', 'oeste'],
          [0, -1, 'vaso-grande', 'norte'], [10, -1, 'barril', 'norte'], [11, -1, 'pilha-almofadas', 'norte'],
        ]),
        // 5: a sala do Marcelo (o sofá, o altarzinho, a cômoda do caderno de fiado)
        comodo('sala do Marcelo', TV.salaMarcelo, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [7, 0, 'afresco'], [10, 0, 'comoda'],
          [0, 2, 'sofa', 'leste'],
          [4, 3, 'mesa'], [6, 3, 'cadeira', 'oeste'],
          [0, -1, 'braseiro', 'norte'], [2, -1, 'vaso-grande', 'norte'], [9, -1, 'cesto-roupa', 'norte'], [-1, -1, 'canecas-azuis', 'norte'],
          [3, 2, 'tapete'],
        ], { paredeEstilo: 'reboco', parede: '#d8c0a0' }),
        // 6: o quarto do Marcelo (com a escada do sótão no canto)
        comodo('quarto do Marcelo', TV.quartoMarcelo, TABUA_CLARA, [
          [2, 0, 'cama'], [3, 0, 'bau-remendado'], [6, 0, 'janela-arco'], [7, 0, 'vaso-grande'],
          [-1, 3, 'cesto-roupa', 'oeste'], [-1, 4, 'espelho-bronze', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'fogareiro', 'norte'],
        ]),
        // 7: o quarto do viajante (a mala, o baú, a bacia de lavar o rosto)
        comodo('quarto do viajante', TV.viajante, TABUA_CLARA, [
          [0, 0, 'cama-hospedaria'], [1, 0, 'bacia-barbeiro'], [3, 0, 'comoda'], [6, 0, 'malas-viajantes'], [7, 0, 'bau-viajante'],
          [0, 4, 'espelho-bronze', 'leste'], [-1, 3, 'estante', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
        ]),
        // 8: o quarto do músico (a harpa da corda nova, a música escrita na parede)
        comodo('quarto do músico', TV.musico, TABUA_RUIVA, [
          [0, 0, 'cama-hospedaria'], [1, 0, 'partituras-na-parede'], [3, 0, 'comoda'], [6, 0, 'harpa'], [7, 0, 'tambores-musica'],
          [0, 4, 'bau-remendado', 'leste'], [-1, 3, 'estante', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'espelho-bronze', 'norte'],
        ]),
        // 9: o quarto do Galba (de graça, do lado dos canecos)
        comodo('quarto do Galba', TV.galba, TERRA, [
          [0, 0, 'cama-hospedaria'], [1, 0, 'cesto-roupa'], [-1, 0, 'barril'],
          [0, 4, 'bau-remendado', 'leste'], [-1, 3, 'comoda', 'oeste'],
          [2, 3, 'mesa'], [2, 4, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'espelho-bronze', 'norte'],
        ]),
        // 10: o lavatório
        comodo('lavatório', TV.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [5, 0, 'pilha-toalhas'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'balde-agua', 'leste'], [-1, 3, 'tanque-agua', 'oeste'],
          [2, 3, 'banco-banho'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 11: o depósito dos canecos (os barris de reserva, os pratos, a escada da adega)
        comodo('depósito dos canecos', TV.canecos, TABUA_CINZA, [
          [0, 0, 'canecas-azuis'], [4, 0, 'prateleira-vasos'], [6, 0, 'pratos-barro'], [7, 0, 'canecas-azuis'], [10, 0, 'barris-taverna'], [12, 0, 'barris-taverna'], [16, 0, 'barris-vinho'], [18, 0, 'barris-vinho'], [-1, 0, 'rolos-corda'],
          [0, 3, 'sacos-grao', 'leste'], [0, 4, 'anforas-trigo', 'leste'], [-1, 3, 'barril', 'oeste'], [-1, 4, 'barril', 'oeste'],
          [5, 3, 'mesa-tacas'], [5, 4, 'banco', 'norte'], [15, 3, 'tabuas-empilhadas'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [7, -1, 'sacos-farinha', 'norte'], [17, -1, 'pilha-lenha', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
      ],
      // os quartos de aluguel só pelo corredor; a casa do Marcelo pela sala dos jogos; os canecos pelo quarto do Galba
      semPorta: [[0, 3], [4, 7], [6, 7], [6, 11], [7, 8], [8, 9], [8, 11], [9, 10], [10, 11]],
    },
    {
      // a ADEGA (pela escada de pedra do depósito dos canecos)
      nome: 'a adega',
      nivel: -1,
      w: 40,
      h: 12,
      parede: '#6a5a4a',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // os barris com nome de gente (o MARCO, o JÚLIO, a TIA), a mesa de provar
        comodo('adega', TV.adega, TERRA_ESCURA, [
          [0, 0, 'barris-vinho'], [2, 0, 'barris-vinho'], [4, 0, 'anforas-pontudas'], [5, 0, 'quadro-vinhos'], [7, 0, 'barris-vinho'], [14, 0, 'barris-vinho'], [16, 0, 'anforas-pontudas'],
          [0, 2, 'barris-vinho', 'leste'], [-1, 7, 'barris-vinho', 'oeste'],
          [6, 4, 'mesa-tacas'], [6, 5, 'banco', 'norte'], [11, 4, 'barris-vinho'],
          [0, -1, 'barril', 'norte'], [1, -1, 'barril-pequeno-tras', 'norte'], [4, -1, 'anforas-vinho', 'norte'], [8, -1, 'barris-vinho', 'norte'], [13, -1, 'nicho-anfora', 'norte'], [-1, -1, 'cesto-uvas', 'norte'],
        ]),
        // o canto do esgoto (a tampa de ferro no chão, a escora, as caixas)
        comodo('canto do esgoto', TV.esgoto, PEDRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [4, 0, 'cano-chumbo'], [5, 0, 'canos-saida'], [8, 0, 'escora-viga'], [10, 0, 'pilha-sucata'], [11, 0, 'balde-goteira'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [-1, 3, 'lamparina-pendurada', 'oeste'], [-1, 7, 'cesto-esquecidos', 'oeste'],
          [5, 4, 'escora-viga'],
          [0, -1, 'rodas-empilhadas', 'norte'], [2, -1, 'louca-velha', 'norte'], [3, -1, 'barril', 'norte'], [7, -1, 'caixas-velhas', 'norte'], [8, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // o depósito do avô (o que sobrou da taverna do avô do Marcelo)
        comodo('depósito do avô', TV.avo, TABUA_VELHA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [3, 0, 'louca-velha'], [5, 0, 'bau-remendado'], [6, 0, 'rodas-empilhadas'],
          [0, 7, 'anforas-vinho', 'leste'], [-1, 3, 'canecas-azuis', 'oeste'], [-1, 4, 'pratos-barro', 'oeste'],
          [2, 4, 'mesa'], [2, 5, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [1, -1, 'barril', 'norte'], [4, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
    {
      // o SÓTÃO DA PLACA (pela escada do quarto do Marcelo)
      nome: 'o sótão da placa',
      nivel: 1,
      w: 30,
      h: 10,
      parede: '#d8c0a0',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão do Marcelo', TV.sotao, TABUA_CINZA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [4, 0, 'barris-taverna'], [8, 0, 'lamparina-pendurada'], [10, 0, 'canecas-azuis'],
          [0, 3, 'cama-abandonada', 'leste'], [-1, 5, 'bau-remendado', 'oeste'],
          [5, 4, 'mesa-comprida'], [6, 5, 'banco', 'norte'],
          [0, -1, 'balde-goteira', 'norte'], [3, -1, 'tabuas-empilhadas', 'norte'], [9, -1, 'rodas-empilhadas', 'norte'], [11, -1, 'louca-velha', 'norte'], [12, -1, 'cesto-esquecidos', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('janela da placa', TV.placa, PEDRA, [
          [0, 0, 'vasos-mudas'], [2, 0, 'janela-arco'], [3, 0, 'janela-arco'], [5, 0, 'escada-pintor'], [8, 0, 'barris-taverna'],
          [-1, 3, 'tabuas-empilhadas', 'oeste'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'varal-roupa', 'norte'], [7, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, TV.viajante, 0, 1)],
  sentar: [lugar(0, TV.salao, 0, 12), lugar(2, TV.placa, 4, 4)],
  olhar: [
    olhe(0, TV.salao, 27, 0, 'O quadro dos vinhos: o que tem, o que acabou e o que o Marcelo jura que vai chegar amanhã. O FALERNO está riscado faz um ano.'),
    olhe(0, TV.salao, 5, 5, 'As mesas da taverna. Cada risco na madeira é uma história mal contada. Uma delas tem um tabuleiro de jogo entalhado com faca.'),
    olhe(0, TV.salao, 0, 11, 'O banco do canto. É o lugar de quem quer ver a porta sem ser visto. Está gasto de tanto gente quieta.'),
    olhe(0, TV.salao, 0, 4, 'O gato da taverna dorme perto da lareira. Ele tem um caneco de barro só dele. Ninguém sabe se ele bebe.'),
    olhe(1, TV.adega, 2, 0, 'A adega é fria e escura. Os barris têm nomes de gente: o MARCO, o JÚLIO, a TIA. O da Tia é o mais forte.'),
    olhe(0, TV.jogos, 3, 0, 'Os dados de osso. Um deles cai sempre no seis. O Marcelo diz que não sabe de quem é. O Marcelo sabe.'),
    olhe(0, TV.musico, 6, 0, 'O quarto do músico. A harpa tem uma corda nova, de outra cor. Ele toca de noite, baixinho, uma música que ninguém conhece.'),
    olhe(0, TV.galba, 2, 3, 'O quarto do Galba. Ele dorme aqui de graça desde que esqueceu onde morava. O Marcelo diz que é mais barato que procurar.'),
    olhe(2, TV.placa, 5, 0, 'A escada de pintor. Foi dela que o Marcelo caiu quando pendurava a placa. O caneco amassou na queda e ficou torto. Ficou o nome.'),
    olhe(2, TV.placa, 2, 0, 'Pela janela do sótão se vê a placa da taverna balançando lá embaixo, com o caneco torto. De noite a lanterna faz a sombra dele virar um gigante.'),
    olhe(0, TV.cozinha, 0, -1, 'Atrás dos sacos de farinha, riscado na parede da cozinha: um mapa pequeno, com uma seta para baixo e a palavra ESGOTO.', { escondida: true }),
    olhe(0, TV.despensa, 0, 0, '', {
      abrir: { titulo: 'A despensa da taverna', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Linguiça', icone: 'corda', texto: 'Linguiça defumada pendurada. Cada pedaço cortado vai para uma lista com o nome de quem comeu. A lista é longa.' }] },
        { nome: 'prateleira do meio', itens: [{ nome: 'Queijo', icone: 'gota', texto: 'Um queijo velho que cheira forte. O Marcelo serve com vinho, para o vinho parecer melhor.' }, { nome: 'Azeitonas', icone: 'folha', texto: 'Um pote de azeitonas. Lá no fundo, uma azeitona de barro. É uma piada antiga do avô do Marcelo.' }] },
        { nome: 'no chão', itens: [{ nome: 'Saco de grão', icone: 'saco', texto: 'Um saco de grão-de-bico. A sopa da casa leva grão-de-bico. A sopa de amanhã também.' }] },
      ] },
    }),
    olhe(0, TV.musico, 3, 0, '', {
      abrir: { titulo: 'A cômoda do músico', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Cordas de harpa', icone: 'corda', texto: 'Um rolo de cordas de tripa. Uma delas está marcada com tinta: A NOTA QUE FALTA.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Partitura rasgada', icone: 'pagina', texto: 'Metade de uma música escrita em pontinhos. A outra metade, diz ele, está com alguém da Baixada.' }] },
      ] },
    }),
    olhe(0, TV.salaMarcelo, 10, 0, '', {
      abrir: { titulo: 'A cômoda do Marcelo', tipo: 'gaveteiro', cor: '#5a3a24', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de fiado', icone: 'livro', texto: 'Quem bebeu e não pagou. A página do Galba tem desenhos, porque já não cabe mais número.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Caneco reto', icone: 'barril', texto: 'O caneco da placa antiga, antes da queda. Reto, sem graça. O Marcelo prefere o torto.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Recados', icone: 'pagina', texto: 'Recados que os fregueses pediram para entregar a outros fregueses. O Marcelo não lê. Quase nunca.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, TV.salao, 24, 3, 'O balcão dos canecos. Cada freguês antigo tem o seu caneco pendurado, com um risco de faca. O do Galba tem tantos riscos que parece um pente.'),
    olhe(1, TV.esgoto, 4, 0, 'Uma tampa de ferro no chão, presa com corrente. Embaixo, barulho de água correndo. Na tampa, alguém riscou uma seta e uma estrela.'),
    olhe(1, TV.avo, 3, 0, 'A louça da taverna do avô do Marcelo. Num dos pratos, pintado à mão: O CANECO RETO. A taverna já teve outro nome, antes da queda.'),
  ],
};

// ================================================================ A FERRARIA DO VULCÁCIO
// Na frente o balcão (as ferraduras na parede) e o depósito do ferro; atrás a forja enorme, com o quarto do
// aprendiz encostado nela (para cuidar do fogo de noite). Do lado, o corredor comprido de pedra com a escada
// do porão e, do outro lado dele, a sala dos olhos, o cantinho das rosas, o quarto do Vulcácio e a cozinha; a
// sala e o lavatório ficam em cima da forja. Embaixo a carvoaria e a forja velha do pai dele.
const FE = {
  balcao: [12, 25, 25, 32] as R,
  forja: [1, 12, 25, 23] as R,
  deposito: [1, 25, 10, 32] as R,
  corredor: [27, 1, 29, 32] as R,
  olhos: [31, 25, 40, 32] as R,
  rosas: [31, 17, 40, 23] as R,
  quarto: [31, 9, 40, 15] as R,
  cozinha: [31, 1, 40, 7] as R,
  sala: [17, 1, 25, 10] as R,
  lavatorio: [10, 1, 15, 10] as R,
  aprendiz: [1, 1, 8, 10] as R,
  carvoaria: [1, 1, 16, 10] as R,
  forjaVelha: [18, 1, 33, 10] as R,
};
const FERRARIA: Planta = {
  porta: 18,
  parede: '#9a8470',
  paredeEstilo: 'pedra',
  escadas: [{ x: 27, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a forja',
      w: 42,
      h: 34,
      parede: '#6a5a4a',
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão: as ferraduras e as ferramentas na parede, os pesos, o balcão e o banco de esperar
        comodo('balcão', FE.balcao, PEDRA_ESCURA, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'pesos-pedra'], [3, 0, 'ferraduras-parede'], [9, 0, 'prateleira-vasos'], [12, 0, 'lingotes'], [13, 0, 'barril'],
          [0, 2, 'caixa-parafusos', 'leste'], [0, 3, 'balde-agua', 'leste'],
          [5, 3, 'balcao'], [6, 2, 'banco'],
          [0, -1, 'vaso-grande', 'norte'], [1, -1, 'banco-espera', 'norte'], [10, -1, 'banco-espera', 'norte'], [-1, -1, 'pesos-pedra', 'norte'],
          [4, 5, 'tapete'],
        ]),
        // 1: a forja: a forja grande e a pequena, as duas bigornas, o amolador, a mesa comprida das encomendas
        comodo('forja', FE.forja, TERRA_CARVAO, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'carvao-ferraria'], [2, 0, 'balde-tempera'], [6, 0, 'forja'], [9, 0, 'forja-grande'], [12, 0, 'pilha-lenha'], [13, 0, 'tabuas-empilhadas'], [17, 0, 'caixa-ferramentas-fio'], [18, 0, 'caixas-velhas'], [20, 0, 'amolador'], [22, 0, 'ferramentas-parede'], [24, 0, 'pilha-sucata'],
          [0, 4, 'caixa-ferramentas-fio', 'leste'], [0, 5, 'caixas-velhas', 'leste'], [0, 8, 'barril', 'leste'], [0, 9, 'barril', 'leste'],
          [-1, 2, 'pilha-lenha', 'oeste'], [-1, 9, 'ferraduras-parede', 'oeste'],
          [4, 4, 'bigorna'], [9, 4, 'bigorna'], [14, 4, 'mesa-comprida'], [15, 5, 'banco', 'norte'], [20, 5, 'torno-pe'],
          [4, 8, 'mesa-comprida'], [5, 9, 'banco', 'norte'], [10, 8, 'balde-tempera'], [14, 8, 'carvao-ferraria'], [19, 8, 'tabuas-empilhadas'],
          [0, -1, 'lingotes', 'norte'], [8, -1, 'rodas-empilhadas', 'norte'], [10, -1, 'caixa-parafusos', 'norte'], [12, -1, 'balde-agua', 'norte'], [22, -1, 'pilha-sucata', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 2: o depósito do ferro (lingotes, rodas, sucata para derreter)
        comodo('depósito do ferro', FE.deposito, TERRA_ESCURA, [
          [0, 0, 'lingotes'], [1, 0, 'rodas-empilhadas'], [2, 0, 'caixa-parafusos'], [7, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [0, 3, 'pilha-sucata', 'leste'], [0, 4, 'balde-agua', 'leste'], [-1, 3, 'prateleira-vasos', 'oeste'],
          [4, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [7, -1, 'lingotes', 'norte'], [-1, -1, 'pilha-sucata', 'norte'],
        ]),
        // 3: o corredor de pedra (a escada do porão no fim)
        comodo('corredor', FE.corredor, PEDRA, [
          [0, 9, 'lamparina-pendurada', 'leste'], [-1, 15, 'escudo-na-parede', 'oeste'], [0, 23, 'vaso-grande'], [-1, 8, 'barril'], [1, -1, 'vaso-grande'],
          [1, 13, 'passadeira', 'leste'],
        ]),
        // 4: a sala dos olhos (os olhos de ferro da Lei, a máquina de fazer olho, o baú de peças)
        comodo('sala dos olhos', FE.olhos, PEDRA, [
          [0, 0, 'olho-vermelho'], [1, 0, 'engrenagens-caixa'], [3, 0, 'prateleira-vasos'], [7, 0, 'engrenagens-na-parede'], [-1, 0, 'bau-pecas'],
          [-1, 3, 'caixas-velhas', 'oeste'], [-1, 4, 'caixas-velhas', 'oeste'],
          [4, 3, 'maquina-olho'],
          [0, -1, 'balde-agua', 'norte'], [2, -1, 'pilha-sucata', 'norte'], [6, -1, 'mesa', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 5: o cantinho das rosas (uma rosa de ferro por noite, quando a forja esfria)
        comodo('cantinho das rosas', FE.rosas, TABUA_CLARA, [
          [0, 0, 'rosas-na-parede'], [1, 0, 'cesto-flores'], [3, 0, 'estante'], [7, 0, 'amolador'], [-1, 0, 'balde-rosas'],
          [-1, 3, 'vaso-grande', 'oeste'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
          [0, -1, 'cesto-flores', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [4, 3, 'esteira'],
        ]),
        // 6: o quarto do Vulcácio (a cama grande, o escudo amassado, a cômoda da rosa que ele não deu)
        comodo('quarto do Vulcácio', FE.quarto, TABUA_ESCURA, [
          [0, 0, 'cama-grande'], [2, 0, 'escudo-na-parede'], [3, 0, 'comoda'], [6, 0, 'estante'], [-1, 0, 'cesto-roupa'],
          [-1, 3, 'bau-remendado', 'oeste'],
          [4, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'espelho-bronze', 'norte'],
          [4, 3, 'tapete-azul'],
        ]),
        // 7: a cozinha (o pão do tamanho de uma bigorna, as cebolas)
        comodo('cozinha', FE.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [3, 0, 'despensa'], [6, 0, 'pilha-lenha'], [7, 0, 'barril'], [-1, 0, 'potes-ervas'],
          [-1, 3, 'tanque-agua', 'oeste'],
          [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [2, -1, 'sacos-farinha', 'norte'], [-1, -1, 'barril', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 8: a sala (o altarzinho, o sofá, a mesa)
        comodo('sala', FE.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [6, 0, 'braseiro'], [-1, 0, 'vaso-grande'],
          [0, 2, 'pilha-almofadas', 'leste'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'], [4, 5, 'banco', 'norte'],
          [0, -1, 'sofa', 'norte'], [5, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [3, 4, 'tapete'],
        ], { paredeEstilo: 'tijolo', parede: '#9a6a50' }),
        // 9: o lavatório
        comodo('lavatório', FE.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [5, 0, 'pilha-toalhas'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'tanque-agua', 'leste'],
          [2, 6, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [2, -1, 'sabao-cinza', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 10: o quarto do aprendiz (encostado na forja; a porta abre para o fogo)
        comodo('quarto do aprendiz', FE.aprendiz, TABUA, [
          [0, 0, 'cama'], [1, 0, 'bau-remendado'], [3, 0, 'estante'], [6, 0, 'comoda'],
          [0, 4, 'cesto-roupa', 'leste'], [-1, 3, 'ferraduras-parede', 'oeste'], [-1, 5, 'balde-agua', 'oeste'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'pilha-lenha', 'norte'],
          [3, 4, 'esteira'],
        ]),
      ],
      // a casa só pelo corredor (o aprendiz pela forja); o depósito só pela forja
      semPorta: [[0, 2], [1, 8], [1, 9], [9, 10], [7, 6], [6, 5], [5, 4]],
    },
    {
      // o PORÃO (pela escada de pedra do corredor)
      nome: 'o porão',
      nivel: -1,
      w: 35,
      h: 12,
      parede: '#4a4038',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('carvoaria', FE.carvoaria, TERRA_CARVAO, [
          [0, 0, 'carvao-ferraria'], [1, 0, 'carvao-ferraria'], [3, 0, 'pilha-lenha'], [4, 0, 'pilha-lenha'], [7, 0, 'sacos-grao'], [8, 0, 'sacos-grao'], [11, 0, 'tabuas-empilhadas'], [14, 0, 'rodas-empilhadas'], [-1, 0, 'barril'],
          [0, 3, 'caixas-velhas', 'leste'], [0, 4, 'caixas-velhas', 'leste'], [0, 5, 'caixas-velhas', 'leste'],
          [5, 4, 'mesa-comprida'], [6, 5, 'banco', 'norte'], [11, 4, 'pilha-sucata'],
          [-1, 2, 'barril', 'oeste'], [-1, 8, 'balde-agua', 'oeste'],
          [0, -1, 'lingotes', 'norte'], [1, -1, 'lingotes', 'norte'], [4, -1, 'balde-goteira', 'norte'], [7, -1, 'tabuas-empilhadas', 'norte'], [11, -1, 'escora-viga', 'norte'], [13, -1, 'cesto-esquecidos', 'norte'],
        ]),
        comodo('forja velha do pai', FE.forjaVelha, PEDRA_ESCURA, [
          [0, 0, 'forja-grande'], [3, 0, 'ferramentas-parede'], [4, 0, 'balde-tempera'], [12, 0, 'prateleira-vasos'], [-1, 0, 'bau-remendado'],
          [6, 4, 'bigorna'], [11, 4, 'mesa-comprida'], [12, 5, 'banco', 'norte'],
          [-1, 3, 'barril', 'oeste'], [-1, 4, 'barril', 'oeste'],
          [0, -1, 'pilha-sucata', 'norte'], [1, -1, 'rodas-empilhadas', 'norte'], [5, -1, 'tabuas-empilhadas', 'norte'], [9, -1, 'balde-goteira', 'norte'], [12, -1, 'lingotes', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, FE.quarto, 0, 1)],
  sentar: [lugar(0, FE.forja, 15, 5)],
  mover: { 'dentro-ferraria': lugar(0, FE.forja, 9, 4) },
  olhar: [
    olhe(0, FE.forja, 9, 0, 'A forja grande respira fogo. O calor bate no rosto como uma porta abrindo. O Vulcácio diz que o ferro só conta a verdade quando está vermelho.'),
    olhe(0, FE.forja, 20, 0, 'O amolador, uma pedra redonda que gira com o pé. Os gládios da arena vêm afiar aqui. O Vulcácio afia e pede, baixinho: VOLTA INTEIRO.'),
    olhe(0, FE.olhos, 0, 0, 'A sala dos olhos. Novecentos e noventa e nove olhos de ferro encomendados pela Lei, empilhados. Um deles, no topo, parece que pisca quando você vira as costas.'),
    olhe(0, FE.balcao, 3, 0, 'As ferraduras na parede. Uma é enorme, de cavalo de guerra. Outra é pequenininha. O Vulcácio fez para uma cabra que mancava.'),
    olhe(0, FE.rosas, 4, 3, 'O cantinho das rosas. Rosas de ferro em todos os cantos, cada uma com as pétalas finas como papel. Ele faz uma por noite, quando a forja esfria.'),
    olhe(0, FE.quarto, 2, 0, 'Um escudo redondo pendurado no quarto, amassado no meio. O Vulcácio fez para um lutador. O lutador devolveu com um bilhete: SALVOU MINHA VIDA.'),
    olhe(0, FE.olhos, -2, 1, 'Embaixo do baú de peças, um olho de ferro com a pálpebra fechada, como quem dorme. Riscado do lado: ESTE NÃO VAI VIGIAR NINGUÉM.', { escondida: true }),
    olhe(0, FE.olhos, -1, 0, '', {
      abrir: { titulo: 'O baú de peças', tipo: 'bau', cor: '#4a4038', partes: [
        { nome: 'em cima', itens: [{ nome: 'Engrenagem', icone: 'engrenagem', texto: 'Uma engrenagem pequena, encomendada pelo Fio. O pedido dizia só: TEM QUE GIRAR SEM BARULHO.' }, { nome: 'Pregos', icone: 'espeto', texto: 'Um punhado de pregos tortos que ainda vão endireitar.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Pedido da Lei', icone: 'aviso', texto: 'O pedido dos mil olhos de ferro. Do lado do número, o Vulcácio escreveu: MENOS UM.' }] },
      ] },
    }),
    olhe(0, FE.quarto, 3, 0, '', {
      abrir: { titulo: 'A cômoda do Vulcácio', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Luvas de couro', icone: 'mao', texto: 'Luvas de couro grosso, queimadas na ponta dos dedos. O par novo ele nunca usou.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Rosa de ferro', icone: 'folha', texto: 'Uma rosa de ferro pequenininha, com um laço de fita. Pronta para dar. Falta a coragem.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Martelo pequeno', icone: 'peca', texto: 'O primeiro martelo dele, de criança. Ainda serve para pregar quadro.' }] },
      ] },
    }),
    olhe(0, FE.cozinha, 3, 0, '', {
      abrir: { titulo: 'A despensa do ferreiro', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Pão grande', icone: 'saco', texto: 'Um pão do tamanho de uma bigorna. Ferreiro come muito.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Cebolas', icone: 'tomate', texto: 'Uma réstia de cebolas. Ele come cebola crua, como maçã. A forja já cheira forte mesmo.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, FE.aprendiz, 0, 1, 'A cama do aprendiz, encostada na parede da forja, onde é sempre quente. Faz tempo que não tem aprendiz. O Vulcácio troca o lençol assim mesmo.'),
    olhe(1, FE.carvoaria, 0, 0, 'A carvoaria. O carvão chega pela rua em sacos e desce por um buraco no teto. Tudo aqui é preto, até o gato, que antes era branco.'),
    olhe(1, FE.forjaVelha, 6, 4, 'A bigorna do pai do Vulcácio, já sem uso. Tem a marca de uma mão pequena no ferro, de quando ele era menino e encostou onde não devia.'),
  ],
};

// ================================================================ A PADARIA DO FORNO VELHO
// Na frente a loja dos pães, com a sala da massa de um lado e o moinho de grão do outro; no meio a sala dos
// três fornos (que nunca apagam) e a despensa; no fundo a casa do padeiro em volta da sala de jantar grande (a
// mesa comprida onde comem a família e os aprendizes): o quarto do padeiro, o quarto dos aprendizes (com uma
// porta direto para os fornos, para acordarem antes do sol), a cozinha da casa e o lavatório. Em cima o
// terraço do pão, onde o pão esfria, e o sótão da farinha.
const PD = {
  loja: [13, 29, 27, 38] as R,
  fornos: [1, 17, 27, 27] as R,
  massa: [1, 29, 11, 38] as R,
  moinho: [29, 29, 38, 38] as R,
  despensa: [29, 17, 38, 27] as R,
  sala: [13, 1, 26, 15] as R,
  quarto: [1, 1, 11, 7] as R,
  aprendizes: [1, 9, 11, 15] as R,
  cozinha: [28, 1, 38, 7] as R,
  lavatorio: [28, 9, 38, 15] as R,
  terraco: [1, 1, 20, 10] as R,
  sotao: [22, 1, 38, 10] as R,
};
const PADARIA: Planta = {
  porta: 20,
  parede: '#e8d0a8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 26, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a padaria',
      w: 40,
      h: 40,
      parede: '#c89070',
      paredeEstilo: 'tijolo',
      larguraDasPortas: 2,
      portasPrincipais: [0, 5],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos pães: as cestas, o balcão, o banco de esperar (e o pãozinho torto de graça)
        comodo('loja dos pães', PD.loja, LADRILHO_PAO, [
          [0, 0, 'cesto-paes'], [1, 0, 'tabuleiro-paes'], [2, 0, 'urna-pao'], [4, 0, 'prateleira-vasos'], [10, 0, 'prateleira-vasos'], [13, 0, 'cesto-paes'], [14, 0, 'vaso-grande'],
          [0, 3, 'sacos-farinha', 'leste'], [0, 4, 'sacos-farinha', 'leste'], [0, 6, 'sacos-farinha', 'leste'],
          [-1, 3, 'balde-agua', 'oeste'], [-1, 4, 'placa-precos', 'oeste'], [-1, 6, 'urna-pao', 'oeste'],
          [9, 4, 'balcao'], [10, 3, 'banco'], [3, 4, 'tabuleiro-paes'],
          [0, -1, 'vaso-grande', 'norte'], [1, -1, 'banco-espera', 'norte'], [11, -1, 'banco-espera', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
          [6, 6, 'tapete'],
        ], { paredeEstilo: 'azulejo', parede: '#f0e4cc' }),
        // 1: a sala dos fornos: os três fornos velhos, as mesas de sovar e de modelar, a lenha e a farinha
        comodo('sala dos fornos', PD.fornos, LADRILHO, [
          [0, 0, 'pa-forno'], [1, 0, 'pilha-lenha'], [2, 0, 'forno-pao'], [7, 0, 'forno-redondo'], [10, 0, 'forno-pedra'], [13, 0, 'pilha-lenha'], [14, 0, 'balde-agua'], [21, 0, 'prateleira-vasos'], [24, 0, 'urna-pao'], [26, 0, 'cesto-paes'],
          [0, 3, 'sacos-farinha', 'leste'], [0, 4, 'sacos-farinha', 'leste'], [-1, 8, 'tabuas-empilhadas', 'oeste'],
          [4, 5, 'mesa-sova'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte'], [10, 5, 'mesa-sova'], [10, 6, 'banco', 'norte'], [16, 5, 'mesa-massa'], [16, 6, 'banco', 'norte'], [21, 5, 'tabuleiro-paes'], [22, 5, 'tabuleiro-paes'],
          [10, 8, 'mesa-comprida'], [11, 9, 'banco', 'norte'], [16, 8, 'cesto-paes'],
          [0, -1, 'barril', 'norte'], [1, -1, 'balde-agua', 'norte'], [8, -1, 'sacos-farinha', 'norte'], [9, -1, 'sacos-farinha', 'norte'], [13, -1, 'sacos-grao', 'norte'], [24, -1, 'urna-pao', 'norte'], [-1, -1, 'barril', 'norte'],
          [4, 5, 'esteira'],
        ], { parede: '#a86a4a' }),
        // 2: a sala da massa (a massa descansando embaixo do pano)
        comodo('sala da massa', PD.massa, TABUA_CLARA, [
          [0, 0, 'sacos-farinha'], [1, 0, 'sacos-farinha'], [2, 0, 'prateleira-vasos'], [7, 0, 'cesto-paes'], [8, 0, 'tabuleiro-paes'], [-1, 0, 'balde-agua'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'tabuleiro-paes', 'oeste'], [-1, 4, 'urna-pao', 'oeste'],
          [4, 4, 'mesa-massa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [3, -1, 'mesa-sova', 'norte'], [7, -1, 'sacos-farinha', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
          [4, 4, 'esteira'],
        ]),
        // 3: o moinho de grão (a mó que a mula já não gira: agora gira o padeiro)
        comodo('moinho de grão', PD.moinho, PEDRA, [
          [0, 0, 'sacos-farinha'], [1, 0, 'sacos-farinha'], [2, 0, 'sacos-grao'], [7, 0, 'balde-agua'], [-1, 0, 'sacos-grao'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [-1, 3, 'anforas-trigo', 'oeste'], [-1, 4, 'anforas-trigo', 'oeste'],
          [4, 4, 'mo-grao'], [6, 4, 'mesa'], [6, 5, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [2, -1, 'sacos-farinha', 'norte'], [6, -1, 'barril', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 4: a despensa da padaria (o fermento BOLHA, as sementes, o sal, o mel)
        comodo('despensa da padaria', PD.despensa, TERRA, [
          [0, 0, 'despensa'], [3, 0, 'anforas-trigo'], [4, 0, 'sacos-grao'], [7, 0, 'raizes-penduradas'], [8, 0, 'potes-ervas'], [-1, 0, 'barril'],
          [0, 7, 'sacos-farinha', 'leste'], [0, 8, 'sacos-farinha', 'leste'],
          [-1, 3, 'barril', 'oeste'], [-1, 4, 'anforas-vinho', 'oeste'], [-1, 6, 'cesto-legumes', 'oeste'],
          [5, 5, 'mesa'], [5, 6, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [7, -1, 'anforas-garum', 'norte'], [8, -1, 'cesto-paes', 'norte'],
        ]),
        // 5: a sala de jantar (a mesa comprida da família e dos aprendizes, o relevo do avô, a escada do terraço)
        comodo('sala de jantar', PD.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [6, 0, 'relevo-na-parede'], [8, 0, 'braseiro'], [10, 0, 'vaso-grande'], [12, 0, 'urna-pao'],
          [0, 7, 'sofa', 'leste'], [-1, 6, 'comoda', 'oeste'], [-1, 8, 'estante', 'oeste'],
          [5, 5, 'banco-comprido', 'sul'], [5, 6, 'mesa-comprida'], [5, 7, 'banco-comprido', 'norte'],
          [2, 10, 'mesa'], [2, 11, 'banco', 'norte'], [3, 11, 'banco', 'norte'], [10, 10, 'mesa'], [10, 11, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [2, -1, 'cesto-roupa', 'norte'], [10, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [4, 5, 'tapete-grande'],
        ], { paredeEstilo: 'reboco', parede: '#ead8b8' }),
        // 6: o quarto do padeiro
        comodo('quarto do padeiro', PD.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'comoda'], [5, 0, 'pa-forno'], [6, 0, 'estante'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado', 'leste'],
          [4, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [3, -1, 'espelho-bronze', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [4, 3, 'tapete'],
        ], { paredeEstilo: 'reboco', parede: '#ead8b8' }),
        // 7: o quarto dos aprendizes (o beliche, o baú dos dois, a porta direto para os fornos)
        comodo('quarto dos aprendizes', PD.aprendizes, TABUA_VELHA, [
          [0, 0, 'beliche'], [1, 0, 'bau-remendado'], [3, 0, 'cesto-roupa'], [5, 0, 'estante'], [8, 0, 'pilha-almofadas'], [-1, 0, 'balde-agua'],
          [0, 3, 'comoda', 'leste'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [8, -1, 'tabuleiro-paes', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
          [4, 3, 'esteira'],
        ]),
        // 8: a cozinha da casa (com o forninho da família)
        comodo('cozinha', PD.cozinha, LADRILHO_CLARO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [4, 0, 'forno-pequeno-barro'], [6, 0, 'potes-ervas'], [7, 0, 'balcao-potes'], [-1, 0, 'barril'],
          [-1, 3, 'tanque-agua', 'oeste'],
          [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [2, -1, 'pilha-lenha', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#f0e8d8' }),
        // 9: o lavatório (a farinha sai das mãos aqui)
        comodo('lavatório', PD.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [5, 0, 'pilha-toalhas'], [-2, 0, 'tanque-agua'],
          [-1, 3, 'ganchos-toalha', 'oeste'], [-1, 4, 'balde-agua', 'oeste'],
          [4, 3, 'banco-banho'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'sabao-cinza', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      // a massa e o moinho não abrem para a loja; os quartos, a cozinha e o lavatório só pela sala de jantar
      semPorta: [[0, 2], [0, 3], [6, 7], [8, 9], [9, 4]],
    },
    {
      // o TERRAÇO DO PÃO e o SÓTÃO DA FARINHA (pela escada da sala de jantar)
      nome: 'o terraço do pão',
      nivel: 1,
      w: 40,
      h: 12,
      parede: '#ead8b8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('terraço do pão', PD.terraco, PEDRA, [
          [0, 0, 'janela-arco'], [1, 0, 'janela-arco'], [3, 0, 'prateleira-vasos'], [5, 0, 'prateleira-vasos'], [9, 0, 'cesto-paes'], [10, 0, 'cesto-paes'], [13, 0, 'urna-pao'], [15, 0, 'tabuleiro-paes'], [17, 0, 'vaso-grande'], [-1, 0, 'balde-agua'],
          [0, 3, 'sacos-farinha', 'leste'], [0, 4, 'sacos-farinha', 'leste'], [-1, 2, 'tabuleiro-paes', 'oeste'], [-1, 8, 'cesto-roupa', 'oeste'],
          [4, 4, 'mesa-comprida'], [5, 5, 'banco', 'norte'], [11, 4, 'mesa-comprida'], [12, 5, 'banco', 'norte'],
          [0, -1, 'banco-comprido', 'norte'], [5, -1, 'vaso-grande', 'norte'], [9, -1, 'varal-roupa', 'norte'], [14, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('sótão da farinha', PD.sotao, TABUA_CINZA, [
          [0, 0, 'sacos-farinha'], [1, 0, 'sacos-farinha'], [2, 0, 'sacos-farinha'], [6, 0, 'caixas-velhas'], [7, 0, 'caixas-velhas'], [10, 0, 'tabuas-empilhadas'], [13, 0, 'rodas-empilhadas'], [-1, 0, 'bau-remendado'],
          [0, 2, 'sacos-grao', 'leste'], [0, 6, 'cesto-esquecidos', 'leste'],
          [3, 4, 'sacos-grao'], [7, 4, 'mesa-comprida'], [8, 5, 'banco', 'norte'], [13, 4, 'caixas-velhas'], [12, 7, 'cesto-paes'],
          [-1, 3, 'barril', 'oeste'], [-1, 4, 'barril', 'oeste'],
          [0, -1, 'sacos-farinha', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [5, -1, 'balde-goteira', 'norte'], [9, -1, 'tabuas-empilhadas', 'norte'], [14, -1, 'louca-velha', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, PD.quarto, 0, 1)],
  sentar: [lugar(0, PD.fornos, 4, 6), lugar(1, PD.terraco, 5, 5)],
  mover: { 'dentro-padaria': lugar(0, PD.moinho, 4, 4) },
  olhar: [
    olhe(0, PD.fornos, 2, 1, 'Os fornos velhos, que deram o nome à padaria. Nunca apagam. O padeiro diz que, se apagar, o pão de amanhã fica triste.'),
    olhe(0, PD.fornos, 4, 5, 'A mesa de sovar. A madeira tem duas covas, do tamanho das mãos do padeiro, de tanto apertar massa toda madrugada.'),
    olhe(0, PD.loja, 10, 4, 'O balcão dos pães. Pão redondo, pão com sal, pão com semente. E um pãozinho torto, de graça, para quem chegar com fome e sem moeda.'),
    olhe(0, PD.massa, 4, 4, 'A sala da massa. A massa descansa embaixo de um pano, inchando devagar. Parece que respira.'),
    olhe(0, PD.sala, 6, 0, 'Um relevo de pedra na parede da sala: um padeiro com a pá do forno, sorrindo. É o avô. A padaria tem o mesmo sorriso há três gerações.'),
    olhe(0, PD.aprendizes, 0, 1, 'O quarto dos aprendizes. Dois meninos que acordam antes do sol. Nas tábuas da cama, riscado: QUEM DORMIR PRIMEIRO LAVA OS TABULEIROS.'),
    olhe(1, PD.terraco, 4, 4, 'O terraço do pão. Aqui os pães esfriam no vento da manhã, e o cheiro desce para a rua e acorda a Baixada inteira.'),
    olhe(0, PD.despensa, 0, 1, 'Embaixo da despensa, uma forma de pão em formato de estrela. Nunca foi usada. Na forma, gravado: PARA O DIA DA FESTA.', { escondida: true }),
    olhe(0, PD.despensa, 0, 0, '', {
      abrir: { titulo: 'A despensa da padaria', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Fermento', icone: 'gota', texto: 'Um pote de fermento vivo. O padeiro dá comida para ele todo dia, como um bicho de estimação. Ele tem nome: BOLHA.' }] },
        { nome: 'prateleira do meio', itens: [{ nome: 'Sementes', icone: 'folha', texto: 'Gergelim, erva-doce e papoula, em potinhos. Para os pães de festa.' }, { nome: 'Sal', icone: 'saco', texto: 'Um saco de sal de Óstia. Vem de barco pelo Tibre.' }] },
        { nome: 'no chão', itens: [{ nome: 'Mel', icone: 'gota', texto: 'Uma ânfora de mel para os bolos de sábado.' }] },
      ] },
    }),
    olhe(0, PD.quarto, 2, 0, '', {
      abrir: { titulo: 'A cômoda do padeiro', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Receita do avô', icone: 'pagina', texto: 'A receita do pão do avô. A última linha está borrada de farinha. O padeiro diz que é de propósito.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Lista do fiado', icone: 'livro', texto: 'Quem levou pão e não pagou. Tem muito nome. Nenhum está riscado como dívida: estão riscados como AMIGO.' }] },
      ] },
    }),
    olhe(0, PD.aprendizes, 1, 0, '', {
      abrir: { titulo: 'O baú dos aprendizes', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Avental', icone: 'capa', texto: 'Dois aventais cheios de farinha. Um deles tem uma mancha de geleia que ninguém assume.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Pão de barro', icone: 'pedra', texto: 'Um pão de barro, feito de brincadeira para enganar o padeiro. Ele mordeu. Tem a marca do dente.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, PD.cozinha, 4, 0, 'O forninho da cozinha da casa. Com três fornos lá embaixo, a família ainda assa o pão de casa aqui, num forno do tamanho de uma panela. Dizem que fica mais gostoso.'),
    olhe(0, PD.moinho, 0, 0, 'Os sacos de grão têm o carimbo da Lei: TRIGO CONTADO. O padeiro conta de novo, um por um, porque a Lei conta errado.'),
    olhe(1, PD.sotao, -1, 0, 'Um baú com os tabuleiros do avô, pretos de tanto forno. Num deles, os nomes de todos os aprendizes que já passaram pela padaria, riscados com a unha.'),
  ],
};

// ================================================================ A OFICINA DO OLEIRO
// Na frente a loja dos potes, com o forno de um lado e o quartinho da secagem do outro; no meio a oficina da
// roda (o barro, as rodas, o gato) e a sala de pintar os potes; no fundo um corredor curto leva à casa: o
// quarto do oleiro e a cozinha de um lado, a sala (com a escada do porão) do outro, e atrás dela o quarto das
// visitas, onde as crianças da rua aprendiam as letras, e o lavatório. Embaixo o porão da argila (o barro
// fica molhado no frio) e o depósito dos potes velhos.
const OL = {
  loja: [15, 27, 30, 34] as R,
  oficina: [1, 15, 24, 25] as R,
  forno: [1, 27, 13, 34] as R,
  secagem: [32, 27, 38, 34] as R,
  pintura: [26, 15, 38, 25] as R,
  corredor: [14, 1, 16, 13] as R,
  quarto: [1, 1, 12, 6] as R,
  cozinha: [1, 8, 12, 13] as R,
  sala: [18, 1, 29, 13] as R,
  visitas: [31, 1, 38, 6] as R,
  lavatorio: [31, 8, 38, 13] as R,
  argila: [1, 1, 20, 10] as R,
  potesVelhos: [22, 1, 38, 10] as R,
};
const OLEIRO: Planta = {
  porta: 22,
  parede: '#dcc0a0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 18, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a olaria',
      w: 40,
      h: 36,
      parede: '#c8a080',
      larguraDasPortas: 2,
      portasPrincipais: [0, 5],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos potes (as prateleiras de vaso, as lamparinas de barro, o balcão)
        comodo('loja dos potes', OL.loja, TERRA_ARGILA, [
          [0, 0, 'prateleira-vasos'], [7, 0, 'lampadas-barro'], [8, 0, 'mesa-barro'], [11, 0, 'prateleira-vasos'], [14, 0, 'vaso-grande'], [15, 0, 'pratos-barro'],
          [0, 2, 'pratos-barro', 'leste'], [0, 3, 'vaso-grande', 'leste'], [-1, 2, 'lampadas-barro', 'oeste'], [-1, 4, 'anforas-pontudas', 'oeste'],
          [3, 4, 'balcao'], [9, 3, 'mesa-barro'],
          [0, -1, 'anforas-pontudas', 'norte'], [1, -1, 'banco-espera', 'norte'], [11, -1, 'banco-espera', 'norte'], [-1, -1, 'jarra-agua-oleiro', 'norte'],
          [6, 5, 'tapete'],
        ]),
        // 1: a oficina da roda (as duas rodas, as mesas de barro, o monte de argila, o gato)
        comodo('oficina da roda', OL.oficina, TERRA_ARGILA, [
          [0, 0, 'jarra-agua-oleiro'], [1, 0, 'vasos-secando'], [2, 0, 'vasos-secando'], [3, 0, 'barril'], [5, 0, 'prateleira-vasos'], [8, 0, 'tabuas-empilhadas'], [10, 0, 'caixa-parafusos'], [18, 0, 'ferramentas-parede'], [19, 0, 'prateleira-vasos'], [-1, 0, 'baldes-cal'],
          [0, 3, 'barril', 'leste'], [0, 5, 'pilha-lenha', 'leste'], [-1, 2, 'gato-taberna', 'oeste'], [-1, 7, 'monte-argila', 'oeste'],
          [3, 4, 'mesa-barro'], [3, 5, 'banco', 'norte'], [8, 4, 'roda-oleiro'], [9, 4, 'banco', 'oeste'], [13, 4, 'roda-oleiro'], [14, 4, 'banco', 'oeste'], [18, 4, 'mesa-barro'], [18, 5, 'banco', 'norte'],
          [3, 7, 'vasos-secando'], [4, 7, 'vasos-secando'], [9, 7, 'mesa'], [14, 7, 'monte-argila'], [19, 7, 'mesa-comprida'], [20, 8, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [2, -1, 'anforas-pontudas', 'norte'], [10, -1, 'tabuas-empilhadas', 'norte'], [13, -1, 'baldes-cal', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 2: o forno (o forninho de barro e o forno grande de cozer os potes)
        comodo('forno', OL.forno, PEDRA_ESCURA, [
          [0, 0, 'pa-forno'], [1, 0, 'pilha-lenha'], [2, 0, 'forno-pedra'], [9, 0, 'prateleira-vasos'], [-1, 0, 'balde-agua'],
          [0, 3, 'pilha-lenha', 'leste'], [-1, 3, 'forno-pequeno-barro', 'oeste'],
          [4, 4, 'forno-redondo'],
          [0, -1, 'vasos-secando', 'norte'], [1, -1, 'vasos-secando', 'norte'], [2, -1, 'vasos-secando', 'norte'], [7, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 3: o quartinho da secagem (as promessas de barro para o templo da cura)
        comodo('quartinho da secagem', OL.secagem, PALHA, [
          [0, 0, 'oferenda-barro'], [-1, 0, 'anforas-pontudas'],
          [0, 3, 'vasos-secando', 'leste'], [0, 4, 'vasos-secando', 'leste'], [-1, 3, 'comoda', 'oeste'],
          [3, 4, 'vasos-secando'],
          [0, -1, 'anforas-pontudas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [3, 4, 'esteira'],
        ]),
        // 4: a sala de pintar os potes (lutadores, golfinhos, uvas)
        comodo('sala de pintar os potes', OL.pintura, TABUA_CLARA, [
          [0, 0, 'potes-tinta'], [1, 0, 'banco-espera'], [5, 0, 'comoda'], [7, 0, 'prateleira-frascos'], [9, 0, 'prateleira-vasos'], [-1, 0, 'lampadas-barro'],
          [0, 2, 'vaso-grande', 'leste'], [0, 7, 'vasos-secando', 'leste'], [-1, 3, 'lampadas-barro', 'oeste'], [-1, 4, 'potes-tinta', 'oeste'],
          [4, 4, 'banco-desenhista', 'leste'], [5, 4, 'mesa-pintura'], [9, 6, 'mesa-pintura'], [9, 7, 'banco', 'norte'],
          [0, -1, 'vasos-secando', 'norte'], [1, -1, 'vasos-secando', 'norte'], [5, -1, 'anforas-pontudas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [5, 4, 'tapete-azul'],
        ], { paredeEstilo: 'afresco', parede: '#dcc0a0' }),
        // 5: o corredor curto da casa
        comodo('corredor', OL.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'jarra-agua-oleiro'], [0, 6, 'lamparina-pendurada', 'leste'], [-1, 11, 'vasos-secando', 'oeste'],
          [1, 4, 'passadeira', 'leste'],
        ]),
        // 6: o quarto do oleiro (o altarzinho, a cômoda das estecas)
        comodo('quarto do oleiro', OL.quarto, TABUA, [
          [0, 0, 'cama'], [1, 0, 'larario'], [3, 0, 'espelho-bronze'], [5, 0, 'comoda'], [8, 0, 'estante'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado', 'leste'],
          [5, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [9, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [5, 3, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a8' }),
        // 7: a cozinha (onde dorme o gato, no ninho de palha)
        comodo('cozinha', OL.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [3, 0, 'despensa'], [6, 0, 'forno-pedra'], [9, 0, 'jarra-agua-oleiro'], [-1, 0, 'barril'],
          [0, 3, 'pilha-lenha', 'leste'],
          [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
          [0, -1, 'ninho-palha', 'norte'], [8, -1, 'cesto-legumes', 'norte'], [-1, -1, 'sacos-grao', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8dcc8' }),
        // 8: a sala (a mesa de barro das crianças, o sofá, a escada do porão)
        comodo('sala', OL.sala, MOSAICO, [
          [2, 0, 'estante'], [5, 0, 'afresco'], [6, 0, 'braseiro'], [8, 0, 'prateleira-vasos'], [10, 0, 'lampadas-barro'], [-1, 0, 'vaso-grande'],
          [0, 3, 'pilha-almofadas', 'leste'], [0, 9, 'sofa', 'leste'], [-1, 6, 'estante', 'oeste'],
          [5, 5, 'mesa'], [5, 6, 'banco', 'norte'], [5, 9, 'mesa-barro'], [5, 10, 'banco', 'norte'],
          [3, -1, 'cesto-roupa', 'norte'], [8, -1, 'vaso-grande', 'norte'], [10, -1, 'vasos-secando', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [4, 4, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#dcc0a0' }),
        // 9: o quarto das visitas (o alfabeto de barro na parede)
        comodo('quarto das visitas', OL.visitas, TABUA_RUIVA, [
          [0, 0, 'cama'], [1, 0, 'bau-remendado'], [3, 0, 'janela-arco'], [5, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'pilha-almofadas', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'espelho-bronze', 'norte'],
        ]),
        // 10: o lavatório
        comodo('lavatório', OL.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [-2, 0, 'tanque-agua'],
          [-1, 3, 'ganchos-toalha', 'oeste'], [-1, 4, 'balde-agua', 'oeste'],
          [3, 3, 'banco-banho'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      // o forno e a secagem não abrem para a loja; a casa só pelo corredor
      semPorta: [[0, 2], [0, 3], [0, 4], [6, 7], [1, 6], [1, 7], [1, 8], [4, 8], [4, 10], [9, 10]],
    },
    {
      // o PORÃO DA ARGILA (pela escada de pedra da sala)
      nome: 'o porão da argila',
      nivel: -1,
      w: 40,
      h: 12,
      parede: '#6a5444',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão da argila', OL.argila, TERRA_ARGILA, [
          [0, 0, 'monte-argila'], [2, 0, 'baldes-cal'], [3, 0, 'tabuas-empilhadas'], [7, 0, 'barril'], [8, 0, 'barril'], [11, 0, 'jarra-agua-oleiro'], [13, 0, 'vasos-secando'], [14, 0, 'vasos-secando'], [15, 0, 'vasos-secando'], [-1, 0, 'monte-argila'],
          [0, 3, 'tanque-agua', 'leste'], [0, 7, 'balde-agua', 'leste'], [-1, 2, 'caixas-velhas', 'oeste'], [-1, 8, 'caixas-velhas', 'oeste'],
          [5, 4, 'mesa-barro'], [5, 5, 'banco', 'norte'], [11, 4, 'mesa-comprida'], [12, 5, 'banco', 'norte'], [15, 7, 'baldes-cal'],
          [0, -1, 'vasos-secando', 'norte'], [1, -1, 'vasos-secando', 'norte'], [4, -1, 'balde-goteira', 'norte'], [9, -1, 'tabuas-empilhadas', 'norte'], [13, -1, 'anforas-pontudas', 'norte'], [17, -1, 'escora-viga', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        comodo('depósito dos potes velhos', OL.potesVelhos, TERRA_ESCURA, [
          [0, 0, 'anforas-pontudas'], [1, 0, 'anforas-pontudas'], [3, 0, 'prateleira-vasos'], [6, 0, 'louca-velha'], [7, 0, 'caixas-velhas'], [8, 0, 'caixas-velhas'], [11, 0, 'prateleira-vasos'], [14, 0, 'lampadas-barro'], [-1, 0, 'bau-remendado'],
          [0, 2, 'vaso-grande', 'leste'], [0, 8, 'vaso-grande', 'leste'], [-1, 3, 'pratos-barro', 'oeste'], [-1, 4, 'pratos-barro', 'oeste'],
          [6, 4, 'mesa-barro'], [6, 5, 'banco', 'norte'], [12, 4, 'vasos-secando'], [13, 4, 'vasos-secando'], [9, 7, 'anforas-vinho'],
          [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [8, -1, 'louca-velha', 'norte'], [12, -1, 'barril', 'norte'], [-1, -1, 'cesto-esquecidos', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, OL.quarto, 0, 1)],
  sentar: [lugar(0, OL.pintura, 4, 4)],
  mover: { 'dentro-oleiro': lugar(0, OL.oficina, 8, 4) },
  olhar: [
    olhe(0, OL.oficina, -1, 7, 'O monte de argila, molhado e frio. Tem marcas de mão por todo lado, umas grandes e umas bem pequenas. O oleiro deixa as crianças da rua brincarem com o que sobra.'),
    olhe(0, OL.oficina, 1, 0, 'Os potes secando em fila, ainda cinzentos. Amanhã vão para o forno e saem vermelhos. Um deles tem um rosto desenhado com o dedo.'),
    olhe(0, OL.oficina, -1, 2, 'O gato do oleiro. Dizem que ele já quebrou mais vaso do que o oleiro já fez. Ele olha para você como quem não lembra de nada disso.'),
    olhe(0, OL.forno, -1, 3, 'O forninho de barro, ainda quente. O oleiro coloca uma pedrinha na porta para saber se o fogo está bom: se a pedra estala, está.'),
    olhe(0, OL.secagem, 0, 0, 'Pés de barro pendurados na parede: promessas para o templo da cura. Alguém pediu para andar de novo. Do lado, um par de pés de criança.'),
    olhe(0, OL.pintura, 0, 0, 'A sala de pintar. Os potes ganham cor aqui: lutadores, golfinhos, uvas. Num deles, pela metade, três figuras de mão dada na frente do Coliseu.'),
    olhe(0, OL.cozinha, 0, -1, 'Um ninho de palha num caixote: a cama do gato. Ele tem uma cama melhor que a do oleiro e sabe disso.'),
    olhe(0, OL.secagem, 1, 1, 'Atrás das oferendas, um vaso pequeno fechado com cera. Dentro, sacudindo, faz barulho de moeda. No vaso está escrito: PARA A ESCOLA DO MESTRE LINO, QUANDO REABRIR.', { escondida: true }),
    olhe(0, OL.quarto, 5, 0, '', {
      abrir: { titulo: 'A cômoda do oleiro', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Estecas', icone: 'mao', texto: 'As ferramentas de alisar o barro, de osso e de madeira. A preferida é uma colher sem cabo.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Encomendas', icone: 'pagina', texto: 'Uma lista de encomendas: 40 ÂNFORAS PARA O CAIS. 1 VASO TORTO PARA A SENHORA DO TERCEIRO ANDAR, QUE GOSTA DE TORTO.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Caco pintado', icone: 'quadro', texto: 'Um caco de um vaso que o gato quebrou. Era o mais bonito. O oleiro guardou o pedaço com o desenho.' }] },
      ] },
    }),
    olhe(0, OL.cozinha, 3, 0, '', {
      abrir: { titulo: 'A despensa do oleiro', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Peixe seco', icone: 'saco', texto: 'Um peixe seco embrulhado e amarrado bem alto. Escondido do gato. Por enquanto.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Lentilhas', icone: 'saco', texto: 'Lentilhas num pote que o próprio oleiro fez. O pote é mais bonito que a comida.' }, { nome: 'Vinho', icone: 'gota', texto: 'Um jarro de vinho aguado. Bom para o calor do forno.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, OL.visitas, 3, 3, 'O quarto das visitas. Na parede, as letras do alfabeto feitas de barro. Quando a escola do Mestre Lino fechou, as crianças da rua vinham aprender aqui.'),
    olhe(0, OL.sala, 5, 9, 'A mesa de barro da sala, cheia de bichinhos feitos pelas crianças: um cavalo de cinco pernas, um leão que parece um gato, um gato que parece um leão.'),
    olhe(1, OL.argila, 0, 0, 'O porão da argila. O barro dorme aqui no frio, embrulhado em pano molhado, para não endurecer. O oleiro diz que barro bom é barro que descansou.'),
  ],
};

// ================================================================ A BARBEARIA DO COSME
// Na frente a sala de espera (a tabela de preços, os bancos), com o lavatório das cabeças de um lado e a sala
// dos dentes do outro; atrás dela a sala das cadeiras, comprida, com quatro cadeiras viradas para os
// espelhos. Do lado, o corredor da casa: de um lado a sala do Cosme (com a escada do sótão), a cozinha e o
// quarto dele; do outro a latrina, a rouparia das toalhas e o quarto da mãe, pertinho da barbearia, para ela
// ouvir as notícias. Em cima o sótão das tabuinhas (as fofocas de anos) e o varal das toalhas.
const BB = {
  espera: [9, 27, 22, 34] as R,
  cadeiras: [1, 15, 22, 25] as R,
  lavCabecas: [1, 27, 7, 34] as R,
  dentes: [24, 27, 36, 34] as R,
  corredor: [24, 1, 26, 25] as R,
  sala: [12, 1, 22, 13] as R,
  cozinha: [1, 1, 10, 6] as R,
  quarto: [1, 8, 10, 13] as R,
  latrina: [28, 1, 36, 6] as R,
  rouparia: [28, 8, 36, 13] as R,
  mae: [28, 15, 36, 25] as R,
  sotao: [1, 1, 18, 10] as R,
  varal: [20, 1, 36, 10] as R,
};
const BARBEIRO: Planta = {
  porta: 15,
  parede: '#e6d6b8',
  paredeEstilo: 'azulejo',
  escadas: [{ x: 12, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a barbearia',
      w: 38,
      h: 36,
      larguraDasPortas: 2,
      portasPrincipais: [0, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala de espera (a tabela de preços, os bancos, a mesa das notícias)
        comodo('sala de espera', BB.espera, XADREZ, [
          [0, 0, 'banco-espera'], [3, 0, 'prateleira-unguentos'], [10, 0, 'vaso-grande'], [11, 0, 'ganchos-toalha'], [13, 0, 'braseiro'],
          [0, 3, 'banco-espera', 'leste'], [0, 6, 'vaso-grande', 'leste'],
          [9, 4, 'mesa'], [9, 5, 'banco', 'norte'],
          [2, -1, 'placa-precos', 'norte'], [3, -1, 'banco-comprido', 'norte'], [9, -1, 'banco-comprido', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
          [5, 4, 'tapete'],
        ]),
        // 1: a sala das cadeiras (os espelhos, as tesouras, as quatro cadeiras, o armário das toalhas)
        comodo('sala das cadeiras', BB.cadeiras, MOSAICO, [
          [0, 0, 'espelho-bronze'], [2, 0, 'tesouras-na-parede'], [3, 0, 'espelho-vestiario'], [5, 0, 'toalhas-barbeiro'], [6, 0, 'toalhas-mornas'], [8, 0, 'espelho-bronze'], [10, 0, 'bacia-barbeiro'], [12, 0, 'prateleira-unguentos'], [16, 0, 'braseiro'], [18, 0, 'vaso-grande'], [-2, 0, 'comoda'],
          [0, 4, 'prateleira-unguentos', 'leste'], [0, 6, 'banco-espera', 'leste'], [0, 8, 'cesto-roupa', 'leste'], [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 8, 'pilha-toalhas', 'oeste'],
          [2, 3, 'cadeira-barbeiro', 'norte'], [6, 3, 'cadeira-barbeiro', 'norte'], [10, 3, 'cadeira-barbeiro', 'norte'], [14, 3, 'cadeira-barbeiro', 'norte'],
          [3, 6, 'mesa'], [3, 7, 'banco', 'norte'], [8, 6, 'mesa'], [8, 7, 'banco', 'norte'], [17, 6, 'banco-espera'],
          [0, -1, 'balde-agua', 'norte'], [7, -1, 'cesto-roupa', 'norte'], [9, -1, 'tanque-agua', 'norte'], [18, -1, 'vaso-grande', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [17, 3, 'tapete'],
        ]),
        // 2: o lavatório das cabeças (a água quente, a toalha morna)
        comodo('lavatório', BB.lavCabecas, LADRILHO_AZUL, [
          [0, 0, 'balde-agua'], [-1, 0, 'pilha-toalhas'],
          [0, 2, 'tanque-agua', 'leste'], [0, 5, 'unguentos-termas', 'leste'], [-1, 3, 'ganchos-toalha', 'oeste'],
          [3, 4, 'banco-banho'],
          [0, -1, 'sabao-cinza', 'norte'], [-1, -1, 'bacia-barbeiro', 'norte'],
        ]),
        // 3: a sala dos dentes (a caixa dos dentes com nome, o leito, os frascos)
        comodo('sala dos dentes', BB.dentes, PEDRA, [
          [0, 0, 'prateleira-frascos'], [2, 0, 'caixa-dentes'], [4, 0, 'prateleira-unguentos'], [8, 0, 'braseiro-pedras'], [-1, 0, 'bacia-curas'],
          [5, 3, 'leito-cura'], [7, 3, 'banco'],
          [-1, 3, 'prateleira-unguentos', 'oeste'], [-1, 6, 'balde-agua', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 4: o corredor da casa
        comodo('corredor', BB.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'pilha-toalhas'], [0, 12, 'lamparina-pendurada', 'leste'], [-1, 14, 'lamparina-pendurada', 'oeste'], [0, -1, 'vaso-grande'], [-1, -1, 'cesto-roupa'],
          [1, 10, 'passadeira', 'leste'],
        ]),
        // 5: a sala do Cosme (a mesa da tabuinha das fofocas, o sofá, a escada do sótão)
        comodo('sala', BB.sala, MOSAICO, [
          [2, 0, 'larario'], [3, 0, 'castical'], [5, 0, 'estante'], [8, 0, 'braseiro'], [-1, 0, 'vaso-grande'],
          [0, 6, 'sofa', 'leste'], [-1, 2, 'estante', 'oeste'], [-1, 10, 'pilha-almofadas', 'oeste'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte'], [7, 9, 'mesa'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'cesto-roupa', 'norte'], [6, -1, 'vaso-grande', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [3, 4, 'tapete-grande'],
        ], { paredeEstilo: 'reboco', parede: '#d8c4a4' }),
        // 6: a cozinha
        comodo('cozinha', BB.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [3, 0, 'despensa'], [6, 0, 'potes-ervas'], [7, 0, 'balcao-potes'], [-1, 0, 'barril'],
          [0, 3, 'pilha-lenha', 'leste'],
          [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [7, -1, 'tanque-agua', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#ece4d4' }),
        // 7: o quarto do Cosme (a cômoda dos cachinhos)
        comodo('quarto do Cosme', BB.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'estante'], [7, 0, 'espelho-bronze'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado', 'leste'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [7, -1, 'braseiro', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [4, 3, 'tapete-azul'],
        ], { paredeEstilo: 'reboco', parede: '#d8c4a4' }),
        // 8: a latrina
        comodo('latrina', BB.latrina, LADRILHO_AZUL, [
          [0, 0, 'balde-agua'], [2, 0, 'latrina'], [5, 0, 'espelho-bronze'], [6, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'],
          [-1, 3, 'tanque-agua', 'oeste'],
          [4, 3, 'banco-banho'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a rouparia das toalhas (as toalhas da mãe, com o pontinho vermelho)
        comodo('rouparia das toalhas', BB.rouparia, TABUA, [
          [0, 0, 'nichos-trouxas'], [3, 0, 'pilha-toalhas'], [4, 0, 'toalhas-mornas'], [6, 0, 'nichos-trouxas'], [-1, 0, 'cesto-roupa'],
          [-1, 3, 'pilha-toalhas', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [6, -1, 'varal-roupa', 'norte'],
        ]),
        // 10: o quarto da mãe do Cosme (a cama, o tear, a roca, os novelos)
        comodo('quarto da mãe', BB.mae, TABUA_RUIVA, [
          [0, 0, 'cama'], [1, 0, 'tear'], [4, 0, 'larario'], [6, 0, 'estante'], [-1, 0, 'braseiro'],
          [0, 8, 'cesto-roupa', 'leste'], [-1, 3, 'comoda', 'oeste'],
          [3, 5, 'mesa'], [3, 6, 'cadeira', 'norte'],
          [2, -1, 'novelos', 'norte'], [3, -1, 'roca', 'norte'], [6, -1, 'cesto-flores', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [3, 4, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e6d6b8' }),
      ],
      // a barbearia: o lavatório pelas cadeiras, os dentes pela espera; a casa só pelo corredor
      semPorta: [[0, 2], [1, 5], [1, 7], [3, 4], [3, 10], [6, 7], [8, 9], [9, 10]],
    },
    {
      // o SÓTÃO (pela escada da sala)
      nome: 'o sótão das tabuinhas',
      nivel: 1,
      w: 38,
      h: 12,
      parede: '#d8c4a4',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão das tabuinhas', BB.sotao, TABUA_CINZA, [
          [0, 0, 'estante'], [3, 0, 'estante'], [6, 0, 'caixas-velhas'], [7, 0, 'caixas-velhas'], [9, 0, 'lamparina-pendurada'], [14, 0, 'cadeira-barbeiro'], [-1, 0, 'bau-remendado'],
          [0, 3, 'caixas-velhas', 'leste'], [0, 4, 'caixas-velhas', 'leste'], [0, 7, 'cadeira-barbeiro', 'leste'], [-1, 2, 'barril', 'oeste'], [-1, 8, 'espelho-vestiario', 'oeste'],
          [5, 4, 'mesa-comprida'], [6, 5, 'banco', 'norte'], [11, 4, 'tabuas-empilhadas'], [15, 4, 'caixas-velhas'],
          [0, -1, 'balde-goteira', 'norte'], [3, -1, 'louca-velha', 'norte'], [8, -1, 'cesto-esquecidos', 'norte'], [12, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('varal das toalhas', BB.varal, TABUA, [
          [0, 0, 'cesto-roupa'], [1, 0, 'pilha-toalhas'], [4, 0, 'janela-arco'], [5, 0, 'janela-arco'], [8, 0, 'toalhas-mornas'], [11, 0, 'nichos-trouxas'], [-1, 0, 'balde-agua'],
          [4, 3, 'varal-roupa'], [8, 3, 'varal-roupa'], [12, 3, 'varal-roupa'], [4, 6, 'varal-roupa'], [8, 6, 'varal-roupa'], [12, 6, 'varal-roupa'],
          [-1, 3, 'cesto-roupa', 'oeste'], [-1, 5, 'banco', 'oeste'],
          [0, -1, 'balde-goteira', 'norte'], [4, -1, 'pilha-toalhas', 'norte'], [8, -1, 'novelos', 'norte'], [12, -1, 'roca', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, BB.quarto, 0, 1)],
  sentar: [lugar(0, BB.espera, 0, 0), lugar(0, BB.cadeiras, 2, 3)],
  mover: { 'dentro-barbeiro': lugar(0, BB.cadeiras, 8, 1) },
  olhar: [
    olhe(0, BB.espera, 2, -1, 'A tabela de preços: BARBA, CABELO, DENTE. O dente é o mais barato. Ninguém sabe se isso é bom ou ruim.'),
    olhe(0, BB.cadeiras, 6, 3, 'A outra cadeira, a do espelho grande. É aqui que os senadores sentam quando vêm escondidos. A barba de senador é igual à de todo mundo.'),
    olhe(0, BB.cadeiras, 2, 0, 'As tesouras na parede, da maior para a menor. A menorzinha é de cortar o cabelo das crianças, que choram de qualquer jeito.'),
    olhe(0, BB.dentes, 2, 0, 'A sala dos dentes. Uma caixa cheia de dentes arrancados, cada um com o nome do dono. O Cosme diz que é para devolver, se alguém pedir.'),
    olhe(0, BB.lavCabecas, 0, 2, 'O lavatório. A água é quente, a toalha é morna, e o Cosme fala sem parar. Na Baixada, a barbearia é o lugar onde todas as notícias chegam primeiro.'),
    olhe(0, BB.mae, 1, 0, 'O quarto da mãe do Cosme. Ela não sai mais da cama, mas ainda tece no tear quando o Cosme ajuda a sentar. Todo pano que ela faz vira toalha da barbearia.'),
    olhe(0, BB.sala, 4, 5, 'Na mesa da sala, uma tabuinha com todas as fofocas da semana, anotadas para não esquecer. A última diz: ALGUÉM NOVO NA BAIXADA. FORTE. CALADO.'),
    olhe(0, BB.dentes, 2, 1, 'Embaixo da caixa dos dentes, um dente enorme, de bicho. A etiqueta diz: ELEFANTE. NÃO PERGUNTE.', { escondida: true }),
    olhe(0, BB.cadeiras, 5, 0, '', {
      abrir: { titulo: 'O armário das toalhas', tipo: 'estante', cor: '#c8b898', partes: [
        { nome: 'em cima', itens: [{ nome: 'Navalha', icone: 'gladio', texto: 'A navalha boa, de ferro do Vulcácio. Corta um fio de cabelo no ar.' }] },
        { nome: 'no meio', itens: [{ nome: 'Óleo de barba', icone: 'gota', texto: 'Um vidrinho de óleo com cheiro de cedro. Para os fregueses que pagam a mais.' }, { nome: 'Pente', icone: 'mao', texto: 'Um pente de osso com o nome COSME entalhado.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Toalhas da mãe', icone: 'capa', texto: 'Toalhas tecidas pela mãe dele. Cada uma tem um pontinho vermelho num canto. É a assinatura dela.' }] },
      ] },
    }),
    olhe(0, BB.quarto, 1, 0, '', {
      abrir: { titulo: 'A cômoda do Cosme', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Cachos', icone: 'presente', texto: 'Cachinhos de cabelo amarrados com fita: o primeiro corte de cada criança da Baixada. Os pais pediram para guardar.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas de senador', icone: 'moeda', texto: 'Umas moedas brilhantes, separadas. Gorjeta de senador. O Cosme não gasta: diz que dá azar.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, BB.rouparia, 3, 0, 'A rouparia. Pilhas de toalhas da mãe do Cosme, todas com o pontinho vermelho no canto. Tem mais toalha aqui do que cabeça na Baixada.'),
    olhe(1, BB.sotao, 0, 0, 'O sótão das tabuinhas. Cada tabuinha é uma semana de fofoca da Baixada, empilhadas por ano. O Cosme diz que um dia vai escrever a história do bairro. Só falta tirar as mentiras.'),
    olhe(1, BB.varal, 4, 3, 'O varal das toalhas, no alto, onde bate o sol. Por uma fresta do chão se escuta a barbearia inteira. O Cosme jura que é só para saber quando a água ferveu.'),
  ],
};

// ================================================================ A OFICINA DO FIO
// O Fio mora dentro da oficina: não tem corredor, tudo abre para a sala dos canos, enorme, no meio. Na frente a
// bancada (onde ele atende), com o depósito de peças de um lado e o canto do vento do outro; atrás da sala
// dos canos, o quarto do Fio (com a escada do sótão), o cantinho da irmã, arrumado como ela deixou, e a
// cozinha; do lado a sala das engrenagens (a máquina coberta), a salinha e o lavatório. Em cima a janela dos
// canos e o sótão dos instrumentos quebrados.
const FI = {
  bancada: [13, 29, 27, 36] as R,
  canos: [1, 15, 27, 27] as R,
  deposito: [1, 29, 11, 36] as R,
  vento: [29, 29, 38, 36] as R,
  engrenagens: [29, 15, 38, 27] as R,
  quarto: [1, 1, 9, 13] as R,
  irma: [11, 1, 18, 13] as R,
  cozinha: [20, 1, 28, 13] as R,
  lavatorio: [30, 1, 38, 6] as R,
  sala: [30, 8, 38, 13] as R,
  janela: [1, 1, 18, 10] as R,
  instrumentos: [20, 1, 38, 10] as R,
};
const OFICINA_FIO: Planta = {
  porta: 20,
  parede: '#b8a890',
  paredeEstilo: 'pedra',
  escadas: [{ x: 9, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a oficina',
      w: 40,
      h: 38,
      parede: '#7a7468',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a bancada da frente (onde o Fio atende quem traz coisa quebrada)
        comodo('bancada da frente', FI.bancada, PEDRA_ESCURA, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'prateleira-vasos'], [4, 0, 'caixa-parafusos'], [10, 0, 'rolos-fio'], [11, 0, 'engrenagens-na-parede'], [12, 0, 'caixa-ferramentas-fio'], [-1, 0, 'pilha-sucata'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [-1, 3, 'barril', 'oeste'],
          [3, 4, 'mesa-oficina'], [3, 5, 'banco', 'norte'], [4, 5, 'banco', 'norte'], [10, 4, 'mesa-oficina'], [10, 5, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [3, -1, 'banco-espera', 'norte'], [10, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [6, 5, 'tapete'],
        ]),
        // 1: a sala dos canos (os canos que tocam, as mesas das notas, os instrumentos, a bancada das engrenagens)
        comodo('sala dos canos', FI.canos, PEDRA, [
          [0, 0, 'canos-na-parede'], [1, 0, 'cano-chumbo'], [2, 0, 'canos-saida'], [7, 0, 'tambores-musica'], [8, 0, 'cimbalos'], [9, 0, 'harpa'], [10, 0, 'ferramentas-parede'], [16, 0, 'bancada-engrenagens'], [19, 0, 'engrenagens-na-parede'], [20, 0, 'barril'], [24, 0, 'prateleira-vasos'], [26, 0, 'pilha-sucata'],
          [0, 3, 'canos-na-parede', 'leste'], [0, 5, 'rolos-fio', 'leste'], [0, 7, 'tabuas-empilhadas', 'leste'], [0, 10, 'barril', 'leste'],
          [-1, 2, 'caixa-parafusos', 'oeste'], [-1, 10, 'balde-agua', 'oeste'],
          [4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'], [10, 4, 'mesa-oficina'], [10, 5, 'banco', 'norte'], [11, 5, 'banco', 'norte'], [17, 4, 'mesa-comprida'], [18, 5, 'banco', 'norte'], [22, 4, 'mesa-calculos'], [22, 5, 'banco', 'norte'],
          [4, 8, 'caixa-musica'], [8, 8, 'mesa-comprida'], [9, 9, 'banco', 'norte'], [14, 8, 'tambores-musica'], [16, 8, 'harpa'], [20, 8, 'cano-chumbo'], [21, 8, 'canos-saida'], [24, 8, 'mesa'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [3, -1, 'engrenagens-caixa', 'norte'], [9, -1, 'tabuas-empilhadas', 'norte'], [13, -1, 'rodas-empilhadas', 'norte'], [15, -1, 'pilha-sucata', 'norte'], [23, -1, 'vaso-grande', 'norte'], [-1, -1, 'cesto-esquecidos', 'norte'],
        ]),
        // 2: o depósito de peças (a sucata da cidade inteira)
        comodo('depósito de peças', FI.deposito, TERRA_ESCURA, [
          [0, 0, 'bau-pecas'], [1, 0, 'engrenagens-caixa'], [3, 0, 'pilha-sucata'], [8, 0, 'rodas-empilhadas'], [-1, 0, 'caixas-velhas'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [-1, 3, 'prateleira-vasos', 'oeste'],
          [4, 4, 'mesa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [4, -1, 'pilha-sucata', 'norte'], [7, -1, 'barril', 'norte'], [-1, -1, 'balde-agua', 'norte'],
          [4, 4, 'esteira'],
        ]),
        // 3: o canto do vento (a música escrita na parede, o passarinho de metal)
        comodo('canto do vento', FI.vento, TABUA_CINZA, [
          [0, 0, 'caixa-musica'], [1, 0, 'partituras-na-parede'], [2, 0, 'lamparina-pendurada'], [-2, 0, 'prateleira-vasos'],
          [0, 3, 'harpa', 'leste'], [-1, 3, 'canos-na-parede', 'oeste'], [-1, 5, 'rolos-fio', 'oeste'],
          [4, 4, 'mesa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'passaro-mecanico', 'norte'], [3, -1, 'tambores-musica', 'norte'], [-1, -1, 'cimbalos', 'norte'],
          [3, 3, 'tapete'],
        ]),
        // 4: a sala das engrenagens (a máquina coberta, que toca sozinha com o vento quando achar a nota)
        comodo('sala das engrenagens', FI.engrenagens, TABUA_VELHA, [
          [0, 0, 'bancada-engrenagens'], [2, 0, 'engrenagens-na-parede'], [3, 0, 'caixa-parafusos'], [-2, 0, 'prateleira-vasos'],
          [0, 2, 'ferramentas-parede', 'leste'], [0, 10, 'tabuas-empilhadas', 'leste'], [-1, 6, 'rolos-fio', 'oeste'], [-1, 10, 'barril', 'oeste'],
          [6, 8, 'maquina-coberta'], [2, 9, 'mesa-calculos'], [2, 10, 'banco', 'norte'], [7, 3, 'mesa-oficina'], [7, 4, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [-1, -1, 'pilha-sucata', 'norte'],
        ]),
        // 5: o quarto do Fio (a cama de palha, a estante dos cadernos, a escada do sótão)
        comodo('quarto do Fio', FI.quarto, TABUA_VELHA, [
          [0, 0, 'cama-palha'], [1, 0, 'comoda'], [4, 0, 'estante-cadernos'], [6, 0, 'lamparina-pendurada'],
          [0, 4, 'bau-remendado', 'leste'], [0, 8, 'tabuas-empilhadas', 'leste'], [-1, 4, 'estante', 'oeste'], [-1, 9, 'caixa-musica', 'oeste'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-agua', 'norte'],
          [4, 5, 'tapete-azul'],
        ], { paredeEstilo: 'madeira', parede: '#8a7a68' }),
        // 6: o cantinho da irmã (a cama pequena arrumada, as flautas, a caixinha)
        comodo('cantinho da irmã', FI.irma, TABUA_CLARA, [
          [0, 0, 'cama-crianca'], [1, 0, 'cesto-brinquedos'], [2, 0, 'lira-dourada'], [4, 0, 'estante-flautas'], [-1, 0, 'vaso-grande'],
          [0, 4, 'caixa-lembrancas', 'leste'], [-1, 4, 'estante', 'oeste'], [-1, 9, 'boneca-pano', 'oeste'],
          [3, 6, 'mesa-oficina'], [3, 7, 'banco', 'norte'], [4, 7, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-almofadas', 'norte'],
          [3, 6, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#d8c8b0' }),
        // 7: a cozinha (o meio pão esquecido, os figos da vizinha)
        comodo('cozinha', FI.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [4, 0, 'despensa'], [7, 0, 'potes-ervas'], [-1, 0, 'barril'],
          [0, 3, 'fogareiro', 'leste'], [0, 5, 'balcao-potes', 'leste'], [0, 8, 'pilha-lenha', 'leste'], [-1, 3, 'tanque-agua', 'oeste'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0dcd0' }),
        // 8: o lavatório
        comodo('lavatório', FI.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [6, 0, 'pilha-toalhas'], [-1, 0, 'balde-agua'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'ganchos-toalha', 'oeste'],
          [3, 3, 'banco-banho'],
          [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a salinha (o altarzinho, o sofá onde o Fio dorme quando esquece de ir para a cama)
        comodo('salinha', FI.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'estante'], [6, 0, 'braseiro'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'sofa', 'oeste'],
          [2, 2, 'mesa'], [2, 3, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
      ],
      // o depósito e o canto do vento não abrem para a bancada; os quartos não abrem um para o outro
      semPorta: [[0, 2], [0, 3], [5, 6], [6, 7], [7, 8]],
    },
    {
      // em cima: a JANELA DOS CANOS e o sótão dos instrumentos (pela escada do quarto do Fio)
      nome: 'a janela dos canos',
      nivel: 1,
      w: 40,
      h: 12,
      parede: '#8a7a68',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('janela dos canos', FI.janela, TABUA, [
          [0, 0, 'canos-saida'], [1, 0, 'janela-arco'], [2, 0, 'janela-arco'], [4, 0, 'canos-na-parede'], [5, 0, 'prateleira-vasos'], [11, 0, 'ferramentas-parede'], [12, 0, 'tabuas-empilhadas'], [-1, 0, 'caixa-musica'],
          [0, 3, 'cano-chumbo', 'leste'], [0, 4, 'cano-chumbo', 'leste'], [-1, 2, 'barril', 'oeste'], [-1, 8, 'rolos-fio', 'oeste'],
          [5, 4, 'mesa-calculos'], [5, 5, 'banco', 'norte'], [11, 4, 'mesa-oficina'], [11, 5, 'banco', 'norte'], [15, 4, 'passaro-mecanico'], [8, 7, 'cimbalos'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'pilha-sucata', 'norte'], [9, -1, 'tambores-musica', 'norte'], [13, -1, 'harpa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
          [4, 3, 'tapete-grande'],
        ]),
        comodo('sótão dos instrumentos', FI.instrumentos, TABUA_CINZA, [
          [0, 0, 'harpa'], [1, 0, 'tambores-musica'], [2, 0, 'cimbalos'], [5, 0, 'estante-flautas'], [9, 0, 'caixas-velhas'], [10, 0, 'caixas-velhas'], [13, 0, 'rodas-empilhadas'], [15, 0, 'lamparina-pendurada'], [-1, 0, 'bau-remendado'],
          [0, 2, 'cano-chumbo', 'leste'], [0, 8, 'caixas-velhas', 'leste'], [-1, 3, 'barril', 'oeste'], [-1, 4, 'barril', 'oeste'],
          [3, 4, 'rolos-fio'], [6, 4, 'mesa-comprida'], [7, 5, 'banco', 'norte'], [13, 4, 'pilha-sucata'], [14, 4, 'pilha-sucata'], [10, 7, 'tambores-musica'], [16, 7, 'caixa-musica'],
          [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'louca-velha', 'norte'], [8, -1, 'tabuas-empilhadas', 'norte'], [12, -1, 'balde-goteira', 'norte'], [-1, -1, 'cesto-esquecidos', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, FI.quarto, 0, 1)],
  mover: { 'cano-fio': lugar(0, FI.canos, 1, 0) },
  olhar: [
    olhe(0, FI.canos, 10, 4, 'A mesa do meio, cheia de canos cortados, cada um de um tamanho. Do lado de cada um, uma letra: DÓ, RÉ, MI. Falta uma letra no fim da fila.'),
    olhe(0, FI.canos, 16, 0, 'A bancada das engrenagens. Peças pequenas, encomendadas ao Vulcácio, arrumadas por tamanho. O Fio não diz para que servem. Ainda.'),
    olhe(0, FI.vento, 1, 0, 'A música escrita na parede do canto do vento: linhas e pontinhos. É parecida com a que alguém riscou lá embaixo, no esgoto.'),
    olhe(0, FI.vento, 0, -1, 'Um passarinho de metal. Dando corda, ele abre o bico e toca três notas. Depois para, como se esperasse a quarta.'),
    olhe(0, FI.deposito, 3, 0, 'O depósito de peças. Sucata da cidade inteira: um pedaço de roda de biga, uma trombeta amassada, uma chave sem porta.'),
    olhe(0, FI.irma, 0, 1, 'O cantinho da irmã do Fio. A cama pequena está arrumada, com uma flauta em cima do travesseiro. Ninguém dorme nela. Ninguém tira a flauta.'),
    olhe(1, FI.janela, 1, 0, 'Pela janela dos canos entra o vento da Baixada. Os canos pendurados lá fora tocam sozinhos. De noite, a música desce pela rua inteira.'),
    olhe(0, FI.quarto, 4, 5, 'O quarto do Fio. Uma cama de palha e uma estante cheia de cadernos. Em todos, a mesma coisa: notas, riscadas e escritas de novo.'),
    olhe(0, FI.deposito, 0, 0, 'No fundo do baú de peças, embrulhado em pano, um apito de barro em forma de pássaro. Pintado nele, com letra de criança: DA IRMÃ PARA O FIO.', { escondida: true }),
    olhe(0, FI.irma, 0, 4, '', {
      abrir: { titulo: 'A caixinha da irmã', tipo: 'bau', cor: '#a07a5a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Fita', icone: 'etiqueta', texto: 'Uma fita amarela de cabelo, bem gasta, dobrada com cuidado.' }, { nome: 'Flautinha', icone: 'som', texto: 'Uma flautinha de osso. Só tem três furos. Toca três notas.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Desenho', icone: 'quadro', texto: 'Um desenho de duas crianças tocando música na frente de uma casa. Uma tem um cano na mão. A outra, uma flauta.' }] },
      ] },
    }),
    olhe(0, FI.quarto, 4, 0, '', {
      abrir: { titulo: 'A estante dos cadernos', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Caderno das notas', icone: 'livro', texto: 'Um caderno de notas musicais. Cada página tenta uma quarta nota diferente. Todas riscadas.' }] },
        { nome: 'no meio', itens: [{ nome: 'Desenho de máquina', icone: 'engrenagem', texto: 'O desenho de uma máquina de canos que toca sozinha com o vento. Embaixo: QUANDO ACHAR A NOTA.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Pedido ao ferreiro', icone: 'pagina', texto: 'Um pedido para o Vulcácio: UMA ENGRENAGEM QUE GIRE SEM BARULHO. O ferreiro escreveu embaixo: PRONTA.' }] },
      ] },
    }),
    olhe(0, FI.cozinha, 4, 0, '', {
      abrir: { titulo: 'A despensa do Fio', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Pão', icone: 'saco', texto: 'Meio pão duro. O Fio esquece de comer quando está montando alguma coisa.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Figos', icone: 'folha', texto: 'Figos que a vizinha deixa na porta toda semana, sem bater.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, FI.engrenagens, 6, 8, 'Uma máquina coberta com um pano. Por baixo, canos e engrenagens, e um lugar vazio no meio, do tamanho de um cano só. O Fio não deixa ninguém levantar o pano.'),
    olhe(0, FI.sala, 2, 2, 'A salinha. O sofá tem a marca de alguém que dorme sentado. Na mesa, um caderno aberto e uma caneca de leite frio, esquecida desde ontem.'),
    olhe(1, FI.instrumentos, 0, 0, 'O sótão dos instrumentos quebrados. Uma harpa sem corda, um tambor furado, uma trombeta torta. O Fio diz que cada um ainda sabe uma nota. Só precisa de alguém que escute.'),
  ],
};

// ================================================================ OS BANHOS BARATOS
// Os banhos são uma fila de salas, uma abrindo para a outra, como nas termas de verdade (só que baratas): a
// entrada, o vestiário, a sala fria, o banho morno e a piscina quente; a lavanderia das toalhas fica atrás da
// piscina e a sala de massagem atrás da sala fria. Do banho morno sai o corredor da casa do dono: o quarto
// dele (com o porquinho), a latrina, a cozinha e a sala. No fim do corredor a escada desce para a cisterna e
// para a fornalha que esquenta o chão da piscina.
const BN = {
  entrada: [16, 24, 29, 32] as R,
  vestiario: [1, 24, 14, 32] as R,
  toalhas: [31, 24, 44, 32] as R,
  fria: [1, 12, 14, 22] as R,
  morno: [16, 12, 29, 22] as R,
  quente: [31, 12, 44, 22] as R,
  massagem: [1, 1, 10, 10] as R,
  corredor: [12, 8, 44, 10] as R,
  quarto: [12, 1, 19, 6] as R,
  latrina: [21, 1, 27, 6] as R,
  cozinha: [29, 1, 36, 6] as R,
  sala: [38, 1, 44, 6] as R,
  cisterna: [1, 1, 22, 10] as R,
  fornalha: [24, 1, 44, 10] as R,
};
const BANHOS: Planta = {
  porta: 22,
  parede: '#d8ccb4',
  paredeEstilo: 'azulejo',
  escadas: [{ x: 44, y: 8, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'os banhos',
      w: 46,
      h: 34,
      parede: '#c8d8e0',
      larguraDasPortas: 2,
      portasPrincipais: [0, 7],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada (a tabela de preços, o balcão da moeda, as sandálias de banho)
        comodo('entrada', BN.entrada, MOSAICO_AGUA, [
          [0, 0, 'sandalias-banho'], [1, 0, 'pilha-toalhas'], [3, 0, 'prateleira-unguentos'], [6, 0, 'banco-banho'], [10, 0, 'vaso-grande'], [12, 0, 'jarros-oleo'], [13, 0, 'pilha-toalhas'],
          [-1, 3, 'banco-comprido', 'oeste'], [-1, 6, 'vaso-grande', 'oeste'],
          [6, 4, 'balcao'], [7, 3, 'banco'],
          [0, -1, 'placa-precos', 'norte'], [2, -1, 'banco-espera', 'norte'], [9, -1, 'banco-espera', 'norte'], [-1, -1, 'balde-agua', 'norte'],
          [5, 6, 'tapete'],
        ]),
        // 1: o vestiário (os nichos com desenho em vez de número)
        comodo('vestiário', BN.vestiario, TABUA_CINZA, [
          [0, 0, 'nichos-trouxas'], [3, 0, 'espelho-vestiario'], [4, 0, 'sandalias-fila'], [9, 0, 'banco-vestiario'], [12, 0, 'pilha-toalhas'], [13, 0, 'vaso-grande'],
          [0, 3, 'banco-vestiario', 'leste'], [-1, 1, 'ganchos-toalha', 'oeste'], [-1, 7, 'pilha-toalhas', 'oeste'],
          [5, 4, 'banco-banho'], [9, 4, 'banco-banho'],
          [0, -1, 'nichos-trouxas', 'norte'], [4, -1, 'espelho-vestiario', 'norte'], [7, -1, 'cesto-roupa', 'norte'], [10, -1, 'sandalias-banho', 'norte'],
          [6, 6, 'esteira'],
        ]),
        // 2: a lavanderia das toalhas (secam no vapor que vem da piscina)
        comodo('lavanderia das toalhas', BN.toalhas, PEDRA_AZUL, [
          [0, 0, 'cesto-roupa'], [1, 0, 'pilha-toalhas'], [3, 0, 'tanque-lavar'], [10, 0, 'ganchos-toalha'], [11, 0, 'sabao-cinza'], [12, 0, 'balde-agua'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'tanque-lavar', 'leste'], [-1, 3, 'varal-roupa', 'oeste'],
          [4, 4, 'tanque-lavar'], [7, 4, 'varal-roupa'], [10, 4, 'varal-roupa'],
          [0, -1, 'toalhas-mornas', 'norte'], [3, -1, 'varal-roupa', 'norte'], [9, -1, 'pilha-toalhas', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 3: a sala fria (a piscina fria do grito, o banco de suar, os estrígilos)
        comodo('sala fria', BN.fria, LADRILHO_AZUL, [
          [0, 0, 'unguentos-termas'], [1, 0, 'tanque-frio'], [7, 0, 'banco-suor'], [10, 0, 'estrigil'], [11, 0, 'balde-agua'], [-1, 0, 'pilha-toalhas'],
          [0, 4, 'banco-banho', 'leste'], [-1, 9, 'jarros-oleo', 'oeste'],
          [5, 5, 'tanque-frio'], [9, 5, 'tanque-frio'],
          [0, -1, 'sandalias-banho', 'norte'], [3, -1, 'banco-banho', 'norte'], [10, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#b8d0dc' }),
        // 4: o banho morno (entre o frio e o quente; onde os velhos passam a tarde)
        comodo('banho morno', BN.morno, MOSAICO_VERDE, [
          [0, 0, 'braseiro-pedras'], [1, 0, 'banco-banho'], [4, 0, 'pedras-quentes'], [9, 0, 'banco-banho'], [12, 0, 'pilha-toalhas'], [13, 0, 'jarros-oleo'],
          [0, 2, 'unguentos-termas', 'leste'], [0, 8, 'toalhas-mornas', 'leste'], [-1, 2, 'estrigil', 'oeste'], [-1, 9, 'balde-agua', 'oeste'],
          [3, 3, 'tanque-frio'], [9, 3, 'tanque-frio'], [6, 7, 'banco-suor'],
          [2, -1, 'vaso-grande', 'norte'], [10, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#c8dcd0' }),
        // 5: a piscina quente (o vapor, as pedras, o peixe com cara de senador no fundo)
        comodo('piscina quente', BN.quente, MOSAICO_FUNDO, [
          [0, 0, 'braseiro-pedras'], [1, 0, 'pedras-quentes'], [3, 0, 'toalhas-mornas'], [4, 0, 'pilha-toalhas'], [7, 0, 'jarros-oleo'], [9, 0, 'banco-banho'], [-1, 0, 'balde-agua'],
          [0, 2, 'banco-banho', 'leste'], [0, 8, 'nichos-trouxas', 'leste'], [-1, 3, 'banco-suor', 'oeste'], [-1, 7, 'unguentos-termas', 'oeste'],
          [4, 3, 'tanque-frio'], [6, 3, 'tanque-frio'], [8, 3, 'tanque-frio'], [4, 5, 'tanque-frio'], [6, 5, 'tanque-frio'], [8, 5, 'tanque-frio'],
          [0, -1, 'pilha-toalhas', 'norte'], [3, -1, 'sandalias-banho', 'norte'], [10, -1, 'vaso-grande', 'norte'], [-1, -1, 'braseiro-pedras', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#c8d8e0' }),
        // 6: a sala de massagem (as mãos enormes do massagista)
        comodo('sala de massagem', BN.massagem, MOSAICO_VERDE, [
          [0, 0, 'prateleira-unguentos'], [3, 0, 'jarra-oleo'], [4, 0, 'toalhas-termas'], [5, 0, 'pilha-toalhas'], [7, 0, 'leito-cura'], [-1, 0, 'leito-cura'],
          [0, 7, 'braseiro-pedras', 'leste'], [-1, 4, 'banco-banho', 'oeste'],
          [3, 4, 'catre'], [6, 4, 'catre'],
          [0, -1, 'cesto-roupa', 'norte'], [8, -1, 'balde-agua', 'norte'], [-1, -1, 'jarros-oleo', 'norte'],
        ]),
        // 7: o corredor da casa do dono (a escada da fornalha no fim)
        comodo('corredor', BN.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [8, 0, 'lamparina-pendurada'], [16, 0, 'lamparina-pendurada'], [25, 0, 'vaso-grande'],
          [4, -1, 'banco-comprido', 'norte'], [15, -1, 'banco-comprido', 'norte'], [28, -1, 'pilha-toalhas', 'norte'],
          [17, 1, 'passadeira'],
        ], { paredeEstilo: 'reboco', parede: '#d8ccb4' }),
        // 8: o quarto do dono (o porquinho de barro, a cômoda do desenho da terma)
        comodo('quarto do dono', BN.quarto, TABUA, [
          [0, 0, 'cama'], [1, 0, 'comoda'], [4, 0, 'estante'], [-1, 0, 'cofrinho'],
          [0, 3, 'bau-remendado', 'leste'], [-1, 3, 'cesto-roupa', 'oeste'],
          [3, 3, 'mesa'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#d8ccb4' }),
        // 9: a latrina
        comodo('latrina', BN.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'espelho-bronze'], [4, 0, 'bacia-barbeiro'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 2, 'balde-agua', 'oeste'], [-1, 3, 'ganchos-toalha', 'oeste'],
          [2, 2, 'banco-banho'],
          [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 10: a cozinha
        comodo('cozinha', BN.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [3, 0, 'despensa'], [6, 0, 'potes-ervas'], [-1, 0, 'barril'],
          [0, 3, 'pilha-lenha', 'leste'], [-1, 3, 'tanque-agua', 'oeste'],
          [3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#ece4d4' }),
        // 11: a sala do dono
        comodo('sala', BN.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [-1, 3, 'pilha-almofadas', 'oeste'],
          [3, 2, 'mesa'], [3, 3, 'banco', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#d8ccb4' }),
      ],
      // os banhos em fila; a entrada não abre direto no banho morno nem na lavanderia; a casa só pelo corredor
      semPorta: [[0, 2], [0, 4], [3, 7], [5, 7], [6, 7], [6, 8], [8, 9], [9, 10], [10, 11]],
    },
    {
      // embaixo: a CISTERNA e a FORNALHA (pela escada do fim do corredor)
      nome: 'a fornalha',
      nivel: -1,
      w: 46,
      h: 12,
      parede: '#5a5048',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('cisterna dos banhos', BN.cisterna, PEDRA_AZUL, [
          [0, 0, 'tanque-agua'], [3, 0, 'cano-chumbo'], [4, 0, 'canos-saida'], [8, 0, 'tanque-frio'], [12, 0, 'tanque-frio'], [16, 0, 'balde-agua'], [-1, 0, 'cano-chumbo'],
          [0, 3, 'balde-goteira', 'leste'], [0, 7, 'escora-viga', 'leste'], [-1, 2, 'balde-agua', 'oeste'], [-1, 8, 'escora-viga', 'oeste'],
          [5, 4, 'tanque-frio'], [9, 4, 'tanque-frio'], [13, 4, 'tanque-frio'],
          [0, -1, 'caixas-velhas', 'norte'], [4, -1, 'tabuas-empilhadas', 'norte'], [10, -1, 'balde-goteira', 'norte'], [16, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('fornalha', BN.fornalha, TERRA_CARVAO, [
          [0, 0, 'forja-grande'], [3, 0, 'pilha-lenha'], [4, 0, 'pilha-lenha'], [5, 0, 'carvao-ferraria'], [8, 0, 'forno-pedra'], [12, 0, 'balde-agua'], [14, 0, 'pa-forno'], [-2, 0, 'tabuas-empilhadas'],
          [0, 2, 'carvao-ferraria', 'leste'], [-1, 3, 'barril', 'oeste'], [-1, 6, 'balde-agua', 'oeste'],
          [5, 4, 'escora-viga'], [10, 4, 'escora-viga'], [15, 4, 'caixas-velhas'], [4, 7, 'pilha-sucata'], [8, 7, 'mesa'], [13, 7, 'lingotes'],
          [0, -1, 'sacos-grao', 'norte'], [1, -1, 'sacos-grao', 'norte'], [6, -1, 'tabuas-empilhadas', 'norte'], [12, -1, 'rodas-empilhadas', 'norte'], [17, -1, 'cesto-esquecidos', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, BN.quarto, 0, 1)],
  sentar: [lugar(0, BN.fria, 7, 0), lugar(0, BN.vestiario, 9, 0)],
  mover: { 'dentro-banhos': lugar(0, BN.quente, 4, 6) },
  olhar: [
    olhe(0, BN.entrada, 0, -1, 'A tabela da entrada: BANHO, UMA MOEDA. BANHO COM TOALHA, DUAS. BANHO COM CONVERSA, DE GRAÇA. A conversa é sempre de graça na Baixada.'),
    olhe(0, BN.quente, 0, 0, 'O braseiro de pedras quentes. Jogando água nelas sobe um vapor que embaça tudo. Dentro do vapor, todo mundo fica igual: ninguém é rico, ninguém é pobre.'),
    olhe(0, BN.fria, 5, 5, 'A piscina fria. Quem sai da quente e pula aqui solta um grito que se ouve da rua. É o grito oficial dos Banhos Baratos.'),
    olhe(0, BN.fria, 10, 0, 'Os estrígilos, uns raspadores curvos de bronze para tirar o suor e o óleo da pele. Um deles é de madeira. É o da criançada.'),
    olhe(0, BN.vestiario, 0, 0, 'Os nichos de roupa do vestiário. Cada um tem um desenho em vez de número: um peixe, uma lua, uma bota. Quem não sabe ler acha o seu do mesmo jeito.'),
    olhe(0, BN.massagem, 3, 4, 'A sala de massagem. O massagista tem as mãos enormes e cantarola enquanto trabalha. Os lutadores da arena dormem na maca antes da música acabar.'),
    olhe(0, BN.quarto, -1, 0, 'O cofrinho do dono, um porquinho de barro bem gordo. Ele diz que um dia vai abrir uma terma de verdade. O porquinho ainda não acha.'),
    olhe(0, BN.toalhas, 7, 4, 'A lavanderia das toalhas. Elas secam penduradas no vapor que sobe dos banhos. Nunca secam direito. Ninguém reclama.'),
    olhe(0, BN.quente, 5, 3, 'No fundo da piscina quente, perto do peixe com cara de senador, alguém desenhou outro bem pequeno: um peixe de coroa, com cara de Censor, fugindo.', { escondida: true }),
    olhe(0, BN.vestiario, 0, -1, '', {
      abrir: { titulo: 'Os nichos de roupa', tipo: 'estante', cor: '#8a8070', partes: [
        { nome: 'nicho do peixe', itens: [{ nome: 'Túnica', icone: 'capa', texto: 'Uma túnica de pescador, cheirando a rio. O dono está lá dentro, no vapor, há duas horas.' }] },
        { nome: 'nicho da lua', itens: [{ nome: 'Sandálias', icone: 'mao', texto: 'Um par de sandálias do Tito, uma de cada cor.' }] },
        { nome: 'nicho da bota', itens: [{ nome: 'Capacete de guarda', icone: 'escudo', texto: 'Um capacete de guarda. Até guarda toma banho. Sem capacete.' }] },
      ] },
    }),
    olhe(0, BN.quarto, 1, 0, '', {
      abrir: { titulo: 'A cômoda do dono', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Desenho da terma', icone: 'quadro', texto: 'O desenho de uma terma enorme, com colunas e estátuas. Em cima, a letra dele: OS BANHOS CAROS. UM DIA.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Sabão bom', icone: 'gota', texto: 'Um sabão de azeite, cheiroso. O dono guarda para ele. Os fregueses usam o da Rufina.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Achados', icone: 'chave', texto: 'Coisas esquecidas nos banhos: um anel, uma chave, um dente de leite. Tudo esperando dono.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, BN.morno, 6, 7, 'O banho morno, entre o frio e o quente. Os velhos da Baixada passam a tarde inteira aqui, discutindo quem ganhou uma corrida de bigas de trinta anos atrás.'),
    olhe(1, BN.fornalha, 1, 1, 'A fornalha. O fogo daqui esquenta o chão da piscina quente, lá em cima, por canos de barro. Se apagar, os banhos viram banhos frios. E caros não ficam nunca.'),
    olhe(1, BN.cisterna, 8, 0, 'A cisterna. A água chega do aqueduto por um cano velho e espera aqui, escura e quieta. Dizem que mora nela um peixe que nunca viu o sol.'),
  ],
};

// ================================================================ A CASA DO TECELÃO
// A casa é partida ao meio por um corredor comprido: do lado direito o trabalho (a loja dos panos na frente,
// a sala dos teares, e no fundo a tinturaria e a novelaria); do lado esquerdo a casa, uma sala embaixo da
// outra (a sala do tapete de retalhos, a sala dos mapas de pano, a cozinha com a latrina e o quarto do
// tecelão, com a escada). Em cima o quarto do aprendiz e o sótão dos panos.
const TC = {
  loja: [25, 25, 42, 32] as R,
  teares: [25, 13, 42, 23] as R,
  tinturaria: [25, 1, 33, 11] as R,
  novelaria: [35, 1, 42, 11] as R,
  corredor: [21, 1, 23, 32] as R,
  quarto: [1, 1, 19, 7] as R,
  latrina: [1, 9, 7, 15] as R,
  cozinha: [9, 9, 19, 15] as R,
  mapas: [1, 17, 19, 24] as R,
  sala: [1, 26, 19, 32] as R,
  aprendiz: [1, 1, 12, 10] as R,
  sotao: [14, 1, 30, 10] as R,
};
const TECELAO: Planta = {
  porta: 33,
  parede: '#e4d4b4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 19, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a tecelagem',
      w: 44,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja dos panos (listrado, xadrez, liso; e o das estrelas)
        comodo('loja dos panos', TC.loja, PALHA, [
          [0, 0, 'tecidos-coloridos'], [1, 0, 'tecidos-coloridos'], [3, 0, 'nichos-trouxas'], [10, 0, 'nichos-trouxas'], [13, 0, 'novelos'], [14, 0, 'cesto-roupa'], [-1, 0, 'vaso-grande'],
          [0, 3, 'panos-secando', 'leste'], [-1, 3, 'panos-na-parede', 'oeste'], [-1, 5, 'cesto-roupa', 'oeste'],
          [4, 4, 'balcao'], [5, 3, 'banco'], [11, 4, 'mesa-costura'], [11, 5, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [1, -1, 'banco-espera', 'norte'], [12, -1, 'banco-espera', 'norte'], [-1, -1, 'novelos', 'norte'],
          [7, 5, 'tapete'],
        ]),
        // 1: a sala dos teares (os teares grandes, as rocas, as mesas de costura)
        comodo('sala dos teares', TC.teares, TABUA_CLARA, [
          [0, 0, 'cesto-roupa'], [1, 0, 'bau-remendado'], [2, 0, 'espelho-bronze'], [7, 0, 'tear'], [9, 0, 'tear'], [11, 0, 'roca'], [12, 0, 'novelos'], [16, 0, 'nichos-trouxas'],
          [-1, 3, 'roca', 'oeste'], [-1, 5, 'novelos', 'oeste'], [-1, 8, 'cesto-roupa', 'oeste'],
          [3, 3, 'mesa-costura'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'], [8, 4, 'mesa-costura'], [8, 5, 'banco', 'norte'], [13, 3, 'mesa'], [13, 4, 'banco', 'norte'], [14, 4, 'banco', 'norte'],
          [3, 7, 'tear'], [3, 8, 'banco', 'norte'], [13, 7, 'tear'], [13, 8, 'banco', 'norte'],
          [0, -1, 'panos-secando', 'norte'], [3, -1, 'tecidos-coloridos', 'norte'], [11, -1, 'vaso-grande', 'norte'], [-1, -1, 'balde-agua', 'norte'],
          [8, 4, 'tapete-azul'],
        ]),
        // 2: a tinturaria (azul de planta, vermelho de bicho)
        comodo('tinturaria', TC.tinturaria, PEDRA, [
          [0, 0, 'tina-vermelha'], [1, 0, 'tina-azul'], [3, 0, 'panos-secando'], [6, 0, 'balde-agua'], [-1, 0, 'tina-vermelha'],
          [0, 3, 'panos-secando', 'leste'], [0, 7, 'tina-azul', 'leste'], [-1, 3, 'pilha-lenha', 'oeste'], [-1, 4, 'caldeirao', 'oeste'],
          [4, 4, 'tanque-lavar'], [4, 7, 'varal-roupa'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#c8d0d8' }),
        // 3: a novelaria (os novelos de todas as cores)
        comodo('novelaria', TC.novelaria, TABUA, [
          [0, 0, 'cesto-roupa'], [1, 0, 'novelos'], [3, 0, 'nichos-trouxas'], [6, 0, 'roca'], [-1, 0, 'novelos'],
          [0, 3, 'cesto-roupa', 'leste'], [0, 6, 'tecidos-coloridos', 'leste'], [-1, 3, 'nichos-trouxas', 'oeste'], [-1, 7, 'roca', 'oeste'],
          [3, 5, 'mesa-costura'], [3, 6, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'balde-agua', 'norte'],
          [3, 5, 'esteira'],
        ]),
        // 4: o corredor comprido (os panos pendurados)
        comodo('corredor', TC.corredor, TABUA_RUIVA, [
          [0, 0, 'vaso-grande'], [-1, 0, 'tecidos-coloridos'], [0, 8, 'lamparina-pendurada', 'leste'], [-1, 10, 'panos-na-parede', 'oeste'], [-1, 25, 'lamparina-pendurada', 'oeste'], [0, -1, 'vaso-grande'], [-1, -1, 'cesto-roupa'],
          [1, 14, 'passadeira', 'leste'],
        ]),
        // 5: o quarto do tecelão (a cama, a cômoda das agulhas, o tear de casa, a escada do sótão)
        comodo('quarto do tecelão', TC.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'comoda'], [5, 0, 'tear'], [8, 0, 'janela-arco'], [9, 0, 'estante'], [13, 0, 'cesto-roupa'], [16, 0, 'vaso-grande'],
          [0, 3, 'bau-remendado', 'leste'],
          [8, 3, 'mesa'], [8, 4, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [7, -1, 'espelho-bronze', 'norte'], [12, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cesto-flores', 'norte'],
          [8, 3, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a8' }),
        // 6: a latrina (pelo quarto)
        comodo('latrina', TC.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'ganchos-toalha', 'oeste'], [-1, 2, 'balde-agua', 'oeste'],
          [3, 3, 'banco-banho'],
          [0, -1, 'espelho-bronze', 'norte'], [3, -1, 'bacia-barbeiro', 'norte'], [-1, -1, 'sabao-cinza', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 7: a cozinha (a sopa sai sempre um pouco azul)
        comodo('cozinha', TC.cozinha, LADRILHO, [
          [0, 0, 'panelas-penduradas'], [1, 0, 'fogao'], [3, 0, 'despensa'], [6, 0, 'potes-ervas'], [7, 0, 'forno-pequeno-barro'], [-1, 0, 'barril'],
          [0, 3, 'pilha-lenha', 'leste'],
          [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
          [0, -1, 'cesto-legumes', 'norte'], [2, -1, 'tanque-agua', 'norte'], [8, -1, 'anforas-vinho', 'norte'], [-1, -1, 'sacos-grao', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#ece4d4' }),
        // 8: a sala dos mapas de pano (cada pano um bairro de Roma)
        comodo('sala dos mapas de pano', TC.mapas, TABUA_ESCURA, [
          [0, 0, 'bau-remendado'], [1, 0, 'cesto-roupa'], [3, 0, 'varal-roupa'], [6, 0, 'tecidos-coloridos'], [7, 0, 'novelos'], [9, 0, 'estante'], [12, 0, 'mapa-canos'], [13, 0, 'panos-na-parede'], [15, 0, 'espelho-bronze'], [-2, 0, 'comoda'],
          [0, 3, 'pilha-mapas', 'leste'], [0, 5, 'estante', 'leste'],
          [6, 3, 'mesa-mapa'], [9, 4, 'banco', 'oeste'], [6, 5, 'banco', 'norte'], [12, 3, 'mesa-costura'], [12, 4, 'banco', 'norte'],
          [3, -1, 'varal-roupa', 'norte'], [14, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [5, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#d8c0a0' }),
        // 9: a sala (o tapete de retalhos do bairro inteiro)
        comodo('sala', TC.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [6, 0, 'braseiro'], [13, 0, 'panos-na-parede'], [15, 0, 'vaso-grande'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'leito-mesa', 'leste'],
          [7, 3, 'mesa'], [7, 4, 'banco', 'norte'], [8, 4, 'banco', 'norte'], [13, 3, 'sofa'],
          [0, -1, 'pilha-almofadas', 'norte'], [4, -1, 'vaso-grande', 'norte'], [11, -1, 'cesto-flores', 'norte'], [-1, -1, 'braseiro', 'norte'],
          [6, 2, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a8' }),
      ],
      // a loja e a tinturaria não abrem no corredor da casa; a latrina pelo quarto; a cozinha pelo corredor
      semPorta: [[0, 4], [2, 4], [2, 3], [5, 7], [6, 7], [6, 8], [7, 8]],
    },
    {
      // em cima: o QUARTO DO APRENDIZ e o SÓTÃO DOS PANOS (pela escada do quarto do tecelão)
      nome: 'o sótão dos panos',
      nivel: 1,
      w: 32,
      h: 12,
      parede: '#e0c8a8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('quarto do aprendiz', TC.aprendiz, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'bau-remendado'], [3, 0, 'janela-arco'], [5, 0, 'estante'], [8, 0, 'comoda'], [-1, 0, 'cesto-roupa'],
          [0, 4, 'roca', 'leste'], [0, 6, 'novelos', 'leste'], [-1, 2, 'pilha-almofadas', 'oeste'], [-1, 8, 'vaso-grande', 'oeste'],
          [5, 4, 'tear'], [5, 5, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [4, -1, 'espelho-bronze', 'norte'], [8, -1, 'cesto-flores', 'norte'],
        ]),
        comodo('sótão dos panos', TC.sotao, TABUA_CINZA, [
          [0, 0, 'tecidos-coloridos'], [1, 0, 'tecidos-coloridos'], [3, 0, 'caixas-velhas'], [8, 0, 'panos-secando'], [11, 0, 'novelos'], [12, 0, 'rolos-corda'], [-1, 0, 'bau-remendado'],
          [0, 2, 'caixas-velhas', 'leste'], [0, 7, 'caixas-velhas', 'leste'], [-1, 3, 'tear', 'oeste'], [-1, 7, 'roca', 'oeste'],
          [4, 4, 'varal-roupa'], [8, 4, 'varal-roupa'], [12, 4, 'varal-roupa'], [6, 7, 'mesa-comprida'], [7, 8, 'banco', 'norte'],
          [3, -1, 'cesto-esquecidos', 'norte'], [12, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, TC.quarto, 0, 1)],
  sentar: [lugar(0, TC.teares, 8, 5)],
  mover: { 'dentro-tecelao': lugar(0, TC.teares, 9, 0) },
  olhar: [
    olhe(0, TC.teares, 7, 0, 'O tear grande. O tecelão diz que tecer é como pensar: um fio de cada vez, para lá e para cá, até virar uma coisa só.'),
    olhe(0, TC.teares, 11, 0, 'A roca de fiar, girando devagar. A lã vira fio, o fio vira pano, o pano vira roupa. A roupa vira trapo e volta para cá virar tapete.'),
    olhe(0, TC.tinturaria, 1, 0, 'As tinas de tinta: azul de planta, vermelho de bicho. As mãos do tecelão são de duas cores. Nunca saem.'),
    olhe(0, TC.loja, 0, 0, 'Os panos da loja: listrado, xadrez, liso. Um deles tem um desenho de estrelas que, olhando bem, formam um caminho.'),
    olhe(0, TC.mapas, 6, 3, 'A sala dos mapas de pano. Cada pano é um bairro de Roma, bordado ponto por ponto. O da Baixada é o mais completo: tem até as goteiras.'),
    olhe(0, TC.sala, 6, 2, 'Na sala, um tapete de retalhos. Cada retalho veio de uma roupa de alguém do bairro. O tecelão sabe a história de cada um.'),
    olhe(0, TC.mapas, 0, 3, 'Na pilha de mapas, um pano dobrado bem pequeno. Aberto, é um mapa do esgoto, com uma estrela bordada num lugar que não é nenhuma rua.', { escondida: true }),
    olhe(0, TC.novelaria, 1, 0, '', {
      abrir: { titulo: 'Os novelos', tipo: 'estante', cor: '#a08a60', partes: [
        { nome: 'em cima', itens: [{ nome: 'Novelo azul', icone: 'corda', texto: 'Um novelo azul da cor do céu do meio-dia. É o mais pedido.' }] },
        { nome: 'no meio', itens: [{ nome: 'Novelo dourado', icone: 'estrela', texto: 'Um novelo de fio dourado, caríssimo. Só para bordar coisa importante.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Novelo preto', icone: 'corda', texto: 'Um novelo preto que ninguém compra. O tecelão usa para bordar as ruas nos mapas.' }] },
      ] },
    }),
    olhe(0, TC.quarto, 2, 0, '', {
      abrir: { titulo: 'A cômoda do tecelão', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Agulhas de bordar', icone: 'mao', texto: 'Agulhas fininhas, de bordar mapa. A mais fina é de espinho de peixe.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Encomenda', icone: 'pagina', texto: 'Um pedido: UM MAPA DA BAIXADA, COM TODOS OS BECOS. Sem nome. Pago adiantado. O tecelão achou estranho e fez assim mesmo.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Pano de criança', icone: 'capa', texto: 'O primeiro pano que ele teceu, torto e cheio de buraco. Guardado como um troféu.' }] },
      ] },
    }),
    // ---- as falas novas (RASCUNHO)
    olhe(0, TC.cozinha, 7, 0, 'O forninho da cozinha tem uma mancha azul na porta. O tecelão mexe a panela com a mão de tinta. A sopa sai sempre um pouco azul.'),
    olhe(1, TC.aprendiz, 5, 4, 'O tear pequeno do aprendiz. O pano dele ainda sai torto, com um buraco a cada palmo. O tecelão guarda todos, como guardou o primeiro dele.'),
    olhe(1, TC.sotao, -1, 3, 'Um tear velho, quebrado, com um pano pela metade ainda preso nos fios: o começo de um mapa de Roma inteira. Parou numa rua sem nome.'),
  ],
};

export const PLANTAS_GRANDES_BAIXADA_1: Record<string, Planta> = {
  lavanderia: LAVANDERIA,
  sapataria: SAPATARIA,
  taverna: TAVERNA,
  ferraria: FERRARIA,
  padaria: PADARIA,
  oleiro: OLEIRO,
  barbeiro: BARBEIRO,
  'oficina-fio': OFICINA_FIO,
  banhos: BANHOS,
  tecelao: TECELAO,
};
