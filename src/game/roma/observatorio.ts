import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * O MONTE DO OBSERVATÓRIO (Lote 9 da Roma nova, 04/12/2026, noite). O morro alto ao norte do Fórum,
 * onde fica o OBSERVATÓRIO do Ato 1 (o Eclipse): a torre com a cúpula que se vê de qualquer lugar.
 * Sobe pela escadaria de pedra que sai da ponta leste da rua da Biblioteca, no Campo de Marte. Lá:
 * - embaixo, o Jardim das Estrelas: a esfera armilar, as lunetas públicas (tampadas pela Lei), os
 *   bancos de quem vem olhar o céu e os caminhos de pedra clara;
 * - em cima, o terraço com as constelações gravadas no chão e a fileira do alto: a oficina de lentes, o
 *   Observatório (a torre e a cúpula, com o telescópio grande dentro), a casa do Lumen e a casa dos
 *   mapas do céu.
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira do alto (a frente na linha 14, o terraço embaixo).
const A = { y: 8, h: 6, alto: 2 };

export const OBSERVATORIO: Predio[] = [
  { id: 'oficina-lentes', nome: 'Lentes do Pólio', x: 76, w: 9, ...A, tipo: 'casa', jeito: 'oficina-lentes', telhado: '#5a6a7a', parede: '#dcd4c4', porta: 80 },
  { id: 'observatorio', nome: 'O Observatório', x: 87, w: 18, y: 4, h: 10, alto: 4, tipo: 'pequeno', jeito: 'observatorio', inteiro: true, telhado: '#3a4a6a', parede: '#e8e2d4', porta: 95 },
  { id: 'casa-lumen', nome: 'Casa do Lumen', x: 107, w: 8, ...A, tipo: 'casa', jeito: 'casa-lumen', telhado: '#7a6a9a', parede: '#e4dccc', porta: 110 },
  { id: 'mapas-ceu', nome: 'Mapas do Céu da Urânia', x: 117, w: 8, ...A, tipo: 'casa', jeito: 'mapas-ceu', telhado: '#2a3a5a', parede: '#d0ccc0', porta: 120 },
];

/** A escadaria, o terraço e o jardim (antes dos prédios). */
export function montarObservatorio(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a escadaria que sobe da rua da Biblioteca (sai da ponta leste) até o jardim
  R(67, 40, 70, 42, RUA.ESCADA_MONTE);
  R(68, 22, 70, 39, RUA.ESCADA_MONTE);
  // o Jardim das Estrelas: grama, com os caminhos de pedra clara em cruz
  R(71, 20, 126, 37, RUA.GRAMA);
  R(71, 28, 126, 29, RUA.TERRACO);
  R(97, 20, 98, 37, RUA.TERRACO);
  R(68, 20, 70, 21, RUA.TERRACO);
  // o terraço do alto, com as constelações gravadas, na frente da fileira dos prédios
  R(68, 14, 126, 19, RUA.TERRACO);
  // os becos entre os prédios
  R(85, 10, 86, 13, RUA.TERRACO);
  R(115, 10, 116, 13, RUA.TERRACO);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_OBSERVATORIO: Record<string, [number, number, TipoMovel][]> = {
  'oficina-lentes': [[0, 0, 'roda-polir'], [1, 0, 'roda-polir'], [5, 0, 'lentes-prateleira'], [6, 0, 'lentes-prateleira'], [5, 2, 'bancada-lentes']],
  // igual à cena dos atos (e mais fundo por fora): as cartas de constelação e o mapa redondo na parede de
  // tijolo azul, a estante com a vela, a janela da noite, o planetário de latão no meio com os anéis gravados
  // no chão, o telescópio dourado em cima das engrenagens, o castiçal e a mesinha das velas
  observatorio: [
    [0, 0, 'carta-constelacao'], [1, 0, 'astrolabio-parede'], [2, 0, 'carta-constelacao'], [3, 0, 'estante-astro'], [5, 0, 'carta-constelacao'], [7, 0, 'astrolabio-parede'],
    [9, 0, 'carta-constelacao'], [11, 0, 'janela-noite'], [12, 0, 'janela-noite'], [13, 0, 'carta-constelacao'], [14, 0, 'carta-constelacao'], [15, 0, 'escada-cupula'],
    [0, 2, 'estante-astro'], [0, 3, 'estante-astro'], [7, 3, 'planetario'], [13, 3, 'telescopio-dourado'],
    [2, 5, 'castical'], [12, 6, 'castical'], [14, 6, 'mesa-astronomo'], [15, 6, 'mesa-astronomo'],
    [0, 7, 'globo-celeste'], [15, 4, 'ampulheta-grande'],
  ],
  'casa-lumen': [[0, 0, 'cama-lumen'], [3, 0, 'estante-cadernos'], [4, 0, 'estante-cadernos'], [4, 2, 'lampada-azul']],
  'mapas-ceu': [[0, 0, 'mapa-estrelas'], [1, 0, 'mapa-estrelas'], [4, 0, 'compassos'], [4, 2, 'mesa-desenho-ceu']],
};

/** O chão de dentro de cada prédio do Monte do Observatório (nenhum repete o par de cores de outro). */
export const PISOS_OBSERVATORIO: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'oficina-lentes': { tipo: 'tabuas', cor: '#a88a68', cor2: '#86684a' },
  observatorio: { tipo: 'pedra', cor: '#34406a', cor2: '#222a48' },
  'casa-lumen': { tipo: 'ladrilho', cor: '#8a7aa8', cor2: '#6e5e8c' },
  'mapas-ceu': { tipo: 'xadrez', cor: '#2a3a5a', cor2: '#d0ccc0' },
};

