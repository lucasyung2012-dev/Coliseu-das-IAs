import { RUA, SALA, criarGrade, retangulo, type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type Roma, type SalaRoma } from './romaNova';

/**
 * A SUBURA (Lote 3 da Roma nova, 04/12/2026): o bairro apertado do morro, ao norte da Via Sacra. Sobe
 * pelo Argileto. Três ruas cheias de casas coladas umas nas outras, ligadas por becos estreitos, com
 * varais de um lado para o outro. Lá ficam:
 * - a Taverna do Caneco Torto (dá para entrar e sentar);
 * - a Casa do Relojoeiro (a da Dona Calpúrnia e dos netos) e a oficina do Fio (dá para entrar);
 * - o Cofre do Cobrador (sala própria).
 * Por cima, os telhados (sobe pela escada de mão da lavanderia ou pela escada da sapataria; uma tábua
 * passa por cima do beco). Por baixo, o esgoto (desce pelos bueiros).
 *
 * Do jeito novo do Fórum arrumado: tudo junto, nada de passar por trás dos prédios, toda porta é de
 * verdade (ENTRAR ou trancada, e cada casa diz por quê). Todas as falas são RASCUNHO.
 */

// ------------------------------------------------------------------ as casas
// A fileira de cima (a frente na linha 26), a do meio (frente na 38) e a de baixo (frente na 51).
const A = { y: 20, h: 6, alto: 4 };
const B = { y: 32, h: 6, alto: 3 };
const C = { y: 45, h: 6, alto: 3 };

