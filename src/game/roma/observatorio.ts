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
  // 14/12/2026 (os bairros a 10; o Lucas: "sem poluição só para preencher"): o jardim deixa de ser grama em
  // xadrez e vira o bairro dos astrônomos. A CASA DOS ASTRÔNOMOS (o Teodoro e os aprendizes, que dormem de dia)
  // e o SALÃO DAS ESTRELAS (os mapas grandes do céu, pendurados para quem vem olhar), um de cada lado do
  // Jardim dos Instrumentos, de frente para o caminho que vai da escadaria até eles. Plantas em plantasBairrosC.ts.
  { id: 'casa-astronomos', nome: 'Casa dos Astrônomos', x: 72, w: 12, y: 21, h: 6, alto: 2, tipo: 'casa', jeito: 'cidade', telhado: '#4a5a7a', parede: '#e6dcc6', porta: 77, estilo: { teto: 'telha', parede: 'cal', janela: 'arco', porta: 'arco' } },
  { id: 'salao-estrelas', nome: 'Salão das Estrelas', x: 110, w: 14, y: 21, h: 6, alto: 2, tipo: 'casa', jeito: 'cidade', telhado: '#2a3a6a', parede: '#ece6d8', porta: 116, estilo: { teto: 'lajes', parede: 'faixa', janela: 'redonda', porta: 'dupla' } },
];

/** A escadaria, o terraço e o jardim (antes dos prédios). */
export function montarObservatorio(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a escadaria que sobe da rua da Biblioteca (sai da ponta leste) até o jardim
  R(67, 40, 70, 42, RUA.ESCADA_MONTE);
  R(68, 22, 70, 39, RUA.ESCADA_MONTE);
  // o Jardim das Estrelas (14/12/2026, refeito): em cima, o Jardim dos Instrumentos (mármore, com as linhas de
  // bronze do relógio de sol); no meio, o caminho que vem da escadaria até a Casa dos Astrônomos e o Salão das
  // Estrelas; embaixo, um canteiro de flores da noite e o TERRAÇO DO CÉU, na beira do morro, onde se deita
  // para olhar para cima
  R(71, 20, 126, 37, RUA.GRAMA);
  R(85, 20, 108, 26, RUA.MARMORE);
  R(88, 24, 94, 24, RUA.LINHA_HORA);
  R(91, 21, 91, 25, RUA.LINHA_HORA);
  R(71, 27, 126, 29, RUA.TERRACO);
  R(97, 20, 98, 37, RUA.TERRACO);
  R(68, 20, 70, 21, RUA.TERRACO);
  R(71, 31, 126, 37, RUA.LAJOTA);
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
  // as lunetas públicas (tampadas pela Lei) de volta ao Jardim dos Instrumentos, na beira de baixo dele, viradas
  // para o céu (longe da parede da Casa dos Astrônomos); o Lívio passa logo na frente e espia pelo furinho
  { id: 'luneta-1', tipo: 'luneta-publica', x: 87, y: 26 },
  { id: 'luneta-2', tipo: 'luneta-publica', x: 107, y: 26 },
  { id: 'banco-estrelas-1', tipo: 'banco', x: 86, y: 30 },
  { id: 'banco-estrelas-2', tipo: 'banco', x: 106, y: 30 },
  { id: 'pinheiro-estrelas-1', tipo: 'pinheiro', x: 76, y: 35 },
  { id: 'pinheiro-estrelas-2', tipo: 'pinheiro', x: 120, y: 35 },
  { id: 'cipreste-estrelas', tipo: 'cipreste', x: 125, y: 22 },
  // o terraço
  { id: 'lampiao-terraco-1', tipo: 'lampiao', x: 86, y: 14 },
  { id: 'lampiao-terraco-2', tipo: 'lampiao', x: 106, y: 14 },
  { id: 'vaso-lumen', tipo: 'vaso', x: 116, y: 15 },
  // 07/12/2026 (bairros fracos com mais detalhe): o jardim lá em cima ganha o relógio de sol, a fonte, as
  // pérgolas, mais árvores e vasos; o terraço, mais vasos e um lampião
  // 14/12/2026 (refeito: sem vaso e árvore só para encher): o relógio de sol no meio das linhas de bronze, a
  // fonte que rega o jardim, as pérgolas e as árvores do Terraço do Céu
  { id: 'relogio-sol-estrelas', tipo: 'relogio-sol', x: 91, y: 23 },
  { id: 'fonte-estrelas', tipo: 'fonte', x: 106, y: 21 },
  { id: 'pergola-estrelas-1', tipo: 'pergola', x: 80, y: 33 },
  { id: 'cipreste-estrelas-3', tipo: 'cipreste', x: 92, y: 36 },
  { id: 'pergola-estrelas-2', tipo: 'pergola', x: 110, y: 33 },
  { id: 'loureiro-estrelas-3', tipo: 'loureiro', x: 102, y: 36 },
  { id: 'lampiao-terraco-3', tipo: 'lampiao', x: 100, y: 18 },
  // o Jardim dos Instrumentos: o globo do céu e a mesa onde os aprendizes anotam a sombra de hora em hora
  { id: 'globo-jardim', tipo: 'peca', x: 101, y: 22, modelo: { tipo: 'globo-celeste' } },
  { id: 'mesa-sombras', tipo: 'peca', x: 87, y: 21, modelo: { tipo: 'mesa-astronomo', w: 2 } },
  // o canteiro das flores da noite (a Gaia planta flor que só abre no escuro)
  { id: 'canteiro-noite-1', tipo: 'peca', x: 74, y: 30, modelo: { tipo: 'canteiro-flores', w: 2 } },
  { id: 'canteiro-noite-2', tipo: 'peca', x: 118, y: 30, modelo: { tipo: 'canteiro-flores', w: 2 } },
  // o Terraço do Céu: o telescópio dos astrônomos (o único destampado: a Lei não sabe que ele existe) e a
  // mesa da Urânia, onde ela desenha de noite
  { id: 'telescopio-terraco', tipo: 'peca', x: 95, y: 36, modelo: { tipo: 'telescopio-grande' } },
  { id: 'mesa-urania', tipo: 'peca', x: 120, y: 34, modelo: { tipo: 'mesa-desenho-ceu', w: 2 } },
];

