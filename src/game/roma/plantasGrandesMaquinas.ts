import type { Comodo, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';
import type { Livro, Pagina } from './livrosDaEstante';

/**
 * AS CASAS GRANDES DO BAIRRO DAS MÁQUINAS E DO CAMPO DE MARTE (10/12/2026, no jeito da casa da Lívia, que o
 * Lucas aprovou, e das casas grandes da Baixada: "cada casa diferente", "bem gigante e bem detalhada").
 *
 * Dezesseis prédios que ainda tinham o lado de dentro antigo, de um cômodo só, viram plantas de verdade:
 * - no Campo de Marte: a casa dos copistas e os pergaminhos do Átalo;
 * - no Campo de Marte do Norte: o Panteão (o templo redondo, com a zeladoria atrás), a escola de retórica
 *   fechada, a casa dos atores, as máscaras da Luperca, o encadernador Silvano, os livros salvos do fogo e a
 *   casa da bibliotecária;
 * - no Bairro das Máquinas: a casa do escrivão do Tabulário, a oficina das engrenagens da Dédala (a da
 *   engrenagem número 1, que falta), a fundição do Brontes, os relógios de água da Ctesíbia, os bonecos de
 *   corda do Herão, o ferro-velho do Ferrúcio e a oficina que a Lei lacrou.
 * As lojas e oficinas têm o ofício na frente (onde se entra da rua) e a casa do dono atrás ou em cima; os
 * prédios públicos (o Panteão e a escola) são grandes no que são, com os cômodos de quem cuida deles.
 *
 * As regras que o Lucas tirou testando a casa da Lívia valem em todas (tests/casasGrandesMaquinas.test.ts):
 * corredor com 3 de largura, portas de 2 (3 nas do salão da frente e do corredor), nenhum cômodo com menos de
 * 6 de chão de um lado ao outro, todo chão que parece de andar se anda e se alcança da porta da rua, nenhum
 * móvel encostado no outro só pela quina, o desenho do móvel do tamanho da pegada, um baú e um tapete só por
 * cômodo, nada de jardim dentro de casa, escada (não elevador), estante de livros só onde se lê (nada de livro
 * na oficina).
 *
 * O que já morava dentro do prédio (a fala antiga de cada um, a caixa de imagens do Herão) continua, no lugar
 * que faz sentido (`mover`). As falas novas são RASCUNHO para o Lucas reescrever.
 *
 * Os móveis são escritos contados do canto do cômodo: [dx, dy, tipo] ou [dx, dy, tipo, frente]. O dx negativo
 * conta da parede da direita (-1 é a última coluna) e o dy negativo da parede de baixo (-1 é a última linha).
 */

type R = [number, number, number, number];
type M = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
type Piso = Comodo['piso'];
type Abrir = NonNullable<NonNullable<Planta['olhar']>[number]['abrir']>;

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
const olhe = (andar: number, r: R, dx: number, dy: number, texto: string, mais: { escondida?: boolean; abrir?: Abrir } = {}) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, texto, ...mais };
};
const lugar = (andar: number, r: R, dx: number, dy: number) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y };
};
/** Uma estante escrita à mão (o canto de cima à esquerda dela), prateleira por prateleira. */
const estante = (andar: number, r: R, dx: number, dy: number, titulo: string, livros: Livro[][]) => ({ ...lugar(andar, r, dx, dy), titulo, livros });
/** Um livro escrito à mão. */
const livro = (id: string, titulo: string, cor: string, paginas: Pagina[], mais: Partial<Livro> = {}): Livro => ({ id, titulo, cor, paginas, ...mais });

