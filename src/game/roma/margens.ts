import { costa, FAROL, larguraDoRio, meioDoRio } from './geografia';
import { VISUAIS_MARGENS } from './visuais';
import { COISAS_MARGENS_NOVAS, ENFEITES_MARGENS_NOVOS, ENFEITES_MOVIDOS, PESSOAS_MARGENS_NOVAS, PREDIOS_MARGENS_NOVOS, ROTAS_MOVIDAS, pintarMargensNovas } from './margensNovas';
import { RUA, type CoisaRoma, type Enfeite, type PessoaRoma, type Predio, type TipoMovel } from './romaNova';

/**
 * A MARGEM VELHA, A PRAIA E ÓSTIA (05/12/2026, o Lucas: "a praia também bem detalhada, tudo. Pode começar
 * também a fazer a margem velha e a Óstia"). Tudo isso era só paisagem (via-se de longe, não se andava).
 * Agora é chão de verdade, no mapa grande, já nas coordenadas novas:
 * - a MARGEM VELHA, do lado oeste do rio, atrás do Trastevere: a Roma de antes da Lei, que ficou esquecida
 *   do outro lado da água. Hortas, poço, pinheiros, o santuário de Jano (o deus das portas e dos começos),
 *   o forno da Túlia, a casa das redes e o estaleiro. Pela beira do rio sobe o Caminho dos Barqueiros até
 *   o Pesqueiro, com o trapiche de madeira;
 * - a Rua Velha desce da Margem Velha até ÓSTIA, na boca do rio: o decumano de mosaico preto e branco,
 *   o hórreo do trigo, a taberna do peixe, a Praça das Corporações (é a sala do porto, onde o barco do
 *   Glauco chega) e a casa do faroleiro;
 * - a PRAIA na frente de Óstia e o MOLHE de pedra que entra no mar até o farol.
 *
 * Entra-se pelo Trastevere (três passagens na cerca viva, uma delas bem na frente da Ponte Céstio), por
 * cima (o Caminho dos Barqueiros chega na ponta de cima do Trastevere) e por baixo (a trilha da beira do
 * rio). As falas são RASCUNHO para o Lucas reescrever.
 */

type Ret = (x0: number, y0: number, x1: number, y1: number, v: number) => void;

const A = { h: 6, alto: 2 };

export const MARGENS: Predio[] = [
  // a Margem Velha
  { id: 'casa-redes', nome: 'Casa das Redes da Nona', x: 8, w: 9, y: 112, ...A, tipo: 'casa', jeito: 'casa-redes', telhado: '#6a5a4a', parede: '#d4c8a8', porta: 12 },
  { id: 'forno-tulia', nome: 'Forno da Túlia', x: 27, w: 8, y: 112, ...A, tipo: 'casa', jeito: 'forno-tulia', telhado: '#a4502e', parede: '#e8d4b0', porta: 30 },
  { id: 'templo-jano', nome: 'Santuário de Jano', x: 10, w: 9, y: 136, ...A, tipo: 'casa', jeito: 'templo-jano', telhado: '#7a6a4a', parede: '#ece2c8', porta: 14 },
  { id: 'estaleiro', nome: 'Estaleiro do Tito', x: 8, w: 10, y: 158, ...A, tipo: 'casa', jeito: 'estaleiro', telhado: '#5a4a3a', parede: '#c4b090', porta: 12 },
  // Óstia (a fileira de cima: a frente no decumano)
  { id: 'horreo', nome: 'Hórreo do Trigo', x: 5, w: 12, y: 181, h: 6, alto: 3, tipo: 'casa', jeito: 'horreo', telhado: '#9a5434', parede: '#c87a54', porta: 10 },
  { id: 'taberna-peixe', nome: 'Taberna do Peixe Frito', x: 30, w: 9, y: 181, ...A, tipo: 'casa', jeito: 'taberna-peixe', telhado: '#3a6a8a', parede: '#e8dcc0', porta: 33 },
  // Óstia (a fileira de baixo: a frente para o cais e a praia)
  { id: 'corporacoes', nome: 'Praça das Corporações', x: 6, w: 13, y: 192, h: 5, alto: 2, tipo: 'grande', jeito: 'corporacoes', telhado: '#8a6a4a', parede: '#f0e6d0', porta: 12, sala: 'ostia', lanterna: true },
  { id: 'casa-faroleiro', nome: 'Casa do Faroleiro', x: 30, w: 8, y: 192, h: 5, alto: 2, tipo: 'casa', jeito: 'casa-faroleiro', telhado: '#4a5a6a', parede: '#e4e0d4', porta: 33 },
  // O FAROL (05/12/2026, o Lucas: "a torre é o farol... não dá pra entrar, não faz nada"): agora é um prédio
  // de verdade na pedra do mar, no fim do molhe. A porta fica do lado do mar (dá a volta pela plataforma);
  // dentro, a escada em caracol, a lenha e o óleo; de noite o fogo lá em cima acende e a luz gira no mar.
  { id: 'farol', nome: 'Farol de Óstia', x: FAROL.x - 3, w: 7, y: FAROL.y - 3, h: 5, alto: 0, tipo: 'casa', jeito: 'farol', telhado: '#7a7266', parede: '#e8e0cc', porta: FAROL.x },
  // 14/12/2026: a vila do Pesqueiro, as casas da Margem Velha e as de Óstia (margensNovas.ts)
  ...PREDIOS_MARGENS_NOVOS,
];