/** Onde cada enfeite novo do Observatório fica sólido (o criarRoma chama). */
export function enfeiteDoObservatorio(e: Enfeite, R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  if (e.tipo === 'esfera-armilar') R(e.x, e.y, e.x + 1, e.y, RUA.COLUNA);
  if (e.tipo === 'luneta-publica') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  // 14/12/2026: a peça da rua com o modelo de um móvel (aqui e em todo o mapa de antes)
  if (e.tipo === 'peca') R(e.x, e.y, e.x + (e.modelo?.w ?? 1) - 1, e.y + (e.modelo?.h ?? 1) - 1, RUA.COLUNA);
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
  // ---- 14/12/2026 (os bairros a 10): quem mora e trabalha no jardim novo
  {
    // a aprendiz do Teodoro: anota a sombra do relógio de sol e leva a anotação para a Casa dos Astrônomos
    id: 'sosia', nome: 'Sósia, a aprendiz de astrônoma', quem: 'povo', andar: 'rua', pausa: 4500, velocidade: 0.55,
    visual: { corpo: 'mulher', cabelo: 'trancas', rosto: 'oculos', roupa: 'vestido', carrega: 'livro', pele: '#d8a878', corCabelo: '#2a1a14', corRoupa: '#3a4a7a', corDetalhe: '#e6dcc6', corCoisa: '#7a5a34' },
    rota: [[78, 28], [96, 28]],
    falas: [
      { quem: 'povo', texto: 'De hora em hora eu anoto a sombra do relógio de sol. O Teodoro diz que um dia a conta vai mostrar uma coisa. Ainda não mostrou.' },
      { quem: 'povo', texto: 'De dia a gente dorme. De noite a gente trabalha. Na Casa dos Astrônomos o café da manhã é na hora do jantar.' },
    ],
  },
  {
    // o guia do Salão das Estrelas: mostra os mapas para quem sobe o morro
    id: 'arato', nome: 'Arato, o guia do Salão das Estrelas', quem: 'feirante', andar: 'rua', pausa: 5500, velocidade: 0.4,
    visual: { corpo: 'magro', cabelo: 'chapeu', rosto: 'bigode', roupa: 'tunica', carrega: 'cajado', pele: '#b07a4a', corCabelo: '#1e2a4a', corRoupa: '#2a3a6a', corDetalhe: '#e8d8a0', corCoisa: '#8a6a40' },
    rota: [[109, 28], [124, 28]],
    falas: [
      { quem: 'feirante', texto: 'Entra no Salão! Os mapas do céu estão todos lá, pendurados. A Lei diz que é só desenho bonito. É mesmo. E é mais.' },
      { quem: 'feirante', texto: 'O mapa maior foi feito antes da Lei. Tem uma estrela com um nome raspado. Os mais velhos chamam ela de Pergunta.' },
    ],
  },
  {
    // o casal que sobe toda noite para olhar o céu deitado no Terraço do Céu (de dia, só olha Roma)
    id: 'antonia-terraco', nome: 'Antônia, que sobe para olhar o céu', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.35,
    visual: { corpo: 'mulher', cabelo: 'coque', rosto: 'liso', roupa: 'manto', carrega: 'lanterna', pele: '#e8c09a', corCabelo: '#8a4a2a', corRoupa: '#5a4a7a', corDetalhe: '#d8c8a0', corCoisa: '#e8b840' },
    rota: [[86, 35], [96, 35]],
    falas: [
      { quem: 'povo', texto: 'Eu subo toda noite. Deito aqui no terraço e olho para cima. A Lei proíbe luneta, mas não proíbe deitar.' },
      { quem: 'povo', texto: 'Lá embaixo é tudo cinza e quieto. Aqui em cima a gente lembra que Roma é pequena perto do céu.' },
    ],
  },
];

