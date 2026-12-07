import { VISUAIS_MAQUINAS } from './visuais';
import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * O BAIRRO DAS MÁQUINAS E O TABULÁRIO DA LEI (05/12/2026, o Lucas: "bairro das máquinas e o tabuleiro da
 * Lei... do outro lado do rio"). Fica na margem oeste, em cima da Margem Velha, já nas coordenadas novas:
 * - lá em cima, o TABULÁRIO DA LEI: o arquivo de pedra onde a Lei guarda o registro de tudo (de cada
 *   pessoa, de cada barco, de cada máquina), com a praça de mármore, a escadaria e a estátua do Censor;
 * - embaixo, duas ruas de OFICINAS: as engrenagens, a fundição, o relojoeiro da água, os bonecos de corda,
 *   o ferro-velho e a oficina lacrada (a Lei fechou e ninguém abre);
 * - no fim, o PÁTIO DAS SUCATAS e o CANAL DAS RODAS, que sai do rio e gira a roda d'água das oficinas.
 * A Rua Velha da Margem Velha sobe até aqui (é a mesma rua), e três ruas saem para o Caminho dos
 * Barqueiros, na beira do rio. As falas são RASCUNHO para o Lucas reescrever.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

const A = { h: 6, alto: 2 };

export const MAQUINAS: Predio[] = [
  // o Tabulário e a casa do escrivão (a fileira de cima, de frente para a praça)
  { id: 'tabulario', nome: 'Tabulário da Lei', x: 8, w: 18, y: 46, h: 6, alto: 3, tipo: 'casa', jeito: 'tabulario', telhado: '#7a7a84', parede: '#ece8e0', porta: 16 },
  { id: 'casa-escrivao', nome: 'Casa do Escrivão', x: 28, w: 8, y: 46, ...A, tipo: 'casa', jeito: 'casa-escrivao', telhado: '#6a5a6a', parede: '#e0d8c8', porta: 31 },
  // a primeira rua de oficinas
  { id: 'oficina-engrenagens', nome: 'Oficina das Engrenagens da Dédala', x: 5, w: 9, y: 62, ...A, tipo: 'casa', jeito: 'oficina-engrenagens', telhado: '#5a4a3a', parede: '#c89a6a', porta: 9 },
  { id: 'fundicao', nome: 'Fundição do Brontes', x: 15, w: 8, y: 62, ...A, tipo: 'casa', jeito: 'fundicao', telhado: '#3a3a3e', parede: '#a86a4a', porta: 18 },
  { id: 'relojoeiro', nome: 'Relógios de Água da Ctesíbia', x: 29, w: 8, y: 62, ...A, tipo: 'casa', jeito: 'relojoeiro', telhado: '#3a6a7a', parede: '#e8e0cc', porta: 32 },
  // a segunda rua de oficinas
  { id: 'casa-automatos', nome: 'Casa dos Bonecos de Corda', x: 5, w: 9, y: 74, ...A, tipo: 'casa', jeito: 'casa-automatos', telhado: '#8a4a5a', parede: '#e8d8b0', porta: 9 },
  { id: 'ferro-velho', nome: 'Ferro-Velho do Ferrúcio', x: 15, w: 8, y: 74, ...A, tipo: 'casa', jeito: 'ferro-velho', telhado: '#6a5a4a', parede: '#9a8a74', porta: 18 },
  { id: 'oficina-lacrada', nome: 'A Oficina Lacrada', x: 29, w: 8, y: 74, ...A, tipo: 'casa', jeito: 'oficina-lacrada', telhado: '#4a3a3a', parede: '#b8a890', porta: 32 },
];

export const DENTRO_MAQUINAS: Record<string, [number, number, TipoMovel][]> = {
  tabulario: [[0, 0, 'armario-leis'], [1, 0, 'armario-leis'], [2, 0, 'armario-leis'], [5, 0, 'tabuas-bronze'], [10, 0, 'tabuas-bronze'], [13, 0, 'armario-leis'], [14, 0, 'armario-leis'], [15, 0, 'armario-leis'], [11, 2, 'mesa-registro'], [3, 2, 'balanca-lei'], [15, 3, 'gaveta-lacrada']],
  'casa-escrivao': [[0, 0, 'estante-tabuinhas'], [4, 0, 'cama-escrivao'], [5, 2, 'mesa-cera'], [0, 3, 'lampiao-escrivao']],
  'oficina-engrenagens': [[0, 0, 'parede-engrenagens'], [1, 0, 'parede-engrenagens'], [5, 0, 'torno-pe'], [6, 2, 'bancada-engrenagens'], [0, 3, 'caixa-dentes']],
  fundicao: [[0, 0, 'fornalha-bronze'], [4, 0, 'moldes-areia'], [5, 2, 'cadinho-bronze'], [0, 3, 'barras-bronze']],
  relojoeiro: [[0, 0, 'clepsidra-grande'], [4, 0, 'relogios-parede'], [5, 2, 'mesa-relojoeiro'], [0, 3, 'jarra-gotas']],
  'casa-automatos': [[0, 0, 'boneco-corda'], [1, 0, 'boneco-corda'], [3, 0, 'caixa-imagens'], [5, 0, 'passaro-mecanico'], [6, 2, 'mesa-molas'], [0, 3, 'caixa-musica']],
  'ferro-velho': [[0, 0, 'pilha-sucata'], [1, 0, 'pilha-sucata'], [5, 0, 'balanca-ferro'], [4, 2, 'caixa-parafusos']],
  'oficina-lacrada': [[0, 0, 'maquina-coberta'], [1, 0, 'maquina-coberta'], [5, 0, 'selo-lei-parede'], [4, 2, 'bracos-metal'], [0, 3, 'olho-vermelho']],
};

/** O chão de dentro (nenhum repete o par de cores de outro prédio). */
export const PISOS_MAQUINAS: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  tabulario: { tipo: 'xadrez', cor: '#e8e4dc', cor2: '#5a5a64' },
  'casa-escrivao': { tipo: 'tabuas', cor: '#9a8466', cor2: '#7a6448' },
  'oficina-engrenagens': { tipo: 'pedra', cor: '#8a8478', cor2: '#6a645a' },
  fundicao: { tipo: 'terra', cor: '#6a5444', cor2: '#4a3a2e' },
  relojoeiro: { tipo: 'mosaico', cor: '#d8e4e8', cor2: '#3a6a7a' },
  'casa-automatos': { tipo: 'ladrilho', cor: '#d8b888', cor2: '#8a4a5a' },
  'ferro-velho': { tipo: 'terra', cor: '#8a7a64', cor2: '#5a4e40' },
  'oficina-lacrada': { tipo: 'pedra', cor: '#7a7470', cor2: '#4e4a48' },
};

