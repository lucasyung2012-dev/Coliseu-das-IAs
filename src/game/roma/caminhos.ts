import { CIMA, type CoisaRoma, type Obstaculo, type Passagem } from './romaNova';

/**
 * ABRIR CAMINHO (04/12/2026, noite). Na Roma nova dá para trocar de gladiador a qualquer hora, e
 * cada um abre um tipo de caminho que os outros dois não abrem:
 * - o CASSIUS tira do caminho o que é pesado (a carroça no beco da Subura, a estátua caída na saída
 *   do Fórum para o cais, o portão de tranca do Ludus);
 * - o OCTAVIUS sobe onde ninguém sobe (a escada recolhida no muro do aqueduto, o portão do jardim do
 *   Palatino com a chave lá no alto, o toldo da Subura que vira rampa até os telhados);
 * - o HELIOS repara no que ninguém repara (os tijolos soltos no fundo do porão do Fórum, o trecho
 *   escuro das catacumbas, a pedra com o sol gravado no terraço do Observatório).
 * Aberto uma vez, fica aberto (guardado no aparelho, numa chave só da Roma nova).
 * Nenhum caminho fecha o que a história precisa: o que fica atrás é sempre um lugar a mais.
 * Todas as falas são RASCUNHO para o Lucas reescrever.
 */

export const OBSTACULOS: Obstaculo[] = [
  // ---------------------------------------------------------------- Cassius
  {
    id: 'carroca-subura', quem: 'cassius', tipo: 'carroca', nome: 'A carroça atolada', andar: 'rua', x: 137, y: 33, fecha: [137, 33, 138, 34],
    fechado: [{ quem: 'narrador', texto: 'Uma carroça de tijolos com a roda quebrada, atravessada no beco. Ninguém tem força para tirar.' }],
    abre: [
      { quem: 'cassius', texto: 'Segura aí, beco.', emocao: 'determinado' },
      { quem: 'narrador', texto: 'O Cassius levanta a carroça pela ponta e encosta na parede. O beco fica livre de novo.' },
    ],
  },
  {
    id: 'estatua-forum', quem: 'cassius', tipo: 'estatua-caida', nome: 'A estátua caída', andar: 'rua', x: 67, y: 73, fecha: [67, 72, 67, 74],
    fechado: [{ quem: 'narrador', texto: 'Uma estátua de um senador caiu de cara no chão e fechou a saída do Fórum para o cais. Está ali há dias.' }],
    abre: [
      { quem: 'cassius', texto: 'Desculpa, senador. O senhor estava no meio.' },
      { quem: 'narrador', texto: 'O Cassius rola a estátua para o lado. O caminho do cais está aberto.' },
    ],
  },
  {
    id: 'portao-ludus', quem: 'cassius', tipo: 'portao-pesado', nome: 'O portão de tranca', andar: 'rua', x: 178, y: 102, fecha: [178, 102, 180, 102],
    fechado: [{ quem: 'narrador', texto: 'Um portão de madeira grossa com uma tranca de ferro do tamanho de um remo. Dizem que precisa de dois guardas para levantar.' }],
    abre: [
      { quem: 'cassius', texto: 'Dois guardas? Eu treinei aqui dentro.', emocao: 'feliz' },
      { quem: 'narrador', texto: 'O Cassius ergue a tranca sozinho e escora o portão aberto.' },
    ],
  },
  // ---------------------------------------------------------------- Octavius
  {
    id: 'escada-aqueduto', quem: 'octavius', tipo: 'escada-recolhida', nome: 'A escada recolhida', andar: 'rua', x: 174, y: 10, passagem: 'escada-canal', guarda: ['canal-alto'],
    fechado: [{ quem: 'narrador', texto: 'No beco do Castelo da Água, lá no alto do muro, uma escada de corda enrolada e amarrada. Só o vigia da água sobe ali.' }],
    abre: [
      { quem: 'octavius', texto: 'Dois apoios na pedra, um pulo e... pronto.', emocao: 'feliz' },
      { quem: 'narrador', texto: 'O Octavius sobe pelas frestas do muro e solta a escada. Agora dá para subir até o canal do aqueduto.' },
    ],
  },
  {
    id: 'portao-palatino', quem: 'octavius', tipo: 'portao-chave', nome: 'O portão do jardim', andar: 'rua', x: 113, y: 94, fecha: [113, 94, 114, 94],
    fechado: [{ quem: 'narrador', texto: 'O portão de ferro do jardim de baixo está trancado. A chave fica pendurada lá no alto do muro das termas.' }],
    abre: [
      { quem: 'octavius', texto: 'Quem pendura a chave no alto acha que ninguém sobe.' },
      { quem: 'narrador', texto: 'O Octavius escala o muro, pega a chave no prego e abre o portão. Depois devolve a chave para o lugar.' },
    ],
  },
  {
    id: 'toldo-subura', quem: 'octavius', tipo: 'toldo', nome: 'O toldo enrolado', andar: 'rua', x: 132, y: 26, passagem: 'toldo-pombos',
    fechado: [{ quem: 'narrador', texto: 'O toldo da Ínsula dos Pombos está enrolado lá em cima, preso por uma corda no beiral.' }],
    abre: [
      { quem: 'octavius', texto: 'Se eu soltar a corda, o toldo vira uma rampa.' },
      { quem: 'narrador', texto: 'O Octavius sobe pela janela, solta o toldo e amarra a ponta embaixo. Dá para subir para os telhados por ali.' },
    ],
  },
  // ---------------------------------------------------------------- Helios
  {
    id: 'tijolos-porao', quem: 'helios', tipo: 'tijolos-soltos', nome: 'Os tijolos novos', andar: 'sala:porao', x: 18, y: 5, passagem: 'tunel-porao',
    fechado: [{ quem: 'narrador', texto: 'Tijolos novos tapando um túnel velho. O ar que passa pelas frestas vem do leste, do lado do Coliseu.' }],
    abre: [
      { quem: 'helios', texto: 'Esse aqui tem um sol pequeno riscado. Os outros não.', emocao: 'pensando' },
      { quem: 'narrador', texto: 'O Helios empurra o tijolo marcado. Uma parte da parede gira: é uma porta. O túnel desce para os esgotos.' },
    ],
  },
  {
    id: 'escuro-catacumbas', quem: 'helios', tipo: 'escuro', nome: 'O trecho escuro', andar: 'sala:catacumbas', x: 17, y: 3, fecha: [17, 2, 18, 4], guarda: ['esquecidos', 'lira-catacumba', 'maquina-arquivo'],
    fechado: [{ quem: 'narrador', texto: 'Daqui para frente a galeria fica escura de verdade. Nenhuma lamparina, e o chão some no breu.' }],
    abre: [
      { quem: 'helios', texto: 'Uma lamparina lá atrás, um espelho aqui. A luz faz a curva.', emocao: 'feliz' },
      { quem: 'narrador', texto: 'O Helios vira o espelho de bolso para a lamparina do corredor. A luz entra na galeria e mostra o caminho até a sala redonda.' },
    ],
  },
  {
    id: 'pedra-observatorio', quem: 'helios', tipo: 'pedra-sol', nome: 'A pedra com o sol', andar: 'rua', x: 124, y: 19, passagem: 'pedra-sol',
    fechado: [{ quem: 'narrador', texto: 'No canto do terraço, uma pedra solta com um sol pequeno gravado. É a mesma marca do porão do Fórum.' }],
    abre: [
      { quem: 'helios', texto: 'O sol gravado aponta para baixo. Ao meio-dia, a sombra cai bem na fresta.', emocao: 'pensando' },
      { quem: 'narrador', texto: 'O Helios levanta a pedra pela fresta. Embaixo, degraus estreitos descem até o túnel que corre por baixo do monte.' },
    ],
  },
];