export const SUBURA: Predio[] = [
  // ---- a fileira de cima (os telhados das quatro primeiras são ligados)
  {
    id: 'insula-pombos', nome: 'Ínsula dos Pombos', x: 130, w: 8, ...A, tipo: 'casa', jeito: 'insula-pombos', telhado: '#9a5a3c', parede: '#d4b892', porta: 133, andavel: true,
    fechada: 'A porta do prédio está emperrada de cocô de pombo. Lá de cima, alguém grita: "Usa a escada da lavanderia, que é mais limpa!"',
  },
  {
    id: 'lavanderia', nome: 'Lavanderia da Rufina', x: 138, w: 7, ...A, tipo: 'casa', jeito: 'lavanderia', telhado: '#8a5040', parede: '#e0d4bc', porta: 140, andavel: true,
    fechada: 'Lá dentro, vapor e cheiro de sabão de cinza. Uma placa: "Entrada só de roupa suja. Gente suja, não".',
  },
  {
    id: 'insula-rachada', nome: 'Ínsula Rachada', x: 147, w: 8, ...A, tipo: 'casa', jeito: 'insula-rachada', telhado: '#946048', parede: '#c4a888', porta: 150, andavel: true,
    fechada: 'Uma viga escora a porta para o prédio não cair. Tirar a viga para entrar não parece uma boa ideia.',
  },
  {
    id: 'sapataria', nome: 'Sapataria do Tito', x: 155, w: 6, ...A, tipo: 'casa', jeito: 'sapataria', telhado: '#a8603e', parede: '#dcc8a8', porta: 157, andavel: true,
    fechada: 'Fechada para o almoço. O almoço começou ontem.',
  },
  { id: 'taverna', nome: 'Taverna do Caneco Torto', x: 161, w: 9, ...A, tipo: 'pequeno', jeito: 'taverna', telhado: '#7a3a2a', parede: '#c89a6a', porta: 165 },
  {
    id: 'ferraria', nome: 'Ferraria do Vulcácio', x: 170, w: 7, ...A, tipo: 'casa', jeito: 'ferraria', telhado: '#5a4a42', parede: '#9a8470', porta: 172,
    fechada: 'Quente demais para encostar na porta. Lá dentro, o martelo bate no ritmo de uma música que ninguém mais canta.',
  },
  {
    id: 'insula-flores', nome: 'Ínsula das Flores', x: 177, w: 8, ...A, tipo: 'casa', jeito: 'insula-flores', telhado: '#b4583c', parede: '#e8d4b4', porta: 180,
    fechada: 'Um vaso cai de uma sacada e quase acerta a sua cabeça. Uma senhora lá de cima: "Desculpa! Não entra, não: a escada está cheia de vasos também".',
  },
  {
    id: 'padaria', nome: 'Padaria do Forno Velho', x: 185, w: 7, ...A, tipo: 'casa', jeito: 'padaria', telhado: '#b06a40', parede: '#e8d0a8', porta: 188,
    fechada: 'O pão de hoje acabou. O cheiro ficou. O padeiro avisa pela janela: "Volta de madrugada!"',
  },
  // ---- a fileira do meio (a da rua grande)
  {
    id: 'oleiro', nome: 'Oficina do Oleiro', x: 130, w: 7, ...B, tipo: 'casa', jeito: 'oleiro', telhado: '#b4603a', parede: '#dcc0a0', porta: 133,
    fechada: 'Trancada. Na porta, um vaso quebrado com um bilhete dentro: "Foi o gato".',
  },
  { id: 'casa-calpurnia', nome: 'Casa do Relojoeiro', x: 139, w: 7, ...B, tipo: 'pequeno', jeito: 'casa-calpurnia', telhado: '#9a5844', parede: '#e4d0b0', porta: 142 },
  {
    id: 'barbeiro', nome: 'Barbearia do Cosme', x: 146, w: 6, ...B, tipo: 'casa', jeito: 'barbeiro', telhado: '#8e5040', parede: '#e6d6b8', porta: 148,
    fechada: 'O Cosme cochila na cadeira de dentro. Na porta: "Corto cabelo, barba e conversa comprida".',
  },
  { id: 'cofre', nome: 'Cofre do Cobrador', x: 152, w: 11, ...B, tipo: 'grande', jeito: 'cofre', telhado: '#5a5450', parede: '#8a8478', porta: 157, sala: 'cofre' },
  { id: 'oficina-fio', nome: 'Oficina do Fio', x: 165, w: 8, ...B, tipo: 'pequeno', jeito: 'oficina-fio', telhado: '#7a6a5a', parede: '#b8a890', porta: 168 },
  {
    id: 'banhos', nome: 'Banhos Baratos', x: 173, w: 8, ...B, tipo: 'casa', jeito: 'banhos', telhado: '#8a7a6a', parede: '#d8ccb4', porta: 176,
    fechada: 'Lotado. Pela porta sai um bafo de vapor e alguém cantando muito mal.',
  },
  {
    id: 'insula-remendada', nome: 'Ínsula Remendada', x: 183, w: 8, ...B, tipo: 'casa', jeito: 'insula-remendada', telhado: '#946048', parede: '#c8ac8c', porta: 186,
    fechada: 'A porta é feita de três portas diferentes pregadas juntas. Nenhuma das três abre.',
  },
  {
    id: 'tecelao', nome: 'Casa do Tecelão', x: 191, w: 6, ...B, tipo: 'casa', jeito: 'tecelao', telhado: '#a44a3a', parede: '#e4d4b4', porta: 193,
    fechada: 'O tear não para lá dentro: tec, tec, tec. Bater na porta é inútil: ninguém escuta nada além do tear.',
  },
  // ---- a fileira de baixo (a da rua que desce para o Argileto)
  {
    id: 'insula-escura', nome: 'Ínsula Escura', x: 130, w: 9, ...C, tipo: 'casa', jeito: 'insula-escura', telhado: '#5e4a40', parede: '#8a7a6a', porta: 134,
    fechada: 'Janelas pregadas, porta pregada. Na madeira, riscado: "LEVARAM TODO MUNDO QUE PERGUNTAVA".',
  },
  {
    id: 'pombal', nome: 'Casa do Pombal', x: 141, w: 6, ...C, tipo: 'casa', jeito: 'pombal', telhado: '#a8603e', parede: '#dcc8a8', porta: 143,
    fechada: 'Ninguém atende. Lá em cima, os pombos-correio arrulham como quem sabe de um segredo.',
  },
  {
    id: 'termopolio', nome: 'Comida de Rua do Prisco', x: 147, w: 8, ...C, tipo: 'casa', jeito: 'termopolio', telhado: '#a65a3a', parede: '#e0c49a', porta: 151,
    fechada: 'A cozinha é só do Prisco. "Quer comer, come aqui fora, no balcão. Quer ver como eu faço, não quer".',
  },
  {
    id: 'ervanaria', nome: 'Ervanária da Velha Ópia', x: 155, w: 7, ...C, tipo: 'casa', jeito: 'ervanaria', telhado: '#7a6a4a', parede: '#d4c4a0', porta: 158,
    fechada: 'Trancada com um nó de barbante que ninguém sabe desfazer. Cheira a hortelã e a coisa que não dá para dizer o nome.',
  },
  {
    id: 'escola', nome: 'Escola do Mestre Lino (fechada)', x: 164, w: 8, ...C, tipo: 'casa', jeito: 'escola', telhado: '#8a5a44', parede: '#e0d4c0', porta: 167,
    fechada: 'FECHADA POR ENSINAR A PERGUNTAR. Pela fresta, dá para ver o quadro ainda escrito: "Por que o céu é azul?"',
  },
  {
    id: 'insula-varais', nome: 'Ínsula dos Varais', x: 172, w: 9, ...C, tipo: 'casa', jeito: 'insula-varais', telhado: '#9a5040', parede: '#dcc4a0', porta: 176,
    fechada: 'Um lençol molhado cai na sua cabeça. Quando você tira, a porta já fechou.',
  },
  {
    id: 'carpintaria', nome: 'Carpintaria', x: 183, w: 7, ...C, tipo: 'casa', jeito: 'carpintaria', telhado: '#8a6a4a', parede: '#c8b090', porta: 186,
    fechada: 'O carpinteiro está fazendo uma porta nova. Para a carpintaria. A velha ele usou para fazer um banco.',
  },
  {
    id: 'estabulo', nome: 'Estábulo das Mulas', x: 190, w: 7, ...C, tipo: 'casa', jeito: 'estabulo', telhado: '#7a5a3a', parede: '#b89a70', porta: 193,
    fechada: 'Uma mula põe a cabeça para fora e olha para você com o maior desprezo do mundo.',
  },
];