/** O que olhar dentro de cada prédio (rascunho). [dx, dy, texto] */
export const OLHAR_MAQUINAS: Record<string, [number, number, string]> = {
  tabulario: [15, 3, 'Uma gaveta de bronze com três cadeados. Na plaquinha: REGISTRO DAS MÁQUINAS - ANTES DA LEI. A gaveta está vazia. Alguém levou tudo, e deixou só a poeira com o formato das tábuas.'],
  'casa-escrivao': [5, 2, 'As tabuinhas de cera do escrivão. Ele copia nomes da manhã até a noite. Numa delas, um nome riscado tantas vezes que furou a cera.'],
  'oficina-engrenagens': [6, 2, 'Engrenagens de todos os tamanhos, cada uma com um número. A Dédala diz que falta uma, a número 1. A primeira de todas. Ninguém sabe onde foi parar.'],
  fundicao: [5, 2, 'O cadinho ainda brilha. Na borda, uma marca de mão pequena, de bronze, que esfriou ali dentro. Mão de quem?'],
  relojoeiro: [5, 2, 'Relógios de água: cada um pinga num ritmo. Um deles está parado. A Ctesíbia não conserta: diz que ele parou no dia em que a Lei chegou, e que vai andar sozinho no dia em que ela for embora.'],
  'casa-automatos': [6, 2, 'Molas, rodinhas, um coração de latão do tamanho de uma noz. Um bilhete do Herão: "quase. falta só ele querer".'],
  'ferro-velho': [4, 2, 'Uma caixa de parafusos de todos os tamanhos. No fundo, uma plaquinha de metal com letras gravadas: PARTE 2 DE 3. O resto não está aqui.'],
  'oficina-lacrada': [0, 3, 'Embaixo de um pano, um olho de vidro vermelho, apagado. Igual aos das máquinas do Censor. Quando você chega perto, por um segundo, parece que ele acende.'],
};

