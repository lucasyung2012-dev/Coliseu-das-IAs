import { VISUAIS, VISUAIS_LUDUS } from './visuais';
import { RUA, type CoisaRoma, type Enfeite, type Obstaculo, type Passagem, type PessoaRoma, type Predio } from './romaNova';

/**
 * O LUDUS NOVO (06/12/2026, o plano grande que o Lucas aprovou: docs/PLANO-LUDUS-FORJA.md). Já nas
 * coordenadas do mapa novo, ao lado do Coliseu, bem maior que o de antes:
 * - em cima, de frente para o pátio: a cozinha e a enfermaria (à esquerda do portão), a FORJA logo na
 *   entrada (à direita), o túnel atrás da forja (o portão de tranca, que desce para o túnel da arena e das
 *   catacumbas) e a armaria;
 * - à esquerda, os QUARTOS dos três (cada fachada de um jeito) e, embaixo deles, as celas velhas (onde eles
 *   começam na história);
 * - no meio, o PÁTIO de areia: os bonecos (de palha, de couro, de escudo e o remendado), o poste, os pesos,
 *   a cerca de lanças, os bancos, a bandeira, o quadro do Brutus e os aprendizes treinando;
 * - à direita, depois da cerca, a ALA DE TREINO: a areia de duelo, a piscina, o campo de alvos, o muro de
 *   pedras, o salão escuro e o corredor das lâminas (onde os treinos das habilidades vão acontecer);
 * - no fundo: o Salão dos Troféus, a Casa do Brutus e a Sala das Batalhas, com o caminho na frente das portas.
 * Todo mundo tem um caminho certo, sem atravessar parede. As falas são RASCUNHO (o Lucas reescreve).
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

/** O muro em volta (com as pontas). */
export const LUDUS_CAIXA = { x0: 266, y0: 138, x1: 318, y1: 195 };
/** O portão (os três quadradinhos de passagem no muro de cima). */
export const PORTAO_LUDUS = { x0: 290, x1: 292, y: 138 };

const CIMA = { y: 142, h: 5, alto: 3 }; // a fileira de cima (a frente na linha 147)
const FUNDO = { y: 186, h: 6, alto: 3 }; // a fileira do fundo (a frente na linha 192)
const QUARTO = { x: 267, w: 10, h: 6, alto: 3 }; // os quartos, um embaixo do outro

export const LUDUS: Predio[] = [
  // ---- a fileira de cima
  { id: 'refeitorio', nome: 'Cozinha do Ludus', x: 277, w: 7, ...CIMA, tipo: 'casa', jeito: 'refeitorio', telhado: '#8a5a3a', parede: '#d8c4a0', porta: 280 },
  { id: 'enfermaria', nome: 'Enfermaria da Gala', x: 284, w: 5, ...CIMA, tipo: 'casa', jeito: 'enfermaria', telhado: '#6a7a6a', parede: '#ece4d4', porta: 286 },
  { id: 'forja-ludus', nome: 'Forja do Ludus', x: 294, w: 11, ...CIMA, tipo: 'grande', jeito: 'forja-ludus', telhado: '#4a3e36', parede: '#9a8470', porta: 299, sala: 'forja' },
  { id: 'armaria', nome: 'Armaria do Ludus', x: 312, w: 6, ...CIMA, tipo: 'casa', jeito: 'armaria', telhado: '#5a5450', parede: '#a8a090', porta: 314 },
  // ---- os quartos (à esquerda) e as celas velhas embaixo deles
  { id: 'quarto-cassius', nome: 'Quarto do Cassius', ...QUARTO, y: 142, tipo: 'casa', jeito: 'quarto-cassius', telhado: '#8a3a2a', parede: '#e0cca8', porta: 271 },
  { id: 'quarto-octavius', nome: 'Quarto do Octavius', ...QUARTO, y: 153, tipo: 'casa', jeito: 'quarto-octavius', telhado: '#2a5a6a', parede: '#d8d0b8', porta: 271 },
  { id: 'quarto-helios', nome: 'Quarto do Helios', ...QUARTO, y: 164, tipo: 'casa', jeito: 'quarto-helios', telhado: '#b88a2a', parede: '#ece0c0', porta: 271 },
  { id: 'celas', nome: 'As Celas Velhas', ...QUARTO, y: 175, tipo: 'grande', jeito: 'celas', telhado: '#6a625a', parede: '#a09888', porta: 271, sala: 'celas' },
  // ---- a ala de treino: o salão escuro
  { id: 'salao-escuro', nome: 'O Salão Escuro', x: 304, w: 7, y: 169, h: 5, alto: 3, tipo: 'casa', jeito: 'salao-escuro', telhado: '#2a2630', parede: '#5a5460', porta: 307 },
  // ---- o fundo
  { id: 'trofeus', nome: 'Salão dos Troféus', x: 267, w: 12, ...FUNDO, tipo: 'casa', jeito: 'trofeus', telhado: '#8a6a2a', parede: '#e8dcc0', porta: 272 },
  { id: 'sala-brutus', nome: 'Casa do Brutus', x: 283, w: 17, ...FUNDO, tipo: 'casa', jeito: 'sala-brutus', telhado: '#7a3a2a', parede: '#c8a880', porta: 291 },
  { id: 'sala-batalhas', nome: 'Sala das Batalhas', x: 304, w: 14, ...FUNDO, tipo: 'casa', jeito: 'sala-batalhas', telhado: '#4a3a5a', parede: '#d8ccd8', porta: 310 },
];