/** As ruas, os becos e o canto (antes dos prédios). */
export function montarSubura(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  R(130, 26, 196, 28, RUA.SEIXO); // a rua de cima
  R(130, 38, 196, 41, RUA.LAJOTA); // a rua grande
  R(130, 51, 196, 53, RUA.TIJOLO); // a rua de baixo
  // os becos que ligam uma rua na outra
  for (const x of [137, 163, 181]) R(x, 29, x + 1, 37, RUA.TERRA);
  for (const x of [139, 162, 181]) R(x, 42, x + 1, 50, RUA.TERRA);
  R(145, 20, 146, 25, RUA.TERRA); // o beco sem saída da lavanderia
  R(192, 20, 196, 25, RUA.CACO); // o canto do altar
}

export const moveisDaSubura: Roma['moveis'] = [
  // a taverna: barris, o balcão, as mesas e o banco (dá para sentar e esperar a noite)
  { x: 162, y: 21, tipo: 'barris-taverna' },
  { x: 163, y: 21, tipo: 'barris-taverna' },
  { x: 166, y: 21, tipo: 'balcao-canecos' },
  { x: 167, y: 21, tipo: 'balcao-canecos' },
  { x: 162, y: 23, tipo: 'lareira-taverna' },
  { x: 163, y: 23, tipo: 'mesa-taverna' },
  { x: 166, y: 23, tipo: 'mesa-taverna' },
  { x: 168, y: 22, tipo: 'banco-canto' },
  // a Casa do Relojoeiro (a planta grande de dentro troca estes: plantaCasaRelojoeiro.ts)
  { x: 140, y: 33, tipo: 'estante' },
  { x: 141, y: 33, tipo: 'estante' },
  { x: 144, y: 33, tipo: 'cama' },
  { x: 144, y: 35, tipo: 'escrivaninha' },
  // a oficina do Fio: as bancadas e os canos
  { x: 166, y: 33, tipo: 'mesa-oficina' },
  { x: 167, y: 33, tipo: 'mesa-oficina' },
  { x: 171, y: 33, tipo: 'canos' },
  { x: 171, y: 34, tipo: 'canos' },
  { x: 171, y: 35, tipo: 'canos' },
  { x: 166, y: 36, tipo: 'mesa-oficina' },
];