export const ENFEITES_MAQUINAS: Enfeite[] = [
  // a praça do Tabulário
  { id: 'estatua-tabulario', tipo: 'estatua-censor', x: 31, y: 56 },
  { id: 'lampiao-tabulario-1', tipo: 'lampiao', x: 6, y: 53 },
  { id: 'lampiao-tabulario-2', tipo: 'lampiao', x: 27, y: 53 },
  { id: 'banco-tabulario-1', tipo: 'banco', x: 9, y: 56 },
  { id: 'banco-tabulario-2', tipo: 'banco', x: 20, y: 56 },
  { id: 'cipreste-tabulario-1', tipo: 'cipreste', x: 5, y: 47 },
  { id: 'cipreste-tabulario-2', tipo: 'cipreste', x: 5, y: 50 },
  { id: 'vaso-tabulario', tipo: 'vaso', x: 36, y: 53 },
  { id: 'engrenagem-praca', tipo: 'engrenagem', x: 33, y: 53 },
  { id: 'placa-maquinas', tipo: 'placa', x: 23, y: 83 },
  // as ruas das oficinas
  { id: 'engrenagem-oficina', tipo: 'engrenagem', x: 11, y: 71 },
  { id: 'barris-fundicao', tipo: 'barris', x: 20, y: 71 },
  { id: 'canos-relojoeiro', tipo: 'canos-empilhados', x: 34, y: 71 },
  { id: 'lampiao-oficinas-1', tipo: 'lampiao', x: 23, y: 69 },
  { id: 'lampiao-oficinas-2', tipo: 'lampiao', x: 28, y: 81 },
  // o Pátio das Sucatas
  { id: 'sucata-1', tipo: 'sucata', x: 5, y: 86 },
  { id: 'sucata-2', tipo: 'sucata', x: 15, y: 85 },
  { id: 'sucata-3', tipo: 'sucata', x: 19, y: 91 },
  { id: 'carroca-sucata', tipo: 'carroca', x: 8, y: 92 },
  { id: 'tripe-sucata', tipo: 'tripe', x: 13, y: 89 },
  // o Canal das Rodas
  { id: 'roda-agua-canal', tipo: 'roda-agua', x: 31, y: 89 },
  { id: 'banco-canal', tipo: 'banco', x: 33, y: 86 },
  { id: 'lampiao-canal', tipo: 'lampiao', x: 29, y: 86 },
  { id: 'cipreste-canal-1', tipo: 'cipreste', x: 30, y: 93 },
  { id: 'cipreste-canal-2', tipo: 'cipreste', x: 35, y: 94 },
];

