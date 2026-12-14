/**
 * O RELEVO DE CADA BAIRRO (14/12/2026, "relevo na cidade toda"). Antes cada bairro era um bloco plano numa
 * altura só. Agora cada bairro tem a sua altura e, onde faz sentido, PATAMARES por dentro (um pedaço mais alto,
 * um mais baixo, uma rampa que desce), pensados como a Roma de verdade:
 * - o Palatino, o Célio e o morro do Observatório lá em cima;
 * - o Aqueduto e a Baixada no alto do Esquilino, e a Baixada descendo devagar para o Fórum;
 * - o Fórum lá embaixo, no vale; o Coliseu e o Jardim do Lago no vale também, entre os morros;
 * - o Campo de Marte e o Campo Norte planos (é a planície do rio);
 * - a beira do Tibre, a Ilha, o Cais, Óstia e o Pesqueiro na altura da água;
 * - o lado do Janículo (o Tabulário e as Máquinas) acima da Margem Velha, que sobe um pouco para o oeste;
 * - o Ludus e a Via Ápia ondulando de leve (sobe, desce, sobe).
 *
 * Isto é só o ALVO de cada lugar. Quem monta o chão de verdade (src/features/roma/relevo.ts) põe cada prédio
 * num patamar plano dele (com a calçada da frente), e as subidas ficam nas ruas: rampas, ou degraus onde
 * sobe muito. Os números são em "quadradinhos de altura" (o gladiador tem uns 1.15).
 * As medidas são do mapa novo (320 x 232). Os patamares de cada bairro vêm depois do bairro e ganham dele.
 */

export interface Patamar {
  /** O retângulo (com as pontas). */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** A altura (se for igual no pedaço todo). */
  nivel?: number;
  /** Ou uma altura em cada canto (noroeste, nordeste, sudoeste, sudeste): o chão vai de um para o outro. */
  cantos?: [number, number, number, number];
  /** O chão aqui fica fixo nessa altura (uma praça, um pátio, uma pista): nada de rampa no meio. */
  plano?: boolean;
  /** Para quem lê (e para os testes). */
  nome?: string;
}

export interface RelevoDoBairro {
  id: string;
  nome: string;
  /** O pedaço do mapa do bairro (com as pontas). */
  ret: [number, number, number, number];
  /** A altura do bairro (onde nenhum patamar diz outra coisa). */
  nivel: number;
  /** Os cantos do bairro inteiro, em vez de uma altura só (o bairro todo é uma encosta). */
  cantos?: [number, number, number, number];
  /** Ondulado de leve (o tanto que sobe e desce): o Ludus e a Via Ápia. */
  ondula?: number;
  /** Este bairro foi pensado com mais de um nível (os testes conferem). */
  variosNiveis?: boolean;
  patamares?: Patamar[];
}