/** O chão do Ludus (antes dos prédios, que vêm por cima). */
export function montarLudus(R: Ret) {
  const { x0, y0, x1, y1 } = LUDUS_CAIXA;
  // a rua da praça chega até o portão (no meio do muro de cima)
  R(281, 135, 294, 137, RUA.PEDRA);
  R(289, 136, 293, 137, RUA.PISADO);
  // o muro, o chão batido e o portão
  R(x0, y0, x1, y1, RUA.MURO);
  R(x0 + 1, y0 + 1, x1 - 1, y1 - 1, RUA.PISADO);
  R(PORTAO_LUDUS.x0, y0, PORTAO_LUDUS.x1, y0, RUA.PISADO);
  // a entrada: um caminho de lajes do portão até o pátio
  R(290, 139, 292, 150, RUA.LAJOTA);
  // o PÁTIO de areia, com a borda de lajes
  R(279, 150, 301, 179, RUA.LAJOTA);
  R(280, 151, 300, 178, RUA.AREIA);
  // o círculo do meio (onde o Brutus fica de olho em todo mundo), de terra mais escura
  for (let y = 158; y <= 172; y++)
    for (let x = 283; x <= 299; x++) if (Math.hypot(x + 0.5 - 291.5, (y + 0.5 - 165.5) * 1.1) < 7.2) R(x, y, x, y, RUA.TERRA);
  // o TÚNEL atrás da forja: um corredor de pedra entre a forja e a armaria (o portão de tranca na boca)
  R(305, 139, 311, 146, RUA.MURO);
  R(307, 140, 309, 146, RUA.CALCADA);
  // a CERCA da ala de treino (com três passagens; em cima, a frente da forja, do túnel e da armaria fica livre)
  R(303, 149, 303, 182, RUA.MURETA);
  for (const [a, b] of [[157, 157], [165, 165], [176, 182]]) R(303, a!, 303, b!, RUA.PISADO);
  // a areia de duelo: a mureta em volta, com a entrada em cima e embaixo
  R(304, 149, 310, 156, RUA.MURETA);
  R(305, 150, 309, 155, RUA.AREIA);
  R(307, 149, 307, 149, RUA.AREIA);
  R(307, 156, 307, 156, RUA.AREIA);
  // a piscina: a beirada de pedra e a água
  R(312, 149, 317, 156, RUA.CAIS);
  R(313, 150, 316, 155, RUA.PISCINA);
  // o campo de alvos: grama, com a linha de saibro de onde se atira
  R(304, 158, 310, 164, RUA.GRAMA);
  R(304, 164, 310, 164, RUA.SAIBRO);
  // o muro de pedras: o paredão no fundo e o chão de terra
  R(312, 158, 317, 158, RUA.MURO);
  R(312, 159, 317, 164, RUA.TERRA);
  // o corredor das lâminas: comprido, com mureta dos dois lados (entra por cima e sai embaixo)
  R(312, 166, 312, 180, RUA.MURETA);
  R(317, 166, 317, 182, RUA.MURETA);
  R(313, 166, 316, 182, RUA.PEDRA);
  // o caminho na frente das portas do fundo
  R(267, 192, 317, 194, RUA.LAJOTA);
}