/** Os móveis de dentro (contados do canto de dentro; a coluna da porta fica livre). */
export const DENTRO_MARGENS: Record<string, [number, number, TipoMovel][]> = {
  'casa-redes': [[0, 0, 'redes-parede'], [1, 0, 'redes-parede'], [6, 0, 'boias'], [5, 2, 'bastidor-rede'], [6, 3, 'cesto-redes'], [0, 3, 'caixa-iscas']],
  'forno-tulia': [[0, 1, 'forno-redondo'], [1, 1, 'forno-redondo-fim'], [3, 0, 'pa-forno'], [5, 0, 'tabuleiro-paes'], [4, 2, 'mesa-sova'], [5, 3, 'cesto-paes']],
  'templo-jano': [[0, 0, 'portas-jano'], [6, 0, 'portas-jano'], [4, 0, 'estatua-jano'], [4, 2, 'altar-jano'], [0, 3, 'tigela-moedas'], [6, 3, 'tocheiro']],
  'estaleiro': [[0, 0, 'tabuas-curvas'], [1, 0, 'serrote-parede'], [7, 0, 'rolos-corda'], [5, 1, 'casco-barco'], [6, 1, 'casco-barco-fim'], [0, 3, 'balde-piche'], [7, 3, 'remos-novos']],
  'horreo': [[0, 0, 'sacos-grao'], [1, 0, 'sacos-grao'], [2, 0, 'sacos-grao'], [7, 0, 'anforas-trigo'], [8, 0, 'anforas-trigo'], [9, 0, 'sacos-grao'], [0, 3, 'modius'], [9, 3, 'mesa-escrivao']],
  'taberna-peixe': [[0, 0, 'balcao-peixe'], [1, 0, 'balcao-peixe'], [4, 0, 'mapa-mar'], [5, 0, 'peixes-pendurados'], [6, 2, 'caldeirao-sopa'], [0, 3, 'mesa-peixe'], [5, 3, 'mesa-peixe']],
  'casa-faroleiro': [[0, 0, 'oleo-farol'], [5, 0, 'cama-faroleiro'], [3, 0, 'diario-farol'], [5, 2, 'lanterna-reserva'], [0, 2, 'luneta-farol']],
  // (07/12/2026: o espelho e o braseiro subiram para a sala do fogo, lá no alto: ver farol.ts)
  farol: [[2, 0, 'escada-caracol'], [0, 0, 'lenha-farol'], [4, 0, 'roldana-farol']],
};

/** O chão de dentro (nenhum repete o par de cores de outro prédio). */
export const PISOS_MARGENS: Record<string, { tipo: 'tabuas' | 'ladrilho' | 'mosaico' | 'terra' | 'pedra' | 'xadrez' | 'marmore' | 'palha'; cor: string; cor2: string }> = {
  'casa-redes': { tipo: 'tabuas', cor: '#8a7a60', cor2: '#6a5a44' },
  'forno-tulia': { tipo: 'ladrilho', cor: '#c8784a', cor2: '#9a5432' },
  'templo-jano': { tipo: 'marmore', cor: '#e4dcc8', cor2: '#b8a888' },
  'estaleiro': { tipo: 'terra', cor: '#9a8460', cor2: '#c8a870' },
  'horreo': { tipo: 'palha', cor: '#e0c880', cor2: '#b49448' },
  'taberna-peixe': { tipo: 'xadrez', cor: '#e8e4d8', cor2: '#3a6a8a' },
  'casa-faroleiro': { tipo: 'pedra', cor: '#9a9a90', cor2: '#6e7068' },
  farol: { tipo: 'marmore', cor: '#d8d0bc', cor2: '#a89a80' },
};