export const PESSOAS_MAQUINAS: PessoaRoma[] = [
  {
    id: 'dedala', nome: 'Dédala, a mestra das engrenagens', quem: 'feirante', andar: 'rua', pausa: 5000, velocidade: 0.45,
    rota: [[6, 69], [13, 69]],
    falas: [
      { quem: 'feirante', texto: 'Engrenagem não mente. Se uma roda gira para a esquerda, a do lado gira para a direita. Sempre. Queria que as pessoas fossem assim.' },
      { quem: 'feirante', texto: 'Antes da Lei, este bairro fazia máquinas que pensavam. Pequenas. Do tamanho de um gato. Hoje a gente faz moinho e relógio. Pode perguntar o porquê, mas baixinho.' },
    ],
  },
  {
    id: 'brontes', nome: 'Brontes, o fundidor', quem: 'povo', andar: 'rua', pausa: 4000, velocidade: 0.5,
    rota: [[16, 70], [21, 70]],
    falas: [
      { quem: 'povo', texto: 'Bronze, ferro, latão. Eu derreto qualquer coisa. Menos promessa: essa não derrete nunca.' },
      { quem: 'povo', texto: 'O Censor encomendou cem olhos de vidro vermelho. Eu disse que não sei fazer vidro. Ele achou outro que sabia.', emocao: 'triste' },
    ],
  },
  {
    id: 'ctesibia', nome: 'Ctesíbia, a relojoeira da água', quem: 'feirante', andar: 'rua', pausa: 5500, velocidade: 0.4,
    rota: [[30, 69], [36, 69]],
    falas: [
      { quem: 'feirante', texto: 'Relógio de sol só funciona de dia. O meu funciona com água: de dia, de noite, com chuva. O tempo não para porque escureceu.' },
      { quem: 'feirante', texto: 'Tenho um relógio que conta para trás. Não sei até quando. Quando chegar no fim, eu te conto.', emocao: 'pensando' },
    ],
  },
  {
    id: 'herao', nome: 'Herão, o dos bonecos de corda', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.5,
    rota: [[6, 81], [13, 81]],
    falas: [
      { quem: 'povo', texto: 'Dou corda e o boneco anda dez passos. Dou mais corda, ele anda vinte. Mas ele nunca escolhe para onde. Ainda.' },
      { quem: 'povo', texto: 'Dizem que as IAs do Coliseu nasceram aqui, numa oficina deste bairro. Eu era menino. Lembro de uma luz azul na janela, a noite inteira.' },
    ],
  },
  {
    id: 'ferrucio', nome: 'Ferrúcio, o sucateiro', quem: 'povo', andar: 'rua', pausa: 3500, velocidade: 0.6,
    rota: [[9, 87], [18, 88]],
    falas: [
      { quem: 'povo', texto: 'Tudo o que Roma joga fora vem parar no meu pátio. Você não imagina o que Roma joga fora.' },
      { quem: 'povo', texto: 'De noite, alguma coisa mexe nas minhas sucatas. Não leva nada. Só arruma. Ontem achei tudo em ordem de tamanho.' },
    ],
  },
  {
    id: 'tabulo', nome: 'Tábulo, o arquivista da Lei', quem: 'arquivista', andar: 'rua', pausa: 6000, velocidade: 0.35,
    rota: [[11, 54], [23, 54]],
    falas: [
      { quem: 'arquivista', texto: 'Aqui no Tabulário fica escrito tudo. Cada nome, cada barco, cada carroça. Se não está escrito aqui, não existe.' },
      { quem: 'arquivista', texto: 'Uma gaveta lá dentro está vazia desde antes de eu chegar. Me mandaram não perguntar. Eu não pergunto. Eu só olho para ela.', emocao: 'pensando' },
    ],
  },
  {
    id: 'severo', nome: 'Severo, o guarda do Tabulário', quem: 'guarda', andar: 'rua', pausa: 7000, velocidade: 0.3,
    rota: [[26, 55], [26, 57]],
    falas: [
      { quem: 'guarda', texto: 'Circulando. O Tabulário abre para quem tem assunto com a Lei. Você tem assunto com a Lei? Ninguém quer ter.' },
      { quem: 'guarda', texto: 'De noite eu ouço alguém mexendo nas gavetas lá dentro. A porta está trancada. Eu tenho a única chave. Não conta para o Censor.' },
    ],
  },
  {
    id: 'faisca', nome: 'Faísca, a aprendiz', quem: 'crianca', andar: 'rua', pausa: 2500, velocidade: 0.9,
    rota: [[25, 61], [25, 79]],
    falas: [
      { quem: 'crianca', texto: 'Eu sou aprendiz da Dédala! Já sei fazer uma engrenagem que gira. Sozinha não. Mas gira.' },
      { quem: 'crianca', texto: 'Tem uma menina pequenininha que aparece de noite no ferro-velho. Ela diz que é uma IA. Eu acredito. Ela sabe contar até mil de trás para frente.' },
    ],
  },
];