export const ENFEITES_LUDUS: Enfeite[] = [
  { id: 'portao-ludus', tipo: 'portao-ludus', x: 289, y: 138 },
  { id: 'bandeira-ludus', tipo: 'bandeira', x: 288, y: 148 },
  { id: 'quadro-brutus', tipo: 'quadro', x: 295, y: 149 },
  // os bonecos do pátio, cada um de um jeito
  { id: 'boneco', tipo: 'boneco', x: 283, y: 154 },
  { id: 'boneco-couro', tipo: 'boneco-couro', x: 286, y: 154 },
  { id: 'boneco-escudo', tipo: 'boneco-escudo', x: 296, y: 154 },
  { id: 'boneco-remendado', tipo: 'boneco', x: 299, y: 154 },
  { id: 'poste-revezamento', tipo: 'poste', x: 282, y: 174 },
  { id: 'pesos', tipo: 'pesos', x: 297, y: 175 },
  { id: 'cerca-lancas', tipo: 'lancas', x: 300, y: 165 },
  { id: 'bebedouro', tipo: 'bebedouro', x: 280, y: 165 },
  { id: 'banco-patio-1', tipo: 'banco', x: 286, y: 179 },
  { id: 'banco-patio-2', tipo: 'banco', x: 294, y: 179 },
  { id: 'lampiao-ludus-1', tipo: 'lampiao', x: 278, y: 150 },
  { id: 'lampiao-ludus-2', tipo: 'lampiao', x: 302, y: 149 },
  { id: 'lampiao-ludus-3', tipo: 'lampiao', x: 278, y: 179 },
  { id: 'lampiao-ludus-4', tipo: 'lampiao', x: 302, y: 175 },
  { id: 'barris-forja', tipo: 'barris', x: 302, y: 147 },
  // a ala de treino
  { id: 'placa-treino', tipo: 'placa', x: 302, y: 151 },
  { id: 'alvo-ludus-1', tipo: 'alvo', x: 305, y: 159 },
  { id: 'alvo-ludus-2', tipo: 'alvo', x: 307, y: 159 },
  { id: 'alvo-ludus-3', tipo: 'alvo', x: 309, y: 159 },
  { id: 'pedras-treino', tipo: 'pedras-treino', x: 314, y: 161 },
  { id: 'lamina-1', tipo: 'lamina', x: 314, y: 169 },
  { id: 'lamina-2', tipo: 'lamina', x: 315, y: 173 },
  { id: 'lamina-3', tipo: 'lamina', x: 314, y: 177 },
  { id: 'lamina-4', tipo: 'lamina', x: 315, y: 181 },
  { id: 'lampiao-treino-1', tipo: 'lampiao', x: 304, y: 175 },
  { id: 'lampiao-treino-2', tipo: 'lampiao', x: 310, y: 175 },
  // os vasos na frente dos quartos e das celas
  { id: 'vaso-quarto-1', tipo: 'vaso', x: 276, y: 149 },
  { id: 'vaso-quarto-2', tipo: 'vaso', x: 276, y: 160 },
  { id: 'vaso-quarto-3', tipo: 'vaso', x: 276, y: 171 },
  // no fundo: os ciprestes entre as portas
  { id: 'cipreste-fundo-1', tipo: 'cipreste', x: 280, y: 194 },
  { id: 'cipreste-fundo-2', tipo: 'cipreste', x: 302, y: 194 },
];

/** O que é sólido em cada enfeite do Ludus. */
export function solidoLudus(e: Enfeite, R: Ret) {
  if (e.tipo === 'portao-ludus') {
    R(e.x, e.y, e.x, e.y, RUA.COLUNA);
    R(e.x + 4, e.y, e.x + 4, e.y, RUA.COLUNA);
  }
  if (['boneco', 'boneco-couro', 'boneco-escudo', 'poste', 'bandeira', 'quadro', 'lampiao', 'cipreste', 'alvo', 'lamina'].includes(e.tipo)) R(e.x, e.y, e.x, e.y, RUA.ARVORE);
  if (e.tipo === 'vaso' || e.tipo === 'placa') R(e.x, e.y, e.x, e.y, RUA.COLUNA);
  if (e.tipo === 'pesos' || e.tipo === 'barris' || e.tipo === 'pedras-treino') R(e.x, e.y, e.x + 1, e.y, RUA.MOVEL);
  if (e.tipo === 'bebedouro') R(e.x, e.y, e.x + 1, e.y, RUA.FONTE);
  if (e.tipo === 'lancas') R(e.x, e.y, e.x, e.y + 2, RUA.COLUNA);
  if (e.tipo === 'banco') R(e.x, e.y, e.x + 2, e.y, RUA.BANCO);
}

