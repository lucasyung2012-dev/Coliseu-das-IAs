import { RUA, SALA, criarGrade, retangulo, type CoisaRoma, type Enfeite, type Passagem, type PessoaRoma, type Predio, type SalaRoma } from './romaNova';

/**
 * O COLISEU E O LUDUS (Lote 4 da Roma nova, 05/12/2026). A Via Sacra, sem a barricada, chega na praça do
 * Coliseu. Lá ficam:
 * - a praça, com a fonte cônica, o Colosso do Censor (ainda no andaime) e as lojas dos dias de Jogos;
 * - uma escadinha que sobe para a rua de baixo da Subura;
 * - o Coliseu: a porta grande leva para dentro da arena (sala própria, com o camarote do Censor, os
 *   alçapões do Hipogeu e o portão do túnel com os noventa e nove riscos);
 * - atrás dele, a Rua dos Gladiadores e o LUDUS: o portão com a bandeira, o pátio de treino (o boneco,
 *   o poste do revezamento, o quadro do Brutus), a cozinha, a enfermaria, a armaria, a casa do Brutus,
 *   a forja, as celas e o salão dos troféus;
 * - o alçapão do pátio, que desce para o túnel que vai dar na arena;
 * - o caminho da Via Ápia (antes fechado por um tapume; desde o Lote 7, desce até a estrada).
 *
 * Tudo do jeito novo: ninguém passa por trás, quase tudo abre por dentro, nada se repete. As falas são
 * RASCUNHO (o Lucas reescreve).
 */

const NORTE = { y: 57, h: 5, alto: 3 }; // as lojas da praça (a frente na linha 62)
const LUDUS_1 = { y: 102, h: 5, alto: 3 }; // a fileira de cima do Ludus (a frente no pátio, linha 107)
const LUDUS_2 = { y: 118, h: 4, alto: 3 }; // a fileira de baixo (a frente no corredor, linha 122)

export const COLISEU: Predio[] = [
  // ---- as lojas da praça
  { id: 'lembrancas', nome: 'Lembranças dos Jogos', x: 160, w: 7, ...NORTE, tipo: 'casa', jeito: 'lembrancas', telhado: '#a4523a', parede: '#e8d8b8', porta: 163 },
  { id: 'apostas', nome: 'Apostas do Tércio', x: 167, w: 6, ...NORTE, tipo: 'casa', jeito: 'apostas', telhado: '#6a5a4a', parede: '#c8b898', porta: 169 },
  { id: 'casa-arauto', nome: 'Casa do Arauto dos Jogos', x: 173, w: 6, ...NORTE, tipo: 'casa', jeito: 'casa-arauto', telhado: '#8a3a4a', parede: '#e0ccb4', porta: 175 },
  { id: 'almofadas', nome: 'Almofadas e Toldos da Víbia', x: 179, w: 6, ...NORTE, tipo: 'casa', jeito: 'almofadas', telhado: '#b4683a', parede: '#ecdcc0', porta: 181 },
  { id: 'hospedaria', nome: 'Hospedaria dos Lutadores', x: 188, w: 10, ...NORTE, tipo: 'casa', jeito: 'hospedaria', telhado: '#7a4a32', parede: '#d4bc98', porta: 192 },
  // ---- o Coliseu
  { id: 'coliseu', nome: 'O Coliseu', x: 162, y: 79, w: 36, h: 17, alto: 8, tipo: 'grande', jeito: 'coliseu', telhado: '#a89a7a', parede: '#d8c8a8', porta: 179, sala: 'arena' },
  // ---- o Ludus: a fileira de cima (a frente dá para o pátio)
  { id: 'refeitorio', nome: 'Cozinha do Ludus', x: 166, w: 7, ...LUDUS_1, tipo: 'casa', jeito: 'refeitorio', telhado: '#8a5a3a', parede: '#d8c4a0', porta: 169 },
  { id: 'enfermaria', nome: 'Enfermaria da Gala', x: 173, w: 5, ...LUDUS_1, tipo: 'casa', jeito: 'enfermaria', telhado: '#6a7a6a', parede: '#ece4d4', porta: 175 },
  { id: 'armaria', nome: 'Armaria do Ludus', x: 181, w: 6, ...LUDUS_1, tipo: 'casa', jeito: 'armaria', telhado: '#5a5450', parede: '#a8a090', porta: 183 },
  { id: 'sala-brutus', nome: 'Casa do Brutus', x: 187, w: 11, ...LUDUS_1, tipo: 'casa', jeito: 'sala-brutus', telhado: '#7a3a2a', parede: '#c8a880', porta: 192 },
  // ---- o Ludus: a fileira de baixo (a frente dá para o corredor)
  { id: 'forja-ludus', nome: 'Forja do Ludus', x: 168, w: 8, ...LUDUS_2, tipo: 'grande', jeito: 'forja-ludus', telhado: '#4a3e36', parede: '#9a8470', porta: 171, sala: 'forja' },
  { id: 'celas', nome: 'As Celas', x: 176, w: 10, ...LUDUS_2, tipo: 'grande', jeito: 'celas', telhado: '#6a625a', parede: '#a09888', porta: 180, sala: 'celas' },
  { id: 'trofeus', nome: 'Salão dos Troféus', x: 186, w: 10, ...LUDUS_2, tipo: 'casa', jeito: 'trofeus', telhado: '#8a6a2a', parede: '#e8dcc0', porta: 190 },
];

