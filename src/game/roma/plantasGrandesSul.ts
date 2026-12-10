import type { Comodo, MovelDaPlanta, Planta } from './plantas';
import type { Frente } from './tamanhoMovel';
import { PLANTAS_SUL } from './plantasSul';
import { CADERNOS_DAS_HORAS, ESTANTE_DAS_MAQUINAS, ESTANTE_DAS_PERGUNTAS, ESTANTE_DO_CEU, ESTANTE_DO_PENDULO, ESTANTE_DOS_RELOGIOS } from './livrosDaSibila';

/**
 * AS CASAS GRANDES DO SUL (10/12/2026, no jeito da casa da Lívia, o protótipo aprovado pelo Lucas: "todas as
 * casas diferentes", "bem gigante e bem detalhada"). As catorze casas do Palatino e da rua das Termas, cada
 * uma com o lugar de trabalho grande na frente (a oficina, a loja, a cozinha do palácio, o posto da guarda, os
 * banhos) e a casa do dono atrás ou em cima (quarto, cozinha, sala de comer, latrina, depósito), às vezes com
 * porão ou sótão. Por dentro elas são maiores do que parecem por fora.
 *
 * As regras dos testes do Lucas (tests/casasGrandesSul.test.ts): corredor com 3 de largura, porta com 2 (3 nas
 * do salão principal e do corredor), nenhum cômodo com menos de 6 de chão, todo chão livre se alcança da porta,
 * nenhum móvel encostado em outro só pela quina, um baú e um tapete por cômodo, sem jardim dentro (o jardineiro
 * fica com as estufas: atrás da casa dele, na cidade, não tem espaço de verdade).
 *
 * Tudo da história das plantas antigas (plantasSul.ts) continua: as falas no mesmo número e no mesmo andar, o
 * que tem dentro das gavetas, a cama, o assento e a coisa de olhar do prédio. As falas novas (no fim de cada
 * lista) e o que tem dentro dos móveis novos são RASCUNHO para o Lucas reescrever.
 *
 * Os móveis de cada cômodo são contados do canto de cima à esquerda DELE (a função `c`); as falas, na sala
 * inteira (`em` ajuda a achar o lugar).
 */

type Ret = [number, number, number, number];
type Piso = Comodo['piso'];
type M = [number, number, string] | [number, number, string, Frente];

/** Um cômodo com os móveis contados do canto de cima à esquerda dele. */
function c(nome: string, r: Ret, piso: Piso, moveis: M[], mais: Partial<Comodo> = {}): Comodo {
  return { nome, r, piso, moveis: moveis.map(([x, y, t, f]) => (f ? [r[0] + x, r[1] + y, t, f] : [r[0] + x, r[1] + y, t])) as MovelDaPlanta[], ...mais };
}
/** O lugar (na sala) do quadradinho (dx, dy) do cômodo. */
const em = (r: Ret, dx: number, dy: number) => ({ x: r[0] + dx, y: r[1] + dy });
/** As falas e o que tem dentro da planta antiga, na ordem (o número delas é o id da coisa: planta-<id>-<n>). */
function falasAntigas(id: string, lugares: { x: number; y: number }[]): NonNullable<Planta['olhar']> {
  const velhas = PLANTAS_SUL[id]!.olhar ?? [];
  if (lugares.length !== velhas.length) throw new Error(`${id}: ${lugares.length} lugares para ${velhas.length} falas`);
  return velhas.map((o, i) => ({ ...o, ...lugares[i]! }));
}

