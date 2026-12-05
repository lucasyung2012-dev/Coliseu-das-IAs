import { RUA, SALA, criarGrade, retangulo, type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type SalaRoma, type TipoMovel } from './romaNova';

/**
 * O MONTE PALATINO (Lote 5 da Roma nova, 04/12/2026, noite). O morro dos palácios, ao sul do Fórum. Sobe
 * pela escadaria larga de mármore que sai do canto leste da praça. Lá em cima:
 * - a rua de cascalho branco (o Clivo), com o Templo de Apolo no meio da fileira de cima, de telhado
 *   dourado, a praça de mosaico de sóis na frente e o tripé com a chama;
 * - a casa dos áugures (leem o voo dos pássaros), a casa da Sibila (os relógios de água que ela conserta),
 *   o viveiro do palácio e a escola de música de Apolo;
 * - na fileira de baixo, a casa dos afrescos, as cozinhas do palácio, a guarita, o jardineiro, as velas
 *   votivas, os ex-votos de barro e as termas do palácio;
 * - embaixo, o jardim do Estádio (um campo comprido de grama com loureiros, a pérgola e o relógio de sol);
 * - por baixo do templo, a sala do Oráculo de Bronze (onde o Helios conversa com a Sibila no Cap. 5).
 *
 * Do jeito de sempre: tudo junto, ninguém passa por trás dos prédios, toda porta é de verdade, cada
 * prédio, pessoa, móvel e chão com o seu jeito. Todas as falas são RASCUNHO para o Lucas reescrever.
 */

// A fileira de cima (a frente na linha 100) e a de baixo (a frente na linha 112).
const A = { y: 95, h: 6, alto: 2 };
const B = { y: 107, h: 6, alto: 2 };

export const PALATINO: Predio[] = [
  // ---- a fileira de cima (a do templo)
  {
    id: 'augures', nome: 'Casa dos Áugures', x: 69, w: 8, ...A, tipo: 'casa', jeito: 'augures', telhado: '#7a5a6a', parede: '#e0d6c4', porta: 72,
  },
  { id: 'templo-apolo', nome: 'Templo de Apolo', x: 79, w: 16, ...A, tipo: 'pequeno', jeito: 'templo-apolo', telhado: '#d8a830', parede: '#f4eee0', porta: 86 },
  { id: 'casa-sibila', nome: 'Casa da Sibila', x: 97, w: 8, ...A, tipo: 'casa', jeito: 'casa-sibila', telhado: '#4a5a7a', parede: '#d8d4c8', porta: 100 },
  { id: 'viveiro', nome: 'Viveiro do Palácio', x: 105, w: 8, ...A, tipo: 'casa', jeito: 'viveiro', telhado: '#5a7a4a', parede: '#e8e0c8', porta: 108 },
  { id: 'escola-musica', nome: 'Escola de Música de Apolo', x: 115, w: 10, ...A, tipo: 'casa', jeito: 'escola-musica', telhado: '#8a4a3a', parede: '#f0e4cc', porta: 119 },
  // ---- a fileira de baixo (a do palácio)
  { id: 'afrescos', nome: 'Casa dos Afrescos', x: 69, w: 10, ...B, tipo: 'casa', jeito: 'afrescos', telhado: '#9a4a3a', parede: '#c84a3a', porta: 73 },
  { id: 'cozinha-palacio', nome: 'Cozinhas do Palácio', x: 79, w: 8, ...B, tipo: 'casa', jeito: 'cozinha-palacio', telhado: '#7a5040', parede: '#d4bc98', porta: 82 },
  { id: 'guarita', nome: 'Guarita do Palácio', x: 89, w: 6, ...B, tipo: 'casa', jeito: 'guarita', telhado: '#5a5a62', parede: '#a8a090', porta: 91 },
  { id: 'jardineiro', nome: 'Casa do Jardineiro', x: 95, w: 7, ...B, tipo: 'casa', jeito: 'jardineiro', telhado: '#6a5a3a', parede: '#d8cca8', porta: 98 },
  { id: 'velas', nome: 'Velas da Lucina', x: 102, w: 6, ...B, tipo: 'casa', jeito: 'velas', telhado: '#a8603a', parede: '#ecdcc0', porta: 104 },
  { id: 'ex-votos', nome: 'Ex-votos do Rufião', x: 110, w: 6, ...B, tipo: 'casa', jeito: 'ex-votos', telhado: '#a86a4a', parede: '#dcc8a8', porta: 112 },
  { id: 'termas-palatino', nome: 'Termas do Palácio', x: 116, w: 10, ...B, tipo: 'casa', jeito: 'termas-palatino', telhado: '#6a7a84', parede: '#ece8dc', porta: 120 },
];