/** O chão do bairro, as ruas em volta do Coliseu e o Ludus (antes dos prédios). */
export function montarColiseu(R: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  // a praça e as ruas em volta do Coliseu
  R(160, 62, 197, 97, RUA.TRAVERTINO);
  R(160, 64, 166, 71, RUA.BASALTO); // a Via Sacra chegando
  R(185, 54, 187, 61, RUA.DEGRAU); // a escadinha que sobe para a Subura
  // o caminho da Via Ápia (fechado mais embaixo)
  R(160, 98, 164, 125, RUA.PISADO);
  // o Ludus: o muro em volta, o portão, os corredores, o pátio e o alçapão
  R(165, 98, 197, 126, RUA.MURO);
  R(166, 99, 197, 125, RUA.PISADO);
  R(178, 98, 180, 98, RUA.PISADO); // o portão
  R(166, 107, 197, 114, RUA.AREIA); // o pátio de treino
  R(190, 112, 190, 112, RUA.ALCAPAO);
}

export const enfeitesDoColiseu: Enfeite[] = [
  { id: 'meta-sudans', tipo: 'meta', x: 170, y: 66 },
  { id: 'colosso', tipo: 'colosso', x: 189, y: 66 },
  { id: 'banca-figurinhas', tipo: 'banca', x: 174, y: 70 },
  { id: 'banca-pao-doce', tipo: 'banca', x: 183, y: 64 },
  { id: 'lampiao-coliseu-1', tipo: 'lampiao', x: 178, y: 70 },
  { id: 'lampiao-coliseu-2', tipo: 'lampiao', x: 196, y: 63 },
  { id: 'lampiao-coliseu-3', tipo: 'lampiao', x: 162, y: 96 },
  { id: 'lampiao-coliseu-4', tipo: 'lampiao', x: 196, y: 96 },
  { id: 'placa-apia', tipo: 'placa', x: 164, y: 97 },
  { id: 'portao-ludus', tipo: 'portao-ludus', x: 177, y: 98 },
  { id: 'bandeira-ludus', tipo: 'bandeira', x: 167, y: 109 },
  { id: 'boneco', tipo: 'boneco', x: 172, y: 110 },
  { id: 'poste-revezamento', tipo: 'poste', x: 184, y: 111 },
  { id: 'quadro-brutus', tipo: 'quadro', x: 186, y: 108 },
  { id: 'pesos', tipo: 'pesos', x: 193, y: 109 },
  { id: 'bebedouro', tipo: 'bebedouro', x: 175, y: 113 },
];