/** O que olhar dentro de cada prédio do Monte do Observatório (rascunho). [dx, dy, texto] */
export const OLHAR_OBSERVATORIO: Record<string, [number, number, string]> = {
  'oficina-lentes': [5, 2, 'Lentes de todos os tamanhos. A maior está guardada num pano: "para quando a Lei deixar olhar de perto de novo".'],
  observatorio: [13, 3, 'O telescópio dourado, apontado para o lugar onde o Sol sumiu no dia do Eclipse. Ninguém teve coragem de mudar a direção dele.'],
  'casa-lumen': [4, 2, 'Uma lamparina azul que nunca apaga. Do lado, os cadernos do Lumen: em cada página, a mesma estrela, noite após noite. Ela está chegando mais perto.'],
  'mapas-ceu': [4, 2, 'O mapa do céu que a Urânia está desenhando. Tem uma constelação nova, que ela inventou: três estrelas juntas. Embaixo: OS TRÊS.'],
};

export const ENFEITES_OBSERVATORIO: Enfeite[] = [
  // a escadaria
  { id: 'cipreste-escada-1', tipo: 'cipreste', x: 71, y: 38 },
  { id: 'lampiao-escada', tipo: 'lampiao', x: 71, y: 31 },
  { id: 'cipreste-escada-2', tipo: 'cipreste', x: 71, y: 24 },
  // o Jardim das Estrelas
  { id: 'esfera-armilar', tipo: 'esfera-armilar', x: 96, y: 26 },
  { id: 'luneta-1', tipo: 'luneta-publica', x: 80, y: 27 },
  { id: 'luneta-2', tipo: 'luneta-publica', x: 114, y: 27 },
  { id: 'banco-estrelas-1', tipo: 'banco', x: 86, y: 30 },
  { id: 'banco-estrelas-2', tipo: 'banco', x: 106, y: 30 },
  { id: 'pinheiro-estrelas-1', tipo: 'pinheiro', x: 76, y: 35 },
  { id: 'pinheiro-estrelas-2', tipo: 'pinheiro', x: 120, y: 35 },
  { id: 'cipreste-estrelas', tipo: 'cipreste', x: 125, y: 22 },
  { id: 'vaso-estrelas', tipo: 'vaso', x: 90, y: 22 },
  // o terraço
  { id: 'lampiao-terraco-1', tipo: 'lampiao', x: 86, y: 14 },
  { id: 'lampiao-terraco-2', tipo: 'lampiao', x: 106, y: 14 },
  { id: 'vaso-lumen', tipo: 'vaso', x: 116, y: 15 },
  // 07/12/2026 (bairros fracos com mais detalhe): o jardim lá em cima ganha o relógio de sol, a fonte, as
  // pérgolas, mais árvores e vasos; o terraço, mais vasos e um lampião
  { id: 'relogio-sol-estrelas', tipo: 'relogio-sol', x: 84, y: 23 },
  { id: 'loureiro-estrelas-1', tipo: 'loureiro', x: 75, y: 22 },
  { id: 'cipreste-estrelas-2', tipo: 'cipreste', x: 93, y: 24 },
  { id: 'fonte-estrelas', tipo: 'fonte', x: 108, y: 23 },
  { id: 'loureiro-estrelas-2', tipo: 'loureiro', x: 120, y: 22 },
  { id: 'pergola-estrelas-1', tipo: 'pergola', x: 80, y: 33 },
  { id: 'cipreste-estrelas-3', tipo: 'cipreste', x: 92, y: 36 },
  { id: 'vaso-estrelas-2', tipo: 'vaso', x: 72, y: 30 },
  { id: 'pergola-estrelas-2', tipo: 'pergola', x: 110, y: 33 },
  { id: 'loureiro-estrelas-3', tipo: 'loureiro', x: 102, y: 36 },
  { id: 'vaso-estrelas-3', tipo: 'vaso', x: 125, y: 30 },
  { id: 'vaso-terraco-1', tipo: 'vaso', x: 76, y: 18 },
  { id: 'vaso-terraco-2', tipo: 'vaso', x: 124, y: 18 },
  { id: 'lampiao-terraco-3', tipo: 'lampiao', x: 100, y: 18 },
];

