import type { Comodo, Planta } from './plantas';
import type { TipoMovel } from './romaNova';
import type { Frente } from './tamanhoMovel';

/**
 * AS PLANTAS NOVAS DOS BAIRROS A 10 (14/12/2026): o Tabulário e o Observatório viram bairros de verdade.
 * - o DEPÓSITO DOS REGISTROS, atrás do Tabulário: onde as tábuas velhas esperam o forno (e viram tábua nova);
 * - o POSTO DA GUARDA DO TABULÁRIO, na esquina do rio: quem chega de barco é anotado aqui;
 * - a CASA DOS ASTRÔNOMOS, no jardim do Observatório: o Teodoro e os aprendizes, que dormem de dia;
 * - a SALA DOS MAPAS DO CÉU, do outro lado do jardim: os mapas grandes, pendurados, para quem vem olhar.
 * Do jeito das casas grandes: corredor largo, portas de 2, cômodo com espaço, um tapete por cômodo, nada de
 * livro na oficina. As falas são RASCUNHO para o Lucas reescrever.
 *
 * Os móveis são escritos contados do canto do cômodo: [dx, dy, tipo] ou [dx, dy, tipo, frente]. O dx negativo
 * conta da parede da direita (-1 é a última coluna) e o dy negativo da parede de baixo (-1 é a última linha).
 */

type R = [number, number, number, number];
type M = [number, number, TipoMovel] | [number, number, TipoMovel, Frente];
type Piso = Comodo['piso'];

const em = (r: R, dx: number, dy: number): [number, number] => [dx < 0 ? r[2] + 1 + dx : r[0] + dx, dy < 0 ? r[3] + 1 + dy : r[1] + dy];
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
const olhe = (andar: number, r: R, dx: number, dy: number, texto: string) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y, texto };
};
const lugar = (andar: number, r: R, dx: number, dy: number) => {
  const [x, y] = em(r, dx, dy);
  return { andar, x, y };
};

const PEDRA_CINZA = { tipo: 'pedra' as const, cor: '#8a8680', cor2: '#64605a' };
const TERRA_FORNO = { tipo: 'terra' as const, cor: '#5a4a3e', cor2: '#3a2e26' };
const TABUA_ARQUIVO = { tipo: 'tabuas' as const, cor: '#7a6a58', cor2: '#5a4c3e' };
const PEDRA_POSTO = { tipo: 'pedra' as const, cor: '#9a8a78', cor2: '#7a6a58' };
const TABUA_POSTO = { tipo: 'tabuas' as const, cor: '#8a6a4a', cor2: '#6a4c32' };
const TERRA_CELA = { tipo: 'terra' as const, cor: '#6a5e50', cor2: '#4a4036' };
const LADRILHO_NOITE = { tipo: 'ladrilho' as const, cor: '#3a4468', cor2: '#d8d0b8' };
const TABUA_ASTRO = { tipo: 'tabuas' as const, cor: '#9a8466', cor2: '#6a5a44' };
const LADRILHO_COZINHA = { tipo: 'ladrilho' as const, cor: '#c8885a', cor2: '#e8d8b8' };
const MARMORE_MAPAS = { tipo: 'marmore' as const, cor: '#ece6d8', cor2: '#3a4a7a' };
const XADREZ_MAPAS = { tipo: 'xadrez' as const, cor: '#1e2a4a', cor2: '#c8c0a8' };