export const passagensDoColiseu: Passagem[] = [
  // o alçapão do pátio do Ludus desce para o túnel, e o túnel sobe na arena
  { id: 'alcapao-ludus', tipo: 'descida', a: { andar: 'rua', x: 190, y: 112 }, b: { andar: 'baixo', x: 190, y: 111 } },
  { id: 'tunel-arena', tipo: 'descida', a: { andar: 'sala:arena', x: 3, y: 12 }, b: { andar: 'baixo', x: 189, y: 88 } },
];

/** A ARENA (dentro do Coliseu): a areia oval no meio e a arquibancada em volta, com o camarote. */
export function salaDaArena(): SalaRoma {
  const w = 36;
  const h = 24;
  const g = criarGrade(w, h, SALA.PAREDE);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (((x + 0.5 - 18) / 15.6) ** 2 + ((y + 0.5 - 12) / 9.6) ** 2 <= 1) g[y * w + x] = SALA.PISO;
  // a entrada da porta grande (embaixo) e a boca do túnel (à esquerda)
  for (let y = 20; y < h - 1; y++) g[y * w + 18] = SALA.PISO;
  g[(h - 1) * w + 18] = SALA.SAIDA;
  g[12 * w + 2] = SALA.PISO;
  g[12 * w + 3] = SALA.PISO;
  const moveis: SalaRoma['moveis'] = [
    { x: 12, y: 12, tipo: 'alcapao-arena' },
    { x: 18, y: 8, tipo: 'alcapao-arena' },
    { x: 24, y: 14, tipo: 'alcapao-arena' },
    { x: 2, y: 11, tipo: 'portao-tunel' },
  ];
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  return { id: 'arena', nome: 'A Arena', estilo: 'arena', w, h, grade: g, entrada: [18, h - 2], moveis };
}

/** AS CELAS (igual à cena dos atos, e do tamanho do prédio por fora): pedra escura, a janelinha gradeada
 * lá no alto, as três celas lado a lado atrás da grade e o corredor na frente. Cada cela tem o canto de um. */
export function salaDasCelas(): SalaRoma {
  const w = 10;
  const h = 9;
  const g = criarGrade(w, h, SALA.PAREDE);
  retangulo(g, w, 1, 6, w - 2, 7, SALA.PISO); // o corredor
  for (const x0 of [1, 4, 7]) retangulo(g, w, x0, 2, x0 + 1, 4, SALA.PISO);
  const moveis: SalaRoma['moveis'] = [];
  for (const x0 of [1, 4, 7]) moveis.push({ x: x0 + 1, y: 5, tipo: 'grade-cela' });
  for (const x0 of [1, 4, 7]) g[5 * w + x0] = SALA.PISO; // a porta de cada cela (aberta agora)
  moveis.push(
    { x: 1, y: 2, tipo: 'cama-cela' }, { x: 2, y: 2, tipo: 'pilha-livros' }, // a do Cassius
    { x: 4, y: 2, tipo: 'cama-cela' }, { x: 5, y: 2, tipo: 'rede-pendurada' }, // a do Octavius
    { x: 7, y: 2, tipo: 'cama-cela' }, { x: 8, y: 2, tipo: 'telescopio' }, // a do Helios
  );
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  g[(h - 1) * w + 4] = SALA.SAIDA;
  return { id: 'celas', nome: 'As Celas', estilo: 'celas', w, h, grade: g, entrada: [4, h - 2], moveis };
}

/** A FORJA DO LUDUS (igual à cena dos atos, do tamanho do prédio por fora com o telhado): a parede de
 * tijolo escuro, o forno de pedra com o fogo, as ferramentas penduradas, o escudo, o portão em arco e o
 * cavalete das armas; no meio, a bigorna, e no canto o balde de temperar e o amolador. */