// ---------------------------------------------------------------- os pisos
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#c09868', cor2: '#9a7448' };
const TABUA_VINHO = { tipo: 'tabuas' as const, cor: '#8a5a3a', cor2: '#6a3e26' };
const TABUA_CINZA = { tipo: 'tabuas' as const, cor: '#8a8070', cor2: '#5a5448' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_FUNDICAO = { tipo: 'terra' as const, cor: '#6a5444', cor2: '#4a3a2e' };
const TERRA_SUCATA = { tipo: 'terra' as const, cor: '#8a7a64', cor2: '#5a4e40' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_OFICINA = { tipo: 'pedra' as const, cor: '#8a8478', cor2: '#6a645a' };
const PEDRA_LACRADA = { tipo: 'pedra' as const, cor: '#7a7470', cor2: '#4e4a48' };
const PEDRA_CLARA = { tipo: 'pedra' as const, cor: '#c8b898', cor2: '#a89878' };
const PEDRA_SALVOS = { tipo: 'pedra' as const, cor: '#8a8070', cor2: '#5e564a' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#d8c8a0', cor2: '#3a5a4a' };
const LADRILHO_ROSA = { tipo: 'ladrilho' as const, cor: '#d8b888', cor2: '#8a4a5a' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MOSAICO_AGUA = { tipo: 'mosaico' as const, cor: '#d8e4e8', cor2: '#3a6a7a' };
const MOSAICO_ROXO = { tipo: 'mosaico' as const, cor: '#e0d8c8', cor2: '#6a5a7a' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#ece4d4', cor2: '#d8cfbc' };
const MARMORE_AZUL = { tipo: 'marmore' as const, cor: '#e8e4dc', cor2: '#4a6a8a' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#e6d6b8', cor2: '#5a3a2a' };
const XADREZ_PANTEAO = { tipo: 'xadrez' as const, cor: '#d8d0c0', cor2: '#8a5a4a' };
const XADREZ_CINZA = { tipo: 'xadrez' as const, cor: '#e8e4dc', cor2: '#5a5a64' };

// ================================================================ A OFICINA DAS ENGRENAGENS DA DÉDALA
// Na frente a oficina grande (os tornos, as bancadas e as paredes de engrenagens), com a sala dos números de
// um lado (o quadro de todas as engrenagens numeradas, com o gancho do 1 vazio) e o depósito das peças do
// outro. O corredor comprido atravessa a casa; atrás, a cozinha (com o lavatório), a sala de jantar, a sala e
// a sala de desenho; no fundo o quarto da Faísca (a aprendiz), o da Dédala e a sala do eixo, onde o eixo da
// roda do canal entra na casa e a escada desce para o porão das engrenagens grandes.
const DE = {
  oficina: [12, 21, 33, 30] as R,
  numeros: [1, 21, 10, 30] as R,
  deposito: [35, 21, 44, 30] as R,
  corredor: [1, 17, 44, 19] as R,
  cozinha: [1, 9, 10, 15] as R,
  jantar: [12, 9, 21, 15] as R,
  sala: [23, 9, 33, 15] as R,
  desenho: [35, 9, 44, 15] as R,
  lavatorio: [1, 1, 10, 7] as R,
  faisca: [12, 1, 21, 7] as R,
  quarto: [23, 1, 33, 7] as R,
  eixo: [35, 1, 44, 7] as R,
  caixas: [10, 1, 24, 8] as R,
  roda: [26, 1, 44, 8] as R,
};
const OFICINA_ENGRENAGENS: Planta = {
  porta: 22,
  parede: '#c89a6a',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 37, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a oficina',
      w: 46,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: a oficina: as paredes de engrenagens, os tornos de pé, as bancadas dos dois lados e o meio livre
        comodo('oficina', DE.oficina, PEDRA_OFICINA, [
          [0, 0, 'engrenagens-na-parede'], [1, 0, 'bigorna'], [3, 0, 'engrenagens-caixa'], [5, 0, 'torno-pe'], [7, 0, 'ferramentas-parede'], [13, 0, 'caixa-dentes'], [15, 0, 'engrenagens-na-parede'], [16, 0, 'amolador'], [18, 0, 'barras-bronze'], [19, 0, 'lingotes'], [-1, 0, 'balde-agua'],
          [0, 2, 'caixa-parafusos', 'leste'], [0, 7, 'bancada-canos', 'leste'], [-1, 1, 'barril', 'oeste'], [-1, 7, 'graxa-rodas', 'oeste'],
          [4, 3, 'bancada-engrenagens'], [4, 4, 'banco', 'norte'], [7, 3, 'torno-pe'], [4, 6, 'mesa-oficina'], [5, 7, 'banco', 'norte'],
          [14, 3, 'mesa-engrenagens'], [14, 4, 'banco', 'norte'], [17, 3, 'caixa-parafusos'], [14, 6, 'bancada-serra'], [18, 6, 'mesa-oficina'], [18, 7, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'banco-espera', 'norte'], [7, -1, 'placa-precos', 'norte'], [16, -1, 'engrenagens-caixa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'tijolo', parede: '#b8885a' }),
        // 1: a sala dos números: o quadro de todas as engrenagens numeradas, o arquivo e a mesa de conferir
        comodo('sala dos números', DE.numeros, TABUA_ESCURA, [
          [0, 0, 'arquivo-gaveteiro'], [3, 0, 'quadro-engrenagens'], [6, 0, 'quadro-engrenagens'], [-1, 0, 'lampada-bronze'],
          [0, 3, 'engrenagens-parede', 'leste'], [0, 5, 'prateleira-miniaturas', 'leste'],
          [3, 4, 'mesa-engrenagens'], [3, 5, 'banco', 'norte'], [6, 4, 'lupa-pe'],
          [-1, 7, 'compassos', 'oeste'],
          [0, -1, 'caixa-dentes', 'norte'], [2, -1, 'engrenagens-caixa', 'norte'], [5, -1, 'balanca-ouro', 'norte'], [-1, -1, 'cofrinho', 'norte'],
        ]),
        // 2: o depósito das peças: as caixas em fila, as rodas, os canos, o bronze e o baú das peças
        comodo('depósito das peças', DE.deposito, TERRA, [
          [0, 0, 'rodas-empilhadas'], [2, 0, 'tabuas-empilhadas'], [5, 0, 'caixas-velhas'], [6, 0, 'caixas-velhas'], [8, 0, 'barras-bronze'], [9, 0, 'lingotes'],
          [0, 1, 'caixa-parafusos', 'leste'], [0, 7, 'escada-pintor', 'leste'], [-1, 2, 'bau-pecas', 'oeste'], [-1, 5, 'engrenagens-caixa', 'oeste'],
          [3, 4, 'mesa-oficina'], [3, 5, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [4, -1, 'graxa-rodas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 3: o corredor comprido que atravessa a casa
        comodo('corredor', DE.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [10, 0, 'lamparina-pendurada'], [24, 0, 'lamparina-pendurada'], [32, 0, 'engrenagens-na-parede'], [-1, 0, 'vaso-grande'],
          [8, 2, 'banco-espera', 'norte'], [30, 2, 'banco-espera', 'norte'],
          [18, 1, 'passadeira'],
        ]),
        // 4: a cozinha
        comodo('cozinha', DE.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [6, 0, 'balcao-potes'], [9, 0, 'pilha-lenha'],
          [0, 2, 'tanque-agua', 'leste'], [0, 4, 'despensa', 'leste'], [-1, 1, 'potes-ervas', 'oeste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [2, -1, 'sacos-farinha', 'norte'], [7, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 5: a sala de jantar (a mesa de quatro: a Dédala, a Faísca e quem aparecer com uma peça para consertar)
        comodo('sala de jantar', DE.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [7, 0, 'comoda'],
          [3, 3, 'mesa-familia'], [3, 2, 'cadeira', 'sul'], [4, 2, 'cadeira', 'sul'], [3, 4, 'cadeira', 'norte'], [4, 4, 'cadeira', 'norte'],
          [0, -1, 'braseiro', 'norte'], [7, -1, 'vaso-grande', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d0a8' }),
        // 6: a sala (o altarzinho, a estante, o sofá e a caixa de música que o Herão deu)
        comodo('sala', DE.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [8, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'sofa', 'oeste'], [6, 3, 'mesa'], [5, 3, 'cadeira', 'leste'], [0, 5, 'cadeira-balanco', 'leste'],
          [0, -1, 'pilha-almofadas', 'norte'], [8, -1, 'caixa-musica', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [5, 2, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a0' }),
        // 7: a sala de desenho (onde cada engrenagem nasce no papel antes de nascer no bronze)
        comodo('sala de desenho', DE.desenho, TABUA_CLARA, [
          [0, 0, 'pilha-rolos'], [1, 0, 'compassos'], [2, 0, 'janela-arco'], [6, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 2, 'mesa-calculos', 'leste'], [1, 2, 'banco-desenhista', 'oeste'],
          [5, 2, 'mesa-mapa'], [5, 4, 'banco-desenhista', 'norte'],
          [-1, 3, 'pilha-mapas', 'oeste'],
          [0, -1, 'esbocos-chao', 'norte'], [7, -1, 'ampulheta-grande', 'norte'],
        ]),
        // 8: o lavatório (pela cozinha)
        comodo('lavatório', DE.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [4, 0, 'espelho-bronze'], [5, 0, 'bacia-barbeiro'], [7, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'],
          [4, 3, 'banco-banho'],
          [-1, 3, 'jarros-perfume', 'oeste'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: o quarto da Faísca, a aprendiz (a engrenagem que gira, mas não sozinha)
        comodo('quarto da Faísca', DE.faisca, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [5, 0, 'comoda'], [-1, 0, 'vaso-girassol'],
          [0, 4, 'bau-remendado', 'leste'], [-1, 3, 'prateleira-brinquedos', 'oeste'],
          [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
          [0, -1, 'cesto-brinquedos', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8d8c0' }),
        // 10: o quarto da Dédala
        comodo('quarto da Dédala', DE.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [9, 0, 'estante'],
          [0, 4, 'caixa-lembrancas', 'leste'], [-1, 3, 'engrenagens-parede', 'oeste'],
          [5, 3, 'mesa'], [5, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [4, 2, 'tapete-azul'],
        ], { paredeEstilo: 'reboco', parede: '#e8d0b0' }),
        // 11: a sala do eixo (o eixo da roda do canal entra pela parede; a escada desce para o porão)
        comodo('sala do eixo', DE.eixo, PEDRA, [
          [0, 0, 'balde-agua'], [4, 0, 'eixo-engrenagens'], [8, 0, 'rodas-empilhadas'], [-1, 0, 'graxa-rodas'],
          [0, 3, 'rolos-corda', 'leste'],
          [4, 4, 'bancada-engrenagens'],
          [-1, 3, 'canos-saida', 'oeste'],
          [0, -1, 'lanterna-fossor', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
      // o depósito e a sala dos números só pela oficina; a sala de desenho não abre na sala; os quartos do fundo
      // não abrem um no outro
      semPorta: [[1, 3], [2, 3], [6, 7], [8, 9], [9, 10], [10, 11]],
    },
    {
      // o PORÃO (pela escada da sala do eixo): as caixas velhas e a roda grande que move as oficinas
      nome: 'porão das engrenagens',
      nivel: -1,
      w: 46,
      h: 10,
      parede: '#7a6a58',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão das caixas', DE.caixas, TERRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [5, 0, 'bau-pecas'], [8, 0, 'rodas-empilhadas'], [11, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [0, 3, 'lingotes', 'leste'], [0, 5, 'barras-bronze', 'leste'], [-1, 2, 'pilha-sucata', 'oeste'],
          [5, 3, 'mesa'], [5, 4, 'banco', 'norte'],
          [0, -1, 'balde-goteira', 'norte'], [4, -1, 'caixas-velhas', 'norte'], [8, -1, 'engrenagens-caixa', 'norte'], [12, -1, 'escada-pintor', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('porão da roda grande', DE.roda, PEDRA_ESCURA, [
          [0, 0, 'lampada-bronze'], [2, 0, 'engrenagens-parede'], [5, 0, 'rolos-corda'], [8, 0, 'caixa-parafusos'], [13, 0, 'tabuas-empilhadas'], [16, 0, 'graxa-rodas'], [-1, 0, 'barril'],
          [7, 3, 'eixo-engrenagens'], [12, 4, 'bancada-engrenagens'], [12, 5, 'banco', 'norte'],
          [-1, 3, 'canos-saida', 'oeste'], [-1, 4, 'canos-saida', 'oeste'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [6, -1, 'balde-agua', 'norte'], [10, -1, 'engrenagens-caixa', 'norte'], [-1, -1, 'escada-pintor', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, DE.quarto, 0, 2), lugar(0, DE.faisca, 0, 2)],
  sentar: [{ andar: 0, x: 16, y: 25 }],
  mover: { 'dentro-oficina-engrenagens': lugar(0, DE.oficina, 4, 3) },
  olhar: [
    olhe(0, DE.numeros, 3, 0, 'O quadro dos números. Cada engrenagem no seu gancho, com a plaquinha embaixo: 2, 3, 4... até 300. O primeiro gancho está vazio. Na plaquinha dele, só um 1 e, embaixo, a letra da Dédala: VOLTA.'),
    olhe(0, DE.numeros, 0, 0, '', {
      abrir: { titulo: 'O arquivo dos números', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno das peças', icone: 'pagina', texto: 'Cada engrenagem com o número, o tamanho, os dentes e quem fez. Na primeira linha, o 1: QUEM FEZ? ONDE ESTÁ? Alguém riscou as perguntas. Alguém escreveu de novo por cima.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Desenho da número 1', icone: 'quadro', texto: 'Um desenho a carvão de uma engrenagem com um 1 gravado no meio, feito de memória. Os dentes estão contados três vezes.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Lista dos fregueses de antes', icone: 'pagina', texto: 'Os fregueses de antes da Lei. Um relojoeiro da Baixada aparece muitas vezes, sempre com a mesma anotação: VEIO SÓ OLHAR O QUADRO.' }] },
      ] },
    }),
    olhe(0, DE.desenho, 5, 2, 'A mesa de desenho. Cada engrenagem nasce aqui, no papel, antes de nascer no bronze. Em cima, o desenho de uma máquina tão grande que não coube na folha: continua em outra, e em outra, e em outra.'),
    olhe(0, DE.faisca, 4, 3, 'A mesa da Faísca. Uma engrenagem pequena, de latão, presa num prego. Gira quando se sopra. Do lado, um bilhete: AINDA NÃO SOZINHA.'),
    olhe(0, DE.eixo, 4, 1, 'O eixo da roda do Canal das Rodas entra pela parede e faz a oficina inteira girar. Encostando a mão, dá para sentir o rio.'),
    olhe(1, DE.roda, 7, 3, 'As engrenagens grandes do porão. O eixo desce pelo chão por um buraco onde não cabe ninguém. A Dédala diz que lá embaixo da cidade gira a maior de todas, e que todas as outras só giram por causa dela.'),
    olhe(0, DE.quarto, 5, 3, 'A mesa do quarto da Dédala. Uma lupa, um pano de polir e uma caixinha de veludo vazia, do tamanho exato de uma engrenagem pequena.'),
  ],
};

// ================================================================ A FUNDIÇÃO DO BRONTES
// Na frente o salão da fornalha, o maior de todos (o forno, a fornalha, os foles, os moldes no chão e as
// estátuas pela metade); atrás dele a sala dos moldes (com o molde que o Brontes quebrou) e a sala da têmpera.
// Pelo corredor do lado direito se chega à casa: a sala, a sala de jantar e a cozinha (com a escada da
// carvoaria) no fundo; a latrina, o quarto do Brontes, o quarto dos ajudantes e a sala da balança do outro lado.
const FU = {
  salao: [1, 21, 31, 32] as R,
  corredor: [33, 1, 35, 32] as R,
  moldes: [1, 12, 14, 19] as R,
  tempera: [16, 12, 31, 19] as R,
  cozinha: [1, 1, 9, 10] as R,
  jantar: [11, 1, 20, 10] as R,
  sala: [22, 1, 31, 10] as R,
  latrina: [37, 1, 42, 6] as R,
  quarto: [37, 8, 42, 16] as R,
  ajudantes: [37, 18, 42, 24] as R,
  balanca: [37, 26, 42, 32] as R,
  carvoaria: [1, 1, 14, 8] as R,
  metal: [16, 1, 31, 8] as R,
};
const FUNDICAO: Planta = {
  porta: 16,
  parede: '#a86a4a',
  paredeEstilo: 'tijolo',
  escadas: [{ x: 2, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a fundição',
      w: 44,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o salão da fornalha: o forno e a fornalha com os foles, os moldes de areia no chão, os cadinhos, as
        // bigornas e as estátuas de bronze esperando acabamento
        comodo('salão da fornalha', FU.salao, TERRA_FUNDICAO, [
          [0, 0, 'carvao-bronze'], [1, 0, 'carvao-bronze'], [3, 0, 'pilha-lenha'], [9, 0, 'forno-fundicao'], [11, 0, 'fole-grande'], [14, 0, 'fornalha-bronze'], [16, 0, 'fole-grande'], [19, 0, 'pa-forno'], [27, 0, 'barras-bronze'], [28, 0, 'lingotes'], [-1, 0, 'balde-agua'],
          [0, 3, 'barras-bronze', 'leste'], [0, 5, 'ferramentas-parede', 'leste'], [0, 7, 'pilha-sucata', 'leste'], [-1, 2, 'graxa-rodas', 'oeste'], [-1, 8, 'barril', 'oeste'],
          [3, 4, 'moldes-areia'], [4, 4, 'moldes-areia'], [3, 6, 'moldes-areia'], [4, 6, 'moldes-areia'], [3, 8, 'moldes-areia'], [4, 8, 'moldes-areia'],
          [12, 4, 'cadinho-bronze'], [14, 4, 'cadinho'], [13, 6, 'mesa-oficina'], [13, 7, 'banco', 'norte'], [10, 8, 'carvao-ferraria'], [11, 8, 'lingotes'],
          [24, 4, 'bigorna'], [26, 4, 'mesa-oficina'], [26, 5, 'banco', 'norte'],
          [18, 8, 'tanque-agua'], [21, 8, 'estatua-apolo'], [23, 8, 'braco-bronze'], [25, 8, 'pedestal'],
          [0, -1, 'tina-cal', 'norte'], [2, -1, 'balde-tempera', 'norte'], [5, -1, 'banco-espera', 'norte'], [10, -1, 'placa-precos', 'norte'], [13, -1, 'vaso-grande', 'norte'], [19, -1, 'caixas-velhas', 'norte'], [21, -1, 'caixas-velhas', 'norte'], [25, -1, 'molde-lamparina', 'norte'], [27, -1, 'moedas-cunho', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'tijolo', parede: '#8a5a3e' }),
        // 1: o corredor do lado, da fundição até o fundo da casa
        comodo('corredor', FU.corredor, PEDRA, [
          [0, 0, 'vaso-grande'], [0, 9, 'lamparina-pendurada', 'leste'], [2, 16, 'lamparina-pendurada', 'oeste'], [0, 20, 'barril', 'leste'],
          [0, -1, 'balde-tempera', 'norte'], [2, -1, 'vaso-grande', 'norte'],
          [1, 8, 'passadeira', 'leste'],
        ]),
        // 2: a sala dos moldes (os de areia em fila, o barro, o molde da lamparina e o do Censor, quebrado)
        comodo('sala dos moldes', FU.moldes, TERRA, [
          [0, 0, 'moldes-areia'], [1, 0, 'moldes-areia'], [2, 0, 'moldes-areia'], [5, 0, 'monte-argila'], [7, 0, 'molde-lamparina'], [9, 0, 'molde-censor'], [11, 0, 'tabuas-empilhadas'], [-1, 0, 'balde-agua'],
          [0, 3, 'sacos-grao', 'leste'],
          [3, 3, 'mesa-barro'], [3, 4, 'banco', 'norte'], [8, 3, 'mesa-oficina'], [8, 4, 'banco', 'norte'],
          [0, -1, 'moldes-areia', 'norte'], [1, -1, 'moldes-areia', 'norte'], [10, -1, 'caixas-velhas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 3: a sala da têmpera (os tanques de esfriar, as bigornas de acertar e a pedra de afiar)
        comodo('sala da têmpera', FU.tempera, PEDRA_ESCURA, [
          [0, 0, 'tanque-agua'], [3, 0, 'tanque-agua'], [6, 0, 'balde-tempera'], [7, 0, 'balde-tempera'], [9, 0, 'bigorna'], [11, 0, 'ferramentas-parede'], [-1, 0, 'barril'],
          [0, 2, 'graxa-rodas', 'leste'],
          [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [6, 3, 'cadinho'], [10, 3, 'pedra-afiar-mo'], [11, 3, 'amolador'],
          [0, -1, 'balde-agua', 'norte'], [2, -1, 'pilha-sucata', 'norte'], [10, -1, 'lingotes', 'norte'], [12, -1, 'braco-bronze', 'norte'], [14, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 4: a cozinha (com a escada que desce para a carvoaria)
        comodo('cozinha', FU.cozinha, LADRILHO, [
          [0, 0, 'pilha-lenha'], [3, 0, 'fogao'], [5, 0, 'panelas-penduradas'], [7, 0, 'balcao-potes'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'despensa', 'leste'], [-1, 2, 'potes-ervas', 'oeste'], [-1, 8, 'cesto-legumes', 'oeste'],
          [4, 4, 'mesa-massa'], [4, 5, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [5, -1, 'caldeirao-sopa', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 5: a sala de jantar (a mesa comprida: o Brontes come por três)
        comodo('sala de jantar', FU.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [7, 0, 'vaso-grande'], [-1, 0, 'castical'],
          [3, 4, 'mesa-comprida'], [3, 3, 'cadeira', 'sul'], [5, 3, 'cadeira', 'sul'], [3, 5, 'cadeira', 'norte'], [5, 5, 'cadeira', 'norte'],
          [0, -1, 'braseiro', 'norte'], [4, -1, 'cesto-paes', 'norte'], [-1, -1, 'pilha-almofadas', 'norte'],
          [2, 3, 'tapete-grande'],
        ], { paredeEstilo: 'afresco', parede: '#e0c8a8' }),
        // 6: a sala (o altarzinho, a estante, o sofá e o Pólux pequeno de bronze que ele fez para si)
        comodo('sala', FU.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [4, 4, 'mesa'], [3, 4, 'cadeira', 'leste'], [0, 7, 'cadeira-balanco', 'leste'], [-1, 8, 'estatua-polux', 'oeste'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'sofa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [3, 3, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e8d0b0' }),
        // 7: a latrina
        comodo('latrina', FU.latrina, LADRILHO_AZUL, [
          [1, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [4, 0, 'tanque-agua'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'pilha-toalhas', 'oeste'],
          [2, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'jarros-perfume', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce0dc' }),
        // 8: o quarto do Brontes
        comodo('quarto do Brontes', FU.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [3, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'], [-1, 5, 'estante', 'oeste'],
          [2, 4, 'mesa'], [2, 5, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e0c8a8' }),
        // 9: o quarto dos ajudantes (três beliches e o jogo de dados da noite)
        comodo('quarto dos ajudantes', FU.ajudantes, TABUA_VELHA, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [4, 0, 'beliche'], [-1, 0, 'castical'],
          [-1, 3, 'bau-viajante', 'oeste'],
          [2, 4, 'mesa-jogo-dados'], [2, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ]),
        // 10: a sala da balança (onde se pesa o metal que chega, e o livro das encomendas)
        comodo('sala da balança', FU.balanca, TABUA_CINZA, [
          [0, 0, 'balanca-sacos'], [3, 0, 'pilha-sucata'], [-1, 0, 'caixas-velhas'],
          [-1, 3, 'arquivo-gaveteiro', 'oeste'],
          [2, 3, 'mesa-registro'], [2, 4, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
      // a casa não abre na fundição pelo fundo; os quartos do lado não abrem um no outro
      semPorta: [[2, 4], [2, 5], [3, 5], [3, 6], [7, 8], [8, 9], [9, 10]],
    },
    {
      // o PORÃO (pela escada da cozinha): a carvoaria e o depósito do metal
      nome: 'carvoaria',
      nivel: -1,
      w: 33,
      h: 10,
      parede: '#5a4a3e',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('carvoaria', FU.carvoaria, TERRA_ESCURA, [
          [0, 0, 'carvao-ferraria'], [4, 0, 'carvao-bronze'], [5, 0, 'carvao-bronze'], [8, 0, 'sacos-grao'], [10, 0, 'pilha-lenha'], [12, 0, 'pilha-lenha'], [-1, 0, 'balde-goteira'],
          [0, 3, 'pa-forno', 'leste'], [0, 5, 'carrinho-terra', 'leste'], [-1, 6, 'rodas-empilhadas', 'oeste'],
          [5, 3, 'balanca-sacos'],
          [0, -1, 'baldes-cal', 'norte'], [3, -1, 'carvao-ferraria', 'norte'], [6, -1, 'sacos-grao', 'norte'], [9, -1, 'barril', 'norte'], [-1, -1, 'lanterna-fossor', 'norte'],
        ]),
        comodo('depósito do metal', FU.metal, PEDRA_ESCURA, [
          [0, 0, 'lingotes'], [1, 0, 'barras-bronze'], [3, 0, 'caixas-velhas'], [4, 0, 'caixas-velhas'], [6, 0, 'pilha-sucata'], [7, 0, 'pilha-sucata'], [10, 0, 'bau-pecas'], [12, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [-1, 3, 'rodas-empilhadas', 'oeste'], [-1, 5, 'escora-viga', 'oeste'],
          [5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [10, 3, 'estatua-maos'],
          [0, -1, 'caixas-velhas', 'norte'], [3, -1, 'balde-agua', 'norte'], [8, -1, 'pilha-sucata', 'norte'], [-1, -1, 'lampada-bronze', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, FU.quarto, 0, 1), lugar(0, FU.ajudantes, 0, 1)],
  sentar: [lugar(0, FU.sala, 0, 7)],
  mover: { 'dentro-fundicao': lugar(0, FU.salao, 12, 4) },
  olhar: [
    olhe(0, FU.salao, 9, 0, 'A fornalha grande. O Brontes acende antes do sol nascer e só apaga quando a última peça esfria. Diz que bronze é igual gente: se esfria depressa, racha.'),
    olhe(0, FU.moldes, 9, 0, 'Um molde de barro com a forma de um olho redondo, quebrado ao meio de propósito. Embaixo, na letra grossa do Brontes: NÃO SEI FAZER VIDRO. E NÃO QUERO APRENDER.'),
    olhe(0, FU.balanca, -1, 3, '', {
      abrir: { titulo: 'O livro das encomendas', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Encomenda do Censor', icone: 'pagina', texto: 'CEM OLHOS DE VIDRO VERMELHO. PARA ONTEM. Embaixo, uma palavra só, apertada: RECUSADO.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Encomenda da Dédala', icone: 'pagina', texto: 'Engrenagens de bronze, do 2 ao 300. Todas entregues. Do lado do número 1, a letra do Brontes: ESSA NÃO FUI EU QUE FIZ.' }] },
        { nome: 'gaveta de baixo', itens: [{ nome: 'Encomenda do Herão', icone: 'pagina', texto: 'Um coração de latão do tamanho de uma noz. Feito três vezes. O Herão devolveu dois: NÃO ERA ESSE.' }] },
      ] },
    }),
    olhe(0, FU.tempera, 0, 0, 'Os tanques da têmpera. A peça quente entra chiando e sai dura. A água nunca para de ferver de leve, como se estivesse pensando.'),
    olhe(0, FU.quarto, 0, -1, 'No fundo do cesto de roupa do Brontes, um par de luvas de couro com a ponta dos dedos queimada. São pequenas demais para as mãos dele.', { escondida: true }),
    olhe(0, FU.salao, 21, 8, 'Um Apolo de bronze pela metade, esperando o braço que está do lado, no chão. Quem encomendou foi um senador. Quem vai terminar é o Brontes, devagar, do jeito dele.'),
    olhe(1, FU.metal, 10, 3, 'Uma estátua de mãos abertas, de bronze, que ninguém veio buscar. Na base, sem assinatura, gravado fundo: PARA SEGURAR, NÃO PARA APERTAR.'),
  ],
};

// ================================================================ OS RELÓGIOS DE ÁGUA DA CTESÍBIA
// Na frente a sala dos relógios, de parede a parede (as clepsidras em fila, o relógio parado, o balcão); o
// corredor sobe pelo meio até o fundo. Do lado esquerdo a oficina, a cozinha (com o lavatório) e o quarto da
// Ctesíbia; do direito as cisternas, a sala de jantar, a sala, a sala do relógio que conta para trás e a sala
// das ampulhetas, com a escada da torre da água (a caixa-d'água no alto e a sala das horas).
const RE = {
  loja: [1, 22, 40, 30] as R,
  corredor: [19, 1, 21, 20] as R,
  oficina: [1, 15, 17, 20] as R,
  lavatorio: [1, 8, 7, 13] as R,
  cozinha: [9, 8, 17, 13] as R,
  quarto: [1, 1, 17, 6] as R,
  cisternas: [23, 15, 40, 20] as R,
  jantar: [23, 8, 31, 13] as R,
  sala: [33, 8, 40, 13] as R,
  contrario: [23, 1, 31, 6] as R,
  ampulhetas: [33, 1, 40, 6] as R,
  horas: [5, 1, 19, 8] as R,
  caixa: [21, 1, 40, 8] as R,
};
const RELOJOEIRO: Planta = {
  porta: 21,
  parede: '#e8e0cc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 34, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'os relógios',
      w: 42,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala dos relógios: as clepsidras em fila nas paredes, o relógio parado, as mesas de mostrar e o
        // balcão da Ctesíbia
        comodo('sala dos relógios', RE.loja, MOSAICO_AGUA, [
          [0, 0, 'clepsidra-grande'], [1, 0, 'clepsidra-grande'], [3, 0, 'relogios-na-parede'], [4, 0, 'relogios-na-parede'], [11, 0, 'relogio-agua'], [13, 0, 'jarra-gotas'], [15, 0, 'relogios-na-parede'], [16, 0, 'relogios-na-parede'],
          [22, 0, 'relogios-na-parede'], [24, 0, 'clepsidra-grande'], [25, 0, 'clepsidra-grande'], [27, 0, 'ampulheta-grande'], [29, 0, 'relogio-agua'], [31, 0, 'relogios-na-parede'], [33, 0, 'clepsidra-quebrada'], [35, 0, 'relogios-na-parede'], [37, 0, 'clepsidra-grande'], [-1, 0, 'vaso-grande'],
          [0, 3, 'jarras-amostra', 'leste'], [0, 5, 'medidor-agua', 'leste'], [-1, 3, 'ampulheta-grande', 'oeste'], [-1, 5, 'barril-azul', 'oeste'],
          [3, 3, 'mesa-relojoeiro'], [3, 4, 'banco', 'norte'], [8, 3, 'clepsidra-grande'], [9, 3, 'clepsidra-grande'], [3, 6, 'bacia-amostras'], [5, 6, 'medidor-agua'], [8, 6, 'vaso-papiro'],
          [12, 4, 'balcao'], [13, 3, 'banco', 'sul'],
          [25, 3, 'tanque-divisor'], [29, 3, 'nivel-agua'], [33, 3, 'mesa-relojoeiro'], [33, 4, 'banco', 'norte'], [30, 6, 'jarra-gotas'], [22, 6, 'tanque-agua'], [36, 6, 'clepsidra-grande'], [37, 6, 'clepsidra-grande'],
          [0, -1, 'banco-espera', 'norte'], [5, -1, 'vaso-oliveira', 'norte'], [9, -1, 'placa-precos', 'norte'], [24, -1, 'banco-espera', 'norte'], [30, -1, 'vaso-girassol', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d8e4e4' }),
        // 1: o corredor pelo meio da casa
        comodo('corredor', RE.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 5, 'lamparina-pendurada', 'leste'], [2, 12, 'lamparina-pendurada', 'oeste'], [0, 13, 'relogios-na-parede', 'leste'],
          [2, 5, 'banco-espera', 'oeste'],
          [1, 4, 'passadeira', 'leste'],
        ]),
        // 2: a oficina (as bancadas de acertar a gota, os vidrinhos, os canos e a água de testar)
        comodo('oficina', RE.oficina, PEDRA, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'bancada-canos'], [4, 0, 'jarra-gotas'], [6, 0, 'relogios-na-parede'], [8, 0, 'prateleira-vidrinhos'], [11, 0, 'caixa-parafusos'], [13, 0, 'tanque-agua'], [-1, 0, 'balde-agua'],
          [0, 3, 'barril-azul', 'leste'],
          [3, 2, 'mesa-relojoeiro'], [3, 3, 'banco', 'norte'], [11, 2, 'mesa-oficina'], [11, 3, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [4, -1, 'graxa-rodas', 'norte'], [12, -1, 'caixas-velhas', 'norte'], [14, -1, 'canos-saida', 'norte'], [-1, -1, 'medidor-agua', 'norte'],
        ]),
        // 3: o lavatório (pela cozinha)
        comodo('lavatório', RE.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [5, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'],
          [2, 2, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'jarros-perfume', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 4: a cozinha
        comodo('cozinha', RE.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [4, 0, 'balcao-potes'], [6, 0, 'potes-ervas'], [-1, 0, 'pilha-lenha'],
          [3, 2, 'mesa-massa'], [3, 3, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [4, -1, 'despensa', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 5: o quarto da Ctesíbia (o relógio de cabeceira pinga a noite inteira)
        comodo('quarto da Ctesíbia', RE.quarto, TABUA_CLARA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [9, 0, 'relogios-na-parede'], [11, 0, 'estante'], [14, 0, 'vaso-girassol'], [-1, 0, 'castical'],
          [0, 4, 'bau-remendado', 'leste'],
          [6, 3, 'mesa'], [6, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [11, -1, 'relogio-agua', 'norte'], [14, -1, 'cadeira-balanco', 'norte'],
          [5, 2, 'tapete-azul'],
        ], { paredeEstilo: 'reboco', parede: '#e4e0d0' }),
        // 6: as cisternas (a água do canal descansa aqui antes de virar hora)
        comodo('cisternas', RE.cisternas, PEDRA_ESCURA, [
          [0, 0, 'tanque-agua'], [3, 0, 'tanque-agua'], [6, 0, 'medidor-agua'], [8, 0, 'canos-parede'], [9, 0, 'canos-parede'], [11, 0, 'tanque-divisor'], [14, 0, 'barril-azul'], [-1, 0, 'balde-agua'],
          [6, 2, 'tanque-divisor'],
          [-1, 2, 'registros-agua', 'oeste'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'canos-saida', 'norte'], [4, -1, 'canos-saida', 'norte'], [10, -1, 'jarras-amostra', 'norte'], [12, -1, 'barril', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#8a9a9a' }),
        // 7: a sala de jantar
        comodo('sala de jantar', RE.jantar, XADREZ_CINZA, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [3, 2, 'mesa-familia'], [3, 3, 'cadeira', 'norte'], [4, 3, 'cadeira', 'norte'], [2, 2, 'cadeira', 'leste'], [5, 2, 'cadeira', 'oeste'],
          [0, -1, 'braseiro', 'norte'], [4, -1, 'cesto-paes', 'norte'], [-1, -1, 'relogio-agua', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0dccc' }),
        // 8: a sala
        comodo('sala', RE.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [5, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'sofa', 'oeste'], [4, 3, 'mesa'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'clepsidra-grande', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
          [3, 2, 'tapete'],
        ], { paredeEstilo: 'afresco', parede: '#e8dcc8' }),
        // 9: a sala do relógio que conta para trás
        comodo('sala do relógio que conta para trás', RE.contrario, TABUA_ESCURA, [
          [0, 0, 'castical'], [2, 0, 'relogios-na-parede'], [4, 0, 'relogio-agua'], [5, 0, 'relogio-agua'], [7, 0, 'ampulheta-grande'], [-1, 0, 'vaso-grande'],
          [3, 2, 'mesa-relojoeiro'], [3, 3, 'banco', 'norte'],
          [-1, 2, 'clepsidra-grande', 'oeste'], [-1, 3, 'clepsidra-quebrada', 'oeste'],
          [0, -1, 'jarra-gotas', 'norte'], [4, -1, 'banco-espera', 'norte'], [-1, -1, 'barril-azul', 'norte'],
        ]),
        // 10: a sala das ampulhetas, com a escada da torre da água
        comodo('sala das ampulhetas', RE.ampulhetas, TABUA, [
          [0, 0, 'ampulheta-grande'], [3, 0, 'relogios-na-parede'], [5, 0, 'ampulheta-grande'], [-1, 0, 'castical'],
          [-1, 2, 'prateleira-vidrinhos', 'oeste'],
          [3, 2, 'mesa'], [3, 3, 'cadeira', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'relogio-agua', 'norte'],
        ]),
      ],
      // a oficina não abre na cozinha nem nas cisternas na sala de jantar; o quarto só pelo corredor
      semPorta: [[0, 6], [2, 3], [2, 4], [3, 5], [4, 5], [6, 7], [6, 8], [7, 9], [9, 10]],
    },
    {
      // o 1º ANDAR (pela escada das ampulhetas): a caixa-d'água no alto da casa e a sala das horas
      nome: 'a torre da água',
      nivel: 1,
      w: 42,
      h: 10,
      parede: '#c8d0cc',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('sala das horas', RE.horas, TABUA_CLARA, [
          [0, 0, 'estante-cadernos'], [3, 0, 'janela-arco'], [5, 0, 'disco-sol'], [7, 0, 'janela-arco'], [9, 0, 'globo-celeste'], [11, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 3, 'clepsidra-grande', 'leste'], [0, 5, 'ampulheta-grande', 'leste'], [-1, 6, 'compassos', 'oeste'],
          [5, 3, 'mesa-calculos'], [5, 4, 'banco-desenhista', 'norte'], [7, 3, 'esbocos-chao'],
          [3, -1, 'cadeira-balanco', 'norte'], [9, -1, 'pilha-rolos', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        comodo("caixa-d'água", RE.caixa, PEDRA, [
          [0, 0, 'canos-parede'], [1, 0, 'barril-azul'], [5, 0, 'canos-parede'], [9, 0, 'medidor-agua'], [15, 0, 'nivel-agua'], [17, 0, 'balde-agua'], [-1, 0, 'barril-azul'],
          [-1, 3, 'registros-agua', 'oeste'],
          [3, 2, 'tanque-castelo'], [11, 3, 'tanque-divisor'],
          [0, -1, 'balde-goteira', 'norte'], [10, -1, 'canos-saida', 'norte'], [15, -1, 'caixas-velhas', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#9aa8a8' }),
      ],
    },
  ],
  camas: [lugar(0, RE.quarto, 0, 1)],
  sentar: [{ andar: 0, x: 7, y: 5 }],
  mover: { 'dentro-relojoeiro': lugar(0, RE.loja, 33, 0) },
  olhar: [
    olhe(0, RE.contrario, 3, 2, 'O relógio que conta para trás. A água sobe em vez de descer, gota por gota. Nas marcas da régua, em vez de horas, a Ctesíbia escreveu: FALTA. A água já passou da metade.'),
    olhe(0, RE.cisternas, 6, 2, 'As cisternas. A água do Canal das Rodas chega pelos canos e descansa aqui antes de virar hora. A Ctesíbia diz que água agitada mente o tempo.'),
    olhe(0, RE.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda da Ctesíbia', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno dos consertos', icone: 'pagina', texto: 'Os consertos de antes da Lei. Um relojoeiro da Baixada trazia sempre o mesmo relógio, que nunca estava quebrado. Ficava a tarde inteira falando de engrenagens.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Gota de vidro', icone: 'gota', texto: 'Uma gota de vidro azul, do tamanho de uma uva. A primeira gota do primeiro relógio que a Ctesíbia fez, com sete anos.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, RE.caixa, 3, 2, "A caixa-d'água no alto da casa. Daqui a água desce pelos canos até cada relógio lá de baixo. Quando a caixa enche, a casa inteira faz o mesmo barulho de chuva fina."),
    olhe(1, RE.horas, 5, 3, 'A mesa da sala das horas. Contas e mais contas: quantas gotas tem um dia, quantas tem um ano. Na última folha, sozinha: QUANTAS FALTAM?'),
    olhe(0, RE.loja, 12, 4, 'O balcão da Ctesíbia. Em vez de sino, uma tigela de bronze embaixo de uma bica: quando o freguês entra, a gota cai e faz PLIM.'),
    olhe(0, RE.loja, 37, 0, 'Atrás da última clepsidra, riscado no reboco com a ponta de um prego: AQUI A ÁGUA NÃO OBEDECE.', { escondida: true }),
  ],
};

// ================================================================ OS BONECOS DE CORDA DO HERÃO
// Na frente a sala dos bonecos (os bonecos de corda em fila, os pássaros, as caixas de música e o balcão) e a
// oficina das molas. O corredor sobe pelo meio da casa: de um lado a cozinha, a sala de jantar e o quarto do
// Herão; do outro a sala da caixa de imagens (escura, com os bancos virados para ela), a sala dos bonecos
// parados, a sala, o lavatório e a oficina do coração, com a escada do sótão dos pássaros.
const AU = {
  loja: [1, 23, 30, 30] as R,
  molas: [32, 23, 42, 30] as R,
  corredor: [14, 1, 16, 21] as R,
  cozinha: [1, 15, 12, 21] as R,
  jantar: [1, 8, 12, 13] as R,
  quarto: [1, 1, 12, 6] as R,
  caixa: [18, 13, 30, 21] as R,
  parados: [32, 13, 42, 21] as R,
  sala: [18, 1, 28, 11] as R,
  lavatorio: [30, 1, 35, 11] as R,
  coracao: [37, 1, 42, 11] as R,
  musica: [8, 1, 22, 8] as R,
  passaros: [24, 1, 42, 8] as R,
};
const CASA_AUTOMATOS: Planta = {
  porta: 15,
  parede: '#e8d8b0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 41, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'os bonecos',
      w: 44,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala dos bonecos: os bonecos de corda em fila nas paredes, as caixas de música, os pássaros e o
        // balcão do Herão no meio
        comodo('sala dos bonecos', AU.loja, LADRILHO_ROSA, [
          [0, 0, 'boneco-corda'], [1, 0, 'boneco-corda'], [2, 0, 'boneco-corda'], [4, 0, 'prateleira-brinquedos'], [7, 0, 'caixa-musica'], [9, 0, 'boneco-corda'], [10, 0, 'boneco-corda'],
          [17, 0, 'boneco-corda'], [18, 0, 'boneco-corda'], [20, 0, 'passaro-mecanico'], [22, 0, 'prateleira-miniaturas'], [25, 0, 'boneco-corda'], [26, 0, 'boneco-corda'], [-1, 0, 'vaso-grande'],
          [0, 3, 'caixa-parafusos', 'leste'], [0, 5, 'gaiola-grande', 'leste'], [-1, 1, 'boneca-pano', 'oeste'],
          [4, 3, 'mesa'], [7, 3, 'boneco-corda'], [12, 4, 'balcao'], [13, 3, 'banco', 'sul'], [20, 3, 'mesa-oficina'], [23, 3, 'caixa-musica'], [25, 3, 'cavalinho-pau'], [20, 5, 'prateleira-brinquedos'],
          [0, -1, 'banco-espera', 'norte'], [5, -1, 'cesto-brinquedos', 'norte'], [9, -1, 'placa-precos', 'norte'], [19, -1, 'banco-espera', 'norte'], [24, -1, 'vaso-girassol', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#ecd8b8' }),
        // 1: a oficina das molas (a mesa das molas, o torno, as rodinhas e os bonecos pela metade)
        comodo('oficina das molas', AU.molas, PEDRA_OFICINA, [
          [0, 0, 'ferramentas-parede'], [1, 0, 'bancada-engrenagens'], [3, 0, 'caixa-dentes'], [7, 0, 'prateleira-vidrinhos'], [-1, 0, 'balde-agua'],
          [-1, 2, 'caixa-parafusos', 'oeste'], [-1, 4, 'rolos-fio', 'oeste'],
          [3, 3, 'mesa-molas'], [3, 4, 'banco', 'norte'], [7, 3, 'torno-pe'],
          [0, -1, 'engrenagens-caixa', 'norte'], [2, -1, 'boneco-corda', 'norte'], [5, -1, 'pilha-sucata', 'norte'], [-1, -1, 'graxa-rodas', 'norte'],
        ]),
        // 2: o corredor pelo meio da casa (um boneco de guarda na porta)
        comodo('corredor', AU.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [2, 1, 'boneco-corda', 'oeste'], [0, 12, 'lamparina-pendurada', 'leste'], [2, 9, 'lamparina-pendurada', 'oeste'],
          [1, 12, 'passadeira', 'leste'],
        ]),
        // 3: a cozinha
        comodo('cozinha', AU.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [9, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 5, 'despensa', 'leste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [3, -1, 'sacos-farinha', 'norte'], [5, -1, 'barril', 'norte'], [8, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 4: a sala de jantar (o Herão janta com um boneco sentado na frente, para não comer sozinho)
        comodo('sala de jantar', AU.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [8, 0, 'vaso-grande'],
          [4, 2, 'mesa-familia'], [4, 1, 'cadeira', 'sul'], [5, 1, 'cadeira', 'sul'], [4, 3, 'cadeira', 'norte'], [5, 3, 'cadeira', 'norte'],
          [0, 3, 'braseiro', 'leste'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d4b0' }),
        // 5: o quarto do Herão
        comodo('quarto do Herão', AU.quarto, TABUA_MEL, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [9, 0, 'estante'],
          [0, 4, 'bau-remendado', 'leste'],
          [5, 3, 'mesa'], [5, 4, 'cadeira', 'norte'],
          [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8d8c0' }),
        // 6: a sala da caixa de imagens: escura, a caixa no meio e os bancos virados para ela
        comodo('sala da caixa de imagens', AU.caixa, TABUA_ESCURA, [
          [0, 0, 'castical'], [2, 0, 'lampada-azul'], [4, 0, 'tambores-musica'], [8, 0, 'prateleira-miniaturas'], [-1, 0, 'vaso-grande'],
          [0, 2, 'boneco-corda', 'leste'],
          [6, 3, 'caixa-imagens'], [9, 3, 'lupa-pe'],
          [2, 6, 'banco-comprido', 'norte'], [5, 6, 'banco-comprido', 'norte'], [8, 6, 'banco-comprido', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [10, -1, 'caixas-velhas', 'norte'], [11, -1, 'caixas-velhas', 'norte'], [-1, -1, 'barril', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#6a5a6a' }),
        // 7: a sala dos bonecos parados (os que andaram os seus passos e não andaram mais)
        comodo('sala dos bonecos parados', AU.parados, TABUA_VELHA, [
          [0, 0, 'boneco-corda'], [1, 0, 'boneco-corda'], [2, 0, 'boneco-corda'], [3, 0, 'boneco-corda'], [4, 0, 'boneco-corda'], [5, 0, 'boneco-corda'], [-1, 0, 'boneco-corda'],
          [-1, 3, 'prateleira-brinquedos', 'oeste'], [-1, 6, 'vaso-grande', 'oeste'],
          [4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [8, 3, 'cavalinho-pau'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [-1, -1, 'cesto-brinquedos', 'norte'],
        ]),
        // 8: a sala (o altarzinho, a harpa, o sofá e uma caixa de música igual à que ele deu para a Dédala)
        comodo('sala', AU.sala, MOSAICO_ROXO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [8, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [0, 8, 'cadeira-balanco', 'leste'], [-1, 2, 'sofa', 'oeste'], [-1, 8, 'prateleira-miniaturas', 'oeste'],
          [4, 4, 'mesa'], [3, 3, 'tapete'],
          [0, -1, 'pilha-almofadas', 'norte'], [2, -1, 'caixa-musica', 'norte'], [7, -1, 'harpa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d0c0' }),
        // 9: o lavatório (pela sala)
        comodo('lavatório', AU.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'],
          [0, 2, 'espelho-bronze', 'leste'], [-1, 2, 'tanque-agua', 'oeste'], [-1, 6, 'ganchos-toalha', 'oeste'], [-1, 7, 'pilha-toalhas', 'oeste'],
          [2, 5, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'jarros-perfume', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 10: a oficina do coração (onde o Herão faz o coração de latão, e a escada do sótão)
        comodo('oficina do coração', AU.coracao, PEDRA, [
          [0, 0, 'bancada-lentes'], [2, 0, 'lampada-bronze'],
          [0, 3, 'caixa-parafusos', 'leste'], [0, 5, 'ferramentas-parede', 'leste'], [-1, 4, 'prateleira-vidrinhos', 'oeste'],
          [2, 5, 'mesa-relojoeiro'], [2, 6, 'banco', 'norte'],
          [0, -1, 'cesto-penas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
      // a sala dos bonecos não abre na cozinha nem na sala da caixa; o quarto só pelo corredor; o lavatório só
      // pela sala
      semPorta: [[0, 3], [0, 6], [4, 5], [6, 9], [7, 9], [9, 10]],
    },
    {
      // o SÓTÃO (pela escada da oficina do coração): as caixas de música e os pássaros de corda
      nome: 'o sótão dos pássaros',
      nivel: 1,
      w: 44,
      h: 10,
      parede: '#d8c8a0',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão das caixas de música', AU.musica, TABUA_CLARA, [
          [0, 0, 'estante-flautas'], [3, 0, 'caixa-musica'], [5, 0, 'janela-arco'], [7, 0, 'caixa-musica'], [9, 0, 'harpa'], [11, 0, 'partituras-na-parede'], [-1, 0, 'vaso-grande'],
          [0, 3, 'bau-remendado', 'leste'],
          [5, 3, 'mesa'], [5, 4, 'cadeira', 'norte'], [10, 3, 'mesa-oficina'], [10, 4, 'banco', 'norte'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'cimbalos', 'norte'], [7, -1, 'tambores-musica', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        comodo('sótão dos pássaros', AU.passaros, TABUA_VELHA, [
          [0, 0, 'gaiola-grande'], [2, 0, 'poleiro'], [4, 0, 'passaro-mecanico'], [6, 0, 'ninhos-pombo'], [9, 0, 'janela-arco'], [11, 0, 'gaiola-pombos'], [13, 0, 'passaro-mecanico'], [-1, 0, 'caixas-velhas'],
          [-1, 3, 'rodas-empilhadas', 'oeste'],
          [2, 3, 'mesa'], [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [12, 3, 'tabuas-empilhadas'], [16, 3, 'bau-pecas'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'cesto-penas', 'norte'], [9, -1, 'escada-pintor', 'norte'], [14, -1, 'rolos-corda', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, AU.quarto, 0, 2)],
  sentar: [lugar(0, AU.sala, 0, 8)],
  mover: { 'dentro-casa-automatos': lugar(0, AU.molas, 3, 3), 'caixa-imagens': lugar(0, AU.caixa, 6, 3) },
  olhar: [
    olhe(0, AU.parados, 0, 0, 'Os bonecos parados. Cada um andou os seus passos e parou. Na plaquinha do pé, o Herão escreveu quantos: 10, 20, 35, 41. O último da fila não tem número. Tem só: ESTE ESCOLHEU PARAR.'),
    olhe(0, AU.coracao, 0, 0, 'A bancada do coração. Três corações de latão do tamanho de uma noz, feitos pelo Brontes. Dois têm um bilhete amarrado: NÃO ERA ESSE. O terceiro está aberto, vazio por dentro, esperando.'),
    olhe(0, AU.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda do Herão', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Caderno de menino', icone: 'pagina', texto: 'Um caderno de quando o Herão era menino. Numa página, desenhada a carvão, uma janela com uma luz azul. Embaixo: A NOITE INTEIRA. QUEM ESTÁ LÁ DENTRO?' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Chave de dar corda', icone: 'chave', texto: 'Uma chave de dar corda, pequena, de bronze. Não serve em nenhum boneco da casa.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, AU.passaros, 4, 0, 'Um pássaro de corda. Quando se dá corda, ele canta três notas e para. Sempre as mesmas três. O Herão diz que ainda não ensinou a quarta porque não sabe qual é.'),
    olhe(0, AU.caixa, 2, 0, 'Uma lamparina de vidro azul. O Herão acende só quando liga a caixa de imagens. Diz que é para lembrar da luz que ele viu de menino, numa janela deste bairro.'),
    olhe(0, AU.caixa, -1, -1, 'Atrás do barril, riscado na parede, na letra do Herão pequeno: EU VI. EU VI. EU VI.', { escondida: true }),
  ],
};

// ================================================================ O FERRO-VELHO DO FERRÚCIO
// Na frente o galpão da sucata (as pilhas em fileira, arrumadas de noite em ordem de tamanho por alguém que não
// é o Ferrúcio), o depósito dos parafusos e a sala da balança, onde ele compra o ferro. Atrás, dois corredores
// em T: o comprido, de lado a lado, e o do fundo, que sobe pelo meio. A cozinha com a latrina e a sala dos
// achados (com a escada do porão) de um lado; a sala de jantar, a sala e o quarto do Ferrúcio do outro.
const FV = {
  galpao: [1, 19, 24, 34] as R,
  balanca: [26, 27, 38, 34] as R,
  parafusos: [26, 19, 38, 25] as R,
  corredor: [1, 15, 38, 17] as R,
  fundo: [18, 1, 20, 13] as R,
  cozinha: [1, 8, 16, 13] as R,
  latrina: [1, 1, 7, 6] as R,
  achados: [9, 1, 16, 6] as R,
  jantar: [22, 8, 29, 13] as R,
  sala: [31, 8, 38, 13] as R,
  quarto: [22, 1, 38, 6] as R,
  metais: [1, 1, 18, 8] as R,
  semNome: [20, 1, 38, 8] as R,
};
const FERRO_VELHO: Planta = {
  porta: 12,
  parede: '#9a8a74',
  paredeEstilo: 'madeira',
  escadas: [{ x: 15, y: 1, de: 0, ate: 1, tipo: 'escada-remendada' }],
  andares: [
    {
      nome: 'o ferro-velho',
      w: 40,
      h: 36,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3, 4],
      larguraPrincipal: 3,
      comodos: [
        // 0: o galpão da sucata: as pilhas em fileira com os corredores entre elas, como numa biblioteca de ferro
        comodo('galpão da sucata', FV.galpao, TERRA_SUCATA, [
          [0, 0, 'rodas-empilhadas'], [1, 0, 'tabuas-empilhadas'], [4, 0, 'canos-saida'], [6, 0, 'escada-pintor'], [8, 0, 'barril'],
          [14, 0, 'pilha-sucata'], [15, 0, 'pilha-sucata'], [17, 0, 'rolos-corda'], [19, 0, 'caixas-velhas'], [20, 0, 'caixas-velhas'], [-1, 0, 'balde-goteira'],
          [0, 3, 'carrinho-terra', 'leste'], [0, 5, 'escora-viga', 'leste'], [-1, 6, 'rodas-empilhadas', 'oeste'],
          [2, 4, 'pilha-sucata'], [3, 4, 'pilha-sucata'], [4, 4, 'pilha-sucata'], [5, 4, 'pilha-sucata'], [6, 4, 'pilha-sucata'], [7, 4, 'pilha-sucata'], [8, 4, 'pilha-sucata'],
          [14, 4, 'pilha-sucata'], [15, 4, 'pilha-sucata'], [16, 4, 'pilha-sucata'], [17, 4, 'pilha-sucata'], [18, 4, 'pilha-sucata'], [19, 4, 'pilha-sucata'], [20, 4, 'pilha-sucata'],
          [2, 8, 'caixas-velhas'], [3, 8, 'caixas-velhas'], [4, 8, 'caixas-velhas'], [5, 8, 'caixas-velhas'], [6, 8, 'caixas-velhas'], [7, 8, 'caixas-velhas'], [8, 8, 'caixas-velhas'],
          [14, 8, 'caixas-velhas'], [15, 8, 'caixas-velhas'], [16, 8, 'caixas-velhas'], [17, 8, 'caixas-velhas'], [18, 8, 'caixas-velhas'], [19, 8, 'caixas-velhas'], [20, 8, 'caixas-velhas'],
          [2, 12, 'pilha-sucata'], [3, 12, 'pilha-sucata'], [4, 12, 'pilha-sucata'], [5, 12, 'pilha-sucata'], [6, 12, 'pilha-sucata'], [7, 12, 'pilha-sucata'], [8, 12, 'pilha-sucata'],
          [14, 12, 'pilha-sucata'], [15, 12, 'pilha-sucata'], [16, 12, 'pilha-sucata'], [17, 12, 'pilha-sucata'], [18, 12, 'pilha-sucata'], [19, 12, 'pilha-sucata'], [20, 12, 'pilha-sucata'],
          [0, -1, 'balanca-sacos', 'norte'], [8, -1, 'placa-precos', 'norte'], [16, -1, 'caixas-velhas', 'norte'], [17, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'madeira', parede: '#8a7a64' }),
        // 1: a sala da balança (onde o Ferrúcio pesa e paga o ferro que chega)
        comodo('sala da balança', FV.balanca, TABUA_CINZA, [
          [0, 0, 'balanca-sacos'], [3, 0, 'pilha-sucata'], [4, 0, 'lingotes'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'arquivo-gaveteiro', 'oeste'], [-1, 5, 'cofrinho', 'oeste'],
          [4, 3, 'mesa-registro'], [4, 4, 'banco', 'norte'], [9, 3, 'balanca-ouro'],
          [0, -1, 'banco-espera', 'norte'], [5, -1, 'placa-precos', 'norte'], [8, -1, 'tigela-moedas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 2: o depósito dos parafusos (de todos os tamanhos, cada um na sua caixa)
        comodo('depósito dos parafusos', FV.parafusos, PEDRA_OFICINA, [
          [0, 0, 'caixa-parafusos'], [1, 0, 'caixa-parafusos'], [3, 0, 'engrenagens-caixa'], [5, 0, 'caixa-dentes'], [7, 0, 'ferramentas-parede'], [9, 0, 'barras-bronze'], [-1, 0, 'lingotes'],
          [-1, 2, 'rolos-fio', 'oeste'], [-1, 4, 'canos-saida', 'oeste'],
          [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [9, -1, 'bau-pecas', 'norte'], [-1, -1, 'graxa-rodas', 'norte'],
        ]),
        // 3: o corredor comprido, de lado a lado
        comodo('corredor', FV.corredor, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [14, 0, 'lamparina-pendurada'], [29, 0, 'lamparina-pendurada'], [-1, 0, 'vaso-grande'],
          [4, 2, 'banco-espera', 'norte'], [20, 2, 'rodas-empilhadas', 'norte'], [30, 2, 'banco-espera', 'norte'],
          [16, 1, 'passadeira'],
        ]),
        // 4: o corredor do fundo, que sobe pelo meio da casa
        comodo('corredor do fundo', FV.fundo, TABUA_VELHA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 7, 'lamparina-pendurada', 'leste'],
          [1, 6, 'passadeira', 'leste'],
        ]),
        // 5: a cozinha
        comodo('cozinha', FV.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [7, 0, 'balcao-potes'], [10, 0, 'potes-ervas'], [12, 0, 'pilha-lenha'], [-1, 0, 'barril'],
          [0, 2, 'tanque-agua', 'leste'], [-1, 2, 'despensa', 'oeste'],
          [5, 2, 'mesa-massa'], [5, 3, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [3, -1, 'caldeirao', 'norte'], [12, -1, 'cesto-legumes', 'norte'], [-1, -1, 'anforas-vinho', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e0d8c8' }),
        // 6: a latrina (pela cozinha)
        comodo('latrina', FV.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [5, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [-1, 3, 'jarros-perfume', 'oeste'],
          [3, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#d8dcd8' }),
        // 7: a sala dos achados (o que a coisa da noite arruma; a escada desce para o porão)
        comodo('sala dos achados', FV.achados, TABUA, [
          [0, 0, 'prateleira-miniaturas'], [2, 0, 'caixas-recado'], [4, 0, 'estante-lamparinas'],
          [0, 2, 'cesto-esquecidos', 'leste'], [0, 4, 'prateleira-vasos', 'leste'],
          [3, 3, 'mesa'],
          [3, -1, 'lanterna-fossor', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        // 8: a sala de jantar
        comodo('sala de jantar', FV.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [2, 2, 'mesa-familia'], [1, 2, 'cadeira', 'leste'], [4, 2, 'cadeira', 'oeste'],
          [0, -1, 'braseiro', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0ccaa' }),
        // 9: a sala
        comodo('sala', FV.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'sofa', 'oeste'], [4, 2, 'mesa'],
          [0, -1, 'cadeira-balanco', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d0b0' }),
        // 10: o quarto do Ferrúcio
        comodo('quarto do Ferrúcio', FV.quarto, TABUA, [
          [1, 0, 'cama-grande'], [3, 0, 'castical'], [5, 0, 'comoda'], [8, 0, 'janela-arco'], [10, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'bau-remendado', 'oeste'],
          [8, 3, 'mesa'], [8, 4, 'cadeira', 'norte'], [3, 3, 'tapete'],
          [0, -1, 'cesto-roupa', 'norte'], [12, -1, 'escada-pintor', 'norte'], [-1, -1, 'rodas-empilhadas', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e0d0b8' }),
      ],
      // o depósito dos parafusos só pelo galpão; a cozinha e a sala de jantar não abrem no corredor do fundo; a
      // latrina só pela cozinha; o quarto só pelo corredor do fundo
      semPorta: [[2, 3], [4, 5], [4, 8], [6, 7], [5, 7], [8, 10], [9, 10]],
    },
    {
      // o PORÃO (pela escada da sala dos achados): o metal bom e as coisas que Roma jogou fora
      nome: 'porão do ferro',
      nivel: -1,
      w: 40,
      h: 10,
      parede: '#6a5e50',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão dos metais', FV.metais, TERRA_ESCURA, [
          [0, 0, 'lingotes'], [1, 0, 'barras-bronze'], [3, 0, 'pilha-sucata'], [4, 0, 'pilha-sucata'], [5, 0, 'pilha-sucata'], [7, 0, 'rodas-empilhadas'], [9, 0, 'tabuas-empilhadas'], [12, 0, 'canos-saida'], [-1, 0, 'barril'],
          [0, 4, 'escora-viga', 'leste'],
          [4, 3, 'pilha-sucata'], [5, 3, 'pilha-sucata'], [6, 3, 'pilha-sucata'], [7, 3, 'pilha-sucata'], [11, 3, 'bau-pecas'], [14, 3, 'carrinho-terra'],
          [0, -1, 'balde-goteira', 'norte'], [4, -1, 'caixas-velhas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [10, -1, 'lanterna-fossor', 'norte'], [-1, -1, 'escada-pintor', 'norte'],
        ]),
        comodo('porão das coisas sem nome', FV.semNome, PEDRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [4, 0, 'busto-poeta'], [6, 0, 'manequim-armadura'], [8, 0, 'espelho-coberto'], [10, 0, 'harpa'], [12, 0, 'cadeira-barbeiro'], [14, 0, 'berco-vazio'], [16, 0, 'caixas-velhas'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'rodas-empilhadas', 'oeste'], [-1, 5, 'barril', 'oeste'],
          [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [11, 3, 'barco-quebrado'], [14, 4, 'cavalinho-pau'],
          [0, -1, 'caixas-velhas', 'norte'], [3, -1, 'tabuas-empilhadas', 'norte'], [8, -1, 'pilha-sucata', 'norte'], [12, -1, 'cesto-esquecidos', 'norte'], [16, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, FV.quarto, 1, 2)],
  sentar: [{ andar: 0, x: 23, y: 10 }],
  mover: { 'dentro-ferro-velho': lugar(0, FV.parafusos, 4, 3) },
  olhar: [
    olhe(0, FV.galpao, 2, 4, 'As pilhas de sucata, em fileira, da maior para a menor. Cada fileira com um corredor do lado, como numa biblioteca. O Ferrúcio jura que deixou tudo de qualquer jeito ontem à noite.'),
    olhe(0, FV.balanca, -1, 2, '', {
      abrir: { titulo: 'O caderno do Ferrúcio', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Contas do ferro', icone: 'pagina', texto: 'Quem trouxe, quanto pesou, quanto ele pagou. Uma linha diz só: UM BRAÇO DE METAL, DA OFICINA LACRADA. NÃO COMPREI. DEVOLVI PELA JANELA.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'O que mudou de lugar', icone: 'pagina', texto: 'Segunda: as rodas, por tamanho. Terça: os parafusos, por tamanho. Quarta: os pregos, contados. Mil. Quinta: nada. Só uma marca de mão pequena na poeira.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, FV.achados, 3, 3, 'A mesa dos achados. Uma fileira de parafusos em pé, do maior para o menor, tão certinha que parece régua. O último é tão pequeno que quase não se vê.'),
    olhe(1, FV.semNome, 11, 3, 'As coisas que Roma jogou fora: um barco sem fundo, um berço vazio, um espelho coberto, uma harpa sem corda. O Ferrúcio não vende nenhuma. Diz que um dia alguém vem buscar.'),
    olhe(1, FV.metais, 11, 3, 'Riscado na tampa do baú, de cabeça para baixo, em letra miudinha: 1000, 999, 998, 997... até o 1.', { escondida: true }),
  ],
};

// ================================================================ A OFICINA LACRADA
// A Lei lacrou a porta e ninguém mexeu em nada desde então: tudo empoeirado, do jeito que ficou. Na frente a
// oficina comprida (as máquinas cobertas com pano, os selos da Lei); dos dois lados um corredor sobe até o
// fundo, e entre eles a sala dos braços e a sala do olho vermelho, a cozinha, a sala de jantar e a sala com a
// mesa posta há anos; no fundo o quarto abandonado, a sala da luz azul (com a escada do sótão) e a latrina.
const LA = {
  oficina: [1, 24, 42, 30] as R,
  esquerda: [1, 1, 3, 22] as R,
  direita: [40, 1, 42, 22] as R,
  bracos: [5, 16, 20, 22] as R,
  olho: [22, 16, 38, 22] as R,
  cozinha: [5, 8, 14, 14] as R,
  jantar: [16, 8, 26, 14] as R,
  sala: [28, 8, 38, 14] as R,
  quarto: [5, 1, 14, 6] as R,
  luz: [16, 1, 30, 6] as R,
  latrina: [32, 1, 38, 6] as R,
  papeis: [16, 1, 30, 8] as R,
  hospedes: [32, 1, 42, 8] as R,
};
const OFICINA_LACRADA: Planta = {
  porta: 21,
  parede: '#b8a890',
  paredeEstilo: 'pedra',
  escadas: [{ x: 28, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a oficina lacrada',
      w: 44,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a oficina: as máquinas cobertas com pano, as bancadas paradas e os selos da Lei nas paredes
        comodo('oficina lacrada', LA.oficina, PEDRA_LACRADA, [
          [4, 0, 'maquina-coberta'], [7, 0, 'maquina-coberta'], [11, 0, 'selo-lei-parede'], [13, 0, 'bracos-metal'], [15, 0, 'ferramentas-parede'], [17, 0, 'bancada-engrenagens'],
          [22, 0, 'maquina-coberta'], [25, 0, 'maquina-coberta'], [29, 0, 'selo-lei-parede'], [31, 0, 'engrenagens-na-parede'], [33, 0, 'caixa-dentes'], [35, 0, 'bancada-serra'],
          [0, 3, 'caixa-parafusos', 'leste'], [0, 5, 'barril', 'leste'], [-1, 3, 'rolos-corda', 'oeste'], [-1, 5, 'pilha-sucata', 'oeste'],
          [8, 3, 'maquina-coberta'], [14, 3, 'mesa-oficina'], [14, 4, 'banco', 'norte'], [26, 3, 'maquina-coberta'], [32, 3, 'mesa-oficina'], [32, 4, 'banco', 'norte'],
          [4, -1, 'caixas-velhas', 'norte'], [5, -1, 'caixas-velhas', 'norte'], [11, -1, 'balde-goteira', 'norte'], [28, -1, 'caixas-velhas', 'norte'], [34, -1, 'escada-pintor', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#9a8e80' }),
        // 1: o corredor da esquerda
        comodo('corredor da esquerda', LA.esquerda, TABUA_CINZA, [
          [0, 0, 'vaso-grande'], [0, 6, 'lamparina-pendurada', 'leste'], [0, 14, 'lamparina-pendurada', 'leste'],
          [1, 5, 'passadeira', 'leste'],
        ]),
        // 2: o corredor da direita
        comodo('corredor da direita', LA.direita, TABUA_CINZA, [
          [2, 0, 'vaso-grande'], [2, 6, 'lamparina-pendurada', 'oeste'], [2, 14, 'lamparina-pendurada', 'oeste'],
          [1, 5, 'passadeira', 'leste'],
        ]),
        // 3: a sala dos braços (os braços de metal que nunca ganharam corpo)
        comodo('sala dos braços', LA.bracos, PEDRA_ESCURA, [
          [0, 0, 'bracos-metal'], [2, 0, 'bracos-metal'], [4, 0, 'ferramentas-parede'], [6, 0, 'bancada-engrenagens'], [9, 0, 'braco-bronze'], [11, 0, 'manequim-armadura'], [-1, 0, 'caixa-parafusos'],
          [5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 3, 'maquina-coberta'],
          [0, -1, 'caixas-velhas', 'norte'], [3, -1, 'graxa-rodas', 'norte'], [7, -1, 'rodas-empilhadas', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 4: a sala do olho vermelho (a máquina de olho, igual às do Censor, e o olho solto em cima da mesa)
        comodo('sala do olho vermelho', LA.olho, PEDRA_LACRADA, [
          [0, 0, 'selo-lei-parede'], [2, 0, 'maquina-olho'], [5, 0, 'lampada-bronze'], [7, 0, 'maquina-coberta'], [10, 0, 'prateleira-vidrinhos'], [-1, 0, 'caixa-dentes'],
          [5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [8, 3, 'olho-vermelho'], [11, 3, 'bracos-metal'],
          [0, -1, 'caixas-velhas', 'norte'], [4, -1, 'balde-goteira', 'norte'], [9, -1, 'pilha-sucata', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
        // 5: a cozinha (as panelas ainda no fogão, cheias de poeira)
        comodo('cozinha', LA.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [4, 0, 'balcao-potes'], [7, 0, 'pilha-lenha'], [-1, 0, 'barril'],
          [3, 3, 'mesa-massa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [2, -1, 'louca-velha', 'norte'], [5, -1, 'despensa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#c8c4b8' }),
        // 6: a sala de jantar (a mesa ainda posta, para quatro)
        comodo('sala de jantar', LA.jantar, XADREZ_CINZA, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [7, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa-familia'], [4, 2, 'cadeira', 'sul'], [5, 2, 'cadeira', 'sul'], [4, 4, 'cadeira', 'norte'], [5, 4, 'cadeira', 'norte'],
          [0, -1, 'braseiro', 'norte'], [5, -1, 'louca-velha', 'norte'], [-1, -1, 'cesto-paes', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#c8bca8' }),
        // 7: a sala (o espelho coberto, o sofá e a estante)
        comodo('sala', LA.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [8, 0, 'espelho-bronze'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa'], [4, 4, 'cadeira-balanco', 'norte'], [3, 2, 'tapete'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'sofa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#d0c4b0' }),
        // 8: o quarto abandonado (a cama desfeita há anos)
        comodo('quarto abandonado', LA.quarto, TABUA_VELHA, [
          [1, 0, 'cama-abandonada'], [3, 0, 'castical'], [5, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa'], [4, 4, 'cadeira', 'norte'],
          [0, -1, 'bau-viajante', 'norte'], [6, -1, 'esbocos-chao', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#c8bca8' }),
        // 9: a sala da luz azul (a janela de vidro azul, as contas e o mapa do céu; a escada do sótão)
        comodo('sala da luz azul', LA.luz, TABUA_ESCURA, [
          [0, 0, 'lampada-azul'], [2, 0, 'janela-arco'], [4, 0, 'mesa-calculos'], [7, 0, 'janela-arco'], [9, 0, 'estante-cadernos'], [-1, 0, 'globo-celeste'],
          [-1, 2, 'mapa-estrelas', 'oeste'],
          [2, 3, 'cadeira', 'leste'], [8, 3, 'banco-desenhista', 'leste'], [9, 3, 'mesa-mapa'],
          [0, -1, 'cesto-pavios', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#8a9ab0' }),
        // 10: a latrina
        comodo('latrina', LA.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'jarros-perfume'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'],
          [3, 3, 'banco-banho'],
          [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#c8d0d0' }),
      ],
      // as salas do meio não abrem na oficina nem umas nas outras de cima para baixo; a sala da luz azul só pela
      // sala de jantar e pelo quarto
      semPorta: [[0, 3], [0, 4], [3, 5], [3, 6], [4, 6], [4, 7], [5, 8], [7, 9], [7, 10], [9, 10]],
    },
    {
      // o SÓTÃO (pela escada da sala da luz azul): os papéis guardados e o quarto de hóspedes, tudo empoeirado
      nome: 'o sótão lacrado',
      nivel: 1,
      w: 44,
      h: 10,
      parede: '#a89a88',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão dos papéis', LA.papeis, TABUA_CINZA, [
          [0, 0, 'pilha-rolos'], [1, 0, 'caixas-velhas'], [2, 0, 'caixas-velhas'], [4, 0, 'janela-arco'], [6, 0, 'arquivo-gaveteiro'], [9, 0, 'estante'],
          [0, 3, 'bau-viajante', 'leste'],
          [5, 3, 'mesa-calculos'], [5, 4, 'banco-desenhista', 'norte'], [11, 3, 'mesa'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'esbocos-chao', 'norte'], [9, -1, 'pilha-mapas', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('quarto de hóspedes', LA.hospedes, TABUA_VELHA, [
          [0, 0, 'cama'], [2, 0, 'castical'], [4, 0, 'janela-arco'], [6, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'],
          [4, 4, 'mesa'], [4, 5, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [8, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'cavalinho-pau', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, LA.quarto, 1, 2), lugar(1, LA.hospedes, 0, 2)],
  sentar: [lugar(0, LA.luz, 2, 3)],
  mover: { 'dentro-oficina-lacrada': lugar(0, LA.olho, 8, 3) },
  olhar: [
    olhe(0, LA.oficina, 11, 0, 'O selo da Lei, de cera vermelha: LACRADA. NINGUÉM ENTRA. Por dentro, embaixo do selo, alguém riscou com a unha: E QUEM JÁ ESTAVA?'),
    olhe(0, LA.luz, 2, 0, 'A janela de vidro azul. Com o sol, a sala inteira fica azul, até a poeira. De fora, de noite, com uma lamparina acesa aqui dentro, ela devia brilhar a rua toda.'),
    olhe(0, LA.quarto, 1, 0, 'A cama ainda desfeita, como se alguém tivesse levantado com pressa no meio da noite. A poeira em cima do lençol é grossa de anos.'),
    olhe(1, LA.papeis, 6, 0, '', {
      abrir: { titulo: 'O arquivo lacrado', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Desenho de três cabeças', icone: 'quadro', texto: 'Três cabeças de metal desenhadas lado a lado. Embaixo de cada uma, um ponto de interrogação. Na margem: UMA PARA PERGUNTAR. UMA PARA LEMBRAR. UMA PARA ESCOLHER.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Ordem da Lei', icone: 'aviso', texto: 'ESTA OFICINA FICA LACRADA. O QUE FOI FEITO AQUI NÃO FOI FEITO. Sem assinatura, só o selo.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, LA.bracos, 11, 3, 'Uma máquina coberta com um pano. Por baixo, dá para ver o formato: são só pernas. Um par de pernas de metal, sentado, esperando um corpo que nunca veio.'),
    olhe(0, LA.luz, -1, -1, 'Atrás das caixas, um fio de cobre sai da parede e desce pelo chão por um buraquinho. Para onde vai, ninguém sabe.', { escondida: true }),
  ],
};

// ================================================================ O PANTEÃO
// Pela porta, o pórtico com as colunas; atrás, a rotunda dos deuses (os nichos em volta, os bancos virados
// para o furo do teto, onde o Quintiliano dá aula escondido, e o pedestal vazio); no fundo a galeria das
// oferendas, com a escada da cripta. De um lado a zeladoria da Vestalina (a sacristia, a sala dela, a cozinha e
// o quarto), do outro a sala das velas, o refeitório, o lavatório e o quarto dos ajudantes.
const PA = {
  portico: [11, 25, 30, 30] as R,
  rotunda: [11, 7, 30, 23] as R,
  galeria: [11, 1, 30, 5] as R,
  sacristia: [1, 25, 9, 30] as R,
  zeladora: [1, 17, 9, 23] as R,
  cozinha: [1, 9, 9, 15] as R,
  quarto: [1, 1, 9, 7] as R,
  velas: [32, 25, 40, 30] as R,
  refeitorio: [32, 17, 40, 23] as R,
  lavatorio: [32, 9, 40, 15] as R,
  ajudantes: [32, 1, 40, 7] as R,
  estatuas: [1, 1, 18, 8] as R,
  cripta: [20, 1, 40, 8] as R,
};
const PANTEAO: Planta = {
  porta: 20,
  parede: '#e0d8c8',
  paredeEstilo: 'marmore',
  escadas: [{ x: 29, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'o Panteão',
      w: 42,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o pórtico, com as colunas
        comodo('pórtico', PA.portico, MARMORE, [
          [0, 0, 'estandarte'], [1, 0, 'relevo-na-parede'], [3, 0, 'incensario'], [15, 0, 'incensario'], [17, 0, 'relevo-na-parede'], [-1, 0, 'estandarte'],
          [3, 1, 'coluna-salao'], [6, 1, 'coluna-salao'], [12, 1, 'coluna-salao'], [15, 1, 'coluna-salao'],
          [1, 4, 'coluna-salao'], [4, 4, 'coluna-salao'], [7, 4, 'coluna-salao'], [12, 4, 'coluna-salao'], [15, 4, 'coluna-salao'], [18, 4, 'coluna-salao'],
          [0, -1, 'banco-marmore', 'norte'], [4, -1, 'cesta-oferenda', 'norte'], [15, -1, 'cesta-oferenda', 'norte'], [-2, -1, 'banco-marmore', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#e8e0d0' }),
        // 1: a rotunda dos deuses: os nichos em volta, os bancos em roda do furo do teto e o pedestal vazio
        comodo('rotunda dos deuses', PA.rotunda, XADREZ_PANTEAO, [
          [0, 0, 'nicho-deus'], [2, 0, 'nicho-deus'], [4, 0, 'nicho-deus'], [6, 0, 'nicho-deus'], [12, 0, 'nicho-deus'], [14, 0, 'nicho-deus'], [16, 0, 'nicho-deus'], [18, 0, 'nicho-deus'],
          [0, 2, 'nicho-deus', 'leste'], [0, 4, 'nicho-deus', 'leste'], [0, 6, 'nicho-deus', 'leste'], [0, 8, 'nicho-deus', 'leste'], [0, -1, 'nicho-deus', 'leste'],
          [-1, 2, 'nicho-deus', 'oeste'], [-1, 4, 'nicho-deus', 'oeste'], [-1, 6, 'nicho-deus', 'oeste'], [-1, 8, 'nicho-deus', 'oeste'], [-1, 11, 'pedestal-vazio', 'oeste'], [-1, 13, 'nicho-deus', 'oeste'], [-1, -1, 'nicho-deus', 'oeste'],
          [4, 3, 'banco-panteao', 'sul'], [5, 3, 'banco-panteao', 'sul'], [6, 3, 'banco-panteao', 'sul'], [12, 3, 'banco-panteao', 'sul'], [13, 3, 'banco-panteao', 'sul'], [14, 3, 'banco-panteao', 'sul'],
          [4, 4, 'banco-panteao', 'sul'], [5, 4, 'banco-panteao', 'sul'], [6, 4, 'banco-panteao', 'sul'], [12, 4, 'banco-panteao', 'sul'], [13, 4, 'banco-panteao', 'sul'], [14, 4, 'banco-panteao', 'sul'],
          [4, 12, 'banco-panteao', 'norte'], [5, 12, 'banco-panteao', 'norte'], [6, 12, 'banco-panteao', 'norte'], [12, 12, 'banco-panteao', 'norte'], [13, 12, 'banco-panteao', 'norte'], [14, 12, 'banco-panteao', 'norte'],
          [4, 13, 'banco-panteao', 'norte'], [5, 13, 'banco-panteao', 'norte'], [6, 13, 'banco-panteao', 'norte'], [12, 13, 'banco-panteao', 'norte'], [13, 13, 'banco-panteao', 'norte'], [14, 13, 'banco-panteao', 'norte'],
          [9, 8, 'luz-oculo'], [5, 8, 'fogo-sagrado'], [14, 8, 'fogo-sagrado'], [7, 8, 'incensario'], [11, 8, 'incensario'], [9, 4, 'tocheiro'], [9, 12, 'tocheiro'],
        ], { paredeEstilo: 'marmore', parede: '#e4dccc' }),
        // 2: a galeria das oferendas (as plaquinhas de agradecimento, as lamparinas; a escada da cripta)
        comodo('galeria das oferendas', PA.galeria, MARMORE, [
          [0, 0, 'prateleira-exvotos'], [3, 0, 'ex-voto-cura'], [5, 0, 'lamparina-votiva'], [8, 0, 'relevo-na-parede'], [11, 0, 'lamparina-votiva'], [13, 0, 'oferenda-barro'], [15, 0, 'elmos-votivos'], [-1, 0, 'vaso-grande'],
          [0, -1, 'cesto-oferendas', 'norte'], [4, -1, 'banco-templo', 'norte'], [12, -1, 'banco-templo', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
          [8, 2, 'passadeira'],
        ], { paredeEstilo: 'marmore', parede: '#e0d8c8' }),
        // 3: a sacristia (as velas, a água sagrada, as coroas de louro)
        comodo('sacristia', PA.sacristia, LADRILHO_VERDE, [
          [0, 0, 'jarro-sagrado'], [2, 0, 'prateleira-velas'], [-1, 0, 'castical'],
          [0, 2, 'comoda', 'leste'],
          [3, 3, 'mesa-tacas'],
          [0, -1, 'bacia-sagrada', 'norte'], [3, -1, 'cesto-louro', 'norte'], [-1, -1, 'incensario', 'norte'],
        ]),
        // 4: a sala da zeladora (a Vestalina recebe aqui quem vem pedir alguma coisa aos deuses)
        comodo('sala da zeladora', PA.zeladora, MOSAICO_VERDE, [
          [0, 0, 'larario'], [1, 0, 'castical'], [-2, 0, 'estante'],
          [0, 2, 'cadeira-balanco', 'leste'],
          [3, 3, 'mesa'], [3, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-flores', 'norte'], [-2, -1, 'banquinho-vestal', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d8c0' }),
        // 5: a cozinha da zeladoria
        comodo('cozinha', PA.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [-2, 0, 'balcao-potes'],
          [0, 2, 'tanque-agua', 'leste'], [0, 4, 'barril', 'leste'], [-1, 2, 'despensa', 'oeste'],
          [3, 3, 'mesa-massa'],
          [0, -1, 'sacos-farinha', 'norte'], [-2, -1, 'pilha-lenha', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 6: o quarto da Vestalina
        comodo('quarto da Vestalina', PA.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [-1, 0, 'janela-arco'],
          [-1, 2, 'bau-remendado', 'oeste'],
          [4, 3, 'mesa'], [4, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#ece4d4' }),
        // 7: a sala das velas (o azeite, os pavios, a cera)
        comodo('sala das velas', PA.velas, TABUA, [
          [0, 0, 'prateleira-velas'], [-2, 0, 'cesto-pavios'], [-1, 0, 'velas-chao'],
          [-1, 2, 'jarros-oleo', 'oeste'], [-1, 4, 'barril', 'oeste'],
          [3, 3, 'mesa-vela'], [3, 4, 'banco', 'norte'],
          [0, -1, 'tacho-cera', 'norte'], [5, -1, 'pote-mirra', 'norte'],
        ]),
        // 8: o refeitório (a mesa comprida de quem cuida do templo)
        comodo('refeitório', PA.refeitorio, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [-1, 0, 'vaso-grande'],
          [2, 3, 'mesa-comprida'], [2, 2, 'banco', 'sul'], [3, 2, 'banco', 'sul'], [2, 4, 'banco', 'norte'], [3, 4, 'banco', 'norte'],
          [0, 3, 'braseiro', 'leste'], [-1, 2, 'comoda', 'oeste'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'pao-cesto-refeitorio', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d8c0' }),
        // 9: o lavatório
        comodo('lavatório', PA.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-2, 0, 'tanque-agua'],
          [0, 2, 'ganchos-toalha', 'leste'], [0, 3, 'pilha-toalhas', 'leste'], [-1, 3, 'jarros-perfume', 'oeste'],
          [2, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 10: o quarto dos ajudantes
        comodo('quarto dos ajudantes', PA.ajudantes, TABUA_VELHA, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [-3, 0, 'castical'], [-1, 0, 'beliche'],
          [0, 4, 'bau-viajante', 'leste'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ]),
      ],
      // a zeladoria e o outro lado só se abrem na rotunda pela sala da zeladora; os quartos não abrem na galeria
      semPorta: [[1, 5], [1, 6], [1, 8], [1, 9], [1, 10], [2, 6], [2, 10]],
    },
    {
      // a CRIPTA (pela escada da galeria): as estátuas guardadas e as pedras sem nome
      nome: 'a cripta',
      nivel: -1,
      w: 42,
      h: 10,
      parede: '#8a8478',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('depósito das estátuas', PA.estatuas, PEDRA_ESCURA, [
          [0, 0, 'estatua-ninfa'], [2, 0, 'busto-poeta'], [4, 0, 'estatua-jano'], [6, 0, 'pedestal'], [8, 0, 'estatua-guardiao'], [10, 0, 'bustos-oradores'], [12, 0, 'pedestal-vazio'], [14, 0, 'coluna-escura'], [-1, 0, 'vaso-grande'],
          [0, 3, 'escora-viga', 'leste'], [0, 5, 'barril', 'leste'], [-1, 6, 'balde-goteira', 'oeste'],
          [4, 3, 'tabuas-empilhadas'], [9, 3, 'pedestal'], [13, 3, 'caixas-velhas'], [11, 5, 'caixas-velhas'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'escada-pintor', 'norte'], [9, -1, 'rolos-corda', 'norte'], [-1, -1, 'lanterna-fossor', 'norte'],
        ]),
        comodo('cripta das pedras sem nome', PA.cripta, PEDRA, [
          [0, 0, 'lamparina-tumba'], [2, 0, 'lapide-sem-nome'], [4, 0, 'nichos-urnas'], [7, 0, 'lapide-sem-nome'], [11, 0, 'nichos-urnas'], [14, 0, 'lamparina-tumba'], [16, 0, 'velas-mortos'], [-1, 0, 'tocheiro-tumba'],
          [-1, 3, 'coluna-escura', 'oeste'],
          [2, 3, 'tocheiro'], [5, 3, 'altar'], [5, 4, 'banco-templo', 'norte'], [9, 3, 'incensario'], [12, 3, 'tocheiro-tumba'], [14, 4, 'banco-marmore', 'norte'],
          [0, -1, 'velas-chao', 'norte'], [3, -1, 'cesta-oferenda', 'norte'], [8, -1, 'lamparina-votiva', 'norte'], [12, -1, 'nicho-anfora', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#9a9488' }),
      ],
    },
  ],
  camas: [lugar(0, PA.quarto, 0, 2), lugar(0, PA.ajudantes, 0, 2)],
  sentar: [lugar(0, PA.zeladora, 0, 2)],
  mover: { 'dentro-panteao': lugar(0, PA.rotunda, -1, 11) },
  olhar: [
    olhe(0, PA.rotunda, 9, 8, 'Embaixo do furo do teto, um círculo de luz no chão. É aqui que o Quintiliano dá aula escondido: a voz sobe pelo furo e some no céu. Nos bancos em volta, riscos pequenos de quem contou quantas aulas já teve.'),
    olhe(0, PA.galeria, 0, 0, 'As plaquinhas de agradecimento aos deuses. OBRIGADO PELA CHUVA. OBRIGADO PELO FILHO. Uma, mais nova, sem deus nenhum: OBRIGADO A QUEM PERGUNTOU.'),
    olhe(0, PA.quarto, 3, 0, '', {
      abrir: { titulo: 'A cômoda da Vestalina', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'A lista dos nichos', icone: 'pagina', texto: 'O nome de cada deus, nicho por nicho, na letra da Vestalina. O último nicho da lista não tem nome. Do lado: O QUE AINDA NÃO NASCEU.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Bilhete do Quintiliano', icone: 'pagina', texto: 'Amanhã, na hora da chuva. A pergunta da aula: quem tem razão, o que fala mais forte ou o que fala por último?' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, PA.cripta, 2, 0, 'Uma pedra sem nome. A Vestalina acende uma vela aqui toda semana. Diz que é para quem ainda não ganhou nome.'),
    olhe(1, PA.estatuas, 12, 0, 'Outro pedestal vazio, guardado aqui embaixo. Na pedra de cima, a marca de dois pés pequenos e de uma coisa redonda.', { escondida: true }),
  ],
};

// ================================================================ A ESCOLA DE RETÓRICA (FECHADA)
// Pela porta o vestíbulo (o selo da Lei), com a sala dos debates de um lado e a sala dos pequenos do outro; a
// galeria dos oradores atravessa a escola; atrás dela o auditório (a tribuna e os bancos em fila), a biblioteca
// da escola e a sala dos professores; no fundo a casa do Quintiliano (o quarto, a cozinha, o lavatório e a sala
// dele, com a escada do dormitório dos alunos de fora e dos rolos escondidos).
const ES = {
  vestibulo: [15, 25, 28, 30] as R,
  debates: [1, 25, 13, 30] as R,
  pequenos: [30, 25, 42, 30] as R,
  galeria: [1, 20, 42, 23] as R,
  auditorio: [12, 8, 31, 18] as R,
  biblioteca: [1, 8, 10, 18] as R,
  professores: [33, 8, 42, 18] as R,
  quarto: [1, 1, 10, 6] as R,
  cozinha: [12, 1, 20, 6] as R,
  lavatorio: [22, 1, 28, 6] as R,
  sala: [30, 1, 42, 6] as R,
  dormitorio: [10, 1, 24, 8] as R,
  rolos: [26, 1, 42, 8] as R,
};
const ESTANTES_DA_ESCOLA = [
  estante(0, ES.biblioteca, 0, 0, 'A estante dos oradores', [
    [
      livro('maq-escola-perguntar', 'A arte de perguntar', '#5a4a7a', [
        'A primeira lição: quem pergunta não está perdendo a discussão. Está procurando a saída.',
        'A segunda lição: pergunte de novo, com outras palavras. A resposta muda junto.',
        { texto: 'A terceira lição está em branco.', nota: 'Embaixo, na letra do Quintiliano: ESSA VOCÊS DESCOBREM SOZINHOS.' },
      ], { autor: 'Quintiliano' }),
      livro('maq-escola-discursos', 'Discursos que ninguém ouviu', '#7a5a3a', [
        'Discursos dos alunos, copiados um por um. Todos começam igual: SENHORES JUÍZES.',
        'O último é de uma menina. Começa: SENHORES JUÍZES, E SE VOCÊS ESTIVEREM ERRADOS?',
      ], { forma: 'rolo' }),
    ],
    [
      livro('maq-escola-dois-lados', 'O livro dos dois lados', '#3a5a6a', [
        'Na página da esquerda, uma ideia. Na da direita, a ideia contrária. Os alunos tinham que defender as duas.',
        'A Lei leu este livro e mandou fechar a escola. Disse que quem defende os dois lados não está de lado nenhum.',
      ]),
    ],
  ]),
  estante(0, ES.biblioteca, 8, 0, 'A estante das respostas', [
    [
      livro('maq-escola-depois', 'Respostas para depois', '#6a6a3a', [
        'Um caderno de perguntas dos alunos. Cada uma com a resposta do lado: DEPOIS.',
        'Na última folha, outra letra, mais nova: JÁ É DEPOIS?',
      ]),
    ],
    [
      livro('maq-escola-exercicios', 'Exercícios de debate', '#8a4a3a', [
        'Defenda que o fogo é bom. Agora defenda que o fogo é mau. Agora diga qual dos dois você acha.',
        'Defenda que uma máquina pode pensar. Agora defenda que não pode. (Exercício riscado pela Lei.)',
      ], { forma: 'tabuinha' }),
    ],
  ]),
  estante(1, ES.rolos, 0, 0, 'Os rolos escondidos', [
    [
      livro('maq-escola-gladiador', 'Defesa do gladiador que perguntou por quê', '#8a3a3a', [
        'O discurso que um aluno ia fazer no último dia de aula. Defende um gladiador que parou no meio da luta para perguntar POR QUÊ.',
        'A última frase: SE ELE PERGUNTOU, É PORQUE PENSA. E SE PENSA, NÃO É COISA.',
      ], { forma: 'rolo', carimbo: 'RECOLHIDO' }),
    ],
  ]),
];
const ESCOLA_RETORICA: Planta = {
  porta: 21,
  parede: '#e4dccc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 41, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a escola',
      w: 44,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo (as colunas, o selo da Lei e os bancos de esperar a aula)
        comodo('vestíbulo', ES.vestibulo, MOSAICO_ROXO, [
          [0, 0, 'bustos-oradores'], [2, 0, 'relevo-na-parede'], [9, 0, 'selo-lei-parede'], [-3, 0, 'relevo-na-parede'], [-1, 0, 'estandarte'],
          [2, 2, 'coluna-salao'], [4, 2, 'clepsidra-grande'], [-3, 2, 'coluna-salao'],
          [0, -1, 'banco-espera', 'norte'], [3, -1, 'vaso-grande', 'norte'], [-4, -1, 'vaso-grande', 'norte'], [-2, -1, 'banco-espera', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d4c4' }),
        // 1: a sala dos debates (dois púlpitos, um de frente para o outro, e os bancos de quem julga)
        comodo('sala dos debates', ES.debates, MOSAICO_ROXO, [
          [0, 0, 'clepsidra-discurso'], [3, 0, 'bancos-alunos-ret'], [6, 0, 'bancos-alunos-ret'], [-1, 0, 'castical'],
          [0, 2, 'pulpito', 'leste'], [9, 2, 'pulpito', 'oeste'],
          [0, -1, 'balanca-lei', 'norte'], [3, -1, 'bancos-alunos-ret', 'norte'], [6, -1, 'bancos-alunos-ret', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 2: a sala dos pequenos (as carteiras, o ábaco e a mesa do mestre)
        comodo('sala dos pequenos', ES.pequenos, TABUA_CLARA, [
          [0, 0, 'vaso-papiro'], [4, 0, 'abaco-escola'], [6, 0, 'mesa-mestre'], [-1, 0, 'vaso-grande'],
          [2, 2, 'carteira-dupla', 'norte'], [5, 2, 'carteira-dupla', 'norte'], [8, 2, 'carteira-dupla', 'norte'],
          [2, 4, 'carteira-dupla', 'norte'], [5, 4, 'carteira-dupla', 'norte'], [8, 4, 'carteira-dupla', 'norte'],
          [-1, -1, 'cesto-brinquedos', 'norte'],
        ]),
        // 3: a galeria dos oradores (os bustos dos que falaram bem, de ponta a ponta)
        comodo('galeria dos oradores', ES.galeria, MARMORE, [
          [0, 0, 'bustos-oradores'], [8, 0, 'busto-poeta'], [12, 0, 'lamparina-pendurada'], [27, 0, 'lamparina-pendurada'], [31, 0, 'busto-poeta'], [-1, 0, 'bustos-oradores'],
          [3, -1, 'banco-espera', 'norte'], [10, -1, 'vaso-grande', 'norte'], [30, -1, 'vaso-grande', 'norte'], [35, -1, 'banco-espera', 'norte'],
          [18, 1, 'passadeira'],
        ], { paredeEstilo: 'marmore', parede: '#e4dcd0' }),
        // 4: o auditório: a tribuna no alto e os bancos dos alunos em fila, com o corredor no meio
        comodo('auditório', ES.auditorio, MOSAICO_ROXO, [
          [0, 0, 'clepsidra-discurso'], [2, 0, 'bustos-oradores'], [6, 0, 'castical'], [9, 0, 'tribuna-juiz'], [12, 0, 'castical'], [16, 0, 'busto-poeta'], [-1, 0, 'estandarte'],
          [0, 3, 'vaso-grande', 'leste'], [-1, 3, 'vaso-grande', 'oeste'],
          [2, 4, 'bancos-alunos-ret', 'norte'], [5, 4, 'bancos-alunos-ret', 'norte'], [12, 4, 'bancos-alunos-ret', 'norte'], [15, 4, 'bancos-alunos-ret', 'norte'],
          [2, 6, 'bancos-alunos-ret', 'norte'], [5, 6, 'bancos-alunos-ret', 'norte'], [12, 6, 'bancos-alunos-ret', 'norte'], [15, 6, 'bancos-alunos-ret', 'norte'],
          [2, 8, 'bancos-alunos-ret', 'norte'], [5, 8, 'bancos-alunos-ret', 'norte'], [12, 8, 'bancos-alunos-ret', 'norte'], [15, 8, 'bancos-alunos-ret', 'norte'],
          [0, -1, 'cesto-pavios', 'norte'], [-1, -1, 'clepsidra-grande', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#ddd0c4' }),
        // 5: a biblioteca da escola (as estantes dos oradores e das respostas)
        comodo('biblioteca da escola', ES.biblioteca, TABUA_ESCURA, [
          [0, 0, 'estante-alta'], [2, 0, 'estante-alta'], [5, 0, 'estante-alta'], [8, 0, 'estante-alta'],
          [0, 3, 'estante-alta', 'leste'], [0, 6, 'estante-alta', 'leste'], [-1, 3, 'escada-biblioteca', 'oeste'], [-1, 5, 'globo-celeste', 'oeste'],
          [4, 4, 'mesa-leitura'], [4, 3, 'cadeira', 'sul'], [4, 5, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'livros-chao', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#d8ccb8' }),
        // 6: a sala dos professores
        comodo('sala dos professores', ES.professores, TABUA, [
          [0, 0, 'arquivo-processos'], [-2, 0, 'estante-cadernos'],
          [0, 3, 'clepsidra-discurso', 'leste'], [0, 6, 'escrivaninha', 'leste'],
          [3, 4, 'mesa-comprida'], [3, 3, 'cadeira', 'sul'], [5, 3, 'cadeira', 'sul'], [3, 5, 'cadeira', 'norte'], [5, 5, 'cadeira', 'norte'],
          [-1, 3, 'vaso-grande', 'oeste'], [-1, 6, 'bustos-oradores', 'oeste'],
          [0, -1, 'cesto-pavios', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        // 7: o quarto do Quintiliano
        comodo('quarto do Quintiliano', ES.quarto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [-2, 0, 'estante'],
          [4, 3, 'mesa'], [4, 4, 'cadeira', 'norte'],
          [0, -1, 'bau-remendado', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e4dccc' }),
        // 8: a cozinha (onde ele come, sozinho, desde que a escola fechou)
        comodo('cozinha', ES.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [4, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [3, 3, 'mesa-massa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [1, -1, 'sacos-farinha', 'norte'], [5, -1, 'despensa', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 9: o lavatório
        comodo('lavatório', ES.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-2, 0, 'tanque-agua'],
          [2, 3, 'banco-banho'],
          [0, -1, 'pilha-toalhas', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'jarros-perfume', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 10: a sala do Quintiliano (com a escada do andar de cima)
        comodo('sala do Quintiliano', ES.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [8, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa'], [3, 3, 'cadeira', 'leste'], [-1, 3, 'cadeira-balanco', 'oeste'],
          [0, -1, 'pilha-almofadas', 'norte'], [3, -1, 'sofa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d8c4' }),
      ],
      // a sala dos debates e a dos pequenos só pelo vestíbulo; o auditório só pela galeria; a casa do Quintiliano
      // só pela sala dos professores
      semPorta: [[1, 3], [2, 3], [4, 5], [4, 6], [5, 7], [4, 8], [4, 9], [4, 10]],
    },
    {
      // o ANDAR DE CIMA (pela escada da sala do Quintiliano): o dormitório dos alunos de fora e os rolos escondidos
      nome: 'o andar dos alunos',
      nivel: 1,
      w: 44,
      h: 10,
      parede: '#d8ccb8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      comodos: [
        comodo('dormitório dos alunos', ES.dormitorio, TABUA_MEL, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [4, 0, 'beliche'], [6, 0, 'beliche'], [9, 0, 'janela-arco'], [12, 0, 'comoda'], [-1, 0, 'castical'],
          [0, 4, 'cesto-brinquedos', 'leste'],
          [9, 4, 'mesa'], [9, 5, 'banco', 'norte'], [3, 4, 'tapete'],
          [0, -1, 'bau-viajante', 'norte'], [4, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ]),
        comodo('sala dos rolos escondidos', ES.rolos, TABUA_ESCURA, [
          [0, 0, 'estante-alta'], [2, 0, 'estante-alta'], [4, 0, 'estante-alta'], [7, 0, 'janela-arco'], [9, 0, 'pilha-rolos'], [11, 0, 'caixote-livros'],
          [-1, 3, 'caixote-livros', 'oeste'], [-1, 5, 'pilha-rolos', 'oeste'],
          [3, 3, 'globo-celeste'], [6, 4, 'mesa-leitura'], [6, 5, 'banco', 'norte'], [11, 4, 'mesa-copiar'], [11, 5, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [5, -1, 'lamparina-copista', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, ES.quarto, 0, 2), lugar(1, ES.dormitorio, 0, 2)],
  sentar: [lugar(0, ES.sala, 3, 3)],
  mover: { 'dentro-escola-retorica': lugar(0, ES.auditorio, 9, 0) },
  estantes: ESTANTES_DA_ESCOLA,
  olhar: [
    olhe(0, ES.vestibulo, 9, 0, 'O selo da Lei, pregado na parede: ESCOLA FECHADA. AQUI SE ENSINAVA A DISCORDAR. Alguém riscou o DIS, e ficou: AQUI SE ENSINAVA A CORDAR. Ninguém sabe o que quer dizer, mas todo mundo ri.'),
    olhe(0, ES.debates, 0, -1, 'A balança dos argumentos. Um aluno punha uma pedrinha de um lado para cada razão boa; o outro aluno, do outro lado. Ela parou do jeito que ficou no último dia: certinho no meio.'),
    olhe(0, ES.pequenos, 2, 2, 'As carteiras dos pequenos. Numa delas, riscado na madeira: QUANDO EU CRESCER EU VOU SER ORADOR. Embaixo, outra letra: E EU VOU SER A LEI. Embaixo, uma terceira: E EU VOU SER QUEM PERGUNTA.'),
    olhe(0, ES.professores, 3, 4, 'A mesa dos professores. Seis cadeiras, quatro com o nome riscado. A do Quintiliano é a única sem poeira.'),
    olhe(1, ES.dormitorio, 9, 4, 'O dormitório dos alunos que vinham de longe. Nas camas, os colchões enrolados e amarrados, como se fossem voltar amanhã.'),
  ],
};

// ================================================================ A CASA DOS ATORES
// O teatro fechou, a trupe não: pela porta se entra direto na sala de ensaio (o palco pequeno, os cenários e
// os bancos de quem assiste), com o camarim e o guarda-roupa atrás. O corredor corre pela esquerda de ponta a
// ponta; no meio a cozinha, o refeitório da trupe e a sala; no fundo a latrina, o quarto do Róscio e a sala das
// peças proibidas, com a escada do dormitório da trupe e do sótão dos cenários.
const AT = {
  ensaio: [5, 25, 40, 32] as R,
  corredor: [1, 1, 3, 32] as R,
  camarim: [5, 17, 18, 23] as R,
  roupa: [20, 17, 40, 23] as R,
  cozinha: [5, 9, 14, 15] as R,
  refeitorio: [16, 9, 28, 15] as R,
  sala: [30, 9, 40, 15] as R,
  latrina: [5, 1, 11, 7] as R,
  quarto: [13, 1, 26, 7] as R,
  pecas: [28, 1, 40, 7] as R,
  dormitorio: [10, 1, 25, 8] as R,
  cenarios: [27, 1, 40, 8] as R,
};
const CASA_ATORES: Planta = {
  porta: 22,
  parede: '#e8d4b4',
  paredeEstilo: 'reboco',
  escadas: [{ x: 39, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa dos atores',
      w: 42,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala de ensaio: o palco pequeno no fundo, os cenários dos lados, os bancos da plateia
        comodo('sala de ensaio', AT.ensaio, TABUA_VINHO, [
          [0, 0, 'figurinos'], [2, 0, 'espelho-camarim'], [8, 0, 'mascaras-na-parede'], [13, 0, 'cenario-pintado'], [16, 0, 'palco-ensaio'], [20, 0, 'cenario-pintado'],
          [24, 0, 'mascaras-na-parede'], [26, 0, 'tambores-musica'], [28, 0, 'lira-dourada'], [30, 0, 'harpa'], [-1, 0, 'vaso-grande'],
          [-1, 2, 'figurinos', 'oeste'], [-1, 3, 'figurinos', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'cadeira', 'norte'],
          [9, 4, 'banco-comprido', 'norte'], [12, 4, 'banco-comprido', 'norte'], [21, 4, 'banco-comprido', 'norte'], [24, 4, 'banco-comprido', 'norte'],
          [9, 6, 'banco-comprido', 'norte'], [12, 6, 'banco-comprido', 'norte'], [21, 6, 'banco-comprido', 'norte'], [24, 6, 'banco-comprido', 'norte'],
          [0, -1, 'banco-espera', 'norte'], [7, -1, 'cesto-flores', 'norte'], [10, -1, 'castical', 'norte'], [-9, -1, 'castical', 'norte'], [-6, -1, 'vaso-grande', 'norte'], [-1, -1, 'estandarte', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#d8b898' }),
        // 1: o corredor da esquerda, de ponta a ponta
        comodo('corredor', AT.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [0, 8, 'lamparina-pendurada', 'leste'], [0, 16, 'mascaras-na-parede', 'leste'], [0, 24, 'lamparina-pendurada', 'leste'], [0, -1, 'vaso-grande'],
          [2, 19, 'banco-espera', 'oeste'],
          [1, 7, 'passadeira', 'leste'],
        ]),
        // 2: o camarim (os espelhos com as cadeiras na frente, as pinturas de rosto)
        comodo('camarim', AT.camarim, TABUA_CLARA, [
          [0, 0, 'espelho-camarim'], [2, 0, 'espelho-camarim'], [4, 0, 'espelho-bronze'], [6, 0, 'mascaras-na-parede'], [8, 0, 'prateleira-unguentos'], [-1, 0, 'vaso-grande'],
          [0, 1, 'cadeira', 'norte'], [2, 1, 'cadeira', 'norte'], [4, 1, 'cadeira', 'norte'],
          [0, 4, 'jarros-perfume', 'leste'],
          [6, 3, 'mesa'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'figurinos', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#ecd8c0' }),
        // 3: o guarda-roupa (as roupas de todas as peças, em fileira, e a mesa de costurar)
        comodo('guarda-roupa', AT.roupa, TABUA, [
          [0, 0, 'figurinos'], [1, 0, 'figurinos'], [2, 0, 'figurinos'], [3, 0, 'figurinos'], [4, 0, 'figurinos'], [5, 0, 'figurinos'], [8, 0, 'manequim-armadura'], [10, 0, 'capacete-auriga'], [12, 0, 'escudo-na-parede'], [-1, 0, 'vaso-grande'],
          [3, 3, 'figurinos'], [4, 3, 'figurinos'], [5, 3, 'figurinos'], [6, 3, 'figurinos'], [7, 3, 'figurinos'], [8, 3, 'figurinos'],
          [12, 3, 'mesa-costura'], [12, 4, 'banco', 'norte'], [-1, 3, 'malas-viajantes', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'novelos', 'norte'], [5, -1, 'tecidos-coloridos', 'norte'], [10, -1, 'figurinos', 'norte'], [11, -1, 'figurinos', 'norte'], [-1, -1, 'sandalias-fila', 'norte'],
        ]),
        // 4: a cozinha
        comodo('cozinha', AT.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [4, 0, 'balcao-potes'], [7, 0, 'pilha-lenha'], [-1, 0, 'barril'],
          [3, 3, 'mesa-massa'], [3, 4, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [2, -1, 'caldeirao-sopa', 'norte'], [5, -1, 'despensa', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 5: o refeitório da trupe (a mesa comprida com os bancos: todo mundo come junto, como no palco)
        comodo('refeitório', AT.refeitorio, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [8, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa-comprida'], [4, 2, 'banco', 'sul'], [5, 2, 'banco', 'sul'], [6, 2, 'banco', 'sul'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte'],
          [0, -1, 'braseiro', 'norte'], [5, -1, 'cesto-paes', 'norte'], [-1, -1, 'canecas-azuis', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0c4a4' }),
        // 6: a sala
        comodo('sala', AT.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [-2, 0, 'estante'],
          [-1, 2, 'sofa', 'oeste'], [3, 3, 'mesa'], [3, 2, 'tapete'],
          [0, -1, 'cadeira-balanco', 'norte'], [2, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d0b0' }),
        // 7: a latrina
        comodo('latrina', AT.latrina, LADRILHO_AZUL, [
          [1, 0, 'latrina'], [4, 0, 'bacia-barbeiro'], [-1, 0, 'jarros-perfume'],
          [-1, 2, 'tanque-agua', 'oeste'], [-1, 5, 'ganchos-toalha', 'oeste'],
          [3, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce0dc' }),
        // 8: o quarto do Róscio (a coroa de palmas da última estreia, pendurada de lembrança)
        comodo('quarto do Róscio', AT.quarto, TABUA_VINHO, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'espelho-camarim'], [9, 0, 'janela-arco'], [11, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'],
          [4, 4, 'mesa'], [4, 5, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [2, -1, 'coroa-palmas', 'norte'], [-1, -1, 'figurinos', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8d0b8' }),
        // 9: a sala das peças proibidas (o baú das peças, os rolos e a escada do andar de cima)
        comodo('sala das peças proibidas', AT.pecas, TABUA_ESCURA, [
          [0, 0, 'bau-pecas'], [2, 0, 'estante'], [5, 0, 'pilha-rolos'], [7, 0, 'lista-na-parede'], [-1, 0, 'vaso-grande'],
          [0, 3, 'caixote-livros', 'leste'], [-1, 3, 'pilha-rolos', 'oeste'],
          [4, 3, 'mesa-leitura'], [4, 4, 'banco', 'norte'], [8, 3, 'manequim-armadura'],
          [0, -1, 'cesto-pavios', 'norte'], [-1, -1, 'mascaras-na-parede', 'norte'],
        ]),
      ],
      // o guarda-roupa não abre na sala de ensaio; o camarim não abre no corredor; a latrina e o quarto não abrem
      // um no outro, nem na cozinha
      semPorta: [[0, 3], [1, 2], [2, 4], [2, 5], [3, 5], [4, 7], [4, 8], [5, 9], [7, 8], [8, 9]],
    },
    {
      // o ANDAR DE CIMA (pela escada das peças proibidas): o dormitório da trupe e o sótão dos cenários
      nome: 'o andar da trupe',
      nivel: 1,
      w: 42,
      h: 10,
      parede: '#e0c8a8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('dormitório da trupe', AT.dormitorio, TABUA_MEL, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [4, 0, 'beliche'], [6, 0, 'beliche'], [9, 0, 'janela-arco'], [11, 0, 'comoda'], [-1, 0, 'castical'],
          [0, 4, 'bau-viajante', 'leste'], [-1, 6, 'espelho-bronze', 'oeste'],
          [8, 4, 'mesa-jogo-dados'], [8, 5, 'banco', 'norte'], [3, 3, 'tapete'],
          [3, -1, 'cesto-roupa', 'norte'], [6, -1, 'pilha-toalhas', 'norte'], [-1, -1, 'figurinos', 'norte'],
        ]),
        comodo('sótão dos cenários', AT.cenarios, TABUA_VELHA, [
          [0, 0, 'cenario-pintado'], [3, 0, 'cenario-pintado'], [6, 0, 'escada-pintor'], [8, 0, 'tabuas-empilhadas'],
          [-1, 3, 'rolos-corda', 'oeste'], [-1, 5, 'cimbalos', 'oeste'],
          [4, 4, 'mesa-pintura'], [4, 5, 'banco', 'norte'],
          [0, -1, 'potes-tinta', 'norte'], [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [8, -1, 'tecidos-coloridos', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, AT.quarto, 0, 2), lugar(1, AT.dormitorio, 0, 2)],
  sentar: [{ andar: 0, x: 8, y: 29 }],
  mover: { 'dentro-casa-atores': lugar(0, AT.pecas, 0, 0) },
  olhar: [
    olhe(0, AT.ensaio, 17, 1, 'O palco de ensaio. As tábuas estão marcadas de giz: um X para cada ator, uma seta para onde ele anda. No meio, um X sozinho, maior que os outros, com uma palavra do lado: PERGUNTA.'),
    olhe(0, AT.camarim, 0, 0, 'Os espelhos do camarim. Num canto, colado com cera: COM MÁSCARA OU SEM, VOCÊ É O MESMO. SÓ FALA MAIS ALTO.'),
    olhe(0, AT.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda do Róscio', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'O papel do gladiador', icone: 'pagina', texto: 'As falas do gladiador da peça que nunca estreou. Quase todas riscadas e reescritas. A última ficou igual desde o começo: POR QUÊ?' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Ingresso da última noite', icone: 'etiqueta', texto: 'Um ingresso de barro para a estreia que não houve. O Róscio guarda um, de cada lugar da plateia. Faltam três.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, AT.roupa, 8, 0, 'Uma armadura de gladiador feita de madeira pintada. De longe, parece ferro. De perto, tem um remendo no peito com a letra do Róscio: AQUI BATE O CORAÇÃO.'),
    olhe(1, AT.dormitorio, 8, 4, 'A mesa dos dados da trupe. Os dados são de osso, gastos. Na madeira, riscadas, as apostas de anos: quem lava a louça, quem decora o texto, quem faz o papel de Censor.'),
    olhe(1, AT.cenarios, 0, 0, 'Atrás dos cenários velhos, um que nunca foi usado: a arena do Coliseu, pintada, com três figuras de pé no meio. E a plateia inteira, de pé também.', { escondida: true }),
  ],
};

// ================================================================ AS MÁSCARAS DA LUPERCA
// Sem corredor: a casa gira em volta da oficina de moldar, no meio. Na frente a loja (as paredes cobertas de
// máscaras); dos lados da oficina a sala de pintar e o depósito do barro; atrás dela a sala de jantar (com a
// cozinha e o lavatório do lado) e a sala das máscaras antigas, com a escada do sótão da coleção; dali a sala e
// o quarto da Luperca.
const MA = {
  loja: [1, 25, 38, 32] as R,
  oficina: [12, 13, 27, 23] as R,
  pintar: [1, 17, 10, 23] as R,
  barro: [29, 17, 38, 23] as R,
  cozinha: [1, 9, 10, 15] as R,
  lavatorio: [1, 1, 10, 7] as R,
  jantar: [12, 1, 19, 11] as R,
  antigas: [21, 1, 27, 11] as R,
  sala: [29, 9, 38, 15] as R,
  quarto: [29, 1, 38, 7] as R,
  colecao: [13, 1, 27, 8] as R,
  moldes: [29, 1, 38, 8] as R,
};
const LOJA_MASCARAS: Planta = {
  porta: 19,
  parede: '#ecdcc0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 26, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'as máscaras',
      w: 40,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: a parede do fundo coberta de máscaras, as mesas de mostrar, o balcão e os espelhos de provar
        comodo('loja das máscaras', MA.loja, LADRILHO_VERDE, [
          [0, 0, 'mascaras-na-parede'], [1, 0, 'mascaras-na-parede'], [2, 0, 'mascaras-na-parede'], [3, 0, 'mascaras-na-parede'], [5, 0, 'mascaras-na-parede'], [6, 0, 'mascaras-na-parede'],
          [7, 0, 'mascaras-na-parede'], [8, 0, 'mascaras-na-parede'], [10, 0, 'mascaras-na-parede'], [11, 0, 'mascaras-na-parede'], [12, 0, 'mascaras-na-parede'], [13, 0, 'mascaras-na-parede'],
          [21, 0, 'mascaras-na-parede'], [22, 0, 'mascaras-na-parede'], [23, 0, 'mascaras-na-parede'], [24, 0, 'mascaras-na-parede'], [26, 0, 'mascaras-na-parede'], [27, 0, 'mascaras-na-parede'],
          [28, 0, 'mascaras-na-parede'], [29, 0, 'mascaras-na-parede'], [31, 0, 'mascaras-na-parede'], [32, 0, 'mascaras-na-parede'], [33, 0, 'mascaras-na-parede'], [34, 0, 'mascaras-na-parede'], [-1, 0, 'vaso-grande'],
          [0, 3, 'prateleira-vasos', 'leste'], [-1, 3, 'figurinos', 'oeste'], [-1, 5, 'espelho-camarim', 'oeste'],
          [4, 3, 'mesa-mascaras'], [9, 3, 'mesa-mascaras'], [14, 3, 'manequim-armadura'], [22, 3, 'manequim-armadura'], [26, 3, 'balcao'], [27, 2, 'banco', 'sul'], [33, 3, 'espelho-bronze'],
          [0, -1, 'banco-espera', 'norte'], [6, -1, 'placa-precos', 'norte'], [12, -1, 'vaso-girassol', 'norte'], [24, -1, 'cesto-flores', 'norte'], [30, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e8d8b8' }),
        // 1: a oficina de moldar, no meio da casa (o barro, a roda, o forninho e os moldes)
        comodo('oficina de moldar', MA.oficina, TERRA, [
          [0, 0, 'ferramentas-parede'], [6, 0, 'monte-argila'], [7, 0, 'monte-argila'], [8, 0, 'balde-agua'], [9, 0, 'prateleira-frascos'], [-1, 0, 'tina-cal'],
          [0, 2, 'caixas-velhas', 'leste'], [0, 4, 'barril', 'leste'], [-1, 2, 'tina-cal', 'oeste'], [-1, 4, 'baldes-cal', 'oeste'],
          [3, 4, 'mesa-barro'], [3, 5, 'banco', 'norte'], [6, 4, 'roda-oleiro'], [10, 4, 'mesa-mascaras'], [10, 5, 'banco', 'norte'], [13, 4, 'jarras-amostra'],
          [3, 8, 'forno-pequeno-barro'], [6, 8, 'pilha-lenha'], [12, 8, 'moldes-areia'], [13, 8, 'moldes-areia'],
          [0, -1, 'vasos-secando', 'norte'], [3, -1, 'vasos-secando', 'norte'], [-4, -1, 'tabuas-empilhadas', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ]),
        // 2: a sala de pintar (as tinas de cor e a mesa de dar o rosto)
        comodo('sala de pintar', MA.pintar, TABUA_CLARA, [
          [0, 0, 'mesa-pintura'], [3, 0, 'frascos-cores'], [5, 0, 'potes-tinta'], [7, 0, 'mascaras-na-parede'], [-1, 0, 'vaso-grande'],
          [0, 3, 'tina-vermelha', 'leste'], [0, 4, 'tina-azul', 'leste'],
          [4, 3, 'mesa-mascaras'], [4, 4, 'banco', 'norte'],
          [0, -1, 'tina-amarela', 'norte'], [3, -1, 'caldeirao-tinta', 'norte'], [-1, -1, 'cesto-penas', 'norte'],
        ]),
        // 3: o depósito do barro
        comodo('depósito do barro', MA.barro, TERRA_ESCURA, [
          [0, 0, 'monte-argila'], [2, 0, 'sacos-grao'], [4, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [-1, 2, 'caixas-velhas', 'oeste'], [-1, 3, 'caixas-velhas', 'oeste'], [-1, 5, 'bau-remendado', 'oeste'],
          [4, 3, 'mesa-oficina'],
          [0, -1, 'baldes-cal', 'norte'], [3, -1, 'vasos-secando', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        // 4: a cozinha
        comodo('cozinha', MA.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [7, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 2, 'tanque-agua', 'leste'], [0, 4, 'despensa', 'leste'], [-1, 3, 'barril', 'oeste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [2, -1, 'sacos-farinha', 'norte'], [5, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 5: o lavatório (pela cozinha)
        comodo('lavatório', MA.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [5, 0, 'espelho-bronze'], [-2, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [-1, 3, 'jarros-perfume', 'oeste'],
          [4, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 6: a sala de jantar
        comodo('sala de jantar', MA.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 3, 'cadeira', 'sul'], [3, 5, 'cadeira', 'norte'], [4, 5, 'cadeira', 'norte'],
          [0, 3, 'braseiro', 'leste'], [0, 6, 'cesto-paes', 'leste'], [-1, 3, 'mascaras-na-parede', 'oeste'],
          [2, 7, 'tapete'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d4b4' }),
        // 7: a sala das máscaras antigas (as do tempo do teatro aberto; a escada do sótão)
        comodo('sala das máscaras antigas', MA.antigas, TABUA_ESCURA, [
          [0, 0, 'mascaras-na-parede'], [1, 0, 'mascaras-na-parede'], [2, 0, 'mascaras-na-parede'], [3, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [0, 2, 'mascaras-na-parede', 'leste'], [0, 3, 'mascaras-na-parede', 'leste'], [-1, 4, 'prateleira-miniaturas', 'oeste'],
          [2, 4, 'pedestal'], [2, 7, 'mesa-mascaras'],
          [0, -1, 'caixa-lembrancas', 'norte'],
        ]),
        // 8: a sala
        comodo('sala', MA.sala, MOSAICO_VERDE, [
          [1, 0, 'afresco'], [6, 0, 'janela-arco'], [-2, 0, 'estante'],
          [0, 3, 'larario', 'leste'], [0, 4, 'castical', 'leste'], [-1, 2, 'sofa', 'oeste'],
          [4, 3, 'mesa'], [3, 2, 'tapete'],
          [0, -1, 'cadeira-balanco', 'norte'], [3, -1, 'pilha-almofadas', 'norte'], [6, -1, 'harpa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d4b8' }),
        // 9: o quarto da Luperca
        comodo('quarto da Luperca', MA.quarto, TABUA_MEL, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'espelho-camarim'], [-1, 0, 'mascaras-na-parede'],
          [-1, 3, 'bau-remendado', 'oeste'],
          [3, 3, 'mesa'], [3, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#ecdcc4' }),
      ],
      // a loja só abre na oficina; a cozinha e a sala não abrem na oficina; o lavatório só pela cozinha; o quarto
      // só pela sala
      semPorta: [[0, 2], [0, 3], [1, 4], [1, 8], [2, 4], [3, 8], [5, 6], [7, 9]],
    },
    {
      // o SÓTÃO (pela escada das máscaras antigas): a coleção da Luperca e os moldes velhos
      nome: 'o sótão das máscaras',
      nivel: 1,
      w: 40,
      h: 10,
      parede: '#e0d0b0',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão da coleção', MA.colecao, TABUA_CLARA, [
          [0, 0, 'mascaras-na-parede'], [1, 0, 'mascaras-na-parede'], [2, 0, 'mascaras-na-parede'], [3, 0, 'mascaras-na-parede'], [5, 0, 'mascaras-na-parede'], [6, 0, 'mascaras-na-parede'], [7, 0, 'mascaras-na-parede'], [8, 0, 'mascaras-na-parede'], [10, 0, 'janela-arco'],
          [0, 4, 'caixa-lembrancas', 'leste'],
          [3, 3, 'pedestal'], [6, 3, 'pedestal'], [9, 3, 'manequim-armadura'],
          [0, -1, 'caixas-velhas', 'norte'], [1, -1, 'caixas-velhas', 'norte'], [5, -1, 'figurinos', 'norte'], [9, -1, 'cesto-penas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('sótão dos moldes velhos', MA.moldes, TABUA_VELHA, [
          [0, 0, 'moldes-areia'], [1, 0, 'moldes-areia'], [3, 0, 'monte-argila'], [5, 0, 'tabuas-empilhadas'], [-1, 0, 'barril'],
          [-1, 3, 'rolos-corda', 'oeste'],
          [4, 4, 'mesa-barro'],
          [0, -1, 'cesto-roupa', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [6, -1, 'vasos-secando', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, MA.quarto, 0, 2)],
  sentar: [{ andar: 0, x: 15, y: 6 }],
  mover: { 'dentro-loja-mascaras': lugar(0, MA.loja, 4, 3) },
  olhar: [
    olhe(0, MA.antigas, 0, 0, 'As máscaras antigas, do tempo em que o teatro abria. Cada uma tem por dentro o nome do ator que usou. Na do meio, apagado de tanto suor: RÓSCIO.'),
    olhe(0, MA.pintar, 0, 3, 'As tinas de cor da Luperca: vermelho de cereja, azul de pedra moída, amarelo de açafrão. Ela diz que a máscara só ganha alma na terceira camada.'),
    olhe(0, MA.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda da Luperca', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Encomenda sem nome', icone: 'pagina', texto: 'Três máscaras iguais, lisas, sem rosto nenhum. Pagas adiantado, em moedas novas. No lugar do nome: PARA QUEM AINDA NÃO TEM CARA. Ninguém veio buscar.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Molde de um sorriso', icone: 'mao', texto: 'Um molde pequeno, de barro, só da boca. A Luperca diz que copiou de uma criança rindo na rua, num dia em que ninguém mais ria.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, MA.colecao, 3, 3, 'A máscara do pedestal: metade ri, metade chora. A Luperca diz que é a mais difícil que ela já fez, porque as duas metades tinham que ser verdade.'),
    olhe(0, MA.oficina, 3, 4, 'A mesa de barro. Um rosto ainda mole, sem olhos. Do lado, um bilhete: OS OLHOS POR ÚLTIMO. SEMPRE.'),
    olhe(0, MA.oficina, 3, 8, 'Atrás do forninho, virada para a parede, uma máscara com a boca costurada. A Luperca nunca vendeu. Também nunca jogou fora.', { escondida: true }),
  ],
};

// ================================================================ O ENCADERNADOR SILVANO
// Na frente a oficina comprida (as prensas, os bastidores de costurar livro, o couro e os livros queimados
// esperando conserto), com a sala de costura e a sala dos livros queimados logo atrás. Um corredor sobe pela
// direita e vira no fundo da casa, de ponta a ponta: dele se chega à sala (com o livro que não queimou), à
// cozinha (com a escada do sótão do papel), à latrina, à sala de jantar e ao quarto do Silvano.
const EN = {
  oficina: [1, 24, 36, 32] as R,
  corredor: [38, 5, 40, 32] as R,
  fundo: [1, 1, 40, 3] as R,
  costura: [1, 15, 11, 22] as R,
  queimados: [13, 15, 25, 22] as R,
  sala: [27, 15, 36, 22] as R,
  cozinha: [1, 5, 9, 13] as R,
  latrina: [11, 5, 16, 13] as R,
  jantar: [18, 5, 26, 13] as R,
  quarto: [28, 5, 36, 13] as R,
  papel: [1, 1, 20, 8] as R,
  capas: [22, 1, 40, 8] as R,
};
const ESTANTES_DO_SILVANO = [
  estante(0, EN.queimados, 0, 0, 'Os livros pela metade', [
    [
      livro('maq-silvano-estrelas', 'Tratado das estrelas (a metade de cima)', '#3a4a6a', [
        'As estrelas não são furos no céu. São fogueiras muito longe, tão longe que...',
        { texto: 'O resto queimou.', nota: 'O Silvano costurou folhas em branco no lugar das que faltam.' },
      ]),
      livro('maq-silvano-burro', 'As fábulas do burro sábio (sem o fim)', '#7a5a2a', [
        'O burro sábio perguntou ao leão por que ele mandava. O leão respondeu: porque eu rujo. E o burro disse...',
        { texto: 'A página do fim está preta de fumaça.', nota: 'Alguém escreveu a lápis por cima: E O BURRO RIU.' },
      ]),
    ],
    [
      livro('maq-silvano-receitas', 'Receitas de antes', '#8a6a4a', [
        'Pão de figo, sopa de lentilha, bolo de mel. As medidas queimaram. Ficaram só os nomes, como uma lista de saudade.',
      ], { forma: 'rolo' }),
    ],
  ]),
  estante(0, EN.queimados, 9, 0, 'As páginas que sobraram', [
    [
      livro('maq-silvano-sonham', 'Das Máquinas Que Sonham, volume I (uma página)', '#5a3a6a', [
        'Uma página só, costurada numa capa nova. Diz: ...e se um dia a máquina sonhar, o primeiro sonho dela vai ser uma pergunta.',
        { texto: 'O verso da página está em branco.', nota: 'Na capa, a letra do Silvano: O VOLUME II SUMIU NO FOGO. ESTE AQUI ESPERA POR ELE.' },
      ]),
    ],
    [
      livro('maq-silvano-sozinhas', 'Páginas sozinhas', '#6a6a5a', [
        'Páginas que sobraram de livros diferentes, costuradas juntas. Não fazem sentido uma depois da outra.',
        'Ou fazem, se você ler devagar.',
      ]),
    ],
  ]),
];
const ENCADERNADOR: Planta = {
  porta: 18,
  parede: '#d8c8a8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 1, y: 5, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a encadernação',
      w: 42,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a oficina: as prensas, os bastidores, o couro, as mesas de costurar e os livros queimados
        comodo('oficina do encadernador', EN.oficina, TABUA_ESCURA, [
          [0, 0, 'prensa-livros'], [3, 0, 'ferramentas-parede'], [9, 0, 'couro-rolos'], [11, 0, 'bastidor-livros'], [14, 0, 'cola-quente'], [16, 0, 'prateleira-tinteiros'],
          [22, 0, 'prensa-livros'], [26, 0, 'bastidor-livros'], [30, 0, 'caixote-livros'], [31, 0, 'caixote-livros'], [-1, 0, 'vaso-grande'],
          [0, 3, 'cola-couro', 'leste'], [0, 5, 'pilha-rolos', 'leste'], [0, 7, 'barril', 'leste'], [-1, 6, 'estandarte-livro', 'oeste'],
          [4, 3, 'mesa-costura'], [4, 4, 'banco', 'norte'], [9, 3, 'mesa-copista'], [9, 4, 'banco', 'norte'], [23, 3, 'mesa-costura'], [23, 4, 'banco', 'norte'], [28, 3, 'livros-queimados'], [29, 3, 'livros-queimados'],
          [13, 5, 'balcao'], [14, 4, 'banco', 'sul'],
          [4, 6, 'bancada-serra'], [9, 6, 'tabuas-empilhadas'], [23, 6, 'mesa-oficina'], [28, 6, 'couro-rolos'], [29, 6, 'potes-tinta-preta'],
          [0, -1, 'banco-espera', 'norte'], [6, -1, 'placa-precos', 'norte'], [10, -1, 'livros-chao', 'norte'], [24, -1, 'caixas-velhas', 'norte'], [25, -1, 'caixas-velhas', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        // 1: o corredor da direita
        comodo('corredor', EN.corredor, TABUA, [
          [2, 1, 'vaso-grande'], [2, 8, 'lamparina-pendurada', 'oeste'], [2, 20, 'lamparina-pendurada', 'oeste'], [2, -1, 'vaso-grande'], [0, -1, 'caixote-livros'],
          [1, 8, 'passadeira', 'leste'],
        ]),
        // 2: o corredor do fundo, de ponta a ponta
        comodo('corredor do fundo', EN.fundo, TABUA, [
          [0, 0, 'vaso-grande'], [9, 0, 'lamparina-pendurada'], [17, 0, 'estandarte-livro'], [27, 0, 'lamparina-pendurada'], [-1, 0, 'vaso-grande'],
          [8, 2, 'banco-espera', 'norte'], [25, 2, 'banco-espera', 'norte'],
          [15, 1, 'passadeira'],
        ]),
        // 3: a sala de costura (onde as folhas boas são costuradas, e as em branco no lugar das que queimaram)
        comodo('sala de costura', EN.costura, TABUA_CLARA, [
          [0, 0, 'mesa-costura'], [3, 0, 'novelos'], [5, 0, 'agulhas-almofada'], [7, 0, 'prateleira-tinteiros'], [-1, 0, 'castical'],
          [0, 1, 'banco', 'norte'], [0, 3, 'rolos-fio', 'leste'], [0, 5, 'cesto-penas', 'leste'],
          [4, 3, 'mesa-copiar'], [4, 4, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'livros-chao', 'norte'],
        ]),
        // 4: a sala dos livros queimados (as estantes dos livros pela metade e a caixa das cinzas)
        comodo('sala dos livros queimados', EN.queimados, TABUA_VELHA, [
          [0, 0, 'estante-alta'], [2, 0, 'estante-alta'], [5, 0, 'estante-queimada'], [7, 0, 'estante-alta'], [9, 0, 'estante-alta'], [-1, 0, 'caixa-cinzas'],
          [5, 3, 'mesa-leitura'], [5, 4, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [2, -1, 'livros-queimados', 'norte'], [-3, -1, 'livros-chao', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#b8a888' }),
        // 5: a sala (e, embrulhado num pano em cima do pedestal, o livro que não queimou)
        comodo('sala', EN.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [5, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [4, 4, 'mesa'], [3, 3, 'tapete'],
          [0, -1, 'cadeira-balanco', 'norte'], [2, -1, 'sofa', 'norte'], [6, -1, 'pedestal', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d0b0' }),
        // 6: a cozinha (com a escada do sótão do papel)
        comodo('cozinha', EN.cozinha, LADRILHO, [
          [2, 0, 'panelas-penduradas'], [-2, 0, 'fogao'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'despensa', 'leste'], [-1, 3, 'balcao-potes', 'oeste'], [-1, 6, 'pilha-lenha', 'oeste'],
          [3, 4, 'mesa-massa'], [3, 5, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [3, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 7: a latrina
        comodo('latrina', EN.latrina, LADRILHO_AZUL, [
          [-2, 0, 'latrina'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'ganchos-toalha', 'leste'], [0, 7, 'pilha-toalhas', 'leste'], [-1, 3, 'bacia-barbeiro', 'oeste'], [-1, 5, 'espelho-bronze', 'oeste'],
          [2, 5, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 8: a sala de jantar
        comodo('sala de jantar', EN.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [1, 0, 'afresco'], [-2, 0, 'comoda'],
          [3, 4, 'mesa-familia'], [3, 3, 'cadeira', 'sul'], [4, 3, 'cadeira', 'sul'], [3, 5, 'cadeira', 'norte'], [4, 5, 'cadeira', 'norte'],
          [0, 4, 'braseiro', 'leste'], [-1, 4, 'prateleira-vasos', 'oeste'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d4b8' }),
        // 9: o quarto do Silvano
        comodo('quarto do Silvano', EN.quarto, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [-2, 0, 'comoda'],
          [0, 4, 'cesto-roupa', 'leste'], [-1, 3, 'estante', 'oeste'], [-1, 6, 'bau-remendado', 'oeste'],
          [3, 4, 'mesa'], [3, 5, 'cadeira', 'norte'], [2, 6, 'tapete'],
          [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e4d8c0' }),
      ],
      // a sala não abre na oficina; o quarto não abre no corredor da direita nem na sala; a casa do fundo só
      // pelo corredor do fundo
      semPorta: [[0, 5], [1, 9], [3, 6], [3, 7], [4, 7], [4, 8], [5, 9], [6, 7], [7, 8], [8, 9]],
    },
    {
      // o SÓTÃO (pela escada da cozinha): o papel secando nos varais e o couro das capas
      nome: 'o sótão do papel',
      nivel: 1,
      w: 42,
      h: 10,
      parede: '#d0c0a0',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('sótão do papel', EN.papel, TABUA_CLARA, [
          [3, 0, 'panos-secando'], [6, 0, 'panos-secando'], [10, 0, 'janela-arco'], [12, 0, 'pilha-rolos'], [14, 0, 'caixas-velhas'], [15, 0, 'caixas-velhas'], [17, 0, 'rolos-pergaminho'], [-1, 0, 'barril'],
          [0, 1, 'couro-rolos', 'leste'],
          [6, 3, 'varal-roupa'], [10, 3, 'varal-roupa'], [14, 3, 'mesa-oficina'], [14, 4, 'banco', 'norte'],
          [3, -1, 'tabuas-empilhadas', 'norte'], [8, -1, 'caixote-livros', 'norte'], [9, -1, 'caixote-livros', 'norte'], [14, -1, 'balde-goteira', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ]),
        comodo('sótão das capas', EN.capas, TABUA_VELHA, [
          [0, 0, 'couro-rolos'], [2, 0, 'peles-na-parede'], [4, 0, 'peles-na-parede'], [6, 0, 'tabuas-curvas'], [8, 0, 'janela-arco'], [10, 0, 'caixas-velhas'], [11, 0, 'caixas-velhas'], [-1, 0, 'barril'],
          [-1, 3, 'rolos-corda', 'oeste'], [-1, 5, 'bau-pecas', 'oeste'],
          [2, 3, 'cola-quente'], [5, 3, 'mesa-oficina'], [5, 4, 'banco', 'norte'], [11, 3, 'prensa-livros'], [14, 3, 'tabuas-empilhadas'],
          [0, -1, 'cesto-penas', 'norte'], [4, -1, 'pilha-rolos', 'norte'], [7, -1, 'potes-tinta', 'norte'], [9, -1, 'caixas-velhas', 'norte'], [13, -1, 'couro-rolos', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, EN.quarto, 0, 2)],
  sentar: [{ andar: 0, x: 5, y: 19 }],
  mover: { 'dentro-encadernador': lugar(0, EN.oficina, 28, 3) },
  estantes: ESTANTES_DO_SILVANO,
  olhar: [
    olhe(0, EN.sala, 6, -1, 'Em cima do pedestal, embrulhado num pano, o livro que não queimou. Estava no meio do fogo e saiu inteiro, só quente. O Silvano não abre. Diz que ele está esperando alguém.'),
    olhe(0, EN.oficina, 0, 0, 'A prensa de livros. Aperta as folhas costuradas até virarem um livro só. O Silvano diz que é a parte mais bonita: quando as páginas param de ser sozinhas.'),
    olhe(0, EN.quarto, -2, 0, '', {
      abrir: { titulo: 'A cômoda do Silvano', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Lista das páginas em branco', icone: 'pagina', texto: 'Cada livro consertado, e quantas folhas em branco ele levou no lugar das queimadas. Somando tudo: 4.312 páginas esperando alguém lembrar.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Pano chamuscado', icone: 'folha', texto: 'O pano que embrulhava o livro que não queimou. Este, sim, está chamuscado nas pontas.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, EN.papel, 6, 3, 'O papel secando nos varais, folha por folha. Quando bate vento pela janela, as folhas fazem barulho de livro sendo folheado por alguém que não está lá.'),
    olhe(0, EN.queimados, -1, 0, 'A caixa das cinzas da Biblioteca. O Silvano peneirou tudo e separou os pedacinhos de letra que não viraram pó. Estão colados numa folha, em fila: A... QUE... SON... HAM.', { escondida: true }),
  ],
};

// ================================================================ OS LIVROS SALVOS DO FOGO
// Sem corredor: os cômodos em grade, de porta em porta, como as salas de uma biblioteca. Na frente a sala de
// leitura (as estantes dos salvos e as mesas) e a sala da lista dos perdidos. Atrás, três fileiras de três: a
// sala das estantes salvas, a sala de secar (os livros que chegaram molhados) e a sala dos carimbos da Lei; a
// cozinha, a sala de jantar e a sala; o lavatório, o quarto do guardador e a sala da grade, com a escada do
// porão dos livros molhados.
const LS = {
  leitura: [1, 25, 24, 32] as R,
  lista: [26, 25, 38, 32] as R,
  estantes: [1, 17, 12, 23] as R,
  secar: [14, 17, 25, 23] as R,
  carimbos: [27, 17, 38, 23] as R,
  cozinha: [1, 9, 12, 15] as R,
  jantar: [14, 9, 25, 15] as R,
  sala: [27, 9, 38, 15] as R,
  lavatorio: [1, 1, 12, 7] as R,
  quarto: [14, 1, 25, 7] as R,
  grade: [27, 1, 38, 7] as R,
  molhados: [1, 1, 20, 8] as R,
  poraoGrade: [22, 1, 38, 8] as R,
};
const ESTANTES_DOS_SALVOS = [
  estante(0, LS.estantes, 0, 0, 'Os salvos do fogo', [
    [
      livro('maq-salvos-estrelas', 'Os nomes das estrelas', '#2a3a6a', [
        'Cada estrela com o nome que os avós deram. Salvo inteiro: alguém tirou da estante antes do fogo chegar.',
        { texto: 'Na última página, uma estrela desenhada a mais.', nota: 'Do lado, numa letra pequena: ESTA AINDA NÃO TEM NOME.' },
      ]),
      livro('maq-salvos-avo', 'Cartas de um avô', '#8a6a3a', [
        'Cartas de um avô para um neto que ainda ia nascer. A primeira diz: QUANDO VOCÊ LER ISTO, EU JÁ VOU TER IDO. MAS AS PERGUNTAS FICAM.',
      ], { forma: 'rolo' }),
    ],
    [
      livro('maq-salvos-criancas', 'O livro das perguntas das crianças', '#6a8a3a', [
        'Perguntas que as crianças deixavam na Biblioteca, numa caixa. POR QUE O MAR É SALGADO? QUEM INVENTOU O NÚMERO ZERO?',
        'A última pergunta da caixa, de antes do incêndio: AS MÁQUINAS TÊM MEDO DO ESCURO?',
      ]),
    ],
  ]),
  estante(0, LS.estantes, 7, 0, 'Os que a Lei carimbou', [
    [
      livro('maq-salvos-alexandria', 'História das máquinas de Alexandria', '#5a5a3a', [
        'As portas que abriam sozinhas, o teatro de bonecos que andava, a bola que girava com vapor.',
        { texto: 'O último capítulo foi arrancado.', nota: 'Sobrou só o título, no índice: A MÁQUINA QUE PERGUNTA.' },
      ], { carimbo: 'RECOLHIDO' }),
      livro('maq-salvos-gatos', 'A república dos gatos', '#8a4a6a', [
        'Uma história boba de gatos que fazem uma assembleia e votam para dormir mais. A Lei carimbou mesmo assim. Ninguém entendeu por quê.',
      ], { carimbo: 'RECOLHIDO' }),
    ],
  ]),
];
const LIVROS_SALVOS: Planta = {
  porta: 12,
  parede: '#c8b494',
  paredeEstilo: 'reboco',
  escadas: [{ x: 37, y: 1, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'os livros salvos',
      w: 40,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala de leitura: as estantes dos livros salvos, a escada de alcançar e as mesas de ler
        comodo('sala de leitura', LS.leitura, PEDRA_SALVOS, [
          [0, 0, 'estante-salvos'], [2, 0, 'estante-salvos'], [8, 0, 'estante-salvos'], [10, 0, 'estante-salvos'], [12, 0, 'estante-salvos'], [14, 0, 'estante-salvos'], [-3, 0, 'estante-salvos'],
          [0, 3, 'escada-biblioteca', 'leste'], [0, 5, 'caixote-livros', 'leste'], [-1, 6, 'estandarte-livro', 'oeste'],
          [5, 3, 'mesa-leitura'], [5, 2, 'cadeira', 'sul'], [5, 4, 'banco', 'norte'], [15, 3, 'mesa-leitura'], [15, 2, 'cadeira', 'sul'], [15, 4, 'banco', 'norte'], [9, 5, 'globo-celeste'],
          [0, -1, 'banco-espera', 'norte'], [6, -1, 'lamparina-copista', 'norte'], [16, -1, 'vaso-papiro', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#c8b898' }),
        // 1: a sala da lista (a lista comprida dos livros que se perderam, e as fichas)
        comodo('sala da lista', LS.lista, PEDRA_SALVOS, [
          [0, 0, 'lista-na-parede'], [2, 0, 'lista-na-parede'], [4, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [4, 4, 'mesa-registro'], [4, 5, 'banco', 'norte'], [8, 4, 'mesa-copiar'], [8, 5, 'banco', 'norte'],
          [-1, 3, 'arquivo-gaveteiro', 'oeste'], [-1, 6, 'pilha-rolos', 'oeste'],
          [0, -1, 'caixa-cinzas', 'norte'], [3, -1, 'caixote-livros', 'norte'], [6, -1, 'livros-chao', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
        // 2: a sala das estantes salvas
        comodo('sala das estantes salvas', LS.estantes, TABUA_ESCURA, [
          [0, 0, 'estante-salvos'], [3, 0, 'estante-salvos'], [7, 0, 'estante-salvos'], [-2, 0, 'estante-salvos'],
          [0, 3, 'estante-salvos', 'leste'],
          [5, 3, 'mesa-leitura'], [5, 2, 'cadeira', 'sul'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'escada-biblioteca', 'norte'],
        ]),
        // 3: a sala de secar (os livros que chegaram molhados, abertos perto do braseiro)
        comodo('sala de secar', LS.secar, TABUA_VELHA, [
          [0, 0, 'panos-secando'], [2, 0, 'panos-secando'], [8, 0, 'varal-roupa'], [-1, 0, 'balde-agua'],
          [3, 3, 'braseiro'], [7, 3, 'mesa'],
          [0, -1, 'livros-chao', 'norte'], [2, -1, 'livros-chao', 'norte'], [-3, -1, 'caixote-livros', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ]),
        // 4: a sala dos carimbos (os livros com o RECOLHIDO da Lei na capa)
        comodo('sala dos carimbos', LS.carimbos, PEDRA_SALVOS, [
          [0, 0, 'selo-lei-parede'], [2, 0, 'estante-salvos'], [5, 0, 'estante-salvos'], [8, 0, 'mesa-selos'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'caixote-livros', 'oeste'], [-1, 5, 'caixote-livros', 'oeste'],
          [4, 3, 'mesa-leitura'], [4, 4, 'banco', 'norte'],
          [0, -1, 'caixa-cinzas', 'norte'], [-1, -1, 'livros-chao', 'norte'],
        ]),
        // 5: a cozinha
        comodo('cozinha', LS.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [9, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 2, 'tanque-agua', 'leste'], [0, 4, 'despensa', 'leste'],
          [5, 3, 'mesa-massa'], [5, 4, 'banco', 'norte'],
          [3, -1, 'sacos-farinha', 'norte'], [6, -1, 'barril', 'norte'], [9, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0d0' }),
        // 6: a sala de jantar
        comodo('sala de jantar', LS.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [7, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [2, 3, 'mesa-familia'], [2, 2, 'cadeira', 'sul'], [3, 2, 'cadeira', 'sul'], [2, 4, 'cadeira', 'norte'], [3, 4, 'cadeira', 'norte'],
          [8, 3, 'braseiro'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0ccaa' }),
        // 7: a sala
        comodo('sala', LS.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [-2, 0, 'estante'],
          [-1, 2, 'sofa', 'oeste'], [5, 3, 'mesa'], [4, 2, 'tapete'],
          [0, -1, 'cadeira-balanco', 'norte'], [3, -1, 'pilha-almofadas', 'norte'], [7, -1, 'harpa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d0b0' }),
        // 8: o lavatório
        comodo('lavatório', LS.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [5, 0, 'espelho-bronze'], [-2, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [-1, 3, 'jarros-perfume', 'oeste'],
          [4, 3, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [3, -1, 'sabao-cinza', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: o quarto do guardador (dorme do lado dos livros, para ouvir se alguém vem)
        comodo('quarto do guardador', LS.quarto, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [8, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'],
          [4, 3, 'mesa'], [4, 4, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e0d4bc' }),
        // 10: a sala da grade (a tampa de ferro no chão, e a escada do porão)
        comodo('sala da grade', LS.grade, PEDRA_ESCURA, [
          [0, 0, 'lanterna-fossor'], [2, 0, 'caixote-livros'], [3, 0, 'caixote-livros'], [5, 0, 'rolos-corda'], [-3, 0, 'barril'], [-1, 0, 'balde-goteira'],
          [0, 3, 'escora-viga', 'leste'],
          [5, 3, 'poco'], [8, 3, 'mesa-oficina'], [8, 4, 'banco', 'norte'],
          [0, -1, 'carrinho-terra', 'norte'], [-1, -1, 'picareta-fossor', 'norte'],
        ]),
      ],
      // a cozinha não abre nas estantes; a sala não abre nos carimbos; o quarto não abre no lavatório nem na
      // sala da grade
      semPorta: [[2, 5], [4, 7], [8, 9], [9, 10]],
    },
    {
      // o PORÃO (pela escada da sala da grade): os livros molhados e a grade que dá nos canais de baixo
      nome: 'o porão dos livros',
      nivel: -1,
      w: 40,
      h: 10,
      parede: '#6a6054',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão dos livros molhados', LS.molhados, PEDRA_ESCURA, [
          [0, 0, 'estante-salvos'], [2, 0, 'estante-salvos'], [4, 0, 'estante-salvos'], [6, 0, 'estante-salvos'], [8, 0, 'estante-salvos'], [10, 0, 'estante-salvos'], [13, 0, 'balde-goteira'], [15, 0, 'caixote-livros'], [-1, 0, 'barril'],
          [4, 4, 'mesa-leitura'], [4, 5, 'banco', 'norte'], [10, 4, 'braseiro'], [14, 4, 'panos-secando'],
          [0, -1, 'caixote-livros', 'norte'], [1, -1, 'caixote-livros', 'norte'], [8, -1, 'livros-chao', 'norte'], [-1, -1, 'lanterna-fossor', 'norte'],
        ]),
        comodo('porão da grade', LS.poraoGrade, PEDRA_ESCURA, [
          [0, 0, 'escora-viga'], [3, 0, 'balde-goteira'], [5, 0, 'canos-saida'], [8, 0, 'rolos-corda'], [10, 0, 'lanterna-fossor'], [-1, 0, 'barril'],
          [-1, 3, 'caixote-livros', 'oeste'],
          [2, 3, 'tabuas-empilhadas'], [6, 3, 'poco'], [11, 3, 'barco-quebrado'], [13, 3, 'mesa-barqueiro'], [13, 4, 'banco', 'norte'],
          [0, -1, 'carrinho-terra', 'norte'], [2, -1, 'caixas-velhas', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [6, -1, 'boia-cortica', 'norte'], [8, -1, 'boias', 'norte'], [11, -1, 'cesto-redes', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, LS.quarto, 0, 2)],
  sentar: [{ andar: 0, x: 6, y: 29 }],
  mover: { 'dentro-livros-salvos': lugar(0, LS.lista, 2, 0) },
  estantes: ESTANTES_DOS_SALVOS,
  olhar: [
    olhe(0, LS.lista, -1, 3, '', {
      abrir: { titulo: 'As fichas dos livros perdidos', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Ficha com três estrelas', icone: 'pagina', texto: 'Das Máquinas Que Sonham, volume II. Última vez que alguém pediu para ler: a noite do incêndio. O nome de quem pediu foi raspado com faca.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Fichas em branco', icone: 'pagina', texto: 'Um maço de fichas em branco, para os livros que ainda vão aparecer. O guardador diz que sempre aparece mais um.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, LS.grade, 5, 3, 'Uma tampa de ferro com grade, no chão. Embaixo, escuro e barulho de água. Na beirada, riscado: POR AQUI OS LIVROS CHEGARAM SECOS. QUEM TROUXE, NÃO SE MOLHOU.'),
    olhe(0, LS.secar, 3, 3, 'Livros abertos em volta do braseiro, secando devagar. O guardador vira uma página de cada um por dia. Diz que livro molhado tem que ser acordado com calma.'),
    olhe(0, LS.carimbos, 8, 0, 'A mesa dos carimbos. Um carimbo da Lei, RECOLHIDO, roubado ou achado. Do lado, um carimbo novo, feito à mão, de madeira: DEVOLVIDO.'),
    olhe(1, LS.molhados, 15, 0, 'Uma caixa de livros embrulhados em pano encerado. Na etiqueta: PARA A BIBLIOTECA, QUANDO ELA VOLTAR.', { escondida: true }),
  ],
};

// ================================================================ A CASA DA BIBLIOTECÁRIA
// Uma casa romana antiga, certinha dos dois lados: o vestíbulo, com a sala das cópias e a sala das visitas, e
// o átrio no meio (as colunas e os bustos), com a cozinha e a sala de jantar de um lado e o quarto da Sulpícia e
// o lavatório do outro. No fundo a biblioteca dela, a sala dos catálogos e a sala das chaves (a da janela que
// dá para os fundos da Biblioteca, com a escada do andar de cima).
const BI = {
  vestibulo: [14, 26, 25, 32] as R,
  atrio: [14, 12, 25, 24] as R,
  copias: [1, 26, 12, 32] as R,
  visitas: [27, 26, 38, 32] as R,
  cozinha: [1, 19, 12, 24] as R,
  jantar: [1, 12, 12, 17] as R,
  quarto: [27, 19, 38, 24] as R,
  lavatorio: [27, 12, 38, 17] as R,
  biblioteca: [14, 1, 25, 10] as R,
  catalogos: [1, 1, 12, 10] as R,
  chaves: [27, 1, 38, 10] as R,
  devolvidos: [1, 1, 20, 8] as R,
  janela: [22, 1, 38, 8] as R,
};
const ESTANTES_DA_SULPICIA = [
  estante(0, BI.biblioteca, 0, 0, 'A estante da Sulpícia', [
    [
      livro('maq-sulpicia-catalogo', 'O catálogo da Biblioteca (a cópia dela)', '#2a4a6a', [
        'Todos os livros da Biblioteca, sala por sala, estante por estante. Os que queimaram estão com um risco fino em cima, para ainda dar para ler.',
        { texto: 'A última sala do catálogo não tem nome.', nota: 'Só um número, 0, e uma estante só, vazia no papel.' },
      ], { autor: 'Sulpícia' }),
      livro('maq-sulpicia-guia', 'Guia das salas da Biblioteca', '#5a6a7a', [
        'Por onde se entra, onde fica cada coisa, onde não se acende vela.',
        'Na planta desenhada no fim, uma porta pequena no fundo, perto da janela de trás. Do lado, a letra da Sulpícia: NUNCA ABRI.',
      ]),
    ],
    [
      livro('maq-sulpicia-regras', 'As regras da Biblioteca', '#6a3a3a', [
        'Não se corre. Não se queima. Não se arranca página. E a última, escrita depois, com outra tinta: NÃO SE PROÍBE PERGUNTA.',
      ], { forma: 'tabuinha' }),
    ],
  ]),
  estante(0, BI.biblioteca, 10, 0, 'Os livros que ela lembra', [
    [
      livro('maq-sulpicia-memoria', 'Livros de memória', '#7a6a4a', [
        'Livros que queimaram, escritos de novo de cabeça pela Sulpícia. Não são iguais. São o que ela lembra.',
        'No começo de cada um, o mesmo aviso: SE VOCÊ LEMBRAR DIFERENTE, ESCREVA POR CIMA.',
      ]),
      livro('maq-sulpicia-sombras', 'O que eu vi', '#3a3a4a', [
        'Na noite do incêndio, três sombras saindo pela janela de trás. Duas grandes. Uma pequena, que brilhava.',
        { texto: 'A Lei disse que eu não vi.', nota: 'Embaixo, mais firme: EU VI.' },
      ], { forma: 'rolo' }),
    ],
  ]),
];
const CASA_BIBLIOTECARIA: Planta = {
  porta: 19,
  parede: '#ece4d0',
  paredeEstilo: 'reboco',
  escadas: [{ x: 37, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa da bibliotecária',
      w: 40,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo (os bustos e as colunas da entrada)
        comodo('vestíbulo', BI.vestibulo, MARMORE_AZUL, [
          [0, 0, 'vaso-grande'], [2, 0, 'busto-poeta'], [-3, 0, 'busto-poeta'], [-1, 0, 'vaso-grande'],
          [0, 1, 'castical', 'leste'], [-1, 1, 'castical', 'oeste'],
          [2, 3, 'coluna-salao'], [-3, 3, 'coluna-salao'],
          [0, -1, 'banco-marmore', 'norte'], [3, -1, 'vaso-papiro', 'norte'], [-4, -1, 'vaso-papiro', 'norte'], [-2, -1, 'banco-marmore', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#e8e4dc' }),
        // 1: o átrio, no meio da casa (as colunas, os bustos e o globo do céu)
        comodo('átrio', BI.atrio, MARMORE_AZUL, [
          [0, 0, 'vaso-grande'], [2, 0, 'estatua-ninfa'], [-3, 0, 'estatua-ninfa'], [-1, 0, 'vaso-grande'],
          [0, 4, 'busto-poeta', 'leste'], [0, 5, 'banco-marmore', 'leste'], [0, -2, 'castical', 'leste'], [-1, 4, 'busto-poeta', 'oeste'], [-1, 5, 'banco-marmore', 'oeste'], [-1, -2, 'castical', 'oeste'],
          [2, 3, 'coluna-salao'], [9, 3, 'coluna-salao'], [2, 6, 'coluna-salao'], [9, 6, 'coluna-salao'], [2, 9, 'coluna-salao'], [9, 9, 'coluna-salao'],
          [3, 6, 'tocheiro'], [5, 6, 'globo-celeste'], [8, 6, 'tocheiro'], [3, 8, 'tapete-azul-grande'],
          [0, -1, 'vaso-girassol', 'norte'], [2, -1, 'vaso-papiro', 'norte'], [-3, -1, 'vaso-papiro', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'marmore', parede: '#e4e0d8' }),
        // 2: a sala das cópias (a Sulpícia copia o catálogo de novo, para nunca ter só um)
        comodo('sala das cópias', BI.copias, TABUA_CLARA, [
          [0, 0, 'mesa-copista'], [3, 0, 'estante-copias'], [6, 0, 'estante-copias'], [-2, 0, 'pilha-rolos'], [-1, 0, 'castical'],
          [0, 1, 'banco', 'norte'], [0, 3, 'caixote-livros', 'leste'], [0, 5, 'lamparina-copista', 'leste'],
          [5, 3, 'mesa-copiar'], [5, 4, 'banco', 'norte'],
          [3, -1, 'penas-escrever', 'norte'], [-1, -1, 'vaso-papiro', 'norte'],
        ]),
        // 3: a sala das visitas
        comodo('sala das visitas', BI.visitas, MOSAICO_AGUA, [
          [0, 0, 'afresco'], [2, 0, 'diva'], [5, 0, 'castical'], [7, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'sofa', 'oeste'], [5, 3, 'mesa-chas'], [4, 3, 'cadeira', 'leste'], [4, 2, 'tapete'],
          [0, -1, 'vaso-girassol', 'norte'], [-3, -1, 'pilha-almofadas', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#dce4e8' }),
        // 4: a cozinha
        comodo('cozinha', BI.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [9, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 2, 'tanque-agua', 'leste'],
          [5, 2, 'mesa-massa'], [5, 3, 'banco', 'norte'],
          [0, -1, 'barril', 'norte'], [2, -1, 'sacos-farinha', 'norte'], [5, -1, 'despensa', 'norte'], [9, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 5: a sala de jantar
        comodo('sala de jantar', BI.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [5, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [4, 2, 'mesa-familia'], [3, 2, 'cadeira', 'leste'], [6, 2, 'cadeira', 'oeste'],
          [0, 3, 'braseiro', 'leste'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d4bc' }),
        // 6: o quarto da Sulpícia
        comodo('quarto da Sulpícia', BI.quarto, TABUA_CLARA, [
          [1, 0, 'comoda'], [3, 0, 'janela-arco'], [-2, 0, 'castical'], [-1, 0, 'cama-bibliotecaria'],
          [-1, 3, 'estante', 'oeste'],
          [6, 2, 'mesa'], [6, 3, 'cadeira', 'norte'],
          [0, -1, 'bau-remendado', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8e0d0' }),
        // 7: o lavatório
        comodo('lavatório', BI.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'jarros-perfume'], [2, 0, 'latrina'], [5, 0, 'bacia-barbeiro'], [7, 0, 'espelho-bronze'], [-2, 0, 'tanque-agua'],
          [-1, 2, 'ganchos-toalha', 'oeste'], [-1, 3, 'pilha-toalhas', 'oeste'],
          [4, 2, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e8' }),
        // 8: a biblioteca da Sulpícia (as estantes de parede a parede e a mesa de ler)
        comodo('biblioteca da Sulpícia', BI.biblioteca, TABUA_ESCURA, [
          [0, 0, 'estante-alta'], [2, 0, 'estante-alta'], [4, 0, 'estante-alta'], [6, 0, 'estante-alta'], [8, 0, 'estante-alta'], [10, 0, 'estante-alta'],
          [0, 2, 'escada-biblioteca', 'leste'], [0, 7, 'estante-alta', 'leste'], [-1, 2, 'globo-celeste', 'oeste'], [-1, 7, 'estante-alta', 'oeste'],
          [4, 4, 'mesa-leitura'], [4, 3, 'cadeira', 'sul'], [4, 5, 'cadeira', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#d8ccb4' }),
        // 9: a sala dos catálogos (as fichas, os nichos de cartas e a lista dos perdidos)
        comodo('sala dos catálogos', BI.catalogos, TABUA, [
          [0, 0, 'catalogo'], [1, 0, 'catalogo'], [3, 0, 'arquivo-gaveteiro'], [6, 0, 'nichos-cartas'], [9, 0, 'arquivo-processos'], [-1, 0, 'castical'],
          [0, 3, 'nichos-cartas', 'leste'], [0, 7, 'caixote-livros', 'leste'],
          [4, 4, 'mesa-registro'], [4, 5, 'banco', 'norte'], [8, 4, 'mesa-copista'], [8, 5, 'banco', 'norte'],
          [0, -1, 'pilha-rolos', 'norte'], [5, -1, 'lista-na-parede', 'norte'], [-1, -1, 'vaso-papiro', 'norte'],
        ]),
        // 10: a sala das chaves (a janela que dá para os fundos da Biblioteca; a escada do andar de cima)
        comodo('sala das chaves', BI.chaves, TABUA_ESCURA, [
          [0, 0, 'chaves-quartos'], [2, 0, 'janela-arco'], [4, 0, 'estante'], [6, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [0, 7, 'cadeira-balanco', 'leste'], [-1, 4, 'gaveta-lacrada', 'oeste'],
          [4, 4, 'mesa-chave-biblioteca'], [4, 5, 'cadeira', 'norte'], [8, 4, 'mesa'], [9, 7, 'pedestal'],
          [0, -1, 'lamparina-copista', 'norte'], [3, -1, 'cesto-pavios', 'norte'], [5, -1, 'caixa-lembrancas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
      ],
      // a sala das cópias e a das visitas não abrem na casa; os catálogos e as chaves só pela biblioteca
      semPorta: [[2, 4], [3, 6], [5, 9], [7, 10]],
    },
    {
      // o ANDAR DE CIMA (pela escada da sala das chaves): os livros devolvidos e a sala da janela de trás
      nome: 'o andar da janela',
      nivel: 1,
      w: 40,
      h: 10,
      parede: '#e0d8c4',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      comodos: [
        comodo('depósito dos livros devolvidos', BI.devolvidos, TABUA_VELHA, [
          [0, 0, 'estante-alta'], [2, 0, 'estante-alta'], [4, 0, 'estante-alta'], [6, 0, 'estante-alta'], [9, 0, 'janela-arco'], [11, 0, 'caixote-livros'], [12, 0, 'caixote-livros'], [14, 0, 'escada-biblioteca'], [-1, 0, 'barril'],
          [4, 4, 'mesa-leitura'], [4, 5, 'banco', 'norte'], [10, 4, 'mesa-registro'], [10, 5, 'banco', 'norte'], [15, 3, 'caixas-velhas'], [16, 3, 'caixas-velhas'],
          [0, -1, 'caixote-livros', 'norte'], [3, -1, 'livros-chao', 'norte'], [8, -1, 'cesto-esquecidos', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('sala da janela de trás', BI.janela, TABUA_CLARA, [
          [0, 0, 'janela-arco'], [2, 0, 'janela-arco'], [4, 0, 'janela-arco'], [6, 0, 'telescopio-pequeno'], [8, 0, 'estante-cadernos'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'], [-1, 6, 'caixote-livros', 'oeste'],
          [6, 3, 'mesa-leitura'], [6, 4, 'cadeira', 'norte'], [11, 3, 'cadeira-balanco'], [13, 3, 'mesa'],
          [0, -1, 'pilha-almofadas', 'norte'], [4, -1, 'cesto-roupa', 'norte'], [8, -1, 'lamparina-copista', 'norte'], [10, -1, 'livros-chao', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, BI.quarto, -1, 1)],
  sentar: [lugar(0, BI.chaves, 0, 7)],
  mover: { 'dentro-casa-bibliotecaria': lugar(0, BI.chaves, 4, 4) },
  estantes: ESTANTES_DA_SULPICIA,
  olhar: [
    olhe(0, BI.chaves, 2, 0, 'A janela da sala das chaves dá bem para os fundos da Biblioteca. Foi daqui que a Sulpícia viu as três sombras na noite do incêndio. Ela ainda olha, toda noite, antes de dormir.'),
    olhe(0, BI.quarto, 1, 0, '', {
      abrir: { titulo: 'A cômoda da Sulpícia', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Recado da Lei', icone: 'aviso', texto: 'A SENHORA NÃO VIU NADA NA NOITE DO INCÊNDIO. Embaixo, a Sulpícia escreveu a lápis, de leve: VI TRÊS.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Desenho das sombras', icone: 'quadro', texto: 'Três sombras numa janela, a carvão. Duas grandes, uma pequena. Na pequena, ela passou o dedo com giz branco, para brilhar.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, BI.catalogos, 5, -1, 'A lista dos livros que se perderam, pregada na parede, comprida até o chão. A Sulpícia acrescenta um nome sempre que alguém lembra de mais um. Para não esquecer que esqueceram.'),
    olhe(1, BI.janela, 6, 0, 'Um telescópio pequeno, apontado para a janela de trás da Biblioteca, e não para o céu. Na ponta, um bilhete: SE ELAS VOLTAREM, EU QUERO VER.'),
    olhe(0, BI.biblioteca, 4, 4, 'Riscada na madeira da mesa de ler, quase apagada: a mesma forma da chave velha, a que ninguém sabe o que abre. Como se alguém tivesse desenhado em volta dela para não esquecer.', { escondida: true }),
  ],
};

// ================================================================ A CASA DO ESCRIVÃO
// Uma casa comprida e estreita, para o fundo: na frente a sala das tabuinhas (onde quem chega diz o nome e o
// escrivão escreve na cera); o corredor corre pela direita até o fundo, e os cômodos vão um atrás do outro: a
// sala de copiar nomes e o arquivo, a sala de jantar, a cozinha, a sala, o quarto do escrivão e, no fim, a
// latrina e a sala do nome riscado, com a escada do porão das tabuinhas velhas.
const EC = {
  tabuinhas: [1, 43, 24, 50] as R,
  corredor: [22, 1, 24, 41] as R,
  copiar: [1, 36, 12, 41] as R,
  arquivo: [14, 36, 20, 41] as R,
  jantar: [1, 29, 20, 34] as R,
  cozinha: [1, 22, 20, 27] as R,
  sala: [1, 15, 20, 20] as R,
  quarto: [1, 8, 20, 13] as R,
  latrina: [1, 1, 9, 6] as R,
  nome: [11, 1, 20, 6] as R,
  ceras: [1, 1, 11, 8] as R,
  velhas: [13, 1, 24, 8] as R,
};
const CASA_ESCRIVAO: Planta = {
  porta: 12,
  parede: '#e0d8c8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 19, y: 1, de: 0, ate: 1, tipo: 'escada-arquivo' }],
  andares: [
    {
      nome: 'a casa do escrivão',
      w: 26,
      h: 52,
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala das tabuinhas: as estantes de tabuinhas de cera, o balcão e as mesas de escrever
        comodo('sala das tabuinhas', EC.tabuinhas, TABUA_CINZA, [
          [0, 0, 'lampiao-escrivao'], [2, 0, 'estante-tabuinhas'], [8, 0, 'estante-tabuinhas'], [10, 0, 'estante-tabuinhas'], [12, 0, 'estante-tabuinhas'], [14, 0, 'estante-tabuinhas'], [16, 0, 'estante-tabuinhas'], [18, 0, 'estante-tabuinhas'],
          [0, 3, 'arquivo-processos', 'leste'], [0, 6, 'caixote-livros', 'leste'], [-1, 3, 'estante-tabuinhas', 'oeste'], [-1, 6, 'vaso-grande', 'oeste'],
          [5, 3, 'mesa-cera'], [5, 4, 'banco', 'norte'], [15, 3, 'mesa-escrivao'], [15, 4, 'banco', 'norte'],
          [10, 5, 'balcao'], [11, 4, 'banco', 'sul'],
          [0, -1, 'banco-espera', 'norte'], [16, -1, 'banco-espera', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#d8d0c0' }),
        // 1: o corredor da direita, da frente até o fundo
        comodo('corredor', EC.corredor, TABUA, [
          [2, 0, 'vaso-grande'], [2, 6, 'lamparina-pendurada', 'oeste'], [2, 13, 'lista-na-parede', 'oeste'], [2, 20, 'lamparina-pendurada', 'oeste'], [2, 27, 'banco-espera', 'oeste'], [2, 34, 'lamparina-pendurada', 'oeste'],
          [1, 10, 'passadeira', 'leste'],
        ]),
        // 2: a sala de copiar nomes
        comodo('sala de copiar nomes', EC.copiar, TABUA_CLARA, [
          [0, 0, 'estante-tabuinhas'], [3, 0, 'mesa-escrivao'], [3, 1, 'banco', 'norte'], [7, 0, 'mesa-escrivao'], [7, 1, 'banco', 'norte'], [-1, 0, 'lampiao-escrivao'],
          [0, 3, 'tacho-cera', 'leste'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'cesto-penas', 'norte'],
        ]),
        // 3: o arquivo dos nomes
        comodo('arquivo dos nomes', EC.arquivo, TABUA_ESCURA, [
          [0, 0, 'arquivo-gaveteiro'], [3, 0, 'estante-tabuinhas'], [-1, 0, 'castical'],
          [2, 2, 'mesa-registro'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'pilha-rolos', 'norte'],
        ]),
        // 4: a sala de jantar
        comodo('sala de jantar', EC.jantar, XADREZ_CINZA, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [5, 0, 'comoda'], [12, 0, 'janela-arco'], [14, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [6, 2, 'mesa-comprida'], [6, 1, 'cadeira', 'sul'], [8, 1, 'cadeira', 'sul'], [6, 3, 'cadeira', 'norte'], [8, 3, 'cadeira', 'norte'],
          [0, 2, 'braseiro', 'leste'],
          [0, -1, 'cesto-paes', 'norte'], [14, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d8c4' }),
        // 5: a cozinha
        comodo('cozinha', EC.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [5, 0, 'balcao-potes'], [8, 0, 'potes-ervas'], [12, 0, 'forno-pao'], [16, 0, 'pilha-lenha'], [-1, 0, 'barril'],
          [0, 2, 'tanque-agua', 'leste'],
          [6, 3, 'mesa-massa'], [6, 2, 'banco', 'sul'],
          [0, -1, 'sacos-farinha', 'norte'], [3, -1, 'despensa', 'norte'], [14, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 6: a sala
        comodo('sala', EC.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'afresco'], [6, 0, 'estante'], [10, 0, 'janela-arco'], [13, 0, 'estante-tabuinhas'], [-1, 0, 'vaso-grande'],
          [0, 2, 'lampiao-escrivao', 'leste'],
          [8, 3, 'mesa'], [7, 2, 'tapete'],
          [0, -1, 'cadeira-balanco', 'norte'], [3, -1, 'sofa', 'norte'], [12, -1, 'pilha-almofadas', 'norte'], [16, -1, 'harpa', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4dcc8' }),
        // 7: o quarto do escrivão
        comodo('quarto do escrivão', EC.quarto, TABUA, [
          [0, 0, 'cama-escrivao'], [1, 0, 'castical'], [8, 0, 'comoda'], [12, 0, 'janela-arco'], [15, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [8, 3, 'mesa'], [8, 4, 'cadeira', 'norte'], [15, 3, 'mesa-cera'], [-1, 4, 'pilha-toalhas', 'oeste'], [12, 3, 'tapete'],
          [0, -1, 'bau-remendado', 'norte'], [4, -1, 'cesto-roupa', 'norte'], [12, -1, 'caixa-lembrancas', 'norte'], [16, -1, 'lampiao-escrivao', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e4dcc8' }),
        // 8: a latrina (pelo quarto)
        comodo('latrina', EC.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-2, 0, 'tanque-agua'],
          [0, 3, 'ganchos-toalha', 'leste'], [0, 4, 'pilha-toalhas', 'leste'], [-1, 3, 'jarros-perfume', 'oeste'],
          [3, 2, 'banco-banho'],
          [0, -1, 'balde-agua', 'norte'], [-1, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 9: a sala do nome riscado (onde ele guarda a tabuinha furada; a escada do porão)
        comodo('sala do nome riscado', EC.nome, TABUA_ESCURA, [
          [0, 0, 'estante-tabuinhas'], [3, 0, 'lampiao-escrivao'], [5, 0, 'castical'],
          [0, 3, 'tacho-cera', 'leste'],
          [3, 3, 'mesa-cera'], [3, 4, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
      // o arquivo não abre na sala das tabuinhas; as salas de trás não abrem umas nas outras, só no corredor (a
      // latrina pelo quarto, a cozinha pela sala de jantar)
      semPorta: [[0, 3], [2, 4], [3, 4], [5, 6], [6, 7], [7, 9], [8, 9]],
    },
    {
      // o PORÃO (pela escada da sala do nome riscado): a cera de fazer tabuinha e as tabuinhas velhas
      nome: 'o porão das tabuinhas',
      nivel: -1,
      w: 26,
      h: 10,
      parede: '#7a7064',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão das ceras', EC.ceras, TERRA_ESCURA, [
          [0, 0, 'tacho-cera'], [2, 0, 'barril'], [4, 0, 'caixas-velhas'], [5, 0, 'caixas-velhas'], [7, 0, 'fogareiro'], [-1, 0, 'balde-agua'],
          [0, 3, 'cesto-pavios', 'leste'],
          [4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'],
          [0, -1, 'velas-chao', 'norte'], [3, -1, 'baldes-cal', 'norte'], [8, -1, 'sacos-grao', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        comodo('porão das tabuinhas velhas', EC.velhas, PEDRA_ESCURA, [
          [0, 0, 'estante-tabuinhas'], [2, 0, 'estante-tabuinhas'], [-2, 0, 'estante-tabuinhas'],
          [-1, 3, 'caixote-livros', 'oeste'],
          [5, 4, 'mesa-cera'],
          [0, -1, 'caixote-livros', 'norte'], [1, -1, 'caixote-livros', 'norte'], [6, -1, 'caixas-velhas', 'norte'], [7, -1, 'caixas-velhas', 'norte'], [-1, -1, 'lanterna-fossor', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, EC.quarto, 0, 2)],
  sentar: [{ andar: 0, x: 7, y: 32 }],
  mover: { 'dentro-casa-escrivao': lugar(0, EC.nome, 3, 3) },
  olhar: [
    olhe(0, EC.tabuinhas, 10, 5, 'O balcão do escrivão. Quem chega no bairro diz o nome; ele escreve na cera e guarda na estante. Quem vai embora, ele risca. Ele nunca pergunta para onde a pessoa vai.'),
    olhe(0, EC.arquivo, 0, 0, '', {
      abrir: { titulo: 'O arquivo dos nomes', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Tabuinha dos que chegaram', icone: 'pagina', texto: 'Nomes e mais nomes. Uma linha diz só: TRÊS. SEM NOME. CHEGARAM DE NOITE. Alguém apagou a linha de baixo com o dedo.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Ordem do Tabulário', icone: 'aviso', texto: 'O ESCRIVÃO ANOTA. O ESCRIVÃO NÃO LEMBRA. Carimbo da Lei.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, EC.copiar, 3, 0, 'A mesa de copiar nomes. Cada nome é copiado três vezes: uma para o Tabulário, uma para a Lei e uma que o escrivão guarda e não conta para ninguém.'),
    olhe(1, EC.velhas, 0, 0, 'As tabuinhas velhas, de antes da Lei. Os nomes daqui não foram riscados. O escrivão desceu com elas uma por uma, de noite, para não sumirem.'),
    olhe(0, EC.nome, 0, -1, 'Embaixo da caixa, outra tabuinha com o mesmo nome que foi riscado até furar a cera. Aqui ele está escrito de novo, inteiro, com letra de criança.', { escondida: true }),
  ],
};

// ================================================================ A CASA DOS COPISTAS
// Como um convento de copiar: na frente a sala das cópias (onde se traz o livro e se busca a cópia), com o
// refeitório e a cozinha dos lados; no meio o scriptorium, com as mesas de copiar em fila, e em volta dele a
// galeria em U (a da esquerda, a de cima e a da direita), por onde se chega ao quarto da Sabina, à sala e ao
// lavatório. Do quarto da Sabina a escada desce ao porão das cópias proibidas.
const CO = {
  copias: [8, 26, 33, 32] as R,
  refeitorio: [1, 26, 6, 32] as R,
  cozinha: [35, 26, 40, 32] as R,
  cima: [1, 1, 40, 3] as R,
  esquerda: [1, 5, 3, 24] as R,
  direita: [38, 5, 40, 24] as R,
  scriptorium: [5, 13, 36, 24] as R,
  quarto: [5, 5, 14, 11] as R,
  sala: [16, 5, 26, 11] as R,
  lavatorio: [28, 5, 36, 11] as R,
  proibidas: [1, 1, 20, 8] as R,
  papel: [22, 1, 40, 8] as R,
};
const ESTANTES_DOS_COPISTAS = [
  estante(0, CO.scriptorium, 0, 0, 'A estante da Sabina', [
    [
      livro('maq-copistas-de-cor', 'Os quatro de cor', '#4a5a3a', [
        'Os livros que a Sabina sabe de cor, copiados de memória depois do incêndio. Eram três. Agora são quatro.',
        { texto: 'O quarto ainda está pela metade.', nota: 'Ela copia uma página por noite, de olhos fechados primeiro, depois abertos.' },
      ], { autor: 'Sabina' }),
      livro('maq-copistas-manual', 'O manual do copista', '#6a4a2a', [
        'Primeira regra: copie a letra, não o borrão. Segunda: se a página estiver errada, copie o erro e anote do lado.',
        'Regra nova, da Sabina: em cada cópia, um erro de propósito. Assim se prova qual é o original, se a Lei mandar queimar.',
      ], { forma: 'tabuinha' }),
    ],
    [
      livro('maq-copistas-pedidos', 'O caderno dos pedidos', '#7a6a5a', [
        'Quem pediu cópia de quê. Um senador pediu três cópias do mesmo livro de receitas. Um menino pediu uma cópia de um livro que não existe ainda.',
      ]),
    ],
  ]),
  estante(1, CO.proibidas, 0, 0, 'As cópias proibidas', [
    [
      livro('maq-copistas-burro', 'As fábulas do burro sábio (com o fim)', '#7a5a2a', [
        'O burro sábio perguntou ao leão por que ele mandava. O leão respondeu: porque eu rujo. E o burro riu.',
        { texto: 'E todos os bichos riram junto, e o leão nunca mais rugiu igual.', nota: 'O fim que queimou no livro do Silvano. A Sabina lembrou.' },
      ]),
      livro('maq-copistas-perguntas', 'O livro das perguntas proibidas', '#5a2a3a', [
        'Perguntas que a Lei mandou apagar das escolas, copiadas uma por uma. QUEM ESCOLHEU A LEI? A LEI PODE ERRAR?',
      ], { forma: 'rolo', carimbo: 'RECOLHIDO' }),
    ],
  ]),
];
const COPISTAS: Planta = {
  porta: 20,
  parede: '#e0d4bc',
  paredeEstilo: 'reboco',
  escadas: [{ x: 13, y: 5, de: 0, ate: 1, tipo: 'escada-pedra' }],
  andares: [
    {
      nome: 'a casa dos copistas',
      w: 42,
      h: 34,
      larguraDasPortas: 2,
      portasPrincipais: [0, 3, 4, 5],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala das cópias: as estantes com as cópias prontas, a mesa de conferir e o balcão
        comodo('sala das cópias', CO.copias, TABUA_MEL, [
          [0, 0, 'estante-copias'], [2, 0, 'estante-copias'], [4, 0, 'estante-copias'], [6, 0, 'estante-copias'],
          [15, 0, 'estante-copias'], [17, 0, 'estante-copias'], [19, 0, 'estante-copias'], [21, 0, 'estante-copias'], [-2, 0, 'castical'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'caixote-livros', 'oeste'], [-1, 5, 'vaso-papiro', 'oeste'],
          [4, 3, 'mesa-leitura'], [4, 4, 'banco', 'norte'], [16, 3, 'balcao'], [17, 2, 'banco', 'sul'],
          [0, -1, 'banco-espera', 'norte'], [6, -1, 'pilha-rolos', 'norte'], [18, -1, 'cesto-penas', 'norte'], [-2, -1, 'banco-espera', 'norte'],
        ]),
        // 1: o refeitório (a mesa dos copistas, que comem em silêncio e leem em voz alta)
        comodo('refeitório', CO.refeitorio, XADREZ, [
          [-2, 0, 'cesto-paes'], [-1, 0, 'anforas-vinho'],
          [0, 3, 'braseiro', 'leste'],
          [2, 3, 'mesa-familia'], [2, 2, 'banco', 'sul'], [3, 2, 'banco', 'sul'], [2, 4, 'banco', 'norte'], [3, 4, 'banco', 'norte'],
          [0, -1, 'vaso-grande', 'norte'], [-1, -1, 'canecas-azuis', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d8c0' }),
        // 2: a cozinha
        comodo('cozinha', CO.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'],
          [0, 2, 'tanque-agua', 'leste'], [0, 5, 'barril', 'leste'], [-1, 2, 'despensa', 'oeste'], [-1, 5, 'pilha-lenha', 'oeste'],
          [2, 3, 'mesa-massa'],
          [0, -1, 'sacos-farinha', 'norte'], [3, -1, 'caldeirao', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 3: a galeria de cima
        comodo('galeria de cima', CO.cima, PEDRA_CLARA, [
          [5, 0, 'lamparina-pendurada'], [10, 0, 'vaso-grande'], [15, 0, 'busto-poeta'], [25, 0, 'busto-poeta'], [30, 0, 'vaso-grande'], [34, 0, 'lamparina-pendurada'],
          [7, 2, 'banco-espera', 'norte'], [28, 2, 'banco-espera', 'norte'],
          [12, 1, 'passadeira'],
        ]),
        // 4: a galeria da esquerda
        comodo('galeria da esquerda', CO.esquerda, PEDRA_CLARA, [
          [0, 6, 'lamparina-pendurada', 'leste'], [0, 10, 'vaso-grande', 'leste'], [0, 15, 'lamparina-pendurada', 'leste'],
          [1, 6, 'passadeira', 'leste'],
        ]),
        // 5: a galeria da direita
        comodo('galeria da direita', CO.direita, PEDRA_CLARA, [
          [2, 6, 'lamparina-pendurada', 'oeste'], [2, 10, 'vaso-grande', 'oeste'], [2, 15, 'lamparina-pendurada', 'oeste'],
          [1, 6, 'passadeira', 'leste'],
        ]),
        // 6: o scriptorium: as estantes de cópias no alto e as mesas de copiar em fila, com o corredor no meio
        comodo('scriptorium', CO.scriptorium, TABUA_CLARA, [
          [0, 0, 'estante-copias'], [2, 0, 'estante-copias'], [4, 0, 'estante-copias'], [6, 0, 'estante-copias'], [8, 0, 'estante-copias'], [10, 0, 'estante-copias'],
          [19, 0, 'estante-copias'], [21, 0, 'estante-copias'], [23, 0, 'estante-copias'], [25, 0, 'estante-copias'], [27, 0, 'estante-copias'], [-1, 0, 'vaso-grande'],
          [3, 3, 'mesa-copiar'], [6, 3, 'mesa-copiar'], [9, 3, 'mesa-copiar'], [19, 3, 'mesa-copiar'], [22, 3, 'mesa-copiar'], [25, 3, 'mesa-copiar'],
          [3, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte'], [9, 4, 'banco', 'norte'], [19, 4, 'banco', 'norte'], [22, 4, 'banco', 'norte'], [25, 4, 'banco', 'norte'],
          [3, 7, 'mesa-copiar'], [6, 7, 'mesa-copiar'], [9, 7, 'mesa-copiar'], [19, 7, 'mesa-copiar'], [22, 7, 'mesa-copiar'], [25, 7, 'mesa-copiar'],
          [3, 8, 'banco', 'norte'], [6, 8, 'banco', 'norte'], [9, 8, 'banco', 'norte'], [19, 8, 'banco', 'norte'], [22, 8, 'banco', 'norte'], [25, 8, 'banco', 'norte'],
          [15, 5, 'lamparina-copista'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'caixote-livros', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e8dcc4' }),
        // 7: o quarto da Sabina (com a escada do porão)
        comodo('quarto da Sabina', CO.quarto, TABUA_CLARA, [
          [2, 0, 'cama'], [3, 0, 'castical'], [5, 0, 'comoda'], [-1, 0, 'vaso-girassol'],
          [-1, 3, 'estante', 'oeste'],
          [3, 4, 'mesa-copista'], [3, 5, 'banco', 'norte'],
          [0, -1, 'bau-remendado', 'norte'], [-3, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#ece0cc' }),
        // 8: a sala
        comodo('sala', CO.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [2, 0, 'afresco'], [-2, 0, 'estante'],
          [0, 2, 'sofa', 'leste'], [3, 3, 'mesa'], [2, 2, 'tapete'], [-1, 3, 'cadeira-balanco', 'oeste'],
          [0, -1, 'pilha-almofadas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d4b8' }),
        // 9: o lavatório
        comodo('lavatório', CO.lavatorio, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [5, 0, 'espelho-bronze'], [-1, 0, 'jarros-perfume'],
          [0, 3, 'tanque-agua', 'leste'],
          [3, 3, 'banco-banho'],
          [0, -1, 'pilha-toalhas', 'norte'], [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
      ],
      // a cozinha só pela galeria; o refeitório e a cozinha não abrem no scriptorium; o quarto e o lavatório não
      // abrem na galeria de cima nem no scriptorium; os três de cima não abrem uns nos outros
      semPorta: [[0, 2], [1, 6], [2, 6], [3, 7], [3, 9], [6, 7], [6, 9], [7, 8], [8, 9]],
    },
    {
      // o PORÃO (pela escada do quarto da Sabina): as cópias proibidas e o papel
      nome: 'o porão das cópias',
      nivel: -1,
      w: 42,
      h: 10,
      parede: '#7a6e60',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      comodos: [
        comodo('porão das cópias proibidas', CO.proibidas, PEDRA_ESCURA, [
          [0, 0, 'estante-copias'], [2, 0, 'estante-copias'], [4, 0, 'estante-copias'], [6, 0, 'estante-copias'], [8, 0, 'estante-copias'], [11, 0, 'lamparina-copista'], [13, 0, 'caixote-livros'], [14, 0, 'caixote-livros'], [-1, 0, 'barril'],
          [0, 4, 'escora-viga', 'leste'],
          [4, 4, 'mesa-copiar'], [4, 5, 'banco', 'norte'], [8, 4, 'mesa-copiar'], [8, 5, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [16, -1, 'pilha-rolos', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
        comodo('porão do papel', CO.papel, TERRA_ESCURA, [
          [0, 0, 'rolos-pergaminho'], [2, 0, 'caixas-velhas'], [3, 0, 'caixas-velhas'], [4, 0, 'caixas-velhas'], [6, 0, 'tabuas-empilhadas'], [9, 0, 'barril'], [11, 0, 'sacos-grao'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'potes-tinta-preta', 'oeste'], [-1, 5, 'potes-tinta', 'oeste'],
          [2, 3, 'caixas-velhas'], [6, 3, 'mesa-oficina'], [6, 4, 'banco', 'norte'], [12, 3, 'caixote-livros'], [15, 3, 'tabuas-empilhadas'],
          [0, -1, 'cesto-penas', 'norte'], [4, -1, 'pilha-rolos', 'norte'], [9, -1, 'caixas-velhas', 'norte'], [14, -1, 'lanterna-fossor', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, CO.quarto, 2, 2)],
  sentar: [lugar(0, CO.sala, -1, 3)],
  mover: { 'dentro-copistas': lugar(0, CO.scriptorium, 3, 3) },
  estantes: ESTANTES_DOS_COPISTAS,
  olhar: [
    olhe(0, CO.copias, 16, 3, 'O balcão dos copistas. Quem traz um livro para copiar sempre pergunta: e o original, é de quem? A Sabina responde sempre igual: agora é de dois.'),
    olhe(0, CO.quarto, 5, 0, '', {
      abrir: { titulo: 'A cômoda da Sabina', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Pena gasta', icone: 'pena', texto: 'Uma pena de copiar gasta até o toco. A Sabina guarda todas as que acabaram, amarradas por ano. Este ano já são onze.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Lista dos de cor', icone: 'pagina', texto: 'Os livros que cada copista da casa sabe de cor. Do lado de cada nome, um número. A soma, embaixo, sublinhada: SE QUEIMAREM TUDO DE NOVO, A GENTE ESCREVE DE NOVO.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(0, CO.cima, 15, 0, 'A galeria em volta do scriptorium. Os copistas andam aqui para descansar os olhos, sempre no mesmo sentido, recitando baixinho o que estão copiando.'),
    olhe(1, CO.proibidas, 4, 4, 'A mesa do porão. Uma cópia pela metade de um livro que a Lei mandou recolher. A tinta ainda está fresca. A Sabina copia aqui de noite, com a lamparina tapada.'),
    olhe(0, CO.refeitorio, 2, 3, 'Embaixo da mesa do refeitório, riscadas na madeira, as iniciais de todos os copistas da casa. E uma a mais, no meio, sem letra: só um círculo.', { escondida: true }),
  ],
};

// ================================================================ OS PERGAMINHOS DO ÁTALO
// Na frente a loja dos pergaminhos (as peles prontas penduradas, os rolos e o balcão); do lado, separada pelo
// corredor que sobe pela casa inteira, a sala das tinas de cal, comprida, e atrás dela a sala de raspar (com a
// escada do secadouro). Atrás da loja, o corredor de trás leva à cozinha e à sala de jantar; no fundo o quarto
// do Átalo, a latrina e a sala.
const PE = {
  loja: [1, 22, 24, 30] as R,
  tinas: [30, 13, 40, 30] as R,
  corredor: [26, 1, 28, 30] as R,
  tras: [1, 18, 24, 20] as R,
  cozinha: [1, 10, 11, 16] as R,
  jantar: [13, 10, 24, 16] as R,
  quarto: [1, 1, 9, 8] as R,
  latrina: [11, 1, 16, 8] as R,
  sala: [18, 1, 24, 8] as R,
  raspar: [30, 1, 40, 11] as R,
  prontos: [1, 1, 20, 8] as R,
  secadouro: [22, 1, 40, 8] as R,
};
const PERGAMINHEIRO: Planta = {
  porta: 12,
  parede: '#d8c8a8',
  paredeEstilo: 'reboco',
  escadas: [{ x: 39, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'os pergaminhos',
      w: 42,
      h: 32,
      larguraDasPortas: 2,
      portasPrincipais: [0, 2, 3],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja: as peles prontas penduradas, os nichos de rolos, a mesa de mostrar e o balcão
        comodo('loja dos pergaminhos', PE.loja, TABUA_MEL, [
          [0, 0, 'rolos-pergaminho'], [1, 0, 'peles-na-parede'], [2, 0, 'peles-na-parede'], [3, 0, 'peles-na-parede'], [5, 0, 'nichos-cartas'], [8, 0, 'pilha-rolos'],
          [15, 0, 'peles-na-parede'], [16, 0, 'peles-na-parede'], [18, 0, 'nichos-cartas'], [-2, 0, 'rolos-pergaminho'], [-1, 0, 'vaso-grande'],
          [0, 3, 'couro-rolos', 'leste'], [0, 5, 'pilha-rolos', 'leste'], [0, 7, 'barril', 'leste'], [-1, 6, 'estandarte-livro', 'oeste'],
          [4, 3, 'mesa-leitura'], [4, 4, 'banco', 'norte'], [9, 3, 'mesa-copiar'], [9, 4, 'banco', 'norte'], [4, 6, 'couro-rolos'],
          [16, 4, 'balcao'], [17, 3, 'banco', 'sul'],
          [0, -1, 'banco-espera', 'norte'], [6, -1, 'placa-precos', 'norte'], [16, -1, 'cesto-penas', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e0d0b0' }),
        // 1: a sala das tinas: as tinas de cal em fila, onde a pele descansa três semanas antes de virar folha
        comodo('sala das tinas', PE.tinas, PEDRA, [
          [0, 0, 'tina-cal'], [1, 0, 'tina-cal'], [2, 0, 'tina-cal'], [-3, 0, 'tina-cal'], [-2, 0, 'tina-cal'], [-1, 0, 'baldes-cal'],
          [-1, 3, 'tina-cal', 'oeste'], [-1, 5, 'tina-cal', 'oeste'], [-1, 7, 'tina-cal', 'oeste'], [-1, 9, 'tina-cal', 'oeste'], [-1, 11, 'tanque-lavar', 'oeste'], [-1, 14, 'barril', 'oeste'],
          [0, 2, 'peles-na-parede', 'leste'], [0, 4, 'peles-na-parede', 'leste'], [0, 11, 'pilha-lenha', 'leste'], [0, 13, 'carrinho-terra', 'leste'],
          [3, 3, 'tina-cal'], [5, 3, 'tina-cal'], [7, 3, 'tina-cal'], [3, 8, 'tina-cal'], [5, 8, 'tina-cal'], [7, 8, 'tina-cal'],
          [4, 12, 'mesa-raspar'], [4, 13, 'banco', 'norte'],
          [0, -1, 'balde-agua', 'norte'], [2, -1, 'facas-raspar', 'norte'], [5, -1, 'sabao-cinza', 'norte'], [-1, -1, 'balde-agua', 'norte'],
        ], { paredeEstilo: 'pedra', parede: '#b8b0a0' }),
        // 2: o corredor que sobe pela casa inteira
        comodo('corredor', PE.corredor, TABUA, [
          [0, 0, 'vaso-grande'], [2, 0, 'vaso-grande'], [0, 9, 'lamparina-pendurada', 'leste'], [2, 12, 'lamparina-pendurada', 'oeste'], [0, -1, 'vaso-papiro'], [2, -1, 'cesto-penas'],
          [1, 9, 'passadeira', 'leste'],
        ]),
        // 3: o corredor de trás da loja
        comodo('corredor de trás', PE.tras, TABUA, [
          [0, 0, 'vaso-grande'], [10, 0, 'lamparina-pendurada'], [21, 0, 'vaso-grande'],
          [2, 2, 'banco-espera', 'norte'], [16, 2, 'banco-espera', 'norte'],
          [7, 1, 'passadeira'],
        ]),
        // 4: a cozinha
        comodo('cozinha', PE.cozinha, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [8, 0, 'balcao-potes'], [-1, 0, 'pilha-lenha'],
          [0, 2, 'tanque-agua', 'leste'], [0, 5, 'barril', 'leste'],
          [4, 3, 'mesa-massa'], [4, 4, 'banco', 'norte'],
          [2, -1, 'sacos-farinha', 'norte'], [-3, -1, 'despensa', 'norte'], [-1, -1, 'cesto-legumes', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e4d8' }),
        // 5: a sala de jantar
        comodo('sala de jantar', PE.jantar, XADREZ, [
          [0, 0, 'anforas-vinho'], [2, 0, 'afresco'], [4, 0, 'comoda'], [-1, 0, 'vaso-grande'],
          [4, 3, 'mesa-familia'], [4, 2, 'cadeira', 'sul'], [5, 2, 'cadeira', 'sul'], [4, 4, 'cadeira', 'norte'], [5, 4, 'cadeira', 'norte'],
          [-1, 3, 'braseiro', 'oeste'],
          [0, -1, 'cesto-paes', 'norte'], [-1, -1, 'vaso-girassol', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e0d0b0' }),
        // 6: o quarto do Átalo (pela cozinha)
        comodo('quarto do Átalo', PE.quarto, TABUA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [-1, 0, 'vaso-grande'],
          [-1, 3, 'bau-remendado', 'oeste'], [-1, 5, 'estante', 'oeste'],
          [3, 4, 'mesa'], [3, 5, 'cadeira', 'norte'],
          [0, -1, 'cesto-roupa', 'norte'],
        ], { paredeEstilo: 'reboco', parede: '#e4d8c0' }),
        // 7: a latrina (pela sala)
        comodo('latrina', PE.latrina, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'bacia-barbeiro'], [-1, 0, 'jarros-perfume'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'ganchos-toalha', 'leste'],
          [2, 4, 'banco-banho'],
          [3, -1, 'cesto-roupa', 'norte'], [-1, -1, 'pilha-toalhas', 'norte'],
        ], { paredeEstilo: 'azulejo', parede: '#dce4e4' }),
        // 8: a sala
        comodo('sala', PE.sala, MOSAICO, [
          [0, 0, 'larario'], [1, 0, 'castical'], [3, 0, 'estante'], [-1, 0, 'vaso-grande'],
          [2, 4, 'mesa'],
          [0, -1, 'cadeira-balanco', 'norte'], [-1, -1, 'pilha-almofadas', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#e4d4b4' }),
        // 9: a sala de raspar (as mesas inclinadas, as facas em meia-lua; a escada do secadouro)
        comodo('sala de raspar', PE.raspar, PEDRA_CLARA, [
          [0, 0, 'peles-na-parede'], [1, 0, 'peles-na-parede'], [2, 0, 'peles-na-parede'], [4, 0, 'facas-raspar'], [6, 0, 'ferramentas-parede'], [-1, 0, 'balde-agua'],
          [-1, 3, 'pedra-afiar-mo', 'oeste'], [-1, 5, 'sabao-cinza', 'oeste'], [-1, 8, 'tina-cal', 'oeste'],
          [3, 4, 'mesa-raspar'], [3, 5, 'banco', 'norte'], [7, 4, 'mesa-raspar'], [7, 5, 'banco', 'norte'],
          [0, 9, 'carrinho-terra', 'leste'],
          [0, -1, 'baldes-cal', 'norte'], [2, -1, 'rolos-pergaminho', 'norte'], [-1, -1, 'barril', 'norte'],
        ]),
      ],
      // a sala de jantar não abre no corredor; a latrina só pela sala (o quarto é pela cozinha)
      semPorta: [[2, 5], [4, 7], [5, 7], [6, 7]],
    },
    {
      // o SÓTÃO (pela escada da sala de raspar): o secadouro das peles e os pergaminhos prontos
      nome: 'o secadouro',
      nivel: 1,
      w: 42,
      h: 10,
      parede: '#d0c0a0',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      comodos: [
        comodo('depósito dos pergaminhos', PE.prontos, TABUA_CLARA, [
          [0, 0, 'caixote-livros'], [1, 0, 'caixote-livros'], [2, 0, 'caixote-livros'], [3, 0, 'caixote-livros'], [5, 0, 'nichos-cartas'], [9, 0, 'janela-arco'], [11, 0, 'rolos-pergaminho'], [13, 0, 'pilha-rolos'], [-1, 0, 'barril'],
          [0, 4, 'bau-remendado', 'leste'],
          [5, 4, 'mesa-leitura'], [5, 5, 'banco', 'norte'], [11, 4, 'mesa-registro'], [11, 5, 'banco', 'norte'], [16, 4, 'caixas-velhas'], [17, 4, 'caixas-velhas'], [16, 5, 'caixas-velhas'],
          [0, -1, 'caixote-livros', 'norte'], [1, -1, 'caixote-livros', 'norte'], [8, -1, 'pilha-rolos', 'norte'], [14, -1, 'rolos-pergaminho', 'norte'], [-1, -1, 'vaso-grande', 'norte'],
        ]),
        comodo('secadouro das peles', PE.secadouro, TABUA_VELHA, [
          [0, 0, 'peles-na-parede'], [1, 0, 'peles-na-parede'], [2, 0, 'peles-na-parede'], [3, 0, 'peles-na-parede'], [5, 0, 'janela-arco'],
          [7, 0, 'peles-na-parede'], [8, 0, 'peles-na-parede'], [9, 0, 'peles-na-parede'], [10, 0, 'peles-na-parede'], [12, 0, 'janela-arco'], [-1, 0, 'barril'],
          [3, 3, 'panos-secando'], [7, 3, 'panos-secando'], [11, 3, 'varal-roupa'], [3, 5, 'varal-roupa'], [7, 5, 'tabuas-empilhadas'],
          [-1, 3, 'rolos-corda', 'oeste'],
          [0, -1, 'cesto-roupa', 'norte'], [14, -1, 'baldes-cal', 'norte'], [-1, -1, 'balde-goteira', 'norte'],
        ]),
      ],
    },
  ],
  camas: [lugar(0, PE.quarto, 0, 2)],
  sentar: [lugar(0, PE.jantar, 4, 4)],
  mover: { 'dentro-pergaminheiro': lugar(0, PE.raspar, 3, 4) },
  olhar: [
    olhe(0, PE.tinas, 3, 3, 'As tinas de cal. A pele descansa aqui três semanas antes de virar folha. O cheiro é tão forte que o Átalo diz que é por isso que ninguém da Lei entra para fiscalizar.'),
    olhe(0, PE.loja, 16, 4, 'O balcão do Átalo. Folhas novas, lisinhas, e folhas raspadas, mais baratas. Ele avisa todo freguês: a raspada às vezes ainda lembra o que estava escrito.'),
    olhe(0, PE.quarto, 4, 0, '', {
      abrir: { titulo: 'A cômoda do Átalo', tipo: 'gaveteiro', partes: [
        { nome: 'gaveta de cima', itens: [{ nome: 'Folhas que ele não raspou', icone: 'pagina', texto: 'Pergaminhos velhos que o Átalo devia raspar para vender de novo. Ele leu antes e não teve coragem. São cartas, receitas, uma lição de contas de criança.' }] },
        { nome: 'gaveta do meio', itens: [{ nome: 'Faca velha', icone: 'mao', texto: 'A primeira faca de raspar do Átalo, cega de tanto uso. Ele guarda porque foi com ela que achou a palavra POR QUÊ.' }] },
        { nome: 'gaveta de baixo', itens: [] },
      ] },
    }),
    olhe(1, PE.secadouro, 3, 3, 'As peles esticadas secando, enfileiradas como velas de barco. Quando a janela abre, o secadouro inteiro balança e parece que a casa vai sair navegando.'),
    olhe(0, PE.raspar, 0, 0, 'Uma pele pendurada contra a luz. Por baixo da raspagem aparecem letras antigas, bem fracas: E SE UM DIA ELAS PERGUNTAREM?', { escondida: true }),
  ],
};

export const PLANTAS_GRANDES_MAQUINAS: Record<string, Planta> = {
  'oficina-engrenagens': OFICINA_ENGRENAGENS,
  fundicao: FUNDICAO,
  relojoeiro: RELOJOEIRO,
  'casa-automatos': CASA_AUTOMATOS,
  'ferro-velho': FERRO_VELHO,
  'oficina-lacrada': OFICINA_LACRADA,
  panteao: PANTEAO,
  'escola-retorica': ESCOLA_RETORICA,
  'casa-atores': CASA_ATORES,
  'loja-mascaras': LOJA_MASCARAS,
  encadernador: ENCADERNADOR,
  'livros-salvos': LIVROS_SALVOS,
  'casa-bibliotecaria': CASA_BIBLIOTECARIA,
  'casa-escrivao': CASA_ESCRIVAO,
  copistas: COPISTAS,
  pergaminheiro: PERGAMINHEIRO,
};