/** As ruas, os becos, a praça de Apolo e o jardim do Estádio (antes dos prédios). */
export function montarPalatino(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a escadaria que sobe do canto leste do Fórum (o jardim de Vesta ganha a cerca de baixo)
  R(68, 89, 107, 89, RUA.SEBE);
  R(109, 79, 114, 89, RUA.SUBIDA);
  // o Clivo: a rua de cima, de cascalho branco
  R(69, 90, 125, 92, RUA.CASCALHO);
  // os becos entre os prédios de cima e entre os de baixo
  for (const x of [77, 95, 113]) R(x, 93, x + 1, 100, RUA.CASCALHO);
  for (const x of [87, 108]) R(x, 105, x + 1, 112, RUA.CASCALHO);
  // a rua do templo, com a praça de mosaico de sóis na frente dele
  R(69, 101, 125, 104, RUA.CASCALHO);
  R(79, 101, 94, 104, RUA.MOSAICO);
  // a rua do palácio
  R(69, 113, 125, 115, RUA.CASCALHO);
  // o jardim do Estádio: grama comprida, com dois caminhos de cascalho que se cruzam
  R(69, 116, 125, 123, RUA.GRAMA);
  R(69, 119, 125, 119, RUA.CASCALHO);
  R(97, 116, 98, 123, RUA.CASCALHO);
  // dentro do templo, no fundo: a escada que desce para o Oráculo
  R(92, 96, 92, 96, RUA.ESCADARIA);
}

/** Os móveis de dentro (contados do canto de dentro de cada prédio; a coluna da porta fica livre). */
export const DENTRO_PALATINO: Record<string, [number, number, TipoMovel][]> = {
  augures: [[0, 0, 'gaiola-galinhas'], [1, 0, 'gaiola-galinhas'], [5, 0, 'lituo'], [4, 2, 'mesa-augurio'], [5, 2, 'mesa-augurio']],
  'templo-apolo': [[3, 0, 'estatua-apolo'], [9, 0, 'lira-dourada'], [5, 2, 'tripe-oraculo'], [0, 0, 'incensario'], [13, 0, 'incensario'], [0, 3, 'incensario'], [13, 3, 'incensario']],
  'casa-sibila': [[0, 0, 'relogio-agua'], [1, 0, 'relogio-agua'], [4, 0, 'mesa-engrenagens'], [5, 0, 'mesa-engrenagens'], [5, 3, 'clepsidra-quebrada']],
  viveiro: [[0, 0, 'gaiola-grande'], [1, 0, 'gaiola-grande'], [4, 0, 'poleiro'], [5, 2, 'poleiro'], [0, 3, 'bebedouro-aves']],
  'escola-musica': [[0, 0, 'harpa'], [2, 0, 'estante-flautas'], [6, 0, 'tambores-musica'], [7, 0, 'tambores-musica'], [6, 3, 'harpa']],
  afrescos: [[0, 0, 'afresco'], [1, 0, 'afresco'], [5, 0, 'afresco'], [6, 0, 'afresco'], [1, 2, 'diva'], [7, 3, 'potes-tinta']],
  'cozinha-palacio': [[0, 0, 'grelha'], [1, 0, 'grelha'], [4, 2, 'mesa-banquete'], [5, 2, 'mesa-banquete'], [5, 0, 'anforas-garum']],
  guarita: [[0, 0, 'suporte-lancas'], [3, 0, 'catre'], [3, 2, 'mesa-dados']],
  jardineiro: [[0, 0, 'vasos-mudas'], [1, 0, 'vasos-mudas'], [4, 0, 'ferramentas-jardim'], [4, 2, 'regador-mudas']],
  velas: [[0, 0, 'prateleira-velas'], [3, 0, 'prateleira-velas'], [3, 2, 'cesto-oferendas']],
  'ex-votos': [[0, 0, 'prateleira-exvotos'], [3, 0, 'prateleira-exvotos'], [3, 2, 'mesa-barro']],
  'termas-palatino': [[0, 0, 'banheira-marmore'], [1, 0, 'banheira-marmore'], [2, 0, 'banheira-marmore'], [6, 0, 'estatua-ninfa'], [7, 3, 'jarros-oleo'], [0, 3, 'jarros-oleo']],
};