/** O túnel atrás da forja: desce para o túnel que vai dar embaixo da arena (e, para o sul, nas catacumbas). */
export const PASSAGENS_LUDUS: Passagem[] = [{ id: 'alcapao-ludus', tipo: 'descida', a: { andar: 'rua', x: 308, y: 141 }, b: { andar: 'baixo', x: 308, y: 142 } }];

/** O portão de tranca na boca do túnel (o Cassius levanta; o Ferrolho abre pela missão). */
export const OBSTACULO_LUDUS: Obstaculo = {
  id: 'portao-ludus', quem: 'cassius', tipo: 'portao-pesado', nome: 'O portão de tranca', andar: 'rua', x: 307, y: 146, fecha: [307, 146, 309, 146],
  fechado: [{ quem: 'narrador', texto: 'Atrás da forja, um portão de madeira grossa com uma tranca de ferro do tamanho de um remo. Lá dentro, uma escada desce para o escuro. Dizem que precisa de dois guardas para levantar.' }],
  abre: [
    { quem: 'cassius', texto: 'Dois guardas? Eu treinei aqui dentro.', emocao: 'feliz' },
    { quem: 'narrador', texto: 'O Cassius ergue a tranca sozinho e escora o portão aberto. A escada desce para o túnel que passa embaixo da arena.' },
  ],
};