/** Onde cada enfeite novo do Observatório fica sólido (o criarRoma chama). */
export function enfeiteDoObservatorio(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'esfera-armilar') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'luneta-publica') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
}

export const PESSOAS_OBSERVATORIO: PessoaRoma[] = [
  {
    id: 'polio', nome: 'Pólio, o polidor de lentes', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[77, 15], [84, 15]],
    falas: [
      { quem: 'feirante', texto: 'Uma lente boa leva um mês de polimento. Um mês de areia fina e paciência. A Lei leva um dia para proibir.' },
      { quem: 'feirante', texto: 'Eu ainda faço lentes. Para óculos, eu digo. Ninguém pergunta por que os meus óculos enxergam a lua.' },
    ],
  },
  {
    id: 'urania', nome: 'Urânia, a desenhista do céu', quem: 'povo', andar: 'rua', pausa: 5500, velocidade: 0.45,
    rota: [[118, 16], [124, 16]],
    falas: [
      { quem: 'povo', texto: 'Eu desenho o céu como ele é, não como a Lei diz que ele é. A Lei diz que as estrelas não mudam. Elas mudam.' },
      { quem: 'povo', texto: 'Inventei uma constelação nova. Três estrelas juntas, uma de cada cor. Ainda não sei o nome. Sei de quem é.', emocao: 'pensando' },
    ],
  },
  {
    id: 'teodoro', nome: 'Teodoro, o velho astrônomo', quem: 'arquivista', andar: 'rua', pausa: 7000, velocidade: 0.3,
    rota: [[92, 16], [100, 16]],
    falas: [
      { quem: 'arquivista', texto: 'Eu estava aqui no dia do Eclipse. O Sol sumiu e todo mundo ficou quieto. Foi a primeira vez em anos que Roma inteira olhou para o mesmo lugar.' },
      { quem: 'arquivista', texto: 'O céu é a única coisa que o Censor não consegue raspar. Ele tentou. Mandou proibir olhar para cima. Ninguém conseguiu obedecer.' },
    ],
  },
  {
    id: 'livio-luneta', nome: 'Lívio, o menino da luneta', quem: 'crianca', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[79, 29], [88, 29]],
    falas: [
      { quem: 'crianca', texto: 'As lunetas do jardim estão tampadas. Mas se você olhar pelo buraquinho do lado da tampa, dá para ver um pedacinho da lua!' },
      { quem: 'crianca', texto: 'Quando eu crescer, vou contar todas as estrelas. Já contei até cento e doze. Depois perdi a conta e comecei de novo.' },
    ],
  },
  {
    id: 'gaia-jardim', nome: 'Gaia, a jardineira do monte', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[99, 34], [112, 34]], // 10/12: uma linha abaixo (antes passava por dentro da pérgola)
    falas: [
      { quem: 'povo', texto: 'Eu planto flores que só abrem de noite. Assim o jardim das estrelas fica bonito na hora certa.' },
      { quem: 'povo', texto: 'Os astrônomos dizem que as plantas não sabem a hora. Mas elas sabem. Quem não sabe é a gente.' },
    ],
  },
  {
    id: 'galba-torre', nome: 'Galba, o guarda da torre', quem: 'guarda', andar: 'rua', pausa: 6000, velocidade: 0.45,
    rota: [[69, 21], [69, 26]],
    falas: [
      { quem: 'guarda', texto: 'Eu guardo a escadaria do Observatório. A ordem é: ninguém sobe para olhar o céu. Mas a escada é pública, então eu deixo subir para olhar o chão.' },
      { quem: 'guarda', texto: 'De noite, eu também olho para cima. Ninguém guarda o guarda.' },
    ],
  },
];

export const COISAS_OBSERVATORIO: CoisaRoma[] = [
  { id: 'torre-observatorio', andar: 'rua', x: 95, y: 15, falas: [{ quem: 'narrador', texto: 'A torre do Observatório, com a cúpula que abre ao meio. A fresta está fechada desde o Eclipse. Alguém pendurou um sino pequeno na trava, para saber se alguém tentar abrir.' }] },
  { id: 'constelacoes', andar: 'rua', x: 102, y: 18, falas: [{ quem: 'narrador', texto: 'As constelações gravadas no chão do terraço. Alguém riscou uma nova, bem pequena, num canto: três pontinhos juntos.' }] },
  { id: 'esfera', andar: 'rua', x: 96, y: 27, falas: [{ quem: 'narrador', texto: 'A esfera armilar de bronze: os anéis do céu, um dentro do outro. Ela ainda gira, se a gente empurrar devagar. Range um pouco, como quem resmunga.' }] },
  { id: 'luneta-tampada', andar: 'rua', x: 80, y: 28, falas: [{ quem: 'narrador', texto: 'Uma luneta pública, tampada com uma placa de chumbo: "OLHAR DE PERTO É PERGUNTAR". Do lado da tampa, um furinho do tamanho de um olho.' }] },
];