/** O que olhar dentro de cada prédio (rascunho). [dx, dy, texto] */
export const OLHAR_MARGENS: Record<string, [number, number, string]> = {
  'casa-redes': [3, 2, 'Redes penduradas no teto, secando. Presa nos nós de uma delas, uma página de livro, molhada. A Nona não joga fora: o que o rio traz, ela guarda.'],
  'forno-tulia': [3, 2, 'O forno da Túlia, ainda quente. Na pá de madeira, alguém entalhou três estrelas. A Túlia diz que é para o pão crescer.'],
  'templo-jano': [4, 2, 'Jano tem duas caras: uma olha para trás, a outra para a frente. É o deus das portas e dos começos. Alguém deixou uma vela acesa para cada cara.'],
  'estaleiro': [4, 2, 'Um barco pela metade, com as costelas de madeira à mostra. No fundo do casco, um compartimento escondido, do tamanho exato de um caixote.'],
  'horreo': [5, 2, 'Sacos de trigo até o teto, cada um com o selo da Lei. No canto, um saco tem o selo raspado. No lugar, três estrelas pequenas.'],
  'taberna-peixe': [3, 2, 'Na parede da taberna, um mapa do mar riscado a carvão: Óstia, o farol e uma seta que sai para longe, onde o mapa acaba.'],
  'casa-faroleiro': [2, 2, 'O caderno do faroleiro, com as noites anotadas: noite clara, noite de névoa, noite de vento. Uma diz só: a noite em que o barco das estrelas saiu.'],
  farol: [4, 2, 'A escada em caracol sobe pela torre inteira, girando, até o fogo lá em cima. Nos degraus, marcas de pés pequenos, sempre os mesmos. No alto, o espelho de bronze joga a luz do fogo longe no mar.'],
};

export const ENFEITES_MARGENS: Enfeite[] = [
  // a Margem Velha
  { id: 'poco-margem', tipo: 'poco', x: 20, y: 130 },
  { id: 'pinheiro-margem-1', tipo: 'pinheiro', x: 8, y: 100 },
  { id: 'pinheiro-margem-2', tipo: 'pinheiro', x: 19, y: 104 },
  { id: 'pinheiro-margem-3', tipo: 'pinheiro', x: 33, y: 128 },
  { id: 'pinheiro-margem-4', tipo: 'pinheiro', x: 7, y: 150 },
  { id: 'pinheiro-margem-5', tipo: 'pinheiro', x: 32, y: 160 },
  { id: 'cipreste-jano-1', tipo: 'cipreste', x: 9, y: 141 },
  { id: 'cipreste-jano-2', tipo: 'cipreste', x: 19, y: 141 },
  { id: 'banco-jano', tipo: 'banco', x: 12, y: 148 },
  { id: 'rede-margem', tipo: 'rede-secando', x: 18, y: 118 },
  { id: 'lampiao-margem-1', tipo: 'lampiao', x: 23, y: 124 },
  { id: 'lampiao-margem-2', tipo: 'lampiao', x: 23, y: 150 },
  { id: 'lampiao-margem-3', tipo: 'lampiao', x: 28, y: 176 },
  // o Pesqueiro
  { id: 'barco-pesqueiro', tipo: 'barco-rio', x: 0, y: 0 },
  { id: 'cabeco-pesqueiro', tipo: 'cabeco', x: 0, y: 0 },
  // Óstia
  { id: 'anforas-ostia', tipo: 'anforas-cais', x: 20, y: 185 },
  { id: 'lampiao-ostia-1', tipo: 'lampiao', x: 4, y: 190 },
  { id: 'lampiao-ostia-2', tipo: 'lampiao', x: 29, y: 190 },
  { id: 'cabeco-ostia-1', tipo: 'cabeco', x: 0, y: 0 },
  { id: 'barco-praia', tipo: 'barco-rio', x: 12, y: 0 },
];