// ---------------------------------------------------------------- os chãos
const TABUA = { tipo: 'tabuas' as const, cor: '#a8885a', cor2: '#7a6040' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#d0b080', cor2: '#a88858' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5a4434', cor2: '#3a2a1e' };
const TABUA_MEL = { tipo: 'tabuas' as const, cor: '#b08458', cor2: '#8a6440' };
const TABUA_VINHO = { tipo: 'tabuas' as const, cor: '#7a4a3a', cor2: '#5a3428' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#9a8a70', cor2: '#6a5a44' };
const TERRA = { tipo: 'terra' as const, cor: '#7a6a44', cor2: '#5e5234' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4e3e2e', cor2: '#2e241a' };
const TERRA_ARGILA = { tipo: 'terra' as const, cor: '#a06a44', cor2: '#c88a5a' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a8e7e', cor2: '#7a6e60' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6e6a64', cor2: '#56524c' };
const PEDRA_CLARA = { tipo: 'pedra' as const, cor: '#c8c0b0', cor2: '#a8a090' };
const PEDRA_MOLHADA = { tipo: 'pedra' as const, cor: '#5a6a72', cor2: '#3e4c54' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#c8784a', cor2: '#b0663c' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#5a6a8a', cor2: '#c8d0e0' };
const LADRILHO_VERDE = { tipo: 'ladrilho' as const, cor: '#6a8a6a', cor2: '#d8e0c8' };
const LADRILHO_ROSA = { tipo: 'ladrilho' as const, cor: '#d89a8a', cor2: '#f0dcd0' };
const LADRILHO_BRANCO = { tipo: 'ladrilho' as const, cor: '#e8e4d8', cor2: '#b8c4c8' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#ece0c8', cor2: '#8a3a2a' };
const MOSAICO_AZUL = { tipo: 'mosaico' as const, cor: '#d0e0e8', cor2: '#3a6a9a' };
const MOSAICO_SOL = { tipo: 'mosaico' as const, cor: '#f0e4c4', cor2: '#c8a040' };
const MOSAICO_ROXO = { tipo: 'mosaico' as const, cor: '#f0e0d0', cor2: '#9a5a7a' };
const MOSAICO_NOITE = { tipo: 'mosaico' as const, cor: '#3a4a6a', cor2: '#c8c8e0' };
const MOSAICO_VERDE = { tipo: 'mosaico' as const, cor: '#e0dcc8', cor2: '#3a6a4a' };
const XADREZ = { tipo: 'xadrez' as const, cor: '#f0ece0', cor2: '#5a8aa4' };
const XADREZ_ESCURO = { tipo: 'xadrez' as const, cor: '#d8c8a8', cor2: '#4a3a2a' };
const XADREZ_VERMELHO = { tipo: 'xadrez' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const MARMORE = { tipo: 'marmore' as const, cor: '#f2ece0', cor2: '#dcd2c0' };
const MARMORE_AZUL = { tipo: 'marmore' as const, cor: '#e8e4dc', cor2: '#7a9ab0' };
const MARMORE_ROSA = { tipo: 'marmore' as const, cor: '#f0e4e0', cor2: '#c8a0a0' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a89050' };
const PALHA_VERDE = { tipo: 'palha' as const, cor: '#b8a868', cor2: '#6a7a3a' };

// ================================================================ A CASA DA SIBILA
// Embaixo, a oficina dos relógios: a recepção, a galeria dos pêndulos (com a escada), a oficina, a sala dos
// relógios parados, a sala das clepsidras (com a escada de pedra do porão), a copa e o lavatório. No meio, a
// casa dela: o patamar, a sala, a sala de jantar, o quarto, a biblioteca, a sala de chá, o banho e o quarto das
// visões. Em cima, a torre do tempo: o relógio grande, as horas da noite, o depósito das peças e o sino. No
// porão, o corredor das águas (que acaba numa porta de bronze para o lado do Oráculo), a cisterna, o pêndulo
// escondido e o arquivo das horas.
const SB0 = { rec: [15, 17, 27, 28], gal: [15, 1, 27, 15], ofi: [1, 1, 13, 14], par: [1, 16, 13, 28], cle: [29, 1, 40, 9], copa: [29, 11, 40, 18], lav: [29, 20, 40, 28] } satisfies Record<string, Ret>;
const SB1 = { pat: [13, 1, 29, 7], sala: [13, 9, 29, 20], jan: [13, 22, 29, 28], qto: [1, 1, 11, 12], bib: [1, 14, 11, 28], cha: [31, 1, 40, 9], ban: [31, 11, 40, 16], vis: [31, 18, 40, 28] } satisfies Record<string, Ret>;
const SB2 = { rel: [10, 1, 31, 13], noi: [1, 15, 17, 28], dep: [19, 15, 30, 28], sino: [32, 15, 40, 28] } satisfies Record<string, Ret>;
const SB3 = { cis: [28, 1, 40, 14], cor: [1, 1, 26, 3], pen: [1, 5, 12, 14], arq: [14, 5, 26, 14] } satisfies Record<string, Ret>;

const CASA_SIBILA: Planta = {
  porta: 21,
  parede: '#d8d4c8',
  escadas: [
    // a escada da galeria sobe para a casa e para a torre (no meio, ela sobe e desce)
    { x: 21, y: 1, de: 0, ate: 2 },
    // a escada de pedra da sala das clepsidras desce para o porão das águas
    { x: 38, y: 1, de: 0, ate: 3, direta: true, tipo: 'escada-pedra' },
  ],
  andares: [
    {
      nome: 'a oficina dos relógios',
      w: 42,
      h: 30,
      parede: '#5a6a8a',
      paredeEstilo: 'azulejo',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção: os relógios dos clientes, o balcão dos consertos e as colunas
        c('recepção', SB0.rec, LADRILHO_AZUL, [
          [0, 0, 'clepsidra-grande'], [1, 0, 'ampulheta-grande'], [2, 0, 'relogio-agua'], [3, 0, 'relogio-agua'], [9, 0, 'banco-marmore'], [12, 0, 'vaso-grande'],
          [0, 2, 'banco-espera', 'leste'], [4, 0, 'castical'], [12, 2, 'banco-espera', 'oeste'], [12, 1, 'relogio-agua'],
          [3, 3, 'coluna-interna'], [3, 8, 'coluna-interna'], [9, 5, 'balcao'], [10, 4, 'cadeira'],
          [0, 10, 'vaso-papiro'], [0, 11, 'vaso-grande'], [12, 10, 'castical'], [12, 11, 'vaso-grande'], [9, 11, 'banco-marmore'],
          [4, 4, 'tapete-grande'],
        ]),
        // 1: a galeria dos pêndulos, da recepção até a escada (os pêndulos balançam no meio)
        c('galeria dos pêndulos', SB0.gal, MOSAICO_NOITE, [
          [0, 0, 'clepsidra-grande'], [1, 0, 'lampada-azul'], [4, 0, 'tocheiro'], [8, 0, 'tocheiro'], [11, 0, 'lampada-azul'], [12, 0, 'clepsidra-grande'],
          [0, 2, 'banco-marmore', 'leste'], [12, 7, 'banco-marmore', 'oeste'],
          [3, 4, 'pendulo-sibila'], [9, 4, 'pendulo-sibila'], [3, 9, 'coluna-interna'], [9, 9, 'coluna-interna'],
          [0, 10, 'busto-poeta'], [0, 12, 'vaso-grande'], [0, 14, 'vaso-grande'], [12, 14, 'vaso-grande'],
          [6, 6, 'passadeira', 'leste'],
        ]),
        // 2: a oficina: as bancadas na parede, a mesa do relojoeiro no meio, o bronze e as peças
        c('oficina', SB0.ofi, TABUA_ESCURA, [
          [0, 0, 'relogio-agua'], [1, 0, 'relogio-agua'], [2, 0, 'bancada-engrenagens'], [5, 0, 'prateleira-miniaturas'], [7, 0, 'engrenagens-caixa'], [8, 0, 'caixa-parafusos'], [9, 0, 'bancada-engrenagens'], [12, 0, 'clepsidra-quebrada'],
          [0, 2, 'estante', 'leste'], [0, 5, 'ferramentas-parede', 'leste'], [0, 7, 'pilha-sucata'], [0, 8, 'engrenagens-caixa'], [0, 11, 'bau-pecas'], [0, 12, 'fogareiro'], [0, 13, 'pilha-lenha'],
          [2, 13, 'balde-agua'], [3, 13, 'tabuas-empilhadas'], [6, 13, 'barras-bronze'], [7, 13, 'lingotes'], [12, 13, 'vaso-grande'],
          [12, 2, 'relogio-agua'], [12, 10, 'mesa-oficina', 'oeste'],
          [4, 5, 'mesa-relojoeiro'], [6, 5, 'mesa-engrenagens'], [4, 6, 'banco', 'norte'], [6, 6, 'banco', 'norte'],
          [4, 9, 'mesa-engrenagens'], [5, 10, 'banco', 'norte'], [8, 9, 'ampulheta-grande'],
        ]),
        // 3: a sala dos relógios parados (cada um parou no dia em que alguém foi embora)
        c('sala dos relógios parados', SB0.par, PEDRA_ESCURA, [
          [0, 0, 'clepsidra-quebrada'], [1, 0, 'relogio-agua'], [2, 0, 'relogio-agua'], [3, 0, 'ampulheta-grande'], [5, 0, 'castical'], [7, 0, 'clepsidra-grande'], [9, 0, 'castical'], [11, 0, 'ampulheta-grande'], [12, 0, 'clepsidra-quebrada'],
          [0, 3, 'estante', 'leste'], [0, 7, 'lampada-azul'], [0, 8, 'relogio-agua'], [0, 10, 'caixa-lembrancas'], [0, 12, 'vaso-grande'],
          [12, 2, 'lampada-azul'], [12, 11, 'banco-espera', 'oeste'],
          [3, 12, 'banco-espera'], [7, 12, 'velas-chao'], [8, 12, 'velas-chao'],
          [5, 6, 'mesa'], [5, 5, 'banco'], [5, 7, 'banco', 'norte'], [6, 7, 'banco', 'norte'],
          [4, 5, 'tapete-azul'],
        ]),
        // 4: a sala das clepsidras: a água que enche os relógios da casa, e a escada de pedra do porão
        c('sala das clepsidras', SB0.cle, LADRILHO_BRANCO, [
          [0, 0, 'cano-chumbo'], [1, 0, 'tanque-agua'], [3, 0, 'nivel-agua'], [4, 0, 'tanque-agua'], [6, 0, 'cano-chumbo'], [11, 0, 'jarra-gotas'],
          [4, 4, 'tanque-divisor'], [0, 7, 'medidor-agua'], [0, 8, 'balde-agua'],
          [11, 3, 'relogio-agua'], [11, 4, 'relogio-agua'], [11, 7, 'ferramentas-aguadeiro'], [11, 8, 'jarra-oleo'], [9, 8, 'barril-azul'],
        ]),
        // 5: a copa da oficina (a despensa da Sibila, o fogão e a mesa do chá dos ajudantes)
        c('copa', SB0.copa, LADRILHO, [
          [1, 0, 'despensa'], [3, 0, 'potes-ervas'], [8, 0, 'fogao'], [10, 0, 'tanque-agua'],
          [11, 2, 'prateleira-vasos', 'oeste'], [11, 5, 'pilha-lenha'], [11, 6, 'caldeirao'], [11, 7, 'barril'],
          [0, 7, 'cesto-legumes'], [1, 7, 'sacos-farinha'], [6, 7, 'cesto-paes'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [3, 3, 'tapete'],
        ]),
        // 6: o lavatório (a latrina com água corrente, a pia, o espelho e as toalhas)
        c('lavatório', SB0.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [6, 0, 'espelho-bronze'], [7, 0, 'bacia-barbeiro'], [10, 0, 'jarra-gotas'], [11, 0, 'pilha-toalhas'], [11, 1, 'ganchos-toalha'],
          [11, 4, 'jarros-perfume'], [11, 7, 'cabide-toalhas'], [11, 8, 'balde-agua'], [0, 7, 'sabao-cinza'], [0, 8, 'vaso-grande'], [5, 8, 'cesto-roupa'], [6, 8, 'pilha-toalhas'],
          [5, 4, 'banco-banho'], [4, 3, 'tapete-azul'],
        ]),
      ],
      // a oficina não se abre na sala dos relógios parados; a copa só pela galeria e pelas clepsidras
      semPorta: [[2, 3], [5, 6], [5, 0]],
    },
    {
      nome: 'a casa da Sibila',
      w: 42,
      h: 30,
      parede: '#d8d4c8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar da escada
        c('patamar', SB1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [1, 0, 'relogio-agua'], [5, 0, 'tocheiro'], [11, 0, 'tocheiro'], [15, 0, 'relogio-agua'], [16, 0, 'vaso-grande'],
          [0, 6, 'banco-espera', 'norte'], [15, 6, 'banco-espera'],
          [8, 3, 'passadeira', 'leste'],
        ]),
        // 1: a sala: o sofá, a mesa do chá frio com a conta enorme, o jogo de dados, o altarzinho e o gato
        c('sala', SB1.sala, MOSAICO_AZUL, [
          [0, 0, 'estante'], [2, 0, 'larario'], [4, 0, 'castical'], [5, 0, 'prateleira-vasos'], [12, 0, 'relogio-agua'], [13, 0, 'pilha-almofadas'], [16, 0, 'vaso-grande'], [16, 1, 'relogio-agua'],
          [0, 2, 'sofa', 'leste'], [2, 3, 'mesa-chas'], [16, 7, 'clepsidra-grande'], [16, 8, 'ampulheta-grande'],
          [11, 5, 'mesa-familia'], [11, 4, 'banco'], [11, 6, 'banco', 'norte'], [12, 6, 'banco', 'norte'],
          [4, 7, 'mesa-dados'], [4, 8, 'banco', 'norte'], [5, 8, 'banco', 'norte'],
          [0, 11, 'braseiro'], [1, 11, 'gato-taberna'], [2, 11, 'cesto-roupa'], [3, 11, 'vaso-papiro'], [13, 11, 'vaso-grande'], [14, 11, 'pilha-almofadas'],
          [10, 4, 'tapete-azul'],
        ]),
        // 2: a sala de jantar (a mesa comprida com as quatro cadeiras e os dois divãs: a Sibila janta com quem
        // aparecer)
        c('sala de jantar', SB1.jan, XADREZ, [
          [0, 0, 'vaso-grande'], [1, 0, 'prateleira-vasos'], [12, 0, 'afresco'], [13, 0, 'relogio-agua'], [16, 0, 'vaso-grande'],
          [0, 6, 'cesto-paes'], [1, 6, 'anforas-vinho'], [8, 6, 'braseiro'], [14, 6, 'comoda'],
          [7, 3, 'mesa-comprida'], [7, 2, 'cadeira'], [9, 2, 'cadeira'], [7, 4, 'cadeira', 'norte'], [9, 4, 'cadeira', 'norte'],
          [3, 3, 'leito-mesa', 'leste'], [12, 3, 'leito-mesa', 'oeste'],
          [6, 2, 'tapete-grande'],
        ]),
        // 3: o quarto da Sibila (a cama grande, a cômoda do véu azul, a roca e o incenso)
        c('quarto da Sibila', SB1.qto, TABUA_CLARA, [
          [0, 0, 'clepsidra-grande'], [1, 0, 'cama-grande'], [3, 0, 'castical'], [5, 0, 'espelho-bronze'], [6, 0, 'comoda'], [8, 0, 'janela-arco'], [9, 0, 'relogio-agua'], [10, 0, 'vaso-grande'],
          [0, 4, 'estante', 'leste'], [0, 8, 'bau-remendado'], [0, 10, 'cesto-roupa'], [0, 11, 'pilha-almofadas'],
          [3, 11, 'roca'], [6, 11, 'incensario'], [9, 11, 'lampada-azul'], [10, 11, 'vaso-papiro'], [10, 7, 'espelho-camarim'],
          [4, 6, 'mesa'], [4, 7, 'banco', 'norte'], [3, 5, 'tapete'],
        ]),
        // 4: a biblioteca (as estantes escritas à mão: os relógios, o céu, as perguntas, as máquinas)
        c('biblioteca', SB1.bib, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'estante-alta'], [5, 0, 'estante'], [7, 0, 'estante-alta'], [10, 0, 'vaso-papiro'],
          [0, 3, 'estante-copias', 'leste'], [0, 7, 'lamparina-pendurada', 'leste'], [0, 10, 'caixote-livros'], [0, 14, 'pilha-rolos'],
          [3, 14, 'globo-celeste'], [5, 14, 'estante-tabuinhas'], [8, 14, 'livros-chao'], [10, 14, 'vaso-grande'],
          [10, 7, 'estante-astro', 'oeste'], [10, 11, 'escada-biblioteca'],
          [4, 6, 'mesa-leitura'], [4, 7, 'banco', 'norte'], [4, 10, 'mesa-copista'], [5, 11, 'banco', 'norte'], [7, 9, 'lamparina-copista'],
          [3, 5, 'tapete-grande'],
        ]),
        // 5: a sala de chá (a Sibila toma uma xícara a cada hora cheia)
        c('sala de chá', SB1.cha, MOSAICO_SOL, [
          [0, 0, 'relogio-agua'], [1, 0, 'prateleira-vasos'], [3, 0, 'fogareiro'], [4, 0, 'jarra-gotas'], [7, 0, 'janela-arco'], [9, 0, 'vaso-girassol'],
          [9, 3, 'diva', 'oeste'], [9, 8, 'pilha-almofadas'],
          [0, 8, 'cesto-ervas'], [1, 8, 'potes-ervas'], [4, 8, 'banco-canto'],
          [4, 4, 'mesa-chas'], [4, 3, 'banco'], [5, 5, 'banco', 'norte'],
          [3, 3, 'esteira'],
        ]),
        // 6: o banho da Sibila (a latrina, a pia, o tanque de água fria e as toalhas)
        c('banho da Sibila', SB1.ban, LADRILHO_VERDE, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [6, 0, 'espelho-bronze'], [7, 0, 'jarros-perfume'], [9, 0, 'pilha-toalhas'], [9, 1, 'ganchos-toalha'],
          [5, 3, 'tanque-frio'], [0, 5, 'cesto-roupa'], [8, 5, 'cabide-toalhas'], [9, 5, 'balde-agua'],
        ]),
        // 7: o quarto das visões (a bacia de água escura, o tripé da fumaça, o espelho coberto)
        c('quarto das visões', SB1.vis, MOSAICO_NOITE, [
          [2, 0, 'mapa-estrelas'], [3, 0, 'castical'], [5, 0, 'tripe-fumaca'], [6, 0, 'castical'], [7, 0, 'ampulheta-grande'], [9, 0, 'espelho-coberto'],
          [9, 4, 'diva', 'oeste'], [9, 8, 'clepsidra-grande'], [0, 5, 'lampada-azul'], [0, 7, 'estante-astro', 'leste'],
          [0, 10, 'cristais-brutos'], [1, 10, 'jarro-sagrado'], [4, 10, 'incensario'], [7, 10, 'velas-chao'], [8, 10, 'caixa-lembrancas'], [9, 10, 'vaso-papiro'],
          [4, 5, 'bacia-sagrada'], [3, 5, 'banco-augure'], [5, 5, 'banco-augure'],
          [3, 4, 'tapete-azul'],
        ]),
      ],
      semPorta: [[3, 1], [4, 3], [4, 2], [5, 1], [5, 6], [6, 7], [7, 2]],
    },
    {
      nome: 'a torre do tempo',
      w: 42,
      h: 30,
      parede: '#e8e4dc',
      paredeEstilo: 'marmore',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: a sala do relógio grande (no meio, o relógio maior da casa: a bacia, os dois relógios e as rodas)
        c('sala do relógio grande', SB2.rel, MARMORE, [
          [0, 0, 'clepsidra-grande'], [1, 0, 'relogio-agua'], [2, 0, 'relogio-agua'], [4, 0, 'ampulheta-grande'], [7, 0, 'pendulo-sibila'], [9, 0, 'castical'], [13, 0, 'castical'], [15, 0, 'pendulo-sibila'], [18, 0, 'ampulheta-grande'], [19, 0, 'relogio-agua'], [20, 0, 'relogio-agua'], [21, 0, 'clepsidra-grande'],
          [0, 3, 'estante', 'leste'], [0, 7, 'engrenagens-caixa'], [0, 9, 'mesa-engrenagens', 'leste'], [0, 12, 'caixa-parafusos'],
          [21, 3, 'bancada-engrenagens', 'oeste'], [21, 7, 'lampada-bronze'], [21, 9, 'estante-alta', 'oeste'], [21, 12, 'pilha-sucata'],
          [1, 12, 'tocheiro'], [8, 12, 'banco-marmore'], [11, 12, 'tocheiro'], [18, 12, 'banco-marmore'],
          [10, 5, 'tanque-divisor'], [9, 5, 'relogio-agua'], [12, 5, 'relogio-agua'], [10, 4, 'engrenagens-caixa'], [11, 4, 'clepsidra-quebrada'],
          [3, 7, 'mesa-relojoeiro'], [3, 8, 'banco', 'norte'], [16, 7, 'mesa-calculos'], [16, 8, 'banco', 'norte'],
          [7, 10, 'coluna-interna'], [14, 10, 'coluna-interna'],
          [9, 8, 'tapete-azul-grande'],
        ]),
        // 1: a sala das horas da noite (o mapa das estrelas, o planetário, a luneta)
        c('sala das horas da noite', SB2.noi, MOSAICO_NOITE, [
          [0, 0, 'estante-astro'], [2, 0, 'mapa-estrelas'], [3, 0, 'globo-celeste'], [5, 0, 'janela-arco'], [6, 0, 'telescopio-pequeno'], [8, 0, 'lampada-bronze'], [15, 0, 'castical'],
          [0, 3, 'diva', 'leste'], [0, 7, 'cesto-estrelas'], [0, 10, 'caixote-livros'], [0, 13, 'ampulheta-grande'], [1, 13, 'pilha-rolos'],
          [3, 13, 'estante'], [7, 13, 'luneta-helios'], [8, 13, 'banco-augure'], [12, 13, 'rolos-pergaminho'], [13, 13, 'pilha-mapas'], [14, 13, 'tinteiro-azul'], [16, 13, 'vaso-papiro'],
          [16, 0, 'estante-copias', 'oeste'], [16, 4, 'estante-tabuinhas', 'oeste'], [16, 9, 'lampada-azul'],
          [6, 6, 'planetario'], [9, 6, 'mesa-desenho-ceu'], [9, 7, 'banco-augure', 'norte'], [10, 5, 'banco'], [13, 8, 'ampulheta-grande'],
          [4, 9, 'mesa-leitura'], [4, 10, 'banco', 'norte'],
          [8, 5, 'tapete-azul'],
        ]),
        // 2: o depósito das peças (as caixas, a sucata, a máquina coberta e o relógio quebrado)
        c('depósito das peças', SB2.dep, PEDRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [2, 0, 'bau-pecas'], [8, 0, 'rodas-empilhadas'], [9, 0, 'tabuas-empilhadas'], [11, 0, 'caixas-velhas'],
          [0, 3, 'prateleira-vasos', 'leste'], [0, 7, 'engrenagens-caixa'], [0, 8, 'caixa-parafusos'], [0, 12, 'clepsidra-quebrada'], [0, 13, 'pilha-sucata'],
          [3, 13, 'tabuas-empilhadas'], [7, 13, 'barras-bronze'], [8, 13, 'lingotes'], [11, 13, 'caixas-velhas'],
          [11, 3, 'escora-viga'], [11, 10, 'pilha-sucata'],
          [5, 8, 'mesa-oficina'], [5, 9, 'banco', 'norte'], [6, 4, 'maquina-coberta'],
        ]),
        // 3: a sala do sino (o sino das horas, a corda, a roldana)
        c('sala do sino', SB2.sino, PEDRA_CLARA, [
          [0, 0, 'rolos-corda'], [1, 0, 'roldana-farol'], [2, 0, 'caixas-velhas'], [4, 0, 'janela-arco'], [8, 0, 'lampada-bronze'],
          [8, 3, 'banco-espera', 'oeste'], [8, 8, 'ampulheta-grande'], [8, 12, 'cesto-roupa'], [8, 13, 'vaso-grande'],
          [0, 3, 'lanterna-fossor'], [0, 10, 'bau-viajante'], [0, 13, 'balde-agua'], [3, 13, 'castical'], [5, 13, 'cesto-pavios'],
          [4, 6, 'sino-leilao'], [3, 9, 'mesa'], [3, 10, 'banco', 'norte'], [4, 10, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 2]],
    },
    {
      // o PORÃO DAS ÁGUAS (embaixo da oficina, pela escada de pedra das clepsidras)
      nome: 'o porão das águas',
      nivel: -1,
      w: 42,
      h: 16,
      parede: '#5a6064',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a cisterna (a água dos relógios da casa, entre as colunas)
        c('cisterna', SB3.cis, PEDRA_MOLHADA, [
          [2, 0, 'cano-chumbo'], [3, 0, 'roda-comporta'], [5, 0, 'tanque-agua'], [8, 0, 'nivel-agua'], [12, 0, 'lanterna-fossor'],
          [12, 3, 'cano-chumbo'], [12, 6, 'medidor-agua'], [12, 9, 'tanque-agua', 'oeste'], [12, 13, 'balde-agua'],
          [0, 13, 'barril-azul'], [4, 13, 'ferramentas-aguadeiro'], [8, 13, 'roda-comporta'], [0, 6, 'lampada-azul'], [0, 10, 'escora-viga'],
          [4, 6, 'tanque-divisor'], [6, 6, 'tanque-divisor'],
          [2, 4, 'coluna-interna'], [10, 4, 'coluna-interna'], [2, 10, 'coluna-interna'], [10, 10, 'coluna-interna'],
        ]),
        // 1: o corredor das águas (no fim dele, a porta de bronze para o lado do Oráculo)
        c('corredor das águas', SB3.cor, PEDRA_ESCURA, [
          [0, 1, 'porta-cofre', 'leste'], [4, 0, 'lamparina-pendurada'], [9, 0, 'nicho-anfora'], [12, 0, 'lamparina-pendurada'], [20, 0, 'lamparina-pendurada'], [12, 2, 'balde-goteira'],
          [10, 1, 'passadeira'],
        ]),
        // 2: a sala do pêndulo escondido (o pêndulo que ninguém empurra, o tripé do oráculo, o pássaro de bronze)
        c('sala do pêndulo escondido', SB3.pen, TABUA_VELHA, [
          [0, 0, 'castical'], [1, 0, 'clepsidra-quebrada'], [8, 0, 'castical'], [10, 0, 'serpentes-bronze'], [11, 0, 'castical'],
          [5, 4, 'pendulo-sibila'], [6, 4, 'tripe-oraculo'],
          [0, 3, 'passaro-mecanico'], [0, 4, 'bracos-metal'], [0, 8, 'caixa-lembrancas'],
          [11, 3, 'mesa-escrivao', 'oeste'], [10, 4, 'banco'], [11, 8, 'estante-alta', 'oeste'],
          [3, 9, 'velas-chao'], [4, 9, 'velas-chao'], [8, 9, 'jarro-sagrado'], [9, 9, 'cesto-esquecidos'],
        ]),
        // 3: o arquivo das horas (os cadernos de cada relógio da cidade, ano por ano)
        c('arquivo das horas', SB3.arq, TABUA_ESCURA, [
          [0, 0, 'estante-cadernos'], [2, 0, 'arquivo-gaveteiro'], [9, 0, 'arquivo-gaveteiro'], [11, 0, 'estante-cadernos'],
          [0, 3, 'estante-copias', 'leste'], [0, 8, 'pilha-rolos'], [0, 9, 'caixote-livros'],
          [12, 3, 'estante-copias', 'oeste'], [12, 9, 'lamparina-copista'],
          [4, 9, 'pilha-mapas'], [8, 9, 'rolos-pergaminho'],
          [5, 5, 'mesa-copista'], [5, 6, 'banco', 'norte'], [4, 4, 'tapete'],
        ]),
      ],
      // o pêndulo e o arquivo só pelo corredor
      semPorta: [[2, 3], [3, 0]],
    },
  ],
  camas: [{ andar: 1, x: 2, y: 2 }],
  sentar: [{ andar: 1, ...em(SB1.sala, 11, 6) }],
  mover: { 'dentro-casa-sibila': { andar: 0, x: 1, y: 1 } },
  estantes: [
    { andar: 1, x: 1, y: 14, titulo: 'A estante dos relógios', livros: ESTANTE_DOS_RELOGIOS },
    { andar: 1, x: 3, y: 14, titulo: 'A estante alta do céu', livros: ESTANTE_DO_CEU },
    { andar: 1, x: 6, y: 14, titulo: 'A estante das perguntas', livros: ESTANTE_DAS_PERGUNTAS },
    { andar: 1, x: 8, y: 14, titulo: 'A estante das máquinas', livros: ESTANTE_DAS_MAQUINAS },
    { andar: 3, x: 12, y: 13, titulo: 'A estante do pêndulo', livros: ESTANTE_DO_PENDULO },
    { andar: 3, x: 14, y: 5, titulo: 'Os cadernos das horas', livros: CADERNOS_DAS_HORAS },
  ],
  olhar: [
    ...falasAntigas('casa-sibila', [
      em(SB0.gal, 3, 4), em(SB0.ofi, 4, 5), em(SB0.par, 5, 6), em(SB0.rec, 0, 0),
      em(SB1.sala, 11, 5), em(SB1.bib, 4, 6),
      em(SB2.rel, 9, 5), em(SB2.noi, 2, 0), em(SB2.dep, 0, 12),
      em(SB0.ofi, 5, 0), em(SB1.qto, 6, 0), em(SB0.copa, 1, 0),
    ]),
    // ---- as falas novas da casa grande (RASCUNHO)
    { andar: 1, ...em(SB1.vis, 4, 5), texto: 'A bacia de água escura em que a Sibila olha antes de dormir. Ela diz que a água não mostra o futuro: mostra as perguntas.' },
    { andar: 2, ...em(SB2.sino, 4, 6), texto: 'O sino das horas. A Sibila toca uma vez por hora, até de noite. Os vizinhos reclamam. Ela diz que o tempo não dorme.' },
    { andar: 3, ...em(SB3.cor, 0, 1), texto: 'No fim do corredor, uma porta de bronze redonda, sem maçaneta e sem fechadura. Encostando a orelha, se ouve um zumbido baixinho. Para lá fica o templo de Apolo.' },
    { andar: 3, ...em(SB3.pen, 5, 4), texto: 'Um pêndulo enorme, escondido embaixo da casa. Ele balança devagar, sem ninguém empurrar. A Sibila diz que ele marca uma hora que ainda não chegou.' },
    { andar: 3, ...em(SB3.cis, 4, 6), texto: 'A cisterna da casa: a água de todos os relógios vem daqui. Na água parada, as colunas parecem descer sem fim.' },
    { andar: 3, ...em(SB3.pen, 6, 4), texto: 'Riscadas no pé do tripé, bem pequenas: três estrelas e um relógio sem ponteiros.', escondida: true },
  ],
};

// ================================================================ O VIVEIRO DO PALÁCIO
// Embaixo, o viveiro: a entrada com o balcão, o aviário grande (as gaiolas, os poleiros, o bebedouro do meio e
// as colunas), o pombal, a enfermaria das aves, a sala do tratador e a copa. Em cima, a casa do tratador: o
// patamar, a sala, o quarto dele, o lavatório, o quarto do ajudante, a sala de jantar, a varanda dos
// passarinhos (coberta), a cozinha e o depósito das sementes.
const VV0 = { ent: [11, 15, 22, 27], avi: [1, 1, 22, 13], pom: [24, 1, 36, 7], enf: [24, 9, 36, 17], tra: [1, 15, 9, 27], copa: [24, 19, 36, 27] } satisfies Record<string, Ret>;
const VV1 = { pat: [13, 15, 25, 20], sala: [13, 1, 25, 13], qto: [1, 1, 11, 10], lav: [1, 12, 11, 18], aju: [1, 20, 11, 27], jan: [13, 22, 25, 27], var: [27, 1, 36, 9], coz: [27, 11, 36, 20], dep: [27, 22, 36, 27] } satisfies Record<string, Ret>;

const VIVEIRO: Planta = {
  porta: 18,
  parede: '#e8e0c8',
  escadas: [{ x: 21, y: 15, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o viveiro',
      w: 38,
      h: 29,
      parede: '#e8e0c8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada (o balcão do tratador, as gaiolas de quem vem buscar passarinho, a escada)
        c('entrada', VV0.ent, LADRILHO_VERDE, [
          [0, 0, 'gaiola-grande'], [1, 0, 'poleiro'], [2, 0, 'vaso-oliveira'], [7, 0, 'gaiola-grande'], [8, 0, 'poleiro'], [9, 0, 'vaso-grande'],
          [0, 2, 'banco-espera', 'leste'], [0, 9, 'cesto-penas'], [0, 10, 'sementes-aves'], [0, 12, 'vaso-grande'], [1, 12, 'vaso-girassol'],
          [11, 4, 'gaiola-pombos'], [11, 5, 'gaiola-grande'], [11, 10, 'vaso-oliveira'], [11, 11, 'regador-mudas'],
          [3, 12, 'banco-marmore'], [8, 12, 'cesto-roupa'], [9, 12, 'vaso-girassol'],
          [4, 6, 'balcao'], [5, 5, 'cadeira'], [7, 8, 'poleiro'],
        ]),
        // 1: o aviário (as gaiolas e os poleiros nas paredes, o bebedouro no meio, as colunas e as oliveiras)
        c('aviário', VV0.avi, PALHA_VERDE, [
          [0, 0, 'ninhos-pombo'], [1, 0, 'ninhos-pombo'], [3, 0, 'gaiola-grande'], [4, 0, 'poleiro'], [6, 0, 'janela-arco'], [8, 0, 'gaiola-grande'], [9, 0, 'ninho-palha'], [10, 0, 'ninho-palha'],
          [12, 0, 'janela-arco'], [14, 0, 'gaiola-grande'], [15, 0, 'poleiro'], [17, 0, 'cesto-penas'], [19, 0, 'vaso-oliveira'], [20, 0, 'gaiola-grande'],
          [0, 2, 'gaiola-grande'], [0, 3, 'poleiro'], [0, 5, 'sementes-aves'], [0, 6, 'saco-milho'], [0, 8, 'vaso-oliveira'], [0, 9, 'ninho-palha'], [0, 11, 'balde-agua'], [0, 12, 'cesto-penas'],
          [21, 6, 'poleiro'], [21, 7, 'gaiola-pombos'], [21, 8, 'ninho-palha'],
          [2, 12, 'vaso-grande'], [8, 12, 'banco-marmore'], [11, 12, 'banho-passaros'], [12, 12, 'sacos-grao'], [6, 12, 'regador-mudas'], [19, 12, 'regador-mudas'], [20, 12, 'vaso-oliveira'], [21, 12, 'vaso-grande'],
          [10, 6, 'bebedouro-aves'], [10, 4, 'banho-passaros'], [10, 8, 'sementes-aves'], [7, 4, 'poleiro'], [13, 4, 'poleiro'], [5, 6, 'vaso-oliveira'], [15, 6, 'vaso-oliveira'],
          [4, 3, 'coluna-interna'], [17, 3, 'coluna-interna'], [4, 9, 'coluna-interna'], [17, 9, 'coluna-interna'],
        ]),
        // 2: o pombal (os pombos-correio do palácio)
        c('pombal', VV0.pom, PALHA, [
          [0, 0, 'ninhos-pombo'], [1, 0, 'ninhos-pombo'], [3, 0, 'poleiro'], [5, 0, 'janela-arco'], [7, 0, 'gaiola-pombos'], [8, 0, 'gaiola-pombos'], [10, 0, 'ninho-palha'], [11, 0, 'ninho-palha'], [12, 0, 'ninho-palha'],
          [12, 2, 'poleiro'], [12, 3, 'sementes-aves'], [12, 5, 'saco-milho'], [12, 6, 'balde-agua'],
          [3, 6, 'cesto-penas'], [4, 6, 'sacos-grao'], [8, 6, 'banco'], [0, 6, 'vaso-grande'],
          [5, 3, 'bebedouro-aves'], [6, 3, 'poleiro'], [7, 3, 'poleiro'],
        ]),
        // 3: a enfermaria das aves (a mesa dos curativos, os remédios, as gaiolas de quem está sarando)
        c('enfermaria das aves', VV0.enf, LADRILHO_BRANCO, [
          [0, 0, 'prateleira-frascos'], [3, 0, 'janela-arco'], [4, 0, 'gaiola-grande'], [5, 0, 'gaiola-grande'], [7, 0, 'bacia-curas'], [8, 0, 'jarra-gotas'], [10, 0, 'cesto-penas'], [11, 0, 'caixa-lembrancas'], [12, 0, 'vaso-grande'],
          [12, 2, 'gaiola-pombos'], [12, 3, 'ninho-palha'], [12, 4, 'ninho-palha'], [12, 6, 'cesto-roupa'], [12, 8, 'balde-agua'],
          [3, 8, 'pilha-toalhas'], [4, 8, 'potes-ervas'], [8, 8, 'pilao-ervas'], [9, 8, 'ervas-secas'], [0, 5, 'banco'],
          [5, 4, 'mesa'], [5, 5, 'banco', 'norte'], [9, 4, 'gaiola-grande'],
        ]),
        // 4: a sala do tratador (a escrivaninha dos nomes, a estante, a mesa)
        c('sala do tratador', VV0.tra, TABUA_MEL, [
          [0, 0, 'estante'], [7, 0, 'gaiola-pombos'], [8, 0, 'vaso-grande'],
          [0, 2, 'escrivaninha', 'leste'], [1, 2, 'cadeira'], [0, 6, 'pilha-rolos'], [0, 7, 'pilha-mapas'], [0, 11, 'cesto-penas'], [0, 12, 'vaso-girassol'],
          [8, 2, 'lamparina-pendurada'], [8, 10, 'gaiola-grande'], [8, 11, 'poleiro'], [8, 12, 'regador-mudas'],
          [3, 12, 'bau-remendado'], [4, 12, 'sacos-milho'], [5, 12, 'sementes-saquinhos'],
          [3, 6, 'mesa'], [3, 7, 'banco', 'norte'], [4, 7, 'banco', 'norte'],
        ]),
        // 5: a copa (o fogão, a despensa e a mesa de quem trabalha no viveiro)
        c('copa', VV0.copa, LADRILHO, [
          [0, 0, 'despensa'], [3, 0, 'fogao'], [6, 0, 'panelas-penduradas'], [7, 0, 'tanque-lavar'], [10, 0, 'prateleira-vasos'], [12, 0, 'pilha-lenha'],
          [12, 2, 'barril'], [12, 3, 'anforas-vinho'], [12, 7, 'sacos-farinha'], [12, 8, 'cesto-legumes'],
          [3, 8, 'cesto-paes'], [4, 8, 'caldeirao'], [8, 8, 'balde-agua'], [0, 2, 'potes-ervas'], [0, 8, 'vaso-grande'],
          [5, 4, 'mesa-familia'], [5, 3, 'banco'], [6, 3, 'banco'], [5, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[3, 5], [2, 3]],
    },
    {
      nome: 'a casa do tratador',
      w: 38,
      h: 29,
      parede: '#e0d8c0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar da escada
        c('patamar', VV1.pat, TABUA, [
          [3, 0, 'janela-arco'], [11, 0, 'gaiola-grande'], [12, 0, 'vaso-grande'], [11, 5, 'poleiro'], [12, 5, 'vaso-grande'], [1, 5, 'banco-espera', 'norte'],
          [4, 2, 'passadeira'],
        ]),
        // 1: a sala (a gaiola aberta do pombo que mora aqui porque quer)
        c('sala', VV1.sala, MOSAICO_VERDE, [
          [0, 0, 'estante'], [3, 0, 'larario'], [5, 0, 'janela-arco'], [6, 0, 'gaiola-pombos'], [7, 0, 'janela-arco'], [9, 0, 'prateleira-vasos'], [12, 0, 'vaso-grande'],
          [0, 2, 'gaiola-grande'], [0, 7, 'sofa', 'leste'], [0, 11, 'vaso-oliveira'], [0, 12, 'cesto-roupa'],
          [12, 2, 'poleiro'], [12, 7, 'diva', 'oeste'], [12, 10, 'gaiola-grande'], [12, 12, 'vaso-girassol'],
          [2, 12, 'braseiro'], [3, 12, 'gato-taberna'], [9, 12, 'cesto-penas'], [10, 12, 'pilha-almofadas'],
          [5, 6, 'mesa-familia'], [5, 5, 'banco'], [6, 5, 'banco'], [5, 7, 'banco', 'norte'], [6, 7, 'banco', 'norte'], [2, 8, 'mesa-chas'],
          [4, 5, 'tapete'],
        ]),
        // 2: o quarto do tratador (penas por todo lado, até no travesseiro)
        c('quarto do tratador', VV1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'gaiola-pombos'], [9, 0, 'espelho-bronze'], [10, 0, 'vaso-grande'],
          [0, 3, 'cesto-roupa'], [0, 4, 'bau-viajante'], [0, 8, 'pilha-almofadas'], [0, 9, 'cesto-penas'],
          [10, 2, 'poleiro'], [10, 8, 'vaso-girassol'],
          [2, 9, 'ninho-palha'], [3, 9, 'sementes-saquinhos'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'],
        ]),
        // 3: o lavatório
        c('lavatório', VV1.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [8, 0, 'espelho-bronze'], [9, 0, 'jarros-perfume'], [10, 0, 'pilha-toalhas'],
          [0, 3, 'balde-agua'], [0, 5, 'cesto-roupa'], [0, 6, 'sabao-cinza'],
          [3, 6, 'banco-banho'], [7, 6, 'cabide-toalhas'], [8, 6, 'ganchos-toalha'], [10, 6, 'vaso-grande'], [5, 3, 'bacia-barbeiro'],
        ]),
        // 4: o quarto do ajudante (o menino que limpa as gaiolas)
        c('quarto do ajudante', VV1.aju, TABUA, [
          [0, 0, 'cama'], [1, 0, 'cesto-roupa'], [3, 0, 'janela-arco'], [5, 0, 'comoda'], [8, 0, 'gaiola-pombos'], [10, 0, 'vaso-grande'],
          [0, 4, 'bau-viajante'], [0, 7, 'pilha-almofadas'],
          [3, 7, 'poleiro'], [6, 7, 'cesto-penas'], [7, 7, 'regador-mudas'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
        ]),
        // 5: a sala de jantar
        c('sala de jantar', VV1.jan, XADREZ_VERMELHO, [
          [0, 0, 'prateleira-vasos'], [2, 0, 'afresco'], [8, 0, 'afresco'], [9, 0, 'anforas-vinho'], [11, 0, 'vaso-grande'],
          [0, 5, 'cesto-paes'], [1, 5, 'braseiro'], [10, 5, 'comoda'],
          [4, 3, 'mesa-comprida'], [4, 2, 'banco'], [6, 2, 'banco'], [4, 4, 'banco', 'norte'], [6, 4, 'banco', 'norte'],
        ]),
        // 6: a varanda dos passarinhos (coberta: as janelas grandes para o jardim do Estádio)
        c('varanda dos passarinhos', VV1.var, LADRILHO_VERDE, [
          [0, 0, 'vaso-girassol'], [1, 0, 'janela-arco'], [2, 0, 'poleiro'], [4, 0, 'gaiola-pombos'], [5, 0, 'gaiola-grande'], [7, 0, 'janela-arco'], [8, 0, 'vaso-oliveira'], [9, 0, 'vaso-girassol'],
          [9, 2, 'poleiro'], [9, 3, 'banho-passaros'], [9, 6, 'cadeira-balanco'], [9, 8, 'vaso-oliveira'],
          [0, 2, 'vasos-mudas'], [0, 7, 'regador-mudas'], [0, 8, 'vaso-girassol'],
          [2, 8, 'bebedouro-aves'], [7, 8, 'ninho-palha'],
          [4, 4, 'mesa-flores'], [4, 3, 'cadeira'], [5, 5, 'banco', 'norte'],
        ]),
        // 7: a cozinha
        c('cozinha', VV1.coz, LADRILHO, [
          [0, 0, 'forno-pao'], [2, 0, 'pilha-lenha'], [6, 0, 'panelas-penduradas'], [7, 0, 'despensa'], [9, 0, 'sacos-farinha'],
          [9, 2, 'fogao', 'oeste'], [9, 5, 'tanque-lavar', 'oeste'], [9, 8, 'barril'],
          [0, 3, 'cesto-legumes'], [0, 4, 'caldeirao'], [0, 8, 'sacos-milho'], [0, 9, 'cesto-paes'],
          [2, 9, 'anforas-vinho'], [7, 9, 'balde-agua'],
          [4, 4, 'mesa-massa'], [4, 5, 'banco', 'norte'],
        ]),
        // 8: o depósito das sementes
        c('depósito das sementes', VV1.dep, TABUA_VELHA, [
          [0, 0, 'sacos-grao'], [1, 0, 'sacos-milho'], [2, 0, 'saco-milho'], [7, 0, 'prateleira-vasos'], [9, 0, 'caixas-velhas'],
          [9, 2, 'caixas-velhas'], [9, 4, 'sementes-saquinhos'], [9, 5, 'cesto-trigo'],
          [0, 5, 'tabuas-empilhadas', 'norte'], [4, 5, 'sacos-moinho'], [4, 2, 'mesa'],
        ]),
      ],
      semPorta: [[0, 4], [1, 3], [1, 7], [3, 4]],
    },
  ],
  camas: [{ andar: 1, ...em(VV1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(VV1.sala, 5, 7) }],
  mover: { 'dentro-viveiro': { andar: 0, ...em(VV0.avi, 9, 0) } },
  olhar: [
    ...falasAntigas('viveiro', [
      em(VV0.pom, 0, 0), em(VV0.avi, 10, 6), em(VV0.enf, 5, 4), em(VV0.tra, 0, 2),
      em(VV1.sala, 6, 0), em(VV1.var, 4, 4), em(VV1.qto, 4, 5), em(VV1.qto, 2, 9),
      em(VV0.tra, 0, 0), em(VV1.qto, 3, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(VV0.pom, 7, 0), texto: 'Os pombos-correio do palácio. Cada um tem uma fitinha de cor no pé. O de fita preta nunca é mandado para lugar nenhum.' },
    { andar: 0, ...em(VV0.ent, 4, 6), texto: 'O balcão do tratador. Um aviso: PASSARINHO NÃO SE VENDE. SE EMPRESTA, E ELE VOLTA SE QUISER.' },
    { andar: 1, ...em(VV1.dep, 4, 2), texto: 'Os saquinhos de semente, um para cada passarinho. O do pardal da asa quebrada tem o dobro.' },
  ],
};

// ================================================================ A ESCOLA DE MÚSICA DE APOLO
// Embaixo, a recepção (com a escada), a sala dos concertos (o palco e os bancos da plateia), a sala das flautas,
// a sala dos tambores, o guarda-instrumentos, a copa dos alunos e o lavatório. No meio, as salas de aula em volta
// do corredor das aulas: a harpa, o coro, o ensaio, a sala do mestre, o quarto do mestre com o lavatório dele e a
// sala das partituras. Em cima, os quartos dos alunos: o patamar, o terraço do ensaio (coberto), o dormitório, o
// quarto da Eco (esperando por ela), o lavatório, a sala de estudo, a rouparia e o quarto do zelador.
const EM0 = { rec: [14, 17, 25, 25], con: [14, 1, 25, 15], fla: [1, 1, 12, 11], tam: [1, 13, 12, 25], gua: [27, 1, 38, 8], copa: [27, 10, 38, 17], lav: [27, 19, 38, 25] } satisfies Record<string, Ret>;
const EM1 = { cor: [25, 1, 29, 25], har: [1, 1, 11, 11], coro: [13, 1, 23, 11], ens: [1, 13, 13, 25], mes: [15, 13, 23, 25], qto: [31, 1, 38, 9], lav: [31, 11, 38, 16], par: [31, 18, 38, 25] } satisfies Record<string, Ret>;
const EM2 = { pat: [18, 17, 30, 25], ter: [1, 1, 16, 9], dor: [1, 11, 16, 25], eco: [18, 1, 27, 8], lav: [18, 10, 27, 15], est: [29, 1, 38, 8], rou: [29, 10, 38, 15], zel: [32, 17, 38, 25] } satisfies Record<string, Ret>;

const ESCOLA_MUSICA: Planta = {
  porta: 19,
  parede: '#f0e4cc',
  escadas: [{ x: 25, y: 17, de: 0, ate: 2 }],
  andares: [
    {
      nome: 'a entrada e as flautas',
      w: 40,
      h: 27,
      parede: '#f0e4cc',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção (o balcão, a caixinha de música, a escada)
        c('recepção', EM0.rec, TABUA_MEL, [
          [0, 0, 'harpa'], [1, 0, 'vaso-grande'], [8, 0, 'lira-dourada'], [9, 0, 'vaso-grande'],
          [0, 7, 'banco-espera', 'leste'], [1, 8, 'vaso-grande'], [11, 2, 'tambores-musica'], [11, 8, 'vaso-girassol'],
          [2, 8, 'banco-marmore'], [8, 8, 'banco-marmore'],
          [4, 4, 'balcao'], [5, 5, 'cadeira', 'norte'], [7, 4, 'caixa-musica'],
          [3, 5, 'tapete'],
        ]),
        // 1: a sala dos concertos (o palco embaixo da janela e a plateia nos bancos)
        c('sala dos concertos', EM0.con, MOSAICO_SOL, [
          [0, 0, 'estatua-apolo'], [2, 0, 'harpa'], [3, 0, 'harpa'], [5, 0, 'janela-arco'], [6, 0, 'lira-dourada'], [8, 0, 'tambores-musica'], [9, 0, 'tambores-musica'], [11, 0, 'vaso-grande'],
          [0, 2, 'cimbalos'], [0, 9, 'busto-poeta'], [0, 11, 'vaso-grande'], [0, 14, 'vaso-girassol'],
          [11, 7, 'castical'], [11, 9, 'lampada-bronze'], [11, 14, 'vaso-grande'],
          [2, 14, 'banco-comprido'], [8, 14, 'banco-comprido'],
          [5, 2, 'harpa'], [6, 2, 'banco'],
          [3, 6, 'bancos-alunos'], [7, 6, 'bancos-alunos'], [3, 9, 'bancos-alunos'], [7, 9, 'bancos-alunos'],
        ]),
        // 2: a sala das flautas (a mesa do mestre de flauta, a lousa da lição)
        c('sala das flautas', EM0.fla, TABUA_CLARA, [
          [0, 0, 'estante-flautas'], [3, 0, 'janela-arco'], [4, 0, 'vaso-grande'], [6, 0, 'estante-flautas'], [9, 0, 'prateleira-tinteiros'], [11, 0, 'vaso-girassol'],
          [0, 2, 'bancos-alunos', 'leste'], [0, 6, 'bancos-alunos', 'leste'], [0, 10, 'cesto-roupa'],
          [11, 2, 'castical'], [11, 8, 'harpa'], [11, 10, 'vaso-grande'],
          [2, 10, 'livros-chao'], [3, 10, 'pilha-rolos'], [8, 10, 'tambores-musica'],
          [4, 4, 'mesa-mestre'], [4, 3, 'cadeira'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte'], [8, 5, 'lousa-cavalete'],
        ]),
        // 3: a sala dos tambores (o tambor do remendo, os címbalos)
        c('sala dos tambores', EM0.tam, TABUA_ESCURA, [
          [0, 0, 'tambores-musica'], [1, 0, 'tambores-musica'], [3, 0, 'cimbalos'], [8, 0, 'cimbalos'], [10, 0, 'tambores-musica'], [11, 0, 'vaso-grande'],
          [0, 3, 'tambores-musica'], [0, 4, 'tambores-musica'], [0, 8, 'bancos-alunos', 'leste'], [0, 12, 'vaso-grande'],
          [11, 2, 'castical'], [11, 11, 'cesto-roupa'], [11, 12, 'vaso-girassol'],
          [3, 12, 'banco-comprido'], [7, 12, 'caixas-velhas'], [8, 12, 'caixas-velhas'],
          [4, 5, 'tambores-musica'], [7, 5, 'pedestal'], [5, 8, 'banco'], [6, 8, 'banco'], [7, 10, 'mesa'], [8, 9, 'banco'],
          [4, 6, 'tapete'],
        ]),
        // 4: o guarda-instrumentos (o armário dos instrumentos e a mesa dos consertos)
        c('guarda-instrumentos', EM0.gua, TABUA_VELHA, [
          [0, 0, 'estante-flautas'], [3, 0, 'harpa'], [4, 0, 'lira-dourada'], [6, 0, 'tambores-musica'], [7, 0, 'tambores-musica'], [9, 0, 'estante'], [11, 0, 'cimbalos'],
          [11, 2, 'caixas-velhas'], [11, 3, 'caixas-velhas'], [11, 6, 'bau-pecas'], [11, 7, 'vaso-grande'],
          [1, 7, 'caixa-musica'], [2, 7, 'pilha-almofadas'], [8, 7, 'caixas-velhas'],
          [5, 4, 'mesa-oficina'], [5, 3, 'banco'],
        ]),
        // 5: a copa dos alunos
        c('copa dos alunos', EM0.copa, LADRILHO, [
          [0, 0, 'despensa'], [3, 0, 'potes-ervas'], [8, 0, 'fogao'], [11, 0, 'pilha-lenha'],
          [11, 2, 'tanque-lavar', 'oeste'], [11, 6, 'barril'], [11, 7, 'cesto-legumes'],
          [0, 7, 'cesto-paes'], [1, 7, 'sacos-farinha'], [6, 7, 'caldeirao'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [5, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
        ]),
        // 6: o lavatório
        c('lavatório', EM0.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [9, 0, 'espelho-bronze'], [10, 0, 'pilha-toalhas'], [11, 0, 'ganchos-toalha'],
          [11, 3, 'balde-agua'], [11, 6, 'vaso-grande'], [3, 6, 'banco-banho'], [7, 6, 'cesto-roupa'], [8, 6, 'sabao-cinza'], [6, 3, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[0, 5], [1, 3], [5, 6]],
    },
    {
      nome: 'as salas de aula',
      w: 40,
      h: 27,
      parede: '#e8d8b8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor das aulas (dá para ouvir as quatro salas ao mesmo tempo)
        c('corredor das aulas', EM1.cor, TABUA, [
          [0, 0, 'vaso-grande'], [4, 0, 'vaso-grande'], [0, 9, 'busto-poeta'], [4, 8, 'lamparina-pendurada'], [0, 12, 'banco-espera', 'leste'], [4, 16, 'castical'],
          [0, 24, 'vaso-girassol'], [4, 24, 'vaso-girassol'], [2, 10, 'passadeira', 'leste'],
        ]),
        // 1: a sala da harpa (as duas harpas)
        c('sala da harpa', EM1.har, MOSAICO_ROXO, [
          [0, 0, 'lira-dourada'], [2, 0, 'estante-flautas'], [5, 0, 'janela-arco'], [7, 0, 'tambores-musica'], [9, 0, 'vaso-grande'], [10, 0, 'castical'],
          [0, 3, 'banco-comprido', 'leste'], [0, 7, 'pilha-almofadas'], [0, 10, 'vaso-girassol'],
          [10, 2, 'lamparina-pendurada'], [10, 9, 'vaso-grande'], [10, 10, 'cesto-roupa'],
          [2, 10, 'livros-chao'], [3, 10, 'pilha-rolos'], [8, 10, 'caixa-musica'],
          [3, 5, 'harpa'], [4, 5, 'banco'], [6, 5, 'banco'], [7, 5, 'harpa'],
        ]),
        // 2: a sala do coro (os bancos em fila, a lousa da canção sem palavras)
        c('sala do coro', EM1.coro, TABUA_CLARA, [
          [0, 0, 'vaso-grande'], [3, 0, 'lousa-cavalete'], [4, 0, 'janela-arco'], [6, 0, 'janela-arco'], [8, 0, 'harpa'], [10, 0, 'vaso-grande'],
          [3, 4, 'bancos-alunos'], [6, 4, 'bancos-alunos'], [3, 7, 'bancos-alunos'], [6, 7, 'bancos-alunos'],
          [0, 2, 'tambores-musica'], [0, 9, 'cesto-roupa'], [0, 10, 'vaso-girassol'],
          [10, 2, 'castical'], [10, 9, 'pilha-almofadas'], [10, 10, 'vaso-grande'], [4, 10, 'banco-comprido'],
        ]),
        // 3: a sala de ensaio (as cadeiras em meia-lua para a orquestra)
        c('sala de ensaio', EM1.ens, TABUA_MEL, [
          [0, 0, 'harpa'], [1, 0, 'cadeira'], [3, 0, 'janela-arco'], [8, 0, 'janela-arco'], [9, 0, 'tambores-musica'], [10, 0, 'tambores-musica'], [12, 0, 'vaso-grande'],
          [0, 3, 'estante-flautas', 'leste'], [0, 8, 'cimbalos'], [0, 11, 'pilha-almofadas'], [0, 12, 'vaso-girassol'],
          [12, 2, 'castical'], [12, 10, 'cesto-roupa'], [12, 12, 'vaso-grande'],
          [2, 12, 'cesto-roupa'], [3, 12, 'banco-comprido'], [8, 12, 'banco-comprido'],
          [4, 5, 'cadeira'], [6, 4, 'cadeira'], [8, 5, 'cadeira'], [6, 7, 'lousa-cavalete'], [5, 9, 'harpa'], [7, 9, 'tambores-musica'], [10, 6, 'tambores-musica'],
        ]),
        // 4: a sala do mestre (a escrivaninha da carta pela metade)
        c('sala do mestre', EM1.mes, TABUA_ESCURA, [
          [0, 0, 'estante'], [3, 0, 'janela-arco'], [4, 0, 'harpa'], [6, 0, 'estante-alta'], [8, 0, 'vaso-grande'],
          [0, 2, 'escrivaninha', 'leste'], [1, 2, 'cadeira'], [0, 10, 'caixote-livros'], [0, 12, 'vaso-girassol'],
          [8, 2, 'castical'], [8, 10, 'lira-dourada'], [8, 12, 'vaso-grande'],
          [3, 12, 'pilha-rolos'], [4, 12, 'livros-chao'],
          [4, 7, 'mesa-leitura'], [4, 8, 'banco', 'norte'],
        ]),
        // 5: o quarto do mestre
        c('quarto do mestre', EM1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'vaso-grande'],
          [7, 2, 'estante', 'oeste'], [7, 6, 'harpa'], [7, 8, 'cesto-roupa'], [0, 8, 'bau-viajante'], [1, 8, 'pilha-almofadas'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
        ]),
        // 6: o lavatório do mestre
        c('lavatório do mestre', EM1.lav, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [6, 0, 'tanque-lavar'], [7, 2, 'balde-agua'], [7, 3, 'pilha-toalhas'],
          [0, 5, 'cesto-roupa'], [3, 5, 'banco-banho'], [7, 5, 'espelho-bronze'], [4, 2, 'bacia-barbeiro'],
        ]),
        // 7: a sala das partituras
        c('sala das partituras', EM1.par, TABUA_VELHA, [
          [0, 0, 'estante-copias'], [3, 0, 'janela-arco'], [4, 0, 'estante-tabuinhas'], [7, 0, 'vaso-grande'],
          [7, 2, 'caixote-livros'], [7, 3, 'pilha-rolos'], [7, 7, 'vaso-girassol'],
          [0, 7, 'rolos-pergaminho'], [1, 7, 'tinteiro-azul'], [4, 7, 'livros-chao'],
          [3, 4, 'mesa-copista'], [3, 5, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[2, 3], [2, 4], [6, 7]],
    },
    {
      nome: 'os quartos dos alunos',
      w: 40,
      h: 27,
      parede: '#f0e8d8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar da escada
        c('patamar', EM2.pat, TABUA, [
          [0, 0, 'vaso-grande'], [12, 0, 'vaso-grande'], [9, 0, 'janela-arco'], [0, 8, 'banco-espera', 'norte'], [11, 8, 'banco-espera', 'norte'], [6, 8, 'busto-poeta'],
          [5, 4, 'tapete'],
        ]),
        // 1: o terraço do ensaio (coberto, com as janelas para a cidade)
        c('terraço do ensaio', EM2.ter, LADRILHO, [
          [0, 0, 'vaso-girassol'], [1, 0, 'janela-arco'], [3, 0, 'vaso-oliveira'], [5, 0, 'lira-dourada'], [7, 0, 'vaso-girassol'], [9, 0, 'vaso-oliveira'], [11, 0, 'janela-arco'], [13, 0, 'vaso-girassol'], [15, 0, 'vaso-oliveira'],
          [0, 2, 'banco-comprido', 'leste'], [0, 6, 'harpa'], [0, 8, 'vaso-oliveira'],
          [15, 6, 'cadeira-balanco'], [15, 8, 'vaso-girassol'],
          [2, 8, 'banco-comprido'], [11, 8, 'banco-marmore'],
          [5, 4, 'tambores-musica'], [7, 4, 'cadeira'], [9, 4, 'cadeira'], [11, 4, 'harpa'], [8, 6, 'lousa-cavalete'],
        ]),
        // 2: o dormitório dos alunos (cada beliche com um nome riscado)
        c('dormitório dos alunos', EM2.dor, TABUA_MEL, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [4, 0, 'comoda'], [10, 0, 'beliche'], [12, 0, 'beliche'], [15, 0, 'vaso-grande'],
          [0, 4, 'beliche'], [0, 8, 'beliche'],
          [15, 5, 'comoda', 'oeste'], [15, 13, 'castical'],
          [0, 14, 'cesto-roupa'], [3, 14, 'bau-remendado'], [5, 14, 'tambores-musica'], [9, 14, 'pilha-almofadas'], [12, 14, 'estante-flautas'], [15, 14, 'vaso-grande'],
          [6, 6, 'mesa-comprida'], [6, 5, 'banco'], [8, 5, 'banco'], [6, 7, 'banco', 'norte'], [8, 7, 'banco', 'norte'],
          [10, 10, 'mesa'], [10, 11, 'banco', 'norte'], [11, 11, 'banco', 'norte'], [12, 7, 'lousa-cavalete'],
        ]),
        // 3: o quarto da Eco (a cama feita, a flauta pequena em cima do travesseiro)
        c('quarto da Eco', EM2.eco, MOSAICO_ROXO, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [4, 0, 'comoda'], [7, 0, 'espelho-bronze'], [8, 0, 'harpa'], [9, 0, 'vaso-girassol'],
          [9, 3, 'estante-flautas', 'oeste'], [9, 7, 'cesto-roupa'],
          [0, 7, 'pilha-almofadas'], [3, 7, 'caixa-lembrancas'], [5, 7, 'lira-dourada'],
          [4, 4, 'mesa'], [4, 3, 'banco'],
        ]),
        // 4: o lavatório dos alunos
        c('lavatório dos alunos', EM2.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [9, 0, 'pilha-toalhas'],
          [0, 5, 'cesto-roupa'], [1, 5, 'balde-agua'], [7, 5, 'banco-banho'], [9, 5, 'ganchos-toalha'], [5, 2, 'bacia-barbeiro'],
        ]),
        // 5: a sala de estudo
        c('sala de estudo', EM2.est, TABUA_CLARA, [
          [0, 0, 'estante'], [3, 0, 'janela-arco'], [4, 0, 'estante-copias'], [7, 0, 'janela-arco'], [9, 0, 'vaso-grande'],
          [0, 3, 'pilha-rolos'], [0, 7, 'livros-chao'], [1, 7, 'caixote-livros'], [9, 3, 'lira-dourada'], [9, 7, 'vaso-girassol'], [7, 7, 'tambores-musica'],
          [3, 4, 'mesa-leitura'], [3, 5, 'banco', 'norte'], [6, 4, 'mesa-leitura'], [6, 5, 'banco', 'norte'],
        ]),
        // 6: a rouparia (as túnicas do coro, as toalhas, a mesa de costura)
        c('rouparia', EM2.rou, TABUA_VELHA, [
          [0, 0, 'comoda'], [7, 0, 'prateleira-vasos'], [9, 0, 'pilha-toalhas'],
          [9, 2, 'cesto-roupa'], [9, 3, 'tecidos-coloridos'],
          [0, 5, 'bau-viajante'], [3, 5, 'pilha-almofadas'], [4, 5, 'novelos'], [8, 5, 'prensa-roupa'],
          [4, 2, 'mesa-costura'],
        ]),
        // 7: o quarto do zelador
        c('quarto do zelador', EM2.zel, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [4, 0, 'janela-arco'], [5, 0, 'comoda'],
          [6, 3, 'cesto-roupa'], [6, 8, 'vaso-grande'], [0, 8, 'bau-remendado'], [3, 8, 'balde-agua'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[0, 6], [3, 4], [3, 5], [6, 7]],
    },
  ],
  camas: [{ andar: 1, ...em(EM1.qto, 0, 1) }],
  sentar: [{ andar: 0, ...em(EM0.rec, 5, 5) }, { andar: 2, ...em(EM2.ter, 15, 6) }],
  mover: { 'dentro-escola-musica': { andar: 0, ...em(EM0.fla, 6, 0) } },
  olhar: [
    ...falasAntigas('escola-musica', [
      em(EM0.fla, 4, 4), em(EM0.tam, 3, 0), em(EM0.rec, 7, 4),
      em(EM1.har, 3, 5), em(EM1.coro, 3, 4), em(EM1.mes, 0, 2),
      em(EM2.eco, 0, 1), em(EM2.dor, 0, 0), em(EM2.ter, 0, 0), em(EM2.eco, 3, 7),
      em(EM0.gua, 0, 0), em(EM1.qto, 3, 0), em(EM0.copa, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(EM0.con, 5, 2), texto: 'O palco da escola. No fim do ano, cada aluno toca uma música que ele mesmo inventou. A plateia é sempre a mesma: os pais e o gato.' },
    { andar: 2, ...em(EM2.dor, 12, 7), texto: 'Na lousa do dormitório: SILÊNCIO DEPOIS DA LAMPARINA. Embaixo, com outra letra: MENOS PARA QUEM ESTÁ TREINANDO.' },
  ],
};

// ================================================================ A CASA DOS AFRESCOS (o Mirão)
// Embaixo, a galeria do Mirão: o vestíbulo, a galeria grande (de um lado ao outro da casa), a galeria do rio, a
// sala dos retratos, o ateliê no meio e o depósito das tintas. Em cima, a casa dele: o patamar, a sala de
// esboços (o coração da casa), a sala, a sala de jantar, o quarto, a cozinha, a latrina e o quarto do aprendiz.
const AF0 = { ves: [15, 19, 24, 25], gal: [1, 1, 38, 7], rio: [1, 9, 13, 25], ate: [15, 9, 24, 17], ret: [26, 9, 38, 16], dep: [26, 18, 38, 25] } satisfies Record<string, Ret>;
const AF1 = { pat: [17, 19, 28, 25], sala: [17, 1, 30, 10], jan: [17, 12, 30, 17], qto: [1, 1, 15, 10], esb: [1, 12, 15, 25], coz: [32, 1, 38, 9], lat: [32, 11, 38, 16], apr: [30, 19, 38, 25] } satisfies Record<string, Ret>;

const AFRESCOS: Planta = {
  porta: 19,
  parede: '#c84a3a',
  escadas: [{ x: 24, y: 19, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a galeria',
      w: 40,
      h: 27,
      parede: '#e8dcc4',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo
        c('vestíbulo', AF0.ves, MOSAICO, [
          [0, 0, 'vaso-grande'], [1, 0, 'afresco'], [7, 0, 'afresco'], [8, 0, 'castical'], [0, 6, 'banco-marmore', 'norte'], [9, 6, 'vaso-grande'], [9, 3, 'pedestal'],
        ]),
        // 1: a galeria grande (de um lado ao outro, os afrescos da cidade e o pedestal do próximo)
        c('galeria grande', AF0.gal, MARMORE, [
          [0, 0, 'vaso-grande'], [1, 0, 'afresco'], [4, 0, 'afresco'], [8, 0, 'janela-arco'], [11, 0, 'afresco'], [15, 0, 'afresco'], [18, 0, 'estatua-ninfa'], [21, 0, 'afresco'], [25, 0, 'afresco'], [29, 0, 'janela-arco'], [33, 0, 'castical'], [37, 0, 'vaso-grande'],
          [3, 3, 'estatua-ninfa'], [10, 3, 'pedestal'], [14, 3, 'busto-poeta'], [24, 3, 'pedestal-vazio'], [28, 3, 'busto-poeta'], [34, 3, 'pedestal'],
          [1, 6, 'banco-marmore'], [11, 6, 'banco-comprido'], [24, 6, 'banco-comprido'], [35, 6, 'banco-marmore'],
          [27, 2, 'passadeira'],
        ]),
        // 2: a galeria do rio (o Tibre de ponta a ponta)
        c('galeria do rio', AF0.rio, MARMORE_AZUL, [
          [2, 0, 'afresco'], [10, 0, 'afresco'], [12, 0, 'vaso-grande'], [0, 2, 'afresco'], [0, 6, 'afresco'], [0, 10, 'afresco'], [0, 14, 'afresco'],
          [12, 8, 'castical'], [12, 9, 'pedestal'], [0, 16, 'vaso-grande'], [3, 16, 'banco-marmore'], [8, 16, 'banco-marmore'], [12, 16, 'vaso-grande'],
          [5, 5, 'estatua-ninfa'], [6, 9, 'banco-comprido'],
        ]),
        // 3: o ateliê (os pincéis, as tintas de terra, de flor e de fuligem, a escada do pintor)
        c('ateliê', AF0.ate, TABUA_ESCURA, [
          [0, 0, 'escada-pintor'], [1, 0, 'janela-arco'], [7, 0, 'janela-arco'], [8, 0, 'potes-tinta'], [9, 0, 'potes-tinta-preta'],
          [9, 2, 'andaime', 'oeste'], [9, 5, 'caldeirao-tinta'], [9, 6, 'tina-amarela'], [9, 7, 'tina-vermelha'], [9, 8, 'tina-azul'],
          [0, 7, 'baldes-cal'], [0, 8, 'esbocos-chao'], [2, 8, 'pilha-rolos'], [7, 8, 'pedestal'],
          [4, 4, 'mesa-pintura'], [4, 5, 'banco-desenhista'], [6, 4, 'potes-tinta'],
        ]),
        // 4: a sala dos retratos (o afresco das Termas, os bustos, a cadeira de quem posa)
        c('sala dos retratos', AF0.ret, MOSAICO_ROXO, [
          [0, 0, 'busto-poeta'], [1, 0, 'afresco'], [3, 0, 'afresco'], [9, 0, 'afresco'], [11, 0, 'afresco'], [12, 0, 'vaso-grande'],
          [0, 2, 'estatua-ninfa'], [0, 5, 'pedestal'], [0, 7, 'vaso-grande'], [12, 2, 'busto-poeta'], [12, 4, 'afresco'], [12, 7, 'vaso-grande'],
          [2, 7, 'banco-marmore'], [9, 7, 'banco-marmore'],
          [4, 4, 'cadeira'], [7, 3, 'potes-tinta'], [7, 4, 'mesa-pintura'],
        ]),
        // 5: o depósito das tintas (a cal, os pigmentos, o balde cinza ainda fechado)
        c('depósito das tintas', AF0.dep, TERRA, [
          [0, 0, 'tina-cal'], [1, 0, 'baldes-cal'], [3, 0, 'tina-amarela'], [4, 0, 'tina-vermelha'], [9, 0, 'tina-azul'], [10, 0, 'caldeirao-tinta'], [12, 0, 'pilha-lenha'],
          [0, 3, 'pilao'], [0, 4, 'jarras-amostra'], [0, 7, 'tabuas-empilhadas', 'norte'],
          [12, 2, 'andaime', 'oeste'], [12, 6, 'caixas-velhas'], [12, 7, 'caixas-velhas'],
          [4, 7, 'barril'], [5, 7, 'barril'], [9, 7, 'sacos-farinha'],
          [5, 4, 'mesa-oficina'], [5, 3, 'banco'],
        ]),
      ],
      semPorta: [[0, 5], [3, 4]],
    },
    {
      nome: 'a casa do Mirão',
      w: 40,
      h: 27,
      parede: '#e8d4b8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar (até aqui tem esboço no chão)
        c('patamar', AF1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [11, 0, 'vaso-grande'], [9, 0, 'afresco'], [0, 6, 'banco-espera', 'norte'], [11, 6, 'vaso-girassol'], [5, 6, 'esbocos-chao'],
          [4, 3, 'tapete'],
        ]),
        // 1: a sala (o afresco pequeno da mulher rindo)
        c('sala', AF1.sala, MOSAICO, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'afresco'], [5, 0, 'janela-arco'], [8, 0, 'janela-arco'], [10, 0, 'larario'], [12, 0, 'vaso-grande'], [13, 0, 'vaso-girassol'],
          [0, 2, 'busto-poeta'], [0, 7, 'sofa', 'leste'], [2, 7, 'mesa-chas'],
          [13, 2, 'pedestal'], [13, 7, 'diva', 'oeste'], [13, 9, 'vaso-grande'],
          [2, 9, 'braseiro'], [3, 9, 'gato-taberna'], [10, 9, 'cesto-roupa'], [11, 9, 'pilha-almofadas'],
          [5, 5, 'mesa-chas'], [5, 4, 'cadeira'], [6, 6, 'banco', 'norte'],
          [4, 4, 'tapete'],
        ]),
        // 2: a sala de jantar
        c('sala de jantar', AF1.jan, XADREZ_VERMELHO, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'afresco'], [10, 0, 'afresco'], [12, 0, 'anforas-vinho'], [13, 0, 'vaso-grande'],
          [13, 2, 'comoda', 'oeste'], [13, 5, 'cesto-paes'], [0, 5, 'braseiro'], [10, 5, 'cesto-roupa'], [11, 5, 'vaso-grande'],
          [8, 3, 'mesa-comprida'], [8, 2, 'cadeira'], [10, 2, 'cadeira'], [8, 4, 'cadeira', 'norte'], [10, 4, 'cadeira', 'norte'],
        ]),
        // 3: o quarto do Mirão (a cômoda, a estante, a cama grande)
        c('quarto do Mirão', AF1.qto, TABUA_CLARA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [8, 0, 'afresco'], [10, 0, 'estante'], [13, 0, 'espelho-bronze'], [14, 0, 'vaso-grande'],
          [0, 4, 'bau-remendado'], [0, 8, 'cesto-roupa'], [0, 9, 'pilha-almofadas'], [14, 2, 'busto-poeta'], [14, 8, 'vaso-girassol'],
          [3, 9, 'esbocos-chao'], [4, 9, 'pilha-rolos'], [11, 9, 'potes-tinta'],
          [6, 5, 'mesa'], [6, 6, 'banco', 'norte'], [10, 5, 'cadeira-balanco'],
        ]),
        // 4: a sala dos esboços (os rostos da cidade espalhados, as mesas de desenhar, o pedestal do modelo)
        c('sala dos esboços', AF1.esb, TABUA_MEL, [
          [0, 0, 'estante-copias'], [3, 0, 'janela-arco'], [4, 0, 'esbocos-chao'], [5, 0, 'pilha-rolos'], [10, 0, 'janela-arco'], [11, 0, 'potes-tinta'], [12, 0, 'potes-tinta-preta'], [14, 0, 'vaso-grande'],
          [0, 3, 'mesa-copiar', 'leste'], [1, 3, 'cadeira'], [0, 8, 'baldes-cal'], [0, 9, 'caldeirao-tinta'], [0, 12, 'pilha-mapas'], [0, 13, 'rolos-pergaminho'],
          [14, 5, 'andaime', 'oeste'], [14, 13, 'vaso-grande'],
          [3, 13, 'tabuas-empilhadas'], [7, 13, 'esbocos-chao'], [8, 13, 'livros-chao'], [11, 13, 'tina-amarela'],
          [4, 6, 'mesa-pintura'], [4, 7, 'banco-desenhista'], [9, 6, 'mesa-pintura'], [9, 7, 'banco-desenhista'], [6, 10, 'cadeira'], [7, 10, 'pedestal'], [11, 3, 'potes-tinta'], [2, 10, 'lampada-bronze'],
        ]),
        // 5: a cozinha (o prato com resto de tinta)
        c('cozinha', AF1.coz, LADRILHO, [
          [0, 0, 'despensa'], [3, 0, 'fogao'], [6, 0, 'pilha-lenha'],
          [6, 2, 'tanque-lavar', 'oeste'], [6, 6, 'barril'], [6, 8, 'cesto-legumes'], [0, 2, 'panelas-penduradas'], [0, 8, 'cesto-paes'],
          [2, 4, 'mesa-familia'], [2, 5, 'banco', 'norte'],
        ]),
        // 6: a latrina
        c('latrina', AF1.lat, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [6, 0, 'balde-agua'], [6, 2, 'tanque-lavar', 'oeste'], [0, 5, 'cesto-roupa'], [1, 5, 'sabao-cinza'], [6, 5, 'pilha-toalhas'], [3, 3, 'bacia-barbeiro'],
        ]),
        // 7: o quarto do aprendiz
        c('quarto do aprendiz', AF1.apr, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [4, 0, 'janela-arco'], [5, 0, 'comoda'], [8, 0, 'vaso-grande'],
          [8, 3, 'potes-tinta'], [8, 6, 'cesto-roupa'], [0, 6, 'bau-viajante'], [4, 6, 'esbocos-chao'],
          [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[2, 6], [2, 7]],
    },
  ],
  camas: [{ andar: 1, ...em(AF1.qto, 1, 1) }],
  sentar: [{ andar: 0, ...em(AF0.rio, 6, 9) }],
  mover: { 'dentro-afrescos': { andar: 0, ...em(AF0.gal, 0, 0) } },
  olhar: [
    ...falasAntigas('afrescos', [
      em(AF0.rio, 0, 6), em(AF0.ret, 1, 0), em(AF0.gal, 24, 3), em(AF0.ate, 8, 0), em(AF0.dep, 0, 0),
      em(AF1.sala, 3, 0), em(AF1.esb, 7, 13), em(AF1.coz, 2, 4), em(AF0.ate, 0, 0),
      em(AF1.qto, 4, 0), em(AF1.qto, 10, 0), em(AF1.coz, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(AF0.gal, 21, 0), texto: 'O afresco do Coliseu, ainda sem cor. Só o desenho a carvão. O Mirão diz que vai pintar quando o Coliseu voltar a ter barulho.' },
    { andar: 1, ...em(AF1.esb, 7, 10), texto: 'O pedestal onde o modelo fica parado. Hoje o modelo é uma cebola. Ela está muito bem desenhada.' },
  ],
};

// ================================================================ AS COZINHAS DO PALÁCIO (o Apício)
// Embaixo, as cozinhas: a copa (por onde se entra e de onde saem os pratos), a cozinha grande (os fornos, as
// grelhas, os caldeirões e as mesas de trabalho), a padaria, a despensa do palácio, a sala de lavar e a sala das
// carnes e dos peixes. No meio, o salão do banquete (as duas mesas com os sofás de comer deitado, entre as
// colunas), a galeria do banquete com a escada, a sala dos músicos, a copa do banquete, a sala dos vinhos e a
// sala dos copeiros. Em cima, os quartos dos cozinheiros: o corredor, a sala comum, o quarto do Apício, a sala do
// garum secreto, o quarto dos ajudantes, o lavatório, o quarto do padeiro e a rouparia.
const CP0 = { copa: [13, 15, 26, 25], coz: [1, 1, 22, 13], pad: [1, 15, 11, 25], des: [24, 1, 40, 6], lav: [24, 8, 40, 13], car: [28, 15, 40, 25] } satisfies Record<string, Ret>;
const CP1 = { gal: [26, 1, 31, 25], sal: [1, 1, 24, 15], mus: [1, 17, 12, 25], copa: [14, 17, 24, 25], vin: [33, 1, 40, 12], cop: [33, 14, 40, 25] } satisfies Record<string, Ret>;
const CP2 = { cor: [26, 1, 30, 25], com: [1, 10, 24, 17], api: [1, 1, 12, 8], gar: [14, 1, 24, 8], aju: [1, 19, 12, 25], lav: [14, 19, 24, 25], pad: [32, 1, 40, 12], rou: [32, 14, 40, 25] } satisfies Record<string, Ret>;

const COZINHA_PALACIO: Planta = {
  porta: 20,
  parede: '#d4bc98',
  escadas: [{ x: 26, y: 15, de: 0, ate: 2 }],
  andares: [
    {
      nome: 'as cozinhas',
      w: 42,
      h: 27,
      parede: '#d8c8a8',
      paredeEstilo: 'azulejo',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a copa (os balcões de onde saem os pratos, a mesa de quem espera)
        c('copa', CP0.copa, LADRILHO, [
          [0, 0, 'prateleira-vasos'], [7, 0, 'mesa-pratos'], [9, 0, 'panelas-penduradas'], [10, 0, 'anforas-vinho'], [11, 0, 'anforas-vinho'], [12, 0, 'vaso-grande'],
          [0, 2, 'pao-cesto-refeitorio'], [0, 8, 'cesto-paes'], [0, 9, 'sacos-farinha'], [0, 10, 'vaso-grande'],
          [13, 2, 'barril'], [13, 8, 'cesto-legumes'], [13, 9, 'cesto-uvas'], [13, 10, 'vaso-grande'],
          [2, 10, 'banco-espera'], [10, 10, 'banco-espera'],
          [4, 4, 'balcao-canecos'], [8, 4, 'balcao'], [5, 7, 'mesa-comprida'], [5, 8, 'banco', 'norte'], [7, 8, 'banco', 'norte'],
        ]),
        // 1: a cozinha grande (as grelhas que já assaram um boi, o caldeirão da sopa, as ânforas de garum)
        c('cozinha grande', CP0.coz, LADRILHO_VERDE, [
          [0, 0, 'forno-pedra'], [2, 0, 'pilha-lenha'], [4, 0, 'grelha'], [5, 0, 'grelha'], [7, 0, 'panelas-penduradas'], [8, 0, 'fogao'], [10, 0, 'fogao'], [12, 0, 'ervas-penduradas'],
          [13, 0, 'forno-pao'], [15, 0, 'pa-forno'], [17, 0, 'caldeirao'], [18, 0, 'caldeirao'], [20, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [0, 6, 'barril'], [0, 7, 'sacos-farinha'], [0, 9, 'cesto-legumes'], [0, 10, 'cesto-peixe'], [0, 12, 'balde-agua'],
          [21, 5, 'peixes-pendurados'], [21, 6, 'anforas-garum'], [21, 12, 'vaso-grande'],
          [1, 12, 'cesto-uvas'], [8, 12, 'mesa-pratos'], [11, 12, 'tabuleiro-paes'], [19, 12, 'anforas-garum'], [20, 12, 'anforas-garum'],
          [5, 5, 'mesa-comprida'], [5, 6, 'mesa-massa'], [12, 5, 'mesa-sova'], [12, 6, 'mesa-massa'], [17, 6, 'caldeirao-sopa'], [17, 7, 'fogareiro'],
        ]),
        // 2: a padaria do palácio
        c('padaria', CP0.pad, TERRA_ARGILA, [
          [0, 0, 'forno-pao'], [2, 0, 'pa-forno'], [8, 0, 'paes-prateleira'], [9, 0, 'tabuleiro-paes'], [10, 0, 'pilha-lenha'],
          [0, 3, 'sacos-farinha'], [0, 4, 'sacos-moinho'], [0, 7, 'mo-grao'], [0, 9, 'cesto-trigo'], [0, 10, 'urna-pao'],
          [10, 2, 'cesto-paes'], [10, 9, 'balde-agua'], [10, 10, 'vaso-grande'], [3, 10, 'peneira-grande'], [4, 10, 'sacos-grao'],
          [4, 5, 'mesa-sova'], [4, 6, 'mesa-massa'], [7, 5, 'tabuleiro-paes'],
        ]),
        // 3: a despensa do palácio
        c('despensa', CP0.des, PEDRA, [
          [0, 0, 'despensa'], [3, 0, 'anforas-trigo'], [4, 0, 'anforas-pontudas'], [5, 0, 'anforas-vinho'], [7, 0, 'sacos-grao'], [8, 0, 'sacos-grao'], [10, 0, 'barris-vinho'], [13, 0, 'peixes-pendurados'], [14, 0, 'cesto-cogumelos'], [16, 0, 'vaso-grande'],
          [16, 2, 'barril'], [16, 3, 'barril'], [16, 5, 'sacos-farinha'],
          [0, 5, 'cesto-legumes'], [1, 5, 'cesto-uvas'], [5, 5, 'sacos-milho'], [6, 5, 'saco-milho'], [10, 5, 'barris-taverna'],
          [7, 3, 'mesa'], [7, 2, 'abaco'],
        ]),
        // 4: a sala de lavar (os pratos limpos que ninguém usa)
        c('sala de lavar', CP0.lav, LADRILHO_AZUL, [
          [0, 0, 'tanque-lavar'], [3, 0, 'tanque-lavar'], [6, 0, 'tanque-agua'], [9, 0, 'mesa-pratos'], [12, 0, 'pratos-barro'], [13, 0, 'louca-velha'], [15, 0, 'pilha-toalhas'], [16, 0, 'balde-agua'],
          [16, 2, 'sabao-cinza'], [16, 4, 'cesto-roupa'], [16, 5, 'vaso-grande'],
          [1, 5, 'pratos-barro'], [2, 5, 'balde-agua'], [5, 5, 'cesto-roupa'], [6, 5, 'panos-secando'], [8, 2, 'mesa-pratos'],
        ]),
        // 5: a sala das carnes e dos peixes
        c('sala das carnes e dos peixes', CP0.car, PEDRA_CLARA, [
          [0, 0, 'peixes-pendurados'], [1, 0, 'cesto-peixe'], [3, 0, 'balcao-peixe'], [9, 0, 'barril-azul'], [10, 0, 'tanque-agua'], [12, 0, 'vaso-grande'],
          [12, 2, 'anforas-garum'], [12, 3, 'anforas-garum'], [12, 6, 'sacos-grao'], [12, 9, 'caixas-velhas'], [12, 10, 'caixas-velhas'],
          [0, 2, 'balde-agua'], [0, 8, 'cesto-peixe'], [0, 10, 'barril'], [3, 10, 'mesa-peixe'], [7, 10, 'tabuas-empilhadas'],
          [5, 5, 'mesa-peixe'], [5, 6, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[0, 4], [3, 4]],
    },
    {
      nome: 'o salão do banquete',
      w: 42,
      h: 27,
      parede: '#ece0c8',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a galeria do banquete (com a escada)
        c('galeria do banquete', CP1.gal, MARMORE, [
          [0, 0, 'vaso-grande'], [5, 0, 'vaso-grande'], [0, 11, 'estatua-ninfa'], [5, 10, 'busto-poeta'], [5, 13, 'castical'], [0, 24, 'vaso-grande'], [5, 24, 'vaso-grande'], [5, 22, 'banco-espera', 'oeste'],
          [2, 9, 'passadeira', 'leste'],
        ]),
        // 1: o salão do banquete (as duas mesas com os sofás de comer deitado, cobertos de pano)
        c('salão do banquete', CP1.sal, MOSAICO_SOL, [
          [0, 0, 'vaso-grande'], [1, 0, 'afresco'], [4, 0, 'tocheiro'], [6, 0, 'janela-arco'], [8, 0, 'afresco'], [10, 0, 'tocheiro'], [12, 0, 'afresco'], [14, 0, 'castical'], [16, 0, 'afresco'], [18, 0, 'janela-arco'], [20, 0, 'castical'], [22, 0, 'afresco'], [23, 0, 'vaso-grande'],
          [0, 2, 'sofa', 'leste'], [0, 7, 'busto-poeta'], [0, 9, 'sofa', 'leste'], [0, 14, 'vaso-grande'],
          [23, 2, 'anforas-vinho'], [23, 3, 'anforas-vinho'], [23, 11, 'diva', 'oeste'], [23, 14, 'vaso-grande'],
          [1, 14, 'cesto-flores'], [9, 14, 'banco-marmore'], [13, 14, 'banco-marmore'], [22, 14, 'pilha-almofadas'],
          [6, 5, 'mesa-banquete'], [5, 5, 'leito-mesa', 'leste'], [6, 4, 'leito-mesa'], [8, 5, 'leito-mesa', 'oeste'],
          [15, 5, 'mesa-banquete'], [14, 5, 'leito-mesa', 'leste'], [15, 4, 'leito-mesa'], [17, 5, 'leito-mesa', 'oeste'],
          [11, 6, 'estatua-ninfa'], [6, 11, 'mesa-tacas'], [15, 11, 'mesa-tacas'],
          [3, 2, 'coluna-interna'], [11, 2, 'coluna-interna'], [20, 2, 'coluna-interna'], [3, 10, 'coluna-interna'], [11, 10, 'coluna-interna'], [20, 10, 'coluna-interna'],
        ]),
        // 2: a sala dos músicos (os instrumentos afinados, esperando a próxima festa)
        c('sala dos músicos', CP1.mus, TABUA_MEL, [
          [0, 0, 'harpa'], [1, 0, 'lira-dourada'], [8, 0, 'tambores-musica'], [9, 0, 'tambores-musica'], [11, 0, 'cimbalos'],
          [0, 3, 'banco-comprido', 'leste'], [0, 7, 'pilha-almofadas'], [0, 8, 'estante-flautas', 'norte'],
          [11, 3, 'castical'], [11, 5, 'harpa'], [11, 8, 'vaso-grande'], [4, 8, 'caixa-musica'], [8, 8, 'cesto-roupa'],
          [4, 4, 'cadeira'], [6, 4, 'cadeira'], [8, 4, 'cadeira'], [5, 6, 'mesa'],
        ]),
        // 3: a copa do banquete
        c('copa do banquete', CP1.copa, LADRILHO, [
          [0, 0, 'mesa-pratos'], [2, 0, 'pratos-barro'], [8, 0, 'anforas-vinho'], [9, 0, 'louca-velha'], [10, 0, 'prateleira-vasos', 'oeste'],
          [0, 3, 'cesto-paes'], [0, 4, 'cesto-uvas'], [0, 8, 'vaso-grande'], [10, 8, 'barril'], [3, 8, 'tanque-lavar'], [7, 8, 'balde-agua'],
          [4, 4, 'mesa-comprida'], [4, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'],
        ]),
        // 4: a sala dos vinhos (cada barril com o nome de uma festa que ainda não aconteceu)
        c('sala dos vinhos', CP1.vin, PEDRA_ESCURA, [
          [0, 0, 'barris-vinho'], [2, 0, 'barris-vinho'], [5, 0, 'quadro-vinhos'], [6, 0, 'barris-vinho'],
          [7, 2, 'anforas-vinho'], [7, 3, 'anforas-vinho'], [7, 6, 'barris-vinho', 'oeste'], [7, 10, 'barril'], [7, 11, 'barril'],
          [0, 2, 'barril'], [0, 9, 'anforas-vinho'], [0, 11, 'vaso-grande'],
          [3, 6, 'mesa-familia'], [3, 5, 'banco'], [4, 7, 'banco', 'norte'],
        ]),
        // 5: a sala dos copeiros (onde quem serve descansa)
        c('sala dos copeiros', CP1.cop, TABUA, [
          [0, 0, 'prateleira-vasos'], [6, 0, 'castical'], [7, 0, 'vaso-grande'],
          [7, 2, 'banco-comprido', 'oeste'], [7, 7, 'cesto-roupa'], [7, 11, 'vaso-grande'],
          [0, 2, 'pilha-toalhas'], [0, 8, 'braseiro'], [0, 11, 'cesto-paes'], [3, 11, 'mesa-dados'],
          [3, 6, 'mesa-familia'], [3, 5, 'banco'], [4, 5, 'banco'], [3, 7, 'banco', 'norte'], [4, 7, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[2, 3]],
    },
    {
      nome: 'os quartos dos cozinheiros',
      w: 42,
      h: 27,
      parede: '#e0d0b0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor dos quartos (com a escada)
        c('corredor dos quartos', CP2.cor, TABUA, [
          [0, 0, 'vaso-grande'], [4, 0, 'vaso-grande'], [0, 6, 'lamparina-pendurada'], [4, 10, 'lamparina-pendurada'], [0, 24, 'cesto-roupa'], [4, 24, 'vaso-grande'], [4, 14, 'banco-espera', 'oeste'],
          [2, 6, 'passadeira', 'leste'],
        ]),
        // 1: a sala comum (onde os cozinheiros comem depois que todo mundo comeu)
        c('sala comum', CP2.com, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'castical'], [8, 0, 'janela-arco'], [10, 0, 'afresco'], [13, 0, 'janela-arco'], [15, 0, 'larario'], [21, 0, 'prateleira-vasos'], [23, 0, 'vaso-grande'],
          [0, 2, 'sofa', 'leste'], [0, 7, 'vaso-grande'], [23, 6, 'cesto-roupa'], [23, 7, 'vaso-grande'],
          [1, 7, 'braseiro'], [9, 7, 'banco-comprido'], [14, 7, 'mesa-dados'], [19, 7, 'pilha-almofadas'], [20, 7, 'cesto-paes'],
          [8, 3, 'mesa-comprida'], [8, 2, 'banco'], [10, 2, 'banco'], [8, 4, 'banco', 'norte'], [10, 4, 'banco', 'norte'],
          [16, 3, 'mesa-familia'], [16, 4, 'banco', 'norte'], [17, 4, 'banco', 'norte'],
        ]),
        // 2: o quarto do Apício (a cômoda, o baú, a escrivaninha das receitas)
        c('quarto do Apício', CP2.api, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'espelho-bronze'], [9, 0, 'estante'], [11, 0, 'vaso-grande'],
          [0, 3, 'bau-viajante'], [0, 7, 'cesto-roupa'], [11, 6, 'ervas-secas'], [11, 7, 'vaso-girassol'], [2, 7, 'pilha-almofadas'], [8, 7, 'potes-ervas'],
          [5, 3, 'escrivaninha'], [5, 4, 'cadeira'],
        ]),
        // 3: a sala do garum secreto (as ânforas, os peixes, a gaveta lacrada)
        c('sala do garum', CP2.gar, PEDRA, [
          [0, 0, 'anforas-garum'], [1, 0, 'anforas-garum'], [2, 0, 'anforas-garum'], [5, 0, 'janela-arco'], [7, 0, 'peixes-pendurados'], [8, 0, 'cesto-peixe'], [10, 0, 'barril-azul'],
          [10, 2, 'gaveta-lacrada'], [10, 3, 'potes-ervas'], [10, 6, 'tanque-agua', 'oeste'], [0, 6, 'sacos-grao'], [0, 7, 'pilao'], [2, 7, 'balde-agua'], [8, 7, 'caixas-velhas'],
          [4, 4, 'mesa-oficina'], [4, 3, 'banco'],
        ]),
        // 4: o quarto dos ajudantes (o bilhete: quem acordar primeiro acende o forno)
        c('quarto dos ajudantes', CP2.aju, TABUA, [
          [0, 0, 'beliche'], [2, 0, 'beliche'], [7, 0, 'lamparina-pendurada'], [8, 0, 'beliche'], [10, 0, 'beliche'],
          [0, 4, 'bau-remendado'], [0, 6, 'cesto-roupa'], [11, 3, 'comoda', 'oeste'], [11, 6, 'vaso-grande'], [4, 6, 'pilha-almofadas'], [8, 6, 'balde-agua'],
          [5, 3, 'mesa'], [5, 4, 'banco', 'norte'],
        ]),
        // 5: o lavatório
        c('lavatório', CP2.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [9, 0, 'espelho-bronze'], [10, 0, 'pilha-toalhas'],
          [0, 3, 'balde-agua'], [0, 6, 'cesto-roupa'], [3, 6, 'banco-banho'], [7, 6, 'sabao-cinza'], [8, 6, 'ganchos-toalha'], [10, 6, 'vaso-grande'], [5, 3, 'bacia-barbeiro'],
        ]),
        // 6: o quarto do padeiro (acorda antes de todo mundo)
        c('quarto do padeiro', CP2.pad, TABUA_VELHA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [4, 0, 'comoda'], [7, 0, 'espelho-bronze'], [8, 0, 'vaso-grande'],
          [8, 2, 'estante', 'oeste'], [8, 7, 'cesto-paes'], [8, 11, 'vaso-girassol'], [0, 9, 'bau-viajante'], [0, 11, 'sacos-farinha'], [1, 11, 'pilha-almofadas'], [6, 11, 'cesto-roupa'],
          [3, 6, 'mesa'], [3, 7, 'banco', 'norte'],
        ]),
        // 7: a rouparia (os aventais, as toalhas, a prensa)
        c('rouparia', CP2.rou, TABUA, [
          [0, 0, 'comoda'], [6, 0, 'prateleira-vasos'], [8, 0, 'pilha-toalhas'],
          [8, 2, 'cesto-roupa'], [8, 3, 'tecidos-coloridos'], [8, 8, 'prensa-roupa', 'oeste'], [8, 11, 'vaso-grande'],
          [0, 2, 'pilha-toalhas'], [0, 9, 'bau-viajante'], [0, 11, 'novelos'], [3, 11, 'panos-secando'], [6, 11, 'cesto-roupa'],
          [3, 6, 'mesa-costura'], [3, 7, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 5], [0, 3], [4, 5]],
    },
  ],
  camas: [{ andar: 2, ...em(CP2.api, 0, 1) }],
  sentar: [{ andar: 1, ...em(CP1.sal, 5, 6) }],
  mover: { 'dentro-cozinha-palacio': { andar: 1, ...em(CP1.sal, 15, 6) } },
  olhar: [
    ...falasAntigas('cozinha-palacio', [
      em(CP0.coz, 4, 0), em(CP0.coz, 17, 0), em(CP0.coz, 19, 12), em(CP0.lav, 16, 0),
      em(CP1.sal, 6, 6), em(CP1.vin, 3, 6), em(CP1.mus, 0, 7),
      em(CP2.gar, 4, 4), em(CP2.aju, 7, 0), em(CP2.gar, 10, 2),
      em(CP0.des, 0, 0), em(CP2.api, 3, 0), em(CP2.api, 0, 3),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(CP0.pad, 1, 1), texto: 'O forno da padaria do palácio. Cabem cem pães. Hoje tem três, encostados um no outro, como se tivessem frio.' },
    { andar: 0, ...em(CP0.copa, 4, 4), texto: 'O balcão de onde saem os pratos. Cada prato tem um sino. Faz tempo que nenhum sino toca.' },
  ],
};

// ================================================================ A GUARITA DO PALÁCIO (o Severo)
// Embaixo, o posto (a mesa do dado em pé, a mesa do registro, a escada), a sala de treino, a sala das armas, a
// sala do descanso, a cela (sem tranca), a cozinha da guarda e a latrina. Em cima, o patamar (com a janela de
// onde o Severo vigia a rua), o dormitório dos guardas, a sala do capitão (o mapa dos corredores do palácio), o
// refeitório, a sala de vigia, o quarto do capitão, o lavatório e a sala dos mapas.
const GU0 = { pos: [13, 11, 24, 26], tre: [1, 1, 18, 9], arm: [20, 1, 36, 9], des: [1, 11, 11, 18], cel: [1, 20, 11, 26], coz: [26, 11, 36, 18], lat: [26, 20, 36, 26] } satisfies Record<string, Ret>;
const GU1 = { pat: [15, 11, 26, 17], dor: [1, 1, 13, 16], cap: [15, 1, 26, 9], ref: [15, 19, 26, 26], vig: [1, 18, 13, 26], qto: [28, 1, 36, 12], lav: [28, 14, 36, 19], map: [28, 21, 36, 26] } satisfies Record<string, Ret>;

const GUARITA: Planta = {
  porta: 18,
  parede: '#a8a090',
  escadas: [{ x: 24, y: 11, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o posto',
      w: 38,
      h: 28,
      parede: '#a8a090',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o posto (a mesa do registro, a mesa do dado em pé, a pedra de afiar)
        c('posto', GU0.pos, PEDRA, [
          [0, 0, 'estandarte'], [5, 0, 'escudo-guarda'], [6, 0, 'suporte-escudo'], [7, 0, 'lancas-posto'],
          [0, 6, 'banco-espera', 'leste'], [0, 9, 'balde-agua-guarda'], [0, 15, 'vaso-grande'],
          [11, 6, 'suporte-armas'], [11, 7, 'pedra-afiar-mo'], [11, 9, 'balde-agua'], [11, 15, 'vaso-grande'],
          [2, 15, 'banco-comprido'], [8, 15, 'banco-comprido'],
          [4, 5, 'mesa-registro'], [4, 4, 'cadeira'], [5, 4, 'cadeira'], [6, 9, 'mesa-dados'], [6, 8, 'banco'], [7, 10, 'banco', 'norte'],
          [9, 5, 'manequim-armadura'], [9, 9, 'braseiro'], [3, 8, 'coluna-interna'], [3, 12, 'coluna-interna'], [9, 12, 'coluna-interna'],
        ]),
        // 1: a sala de treino (os pesos, os bonecos de armadura, a esteira de luta)
        c('sala de treino', GU0.tre, TERRA, [
          [0, 0, 'suporte-armas'], [1, 0, 'escudo-guarda'], [3, 0, 'janela-arco'], [5, 0, 'manequim-armadura'], [7, 0, 'lancas-posto'], [9, 0, 'suporte-escudo'], [11, 0, 'janela-arco'], [13, 0, 'pesos-pedra'], [14, 0, 'pesos-pedra'], [17, 0, 'balde-agua'],
          [0, 2, 'banco-comprido', 'leste'], [0, 6, 'cesto-roupa'], [0, 8, 'pilha-toalhas'], [1, 8, 'balde-agua-guarda'],
          [17, 2, 'estandarte'], [17, 7, 'banco-espera', 'oeste'],
          [4, 8, 'barril'], [5, 8, 'balde-agua'], [9, 8, 'banco-comprido'],
          [5, 4, 'manequim-armadura'], [14, 4, 'suporte-armas'], [3, 5, 'banco'],
          [7, 3, 'tapete-grande'],
        ]),
        // 2: a sala das armas (as lanças limpas que ninguém usa, o baú das armas)
        c('sala das armas', GU0.arm, PEDRA_ESCURA, [
          [0, 0, 'lancas-posto'], [1, 0, 'lancas-posto'], [3, 0, 'suporte-armas'], [4, 0, 'suporte-armas'], [6, 0, 'escudo-guarda'], [7, 0, 'escudo-guarda'], [9, 0, 'suporte-escudo'], [10, 0, 'suporte-escudo'],
          [12, 0, 'manequim-armadura'], [13, 0, 'manequim-armadura'], [15, 0, 'estandarte'], [16, 0, 'bau-pecas'],
          [16, 2, 'penas-flecha'], [16, 3, 'mesa-flechas', 'oeste'], [16, 7, 'barril'], [16, 8, 'caixas-velhas'],
          [0, 2, 'pedra-afiar-mo'], [0, 7, 'balde-agua'], [0, 8, 'pilha-sucata'],
          [6, 8, 'caixas-velhas'], [7, 8, 'caixas-velhas'], [11, 8, 'lingotes'], [12, 8, 'barras-bronze'],
          [7, 4, 'mesa-oficina'], [7, 5, 'banco', 'norte'], [11, 4, 'bigorna'],
        ]),
        // 3: a sala do descanso
        c('sala do descanso', GU0.des, TABUA, [
          [0, 0, 'catre-guarda'], [2, 0, 'catre-guarda'], [5, 0, 'janela-arco'], [7, 0, 'estante'], [10, 0, 'vaso-grande'],
          [0, 4, 'bau-remendado'], [0, 7, 'cesto-roupa'], [3, 7, 'braseiro'], [8, 7, 'balde-agua'],
          [4, 4, 'mesa-dados'], [4, 3, 'banco'], [5, 5, 'banco', 'norte'],
        ]),
        // 4: a cela (a porta sem tranca e o gato dormindo no catre)
        c('cela', GU0.cel, PEDRA_ESCURA, [
          [0, 0, 'catre'], [1, 0, 'gato-taberna'], [3, 0, 'lamparina-pendurada'], [4, 0, 'balde-goteira'], [8, 0, 'janela-arco'],
          [0, 6, 'balde-agua'], [3, 6, 'feno'], [8, 6, 'catre', 'leste'],
          [5, 3, 'banco'], [6, 3, 'mesa'],
        ]),
        // 5: a cozinha da guarda
        c('cozinha da guarda', GU0.coz, LADRILHO, [
          [0, 0, 'fogao'], [3, 0, 'panelas-penduradas'], [4, 0, 'despensa'], [7, 0, 'pilha-lenha'], [9, 0, 'tanque-lavar'],
          [10, 3, 'barril'], [10, 4, 'sacos-farinha'], [10, 7, 'cesto-legumes'], [0, 7, 'caldeirao'], [1, 7, 'cesto-paes'], [6, 7, 'anforas-vinho'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [5, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
        ]),
        // 6: a latrina
        c('latrina', GU0.lat, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [9, 0, 'pilha-toalhas'], [10, 0, 'balde-agua'],
          [10, 3, 'ganchos-toalha'], [10, 6, 'vaso-grande'], [0, 6, 'cesto-roupa'], [4, 6, 'banco-banho'], [8, 6, 'sabao-cinza'], [5, 3, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[1, 3], [3, 4], [2, 5], [5, 6]],
    },
    {
      nome: 'o dormitório',
      w: 38,
      h: 28,
      parede: '#b8b0a0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar (a janela de onde o Severo vigia a rua)
        c('patamar', GU1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [10, 0, 'janela-arco'], [11, 0, 'vaso-grande'], [0, 6, 'banco-espera', 'norte'], [11, 6, 'escudo-guarda'],
          [3, 3, 'passadeira'],
        ]),
        // 1: o dormitório dos guardas (quatro catres, quatro cobertores dobrados do mesmo jeito)
        c('dormitório dos guardas', GU1.dor, TABUA_VELHA, [
          [0, 0, 'catre-guarda'], [2, 0, 'catre-guarda'], [5, 0, 'janela-arco'], [6, 0, 'estandarte'], [7, 0, 'janela-arco'], [10, 0, 'catre-guarda'], [12, 0, 'catre-guarda'],
          [0, 3, 'bau-remendado'], [0, 5, 'comoda', 'leste'], [0, 9, 'suporte-armas'], [0, 10, 'escudo-guarda'], [0, 14, 'cesto-roupa'], [0, 15, 'pilha-almofadas'],
          [12, 3, 'comoda', 'oeste'], [12, 7, 'suporte-escudo'], [12, 15, 'vaso-grande'],
          [2, 15, 'balde-agua'], [3, 15, 'pilha-toalhas'], [10, 15, 'braseiro'],
          [5, 6, 'mesa'], [5, 5, 'banco'], [6, 7, 'banco', 'norte'], [5, 10, 'mesa-dados'], [5, 11, 'banco', 'norte'], [6, 11, 'banco', 'norte'], [9, 8, 'coluna-interna'],
        ]),
        // 2: a sala do capitão (o mapa dos corredores, a estante, a mesa dos mapas)
        c('sala do capitão', GU1.cap, TABUA_ESCURA, [
          [0, 0, 'estante'], [3, 0, 'mapa-galerias'], [5, 0, 'janela-arco'], [6, 0, 'estandarte'], [8, 0, 'estante-alta'], [11, 0, 'vaso-grande'],
          [0, 3, 'arquivo-gaveteiro', 'leste'], [0, 7, 'escudo-guarda'], [0, 8, 'cesto-roupa'], [11, 2, 'suporte-armas'], [11, 8, 'vaso-grande'],
          [2, 8, 'pilha-mapas'], [8, 8, 'caixote-livros'],
          [4, 4, 'mesa-mapa'], [3, 4, 'cadeira'], [6, 5, 'cadeira'],
        ]),
        // 3: o refeitório
        c('refeitório', GU1.ref, TABUA, [
          [0, 0, 'prateleira-vasos'], [8, 0, 'anforas-vinho'], [9, 0, 'cesto-paes'], [11, 0, 'vaso-grande'],
          [0, 7, 'braseiro'], [11, 2, 'barril'], [11, 7, 'vaso-grande'], [3, 7, 'banco-comprido'], [8, 7, 'pilha-lenha'],
          [4, 4, 'mesa-comprida'], [4, 3, 'banco'], [6, 3, 'banco'], [4, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'],
        ]),
        // 4: a sala de vigia (as janelas para a rua, a luneta)
        c('sala de vigia', GU1.vig, PEDRA, [
          [1, 0, 'estandarte'], [3, 0, 'escudo-guarda'], [9, 0, 'cesto-roupa'], [10, 0, 'barril'],
          [0, 2, 'lancas-posto'], [0, 3, 'suporte-armas'], [0, 6, 'balde-agua'], [12, 2, 'suporte-escudo'], [12, 7, 'lanterna-fossor'],
          [1, 8, 'janela-arco'], [3, 8, 'banco-comprido'], [6, 8, 'luneta-farol'], [7, 8, 'banco'], [10, 8, 'janela-arco'], [12, 8, 'vaso-grande'],
          [5, 4, 'mesa-registro'], [5, 5, 'banco', 'norte'], [8, 4, 'braseiro'],
        ]),
        // 5: o quarto do capitão
        c('quarto do capitão', GU1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'espelho-bronze'], [8, 0, 'vaso-grande'],
          [8, 2, 'suporte-armas'], [8, 3, 'escudo-guarda'], [8, 7, 'estante', 'oeste'], [8, 11, 'vaso-grande'],
          [0, 8, 'bau-viajante'], [0, 11, 'cesto-roupa'], [1, 11, 'pilha-almofadas'],
          [3, 6, 'mesa'], [3, 7, 'banco', 'norte'],
        ]),
        // 6: o lavatório
        c('lavatório', GU1.lav, LADRILHO_BRANCO, [
          [2, 0, 'pilha-toalhas'], [7, 0, 'tanque-lavar'], [8, 2, 'latrina', 'oeste'], [8, 5, 'balde-agua'],
          [0, 5, 'cesto-roupa'], [3, 5, 'banco-banho'], [6, 5, 'sabao-cinza'], [4, 2, 'bacia-barbeiro'],
        ]),
        // 7: a sala dos mapas
        c('sala dos mapas', GU1.map, TABUA_VELHA, [
          [0, 0, 'estante-tabuinhas'], [3, 0, 'mapa-mar'], [4, 0, 'mapa-canos'], [6, 0, 'pilha-mapas'], [7, 0, 'rolos-pergaminho'], [8, 0, 'vaso-grande'],
          [8, 3, 'arquivo-gaveteiro', 'oeste'], [0, 5, 'caixote-livros'], [4, 5, 'tinteiro-azul'], [4, 2, 'mesa-mapa'],
        ]),
      ],
      semPorta: [[0, 5], [1, 2], [6, 7], [3, 6]],
    },
  ],
  camas: [{ andar: 1, ...em(GU1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(GU1.ref, 4, 5) }],
  mover: { 'dentro-guarita': { andar: 0, ...em(GU0.pos, 0, 0) } },
  olhar: [
    ...falasAntigas('guarita', [
      em(GU0.pos, 6, 9), em(GU0.arm, 0, 0), em(GU0.pos, 11, 7), em(GU0.cel, 3, 0),
      em(GU1.dor, 5, 6), em(GU1.cap, 3, 0), em(GU1.pat, 11, 0), em(GU1.dor, 12, 1),
      em(GU0.arm, 16, 0), em(GU1.cap, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(GU0.pos, 4, 5), texto: 'O livro do registro: quem entrou, quem saiu. Faz três semanas que a última linha diz a mesma coisa: NINGUÉM.' },
    { andar: 0, ...em(GU0.tre, 5, 4), texto: 'O boneco de treino tem um capacete amassado e um bigode pintado. O bigode é igual ao do Severo.' },
  ],
};

// ================================================================ A CASA DO JARDINEIRO (a Flora)
// Sem jardim dentro (atrás da casa, na cidade, não tem espaço de verdade: o Lucas decidiu). No lugar, as estufas
// cobertas, com janela grande e canteiro de dentro. Embaixo, a entrada, a estufa das mudas (as mudas de louro
// encomendadas), a estufa das flores, a sala dos vasos, o depósito das ferramentas, a cozinha e a latrina. Em
// cima, a casa da Flora: o patamar, o secadouro das sementes, a sala dos arranjos, o quarto dela, a sala, o
// quarto de hóspedes, a sala de jantar, o lavatório e o depósito dos bulbos.
const JA0 = { ent: [13, 22, 22, 28], mud: [1, 1, 22, 12], flo: [1, 14, 11, 28], vas: [13, 14, 22, 20], dep: [24, 1, 34, 10], coz: [24, 12, 34, 20], lat: [24, 22, 34, 28] } satisfies Record<string, Ret>;
const JA1 = { pat: [14, 22, 24, 28], sec: [14, 1, 24, 13], arr: [14, 15, 24, 20], qto: [1, 1, 12, 10], sala: [1, 12, 12, 18], hos: [1, 20, 12, 28], jan: [26, 1, 34, 10], lav: [26, 12, 34, 17], bul: [26, 19, 34, 28] } satisfies Record<string, Ret>;

const JARDINEIRO: Planta = {
  porta: 17,
  parede: '#d8cca8',
  escadas: [{ x: 22, y: 22, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'as estufas',
      w: 36,
      h: 30,
      parede: '#d8cca8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada
        c('entrada', JA0.ent, TERRA, [
          [0, 0, 'vaso-oliveira'], [1, 0, 'vaso-girassol'], [7, 0, 'vasos-mudas'], [8, 0, 'regador-mudas'],
          [0, 6, 'banco-marmore', 'norte'], [6, 6, 'carrinho-terra'], [8, 6, 'cesto-flores'], [9, 6, 'vaso-oliveira'], [5, 3, 'mesa-flores'],
        ]),
        // 1: a estufa das mudas (as mudas de louro em fila, cada uma com o nome de quem encomendou)
        c('estufa das mudas', JA0.mud, TERRA_ESCURA, [
          [0, 0, 'vasos-mudas'], [1, 0, 'vasos-mudas'], [2, 0, 'vasos-mudas'], [4, 0, 'janela-arco'], [5, 0, 'canteiro-ervas'], [8, 0, 'janela-arco'], [9, 0, 'vaso-oliveira'], [10, 0, 'vaso-oliveira'],
          [12, 0, 'secador-ramos'], [14, 0, 'canteiro-flores'], [17, 0, 'vaso-girassol'], [18, 0, 'vaso-girassol'], [20, 0, 'regador-mudas'], [21, 0, 'ferramentas-jardim'],
          [0, 2, 'canteiro-ervas', 'leste'], [0, 5, 'vasos-mudas'], [0, 6, 'vasos-mudas'], [0, 8, 'cesto-flores'], [0, 10, 'balde-agua'], [0, 11, 'regador-mudas'],
          [21, 7, 'vaso-oliveira'], [21, 8, 'vaso-oliveira'], [21, 10, 'carrinho-terra'], [21, 11, 'sacos-grao'],
          [8, 11, 'canteiro-flores'], [11, 11, 'vaso-girassol'], [12, 11, 'vaso-girassol'], [19, 11, 'cesto-ervas'],
          [4, 4, 'horta'], [14, 4, 'horta'], [9, 7, 'mesa-flores'], [9, 4, 'vasos-mudas'], [17, 8, 'tanque-agua'],
        ]),
        // 2: a estufa das flores (os ramos de alecrim e lavanda secando de cabeça para baixo)
        c('estufa das flores', JA0.flo, TERRA, [
          [0, 0, 'vaso-girassol'], [1, 0, 'cesto-flores'], [8, 0, 'janela-arco'], [9, 0, 'vaso-girassol'], [10, 0, 'balde-rosas'],
          [0, 2, 'canteiro-flores', 'leste'], [0, 5, 'vaso-girassol'], [0, 7, 'canteiro-ervas', 'leste'], [0, 10, 'cesto-petalas'], [0, 12, 'vaso-oliveira'], [0, 14, 'regador-mudas'],
          [10, 6, 'vaso-girassol'], [10, 7, 'vaso-oliveira'], [10, 14, 'vaso-grande'],
          [2, 14, 'secador-ramos'], [3, 14, 'secador-ramos'], [6, 14, 'mesa-flores'],
          [4, 5, 'mesa-flores'], [4, 9, 'canteiro-flores'], [7, 7, 'banco'], [7, 11, 'vasos-mudas'],
        ]),
        // 3: a sala dos vasos
        c('sala dos vasos', JA0.vas, TERRA_ARGILA, [
          [0, 0, 'pratos-barro'], [1, 0, 'vaso-grande'], [2, 0, 'cesto-flores'], [8, 0, 'vasos-secando'], [9, 0, 'vaso-grande'],
          [0, 6, 'monte-argila'], [1, 6, 'sacos-grao'], [8, 6, 'vasos-mudas'], [9, 6, 'regador-mudas'], [5, 3, 'mesa-barro'],
        ]),
        // 4: o depósito das ferramentas (cada ferramenta no seu desenho na parede)
        c('depósito das ferramentas', JA0.dep, TABUA_VELHA, [
          [0, 0, 'ferramentas-jardim'], [1, 0, 'ferramentas-parede'], [3, 0, 'carrinho-terra'], [4, 0, 'regador-mudas'], [6, 0, 'sacos-grao'], [7, 0, 'sacos-grao'], [9, 0, 'tabuas-empilhadas'],
          [10, 2, 'escada-flores'], [10, 3, 'rolos-corda'], [10, 6, 'pilha-lenha'], [10, 8, 'balde-agua'], [10, 9, 'vaso-grande'],
          [0, 7, 'cesto-trigo'], [0, 8, 'peneira-grande'], [0, 9, 'vasos-mudas'], [3, 9, 'caixas-velhas'], [8, 9, 'caixas-velhas'],
          [4, 4, 'mesa-oficina'], [4, 5, 'banco', 'norte'],
        ]),
        // 5: a cozinha
        c('cozinha', JA0.coz, LADRILHO, [
          [0, 0, 'despensa'], [3, 0, 'fogao'], [8, 0, 'panelas-penduradas'], [9, 0, 'tanque-lavar'],
          [10, 3, 'barril'], [10, 4, 'cesto-legumes'], [10, 8, 'pilha-lenha'], [0, 2, 'ervas-secas'], [0, 8, 'cesto-paes'], [4, 8, 'caldeirao'], [7, 8, 'sacos-farinha'],
          [4, 4, 'mesa-familia'], [4, 3, 'banco'], [5, 5, 'banco', 'norte'],
        ]),
        // 6: a latrina
        c('latrina', JA0.lat, LADRILHO_VERDE, [
          [0, 0, 'latrina'], [4, 0, 'tanque-lavar'], [8, 0, 'espelho-bronze'], [9, 0, 'pilha-toalhas'], [10, 0, 'balde-agua'], [10, 3, 'ganchos-toalha'], [10, 6, 'vaso-girassol'],
          [0, 6, 'cesto-roupa'], [4, 6, 'banco-banho'], [8, 6, 'sabao-cinza'], [5, 3, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[1, 5], [5, 6]],
    },
    {
      nome: 'a casa da Flora',
      w: 36,
      h: 30,
      parede: '#e8dcb8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', JA1.pat, TABUA, [
          [0, 0, 'vaso-girassol'], [10, 0, 'vaso-oliveira'], [0, 6, 'banco-espera', 'norte'], [4, 6, 'janela-arco'], [9, 6, 'cesto-flores'], [10, 6, 'vaso-grande'],
          [3, 3, 'tapete'],
        ]),
        // 1: o secadouro das sementes (os ramos pendurados, os saquinhos de tudo)
        c('secadouro das sementes', JA1.sec, TABUA_VELHA, [
          [0, 0, 'secador-ramos'], [1, 0, 'secador-ramos'], [3, 0, 'janela-arco'], [4, 0, 'ervas-penduradas'], [5, 0, 'raizes-penduradas'], [7, 0, 'janela-arco'], [8, 0, 'secador-ramos'], [9, 0, 'secador-ramos'], [10, 0, 'cesto-ervas'],
          [0, 2, 'sementes-saquinhos'], [0, 7, 'sacos-grao'], [0, 8, 'sacos-milho'], [0, 11, 'cesto-trigo'], [0, 12, 'cesto-petalas'],
          [10, 2, 'potes-ervas'], [10, 8, 'secador-ramos'], [10, 9, 'secador-ramos'], [10, 12, 'vaso-grande'],
          [2, 12, 'peneira-grande'], [3, 12, 'pilao-ervas'], [8, 12, 'balde-agua'],
          [4, 5, 'mesa'], [4, 6, 'banco', 'norte'], [4, 8, 'mesa-flores'],
        ]),
        // 2: a sala dos arranjos (as coroas de flores das festas)
        c('sala dos arranjos', JA1.arr, TABUA_MEL, [
          [0, 0, 'cesto-flores'], [3, 0, 'balde-rosas'], [8, 0, 'coroas-flores'], [10, 0, 'vaso-girassol'],
          [0, 5, 'cesto-petalas'], [1, 5, 'vasos-mudas'], [9, 5, 'tecidos-coloridos'], [10, 5, 'novelos'],
          [4, 3, 'mesa-coroas'],
        ]),
        // 3: o quarto da Flora (a folha de louro embaixo do travesseiro)
        c('quarto da Flora', JA1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'cesto-roupa'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'vaso-girassol'], [9, 0, 'espelho-bronze'], [10, 0, 'ervas-penduradas'], [11, 0, 'vaso-oliveira'],
          [0, 4, 'bau-remendado'], [0, 8, 'pilha-almofadas'], [0, 9, 'cesto-flores'], [11, 2, 'vasos-mudas'], [11, 8, 'vaso-grande'], [11, 9, 'regador-mudas'],
          [2, 9, 'roca'], [9, 9, 'cesto-ervas'],
          [5, 5, 'mesa'], [5, 4, 'banco'],
        ]),
        // 4: a sala (a planta torta no copo, procurando a janela)
        c('sala', JA1.sala, MOSAICO_VERDE, [
          [0, 0, 'estante'], [3, 0, 'larario'], [8, 0, 'vaso-girassol'], [9, 0, 'prateleira-vasos'], [11, 0, 'vaso-oliveira'],
          [0, 2, 'sofa', 'leste'], [0, 6, 'cesto-roupa'], [11, 2, 'vasos-mudas'], [11, 6, 'vaso-grande'], [2, 6, 'braseiro'], [9, 6, 'gato-taberna'],
          [5, 3, 'mesa-familia'], [5, 2, 'banco'], [6, 4, 'banco', 'norte'],
        ]),
        // 5: o quarto de hóspedes
        c('quarto de hóspedes', JA1.hos, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [8, 0, 'comoda'], [11, 0, 'vaso-girassol'],
          [0, 3, 'bau-viajante'], [0, 5, 'janela-arco'], [0, 8, 'cesto-roupa'], [11, 2, 'vaso-oliveira'], [11, 8, 'vaso-grande'],
          [3, 8, 'pilha-almofadas'], [4, 8, 'cesto-flores'], [8, 8, 'roca'], [9, 8, 'vaso-girassol'],
          [5, 4, 'mesa'], [5, 5, 'banco', 'norte'],
        ]),
        // 6: a sala de jantar
        c('sala de jantar', JA1.jan, XADREZ, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'janela-arco'], [4, 0, 'afresco'], [6, 0, 'janela-arco'], [8, 0, 'vaso-girassol'],
          [8, 2, 'comoda', 'oeste'], [8, 6, 'anforas-vinho'], [8, 9, 'vaso-oliveira'], [0, 9, 'cesto-paes'], [1, 9, 'braseiro'], [5, 9, 'cesto-flores'],
          [3, 5, 'mesa-comprida'], [3, 4, 'cadeira'], [5, 4, 'cadeira'], [3, 6, 'cadeira', 'norte'], [5, 6, 'cadeira', 'norte'],
        ]),
        // 7: o lavatório
        c('lavatório', JA1.lav, LADRILHO_VERDE, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [7, 0, 'espelho-bronze'], [8, 0, 'pilha-toalhas'], [8, 2, 'balde-agua'], [8, 5, 'vaso-girassol'],
          [3, 5, 'banco-banho'], [6, 5, 'cesto-roupa'], [0, 2, 'sabao-cinza'], [4, 2, 'bacia-barbeiro'],
        ]),
        // 8: o depósito dos bulbos
        c('depósito dos bulbos', JA1.bul, TABUA_ESCURA, [
          [0, 0, 'sacos-grao'], [1, 0, 'cesto-legumes'], [3, 0, 'prateleira-vasos'], [7, 0, 'caixas-velhas'], [8, 0, 'caixas-velhas'],
          [8, 2, 'sementes-saquinhos'], [8, 3, 'sacos-milho'], [8, 7, 'vasos-mudas'], [8, 9, 'regador-mudas'],
          [0, 2, 'peneira-grande'], [0, 9, 'tabuas-empilhadas', 'norte'], [4, 9, 'vasos-secando'],
          [3, 5, 'mesa'], [3, 4, 'banco'],
        ]),
      ],
      semPorta: [[2, 5], [1, 4], [1, 7], [6, 7], [7, 8], [2, 8]],
    },
  ],
  camas: [{ andar: 1, ...em(JA1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(JA1.sala, 6, 4) }],
  mover: { 'dentro-jardineiro': { andar: 0, ...em(JA0.mud, 1, 0) } },
  olhar: [
    ...falasAntigas('jardineiro', [
      em(JA0.mud, 0, 0), em(JA0.flo, 2, 14), em(JA0.ent, 6, 6), em(JA0.dep, 0, 0),
      em(JA1.sec, 4, 5), em(JA1.sala, 5, 3), em(JA1.qto, 1, 0), em(JA1.arr, 0, 0),
      em(JA0.coz, 0, 0), em(JA1.qto, 3, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(JA0.mud, 4, 4), texto: 'O canteiro de dentro da estufa. A Flora diz que planta não precisa de rua: precisa de luz, de água e de alguém que converse com ela.' },
    { andar: 1, ...em(JA1.arr, 4, 3), texto: 'Uma coroa de flores pela metade, para uma festa que a Flora não sabe quando vai ser. Ela vai fazendo uma flor por dia.' },
  ],
};

// ================================================================ AS VELAS DA LUCINA
// Embaixo, a loja comprida (as velas da menor para a maior, o balcão, a escada), a sala das oferendas (o altar
// cheio de velas acesas), a oficina da cera (os tachos, as mesas de molde), a sala dos moldes, o depósito (com a
// vela preta escondida) e a sala dos pavios. Em cima, a casa da Lucina: o patamar comprido, a sala, a sala de
// jantar, o quarto dela, o lavatório, o quarto da aprendiz, a cozinha, a despensa e a sala das encomendas.
const VE0 = { loja: [1, 18, 20, 28], ofe: [22, 18, 32, 28], ofi: [1, 1, 14, 16], mol: [16, 1, 24, 8], dep: [26, 1, 32, 8], pav: [16, 10, 32, 16] } satisfies Record<string, Ret>;
const VE1 = { pat: [12, 18, 24, 28], sala: [12, 1, 24, 9], jan: [12, 11, 24, 16], qto: [1, 1, 10, 12], lav: [1, 14, 10, 19], apr: [1, 21, 10, 28], coz: [26, 1, 32, 12], des: [26, 14, 32, 19], enc: [26, 21, 32, 28] } satisfies Record<string, Ret>;

const VELAS: Planta = {
  porta: 10,
  parede: '#ecdcc0',
  escadas: [{ x: 20, y: 18, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a loja das velas',
      w: 34,
      h: 30,
      parede: '#ecdcc0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 2],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja (as velas da menor para a maior, o balcão)
        c('loja', VE0.loja, TABUA_MEL, [
          [0, 0, 'prateleira-velas'], [2, 0, 'castical'], [3, 0, 'velas-chao'], [9, 0, 'prateleira-velas'], [11, 0, 'cabide-velas'], [12, 0, 'cabide-velas'], [14, 0, 'castical'],
          [0, 2, 'cabide-velas'], [0, 3, 'cabide-velas'], [0, 6, 'estante-lamparinas', 'leste'], [0, 9, 'cesto-pavios'], [0, 10, 'vaso-grande'],
          [19, 2, 'velas-chao'], [19, 8, 'castical'], [19, 10, 'vaso-grande'],
          [2, 10, 'banco-espera'], [6, 10, 'tocheiro'], [12, 10, 'tocheiro'], [15, 10, 'banco-espera'],
          [7, 5, 'balcao'], [8, 4, 'cadeira'], [10, 5, 'mesa-vela'], [14, 6, 'mesa-pavio'], [4, 7, 'lampadas-barro'], [17, 6, 'cesto-pavios'],
          [6, 7, 'tapete-grande'],
        ]),
        // 1: a sala das oferendas (o altarzinho cheio de velas acesas)
        c('sala das oferendas', VE0.ofe, MOSAICO_SOL, [
          [0, 0, 'castical'], [2, 0, 'velas-chao'], [4, 0, 'altar'], [7, 0, 'velas-chao'], [9, 0, 'castical'], [10, 0, 'vaso-grande'],
          [10, 2, 'cesta-oferenda'], [10, 3, 'lamparina-votiva'], [10, 7, 'velas-mortos'], [10, 10, 'vaso-grande'],
          [0, 2, 'tocheiro'], [0, 10, 'banco-templo', 'norte'], [5, 10, 'cesto-oferendas'], [8, 10, 'banco-templo'],
          [4, 4, 'mesa-vela'], [5, 6, 'lampadas-barro'], [3, 5, 'tapete'],
        ]),
        // 2: a oficina da cera (os tachos de cera derretida, as mesas dos moldes, as velas secando)
        c('oficina da cera', VE0.ofi, TABUA_ESCURA, [
          [0, 0, 'tacho-cera'], [1, 0, 'tacho-cera'], [3, 0, 'fogareiro'], [4, 0, 'pilha-lenha'], [6, 0, 'janela-arco'], [7, 0, 'cabide-velas'], [8, 0, 'cabide-velas'], [10, 0, 'estante-lamparinas'], [13, 0, 'vaso-grande'],
          [0, 2, 'caldeirao'], [0, 3, 'balde-agua'], [0, 6, 'cabide-velas'], [0, 7, 'cabide-velas'], [0, 10, 'molde-lamparina'], [0, 11, 'cesto-pavios'], [0, 14, 'barril'],
          [13, 6, 'cabide-velas'], [13, 8, 'balde-agua'], [13, 15, 'vaso-grande'],
          [2, 15, 'pilha-lenha'], [3, 15, 'sacos-farinha'], [9, 15, 'mesa-pavio'], [11, 15, 'tabuas-empilhadas'],
          [4, 5, 'mesa-cera'], [4, 4, 'banco'], [5, 6, 'banco', 'norte'], [9, 5, 'mesa-cera'], [9, 6, 'banco', 'norte'], [6, 10, 'caldeirao'], [7, 10, 'mesa-vela'],
        ]),
        // 3: a sala dos moldes
        c('sala dos moldes', VE0.mol, TABUA, [
          [0, 0, 'molde-lamparina'], [1, 0, 'moldes-areia'], [3, 0, 'prateleira-velas'], [6, 0, 'estante'], [8, 0, 'vaso-grande'],
          [0, 7, 'caixas-velhas'], [1, 7, 'caixas-velhas'], [7, 7, 'cesto-pavios'], [8, 7, 'barril'],
          [3, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'],
        ]),
        // 4: o depósito (no fundo, a vela preta sem pavio)
        c('depósito', VE0.dep, PEDRA_ESCURA, [
          [0, 0, 'caixas-velhas'], [1, 0, 'caixas-velhas'], [3, 0, 'cabide-velas'], [5, 0, 'barril'], [6, 0, 'barril'],
          [6, 3, 'sacos-grao'], [6, 6, 'caixas-velhas'], [6, 7, 'bau-pecas'], [0, 7, 'tabuas-empilhadas', 'norte'], [3, 7, 'cesto-pavios'], [3, 4, 'mesa'],
        ]),
        // 5: a sala dos pavios (os novelos, a mesa de trançar)
        c('sala dos pavios', VE0.pav, TABUA_CLARA, [
          [0, 0, 'novelos'], [1, 0, 'rolos-fio'], [7, 0, 'prateleira-velas'], [10, 0, 'cesto-pavios'], [11, 0, 'rolos-fio'], [13, 0, 'estante'], [16, 0, 'vaso-grande'],
          [16, 2, 'cabide-velas'], [16, 3, 'cabide-velas'], [16, 6, 'vaso-grande'],
          [5, 6, 'caixas-velhas'], [6, 6, 'cesto-pavios'], [10, 6, 'banco-comprido'], [14, 6, 'balde-agua'],
          [7, 3, 'mesa-pavio'], [8, 3, 'mesa-costura'], [11, 3, 'mesa-pavio'], [8, 4, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 5], [4, 5]],
    },
    {
      nome: 'a casa da Lucina',
      w: 34,
      h: 30,
      parede: '#f0e4cc',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar (o cheiro de cera morna sobe até aqui)
        c('patamar', VE1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [12, 0, 'castical'], [0, 10, 'banco-espera', 'norte'], [11, 10, 'castical'], [12, 10, 'vaso-grande'], [6, 10, 'velas-chao'], [6, 5, 'cabide-velas'],
        ]),
        // 1: a sala (as velas apagadas em fila no chão, uma para cada pedido)
        c('sala', VE1.sala, MOSAICO, [
          [0, 0, 'prateleira-velas'], [3, 0, 'janela-arco'], [4, 0, 'castical'], [5, 0, 'velas-chao'], [6, 0, 'velas-chao'], [8, 0, 'larario'], [10, 0, 'janela-arco'], [11, 0, 'vaso-grande'], [12, 0, 'cabide-velas'],
          [12, 2, 'sofa', 'oeste'], [12, 7, 'pilha-almofadas'], [12, 8, 'vaso-girassol'],
          [0, 2, 'estante-lamparinas', 'leste'], [0, 7, 'cesto-roupa'], [0, 8, 'braseiro'], [3, 8, 'gato-taberna'], [9, 8, 'castical'],
          [7, 4, 'mesa-chas'], [7, 3, 'cadeira'], [10, 4, 'cadeira-balanco'],
        ]),
        // 2: a sala de jantar (um prato, uma colher e uma vela)
        c('sala de jantar', VE1.jan, XADREZ_VERMELHO, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'afresco'], [9, 0, 'anforas-vinho'], [10, 0, 'cesto-paes'],
          [0, 2, 'comoda', 'leste'], [12, 3, 'vaso-grande'], [12, 5, 'castical'], [2, 5, 'braseiro'], [10, 5, 'cesto-roupa'],
          [5, 3, 'mesa-familia'], [5, 2, 'banco'], [7, 3, 'banco'],
        ]),
        // 3: o quarto da Lucina
        c('quarto da Lucina', VE1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'espelho-bronze'], [8, 0, 'cabide-velas'], [9, 0, 'vaso-girassol'],
          [0, 4, 'bau-remendado'], [0, 7, 'estante', 'leste'], [0, 11, 'cesto-roupa'], [9, 2, 'velas-chao'], [9, 8, 'vaso-grande'], [9, 11, 'pilha-almofadas'],
          [2, 11, 'roca'], [7, 11, 'incensario'], [4, 6, 'mesa'], [4, 7, 'banco', 'norte'],
        ]),
        // 4: o lavatório
        c('lavatório', VE1.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [7, 0, 'tanque-lavar'], [9, 0, 'pilha-toalhas'], [0, 5, 'cesto-roupa'], [3, 5, 'banco-banho'], [7, 5, 'sabao-cinza'], [9, 5, 'balde-agua'], [9, 3, 'ganchos-toalha'], [5, 2, 'bacia-barbeiro'],
        ]),
        // 5: o quarto da aprendiz
        c('quarto da aprendiz', VE1.apr, TABUA, [
          [0, 0, 'cama'], [1, 0, 'cesto-roupa'], [4, 0, 'comoda'], [8, 0, 'cabide-velas'], [9, 0, 'vaso-girassol'],
          [0, 4, 'bau-viajante'], [0, 5, 'janela-arco'], [0, 7, 'pilha-almofadas'], [4, 7, 'cesto-pavios'], [9, 7, 'castical'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
        ]),
        // 6: a cozinha
        c('cozinha', VE1.coz, LADRILHO, [
          [0, 0, 'fogao'], [3, 0, 'panelas-penduradas'], [4, 0, 'tanque-lavar'], [6, 0, 'pilha-lenha'],
          [6, 2, 'despensa', 'oeste'], [6, 6, 'barril'], [6, 7, 'cesto-legumes'], [6, 11, 'vaso-grande'], [0, 2, 'caldeirao'], [0, 3, 'cesto-paes'], [0, 6, 'sacos-farinha'],
          [2, 6, 'mesa-massa'], [2, 7, 'banco', 'norte'],
        ]),
        // 7: a despensa
        c('despensa', VE1.des, PEDRA, [
          [0, 0, 'despensa'], [6, 0, 'barril'], [6, 2, 'sacos-grao'], [6, 5, 'anforas-vinho'], [0, 5, 'cesto-uvas'], [1, 5, 'sacos-milho'], [0, 3, 'pao-cesto-refeitorio'], [3, 3, 'caixas-velhas'],
        ]),
        // 8: a sala das encomendas (as velas prontas esperando quem pediu)
        c('sala das encomendas', VE1.enc, TABUA_VELHA, [
          [0, 0, 'estante-lamparinas'], [3, 0, 'janela-arco'], [5, 0, 'cabide-velas'], [6, 0, 'vaso-grande'],
          [6, 3, 'caixas-velhas'], [6, 4, 'caixas-velhas'], [6, 7, 'cesto-pavios'], [0, 7, 'tabuas-empilhadas', 'norte'], [3, 7, 'rolos-fio'], [3, 4, 'mesa-registro'],
        ]),
      ],
      semPorta: [[0, 4], [0, 7], [2, 3], [2, 7], [1, 6], [4, 5], [7, 8]],
    },
  ],
  camas: [{ andar: 1, ...em(VE1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(VE1.sala, 10, 4) }],
  mover: { 'dentro-velas': { andar: 0, ...em(VE0.loja, 11, 0) } },
  olhar: [
    ...falasAntigas('velas', [
      em(VE0.loja, 0, 0), em(VE0.ofi, 0, 0), em(VE0.ofi, 4, 5), em(VE0.ofe, 4, 0),
      em(VE1.jan, 5, 3), em(VE1.sala, 4, 0), em(VE1.pat, 6, 5), em(VE0.dep, 6, 7),
      em(VE1.qto, 3, 0), em(VE1.sala, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(VE0.pav, 8, 3), texto: 'A mesa de trançar os pavios. A Lucina trança três fios juntos. Ela diz que um fio sozinho apaga com qualquer vento.' },
    { andar: 1, ...em(VE1.enc, 3, 4), texto: 'O caderno das encomendas. Uma vela para o padeiro, uma para a costureira, uma para alguém que só assinou: O QUE ESPERA.' },
  ],
};

// ================================================================ OS EX-VOTOS DO RUFIÃO
// Embaixo, a loja comprida (os pés, as mãos, os olhos de barro), a sala das promessas (onde se pendura o
// ex-voto), o lavatório, a oficina (as rodas de oleiro), a sala do forno, o depósito do barro e a sala da
// secagem. Em cima, a casa do Rufião: o patamar, a sala da cidade de barro (a Roma inteira em cima da mesa,
// faltando o Coliseu), o quarto dele, a sala, a cozinha, a sala de jantar, a despensa e o lavatório.
const EX0 = { loja: [8, 19, 27, 27], ofi: [1, 1, 14, 17], for: [16, 1, 25, 10], dep: [27, 1, 34, 10], sec: [16, 12, 34, 17], pro: [1, 19, 6, 27], lav: [29, 19, 34, 27] } satisfies Record<string, Ret>;
const EX1 = { pat: [16, 19, 27, 27], cid: [1, 12, 14, 27], qto: [1, 1, 11, 10], sala: [13, 1, 24, 10], coz: [26, 1, 34, 10], jan: [16, 12, 25, 17], des: [27, 12, 34, 17], lav: [29, 19, 34, 27] } satisfies Record<string, Ret>;

const EX_VOTOS: Planta = {
  porta: 17,
  parede: '#dcc8a8',
  escadas: [{ x: 27, y: 19, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a loja dos ex-votos',
      w: 36,
      h: 29,
      parede: '#dcc8a8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja (as prateleiras de pés, mãos, olhos e orelhas de barro; a gaveta do balcão)
        c('loja', EX0.loja, TERRA_ARGILA, [
          [0, 0, 'prateleira-exvotos'], [6, 0, 'prateleira-exvotos'], [8, 0, 'elmos-votivos'], [9, 0, 'ancora-votiva'], [10, 0, 'ex-voto-cura'], [16, 0, 'prateleira-miniaturas'],
          [0, 1, 'oferenda-barro'], [0, 7, 'vaso-grande'], [0, 8, 'vasos-secando'], [19, 7, 'vaso-grande'], [19, 8, 'cesto-oferendas'], [17, 8, 'pratos-barro'],
          [3, 8, 'banco-espera'], [13, 8, 'banco-espera'],
          [8, 4, 'balcao'], [9, 3, 'cadeira'], [4, 4, 'mesa-barro'], [14, 4, 'mesa-barro'],
        ]),
        // 1: a oficina (as rodas de oleiro, a orelha de barro pela metade)
        c('oficina', EX0.ofi, TERRA, [
          [0, 0, 'monte-argila'], [1, 0, 'monte-argila'], [3, 0, 'janela-arco'], [5, 0, 'prateleira-exvotos'], [8, 0, 'vasos-secando'], [9, 0, 'vasos-secando'], [11, 0, 'estante'], [13, 0, 'vaso-grande'],
          [0, 2, 'balde-agua'], [0, 3, 'baldes-cal'], [0, 6, 'mesa-barro', 'leste'], [0, 10, 'sacos-grao'], [0, 11, 'pilha-lenha'], [0, 15, 'caixas-velhas'], [0, 16, 'caixas-velhas'],
          [13, 7, 'ferramentas-parede'], [13, 8, 'mesa-oficina', 'oeste'], [13, 16, 'vaso-grande'],
          [3, 16, 'tabuas-empilhadas'], [6, 16, 'pratos-barro'], [7, 16, 'lampadas-barro'],
          [4, 4, 'roda-oleiro'], [4, 5, 'banco', 'norte'], [5, 4, 'jarra-agua-oleiro'],
          [9, 4, 'roda-oleiro'], [9, 5, 'banco', 'norte'], [10, 4, 'balde-agua'],
          [4, 10, 'torno-pe'], [4, 11, 'banco', 'norte'], [5, 10, 'balde-rachada'],
          [8, 11, 'mesa-barro'], [8, 12, 'banco', 'norte'],
        ]),
        // 2: a sala do forno (o forno grande e os pequenos, a pá)
        c('sala do forno', EX0.for, PEDRA_ESCURA, [
          [0, 0, 'forno-redondo'], [2, 0, 'pa-forno'], [4, 0, 'pilha-lenha'], [5, 0, 'carvao-ferraria'], [7, 0, 'forno-pequeno-barro'], [8, 0, 'forno-pequeno-barro'], [9, 0, 'balde-agua'],
          [9, 2, 'pratos-barro'], [9, 8, 'vasos-secando'], [9, 9, 'caixas-velhas'], [0, 8, 'pilha-lenha'], [0, 9, 'tabuas-curvas'], [7, 9, 'oferenda-barro'],
          [3, 5, 'mesa-barro'], [3, 6, 'banco', 'norte'],
        ]),
        // 3: o depósito do barro
        c('depósito do barro', EX0.dep, TERRA_ESCURA, [
          [0, 0, 'monte-argila'], [1, 0, 'monte-argila'], [3, 0, 'sacos-grao'], [4, 0, 'sacos-grao'], [6, 0, 'tina-cal'], [7, 0, 'balde-agua'],
          [7, 2, 'barril'], [7, 3, 'barril'], [7, 6, 'caixas-velhas'], [7, 7, 'caixas-velhas'], [7, 9, 'pilha-sucata'],
          [0, 8, 'peneira-grande'], [0, 9, 'pas-coveiro'], [3, 9, 'tabuas-empilhadas'], [3, 4, 'mesa'],
        ]),
        // 4: a sala da secagem (o coração rachado que o Rufião não jogou fora)
        c('sala da secagem', EX0.sec, TERRA_ARGILA, [
          [0, 0, 'vasos-secando'], [1, 0, 'vasos-secando'], [7, 0, 'prateleira-miniaturas'], [10, 0, 'oferenda-barro'], [11, 0, 'oferenda-barro'], [13, 0, 'prateleira-exvotos'], [16, 0, 'pratos-barro'], [17, 0, 'lampadas-barro'], [18, 0, 'vaso-grande'],
          [18, 2, 'cesto-oferendas'], [18, 3, 'ex-voto-cura'], [18, 5, 'caixas-velhas'],
          [0, 5, 'tabuas-empilhadas', 'norte'], [9, 5, 'mesa-barro'], [14, 5, 'elmos-votivos'], [15, 5, 'ancora-votiva'], [12, 3, 'mesa-barro'],
        ]),
        // 5: a sala das promessas (o altar e os ex-votos pendurados de quem sarou)
        c('sala das promessas', EX0.pro, MOSAICO_SOL, [
          [0, 0, 'altar'], [3, 0, 'lamparina-votiva'], [5, 0, 'castical'], [0, 3, 'prateleira-exvotos', 'leste'],
          [0, 8, 'cesto-oferendas'], [1, 8, 'velas-chao'], [5, 8, 'vaso-grande'], [2, 5, 'banco-templo'],
        ]),
        // 6: o lavatório
        c('lavatório', EX0.lav, LADRILHO, [
          [0, 0, 'latrina'], [4, 0, 'pilha-toalhas'], [5, 0, 'balde-agua'], [5, 2, 'tanque-lavar', 'oeste'], [5, 6, 'jarra-gotas'], [5, 8, 'vaso-grande'],
          [0, 8, 'cesto-roupa'], [1, 8, 'sabao-cinza'], [3, 8, 'ganchos-toalha'], [3, 5, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[1, 5], [3, 4], [4, 6]],
    },
    {
      nome: 'a casa do Rufião',
      w: 36,
      h: 29,
      parede: '#e8d8b8',
      paredeEstilo: 'tijolo',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', EX1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [8, 0, 'prateleira-exvotos'], [0, 8, 'banco-espera', 'norte'], [11, 8, 'vaso-grande'], [6, 8, 'oferenda-barro'],
          [4, 4, 'tapete'],
        ]),
        // 1: a sala da cidade de barro (a Roma inteira em cima da mesa, faltando o Coliseu)
        c('sala da cidade de barro', EX1.cid, TABUA_MEL, [
          [0, 0, 'prateleira-miniaturas'], [3, 0, 'janela-arco'], [8, 0, 'janela-arco'], [9, 0, 'prateleira-miniaturas'], [12, 0, 'vaso-grande'], [13, 0, 'monte-argila'],
          [0, 3, 'estante', 'leste'], [0, 7, 'mesa-barro', 'leste'], [1, 7, 'banco'], [0, 11, 'caixas-velhas'], [0, 12, 'caixas-velhas'], [0, 15, 'vaso-grande'],
          [13, 5, 'potes-tinta'], [13, 6, 'lampada-bronze'], [13, 15, 'pilha-almofadas'],
          [3, 15, 'tabuas-empilhadas'], [7, 15, 'pratos-barro'], [8, 15, 'lampadas-barro'], [11, 15, 'cesto-roupa'],
          [5, 6, 'mesa-mapa'], [7, 6, 'mesa-mapa'], [5, 9, 'banco'], [8, 9, 'banco'], [10, 11, 'mesa-pintura'], [10, 12, 'banco-desenhista'],
        ]),
        // 2: o quarto do Rufião (até a cama tem pezinhos de barro)
        c('quarto do Rufião', EX1.qto, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'banco'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [7, 0, 'espelho-bronze'], [9, 0, 'prateleira-exvotos'],
          [0, 4, 'bau-remendado'], [0, 8, 'cesto-roupa'], [0, 9, 'pilha-almofadas'], [10, 2, 'vaso-grande'], [10, 8, 'oferenda-barro'], [10, 9, 'lampadas-barro'], [3, 9, 'pratos-barro'],
          [5, 5, 'mesa'], [5, 4, 'cadeira'],
        ]),
        // 3: a sala
        c('sala', EX1.sala, MOSAICO, [
          [0, 0, 'estante'], [3, 0, 'larario'], [5, 0, 'janela-arco'], [6, 0, 'prateleira-miniaturas'], [9, 0, 'janela-arco'], [11, 0, 'vaso-grande'],
          [0, 7, 'sofa', 'leste'], [11, 2, 'busto-poeta'], [11, 8, 'pilha-almofadas'], [11, 9, 'vaso-girassol'], [3, 9, 'braseiro'], [4, 9, 'gato-taberna'],
          [5, 4, 'mesa-chas'], [5, 5, 'cadeira', 'norte'], [2, 8, 'mesa-dados'],
        ]),
        // 4: a cozinha (a mesa com marca de dedo de barro na beirada)
        c('cozinha', EX1.coz, LADRILHO, [
          [0, 0, 'fogao'], [3, 0, 'panelas-penduradas'], [4, 0, 'tanque-lavar'], [7, 0, 'pilha-lenha'], [8, 0, 'cesto-legumes'],
          [8, 2, 'prateleira-vasos', 'oeste'], [8, 6, 'barril'], [8, 9, 'sacos-farinha'], [0, 2, 'caldeirao'], [0, 8, 'cesto-paes'], [2, 9, 'pratos-barro'], [7, 9, 'anforas-vinho'],
          [3, 5, 'mesa-familia'], [3, 6, 'banco', 'norte'], [4, 6, 'banco', 'norte'],
        ]),
        // 5: a sala de jantar
        c('sala de jantar', EX1.jan, XADREZ_ESCURO, [
          [0, 0, 'prateleira-vasos'], [8, 0, 'anforas-vinho'], [9, 0, 'vaso-grande'], [9, 3, 'comoda', 'oeste'], [0, 5, 'braseiro'], [7, 5, 'cesto-paes'],
          [5, 2, 'mesa'], [5, 3, 'banco', 'norte'], [6, 3, 'banco', 'norte'],
        ]),
        // 6: a despensa
        c('despensa', EX1.des, PEDRA, [
          [0, 0, 'despensa'], [6, 0, 'barril'], [7, 0, 'sacos-grao'], [7, 2, 'anforas-vinho'], [7, 5, 'cesto-uvas'], [0, 5, 'sacos-milho'], [1, 5, 'cesto-legumes'], [3, 3, 'caixas-velhas'],
        ]),
        // 7: o lavatório
        c('lavatório', EX1.lav, LADRILHO_AZUL, [
          [0, 0, 'latrina'], [4, 0, 'pilha-toalhas'], [5, 0, 'espelho-bronze'], [5, 2, 'tanque-lavar', 'oeste'], [5, 6, 'balde-agua'], [5, 8, 'vaso-grande'],
          [0, 8, 'cesto-roupa'], [1, 8, 'sabao-cinza'], [3, 8, 'banco-banho'], [3, 5, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[0, 6], [1, 3], [5, 6], [6, 7]],
    },
  ],
  camas: [{ andar: 1, ...em(EX1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(EX1.sala, 5, 5) }],
  mover: { 'dentro-ex-votos': { andar: 0, ...em(EX0.loja, 9, 0) } },
  olhar: [
    ...falasAntigas('ex-votos', [
      em(EX0.loja, 0, 0), em(EX0.ofi, 4, 4), em(EX0.for, 2, 0), em(EX0.sec, 10, 0),
      em(EX1.cid, 0, 0), em(EX1.qto, 1, 0), em(EX1.coz, 3, 5), em(EX0.ofi, 5, 4),
      em(EX0.loja, 8, 4), em(EX1.qto, 9, 0), em(EX1.des, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 1, ...em(EX1.cid, 5, 7), texto: 'A Roma de barro em cima das duas mesas: as ruas, as pontes, o Tibre pintado de azul. No lugar do Coliseu, um buraco redondo, esperando.' },
    { andar: 0, ...em(EX0.pro, 0, 0), texto: 'O altar das promessas. Cada ex-voto pendurado é de alguém que sarou. Um pé de barro tem escrito: OBRIGADO, CORRI DE NOVO.' },
  ],
};

// ================================================================ AS TERMAS DO PALÁCIO
// Embaixo, os banhos: o vestíbulo (com a escada), o vestiário, o tepidário (a piscina morna entre as colunas), a
// passagem dos banhos, o frigidário, o caldário, a sala da fornalha (de onde vem o calor) e a latrina. No meio,
// as salas de conversa em volta da galeria: a sala dos senadores (os sofás virados um para o outro), a sala de
// leitura, a sala de massagem, a sala de espera, a sala dos unguentos e a copa dos banhistas. Em cima, o
// solário: o patamar, o terraço (coberto, de onde se vê as Termas lá embaixo), o solário, a sala de descanso, a
// casa do banhista (pertinho do calor) e o depósito das toalhas.
const TP0 = { ves: [16, 20, 27, 26], vst: [1, 20, 14, 26], tep: [1, 1, 14, 18], fri: [16, 1, 27, 11], cal: [29, 1, 40, 11], for: [29, 13, 40, 18], lat: [29, 20, 40, 26], pas: [16, 13, 27, 18] } satisfies Record<string, Ret>;
const TP1 = { gal: [22, 1, 27, 26], sen: [1, 1, 20, 10], lei: [1, 12, 10, 26], mas: [12, 12, 20, 26], esp: [29, 1, 40, 8], ung: [29, 10, 40, 16], copa: [29, 18, 40, 26] } satisfies Record<string, Ret>;
const TP2 = { pat: [19, 20, 30, 26], ter: [1, 1, 26, 9], sol: [28, 1, 40, 13], des: [1, 11, 17, 26], ban: [19, 11, 26, 18], dep: [32, 15, 40, 26] } satisfies Record<string, Ret>;

const TERMAS_PALATINO: Planta = {
  porta: 21,
  parede: '#ece8dc',
  escadas: [{ x: 27, y: 20, de: 0, ate: 2 }],
  andares: [
    {
      nome: 'os banhos',
      w: 42,
      h: 28,
      parede: '#ece8dc',
      paredeEstilo: 'marmore',
      larguraDasPortas: 2,
      portasPrincipais: [0, 7],
      larguraPrincipal: 3,
      comodos: [
        // 0: o vestíbulo
        c('vestíbulo', TP0.ves, MARMORE, [
          [0, 0, 'vaso-grande'], [1, 0, 'estatua-ninfa'], [9, 0, 'busto-poeta'], [0, 6, 'banco-marmore', 'norte'], [10, 6, 'banco-marmore'],
        ]),
        // 1: o vestiário (os nichos das roupas, os bancos)
        c('vestiário', TP0.vst, MARMORE_AZUL, [
          [0, 0, 'nichos-vestiario'], [2, 0, 'nichos-vestiario'], [9, 0, 'nichos-vestiario'], [11, 0, 'nichos-vestiario'], [13, 0, 'ganchos-toalha'],
          [0, 3, 'banco-vestiario', 'leste'], [0, 6, 'sandalias-banho'], [2, 6, 'banco-vestiario'], [6, 6, 'cesto-roupa'], [8, 6, 'banco-vestiario'], [12, 6, 'toalhas-termas'], [13, 6, 'vaso-grande'],
          [6, 3, 'banco-vestiario'],
        ]),
        // 2: o tepidário (a piscina de água morna entre as colunas, o estrígil)
        c('tepidário', TP0.tep, MOSAICO_AZUL, [
          [0, 0, 'estatua-ninfa'], [2, 0, 'afresco'], [4, 0, 'banco-banho'], [7, 0, 'afresco'], [8, 0, 'banco-banho'], [11, 0, 'afresco'], [13, 0, 'vaso-grande'],
          [0, 3, 'banco-marmore', 'leste'], [0, 7, 'estrigil'], [0, 8, 'unguentos-termas'], [0, 11, 'banco-marmore', 'leste'], [0, 15, 'toalhas-termas'], [0, 17, 'vaso-grande'],
          [13, 2, 'jarros-oleo'], [13, 9, 'banco-suor', 'oeste'], [13, 17, 'vaso-grande'],
          [2, 17, 'banco-suor'], [10, 17, 'banco-suor'],
          [5, 6, 'tanque-frio'], [7, 6, 'tanque-frio'], [5, 8, 'tanque-divisor'], [7, 8, 'tanque-divisor'],
          [3, 4, 'coluna-interna'], [10, 4, 'coluna-interna'], [3, 11, 'coluna-interna'], [10, 11, 'coluna-interna'],
          [6, 13, 'banco-suor'], [4, 15, 'sandalias-banho'], [9, 15, 'toalhas-mornas'],
        ]),
        // 3: o frigidário (a água tão fria que quem entra solta um grito)
        c('frigidário', TP0.fri, MOSAICO_VERDE, [
          [0, 0, 'estatua-ninfa'], [2, 0, 'afresco'], [5, 0, 'janela-arco'], [6, 0, 'janela-arco'], [9, 0, 'afresco'], [11, 0, 'vaso-grande'],
          [0, 2, 'banco-marmore', 'leste'], [0, 8, 'toalhas-termas'], [0, 10, 'vaso-grande'], [11, 2, 'banco-marmore', 'oeste'], [11, 8, 'sandalias-banho'], [11, 10, 'vaso-grande'],
          [1, 10, 'balde-agua'], [8, 10, 'banco-suor'],
          [4, 3, 'tanque-frio'], [6, 3, 'tanque-frio'], [4, 7, 'banco'], [7, 7, 'banco'],
        ]),
        // 4: o caldário (o vapor, as pedras quentes que chiam)
        c('caldário', TP0.cal, LADRILHO_ROSA, [
          [0, 0, 'pedras-quentes'], [1, 0, 'pedras-quentes'], [2, 0, 'braseiro-pedras'], [4, 0, 'banco-suor'], [7, 0, 'banco-suor'], [10, 0, 'pedras-quentes'], [11, 0, 'braseiro-pedras'],
          [11, 2, 'banco-suor', 'oeste'], [11, 6, 'banco-suor', 'oeste'], [11, 10, 'balde-agua'],
          [0, 2, 'jarra-gotas'], [0, 3, 'balde-agua'], [0, 9, 'toalhas-mornas'], [0, 10, 'vaso-grande'],
          [2, 10, 'banco-suor'], [8, 10, 'pedras-quentes'], [4, 4, 'tanque-frio'], [7, 5, 'pedras-quentes'],
        ]),
        // 5: a sala da fornalha (o fogo que esquenta a água das termas)
        c('sala da fornalha', TP0.for, PEDRA_ESCURA, [
          [0, 0, 'fornalha-bronze'], [2, 0, 'pilha-lenha'], [3, 0, 'pilha-lenha'], [8, 0, 'carvao-ferraria'], [9, 0, 'carvao-bronze'], [11, 0, 'balde-agua'],
          [11, 2, 'cano-chumbo'], [11, 5, 'roda-comporta'], [0, 5, 'tabuas-empilhadas', 'norte'], [4, 5, 'rolos-corda'], [6, 3, 'mesa'],
        ]),
        // 6: a latrina
        c('latrina', TP0.lat, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [9, 0, 'espelho-bronze'], [10, 0, 'pilha-toalhas'], [11, 0, 'balde-agua'],
          [11, 3, 'ganchos-toalha'], [11, 6, 'vaso-grande'], [0, 6, 'cesto-roupa'], [4, 6, 'banco-banho'], [8, 6, 'sabao-cinza'], [9, 6, 'jarra-gotas'], [6, 3, 'bacia-barbeiro'],
        ]),
        // 7: a passagem dos banhos
        c('passagem dos banhos', TP0.pas, MARMORE, [
          [2, 0, 'castical'], [9, 0, 'estatua-ninfa'], [11, 0, 'vaso-grande'], [0, 5, 'vaso-grande'], [11, 5, 'busto-poeta'],
        ]),
      ],
      semPorta: [[7, 5], [5, 6]],
    },
    {
      nome: 'as salas de conversa',
      w: 42,
      h: 28,
      parede: '#e8e0d0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: a galeria (os bustos dos oradores antigos)
        c('galeria', TP1.gal, MARMORE, [
          [0, 0, 'vaso-grande'], [5, 0, 'vaso-grande'], [0, 8, 'bustos-oradores'], [5, 7, 'busto-poeta'], [0, 12, 'estatua-ninfa'], [5, 16, 'castical'], [0, 25, 'vaso-grande'], [5, 25, 'vaso-grande'],
          [2, 9, 'passadeira', 'leste'],
        ]),
        // 1: a sala dos senadores (os sofás virados um para o outro, a mesa das taças)
        c('sala dos senadores', TP1.sen, MOSAICO_ROXO, [
          [0, 0, 'vaso-grande'], [1, 0, 'afresco'], [3, 0, 'bustos-oradores'], [5, 0, 'janela-arco'], [8, 0, 'afresco'], [11, 0, 'janela-arco'], [13, 0, 'afresco'], [15, 0, 'bustos-oradores'], [17, 0, 'castical'], [19, 0, 'vaso-grande'],
          [0, 2, 'banco-marmore', 'leste'], [0, 6, 'estante', 'leste'], [0, 9, 'vaso-grande'], [19, 2, 'anforas-vinho'], [19, 7, 'banco-marmore', 'oeste'],
          [2, 9, 'pilha-almofadas'], [8, 9, 'braseiro'], [12, 9, 'banco-comprido'], [17, 9, 'cesto-flores'],
          [7, 3, 'sofa'], [7, 6, 'sofa', 'norte'], [8, 5, 'mesa-tacas'], [14, 3, 'diva'], [14, 6, 'diva', 'norte'], [14, 4, 'mesa-chas'],
          [4, 4, 'coluna-interna'], [17, 4, 'coluna-interna'],
          [7, 4, 'tapete'],
        ]),
        // 2: a sala de leitura
        c('sala de leitura', TP1.lei, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'estante-copias'], [7, 0, 'estante-tabuinhas'], [9, 0, 'vaso-grande'],
          [0, 3, 'estante-alta', 'leste'], [0, 7, 'lamparina-pendurada'], [0, 9, 'pilha-rolos'], [0, 10, 'caixote-livros'], [0, 14, 'vaso-grande'],
          [9, 2, 'estante', 'oeste'], [9, 7, 'busto-poeta'], [9, 10, 'diva', 'oeste'], [9, 14, 'vaso-girassol'],
          [3, 14, 'banco-marmore'], [6, 14, 'livros-chao'],
          [4, 5, 'mesa-leitura'], [4, 6, 'banco', 'norte'], [5, 6, 'banco', 'norte'], [4, 9, 'mesa-leitura'], [4, 10, 'banco', 'norte'],
        ]),
        // 3: a sala de massagem (as macas gastas no formato de muitas costas cansadas)
        c('sala de massagem', TP1.mas, TABUA, [
          [0, 0, 'cama-massagem'], [3, 0, 'cama-massagem'], [6, 0, 'cama-massagem'], [8, 0, 'vaso-grande'],
          [0, 4, 'unguentos-termas'], [0, 5, 'jarros-oleo'], [0, 8, 'cama-massagem'], [0, 12, 'toalhas-mornas'], [0, 14, 'vaso-grande'],
          [8, 2, 'pedras-quentes'], [8, 3, 'braseiro-pedras'], [8, 11, 'cabide-toalhas'], [8, 14, 'vaso-girassol'],
          [3, 14, 'cama-massagem', 'leste'], [6, 14, 'toalhas-termas'], [4, 6, 'cama-massagem'], [6, 9, 'banco'], [6, 10, 'jarros-oleo'],
        ]),
        // 4: a sala de espera
        c('sala de espera', TP1.esp, MARMORE_ROSA, [
          [0, 0, 'vaso-grande'], [2, 0, 'banco-marmore'], [5, 0, 'janela-arco'], [6, 0, 'afresco'], [8, 0, 'banco-marmore'], [11, 0, 'vaso-grande'],
          [11, 2, 'busto-poeta'], [11, 4, 'banco-espera', 'oeste'], [11, 7, 'vaso-girassol'], [0, 6, 'cesto-flores'], [0, 7, 'vaso-grande'],
          [2, 7, 'banco-comprido'], [8, 7, 'banco-comprido'], [5, 4, 'mesa-chas'],
        ]),
        // 5: a sala dos unguentos (a prateleira dos unguentos, a mirra)
        c('sala dos unguentos', TP1.ung, LADRILHO_ROSA, [
          [0, 0, 'prateleira-unguentos'], [3, 0, 'jarros-oleo'], [8, 0, 'prateleira-frascos'], [11, 0, 'unguentos-termas'],
          [11, 2, 'pote-mirra'], [11, 3, 'jarros-perfume'], [11, 6, 'vaso-grande'], [0, 6, 'pilao-perfume'], [1, 6, 'cesto-petalas'], [5, 6, 'alambique'], [8, 6, 'balcao-potes'],
          [5, 3, 'mesa'],
        ]),
        // 6: a copa dos banhistas
        c('copa dos banhistas', TP1.copa, LADRILHO, [
          [0, 0, 'prateleira-vasos'], [3, 0, 'fogao'], [6, 0, 'panelas-penduradas'], [7, 0, 'tanque-lavar'], [10, 0, 'pilha-lenha'], [11, 0, 'barril'],
          [11, 3, 'cesto-legumes'], [11, 4, 'sacos-farinha'], [11, 8, 'vaso-grande'], [0, 8, 'cesto-paes'], [1, 8, 'caldeirao'], [6, 8, 'anforas-vinho'],
          [5, 4, 'mesa-familia'], [5, 3, 'banco'], [6, 3, 'banco'], [5, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 3], [2, 3], [5, 6]],
    },
    {
      nome: 'o solário',
      w: 42,
      h: 28,
      parede: '#f0ece0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', TP2.pat, TABUA, [
          [0, 0, 'vaso-grande'], [11, 0, 'vaso-grande'], [0, 6, 'banco-espera', 'norte'], [11, 6, 'vaso-girassol'], [6, 6, 'cesto-roupa'],
          [5, 3, 'tapete'],
        ]),
        // 1: o terraço (coberto: daqui os boatos parecem nuvens)
        c('terraço', TP2.ter, LADRILHO, [
          [0, 0, 'vaso-oliveira'], [1, 0, 'janela-arco'], [3, 0, 'vaso-girassol'], [5, 0, 'diva'], [8, 0, 'vaso-oliveira'], [10, 0, 'janela-arco'], [11, 0, 'vaso-girassol'], [13, 0, 'diva'], [16, 0, 'vaso-oliveira'], [18, 0, 'banco-marmore'], [21, 0, 'vaso-girassol'], [23, 0, 'vaso-oliveira'], [25, 0, 'vaso-grande'],
          [0, 2, 'banco-marmore', 'leste'], [0, 6, 'vaso-girassol'], [0, 8, 'vaso-oliveira'], [25, 2, 'cadeira-balanco'], [25, 8, 'vaso-girassol'],
          [2, 8, 'banco-comprido'], [5, 8, 'vaso-grande'], [12, 8, 'banco-comprido'], [17, 8, 'vaso-grande'], [21, 8, 'sofa'],
          [6, 4, 'mesa-chas'], [5, 4, 'cadeira'], [8, 4, 'cadeira'], [15, 4, 'mesa-tacas'], [14, 4, 'cadeira'], [17, 4, 'cadeira'], [11, 5, 'estatua-ninfa'],
          [3, 5, 'coluna-interna'], [20, 5, 'coluna-interna'],
        ]),
        // 2: o solário (as janelas grandes e os leitos de tomar sol)
        c('solário', TP2.sol, MOSAICO_SOL, [
          [0, 0, 'vaso-girassol'], [1, 0, 'janela-arco'], [3, 0, 'leito-mesa'], [6, 0, 'janela-arco'], [7, 0, 'leito-mesa'], [10, 0, 'vaso-oliveira'], [12, 0, 'vaso-girassol'],
          [12, 2, 'leito-mesa', 'oeste'], [12, 6, 'leito-mesa', 'oeste'], [12, 10, 'vaso-oliveira'], [12, 12, 'vaso-girassol'],
          [0, 2, 'banco-marmore', 'leste'], [0, 8, 'diva', 'leste'], [1, 12, 'vaso-grande'], [3, 12, 'banco-marmore'], [8, 12, 'cesto-flores'],
          [5, 5, 'mesa-chas'], [5, 4, 'cadeira'], [6, 6, 'cadeira', 'norte'], [8, 8, 'estatua-ninfa'],
        ]),
        // 3: a sala de descanso (os leitos e os sofás entre as colunas)
        c('sala de descanso', TP2.des, MARMORE_ROSA, [
          [0, 0, 'vaso-grande'], [2, 0, 'leito-mesa'], [5, 0, 'leito-mesa'], [11, 0, 'leito-mesa'], [14, 0, 'leito-mesa'], [16, 0, 'vaso-grande'],
          [0, 2, 'sofa', 'leste'], [0, 7, 'diva', 'leste'], [0, 11, 'sofa', 'leste'], [0, 15, 'vaso-grande'],
          [16, 2, 'diva', 'oeste'], [16, 6, 'estante', 'oeste'], [16, 15, 'vaso-girassol'],
          [3, 15, 'banco-marmore'], [7, 15, 'braseiro'], [8, 15, 'pilha-almofadas'], [12, 15, 'banco-marmore'],
          [4, 4, 'coluna-interna'], [12, 4, 'coluna-interna'], [4, 10, 'coluna-interna'], [12, 10, 'coluna-interna'],
          [7, 6, 'mesa-chas'], [7, 5, 'cadeira'], [8, 7, 'cadeira', 'norte'], [7, 11, 'mesa-jogo-dados'], [7, 12, 'banco', 'norte'], [8, 12, 'banco', 'norte'],
        ]),
        // 4: a casa do banhista (o homem que esquenta a água dorme pertinho do calor)
        c('quarto do banhista', TP2.ban, TABUA_VELHA, [
          [0, 0, 'cama'], [1, 0, 'braseiro'], [3, 0, 'comoda'], [6, 0, 'castical'], [7, 0, 'vaso-grande'],
          [7, 3, 'estante', 'oeste'], [7, 6, 'cesto-roupa'], [7, 7, 'pilha-toalhas'], [0, 4, 'bau-remendado'], [0, 7, 'banco'],
          [3, 4, 'mesa'], [3, 5, 'banco', 'norte'],
        ]),
        // 5: o depósito das toalhas (a despensa do banhista também fica aqui)
        c('depósito das toalhas', TP2.dep, TABUA, [
          [0, 0, 'despensa'], [3, 0, 'pilha-toalhas'], [4, 0, 'pilha-toalhas'], [6, 0, 'toalhas-termas'], [7, 0, 'toalhas-mornas'], [8, 0, 'cesto-roupa'],
          [8, 2, 'prateleira-vasos', 'oeste'], [8, 6, 'sandalias-fila'], [8, 7, 'cabide-toalhas'], [8, 11, 'vaso-grande'],
          [0, 3, 'tanque-lavar', 'leste'], [0, 11, 'cesto-roupa'], [3, 11, 'panos-secando'], [6, 11, 'prensa-roupa'], [3, 6, 'mesa-costura'],
        ]),
      ],
      semPorta: [[1, 4], [3, 4], [2, 5]],
    },
  ],
  camas: [{ andar: 2, ...em(TP2.ban, 0, 1) }],
  sentar: [{ andar: 0, ...em(TP0.tep, 6, 13) }, { andar: 1, ...em(TP1.sen, 8, 3) }],
  mover: { 'dentro-termas-palatino': { andar: 0, ...em(TP0.tep, 0, 0) } },
  olhar: [
    ...falasAntigas('termas-palatino', [
      em(TP0.tep, 5, 6), em(TP0.tep, 0, 7), em(TP0.fri, 4, 3), em(TP0.cal, 0, 0),
      em(TP1.sen, 7, 4), em(TP1.gal, 0, 8), em(TP1.mas, 0, 0),
      em(TP2.ter, 9, 4), em(TP2.ban, 0, 7), em(TP1.sen, 8, 5),
      em(TP1.ung, 0, 0), em(TP2.ban, 3, 0), em(TP2.dep, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(TP0.for, 1, 1), texto: 'A fornalha das termas. Daqui sai o calor que passa embaixo do chão do caldário. O banhista alimenta o fogo de hora em hora, até de noite.' },
    { andar: 1, ...em(TP1.lei, 4, 5), texto: 'Um rolo aberto na mesa de leitura: DISCURSOS QUE NUNCA FORAM FEITOS. Metade das páginas está em branco.' },
  ],
};

// ================================================================ O VESTIÁRIO DAS TERMAS
// Embaixo, o trabalho do guardião: a entrada (com a escada), o posto do guardião (o livro de quem entra e sai),
// os dois vestiários com os nichos numerados (o treze não existe), a sala das sandálias, a sala das toalhas e
// os achados e perdidos (com o baú dos esquecidos). Em cima, a casa do guardião: o patamar, a sala, a
// lavanderia, a rouparia (uma túnica de cada tamanho), a sala de jantar, a cozinha, o lavatório, o quarto
// dele e o quarto do aprendiz.
const VT0 = { ent: [12, 19, 23, 26], hom: [1, 1, 16, 10], mul: [18, 1, 34, 10], san: [1, 12, 10, 26], pos: [12, 12, 23, 17], toa: [25, 12, 34, 17], ach: [25, 19, 34, 26] } satisfies Record<string, Ret>;
const VT1 = { pat: [16, 16, 26, 26], sala: [1, 16, 14, 26], lav: [28, 16, 34, 26], qto: [1, 1, 12, 7], coz: [14, 1, 23, 7], apr: [25, 1, 34, 7], rou: [1, 9, 12, 14], jan: [14, 9, 23, 14], lavat: [25, 9, 34, 14] } satisfies Record<string, Ret>;

const VESTIARIO_TERMAS: Planta = {
  porta: 17,
  parede: '#e4e0d4',
  escadas: [{ x: 22, y: 20, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'o vestiário',
      w: 36,
      h: 28,
      parede: '#e4e0d4',
      paredeEstilo: 'azulejo',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: a entrada
        c('entrada', VT0.ent, MARMORE, [
          [0, 0, 'vaso-grande'], [1, 0, 'estatua-ninfa'], [3, 0, 'sandalias-fila'], [8, 0, 'busto-poeta'],
          [0, 5, 'cesto-esquecidos'], [0, 7, 'banco-marmore', 'norte'], [2, 7, 'cesto-roupa'], [9, 7, 'banco-marmore'], [11, 7, 'vaso-grande'], [11, 5, 'vaso-girassol'],
          [8, 3, 'mesa'], [8, 2, 'cadeira'], [5, 3, 'tapete'],
        ]),
        // 1: o vestiário dos homens (os nichos numerados, o espelho, os bancos de costas um para o outro)
        c('vestiário dos homens', VT0.hom, MARMORE_AZUL, [
          [0, 0, 'nichos-vestiario'], [2, 0, 'nichos-vestiario'], [4, 0, 'nichos-vestiario'], [6, 0, 'nichos-vestiario'], [8, 0, 'ganchos-toalha'], [9, 0, 'nichos-vestiario'], [11, 0, 'nichos-vestiario'], [13, 0, 'espelho-vestiario'], [14, 0, 'vaso-grande'],
          [15, 2, 'banco-vestiario'], [15, 6, 'cesto-roupa'], [15, 9, 'vaso-grande'],
          [0, 2, 'banco-vestiario'], [0, 6, 'sandalias-banho'], [0, 9, 'vaso-grande'], [2, 9, 'cesto-roupa'], [7, 9, 'banco-vestiario'], [10, 9, 'toalhas-termas'],
          [5, 4, 'banco-vestiario'], [5, 5, 'banco-vestiario'], [10, 4, 'banco-comprido'], [10, 5, 'banco-comprido'],
        ]),
        // 2: o vestiário das mulheres
        c('vestiário das mulheres', VT0.mul, MARMORE_ROSA, [
          [0, 0, 'nichos-vestiario'], [2, 0, 'nichos-vestiario'], [4, 0, 'nichos-vestiario'], [6, 0, 'ganchos-toalha'], [7, 0, 'nichos-vestiario'], [9, 0, 'nichos-vestiario'], [11, 0, 'nichos-vestiario'], [13, 0, 'espelho-vestiario'], [14, 0, 'cabide-toalhas'], [16, 0, 'vaso-grande'],
          [16, 3, 'banco-vestiario'], [16, 7, 'cesto-roupa'], [16, 9, 'vaso-girassol'],
          [0, 3, 'banco-vestiario'], [0, 7, 'sandalias-banho'], [0, 9, 'vaso-grande'], [5, 9, 'banco-comprido'], [8, 9, 'toalhas-termas'], [14, 9, 'pilha-toalhas'],
          [4, 4, 'banco-vestiario'], [4, 5, 'banco-vestiario'], [10, 4, 'banco-vestiario'], [10, 5, 'banco-vestiario'],
        ]),
        // 3: a sala das sandálias (onde se troca o sapato da rua pela sandália do banho)
        c('sala das sandálias', VT0.san, LADRILHO_AZUL, [
          [0, 0, 'sandalias-fila'], [1, 0, 'sandalias-fila'], [2, 0, 'vaso-grande'], [7, 0, 'ganchos-toalha'], [8, 0, 'sandalias-banho'], [9, 0, 'vaso-grande'],
          [0, 2, 'banco-vestiario'], [0, 6, 'tanque-lavar'], [0, 9, 'balde-agua'], [0, 11, 'banco-vestiario'], [0, 14, 'vaso-grande'],
          [2, 14, 'cesto-esquecidos'], [4, 14, 'banco-comprido', 'norte'], [7, 14, 'cesto-roupa'], [9, 14, 'vaso-girassol'], [9, 13, 'vaso-grande'],
          [9, 5, 'banco-vestiario'], [4, 5, 'banco-comprido'], [4, 8, 'banco-marmore'], [3, 6, 'tapete'],
        ]),
        // 4: o posto do guardião (o livro de quem entra e de quem sai)
        c('posto do guardião', VT0.pos, MARMORE, [
          [0, 0, 'vaso-grande'], [5, 0, 'estante-contas'], [7, 0, 'toalhas-mornas'], [11, 0, 'vaso-grande'],
          [5, 2, 'mesa'], [5, 1, 'cadeira'],
          [0, 5, 'cesto-roupa'], [2, 5, 'banco-espera', 'norte'], [9, 5, 'banco-espera'], [11, 5, 'vaso-girassol'],
        ]),
        // 5: a sala das toalhas (o guardião esquenta uma por uma)
        c('sala das toalhas', VT0.toa, LADRILHO_BRANCO, [
          [0, 0, 'pilha-toalhas'], [1, 0, 'toalhas-termas'], [2, 0, 'toalhas-mornas'], [7, 0, 'cabide-toalhas'], [8, 0, 'pilha-toalhas'], [9, 0, 'toalhas-termas'],
          [9, 2, 'braseiro-pedras'], [9, 3, 'balde-agua'], [9, 5, 'cesto-roupa'], [0, 5, 'cesto-roupa'], [2, 5, 'prensa-roupa', 'norte'],
          [4, 2, 'mesa-costura'],
        ]),
        // 6: os achados e perdidos (a lista na lousa, o baú dos esquecidos)
        c('achados e perdidos', VT0.ach, TABUA, [
          [0, 0, 'lousa-cavalete'], [1, 0, 'cesto-esquecidos'], [2, 0, 'sandalias-fila'], [7, 0, 'nichos-vestiario'], [9, 0, 'vaso-grande'],
          [9, 2, 'bau-viajante'], [9, 3, 'sandalias-banho'], [9, 5, 'cesto-roupa'], [9, 7, 'vaso-grande'],
          [0, 7, 'banco-vestiario', 'norte'], [3, 7, 'pilha-toalhas'], [5, 7, 'cabide-toalhas'],
          [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 2]],
    },
    {
      nome: 'a casa do guardião',
      w: 36,
      h: 28,
      parede: '#ece4d4',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', VT1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [10, 0, 'vaso-grande'], [0, 10, 'banco-espera', 'norte'], [5, 10, 'cesto-roupa'], [10, 10, 'vaso-girassol'],
          [3, 6, 'tapete'],
        ]),
        // 1: a sala (a mesa onde ele joga pedrinhas contra ele mesmo)
        c('sala', VT1.sala, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'lamparina-pendurada'], [3, 0, 'vaso-grande'], [8, 0, 'janela-arco'], [9, 0, 'afresco'], [12, 0, 'vaso-grande'], [13, 0, 'castical'],
          [0, 2, 'diva'], [0, 6, 'braseiro'], [0, 10, 'vaso-grande'],
          [2, 10, 'sofa', 'norte'], [7, 10, 'estante-contas', 'norte'], [10, 10, 'cesto-flores'], [13, 10, 'vaso-girassol'],
          [13, 2, 'busto-poeta'], [13, 8, 'banco-marmore'],
          [6, 5, 'mesa-familia'], [6, 4, 'banco'], [7, 4, 'banco'], [6, 6, 'banco', 'norte'], [7, 6, 'banco', 'norte'], [5, 4, 'tapete'],
        ]),
        // 2: a lavanderia (os lençóis das termas secando)
        c('lavanderia', VT1.lav, PEDRA_CLARA, [
          [0, 0, 'tanque-lavar'], [2, 0, 'sabao-cinza'], [5, 0, 'balde-agua'], [6, 0, 'cesto-roupa'],
          [6, 2, 'panos-secando'], [6, 6, 'panos-secando'], [6, 10, 'cesto-roupa'],
          [0, 2, 'caldeirao'], [0, 10, 'prensa-roupa', 'norte'], [3, 10, 'pilha-toalhas'],
          [3, 4, 'tanque-lavar'],
        ]),
        // 3: o quarto do guardião
        c('quarto do guardião', VT1.qto, TABUA_VELHA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'comoda'], [6, 0, 'janela-arco'], [8, 0, 'cabide-toalhas'], [9, 0, 'estante'], [11, 0, 'vaso-grande'],
          [11, 2, 'bau-remendado'], [11, 5, 'vaso-girassol'], [0, 4, 'banco'], [0, 6, 'cesto-roupa'], [2, 6, 'braseiro'],
          [4, 3, 'tapete-azul'], [7, 3, 'cadeira'],
        ]),
        // 4: a cozinha
        c('cozinha', VT1.coz, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'tanque-lavar'], [6, 0, 'prateleira-vasos'], [9, 0, 'pilha-lenha'],
          [9, 2, 'barril'], [9, 3, 'sacos-farinha'], [9, 6, 'vaso-grande'],
          [0, 2, 'caldeirao'], [0, 3, 'cesto-legumes'], [0, 6, 'cesto-paes'], [2, 6, 'anforas-vinho'],
          [4, 3, 'mesa'], [6, 3, 'banco'],
        ]),
        // 5: o quarto do aprendiz
        c('quarto do aprendiz', VT1.apr, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'estante'], [7, 0, 'janela-arco'], [9, 0, 'vaso-grande'],
          [9, 2, 'banco'], [9, 5, 'cesto-roupa'], [0, 3, 'comoda'], [2, 6, 'sandalias-banho'], [7, 6, 'pilha-toalhas'],
          [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
        ]),
        // 6: a rouparia (uma túnica de cada tamanho, para quem esqueceu a sua)
        c('rouparia', VT1.rou, TABUA_CLARA, [
          [0, 0, 'pilha-toalhas'], [1, 0, 'nichos-vestiario'], [8, 0, 'estante'], [11, 0, 'cesto-roupa'],
          [0, 2, 'prensa-roupa'], [0, 5, 'cesto-roupa'], [2, 5, 'mesa-costura', 'norte'], [8, 5, 'pilha-toalhas'], [11, 5, 'vaso-grande'],
          [8, 3, 'panos-secando'],
        ]),
        // 7: a sala de jantar
        c('sala de jantar', VT1.jan, TABUA_MEL, [
          [0, 0, 'anforas-vinho'], [1, 0, 'afresco'], [7, 0, 'prateleira-vasos'], [9, 0, 'vaso-grande'],
          [0, 5, 'cesto-paes'], [1, 5, 'vaso-girassol'], [8, 5, 'braseiro'], [9, 5, 'vaso-grande'],
          [3, 2, 'mesa-comprida'], [3, 1, 'banco'], [5, 1, 'banco'], [3, 3, 'banco', 'norte'], [5, 3, 'banco', 'norte'],
        ]),
        // 8: o lavatório
        c('lavatório', VT1.lavat, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [3, 0, 'pilha-toalhas'], [7, 0, 'tanque-lavar'], [9, 0, 'espelho-bronze'],
          [9, 2, 'ganchos-toalha'], [9, 3, 'balde-agua'], [9, 5, 'vaso-grande'], [0, 5, 'cesto-roupa'], [2, 5, 'banco-banho', 'norte'],
          [4, 2, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[0, 8], [1, 7], [3, 4], [4, 5]],
    },
  ],
  camas: [{ andar: 1, ...em(VT1.qto, 0, 1) }],
  sentar: [{ andar: 0, ...em(VT0.hom, 5, 5) }],
  mover: { 'dentro-vestiario-termas': { andar: 0, ...em(VT0.ent, 5, 5) } },
  olhar: [
    ...falasAntigas('vestiario-termas', [
      em(VT0.hom, 0, 0), em(VT0.hom, 13, 0), em(VT0.toa, 1, 0), em(VT0.ach, 0, 0),
      em(VT1.lav, 6, 2), em(VT1.sala, 6, 5), em(VT1.qto, 4, 3),
      em(VT0.hom, 8, 0), em(VT0.ach, 9, 2), em(VT1.qto, 3, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(VT0.pos, 5, 2), texto: 'O livro do guardião. Ele anota quem entra e quem sai. Na página de hoje: um senador entrou três vezes e não saiu nenhuma.' },
    { andar: 1, ...em(VT1.rou, 1, 0), texto: 'A rouparia. Uma túnica de cada tamanho, até uma pequenininha. Nunca ninguém pediu a pequenininha.' },
  ],
};

// ================================================================ OS ÓLEOS DA FLÁVIA
// Embaixo, a loja de perfumes: a loja (os vidrinhos de cada cor, o balcão, a escada para a casa), o provador de
// cheiros, a sala das pétalas (o pilão), o laboratório (os alambiques), as flores secando, o depósito dos
// óleos e o lavatório. Em cima, a casa da Flávia: o patamar, a sala, o quarto dela (cheira a jasmim), o
// quarto de hóspedes, o lavatório com a banheira, a estufa das ervas (dentro de casa, com janelões), a sala de
// jantar e a cozinha.
const OF0 = { loja: [1, 19, 22, 28], prov: [24, 19, 32, 28], lab: [1, 1, 14, 10], pet: [1, 12, 14, 17], flo: [16, 1, 32, 9], dep: [16, 11, 23, 17], lav: [25, 11, 32, 17] } satisfies Record<string, Ret>;
const OF1 = { pat: [16, 16, 24, 28], sala: [1, 16, 14, 28], hosp: [26, 16, 32, 28], qto: [1, 1, 11, 7], lav: [13, 1, 20, 7], est: [22, 1, 32, 14], jan: [1, 9, 11, 14], coz: [13, 9, 20, 14] } satisfies Record<string, Ret>;

const OLEOS_FLAVIA: Planta = {
  porta: 16,
  parede: '#f0e4e0',
  escadas: [{ x: 17, y: 20, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a loja',
      w: 34,
      h: 30,
      parede: '#f0e4e0',
      paredeEstilo: 'afresco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: a loja (os vidrinhos, o balcão, o pote de mirra)
        c('loja', OF0.loja, MARMORE_ROSA, [
          [0, 0, 'prateleira-frascos'], [2, 0, 'prateleira-vidrinhos'], [4, 0, 'vaso-grande'], [8, 0, 'janela-arco'], [9, 0, 'prateleira-vidrinhos'], [11, 0, 'jarros-perfume'], [12, 0, 'jarros-agua-flor'], [13, 0, 'estante'], [20, 0, 'castical'], [21, 0, 'vaso-grande'],
          [0, 2, 'balcao-potes'], [0, 5, 'cesto-petalas'], [0, 6, 'balde-rosas'], [0, 7, 'cesto-petalas'], [0, 9, 'vaso-grande'],
          [2, 9, 'banco-espera', 'norte'], [4, 9, 'vaso-grande'], [6, 9, 'vaso-girassol'], [9, 9, 'cesto-flores'], [11, 9, 'jarros-perfume'], [19, 9, 'banco-espera'], [21, 9, 'vaso-grande'],
          [21, 7, 'jarros-agua-flor'],
          [7, 4, 'balcao-potes'], [7, 3, 'cadeira'], [9, 4, 'pote-mirra'], [13, 6, 'mesa-tacas'], [12, 5, 'tapete'], [16, 5, 'mesa-tacas'],
        ]),
        // 1: o provador de cheiros (o pote de grãos para o nariz descansar)
        c('provador de cheiros', OF0.prov, MOSAICO_ROXO, [
          [0, 0, 'vaso-girassol'], [2, 0, 'prateleira-frascos'], [5, 0, 'jarros-perfume'], [6, 0, 'afresco'], [8, 0, 'vaso-grande'],
          [8, 2, 'diva'], [8, 6, 'banco-marmore'], [8, 9, 'vaso-grande'],
          [0, 9, 'banco-marmore', 'norte'], [4, 9, 'cesto-petalas'], [5, 9, 'vaso-girassol'],
          [3, 5, 'mesa-tacas'], [3, 4, 'cadeira'], [4, 6, 'cadeira', 'norte'], [2, 3, 'tapete'],
        ]),
        // 2: o laboratório (os alambiques, a bancada comprida)
        c('laboratório', OF0.lab, LADRILHO_BRANCO, [
          [0, 0, 'alambique-flavia'], [1, 0, 'alambique'], [3, 0, 'prateleira-vidrinhos'], [5, 0, 'prateleira-frascos'], [7, 0, 'frascos-cores'], [8, 0, 'jarras-flavia'], [9, 0, 'estante'], [12, 0, 'ervas-penduradas'], [13, 0, 'vaso-grande'],
          [0, 2, 'braseiro'], [0, 3, 'caldeirao'], [0, 6, 'tanque-lavar'], [0, 9, 'balde-agua'],
          [2, 9, 'cesto-petalas'], [3, 9, 'pilha-lenha'], [9, 9, 'jarros-oleo'], [10, 9, 'anforas-vinho'], [13, 9, 'vaso-grande'],
          [13, 2, 'pote-mirra'], [13, 7, 'jarros-agua-flor'],
          [4, 4, 'mesa-comprida'], [4, 5, 'banco', 'norte'], [6, 5, 'banco', 'norte'], [9, 4, 'mesa'], [9, 5, 'banco', 'norte'],
        ]),
        // 3: a sala das pétalas (o pilão, os baldes de rosas)
        c('sala das pétalas', OF0.pet, LADRILHO_ROSA, [
          [0, 0, 'pilao-perfume'], [1, 0, 'cesto-petalas'], [2, 0, 'balde-rosas'], [4, 0, 'ervas-penduradas'], [9, 0, 'raizes-penduradas'], [10, 0, 'balde-rosas'], [11, 0, 'cesto-flores'], [13, 0, 'vaso-grande'],
          [0, 2, 'banco'], [0, 5, 'cesto-petalas'], [3, 5, 'vaso-girassol'], [10, 5, 'jarros-perfume'], [13, 5, 'vaso-grande'],
          [9, 2, 'mesa'], [9, 3, 'banco', 'norte'],
        ]),
        // 4: as flores secando (os ramos de rosa pendurados de cabeça para baixo)
        c('flores secando', OF0.flo, TABUA_CLARA, [
          [0, 0, 'secador-ramos'], [2, 0, 'secador-ramos'], [4, 0, 'ervas-penduradas'], [5, 0, 'secador-ramos'], [7, 0, 'janela-arco'], [8, 0, 'janela-arco'], [10, 0, 'secador-ramos'], [12, 0, 'cesto-petalas'], [13, 0, 'balde-rosas'], [16, 0, 'vaso-grande'],
          [16, 2, 'secador-ramos'], [16, 4, 'cesto-flores'], [16, 6, 'tabuas-empilhadas'],
          [0, 2, 'cesto-flores'], [0, 7, 'banco'],
          [6, 8, 'cesto-roupa'], [8, 8, 'balde-agua'], [11, 8, 'secador-ramos'], [14, 8, 'vaso-girassol'],
          [6, 4, 'mesa-flores'], [10, 4, 'panos-secando'], [14, 4, 'vasos-mudas'],
        ]),
        // 5: o depósito dos óleos
        c('depósito dos óleos', OF0.dep, PEDRA, [
          [0, 0, 'jarros-oleo'], [1, 0, 'jarros-oleo'], [6, 0, 'despensa'], [7, 1, 'anforas-vinho'],
          [0, 6, 'barril'], [1, 6, 'pilha-lenha'], [6, 6, 'caixas-velhas'], [7, 6, 'barril'], [5, 2, 'caixas-velhas'],
        ]),
        // 6: o lavatório
        c('lavatório', OF0.lav, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [6, 0, 'espelho-bronze'], [7, 0, 'balde-agua'],
          [7, 2, 'ganchos-toalha'], [7, 3, 'pilha-toalhas'], [7, 6, 'vaso-grande'], [0, 6, 'cesto-roupa'], [3, 6, 'banco-banho', 'norte'],
          [4, 3, 'bacia-barbeiro'],
        ]),
      ],
      semPorta: [[1, 6], [4, 6]],
    },
    {
      nome: 'a casa da Flávia',
      w: 34,
      h: 30,
      parede: '#f4ece0',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', OF1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [4, 0, 'castical'], [0, 12, 'banco-espera', 'norte'], [4, 12, 'cesto-flores'], [8, 12, 'vaso-girassol'], [8, 10, 'vaso-grande'],
          [3, 8, 'tapete'],
        ]),
        // 1: a sala (o vidro dourado sem rótulo na mesa)
        c('sala', OF1.sala, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'lamparina-pendurada'], [3, 0, 'vaso-grande'], [8, 0, 'janela-arco'], [9, 0, 'afresco'], [10, 0, 'jarros-perfume'], [12, 0, 'estante-alta'],
          [0, 2, 'diva'], [0, 6, 'braseiro'], [0, 8, 'sofa'], [0, 12, 'vaso-grande'],
          [3, 12, 'cesto-flores'], [5, 12, 'banco-marmore', 'norte'], [9, 12, 'vaso-oliveira'], [11, 12, 'estante-contas', 'norte'], [13, 12, 'vaso-girassol'],
          [13, 2, 'busto-poeta'], [13, 9, 'cadeira-balanco'],
          [5, 5, 'mesa'], [5, 4, 'cadeira'], [6, 6, 'cadeira', 'norte'], [4, 4, 'tapete'], [9, 8, 'mesa-chas'], [9, 9, 'banco', 'norte'],
        ]),
        // 2: o quarto de hóspedes
        c('quarto de hóspedes', OF1.hosp, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [4, 0, 'estante'], [6, 0, 'vaso-grande'],
          [6, 2, 'cabide-toalhas'], [6, 6, 'bau-viajante'], [6, 9, 'banco'], [6, 12, 'vaso-girassol'],
          [0, 12, 'cesto-roupa'], [2, 12, 'braseiro'], [0, 3, 'banco'],
          [3, 8, 'mesa'], [3, 9, 'cadeira', 'norte'], [2, 4, 'tapete-azul'],
        ]),
        // 3: o quarto da Flávia (cheira a jasmim)
        c('quarto da Flávia', OF1.qto, TABUA_VINHO, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [8, 0, 'jarros-perfume'], [10, 0, 'vaso-girassol'],
          [0, 3, 'banco'], [0, 6, 'cesto-roupa'], [2, 6, 'braseiro'], [8, 6, 'estante', 'norte'], [10, 6, 'vaso-grande'],
          [4, 3, 'tapete'], [7, 3, 'cadeira'],
        ]),
        // 4: o lavatório (a banheira de mármore)
        c('lavatório', OF1.lav, LADRILHO_ROSA, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [6, 0, 'espelho-bronze'], [7, 0, 'jarros-agua-flor'],
          [7, 2, 'ganchos-toalha'], [7, 3, 'pilha-toalhas'], [7, 6, 'vaso-grande'], [0, 6, 'cesto-roupa'], [1, 6, 'balde-agua'],
          [5, 3, 'bacia-barbeiro'],
        ]),
        // 5: a estufa das ervas (dentro de casa, com os janelões)
        c('estufa das ervas', OF1.est, PEDRA_CLARA, [
          [0, 0, 'vaso-oliveira'], [1, 0, 'janela-arco'], [2, 0, 'vasos-mudas'], [3, 0, 'vasos-mudas'], [5, 0, 'janela-arco'], [6, 0, 'vaso-girassol'], [7, 0, 'vaso-girassol'], [9, 0, 'ervas-penduradas'], [10, 0, 'vaso-oliveira'],
          [10, 2, 'vasos-mudas'], [10, 3, 'vasos-mudas'], [10, 6, 'balde-agua'], [10, 8, 'vaso-oliveira'], [10, 11, 'vaso-girassol'], [10, 13, 'vaso-grande'],
          [0, 3, 'vaso-girassol'], [0, 4, 'vaso-girassol'], [0, 7, 'ferramentas-jardim'], [0, 8, 'cesto-flores'], [0, 10, 'vaso-oliveira'],
          [4, 13, 'banco-marmore', 'norte'], [7, 13, 'cesto-petalas'], [8, 13, 'balde-agua'],
          [4, 4, 'mesa-flores'], [6, 4, 'vasos-mudas'], [4, 8, 'mesa-flores'], [6, 8, 'vasos-mudas'],
        ]),
        // 6: a sala de jantar
        c('sala de jantar', OF1.jan, TABUA_MEL, [
          [0, 0, 'anforas-vinho'], [1, 0, 'afresco'], [3, 0, 'prateleira-vasos'], [8, 0, 'janela-arco'], [10, 0, 'vaso-grande'],
          [0, 5, 'cesto-paes'], [2, 5, 'vaso-girassol'], [8, 5, 'braseiro'], [10, 5, 'vaso-grande'],
          [3, 2, 'mesa-comprida'], [3, 1, 'banco'], [3, 3, 'banco', 'norte'], [4, 3, 'banco', 'norte'], [6, 2, 'cadeira'],
        ]),
        // 7: a cozinha
        c('cozinha', OF1.coz, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [5, 0, 'prateleira-vasos'], [7, 0, 'pilha-lenha'],
          [7, 2, 'barril'], [7, 3, 'sacos-farinha'], [7, 5, 'cesto-legumes'], [0, 5, 'caldeirao'], [1, 5, 'cesto-paes'],
          [3, 3, 'mesa'],
        ]),
      ],
      semPorta: [[1, 7], [2, 5], [4, 5], [5, 7]],
    },
  ],
  camas: [{ andar: 1, ...em(OF1.qto, 0, 1) }],
  sentar: [{ andar: 0, ...em(OF0.prov, 4, 6) }],
  mover: { 'dentro-oleos-flavia': { andar: 0, ...em(OF0.loja, 15, 7) } },
  olhar: [
    ...falasAntigas('oleos-flavia', [
      em(OF0.loja, 2, 0), em(OF0.pet, 0, 0), em(OF0.loja, 9, 4), em(OF0.prov, 3, 5),
      em(OF1.est, 4, 4), em(OF1.sala, 5, 5), em(OF1.qto, 4, 3),
      em(OF0.flo, 5, 0), em(OF0.loja, 0, 0), em(OF1.qto, 4, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(OF0.lab, 1, 0), texto: 'O alambique da Flávia. Pinga uma gota de cada vez. Ela diz que perfume bom é que nem segredo: sai devagar.' },
    { andar: 0, ...em(OF0.dep, 6, 0), texto: 'O depósito dos óleos. Cada jarro tem uma data e o nome de uma flor. O mais velho é de antes da Flávia nascer.' },
  ],
};

// ================================================================ A CASA DE MASSAGEM DO TÍCIO
// Embaixo, a casa de massagem em volta de um corredor comprido: a recepção (a placa NINGUÉM FALA DE TRABALHO), o
// corredor das salas (com a escada no fundo), a sala das macas, a sala dos óleos, a sala das pedras quentes, o
// banho (o tanque de água fria), o lavatório e a copa dos massagistas. Em cima, a casa do Tício: o patamar, a
// sala (o jogo de pedrinhas), o quarto dele, o lavatório, a cozinha (a sopa de grão-de-bico), a sala de jantar,
// o quarto de hóspedes e o quarto dos aprendizes.
const MT0 = { rec: [8, 22, 23, 30], cor: [13, 1, 18, 20], mac: [1, 1, 11, 12], ole: [1, 14, 11, 20], lav: [1, 22, 6, 30], ped: [20, 1, 30, 9], ban: [20, 11, 30, 20], copa: [25, 22, 30, 30] } satisfies Record<string, Ret>;
const MT1 = { pat: [10, 1, 20, 8], sala: [1, 1, 8, 15], qto: [22, 1, 30, 8], lav: [22, 10, 30, 15], coz: [10, 10, 20, 15], jan: [1, 17, 12, 30], hosp: [14, 17, 22, 30], apr: [24, 17, 30, 30] } satisfies Record<string, Ret>;

const MASSAGEM_TICIO: Planta = {
  porta: 15,
  parede: '#e8dcc8',
  escadas: [{ x: 13, y: 1, de: 0, ate: 1 }],
  andares: [
    {
      nome: 'a casa de massagem',
      w: 32,
      h: 32,
      parede: '#e8dcc8',
      paredeEstilo: 'reboco',
      larguraDasPortas: 2,
      portasPrincipais: [0, 1],
      larguraPrincipal: 3,
      comodos: [
        // 0: a recepção (a placa na parede: AQUI NINGUÉM FALA DE TRABALHO)
        c('recepção', MT0.rec, MARMORE, [
          [0, 0, 'vaso-grande'], [2, 0, 'cesto-flores'], [1, 0, 'cabide-toalhas'], [3, 0, 'banco-espera'], [10, 0, 'afresco'], [11, 0, 'banco-espera'], [14, 0, 'vaso-girassol'], [15, 0, 'vaso-grande'], [15, 2, 'busto-poeta'],
          [0, 8, 'banco-marmore', 'norte'], [3, 8, 'vaso-girassol'], [5, 8, 'sandalias-fila'], [10, 8, 'cesto-flores'], [13, 8, 'banco-marmore'], [15, 8, 'vaso-grande'], [15, 6, 'vaso-girassol'],
          [9, 3, 'mesa'], [9, 2, 'cadeira'], [12, 4, 'jarros-oleo'], [3, 3, 'tapete'],
        ]),
        // 1: o corredor das salas
        c('corredor das salas', MT0.cor, TABUA_CLARA, [
          [3, 0, 'busto-poeta'], [5, 0, 'vaso-grande'], [0, 9, 'banco-espera'], [5, 9, 'banco-espera'], [0, 19, 'vaso-grande'], [5, 19, 'vaso-girassol'],
          [2, 9, 'passadeira', 'leste'],
        ]),
        // 2: a sala das macas (de madeira lisa, com um furo para o rosto)
        c('sala das macas', MT0.mac, TABUA_MEL, [
          [0, 0, 'cama-massagem'], [1, 0, 'jarros-oleo'], [3, 0, 'cama-massagem'], [4, 0, 'cabide-toalhas'], [6, 0, 'cama-massagem'], [7, 0, 'toalhas-mornas'], [9, 0, 'pilha-toalhas'], [10, 0, 'vaso-grande'],
          [0, 4, 'unguentos-termas'], [0, 5, 'toalhas-termas'], [0, 8, 'cama-massagem', 'leste'],
          [0, 11, 'vaso-grande'], [2, 11, 'cesto-roupa'], [8, 11, 'banco-banho', 'norte'], [10, 9, 'vaso-girassol'],
          [4, 5, 'cama-massagem'], [7, 5, 'cama-massagem'],
        ]),
        // 3: a sala dos óleos (cada pote com o desenho de uma parte do corpo)
        c('sala dos óleos', MT0.ole, LADRILHO_ROSA, [
          [0, 0, 'prateleira-unguentos'], [2, 0, 'jarros-oleo'], [3, 0, 'unguentos-termas'], [8, 0, 'prateleira-unguentos'], [10, 0, 'vaso-grande'],
          [0, 2, 'pote-mirra'], [0, 3, 'pilao-perfume'], [0, 6, 'cesto-petalas'],
          [2, 6, 'alambique'], [5, 6, 'balcao-potes', 'norte'], [9, 6, 'jarros-perfume'], [10, 6, 'vaso-girassol'],
          [4, 3, 'mesa'], [6, 3, 'banco'],
        ]),
        // 4: o lavatório
        c('lavatório', MT0.lav, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [3, 0, 'tanque-lavar'], [5, 0, 'espelho-bronze'], [0, 3, 'balde-agua'],
          [0, 8, 'cesto-roupa'], [2, 8, 'banco-banho', 'norte'], [5, 8, 'vaso-grande'], [5, 7, 'pilha-toalhas'],
          [2, 4, 'bacia-barbeiro'],
        ]),
        // 5: a sala das pedras quentes (enfileiradas da maior para a menor)
        c('sala das pedras quentes', MT0.ped, LADRILHO, [
          [0, 0, 'braseiro-pedras'], [1, 0, 'pedras-quentes'], [3, 0, 'cama-massagem'], [5, 0, 'pedras-quentes'], [7, 0, 'cama-massagem'], [9, 0, 'braseiro-pedras'], [10, 0, 'pedras-quentes'],
          [9, 2, 'cama-massagem', 'oeste'], [10, 5, 'toalhas-mornas'], [10, 8, 'vaso-grande'],
          [0, 7, 'balde-agua'], [0, 8, 'jarra-gotas'], [2, 8, 'banco-suor', 'norte'], [8, 8, 'banco-suor'],
          [4, 4, 'banco-suor'], [6, 4, 'pedras-quentes'],
        ]),
        // 6: o banho (o tanque de água fria, para depois da massagem)
        c('banho', MT0.ban, MOSAICO_AZUL, [
          [0, 0, 'vaso-grande'], [2, 0, 'ganchos-toalha'], [3, 0, 'toalhas-termas'], [8, 0, 'balde-agua'], [10, 0, 'vaso-grande'],
          [10, 2, 'banco-banho'], [10, 6, 'sandalias-banho'], [10, 9, 'vaso-girassol'],
          [0, 9, 'banco-banho', 'norte'], [4, 9, 'cesto-roupa'], [7, 9, 'pilha-toalhas'], [0, 7, 'jarra-gotas'],
          [4, 4, 'tanque-frio'], [6, 4, 'tanque-frio'],
        ]),
        // 7: a copa dos massagistas
        c('copa dos massagistas', MT0.copa, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [3, 0, 'prateleira-vasos'], [5, 0, 'pilha-lenha'],
          [5, 3, 'barril'], [5, 4, 'sacos-farinha'], [5, 8, 'cesto-paes'], [0, 8, 'anforas-vinho'], [2, 8, 'cesto-legumes'],
          [2, 4, 'mesa'], [2, 5, 'banco', 'norte'], [3, 5, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[3, 4], [6, 7], [0, 3], [0, 6]],
    },
    {
      nome: 'a casa do Tício',
      w: 32,
      h: 32,
      parede: '#ece0cc',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o patamar
        c('patamar', MT1.pat, TABUA, [
          [0, 0, 'vaso-grande'], [6, 0, 'castical'], [10, 0, 'vaso-grande'], [0, 7, 'banco-espera', 'norte'], [9, 7, 'vaso-girassol'], [10, 7, 'cesto-flores'],
          [6, 3, 'tapete'],
        ]),
        // 1: a sala (o jogo de pedrinhas montado na mesa)
        c('sala', MT1.sala, TABUA_MEL, [
          [0, 0, 'estante'], [2, 0, 'lamparina-pendurada'], [3, 0, 'janela-arco'], [4, 0, 'afresco'], [6, 0, 'vaso-grande'], [7, 0, 'castical'],
          [0, 2, 'diva'], [0, 6, 'sofa'], [0, 11, 'braseiro'], [0, 14, 'vaso-grande'],
          [1, 14, 'cesto-flores'], [6, 14, 'estante-contas', 'norte'], [7, 7, 'busto-poeta'], [7, 9, 'vaso-girassol'],
          [3, 6, 'mesa'], [3, 5, 'cadeira'], [4, 7, 'cadeira', 'norte'], [2, 5, 'tapete'], [3, 10, 'mesa-chas'], [3, 11, 'banco', 'norte'],
        ]),
        // 2: o quarto do Tício
        c('quarto do Tício', MT1.qto, TABUA_VELHA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [8, 0, 'vaso-grande'],
          [8, 2, 'cabide-toalhas'], [8, 4, 'bau-remendado'], [8, 7, 'vaso-girassol'],
          [0, 7, 'cesto-roupa'], [2, 7, 'braseiro'], [7, 7, 'pedras-quentes'],
          [4, 3, 'tapete'], [6, 4, 'cadeira'],
        ]),
        // 3: o lavatório
        c('lavatório', MT1.lav, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [2, 0, 'espelho-bronze'], [7, 0, 'tanque-lavar'], [0, 3, 'balde-agua'],
          [8, 2, 'ganchos-toalha'], [8, 3, 'pilha-toalhas'], [0, 5, 'cesto-roupa'], [2, 5, 'banco-banho', 'norte'], [8, 5, 'vaso-grande'],
          [4, 2, 'bacia-barbeiro'],
        ]),
        // 4: a cozinha (a panela de sopa de grão-de-bico)
        c('cozinha', MT1.coz, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [8, 0, 'prateleira-vasos'], [10, 0, 'pilha-lenha'],
          [10, 2, 'despensa'], [10, 5, 'barril'],
          [4, 5, 'caldeirao'], [5, 5, 'cesto-legumes'], [7, 5, 'sacos-farinha'], [8, 5, 'cesto-paes'],
          [5, 2, 'mesa-familia'], [5, 3, 'banco', 'norte'], [6, 3, 'banco', 'norte'],
        ]),
        // 5: a sala de jantar
        c('sala de jantar', MT1.jan, TABUA_MEL, [
          [0, 0, 'anforas-vinho'], [1, 0, 'afresco'], [6, 0, 'janela-arco'], [7, 0, 'prateleira-vasos'], [9, 0, 'vaso-grande'],
          [0, 2, 'cesto-paes'], [0, 5, 'estante'], [0, 9, 'braseiro'], [0, 13, 'vaso-grande'],
          [2, 13, 'banco-marmore', 'norte'], [6, 13, 'cesto-flores'], [9, 13, 'anforas-garum'], [11, 13, 'vaso-girassol'],
          [11, 2, 'busto-poeta'], [11, 10, 'vaso-grande'],
          [4, 6, 'mesa-comprida'], [4, 5, 'banco'], [6, 5, 'banco'], [4, 7, 'banco', 'norte'], [6, 7, 'banco', 'norte'], [3, 5, 'tapete-grande'],
          [8, 10, 'mesa-chas'], [8, 11, 'banco', 'norte'],
        ]),
        // 6: o quarto de hóspedes (para os clientes que dormem na maca e não acordam mais)
        c('quarto de hóspedes', MT1.hosp, TABUA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [4, 0, 'estante'], [8, 0, 'vaso-grande'],
          [8, 2, 'cama'], [8, 5, 'comoda'], [8, 9, 'bau-viajante'], [8, 13, 'vaso-girassol'],
          [0, 13, 'cesto-roupa'], [3, 13, 'braseiro'], [5, 13, 'banco-marmore', 'norte'], [0, 3, 'banco'], [0, 10, 'vaso-grande'],
          [3, 7, 'mesa'], [3, 8, 'cadeira', 'norte'], [2, 3, 'tapete-azul'],
        ]),
        // 7: o quarto dos aprendizes
        c('quarto dos aprendizes', MT1.apr, TABUA_CLARA, [
          [0, 0, 'beliche'], [1, 0, 'castical'], [5, 0, 'cabide-toalhas'], [6, 0, 'beliche'],
          [0, 4, 'beliche', 'sul'], [6, 4, 'beliche', 'sul'], [0, 8, 'malas-viajantes'], [6, 8, 'estante'],
          [0, 13, 'cesto-roupa'], [2, 13, 'sandalias-fila'], [4, 13, 'pilha-toalhas'], [6, 13, 'vaso-grande'],
          [3, 7, 'mesa'], [3, 8, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[3, 4], [3, 6], [4, 6], [6, 7]],
    },
  ],
  camas: [{ andar: 1, ...em(MT1.qto, 0, 1) }],
  sentar: [{ andar: 1, ...em(MT1.sala, 4, 7) }],
  mover: { 'dentro-massagem-ticio': { andar: 0, ...em(MT0.rec, 7, 6) } },
  olhar: [
    ...falasAntigas('massagem-ticio', [
      em(MT0.mac, 0, 1), em(MT0.ped, 6, 4), em(MT0.ole, 8, 0), em(MT0.ban, 2, 0), em(MT0.rec, 3, 3),
      em(MT1.sala, 3, 6), em(MT1.coz, 5, 2), em(MT0.ped, 1, 0),
      em(MT0.ole, 0, 0), em(MT1.qto, 4, 0), em(MT1.coz, 10, 2),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 0, ...em(MT0.cor, 0, 9), texto: 'O corredor das salas. Quem espera aqui escuta, atrás das portas, os gemidos de quem está sendo massageado. Ninguém desiste.' },
    { andar: 1, ...em(MT1.apr, 0, 1), texto: 'O quarto dos aprendizes. Eles treinam massagem um no outro antes de dormir. Às vezes dormem no meio.' },
  ],
};

// ================================================================ A TABERNA DO VAPOR
// Embaixo, a taberna: o salão grande (a lousa dos boatos, o balcão sempre molhado, a lareira, seis mesas), o
// cantinho dos boatos, o canto dos dados, a cozinha (o caldo de peixe que nunca acaba), a despensa, a latrina
// e a adega (o Calmo, o Bravo e o Mentiroso), de onde uma escada de pedra desce ao porão. Em cima, os quartos:
// o corredor, o quarto do viajante (as malas sempre prontas), o do dorminhoco, o dos mercadores, o banho dos
// hóspedes (com vapor), e a casa do taberneiro: a sala das contas, o quarto dele e a copa dos hóspedes. No
// porão: os barris, a sala da caldeira (o cano que traz o calor das Termas e dá o nome à taberna) e a adega velha.
const TV0 = { sal: [1, 15, 26, 26], boa: [28, 20, 36, 26], dad: [28, 11, 36, 18], coz: [1, 1, 12, 13], desp: [14, 1, 21, 6], lat: [14, 8, 21, 13], ade: [23, 1, 36, 9] } satisfies Record<string, Ret>;
const TV1 = { cor: [1, 17, 36, 19], via: [1, 1, 8, 15], dor: [10, 1, 17, 15], mer: [19, 1, 27, 15], ban: [29, 1, 36, 15], sala: [1, 21, 12, 26], qto: [14, 21, 24, 26], copa: [26, 21, 36, 26] } satisfies Record<string, Ret>;
const TV2 = { bar: [24, 1, 36, 14], cal: [12, 1, 22, 14], vel: [1, 1, 10, 14] } satisfies Record<string, Ret>;

const TABERNA_VAPOR: Planta = {
  porta: 19,
  parede: '#c8b49a',
  escadas: [
    { x: 2, y: 17, de: 0, ate: 1 },
    // a escada de pedra da adega desce para o porão dos barris
    { x: 35, y: 1, de: 0, ate: 2, direta: true, tipo: 'escada-pedra' },
  ],
  andares: [
    {
      nome: 'o salão',
      w: 38,
      h: 28,
      parede: '#c8b49a',
      paredeEstilo: 'tijolo',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o salão (a lousa dos boatos, o balcão de mármore, a lareira e as mesas)
        c('salão', TV0.sal, TABUA_ESCURA, [
          [0, 0, 'lousa-cavalete'], [2, 0, 'quadro-vinhos'], [3, 0, 'barrilete-vapor'], [7, 0, 'afresco'], [8, 0, 'balcao-vapor'], [11, 0, 'anforas-vapor'], [12, 0, 'barris-vinho'], [14, 0, 'vaso-grande'],
          [18, 0, 'lamparina-pendurada'], [19, 0, 'lareira-taverna'], [21, 0, 'pilha-lenha'], [24, 0, 'vaso-grande'],
          [0, 5, 'barril'], [0, 8, 'barril'], [0, 11, 'vaso-grande'],
          [2, 11, 'banco-comprido', 'norte'], [6, 11, 'gato-taberna'], [8, 11, 'cesto-paes'], [11, 11, 'anforas-vinho'], [14, 11, 'vaso-girassol'], [22, 11, 'banco-comprido'], [25, 11, 'vaso-grande'],
          [25, 4, 'barris-vinho'],
          [4, 4, 'mesa-taverna'], [4, 3, 'banco'], [5, 3, 'banco'], [4, 5, 'banco', 'norte'], [5, 5, 'banco', 'norte'],
          [9, 4, 'mesa-taverna'], [9, 3, 'cadeira'], [10, 3, 'cadeira'], [9, 5, 'cadeira', 'norte'], [10, 5, 'cadeira', 'norte'],
          [14, 4, 'mesa-taverna'], [14, 3, 'banco-canto'], [14, 5, 'banco-canto', 'norte'],
          [19, 4, 'mesa-taverna'], [19, 3, 'banco-marmore'], [19, 5, 'banco-marmore', 'norte'],
          [6, 8, 'mesa-taverna'], [6, 7, 'banco'], [7, 7, 'banco'], [6, 9, 'cadeira', 'norte'], [7, 9, 'cadeira', 'norte'],
          [12, 8, 'mesa-taverna'], [12, 7, 'banco-espera'], [12, 9, 'banco-espera', 'norte'],
        ]),
        // 1: o cantinho dos boatos (dois bancos e uma mesinha; aqui se fala baixo)
        c('cantinho dos boatos', TV0.boa, TABUA_VINHO, [
          [0, 0, 'vaso-grande'], [2, 0, 'lamparina-pendurada'], [7, 0, 'afresco'], [8, 0, 'vaso-girassol'],
          [8, 2, 'banco-canto'], [8, 6, 'vaso-grande'],
          [4, 3, 'mesa-chas'], [4, 2, 'banco'], [4, 4, 'banco', 'norte'],
          [0, 6, 'banco-comprido', 'norte'], [3, 6, 'gato-taberna'], [5, 6, 'anforas-vinho'],
        ]),
        // 2: o canto dos dados
        c('canto dos dados', TV0.dad, TABUA_VINHO, [
          [0, 0, 'castical'], [1, 0, 'quadro-vinhos'], [2, 0, 'afresco'], [4, 0, 'prateleira-vasos'], [8, 0, 'vaso-grande'],
          [8, 2, 'banco-canto'], [8, 6, 'barril'], [8, 7, 'anforas-vinho'], [6, 7, 'vaso-girassol'], [0, 7, 'banco', 'norte'],
          [3, 3, 'mesa-dados-vapor'], [3, 2, 'banco'], [4, 2, 'banco'], [3, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'],
        ]),
        // 3: a cozinha (o caldo de peixe que nunca acaba)
        c('cozinha', TV0.coz, LADRILHO, [
          [0, 0, 'forno-pao'], [2, 0, 'fogao'], [4, 0, 'panelas-penduradas'], [5, 0, 'caldeirao'], [7, 0, 'tanque-lavar'], [10, 0, 'prateleira-vasos'],
          [0, 4, 'pilha-lenha'], [0, 5, 'sacos-farinha'], [0, 8, 'cesto-legumes'], [0, 9, 'balde-agua'], [0, 12, 'barril'],
          [2, 12, 'cesto-paes'], [8, 12, 'anforas-garum'], [9, 12, 'anforas-vinho'], [11, 12, 'vaso-grande'],
          [11, 5, 'ervas-penduradas'], [11, 6, 'estante'], [11, 10, 'pilha-lenha'],
          [4, 5, 'mesa-massa'], [4, 4, 'banco'], [7, 5, 'mesa'], [7, 8, 'braseiro'],
        ]),
        // 4: a despensa
        c('despensa', TV0.desp, PEDRA, [
          [0, 0, 'despensa'], [3, 0, 'sacos-farinha'], [4, 0, 'cesto-legumes'], [6, 0, 'prateleira-vasos'],
          [0, 5, 'barril'], [2, 5, 'anforas-garum'], [3, 5, 'anforas-vinho'], [6, 5, 'cesto-paes'], [7, 5, 'caixas-velhas'],
          [3, 2, 'caixas-velhas'],
        ]),
        // 5: a latrina
        c('latrina', TV0.lat, LADRILHO_BRANCO, [
          [0, 0, 'latrina'], [3, 0, 'latrina'], [6, 0, 'tanque-lavar'], [7, 2, 'ganchos-toalha'], [7, 3, 'balde-agua'], [0, 3, 'sabao-cinza'],
          [0, 5, 'cesto-roupa'], [6, 5, 'jarra-gotas'], [7, 5, 'vaso-grande'], [3, 3, 'bacia-barbeiro'],
        ]),
        // 6: a adega (os barris com nome: o Calmo, o Bravo e o Mentiroso)
        c('adega', TV0.ade, PEDRA_ESCURA, [
          [0, 0, 'barris-vinho'], [2, 0, 'barris-vinho'], [4, 0, 'quadro-vinhos'], [5, 0, 'barris-vinho'], [7, 0, 'barris-vinho'], [10, 0, 'anforas-vinho'], [13, 0, 'vaso-grande'],
          [13, 3, 'barris-vinho'], [13, 7, 'barril'], [13, 8, 'caixas-velhas'],
          [0, 8, 'barril'], [2, 8, 'barris-vinho', 'norte'], [6, 8, 'anforas-vapor'], [7, 8, 'anforas-vapor'],
          [5, 4, 'mesa-taverna'], [7, 4, 'banco'], [9, 4, 'barrilete-vapor'],
        ]),
      ],
      semPorta: [[3, 5], [4, 5], [2, 6], [5, 6]],
    },
    {
      nome: 'os quartos de cima',
      w: 38,
      h: 28,
      parede: '#d4c4a8',
      paredeEstilo: 'madeira',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o corredor dos quartos
        c('corredor dos quartos', TV1.cor, TABUA, [
          [0, 2, 'vaso-grande'], [9, 0, 'lamparina-pendurada'], [16, 0, 'castical'], [15, 2, 'vaso-girassol'], [24, 2, 'cesto-roupa'], [26, 0, 'lamparina-pendurada'],
          [35, 0, 'vaso-grande'], [34, 2, 'banco-espera', 'norte'], [8, 1, 'passadeira'],
        ]),
        // 1: o quarto do viajante (as malas sempre prontas)
        c('quarto do viajante', TV1.via, TABUA_CLARA, [
          [0, 0, 'cama'], [1, 0, 'castical'], [3, 0, 'janela-arco'], [4, 0, 'estante'], [7, 0, 'vaso-grande'],
          [7, 2, 'malas-viajantes'], [7, 5, 'cabide-toalhas'], [7, 9, 'banco'], [7, 11, 'pilha-toalhas'], [7, 14, 'vaso-girassol'],
          [0, 4, 'banco'], [0, 8, 'sandalias-fila'], [0, 11, 'vaso-grande'], [0, 14, 'cesto-roupa'], [6, 14, 'braseiro'],
          [3, 7, 'mesa'], [3, 8, 'cadeira', 'norte'], [2, 5, 'tapete'],
        ]),
        // 2: o quarto do dorminhoco (chegou para uma noite e dorme desde a semana passada)
        c('quarto do dorminhoco', TV1.dor, TABUA_VELHA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [3, 0, 'pilha-almofadas'], [5, 0, 'janela-arco'], [6, 0, 'comoda'],
          [7, 3, 'estante'], [7, 8, 'vaso-grande'], [7, 12, 'cesto-roupa'], [0, 4, 'braseiro'], [0, 8, 'banco'], [0, 13, 'vaso-girassol'], [6, 14, 'pilha-toalhas'],
          [3, 7, 'mesa'], [3, 6, 'cadeira'], [3, 10, 'tapete-azul'],
        ]),
        // 3: o quarto dos mercadores (quatro camas e a mesa comprida)
        c('quarto dos mercadores', TV1.mer, TABUA, [
          [0, 0, 'cama-hospedaria'], [1, 0, 'castical'], [2, 0, 'cama-hospedaria'], [4, 0, 'janela-arco'], [6, 0, 'cama-hospedaria'], [7, 0, 'castical'], [8, 0, 'cama-hospedaria'],
          [0, 4, 'bau-viajante'], [0, 8, 'banco-comprido'], [0, 13, 'vaso-grande'], [8, 4, 'cabide-toalhas'], [8, 8, 'banco-comprido'], [8, 13, 'cesto-roupa'],
          [2, 14, 'balde-agua'], [6, 14, 'sandalias-fila'],
          [3, 6, 'mesa-comprida'], [3, 5, 'banco'], [5, 5, 'banco'], [3, 7, 'banco', 'norte'], [5, 7, 'banco', 'norte'],
        ]),
        // 4: o banho dos hóspedes (o tanque, e as pedras quentes que fazem o vapor)
        c('banho dos hóspedes', TV1.ban, MOSAICO_AZUL, [
          [0, 0, 'vaso-grande'], [1, 0, 'ganchos-toalha'], [2, 0, 'toalhas-termas'], [4, 0, 'espelho-bronze'], [7, 0, 'vaso-grande'],
          [0, 3, 'banco-banho'], [0, 7, 'balde-agua'], [0, 10, 'latrina'], [0, 14, 'cesto-roupa'],
          [7, 3, 'banco-banho'], [7, 7, 'pilha-toalhas'], [7, 10, 'tanque-lavar'], [7, 14, 'vaso-girassol'], [6, 14, 'sandalias-banho'],
          [3, 5, 'tanque-frio'], [3, 9, 'braseiro-pedras'], [4, 9, 'pedras-quentes'],
        ]),
        // 5: a sala do taberneiro (a mesa das contas da casa)
        c('sala do taberneiro', TV1.sala, TABUA_MEL, [
          [0, 0, 'estante-contas'], [2, 0, 'lamparina-pendurada'], [3, 0, 'vaso-grande'], [7, 0, 'janela-arco'], [8, 0, 'estante'], [11, 0, 'vaso-grande'],
          [0, 3, 'diva'], [2, 5, 'braseiro'], [5, 5, 'sofa', 'norte'], [10, 5, 'gato-taberna'], [11, 5, 'vaso-girassol'],
          [5, 2, 'mesa'], [5, 3, 'cadeira', 'norte'], [4, 2, 'tigela-moedas'],
        ]),
        // 6: o quarto do taberneiro
        c('quarto do taberneiro', TV1.qto, TABUA_VELHA, [
          [0, 0, 'cama-grande'], [2, 0, 'castical'], [4, 0, 'comoda'], [7, 0, 'janela-arco'], [8, 0, 'cabide-toalhas'], [10, 0, 'vaso-grande'],
          [10, 2, 'bau-remendado'], [10, 5, 'vaso-girassol'], [0, 5, 'cesto-roupa'], [3, 5, 'braseiro'], [7, 5, 'estante', 'norte'],
          [5, 3, 'tapete'], [8, 3, 'cadeira'],
        ]),
        // 7: a copa dos hóspedes
        c('copa dos hóspedes', TV1.copa, LADRILHO, [
          [0, 0, 'fogao'], [2, 0, 'panelas-penduradas'], [8, 0, 'prateleira-vasos'], [10, 0, 'pilha-lenha'],
          [10, 2, 'barril'], [10, 5, 'cesto-paes'], [0, 3, 'caldeirao'], [0, 5, 'anforas-vinho'], [2, 5, 'cesto-legumes'],
          [4, 3, 'mesa-taverna'], [4, 2, 'banco'], [5, 2, 'banco'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
        ]),
      ],
      semPorta: [[1, 2], [2, 3], [3, 4], [0, 6], [6, 7]],
    },
    {
      nome: 'o porão dos barris',
      nivel: -1,
      w: 38,
      h: 16,
      parede: '#6a5e50',
      paredeEstilo: 'pedra',
      larguraDasPortas: 2,
      portasPrincipais: [0],
      larguraPrincipal: 3,
      comodos: [
        // 0: o porão dos barris
        c('porão dos barris', TV2.bar, PEDRA_ESCURA, [
          [0, 0, 'barris-vinho'], [2, 0, 'barris-vinho'], [5, 0, 'barris-vinho'], [7, 0, 'barris-vinho'], [10, 0, 'anforas-vinho'], [12, 0, 'vaso-grande'],
          [12, 3, 'barris-vinho'], [12, 7, 'barril'], [12, 8, 'barril'], [12, 11, 'barris-taverna'], [12, 13, 'caixas-velhas'],
          [0, 2, 'anforas-vapor'], [0, 10, 'barris-taverna'], [0, 13, 'caixas-velhas'],
          [3, 13, 'anforas-garum'], [4, 13, 'anforas-garum'], [7, 13, 'barris-vinho', 'norte'],
          [5, 6, 'mesa-taverna'], [6, 7, 'banco', 'norte'], [8, 6, 'castical'],
        ]),
        // 1: a sala da caldeira (o cano que vem das Termas e esquenta tudo; daí o nome da taberna)
        c('sala da caldeira', TV2.cal, PEDRA, [
          [0, 0, 'fornalha-bronze'], [2, 0, 'pilha-lenha'], [3, 0, 'pilha-lenha'], [5, 0, 'cano-chumbo'], [6, 0, 'cano-chumbo'], [8, 0, 'roda-comporta'], [10, 0, 'balde-agua'],
          [0, 3, 'carvao-ferraria'], [0, 4, 'carvao-bronze'], [0, 10, 'tabuas-empilhadas'], [0, 13, 'balde-agua'],
          [10, 2, 'rolos-corda'], [10, 10, 'tanque-agua'], [10, 13, 'vaso-grande'],
          [3, 13, 'tabuas-empilhadas', 'norte'], [7, 13, 'caixas-velhas'],
          [4, 6, 'tanque-divisor'], [7, 9, 'mesa'], [7, 10, 'banco', 'norte'],
        ]),
        // 2: a adega velha (o que sobrou de antes do taberneiro)
        c('adega velha', TV2.vel, TERRA_ESCURA, [
          [0, 0, 'anforas-vinho'], [1, 0, 'anforas-vinho'], [3, 0, 'barris-taverna'], [6, 0, 'caixas-velhas'], [7, 0, 'caixas-velhas'], [9, 0, 'vaso-grande'],
          [0, 3, 'estante'], [0, 7, 'bau-remendado'], [0, 10, 'caixas-velhas'], [0, 13, 'barril'],
          [9, 2, 'barril'], [9, 10, 'pilha-lenha'], [9, 13, 'vaso-grande'],
          [2, 13, 'tabuas-empilhadas', 'norte'], [6, 13, 'caixas-velhas'], [7, 13, 'anforas-garum'],
          [4, 6, 'mesa'], [4, 7, 'banco', 'norte'], [3, 9, 'castical'],
        ]),
      ],
    },
  ],
  camas: [{ andar: 1, ...em(TV1.qto, 0, 1) }],
  sentar: [{ andar: 0, ...em(TV0.sal, 4, 5) }],
  mover: { 'dentro-taberna-vapor': { andar: 0, ...em(TV0.sal, 18, 9) } },
  olhar: [
    ...falasAntigas('taberna-vapor', [
      em(TV0.sal, 0, 0), em(TV0.sal, 9, 0), em(TV0.boa, 4, 2), em(TV0.dad, 0, 0), em(TV0.coz, 4, 5), em(TV0.ade, 2, 0),
      em(TV1.via, 3, 7), em(TV1.dor, 3, 7), em(TV1.sala, 5, 2), em(TV1.qto, 10, 2),
      em(TV0.desp, 0, 0), em(TV1.sala, 0, 0),
    ]),
    // ---- as falas novas (RASCUNHO)
    { andar: 2, ...em(TV2.cal, 6, 0), texto: 'O cano de chumbo que vem lá das Termas. Ele chia e solta vapor o dia inteiro. Foi por causa dele que a taberna ganhou o nome.' },
    { andar: 1, ...em(TV1.mer, 3, 6), texto: 'Na mesa comprida dos mercadores, quatro copos e um mapa de estradas. Cada um desenhou um caminho diferente para o mesmo lugar.' },
  ],
};

// @@NOVAS@@

export const PLANTAS_GRANDES_SUL: Record<string, Planta> = {
  'casa-sibila': CASA_SIBILA,
  viveiro: VIVEIRO,
  'escola-musica': ESCOLA_MUSICA,
  afrescos: AFRESCOS,
  'cozinha-palacio': COZINHA_PALACIO,
  guarita: GUARITA,
  jardineiro: JARDINEIRO,
  velas: VELAS,
  'ex-votos': EX_VOTOS,
  'termas-palatino': TERMAS_PALATINO,
  'vestiario-termas': VESTIARIO_TERMAS,
  'oleos-flavia': OLEOS_FLAVIA,
  'massagem-ticio': MASSAGEM_TICIO,
  'taberna-vapor': TABERNA_VAPOR,
};