/** O chão de dentro de cada prédio do Palatino (nenhum repete o par de cores de outro). */
export const PISOS_PALATINO: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  augures: { tipo: 'pedra', cor: '#9a8e7e', cor2: '#7a6e60' },
  'templo-apolo': { tipo: 'marmore', cor: '#f6f0e2', cor2: '#d8b048' },
  'casa-sibila': { tipo: 'ladrilho', cor: '#5a6a8a', cor2: '#4a5a78' },
  viveiro: { tipo: 'palha', cor: '#c8b070', cor2: '#a89050' },
  'escola-musica': { tipo: 'tabuas', cor: '#b08458', cor2: '#8a6440' },
  afrescos: { tipo: 'mosaico', cor: '#ece0c8', cor2: '#2a2a2a' },
  'cozinha-palacio': { tipo: 'terra', cor: '#6a5440', cor2: '#4e3e2e' },
  guarita: { tipo: 'pedra', cor: '#6e6a64', cor2: '#56524c' },
  jardineiro: { tipo: 'terra', cor: '#7a6a44', cor2: '#5e5234' },
  velas: { tipo: 'ladrilho', cor: '#c8784a', cor2: '#b0663c' },
  'ex-votos': { tipo: 'tabuas', cor: '#9a7048', cor2: '#7a5434' },
  'termas-palatino': { tipo: 'xadrez', cor: '#f0ece0', cor2: '#5a8aa4' },
};

/** O que olhar dentro de cada prédio do Palatino (rascunho). [dx, dy, texto] */
export const OLHAR_PALATINO: Record<string, [number, number, string]> = {
  augures: [4, 2, 'O livro dos voos: "três corvos para a esquerda, chuva; um pombo sozinho, visita". Na última página: "o céu parou de mudar".'],
  'templo-apolo': [3, 0, 'Apolo de mármore, com a lira na mão. Alguém tirou as cordas da lira. Embaixo, na base: A MÚSICA TAMBÉM PERGUNTA.'],
  'casa-sibila': [0, 0, 'Relógios de água pingando, cada um num ritmo. Um deles está marcado com tinta: "este é o do Censor. Está adiantado".'],
  viveiro: [0, 0, 'A gaiola grande, cheia de passarinhos de todas as cores. Só um canta. Os outros olham para ele como quem aprende.'],
  'escola-musica': [2, 0, 'Flautas de todos os tamanhos. A menor tem um bilhete amarrado: "para a Eco, quando ela voltar".'],
  afrescos: [5, 0, 'O afresco mostra Roma vista de cima, com gente em todas as janelas. No meio, pintaram por cima uma parede cinza. A tinta cinza está descascando.'],
  'cozinha-palacio': [4, 2, 'A mesa do banquete posta para cem pessoas. Os pratos estão empoeirados. O palácio não dá festa desde a Lei.'],
  guarita: [3, 2, 'Dados de osso e uma tabuinha com riscos: "Severo me deve doze turnos de noite".'],
  jardineiro: [4, 2, 'O regador e as mudas de louro. Num vasinho, uma plantinha de trigo: "para o Brutus, que pediu e disse que era para um amigo".'],
  velas: [3, 2, 'O cesto das oferendas: moedas, um pente, uma sandália de criança. E um bilhete: "Apolo, devolve a voz do meu pai".'],
  'ex-votos': [3, 2, 'Pés, mãos e olhos de barro, para pedir cura. Na mesa, um que o Rufião ainda está fazendo: uma boca. Ninguém nunca pediu uma boca antes.'],
  'termas-palatino': [6, 0, 'A ninfa de mármore derrama água de um jarro. A água sai morna, cheirando a pinho. Aqui é onde os senadores fingiam que não conversavam.'],
};