export const PESSOAS_MARGENS: PessoaRoma[] = [
  {
    id: 'nona', nome: 'Nona, a das redes', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.35,
    rota: [[11, 119], [17, 121]],
    falas: [
      { quem: 'povo', texto: 'Aqui é a Margem Velha. A Roma de antes. A Lei esqueceu da gente do lado de cá da água, e a gente agradece.' },
      { quem: 'povo', texto: 'O rio traz de tudo. Peixe, galho, sandália. Ultimamente, página de livro. Eu seco e guardo.' },
    ],
  },
  {
    id: 'tulia', nome: 'Túlia, a padeira', quem: 'feirante', andar: 'rua', pausa: 4000, velocidade: 0.45,
    rota: [[30, 119], [30, 127]],
    falas: [
      { quem: 'feirante', texto: 'Pão da Margem Velha! Feito do jeito antigo, com o fermento da minha avó, que era da avó dela.' },
      { quem: 'feirante', texto: 'De noite passa gente pela Rua Velha, carregando caixote para Óstia. Eu dou pão e não pergunto nada.' },
    ],
  },
  {
    id: 'lino', nome: 'Lino, o pescador do Pesqueiro', quem: 'povo', andar: 'rua', pausa: 6000, velocidade: 0.3,
    rota: [[0, 0], [0, 0]],
    falas: [
      { quem: 'povo', texto: 'Shh. O peixe escuta. Igual a Lei: se você fizer barulho, ele foge.' },
      { quem: 'povo', texto: 'Daqui dá para ver o Campo de Marte do outro lado. Lá eles medem o tempo com sombra. Aqui a gente mede com peixe.' },
    ],
  },
  {
    id: 'nereu', nome: 'Nereu, o marinheiro sem navio', quem: 'povo', andar: 'rua', pausa: 5000, velocidade: 0.4,
    rota: [[14, 198], [28, 198]],
    falas: [
      { quem: 'povo', texto: 'Meu navio foi embora sem mim. Eu estava na taberna. Faz onze anos. Um dia ele volta.' },
      { quem: 'povo', texto: 'Está vendo o farol? A menina do faroleiro sobe lá todo dia. Diz que de cima dá para ver onde o mapa acaba.' },
    ],
  },
  {
    id: 'cora', nome: 'Cora, a vendedora de conchas', quem: 'crianca', andar: 'rua', pausa: 3000, velocidade: 0.8,
    rota: [[8, 201], [20, 202]],
    falas: [
      { quem: 'crianca', texto: 'Concha da praia de Óstia! Encosta no ouvido: dá para ouvir o mar perguntando.' },
      { quem: 'crianca', texto: 'Perguntando o quê? Ah, isso cada um ouve uma coisa.' },
    ],
  },
];

export const COISAS_MARGENS: CoisaRoma[] = [
  { id: 'placa-margem', andar: 'rua', x: 36, y: 145, falas: [{ quem: 'narrador', texto: 'Uma placa de madeira torta: MARGEM VELHA. Embaixo, mais novo: AQUI AINDA SE PERGUNTA.' }] },
  { id: 'horta-margem', andar: 'rua', x: 15, y: 127, falas: [{ quem: 'narrador', texto: 'Uma horta de couve, alho e manjericão. Cada canteiro tem uma plaquinha com o nome de quem planta. São doze nomes, e nenhum é igual.' }] },
  { id: 'trapiche', andar: 'rua', x: 0, y: 0, falas: [{ quem: 'narrador', texto: 'O trapiche do Pesqueiro: tábuas velhas em cima da água. Lá embaixo o rio passa rápido. Uma tábua tem um nome entalhado: HELIOS. Não é recente.' }] },
  { id: 'decumano-ostia', andar: 'rua', x: 22, y: 188, falas: [{ quem: 'narrador', texto: 'O decumano de Óstia: a rua grande, com mosaico preto e branco no chão. Golfinhos, âncoras, navios. Cada loja tem o seu desenho na porta.' }] },
  { id: 'praia-ostia', andar: 'rua', x: 18, y: 0, falas: [{ quem: 'narrador', texto: 'A areia é fina e quente. As ondas chegam devagar, apagam as pegadas e voltam. Na areia, alguém escreveu com um graveto uma pergunta. A onda levou antes de dar para ler.' }] },
  { id: 'molhe-farol', andar: 'rua', x: 0, y: 0, falas: [{ quem: 'narrador', texto: 'O farol de Óstia, de perto, tão alto que dá para ouvir o fogo estalar lá em cima. A porta fica do outro lado, virada para o mar. Riscado na pedra, à altura de uma criança: QUIETA ESTEVE AQUI. E uma estrela.' }] },
];