const PESSOAS: PessoaRoma[] = [
  {
    // o Brutus anda com motivo: corrige os bonecos, passa pela forja, olha o quadro, vai até a casa e volta
    id: 'brutus', nome: 'Brutus', quem: 'brutus', andar: 'rua', pausa: 4200, velocidade: 0.5,
    rota: [[291, 164], [285, 157], [291, 152], [298, 148], [292, 152], [291, 164], [290, 181], [301, 182], [301, 192], [292, 192], [301, 192], [301, 182], [290, 181]],
    falas: [
      { quem: 'brutus', texto: 'Hunf. Treino é de manhã, de tarde e de noite. Entre um e outro, a gente come.' },
      { quem: 'brutus', texto: 'O boneco de palha já apanhou de três gerações de gladiador. Ele aguenta. Bate com vontade.' },
      { quem: 'brutus', texto: 'Ali do lado, depois da cerca, é a ala de treino. Cada lugar ensina uma coisa. Um dia eu levo vocês lá, um de cada vez.' },
    ],
  },
  {
    // o ferreiro fica na forja o dia todo (tocar nele abre a árvore de bronze)
    id: 'taurino', nome: 'Mestre Taurino, o ferreiro do Ludus', quem: 'povo', andar: 'rua', pausa: 3400, velocidade: 0.6, turno: ['manha', 'tarde', 'noite'],
    rota: [[296, 147], [301, 148]],
    falas: [
      { quem: 'povo', texto: 'Escudo, gládio, tridente, rede com peso. Eu conserto tudo. Só não conserto coração partido: isso é com a Gala.' },
      { quem: 'povo', texto: 'Traz engrenagem e peça de chefão para a forja, que eu transformo em coisa melhor. É para isso que serve o fogo.' },
    ],
  },
  {
    id: 'gala', nome: 'Gala, a enfermeira', quem: 'feirante', andar: 'rua', pausa: 3800, velocidade: 0.6,
    rota: [[285, 147], [287, 149], [289, 152]],
    falas: [
      { quem: 'feirante', texto: 'Senta, deixa eu ver esse braço. Hunf. Você é igual ao Brutus: quebra e diz que foi só um arranhão.' },
      { quem: 'feirante', texto: 'Eu costuro gladiador há vinte anos. Ponto pequeno, ponto bem feito. A cicatriz fica, mas fica bonita.' },
    ],
  },
  {
    id: 'fabricio', nome: 'Fabrício, o cozinheiro do Ludus', quem: 'cozinheiro', andar: 'rua', pausa: 3000, velocidade: 0.7,
    rota: [[279, 147], [282, 148], [281, 163], [282, 148]],
    falas: [
      { quem: 'cozinheiro', texto: 'Mingau de cevada e feijão. Todo dia. Gladiador precisa de força, não de surpresa.' },
      { quem: 'cozinheiro', texto: 'Uma vez por mês eu faço bolo de mel. É o único dia em que ninguém briga no Ludus.' },
    ],
  },
  {
    id: 'cipiao', nome: 'Cipião, o armeiro', quem: 'guarda', andar: 'rua', pausa: 3600, velocidade: 0.6,
    rota: [[313, 147], [316, 147], [311, 148], [311, 160], [311, 148]],
    falas: [
      { quem: 'guarda', texto: 'Cada arma no seu lugar, cada escudo no seu gancho. Se faltar uma, eu sei na hora. Já faltou uma rede. Adivinha de quem.' },
      { quem: 'guarda', texto: 'Eu cuido da ala de treino também. Quem deixa a piscina com lama limpa sozinho.' },
    ],
  },
  // os aprendizes: treinam nos bonecos, bebem água, voltam
  {
    id: 'ticio', nome: 'Tício, o novato', quem: 'povo', andar: 'rua', pausa: 1500, velocidade: 1.1,
    rota: [[283, 156], [286, 156], [282, 167]],
    falas: [
      { quem: 'povo', texto: 'Cheguei semana passada. O Brutus diz que eu bato no boneco como quem pede desculpa.' },
      { quem: 'povo', texto: 'Um dia eu vou ser igual a vocês três. Ou pelo menos igual ao boneco: aguentar bastante.' },
    ],
  },
  {
    id: 'lelia-ludus', nome: 'Lélia, a aprendiz', quem: 'povo', andar: 'rua', pausa: 1800, velocidade: 1,
    rota: [[296, 156], [299, 156], [283, 173]],
    falas: [
      { quem: 'povo', texto: 'O boneco de escudo não cai. Eu já bati nele mil vezes. O Brutus diz que é para aprender a bater onde o escudo não está.' },
      { quem: 'povo', texto: 'Eu corro no poste toda manhã. Um dia eu passo a marca de prata. A de ouro... a de ouro é do Brutus.' },
    ],
  },
  {
    id: 'marcelo-ludus', nome: 'Marcelo, o aprendiz grandão', quem: 'povo', andar: 'rua', pausa: 2600, velocidade: 0.7,
    rota: [[295, 177], [291, 177], [295, 172]],
    falas: [
      { quem: 'povo', texto: 'A pedra grande se chama Mingau. Eu levanto ela todo dia. Ela não fica mais leve, mas eu fico mais forte.' },
      { quem: 'povo', texto: 'Dizem que vocês vão ganhar quartos de verdade. Eu durmo na palha. Mas a palha é minha.' },
    ],
  },
];

export const pessoasLudus = (): PessoaRoma[] => PESSOAS.map((p) => ({ ...p, visual: VISUAIS_LUDUS[p.id] ?? VISUAIS[p.id] }));