export const enfeitesDaSubura: Enfeite[] = [
  { id: 'varal-beco-1', tipo: 'varal', x: 137, y: 34, ate: 139 },
  { id: 'varal-beco-2', tipo: 'varal', x: 163, y: 35, ate: 165 },
  { id: 'varal-lavanderia', tipo: 'varal', x: 145, y: 22, ate: 147 },
  { id: 'varal-beco-3', tipo: 'varal', x: 181, y: 47, ate: 183 },
  { id: 'varal-beco-4', tipo: 'varal', x: 139, y: 46, ate: 141 },
  { id: 'altar-esquina', tipo: 'altar-esquina', x: 194, y: 21 },
  { id: 'barris-canto', tipo: 'barris', x: 192, y: 20 },
  { id: 'lixo-1', tipo: 'lixo', x: 135, y: 28 },
  { id: 'lixo-2', tipo: 'lixo', x: 178, y: 53 },
  { id: 'fonte-subura', tipo: 'fonte', x: 148, y: 39 },
  { id: 'lampiao-subura-1', tipo: 'lampiao', x: 161, y: 38 },
  { id: 'lampiao-subura-2', tipo: 'lampiao', x: 176, y: 28 },
  { id: 'lampiao-subura-3', tipo: 'lampiao', x: 134, y: 53 },
  { id: 'banca-velas', tipo: 'banca', x: 188, y: 38 },
  { id: 'banca-sucata', tipo: 'banca', x: 186, y: 28 },
  { id: 'barris-taverna', tipo: 'barris', x: 169, y: 28 },
];

export const passagensDaSubura: Passagem[] = [
  { id: 'escada-mao-lavanderia', tipo: 'escadaMao', a: { andar: 'rua', x: 144, y: 26 }, b: { andar: 'telhado', x: 144, y: 23 } },
  { id: 'escada-sapataria', tipo: 'escada', a: { andar: 'rua', x: 160, y: 26 }, b: { andar: 'telhado', x: 160, y: 23 } },
  { id: 'bueiro-oeste', tipo: 'bueiro', a: { andar: 'rua', x: 134, y: 39 }, b: { andar: 'baixo', x: 134, y: 39 } },
  { id: 'bueiro-meio', tipo: 'bueiro', a: { andar: 'rua', x: 172, y: 40 }, b: { andar: 'baixo', x: 172, y: 40 } },
  { id: 'bueiro-leste', tipo: 'bueiro', a: { andar: 'rua', x: 188, y: 52 }, b: { andar: 'baixo', x: 188, y: 52 } },
];

export function salaDoCofre(): SalaRoma {
  // O COFRE DO COBRADOR (igual à cena dos atos, e do tamanho do prédio por fora): a parede de tábuas
  // escuras com as vigas douradas, a porta redonda do cofre com o olho no meio, o ábaco e as engrenagens,
  // a balança na mesa, os montes de moedas de ouro, a estante dos livros de contas e os sacos.
  const w = 11;
  const h = 9;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  retangulo(g, w, 4, 4, 6, h - 2, SALA.TAPETE);
  const moveis: SalaRoma['moveis'] = [
    { x: 1, y: 2, tipo: 'abaco' }, { x: 2, y: 2, tipo: 'engrenagens-parede' },
    { x: 4, y: 2, tipo: 'porta-cofre' }, { x: 5, y: 2, tipo: 'porta-cofre' }, { x: 6, y: 2, tipo: 'porta-cofre' },
    { x: 8, y: 2, tipo: 'estante-contas' }, { x: 9, y: 2, tipo: 'estante-contas' },
    { x: 2, y: 4, tipo: 'balanca-ouro' },
    { x: 9, y: 4, tipo: 'saco-moedas' },
    { x: 1, y: 6, tipo: 'pilha-ouro' }, { x: 2, y: 6, tipo: 'pilha-ouro' }, { x: 8, y: 6, tipo: 'pilha-ouro' }, { x: 9, y: 6, tipo: 'pilha-ouro' },
  ];
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  g[(h - 1) * w + 5] = SALA.SAIDA;
  return { id: 'cofre', nome: 'Cofre do Cobrador', estilo: 'cofre', w, h, grade: g, entrada: [5, h - 2], moveis };
}