/** A primeira coluna de água do rio em cada linha (a beira oeste). */
export function beiraOeste(y: number) {
  return Math.ceil(meioDoRio(y + 0.5) - larguraDoRio(y + 0.5) - 0.5);
}

/**
 * Desenha o chão da Margem Velha, do caminho até Óstia, da praia e do molhe (só onde não tem nada) e
 * acerta as coordenadas que dependem do rio e da costa. Os prédios e os móveis o mapaNovo põe depois.
 */
export function montarMargens(rua: Uint8Array, W: number, R: Ret, Rf: Ret) {
  const um = (x: number, y: number, v: number) => (rua[y * W + x] = v);
  const vazio = (x: number, y: number) => rua[y * W + x] === RUA.FORA;

  // --- a Margem Velha: a horta e o capim, as ruas de pedra velha, a cerca viva do lado do Trastevere
  Rf(6, 98, 38, 114, RUA.GRAMA);
  Rf(6, 115, 36, 176, RUA.GRAMA);
  // a cerca viva (com três passagens para o Trastevere) e as ruas
  R(37, 116, 37, 174, RUA.SEBE);
  R(24, 96, 27, 186, RUA.MARGEM); // a Rua Velha, de cima a baixo, até Óstia
  R(6, 120, 37, 122, RUA.MARGEM); // o Beco do Forno
  R(6, 144, 37, 146, RUA.MARGEM); // a Travessa da Ponte (na frente da Ponte Céstio)
  R(6, 168, 37, 170, RUA.MARGEM); // a Rua de Baixo
  // a horta (canteiros de terra entre o capim)
  for (let y = 125; y <= 133; y += 2) R(9, y, 18, y, RUA.TERRA);

  // --- o Caminho dos Barqueiros: pela beira do rio, do Pesqueiro até a ponta de cima do Trastevere
  for (let y = 40; y <= 114; y++) {
    const b = Math.min(beiraOeste(y), 51);
    for (let x = b - 6; x < b; x++) if (vazio(x, y)) um(x, y, RUA.MARGEM);
  }
  R(39, 115, 49, 115, RUA.MARGEM);
  // o Pesqueiro: a pracinha de cima e o trapiche de tábuas que entra no rio
  const bp = beiraOeste(38);
  Rf(bp - 10, 33, bp - 1, 41, RUA.MARGEM);
  R(bp, 37, bp + 4, 38, RUA.PONTE);
  const pesqueiro = { x: bp - 4, y: 36, trapiche: { x: bp + 2, y: 37 }, cabeco: { x: bp - 1, y: 35 }, barco: { x: bp + 3, y: 40 } };

  // --- a trilha da beira do rio, do Trastevere até Óstia
  R(39, 175, 44, 175, RUA.MARGEM);
  for (let y = 176; y <= 186; y++) {
    const b = beiraOeste(y);
    for (let x = b - 6; x < b; x++) if (vazio(x, y)) um(x, y, RUA.MARGEM);
  }

  // --- Óstia: o decumano, as ruas de mosaico, o cais e a praia
  R(3, 187, 45, 189, RUA.OSTIA); // o decumano
  R(24, 190, 27, 197, RUA.OSTIA); // o cardo, descendo para o mar
  R(19, 190, 23, 191, RUA.OSTIA); // a frente da Praça das Corporações
  // --- A PRAIA DE ÓSTIA (06/12/2026, o Lucas: "o porto de Óstia é praia; a praia tem que ser maior; o porto
  // tem que ser mais organizado"). Do oeste até o porto, areia larga: a areia seca em cima e a molhada
  // embaixo, entrando um pouco no mar. O PORTO fica separado, a leste: uma praça de pedra reta na frente
  // dos armazéns, três píeres iguais entrando no mar e o molhe que fecha a bacia.
  const PORTO_X = 33; // a praia vai até aqui; o porto começa aqui
  const PORTO_FIM = 48; // a beira do rio
  for (let x = 1; x < PORTO_X; x++) {
    const c = costa(x);
    for (let y = 192; y <= Math.floor(c + 2.4); y++) if (vazio(x, y)) um(x, y, RUA.PRAIA);
  }
  // o molhe que sai da praia e entra no mar até o farol (chega pelo LADO LESTE da torre e dá a volta por
  // baixo até a porta, virada para o mar: a torre nunca fica entre a câmera e quem anda)
  const fx = FAROL.x;
  const fy = FAROL.y;
  R(fx + 5, Math.floor(costa(fx + 5) + 2), fx + 6, fy + 4, RUA.MOLHE);
  R(fx - 5, fy + 2, fx + 6, fy + 4, RUA.MOLHE);
  R(fx - 5, fy - 1, fx - 4, fy + 4, RUA.MOLHE);
  // a torre do farol é um prédio (MARGENS): a base dela fica sólida sozinha
  const ostia = {
    cabeco: { x: 38, y: Math.floor(costa(38) + 7) },
    barco: { x: 10, y: Math.floor(costa(10)) },
    praia: { x: 18, y: Math.floor(costa(18)) - 2 },
    farol: { x: fx + 5, y: fy - 2 },
  };

  // --- O PORTO: a praça do cais (pedra, reta), os píeres e o molhe
  const porto: Enfeite[] = [];
  for (let x = PORTO_X; x <= PORTO_FIM; x++) for (let y = 192; y <= Math.floor(costa(x) + 0.4); y++) if (vazio(x, y)) um(x, y, RUA.MOLHE);
  // a borda do cais em linha reta (o que sobra de terra abaixo dela vira pedra também)
  const borda = Math.floor(costa(PORTO_FIM) + 0.4);
  R(PORTO_X, 199, PORTO_FIM, borda, RUA.MOLHE);
  // três píeres iguais, com o mesmo espaço entre eles
  const pieres = [35, 39, 43];
  const fundo = borda + 9;
  for (const px of pieres) R(px, borda + 1, px + 1, borda + 7, RUA.MOLHE);
  // o molhe de leste: desce do cais e vira para oeste, fechando a bacia (a boca do porto fica a oeste)
  R(PORTO_FIM - 1, borda + 1, PORTO_FIM, fundo, RUA.MOLHE);
  R(37, fundo - 1, PORTO_FIM, fundo, RUA.MOLHE);
  // os barcos amarrados (um de cada lado de cada píer) e os cabeços na ponta
  pieres.forEach((px, i) => {
    porto.push({ id: `barco-porto-${i}-a`, tipo: 'barco-rio', x: px - 2, y: borda + 4 });
    if (i < pieres.length - 1) porto.push({ id: `barco-porto-${i}-b`, tipo: 'barco-rio', x: px + 2, y: borda + 6 });
    porto.push({ id: `cabeco-porto-${i}`, tipo: 'cabeco', x: px + (i % 2), y: borda + 7 });
  });
  // os lampiões em fila na beira do cais e no molhe (sempre o mesmo espaço)
  for (let x = PORTO_X + 1; x <= PORTO_FIM - 1; x += 4) porto.push({ id: `lampiao-cais-${x}`, tipo: 'lampiao', x, y: borda });
  for (let y = borda + 4; y < fundo - 1; y += 4) porto.push({ id: `lampiao-molhe-${y}`, tipo: 'lampiao', x: PORTO_FIM, y });
  // a carga arrumada em fileiras no fundo da praça (ânforas, barris), com o caminho livre no meio
  for (let x = PORTO_X + 1; x <= PORTO_FIM - 2; x += 3) {
    if (x >= 39 && x <= 41) continue;
    porto.push({ id: `carga-${x}`, tipo: x % 2 ? 'anforas-cais' : 'barris', x, y: 200 });
  }
  porto.push({ id: 'carroca-porto', tipo: 'carroca', x: PORTO_FIM - 3, y: 203 });
  porto.push({ id: 'banca-peixe-1', tipo: 'banca', x: PORTO_X + 1, y: 204 });
  porto.push({ id: 'banca-peixe-2', tipo: 'banca', x: PORTO_X + 4, y: 204 });
  // --- a praia: barcos puxados para a areia, redes secando, os pinheiros-guarda-sol na beira da duna
  porto.push({ id: 'barco-areia-1', tipo: 'barco-rio', x: 22, y: Math.floor(costa(22)) });
  porto.push({ id: 'barco-areia-2', tipo: 'barco-rio', x: 28, y: Math.floor(costa(28)) - 1 });
  porto.push({ id: 'rede-areia-1', tipo: 'rede-secando', x: 5, y: 199 });
  porto.push({ id: 'rede-areia-2', tipo: 'rede-secando', x: 25, y: 200 });
  porto.push({ id: 'pinheiro-duna-1', tipo: 'pinheiro', x: 2, y: 198 });
  porto.push({ id: 'pinheiro-duna-2', tipo: 'pinheiro', x: 30, y: 198 });
  for (let x = 3; x < PORTO_X - 2; x += 7) porto.push({ id: `junco-duna-${x}`, tipo: 'junco', x, y: 198 });
  // 10/12/2026 (caça aos bugs): a carga, as bancas, a carroça e os barcos na areia ocupam o chão de verdade
  // (antes se passava por dentro deles); o muro do oeste desce até a água (não fica areia que não se pisa)
  for (const e of [...porto, { id: 'barco-praia', tipo: 'barco-rio' as const, ...ostia.barco }]) {
    if (!['banca', 'carroca', 'barco-rio', 'barris', 'anforas-cais', 'pinheiro'].includes(e.tipo)) continue;
    const larg = e.tipo === 'banca' || e.tipo === 'carroca' || e.tipo === 'barco-rio' ? 3 : e.tipo === 'barris' ? 2 : 1;
    const v = e.tipo === 'banca' || e.tipo === 'carroca' ? RUA.BANCA : RUA.MOVEL;
    for (let dx = 0; dx < larg; dx++) {
      const x = e.x + dx;
      const t = rua[e.y * W + x];
      if (t === RUA.PRAIA || t === RUA.MOLHE) um(x, e.y, v);
    }
  }
  for (let y = 190; y <= Math.floor(costa(0) + 1.5); y++) if (vazio(0, y)) um(0, y, RUA.MURO);
  // 14/12/2026: as ruas tortas da Margem Velha, a vila do Pesqueiro e o chão das casas novas (margensNovas.ts)
  pintarMargensNovas(rua, W, R, beiraOeste);

  return { pesqueiro, ostia, porto };
}