// ---------------------------------------------------------------- o Depósito dos Registros
const DR = {
  arquivo: [1, 1, 12, 8] as R,
  forno: [14, 1, 20, 8] as R,
  receber: [1, 10, 20, 16] as R,
};
const DEPOSITO_REGISTROS: Planta = {
  porta: 10,
  parede: '#b8b0a0',
  paredeEstilo: 'pedra',
  andares: [
    {
      nome: 'o depósito dos registros',
      w: 22,
      h: 18,
      larguraDasPortas: 2,
      comodos: [
        // 0: o arquivo das tábuas velhas: os armários de bronze, a mesa onde se confere cada uma antes do forno
        comodo('arquivo das tábuas velhas', DR.arquivo, TABUA_ARQUIVO, [
          [0, 0, 'armario-leis'], [2, 0, 'armario-leis'], [8, 0, 'armario-leis'], [10, 0, 'armario-leis'],
          [0, 3, 'estante-tabuinhas', 'leste'], [-1, 3, 'lampiao-escrivao'],
          [3, 3, 'mesa-registro'], [3, 4, 'banco', 'norte'],
          [0, -1, 'caixote-livros', 'norte'], [3, -1, 'caixas-velhas', 'norte'], [-1, -1, 'castical'],
        ]),
        // 1: a sala do forno: onde o bronze das tábuas derrete e vira tábua nova
        comodo('sala do forno das tábuas', DR.forno, TERRA_FORNO, [
          [0, 0, 'forno-fundicao'], [3, 0, 'cadinho'], [-1, 0, 'pilha-lenha'],
          [-1, 3, 'tabuas-empilhadas', 'oeste'],
          [3, 4, 'mesa-raspar'],
          [0, -1, 'balde-tempera', 'norte'], [-1, -1, 'carvao-bronze'],
        ], { paredeEstilo: 'pedra', parede: '#6a5e54' }),
        // 2: a sala de receber: o balcão onde as tábuas chegam do Tabulário, a balança, a fila do banco
        comodo('sala de receber', DR.receber, PEDRA_CINZA, [
          [0, 0, 'arquivo-processos'], [3, 0, 'balanca-lei'], [8, 0, 'lista-na-parede'], [11, 0, 'estante-tabuinhas'], [13, 0, 'arquivo-gaveteiro'], [-2, 0, 'estante-tabuinhas'],
          [-1, 1, 'balde-agua'],
          [0, 3, 'tabuas-empilhadas', 'leste'], [-1, 3, 'caixas-velhas'],
          [8, 3, 'balcao'], [9, 2, 'banco', 'sul'],
          [0, -1, 'banco-espera', 'norte'], [-3, -1, 'cesto-penas', 'norte'], [-1, -1, 'vaso-grande'],
        ]),
      ],
      // o forno só abre para a sala de receber (ninguém leva tábua do arquivo direto para o fogo)
      semPorta: [[0, 1]],
    },
  ],
  olhar: [
    olhe(0, DR.forno, 3, 4, 'A mesa de raspar: cada tábua que chega é raspada antes do forno, para ninguém ler o que estava escrito. A raspa vira um pozinho brilhante, que alguém varre para um potinho. Por que guardar o pó?'),
    olhe(0, DR.receber, 8, 3, 'O livro do balcão: TÁBUAS RECEBIDAS PARA DERRETER. Cada linha é um nome. Algumas linhas têm um risquinho do lado, a lápis, bem fraco. Do jeito de quem marca o que quer salvar.'),
    olhe(0, DR.arquivo, 3, 3, 'Uma tábua de bronze em cima da mesa, esperando conferência: REGISTRO DE MÁQUINAS. NÚMERO 7. APAGADA POR PERGUNTAR. Alguém começou a raspar, e parou na metade.'),
  ],
  sentar: [lugar(0, DR.arquivo, 3, 4)],
};

// ---------------------------------------------------------------- o Posto da Guarda do Tabulário
const PG = {
  quarto: [1, 1, 6, 3] as R,
  cela: [8, 1, 12, 3] as R,
  guarda: [1, 5, 12, 10] as R,
};
const POSTO_GUARDA_TABULARIO: Planta = {
  porta: 6,
  parede: '#c8b49a',
  paredeEstilo: 'pedra',
  andares: [
    {
      nome: 'o posto da guarda',
      w: 14,
      h: 12,
      larguraDasPortas: 2,
      comodos: [
        // 0: o quarto dos guardas: dois catres (um de dia, um de noite)
        comodo('quarto dos guardas', PG.quarto, TABUA_POSTO, [[0, 0, 'catre-guarda'], [3, 0, 'catre-guarda'], [-1, 0, 'bau-viajante']]),
        // 1: a cela de espera: quem chega pelo rio sem nome passa a noite aqui
        comodo('cela de espera', PG.cela, TERRA_CELA, [[0, 0, 'catre'], [-1, 0, 'balde-agua']], { paredeEstilo: 'pedra', parede: '#7a6e62' }),
        // 2: a sala da guarda: a mesa do registro dos barcos, as lanças, o escudo
        comodo('sala da guarda', PG.guarda, PEDRA_POSTO, [
          [0, 0, 'suporte-lancas'], [5, 0, 'arquivo-processos'], [-1, 0, 'escudo-guarda'],
          [0, 3, 'balde-agua-guarda', 'leste'], [-1, 3, 'chaves-quartos', 'oeste'],
          [5, 2, 'mesa-registro'], [5, 3, 'banco', 'norte'],
          [0, -1, 'barril'], [3, -1, 'banco-espera', 'norte'], [-1, -1, 'lanterna-reserva'],
        ]),
      ],
      semPorta: [[0, 1]],
    },
  ],
  olhar: [
    olhe(0, PG.guarda, 5, 2, 'O registro dos barcos: nome do barco, carga, hora. Uma linha de ontem: BARCO SEM NOME. CARGA: UMA CAIXA LACRADA. DESTINO: A OFICINA FECHADA. Assinatura: um risco.'),
  ],
  camas: [lugar(0, PG.quarto, 0, 1)],
  sentar: [lugar(0, PG.guarda, 5, 3)],
};