export const pessoasDaSubura: PessoaRoma[] = [
  {
    id: 'marcelo', nome: 'Marcelo, o taverneiro', quem: 'cozinheiro', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[166, 22], [167, 22]],
    falas: [
      { quem: 'cozinheiro', texto: 'Entrou e o telhado sumiu? Normal. Aqui dentro ninguém repara em nada. É o melhor lugar de Roma para falar baixo.' },
      { quem: 'cozinheiro', texto: 'O caneco da placa é torto porque eu caí da escada pendurando. Virou o nome. Senta no banco do canto, se quiser esperar a noite.' },
    ],
  },
  {
    // a Dona Calpúrnia, a viúva do relojoeiro (a Lívia mora na Biblioteca: campoMarte.ts e quartoDaLivia.ts)
    id: 'calpurnia', nome: 'Dona Calpúrnia', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.4,
    rota: [[141, 35], [142, 35]],
    falas: [
      { quem: 'povo', texto: 'Entra e fecha a porta. Se alguém perguntar, você veio consertar a goteira. O Teófilo consertava tudo nesta casa. Menos a goteira.' },
      { quem: 'povo', texto: 'De manhã a casa enche de criança: a Lei fechou a escola do Mestre Lino, então eu ensino aqui. Os meus netos acham que eu sou brava. Eles têm razão.', emocao: 'feliz' },
    ],
  },
  {
    id: 'fio-oficina', nome: 'Fio', quem: 'fio', andar: 'rua', pausa: 4000, velocidade: 0.7,
    rota: [[168, 34], [169, 34]],
    falas: [
      { quem: 'fio', texto: 'Cuidado com os canos! Cada um faz um som. Eu estou montando um que toca sozinho quando venta.' },
      { quem: 'fio', texto: 'Aquele do canto quase toca a música da minha irmã. Quase. Falta uma nota que eu não lembro.', emocao: 'triste' },
    ],
  },
  {
    id: 'ventidio', nome: 'Ventídio, o cobrador', quem: 'cobrador', andar: 'sala:cofre', pausa: 3000, velocidade: 0.6,
    rota: [[3, 5], [7, 5]],
    falas: [
      { quem: 'cobrador', texto: 'Tudo tem preço na Baixada. Até o silêncio. Principalmente o silêncio.' },
      { quem: 'cobrador', texto: 'Não toque na porta do cofre. Cada moeda aqui tem nome, e eu sei todos de cor.' },
    ],
  },
  {
    id: 'lucio', nome: 'Lúcio, o guarda do cofre', quem: 'guarda', andar: 'rua', pausa: 4200, velocidade: 0.6,
    rota: [[155, 39], [159, 39]],
    falas: [
      { quem: 'guarda', texto: 'Pode entrar, o Cobrador gosta de visita. Sair é que custa caro.' },
      { quem: 'guarda', texto: 'Às vezes eu ouço barulho de moeda embaixo da rua. Deve ser o eco. Deve.' },
    ],
  },
  {
    id: 'rufina', nome: 'Dona Rufina, a lavadeira', quem: 'feirante', andar: 'rua', pausa: 3200, velocidade: 0.7,
    rota: [[139, 27], [143, 27]],
    falas: [
      { quem: 'feirante', texto: 'A escada de mão do lado da lavanderia sobe para os telhados. Pode subir, mas não pisa nos lençóis.' },
      { quem: 'feirante', texto: 'Lavo a roupa do bairro inteiro. Sei de todo mundo pelas manchas. A do Cobrador nunca tem mancha nenhuma. Isso me preocupa.' },
    ],
  },
  {
    id: 'tito', nome: 'Tito, o sapateiro', quem: 'povo', andar: 'rua', pausa: 3600, velocidade: 0.6,
    rota: [[156, 27], [158, 27]],
    falas: [
      { quem: 'povo', texto: 'A escada do lado da minha loja vai para o telhado. Lá de cima dá para ver o Fórum inteiro. E o Fórum não vê você.' },
      { quem: 'povo', texto: 'A Lei mandou fazer só um modelo de sandália. Eu faço o mesmo modelo em vinte cores. Ninguém disse nada sobre cor.' },
    ],
  },
  {
    id: 'nico', nome: 'Nico', quem: 'crianca', andar: 'telhado', pausa: 700, velocidade: 2,
    rota: [[132, 18], [142, 20], [151, 17], [158, 21], [146, 19]], // 10/12: volta pelo vão do muro (antes atravessava)
    falas: [
      { quem: 'crianca', texto: 'Aqui em cima é o meu bairro. Lá embaixo é dos adultos. A tábua do beco aguenta, eu já pulei nela cem vezes.' },
      { quem: 'crianca', texto: 'Tem bueiro na rua grande que dá no esgoto. Lá embaixo alguém riscou uma música na parede. Eu não sei ler música.' },
    ],
  },
  {
    id: 'opia', nome: 'Velha Ópia, a ervanária', quem: 'povo', andar: 'rua', pausa: 4800, velocidade: 0.4,
    rota: [[157, 52], [159, 52]],
    falas: [
      { quem: 'povo', texto: 'Hortelã para a barriga, alecrim para a memória. Para a Lei, não tem chá que resolva.' },
      { quem: 'povo', texto: 'Desce o Argileto e você está na Via Sacra. Sobe, e está em casa. Quem é da Baixada sabe a diferença.' },
    ],
  },
  {
    id: 'prisco', nome: 'Prisco, o da comida de rua', quem: 'cozinheiro', andar: 'rua', pausa: 2600, velocidade: 0.7,
    rota: [[150, 52], [152, 52]],
    falas: [
      { quem: 'cozinheiro', texto: 'Linguiça, grão-de-bico e vinho quente! O balcão é aqui fora: os potes ficam enterrados nele para não esfriar.' },
      { quem: 'cozinheiro', texto: 'A receita é do meu avô. A Lei quis saber a receita. Eu disse que era só uma: a minha.' },
    ],
  },
  {
    id: 'galba', nome: 'Galba, o freguês', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.5,
    rota: [[162, 27], [164, 28]],
    falas: [
      { quem: 'povo', texto: 'Eu tinha uma pergunta muito importante. Esqueci qual. Deve ter sido a Lei.' },
      { quem: 'povo', texto: 'Não, não estou bêbado. Estou pensando de lado.' },
    ],
  },
  {
    id: 'vulcacio', nome: 'Vulcácio, o ferreiro', quem: 'povo', andar: 'rua', pausa: 3400, velocidade: 0.7,
    rota: [[172, 27], [175, 27]],
    falas: [
      { quem: 'povo', texto: 'Me mandaram fazer mil olhos de ferro para pendurar nas esquinas. Fiz novecentos e noventa e nove. Um deles saiu piscando.' },
      { quem: 'povo', texto: 'O Fio, da oficina da rua grande, me pede peça estranha toda semana. Nunca diz para quê. Eu gosto dele.' },
    ],
  },
  {
    id: 'lia', nome: 'Lia', quem: 'crianca', andar: 'rua', pausa: 600, velocidade: 1.9,
    rota: [[184, 39], [189, 40], [185, 41]],
    falas: [
      { quem: 'crianca', texto: 'Eu e o Nico apostamos quem chega primeiro na fonte. Ele sempre vai pelo telhado. É roubo.' },
    ],
  },
  {
    id: 'marcial', nome: 'Marcial, o guarda da ronda', quem: 'guarda', andar: 'rua', pausa: 2000, velocidade: 0.9,
    rota: [[132, 41], [194, 41]],
    falas: [
      { quem: 'guarda', texto: 'Ronda da Baixada. Rua de cima, rua grande, rua de baixo. Todo dia. Eu conheço cada pedra pelo nome.' },
      { quem: 'guarda', texto: 'Se vir alguém com livro, avisa. Se vir alguém com livro e cara de boa pessoa, avisa mais devagar.' },
    ],
  },
];