export const RELEVO_DOS_BAIRROS: RelevoDoBairro[] = [
  // ------------------------------------------------------------------ a beira do rio e do mar (embaixo)
  { id: 'pesqueiro', nome: 'Pesqueiro', ret: [0, 8, 47, 41], nivel: 0.2 },
  {
    id: 'tabulario', nome: 'Tabulário', ret: [0, 42, 47, 58], nivel: 2.2, variosNiveis: true,
    // o arquivo fica no alto (o lado do Janículo); o Posto da Guarda, na descida para o rio
    patamares: [{ nome: 'descida do posto', x0: 37, y0: 42, x1: 47, y1: 58, nivel: 1.2 }],
  },
  {
    id: 'maquinas', nome: 'Máquinas', ret: [0, 59, 47, 83], nivel: 1.2, variosNiveis: true,
    // no pé do Janículo: a fileira de cima mais alta que a de baixo, e a beira do rio embaixo
    patamares: [
      { nome: 'fileira de cima', x0: 0, y0: 59, x1: 37, y1: 71, nivel: 1.7 },
      { nome: 'fileira de baixo', x0: 0, y0: 72, x1: 37, y1: 83, nivel: 0.8 },
      { nome: 'beira do rio', x0: 38, y0: 59, x1: 47, y1: 83, nivel: 0.3 },
    ],
  },
  {
    id: 'margem-velha', nome: 'Margem Velha', ret: [0, 84, 55, 178], nivel: 0.6, variosNiveis: true,
    // embaixo do Janículo: sobe em degraus para o oeste; a beira do rio fica na altura da água
    patamares: [
      { nome: 'pé do Janículo', x0: 0, y0: 84, x1: 15, y1: 178, nivel: 1.8 },
      { nome: 'meio', x0: 16, y0: 84, x1: 30, y1: 178, nivel: 1.0 },
      { nome: 'descida', x0: 31, y0: 84, x1: 37, y1: 178, nivel: 0.4 },
      { nome: 'beira do rio', x0: 38, y0: 84, x1: 55, y1: 178, nivel: 0.1 },
    ],
  },
  { id: 'ostia', nome: 'Óstia e praia', ret: [0, 179, 57, 231], nivel: 0 },
  { id: 'ilha', nome: 'Ilha do Tibre', ret: [56, 112, 95, 172], nivel: 0.3 },
  {
    id: 'cais', nome: 'Cais do Porto', ret: [96, 108, 123, 181], nivel: 0.3, variosNiveis: true,
    // as escadinhas: as casinhas ficam no meio da escada que sobe do Cais para o Fórum
    patamares: [{ nome: 'escadinhas', x0: 112, y0: 128, x1: 118, y1: 152, nivel: 0.7 }],
  },
  // ------------------------------------------------------------------ a planície (plana)
  { id: 'campo-de-marte', nome: 'Campo de Marte', ret: [56, 64, 111, 112], nivel: 1.0 },
  { id: 'campo-norte', nome: 'Campo Norte', ret: [72, 28, 187, 63], nivel: 1.0 },
  { id: 'rua-dos-livros', nome: 'Rua dos Livros', ret: [112, 64, 187, 91], nivel: 1.2 },
  { id: 'rua-dos-oficios', nome: 'Rua dos Ofícios', ret: [112, 92, 189, 103], nivel: 1.4 },
  // ------------------------------------------------------------------ o vale
  {
    id: 'forum', nome: 'Fórum', ret: [112, 104, 216, 153], nivel: 1.4, variosNiveis: true,
    patamares: [
      // a praça de mármore, um degrau acima da rua, com os degraus em volta (os DEGRAUS do mapa)
      { nome: 'praça', x0: 130, y0: 121, x1: 162, y1: 135, nivel: 1.85, plano: true },
      // os jardins do Fórum, um patamar acima, já no pé do Palatino
      { nome: 'jardins', x0: 118, y0: 139, x1: 171, y1: 153, nivel: 2.4 },
    ],
  },
  {
    id: 'jardim', nome: 'Jardim do Lago', ret: [170, 126, 225, 183], nivel: 1.8, variosNiveis: true,
    patamares: [
      // a escola de música na encosta do Palatino; as termas do Palatino lá em cima, junto com o palácio
      { nome: 'encosta', x0: 170, y0: 155, x1: 184, y1: 169, nivel: 3.4 },
      { nome: 'alto do Palatino', x0: 170, y0: 170, x1: 184, y1: 181, nivel: 5.4 },
      // o pomar, no pé das Termas, um pouco acima do lago
      { nome: 'pomar', x0: 198, y0: 170, x1: 225, y1: 183, nivel: 2.3 },
    ],
  },
  { id: 'coliseu', nome: 'Coliseu', ret: [216, 118, 265, 166], nivel: 1.7 },
  // ------------------------------------------------------------------ os morros (em cima)
  {
    id: 'palatino', nome: 'Palatino', ret: [124, 154, 169, 189], nivel: 4.6, variosNiveis: true,
    patamares: [
      { nome: 'fileira de cima', x0: 124, y0: 154, x1: 169, y1: 169, nivel: 3.8 },
      { nome: 'fileira de baixo', x0: 124, y0: 170, x1: 169, y1: 181, nivel: 5.4 },
      { nome: 'jardins do alto', x0: 114, y0: 182, x1: 172, y1: 189, nivel: 4.6 },
    ],
  },
  {
    id: 'termas', nome: 'Termas', ret: [112, 182, 218, 214], nivel: 2.2, variosNiveis: true,
    patamares: [
      // a fileira de cima fica no pé do Palatino, acima das piscinas
      { nome: 'fileira do Palatino', x0: 173, y0: 182, x1: 218, y1: 190, nivel: 3.4 },
      { nome: 'banhos', x0: 112, y0: 191, x1: 218, y1: 214, nivel: 2.2 },
    ],
  },
  { id: 'aqueduto', nome: 'Aqueduto', ret: [190, 52, 264, 68], nivel: 6.2 },
  {
    // a Baixada desce do Aqueduto (em cima) para o Fórum (embaixo): cada fileira de casas num patamar, e a rua
    // entre duas fileiras com os degraus
    id: 'baixada', nome: 'Baixada', ret: [189, 69, 264, 106], nivel: 4.0, variosNiveis: true,
    patamares: [
      { nome: 'fileira de cima', x0: 189, y0: 69, x1: 264, y1: 82, nivel: 5.2 },
      { nome: 'fileira do meio', x0: 189, y0: 83, x1: 264, y1: 95, nivel: 4.0 },
      { nome: 'fileira de baixo', x0: 189, y0: 96, x1: 264, y1: 106, nivel: 2.8 },
      // a rua do muro, do lado oeste: desce comprida do Aqueduto até o Fórum, junto do muro da Baixada
      { nome: 'rua do muro', x0: 180, y0: 62, x1: 188, y1: 110, cantos: [5.6, 5.6, 1.4, 1.4] },
    ],
  },
  { id: 'beco', nome: 'Beco das Bancas', ret: [216, 107, 265, 117], nivel: 2.2 },
  {
    id: 'celio', nome: 'Célio', ret: [222, 167, 265, 197], nivel: 3.4, variosNiveis: true,
    patamares: [
      { nome: 'pé do morro', x0: 222, y0: 167, x1: 265, y1: 172, nivel: 2.4 },
      { nome: 'encosta', x0: 222, y0: 173, x1: 265, y1: 178, nivel: 3.4 },
      { nome: 'alto', x0: 226, y0: 179, x1: 262, y1: 190, nivel: 4.6 },
    ],
  },
  { id: 'observatorio', nome: 'Observatório', ret: [206, 2, 282, 52], nivel: 5, patamares: [{ nome: 'pé do morro', x0: 206, y0: 2, x1: 282, y1: 52, nivel: 5, plano: true }] },
  // ------------------------------------------------------------------ o leste e o sul (ondulado)
  {
    id: 'ludus', nome: 'Ludus', ret: [266, 132, 319, 199], nivel: 3.0, ondula: 0.25, variosNiveis: true,
    patamares: [
      { nome: 'portão', x0: 266, y0: 132, x1: 319, y1: 149, nivel: 2.4 },
      { nome: 'pátio de treino', x0: 281, y0: 151, x1: 303, y1: 179, nivel: 3.0, plano: true },
      { nome: 'fundos', x0: 266, y0: 182, x1: 319, y1: 199, nivel: 3.6 },
    ],
  },
  {
    id: 'apia', nome: 'Via Ápia', ret: [218, 191, 300, 231], nivel: 2.6, ondula: 0.25, variosNiveis: true,
    patamares: [
      { nome: 'jardim e fileira de cima', x0: 218, y0: 191, x1: 300, y1: 210, nivel: 3.4 },
      { nome: 'fileira de baixo', x0: 218, y0: 211, x1: 300, y1: 231, nivel: 2.4 },
    ],
  },
];

/** A altura de cada bairro (a de antes, para quem só quer um número). */
export const NIVEL_DE_CADA_BAIRRO: Record<string, number> = Object.fromEntries(RELEVO_DOS_BAIRROS.map((b) => [b.id, b.nivel]));
