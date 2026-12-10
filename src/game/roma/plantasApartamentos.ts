import { portasDoAndar, type AndarDaPlanta, type Comodo, type Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';

/**
 * OS PRÉDIOS DE APARTAMENTO (as ínsulas da Baixada), 10/12/2026. O que o Lucas aprovou: "prédios com andares
 * de apartamentos diferentes de pessoas diferentes; recepção opcional; o elevador detalhado em 3D e o painel
 * dele mostra de quem é o apartamento de cada andar; nem todo prédio tem elevador (só os altos)".
 *
 * Cada andar tem de 2 a 4 apartamentos, cada um de uma pessoa (ou família) diferente, com os seus cômodos
 * (sala, quarto, cozinha ou fogareiro) e a porta para o patamar da escada ou para o corredor do andar. Embaixo
 * ficam as lojas da rua e a portaria; em cima, como em Roma de verdade, os apartamentos mais pobres e menores
 * (e a latrina do andar, de todo mundo). A escada sobe por todos os andares no mesmo lugar, e o elevador fica
 * do lado dela, no patamar.
 *
 * As regras do Lucas (as mesmas da casa da Lívia): corredor com 3 de largura, portas com 2 (as do patamar e
 * do corredor com 3), nenhum cômodo com menos de 6 de chão de um lado ao outro, nada de jardim dentro de casa,
 * um baú por cômodo, móvel encostado na parede.
 *
 * Os nomes de quem mora e as falas são RASCUNHO para o Lucas reescrever. Tudo da história das ínsulas
 * antigas (plantasBaixada.ts) continua: as falas, as gavetas, as camas, os assentos e o elevador quebrado da
 * Ínsula Rachada (com a placa da pausa para o almoço).
 */

type R = [number, number, number, number];
type Piso = Comodo['piso'];
/** Um móvel com a posição contada no cômodo: negativo conta do lado de lá (-1 é a última coluna ou linha). */
type Rel = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];

/** O quadradinho (dx, dy) do cômodo r: negativo conta da direita (ou de baixo). */
export const em = (r: R, dx: number, dy: number): [number, number] => [dx >= 0 ? r[0] + dx : r[2] + 1 + dx, dy >= 0 ? r[1] + dy : r[3] + 1 + dy];

/** Um cômodo com os móveis contados dentro dele. */
function c(nome: string, r: R, piso: Piso, ms: Rel[], extra: Partial<Comodo> = {}): Comodo {
  return {
    nome,
    r,
    piso,
    moveis: ms.map((m) => {
      const [x, y] = em(r, m[0], m[1]);
      return m.length === 4 ? [x, y, m[2], m[3]] : [x, y, m[2]];
    }),
    ...extra,
  };
}

/** Um apartamento: quem mora, os cômodos (o primeiro é o da porta) e para onde abre a porta (o nome do corredor). */
interface Apto {
  quem: string;
  comodos: Comodo[];
  porta?: string;
}
/** O que cada andar tem (para os testes e o mapa): quem mora e os cômodos de cada apartamento. */
export interface ApartamentoDoAndar {
  quem: string;
  comodos: string[];
}

/**
 * Monta um andar: primeiro os cômodos de todo mundo (o patamar, os corredores, a latrina do andar), depois os
 * apartamentos. As portas: entre os cômodos de todo mundo, entre os cômodos do mesmo apartamento e UMA de cada
 * apartamento para fora (do primeiro cômodo dele para o corredor que ele diz, ou para o primeiro que encosta).
 * Apartamentos vizinhos não se abrem um no outro.
 */
function andar(
  base: Omit<AndarDaPlanta, 'comodos' | 'semPorta' | 'moradores' | 'larguraDasPortas' | 'portasPrincipais' | 'larguraPrincipal'>,
  comuns: Comodo[],
  aptos: Apto[],
  outros: string[] = [],
  fechar: [string, string][] = [],
): { a: AndarDaPlanta; aptos: ApartamentoDoAndar[] } {
  const comodos = [...comuns, ...aptos.flatMap((p) => p.comodos)];
  const dono = comodos.map((_, i) => {
    if (i < comuns.length) return -1;
    let k = comuns.length;
    for (let j = 0; j < aptos.length; j++) {
      if (i < k + aptos[j]!.comodos.length) return j;
      k += aptos[j]!.comodos.length;
    }
    return -1;
  });
  const primeiro = (j: number) => comodos.indexOf(aptos[j]!.comodos[0]!);
  const pares = new Map<string, [number, number]>();
  for (const p of portasDoAndar({ ...base, comodos })) pares.set(`${p.de}-${p.para}`, [p.de, p.para]);
  // a porta de cada apartamento para fora: para o corredor que ele pede, ou o primeiro que encosta
  const saida = aptos.map((p, j) => {
    const i = primeiro(j);
    const encostam = [...pares.values()].filter(([a, b]) => (a === i && b < comuns.length) || (b === i && a < comuns.length)).map(([a, b]) => (a === i ? b : a));
    const quer = p.porta ? comuns.findIndex((q) => q.nome === p.porta) : -1;
    const k = quer >= 0 && encostam.includes(quer) ? quer : Math.min(...encostam);
    if (!Number.isFinite(k)) throw new Error(`${base.nome}: o apartamento de ${p.quem} não tem porta para fora`);
    return k;
  });
  const semPorta: [number, number][] = [];
  for (const [a, b] of pares.values()) {
    const [da, db] = [dono[a]!, dono[b]!];
    const pode = (da < 0 && db < 0) || (da >= 0 && da === db) || (da < 0 && db >= 0 && b === primeiro(db) && saida[db] === a) || (db < 0 && da >= 0 && a === primeiro(da) && saida[da] === b);
    const fechada = fechar.some(([p, q]) => (comodos[a]!.nome === p && comodos[b]!.nome === q) || (comodos[a]!.nome === q && comodos[b]!.nome === p));
    if (!pode || fechada) semPorta.push([a, b]);
  }
  return {
    a: {
      ...base,
      comodos,
      semPorta,
      moradores: [...aptos.map((p) => p.quem), ...outros],
      larguraDasPortas: 2,
      portasPrincipais: comuns.map((_, i) => i),
      larguraPrincipal: 3,
    },
    aptos: aptos.map((p) => ({ quem: p.quem, comodos: p.comodos.map((q) => q.nome) })),
  };
}

/** Junta os andares montados numa planta (e guarda quem mora em cada um). */
const APTOS: Record<string, ApartamentoDoAndar[][]> = {};
function predio(id: string, pl: Omit<Planta, 'andares'>, andares: { a: AndarDaPlanta; aptos: ApartamentoDoAndar[] }[]): Planta {
  APTOS[id] = andares.map((x) => x.aptos);
  return { ...pl, andares: andares.map((x) => x.a) };
}

// os chãos
const TABUA = { tipo: 'tabuas' as const, cor: '#a07a50', cor2: '#7a5a34' };
const TABUA_CLARA = { tipo: 'tabuas' as const, cor: '#c8a878', cor2: '#a08050' };
const TABUA_ESCURA = { tipo: 'tabuas' as const, cor: '#5e4a38', cor2: '#3a2c20' };
const TABUA_RUIVA = { tipo: 'tabuas' as const, cor: '#8a5a34', cor2: '#c88a4a' };
const TABUA_VELHA = { tipo: 'tabuas' as const, cor: '#6e5a44', cor2: '#9a6a3a' };
const TABUA_CINZA = { tipo: 'tabuas' as const, cor: '#8a8070', cor2: '#5a5448' };
const TERRA = { tipo: 'terra' as const, cor: '#8a7050', cor2: '#6a5434' };
const TERRA_ESCURA = { tipo: 'terra' as const, cor: '#4a4038', cor2: '#2a241e' };
const TERRA_POMBO = { tipo: 'terra' as const, cor: '#7a6448', cor2: '#e8e4dc' };
const PEDRA = { tipo: 'pedra' as const, cor: '#9a9488', cor2: '#7a746a' };
const PEDRA_ESCURA = { tipo: 'pedra' as const, cor: '#6a645c', cor2: '#4a453f' };
const PEDRA_RACHADA = { tipo: 'pedra' as const, cor: '#8a7462', cor2: '#5a4434' };
const LADRILHO = { tipo: 'ladrilho' as const, cor: '#b8683a', cor2: '#a05a32' };
const LADRILHO_CLARO = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#e8d0b0' };
const LADRILHO_AZUL = { tipo: 'ladrilho' as const, cor: '#4a7a86', cor2: '#d8e4e8' };
const LADRILHO_FLOR = { tipo: 'ladrilho' as const, cor: '#d8a070', cor2: '#c8604a' };
const MOSAICO = { tipo: 'mosaico' as const, cor: '#e8dcc4', cor2: '#8a3a2a' };
const XADREZ_VERMELHO = { tipo: 'xadrez' as const, cor: '#c8b08a', cor2: '#9a5040' };
const PALHA = { tipo: 'palha' as const, cor: '#c8b070', cor2: '#a08a50' };
const PALHA_POMBO = { tipo: 'palha' as const, cor: '#b8a060', cor2: '#e8e4dc' };

/** O olhar em cima do quadradinho (dx, dy) do cômodo r. */
const ver = (andar: number, r: R, dx: number, dy: number, texto: string, mais: { escondida?: boolean; abrir?: NonNullable<Planta['olhar']>[number]['abrir'] } = {}) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, texto, ...mais };
};

