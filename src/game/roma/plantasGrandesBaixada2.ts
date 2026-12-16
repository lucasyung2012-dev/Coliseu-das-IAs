import type { Comodo, MovelDaPlanta, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';

/**
 * AS CASAS GRANDES DA BAIXADA, LEVA 2 (10/12/2026), do jeito da Casa do Relojoeiro (plantaCasaRelojoeiro.ts, o protótipo
 * aprovado pelo Lucas: "uma planta de um andar bem gigante, bem detalhada, vários quartos, uma sala... podia ter
 * um porão, um sótão"). O pombal, a comida de rua do Prisco, a ervanária da Ópia, a escola do Mestre Lino, a
 * carpintaria, o estábulo, a oficina dos canos do Plúmbio, a casa do Aquário Caio, o moinho da Ceres e o
 * Castelo da Água. Cada uma com o ofício na frente (o balcão, a oficina, as baias, as mós, o tanque) e a casa
 * atrás ou em cima; as que não são casa (a escola, o estábulo, o moinho e o castelo) com o lugar de trabalho
 * bem grande e o quarto de quem cuida.
 *
 * As regras que o Lucas tirou testando a casa da Lívia valem aqui (tests/casasGrandesBaixada2.test.ts): corredor
 * de 3, portas de 2 (3 no corredor e no salão principal), nenhum cômodo com menos de 6 de chão, tudo que parece
 * passagem é passagem, um baú por cômodo, um tapete por cômodo, sem jardim dentro de casa.
 *
 * Estas plantas ficam no lugar das antigas (plantasBaixada.ts, que continua lá). As falas antigas continuam
 * todas, na mesma ordem (os ids planta-<prédio>-<n> são pela ordem), só mudaram de lugar; as falas novas, do
 * fim da lista, e o que tem dentro dos móveis novos são RASCUNHO para o Lucas reescrever.
 */

type Ret = [number, number, number, number];
type Mv = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
/** A coluna dx do cômodo (negativo conta da parede da direita: -1 é a última coluna). */
const X = (r: Ret, dx: number) => (dx >= 0 ? r[0] + dx : r[2] + 1 + dx);
/** A linha dy do cômodo (negativo conta da parede de baixo: -1 é a última linha). */
const Y = (r: Ret, dy: number) => (dy >= 0 ? r[1] + dy : r[3] + 1 + dy);
/** Os móveis do cômodo, com (dx, dy) contados do canto dele (ver X e Y). */
const mv = (r: Ret, ...ms: Mv[]): MovelDaPlanta[] => ms.map(([dx, dy, t, f]) => (f ? [X(r, dx), Y(r, dy), t, f] : [X(r, dx), Y(r, dy), t]));
/** Um ponto do cômodo no andar (para o que olhar, a cama e o assento). */
const em = (andar: number, r: Ret, dx: number, dy: number) => ({ andar, x: X(r, dx), y: Y(r, dy) });
const comodo = (nome: string, r: Ret, piso: Comodo['piso'], moveis: MovelDaPlanta[], mais: Partial<Comodo> = {}): Comodo => ({ nome, r, piso, moveis, ...mais });

const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_RUIVA = { tipo: 'tabuas' as const, cor: '#8a5a34', cor2: '#c88a4a' };
const TABUA_CINZA = { tipo: 'tabuas' as const, cor: '#8a8070', cor2: '#5a5448' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_POMBO = { tipo: 'terra' as const, cor: '#7a6448', cor2: '#e8e4dc' };
const TERRA_VERDE = { tipo: 'terra' as const, cor: '#6a5a3a', cor2: '#4a7a34' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_AZUL = { tipo: 'pedra' as const, cor: '#9aa4a8', cor2: '#6a7a80' };
const PEDRA_CHUMBO = { tipo: 'pedra' as const, cor: '#6e6c6a', cor2: '#585654' };
const PEDRA_RACHADA = { tipo: 'pedra' as const, cor: '#8a7462', cor2: '#5a4434' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_PAO = { tipo: 'ladrilho' as const, cor: '#c89a6a', cor2: '#f0e8d8' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#5a8a6a', cor2: '#d0dcc8' };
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

// ================================================================================================
// A CASA DO POMBAL: o pombeiro guarda os recados de todo mundo e nunca conta o que escreveu. Na frente, o
// balcão dos recados (das caixinhas de cartas até o corredor), a sala de escrever (onde ele escreve para quem não
// sabe) e a enfermaria dos pombos (do aprendiz); atrás do corredor, a sala dos pombos (com a escada de mão para
// o telhado), a despensa do milho, a cozinha e o lavatório; no meio, o quarto do pombeiro e o do aprendiz. No
// sótão, o telhado dos pombos, a sala dos mapas e o depósito das gaiolas.
// ================================================================================================
const PB = {
  balcao: [18, 14, 27, 28] as Ret,
  corredor: [1, 10, 40, 12] as Ret,
  pombos: [1, 1, 16, 8] as Ret,
  despensa: [18, 1, 23, 8] as Ret,
  cozinha: [25, 1, 32, 8] as Ret,
  lavatorio: [34, 1, 40, 8] as Ret,
  quarto: [1, 14, 16, 20] as Ret,
  escrever: [1, 22, 16, 28] as Ret,
  aprendiz: [29, 14, 40, 20] as Ret,
  enfermaria: [29, 22, 40, 28] as Ret,
  // o sótão
  mapas: [1, 1, 10, 12] as Ret,
  telhado: [12, 1, 30, 12] as Ret,
  gaiolas: [32, 1, 40, 12] as Ret,
};

const POMBAL: Planta = {
  porta: 22,
  parede: '#dcc8a8',
  paredeEstilo: 'reboco',
  // a escada de mão no canto da sala dos pombos sobe para o telhado
  escadas: [{ x: 16, y: 1, de: 0, ate: 1, tipo: 'escada-pintor' }],
  andares: [
    {
      nome: 'o pombal de baixo',
      w: 42,
      h: 30,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão dos recados, da porta da rua até o corredor: as caixinhas de cartas, o balcão no meio, a
        // gaiola dos que acabaram de chegar e os bancos de quem espera resposta
        comodo('balcão dos recados', PB.balcao, PALHA_POMBO, mv(PB.balcao,
          [0, 0, 'nichos-cartas'], [2, 0, 'mapa-rotas-pombo'], [6, 0, 'gaiola-grande'], [7, 0, 'bebedouro-aves'], [8, 0, 'arquivo-gaveteiro'],
          [0, 2, 'lamparina-pendurada', 'leste'], [0, 3, 'estante', 'leste'], [0, 7, 'banco-espera', 'leste'], [0, -1, 'vaso-grande'],
          [-1, 3, 'nichos-cartas', 'oeste'], [-1, 7, 'banco-espera', 'oeste'], [-1, -1, 'saco-milho'],
          [3, 5, 'balcao', 'norte'], [4, 4, 'banco'],
          [2, -1, 'cesto-penas'], [7, -1, 'mesa-bilhetes', 'norte'],
          [4, 10, 'passadeira', 'leste'],
        ), { paredeEstilo: 'madeira', parede: '#a08a6a' }),
        // 1: o corredor comprido que liga tudo
        comodo('corredor', PB.corredor, TABUA, mv(PB.corredor,
          [0, 0, 'vaso-grande'], [11, 0, 'lamparina-pendurada'], [30, 0, 'lamparina-pendurada'], [-1, 0, 'vaso-grande'],
          [0, 2, 'banco-espera', 'norte'], [-1, 2, 'cesto-penas'],
          [13, 1, 'passadeira'],
        )),
        // 2: a sala dos pombos: os ninhos em fileira nas paredes, os poleiros, a mesa de amarrar os bilhetes e a
        // escada de mão para o telhado
        comodo('sala dos pombos', PB.pombos, TERRA_POMBO, mv(PB.pombos,
          [0, 0, 'ninhos-pombo'], [1, 0, 'ninhos-pombo'], [2, 0, 'ninhos-pombo'], [3, 0, 'ninhos-pombo'], [4, 0, 'ninhos-pombo'], [5, 0, 'poleiro'],
          [8, 0, 'gaiola-pombos'], [9, 0, 'bebedouro-aves'], [10, 0, 'sementes-aves'], [11, 0, 'ninhos-pombo'], [12, 0, 'ninhos-pombo'], [13, 0, 'ninhos-pombo'],
          [0, 2, 'ninhos-pombo', 'leste'], [0, 3, 'ninhos-pombo', 'leste'], [0, 4, 'ninhos-pombo', 'leste'], [0, -1, 'saco-milho'], [2, -1, 'sacos-grao'],
          [-1, 3, 'ninho-palha'], [-1, 5, 'bebedouro-aves'], [-1, -1, 'balde-agua'], [11, -1, 'cesto-penas'],
          [4, 3, 'poleiro'], [9, 3, 'mesa-bilhetes'], [9, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'madeira', parede: '#a08a6a' }),
        // 3: a despensa do milho (só pela cozinha)
        comodo('despensa do milho', PB.despensa, TERRA, mv(PB.despensa,
          [0, 0, 'despensa'], [2, 0, 'sacos-grao'], [3, 0, 'saco-milho'], [4, 0, 'anforas-trigo'], [5, 0, 'barril'],
          [0, 2, 'sementes-aves', 'leste'], [0, 4, 'saco-milho', 'leste'], [0, -1, 'sementes-saquinhos'], [3, -1, 'barril'],
          [2, 4, 'modius'],
        ), { paredeEstilo: 'pedra', parede: '#c8b898' }),
        // 4: a cozinha (o pombeiro e o aprendiz comem na mesa da cozinha)
        comodo('cozinha', PB.cozinha, LADRILHO, mv(PB.cozinha,
          [0, 0, 'fogao'], [2, 0, 'forno-pequeno-barro'], [3, 0, 'balcao-potes'], [5, 0, 'tanque-agua'], [7, 0, 'pilha-lenha'],
          [0, 2, 'ervas-penduradas', 'leste'], [0, 6, 'caldeirao', 'leste'], [0, -1, 'sacos-farinha'],
          [-1, 2, 'panelas-penduradas', 'oeste'], [-1, 3, 'prateleira-vasos', 'oeste'], [-1, -1, 'cesto-legumes'], [-2, -1, 'cesto-paes'],
          [3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'],
          [2, 3, 'tapete'],
        ), { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 5: o lavatório
        comodo('lavatório', PB.lavatorio, LADRILHO_AZUL, mv(PB.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'espelho-bronze'], [4, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'bacia-barbeiro'], [-1, 5, 'balde-agua'],
          [0, 3, 'banco-banho', 'leste'], [0, -1, 'sabao-cinza'],
          [3, 4, 'balde-agua'],
          [2, 2, 'tapete-azul'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 6: o quarto do pombeiro (a cama com o baú no pé, a escrivaninha, a estante e o poleiro do pombo velho)
        comodo('quarto do pombeiro', PB.quarto, TABUA_VELHA, mv(PB.quarto,
          [0, 0, 'comoda'], [3, 0, 'espelho-bronze'], [13, 0, 'castical'], [14, 0, 'cama'], [15, 0, 'castical'], [13, 1, 'bau-remendado'],
          [-1, 4, 'cesto-roupa'],
          [0, 2, 'lamparina-pendurada', 'leste'], [0, 3, 'escrivaninha', 'leste'], [1, 3, 'cadeira', 'oeste'],
          [0, -1, 'estante', 'norte'], [4, -1, 'pilha-almofadas'], [11, -1, 'poleiro'], [-1, -1, 'vaso-grande'],
          [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
          [5, 2, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#e4d4b4' }),
        // 7: a sala de escrever: a mesa do pombeiro, a do aprendiz, os tinteiros e o banco de quem espera
        comodo('sala de escrever', PB.escrever, TABUA, mv(PB.escrever,
          [0, 0, 'estante'], [2, 0, 'estante-cadernos'], [4, 0, 'prateleira-tinteiros'], [7, 0, 'lamparina-pendurada'], [9, 0, 'pilha-rolos'], [10, 0, 'caixote-livros'], [12, 0, 'arquivo-gaveteiro'], [-1, 0, 'vaso-papiro'],
          [0, 3, 'mapa-estrelas', 'leste'],
          [5, 3, 'mesa-copista'], [5, 4, 'cadeira', 'norte'], [6, 2, 'banco'],
          [10, 3, 'escrivaninha'], [10, 4, 'cadeira', 'norte'],
          [0, -1, 'banco-espera', 'norte'], [4, -1, 'cesto-esquecidos'], [13, -1, 'penas-escrever'], [14, -1, 'cesto-penas'],
          [4, 2, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#e8dcc0' }),
        // 8: o quarto do aprendiz (o menino que cuida dos pombos doentes)
        comodo('quarto do aprendiz', PB.aprendiz, TABUA_CLARA, mv(PB.aprendiz,
          [0, 0, 'cama-crianca'], [1, 0, 'bau-viajante'], [2, 0, 'castical'], [8, 0, 'comoda'], [-1, 0, 'cesto-roupa'],
          [-1, 3, 'escrivaninha', 'oeste'], [-2, 3, 'banco'],
          [0, -1, 'cesto-brinquedos'], [1, -1, 'gaiola-pombos'], [9, -1, 'estante', 'norte'],
          [2, 3, 'mesa'], [2, 4, 'banco', 'norte'],
          [4, 2, 'tapete-azul'],
        ), { paredeEstilo: 'reboco', parede: '#d8e0c8' }),
        // 9: a enfermaria dos pombos: as gaiolas dos machucados, os ninhos de palha, a mesa de enfaixar
        comodo('enfermaria dos pombos', PB.enfermaria, PALHA, mv(PB.enfermaria,
          [0, 0, 'prateleira-unguentos'], [2, 0, 'jarra-gotas'], [3, 0, 'lamparina-pendurada'], [8, 0, 'gaiola-pombos'], [9, 0, 'gaiola-pombos'], [10, 0, 'ninho-palha'], [11, 0, 'ninho-palha'],
          [-1, 2, 'bebedouro-aves'], [-1, 4, 'sementes-aves'],
          [0, -1, 'balde-agua'], [1, -1, 'cesto-penas'], [7, -1, 'pilha-toalhas'], [-1, -1, 'cesto-ervas'],
          [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [7, 3, 'bacia-curas'],
        ), { paredeEstilo: 'reboco', parede: '#e0d8c0' }),
      ],
      // a despensa só pela cozinha; o lavatório não abre na cozinha; os quartos não abrem no balcão nem na sala
      // de escrever; o quarto do aprendiz abre na enfermaria (é ele quem cuida dos pombos doentes)
      semPorta: [[3, 1], [3, 2], [4, 5], [6, 0], [6, 7], [8, 0]],
    },
    {
      // o SÓTÃO (pela escada de mão da sala dos pombos)
      nome: 'o pombal de cima',
      nivel: 1,
      w: 42,
      h: 14,
      parede: '#a08a6a',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sala dos mapas', PB.mapas, TABUA, mv(PB.mapas,
          [0, 0, 'estante'], [2, 0, 'pilha-mapas'], [3, 0, 'cesto-penas'], [5, 0, 'mapa-estrelas'], [7, 0, 'globo-celeste'],
          [0, 3, 'lamparina-pendurada', 'leste'], [0, 5, 'arquivo-gaveteiro', 'leste'],
          [-1, 2, 'telescopio-pequeno'], [-1, 8, 'mapa-mar', 'oeste'],
          [0, -1, 'caixote-livros'], [1, -1, 'pilha-rolos'], [-2, -1, 'estante-alta', 'norte'],
          [3, 4, 'mesa-mapa'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'],
          [2, 4, 'tapete'],
        )),
        // o telhado dos pombos: o pombal grande, com a janela por onde eles saem
        comodo('telhado dos pombos', PB.telhado, PALHA, mv(PB.telhado,
          [0, 0, 'ninhos-pombo'], [1, 0, 'ninhos-pombo'], [2, 0, 'ninhos-pombo'], [3, 0, 'ninhos-pombo'],
          [5, 0, 'ninhos-pombo'], [6, 0, 'ninhos-pombo'], [7, 0, 'ninhos-pombo'], [8, 0, 'ninhos-pombo'], [9, 0, 'ninhos-pombo'], [10, 0, 'ninhos-pombo'],
          [12, 0, 'janela-arco'], [13, 0, 'janela-arco'], [15, 0, 'poleiro'], [16, 0, 'ninhos-pombo'], [17, 0, 'ninhos-pombo'], [18, 0, 'ninhos-pombo'],
          [0, 2, 'ninhos-pombo', 'leste'], [0, 3, 'ninhos-pombo', 'leste'], [0, 8, 'ninhos-pombo', 'leste'], [0, 9, 'ninhos-pombo', 'leste'],
          [-1, 2, 'ninhos-pombo', 'oeste'], [-1, 3, 'ninhos-pombo', 'oeste'], [-1, 8, 'ninhos-pombo', 'oeste'], [-1, 9, 'ninhos-pombo', 'oeste'],
          [0, -1, 'ninhos-pombo', 'norte'], [1, -1, 'ninhos-pombo', 'norte'], [2, -1, 'ninhos-pombo', 'norte'], [3, -1, 'ninhos-pombo', 'norte'], [4, -1, 'ninhos-pombo', 'norte'], [5, -1, 'ninhos-pombo', 'norte'],
          [8, -1, 'saco-milho'], [9, -1, 'sementes-aves'],
          [14, -1, 'ninhos-pombo', 'norte'], [15, -1, 'ninhos-pombo', 'norte'], [16, -1, 'ninhos-pombo', 'norte'], [17, -1, 'ninhos-pombo', 'norte'], [18, -1, 'ninhos-pombo', 'norte'],
          [6, 5, 'bebedouro-aves'], [9, 4, 'poleiro'], [12, 5, 'gaiola-grande'], [7, 8, 'mesa'], [7, 9, 'banco', 'norte'],
        )),
        // o depósito das gaiolas: as gaiolas velhas, os sacos e a mesa de consertar gaiola
        comodo('depósito das gaiolas', PB.gaiolas, TABUA_VELHA, mv(PB.gaiolas,
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [3, 0, 'gaiola-pombos'], [4, 0, 'gaiola-grande'], [6, 0, 'sacos-grao'], [7, 0, 'saco-milho'], [8, 0, 'balde-goteira'],
          [0, 2, 'cesto-penas', 'leste'], [0, 8, 'rodas-empilhadas', 'leste'], [0, 10, 'bau-remendado', 'leste'],
          [0, -1, 'caixas-velhas'], [3, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'cesto-esquecidos'],
          [3, 5, 'mesa-oficina'], [3, 6, 'banco', 'norte'],
        )),
      ],
    },
  ],
  camas: [em(0, PB.quarto, 14, 1), em(0, PB.aprendiz, 0, 1)],
  sentar: [em(1, PB.mapas, 3, 6), em(0, PB.balcao, 0, 8)],
  mover: { 'dentro-pombal': em(0, PB.balcao, 7, -1) },
  olhar: [
    { ...em(0, PB.pombos, 2, 0), texto: 'Os ninhos dos pombos, um em cima do outro, como uma ínsula de pombo. Cada ninho tem um nome escrito embaixo. Os pombos não sabem ler, mas sabem qual é o seu.' },
    { ...em(0, PB.balcao, 6, 0), texto: 'Na gaiola grande ficam os pombos que acabaram de chegar. Um deles ainda tem o bilhetinho amarrado na pata, esperando alguém tirar.' },
    { ...em(0, PB.balcao, 2, 0), texto: 'O mapa das rotas dos pombos. Cada linha é um caminho que eles sabem de cor. Uma linha nova, a lápis, vai até o alto do Palatino.' },
    { ...em(0, PB.balcao, 0, 0), texto: 'As caixinhas de recado. Quem não sabe escrever fala o recado para o pombeiro, e ele escreve. Ele nunca conta o que escreveu.' },
    { ...em(1, PB.telhado, 12, 0), texto: 'Do telhado, os pombos saem voando todos juntos, dão uma volta em cima da Baixada e voltam. O pombeiro diz que é para eles não esquecerem onde moram.' },
    { ...em(1, PB.mapas, 3, 4), texto: 'A mesa dos mapas. Um mapa de Roma inteira, com as torres e os telhados onde os pombos podem pousar. As casas da Lei estão marcadas com um X: lá não.' },
    { ...em(1, PB.mapas, 3, 0), texto: 'Embaixo do cesto de penas, um bilhetinho que nunca foi mandado: PARA O LUDUS. ELES NÃO ESTÃO SOZINHOS.', escondida: true },
    {
      ...em(0, PB.quarto, 13, 1), texto: '',
      abrir: { titulo: 'O baú do pombeiro', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Fitas de pata', icone: 'etiqueta', texto: 'Fitinhas de cores para amarrar na pata dos pombos: vermelho é urgente, azul é saudade, verde é só bom dia.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Bilhetes guardados', icone: 'pagina', texto: 'Os bilhetes mais bonitos que já passaram por aqui. O pombeiro guardou uma cópia. Um diz só: AINDA LEMBRO DA SUA RISADA.' }] },
      ] },
    },
    {
      ...em(1, PB.mapas, 0, 0), texto: '',
      abrir: { titulo: 'A estante dos mapas', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Mapa do céu', icone: 'mapa', texto: 'Um mapa do céu de noite. Os pombos voam pelo sol, mas o pombeiro diz que os bons voam pelas estrelas.' }] },
        { nome: 'no meio', itens: [{ nome: 'Livro dos pombos', icone: 'livro', texto: 'O nome de cada pombo e de onde ele sabe voltar. Os que voltam de mais longe têm uma estrelinha.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Rota riscada', icone: 'mapa', texto: 'Um mapa com a rota de um pombo riscada a carvão. Ela passa por cima do Palatino, onde pombo nenhum devia passar.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, PB.escrever, 5, 3), texto: 'A mesa onde o pombeiro escreve o recado de quem não sabe escrever. Ele lê em voz alta no fim e pergunta: É ISSO MESMO QUE VOCÊ QUER DIZER?' },
    { ...em(0, PB.quarto, 11, -1), texto: 'Um poleiro no canto do quarto. É do Nuvem, o pombo mais velho do pombal. Ele não voa mais longe. Dorme aqui, perto do pombeiro.' },
    { ...em(0, PB.enfermaria, 5, 3), texto: 'A mesa de cuidar dos pombos machucados, com tirinhas de pano para enfaixar asa. O aprendiz dá nome para cada um. Este se chama TEIMOSO.' },
    { ...em(0, PB.aprendiz, 1, -1), texto: 'A gaiolinha do aprendiz, com o primeiro pombo que ele criou sozinho. O pombo ainda erra o caminho de volta. O menino diz que ele só gosta de passear.' },
    { ...em(1, PB.mapas, -1, 2), texto: 'Uma lunetinha virada para a janela. O pombeiro conta os pombos que voltam. Quando falta um, ele fica aqui até escurecer.' },
  ],
};

// ================================================================================================
// A COMIDA DE RUA DO PRISCO: na frente, o balcão de comer (os potes enterrados no balcão, as mesas dos
// fregueses) e a salinha do avô (onde ficam o nicho e a colher dele); o corredor sobe pelo meio da casa: de um
// lado a cozinha grande, o depósito (com a escada do porão) e o lavatório; do outro, a sala da família, o quarto
// do Prisco e o quarto do avô, do jeito que ele deixou. No porão, a adega do molho de peixe e o defumadouro.
// ================================================================================================
const TP = {
  balcao: [1, 24, 30, 30] as Ret,
  corredor: [22, 1, 24, 22] as Ret,
  cozinha: [1, 14, 20, 22] as Ret,
  deposito: [1, 1, 12, 12] as Ret,
  lavatorio: [14, 1, 20, 12] as Ret,
  quarto: [26, 1, 34, 9] as Ret,
  quartoAvo: [36, 1, 44, 9] as Ret,
  sala: [26, 11, 44, 22] as Ret,
  salinha: [32, 24, 44, 30] as Ret,
  // o porão
  adega: [1, 1, 13, 14] as Ret,
  defumadouro: [15, 1, 28, 14] as Ret,
};

const TERMOPOLIO: Planta = {
  porta: 23,
  parede: '#e0c49a',
  paredeEstilo: 'reboco',
  escadas: [{ x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a comida de rua',
      w: 46,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão de comer: os potes enterrados no balcão, os canecos, as mesas dos fregueses
        comodo('balcão de comer', TP.balcao, LADRILHO, mv(TP.balcao,
          [0, 0, 'prateleira-vasos'], [3, 0, 'anforas-vinho'], [4, 0, 'anforas-garum'], [6, 0, 'placa-precos'], [12, 0, 'lamparina-pendurada'], [14, 0, 'barril'], [15, 0, 'barril'], [-1, 0, 'cesto-paes'],
          [0, 2, 'anforas-vinho', 'leste'], [0, 4, 'anforas-pontudas', 'leste'],
          [2, 3, 'balcao-potes'], [4, 3, 'balcao-potes'], [6, 3, 'balcao-canecos'],
          [13, 3, 'mesa-taverna'], [13, 4, 'banco-comprido', 'norte'], [17, 3, 'mesa-jogo-dados'], [17, 4, 'banco', 'norte'], [18, 4, 'banco', 'norte'],
          [25, 3, 'mesa-taverna'], [25, 4, 'banco-comprido', 'norte'],
          [0, -1, 'vaso-grande'], [11, -1, 'gato-taberna'], [-1, -1, 'vaso-grande'],
        ), { paredeEstilo: 'tijolo', parede: '#c87a4a' }),
        // 1: o corredor que sobe pelo meio da casa
        comodo('corredor', TP.corredor, TABUA, mv(TP.corredor,
          [0, 0, 'vaso-grande'], [2, 0, 'anforas-vinho'], [0, 9, 'lamparina-pendurada', 'leste'], [2, 10, 'afresco', 'oeste'],
          [0, 12, 'banco-espera', 'leste'], [2, 19, 'cesto-paes'],
          [1, 7, 'passadeira', 'leste'],
        )),
        // 2: a cozinha grande: os dois fogões, a grelha das linguiças, o caldeirão da sopa e o forno
        comodo('cozinha', TP.cozinha, LADRILHO_CLARO, mv(TP.cozinha,
          [0, 0, 'fogao'], [2, 0, 'grelha'], [3, 0, 'caldeirao-sopa'], [7, 0, 'forno-pao'], [10, 0, 'balcao-potes'], [12, 0, 'tanque-agua'], [14, 0, 'fogao'], [17, 0, 'pilha-lenha'], [-1, 0, 'cesto-legumes'],
          [0, 2, 'panelas-penduradas', 'leste'], [0, 3, 'prateleira-vasos', 'leste'], [0, 6, 'sacos-farinha'], [0, -1, 'barril'],
          [-1, 2, 'ervas-penduradas', 'oeste'], [-1, 7, 'despensa', 'oeste'],
          [2, -1, 'cesto-paes'], [4, -1, 'tabuleiro-paes'], [13, -1, 'sacos-grao'],
          [5, 4, 'mesa-massa'], [5, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'], [12, 4, 'mesa-massa'], [12, 5, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 3: o depósito (com a escada de pedra que desce para o porão)
        comodo('depósito', TP.deposito, TERRA, mv(TP.deposito,
          [2, 0, 'despensa'], [5, 0, 'anforas-pontudas'], [6, 0, 'anforas-garum'], [7, 0, 'sacos-grao'], [8, 0, 'sacos-farinha'], [10, 0, 'barril'], [11, 0, 'barril'],
          [0, 3, 'raizes-penduradas', 'leste'], [0, 4, 'anforas-vinho', 'leste'], [0, 5, 'anforas-vinho', 'leste'], [0, 8, 'cesto-legumes'], [0, 9, 'anforas-pontudas'],
          [-1, 3, 'peixes-pendurados'], [-1, 5, 'cesto-cogumelos'], [-1, 8, 'saco-milho'], [-1, -1, 'cesto-uvas'],
          [0, -1, 'caixas-velhas'], [2, -1, 'barril-pequeno-tras'], [9, -1, 'pilha-lenha'],
          [4, 5, 'barris-taverna'], [7, 5, 'sacos-grao'],
        ), { paredeEstilo: 'pedra', parede: '#c8b898' }),
        // 4: o lavatório
        comodo('lavatório', TP.lavatorio, LADRILHO_AZUL, mv(TP.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'espelho-bronze'], [4, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [0, 2, 'ganchos-toalha', 'leste'], [0, 4, 'banco-banho', 'leste'], [0, 8, 'bacia-barbeiro'], [0, -1, 'sabao-cinza'],
          [-1, 9, 'balde-agua'], [-1, -1, 'cesto-roupa'], [4, -1, 'jarros-perfume'],
          [3, 6, 'tanque-agua'],
          [2, 8, 'tapete-azul'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 5: o quarto do Prisco
        comodo('quarto do Prisco', TP.quarto, TABUA, mv(TP.quarto,
          [0, 0, 'comoda'], [3, 0, 'castical'], [4, 0, 'cama'], [5, 0, 'castical'], [5, 1, 'bau-remendado'], [-1, 0, 'cesto-roupa'],
          [-1, 2, 'estante', 'oeste'], [-1, 6, 'barril-pequeno-tras'],
          [0, -1, 'vaso-grande'], [-2, -1, 'pilha-almofadas'],
          [3, 5, 'mesa'], [3, 6, 'banco', 'norte'],
          [2, 4, 'tapete-azul'],
        ), { paredeEstilo: 'reboco', parede: '#e8d4b0' }),
        // 6: o quarto do avô, do jeito que ele deixou (a cama, a cadeira de balanço, a roca da avó)
        comodo('quarto do avô', TP.quartoAvo, TABUA_ESCURA, mv(TP.quartoAvo,
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [6, 0, 'comoda'], [-1, 0, 'vaso-grande'], [0, 2, 'bau-viajante'],
          [-1, 2, 'cadeira-balanco', 'oeste'], [-1, 5, 'roca'], [0, 5, 'afresco', 'leste'],
          [0, -1, 'estante', 'norte'], [-2, -1, 'cesto-roupa'],
          [3, 4, 'mesa'], [3, 5, 'cadeira', 'norte'],
        ), { paredeEstilo: 'afresco', parede: '#e0c8a8' }),
        // 7: a sala da família: a mesa comprida (onde os vizinhos comem no domingo), o sofá e o braseiro com o gato
        comodo('sala da família', TP.sala, XADREZ_VERMELHO, mv(TP.sala,
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [6, 0, 'afresco'], [8, 0, 'prateleira-miniaturas'], [11, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [7, 5, 'mesa-comprida'], [7, 4, 'cadeira'], [9, 4, 'cadeira'], [7, 6, 'cadeira', 'norte'], [9, 6, 'cadeira', 'norte'],
          [0, 8, 'sofa', 'leste'], [2, 9, 'mesa'], [5, -1, 'diva', 'norte'],
          [-1, 3, 'braseiro'], [-1, 4, 'gato-taberna'], [-1, 7, 'anforas-vinho'],
          [10, -1, 'cesto-paes'], [14, -1, 'banco-espera', 'norte'], [16, -1, 'pilha-almofadas'], [-1, -1, 'vaso-oliveira'],
          [14, 5, 'mesa-dados'], [14, 6, 'banco', 'norte'], [15, 6, 'banco', 'norte'],
          [6, 4, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#e8d0a8' }),
        // 8: a salinha do avô: o nicho com o deusinho e a colher de pau, a mesinha dos fregueses de sempre
        comodo('salinha do avô', TP.salinha, MOSAICO, mv(TP.salinha,
          [0, 0, 'vaso-grande'], [2, 0, 'nicho-deus'], [3, 0, 'velas-chao'], [5, 0, 'prateleira-vasos'], [8, 0, 'lamparina-pendurada'], [-2, 0, 'anforas-vinho'], [-1, 0, 'barril'],
          [-1, 2, 'banco-canto', 'oeste'],
          [2, -1, 'banco-espera', 'norte'], [6, -1, 'cesto-paes'], [-1, -1, 'vaso-oliveira'],
          [6, 3, 'mesa-familia'], [6, 2, 'banco'], [6, 4, 'banco', 'norte'], [7, 4, 'banco', 'norte'],
          [5, 2, 'tapete'],
        )),
      ],
      // a sala da família e a salinha não abrem no balcão de comer; o lavatório não abre no depósito nem na
      // cozinha; o quarto do Prisco não abre no do avô nem na sala
      semPorta: [[0, 7], [8, 7], [3, 4], [4, 2], [5, 6], [5, 7]],
    },
    {
      // o PORÃO (pela escada do depósito)
      nome: 'o porão das linguiças',
      nivel: -1,
      w: 30,
      h: 16,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('adega do molho de peixe', TP.adega, PEDRA, mv(TP.adega,
          [2, 0, 'anforas-garum'], [3, 0, 'anforas-garum'], [4, 0, 'barris-vinho'], [6, 0, 'barris-vinho'], [8, 0, 'quadro-vinhos'], [9, 0, 'anforas-pontudas'], [10, 0, 'anforas-pontudas'], [-1, 0, 'barril'],
          [0, 3, 'barris-vinho', 'leste'], [0, 7, 'barris-vinho', 'leste'], [0, 11, 'sacos-grao'], [0, -1, 'cesto-uvas'],
          [-1, 2, 'anforas-vinho'], [-1, 3, 'anforas-vinho'], [-1, 10, 'lamparina-pendurada', 'oeste'], [-1, -1, 'barril'],
          [3, -1, 'mesa-tacas', 'norte'], [8, -1, 'caixas-velhas'], [9, -1, 'caixas-velhas'],
          [5, 7, 'mesa'], [5, 8, 'banco', 'norte'],
        )),
        // o defumadouro: o fogo baixo, os varais das linguiças e a mesa de encher
        comodo('defumadouro', TP.defumadouro, TERRA_ESCURA, mv(TP.defumadouro,
          [0, 0, 'lareira-taverna'], [3, 0, 'varal-linguicas'], [6, 0, 'varal-linguicas'], [9, 0, 'pilha-lenha'], [11, 0, 'peixes-pendurados'], [12, 0, 'peixes-pendurados'], [-1, 0, 'balde-agua'],
          [-1, 3, 'saco-milho'], [-1, 5, 'sacos-farinha'], [-1, 8, 'barril'], [-1, 11, 'cesto-legumes'],
          [0, 3, 'panelas-penduradas', 'leste'], [0, 10, 'raizes-penduradas', 'leste'], [0, 11, 'anforas-garum', 'leste'],
          [2, -1, 'mesa-sova', 'norte'], [5, -1, 'caixas-velhas'], [9, -1, 'barril-pequeno-tras'], [11, -1, 'cesto-paes'], [-1, -1, 'pilha-lenha'],
          [5, 7, 'mesa-massa'], [5, 8, 'banco', 'norte'], [6, 8, 'banco', 'norte'], [9, 5, 'braseiro-pedras'], [9, 10, 'barris-taverna'],
        )),
      ],
    },
  ],
  camas: [em(0, TP.quarto, 4, 1)],
  sentar: [em(0, TP.balcao, 13, 4), em(0, TP.salinha, -1, 3)],
  mover: { 'dentro-termopolio': em(0, TP.balcao, 2, 3) },
  olhar: [
    { ...em(0, TP.cozinha, 3, 0), texto: 'O caldeirão da sopa do Prisco. Ferve desde de manhã. Ele diz que sopa boa é igual conversa boa: precisa de tempo.' },
    { ...em(0, TP.cozinha, 2, 0), texto: 'A grelha das linguiças. A fumaça sai pela janela e vai até a esquina. Ninguém resiste. É o melhor anúncio da Baixada.' },
    { ...em(0, TP.balcao, 13, 3), texto: 'A mesa dos fregueses. Lutador, guarda, lavadeira e senador disfarçado: todo mundo come em pé ou nesse banco, um do lado do outro.' },
    { ...em(0, TP.salinha, 2, 0), texto: 'A mesinha do avô do Prisco. Um nicho com um deusinho de barro, uma vela e uma colher de pau. Era a colher do avô. A receita começou com ela.' },
    { ...em(1, TP.defumadouro, 3, 0), texto: 'A varanda das linguiças. Elas secam penduradas no vento, como uma cortina que dá fome.' },
    { ...em(1, TP.adega, 2, 0), texto: 'A despensa grande. Ânforas de molho de peixe, sacos de grão e um cheiro forte que não sai da roupa.' },
    { ...em(0, TP.deposito, 0, 9), texto: 'Atrás das ânforas, num tijolo solto, uma tabuinha com a receita da surpresa. Ela diz só: LINGUIÇA. E, embaixo: E CARINHO.', escondida: true },
    {
      ...em(0, TP.cozinha, -1, 7), texto: '',
      abrir: { titulo: 'A despensa do balcão', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Grão-de-bico', icone: 'saco', texto: 'Um saco de grão-de-bico, já de molho para amanhã.' }] },
        { nome: 'prateleira do meio', itens: [{ nome: 'Pimenta', icone: 'brasa', texto: 'Um potinho de pimenta que vem de longe, pelo mar. O Prisco usa uma pitada só. É caríssima.' }, { nome: 'Linguiça', icone: 'corda', texto: 'Uma corda de linguiças. A surpresa de amanhã.' }] },
        { nome: 'no chão', itens: [{ nome: 'Vinho quente', icone: 'gota', texto: 'Uma ânfora de vinho com mel e canela, para esquentar no inverno.' }] },
      ] },
    },
    {
      ...em(0, TP.quarto, 0, 0), texto: '',
      abrir: { titulo: 'A cômoda do Prisco', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Avental do avô', icone: 'capa', texto: 'O avental do avô, cheio de manchas antigas. O Prisco não lava. Diz que é o tempero.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Pedido da Lei', icone: 'aviso', texto: 'A Lei pediu a receita por escrito. O Prisco escreveu: UMA COLHER DE CADA COISA. A Lei não entendeu.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Moedas do dia', icone: 'moeda', texto: 'As moedas do dia, contadas. Faltam três. O Prisco sabe quem não pagou e finge que não sabe.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, TP.quartoAvo, -1, 2), texto: 'A cadeira de balanço do avô do Prisco, com a almofada ainda afundada do jeito dele. O Prisco não senta. Só empurra, de vez em quando, para ela balançar.' },
    { ...em(0, TP.sala, 8, 5), texto: 'A mesa comprida da família. Todo domingo o Prisco cozinha para os vizinhos que não têm com quem comer. Cada um traz a sua cadeira de casa.' },
    { ...em(1, TP.defumadouro, 0, 0), texto: 'O fogo baixinho do defumadouro. A fumaça sobe por um buraco e sai lá em cima, na chaminé. É por isso que a Baixada inteira cheira a linguiça.' },
    { ...em(0, TP.balcao, 6, 0), texto: 'A tabuleta dos preços. Linguiça: duas moedas. Grão-de-bico: uma. Embaixo, com letra pequena: CRIANÇA DA BAIXADA COME DE GRAÇA SE PEDIR POR FAVOR.' },
  ],
};

// ================================================================================================
// A ERVANÁRIA DA VELHA ÓPIA: na frente, o balcão (os potes, as mudas e o banco de quem espera); no meio, a
// sala das ervas (o coração da casa, com as ervas penduradas, a mesa dos chás e a prateleira dos frascos); à
// esquerda a sala dos pilões, o quarto dos doentes (quem não pode pagar o médico paga em história) e a sala
// das receitas (os livros da mãe, da avó e da bisavó); atrás a cozinha e a despensa das raízes (com a escada
// para o sótão); à direita a sala, o quarto da Ópia e o lavatório. No sótão, o secadouro e a janela das
// panelas (as ervas plantadas em panela velha, na janela, que a Ópia chama de horta).
// ================================================================================================
const ER = {
  balcao: [15, 24, 28, 30] as Ret,
  ervas: [15, 10, 28, 22] as Ret,
  cozinha: [15, 1, 28, 8] as Ret,
  despensa: [1, 1, 13, 8] as Ret,
  piloes: [1, 10, 13, 15] as Ret,
  doentes: [1, 17, 13, 22] as Ret,
  receitas: [1, 24, 13, 30] as Ret,
  quarto: [30, 1, 42, 8] as Ret,
  sala: [30, 10, 42, 22] as Ret,
  lavatorio: [30, 24, 42, 30] as Ret,
  // o sótão
  secadouro: [1, 1, 26, 12] as Ret,
  janela: [28, 1, 42, 12] as Ret,
};

/** A estante das receitas da Ópia (RASCUNHO): o caderno das quatro letras e os livros de planta. */
const ESTANTE_DAS_RECEITAS = [
  [
    { id: 'baixada2-opia-caderno', titulo: 'Receitas das quatro letras', cor: '#4a6a3a', forma: 'livro' as const, autor: 'a bisavó, a avó, a mãe e a Ópia', paginas: [
      'Chá para febre: sabugueiro, uma folha de hortelã e paciência. (letra da bisavó, toda tremida)',
      'Para dor de barriga: camomila. Para dor de cotovelo: camomila também. (letra da avó)',
      'Para quem chora de noite: erva-cidreira e alguém do lado. (letra da mãe)',
      'Para lembrar: alecrim forte. Não dar para a Lei. (letra da Ópia)',
    ] },
    { id: 'baixada2-opia-plantas', titulo: 'O livro das plantas', cor: '#6a8a4a', forma: 'livro' as const, paginas: [
      'Desenhos de folhas, uma por página. Do lado de cada uma, o nome e para que serve.',
      'Na página da arruda, alguém desenhou uma carinha brava. Do lado: NÃO GOSTA DE GATO.',
    ] },
  ],
  [
    { id: 'baixada2-opia-historias', titulo: 'As histórias que me pagaram', cor: '#8a5a3a', forma: 'rolo' as const, autor: 'Ópia', paginas: [
      'Quem não tem moeda paga em história. Esta é a lista. A primeira é de um lutador que tinha medo de agulha.',
      'Um menino contou que viu um pombo carregar um bilhete maior que ele. Paguei a mais. Era mentira, mas era boa.',
    ] },
    { id: 'baixada2-opia-venenos', titulo: 'O que NÃO dar', cor: '#3a3a3a', forma: 'tabuinha' as const, paginas: [
      'As plantas que fazem mal, com uma caveira do lado. A Ópia diz que quem cura também precisa saber o que machuca.',
    ] },
  ],
];

const ERVANARIA: Planta = {
  porta: 22,
  parede: '#d4c4a0',
  paredeEstilo: 'madeira',
  // a escada de madeira no canto da despensa das raízes sobe para o secadouro
  escadas: [{ x: 1, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a ervanária',
      w: 44,
      h: 32,
      parede: '#6a5a3a',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão: os potes das ervas, as mudas para vender, a mesinha de provar chá e o banco de quem espera
        comodo('balcão', ER.balcao, TERRA_VERDE, mv(ER.balcao,
          [0, 0, 'potes-ervas'], [1, 0, 'potes-ervas'], [2, 0, 'ervas-penduradas'], [3, 0, 'prateleira-unguentos'],
          [9, 0, 'sementes-saquinhos'], [10, 0, 'frascos-remedio'], [-2, 0, 'cesto-cogumelos'], [-1, 0, 'cesto-ervas'],
          [-1, 2, 'banco-espera', 'oeste'], [-1, -1, 'vaso-grande'],
          [0, -1, 'cesto-flores'], [2, -1, 'vasos-mudas'], [-3, -1, 'vasos-mudas'],
          [2, 3, 'balcao'], [3, 2, 'banco'],
          [-5, 3, 'mesa-chas'], [-5, 4, 'banco', 'norte'],
        )),
        // 1: a sala das ervas, o coração da casa: as ervas e as raízes penduradas, os pilões, a prateleira dos
        // frascos, a estante das receitas do dia, as duas mesas de chá e os bancos de quem espera
        comodo('sala das ervas', ER.ervas, TERRA, mv(ER.ervas,
          [0, 0, 'ervas-penduradas'], [1, 0, 'ervas-penduradas'], [2, 0, 'raizes-penduradas'], [3, 0, 'pilao-ervas'], [4, 0, 'cesto-cogumelos'],
          [8, 0, 'prateleira-frascos'], [10, 0, 'frascos-remedio'], [11, 0, 'pilao'], [12, 0, 'alambique'], [13, 0, 'potes-ervas'],
          [0, 4, 'comoda', 'leste'], [0, 6, 'ervas-secas'], [0, -1, 'cesto-ervas'],
          [-1, 2, 'raizes-penduradas', 'oeste'], [-1, 3, 'sementes-saquinhos'], [-1, 9, 'cesto-flores'], [-1, -1, 'vaso-grande'],
          [2, -1, 'banco-espera', 'norte'], [-5, -1, 'banco-espera', 'norte'],
          [4, 4, 'mesa-chas'], [4, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [9, 8, 'mesa-chas'], [9, 9, 'banco', 'norte'], [10, 9, 'banco', 'norte'],
          [3, 3, 'tapete'],
        ), { paredeEstilo: 'madeira', parede: '#6a5a3a' }),
        // 2: a cozinha (o caldeirão serve para sopa e para chá, a Ópia diz que dá na mesma)
        comodo('cozinha', ER.cozinha, LADRILHO_VERDE, mv(ER.cozinha,
          [0, 0, 'fogao'], [2, 0, 'caldeirao'], [3, 0, 'forno-pequeno-barro'], [5, 0, 'tanque-agua'], [8, 0, 'balcao-potes'], [10, 0, 'panelas-penduradas'], [12, 0, 'pilha-lenha'], [13, 0, 'cesto-legumes'],
          [0, 2, 'ervas-penduradas', 'leste'], [0, -1, 'sacos-farinha'],
          [-1, 3, 'prateleira-vasos', 'oeste'], [-1, -1, 'cesto-paes'],
          [3, -1, 'sacos-grao'], [-3, -1, 'barril'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [3, 3, 'tapete'],
        ), { paredeEstilo: 'azulejo', parede: '#e0e4d0' }),
        // 3: a despensa das raízes (com a escada para o secadouro)
        comodo('despensa das raízes', ER.despensa, TERRA_ESCURA, mv(ER.despensa,
          [2, 0, 'despensa'], [5, 0, 'raizes-penduradas'], [6, 0, 'sacos-grao'], [7, 0, 'barril'], [9, 0, 'cesto-cogumelos'], [-1, 0, 'cesto-legumes'],
          [0, 4, 'ervas-secas', 'leste'], [0, -1, 'pilha-lenha'],
          [-1, 1, 'anforas-pontudas'], [-1, -1, 'cesto-uvas'],
          [2, -1, 'caixas-velhas'], [3, -1, 'caixas-velhas'], [6, -1, 'barril-pequeno-tras'], [9, -1, 'sacos-farinha'],
          [5, 4, 'mesa'], [5, 5, 'banco', 'norte'],
        ), { paredeEstilo: 'pedra', parede: '#b8a888' }),
        // 4: a sala dos pilões: onde as folhas viram pó, pomada e gota (o alambique pinga o dia inteiro)
        comodo('sala dos pilões', ER.piloes, PEDRA, mv(ER.piloes,
          [0, 0, 'pilao'], [1, 0, 'pilao-ervas'], [3, 0, 'potes-ervas'], [4, 0, 'prateleira-frascos'], [8, 0, 'ervas-penduradas'], [10, 0, 'alambique'], [-1, 0, 'balde-agua'],
          [0, -1, 'cesto-ervas'], [3, -1, 'tanque-lavar', 'norte'], [8, -1, 'braseiro'], [-1, -1, 'pilha-lenha'],
          [6, 2, 'mesa-oficina'], [6, 3, 'banco', 'norte'], [7, 3, 'banco', 'norte'],
        ), { paredeEstilo: 'pedra', parede: '#b8b098' }),
        // 5: o quarto dos doentes: as camas estreitas de quem não pode pagar o médico
        comodo('quarto dos doentes', ER.doentes, LADRILHO_CLARO, mv(ER.doentes,
          [0, 0, 'leito-cura'], [1, 0, 'castical'], [3, 0, 'leito-cura'], [6, 0, 'prateleira-unguentos'], [9, 0, 'catre'], [-1, 0, 'jarra-gotas'],
          [0, -1, 'bacia-curas'], [3, -1, 'banco-espera', 'norte'], [-2, -1, 'cesto-roupa'], [-1, -1, 'balde-agua'],
          [9, 3, 'mesa'], [9, 2, 'banco'],
        ), { paredeEstilo: 'reboco', parede: '#e4e0cc' }),
        // 6: a sala das receitas: os livros da mãe, da avó e da bisavó, a mesa de ler e o divã do cochilo
        comodo('sala das receitas', ER.receitas, TABUA_VELHA, mv(ER.receitas,
          [0, 0, 'estante'], [2, 0, 'estante-alta'], [5, 0, 'lamparina-pendurada'], [9, 0, 'potes-ervas'], [-2, 0, 'caixote-livros'], [-1, 0, 'vaso-grande'],
          [0, -1, 'cesto-flores'], [3, -1, 'diva', 'norte'], [7, -1, 'vaso-oliveira'], [-1, -1, 'cesto-ervas'],
          [5, 3, 'mesa-leitura'], [5, 4, 'cadeira', 'norte'],
          [4, 2, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#d8d0a8' }),
        // 7: o quarto da Ópia (a cômoda do retrato, a cama, o gato no cesto de ervas)
        comodo('quarto da Ópia', ER.quarto, TABUA_VELHA, mv(ER.quarto,
          [0, 0, 'comoda'], [2, 0, 'espelho-bronze'], [5, 0, 'castical'], [6, 0, 'cama'], [7, 0, 'castical'], [7, 1, 'bau-remendado'], [9, 0, 'ervas-penduradas'], [-1, 0, 'cesto-roupa'],
          [-1, 2, 'cesto-ervas'], [-1, 3, 'gato-taberna'],
          [0, 3, 'estante', 'leste'], [0, -1, 'vaso-grande'],
          [2, -1, 'roca'], [-1, -1, 'vasos-mudas'],
          [3, 4, 'mesa'], [3, 5, 'cadeira', 'norte'],
          [2, 3, 'tapete'],
        ), { paredeEstilo: 'afresco', parede: '#e0d4b0' }),
        // 8: a sala: o altarzinho, a mesa, o sofá perto do braseiro e o banco de quem vem pagar em história
        comodo('sala', ER.sala, MOSAICO_VERDE, mv(ER.sala,
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [-4, 0, 'afresco'], [-3, 0, 'tear'], [-1, 0, 'vaso-oliveira'],
          [-1, 3, 'braseiro'], [-1, 6, 'sofa', 'oeste'], [-1, 9, 'pilha-almofadas'], [-3, 7, 'mesa-chas'],
          [0, 2, 'vasos-mudas'], [0, -1, 'vaso-grande'],
          [2, -1, 'diva', 'norte'], [-3, -1, 'banco-espera', 'norte'], [-1, -1, 'cesto-flores'],
          [3, 5, 'mesa-familia'], [3, 4, 'banco'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'],
          [2, 4, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#d4c4a0' }),
        // 9: o lavatório (o sabão de cinza e o óleo de lavanda)
        comodo('lavatório', ER.lavatorio, LADRILHO_AZUL, mv(ER.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'espelho-bronze'], [3, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 4, 'bacia-barbeiro'], [-1, -1, 'balde-agua'],
          [0, 3, 'banco-banho', 'leste'], [0, -1, 'sabao-cinza'],
          [4, -1, 'cesto-roupa'], [7, -1, 'jarros-perfume'],
          [5, 3, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      // a despensa não abre nos pilões, nem os pilões no quarto dos doentes; o quarto da Ópia não abre na
      // cozinha; o lavatório não abre no balcão
      semPorta: [[3, 4], [4, 5], [7, 2], [9, 0]],
    },
    {
      // o SÓTÃO (pela escada da despensa das raízes)
      nome: 'o sótão das ervas',
      nivel: 1,
      w: 44,
      h: 14,
      parede: '#8a7450',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        // o secadouro: os varais de ervas em fileira, as ervas secas e a mesa de amarrar os maços
        comodo('secadouro', ER.secadouro, PALHA, mv(ER.secadouro,
          [2, 0, 'cesto-ervas'], [4, 0, 'varal-ervas'], [7, 0, 'varal-ervas'], [10, 0, 'varal-ervas'], [13, 0, 'janela-arco'], [15, 0, 'varal-ervas'], [18, 0, 'varal-ervas'], [21, 0, 'ervas-secas'], [-2, 0, 'cesto-flores'], [-1, 0, 'sementes-saquinhos'],
          [4, 4, 'varal-ervas'], [7, 4, 'varal-ervas'], [10, 4, 'varal-ervas'], [13, 4, 'varal-ervas'], [16, 4, 'varal-ervas'], [19, 4, 'varal-ervas'],
          [4, 7, 'varal-ervas'], [7, 7, 'varal-ervas'], [10, 7, 'varal-ervas'], [13, 7, 'varal-ervas'], [16, 7, 'varal-ervas'], [19, 7, 'varal-ervas'],
          [0, 4, 'raizes-penduradas', 'leste'], [0, 8, 'peneira-grande'],
          [-1, 2, 'sacos-grao'], [-1, 9, 'caixas-velhas'],
          [0, -1, 'cesto-ervas'], [2, -1, 'ervas-secas'], [8, -1, 'mesa-oficina', 'norte'], [8, -2, 'banco'], [14, -1, 'cesto-cogumelos'], [-1, -1, 'balde-agua'],
        )),
        // a janela das panelas: as ervas plantadas em panela velha na janela, as mesas de mudas e a cadeira de
        // balanço de onde a Ópia olha a Baixada
        comodo('janela das panelas', ER.janela, TABUA_CLARA, mv(ER.janela,
          [2, 0, 'janela-arco'], [3, 0, 'janela-arco'], [5, 0, 'vasos-mudas'], [6, 0, 'vasos-mudas'], [8, 0, 'vaso-oliveira'], [10, 0, 'ferramentas-jardim'], [11, 0, 'regador-mudas'], [-1, 0, 'sementes-saquinhos'],
          [3, 3, 'mesa-flores'], [3, 4, 'banco', 'norte'], [9, 3, 'mesa-flores'], [9, 4, 'banco', 'norte'],
          [0, 3, 'cesto-cogumelos', 'leste'], [-1, 4, 'cesto-flores'], [-1, 6, 'pilha-almofadas'], [-1, 8, 'cadeira-balanco', 'oeste'],
          [0, -1, 'cesto-ervas'], [3, -1, 'caixas-velhas'], [6, -1, 'cesto-cogumelos'], [9, -1, 'regador-mudas'], [12, -1, 'ervas-secas'], [-1, -1, 'vaso-grande'],
          [6, 7, 'mesa-chas'], [6, 8, 'banco', 'norte'],
        )),
      ],
    },
  ],
  camas: [em(0, ER.quarto, 6, 1), em(0, ER.doentes, 3, 1)],
  sentar: [em(0, ER.balcao, 9, 4), em(1, ER.janela, 6, 8)],
  mover: { 'dentro-ervanaria': em(0, ER.balcao, 5, -2) },
  estantes: [{ andar: 0, x: X(ER.receitas, 0), y: Y(ER.receitas, 0), titulo: 'A estante das receitas', livros: ESTANTE_DAS_RECEITAS }],
  olhar: [
    { ...em(0, ER.ervas, 0, 0), texto: 'As ervas penduradas de cabeça para baixo: alecrim, hortelã, sálvia, arruda. O teto inteiro cheira a jardim depois da chuva.' },
    { ...em(0, ER.ervas, 2, 0), texto: 'Raízes penduradas que parecem gente pequena e torta. A Ópia jura que uma delas mexe de noite. Ela dá bom dia para ela.' },
    { ...em(0, ER.ervas, 4, 4), texto: 'A mesa dos chás. Cada xícara tem uma etiqueta: PARA DORMIR, PARA ACORDAR, PARA ESQUECER. A última está sem nada escrito.' },
    { ...em(0, ER.doentes, 0, 1), texto: 'O canto dos remédios, com uma cama estreita. Quem não pode pagar o médico vem aqui. A Ópia cobra em história.' },
    { ...em(1, ER.secadouro, 4, 0), texto: 'O secadouro. Flores e ramos secando na palha. O ar aqui é tão cheiroso que dá sono.' },
    { ...em(1, ER.janela, 3, 3), texto: 'A horta da janela: ervas plantadas em panelas velhas, canecos e um capacete furado. A Ópia diz que tudo serve para plantar, até coisa de guerra.' },
    { ...em(0, ER.quarto, -1, 3), texto: 'O gato da Ópia dorme num cesto de ervas. Ele cheira a hortelã e é o gato mais calmo da Baixada.' },
    { ...em(0, ER.ervas, 4, 0), texto: 'No meio dos cogumelos, um vidrinho azul com rolha. O rótulo diz: ALECRIM FORTE. PARA LEMBRAR DO QUE A LEI MANDOU ESQUECER.', escondida: true },
    {
      ...em(0, ER.ervas, 8, 0), texto: '',
      abrir: { titulo: 'A prateleira dos frascos', tipo: 'estante', cor: '#5a4a2a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Óleo de arnica', icone: 'gota', texto: 'Para pancada. Os lutadores da arena compram de três em três.' }, { nome: 'Mel com limão', icone: 'gota', texto: 'Para garganta. O arauto do Coliseu toma uma colher antes de cada anúncio.' }] },
        { nome: 'no meio', itens: [{ nome: 'Chá de camomila', icone: 'folha', texto: 'Para dormir. A Ópia toma dois por noite e dorme como pedra.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Frasco sem nome', icone: 'interrogacao', texto: 'Um frasco sem etiqueta, com um líquido verde. A Ópia diz que é para quem perguntar demais. E ri.' }] },
      ] },
    },
    {
      ...em(0, ER.quarto, 0, 0), texto: '',
      abrir: { titulo: 'A cômoda da Ópia', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de receitas', icone: 'livro', texto: 'As receitas de chá da mãe da Ópia, e da avó, e da bisavó. Quatro letras diferentes no mesmo caderno.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Sementes raras', icone: 'folha', texto: 'Sementes embrulhadas em papel, cada uma com o nome de quem trouxe.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Retrato', icone: 'quadro', texto: 'O retrato de uma moça bonita com flores no cabelo. Embaixo: ÓPIA, 17 ANOS. Ela não deixa ninguém ver.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, ER.sala, -3, -1), texto: 'O banco de quem vem pagar em história. Hoje veio uma lavadeira e contou do dia em que o rio levou um lençol inteiro até o mar. A Ópia deu dois chás.' },
    { ...em(0, ER.piloes, 10, 0), texto: 'O alambique pinga uma gota de cada vez, num potinho. A Ópia diz que remédio bom tem pressa nenhuma.' },
    { ...em(1, ER.janela, -1, 8), texto: 'A cadeira de balanço da Ópia, virada para a janela. Daqui ela vê a Baixada inteira e sabe quem está doente pela fumaça das chaminés.' },
    { ...em(0, ER.doentes, 9, 0), texto: 'Um catre com o cobertor dobrado bem certinho. Em cima, um bilhete de quem dormiu aqui: OBRIGADO PELA SOPA. EU VOLTO PARA CONTAR O FIM.' },
  ],
};

// ================================================================================================
// A ESCOLA DO MESTRE LINO (fechada pela Lei por ensinar a perguntar). Na frente, a entrada (com o selo da Lei),
// a sala do recreio e o quarto do mestre, com a cozinha e o lavatório dele; o corredor comprido; atrás, a sala
// de aula grande, a sala dos pequenos (com a escada para cima) e a bibliotequinha. Em cima, a sala das
// perguntas, o depósito dos bancos (os bancos e as carteiras que ninguém quis jogar fora) e o estudo do mestre.
// ================================================================================================
const ES = {
  entrada: [18, 20, 27, 32] as Ret,
  corredor: [1, 16, 44, 18] as Ret,
  aula: [1, 1, 22, 14] as Ret,
  pequenos: [24, 1, 35, 14] as Ret,
  biblio: [37, 1, 44, 14] as Ret,
  recreio: [1, 20, 16, 32] as Ret,
  quarto: [29, 20, 36, 32] as Ret,
  cozinha: [38, 20, 44, 25] as Ret,
  lavatorio: [38, 27, 44, 32] as Ret,
  // em cima
  perguntas: [1, 1, 18, 14] as Ret,
  bancos: [20, 1, 30, 14] as Ret,
  estudo: [32, 1, 44, 14] as Ret,
};

/** A estante do Mestre Lino na bibliotequinha (RASCUNHO): os livros que ele deixava as crianças levar. */
const ESTANTE_DO_MESTRE = [
  [
    { id: 'baixada2-lino-perguntas', titulo: 'O livro das perguntas sem resposta', cor: '#3a5a8a', forma: 'livro' as const, autor: 'Mestre Lino', paginas: [
      'Por que o céu é azul de dia e preto de noite? (ninguém sabe ainda)',
      'Para onde vai a chama quando a vela apaga? (o Mestre Lino também não sabe)',
      { texto: 'Por que a Lei tem medo de pergunta?', nota: 'Esta página tem muitas letras diferentes. Cada criança escreveu a mesma pergunta.' },
    ] },
    { id: 'baixada2-lino-contas', titulo: 'Contas para quem tem fome', cor: '#8a6a3a', forma: 'tabuinha' as const, paginas: [
      'Se a Lívia tem três figos e dá um para cada amigo, quantos amigos ficam contentes?',
      'Resposta do mestre embaixo: TRÊS. E A LÍVIA TAMBÉM.',
    ] },
  ],
  [
    { id: 'baixada2-lino-chamada', titulo: 'A chamada do último dia', cor: '#6a3a3a', forma: 'rolo' as const, paginas: [
      'Os nomes das crianças, um embaixo do outro. Todos com um risquinho de PRESENTE.',
      'No fim, com a letra do mestre: AMANHÃ TEM AULA. SÓ NÃO SEI ONDE.',
    ] },
  ],
];

const ESCOLA: Planta = {
  porta: 23,
  parede: '#e0d4c0',
  paredeEstilo: 'reboco',
  // a escada de madeira, no canto da sala dos pequenos, sobe para o estudo do mestre
  escadas: [{ x: 35, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a escola',
      w: 46,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada: o selo da Lei, os bancos de esperar a mãe, a mesa da chamada
        comodo('entrada', ES.entrada, LADRILHO_CLARO, mv(ES.entrada,
          [0, 0, 'cesto-brinquedos'], [1, 0, 'lamparina-pendurada'], [-4, 0, 'estante-cadernos'], [-1, 0, 'vaso-grande'],
          [0, 2, 'banco-espera', 'leste'], [0, -4, 'banco-espera', 'leste'],
          [-1, 2, 'selo-lei-parede', 'oeste'], [-1, 4, 'mapa-estrelas', 'oeste'], [-1, 6, 'banco-comprido', 'oeste'], [-1, -1, 'vaso-grande'],
          [0, -1, 'cesto-esquecidos'], [1, -1, 'cesto-brinquedos'], [-3, -1, 'vaso-oliveira'], [-2, -1, 'pilha-rolos'],
          [3, 6, 'mesa-registro'], [3, 7, 'banco', 'norte'],
        ), { paredeEstilo: 'afresco', parede: '#e8dcc0' }),
        // 1: o corredor comprido, de uma ponta à outra da escola
        comodo('corredor', ES.corredor, TABUA_CLARA, mv(ES.corredor,
          [0, 0, 'vaso-grande'], [4, 0, 'lamparina-pendurada'], [16, 0, 'afresco'], [24, 0, 'lamparina-pendurada'], [-1, 0, 'vaso-grande'],
          [2, 2, 'banco-espera', 'norte'], [13, 2, 'banco-espera', 'norte'], [26, 2, 'cesto-brinquedos'],
          [15, 1, 'passadeira'],
        )),
        // 2: a sala de aula grande: as lousas, a mesa do mestre e as carteiras em fileira, com o corredorzinho no
        // meio por onde o mestre passava
        comodo('sala de aula', ES.aula, TABUA_CLARA, mv(ES.aula,
          [0, 0, 'estante'], [3, 0, 'abaco-escola'], [5, 0, 'globo-celeste'], [8, 0, 'lousa-lino'], [9, 0, 'lousa-lino'], [11, 0, 'mapa-estrelas'], [-4, 0, 'estante-tabuinhas'], [-1, 0, 'caixote-livros'],
          [9, 1, 'cadeira'], [9, 2, 'mesa-mestre'],
          [2, 5, 'carteira-dupla'], [2, 6, 'bancos-escola', 'norte'], [6, 5, 'carteira-dupla'], [6, 6, 'bancos-escola', 'norte'],
          [13, 5, 'carteira-dupla'], [13, 6, 'bancos-escola', 'norte'], [17, 5, 'carteira-dupla'], [17, 6, 'bancos-escola', 'norte'],
          [2, 8, 'carteira-dupla'], [2, 9, 'bancos-escola', 'norte'], [6, 8, 'carteira-dupla'], [6, 9, 'bancos-escola', 'norte'],
          [13, 8, 'carteira-dupla'], [13, 9, 'bancos-escola', 'norte'], [17, 8, 'carteira-dupla'], [17, 9, 'bancos-escola', 'norte'],
          [2, 11, 'carteira-dupla'], [2, 12, 'bancos-escola', 'norte'], [6, 11, 'carteira-dupla'], [6, 12, 'bancos-escola', 'norte'],
          [13, 11, 'carteira-dupla'], [13, 12, 'bancos-escola', 'norte'], [17, 11, 'carteira-dupla'], [17, 12, 'bancos-escola', 'norte'],
          [0, -1, 'vaso-grande'], [-1, -1, 'cesto-esquecidos'],
          [9, 4, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#ece0c8' }),
        // 3: a sala dos pequenos: as mesinhas de cera, a esteira de sentar no chão e a escada do canto
        comodo('sala dos pequenos', ES.pequenos, TABUA, mv(ES.pequenos,
          [0, 0, 'lousa-lino'], [1, 0, 'cesto-brinquedos'], [3, 0, 'estante-cadernos'], [6, 0, 'abaco-escola'], [8, 0, 'prateleira-brinquedos'],
          [2, 4, 'mesa-cera'], [2, 3, 'banco'], [2, 5, 'banco', 'norte'], [3, 5, 'banco', 'norte'],
          [7, 4, 'mesa-cera'], [7, 3, 'banco'], [7, 5, 'banco', 'norte'], [8, 5, 'banco', 'norte'],
          [2, 9, 'carteira-dupla'], [2, 10, 'bancos-escola', 'norte'], [7, 9, 'carteira-dupla'], [7, 10, 'bancos-escola', 'norte'],
          [0, -1, 'vaso-grande'], [-1, 3, 'pilha-almofadas'], [-1, -1, 'cesto-roupa'], [2, -1, 'boneca-pano'],
          [4, 6, 'esteira'],
        ), { paredeEstilo: 'afresco', parede: '#e8e0b8' }),
        // 4: a bibliotequinha: as estantes, a estante do mestre (as crianças podiam levar para casa) e as mesas de ler
        comodo('bibliotequinha', ES.biblio, TABUA_ESCURA, mv(ES.biblio,
          [0, 0, 'estante'], [2, 0, 'estante-alta'], [4, 0, 'estante'], [-1, 0, 'caixote-livros'],
          [-1, 2, 'estante-tabuinhas', 'oeste'], [-1, 6, 'pilha-rolos'], [-1, -1, 'cesto-esquecidos'],
          [0, 3, 'lamparina-pendurada', 'leste'], [0, -1, 'vaso-grande'],
          [3, 5, 'mesa-leitura'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'],
          [2, 9, 'mesa-leitura'], [2, 10, 'banco', 'norte'],
          [2, 5, 'tapete'],
        ), { paredeEstilo: 'madeira', parede: '#8a6a4a' }),
        // 5: a sala do recreio (coberta, de chão de terra): os bonecos de corda, os cavalinhos de pau, a mesa dos
        // dados e o tanque de beber água
        comodo('sala do recreio', ES.recreio, TERRA, mv(ES.recreio,
          [0, 0, 'vaso-oliveira'], [2, 0, 'tanque-agua'], [9, 0, 'prateleira-brinquedos'], [-3, 0, 'cesto-brinquedos'], [-1, 0, 'vasos-mudas'],
          [0, 3, 'banco-comprido', 'leste'], [0, 7, 'banco-comprido', 'leste'], [0, -1, 'balde-agua'],
          [-1, 2, 'banco-espera', 'oeste'], [-1, -1, 'vaso-grande'],
          [3, -1, 'cavalinho-pau'], [4, -1, 'cavalinho-pau'], [7, -1, 'cesto-brinquedos'], [10, -1, 'boneca-pano'],
          [6, 6, 'boneco-corda'], [10, 4, 'boneco-corda'],
          [9, 8, 'mesa-jogo-dados'], [9, 7, 'banco'], [9, 9, 'banco', 'norte'], [10, 9, 'banco', 'norte'],
          [2, -2, 'mesa-familia'], [2, -3, 'banco'], [3, -3, 'banco'], [5, 0, 'boneca-pano'], [12, -1, 'pilha-almofadas'],
          [4, 3, 'esteira'],
        ), { paredeEstilo: 'tijolo', parede: '#c89a6a' }),
        // 6: o quarto do mestre: o catre, a cômoda (com a carta da Lei), a escrivaninha de preparar aula
        comodo('quarto do mestre', ES.quarto, TABUA_VELHA, mv(ES.quarto,
          [0, 0, 'catre'], [1, 0, 'castical'], [-2, 0, 'comoda'], [1, 1, 'bau-remendado'],
          [0, 5, 'estante', 'leste'], [0, -1, 'vaso-grande'],
          [-1, 3, 'espelho-bronze', 'oeste'], [-1, 5, 'cesto-roupa'],
          [2, -1, 'escrivaninha', 'norte'], [2, -2, 'cadeira'], [-1, -1, 'lamparina-copista'],
          [3, 7, 'mesa'], [3, 8, 'banco', 'norte'],
          [2, 6, 'tapete'],
        ), { paredeEstilo: 'afresco', parede: '#e8dcc8' }),
        // 7: a cozinha do mestre (uma tigela só, uma colher só)
        comodo('cozinha', ES.cozinha, LADRILHO, mv(ES.cozinha,
          [0, 0, 'fogao'], [-2, 0, 'tanque-agua'],
          [0, 2, 'panelas-penduradas', 'leste'], [0, 4, 'pilha-lenha'], [0, -1, 'cesto-legumes'],
          [-1, 2, 'prateleira-vasos', 'oeste'], [-1, -1, 'cesto-paes'], [2, -1, 'sacos-farinha'],
          [2, 2, 'mesa-familia'], [2, 3, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 8: o lavatório (pelo quarto do mestre)
        comodo('lavatório', ES.lavatorio, LADRILHO_AZUL, mv(ES.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, -1, 'balde-agua'],
          [0, -1, 'sabao-cinza'], [3, -1, 'banco-banho', 'norte'],
          [3, 2, 'bacia-barbeiro'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      // o quarto do mestre não abre na entrada nem na cozinha; o lavatório só pelo quarto
      semPorta: [[0, 6], [7, 6], [8, 7]],
    },
    {
      // em CIMA (pela escada da sala dos pequenos)
      nome: 'o sótão do mestre',
      nivel: 1,
      w: 46,
      h: 16,
      parede: '#e8dcc8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      comodos: [
        // a sala das perguntas: as tabuinhas de cera das crianças, as lousas, a mesa comprida
        comodo('sala das perguntas', ES.perguntas, MOSAICO, mv(ES.perguntas,
          [0, 0, 'estante-tabuinhas'], [3, 0, 'lousa-lino'], [4, 0, 'lousa-lino'], [6, 0, 'mapa-estrelas'], [8, 0, 'janela-arco'], [9, 0, 'janela-arco'], [11, 0, 'estante'], [14, 0, 'pilha-rolos'], [-1, 0, 'caixote-livros'],
          [0, 3, 'cesto-esquecidos', 'leste'], [0, 5, 'estante-cadernos', 'leste'], [0, -1, 'vaso-grande'],
          [-1, 3, 'pilha-almofadas'], [-1, -1, 'cesto-brinquedos'],
          [3, -1, 'banco-comprido', 'norte'], [10, -1, 'banco-comprido', 'norte'], [14, -1, 'globo-celeste'],
          [0, 8, 'pilha-rolos', 'leste'], [-1, 10, 'estante', 'oeste'],
          [4, 4, 'mesa-cera'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [10, 4, 'mesa-cera'], [10, 5, 'banco', 'norte'], [11, 5, 'banco', 'norte'],
          [7, 8, 'mesa-comprida'], [7, 9, 'banco', 'norte'], [8, 9, 'banco', 'norte'], [9, 9, 'banco', 'norte'],
          [6, 7, 'tapete-grande'],
        )),
        // o depósito dos bancos: as carteiras e os bancos da escola fechada, empilhados com cuidado
        comodo('depósito dos bancos', ES.bancos, TABUA_VELHA, mv(ES.bancos,
          [0, 0, 'bancos-escola'], [2, 0, 'bancos-escola'], [5, 0, 'carteira-dupla'], [7, 0, 'carteira-dupla'], [-1, 0, 'caixas-velhas'],
          [0, 2, 'caixas-velhas'], [0, -1, 'caixas-velhas'],
          [-1, 3, 'tabuas-empilhadas', 'oeste'], [-1, -1, 'cesto-brinquedos'],
          [3, -1, 'bancos-escola', 'norte'], [6, -1, 'cavalinho-pau'],
          [3, 3, 'carteira-dupla'], [3, 4, 'bancos-escola', 'norte'], [6, 3, 'carteira-dupla'], [6, 4, 'bancos-escola', 'norte'],
          [3, 9, 'carteira-dupla'], [3, 10, 'bancos-escola', 'norte'], [6, 9, 'carteira-dupla'], [6, 10, 'bancos-escola', 'norte'],
        )),
        // o estudo do mestre: a mesa de leitura com o livro aberto, as estantes, a escrivaninha
        comodo('estudo do mestre', ES.estudo, TABUA_ESCURA, mv(ES.estudo,
          [0, 0, 'pilha-rolos'], [1, 0, 'estante-cadernos'], [5, 0, 'estante'], [7, 0, 'lamparina-pendurada'], [8, 0, 'estante'], [-2, 0, 'globo-celeste'], [-1, 0, 'caixote-livros'],
          [0, 3, 'mapa-estrelas', 'leste'], [0, -1, 'vaso-grande'],
          [-1, 3, 'estante-tabuinhas', 'oeste'], [-1, 8, 'cadeira-balanco', 'oeste'], [-1, 10, 'pilha-rolos'], [-1, -1, 'lamparina-copista'],
          [0, 10, 'arquivo-gaveteiro', 'leste'], [-2, -1, 'vaso-oliveira'],
          [3, -1, 'escrivaninha', 'norte'], [3, -2, 'cadeira'], [8, -1, 'diva', 'norte'],
          [4, 6, 'mesa-leitura'], [4, 7, 'cadeira', 'norte'],
          [3, 5, 'tapete-grande'],
        )),
      ],
    },
  ],
  camas: [em(0, ES.quarto, 0, 1)],
  sentar: [em(0, ES.aula, 3, 6), em(1, ES.perguntas, 4, 5)],
  mover: { 'dentro-escola': em(0, ES.entrada, 2, -3) },
  estantes: [{ andar: 0, x: X(ES.biblio, 4), y: Y(ES.biblio, 0), titulo: 'A estante do Mestre Lino', livros: ESTANTE_DO_MESTRE }],
  olhar: [
    { ...em(0, ES.entrada, -1, 2), texto: 'O selo da Lei, pregado na parede: ESCOLA FECHADA POR ENSINAR PERGUNTAS. Alguém escreveu embaixo, bem pequeno: QUAIS?' },
    { ...em(0, ES.aula, 9, 2), texto: 'A mesa do Mestre Lino. Uma tabuinha ainda está ali: a lista de chamada. Todos os nomes têm um risquinho de presente. No último dia, todos vieram.' },
    { ...em(0, ES.aula, 2, 6), texto: 'Os bancos das crianças. Num deles, riscado com unha: EU VOU VOLTAR. No outro: EU TAMBÉM. E assim por diante, banco por banco.' },
    { ...em(0, ES.aula, 5, 0), texto: 'O globo do céu, com as estrelas pintadas. As crianças rodavam para ver onde o sol dorme. Ainda gira, se você empurrar.' },
    { ...em(0, ES.recreio, 6, 6), texto: 'O pátio do recreio. Uma corda pendurada num boneco de palha: era a brincadeira do lutador. Ninguém ganhava. Todo mundo ria.' },
    { ...em(1, ES.estudo, 4, 6), texto: 'O estudo do mestre. A mesa de leitura tem um livro aberto numa página só, com uma frase sublinhada: QUEM PERGUNTA, NÃO SE PERDE.' },
    { ...em(1, ES.perguntas, 4, 4), texto: 'A sala das perguntas. Tabuinhas de cera com perguntas das crianças: POR QUE A LUA MUDA? POR QUE O CENSOR NUNCA SORRI? O mestre respondia todas.' },
    { ...em(1, ES.perguntas, 0, 3), texto: 'No cesto dos esquecidos, uma tabuinha nova, com a cera fresca. Uma criança entrou aqui depois que a escola fechou e escreveu: AINDA TENHO PERGUNTAS.', escondida: true },
    {
      ...em(0, ES.biblio, 0, 0), texto: '',
      abrir: { titulo: 'A estante da bibliotequinha', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Livro das letras', icone: 'livro', texto: 'Um livro de aprender a ler, com uma letra por página e um bicho para cada letra. O E é de ELEFANTE.' }] },
        { nome: 'no meio', itens: [{ nome: 'Tabuinha de contas', icone: 'quadro', texto: 'Contas de somar. Uma delas está errada de propósito, com um bilhete do mestre: QUEM ACHAR O ERRO, GANHA UM FIGO.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Mapa do mundo', icone: 'globo', texto: 'Um mapa do mundo pintado pelas crianças. Roma está bem grande no meio. O resto do mundo está meio torto.' }] },
      ] },
    },
    {
      ...em(0, ES.quarto, -2, 0), texto: '',
      abrir: { titulo: 'A cômoda do Mestre Lino', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Óculos', icone: 'lupa', texto: 'Uma lente redonda presa num cabo, de ler letra miúda. O mestre esqueceu quando saiu.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Carta da Lei', icone: 'aviso', texto: 'A carta que fechou a escola. Embaixo da assinatura do Censor, o mestre escreveu a lápis: E POR QUÊ?' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Desenhos', icone: 'quadro', texto: 'Desenhos que as crianças deram para o mestre. Em quase todos, ele está com um ponto de interrogação em cima da cabeça.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, ES.pequenos, 0, 0), texto: 'A lousa dos pequenos. Ainda tem a letra A, bem grande, e embaixo trinta letras A tortinhas, uma de cada criança.' },
    { ...em(1, ES.bancos, 3, 3), texto: 'As carteiras da escola, empilhadas com cuidado e sem poeira. Alguém sobe aqui para limpar. O mestre diz que é para quando a escola abrir.' },
    { ...em(0, ES.cozinha, 2, 2), texto: 'A mesa da cozinha do mestre: uma tigela, uma colher e um pão pela metade. Do lado, uma tabuinha de corrigir. Ele come lendo.' },
    { ...em(0, ES.recreio, 3, -1), texto: 'Dois cavalinhos de pau, encostados na parede. Um tem crina de lã vermelha e se chama RELÂMPAGO. O outro não tem nome. As crianças brigavam por ele.' },
  ],
};

// ================================================================================================
// A CARPINTARIA: na frente, a oficina das serras (grande, da porta da rua até o corredor, com o banco feito da
// porta velha), a sala dos móveis prontos e a sala de entalhe e do torno; do outro lado, a sala de estar e o
// quarto do casal. Atrás do corredor, o depósito de madeira (com a escada do porão), a cozinha, a sala da mesa
// grande (cabem doze, moram quatro), o lavatório e o quarto das crianças. No porão, as tábuas de navio e a
// sala do verniz.
// ================================================================================================
const CA = {
  oficina: [14, 15, 31, 30] as Ret,
  corredor: [1, 11, 46, 13] as Ret,
  deposito: [1, 1, 10, 9] as Ret,
  cozinha: [12, 1, 19, 9] as Ret,
  mesa: [21, 1, 31, 9] as Ret,
  lavatorio: [33, 1, 38, 9] as Ret,
  criancas: [40, 1, 46, 9] as Ret,
  moveis: [1, 15, 12, 22] as Ret,
  entalhe: [1, 24, 12, 30] as Ret,
  estar: [33, 15, 46, 22] as Ret,
  casal: [33, 24, 46, 30] as Ret,
  // o porão
  navio: [1, 1, 12, 12] as Ret,
  verniz: [14, 1, 24, 12] as Ret,
};

const CARPINTARIA: Planta = {
  porta: 23,
  parede: '#c8b090',
  paredeEstilo: 'madeira',
  // a escada de pedra, no canto do depósito de madeira, desce para o porão
  escadas: [{ x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a carpintaria',
      w: 48,
      h: 32,
      parede: '#a07a50',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a oficina das serras: as bancadas de serrar na parede, as mesas do meio, o balcão de quem encomenda e
        // o banco da porta velha
        comodo('oficina das serras', CA.oficina, TABUA, mv(CA.oficina,
          [0, 0, 'serrotes-parede'], [1, 0, 'cinzel-parede'], [2, 0, 'ferramentas-parede'], [3, 0, 'tabuas-empilhadas'], [5, 0, 'caixa-parafusos'], [6, 0, 'lamparina-pendurada'],
          [10, 0, 'estante'], [12, 0, 'pilha-lenha'], [14, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [-1, 2, 'bancada-serra', 'oeste'], [-1, 7, 'bancada-serra', 'oeste'], [-1, 10, 'andaime', 'oeste'], [-1, -1, 'barril'],
          [0, 6, 'estante', 'leste'],
          [0, -1, 'cola-quente'], [1, -1, 'cola-quente'], [2, -1, 'tabuas-curvas'], [4, -1, 'banco-porta-velha', 'norte'], [-6, -1, 'rodas-empilhadas'], [-4, -1, 'caixa-parafusos'], [-2, -1, 'pilha-lenha'],
          [4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'], [11, 4, 'mesa-oficina'], [11, 5, 'banco', 'norte'],
          [14, 4, 'cadeira'], [15, 4, 'cadeira'], [11, 7, 'andaime'], [0, 9, 'tabuas-curvas'],
          [4, 9, 'balcao'], [5, 8, 'banco'],
        )),
        // 1: o corredor comprido (a casa atrás, a oficina na frente)
        comodo('corredor', CA.corredor, TABUA_RUIVA, mv(CA.corredor,
          [0, 0, 'vaso-grande'], [8, 0, 'lamparina-pendurada'], [19, 0, 'afresco'], [30, 0, 'lamparina-pendurada'], [-1, 0, 'vaso-grande'],
          [1, 2, 'banco-espera', 'norte'], [12, 2, 'tabuas-empilhadas', 'norte'], [28, 2, 'banco-espera', 'norte'], [-2, 2, 'cesto-brinquedos'],
          [20, 1, 'passadeira'],
        )),
        // 2: o depósito de madeira (cada tábua com a marca de onde veio), com a escada do porão
        comodo('depósito de madeira', CA.deposito, TERRA, mv(CA.deposito,
          [2, 0, 'tabuas-empilhadas'], [4, 0, 'tabuas-empilhadas'], [6, 0, 'pilha-lenha'], [7, 0, 'tabuas-curvas'], [-1, 0, 'rodas-empilhadas'],
          [0, 3, 'andaime', 'leste'], [0, -1, 'pilha-lenha'],
          [-1, 2, 'andaime', 'oeste'], [-1, 6, 'tabuas-curvas'], [-1, -1, 'caixas-velhas'],
          [1, -1, 'rolos-corda'], [6, -1, 'barril'],
          [4, 4, 'mesa-oficina'],
        ), { paredeEstilo: 'pedra', parede: '#b8a888' }),
        // 3: a cozinha
        comodo('cozinha', CA.cozinha, LADRILHO, mv(CA.cozinha,
          [0, 0, 'fogao'], [2, 0, 'caldeirao'], [3, 0, 'forno-pequeno-barro'], [4, 0, 'tanque-agua'], [6, 0, 'pilha-lenha'], [-1, 0, 'cesto-legumes'],
          [0, 2, 'panelas-penduradas', 'leste'], [0, 3, 'prateleira-vasos', 'leste'], [0, -1, 'sacos-farinha'],
          [-1, 2, 'despensa', 'oeste'], [-1, -1, 'cesto-paes'], [-2, -1, 'barril'],
          [3, 4, 'mesa-massa'], [3, 5, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 4: a sala da mesa grande: a mesa que o carpinteiro fez, com as doze cadeiras
        comodo('sala da mesa grande', CA.mesa, TABUA_ESCURA, mv(CA.mesa,
          [0, 0, 'larario'], [2, 0, 'estante'], [5, 0, 'afresco'], [7, 0, 'prateleira-vasos'], [-1, 0, 'braseiro'],
          [-1, 3, 'banco-espera', 'oeste'], [-1, -1, 'vaso-grande'], [0, -1, 'pilha-lenha'],
          [2, 4, 'mesa-comprida'], [5, 4, 'mesa-comprida'],
          [2, 3, 'cadeira'], [3, 3, 'cadeira'], [4, 3, 'cadeira'], [5, 3, 'cadeira'], [6, 3, 'cadeira'], [7, 3, 'cadeira'],
          [2, 5, 'cadeira', 'norte'], [3, 5, 'cadeira', 'norte'], [4, 5, 'cadeira', 'norte'], [5, 5, 'cadeira', 'norte'], [6, 5, 'cadeira', 'norte'], [7, 5, 'cadeira', 'norte'],
        ), { paredeEstilo: 'afresco', parede: '#d8b878' }),
        // 5: o lavatório
        comodo('lavatório', CA.lavatorio, LADRILHO_AZUL, mv(CA.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'banco-banho', 'leste'], [0, -1, 'sabao-cinza'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 4, 'bacia-barbeiro'], [-1, -1, 'balde-agua'],
          [2, 4, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 6: o quarto das crianças (as miniaturas de madeira que o pai faz)
        comodo('quarto das crianças', CA.criancas, TABUA_CLARA, mv(CA.criancas,
          [0, 0, 'cama-crianca'], [1, 0, 'castical'], [2, 0, 'prateleira-miniaturas'], [5, 0, 'cama-crianca'], [-1, 0, 'cesto-brinquedos'],
          [0, 3, 'bercinho'], [0, 5, 'comoda', 'leste'], [0, -1, 'cesto-roupa'],
          [-1, 4, 'cavalinho-pau'], [-1, -1, 'bau-viajante'],
          [2, 4, 'mesa'], [2, 5, 'banco', 'norte'],
        ), { paredeEstilo: 'reboco', parede: '#e0d8b8' }),
        // 7: os móveis prontos esperando o dono (com o nome riscado embaixo)
        comodo('móveis prontos', CA.moveis, TABUA_RUIVA, mv(CA.moveis,
          [0, 0, 'estante'], [2, 0, 'comoda'], [7, 0, 'prateleira-miniaturas'], [-2, 0, 'cadeira-balanco'], [-1, 0, 'bau-viajante'],
          [0, 2, 'cadeira', 'leste'], [0, 3, 'cadeira', 'leste'], [0, 5, 'mesa', 'leste'], [0, -1, 'vaso-grande'],
          [3, -1, 'sofa', 'norte'], [8, -1, 'banco-comprido', 'norte'], [-1, -1, 'roca'], [-1, 5, 'bercinho'],
          [5, 3, 'mesa-familia'],
          [4, 3, 'tapete'],
        )),
        // 8: a sala de entalhe e do torno: o torno de pé, os cinzéis, a mesa de entalhar
        comodo('sala de entalhe e torno', CA.entalhe, TABUA, mv(CA.entalhe,
          [0, 0, 'torno-pe'], [1, 0, 'cinzel-parede'], [2, 0, 'ferramentas-parede'], [3, 0, 'estante'], [7, 0, 'prateleira-miniaturas'], [-1, 0, 'caixa-parafusos'],
          [0, 2, 'torno-pe'], [0, -1, 'pilha-lenha'],
          [2, -1, 'mesa-oficina', 'norte'], [2, -2, 'banco'], [6, -1, 'tabuas-curvas'], [8, -1, 'caixas-velhas'], [-1, -1, 'cola-quente'],
          [5, 3, 'mesa-oficina'], [5, 2, 'banco'],
        )),
        // 9: a sala de estar (o sofá, o braseiro, o jogo de dados do domingo)
        comodo('sala de estar', CA.estar, XADREZ, mv(CA.estar,
          [0, 0, 'larario'], [1, 0, 'castical'], [2, 0, 'estante'], [9, 0, 'prateleira-miniaturas'], [-1, 0, 'vaso-grande'],
          [0, 3, 'sofa', 'leste'], [0, -1, 'pilha-almofadas'],
          [-1, 2, 'braseiro'], [-1, 3, 'gato-taberna'], [-1, 5, 'cadeira-balanco', 'oeste'], [-1, -1, 'vaso-oliveira'],
          [2, -1, 'diva', 'norte'], [9, -1, 'cesto-brinquedos'],
          [3, 4, 'mesa'], [8, 3, 'mesa-jogo-dados'], [8, 4, 'banco', 'norte'],
          [2, 3, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#e0c8a0' }),
        // 10: o quarto do casal (a cômoda do carpinteiro, com o desenho da casa no campo)
        comodo('quarto do casal', CA.casal, TABUA_VELHA, mv(CA.casal,
          [0, 0, 'comoda'], [2, 0, 'espelho-bronze'], [4, 0, 'cesto-roupa'], [9, 0, 'castical'], [10, 0, 'cama-grande'], [12, 0, 'castical'], [10, 2, 'bau-remendado'],
          [-1, 3, 'estante', 'oeste'], [-1, -1, 'vaso-grande'],
          [0, 3, 'roca', 'leste'], [0, -1, 'pilha-almofadas'],
          [3, -1, 'escrivaninha', 'norte'], [3, -2, 'cadeira'], [8, -1, 'cesto-roupa'],
          [7, 3, 'mesa'], [7, 4, 'banco', 'norte'],
          [6, 2, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#e4d4b4' }),
      ],
      // a oficina não abre na sala de estar nem no quarto do casal; os móveis prontos não abrem no entalhe; o
      // depósito não abre na cozinha; o lavatório não abre na sala da mesa nem no quarto das crianças
      semPorta: [[0, 9], [0, 10], [7, 8], [2, 3], [4, 5], [5, 6]],
    },
    {
      // o PORÃO (pela escada do depósito de madeira)
      nome: 'o porão da carpintaria',
      nivel: -1,
      w: 26,
      h: 14,
      parede: '#8a8274',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // as tábuas de navio: a madeira que veio do navio velho de Óstia, os rolos de corda, o mapa do mar
        comodo('porão das tábuas de navio', CA.navio, TERRA_ESCURA, mv(CA.navio,
          [2, 0, 'tabuas-empilhadas'], [4, 0, 'tabuas-curvas'], [5, 0, 'mapa-mar'], [7, 0, 'rolos-corda'], [8, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [0, 3, 'andaime', 'leste'], [0, 7, 'rodas-empilhadas'], [0, -1, 'rolos-corda'],
          [-1, 3, 'caixas-velhas'], [-1, -1, 'caixas-velhas'],
          [3, -1, 'tabuas-curvas'], [5, -1, 'mesa-oficina', 'norte'], [5, -2, 'banco'], [-2, -1, 'barril'],
          [5, 5, 'mesa'], [5, 6, 'banco', 'norte'], [7, 5, 'pilha-mapas'],
        )),
        // a sala do verniz e da cola: o caldeirão da cola quente e as cadeiras secando o verniz
        comodo('sala do verniz', CA.verniz, PEDRA, mv(CA.verniz,
          [0, 0, 'caldeirao'], [1, 0, 'cola-quente'], [2, 0, 'braseiro'], [4, 0, 'prateleira-vasos'], [7, 0, 'barril'], [8, 0, 'barril'], [-1, 0, 'balde-agua'],
          [-1, 3, 'cadeira', 'oeste'], [-1, 4, 'cadeira', 'oeste'], [-1, 8, 'cadeira', 'oeste'], [-1, 9, 'cadeira', 'oeste'],
          [0, 3, 'lamparina-pendurada', 'leste'], [0, -1, 'pilha-lenha'],
          [3, -1, 'mesa-oficina', 'norte'], [6, -1, 'caixas-velhas'], [-1, -1, 'barril-pequeno-tras'],
          [4, 5, 'mesa-oficina'], [4, 6, 'banco', 'norte'],
        )),
      ],
    },
  ],
  camas: [em(0, CA.casal, 11, 1), em(0, CA.criancas, 0, 1)],
  sentar: [em(0, CA.oficina, 4, 5), em(0, CA.mesa, 2, 5)],
  mover: { 'dentro-carpintaria': em(0, CA.oficina, 7, -2) },
  olhar: [
    { ...em(0, CA.oficina, -1, 2), texto: 'As bancadas da serra. O chão em volta é um tapete de serragem fofa. As crianças da rua vêm pegar para fazer cama de gato.' },
    { ...em(0, CA.entalhe, 0, 0), texto: 'O torno de pé. O carpinteiro pedala e a madeira gira, e de dentro dela sai uma perna de cadeira, um pião, um cabo de vassoura.' },
    { ...em(0, CA.oficina, 4, 4), texto: 'Na mesa do meio, uma cadeira pela metade. Ela tem um encosto alto e um desenho entalhado: três estrelas. A encomenda é do Mestre Lino, para quando a escola abrir.' },
    { ...em(0, CA.moveis, 0, 0), texto: 'Os móveis prontos esperando o dono: uma cômoda, um baú de viagem, uma estante. Todos com o nome riscado embaixo, onde ninguém vê.' },
    { ...em(0, CA.deposito, 2, 0), texto: 'O depósito de madeira. Cada tábua tem uma marca a carvão: de onde veio. Uma delas diz: NAVIO VELHO DE ÓSTIA. Cheira a mar até hoje.' },
    { ...em(0, CA.mesa, 2, 4), texto: 'A mesa grande da sala, feita pelo carpinteiro. Cabem doze pessoas. Moram quatro. Ele diz que mesa grande chama visita.' },
    { ...em(0, CA.criancas, 2, 0), texto: 'Miniaturas de madeira na prateleira das crianças: uma biga, um navio, um Coliseu inteiro com as portinhas que abrem.' },
    { ...em(0, CA.oficina, 3, 0), texto: 'Entre as tábuas empilhadas, uma chave antiga de ferro, presa num prego. É a chave da fechadura do banco da porta velha. Ainda abre. O quê, ninguém sabe.', escondida: true },
    {
      ...em(0, CA.moveis, 2, 0), texto: '',
      abrir: { titulo: 'A cômoda pronta', tipo: 'gaveteiro', cor: '#a07040', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Bilhete do dono', icone: 'pagina', texto: 'Um bilhete: PARA A MINHA FILHA, QUANDO CASAR. O carpinteiro pôs uma flor de madeira dentro, de presente.' }] },
        { nome: 'gaveta do meio', itens: [] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Serragem', icone: 'folha', texto: 'Um pouco de serragem esquecida. Cheira a pinho.' }] },
      ] },
    },
    {
      ...em(0, CA.casal, 0, 0), texto: '',
      abrir: { titulo: 'A cômoda do carpinteiro', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lápis de carpinteiro', icone: 'pagina', texto: 'Um lápis grosso e chato, que não rola da bancada. O carpinteiro tem doze. Sempre perde onze.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Desenho da casa', icone: 'quadro', texto: 'O desenho de uma casa no campo, com um quintal e uma árvore. Embaixo: QUANDO AS CRIANÇAS CRESCEREM.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Fechadura velha', icone: 'cadeado', texto: 'Uma fechadura enferrujada, sem chave. É a irmã da que está no banco da porta velha.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, CA.oficina, 4, -1), texto: 'O banco feito da porta velha, com a fechadura ainda no lugar. Quem espera a encomenda senta aqui. Todo mundo tenta abrir a fechadura. Ninguém consegue.' },
    { ...em(1, CA.navio, 5, 5), texto: 'Na mesa do porão, o desenho de um barquinho, feito com as tábuas do navio velho. Embaixo: PARA AS CRIANÇAS, NO RIO, QUANDO FIZER CALOR.' },
    { ...em(1, CA.verniz, -1, 3), texto: 'Cadeiras secando o verniz, uma do lado da outra. Cada uma tem um bilhete: DONA FLÁVIA, MESTRE LINO, A TAVERNA. Uma não tem nome. É para quem precisar.' },
    { ...em(0, CA.entalhe, 7, 0), texto: 'Na prateleira do entalhe, um Coliseu de madeira pela metade. O carpinteiro faz um arco por semana. Diz que acaba quando o filho tiver idade de ajudar.' },
  ],
};

// ================================================================================================
// O ESTÁBULO DAS MULAS (não é casa: é das mulas, e o tratador dorme aqui para ouvir elas de noite). Atrás, as
// baias das mulas (TEIMOSA, MAIS TEIMOSA, A PIOR e DOCINHO, com a escada de mão para o palheiro) e as baias dos
// cavalos de quem passa; o corredor das baias; na frente, a entrada, a sala dos arreios, a sala da ração, o
// ferrador, o quarto e a cozinha do tratador. Em cima, o palheiro, o quartinho do menino das mulas e o
// galinheiro.
// ================================================================================================
const EB = {
  entrada: [21, 18, 28, 32] as Ret,
  corredor: [1, 14, 44, 16] as Ret,
  mulas: [1, 1, 21, 12] as Ret,
  cavalos: [23, 1, 44, 12] as Ret,
  arreios: [1, 18, 9, 32] as Ret,
  racao: [11, 18, 19, 32] as Ret,
  ferrador: [30, 18, 37, 32] as Ret,
  quarto: [39, 18, 44, 24] as Ret,
  cozinha: [39, 26, 44, 32] as Ret,
  // em cima
  menino: [1, 1, 8, 12] as Ret,
  palheiro: [10, 1, 35, 12] as Ret,
  galinheiro: [37, 1, 44, 12] as Ret,
};

const ESTABULO: Planta = {
  porta: 23,
  parede: '#b89a70',
  paredeEstilo: 'pedra',
  // a escada de mão, no canto das baias das mulas, sobe para o palheiro
  escadas: [{ x: 21, y: 1, de: 0, ate: 1, tipo: 'escada-pintor' }],
  andares: [
    {
      nome: 'o estábulo',
      w: 46,
      h: 34,
      parede: '#8a6a48',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada: a mesa do aluguel das mulas, o banco de esperar, as selas e as escovas
        comodo('entrada', EB.entrada, PALHA_FENO, mv(EB.entrada,
          [0, 0, 'arreios'], [1, 0, 'chicote-parede'], [5, 0, 'estante'], [-1, 0, 'sela'],
          [0, 2, 'banco-espera', 'leste'], [0, -5, 'saco-milho'], [0, -3, 'balde-aveia'], [0, -1, 'vaso-grande'],
          [-1, 2, 'escova-cavalo'], [-1, 3, 'ferraduras-parede', 'oeste'], [-1, -5, 'sela'], [-1, -3, 'feno', 'oeste'], [-1, -1, 'balde-agua'],
          [5, -1, 'saco-milho'],
          [3, 4, 'mesa-registro'], [3, 5, 'banco', 'norte'],
        )),
        // 1: o corredor das baias, de ponta a ponta
        comodo('corredor das baias', EB.corredor, PALHA, mv(EB.corredor,
          [0, 0, 'balde-agua'], [6, 0, 'lamparina-pendurada'], [18, 0, 'ferraduras-parede'], [26, 0, 'lamparina-pendurada'], [-1, 0, 'feno', 'oeste'],
          [1, 2, 'saco-milho'], [18, 2, 'banco-espera', 'norte'], [-1, 2, 'balde-aveia'],
        )),
        // 2: as baias das mulas (as quatro em fileira, o cocho grande onde comem juntas, o feno), com a escada de mão
        comodo('baias das mulas', EB.mulas, PALHA, mv(EB.mulas,
          [0, 0, 'baia-mula'], [2, 0, 'baia-mula'], [4, 0, 'baia-mula'], [6, 0, 'baia-mula'],
          [9, 0, 'cocho'], [11, 0, 'cocho-boi'], [14, 0, 'feno'], [16, 0, 'balde-aveia'], [17, 0, 'ferraduras-parede'], [18, 0, 'balde-agua'],
          [0, 4, 'arreios', 'leste'], [0, 6, 'graxa-rodas'],
          [-1, 9, 'feno', 'oeste'],
          [0, -1, 'saco-milho'], [1, -1, 'saco-milho'], [3, -1, 'feno', 'norte'], [6, -1, 'escova-cavalo'], [8, -1, 'balde-agua'], [-3, -1, 'sela'], [-1, -1, 'balde-aveia'],
          [6, 5, 'tanque-agua'], [12, 5, 'cocho'],
        ), { paredeEstilo: 'madeira', parede: '#8a6a48' }),
        // 3: as baias dos cavalos de quem passa (as duas mais limpas são dos cavalos de corrida)
        comodo('baias dos cavalos', EB.cavalos, PALHA_FENO, mv(EB.cavalos,
          [0, 0, 'baia-corrida'], [2, 0, 'baia-corrida'], [5, 0, 'cocho'], [7, 0, 'feno'], [9, 0, 'janela-arco'], [10, 0, 'janela-arco'],
          [12, 0, 'baia-mula'], [14, 0, 'baia-mula'], [16, 0, 'feno'], [18, 0, 'cocho-boi'], [-1, 0, 'balde-agua'],
          [-1, 3, 'sela'], [-1, 4, 'sela'], [-1, 6, 'escova-cavalo'], [-1, 8, 'arreios', 'oeste'], [-1, -1, 'balde-aveia'],
          [0, -1, 'saco-milho'], [2, -1, 'sacos-grao'], [5, -1, 'graxa-rodas'], [-3, -1, 'escova-cavalo'],
          [14, -2, 'baia-mula', 'norte'], [16, -2, 'baia-mula', 'norte'],
          [7, 5, 'tanque-agua'], [13, 5, 'cocho'],
        ), { paredeEstilo: 'madeira', parede: '#8a6a48' }),
        // 4: a sala dos arreios: tudo pendurado em ordem, do maior para o menor
        comodo('sala dos arreios', EB.arreios, TABUA_VELHA, mv(EB.arreios,
          [0, 0, 'arreios'], [1, 0, 'arreios'], [2, 0, 'chicote-parede'], [6, 0, 'arreios'], [7, 0, 'arreios'], [8, 0, 'arreios'],
          [0, 2, 'sela'], [0, 3, 'sela'], [0, 5, 'estante', 'leste'], [0, 8, 'arreios', 'leste'], [0, 9, 'arreios', 'leste'], [0, -1, 'graxa-rodas'],
          [-1, 2, 'ferraduras-parede', 'oeste'], [-1, 4, 'chicote-parede', 'oeste'], [-1, 6, 'escova-cavalo'], [-1, 8, 'escova-cavalo'], [-1, -1, 'balde-aveia'],
          [2, -1, 'caixas-velhas'], [4, -1, 'graxa-rodas'],
          [3, 6, 'mesa-oficina'], [3, 7, 'banco', 'norte'],
          [3, 5, 'tapete'],
        )),
        // 5: a sala da ração: os sacos de grão e de milho, o feno, a mesa de misturar e a medida
        comodo('sala da ração', EB.racao, TERRA, mv(EB.racao,
          [0, 0, 'sacos-grao'], [1, 0, 'saco-milho'], [2, 0, 'sacos-moinho'], [6, 0, 'anforas-trigo'], [7, 0, 'cesto-trigo'], [8, 0, 'balde-aveia'],
          [0, 2, 'feno', 'leste'], [0, 4, 'feno', 'leste'], [0, 7, 'sacos-grao'], [0, 9, 'modius'], [0, -1, 'peneira-grande'],
          [-1, -3, 'barril'], [-1, -1, 'saco-milho'],
          [2, -1, 'cesto-trigo'], [4, -1, 'barril'], [5, -1, 'anforas-trigo'],
          [3, 5, 'mesa-oficina'], [3, 6, 'banco', 'norte'], [4, 9, 'sacos-moinho'],
        )),
        // 6: o ferrador: a forja, a bigorna, as ferraduras na parede
        comodo('ferrador', EB.ferrador, PEDRA_ESCURA, mv(EB.ferrador,
          [0, 0, 'ferramentas-parede'], [1, 0, 'ferraduras-parede'], [5, 0, 'forja'], [-1, 0, 'pilha-lenha'],
          [0, 2, 'ferraduras-parede', 'leste'], [0, -4, 'estante', 'leste'], [0, -1, 'caixa-parafusos'],
          [-1, 3, 'balde-agua'], [-1, 5, 'pilha-lenha'], [-1, -1, 'barril'],
          [3, -1, 'mesa-oficina', 'norte'], [3, -2, 'banco'],
          [4, 3, 'bigorna'], [3, 9, 'carrinho-terra'],
        ), { paredeEstilo: 'tijolo', parede: '#9a6a4a' }),
        // 7: o quarto do tratador (ele dorme aqui embaixo para ouvir as mulas)
        comodo('quarto do tratador', EB.quarto, TERRA, mv(EB.quarto,
          [0, 0, 'lamparina-pendurada'], [-1, 0, 'cesto-roupa'],
          [0, 2, 'estante', 'leste'], [0, -1, 'vaso-grande'],
          [-1, 2, 'catre'], [-1, 5, 'bau-remendado'], [-1, -1, 'balde-agua'],
          [2, 3, 'mesa'], [2, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'madeira', parede: '#9a7a50' }),
        // 8: a cozinha do tratador
        comodo('cozinha do tratador', EB.cozinha, LADRILHO, mv(EB.cozinha,
          [0, 0, 'fogao'], [-2, 0, 'tanque-agua'],
          [0, 2, 'panelas-penduradas', 'leste'], [0, 3, 'pilha-lenha'], [0, -1, 'cesto-legumes'],
          [-1, 2, 'prateleira-vasos', 'oeste'], [-1, -1, 'cesto-paes'], [2, -1, 'sacos-farinha'],
          [2, 3, 'mesa-familia'], [2, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
      ],
      // a sala dos arreios não abre na da ração; o ferrador não abre no quarto nem na cozinha do tratador
      semPorta: [[4, 5], [6, 7], [6, 8]],
    },
    {
      // em CIMA (pela escada de mão das baias)
      nome: 'o palheiro',
      nivel: 1,
      w: 46,
      h: 14,
      parede: '#9a7a50',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        // o quartinho do menino das mulas
        comodo('quartinho do menino das mulas', EB.menino, TABUA, mv(EB.menino,
          [0, 0, 'cama-palha'], [1, 0, 'pilha-almofadas'], [3, 0, 'lamparina-pendurada'], [5, 0, 'prateleira-brinquedos'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado'], [0, -1, 'cavalinho-pau'],
          [-1, 3, 'janela-arco', 'oeste'], [-1, -1, 'cesto-brinquedos'], [3, -1, 'balde-aveia'],
          [3, 5, 'mesa'], [3, 6, 'banco', 'norte'],
          [2, 4, 'tapete'],
        )),
        // o palheiro: os fardos de feno em fileira, os rolos de corda, o buraco de ver as mulas
        comodo('palheiro', EB.palheiro, PALHA_FENO, mv(EB.palheiro,
          [0, 0, 'feno'], [2, 0, 'feno'], [4, 0, 'feno'], [6, 0, 'sacos-grao'], [7, 0, 'rolos-corda'], [9, 0, 'feno'],
          [12, 0, 'feno'], [14, 0, 'feno'], [16, 0, 'ninho-palha'], [18, 0, 'feno'], [20, 0, 'feno'], [22, 0, 'janela-arco'], [-2, 0, 'saco-milho'], [-1, 0, 'balde-agua'],
          [0, 3, 'feno', 'leste'], [0, 9, 'feno', 'leste'], [-1, 3, 'feno', 'oeste'],
          [0, -1, 'feno', 'norte'], [2, -1, 'feno', 'norte'], [5, -1, 'saco-milho'], [8, -1, 'feno', 'norte'], [10, -1, 'feno', 'norte'], [13, -1, 'rolos-corda'],
          [16, -1, 'feno', 'norte'], [18, -1, 'feno', 'norte'], [-1, -1, 'ninho-palha'],
          [5, 4, 'feno'], [12, 7, 'feno'], [18, 4, 'feno'],
        )),
        // o galinheiro: os poleiros e os ninhos (em cima das mulas, porque é mais quente)
        comodo('galinheiro', EB.galinheiro, TERRA, mv(EB.galinheiro,
          [0, 0, 'poleiro'], [1, 0, 'poleiro'], [3, 0, 'ninho-palha'], [4, 0, 'ninho-palha'], [6, 0, 'bebedouro-aves'], [-1, 0, 'saco-milho'],
          [0, 3, 'gaiola-galinhas'], [0, -1, 'saco-milho'],
          [-1, 3, 'sementes-aves'], [-1, 6, 'balde-aveia'], [-1, -2, 'feno', 'oeste'],
          [3, -1, 'bebedouro-aves'], [5, -1, 'sementes-aves'],
          [3, 5, 'feno'],
        )),
      ],
    },
  ],
  camas: [em(1, EB.menino, 0, 1), em(0, EB.quarto, -1, 3)],
  sentar: [em(0, EB.entrada, 0, 3), em(1, EB.menino, 3, 6)],
  mover: { 'dentro-estabulo': em(0, EB.entrada, 2, -3) },
  olhar: [
    { ...em(0, EB.mulas, 0, 1), texto: 'As baias das mulas. Cada uma tem o nome pintado na porta: TEIMOSA, MAIS TEIMOSA, A PIOR e DOCINHO. A Docinho é a que morde.' },
    { ...em(0, EB.cavalos, 0, 1), texto: 'Duas baias mais limpas, com palha nova. São para os cavalos de corrida que passam a noite aqui antes de ir para o Circo. As mulas olham com inveja.' },
    { ...em(0, EB.mulas, 11, 0), texto: 'O cocho grande, onde todas comem juntas. Tem marcas de dente na borda. As mulas brigam pela comida e fazem as pazes logo depois.' },
    { ...em(0, EB.arreios, 0, 0), texto: 'A sala dos arreios. Tudo pendurado em ordem, do maior para o menor. O tratador é bagunceiro com tudo, menos com isso.' },
    { ...em(0, EB.quarto, -1, 2), texto: 'O quarto do tratador. Ele dorme aqui embaixo para ouvir as mulas de noite. Diz que elas conversam. E que falam mal dele.' },
    { ...em(1, EB.palheiro, 12, 7), texto: 'O palheiro. O feno espeta, mas é quentinho. Do buraco do chão dá para ver as mulas lá embaixo, mastigando devagar.' },
    { ...em(1, EB.menino, 3, 5), texto: 'O quartinho do menino que cuida das mulas. Ele tem uma lanterna, um baú e uma mula de madeira que ele mesmo entalhou. Ficou parecendo um cachorro.' },
    { ...em(1, EB.galinheiro, 0, 0), texto: 'O galinheiro. As galinhas dormem num poleiro em cima das mulas, porque é mais quente. As mulas não gostam nada disso.' },
    { ...em(1, EB.palheiro, -1, -1), texto: 'No meio do feno, um ninho com três ovos de ouro pintado. Uma brincadeira de alguém. Ou não.', escondida: true },
    {
      ...em(0, EB.quarto, -1, 5), texto: '',
      abrir: { titulo: 'O baú do tratador', tipo: 'bau', partes: [
        { nome: 'em cima', itens: [{ nome: 'Escova', icone: 'mao', texto: 'Uma escova de mula, a preferida da Docinho. Ela só deixa escovar com essa.' }, { nome: 'Cenouras', icone: 'tomate', texto: 'Cenouras guardadas para subornar as mulas nos dias difíceis.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Ferradura de prata', icone: 'ancora', texto: 'Uma ferradura pintada de prata. Diz o tratador que é da primeira mula dele, que carregou pedra para o Coliseu.' }] },
      ] },
    },
    {
      ...em(1, EB.menino, 0, 3), texto: '',
      abrir: { titulo: 'O baú do menino', tipo: 'bau', cor: '#7a5a3a', partes: [
        { nome: 'em cima', itens: [{ nome: 'Mula de madeira', icone: 'cavalo', texto: 'A mula de madeira que parece cachorro. O menino diz que é uma mula muito especial.' }] },
        { nome: 'no fundo', itens: [{ nome: 'Moedas', icone: 'moeda', texto: 'Cinco moedas embrulhadas num pano. Ele está juntando para comprar uma mula só dele.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, EB.entrada, 3, 4), texto: 'A mesa do aluguel das mulas. Na tabuinha: TEIMOSA, livre. MAIS TEIMOSA, livre. A PIOR, livre. DOCINHO: NÃO ALUGAR (MORDE).' },
    { ...em(0, EB.ferrador, 4, 3), texto: 'A bigorna do ferrador, cheia de marcas. Em cima, uma ferradura pequenininha, de brinquedo, que o ferrador fez para o menino das mulas.' },
    { ...em(0, EB.racao, 3, 5), texto: 'A mesa de misturar a ração. Cada mula tem a sua receita, escrita na parede. A da Docinho tem mel. O tratador diz que é para ver se ela adoça.' },
  ],
};

// ================================================================================================
// OS CANOS DE CHUMBO DO PLÚMBIO (o melhor cano de Roma, segundo ele mesmo). Na frente, o balcão e a sala dos
// nomes (onde cada cano ganha a placa do dono); o corredor sobe pelo meio: à direita a oficina dos canos (os
// fornos de derreter chumbo), a sala dos moldes e o depósito do chumbo; à esquerda a casa do Plúmbio: a
// cozinha (com a bica de bronze e a escada da cisterna), o lavatório, a sala de jantar (com o busto que ele
// mandou fazer de si mesmo), o quarto e a sala dos mapas da água. No porão, a cisterna e os canos velhos.
// ================================================================================================
const OC = {
  balcao: [14, 24, 29, 30] as Ret,
  corredor: [20, 1, 22, 22] as Ret,
  cozinha: [1, 1, 10, 8] as Ret,
  lavatorio: [12, 1, 18, 8] as Ret,
  jantar: [1, 10, 18, 15] as Ret,
  quarto: [1, 17, 10, 22] as Ret,
  mapas: [12, 17, 18, 22] as Ret,
  nomes: [1, 24, 12, 30] as Ret,
  oficina: [24, 1, 42, 13] as Ret,
  moldes: [24, 15, 42, 22] as Ret,
  deposito: [31, 24, 42, 30] as Ret,
  // o porão
  cisterna: [1, 1, 12, 12] as Ret,
  velhos: [14, 1, 26, 12] as Ret,
};

const OFICINA_CANOS: Planta = {
  porta: 22,
  parede: '#cfc8bc',
  paredeEstilo: 'reboco',
  // a escada de pedra, no canto da cozinha, desce para a cisterna
  escadas: [{ x: 1, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a oficina dos canos',
      w: 44,
      h: 32,
      parede: '#6e6c6a',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o balcão: os canos de amostra, o registro das saídas, o balcão do livro torto
        comodo('balcão', OC.balcao, PEDRA, mv(OC.balcao,
          [0, 0, 'canos-parede'], [1, 0, 'canos-parede'], [2, 0, 'registro-saidas'], [3, 0, 'estante'],
          [9, 0, 'lamparina-pendurada'], [10, 0, 'cano-chumbo'], [11, 0, 'cano-chumbo'], [13, 0, 'ferramentas-encanador'], [-1, 0, 'barril'],
          [-1, 2, 'banco-espera', 'oeste'], [-1, -1, 'vaso-grande'], [0, -1, 'balde-agua'],
          [2, -1, 'canos-saida'], [3, -1, 'canos-saida'], [-4, -1, 'medidor-agua'],
          [3, 3, 'balcao'], [4, 2, 'banco'], [10, 3, 'bancada-canos'],
        ), { paredeEstilo: 'pedra', parede: '#8a8680' }),
        // 1: o corredor que sobe pelo meio (a casa de um lado, a oficina do outro)
        comodo('corredor', OC.corredor, PEDRA_AZUL, mv(OC.corredor,
          [1, 0, 'vaso-grande'], [0, 8, 'lamparina-pendurada', 'leste'], [2, 11, 'canos-parede', 'oeste'], [2, 14, 'mapa-canos', 'oeste'],
          [0, 14, 'banco-espera', 'leste'],
          [1, 7, 'passadeira', 'leste'],
        )),
        // 2: a cozinha (a água sai de um cano dele mesmo, numa bica de bronze), com a escada da cisterna
        comodo('cozinha', OC.cozinha, LADRILHO, mv(OC.cozinha,
          [2, 0, 'fogao'], [4, 0, 'caldeirao'], [5, 0, 'tanque-agua'], [7, 0, 'panelas-penduradas'], [8, 0, 'pilha-lenha'], [-1, 0, 'cesto-legumes'],
          [0, 3, 'prateleira-vasos', 'leste'], [0, -1, 'sacos-farinha'],
          [-1, 2, 'despensa', 'oeste'], [-1, -1, 'barril'],
          [2, -1, 'cesto-paes'], [-3, -1, 'balde-agua'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [4, 5, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e4e0d8' }),
        // 3: o lavatório
        comodo('lavatório', OC.lavatorio, LADRILHO_AZUL, mv(OC.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [0, 3, 'banco-banho', 'leste'], [0, -1, 'sabao-cinza'],
          [-1, -2, 'ganchos-toalha', 'oeste'], [-1, -1, 'balde-agua'], [3, -1, 'cesto-roupa'],
          [3, 4, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 4: a sala de jantar: a mesa comprida, o sofá e o busto de bronze do próprio Plúmbio
        comodo('sala de jantar', OC.jantar, MOSAICO_AGUA, mv(OC.jantar,
          [0, 0, 'larario'], [2, 0, 'estante'], [7, 0, 'afresco'], [9, 0, 'busto-poeta'], [11, 0, 'espelho-bronze'], [13, 0, 'prateleira-vasos'], [-1, 0, 'vaso-grande'],
          [0, 2, 'braseiro'], [0, -1, 'pilha-almofadas'],
          [-1, -1, 'vaso-oliveira'],
          [2, -1, 'diva', 'norte'], [8, -1, 'sofa', 'norte'], [13, -1, 'cesto-paes'],
          [8, 2, 'mesa-comprida'], [7, 2, 'cadeira', 'leste'], [11, 2, 'cadeira', 'oeste'], [9, 1, 'cadeira'], [9, 3, 'cadeira', 'norte'],
          [7, 1, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#d8d4c8' }),
        // 5: o quarto do Plúmbio
        comodo('quarto', OC.quarto, TABUA, mv(OC.quarto,
          [0, 0, 'comoda'], [2, 0, 'espelho-bronze'], [-2, 0, 'castical'], [-1, 0, 'cama'], [-2, 1, 'bau-remendado'],
          [0, 3, 'estante', 'leste'], [-1, 3, 'cesto-roupa'], [0, -1, 'vaso-grande'],
          [2, -1, 'pilha-almofadas'], [-1, -1, 'vaso-grande'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
          [3, 2, 'tapete-azul'],
        ), { paredeEstilo: 'reboco', parede: '#d8d4cc' }),
        // 6: a sala dos mapas da água (cada cano que ele fez tem um pontinho vermelho)
        comodo('sala dos mapas da água', OC.mapas, LADRILHO_AZUL, mv(OC.mapas,
          [0, 0, 'mapa-canos'], [1, 0, 'mapa-canos'], [2, 0, 'arquivo-processos'], [4, 0, 'pilha-mapas'], [-1, 0, 'nivel-agua'],
          [0, 3, 'estante', 'leste'], [-1, -1, 'pilha-rolos'],
          [2, 2, 'mesa-mapa'], [4, 3, 'banco'],
        ), { paredeEstilo: 'afresco', parede: '#d0dce0' }),
        // 7: a sala dos nomes: as placas dos donos dos canos, o arquivo das placas velhas
        comodo('sala dos nomes', OC.nomes, TABUA_CINZA, mv(OC.nomes,
          [0, 0, 'estante-contas'], [3, 0, 'arquivo-gaveteiro'], [6, 0, 'arquivo-gaveteiro'], [9, 0, 'lamparina-pendurada'], [-1, 0, 'caixa-parafusos'],
          [0, 3, 'ferramentas-parede', 'leste'], [0, -1, 'cesto-esquecidos'],
          [3, -1, 'mesa-selos', 'norte'], [3, -2, 'banco'], [8, -1, 'lingotes'], [-1, -1, 'balde-agua'],
          [6, 3, 'mesa-selos'], [6, 4, 'banco', 'norte'],
          [5, 2, 'tapete'],
        )),
        // 8: a oficina dos canos: os dois fornos de derreter chumbo, as bancadas de enrolar a folha, os canos prontos
        comodo('oficina dos canos', OC.oficina, PEDRA_CHUMBO, mv(OC.oficina,
          [0, 0, 'canos-parede'], [1, 0, 'ferramentas-encanador'], [3, 0, 'forno-chumbo'], [5, 0, 'cadinho'], [7, 0, 'forno-chumbo'], [9, 0, 'pilha-lenha'],
          [11, 0, 'bancada-canos'], [13, 0, 'cano-chumbo'], [14, 0, 'cano-chumbo'], [16, 0, 'estante'], [-1, 0, 'balde-piche'],
          [-1, 2, 'barril'], [-1, 4, 'canos-saida'], [-1, 5, 'canos-saida'], [-1, 8, 'ferramentas-parede', 'oeste'], [-1, -1, 'barril'],
          [0, 3, 'canos-parede', 'leste'], [0, 10, 'lingotes'], [0, -1, 'balde-agua'],
          [3, -1, 'bancada-canos', 'norte'], [6, -1, 'barras-bronze'], [12, -1, 'caixa-parafusos'], [14, -1, 'pilha-lenha'],
          [4, 6, 'mesa-oficina'], [4, 7, 'banco', 'norte'], [11, 6, 'mesa-oficina'], [11, 7, 'banco', 'norte'],
        ), { paredeEstilo: 'pedra', parede: '#7a7672' }),
        // 9: a sala dos moldes: os moldes de areia em fileira, onde o chumbo derretido vira folha
        comodo('sala dos moldes', OC.moldes, TERRA, mv(OC.moldes,
          [0, 0, 'moldes-areia'], [1, 0, 'moldes-areia'], [3, 0, 'cadinho'], [4, 0, 'barras-bronze'], [5, 0, 'lingotes'], [7, 0, 'ferramentas-parede'],
          [11, 0, 'estante'], [13, 0, 'canos-saida'], [14, 0, 'canos-saida'], [-2, 0, 'balde-agua'], [-1, 0, 'barril'],
          [-1, 3, 'pilha-lenha'], [-1, 5, 'moldes-areia'], [0, -1, 'balde-agua'],
          [2, -1, 'bancada-canos', 'norte'], [6, -1, 'caixa-parafusos'], [-3, -1, 'cano-chumbo'],
          [4, 3, 'moldes-areia'], [5, 3, 'moldes-areia'], [6, 3, 'moldes-areia'], [7, 3, 'moldes-areia'], [8, 3, 'moldes-areia'],
          [4, 5, 'moldes-areia'], [5, 5, 'moldes-areia'], [6, 5, 'moldes-areia'], [7, 5, 'moldes-areia'], [8, 5, 'moldes-areia'],
          [12, 3, 'mesa-oficina'], [12, 4, 'banco', 'norte'],
        )),
        // 10: o depósito do chumbo: os lingotes, as barras, os canos prontos esperando o dono
        comodo('depósito do chumbo', OC.deposito, TERRA_ESCURA, mv(OC.deposito,
          [0, 0, 'lingotes'], [1, 0, 'lingotes'], [2, 0, 'barras-bronze'], [3, 0, 'barras-bronze'], [-4, 0, 'cano-chumbo'], [-3, 0, 'cano-chumbo'], [-1, 0, 'barril'],
          [-1, 2, 'caixas-velhas'], [-1, 3, 'caixas-velhas'], [-1, -1, 'balde-agua'],
          [0, 2, 'cadinho'], [0, -1, 'balde-piche'],
          [3, -1, 'caixas-velhas'], [5, -1, 'pilha-lenha'],
          [5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'pedra', parede: '#6e6c6a' }),
      ],
      // a cozinha não abre no lavatório; o lavatório e a sala dos mapas não abrem na sala de jantar; o quarto
      // não abre nos mapas nem na sala dos nomes; os moldes e o depósito não abrem no balcão
      semPorta: [[2, 3], [3, 4], [4, 6], [5, 6], [5, 7], [6, 7], [0, 6], [0, 9], [0, 10]],
    },
    {
      // o PORÃO (pela escada da cozinha)
      nome: 'a cisterna do Plúmbio',
      nivel: -1,
      w: 28,
      h: 14,
      parede: '#6a7074',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // a cisterna: os tanques de água limpa, a roda da comporta, o medidor
        comodo('cisterna', OC.cisterna, PEDRA_AZUL, mv(OC.cisterna,
          [2, 0, 'cano-chumbo'], [3, 0, 'canos-parede'], [5, 0, 'medidor-agua'], [6, 0, 'nivel-agua'], [8, 0, 'roda-comporta'], [-1, 0, 'balde-agua'],
          [0, 4, 'lamparina-pendurada', 'leste'], [0, 8, 'cano-chumbo', 'leste'], [0, -1, 'balde-agua'],
          [-1, 3, 'jarras-amostra'], [-1, -1, 'barril'],
          [3, -1, 'canos-saida'], [4, -1, 'canos-saida'], [8, -1, 'ferramentas-encanador'],
          [4, 4, 'tanque-divisor'], [7, 4, 'tanque-divisor'],
        )),
        // os canos velhos: os pedaços de cano cortados (cada um com a placa do dono que perdeu a água)
        comodo('depósito dos canos velhos', OC.velhos, TERRA_ESCURA, mv(OC.velhos,
          [0, 0, 'cano-chumbo'], [1, 0, 'cano-chumbo'], [3, 0, 'canos-parede'], [4, 0, 'canos-parede'], [6, 0, 'caixas-velhas'], [7, 0, 'caixas-velhas'], [9, 0, 'barras-bronze'], [-1, 0, 'barril'],
          [-1, 3, 'canos-saida'], [-1, 4, 'canos-saida'], [-1, 8, 'lingotes'], [-1, 10, 'caixas-velhas'], [-1, -1, 'balde-piche'],
          [-1, 6, 'caixas-velhas'], [0, 9, 'tabuas-empilhadas', 'leste'],
          [0, 3, 'ferramentas-parede', 'leste'], [0, -1, 'caixas-velhas'],
          [3, -1, 'arquivo-gaveteiro', 'norte'], [6, -1, 'barras-bronze'], [9, -1, 'cesto-esquecidos'],
          [4, 5, 'mesa-oficina'], [4, 6, 'banco', 'norte'], [8, 5, 'bancada-canos'],
        )),
      ],
    },
  ],
  camas: [em(0, OC.quarto, -1, 1)],
  sentar: [em(0, OC.balcao, -1, 3), em(0, OC.jantar, 7, 2)],
  mover: { 'dentro-oficina-canos': em(0, OC.balcao, 6, -2) },
  olhar: [
    { ...em(0, OC.oficina, 3, 1), texto: 'Os fornos de derreter chumbo. O chumbo vira um líquido prateado que parece água. O Plúmbio avisa: não encosta, e não respira em cima.' },
    { ...em(0, OC.moldes, 0, 0), texto: 'Os moldes de areia, compridos, onde o chumbo derretido vira folha. Depois a folha é enrolada e vira cano. Assim a água chega em Roma.' },
    { ...em(0, OC.oficina, 13, 0), texto: 'Um cano de chumbo pronto, comprido como dois homens. Gravado nele: SENADO. É o cano mais grosso. O do Senado sempre é.' },
    { ...em(0, OC.nomes, 6, 0), texto: 'A sala dos nomes. Cada cano ganha uma placa com o nome do dono. Na gaveta, as placas velhas de quem não paga mais a água: muitas da Baixada.' },
    { ...em(0, OC.balcao, 3, 3), texto: 'O balcão do Plúmbio. Uma balança de ferro para pesar o chumbo e um livro onde cada cano vendido é anotado. A letra dele é toda torta, como cano.' },
    { ...em(0, OC.mapas, 1, 0), texto: 'Os mapas da água de Roma, desenhados pelo Plúmbio. Cada cano que ele fez tem um pontinho vermelho. A cidade inteira está cheia de pontinhos.' },
    { ...em(0, OC.mapas, 2, 2), texto: 'Na mesa dos mapas, um cano novo desenhado a lápis, saindo do Castelo da Água direto para o Ludus. Do lado: QUEM PEDIU? NINGUÉM ASSINOU.' },
    { ...em(0, OC.cozinha, 5, 0), texto: 'A cozinha do Plúmbio. A água sai de um cano dele mesmo, numa bica de bronze. Ele bebe e diz: ESSA É DA BOA.' },
    { ...em(0, OC.oficina, -1, 0), texto: 'Atrás do balde de piche, um pedaço de cano com um nome raspado. Dá para ler, com esforço: CASA DA LÍVIA. O cano foi cortado.', escondida: true },
    {
      ...em(0, OC.nomes, 3, 0), texto: '',
      abrir: { titulo: 'O arquivo das placas', tipo: 'gaveteiro', cor: '#5a5856', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Placa do Ludus', icone: 'etiqueta', texto: 'Uma placa de cano: LUDUS. Raspada e escrita de novo três vezes. Alguém quer muito que a água chegue lá.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Placas cortadas', icone: 'etiqueta', texto: 'Placas de casas que perderam a água. Ínsula Rachada, Ínsula Escura, Escola do Mestre Lino.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Selo da Lei', icone: 'cadeado', texto: 'Um selo de cera da Lei, usado para fechar canos. Este nunca foi usado. O Plúmbio diz que perdeu.' }] },
      ] },
    },
    {
      ...em(0, OC.quarto, 0, 0), texto: '',
      abrir: { titulo: 'A cômoda do Plúmbio', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Luvas grossas', icone: 'mao', texto: 'Luvas grossas de couro, com furinhos de gota de chumbo queimado.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Medalha', icone: 'trofeu', texto: 'Uma medalha de bronze: MELHOR CANO DE ROMA. Foi o próprio Plúmbio quem mandou fazer.' }] },
      ] },
    },
    {
      ...em(0, OC.cozinha, -1, 2), texto: '',
      abrir: { titulo: 'A despensa do Plúmbio', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Pão do moinho', icone: 'saco', texto: 'Um pão feito com a farinha do Moinho da Ceres. Macio, por causa da água do aqueduto.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Água', icone: 'gota', texto: 'Uma jarra de água da bica. O Plúmbio diz que é a melhor bebida do mundo. Para ele, é.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, OC.jantar, 9, 0), texto: 'Um busto de bronze de um homem de nariz fino e cara de sábio. É o Plúmbio. Ele pediu para o escultor fazer o nariz menor e o cabelo maior.' },
    { ...em(1, OC.cisterna, 4, 4), texto: 'A cisterna embaixo da casa. A água do aqueduto chega aqui primeiro, limpinha, antes de ir para a bica da cozinha. O Plúmbio diz que é a água mais bem cuidada de Roma.' },
    { ...em(1, OC.velhos, 3, -1), texto: 'Uma gaveta cheia de plaquinhas de cano cortado. Em cada uma, o Plúmbio escreveu a data e uma palavra: INJUSTO. Ele não mostra para ninguém.' },
  ],
};

// ================================================================================================
// A CASA DO AQUÁRIO CAIO, o fiscal da água (a casa romana de verdade: um átrio no meio, com o tanque que
// recebe a chuva e as quatro colunas, e tudo em volta dele). Na frente, a recepção (a fila das queixas), o
// arquivo e o laboratório das amostras; em volta do átrio, a sala do mapa (com a escada do porão), a cozinha,
// o lavatório e o escritório do fiscal; nos cantos de trás, o quarto do Caio e a sala de estar. No porão, a
// sala dos canos secretos e a cisterna com os três registros.
// ================================================================================================
const AQ = {
  recepcao: [18, 24, 26, 30] as Ret,
  atrio: [14, 10, 29, 22] as Ret,
  mapa: [14, 1, 29, 8] as Ret,
  quarto: [1, 1, 12, 8] as Ret,
  estar: [31, 1, 42, 8] as Ret,
  cozinha: [1, 10, 12, 15] as Ret,
  lavatorio: [1, 17, 12, 22] as Ret,
  escritorio: [31, 10, 42, 22] as Ret,
  arquivo: [1, 24, 16, 30] as Ret,
  lab: [28, 24, 42, 30] as Ret,
  // o porão
  secretos: [1, 1, 14, 12] as Ret,
  cisterna: [16, 1, 28, 12] as Ret,
};

const CASA_AQUARIO: Planta = {
  porta: 22,
  parede: '#e2dccc',
  paredeEstilo: 'azulejo',
  // a escada de pedra, no canto da sala do mapa, desce para os canos secretos
  escadas: [{ x: 14, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa do fiscal da água',
      w: 44,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção: o relógio de água pinga as horas, a mesa do registro, os bancos da fila
        comodo('recepção', AQ.recepcao, LADRILHO_AZUL, mv(AQ.recepcao,
          [0, 0, 'relogio-agua'], [1, 0, 'lamparina-pendurada'], [-3, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [0, -2, 'banco-espera', 'leste'], [-1, -2, 'banco-espera', 'oeste'],
          [3, 2, 'mesa-registro'], [3, 1, 'cadeira'],
        )),
        // 1: o átrio: o tanque da chuva, as quatro colunas, as estátuas e os bancos de quem espera a vez
        comodo('átrio', AQ.atrio, MOSAICO_AGUA, mv(AQ.atrio,
          [0, 0, 'vaso-grande'], [1, 0, 'vasos-mudas'], [3, 0, 'estatua-ninfa'], [10, 0, 'estatua-ninfa'], [12, 0, 'afresco'], [-2, 0, 'vasos-mudas'], [-1, 0, 'vaso-grande'],
          [0, 5, 'banco-marmore', 'leste'], [0, -1, 'vaso-oliveira'],
          [-1, 2, 'nicho-deus'], [-1, 4, 'relogio-agua'], [-1, 9, 'banco-marmore', 'oeste'], [-1, -1, 'vaso-oliveira'],
          [1, -1, 'banco-espera', 'norte'], [4, -1, 'vaso-papiro'], [6, -1, 'cesto-flores'], [10, -1, 'cesto-flores'], [-5, -1, 'banco-espera', 'norte'], [-2, -1, 'vaso-papiro'],
          [7, 5, 'tanque-divisor'], [-1, 3, 'busto-poeta'],
          [5, 3, 'coluna-salao'], [10, 3, 'coluna-salao'], [5, 8, 'coluna-salao'], [10, 8, 'coluna-salao'],
        )),
        // 2: a sala do mapa: os mapas dos canos, a mesa das pedrinhas, o arquivo do fiscal e a escada do porão
        comodo('sala do mapa', AQ.mapa, MOSAICO_AGUA, mv(AQ.mapa,
          [2, 0, 'mapa-canos'], [3, 0, 'mapa-canos'], [4, 0, 'nivel-agua'], [5, 0, 'pilha-mapas'], [6, 0, 'arquivo-gaveteiro'], [8, 0, 'estante'],
          [10, 0, 'lamparina-pendurada'], [11, 0, 'jarras-amostra'], [-2, 0, 'medidor-agua'], [-1, 0, 'vaso-grande'],
          [0, -1, 'pilha-rolos'], [-1, 5, 'arquivo-processos', 'oeste'], [-1, -1, 'vaso-papiro'],
          [2, -1, 'banco-espera', 'norte'], [-4, -1, 'banco-espera', 'norte'],
          [5, 3, 'mesa-mapa'], [4, 4, 'banco'], [10, 3, 'mesa-mapa'], [12, 4, 'banco'],
        )),
        // 3: o quarto do Caio (a cama com o canozinho e a torneira, para beber água de noite)
        comodo('quarto do Caio', AQ.quarto, TABUA_CLARA, mv(AQ.quarto,
          [0, 0, 'cama'], [1, 0, 'cano-chumbo'], [2, 0, 'castical'], [4, 0, 'estante'], [8, 0, 'comoda'], [-1, 0, 'cesto-roupa'],
          [0, 3, 'bau-remendado'], [0, -1, 'vaso-grande'], [-1, -1, 'pilha-almofadas'],
          [3, -1, 'escrivaninha', 'norte'], [3, -2, 'cadeira'], [8, -1, 'espelho-bronze'],
          [6, 4, 'mesa'], [6, 5, 'banco', 'norte'],
          [5, 3, 'tapete-azul'],
        ), { paredeEstilo: 'afresco', parede: '#d8e0e0' }),
        // 4: a sala de estar (a mesa da carta para o Senado)
        comodo('sala de estar', AQ.estar, MOSAICO, mv(AQ.estar,
          [0, 0, 'larario'], [1, 0, 'vaso-papiro'], [3, 0, 'tanque-agua'], [6, 0, 'estante'], [-1, 0, 'braseiro'],
          [-1, 2, 'sofa', 'oeste'], [-1, -1, 'vaso-oliveira'], [0, -1, 'pilha-almofadas'],
          [2, -1, 'diva', 'norte'], [8, -1, 'vaso-grande'],
          [6, 4, 'mesa'], [6, 3, 'banco'], [6, 5, 'banco', 'norte'],
          [5, 3, 'tapete'],
        ), { paredeEstilo: 'afresco', parede: '#d8e0e0' }),
        // 5: a cozinha
        comodo('cozinha', AQ.cozinha, LADRILHO, mv(AQ.cozinha,
          [0, 0, 'fogao'], [2, 0, 'caldeirao'], [3, 0, 'tanque-agua'], [6, 0, 'panelas-penduradas'], [7, 0, 'prateleira-vasos'], [-2, 0, 'pilha-lenha'], [-1, 0, 'cesto-legumes'],
          [0, 2, 'despensa', 'leste'], [0, -1, 'sacos-farinha'],
          [3, -1, 'cesto-paes'], [-1, -1, 'barril'],
          [5, 3, 'mesa-familia'], [5, 2, 'banco'], [5, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e4e0d8' }),
        // 6: o lavatório (com a banheira de água fria, claro)
        comodo('lavatório', AQ.lavatorio, LADRILHO_AZUL, mv(AQ.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'espelho-bronze'], [3, 0, 'tanque-lavar'], [-2, 0, 'ganchos-toalha'], [-1, 0, 'pilha-toalhas'],
          [0, 2, 'banco-banho', 'leste'], [0, -1, 'sabao-cinza'],
          [-1, -1, 'balde-agua'], [4, -1, 'cesto-roupa'], [8, -1, 'jarros-perfume'],
          [5, 2, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 7: o escritório do fiscal: as queixas, as contas, a escrivaninha
        comodo('escritório do fiscal', AQ.escritorio, TABUA_CINZA, mv(AQ.escritorio,
          [0, 0, 'estante'], [2, 0, 'estante-contas'], [7, 0, 'mapa-canos'], [8, 0, 'arquivo-processos'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'arquivo-gaveteiro', 'oeste'], [-1, 7, 'pilha-rolos'], [-1, -1, 'vaso-papiro'],
          [0, 2, 'lamparina-pendurada', 'leste'], [0, -2, 'cesto-esquecidos'], [0, -1, 'caixote-livros'],
          [2, -1, 'mesa-calculos', 'norte'], [2, -2, 'cadeira'], [8, -1, 'relogio-agua'],
          [4, 4, 'escrivaninha'], [4, 3, 'cadeira'], [7, 8, 'mesa-registro'], [7, 9, 'banco', 'norte'],
          [3, 3, 'tapete-grande'],
        ), { paredeEstilo: 'afresco', parede: '#e0dcd0' }),
        // 8: o arquivo: cada queixa de cano tem um rolo
        comodo('arquivo', AQ.arquivo, TABUA_CINZA, mv(AQ.arquivo,
          [0, 0, 'arquivo-processos'], [2, 0, 'arquivo-processos'], [4, 0, 'estante-contas'], [6, 0, 'estante-contas'], [8, 0, 'arquivo-gaveteiro'], [10, 0, 'pilha-rolos'], [11, 0, 'pilha-rolos'], [13, 0, 'lamparina-pendurada'], [-1, 0, 'caixote-livros'],
          [0, 2, 'estante', 'leste'], [0, -1, 'caixas-velhas'],
          [3, -1, 'caixas-velhas'], [4, -1, 'caixas-velhas'], [8, -1, 'arquivo-gaveteiro', 'norte'], [-1, -1, 'vaso-grande'],
          [6, 3, 'mesa-leitura'], [6, 4, 'banco', 'norte'], [11, 3, 'mesa'],
        )),
        // 9: o laboratório das amostras: os potinhos de água de cada fonte de Roma, a lupa de pé
        comodo('laboratório das amostras', AQ.lab, LADRILHO_VERDE, mv(AQ.lab,
          [0, 0, 'prateleira-vidrinhos'], [2, 0, 'jarras-amostra'], [3, 0, 'jarras-amostra'], [5, 0, 'lupa-pe'], [6, 0, 'lamparina-pendurada'], [-5, 0, 'alambique'], [-3, 0, 'prateleira-frascos'], [-1, 0, 'balde-agua'],
          [-1, 2, 'bacia-amostras'], [-1, -2, 'tanque-agua', 'oeste'],
          [0, -1, 'bacia-amostras'],
          [3, -1, 'mesa-oficina', 'norte'], [3, -2, 'banco'], [7, -1, 'relogio-agua'], [10, -1, 'frascos-remedio'],
          [5, 2, 'mesa-oficina'], [5, 3, 'banco', 'norte'],
        )),
      ],
      // o átrio não abre no arquivo nem no laboratório (é pela recepção); o quarto não abre na cozinha; o
      // lavatório não abre na cozinha nem no arquivo
      semPorta: [[1, 8], [1, 9], [3, 5], [5, 6], [6, 8]],
    },
    {
      // o PORÃO (pela escada da sala do mapa)
      nome: 'os canos secretos',
      nivel: -1,
      w: 30,
      h: 14,
      parede: '#6a7478',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        // a sala dos canos secretos: o mapa das galerias, as contas da água que some
        comodo('sala dos canos secretos', AQ.secretos, TABUA_ESCURA, mv(AQ.secretos,
          [0, 0, 'mapa-galerias'], [1, 0, 'mapa-galerias'], [3, 0, 'pilha-mapas'], [5, 0, 'estante'], [8, 0, 'lanterna-fossor'], [10, 0, 'canos-parede'],
          [0, 3, 'mapa-canos', 'leste'], [0, 6, 'arquivo-gaveteiro', 'leste'], [0, -1, 'cesto-esquecidos'],
          [-1, 3, 'jarras-amostra'], [-1, 9, 'caixas-velhas'], [-1, -1, 'caixas-velhas'],
          [3, -1, 'esbocos-chao'], [5, -1, 'banco-espera', 'norte'], [7, -1, 'pilha-rolos'], [9, -1, 'cano-chumbo'], [11, -1, 'barril'],
          [4, 4, 'mesa-calculos'], [4, 5, 'banco', 'norte'], [8, 7, 'mesa-calculos'], [8, 8, 'banco', 'norte'],
        )),
        // a cisterna: os tanques, a roda da comporta e os três registros (FONTES, TERMAS, CASAS)
        comodo('cisterna', AQ.cisterna, PEDRA_AZUL, mv(AQ.cisterna,
          [0, 0, 'roda-comporta'], [1, 0, 'nivel-agua'], [2, 0, 'medidor-agua'], [4, 0, 'canos-saida'], [5, 0, 'canos-saida'], [7, 0, 'cano-chumbo'], [9, 0, 'registros-agua'], [-1, 0, 'balde-agua'],
          [0, 3, 'lamparina-pendurada', 'leste'], [0, -1, 'barril'],
          [-1, 3, 'ferramentas-aguadeiro'], [-1, -1, 'balde-agua'],
          [4, -1, 'canos-saida'], [8, -1, 'jarras-amostra'],
          [4, 3, 'tanque-divisor'], [8, 3, 'tanque-divisor'], [6, 7, 'tanque-agua'],
        )),
      ],
    },
  ],
  camas: [em(0, AQ.quarto, 0, 1)],
  sentar: [{ andar: 0, x: 14, y: 16 }, em(0, AQ.estar, 6, 5)],
  mover: { 'dentro-casa-aquario': em(0, AQ.recepcao, 1, -3) },
  olhar: [
    { ...em(0, AQ.recepcao, 3, 2), texto: 'A recepção do fiscal da água. Quem tem queixa de cano senta e espera. O relógio de água pinga as horas. A fila é sempre comprida.' },
    { ...em(0, AQ.mapa, 5, 3), texto: 'A mesa do mapa, com pedrinhas coloridas marcando onde falta água. Quase todas as pedrinhas vermelhas estão na Baixada.' },
    { ...em(0, AQ.lab, -1, 2), texto: 'O laboratório das amostras. Potinhos de água de cada fonte de Roma, com etiqueta. A da fonte do leão sem nariz tem um girino dentro. Está vivo.' },
    { ...em(0, AQ.arquivo, 0, 0), texto: 'O arquivo do fiscal. Cada queixa de cano tem um rolo. O rolo da Ínsula Rachada é o mais grosso.' },
    { ...em(0, AQ.quarto, 1, 0), texto: 'O quarto do Caio. A cama tem um canozinho do lado, com uma torneira, para ele beber água de noite sem levantar.' },
    { ...em(1, AQ.secretos, 0, 0), texto: 'O mapa das galerias embaixo de Roma, copiado com muito cuidado. Os canos da cidade passam por cima. Por baixo dos canos, tem outros caminhos.' },
    { ...em(0, AQ.estar, 6, 4), texto: 'Na mesa da sala, uma xícara de água e uma carta pela metade para o Senado: OS CANOS DAS CASAS ESTÃO SECANDO. ALGUÉM VIROU A PLACA. O resto está em branco.' },
    { ...em(1, AQ.secretos, 8, 0), texto: 'Embaixo da lanterna, uma tabuinha com uma conta: QUANTA ÁGUA ENTRA NO CASTELO. QUANTA SAI. A diferença está circulada três vezes.', escondida: true },
    {
      ...em(0, AQ.mapa, 6, 0), texto: '',
      abrir: { titulo: 'O arquivo do fiscal', tipo: 'gaveteiro', cor: '#7a8a8a', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Queixas', icone: 'pagina', texto: 'Queixas de cano: NÃO CHEGA ÁGUA. CHEGA ÁGUA DEMAIS. CHEGA ÁGUA COM PEIXE.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Chave do castelo', icone: 'chave', texto: 'Uma cópia da chave do Castelo da Água. O Caio deveria ter devolvido. Não devolveu.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Ordem da Lei', icone: 'aviso', texto: 'Uma ordem da Lei: MENOS ÁGUA PARA AS CASAS, MAIS PARA AS TERMAS DO PALÁCIO. O Caio escreveu atrás: NÃO.' }] },
      ] },
    },
    {
      ...em(0, AQ.quarto, 8, 0), texto: '',
      abrir: { titulo: 'A cômoda do Caio', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lupa', icone: 'lupa', texto: 'Uma lente de vidro para olhar a água bem de perto. O Caio diz que a água conta tudo, para quem olha direito.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Desenho do castelo', icone: 'mapa', texto: 'Um desenho do Castelo da Água por dentro, com uma seta numa parede e a palavra: OCO?' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, AQ.atrio, 7, 5), texto: 'O tanque de pedra do átrio, cheio da água do aqueduto. O Caio mede todo dia com uma varinha marcada. Quando baixa, ele sabe que alguém mexeu nos canos.' },
    { ...em(1, AQ.cisterna, 9, 0), texto: 'Três registros de bronze, com plaquinhas: FONTES, TERMAS, CASAS. O das casas está quase fechado. Alguém marcou a giz um risquinho a mais por dia, abrindo devagar.' },
    { ...em(0, AQ.escritorio, 2, -1), texto: 'A mesa das contas do fiscal. Uma coluna de números para a água que entra e outra para a que sai. Embaixo, sublinhado: NÃO FECHA.' },
  ],
};

// ================================================================================================
// O MOINHO DA CERES (o moinho é o lugar de trabalho; a Ceres mora nos fundos). Na frente, a entrada da
// balança, a sala dos sacos e a oficina das engrenagens; no meio, a sala das mós (a mó grande e as duas de
// pedra, com a escada para o alto), o depósito do trigo e a sala das peneiras; nos fundos, a casa da Ceres: a
// cozinha do forno de pão, o quarto, o lavatório e a sala das contas. No alto, o funil do trigo e a janela da
// roda.
// ================================================================================================
const MO = {
  entrada: [17, 24, 28, 30] as Ret,
  mos: [11, 8, 34, 22] as Ret,
  cozinha: [1, 1, 14, 6] as Ret,
  quarto: [16, 1, 27, 6] as Ret,
  lavatorio: [29, 1, 35, 6] as Ret,
  contas: [37, 1, 44, 6] as Ret,
  deposito: [1, 8, 9, 22] as Ret,
  peneiras: [36, 8, 44, 22] as Ret,
  sacos: [1, 24, 15, 30] as Ret,
  oficina: [30, 24, 44, 30] as Ret,
  // o alto
  funil: [1, 1, 28, 12] as Ret,
  janela: [30, 1, 44, 12] as Ret,
};

const MOINHO: Planta = {
  porta: 23,
  parede: '#e8dcc0',
  paredeEstilo: 'tijolo',
  // a escada de madeira, no canto da sala das mós, sobe para a janela da roda
  escadas: [{ x: 34, y: 8, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o moinho',
      w: 46,
      h: 32,
      parede: '#c8b484',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada da balança: cada saco que chega é pesado, e cada um que sai também
        comodo('entrada da balança', MO.entrada, PALHA, mv(MO.entrada,
          [0, 0, 'sacos-moinho'], [1, 0, 'cesto-trigo'], [2, 0, 'estante'], [7, 0, 'lamparina-pendurada'], [8, 0, 'modius'], [-2, 0, 'sacos-farinha'], [-1, 0, 'sacos-moinho'],
          [0, -1, 'carrinho-terra'], [-1, -2, 'saco-milho'], [-1, -1, 'sacos-grao'],
          [2, -1, 'banco-espera', 'norte'],
          [3, 3, 'balanca-sacos'],
        )),
        // 1: a sala das mós: a mó grande no meio, as duas de pedra dos lados, as engrenagens na parede e a escada
        comodo('sala das mós', MO.mos, PEDRA, mv(MO.mos,
          [4, 0, 'engrenagens-parede'], [5, 0, 'engrenagens-parede'], [7, 0, 'sacos-farinha'], [8, 0, 'sacos-moinho'], [9, 0, 'sacos-moinho'], [11, 0, 'peneira-grande'],
          [13, 0, 'pedra-afiar-mo'], [15, 0, 'ferramentas-parede'], [16, 0, 'estante'], [19, 0, 'barril'], [21, 0, 'lamparina-pendurada'],
          [0, 3, 'sacos-farinha'], [0, 4, 'sacos-grao'],
          [0, 9, 'sacos-moinho'], [0, 10, 'sacos-moinho'], [0, 11, 'sacos-moinho'], [0, 12, 'sacos-moinho'], [0, 13, 'sacos-moinho'],
          [-1, 3, 'anforas-trigo'], [-1, 9, 'sacos-farinha'], [-1, 10, 'sacos-farinha'], [-1, 11, 'sacos-farinha'], [-1, -2, 'barril'],
          [5, -1, 'banco-espera', 'norte'], [14, -1, 'tabuas-empilhadas', 'norte'], [17, -1, 'caixa-parafusos'],
          [10, 5, 'mo-grande'], [9, 6, 'cesto-trigo'], [13, 6, 'sacos-moinho'],
          [5, 5, 'mo-pedra'], [5, 7, 'sacos-moinho'], [16, 5, 'mo-pedra'], [16, 7, 'sacos-moinho'],
          [14, 10, 'mesa-oficina'], [14, 11, 'banco', 'norte'],
        )),
        // 2: a cozinha da Ceres (o forno do pão da primeira farinha do dia)
        comodo('cozinha da Ceres', MO.cozinha, LADRILHO_PAO, mv(MO.cozinha,
          [0, 0, 'despensa'], [3, 0, 'fogao'], [5, 0, 'forno-pao'], [8, 0, 'tanque-agua'], [10, 0, 'panelas-penduradas'], [11, 0, 'pilha-lenha'], [-1, 0, 'cesto-paes'],
          [0, 3, 'prateleira-vasos', 'leste'], [0, -1, 'sacos-farinha'],
          [3, -1, 'tabuleiro-paes'], [6, -1, 'cesto-legumes'], [-1, -1, 'barril'],
          [8, 3, 'mesa-massa'], [8, 4, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#ece4d0' }),
        // 3: o quarto da Ceres
        comodo('quarto da Ceres', MO.quarto, TABUA_RUIVA, mv(MO.quarto,
          [0, 0, 'comoda'], [2, 0, 'espelho-bronze'], [6, 0, 'castical'], [7, 0, 'cama'], [8, 0, 'castical'], [8, 1, 'bau-remendado'], [-1, 0, 'cesto-roupa'],
          [0, -1, 'vaso-grande'], [2, -1, 'estante', 'norte'], [-1, -1, 'pilha-almofadas'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
          [2, 2, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#ecdcc0' }),
        // 4: o lavatório
        comodo('lavatório', MO.lavatorio, LADRILHO_AZUL, mv(MO.lavatorio,
          [0, 0, 'latrina'], [2, 0, 'tanque-lavar'], [-1, 0, 'pilha-toalhas'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, -1, 'balde-agua'],
          [0, -1, 'sabao-cinza'], [3, -1, 'cesto-roupa'],
          [2, 3, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 5: a sala das contas (as tabuinhas bem arrumadas, o livro do moinho do pai)
        comodo('sala das contas', MO.contas, TABUA_CLARA, mv(MO.contas,
          [0, 0, 'estante-contas'], [2, 0, 'lamparina-pendurada'], [3, 0, 'estante'], [-2, 0, 'cofrinho'], [-1, 0, 'vaso-grande'],
          [0, 3, 'arquivo-gaveteiro', 'leste'],
          [-1, 3, 'pilha-rolos'], [-1, -1, 'cesto-trigo'],
          [2, 3, 'escrivaninha'], [2, 2, 'banco'],
        )),
        // 6: o depósito do trigo
        comodo('depósito do trigo', MO.deposito, TERRA, mv(MO.deposito,
          [0, 0, 'anforas-trigo'], [1, 0, 'anforas-trigo'], [3, 0, 'sacos-grao'], [4, 0, 'sacos-grao'], [5, 0, 'balde-agua'], [6, 0, 'saco-milho'], [-1, 0, 'cesto-trigo'],
          [0, 2, 'feno', 'leste'], [0, 5, 'sacos-moinho'], [0, 6, 'sacos-moinho'], [0, 7, 'sacos-moinho'], [0, 10, 'anforas-pontudas'], [0, 11, 'anforas-pontudas'], [0, -1, 'saco-milho'],
          [-1, 2, 'carrinho-terra'], [-1, -2, 'barril'], [-1, -1, 'cesto-trigo'],
          [3, -1, 'caixas-velhas'], [4, -1, 'caixas-velhas'],
          [4, 5, 'modius'], [4, 9, 'peneira-grande'],
        )),
        // 7: a sala das peneiras: a farinha passa três vezes, da grossa até a fininha do padeiro
        comodo('sala das peneiras', MO.peneiras, TABUA, mv(MO.peneiras,
          [0, 0, 'peneira-grande'], [1, 0, 'peneira-grande'], [2, 0, 'sacos-farinha'], [-2, 0, 'cesto-trigo'], [-1, 0, 'balde-agua'],
          [-1, 2, 'sacos-farinha'], [-1, 3, 'sacos-farinha'], [-1, 5, 'sacos-moinho'], [-1, 6, 'sacos-moinho'], [-1, 9, 'modius'], [-1, 11, 'saco-milho'], [-1, -1, 'barril'],
          [0, 3, 'ferramentas-parede', 'leste'], [0, 10, 'carrinho-terra'], [0, -1, 'cesto-trigo'],
          [3, -1, 'mesa-massa', 'norte'], [3, -2, 'banco'],
          [3, 4, 'mesa-oficina'], [3, 5, 'banco', 'norte'], [3, 9, 'sacos-grao'],
        )),
        // 8: a sala dos sacos: os sacos de farinha em fileira, a mesa de costurar saco e a segunda balança
        comodo('sala dos sacos', MO.sacos, TABUA_VELHA, mv(MO.sacos,
          [0, 0, 'sacos-farinha'], [1, 0, 'sacos-farinha'], [2, 0, 'sacos-farinha'], [3, 0, 'sacos-farinha'], [4, 0, 'sacos-farinha'], [6, 0, 'rolos-corda'], [8, 0, 'lamparina-pendurada'], [-1, 0, 'barril'],
          [0, 2, 'sacos-moinho'], [0, 3, 'sacos-moinho'], [0, 4, 'sacos-moinho'], [0, -1, 'carrinho-terra'],
          [2, -1, 'sacos-moinho'], [3, -1, 'sacos-moinho'], [4, -1, 'sacos-moinho'], [5, -1, 'sacos-moinho'], [6, -1, 'sacos-moinho'], [10, -1, 'peneira-grande'], [-1, -1, 'saco-milho'],
          [5, 3, 'mesa-oficina'], [5, 2, 'banco'], [9, 3, 'balanca-sacos'],
        )),
        // 9: a oficina das engrenagens: onde a Ceres conserta os dentes de madeira da roda
        comodo('oficina das engrenagens', MO.oficina, TABUA_ESCURA, mv(MO.oficina,
          [4, 0, 'engrenagens-parede'], [5, 0, 'ferramentas-parede'], [6, 0, 'tabuas-empilhadas'], [9, 0, 'caixa-parafusos'], [11, 0, 'roda-comporta'], [-1, 0, 'barril'],
          [-1, 2, 'tabuas-curvas'], [-1, 4, 'rodas-empilhadas'], [-1, -1, 'pilha-lenha'],
          [0, -1, 'balde-agua'], [3, -1, 'bancada-serra', 'norte'], [7, -1, 'torno-pe'], [10, -1, 'caixa-parafusos'],
          [6, 3, 'mesa-oficina'], [6, 2, 'banco'], [10, 3, 'pedra-afiar-mo'],
        )),
      ],
      // a sala das mós não abre no quarto nem no lavatório; o lavatório não abre na sala das contas; o depósito
      // não abre na sala dos sacos nem na cozinha; as peneiras não abrem na oficina
      semPorta: [[1, 3], [1, 4], [4, 5], [6, 8], [7, 9], [2, 6]],
    },
    {
      // o ALTO DO MOINHO (pela escada da sala das mós)
      nome: 'o alto do moinho',
      nivel: 1,
      w: 46,
      h: 14,
      parede: '#b8a888',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        // o funil do trigo: os dois funis em cima das mós, a roldana que sobe os sacos, os sacos em fileira
        comodo('funil do trigo', MO.funil, TABUA_ESCURA, mv(MO.funil,
          [0, 0, 'sacos-grao'], [1, 0, 'sacos-grao'], [3, 0, 'cesto-trigo'], [4, 0, 'cesto-trigo'], [6, 0, 'roldana-farol'], [8, 0, 'rolos-corda'], [10, 0, 'engrenagens-parede'], [11, 0, 'engrenagens-parede'],
          [13, 0, 'ferramentas-parede'], [15, 0, 'tabuas-empilhadas'], [19, 0, 'janela-arco'], [21, 0, 'balde-agua'], [24, 0, 'sacos-farinha'], [25, 0, 'sacos-farinha'], [-1, 0, 'barril'],
          [0, 3, 'sacos-moinho'], [0, 4, 'sacos-moinho'], [0, 5, 'sacos-moinho'], [0, 7, 'sacos-moinho'], [0, 9, 'barril'], [0, -1, 'caixas-velhas'],
          [-1, 3, 'sacos-moinho'], [-1, 9, 'sacos-moinho'], [-1, -1, 'caixa-parafusos'],
          [3, -1, 'sacos-farinha'], [4, -1, 'sacos-farinha'], [8, -1, 'mesa-oficina', 'norte'], [8, -2, 'banco'], [14, -1, 'tabuas-curvas'], [17, -1, 'roda-comporta'],
          [20, -1, 'sacos-moinho'], [21, -1, 'sacos-moinho'], [22, -1, 'sacos-moinho'], [23, -1, 'sacos-moinho'],
          [7, 4, 'funil-trigo'], [15, 4, 'funil-trigo'], [20, 4, 'anforas-trigo'], [21, 4, 'anforas-trigo'], [11, 8, 'modius'], [4, 7, 'peneira-grande'],
          [17, 8, 'balde-agua'], [23, 8, 'rolos-corda'], [24, 8, 'carrinho-terra'], [0, 10, 'sacos-moinho'],
        )),
        // a janela da roda: daqui se vê a roda d'água girando; o ninho da pomba, a mesa da Ceres
        comodo('janela da roda', MO.janela, PEDRA, mv(MO.janela,
          [0, 0, 'ferramentas-parede'], [1, 0, 'rolos-corda'], [3, 0, 'janela-arco'], [4, 0, 'janela-arco'], [5, 0, 'ninho-palha'], [7, 0, 'engrenagens-parede'], [8, 0, 'estante'], [11, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [-1, 3, 'roda-comporta'], [-1, 6, 'pilha-lenha'], [-1, 9, 'cesto-trigo'], [-1, -1, 'balde-agua'],
          [0, 3, 'caixa-parafusos'], [0, -1, 'sacos-grao'],
          [3, -1, 'mesa-oficina', 'norte'], [3, -2, 'banco'], [6, -1, 'pilha-lenha'], [10, -1, 'tabuas-curvas'], [12, -1, 'rodas-empilhadas'],
          [8, 4, 'mesa-oficina'], [8, 5, 'banco', 'norte'], [9, 5, 'banco', 'norte'],
        )),
      ],
    },
  ],
  camas: [em(0, MO.quarto, 7, 1)],
  sentar: [em(1, MO.janela, 8, 5), em(0, MO.mos, 14, 11)],
  mover: { 'dentro-moinho': em(0, MO.entrada, 7, -2) },
  olhar: [
    { ...em(0, MO.mos, 10, 5), texto: 'As duas mós de pedra, girando uma em cima da outra. O chão inteiro treme devagar. Quem fica muito tempo aqui sai andando no ritmo delas.' },
    { ...em(0, MO.mos, 4, 0), texto: 'As engrenagens de madeira que vêm da roda d’água lá de fora. Cada dente foi trocado muitas vezes. A Ceres sabe o barulho de cada um.' },
    { ...em(0, MO.entrada, 3, 3), texto: 'A balança grande da entrada. Cada saco de trigo que chega é pesado, e cada saco de farinha que sai também. O que falta no meio, diz a Ceres, é o que os ratos comem.' },
    { ...em(0, MO.contas, 2, 3), texto: 'A sala da Ceres. As contas do moinho em tabuinhas, bem arrumadas. Do lado, um bilhete: FARINHA DE GRAÇA PARA A ÍNSULA DOS POMBOS. DE NOVO.' },
    { ...em(1, MO.funil, 6, 0), texto: 'A roldana que sobe os sacos do térreo até aqui. Quando a corda range, os meninos da rua gritam lá de baixo: SOBE!' },
    { ...em(0, MO.cozinha, 5, 1), texto: 'A cozinha da Ceres. Ela assa o próprio pão no forninho, com a primeira farinha do dia. Diz que é para provar. Come o pão inteiro.' },
    { ...em(1, MO.funil, 7, 4), texto: 'O funil por onde o trigo cai até as mós. Do alto do moinho, dá para ouvir a água do aqueduto correndo bem perto, por cima dos arcos.' },
    { ...em(1, MO.janela, 3, 0), texto: 'Pela janela se vê a roda d’água girando, toda molhada e verde de musgo. As gotas que voam dela fazem um arco-íris de manhã.' },
    { ...em(1, MO.janela, 5, 0), texto: 'No ninho de palha, perto da janela, uma pomba dorme em cima de um bilhete enrolado. O bilhete diz: A ÁGUA DAS CASAS ESTÁ SENDO DESVIADA. AVISA O FISCAL.', escondida: true },
    {
      ...em(0, MO.contas, 0, 0), texto: '',
      abrir: { titulo: 'A estante das contas', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Livro do moinho', icone: 'livro', texto: 'O livro do moinho, com o peso de cada saco desde que a Ceres era menina. As primeiras páginas são da letra do pai dela.' }] },
        { nome: 'no meio', itens: [{ nome: 'Espiga de ouro', icone: 'folha', texto: 'Uma espiga de trigo seca, pintada de dourado. É para a deusa da colheita, que tem o mesmo nome da Ceres.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Saquinho de farinha', icone: 'saco', texto: 'Um saquinho de farinha bem fina, com a etiqueta: PARA O PADEIRO DO FORNO VELHO. A DE SEMPRE.' }] },
      ] },
    },
    {
      ...em(0, MO.quarto, 0, 0), texto: '',
      abrir: { titulo: 'A cômoda da Ceres', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lenço de cabeça', icone: 'capa', texto: 'Lenços para segurar o cabelo e não encher de farinha. Não funciona. A Ceres vive branca.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Dente de engrenagem', icone: 'engrenagem', texto: 'Um dente de madeira da engrenagem, o primeiro que quebrou. Ela guardou como lembrança do dia em que aprendeu a consertar.' }] },
      ] },
    },
    {
      ...em(0, MO.cozinha, 0, 0), texto: '',
      abrir: { titulo: 'A despensa do moinho', tipo: 'despensa', partes: [
        { nome: 'prateleira de cima', itens: [{ nome: 'Pão da manhã', icone: 'saco', texto: 'Metade do pão que a Ceres assou hoje. A outra metade já foi.' }] },
        { nome: 'prateleira de baixo', itens: [{ nome: 'Ovos', icone: 'gota', texto: 'Ovos das galinhas do estábulo, trocados por farinha.' }, { nome: 'Queijo', icone: 'gota', texto: 'Um queijinho fresco embrulhado em folha.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, MO.oficina, 6, 3), texto: 'Na mesa da oficina, um dente de engrenagem novo, ainda cheirando a madeira. Do lado, o velho, todo gasto. A Ceres diz que o velho trabalhou mais que ela.' },
    { ...em(0, MO.peneiras, 3, 4), texto: 'A mesa das peneiras. A farinha passa três vezes: a grossa fica para o pão da Baixada, a fininha vai para o padeiro. A Ceres diz que as duas matam a mesma fome.' },
    { ...em(0, MO.sacos, 0, 0), texto: 'Os sacos de farinha em fileira, cada um com uma marca a carvão. Um deles tem só um desenho de pombo. Esse vai de graça.' },
  ],
};

// ================================================================================================
// O CASTELO DA ÁGUA: não é casa, é o lugar onde a água do aqueduto chega e se divide em três (fontes, termas e
// casas). Atrás do corredor, a sala do tanque (o tanque grande no meio, as três saídas na parede), a sala das
// comportas e a sala do registro (de onde sobe a escada do mirante); na frente, a entrada, a casa da guarda (o
// quarto, a cozinha e o lavatório do guarda que dorme mais do que vigia), o depósito das ferramentas, a sala
// das chaves e a oficina dos consertos. Embaixo do tanque, a galeria dos três canos; em cima, a sala do
// engenheiro, o quarto do guarda-água e o mirante de onde se vê o aqueduto.
// ================================================================================================
/** O canto da planta: com ele, mv e em contam do canto do andar (as coordenadas do castelo são todas do andar). */
const ANDAR: Ret = [0, 0, 0, 0];
const CT = {
  entrada: [19, 20, 28, 32] as Ret,
  tanque: [12, 1, 35, 14] as Ret,
  comportas: [1, 1, 10, 14] as Ret,
  registro: [37, 1, 46, 14] as Ret,
  corredor: [1, 16, 46, 18] as Ret,
  quarto: [1, 20, 10, 25] as Ret,
  cozinha: [1, 27, 10, 32] as Ret,
  deposito: [12, 20, 17, 25] as Ret,
  lavatorio: [12, 27, 17, 32] as Ret,
  chaves: [30, 20, 35, 32] as Ret,
  oficina: [37, 20, 46, 32] as Ret,
  // a galeria dos canos (embaixo do tanque)
  galeria: [1, 1, 38, 3] as Ret,
  fontes: [1, 5, 12, 17] as Ret,
  termas: [14, 5, 25, 17] as Ret,
  casas: [27, 5, 38, 17] as Ret,
  // o mirante (em cima)
  engenheiro: [1, 1, 16, 14] as Ret,
  guardaAgua: [18, 1, 28, 14] as Ret,
  mirante: [30, 1, 46, 14] as Ret,
};

const CASTELO_AGUA: Planta = {
  porta: 24,
  parede: '#e4ded0',
  paredeEstilo: 'pedra',
  escadas: [
    // a escada de pedra no canto da sala do tanque desce para a galeria dos canos
    { x: 13, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' },
    // a escada da sala do registro sobe direto para o mirante (pula a galeria, que fica na lista entre os dois)
    { x: 37, y: 1, de: 0, ate: 2, direta: true },
  ],
  andares: [
    {
      nome: 'o tanque',
      w: 48,
      h: 34,
      parede: '#d8d4c8',
      larguraDasPortas: 2,
      portasPrincipais: [0, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada: o banco de esperar, o relógio de água e a mesa onde se anota quem entra
        comodo('entrada', CT.entrada, PEDRA, mv(ANDAR,
          [19, 20, 'estante'], [21, 20, 'mapa-galerias'], [25, 20, 'relogio-agua'], [26, 20, 'banco-espera'], [28, 20, 'balde-agua-guarda'],
          [19, 23, 'mesa-registro', 'leste'], [20, 24, 'banco'], [19, 26, 'pilha-rolos'], [28, 22, 'vaso-grande'], [28, 24, 'escudo-guarda'], [19, 28, 'arquivo-gaveteiro', 'leste'], [19, 31, 'balde-agua'],
          [19, 32, 'vaso-grande'], [26, 32, 'banco-espera'], [28, 32, 'lampada-azul'], [28, 30, 'barril'],
          [23, 27, 'tapete-azul'],
        )),
        // 1: a sala do tanque: o tanque grande no meio, as duas pias que dividem a água, as três saídas na parede
        comodo('sala do tanque', CT.tanque, MOSAICO_FUNDO, mv(ANDAR,
          [12, 1, 'lamparina-pendurada'], [15, 1, 'canos-saida'], [16, 1, 'canos-saida'], [17, 1, 'canos-saida'], [19, 1, 'medidor-agua'],
          [21, 1, 'janela-arco'], [24, 1, 'registros-agua'], [28, 1, 'nivel-agua'], [30, 1, 'canos-saida'], [31, 1, 'canos-saida'], [32, 1, 'canos-saida'],
          [34, 1, 'ferramentas-aguadeiro'], [35, 1, 'balde-agua'],
          [12, 4, 'tabuas-empilhadas', 'leste'], [12, 11, 'caixa-parafusos'], [35, 3, 'estante', 'oeste'], [35, 11, 'cano-chumbo'],
          [12, 14, 'lanterna-fossor'], [13, 14, 'banco-espera'], [30, 14, 'barril'], [34, 14, 'balde-agua'], [35, 14, 'vaso-grande'],
          [21, 5, 'tanque-castelo'], [15, 5, 'tanque-divisor'], [30, 5, 'tanque-divisor'], [23, 9, 'roda-comporta'],
          [15, 10, 'mesa'], [15, 11, 'banco', 'norte'], [16, 11, 'banco', 'norte'], [29, 10, 'mesa-registro'], [29, 11, 'banco-desenhista', 'norte'],
        )),
        // 2: a sala das comportas: as rodas das comportas, os três canos que saem, o armário das chaves grandes
        comodo('sala das comportas', CT.comportas, PEDRA_AZUL, mv(ANDAR,
          [2, 1, 'roda-comporta'], [3, 1, 'mapa-canos'], [4, 1, 'roda-comporta'], [6, 1, 'arquivo-gaveteiro'], [9, 1, 'nivel-agua'], [10, 1, 'medidor-agua'],
          [1, 4, 'canos-saida'], [1, 5, 'canos-saida'], [1, 6, 'canos-saida'], [1, 9, 'registros-agua', 'leste'], [1, 14, 'balde-agua'],
          [10, 3, 'ferramentas-aguadeiro'], [10, 12, 'caixa-parafusos'], [8, 14, 'banco-espera'],
          [4, 4, 'tanque-divisor'], [5, 9, 'mesa-calculos'], [5, 10, 'banco', 'norte'], [6, 10, 'banco', 'norte'],
          [4, 9, 'tapete'],
        )),
        // 3: a sala do registro: onde se anota todo dia quanta água vai para cada lado (e a escada do mirante)
        comodo('sala do registro', CT.registro, TABUA_CINZA, mv(ANDAR,
          [39, 1, 'estante-contas'], [41, 1, 'mapa-canos'], [42, 1, 'relogio-agua'], [44, 1, 'arquivo-gaveteiro'], [46, 1, 'lamparina-pendurada'],
          [37, 4, 'registro-saidas'], [37, 11, 'pilha-mapas'], [37, 12, 'nivel-agua'],
          [46, 4, 'estante', 'oeste'], [46, 9, 'pilha-rolos'], [46, 11, 'estante', 'oeste'], [46, 14, 'vaso-grande'],
          [38, 14, 'banco-espera'], [44, 14, 'pilha-rolos'],
          [41, 6, 'mesa-registro'], [41, 7, 'banco-desenhista', 'norte'], [41, 10, 'mesa-calculos'], [41, 11, 'banco', 'norte'],
          [40, 5, 'tapete'],
        )),
        // 4: o corredor
        comodo('corredor', CT.corredor, PEDRA_ESCURA, mv(ANDAR,
          [1, 17, 'vaso-grande'], [46, 17, 'vaso-grande'], [10, 16, 'mapa-galerias'], [15, 16, 'lamparina-pendurada'], [30, 16, 'lamparina-pendurada'],
          [14, 17, 'passadeira'],
        )),
        // 5: o quarto da guarda: o catre, o escudo, as lanças (e o guarda dormindo)
        comodo('quarto da guarda', CT.quarto, PEDRA_ESCURA, mv(ANDAR,
          [1, 20, 'catre-guarda'], [2, 20, 'escudo-guarda'], [8, 20, 'lancas-posto'], [9, 20, 'comoda'],
          [1, 24, 'bau-viajante'], [1, 25, 'cesto-roupa'], [9, 25, 'balde-agua-guarda'], [10, 25, 'lampada-azul'], [10, 22, 'espelho-bronze'],
          [5, 22, 'mesa'], [5, 23, 'banco', 'norte'],
          [4, 22, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#d8cbb4' }),
        // 6: a cozinha da guarda
        comodo('cozinha da guarda', CT.cozinha, LADRILHO, mv(ANDAR,
          [1, 27, 'despensa'], [3, 27, 'fogao'], [7, 27, 'panelas-penduradas'], [8, 27, 'pilha-lenha'], [9, 27, 'tanque-agua'],
          [1, 32, 'barril'], [2, 32, 'cesto-legumes'], [9, 32, 'prateleira-vasos'],
          [5, 29, 'mesa'], [5, 30, 'banco', 'norte'], [6, 30, 'banco', 'norte'],
        ), { paredeEstilo: 'azulejo', parede: '#e4dcc8' }),
        // 7: o depósito das ferramentas
        comodo('depósito das ferramentas', CT.deposito, TERRA, mv(ANDAR,
          [12, 20, 'ferramentas-aguadeiro'], [16, 20, 'ferramentas-encanador'], [17, 20, 'balde-agua'],
          [12, 22, 'tabuas-empilhadas', 'leste'], [17, 22, 'cano-chumbo'], [17, 23, 'cano-chumbo'],
          [12, 25, 'caixa-parafusos'], [13, 25, 'rolos-corda'], [16, 25, 'bau-pecas'], [17, 25, 'barril'],
          [14, 23, 'mesa-oficina'],
        )),
        // 8: o lavatório da guarda
        comodo('lavatório', CT.lavatorio, LADRILHO_AZUL, mv(ANDAR,
          [12, 27, 'latrina'], [15, 27, 'tanque-lavar'], [17, 27, 'pilha-toalhas'], [17, 30, 'ganchos-toalha', 'oeste'],
          [12, 32, 'sabao-cinza'], [13, 32, 'cesto-roupa'], [17, 32, 'balde-agua'],
          [15, 30, 'tanque-agua'],
        ), { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a sala das chaves: o quadro das chaves das comportas, o cofre, a mesa de quem empresta
        comodo('sala das chaves', CT.chaves, TABUA_ESCURA, mv(ANDAR,
          [34, 20, 'arquivo-gaveteiro'], [30, 22, 'chaves-quartos'], [30, 29, 'pilha-rolos'],
          [35, 23, 'estante', 'oeste'], [35, 27, 'cofrinho'],
          [30, 32, 'banco-espera', 'norte'], [34, 32, 'vaso-grande'], [35, 32, 'lampada-azul'],
          [32, 29, 'mesa-registro'], [32, 30, 'banco-desenhista', 'norte'],
        )),
        // 10: a oficina dos consertos: os canos que racham, as rodas que emperram
        comodo('oficina dos consertos', CT.oficina, TABUA_VELHA, mv(ANDAR,
          [37, 20, 'canos-parede'], [38, 20, 'ferramentas-encanador'], [44, 20, 'tabuas-empilhadas'], [46, 20, 'barril'],
          [46, 23, 'cano-chumbo'], [46, 24, 'cano-chumbo'], [46, 27, 'caixa-parafusos'], [46, 30, 'balde-agua'],
          [37, 23, 'torno-pe'], [37, 26, 'bancada-canos', 'leste'], [37, 30, 'roda-comporta'],
          [37, 32, 'balde-rachada'], [40, 32, 'mesa-oficina'], [44, 32, 'rolos-corda'], [46, 32, 'bau-pecas'],
          [41, 25, 'mesa-oficina'], [41, 26, 'banco', 'norte'], [42, 26, 'banco', 'norte'], [43, 29, 'forja'],
        )),
      ],
      // a casa da guarda não abre no depósito; o depósito e o lavatório não abrem na entrada; as chaves não
      // abrem na oficina
      semPorta: [[5, 7], [7, 8], [0, 7], [0, 8], [9, 10]],
    },
    {
      // a GALERIA DOS CANOS (embaixo do tanque, pela escada de pedra)
      nome: 'a galeria dos canos',
      nivel: -1,
      w: 40,
      h: 20,
      parede: '#c8d8d8',
      paredeEstilo: 'azulejo',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        comodo('galeria', CT.galeria, LADRILHO_AZUL, mv(ANDAR,
          [1, 1, 'canos-parede'], [38, 1, 'canos-parede'], [25, 1, 'lamparina-pendurada'], [38, 3, 'balde-agua'],
          [24, 2, 'passadeira'],
        )),
        // o cano das fontes: a água corre forte
        comodo('cano das fontes', CT.fontes, MOSAICO_AGUA, mv(ANDAR,
          [1, 5, 'canos-saida'], [2, 5, 'medidor-agua'], [9, 5, 'ferramentas-encanador'], [11, 5, 'nivel-agua'], [12, 5, 'balde-agua'],
          [1, 8, 'canos-saida'], [1, 9, 'canos-saida'], [1, 13, 'tanque-agua', 'leste'],
          [12, 9, 'tabuas-empilhadas', 'oeste'], [12, 14, 'roda-comporta'],
          [1, 17, 'vaso-grande'], [5, 17, 'banco-espera'], [9, 17, 'caixa-parafusos'], [12, 17, 'balde-agua'],
          [5, 8, 'tanque-divisor'], [5, 11, 'registros-agua'], [8, 14, 'mesa'], [8, 15, 'banco', 'norte'],
        )),
        // o cano das termas: grosso e cheio
        comodo('cano das termas', CT.termas, MOSAICO_VERDE, mv(ANDAR,
          [14, 5, 'canos-saida'], [15, 5, 'canos-saida'], [16, 5, 'canos-saida'], [22, 5, 'medidor-agua'], [23, 5, 'nivel-agua'], [25, 5, 'roda-comporta'],
          [14, 8, 'tabuas-empilhadas', 'leste'], [14, 13, 'caixa-parafusos'],
          [25, 9, 'ferramentas-encanador'], [25, 12, 'cano-chumbo'], [25, 13, 'cano-chumbo'],
          [14, 17, 'balde-agua'], [15, 17, 'balde-agua'], [22, 17, 'barril'], [25, 17, 'lampada-azul'],
          [18, 9, 'tanque-divisor'], [21, 9, 'mesa-calculos'], [21, 10, 'banco', 'norte'], [18, 12, 'registros-agua'],
        )),
        // o cano das casas: quase seco
        comodo('cano das casas', CT.casas, PEDRA_RACHADA, mv(ANDAR,
          [27, 5, 'canos-saida'], [28, 5, 'medidor-agua'], [36, 5, 'balde-rachada'], [38, 5, 'roda-comporta'],
          [27, 8, 'bau-pecas'], [27, 12, 'tabuas-empilhadas', 'leste'],
          [38, 9, 'estante', 'oeste'], [38, 14, 'caixa-parafusos'],
          [27, 17, 'balde-agua'], [30, 17, 'pilha-rolos'], [37, 17, 'balde-rachada'], [38, 17, 'lanterna-fossor'],
          [34, 7, 'tanque-divisor'], [31, 10, 'registros-agua'], [31, 13, 'mesa-calculos'], [31, 14, 'banco', 'norte'], [32, 14, 'banco', 'norte'],
          [30, 13, 'esteira'],
        )),
      ],
      semPorta: [[1, 2], [2, 3]],
    },
    {
      // o MIRANTE (pela escada da sala do registro)
      nome: 'o mirante do aqueduto',
      nivel: 1,
      w: 48,
      h: 16,
      parede: '#ece4d4',
      paredeEstilo: 'marmore',
      larguraDasPortas: 2,
      comodos: [
        // a sala do engenheiro: as contas da água, os mapas dos canos, o globo, a estante do primeiro engenheiro
        comodo('sala do engenheiro', CT.engenheiro, MARMORE, mv(ANDAR,
          [1, 1, 'compassos'], [2, 1, 'pilha-mapas'], [4, 1, 'estante'], [7, 1, 'mapa-canos'], [8, 1, 'mapa-galerias'], [10, 1, 'estante-contas'], [14, 1, 'globo-celeste'], [16, 1, 'lamparina-pendurada'],
          [1, 4, 'arquivo-gaveteiro', 'leste'], [1, 9, 'pilha-rolos'], [1, 11, 'estante', 'leste'], [1, 14, 'vaso-grande'],
          [16, 3, 'telescopio-pequeno'], [16, 11, 'relogio-agua'], [16, 13, 'caixa-parafusos'],
          [3, 14, 'banco-espera'], [8, 14, 'pilha-mapas'], [12, 14, 'castical'],
          [7, 5, 'mesa-calculos'], [7, 6, 'banco-desenhista', 'norte'], [12, 5, 'mesa'], [12, 6, 'banco', 'norte'],
          [4, 9, 'bancada-canos'], [4, 10, 'banco', 'norte'], [11, 9, 'mesa-calculos'], [11, 10, 'banco', 'norte'],
          [6, 4, 'tapete'],
        )),
        // o quarto do guarda-água: a cama, a cômoda, o baú (e o que está embaixo dele)
        comodo('quarto do guarda-água', CT.guardaAgua, TABUA, mv(ANDAR,
          [18, 1, 'cama'], [19, 1, 'castical'], [21, 1, 'comoda'], [24, 1, 'espelho-bronze'], [25, 1, 'estante'], [28, 1, 'lamparina-pendurada'],
          [18, 4, 'bau-viajante'], [18, 10, 'arquivo-gaveteiro', 'leste'], [28, 4, 'cesto-roupa'], [28, 11, 'vaso-grande'],
          [22, 14, 'banco-espera'], [28, 14, 'lampada-azul'],
          [22, 6, 'mesa'], [22, 7, 'banco', 'norte'], [25, 9, 'cadeira-balanco'], [25, 12, 'escrivaninha'], [25, 13, 'banco'],
          [21, 5, 'tapete'],
        ), { paredeEstilo: 'reboco', parede: '#e8dcc4' }),
        // o mirante: as janelas em arco, de onde se vê o aqueduto chegando
        comodo('mirante do aqueduto', CT.mirante, PEDRA, mv(ANDAR,
          [30, 1, 'lampada-azul'], [31, 1, 'janela-arco'], [32, 1, 'janela-arco'], [33, 1, 'janela-arco'], [34, 1, 'luneta-mirante'],
          [40, 1, 'janela-arco'], [41, 1, 'janela-arco'], [42, 1, 'janela-arco'], [43, 1, 'janela-arco'], [44, 1, 'janela-arco'], [46, 1, 'vaso-grande'],
          [30, 5, 'mapa-galerias'], [30, 9, 'banco-espera', 'leste'], [46, 4, 'telescopio-pequeno'], [46, 8, 'banco-marmore', 'oeste'], [46, 11, 'relogio-agua'],
          [30, 14, 'vaso-grande'], [33, 14, 'banco-marmore'], [40, 14, 'banco-espera'], [46, 14, 'lanterna-fossor'],
          [36, 6, 'mesa'], [36, 7, 'banco', 'norte'], [37, 7, 'banco', 'norte'], [41, 6, 'mesa-calculos'], [41, 7, 'banco-desenhista', 'norte'],
          [40, 10, 'mesa'], [40, 11, 'banco', 'norte'], [41, 11, 'banco', 'norte'], [34, 10, 'telescopio-pequeno'],
          [35, 5, 'tapete'],
        )),
      ],
    },
  ],
  camas: [em(2, CT.guardaAgua, 0, 1), em(0, CT.quarto, 0, 1)],
  sentar: [em(2, CT.mirante, -1, 8), em(0, CT.entrada, 7, 0)],
  mover: { 'dentro-castelo-agua': em(0, CT.entrada, 5, -3) },
  olhar: [
    { ...em(0, CT.tanque, 7, 0), texto: 'O medidor da água: uma régua de bronze dentro do tanque. Tem três marcas: CHEIO, BOM e PERIGO. A água está entre o BOM e o PERIGO.' },
    { ...em(0, CT.comportas, 1, 0), texto: 'A roda da comporta das fontes. Girando para um lado, mais água para as fontes da cidade. Para o outro, menos. Ela está travada com uma corrente nova.' },
    { ...em(0, CT.comportas, 3, 0), texto: 'A roda da comporta das casas. Alguém amarrou nela um pano vermelho, como quem marca um lugar. A roda está quase toda fechada.' },
    { ...em(0, CT.registro, 0, 3), texto: 'O registro das saídas: quanta água vai para cada lado, anotada todo dia. Os números das casas diminuem, semana após semana.' },
    { ...em(0, CT.quarto, 1, 0), texto: 'A casa da guarda. Um catre, um escudo e um guarda que dorme mais do que vigia. Ele diz que a água não foge. Mas alguém mexe nela.' },
    { ...em(1, CT.fontes, 4, 6), texto: 'O cano das fontes. A água corre forte, fazendo barulho de riacho. É a água que enche a boca do leão sem nariz, lá na Baixada.' },
    { ...em(1, CT.termas, 4, 7), texto: 'O cano das termas. Grosso e cheio, quase transbordando. Uma placa nova diz: TERMAS DO PALÁCIO. PRIORIDADE.' },
    { ...em(1, CT.casas, 4, 5), texto: 'O cano das casas. Quase seco. Encostando o ouvido dá para ouvir só um fiozinho de água, lá no fundo, como alguém sussurrando.' },
    { ...em(2, CT.engenheiro, 6, 4), texto: 'A mesa de cálculos do engenheiro, cheia de contas e desenhos de canos. Num canto, uma esfera desenhada com canos saindo para todos os lados.' },
    { ...em(2, CT.mirante, 4, 0), mirante: 'aqueduto', texto: 'Do terraço do Castelo se vê o aqueduto chegando dos montes, arco depois de arco, trazendo a água de longe. Lá embaixo, a Baixada inteira espera por ela.' },
    { ...em(2, CT.guardaAgua, 0, 3), texto: 'Embaixo do baú do guarda-água, uma placa de pedra arrancada da parede. Está escrito: CASAS. É a placa que alguém virou lá embaixo. A de lá é falsa.', escondida: true },
    {
      ...em(0, CT.comportas, 5, 0), texto: '',
      abrir: { titulo: 'O armário das comportas', tipo: 'gaveteiro', cor: '#6a7a80', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Chave da comporta', icone: 'chave', texto: 'A chave grande das comportas. Está com um barbante novo e uma etiqueta: SÓ COM ORDEM DO PALÁCIO.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Ordem', icone: 'aviso', texto: 'Uma ordem para fechar mais um pouco o cano das casas. Sem assinatura. Só um selo com um olho.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Corrente', icone: 'corrente', texto: 'Um pedaço de corrente e um cadeado. O cadeado está aberto.' }] },
      ] },
    },
    {
      ...em(2, CT.engenheiro, 3, 0), texto: '',
      abrir: { titulo: 'A estante do engenheiro', tipo: 'estante', partes: [
        { nome: 'em cima', itens: [{ nome: 'Planta do castelo', icone: 'mapa', texto: 'A planta do Castelo da Água. Tem um cômodo desenhado embaixo do tanque que não tem porta em lugar nenhum.' }] },
        { nome: 'no meio', itens: [{ nome: 'Compasso', icone: 'engrenagem', texto: 'Um compasso de bronze, enorme. Dá para desenhar um círculo do tamanho de uma roda.' }, { nome: 'Cálculos da água', icone: 'pagina', texto: 'Rolos e rolos de contas: quanta água vai para as fontes, quanta para as termas, quanta para as casas. A conta das casas está sempre no fim.' }] },
        { nome: 'embaixo', itens: [{ nome: 'Diário do engenheiro', icone: 'livro', texto: 'O diário do primeiro engenheiro do aqueduto. A última página diz: A ÁGUA SABE O CAMINHO. NÃO DEIXEM MUDAR.' }] },
      ] },
    },
    {
      ...em(2, CT.guardaAgua, 3, 0), texto: '',
      abrir: { titulo: 'A cômoda do guarda-água', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Apito', icone: 'som', texto: 'Um apito de bronze para avisar quando a água sobe demais. Nunca foi usado.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Lanterna azul', icone: 'lanterna', texto: 'Uma lanterna de vidro azul, para ver a água de noite. A luz faz o tanque parecer o céu.' }] },
      ] },
    },
    // ---- as falas novas (RASCUNHO)
    { ...em(0, CT.tanque, 9, 4), texto: 'O tanque grande do Castelo. A água do aqueduto chega aqui e se divide em três: fontes, termas e casas. A parte das casas é a menor, e parece cada dia menor.' },
    { ...em(0, CT.chaves, 0, 2), texto: 'O quadro das chaves das comportas. Tem um gancho vazio, e o nome embaixo dele foi raspado.' },
    { ...em(0, CT.oficina, 4, 5), texto: 'A mesa dos consertos, cheia de pedaços de cano. Um deles tem uma etiqueta: CASAS. TROCAR. Ninguém trocou.' },
  ],
};

export const PLANTAS_GRANDES_BAIXADA_2: Record<string, Planta> = {
  pombal: POMBAL,
  termopolio: TERMOPOLIO,
  ervanaria: ERVANARIA,
  escola: ESCOLA,
  carpintaria: CARPINTARIA,
  estabulo: ESTABULO,
  'oficina-canos': OFICINA_CANOS,
  'casa-aquario': CASA_AQUARIO,
  moinho: MOINHO,
  'castelo-agua': CASTELO_AGUA,
};