export const ENFEITES_PALATINO: Enfeite[] = [
  // a subida e o Clivo
  { id: 'loureiro-subida-1', tipo: 'loureiro', x: 108, y: 82 },
  { id: 'loureiro-subida-2', tipo: 'loureiro', x: 115, y: 86 },
  { id: 'lampiao-subida', tipo: 'lampiao', x: 115, y: 80 },
  { id: 'cipreste-clivo-1', tipo: 'cipreste', x: 70, y: 90 },
  { id: 'loureiro-clivo-1', tipo: 'loureiro', x: 85, y: 90 },
  { id: 'loureiro-clivo-2', tipo: 'loureiro', x: 100, y: 90 },
  { id: 'cipreste-clivo-2', tipo: 'cipreste', x: 124, y: 90 },
  { id: 'banco-clivo', tipo: 'banco', x: 120, y: 90 },
  // a praça de Apolo
  { id: 'tripe-apolo-1', tipo: 'tripe', x: 81, y: 103 },
  { id: 'tripe-apolo-2', tipo: 'tripe', x: 92, y: 103 },
  { id: 'lampiao-templo-1', tipo: 'lampiao', x: 78, y: 104 },
  { id: 'lampiao-templo-2', tipo: 'lampiao', x: 95, y: 104 },
  { id: 'vaso-sibila', tipo: 'vaso', x: 103, y: 101 },
  { id: 'banca-flores-apolo', tipo: 'banca', x: 70, y: 103 },
  { id: 'vaso-escola', tipo: 'vaso', x: 124, y: 101 },
  // a rua do palácio
  { id: 'lampiao-palacio-1', tipo: 'lampiao', x: 86, y: 113 },
  { id: 'lampiao-palacio-2', tipo: 'lampiao', x: 109, y: 115 },
  { id: 'barris-cozinha', tipo: 'barris', x: 84, y: 115 },
  { id: 'vaso-termas', tipo: 'vaso', x: 125, y: 113 },
  // o jardim do Estádio
  { id: 'pergola-estadio', tipo: 'pergola', x: 72, y: 117 },
  { id: 'relogio-sol', tipo: 'relogio-sol', x: 97, y: 121 },
  { id: 'fonte-estadio', tipo: 'fonte', x: 110, y: 121 },
  { id: 'loureiro-estadio-1', tipo: 'loureiro', x: 80, y: 122 },
  { id: 'loureiro-estadio-2', tipo: 'loureiro', x: 89, y: 117 },
  { id: 'loureiro-estadio-3', tipo: 'loureiro', x: 104, y: 117 },
  { id: 'cipreste-estadio-1', tipo: 'cipreste', x: 118, y: 122 },
  { id: 'cipreste-estadio-2', tipo: 'cipreste', x: 123, y: 117 },
  { id: 'banco-estadio', tipo: 'banco', x: 113, y: 117 },
];

export const PASSAGENS_PALATINO: Passagem[] = [
  { id: 'descida-oraculo', tipo: 'descida', a: { andar: 'rua', x: 92, y: 96 }, b: { andar: 'sala:oraculo', x: 8, y: 7 } },
];

/** A SALA DO ORÁCULO: embaixo do templo, a fenda no chão que solta vapor, a cabeça de bronze enorme e o banco da Sibila. */
export function salaDoOraculo(): SalaRoma {
  // O ORÁCULO (igual à cena dos atos, do tamanho do templo lá em cima): a parede de tijolo escuro com o
  // friso azul e dourado, as colunas dos cantos, os nichos com as ânforas, o painel do sol no meio e as
  // duas luas, as lâmpadas de bronze penduradas que levam a luz, e o tripé com a fumaça e as velas.
  const w = 16;
  const h = 9;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  const moveis: SalaRoma['moveis'] = [
    { x: 1, y: 2, tipo: 'coluna-escura' }, { x: 2, y: 2, tipo: 'nicho-anfora' }, { x: 4, y: 2, tipo: 'painel-lua' },
    { x: 7, y: 2, tipo: 'painel-sol' }, { x: 8, y: 2, tipo: 'painel-sol' },
    { x: 11, y: 2, tipo: 'painel-lua' }, { x: 13, y: 2, tipo: 'nicho-anfora' }, { x: 14, y: 2, tipo: 'coluna-escura' },
    { x: 5, y: 3, tipo: 'lampada-bronze' }, { x: 10, y: 3, tipo: 'lampada-bronze' },
    { x: 9, y: 5, tipo: 'tripe-fumaca' },
    { x: 7, y: 6, tipo: 'velas-chao' }, { x: 11, y: 6, tipo: 'velas-chao' },
  ];
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  return { id: 'oraculo', nome: 'O Oráculo', estilo: 'oraculo', embaixo: true, w, h, grade: g, entrada: [8, 7], moveis };
}