/** As coisas que dependem do rio e da costa (o Pesqueiro, o barco, o molhe) já no lugar certo. */
export function acertarMargens(o: ReturnType<typeof montarMargens>) {
  const enfeites = ENFEITES_MARGENS.map((e) => {
    const movido = ENFEITES_MOVIDOS[e.id];
    if (movido) return { ...e, x: movido[0], y: movido[1] };
    if (e.id === 'barco-pesqueiro') return { ...e, ...o.pesqueiro.barco };
    if (e.id === 'cabeco-pesqueiro') return { ...e, ...o.pesqueiro.cabeco };
    if (e.id === 'cabeco-ostia-1') return { ...e, ...o.ostia.cabeco };
    if (e.id === 'barco-praia') return { ...e, ...o.ostia.barco };
    return e;
  }).concat(o.porto, ENFEITES_MARGENS_NOVOS);
  const coisas = COISAS_MARGENS.map((c) => {
    if (c.id === 'trapiche') return { ...c, ...o.pesqueiro.trapiche };
    if (c.id === 'praia-ostia') return { ...c, ...o.ostia.praia };
    if (c.id === 'molhe-farol') return { ...c, ...o.ostia.farol };
    return c;
  }).concat(COISAS_MARGENS_NOVAS);
  const pessoas: PessoaRoma[] = PESSOAS_MARGENS.map((p): PessoaRoma => {
    const v = VISUAIS_MARGENS[p.id];
    if (p.id === 'lino') return { ...p, visual: v, rota: [[o.pesqueiro.x, o.pesqueiro.y], [o.pesqueiro.x - 4, o.pesqueiro.y + 2]] as [number, number][] };
    const rota = ROTAS_MOVIDAS[p.id];
    return rota ? { ...p, visual: v, rota } : { ...p, visual: v };
  }).concat(PESSOAS_MARGENS_NOVAS);
  return { enfeites, coisas, pessoas };
}