export const COISAS_MAQUINAS: CoisaRoma[] = [
  // a CAIXA DE IMAGENS (07/12/2026, o Lucas: "estranho, misterioso"): ninguém sabe quem fez nem como ela
  // sabe o que mostra. Mostra as lutas que o gladiador já venceu (e um dia que ainda não aconteceu)
  { id: 'caixa-imagens', andar: 'rua', x: 9, y: 76, caixaImagens: true, falas: [{ quem: 'narrador', texto: 'Uma caixa de madeira com um vidro verde na frente e dois botões de latão.' }] },
  { id: 'placa-maquinas', andar: 'rua', x: 23, y: 83, falas: [{ quem: 'narrador', texto: 'Uma placa de ferro presa num poste: BAIRRO DAS MÁQUINAS. Embaixo, alguém parafusou uma plaquinha menor: AQUI SE CONSERTA. NÃO SE PERGUNTA O QUÊ.' }] },
  { id: 'escadaria-tabulario', andar: 'rua', x: 12, y: 53, falas: [{ quem: 'narrador', texto: 'A escadaria do Tabulário da Lei. Em cima da porta, gravado na pedra: O QUE ESTÁ ESCRITO É. Alguém, com muita paciência, riscou o É e escreveu FOI.' }] },
  { id: 'canal-rodas', andar: 'rua', x: 36, y: 87, falas: [{ quem: 'narrador', texto: 'O Canal das Rodas sai do Tibre e gira a roda d\'água que move as oficinas. Na água, girando no redemoinho da roda, uma engrenagem pequena de ouro. Ela afunda antes de você alcançar.' }] },
  { id: 'patio-sucatas', andar: 'rua', x: 11, y: 85, falas: [{ quem: 'narrador', texto: 'O Pátio das Sucatas: rodas, canos, armaduras, uma biga sem eixo. Tudo empilhado em ordem de tamanho, do maior para o menor. O Ferrúcio jura que não foi ele.' }] },
];

/** Desenha o chão do bairro (só onde não tem nada) e o canal. Os prédios e os móveis o mapaNovo põe depois. */
export function montarMaquinas(R: Ret, Rf: Ret) {
  // o chão: cascalho das oficinas por todo o bairro
  Rf(4, 44, 37, 90, RUA.CASCALHO);
  // a praça do Tabulário, com a escadaria e as colunas do pórtico
  R(4, 52, 37, 57, RUA.MARMORE);
  R(9, 52, 24, 52, RUA.ESCADARIA);
  R(8, 52, 8, 52, RUA.COLUNA);
  R(25, 52, 25, 52, RUA.COLUNA);
  // as três ruas que vão até o Caminho dos Barqueiros, na beira do rio
  R(4, 58, 37, 59, RUA.TIJOLO);
  Rf(38, 58, 46, 59, RUA.TIJOLO);
  R(4, 68, 37, 70, RUA.TIJOLO);
  Rf(38, 68, 44, 70, RUA.TIJOLO);
  R(4, 80, 37, 82, RUA.TIJOLO);
  // a Rua Velha sobe da Margem Velha até a praça
  R(24, 60, 27, 79, RUA.TIJOLO);
  R(24, 83, 27, 97, RUA.MARGEM);
  // o Pátio das Sucatas
  R(4, 84, 22, 94, RUA.TERRA);
  // o Canal das Rodas: sai do rio, passa embaixo do caminho (uma pontinha) e acaba na roda
  R(29, 88, 37, 89, RUA.RIO);
  R(38, 88, 43, 89, RUA.PONTE);
  // o capim que desce até a Margem Velha
  Rf(4, 90, 38, 97, RUA.GRAMA);
  // a placa
  R(23, 83, 23, 83, RUA.PLACA);
}

/** O que cada enfeite ocupa no chão (não se atravessa). */
export function solidoMaquinas(e: Enfeite, R: Ret) {
  if (e.tipo === 'cipreste' || e.tipo === 'lampiao') R(e.x, e.y, e.x, e.y, RUA.ARVORE);
  if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
  if (e.tipo === 'vaso') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'estatua-censor') R(e.x, e.y - 1, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'engrenagem' || e.tipo === 'sucata' || e.tipo === 'barris' || e.tipo === 'canos-empilhados') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'carroca') R(e.x, e.y, e.x + 2, e.y, RUA.COLUNA);
  if (e.tipo === 'tripe') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
}

export const pessoasMaquinas = (): PessoaRoma[] => PESSOAS_MAQUINAS.map((p) => ({ ...p, visual: VISUAIS_MAQUINAS[p.id] }));