export const PESSOAS_PALATINO: PessoaRoma[] = [
  {
    id: 'febo', nome: 'Febo, o sacerdote de Apolo', quem: 'sacerdote', andar: 'rua', pausa: 4200, velocidade: 0.5,
    rota: [[83, 102], [90, 102]],
    falas: [
      { quem: 'sacerdote', texto: 'Apolo é o deus do sol, da música e das perguntas difíceis. A Lei deixou só o sol. Diz que os outros dois davam trabalho.' },
      { quem: 'sacerdote', texto: 'Lá embaixo, no porão do templo, fica o Oráculo. Antes ele respondia. Agora ele só repete.', emocao: 'triste' },
    ],
  },
  {
    id: 'aurea', nome: 'Áurea, a áugure', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.4,
    rota: [[71, 104], [75, 104]],
    falas: [
      { quem: 'povo', texto: 'Eu leio o voo dos pássaros. Esquerda, direita, alto, baixo: cada um quer dizer uma coisa.' },
      { quem: 'povo', texto: 'Ontem um bando inteiro voou em volta do Coliseu três vezes. Em quarenta anos, eu nunca vi isso. Acho que vem coisa boa.', emocao: 'pensando' },
    ],
  },
  {
    id: 'sibila-palatino', nome: 'A Sibila', quem: 'sibila', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[99, 101], [103, 103]],
    falas: [
      { quem: 'sibila', texto: 'Cada relógio de água da cidade pinga para os olhos do Censor. Eu sei consertar. Só não sei ainda como desconsertar.' },
      { quem: 'sibila', texto: 'Se um dia você quiser saber a hora certa, venha aqui. Nos outros relógios de Roma, ela está sempre um pouco adiantada.' },
    ],
  },
  {
    id: 'calisto', nome: 'Calisto, o menino da flauta', quem: 'crianca', andar: 'rua', pausa: 2200, velocidade: 1,
    rota: [[116, 103], [123, 103], [123, 101]],
    falas: [
      { quem: 'crianca', texto: 'Eu sei tocar três músicas. Uma é proibida. Quer ouvir a proibida? É a mais bonita.' },
      { quem: 'crianca', texto: 'O mestre diz que a música é uma pergunta que ninguém consegue proibir. Porque ela não tem palavras.' },
    ],
  },
  {
    id: 'severo', nome: 'Severo, o guarda do palácio', quem: 'guarda', andar: 'rua', pausa: 5600, velocidade: 0.6,
    rota: [[90, 114], [94, 114]],
    falas: [
      { quem: 'guarda', texto: 'O palácio está fechado. O Censor não mora aqui. O Censor não mora em lugar nenhum, que eu saiba.' },
      { quem: 'guarda', texto: 'Doze turnos de noite eu devo. Doze. Por causa de um dado que caiu de pé.', emocao: 'triste' },
    ],
  },
  {
    id: 'flora', nome: 'Flora, a jardineira', quem: 'feirante', andar: 'rua', pausa: 3400, velocidade: 0.7,
    rota: [[76, 118], [92, 118], [92, 121]],
    falas: [
      { quem: 'feirante', texto: 'O louro é a planta de Apolo. Dizem que quem dorme com uma folha embaixo do travesseiro sonha com a resposta.' },
      { quem: 'feirante', texto: 'Eu planto e o Censor manda podar tudo reto. Mas planta é que nem gente: um dia cresce torto de propósito.' },
    ],
  },
  {
    id: 'apicio', nome: 'Apício, o cozinheiro do palácio', quem: 'cozinheiro', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[80, 114], [85, 114]],
    falas: [
      { quem: 'cozinheiro', texto: 'Cem pratos por dia eu cozinhava. Agora são três. Pão, sopa e pão de novo. A Lei não gosta de tempero.' },
      { quem: 'cozinheiro', texto: 'O segredo do molho é o garum. O segredo do garum eu levo para o túmulo. Ou para os Grandes Jogos, se vocês ganharem.' },
    ],
  },
  {
    id: 'lucina', nome: 'Lucina, a das velas', quem: 'feirante', andar: 'rua', pausa: 4400, velocidade: 0.55,
    rota: [[102, 114], [106, 114]],
    falas: [
      { quem: 'feirante', texto: 'Vela pequena para pedido pequeno, vela grande para pedido grande. Ontem um velho comprou todas.' },
      { quem: 'feirante', texto: 'Ele pediu uma coisa só: que alguém fizesse uma pergunta ao Censor, na frente de todo mundo.' },
    ],
  },
  {
    id: 'mirao', nome: 'Mirão, o pintor de afrescos', quem: 'copista', andar: 'rua', pausa: 3600, velocidade: 0.6,
    rota: [[70, 114], [77, 114]],
    falas: [
      { quem: 'copista', texto: 'Eu pintei a parede de dentro com Roma inteira, gente em todas as janelas. Mandaram pintar de cinza por cima.' },
      { quem: 'copista', texto: 'Usei tinta cinza da mais barata. Ela descasca rapidinho. Eu sei. Fui eu que comprei.' },
    ],
  },
  {
    id: 'cornelio', nome: 'Cornélio, o senador aposentado', quem: 'povo', andar: 'rua', pausa: 7000, velocidade: 0.35,
    rota: [[117, 114], [125, 114]],
    falas: [
      { quem: 'povo', texto: 'Eu fui senador quarenta anos. Hoje eu vou às termas e falo sozinho na água quente. É mais ou menos a mesma coisa.' },
      { quem: 'povo', texto: 'Lá do fim do jardim dá para ver o vapor das Termas. Dizem que lá embaixo se sabe tudo antes da gente aqui em cima.' },
    ],
  },
];