// ---------------------------------------------------------------- a Casa dos Astrônomos
const CA = {
  aprendizes: [1, 1, 9, 11] as R,
  cozinha: [11, 1, 16, 11] as R,
  teodoro: [18, 1, 22, 11] as R,
  calculos: [1, 13, 22, 20] as R,
};
const CASA_ASTRONOMOS: Planta = {
  porta: 12,
  parede: '#e6dcc6',
  paredeEstilo: 'reboco',
  andares: [
    {
      nome: 'a casa dos astrônomos',
      w: 24,
      h: 22,
      larguraDasPortas: 2,
      comodos: [
        // 0: o quarto dos aprendizes (dormem de dia, de janela fechada)
        comodo('quarto dos aprendizes', CA.aprendizes, TABUA_ASTRO, [
          [0, 0, 'beliche'], [3, 0, 'beliche'], [6, 0, 'beliche'], [-1, 0, 'bau-viajante'],
          [0, 4, 'comoda', 'leste'], [-1, 4, 'cesto-roupa'], [-1, 7, 'estante-cadernos', 'oeste'],
          [3, 5, 'mesa'], [3, 6, 'banco', 'norte'],
          [0, -1, 'caixa-lembrancas', 'norte'], [-1, -1, 'castical'],
        ]),
        // 1: a cozinha (o café da manhã é na hora do jantar)
        comodo('cozinha', CA.cozinha, LADRILHO_COZINHA, [
          [0, 0, 'fogao'], [3, 0, 'panelas-penduradas'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'tanque-agua', 'leste'], [-1, 3, 'despensa', 'oeste'],
          [2, 6, 'mesa-massa'], [2, 7, 'banco', 'norte'],
          [0, -1, 'sacos-farinha', 'norte'], [-1, -1, 'barril'],
        ], { paredeEstilo: 'azulejo', parede: '#e8e0cc' }),
        // 2: o quarto do Teodoro, o velho astrônomo
        comodo('quarto do Teodoro', CA.teodoro, TABUA_ASTRO, [
          [0, 0, 'cama-grande'], [-1, 0, 'castical'],
          [0, 4, 'estante-astro', 'leste'], [-1, 4, 'mesa-astronomo', 'oeste'],
          [2, 8, 'cadeira-balanco'],
          [0, -1, 'comoda', 'norte'], [-1, -1, 'vaso-grande'],
        ]),
        // 3: a sala dos cálculos: as mesas de conta, os cadernos de cada noite, a lousa
        comodo('sala dos cálculos', CA.calculos, LADRILHO_NOITE, [
          [0, 0, 'estante-astro'], [2, 0, 'mapa-estrelas'], [6, 0, 'estante-astro'], [8, 0, 'carta-constelacao'], [10, 0, 'astrolabio-parede'], [14, 0, 'estante-astro'], [16, 0, 'estante-cadernos'], [-1, 0, 'globo-celeste'],
          [0, 3, 'ampulheta-grande', 'leste'], [-1, 3, 'abaco', 'oeste'], [0, 5, 'pilha-mapas', 'leste'], [-1, 5, 'telescopio-pequeno', 'oeste'],
          [6, 3, 'mesa-calculos'], [6, 4, 'banco', 'norte'], [13, 3, 'mesa-astronomo'], [13, 4, 'banco', 'norte'], [17, 3, 'cesto-penas'],
          [0, -1, 'cesto-estrelas', 'norte'], [3, -1, 'banco-espera', 'norte'], [-4, -1, 'castical'], [-1, -1, 'vaso-grande'],
        ], { paredeEstilo: 'afresco', parede: '#dcd4c0' }),
      ],
      // os quartos e a cozinha só abrem para a sala dos cálculos
      semPorta: [[0, 1], [1, 2]],
    },
  ],
  olhar: [
    olhe(0, CA.calculos, 6, 3, 'As contas da noite: a posição de cada estrela, hora por hora. Numa coluna, três estrelas que andam juntas, sempre juntas, e cada noite um pouco mais para cima do Coliseu.'),
    olhe(0, CA.teodoro, -1, 4, 'O caderno do Teodoro, aberto no dia do Eclipse: "O Sol sumiu às onze. Roma ficou quieta. Pela primeira vez em anos, todo mundo olhou para o mesmo lugar. Eu vi um menino apontar e perguntar POR QUÊ. Ninguém mandou ele calar."'),
  ],
  camas: [lugar(0, CA.teodoro, 0, 1)],
  sentar: [lugar(0, CA.calculos, 6, 4)],
};