export function salaDaForja(): SalaRoma {
  const w = 8;
  const h = 7;
  const g = criarGrade(w, h, SALA.NADA);
  retangulo(g, w, 0, 0, w - 1, h - 1, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  const moveis: SalaRoma['moveis'] = [
    { x: 1, y: 2, tipo: 'forno-pedra' }, { x: 2, y: 2, tipo: 'forno-pedra' },
    { x: 3, y: 2, tipo: 'ferramentas-parede' }, { x: 4, y: 2, tipo: 'escudo-redondo' }, { x: 5, y: 2, tipo: 'porta-arco-forja' }, { x: 6, y: 2, tipo: 'suporte-armas' },
    { x: 1, y: 4, tipo: 'balde-tempera' }, { x: 3, y: 4, tipo: 'bigorna' }, { x: 6, y: 4, tipo: 'amolador' },
  ];
  for (const m of moveis) g[m.y * w + m.x] = SALA.MOVEL;
  g[(h - 1) * w + 3] = SALA.SAIDA;
  return { id: 'forja', nome: 'Forja do Ludus', estilo: 'forja', w, h, grade: g, entrada: [3, h - 2], moveis };
}

export const pessoasDoColiseu: PessoaRoma[] = [
  {
    id: 'celso', nome: 'Celso, o das lembranças', quem: 'povo', andar: 'rua', pausa: 3000, velocidade: 0.7,
    rota: [[161, 63], [165, 63]],
    falas: [
      { quem: 'povo', texto: 'Bonequinho de gladiador! Pintado à mão! O do Cassius vem com escudo, o do Octavius com rede, o do Helios brilha no escuro. Mais ou menos.' },
      { quem: 'povo', texto: 'Os do Censor não vendem. Eu faço porque a Lei manda, e eles ficam lá no fundo da prateleira, pegando poeira.' },
    ],
  },
  {
    id: 'tercio', nome: 'Tércio, o das apostas', quem: 'povo', andar: 'rua', pausa: 3800, velocidade: 0.5,
    rota: [[168, 63], [171, 64]],
    falas: [
      { quem: 'povo', texto: 'Três contra o Censor? A conta não fecha. Mas a conta também não fechava para o Brutus, e ele ganhou noventa e nove.' },
      { quem: 'povo', texto: 'Aposta pequena, sorriso grande. Aposta grande, sorriso nenhum. Essa é a única lei que eu sigo.' },
    ],
  },
  {
    id: 'vibia', nome: 'Víbia, a das almofadas', quem: 'feirante', andar: 'rua', pausa: 3200, velocidade: 0.6,
    rota: [[180, 63], [182, 63]],
    falas: [
      { quem: 'feirante', texto: 'Arquibancada de pedra, três horas de luta. Leva uma almofada, querido. As suas costas vão agradecer no quarto ato.' },
      { quem: 'feirante', texto: 'E o toldo, se o sol estiver forte. O Coliseu tem um toldo enorme em cima, mas ele nunca cobre o lugar dos pobres.' },
    ],
  },
  {
    id: 'quintino', nome: 'Quintino', quem: 'crianca', andar: 'rua', pausa: 900, velocidade: 1.7,
    rota: [[172, 68], [177, 68], [176, 66]],
    falas: [
      { quem: 'crianca', texto: 'Eu perdi a minha estrela de pano! Joguei da arquibancada na última luta e ela caiu na arena. Lá dentro ninguém deixa eu entrar.' },
      { quem: 'crianca', texto: 'Se você achar, pode ficar. Não, mentira, devolve. É a minha estrela da sorte.' },
    ],
  },
  {
    id: 'aurelia', nome: 'Dona Aurélia, a hospedeira', quem: 'feirante', andar: 'rua', pausa: 4200, velocidade: 0.5,
    rota: [[190, 63], [194, 63]],
    falas: [
      { quem: 'feirante', texto: 'Aqui dorme lutador de tudo quanto é canto: da Gália, do Egito, de Óstia. Todos roncam na mesma língua.' },
      { quem: 'feirante', texto: 'Teve um que deixou um bilhete embaixo da cama: "se eu não voltar, a cama é sua". Eu guardo a cama dele até hoje.' },
    ],
  },
  {
    id: 'enio', nome: 'Ênio, o viajante', quem: 'povo', andar: 'rua', pausa: 4000, velocidade: 0.6,
    rota: [[168, 69], [175, 69]],
    falas: [
      { quem: 'povo', texto: 'Vim de Óstia só para ver o Coliseu. É maior do que me contaram. E mais quieto do que eu esperava.' },
      { quem: 'povo', texto: 'Na minha cidade, o povo canta nos Jogos. Aqui parece que todo mundo tem medo de errar a letra.' },
    ],
  },
  {
    id: 'rufio', nome: 'Rúfio, o porteiro do Coliseu', quem: 'guarda', andar: 'rua', pausa: 3600, velocidade: 0.6,
    rota: [[170, 96], [176, 96]],
    falas: [
      { quem: 'guarda', texto: 'Hoje não tem luta. Pode entrar e olhar a arena vazia. É bonita assim, sem ninguém gritando.' },
      { quem: 'guarda', texto: 'Cuidado com os alçapões no chão da areia. Lá embaixo é o Hipogeu. E lá ninguém entra. Nem eu.' },
    ],
  },
  {
    id: 'brutus', nome: 'Brutus', quem: 'brutus', andar: 'rua', pausa: 4500, velocidade: 0.45,
    rota: [[177, 109], [183, 109]],
    falas: [
      { quem: 'brutus', texto: 'Hunf. Treino é de manhã, de tarde e de noite. Entre um e outro, a gente come.' },
      { quem: 'brutus', texto: 'O boneco ali já apanhou de três gerações de gladiador. Ele aguenta. Bate com vontade.' },
    ],
  },
  {
    id: 'taurino', nome: 'Mestre Taurino, o ferreiro do Ludus', quem: 'povo', andar: 'rua', pausa: 3400, velocidade: 0.6,
    rota: [[169, 123], [174, 123]],
    falas: [
      { quem: 'povo', texto: 'Escudo, gládio, tridente, rede com peso. Eu conserto tudo. Só não conserto coração partido: isso é com a Gala.' },
      { quem: 'povo', texto: 'Traz peça de luta para a forja, que eu transformo em coisa melhor. É para isso que serve o fogo.' },
    ],
  },
  {
    id: 'gala', nome: 'Gala, a enfermeira', quem: 'feirante', andar: 'rua', pausa: 3800, velocidade: 0.6,
    rota: [[173, 108], [176, 108]],
    falas: [
      { quem: 'feirante', texto: 'Senta, deixa eu ver esse braço. Hunf. Você é igual ao Brutus: quebra e diz que foi só um arranhão.' },
      { quem: 'feirante', texto: 'Eu costuro gladiador há vinte anos. Ponto pequeno, ponto bem feito. A cicatriz fica, mas fica bonita.' },
    ],
  },
  {
    id: 'fabricio', nome: 'Fabrício, o cozinheiro do Ludus', quem: 'cozinheiro', andar: 'rua', pausa: 3000, velocidade: 0.7,
    rota: [[167, 108], [170, 108]],
    falas: [
      { quem: 'cozinheiro', texto: 'Mingau de cevada e feijão. Todo dia. Gladiador precisa de força, não de surpresa.' },
      { quem: 'cozinheiro', texto: 'Uma vez por mês eu faço bolo de mel. É o único dia em que ninguém briga no Ludus.' },
    ],
  },
  {
    id: 'cipiao', nome: 'Cipião, o armeiro', quem: 'guarda', andar: 'rua', pausa: 3600, velocidade: 0.6,
    rota: [[181, 108], [185, 108]],
    falas: [
      { quem: 'guarda', texto: 'Cada arma no seu lugar, cada escudo no seu gancho. Se faltar uma, eu sei na hora. Já faltou uma rede. Adivinha de quem.' },
    ],
  },
  {
    id: 'ticio', nome: 'Tício, o novato', quem: 'povo', andar: 'rua', pausa: 1500, velocidade: 1.1,
    rota: [[170, 111], [174, 112], [171, 113]],
    falas: [
      { quem: 'povo', texto: 'Cheguei semana passada. O Brutus diz que eu bato no boneco como quem pede desculpa.' },
      { quem: 'povo', texto: 'Um dia eu vou ser igual a vocês três. Ou pelo menos igual ao boneco: aguentar bastante.' },
    ],
  },
  {
    id: 'flavio', nome: 'Flávio, o guarda do caminho', quem: 'guarda', andar: 'rua', pausa: 5000, velocidade: 0.6,
    rota: [[161, 121], [163, 121]],
    falas: [
      { quem: 'guarda', texto: 'Me mudaram de lugar duas vezes: primeiro a barricada da Via Sacra, depois o tapume daqui. Agora tiraram o tapume e eu guardo... o lugar onde ele ficava.' },
      { quem: 'guarda', texto: 'Ordens de cima. Bem de cima. De quem desenha a cidade.' },
    ],
  },
  // dentro da arena
  {
    id: 'albino', nome: 'Albino, o arauto dos Jogos', quem: 'arauto', andar: 'sala:arena', pausa: 3800, velocidade: 0.6,
    rota: [[14, 6], [22, 6]],
    falas: [
      { quem: 'arauto', texto: 'Senhoras e senhores... ah, desculpa. Ensaio. Eu ensaio sempre, até sozinho. A voz é tudo.' },
      { quem: 'arauto', texto: 'Daqui do meio da arena, eu sussurro e lá em cima escutam. O Coliseu foi feito para ouvir. É pena que só ouça o Censor.' },
    ],
  },
  {
    id: 'sabino', nome: 'Sabino, o da areia', quem: 'povo', andar: 'sala:arena', pausa: 2600, velocidade: 0.8,
    rota: [[8, 15], [28, 15]],
    falas: [
      { quem: 'povo', texto: 'Eu passo o rastelo na areia depois de cada luta. Cada luta deixa um desenho diferente. A última parecia uma estrela.' },
      { quem: 'povo', texto: 'Às vezes, embaixo da areia, eu sinto o chão tremer. Tum. Tum. Como um coração de ferro.' },
    ],
  },
];

export const coisasDoColiseu: CoisaRoma[] = [
  { id: 'meta-sudans', andar: 'rua', x: 170, y: 66, falas: [{ quem: 'narrador', texto: 'A fonte cônica da praça, alta como uma casa. A água escorre pelos lados e quem chega de longe para aqui para lavar o rosto antes dos Jogos.' }] },
  { id: 'colosso', andar: 'rua', x: 190, y: 66, falas: [{ quem: 'narrador', texto: 'O Colosso do Censor, ainda no andaime. A cabeça é a única parte pronta, e olha para o Coliseu. No andaime, alguém pendurou uma meia para secar.' }] },
  { id: 'placa-apia', andar: 'rua', x: 164, y: 97, falas: [{ quem: 'narrador', texto: 'VIA ÁPIA, para o sul: o portão da muralha e as Catacumbas. Embaixo, outra placa pregada: EM OBRAS.' }] },
  { id: 'portao-ludus', andar: 'rua', x: 179, y: 98, falas: [{ quem: 'narrador', texto: 'O portão do Ludus. Na bandeira em cima, três riscos: um escudo, uma rede e um sol. Alguém bordou o terceiro pela metade.' }] },
  { id: 'boneco', andar: 'rua', x: 172, y: 110, treino: 'boneco', falas: [{ quem: 'narrador', texto: 'O boneco de treino: palha, couro e muito remendo. Alguém desenhou uma cara nele. Com o tempo, a cara foi ficando mais simpática.' }] },
  { id: 'poste-revezamento', andar: 'rua', x: 184, y: 111, treino: 'poste', falas: [{ quem: 'narrador', texto: 'O poste do revezamento. Três marcas de tempo riscadas na madeira: bronze, prata e ouro. A de ouro está sozinha lá em cima.' }] },
  { id: 'pesos', andar: 'rua', x: 193, y: 109, treino: 'pesos', falas: [{ quem: 'narrador', texto: 'As pedras de peso do pátio, cada uma com um nome riscado. A maior se chama "Mingau". Ninguém sabe por quê.' }] },
  { id: 'quadro-brutus', andar: 'rua', x: 186, y: 108, falas: [{ quem: 'narrador', texto: 'O quadro do Brutus. Escrito com carvão, em letra grande e torta: "DESAFIO DE HOJE: NÃO RECLAMAR". Riscado embaixo: "falhou".' }] },
  { id: 'bandeira-ludus', andar: 'rua', x: 167, y: 109, falas: [{ quem: 'narrador', texto: 'A bandeira do Ludus, vermelha e gasta. Dá para ver de quase toda Roma. Quando ela balança, os de dentro sabem que tem vento para treinar a rede.' }] },
  { id: 'bebedouro', andar: 'rua', x: 175, y: 113, falas: [{ quem: 'narrador', texto: 'O cocho de água do pátio. No fundo, três moedas: uma de cada um, jogadas no primeiro dia, para dar sorte.' }] },
  // dentro da arena
  { id: 'camarote', andar: 'sala:arena', x: 18, y: 3, falas: [{ quem: 'narrador', texto: 'Lá em cima, o camarote do Censor. Do lado da cadeira dele, uma segunda cadeira. Maior. Vazia. Com uma almofada roxa.' }] },
  { id: 'riscos', andar: 'sala:arena', x: 3, y: 11, falas: [{ quem: 'narrador', texto: 'Riscado no portão do túnel: noventa e nove riscos e um espaço vazio. O espaço do Brutus.' }] },
  { id: 'hipogeu', andar: 'sala:arena', x: 18, y: 9, falas: [{ quem: 'narrador', texto: 'Um alçapão de madeira no chão da arena, trancado por baixo. Encostando o ouvido: tum. Tum. Lá embaixo é o Hipogeu. Ainda não.' }] },
  { id: 'estrela-de-pano', andar: 'sala:arena', x: 30, y: 12, falas: [{ quem: 'narrador', texto: 'Na areia, meio enterrada: uma estrela de pano, pisada e suja. Deve ser a do Quintino, o menino da praça.' }] },
  // dentro das celas
  { id: 'forja-armaduras', andar: 'sala:forja', x: 3, y: 4, falas: [{ quem: 'narrador', texto: 'A bigorna do Taurino, ainda quente. Cada amassado das armaduras do Ludus passou por aqui, e ele lembra a história de todos.' }] },
  { id: 'cela-cassius', andar: 'sala:celas', x: 2, y: 3, falas: [{ quem: 'narrador', texto: 'A cela do Cassius. Livros empilhados no canto, todos com a lombada para dentro, para nenhum guarda ler o título.' }] },
  { id: 'cela-octavius', andar: 'sala:celas', x: 5, y: 3, falas: [{ quem: 'narrador', texto: 'A cela do Octavius. Uma rede de pesca pendurada como cama, e um desenho de navio riscado na parede, com o nome apagado.' }] },
  { id: 'cela-helios', andar: 'sala:celas', x: 8, y: 3, falas: [{ quem: 'narrador', texto: 'A cela do Helios. Um telescópio feito de canos apontado para a janelinha alta. Dali só dá para ver uma estrela. Ele diz que basta.' }] },
];