export const COISAS_PALATINO: CoisaRoma[] = [
  { id: 'subida-palatino', andar: 'rua', x: 111, y: 80, falas: [{ quem: 'narrador', texto: 'A escadaria do Palatino. Cada degrau tem um nome de imperador gravado. Os de cima foram raspados. Os do meio também.' }] },
  { id: 'tripe-apolo', andar: 'rua', x: 82, y: 103, falas: [{ quem: 'narrador', texto: 'O tripé de bronze com a chama de Apolo. Ela balança sem vento nenhum, como se alguém soprasse de baixo.' }] },
  { id: 'frontao-apolo', andar: 'rua', x: 87, y: 101, falas: [{ quem: 'narrador', texto: 'No frontão do templo, um sol dourado com raios. Um raio está faltando. No chão da praça, um pedaço de ouro do mesmo formato, polido de tanto pé.' }] },
  { id: 'mosaico-sois', andar: 'rua', x: 84, y: 104, falas: [{ quem: 'narrador', texto: 'O mosaico de sóis na frente do templo. Contando direitinho, são cem sóis. Um deles está de olhos fechados.' }] },
  { id: 'relogio-sol', andar: 'rua', x: 98, y: 121, falas: [{ quem: 'narrador', texto: 'O relógio de sol do jardim. A sombra do ponteiro marca a hora. Gravado na pedra: "eu só conto as horas de luz".' }] },
  { id: 'pergola', andar: 'rua', x: 74, y: 119, falas: [{ quem: 'narrador', texto: 'A pérgola, com a parreira por cima. As uvas estão verdes. Uma criança já tentou comer e deixou a marca dos dentes.' }] },
  { id: 'vista-circo', andar: 'rua', x: 112, y: 123, falas: [{ quem: 'narrador', texto: 'Lá embaixo, as Termas: as piscinas brilhando e o vapor subindo do caldário. Daqui de cima, dá até para ouvir o falatório.' }] },
  { id: 'chave-pendurada', andar: 'rua', x: 122, y: 92, falas: [{ quem: 'narrador', texto: 'Lá no alto do muro das termas, uma chave de bronze pendurada num prego: a do portão do jardim de baixo. Alta demais para alcançar com a mão.' }] },
  { id: 'cabeca-oraculo', andar: 'sala:oraculo', x: 8, y: 3, falas: [{ quem: 'narrador', texto: 'O painel do Sol, feito de pedrinhas douradas. Quando a luz das lâmpadas bate nele, a sala inteira fica da cor do meio-dia.' }] },
  { id: 'fenda-oraculo', andar: 'sala:oraculo', x: 9, y: 6, falas: [{ quem: 'narrador', texto: 'O tripé solta uma fumaça morna. Encostando o ouvido, dá para ouvir uma música bem longe, como se viesse do fundo da cidade.' }] },
  { id: 'trono-sibila', andar: 'sala:oraculo', x: 2, y: 3, falas: [{ quem: 'narrador', texto: 'Uma ânfora velha num nicho da parede. Dentro, o cheiro de óleo de lamparina, de muito tempo atrás.' }] },
];