export const coisasDaSubura: CoisaRoma[] = [
  { id: 'cano-fio', andar: 'rua', x: 171, y: 34, falas: [{ quem: 'narrador', texto: 'Canos de tamanhos diferentes amarrados juntos. Quando passa um vento pela janela, eles tocam três notas. A quarta falta.' }] },
  { id: 'altar-esquina', andar: 'rua', x: 194, y: 21, falas: [{ quem: 'narrador', texto: 'O altarzinho dos deuses da esquina. Velas, flores murchas e um bilhete dobrado: "que a minha filha volte".' }] },
  { id: 'fonte-subura', andar: 'rua', x: 148, y: 39, falas: [{ quem: 'narrador', texto: 'A fonte do bairro. A água sai da boca de um leão sem nariz. Todo mundo da Baixada passa aqui pelo menos uma vez por dia.' }] },
  { id: 'livro-contas', andar: 'sala:cofre', x: 2, y: 4, falas: [{ quem: 'narrador', texto: 'O livro de contas. Nomes, dívidas e datas. Na última página, uma lista diferente: QUEM PERGUNTOU DEMAIS. Cada nome tem uma multa.' }] },
  { id: 'musica-eco', andar: 'baixo', x: 151, y: 36, falas: [{ quem: 'narrador', texto: 'Na parede do esgoto, alguém riscou linhas e pontinhos: uma música. Embaixo, uma palavra só: ECO.' }] },
  { id: 'moedas-cofre', andar: 'baixo', x: 157, y: 36, falas: [{ quem: 'narrador', texto: 'Bem em cima daqui fica o cofre. Pela pedra, dá para ouvir alguém contando moedas. E errando a conta.' }] },
];