// ============================================================================================================
// A ÍNSULA DOS POMBOS (3 andares, elevador funcionando). Embaixo a portaria da Dona Otávia, a loja de milho do
// seu Brás, a casa do vô Célio e a sala da sopa do prédio; no meio a família Pompônia, o carteiro e a
// costureira (e a latrina do andar); em cima, os mais pobres: a vó Célia, o menino dos pombos, o estudante e o
// sótão dos pombos, que é de todo mundo.
// ============================================================================================================
const POMBOS = (() => {
  // o térreo
  const pat0: R = [11, 1, 18, 6];
  const ent0: R = [13, 8, 16, 24];
  const sopa: R = [1, 1, 9, 7];
  const casaBras: R = [1, 9, 11, 15];
  const loja: R = [1, 17, 11, 24];
  const celio: R = [20, 1, 28, 8];
  const quartoOtavia: R = [18, 10, 28, 16];
  const portaria: R = [18, 18, 28, 24];
  const terreo = andar(
    { nome: 'a portaria e a loja', w: 30, h: 26, paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat0, TERRA_POMBO, [[2, 0, 'lamparina-pendurada'], [3, 0, 'quadro-moradores'], [0, 4, 'banco-espera', 'leste'], [-1, 4, 'vasos-mudas', 'oeste']]),
      c('corredor de entrada', ent0, TERRA_POMBO, [[0, 1, 'lamparina-pendurada', 'leste'], [-1, 8, 'lamparina-pendurada', 'oeste'], [0, -1, 'vaso-grande'], [-1, -1, 'vaso-grande'], [1, 6, 'passadeira', 'leste']]),
      c('sala da sopa', sopa, LADRILHO, [
        [0, 0, 'fogao'], [2, 0, 'caldeirao-sopa'], [4, 0, 'prateleira-vasos'], [-1, 0, 'pilha-lenha'],
        [0, 3, 'banco-comprido', 'leste'], [2, 2, 'banco'], [4, 2, 'banco'], [2, 3, 'mesa-comprida'], [2, 4, 'banco', 'norte'], [4, 4, 'banco', 'norte'],
        [0, -1, 'cesto-paes'], [-1, -1, 'vaso-grande'], [2, 2, 'tapete-grande'],
      ]),
    ],
    [
      {
        quem: 'DONA OTÁVIA, A ZELADORA',
        comodos: [
          c('portaria', portaria, MOSAICO, [
            [0, 0, 'banco-espera'], [3, 0, 'lamparina-pendurada'], [-2, 0, 'caixas-recado'], [-1, 0, 'caixas-recado'], [-1, 2, 'comoda', 'oeste'],
            [4, 2, 'balcao', 'leste'], [5, 3, 'banco', 'leste'], [0, -1, 'vaso-grande'], [-2, -1, 'bau-viajante'], [-1, -1, 'livro-hospedes'],
          ]),
          c('quarto da zeladora', quartoOtavia, TABUA_VELHA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-2, 0, 'estante'], [-1, 2, 'gaiola-pombos', 'oeste'], [-1, 4, 'cesto-penas', 'oeste'],
            [5, 2, 'banco'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [0, -1, 'fogareiro'], [1, -1, 'cesto-roupa'], [-1, -1, 'vaso-grande'], [3, 2, 'tapete'],
          ]),
        ],
      },
      {
        quem: 'SEU BRÁS, DO MILHO',
        comodos: [
          c('loja do milho', loja, PALHA, [
            [0, 0, 'sacos-grao'], [1, 0, 'saco-milho'], [2, 0, 'saco-milho'], [8, 0, 'modius'], [0, 2, 'prateleira-vasos', 'leste'], [0, 5, 'anforas-trigo'],
            [5, 2, 'balcao', 'leste'], [4, 3, 'banco', 'leste'], [0, -1, 'barril'], [2, -1, 'sementes-aves'], [-3, -1, 'cesto-legumes'], [-1, -1, 'vaso-grande'],
          ]),
          c('casa do seu Brás', casaBras, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'larario'], [4, 0, 'comoda'], [-2, 0, 'despensa'], [-1, 2, 'fogareiro', 'oeste'], [-1, 3, 'pilha-lenha', 'oeste'],
            [4, 2, 'banco'], [4, 3, 'mesa-familia'], [5, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'sacos-grao'], [3, 2, 'tapete'],
          ]),
        ],
      },
      {
        quem: 'VÔ CÉLIO',
        porta: 'patamar da escada',
        comodos: [
          c('casa do vô Célio', celio, TABUA_ESCURA, [
            [-1, 0, 'cama'], [-2, 0, 'castical'], [-1, 2, 'bau-viajante', 'oeste'], [3, 0, 'estante'], [-1, 5, 'larario', 'oeste'],
            [2, 4, 'cadeira-balanco', 'leste'], [3, 4, 'mesa'], [0, 6, 'pilha-lenha'], [0, -1, 'fogareiro'], [6, -1, 'cesto-roupa'], [-1, -1, 'braseiro'], [2, 3, 'tapete'],
          ]),
        ],
      },
    ],
  );

  // o primeiro andar
  const pat1: R = [11, 1, 18, 6];
  const corr1: R = [1, 8, 28, 10];
  const carteiro: R = [1, 1, 9, 6];
  const latrina1: R = [20, 1, 28, 6];
  const cozPomp: R = [1, 12, 6, 18];
  const quartoPomp: R = [8, 12, 13, 18];
  const quartoCintia: R = [15, 12, 21, 18];
  const oficinaCintia: R = [23, 12, 28, 18];
  const primeiro = andar(
    { nome: 'o andar das famílias', w: 30, h: 20, parede: '#b87a58', paredeEstilo: 'tijolo' },
    [
      c('patamar da escada', pat1, TABUA, [[3, 0, 'lamparina-pendurada'], [0, 3, 'banco-espera', 'leste'], [-1, -1, 'vaso-grande'], [-1, 2, 'vasos-mudas', 'oeste']]),
      c('corredor', corr1, TABUA, [[0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [9, 0, 'lamparina-pendurada'], [19, 0, 'lamparina-pendurada'], [13, 2, 'banco-espera', 'norte'], [-1, 2, 'banco'], [8, 1, 'passadeira']]),
      c('latrina do andar', latrina1, LADRILHO_AZUL, [[0, 0, 'latrina'], [3, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [-1, 2, 'balde-agua'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [4, 3, 'banco-banho']]),
    ],
    [
      {
        quem: 'A FAMÍLIA POMPÔNIA',
        comodos: [
          c('cozinha dos Pompônios', cozPomp, LADRILHO_CLARO, [
            [0, 0, 'pilha-lenha'], [-1, 0, 'fogareiro'], [0, 2, 'prateleira-vasos', 'leste'], [2, 2, 'banco'], [2, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'],
            [0, -1, 'cesto-paes'], [3, -1, 'cesto-brinquedos'], [-1, -1, 'barril'], [1, 2, 'tapete'],
          ]),
          c('quarto dos Pompônios', quartoPomp, TABUA_CLARA, [
            [-2, 0, 'cama-grande'], [-2, 2, 'bau-remendado', 'sul'], [2, 3, 'bercinho'], [0, -1, 'beliche', 'leste'], [-2, -1, 'cama-crianca', 'oeste'], [3, -1, 'cesto-roupa'],
          ]),
        ],
      },
      {
        quem: 'LÉLIO, O CARTEIRO',
        porta: 'corredor',
        comodos: [
          c('quarto do carteiro', carteiro, PALHA_POMBO, [
            [0, 0, 'cama-palha'], [0, 2, 'bau-viajante', 'leste'], [2, 0, 'mapa-mar'], [4, 0, 'estante'], [-1, 0, 'gaiola-pombos'], [-1, 1, 'cesto-penas', 'oeste'],
            [3, 2, 'mesa-bilhetes'], [4, 3, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-2, -1, 'comoda', 'norte'], [3, 2, 'esteira'],
          ]),
        ],
      },
      {
        quem: 'CÍNTIA, A COSTUREIRA',
        comodos: [
          c('oficina da Cíntia', oficinaCintia, TABUA_RUIVA, [
            [-1, 0, 'novelos'], [-1, 1, 'rolos-fio', 'oeste'], [-1, 3, 'tear', 'oeste'], [2, 3, 'mesa-costura'], [2, 4, 'banco', 'norte'], [0, -1, 'agulhas-almofada'], [-2, -1, 'prensa-roupa', 'norte'],
          ]),
          c('quarto da Cíntia', quartoCintia, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [5, 0, 'espelho-bronze'], [-1, 0, 'vaso-girassol'],
            [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [1, -1, 'figurinos'], [-2, -1, 'estante', 'norte'], [2, 2, 'tapete-azul'],
          ]),
        ],
      },
    ],
    [],
    [['latrina do andar', 'patamar da escada']],
  );

  // o último andar (os mais pobres, e o sótão dos pombos)
  const pat2: R = [11, 1, 18, 14];
  const corr2: R = [1, 16, 28, 18];
  const quartoVo: R = [1, 1, 9, 6];
  const cozVo: R = [1, 8, 9, 14];
  const menino: R = [20, 1, 28, 7];
  const latrina2: R = [20, 9, 28, 14];
  const decio: R = [1, 20, 13, 25];
  const pombal: R = [15, 20, 28, 25];
  const ultimo = andar(
    { nome: 'o sótão', w: 30, h: 27, parede: '#8a6a4a', paredeEstilo: 'madeira' },
    [
      c('patamar da escada', pat2, TABUA_VELHA, [[3, 0, 'lamparina-pendurada'], [0, 6, 'banco-espera', 'leste'], [-1, 7, 'vasos-mudas', 'oeste'], [0, 10, 'vaso-grande'], [-1, 10, 'cesto-penas', 'oeste']]),
      c('corredor', corr2, TABUA_VELHA, [[0, 0, 'vaso-grande'], [-1, 0, 'vasos-mudas'], [8, 0, 'lamparina-pendurada'], [18, 0, 'lamparina-pendurada'], [0, 2, 'balde-goteira'], [-1, 2, 'banco'], [10, 1, 'passadeira']]),
      c('latrina do andar', latrina2, LADRILHO_AZUL, [[0, 0, 'latrina'], [3, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'balde-agua'], [-1, 2, 'ganchos-toalha', 'oeste'], [3, 3, 'banco-banho'], [0, -1, 'bacia-barbeiro'], [-1, -1, 'pilha-toalhas']]),
      c('sótão dos pombos', pombal, PALHA, [
        [0, 0, 'saco-milho'], [1, 0, 'feno'], [-4, 0, 'sementes-aves'], [-1, 0, 'ninhos-pombo'], [-1, 1, 'ninhos-pombo'], [-1, 3, 'poleiro'], [0, 2, 'bebedouro-aves'],
        [7, 3, 'mesa'], [7, 2, 'banco'], [0, -1, 'ninho-palha'], [3, -1, 'gaiola-pombos'], [4, -1, 'gaiola-pombos'], [-1, -1, 'gaiola-grande'],
      ]),
    ],
    [
      {
        quem: 'VÓ CÉLIA',
        porta: 'patamar da escada',
        comodos: [
          c('quarto da vó Célia', quartoVo, TABUA_RUIVA, [[0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'castical'], [4, 0, 'comoda'], [-2, 0, 'larario'], [2, 3, 'cadeira-balanco', 'leste'], [4, 3, 'braseiro'], [0, -1, 'roca'], [-1, -1, 'cesto-roupa']]),
          c('cozinha da vó Célia', cozVo, LADRILHO, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-2, 0, 'prateleira-vasos'], [0, 2, 'barril'], [3, 2, 'banco'], [3, 3, 'mesa'], [4, 4, 'banco', 'norte'],
            [-1, 3, 'panelas-penduradas', 'oeste'], [0, -1, 'cesto-legumes'], [-1, -1, 'balde-agua'],
          ]),
        ],
      },
      {
        quem: 'TICO, O MENINO DOS POMBOS',
        porta: 'patamar da escada',
        comodos: [
          c('quarto do menino', menino, TABUA_ESCURA, [
            [0, 0, 'comoda'], [4, 0, 'gaiola-pombos'], [5, 0, 'gaiola-pombos'], [6, 0, 'janela-arco'], [-2, 0, 'pilha-almofadas'], [-1, 0, 'rede-cama'], [-1, 3, 'caixa-lembrancas', 'oeste'],
            [3, 3, 'banco'], [3, 4, 'mesa'], [0, -1, 'cesto-penas'], [-1, -1, 'saco-milho'], [2, 3, 'tapete-azul'],
          ]),
        ],
      },
      {
        quem: 'DÉCIO, O ESTUDANTE',
        comodos: [
          c('quarto do estudante', decio, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-viajante', 'leste'], [2, 0, 'estante'], [9, 0, 'mapa-estrelas'], [-2, 0, 'estante'], [-1, 2, 'pilha-rolos', 'oeste'],
            [5, 3, 'escrivaninha'], [5, 4, 'cadeira', 'norte'], [0, -1, 'cesto-roupa'], [9, -1, 'braseiro'], [-1, -1, 'vaso-grande'], [4, 2, 'tapete'],
          ]),
        ],
      },
    ],
    ['OS POMBOS (MUITOS)'],
    [['latrina do andar', 'patamar da escada']],
  );

  return predio(
    'insula-pombos',
    {
      porta: 14,
      parede: '#d4b892',
      escadas: [{ x: 12, y: 1, de: 0, ate: 2 }],
      elevador: { x: 16, y: 1 },
      camas: [{ andar: 2, x: 28, y: 2 }],
      sentar: [{ andar: 0, x: 3, y: 5 }, { andar: 2, x: 3, y: 4 }],
      mover: { 'dentro-insula-pombos': { andar: 0, x: 27, y: 18 } },
      olhar: [
        ver(2, pombal, 3, -1, 'As gaiolas dos pombos-correio. Cada pombo tem uma plaquinha com o nome e o caminho que sabe fazer: FÓRUM, CAIS, LUDUS. Um deles só sabe voltar para cá.'),
        ver(0, sopa, 2, 0, 'O caldeirão da sopa do prédio. Cada morador põe uma coisa. Hoje alguém pôs só uma cebola e um bilhete: AMANHÃ EU PONHO MAIS.'),
        ver(2, pombal, 0, 2, 'O bebedouro dos pombos. A água é trocada todo dia pela zeladora, antes de ela tomar a própria água.'),
        ver(1, carteiro, 2, 0, 'O mapa das rotas do carteiro. Linhas de carvão ligam a Baixada a toda Roma. Uma linha vai até o Coliseu e para no meio, sem ponta.'),
        ver(1, quartoPomp, 2, 3, 'A casa da família Pompônia: cinco pessoas em dois cômodos. Na parede, a altura de cada criança riscada com a data. Os riscos sobem rápido.'),
        ver(2, pombal, -1, 1, 'O sótão é dos pombos. Eles olham para você todos ao mesmo tempo, como se você tivesse entrado na casa errada. E entrou.'),
        ver(2, menino, 6, 0, 'Da janela do menino se vê os telhados da Baixada inteira. Os varais ligam uma casa na outra, como se o bairro inteiro estivesse de mão dada.'),
        ver(2, menino, -2, 0, 'Embaixo da pilha de almofadas, um pombo de madeira com a asa colada. Na barriga dele, riscado: PARA QUANDO OS DE VERDADE NÃO VOLTAREM.', { escondida: true }),
        ver(0, quartoOtavia, 2, 0, '', {
          abrir: { titulo: 'A cômoda da zeladora', tipo: 'gaveteiro', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Molho de chaves', icone: 'chave', texto: 'As chaves de todos os apartamentos do prédio. A do sótão é a mais gasta: ela sobe lá para conversar com os pombos.' }] },
            { nome: 'gaveta do meio', itens: [{ nome: 'Caderno do aluguel', icone: 'livro', texto: 'Quem pagou, quem não pagou. Do lado de alguns nomes ela escreveu: ESTE MÊS NÃO PRECISA.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Pena branca', icone: 'ave', texto: 'Uma pena branca, guardada num paninho. Do primeiro pombo que ela criou.' }] },
          ] },
        }),
        ver(1, carteiro, 4, 0, '', {
          abrir: { titulo: 'A estante do carteiro', tipo: 'estante', partes: [
            { nome: 'em cima', itens: [{ nome: 'Bilhetes sem dono', icone: 'pagina', texto: 'Bilhetes que voltaram porque ninguém estava lá para receber. Ele guarda todos, por via das dúvidas.' }] },
            { nome: 'no meio', itens: [{ nome: 'Livro das rotas', icone: 'livro', texto: 'O livro das rotas dos pombos: cada página é uma cidade, cada pombo tem um número. O número 1 está riscado.' }, { nome: 'Cartas devolvidas', icone: 'pagina', texto: 'Cartas que voltaram com um carimbo: ENDEREÇO NÃO EXISTE. Uma delas é para a rua onde ele mesmo mora.' }] },
            { nome: 'embaixo', itens: [] },
          ] },
        }),
        ver(1, oficinaCintia, 2, 3, '', {
          abrir: { titulo: 'A mesa da costureira', tipo: 'gaveteiro', cor: '#8a5a3a', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Agulhas', icone: 'mao', texto: 'Agulhas de osso, de bronze e uma de prata, que ela só usa em vestido de casamento.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Túnica pequena', icone: 'capa', texto: 'Uma túnica de criança pela metade. A medida foi tirada há três anos. A criança já deve estar maior.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, loja, 5, 3, 'O balcão do seu Brás. Milho para pombo, milho para gente e milho para quem não tem dinheiro: esse fica num saco separado, sem preço.'),
        ver(0, celio, 2, 4, 'A cadeira de balanço do vô Célio, virada para a mesa. Ele mora sozinho, mas põe dois copos: diz que alguém sempre aparece.'),
        ver(2, decio, 5, 3, 'A escrivaninha do estudante. Uma pilha de tabuinhas, uma vela no fim e um bilhete para ele mesmo: DORMIR É PARA DEPOIS DA PROVA.'),
        ver(1, latrina1, 0, 0, 'A latrina do andar, de todo mundo. Na porta, um quadro com os dias de lavar. O dia da família Pompônia tem um desenho de criança do lado.'),
      ],
    },
    [terreo, primeiro, ultimo],
  );
})();