// ---------------------------------------------------------------- o Salão das Estrelas
const SE = {
  desenho: [1, 1, 11, 5] as R,
  rolos: [13, 1, 24, 5] as R,
  salao: [1, 7, 24, 16] as R,
};
const SALAO_ESTRELAS: Planta = {
  porta: 13,
  parede: '#ece6d8',
  paredeEstilo: 'afresco',
  andares: [
    {
      nome: 'o salão das estrelas',
      w: 26,
      h: 18,
      larguraDasPortas: 2,
      comodos: [
        // 0: a sala de desenho: onde os mapas são copiados (a Urânia desenha aqui de dia)
        comodo('sala de desenho', SE.desenho, TABUA_ASTRO, [
          [0, 0, 'mesa-desenho-ceu'], [3, 0, 'compassos'], [5, 0, 'potes-tinta'], [-2, 0, 'estante-astro'],
          [4, 2, 'mesa-pintura'], [4, 3, 'banco', 'norte'],
          [0, -1, 'cesto-penas', 'norte'], [-1, -1, 'castical'],
        ]),
        // 1: o depósito dos rolos: os mapas velhos, enrolados
        comodo('depósito dos rolos', SE.rolos, XADREZ_MAPAS, [
          [0, 0, 'estante-astro'], [3, 0, 'pilha-mapas'], [5, 0, 'rolos-pergaminho'], [8, 0, 'estante-astro'], [-1, 0, 'bau-viajante'],
          [5, 2, 'mesa-copiar'],
          [0, -1, 'caixote-livros', 'norte'], [-1, -1, 'caixas-velhas', 'norte'],
        ]),
        // 2: o salão dos mapas: os mapas grandes pendurados, a mesa do mapa no meio, o planetário
        comodo('salão dos mapas', SE.salao, MARMORE_MAPAS, [
          [0, 0, 'mapa-estrelas'], [2, 0, 'carta-constelacao'], [4, 0, 'astrolabio-parede'], [9, 0, 'mapa-estrelas'], [11, 0, 'carta-constelacao'], [13, 0, 'estante-astro'], [-5, 0, 'mapa-estrelas'], [-3, 0, 'carta-constelacao'], [-1, 0, 'globo-celeste'],
          [0, 3, 'pilha-mapas', 'leste'], [0, 5, 'estante-astro', 'leste'], [0, 7, 'pilha-mapas', 'leste'],
          [-1, 3, 'telescopio-pequeno', 'oeste'], [-1, 5, 'cesto-estrelas', 'oeste'], [-1, 7, 'estante-astro', 'oeste'],
          [4, 4, 'globo-celeste'], [8, 3, 'banco', 'sul'], [8, 4, 'mesa-mapa'], [14, 4, 'planetario'], [19, 4, 'mesa-desenho-ceu'], [19, 5, 'banco', 'norte'], [12, 6, 'banco-comprido'],
          [0, -1, 'banco-marmore', 'norte'], [5, -1, 'vaso-grande'], [9, -1, 'lupa-pe', 'norte'], [15, -1, 'castical'], [17, -1, 'vaso-grande'], [-2, -1, 'banco-marmore', 'norte'],
        ], { paredeEstilo: 'afresco', parede: '#2a3a5a' }),
      ],
      semPorta: [[0, 1]],
    },
  ],
  olhar: [
    olhe(0, SE.salao, 8, 4, 'O mapa grande do céu, feito antes da Lei. Cada estrela tem um nome escrito à mão. Uma delas, bem em cima do Coliseu, tem o nome raspado. Os velhos chamam ela de Pergunta.'),
    olhe(0, SE.desenho, 0, 0, 'O mapa novo da Urânia, quase pronto. Falta uma página no meio: o pedaço do céu em cima do Coliseu. No lugar, um bilhete: "o vento levou. de novo."'),
  ],
  sentar: [lugar(0, SE.salao, 19, 5)],
};