export const COISAS_OBSERVATORIO: CoisaRoma[] = [
  { id: 'torre-observatorio', andar: 'rua', x: 95, y: 15, falas: [{ quem: 'narrador', texto: 'A torre do Observatório, com a cúpula que abre ao meio. A fresta está fechada desde o Eclipse. Alguém pendurou um sino pequeno na trava, para saber se alguém tentar abrir.' }] },
  { id: 'constelacoes', andar: 'rua', x: 102, y: 18, falas: [{ quem: 'narrador', texto: 'As constelações gravadas no chão do terraço. Alguém riscou uma nova, bem pequena, num canto: três pontinhos juntos.' }] },
  // 14/12/2026 (os bairros a 10)
  { id: 'relogio-de-sol-jardim', andar: 'rua', x: 91, y: 24, falas: [{ quem: 'narrador', texto: 'O relógio de sol do Jardim dos Instrumentos: um ponteiro de bronze e as linhas das horas no chão. Cada linha tem um nome. A do meio-dia se chama: TODO MUNDO OLHA PARA CIMA.' }] },
  { id: 'globo-do-ceu', andar: 'rua', x: 101, y: 23, falas: [{ quem: 'narrador', texto: 'Um globo de bronze com as estrelas gravadas por fora, como se o céu fosse uma bola e a gente estivesse dentro dela. Girando, ele para sempre na mesma posição: com três estrelas viradas para o Coliseu.' }] },
  { id: 'mesa-das-sombras', andar: 'rua', x: 88, y: 22, falas: [{ quem: 'narrador', texto: 'A mesa onde os aprendizes anotam a sombra, de hora em hora. Mil riscos em fila. Num canto, a letra da Sósia: "a sombra está ficando mais curta todo dia. o verão está chegando, ou alguma coisa".' }] },
  { id: 'telescopio-escondido', andar: 'rua', x: 95, y: 37, falas: [{ quem: 'narrador', texto: 'Um telescópio de verdade, coberto com um pano de saco para parecer um monte de lenha. Por baixo, a lente está limpinha. Alguém usa ele toda noite.' }] },
  { id: 'terraco-do-ceu', andar: 'rua', x: 104, y: 37, falas: [{ quem: 'narrador', texto: 'O Terraço do Céu: a beira do morro, com a mureta baixa. Lá embaixo, Roma inteira até o mar. Em cima, o céu inteiro. No chão, marcas de gente deitada, olhando para cima.' }] },
  { id: 'historia-pagina-no-terraco', andar: 'rua', x: 108, y: 37, falas: [{ quem: 'narrador', texto: 'Uma folha azul presa na mureta, batendo no vento.' }], historia: 'pagina-no-terraco', objetoNoChao: 'pagina-do-ceu' },
  { id: 'esfera', andar: 'rua', x: 96, y: 27, falas: [{ quem: 'narrador', texto: 'A esfera armilar de bronze: os anéis do céu, um dentro do outro. Ela ainda gira, se a gente empurrar devagar. Range um pouco, como quem resmunga.' }] },
  { id: 'luneta-tampada', andar: 'rua', x: 87, y: 27, falas: [{ quem: 'narrador', texto: 'Uma luneta pública, tampada com uma placa de chumbo: "OLHAR DE PERTO É PERGUNTAR". Do lado da tampa, um furinho do tamanho de um olho.' }] },
];