export const COISAS_LUDUS: CoisaRoma[] = [
  { id: 'portao-ludus', andar: 'rua', x: 291, y: 138, falas: [{ quem: 'narrador', texto: 'O portão do Ludus. Na bandeira em cima, três riscos: um escudo, uma rede e um sol. Alguém bordou o terceiro pela metade.' }] },
  { id: 'bandeira-ludus', andar: 'rua', x: 288, y: 148, falas: [{ quem: 'narrador', texto: 'A bandeira do Ludus, vermelha e gasta. Dá para ver de quase toda Roma. Quando ela balança, os de dentro sabem que tem vento para treinar a rede.' }] },
  { id: 'quadro-brutus', andar: 'rua', x: 295, y: 149, falas: [{ quem: 'narrador', texto: 'O quadro do Brutus. Escrito com carvão, em letra grande e torta: "DESAFIO DE HOJE: NÃO RECLAMAR". Riscado embaixo: "falhou".' }] },
  { id: 'boneco', andar: 'rua', x: 283, y: 154, treino: 'boneco', falas: [{ quem: 'narrador', texto: 'O boneco de palha: palha, couro e muito remendo. Alguém desenhou uma cara nele. Com o tempo, a cara foi ficando mais simpática.' }] },
  { id: 'boneco-couro', andar: 'rua', x: 286, y: 154, falas: [{ quem: 'narrador', texto: 'O boneco de couro, recheado de areia. Não cai, só balança. Cada amassado tem o nome de quem bateu, riscado com faca.' }] },
  { id: 'boneco-escudo', andar: 'rua', x: 296, y: 154, falas: [{ quem: 'narrador', texto: 'O boneco de madeira com um escudo pregado no braço. O escudo gira quando você bate. Para acertar, tem que bater do lado que ele não está.' }] },
  { id: 'boneco-remendado', andar: 'rua', x: 299, y: 154, falas: [{ quem: 'narrador', texto: 'O boneco mais velho do Ludus. Tem mais remendo que boneco. Na base, gravado: "PÓLUX E BRUTUS BATERAM AQUI PRIMEIRO".' }] },
  { id: 'poste-revezamento', andar: 'rua', x: 282, y: 174, treino: 'poste', falas: [{ quem: 'narrador', texto: 'O poste do revezamento. Três marcas de tempo riscadas na madeira: bronze, prata e ouro. A de ouro está sozinha lá em cima.' }] },
  { id: 'pesos', andar: 'rua', x: 297, y: 175, treino: 'pesos', falas: [{ quem: 'narrador', texto: 'As pedras de peso do pátio, cada uma com um nome riscado. A maior se chama "Mingau". Ninguém sabe por quê.' }] },
  { id: 'cerca-lancas', andar: 'rua', x: 300, y: 166, falas: [{ quem: 'narrador', texto: 'A cerca de lanças de treino, com a ponta de madeira. Uma delas tem a ponta de ferro, escondida no meio. É a do Brutus. Ninguém mexe.' }] },
  { id: 'bebedouro', andar: 'rua', x: 280, y: 165, falas: [{ quem: 'narrador', texto: 'O cocho de água do pátio. No fundo, três moedas: uma de cada um, jogadas no primeiro dia, para dar sorte.' }] },
  // a ala de treino (os treinos das habilidades vão acontecer aqui)
  { id: 'placa-treino', andar: 'rua', x: 302, y: 151, falas: [{ quem: 'narrador', texto: 'Uma placa na cerca: ALA DE TREINO. SÓ ENTRA QUEM O BRUTUS TROUXER. Embaixo, menor: "ou quem pedir com educação".' }] },
  { id: 'areia-duelo', andar: 'rua', x: 306, y: 156, falas: [{ quem: 'narrador', texto: 'A areia de duelo: um círculo de mureta, a areia batida e marcas de pé por todo lado. Aqui o Brutus luta de verdade com quem treina.' }] },
  { id: 'piscina-ludus', andar: 'rua', x: 314, y: 150, falas: [{ quem: 'narrador', texto: 'A piscina de treino: funda no meio, com postes de madeira saindo da água. A rede do Octavius ia adorar isso aqui.' }] },
  { id: 'campo-alvos', andar: 'rua', x: 307, y: 159, falas: [{ quem: 'narrador', texto: 'O campo de alvos: três alvos de palha lá no fundo e uma linha de saibro no chão. Daqui não se passa: se atira daqui.' }] },
  { id: 'muro-pedras', andar: 'rua', x: 314, y: 161, falas: [{ quem: 'narrador', texto: 'O muro de pedras: um paredão velho e uma pilha de pedras do tamanho de um pão. Aqui o Brutus joga pedra para quem treina defender.' }] },
  { id: 'corredor-laminas', andar: 'rua', x: 312, y: 166, falas: [{ quem: 'narrador', texto: 'O corredor das lâminas: pêndulos de madeira com lâmina cega balançando de um lado para o outro. Atravessar sem levar um tapa é uma arte.' }] },
  { id: 'porta-salao-escuro', andar: 'rua', x: 308, y: 173, falas: [{ quem: 'narrador', texto: 'A porta do salão escuro, pintada de preto. Lá dentro não tem janela. O Brutus diz que no escuro a gente aprende a enxergar com o resto do corpo.' }] },
];

/** A cena da cidade do Ludus (na primeira vez que chega no portão). */
export const CENA_LUDUS = { id: 'ludus', nome: 'O LUDUS', perto: [291, 140] as [number, number], raio: 8, foco: [291, 160] as [number, number], falas: [{ quem: 'narrador' as const, texto: 'A casa, o pátio de treino e a voz do Brutus, que alcança a rua.' }] };