// ---------------------------------------------------------------- a Oficina do Vapor (Bairro das Máquinas)
const OV = {
  quarto: [1, 1, 7, 4] as R,
  pecas: [9, 1, 16, 4] as R,
  oficina: [1, 6, 16, 12] as R,
};
const TERRA_VAPOR = { tipo: 'terra' as const, cor: '#7a6a5a', cor2: '#5a4a3e' };
const TABUA_EOLIA = { tipo: 'tabuas' as const, cor: '#8a7058', cor2: '#6a523e' };
const PEDRA_PECAS = { tipo: 'pedra' as const, cor: '#7e7a72', cor2: '#5e5a54' };
const OFICINA_VAPOR: Planta = {
  porta: 9,
  parede: '#a87a5a',
  paredeEstilo: 'tijolo',
  andares: [
    {
      nome: 'a oficina do vapor',
      w: 18,
      h: 14,
      larguraDasPortas: 2,
      comodos: [
        // 0: o quarto da Eólia (dorme do lado da oficina, para ouvir se a caldeira chiar)
        comodo('quarto da Eólia', OV.quarto, TABUA_EOLIA, [[0, 0, 'catre'], [3, 0, 'mesa'], [-1, 0, 'bau-viajante'], [-1, -1, 'castical']]),
        // 1: as peças: o que ela compra do Ferrúcio (canos, engrenagens, válvulas), separado por tamanho
        comodo('sala das peças', OV.pecas, PEDRA_PECAS, [
          [0, 0, 'pilha-canos'], [3, 0, 'engrenagens-caixa'], [-1, 0, 'caixa-dentes'],
          [3, 2, 'mesa-engrenagens'],
          [0, -1, 'caixas-velhas', 'norte'], [-1, -1, 'caixa-parafusos', 'norte'],
        ]),
        // 2: a oficina: a fornalha e o fole, a eolípila grande no meio, a bancada das válvulas
        comodo('oficina do vapor', OV.oficina, TERRA_VAPOR, [
          [0, 0, 'canos-na-parede'], [5, 0, 'forno-pedra'], [7, 0, 'fole-grande'], [13, 0, 'quadro-engrenagens'], [-1, 0, 'pilha-lenha'],
          [0, 3, 'balde-agua', 'leste'], [-1, 3, 'barril', 'oeste'],
          [5, 2, 'eolipila'], [11, 3, 'bancada-engrenagens'], [11, 4, 'banco', 'norte'],
          [0, -1, 'caldeirao', 'norte'], [3, -1, 'barril'], [-1, -1, 'engrenagens-caixa', 'norte'],
        ], { paredeEstilo: 'tijolo', parede: '#8a5a3e' }),
      ],
      semPorta: [[0, 1]],
    },
  ],
  olhar: [
    olhe(0, OV.oficina, 5, 2, 'A eolípila grande: o caldeirão no fogo, os dois canos e a bola de bronze com os bicos tortos. Quando a água ferve, a bola gira sozinha, chiando. A Eólia diz que é só um brinquedo. Do lado, um desenho dela: a mesma bola, presa numa roda, puxando uma carroça.'),
    olhe(0, OV.oficina, 11, 3, 'As válvulas da Eólia, cada uma de um tamanho. Uma etiqueta: "PARA A CALDEIRA GRANDE. A LEI DIZ QUE NÃO PODE TER CALDEIRA GRANDE. ENTÃO ESTA É PARA UMA PEQUENA, MUITO FORTE."'),
  ],
  camas: [lugar(0, OV.quarto, 0, 1)],
  sentar: [lugar(0, OV.oficina, 11, 4)],
};

export const PLANTAS_BAIRROS_C: Record<string, Planta> = {
  'oficina-vapor': OFICINA_VAPOR,
  'deposito-registros': DEPOSITO_REGISTROS,
  'posto-guarda-tabulario': POSTO_GUARDA_TABULARIO,
  'casa-astronomos': CASA_ASTRONOMOS,
  'salao-estrelas': SALAO_ESTRELAS,
};