// ============================================================================================================
// A ÍNSULA RACHADA (3 andares; o elevador está FORA DE SERVIÇO, pausa para o almoço, e sobe-se pela escada).
// O prédio que vai cair, cheio de escoras. Embaixo o velho Ápio (que não sai daqui de jeito nenhum), a
// família Séxtia e o Caio pedreiro, que vive remendando o prédio; no meio a Sabina, a casa vazia e o Márcio,
// o estudante; em cima a Nona (com a melhor janela do prédio: a rachadura), o Tércio pescador e a Fúlvia.
// ============================================================================================================
const RACHADA = (() => {
  const pat0: R = [9, 1, 16, 6];
  const ent0: R = [11, 8, 14, 22];
  const apio: R = [1, 1, 7, 8];
  const quartoSextios: R = [1, 10, 9, 15];
  const cozSextios: R = [1, 17, 9, 22];
  const escoras: R = [18, 1, 26, 7];
  const casaCaio: R = [16, 9, 26, 14];
  const oficinaCaio: R = [16, 16, 26, 22];
  const terreo = andar(
    { nome: 'o térreo escorado', w: 28, h: 24, paredeEstilo: 'tijolo' },
    [
      c('patamar da escada', pat0, PEDRA_RACHADA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 4, 'escora-viga'], [0, 5, 'caixas-velhas'], [-1, -1, 'balde-rachada']]),
      c('corredor de entrada', ent0, PEDRA_RACHADA, [[0, 1, 'escora-viga'], [-1, 1, 'escora-viga'], [0, 5, 'lamparina-pendurada', 'leste'], [0, -1, 'balde-goteira'], [-1, -1, 'caixas-velhas'], [1, 4, 'passadeira', 'leste']]),
      c('depósito das escoras', escoras, PEDRA, [
        [2, 0, 'tabuas-empilhadas'], [-2, 0, 'andaime'], [-1, 2, 'escora-viga', 'oeste'], [-1, 3, 'escora-viga', 'oeste'], [3, 3, 'mesa-oficina'],
        [0, -1, 'caixas-velhas'], [3, -1, 'baldes-cal'], [-2, -1, 'tabuas-empilhadas', 'norte'],
      ]),
    ],
    [
      {
        quem: 'O VELHO ÊNIO',
        porta: 'patamar da escada',
        comodos: [
          c('quarto do velho Ápio', apio, TERRA, [
            [0, 0, 'catre'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'lamparina-pendurada'], [4, 0, 'comoda'], [2, 4, 'mesa'], [2, 5, 'cadeira-balanco', 'norte'],
            [-1, 5, 'fogareiro', 'oeste'], [0, -1, 'cesto-roupa'], [-1, -1, 'balde-goteira'], [2, 4, 'esteira'],
          ]),
        ],
      },
      {
        quem: 'A FAMÍLIA SÉXTIA',
        comodos: [
          c('cozinha dos Séxtios', cozSextios, LADRILHO, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-2, 0, 'prateleira-vasos'], [0, 2, 'comoda', 'leste'], [3, 2, 'banco'], [3, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'],
            [0, -1, 'barril'], [-3, -1, 'cesto-paes'], [-1, -1, 'balde-rachada'], [2, 2, 'tapete'],
          ]),
          c('quarto dos Séxtios', quartoSextios, TABUA_VELHA, [
            [0, 0, 'beliche-rachado'], [1, 0, 'beliche'], [4, 0, 'escora-viga'], [-2, 0, 'cama-grande'], [-2, 2, 'bau-remendado', 'sul'], [3, 3, 'bercinho'],
            [0, -1, 'cesto-brinquedos'], [-1, -1, 'vaso-grande'],
          ]),
        ],
      },
      {
        quem: 'GÁVIO, O PEDREIRO',
        comodos: [
          c('oficina do pedreiro', oficinaCaio, TERRA, [
            [0, 0, 'tabuas-empilhadas'], [-3, 0, 'ferramentas-parede'], [-2, 0, 'andaime'], [-1, 2, 'baldes-cal', 'oeste'], [4, 3, 'bancada-serra'], [4, 4, 'banco', 'norte'],
            [0, -1, 'escora-viga'], [1, -1, 'tabuas-curvas'], [-1, -1, 'balde-agua'],
          ]),
          c('casa do pedreiro', casaCaio, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-2, 0, 'despensa'], [-1, 2, 'fogareiro', 'oeste'], [4, 2, 'mesa'], [4, 3, 'banco', 'norte'],
            [0, -1, 'cesto-roupa'], [-1, -1, 'barril'], [3, 1, 'tapete'],
          ]),
        ],
      },
    ],
  );

  const pat1: R = [9, 1, 16, 14];
  const corr1: R = [1, 16, 26, 18];
  const quartoSabina: R = [1, 1, 7, 7];
  const salaSabina: R = [1, 9, 7, 14];
  const quartoVazio: R = [18, 1, 26, 6];
  const salaVazia: R = [18, 8, 26, 14];
  const marcio: R = [1, 20, 12, 25];
  const lavadouro: R = [14, 20, 26, 25];
  const primeiro = andar(
    { nome: 'o primeiro andar', w: 28, h: 27, parede: '#d0b49a', paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat1, TABUA, [[3, 0, 'quadro-moradores'], [0, 4, 'escora-viga'], [-1, 6, 'banco-espera', 'oeste'], [0, 10, 'balde-rachada'], [5, -1, 'vaso-grande']]),
      c('corredor', corr1, TABUA, [[0, 0, 'escora-viga'], [-1, 0, 'balde-goteira'], [7, 0, 'lamparina-pendurada'], [16, 0, 'lamparina-pendurada'], [0, 2, 'vaso-grande'], [-1, 2, 'banco'], [12, 1, 'passadeira']]),
      c('lavadouro do andar', lavadouro, LADRILHO_AZUL, [
        [0, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [-1, 2, 'balde-agua'], [-1, 3, 'ganchos-toalha', 'oeste'], [5, 3, 'tanque-lavar'],
        [0, -1, 'cesto-roupa'], [3, -1, 'prensa-roupa', 'norte'], [-4, -1, 'sabao-cinza'], [-1, -1, 'pilha-toalhas'],
      ]),
    ],
    [
      {
        quem: 'SABINA',
        porta: 'corredor',
        comodos: [
          c('sala da Sabina', salaSabina, TABUA_CLARA, [
            [0, 0, 'fogareiro'], [0, 1, 'pilha-lenha'], [-1, 0, 'larario'], [-1, 1, 'cesto-brinquedos', 'oeste'], [0, 3, 'prateleira-vasos', 'leste'],
            [2, 1, 'banco'], [2, 2, 'mesa-familia'], [3, 3, 'banco', 'norte'], [0, -1, 'cesto-paes'], [-1, -1, 'vaso-grande'], [2, 1, 'tapete-azul'],
          ]),
          c('quarto da Sabina', quartoSabina, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'escora-viga'], [3, 0, 'comoda'], [-1, 0, 'vaso-girassol'], [-1, 2, 'estante', 'oeste'],
            [3, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'espelho-bronze'],
          ]),
        ],
      },
      {
        quem: '(UMA CASA VAZIA)',
        porta: 'patamar da escada',
        comodos: [
          c('sala vazia', salaVazia, PEDRA_ESCURA, [
            [0, 0, 'fogareiro'], [1, 0, 'escora-viga'], [-2, 0, 'estante'], [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [5, 4, 'banco', 'norte'],
            [-1, 3, 'balde-goteira', 'oeste'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-grande'],
          ]),
          c('quarto vazio', quartoVazio, PEDRA_ESCURA, [
            [0, 0, 'beliche-rachado'], [1, 0, 'caixas-velhas'], [-4, 0, 'balde-goteira'], [-2, 0, 'escora-viga'], [-1, 0, 'cortina-rasgada'], [3, 3, 'mesa-pratos'],
            [0, -1, 'bau-remendado', 'leste'], [-1, -2, 'cama', 'norte'],
          ]),
        ],
      },
      {
        quem: 'MÁRCIO, O COPISTA',
        comodos: [
          c('quarto do Márcio', marcio, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-viajante', 'leste'], [2, 0, 'estante'], [8, 0, 'mapa-estrelas'], [-3, -1, 'rolos-pergaminho'], [-2, 0, 'estante'], [-1, 2, 'pilha-rolos', 'oeste'],
            [5, 3, 'mesa-copista'], [5, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'braseiro'], [4, 2, 'esteira'],
          ]),
        ],
      },
    ],
  );

  const pat2: R = [9, 1, 16, 6];
  const corr2: R = [1, 8, 26, 10];
  const sotao: R = [1, 1, 7, 6];
  const pescador: R = [18, 1, 26, 6];
  const quartoNona: R = [1, 12, 8, 18];
  const janela: R = [10, 12, 17, 18];
  const fulvia: R = [19, 12, 26, 18];
  const ultimo = andar(
    { nome: 'o último andar', w: 28, h: 20, parede: '#8a7058', paredeEstilo: 'madeira' },
    [
      c('patamar da escada', pat2, TABUA_ESCURA, [[3, 0, 'quadro-moradores'], [0, 4, 'escora-viga'], [-1, 4, 'balde-goteira']]),
      c('corredor', corr2, TABUA_ESCURA, [[0, 0, 'vaso-grande'], [-1, 0, 'escora-viga'], [7, 0, 'lamparina-pendurada'], [16, 0, 'lamparina-pendurada'], [0, 2, 'balde-goteira'], [8, 2, 'caixas-velhas'], [-1, 2, 'banco'], [15, 1, 'passadeira']]),
      c('sótão torto', sotao, TABUA_ESCURA, [[0, 0, 'escora-viga'], [2, 0, 'tabuas-empilhadas'], [-1, 0, 'balde-goteira'], [0, 2, 'sacos-grao'], [2, 2, 'mesa'], [0, -1, 'cesto-esquecidos']]),
    ],
    [
      {
        quem: 'A NONA',
        comodos: [
          c('quarto da Nona', quartoNona, TABUA_RUIVA, [
            [0, 0, 'comoda'], [-2, 0, 'lamparina-pendurada'], [-1, 0, 'cama-palha'], [0, 2, 'estante', 'leste'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
            [0, -1, 'bau-remendado', 'norte'], [-1, -1, 'vaso-grande'], [2, 2, 'tapete'],
          ]),
          c('janela da rachadura', janela, PEDRA_RACHADA, [
            [0, 0, 'escora-viga'], [3, 0, 'janela-arco'], [-2, 0, 'estante'], [-1, 2, 'balde-rachada', 'oeste'], [0, 2, 'cadeira-balanco', 'leste'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'],
            [0, -1, 'vaso-grande'], [-2, -1, 'banco-espera', 'norte'],
          ]),
        ],
      },
      {
        quem: 'TÉRCIO, O PESCADOR',
        porta: 'corredor',
        comodos: [
          c('quarto do pescador', pescador, TABUA_CINZA, [
            [0, 0, 'rede-cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'cesto-redes'], [3, 0, 'barril'], [-1, 0, 'cesto-peixe'], [-1, 2, 'caixa-iscas', 'oeste'],
            [3, 2, 'banco'], [3, 3, 'mesa'], [0, -1, 'balde-agua'], [-1, -1, 'boias'],
          ]),
        ],
      },
      {
        quem: 'FÚLVIA E O BEBÊ',
        comodos: [
          c('quarto da Fúlvia', fulvia, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bercinho'], [-2, 0, 'comoda'], [-1, 2, 'cesto-roupa', 'oeste'], [3, 3, 'banco'], [3, 4, 'mesa'],
            [0, -1, 'fogareiro'], [1, -1, 'pilha-lenha'], [-3, -1, 'pilha-toalhas'], [-1, -1, 'bau-remendado'], [2, 3, 'tapete-azul'],
          ]),
        ],
      },
    ],
  );

  return predio(
    'insula-rachada',
    {
      porta: 12,
      parede: '#c4a888',
      escadas: [{ x: 15, y: 1, de: 0, ate: 2 }],
      // FORA DE SERVIÇO (decisão do Lucas, 08/12): a placa pendurada na porta; sobe-se pela escada
      elevador: { x: 9, y: 1, foraDeServico: 'FORA DE SERVIÇO. Embaixo, escrito menor: pausa para o almoço.' },
      camas: [{ andar: 2, x: 8, y: 13 }],
      sentar: [{ andar: 2, x: 13, y: 16 }, { andar: 0, x: 3, y: 6 }],
      mover: { 'dentro-insula-rachada': { andar: 0, x: 16, y: 6 } },
      olhar: [
        ver(0, ent0, 0, 1, 'As escoras seguram o teto do corredor. Cada uma tem o nome de quem trouxe a madeira. O prédio está de pé porque a Baixada inteira está segurando junto.'),
        ver(0, apio, 0, 1, 'O quarto do velho Ápio. Ele não sai daqui de jeito nenhum. Diz que nasceu neste prédio e que os dois vão juntos, quando for a hora.'),
        ver(1, quartoVazio, -4, 0, 'A casa vazia. A família saiu com medo da rachadura. A goteira pinga no balde, devagar, como um relógio que ninguém olha.'),
        ver(1, salaSabina, 2, 2, 'A casa da Sabina, arrumadinha, com cortina e flor. Ela diz que, se o prédio cair, pelo menos vai cair limpo.'),
        ver(2, janela, 3, 0, 'Pela rachadura da parede dá para ver a rua lá embaixo. A Nona diz que é a melhor janela do prédio e que não pagou nada por ela.'),
        ver(2, sotao, 2, 2, 'O sótão é todo torto. Uma bola de gude colocada no chão sai rolando sozinha até o canto. Lá no canto já tem umas vinte.'),
        ver(0, pat0, 0, 4, 'Atrás da escora do canto, um tijolo solto. Dentro, um bilhete: SE CAIR, A GENTE CONSTRÓI DE NOVO. E uma colher de pedreiro pequena.', { escondida: true }),
        ver(0, cozSextios, 0, 2, '', {
          abrir: { titulo: 'A cômoda dos Séxtios', tipo: 'gaveteiro', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Contrato', icone: 'pagina', texto: 'O contrato do aluguel. Diz que o dono do prédio conserta tudo. Do lado, a letra da mãe: DESDE QUANDO?' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Pedrinhas', icone: 'pedra', texto: 'Pedacinhos de reboco que caíram do teto, guardados pelas crianças. Elas chamam de pedras preciosas.' }] },
          ] },
        }),
        ver(1, quartoSabina, 3, 0, '', {
          abrir: { titulo: 'A cômoda da Sabina', tipo: 'gaveteiro', cor: '#8a6a4a', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Colher de pau', icone: 'mao', texto: 'Uma colher de pau, gasta de um lado só. A Sabina é canhota.' }] },
            { nome: 'gaveta do meio', itens: [{ nome: 'Toalhinhas', icone: 'capa', texto: 'Toalhinhas bordadas com flores. Uma para cada dia da semana.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Carta', icone: 'pagina', texto: 'Uma carta para o dono do prédio. Muito educada. Já é a décima.' }] },
          ] },
        }),
        ver(2, quartoNona, 0, -1, '', {
          abrir: { titulo: 'O baú da Nona', tipo: 'bau', partes: [
            { nome: 'em cima', itens: [{ nome: 'Xale', icone: 'capa', texto: 'Um xale de lã que a Nona tricotou quando era moça. Já tem mais remendo que lã.' }] },
            { nome: 'no fundo', itens: [{ nome: 'Desenho do prédio', icone: 'quadro', texto: 'Um desenho do prédio novinho, sem rachadura nenhuma. Embaixo: O DIA EM QUE A GENTE CHEGOU.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, oficinaCaio, 4, 3, 'A bancada do Caio pedreiro. Ele conserta o prédio de graça, um tijolo por dia. Diz que o prédio cai devagar e ele conserta depressa.'),
        ver(1, marcio, 5, 3, 'A mesa do Márcio, o copista. Ele copia livros para os outros de dia e, de noite, um livro só para ele, bem devagar.'),
        ver(2, pescador, -1, 0, 'O cesto do Tércio cheira a rio. Ele sobe os três andares com o peixe nas costas e diz que é o melhor exercício de Roma.'),
        ver(2, fulvia, 0, 2, 'O bercinho do bebê da Fúlvia, embaixo da escora mais forte do quarto. Ela escolheu o lugar com cuidado.'),
      ],
    },
    [terreo, primeiro, ultimo],
  );
})();

// ============================================================================================================
// A ÍNSULA DAS FLORES (3 andares, elevador). Vasos em tudo quanto é canto (mas jardim, não: jardim é só nas
// casas que têm espaço de verdade). Embaixo a loja da Rósula florista, a portaria do seu Fausto, a dona Túlia
// e a sala das sementes, que é do prédio; no meio, o andar mais rico: a Flávia e as filhas, o seu Damião e os
// noivos; em cima a Íris bordadeira, os estudantes, o velho Calisto e as irmãs dos vasos.
// ============================================================================================================
const FLORES = (() => {
  const pat0: R = [13, 1, 20, 6];
  const sementes: R = [1, 1, 11, 6];
  const tulia: R = [22, 1, 32, 6];
  const corr0: R = [1, 8, 32, 10];
  const quartoRosula: R = [1, 12, 6, 18];
  const loja: R = [8, 12, 13, 18];
  const ent0: R = [15, 12, 20, 18];
  const portaria: R = [22, 12, 32, 18];
  const terreo = andar(
    { nome: 'a loja de flores', w: 34, h: 20, paredeEstilo: 'afresco' },
    [
      c('patamar da escada', pat0, LADRILHO_FLOR, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'vaso-girassol'], [-1, -1, 'vasos-mudas']]),
      c('corredor', corr0, LADRILHO_CLARO, [[0, 0, 'vaso-grande'], [-1, 0, 'vaso-girassol'], [11, 0, 'lamparina-pendurada'], [20, 0, 'lamparina-pendurada'], [0, 2, 'vasos-mudas'], [9, 2, 'banco-espera', 'norte'], [-1, 2, 'banco'], [24, 1, 'passadeira']]),
      c('corredor de entrada', ent0, LADRILHO_FLOR, [[0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [0, -1, 'vaso-girassol'], [-1, -1, 'vaso-girassol'], [2, 2, 'passadeira', 'leste']]),
      c('sala das sementes', sementes, TERRA, [
        [0, 0, 'prateleira-vasos'], [2, 0, 'sementes-saquinhos'], [3, 0, 'sacos-grao'], [5, 0, 'jarros-agua-flor'], [-1, 0, 'vaso-oliveira'], [0, 2, 'vasos-mudas', 'leste'], [0, 3, 'regador-mudas'],
        [3, 3, 'banco', 'leste'], [4, 3, 'mesa-flores'], [0, -1, 'balde-rosas'], [-1, -1, 'cesto-flores'],
      ]),
    ],
    [
      {
        quem: 'RÓSULA, A FLORISTA',
        porta: 'corredor de entrada',
        comodos: [
          c('loja de flores', loja, LADRILHO_FLOR, [
            [0, 0, 'jarros-agua-flor'], [1, 0, 'cesto-flores'], [2, 0, 'balde-rosas'], [-2, 0, 'prateleira-vasos'], [3, 2, 'balcao', 'leste'], [2, 3, 'banco', 'leste'],
            [0, -1, 'cesto-petalas'], [2, -1, 'vasos-mudas'], [-1, -1, 'vaso-oliveira'],
          ]),
          c('quarto da Rósula', quartoRosula, TABUA_CLARA, [
            [0, 0, 'cama-florida'], [0, 3, 'bau-remendado', 'leste'], [2, 0, 'cesto-petalas'], [4, 0, 'comoda'], [2, 3, 'mesa'], [2, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol'], [1, 3, 'tapete'],
          ]),
        ],
      },
      {
        quem: 'SEU FAUSTO, O PORTEIRO',
        porta: 'corredor de entrada',
        comodos: [
          c('portaria', portaria, MOSAICO, [
            [0, 0, 'caixas-recado'], [1, 0, 'caixas-recado'], [3, 0, 'lamparina-pendurada'], [-3, 0, 'comoda'], [-1, 0, 'cama'], [-1, 2, 'bau-viajante', 'oeste'],
            [3, 1, 'balcao', 'leste'], [4, 2, 'banco', 'oeste'], [0, -1, 'banco-espera', 'norte'], [-4, -1, 'pilha-lenha'], [-3, -1, 'fogareiro'], [-1, -1, 'vaso-grande'],
          ]),
        ],
      },
      {
        quem: 'DONA TÚLIA',
        porta: 'patamar da escada',
        comodos: [
          c('casa da dona Túlia', tulia, TABUA_RUIVA, [
            [-1, 0, 'cama'], [-2, 0, 'castical'], [-1, 2, 'bau-remendado', 'oeste'], [2, 0, 'comoda'], [4, 0, 'vaso-girassol'], [6, 0, 'larario'],
            [3, 3, 'cadeira-balanco', 'leste'], [4, 3, 'mesa'], [0, -1, 'fogareiro'], [1, -1, 'pilha-lenha'], [-3, -1, 'cesto-roupa'], [-1, -1, 'vasos-mudas'], [3, 2, 'tapete'],
          ]),
        ],
      },
    ],
  );

  const pat1: R = [13, 1, 20, 14];
  const corr1: R = [1, 16, 32, 18];
  const meninas: R = [1, 1, 11, 6];
  const salaFlavia: R = [1, 8, 11, 14];
  const quartoDamiao: R = [22, 1, 32, 7];
  const salaDamiao: R = [22, 9, 32, 14];
  const quartoNoivos: R = [1, 20, 10, 25];
  const salaNoivos: R = [12, 20, 21, 25];
  const latrina1: R = [23, 20, 32, 25];
  const primeiro = andar(
    { nome: 'o andar das famílias', w: 34, h: 27, parede: '#e0c4a0', paredeEstilo: 'afresco' },
    [
      c('patamar da escada', pat1, MOSAICO, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 5, 'banco-espera', 'leste'], [-1, 5, 'vaso-girassol', 'oeste'], [-1, 10, 'vasos-mudas', 'oeste'], [0, -1, 'vaso-oliveira']]),
      c('corredor', corr1, TABUA, [[0, 0, 'vaso-grande'], [-1, 0, 'vaso-grande'], [11, 0, 'lamparina-pendurada'], [20, 0, 'lamparina-pendurada'], [0, 2, 'vasos-mudas'], [7, 2, 'banco-espera', 'norte'], [-1, 2, 'banco'], [20, 1, 'passadeira']]),
      c('latrina do andar', latrina1, LADRILHO_AZUL, [[0, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [-1, 2, 'balde-agua'], [4, 3, 'banco-banho'], [0, -1, 'jarros-perfume'], [-1, -1, 'pilha-toalhas']]),
    ],
    [
      {
        quem: 'FLÁVIA E AS FILHAS',
        porta: 'patamar da escada',
        comodos: [
          c('sala da Flávia', salaFlavia, LADRILHO_CLARO, [
            [0, 0, 'fogao'], [2, 0, 'balcao-potes'], [-2, 0, 'prateleira-vasos'], [0, 2, 'despensa', 'leste'], [4, 2, 'banco'], [3, 3, 'banco', 'leste'], [4, 3, 'mesa-familia'], [5, 4, 'banco', 'norte'],
            [0, -1, 'cesto-paes'], [2, -1, 'larario'], [-3, -1, 'estante', 'norte'], [-1, -1, 'vaso-girassol'], [3, 2, 'tapete-azul-grande'],
          ]),
          c('quarto das meninas', meninas, TABUA_CLARA, [
            [0, 0, 'beliche'], [1, 0, 'cama'], [3, 0, 'espelho-bronze'], [5, 0, 'comoda'], [-2, 0, 'estante'], [-1, 2, 'cesto-brinquedos', 'oeste'], [0, 3, 'bau-remendado', 'leste'],
            [4, 2, 'banco'], [4, 3, 'mesa'], [0, -1, 'vasos-mudas'], [-1, -2, 'cama-crianca', 'norte'], [3, 2, 'tapete'],
          ]),
        ],
      },
      {
        quem: 'SEU DAMIÃO',
        porta: 'corredor',
        comodos: [
          c('sala do seu Damião', salaDamiao, TABUA_RUIVA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-2, 0, 'prateleira-vasos'], [0, 2, 'balde-agua', 'leste'], [0, 3, 'cadeira-balanco', 'leste'], [4, 2, 'mesa'], [4, 3, 'banco', 'norte'],
            [-1, 2, 'vaso-girassol', 'oeste'], [0, -1, 'cesto-legumes'], [-1, -1, 'barril'], [3, 1, 'tapete'],
          ]),
          c('quarto do seu Damião', quartoDamiao, TABUA_RUIVA, [
            [0, 0, 'cama'], [0, 2, 'bau-viajante', 'leste'], [2, 0, 'castical'], [3, 0, 'comoda'], [-2, 0, 'estante'], [-1, 2, 'vaso-girassol', 'oeste'],
            [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'braseiro'],
          ]),
        ],
      },
      {
        quem: 'OS NOIVOS, QUINTO E LÍDIA',
        comodos: [
          c('sala dos noivos', salaNoivos, MOSAICO, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-2, 0, 'prateleira-vasos'], [-1, 2, 'despensa', 'oeste'], [4, 2, 'banco'], [4, 3, 'mesa-familia'], [5, 4, 'banco', 'norte'],
            [0, -1, 'larario'], [1, -1, 'vaso-girassol'], [-1, -1, 'cesto-paes'], [3, 2, 'tapete-azul'],
          ]),
          c('quarto dos noivos', quartoNoivos, TABUA_CLARA, [
            [0, 0, 'cama-grande'], [0, 2, 'bau-remendado', 'sul'], [3, 0, 'castical'], [5, 0, 'comoda'], [-1, 0, 'espelho-bronze'], [4, 3, 'mesa'],
            [0, -1, 'cesto-roupa'], [3, -1, 'roca'], [-1, -1, 'vaso-girassol'],
          ]),
        ],
      },
    ],
  );

  const pat2: R = [13, 1, 20, 6];
  const corr2: R = [17, 8, 19, 22];
  const latrina2: R = [1, 1, 11, 7];
  const quartoIris: R = [1, 9, 7, 14];
  const salaIris: R = [9, 9, 15, 14];
  const estudo: R = [1, 16, 7, 22];
  const estudantes: R = [9, 16, 15, 22];
  const calisto: R = [22, 1, 32, 8];
  const salaIrmas: R = [21, 10, 32, 15];
  const quartoIrmas: R = [21, 17, 32, 22];
  const ultimo = andar(
    { nome: 'o andar de cima', w: 34, h: 24, parede: '#d8c0a0', paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat2, TABUA_CLARA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 4, 'banco-espera', 'leste'], [-1, 4, 'vasos-mudas', 'oeste'], [-1, 5, 'vaso-girassol']]),
      c('corredor', corr2, TABUA_CLARA, [[0, 6, 'lamparina-pendurada', 'leste'], [-1, 7, 'lamparina-pendurada', 'oeste'], [0, -1, 'vaso-grande'], [-1, -1, 'vaso-grande'], [1, 6, 'passadeira', 'leste']]),
      c('latrina do andar', latrina2, LADRILHO_AZUL, [[0, 0, 'latrina'], [3, 0, 'latrina'], [-3, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [4, 4, 'banco-banho'], [0, -1, 'balde-agua'], [-1, -2, 'vaso-girassol'], [-1, -1, 'pilha-toalhas']]),
    ],
    [
      {
        quem: 'ÍRIS, A BORDADEIRA',
        comodos: [
          c('sala da Íris', salaIris, TABUA_RUIVA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [3, 0, 'rolos-fio'], [-1, 0, 'tecidos-coloridos'], [2, 3, 'mesa-costura'], [2, 4, 'banco', 'norte'], [0, -1, 'agulhas-almofada'], [4, -1, 'figurinos'], [-1, -1, 'cesto-roupa'],
          ]),
          c('quarto da Íris', quartoIris, TABUA_CLARA, [[0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-1, 0, 'vaso-girassol'], [3, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'novelos'], [2, 2, 'tapete-azul']]),
        ],
      },
      {
        quem: 'OS ESTUDANTES, LUCRÉCIO E TITO',
        comodos: [
          c('quarto dos estudantes', estudantes, TABUA, [[0, 0, 'beliche'], [3, 0, 'comoda'], [-1, 0, 'vaso-grande'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'bau-viajante'], [-1, -1, 'cesto-roupa'], [2, 3, 'esteira']]),
          c('sala de estudo', estudo, TABUA, [[0, 0, 'estante'], [3, 0, 'estante-tabuinhas'], [-1, 0, 'pilha-rolos'], [2, 3, 'escrivaninha'], [2, 4, 'cadeira', 'norte'], [0, -1, 'caixote-livros'], [-1, -1, 'braseiro']]),
        ],
      },
      {
        quem: 'O VELHO CALISTO',
        porta: 'patamar da escada',
        comodos: [
          c('casa do velho Calisto', calisto, TABUA_ESCURA, [
            [-1, 0, 'cama'], [-2, 0, 'castical'], [-1, 2, 'bau-remendado', 'oeste'], [3, 0, 'estante'], [5, 0, 'larario'], [7, 0, 'janela-arco'], [0, 5, 'fogareiro', 'leste'], [0, 6, 'pilha-lenha'], [0, -1, 'cesto-legumes'],
            [3, 4, 'cadeira-balanco', 'leste'], [4, 4, 'mesa'], [-3, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol'],
          ]),
        ],
      },
      {
        quem: 'AS IRMÃS DOS VASOS',
        comodos: [
          c('sala das irmãs', salaIrmas, LADRILHO_CLARO, [
            [0, 0, 'vasos-mudas'], [1, 0, 'vaso-girassol'], [3, 0, 'prateleira-vasos'], [-2, 0, 'fogao'], [-1, 2, 'despensa', 'oeste'], [4, 2, 'banco'], [4, 3, 'mesa-flores'],
            [0, -1, 'vaso-oliveira'], [-1, -1, 'regador-mudas'], [3, 2, 'tapete'],
          ]),
          c('quarto das irmãs', quartoIrmas, TABUA_CLARA, [
            [0, 0, 'cama'], [3, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [-4, 0, 'comoda'], [-2, 0, 'estante'], [-1, 2, 'vasos-mudas', 'oeste'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'],
            [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol'],
          ]),
        ],
      },
    ],
  );

  return predio(
    'insula-flores',
    {
      porta: 17,
      parede: '#e8d4b4',
      escadas: [{ x: 19, y: 1, de: 0, ate: 2 }],
      elevador: { x: 13, y: 1 },
      camas: [{ andar: 0, x: 1, y: 13 }],
      sentar: [{ andar: 2, x: 25, y: 5 }, { andar: 1, x: 26, y: 12 }, { andar: 0, x: 25, y: 4 }],
      mover: { 'dentro-insula-flores': { andar: 0, x: 1, y: 3 } },
      olhar: [
        ver(2, latrina2, -3, 0, 'O tanque do andar. A água é a mesma de regar e de lavar o rosto. As flores parecem preferir.'),
        ver(0, loja, -1, -1, 'Uma oliveira num vaso, no canto da loja. Ela é mais velha que o prédio. Construíram as paredes em volta dela para não ter que arrancar.'),
        ver(0, quartoRosula, 0, 0, 'O quarto da florista. A cama tem flores pintadas na cabeceira e flores de verdade num copo do lado. Ela acorda e a primeira coisa que faz é cheirar.'),
        ver(0, sementes, 2, 0, 'Saquinhos de semente com nomes escritos à mão: GIRASSOL, ALECRIM, ESPERANÇA. O último saquinho está vazio. Alguém já plantou.'),
        ver(1, meninas, 1, 0, 'O quarto das filhas da Flávia. Cada menina tem um vasinho na janela com o próprio nome. Quem cuida melhor ganha a flor no fim do mês.'),
        ver(1, quartoDamiao, -1, 2, 'O seu Damião foi soldado. Hoje ele só rega o girassol e conta para ele as histórias da guerra. O girassol não reclama.'),
        ver(2, salaIrmas, 1, 0, 'As irmãs dos vasos enchem a janela de flor. As abelhas sobem até o último andar sem pedir licença.'),
        ver(2, calisto, 7, 0, 'Da janela do velho Calisto se vê o Coliseu de um lado e o aqueduto do outro. No fim da tarde, as duas sombras se encostam bem em cima da Baixada.'),
        ver(2, salaIrmas, 3, 0, 'Num dos saquinhos de semente, uma semente enorme e preta. A etiqueta diz: NÃO SEI O QUE É. PLANTAR NO DIA CERTO.', { escondida: true }),
        ver(0, quartoRosula, 4, 0, '', {
          abrir: { titulo: 'A cômoda da florista', tipo: 'gaveteiro', cor: '#c89a7a', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Flor prensada', icone: 'folha', texto: 'Uma flor azul prensada num livro. Não nasce em Roma. Alguém trouxe de muito longe.' }] },
            { nome: 'gaveta do meio', itens: [{ nome: 'Tesourinha', icone: 'mao', texto: 'Uma tesourinha de podar, afiadíssima. A florista corta só o que precisa.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Bilhetes', icone: 'pagina', texto: 'Bilhetes de quem comprou flor para pedir desculpa. Ela guarda todos. Diz que é o livro mais bonito de Roma.' }] },
          ] },
        }),
        ver(0, sementes, 0, 0, '', {
          abrir: { titulo: 'A prateleira das sementes', tipo: 'estante', partes: [
            { nome: 'em cima', itens: [{ nome: 'Sementes de girassol', icone: 'sol', texto: 'Um pote de sementes de girassol. Elas viram para o sol até dentro do pote, dizem.' }] },
            { nome: 'no meio', itens: [{ nome: 'Bulbos', icone: 'pedra', texto: 'Bulbos que parecem cebola. Não são. A Rufina já comeu um por engano.' }] },
            { nome: 'embaixo', itens: [{ nome: 'Regador furado', icone: 'gota', texto: 'Um regador com um furo. Ainda serve para as plantas que gostam de pouca água.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, tulia, 4, 3, 'A mesa da dona Túlia tem uma toalha de crochê e um vaso no meio. Ela diz que mesa sem flor é mesa triste.'),
        ver(0, portaria, 3, 1, 'O balcão do seu Fausto, o porteiro. Ele sabe quem entra, quem sai e quem esqueceu de regar o vaso. Anota tudo, com letra bonita.'),
        ver(1, salaNoivos, 4, 3, 'A mesa dos noivos ainda tem as flores do casamento, secas, num jarro. Eles dizem que não vão jogar fora nunca.'),
        ver(2, salaIris, 2, 3, 'A mesa da Íris, a bordadeira. Um pano com flores bordadas pela metade: cada flor é de um vaso do prédio.'),
        ver(2, estudo, 2, 3, 'A escrivaninha dos estudantes. Duas penas, um tinteiro e uma tabuinha dividida no meio com um risco: O LADO DO LUCRÉCIO e O LADO DO TITO.'),
      ],
    },
    [terreo, primeiro, ultimo],
  );
})();

// ============================================================================================================
// A ÍNSULA REMENDADA (3 andares, elevador). Tudo aqui foi consertado com tábua de outra cor. Embaixo o salão
// comum (a mesa comprida onde todo mundo janta junto), os Remendos, o consertador e a Bibi doceira; no meio a
// Júlia das colchas, os irmãos, a dona Zena e a casa sem porta; em cima o remendão, o Nívio aguadeiro, as
// gêmeas e o sótão das goteiras.
// ============================================================================================================
const REMENDADA = (() => {
  const pat0: R = [15, 1, 22, 6];
  const ent0: R = [17, 8, 20, 23];
  const salao: R = [1, 1, 13, 9];
  const quartoRem: R = [1, 11, 7, 16];
  const salaRem: R = [9, 11, 15, 16];
  const quartoCons: R = [1, 18, 7, 23];
  const oficina: R = [9, 18, 15, 23];
  const latrina0: R = [24, 1, 30, 8];
  const casaBibi: R = [22, 10, 30, 15];
  const doceria: R = [22, 17, 30, 23];
  const terreo = andar(
    { nome: 'o térreo remendado', w: 32, h: 25, parede: '#6e5a44', paredeEstilo: 'madeira' },
    [
      c('patamar da escada', pat0, TABUA_VELHA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'caixas-velhas'], [-1, -1, 'balde-goteira']]),
      c('corredor de entrada', ent0, TABUA_VELHA, [[-1, 0, 'vaso-grande'], [0, 9, 'tabuas-empilhadas'], [-1, 6, 'lamparina-pendurada', 'oeste'], [0, -1, 'balde-goteira'], [-1, -1, 'caixas-velhas'], [1, 4, 'passadeira', 'leste']]),
      c('salão comum', salao, TABUA, [
        [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [3, 0, 'panos-secando'], [6, 0, 'barris-taverna'], [-1, 0, 'cesto-roupa'],
        [4, 3, 'banco-comprido'], [4, 4, 'mesa-comprida'], [4, 5, 'banco-comprido', 'norte'], [9, 3, 'banco'], [9, 4, 'mesa-familia'], [9, 5, 'banco', 'norte'], [0, -1, 'balde-goteira'], [-1, -1, 'vasos-mudas'], [-3, -1, 'banco', 'norte'],
      ]),
      c('latrina do térreo', latrina0, LADRILHO_AZUL, [[-2, 0, 'latrina'], [-5, 0, 'latrina'], [0, -2, 'tanque-lavar'], [-1, 3, 'ganchos-toalha', 'oeste'], [-1, -1, 'balde-agua'], [3, 5, 'banco-banho']]),
    ],
    [
      {
        quem: 'OS REMENDOS',
        porta: 'corredor de entrada',
        comodos: [
          c('sala dos Remendos', salaRem, TABUA_RUIVA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-1, 0, 'cesto-paes'], [3, 1, 'banco'], [3, 2, 'mesa-familia'], [3, 3, 'banco', 'norte'], [0, -2, 'despensa'], [-1, -1, 'barril'],
          ]),
          c('quarto dos Remendos', quartoRem, TABUA_RUIVA, [
            [0, 0, 'beliche'], [1, 0, 'beliche'], [3, 0, 'cesto-brinquedos'], [-2, 0, 'comoda'], [2, 3, 'mesa'], [0, -1, 'bau-remendado'], [-2, -2, 'cama-grande'],
          ]),
        ],
      },
      {
        quem: 'O CONSERTADOR',
        porta: 'corredor de entrada',
        comodos: [
          c('oficina do conserto', oficina, TERRA, [
            [0, 0, 'tabuas-curvas'], [2, 0, 'ferramentas-parede'], [-2, 0, 'estante'], [3, 3, 'mesa-oficina'], [3, 4, 'banco', 'norte'], [0, -1, 'caixa-parafusos'], [-1, -1, 'balde-agua'],
          ]),
          c('quarto do consertador', quartoCons, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [3, 0, 'comoda'], [-1, 0, 'lamparina-pendurada'], [3, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'fogareiro'],
          ]),
        ],
      },
      {
        quem: 'BIBI, A DOCEIRA',
        porta: 'corredor de entrada',
        comodos: [
          c('doceria da Bibi', doceria, LADRILHO, [
            [0, 0, 'barril'], [2, 0, 'forno-pequeno-barro'], [-2, 0, 'prateleira-vasos'], [3, 2, 'balcao', 'leste'], [5, 3, 'banco', 'oeste'], [0, -1, 'cesto-paes'], [-1, -1, 'cesto-legumes'],
          ]),
          c('casa da Bibi', casaBibi, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-1, 0, 'larario'], [4, 2, 'mesa'], [4, 3, 'banco', 'norte'], [0, -1, 'vaso-girassol'], [-1, -1, 'cesto-roupa'],
          ]),
        ],
      },
    ],
  );

  const pat1: R = [15, 1, 22, 6];
  const corr1: R = [1, 8, 30, 10];
  const quartoJulia: R = [1, 1, 6, 6];
  const salaJulia: R = [8, 1, 13, 6];
  const zena: R = [24, 1, 30, 6];
  const quartoIrmaos: R = [1, 12, 8, 18];
  const salaIrmaos: R = [10, 12, 16, 18];
  const semPorta: R = [18, 12, 30, 18];
  const meio = andar(
    { nome: 'o meio', w: 32, h: 20, parede: '#c8ac8c', paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat1, TABUA_CINZA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'balde-goteira'], [-1, -1, 'vaso-grande']]),
      c('corredor', corr1, TABUA_CINZA, [[0, 0, 'vaso-grande'], [-1, 0, 'balde-goteira'], [4, 0, 'lamparina-pendurada'], [26, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vaso-grande'], [20, 1, 'passadeira']]),
    ],
    [
      {
        quem: 'JÚLIA, A DAS COLCHAS',
        porta: 'corredor',
        comodos: [
          c('sala da Júlia', salaJulia, TABUA_CLARA, [[0, 0, 'fogareiro'], [2, 0, 'tear'], [-1, 0, 'novelos'], [-1, 2, 'cesto-roupa', 'oeste'], [2, 3, 'mesa-costura'], [2, 4, 'banco', 'norte'], [-1, -1, 'roca']]),
          c('quarto da Júlia', quartoJulia, TABUA_CLARA, [[0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [3, 0, 'comoda'], [-1, 0, 'vaso-grande'], [3, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-2, -1, 'estante']]),
        ],
      },
      {
        quem: 'DONA ZENA',
        porta: 'patamar da escada',
        comodos: [
          c('casa da dona Zena', zena, TABUA_RUIVA, [
            [-1, 0, 'cama'], [-2, 0, 'castical'], [-1, 2, 'bau-remendado', 'oeste'], [0, 0, 'pilha-lenha'], [1, 0, 'fogareiro'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'cesto-legumes'], [-1, -1, 'larario'],
          ]),
        ],
      },
      {
        quem: 'OS QUATRO IRMÃOS',
        porta: 'corredor',
        comodos: [
          c('sala dos irmãos', salaIrmaos, TABUA_ESCURA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-1, 0, 'cesto-paes'], [-1, 2, 'despensa', 'oeste'], [3, 2, 'banco'], [3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'], [0, -1, 'barril'], [-1, -1, 'balde-agua'],
          ]),
          c('quarto dos irmãos', quartoIrmaos, TABUA_ESCURA, [
            [0, 0, 'beliche'], [1, 0, 'beliche'], [-2, 0, 'comoda'], [3, 2, 'banco'], [3, 3, 'mesa-dados'], [3, 4, 'banco', 'norte'], [0, -1, 'bau-remendado'], [-1, -2, 'cama'],
          ]),
        ],
      },
      {
        quem: '(A CASA SEM PORTA)',
        comodos: [
          c('casa sem porta', semPorta, PEDRA, [
            [0, 0, 'cama-palha'], [-1, 0, 'cama'], [2, 0, 'lamparina-pendurada'], [-3, 0, 'tabuas-empilhadas'], [6, 2, 'banco'], [6, 3, 'mesa-familia'], [6, 4, 'banco', 'norte'],
            [0, 3, 'cesto-roupa', 'leste'], [0, -1, 'balde-goteira'], [-1, -1, 'fogareiro'],
          ]),
        ],
      },
    ],
  );

  const pat2: R = [15, 1, 22, 14];
  const corr2: R = [1, 16, 30, 18];
  const quartoRemendao: R = [1, 1, 13, 6];
  const oficinaRemendao: R = [1, 8, 13, 14];
  const nivio: R = [24, 1, 30, 7];
  const sotao: R = [24, 9, 30, 14];
  const quartoGemeas: R = [1, 20, 10, 25];
  const salaGemeas: R = [12, 20, 20, 25];
  const latrina2: R = [22, 20, 30, 25];
  const telhado = andar(
    { nome: 'o telhado remendado', w: 32, h: 27, parede: '#a07050', paredeEstilo: 'tijolo' },
    [
      c('patamar da escada', pat2, TABUA_VELHA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 4, 'banco-espera', 'leste'], [-1, 7, 'escora-viga', 'oeste'], [0, -1, 'balde-goteira'], [-1, -1, 'vaso-grande']]),
      c('corredor', corr2, TABUA_VELHA, [[0, 0, 'balde-goteira'], [-1, 0, 'vaso-grande'], [6, 0, 'lamparina-pendurada'], [12, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vasos-mudas'], [8, 1, 'passadeira']]),
      c('sótão das goteiras', sotao, TABUA, [[0, 0, 'tabuas-empilhadas'], [2, 0, 'vasos-mudas'], [-1, 0, 'balde-goteira'], [3, 2, 'balde-goteira'], [0, -1, 'escora-viga'], [-1, -1, 'baldes-cal']]),
      c('latrina do andar', latrina2, LADRILHO_AZUL, [[0, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [-1, 2, 'balde-agua'], [4, 3, 'banco-banho'], [-1, -1, 'pilha-toalhas']]),
    ],
    [
      {
        quem: 'O REMENDÃO',
        porta: 'patamar da escada',
        comodos: [
          c('oficina do remendão', oficinaRemendao, PALHA, [
            [0, 0, 'tear'], [3, 0, 'novelos'], [-2, 0, 'estante'], [4, 3, 'mesa-costura'], [4, 4, 'banco', 'norte'], [8, 3, 'mesa-costura'], [8, 4, 'banco', 'norte'], [-1, 1, 'tecidos-coloridos', 'oeste'], [0, -1, 'cesto-roupa'], [9, -1, 'roca'], [-1, -1, 'balde-goteira'],
          ]),
          c('quarto do remendão', quartoRemendao, PALHA, [[0, 0, 'cama-palha'], [2, 0, 'comoda'], [-3, 0, 'estante'], [-1, 0, 'bau-remendado'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [2, -1, 'vaso-grande'], [-3, -1, 'cesto-roupa'], [0, -1, 'balde-goteira'], [-1, -1, 'novelos']]),
        ],
      },
      {
        quem: 'NÍVIO, O AGUADEIRO',
        porta: 'patamar da escada',
        comodos: [
          c('casa do Nívio', nivio, TABUA_CINZA, [[-1, 0, 'cama'], [-1, 2, 'bau-remendado', 'oeste'], [0, 0, 'balde-agua'], [1, 0, 'barril'], [3, 0, 'fogareiro'], [3, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'balde-goteira']]),
        ],
      },
      {
        quem: 'AS GÊMEAS, LIA E LUNA',
        porta: 'corredor',
        comodos: [
          c('sala das gêmeas', salaGemeas, TABUA_CLARA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-1, 0, 'cesto-paes'], [-1, 2, 'despensa', 'oeste'], [3, 2, 'banco'], [3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'], [0, -1, 'barril'], [-1, -1, 'vaso-girassol'],
          ]),
          c('quarto das gêmeas', quartoGemeas, TABUA_CLARA, [[0, 0, 'cama'], [2, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [4, 0, 'comoda'], [-2, 0, 'espelho-bronze'], [5, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'roca']]),
        ],
      },
    ],
  );

  return predio(
    'insula-remendada',
    {
      porta: 18,
      parede: '#c8ac8c',
      escadas: [{ x: 21, y: 1, de: 0, ate: 2, tipo: 'escada-remendada' }],
      elevador: { x: 15, y: 1 },
      camas: [{ andar: 2, x: 1, y: 2 }],
      sentar: [{ andar: 0, x: 5, y: 6 }],
      mover: { 'dentro-insula-remendada': { andar: 0, x: 20, y: 22 } },
      olhar: [
        ver(0, salao, 4, 4, 'A mesa comprida do salão comum. Ela é feita de sete mesas diferentes pregadas juntas. Cada família trouxe a sua. Aqui todo mundo janta junto.'),
        ver(0, salao, 3, 0, 'Panos secando no varal de dentro: todos remendados, com pedaços de outras roupas. Uma túnica tem um pedaço de toga de senador. Ninguém sabe como.'),
        ver(0, oficina, 3, 3, 'A oficina do conserto. Aqui se conserta tudo: cadeira, panela, sandália, brinquedo. Menos a porta da frente, que ninguém consegue.'),
        ver(1, salaJulia, 2, 0, 'A casa da Júlia. Ela tece colchas com os retalhos que sobram do prédio inteiro. Cada colcha conta quem morou aqui.'),
        ver(1, quartoIrmaos, 3, 3, 'A casa dos irmãos. Dois beliches, quatro irmãos e uma espada de pau atrás da porta. Eles treinam para ser gladiadores. A mãe treina para não deixar.'),
        ver(1, semPorta, 6, 3, 'A casa sem porta. Ninguém lembra de ter visto porta aqui. Quem precisa de um lugar para dormir entra e dorme. De manhã, deixa um remendo.'),
        ver(2, sotao, 3, 2, 'O sótão tem mais balde que telhado. Quando chove, as goteiras tocam uma música diferente em cada balde.'),
        ver(2, sotao, 2, 0, 'No sótão das goteiras alguém plantou mudas para aproveitar a água que cai. As plantas cresceram melhor que em qualquer vaso de rico.'),
        ver(0, ent0, 0, 9, 'Embaixo das tábuas empilhadas, uma porta nova, pronta, com dobradiça e tudo. Riscado nela: PRESENTE PARA O PRÉDIO. QUANDO EU TIVER CORAGEM DE PENDURAR.', { escondida: true }),
        ver(0, quartoRem, -2, 0, '', {
          abrir: { titulo: 'A cômoda dos Remendos', tipo: 'gaveteiro', cor: '#6a4a30', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Agulha grossa', icone: 'mao', texto: 'Uma agulha grossa de costurar couro e lona. Aqui ela costura de tudo.' }] },
            { nome: 'gaveta do meio', itens: [{ nome: 'Retalhos', icone: 'capa', texto: 'Retalhos de todas as cores, separados por tamanho. Um deles é de seda. Ninguém sabe de onde veio.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Receita de bolo', icone: 'pagina', texto: 'A receita do bolo prometido para quem consertar a porta. Está pronta há anos. O bolo também, quase.' }] },
          ] },
        }),
        ver(2, quartoRemendao, -1, 0, '', {
          abrir: { titulo: 'O baú do remendão', tipo: 'bau', partes: [
            { nome: 'em cima', itens: [{ nome: 'Linha', icone: 'corda', texto: 'Novelos de linha de todas as cores. O remendão diz que nenhuma roupa está perdida enquanto tiver linha.' }] },
            { nome: 'no fundo', itens: [{ nome: 'Colcha velha', icone: 'capa', texto: 'Uma colcha feita com um retalho de cada morador que já passou por aqui. Tem retalho de mais de cem pessoas.' }, { nome: 'Dedal', icone: 'coroa', texto: 'Um dedal de prata, a única coisa de valor do remendão. Ele usa todo dia.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, doceria, 3, 2, 'O balcão da Bibi doceira. Bolo de mel, bolinho de figo e um bolo grande guardado embaixo de um pano. Esse é o da porta. Ninguém ganhou ainda.'),
        ver(1, zena, 3, 3, 'A mesa da dona Zena. Ela mora aqui desde antes dos remendos. Diz que o prédio era de uma cor só. Ninguém acredita.'),
        ver(2, nivio, 0, 0, 'Os baldes do Nívio, o aguadeiro. Ele sobe a água da fonte para quem mora em cima. Por isso tem os braços mais fortes do prédio.'),
        ver(2, salaGemeas, 3, 3, 'A mesa das gêmeas. Cada uma tem uma cadeira, um copo e um lado da mesa. Ninguém sabe qual é qual. Às vezes nem elas.'),
      ],
    },
    [terreo, meio, telhado],
  );
})();

// ============================================================================================================
// A ÍNSULA ESCURA (3 andares, elevador). A família do térreo saiu no meio do jantar e não voltou, e na mesma
// noite saíram outros. Embaixo a casa da família (os pratos ainda na mesa), o porteiro que sumiu e o sapateiro;
// no meio a casa vazia, a casa de quem deixa recados e o seu Lino, que ficou; em cima a viúva Cornélia, o guarda
// da noite e o sótão escuro com o esconderijo (de quem, ninguém sabe).
// ============================================================================================================
const ESCURA = (() => {
  const pat0: R = [13, 1, 20, 6];
  const ent0: R = [15, 8, 18, 22];
  const salaFamilia: R = [1, 1, 11, 8];
  const cozinha: R = [1, 10, 13, 15];
  const fundos: R = [1, 17, 13, 22];
  const porteiro: R = [22, 1, 28, 7];
  const quartoSapateiro: R = [20, 9, 28, 14];
  const sapataria: R = [20, 16, 28, 22];
  const terreo = andar(
    { nome: 'o térreo', w: 30, h: 24, parede: '#5a4e44', paredeEstilo: 'pedra' },
    [
      c('patamar da escada', pat0, PEDRA_ESCURA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'balde-agua'], [-1, -1, 'caixas-velhas']]),
      c('corredor de entrada', ent0, TERRA_ESCURA, [[-1, 0, 'velas-chao'], [0, 5, 'lamparina-pendurada', 'leste'], [0, 9, 'banco-espera', 'leste'], [0, -1, 'caixas-velhas'], [-1, -1, 'balde-goteira'], [1, 4, 'passadeira', 'leste']]),
    ],
    [
      {
        quem: 'A FAMÍLIA DO TÉRREO (SAIU)',
        porta: 'patamar da escada',
        comodos: [
          c('sala da família', salaFamilia, TABUA_ESCURA, [
            [0, 0, 'cama-abandonada'], [1, 0, 'larario'], [2, 0, 'berco-vazio'], [3, 0, 'cesto-brinquedos'], [5, 0, 'estante'], [-1, 0, 'fogareiro'],
            [4, 3, 'banco'], [4, 4, 'mesa-pratos'], [4, 5, 'banco', 'norte'], [0, -2, 'comoda'], [-1, -2, 'banco-espera'],
          ]),
          c('cozinha fria', cozinha, LADRILHO, [
            [0, 0, 'despensa'], [2, 0, 'fogao'], [-3, 0, 'prateleira-vasos'], [-1, 0, 'barril'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [0, -1, 'cesto-legumes'], [-1, -1, 'balde-agua'],
          ]),
          c('quarto dos fundos', fundos, TERRA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'cama-crianca'], [-1, 0, 'cama-abandonada'], [-3, 0, 'estante'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [2, -1, 'cesto-brinquedos'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-grande'],
          ]),
        ],
      },
      {
        quem: 'O PORTEIRO (SUMIU)',
        porta: 'patamar da escada',
        comodos: [
          c('casa do porteiro', porteiro, TABUA_CINZA, [
            [0, 0, 'caixas-recado'], [1, 0, 'caixas-recado'], [-1, 0, 'cama'], [-1, 2, 'bau-remendado', 'oeste'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'fogareiro'],
          ]),
        ],
      },
      {
        quem: 'O SAPATEIRO (SAIU)',
        porta: 'corredor de entrada',
        comodos: [
          c('sapataria', sapataria, TERRA, [
            [0, 0, 'forma-sandalias'], [-3, 0, 'estante'], [-1, 0, 'couro-rolos'], [-1, 2, 'cesto-roupa', 'oeste'], [4, 2, 'banco'], [4, 3, 'mesa-oficina'], [4, 4, 'banco', 'norte'], [0, -1, 'caixas-velhas'], [-1, -1, 'balde-agua'],
          ]),
          c('quarto do sapateiro', quartoSapateiro, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-1, 0, 'castical'], [4, 2, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-grande'],
          ]),
        ],
      },
    ],
  );

  const pat1: R = [13, 1, 20, 14];
  const corr1: R = [1, 16, 28, 18];
  const quartoVazio: R = [1, 1, 11, 6];
  const salaVazia: R = [1, 8, 11, 14];
  const salaRecado: R = [22, 1, 28, 7];
  const quartoRecado: R = [22, 9, 28, 14];
  const lino: R = [1, 20, 12, 25];
  const lavadouro: R = [14, 20, 28, 25];
  const primeiro = andar(
    { nome: 'o primeiro andar', w: 30, h: 27, parede: '#6a5a4e', paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat1, TABUA_VELHA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 5, 'balde-goteira'], [-1, 8, 'caixas-velhas'], [0, -1, 'vaso-grande'], [-1, -1, 'balde-agua']]),
      c('corredor', corr1, TABUA_VELHA, [[0, 0, 'balde-goteira'], [-1, 0, 'caixas-velhas'], [5, 0, 'lamparina-pendurada'], [22, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vaso-grande'], [10, 1, 'passadeira']]),
      c('lavadouro do andar', lavadouro, LADRILHO_AZUL, [
        [0, 0, 'latrina'], [3, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [-1, 2, 'sabao-cinza', 'oeste'], [-1, 3, 'balde-agua'], [6, 3, 'banco-banho'], [0, -1, 'pilha-toalhas'], [-1, -1, 'cesto-roupa'],
      ]),
    ],
    [
      {
        quem: '(UMA CASA VAZIA)',
        porta: 'patamar da escada',
        comodos: [
          c('sala vazia', salaVazia, PEDRA_ESCURA, [[0, 0, 'fogareiro'], [2, 0, 'prateleira-vasos'], [0, 2, 'despensa', 'leste'], [-1, 0, 'balde-goteira'], [4, 2, 'banco'], [4, 3, 'mesa-pratos'], [4, 4, 'banco', 'norte'], [1, -1, 'estante'], [-1, -1, 'cesto-roupa']]),
          c('quarto vazio', quartoVazio, PEDRA_ESCURA, [[0, 0, 'cama-abandonada'], [3, 0, 'comoda'], [-1, 0, 'cama'], [5, 3, 'mesa'], [0, -1, 'bau-remendado'], [-1, -1, 'cesto-roupa']]),
        ],
      },
      {
        quem: 'QUEM DEIXA RECADOS',
        porta: 'patamar da escada',
        comodos: [
          c('casa do recado', salaRecado, TABUA_CINZA, [[0, 0, 'fogareiro'], [2, 0, 'estante'], [-1, 0, 'cesto-roupa'], [3, 2, 'banco'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'balde-agua'], [-1, -1, 'vaso-grande']]),
          c('quarto do recado', quartoRecado, TABUA_CINZA, [[0, 0, 'beliche'], [0, 2, 'beliche'], [-1, 0, 'cama'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'bau-remendado'], [-1, -1, 'cesto-roupa']]),
        ],
      },
      {
        quem: 'SEU LINO, QUE FICOU',
        porta: 'corredor',
        comodos: [
          c('casa do seu Lino', lino, TABUA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-3, 0, 'larario'], [-1, 0, 'fogareiro'], [-1, 1, 'pilha-lenha'], [5, 3, 'mesa'], [5, 4, 'cadeira-balanco', 'norte'],
            [0, -1, 'cesto-legumes'], [-1, -1, 'gato-taberna'],
          ]),
        ],
      },
    ],
  );

  const pat2: R = [13, 1, 20, 6];
  const corr2: R = [1, 8, 28, 10];
  const cornelia: R = [1, 1, 11, 6];
  const guarda: R = [22, 1, 28, 6];
  const sotao: R = [1, 12, 13, 18];
  const esconderijo: R = [15, 12, 28, 18];
  const ultimo = andar(
    { nome: 'o último andar', w: 30, h: 20, parede: '#4a3e34', paredeEstilo: 'madeira' },
    [
      c('patamar da escada', pat2, TABUA_ESCURA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'velas-chao'], [-1, -1, 'caixas-velhas']]),
      c('corredor', corr2, TABUA_ESCURA, [[0, 0, 'caixas-velhas'], [-1, 0, 'balde-goteira'], [3, 0, 'lamparina-pendurada'], [24, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vaso-grande'], [18, 1, 'passadeira']]),
    ],
    [
      {
        quem: 'A VIÚVA CORNÉLIA',
        porta: 'patamar da escada',
        comodos: [
          c('casa da viúva Cornélia', cornelia, TABUA_RUIVA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'larario'], [4, 0, 'comoda'], [-1, 0, 'fogareiro'], [5, 3, 'mesa'], [5, 4, 'cadeira-balanco', 'norte'], [0, -1, 'cesto-roupa'], [3, -1, 'roca'], [-1, -1, 'pilha-lenha'],
          ]),
        ],
      },
      {
        quem: 'MÁRIO, O GUARDA DA NOITE',
        porta: 'patamar da escada',
        comodos: [
          c('casa do guarda', guarda, TABUA_CINZA, [[0, 0, 'comoda'], [-1, 0, 'catre-guarda'], [-1, 2, 'bau-remendado', 'oeste'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'balde-agua'], [-1, -1, 'fogareiro']]),
        ],
      },
      {
        quem: 'NINGUÉM SABE',
        porta: 'corredor',
        comodos: [
          c('sótão escuro', sotao, TABUA_ESCURA, [
            [0, 0, 'sacos-grao'], [2, 0, 'tabuas-empilhadas'], [-1, 0, 'castical'], [0, 3, 'cama-palha'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [0, -1, 'bau-pecas'], [3, -1, 'estante'], [7, -1, 'tabuas-empilhadas'], [-1, 1, 'estante', 'oeste'], [-1, -1, 'velas-chao'],
          ]),
          c('esconderijo', esconderijo, TERRA_ESCURA, [
            [0, 0, 'lanterna-fossor'], [3, 0, 'mapa-galerias'], [5, 0, 'cesto-esquecidos'], [-3, 0, 'estante'], [-1, 0, 'catre'], [6, 2, 'banco'], [6, 3, 'mesa'], [6, 4, 'banco', 'norte'],
            [-1, 3, 'sacos-grao', 'oeste'], [9, -1, 'tabuas-empilhadas'], [0, -1, 'sacos-grao'], [-1, -1, 'velas-chao'],
          ]),
        ],
      },
    ],
  );

  return predio(
    'insula-escura',
    {
      porta: 16,
      parede: '#8a7a6a',
      escadas: [{ x: 19, y: 1, de: 0, ate: 2 }],
      elevador: { x: 13, y: 1 },
      camas: [{ andar: 2, x: 28, y: 13 }],
      sentar: [{ andar: 0, x: 5, y: 6 }],
      mover: { 'dentro-insula-escura': { andar: 0, x: 5, y: 5 } },
      olhar: [
        ver(0, salaFamilia, 2, 0, 'Um berço vazio, com um paninho dobrado dentro. Alguém dobrou com muito cuidado antes de sair. Ou alguém veio dobrar depois.'),
        ver(0, salaFamilia, 1, 0, 'O altarzinho da família, sem vela. Só os bonequinhos de barro, todos virados para a porta, como se esperassem alguém entrar.'),
        ver(0, cozinha, 2, 0, 'A cozinha fria. A panela ainda no fogão apagado, com a colher dentro. A comida virou pedra.'),
        ver(0, ent0, 1, 4, 'A entrada está escura até de dia. Dá para ouvir a rua lá fora, bem baixinho, como se a Baixada falasse de outro lugar.'),
        ver(1, salaRecado, 3, 3, 'Na casa do recado, alguém riscou na mesa com faca: ESTAMOS BEM. NÃO PROCUREM. E embaixo, com outra letra: PROCUREM.'),
        ver(1, salaVazia, 4, 3, 'A outra casa vazia. A mesma mesa posta, os mesmos pratos. Duas famílias saíram na mesma noite.'),
        ver(2, sotao, -1, 0, 'Um castiçal com a vela gasta até o fim. Alguém ficou aqui em cima muito tempo, no escuro, esperando a hora de sair.'),
        ver(2, esconderijo, 3, 0, 'O mapa das galerias embaixo de Roma, desenhado a carvão. Uma seta sai daqui, desce até o esgoto e vai longe. No fim da seta: ONDE A LEI NÃO OLHA.'),
        ver(2, esconderijo, 5, 0, 'No fundo do cesto, embaixo de tudo, uma sandália de criança e um bilhete: VOLTO PARA BUSCAR. O bilhete é recente.', { escondida: true }),
        ver(0, salaFamilia, 5, 0, '', {
          abrir: { titulo: 'A estante da família', tipo: 'estante', cor: '#4a3a2e', partes: [
            { nome: 'em cima', itens: [{ nome: 'Livro sem capa', icone: 'livro', texto: 'Um livro com a capa arrancada. Dentro, perguntas e mais perguntas, todas sublinhadas. Foi por isso, talvez.' }] },
            { nome: 'no meio', itens: [{ nome: 'Livro de figuras', icone: 'livro', texto: 'Um livro de figuras para criança, com um cavalinho em cada página. O cavalinho da última página ficou sem pintar.' }] },
            { nome: 'embaixo', itens: [] },
          ] },
        }),
        ver(0, fundos, 0, 2, '', {
          abrir: { titulo: 'O baú dos fundos', tipo: 'bau', partes: [
            { nome: 'em cima', itens: [{ nome: 'Roupa de inverno', icone: 'capa', texto: 'Roupas de frio, todas deixadas. Saíram com pressa, no calor, e não pensaram no inverno.' }] },
            { nome: 'no fundo', itens: [{ nome: 'Aviso da Lei', icone: 'aviso', texto: 'Um aviso da Lei com um nome desta casa. Embaixo, a data. Foi o dia do jantar.' }] },
          ] },
        }),
        ver(2, sotao, 0, -1, '', {
          abrir: { titulo: 'A caixa do sótão', tipo: 'bau', cor: '#3a2e24', partes: [
            { nome: 'em cima', itens: [{ nome: 'Lanterna', icone: 'lanterna', texto: 'Uma lanterna pequena, de quem precisa andar no escuro sem ser visto.' }, { nome: 'Corda', icone: 'corda', texto: 'Uma corda com nós a cada palmo, para descer por um buraco.' }] },
            { nome: 'no fundo', itens: [{ nome: 'Estrela de barro', icone: 'estrela', texto: 'Uma estrelinha de barro furada no meio, igual às que aparecem riscadas pela cidade.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, porteiro, 0, 0, 'As caixinhas de recado do porteiro. Todas cheias, ninguém veio buscar. A do térreo tem um recado só, dobrado em quatro, com a letra de criança.'),
        ver(0, sapataria, 4, 3, 'A mesa do sapateiro. Uma sandália pela metade, a agulha ainda enfiada no couro. Ele ia terminar depois do jantar.'),
        ver(1, lino, 5, 3, 'O seu Lino ficou. Ele diz que alguém tem que acender a lamparina do corredor, para quem voltar achar o caminho.'),
        ver(2, guarda, 3, 3, 'O Mário guarda a rua de noite e dorme de dia. Na mesa dele, um bilhete: NÃO BATA. SE BATER, BATA BAIXINHO.'),
      ],
    },
    [terreo, primeiro, ultimo],
  );
})();

// ============================================================================================================
// A ÍNSULA DOS VARAIS (3 andares, elevador). Roupa pendurada em tudo. Embaixo a avó do tear, o Tácito pescador,
// o seu Oto da fruta e o varal coberto, onde todo mundo almoça no domingo; no meio a família grande (os
// meninos, as meninas e a sala da mesa enorme), a dona Délia parteira e a sala de brincar; em cima a Rufina
// lavadeira, o seu Sílvio (velho soldado), a Bia padeira e a sala dos varais.
// ============================================================================================================
const VARAIS = (() => {
  const pat0: R = [11, 1, 18, 6];
  const ent0: R = [11, 8, 14, 23];
  const avo: R = [1, 1, 9, 8];
  const salaTacito: R = [1, 10, 9, 15];
  const quartoTacito: R = [1, 17, 9, 23];
  const varal0: R = [20, 1, 30, 9];
  const casaOto: R = [16, 11, 30, 16];
  const frutaria: R = [16, 18, 30, 23];
  const terreo = andar(
    { nome: 'o pátio dos varais', w: 32, h: 25, parede: '#c8a880', paredeEstilo: 'tijolo' },
    [
      c('patamar da escada', pat0, TABUA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [5, -1, 'cesto-roupa'], [-1, -1, 'vasos-mudas']]),
      c('corredor de entrada', ent0, XADREZ_VERMELHO, [[-1, 0, 'vaso-grande'], [-1, 5, 'lamparina-pendurada', 'oeste'], [0, 9, 'cesto-roupa'], [0, -1, 'balde-agua'], [-1, -1, 'vaso-grande'], [1, 4, 'passadeira', 'leste']]),
      c('varal coberto', varal0, TERRA, [
        [2, 0, 'panos-secando'], [4, 0, 'panos-secando'], [-2, 0, 'tanque-lavar'], [-1, 4, 'sabao-cinza', 'oeste'], [5, 3, 'banco'], [5, 4, 'mesa-familia'], [5, 5, 'banco', 'norte'],
        [0, -1, 'cesto-roupa'], [2, -1, 'prensa-roupa', 'norte'], [4, -1, 'vasos-mudas'], [-1, -1, 'pilha-toalhas'],
      ]),
    ],
    [
      {
        quem: 'A AVÓ',
        porta: 'patamar da escada',
        comodos: [
          c('quarto da avó', avo, TABUA_RUIVA, [
            [0, 0, 'cama'], [0, 3, 'bau-remendado', 'leste'], [2, 0, 'larario'], [4, 0, 'tear'], [-2, 0, 'comoda'], [4, 4, 'mesa'], [4, 5, 'cadeira-balanco', 'norte'], [0, -1, 'cesto-roupa'], [-2, -1, 'pilha-lenha'], [-1, -1, 'fogareiro'],
          ]),
        ],
      },
      {
        quem: 'TÁCITO, O PESCADOR',
        porta: 'corredor de entrada',
        comodos: [
          c('sala do Tácito', salaTacito, TABUA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [-3, 0, 'prateleira-vasos'], [-1, 0, 'cesto-peixe'], [3, 2, 'banco'], [3, 3, 'mesa-familia'], [3, 4, 'banco', 'norte'], [0, -1, 'barril'], [-1, -1, 'cesto-redes'],
          ]),
          c('quarto do Tácito', quartoTacito, TABUA, [[0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [-2, 0, 'comoda'], [-1, 2, 'estante', 'oeste'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-grande']]),
        ],
      },
      {
        quem: 'SEU OTO, O DA FRUTA',
        porta: 'corredor de entrada',
        comodos: [
          c('banca de frutas', frutaria, LADRILHO, [
            [0, 0, 'cesto-uvas'], [1, 0, 'cesto-legumes'], [2, 0, 'cesto-trigo'], [3, 0, 'cesto-paes'], [-1, 2, 'cesto-uvas', 'oeste'], [2, -1, 'barril'], [-3, 0, 'prateleira-vasos'], [-1, 0, 'barril'], [5, 3, 'balcao', 'leste'], [6, 4, 'banco', 'oeste'], [0, -1, 'sacos-grao'], [-1, -1, 'cesto-legumes'],
          ]),
          c('casa do seu Oto', casaOto, TABUA_CLARA, [
            [0, 0, 'cama-grande'], [2, 0, 'comoda'], [-3, 0, 'larario'], [-1, 0, 'fogareiro'], [-1, 1, 'pilha-lenha'], [0, 3, 'bau-remendado', 'leste'], [6, 1, 'banco'], [6, 2, 'mesa-familia'], [6, 3, 'banco', 'norte'],
            [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol'],
          ]),
        ],
      },
    ],
  );

  const pat1: R = [11, 1, 18, 6];
  const corr1: R = [1, 8, 30, 10];
  const delia: R = [1, 1, 9, 6];
  const brincar: R = [20, 1, 30, 6];
  const meninos: R = [1, 12, 8, 18];
  const salaFamilia: R = [10, 12, 18, 18];
  const meninas: R = [20, 12, 30, 18];
  const meio = andar(
    { nome: 'o andar das crianças', w: 32, h: 20, parede: '#dcc4a0', paredeEstilo: 'reboco' },
    [
      c('patamar da escada', pat1, TABUA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, -1, 'vaso-grande'], [-1, -1, 'cesto-brinquedos']]),
      c('corredor', corr1, TABUA, [[0, 0, 'vaso-grande'], [-1, 0, 'balde-agua'], [4, 0, 'lamparina-pendurada'], [20, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vasos-mudas'], [20, 1, 'passadeira']]),
      c('sala de brincar', brincar, MOSAICO, [
        [0, 0, 'pilha-almofadas'], [2, 0, 'caixa-musica'], [4, 0, 'cesto-brinquedos'], [-2, 0, 'estante'], [5, 2, 'banco'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [0, -1, 'vaso-grande'],
      ]),
    ],
    [
      {
        quem: 'A FAMÍLIA GRANDE',
        porta: 'corredor',
        comodos: [
          c('sala da família grande', salaFamilia, TABUA_CLARA, [
            [0, 0, 'fogao'], [2, 0, 'cesto-paes'], [-2, 0, 'despensa'], [4, 2, 'banco'], [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [0, -1, 'bercinho'], [-1, -1, 'larario'],
          ]),
          c('quarto dos meninos', meninos, TABUA_VELHA, [[0, 0, 'beliche'], [1, 0, 'beliche'], [-2, 0, 'comoda'], [3, 3, 'mesa'], [3, 4, 'banco', 'norte'], [0, -1, 'bau-remendado'], [-1, -1, 'cesto-brinquedos']]),
          c('quarto das meninas', meninas, LADRILHO_FLOR, [
            [0, 0, 'comoda'], [2, 0, 'espelho-bronze'], [-2, 0, 'beliche'], [-1, 0, 'beliche'], [5, 3, 'mesa'], [5, 4, 'banco', 'norte'], [0, -1, 'cesto-brinquedos'], [-1, -1, 'bau-remendado'],
          ]),
        ],
      },
      {
        quem: 'DONA DÉLIA, A PARTEIRA',
        porta: 'patamar da escada',
        comodos: [
          c('casa da dona Délia', delia, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-2, 0, 'pilha-lenha'], [-1, 0, 'fogareiro'], [4, 3, 'mesa'], [4, 4, 'banco', 'norte'], [0, -1, 'cesto-ervas'], [-1, -1, 'pilha-toalhas'],
          ]),
        ],
      },
    ],
  );

  const pat2: R = [11, 1, 18, 14];
  const corr2: R = [1, 16, 30, 18];
  const casaRufina: R = [1, 8, 9, 14];
  const varalRufina: R = [1, 1, 9, 6];
  const silvio: R = [20, 1, 30, 7];
  const salaVarais: R = [20, 9, 30, 14];
  const quartoBia: R = [1, 20, 10, 25];
  const salaBia: R = [12, 20, 20, 25];
  const latrina2: R = [22, 20, 30, 25];
  const ultimo = andar(
    { nome: 'o terraço dos varais', w: 32, h: 27, parede: '#c8bca8', paredeEstilo: 'pedra' },
    [
      c('patamar da escada', pat2, TABUA, [[3, 0, 'quadro-moradores'], [4, 0, 'lamparina-pendurada'], [0, 4, 'banco-espera', 'leste'], [-1, 7, 'pilha-toalhas', 'oeste'], [0, -1, 'vasos-mudas'], [-1, -1, 'cesto-roupa']]),
      c('corredor', corr2, TABUA, [[0, 0, 'vaso-grande'], [-1, 0, 'balde-agua'], [6, 0, 'lamparina-pendurada'], [18, 0, 'lamparina-pendurada'], [0, 2, 'banco'], [-1, 2, 'vasos-mudas'], [8, 1, 'passadeira']]),
      c('sala dos varais', salaVarais, PEDRA, [
        [0, 0, 'panos-secando'], [2, 0, 'panos-secando'], [-2, 0, 'tanque-lavar'], [-1, 2, 'cesto-roupa', 'oeste'], [4, 2, 'mesa-flores'], [4, 3, 'banco', 'norte'], [0, -1, 'vaso-oliveira'], [-1, -1, 'regador-mudas'],
      ]),
      c('latrina do andar', latrina2, LADRILHO_AZUL, [[0, 0, 'latrina'], [-2, 0, 'tanque-lavar'], [0, 2, 'bacia-barbeiro'], [0, 3, 'ganchos-toalha', 'leste'], [-1, 2, 'balde-agua'], [4, 3, 'banco-banho'], [-1, -1, 'pilha-toalhas']]),
    ],
    [
      {
        quem: 'RUFINA, A LAVADEIRA',
        porta: 'patamar da escada',
        comodos: [
          c('casa da Rufina', casaRufina, TABUA_CLARA, [
            [0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-1, 0, 'fogareiro'], [-1, 1, 'pilha-lenha'], [4, 4, 'mesa'], [4, 5, 'banco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol'],
          ]),
          c('varal da Rufina', varalRufina, PEDRA, [
            [0, 0, 'tanque-lavar'], [3, 0, 'panos-secando'], [5, 0, 'panos-secando'], [-1, 0, 'cesto-roupa'], [-1, 2, 'sabao-cinza', 'oeste'], [4, 3, 'prensa-roupa'], [0, -1, 'balde-agua'], [-1, -1, 'pilha-toalhas'],
          ]),
        ],
      },
      {
        quem: 'SEU SÍLVIO, VELHO SOLDADO',
        porta: 'patamar da escada',
        comodos: [
          c('casa do seu Sílvio', silvio, TABUA_ESCURA, [
            [0, 0, 'fogareiro'], [1, 0, 'pilha-lenha'], [3, 0, 'estante'], [6, 0, 'larario'], [-1, 0, 'cama'], [-1, 2, 'bau-viajante', 'oeste'], [5, 3, 'mesa'], [5, 4, 'cadeira-balanco', 'norte'], [0, -1, 'cesto-roupa'], [-1, -1, 'braseiro'],
          ]),
        ],
      },
      {
        quem: 'BIA, A PADEIRA',
        porta: 'corredor',
        comodos: [
          c('forno da Bia', salaBia, TABUA, [
            [0, 0, 'forno-pequeno-barro'], [2, 0, 'pilha-lenha'], [-1, 0, 'cesto-paes'], [-1, 2, 'despensa', 'oeste'], [4, 2, 'banco'], [4, 3, 'mesa-familia'], [4, 4, 'banco', 'norte'], [0, -1, 'sacos-grao'], [-1, -1, 'barril'],
          ]),
          c('quarto da Bia', quartoBia, TABUA_CLARA, [[0, 0, 'cama'], [0, 2, 'bau-remendado', 'leste'], [2, 0, 'comoda'], [-2, 0, 'espelho-bronze'], [5, 3, 'mesa'], [0, -1, 'cesto-roupa'], [-1, -1, 'vaso-girassol']]),
        ],
      },
    ],
  );

  return predio(
    'insula-varais',
    {
      porta: 12,
      parede: '#dcc4a0',
      escadas: [{ x: 17, y: 1, de: 0, ate: 2 }],
      elevador: { x: 11, y: 1 },
      camas: [{ andar: 0, x: 1, y: 2 }],
      sentar: [{ andar: 0, x: 25, y: 6 }, { andar: 2, x: 25, y: 5 }],
      mover: { 'dentro-insula-varais': { andar: 0, x: 11, y: 17 } },
      olhar: [
        ver(0, varal0, 4, 0, 'Os lençóis do varal coberto, pendurados de parede a parede. Andar aqui é como andar dentro de uma nuvem que cheira a sabão.'),
        ver(0, varal0, 5, 4, 'A mesa do varal coberto, onde as famílias almoçam juntas no domingo. Cada uma traz um prato. Sempre sobra, e a sobra vai para a Ínsula Remendada.'),
        ver(0, avo, 4, 0, 'O quarto da avó. Ela tece no tear o dia inteiro e sabe o nome de todas as crianças do prédio. São vinte e três.'),
        ver(1, salaFamilia, 4, 3, 'A casa da família grande: duas caminhas em cada quarto, um bercinho na sala e uma mãe que não dorme. O pai trabalha no cais e só volta no fim de semana.'),
        ver(1, meninos, 3, 3, 'O quarto dos meninos. Na parede, uma estrela pintada e um nome: o de um gladiador de verdade, que eles viram na arena.'),
        ver(1, meninas, 5, 3, 'O quarto das meninas. Na parede, um desenho de três lutadores enfrentando um gigante de bronze. As meninas desenharam elas mesmas na plateia, torcendo.'),
        ver(1, brincar, 2, 0, 'A sala de brincar. A caixinha de música toca uma canção que a avó ensinou. Quando acaba, as crianças dão corda de novo. E de novo.'),
        ver(2, salaVarais, 4, 2, 'A sala dos varais. Da janela se vê o bairro inteiro com roupa pendurada, como bandeiras. Cada família tem as suas cores.'),
        ver(2, varalRufina, -1, 0, 'No fundo do cesto de roupa, uma túnica pequenininha com uma estrela bordada no peito e o nome bordado: AINDA VAI SERVIR.', { escondida: true }),
        ver(1, meninas, 0, 0, '', {
          abrir: { titulo: 'A cômoda das meninas', tipo: 'gaveteiro', cor: '#c88a6a', partes: [
            { nome: 'gaveta de cima', itens: [{ nome: 'Fitas', icone: 'etiqueta', texto: 'Fitas de cabelo de todas as cores, emboladas. Ninguém sabe qual é de quem. Todo dia tem briga.' }] },
            { nome: 'gaveta do meio', itens: [{ nome: 'Boneca de pano', icone: 'boneco', texto: 'Uma boneca de pano vestida de gladiadora, com um escudinho de casca de noz.' }] },
            { nome: 'gaveta de baixo', itens: [{ nome: 'Diário', icone: 'livro', texto: 'Um diário com cadeado de barbante. Na capa: NÃO LEIA. Na primeira página: EU DISSE PARA NÃO LER.' }] },
          ] },
        }),
        ver(1, meninos, 0, -1, '', {
          abrir: { titulo: 'O baú dos meninos', tipo: 'bau', partes: [
            { nome: 'em cima', itens: [{ nome: 'Espada de pau', icone: 'gladio', texto: 'Uma espada de madeira, lascada de tanto treino contra a parede.' }, { nome: 'Bola de pano', icone: 'pedra', texto: 'Uma bola de pano costurada pela avó. Já foi costurada quatro vezes.' }] },
            { nome: 'no fundo', itens: [{ nome: 'Gladiador sem cabeça', icone: 'boneco', texto: 'A cabeça do gladiador de barro do cesto lá de baixo! Estava aqui o tempo todo. Ninguém confessa.' }] },
          ] },
        }),
        // ---- as falas novas (RASCUNHO)
        ver(0, salaTacito, -1, 0, 'O cesto de peixe do Tácito. Ele sai antes do sol e volta com o cesto cheio. O prédio inteiro sabe que dia ele pescou pouco: o cheiro é menor.'),
        ver(0, frutaria, 5, 3, 'O balcão do seu Oto. Uva, figo, maçã. Quem é criança e mora no prédio ganha uma fruta por dia. Ele anota numa tabuinha para não dar duas.'),
        ver(2, casaRufina, 4, 4, 'A mesa da Rufina, a lavadeira. As mãos dela vivem enrugadas de água. Ela diz que lava a roupa da Baixada inteira e que a mais suja é sempre a dos gladiadores.'),
        ver(2, silvio, 5, 3, 'O seu Sílvio foi soldado em terra longe. Na mesa ele desenha com o dedo, na poeira, o caminho que fez a pé. É muito longe.'),
        ver(2, salaBia, 4, 3, 'A mesa da Bia, a padeira. Ela acorda no escuro para o pão estar quente quando o prédio acordar. O cheiro sobe pela escada e acorda todo mundo.'),
      ],
    },
    [terreo, meio, ultimo],
  );
})();

export const PLANTAS_APARTAMENTOS: Record<string, Planta> = {
  'insula-pombos': POMBOS,
  'insula-rachada': RACHADA,
  'insula-flores': FLORES,
  'insula-remendada': REMENDADA,
  'insula-escura': ESCURA,
  'insula-varais': VARAIS,
};
/** Os apartamentos de cada andar de cada prédio (quem mora e os cômodos). */
export const APARTAMENTOS_DOS_PREDIOS = APTOS;