/** As passagens que só servem depois que o caminho abre. */
export const PASSAGENS_CAMINHOS: Passagem[] = [
  { id: 'escada-canal', tipo: 'escadaMao', a: { andar: 'rua', x: 174, y: 10 }, b: { andar: 'telhado', x: 174, y: 7 } },
  { id: 'toldo-pombos', tipo: 'descida', a: { andar: 'rua', x: 132, y: 26 }, b: { andar: 'telhado', x: 132, y: 23 } },
  { id: 'tunel-porao', tipo: 'descida', a: { andar: 'sala:porao', x: 18, y: 5 }, b: { andar: 'baixo', x: 101, y: 62 } },
  { id: 'pedra-sol', tipo: 'descida', a: { andar: 'rua', x: 124, y: 19 }, b: { andar: 'baixo', x: 125, y: 40 } },
];

/** O que tem nos lugares novos. */
export const COISAS_CAMINHOS: CoisaRoma[] = [
  {
    id: 'canal-alto', andar: 'telhado', x: 185, y: 7,
    falas: [{ quem: 'narrador', texto: 'Em cima do aqueduto, a água corre num canal de pedra do tamanho de um corpo. Daqui dá para ver Roma inteira: o Coliseu, o rio, e lá longe o farol de Óstia piscando.' }],
  },
];

/** O canal em cima dos arcos do aqueduto (andar de cima). */
export function montarCaminhos(T: (x0: number, y0: number, x1: number, y1: number, v: number) => void) {
  T(174, 7, 195, 7, CIMA.CANAL);
}
