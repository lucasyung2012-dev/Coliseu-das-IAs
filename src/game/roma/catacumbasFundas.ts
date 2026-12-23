import { SALA, criarGrade, retangulo, type CoisaRoma, type Passagem, type SalaRoma } from './romaNova';

/**
 * O FUNDO DAS CATACUMBAS E O TÚNEL DOS GLADIADORES (23/12/2026, as cenas do Cassius dentro da Roma 3D:
 * historia/cenasNaRoma.ts). Os lugares que as cenas do Ato 4 e do Ato 5 usavam no mapa 2D e a Roma 3D ainda não tinha:
 * - o OSSÁRIO (a cena c4-ossario): mais fundo que as catacumbas, com os nichos de ossos nas paredes, as colunas de
 *   ossos e, no canto, o ninho de sucata dos ratos de engrenagem. Desce pelo canto de baixo das catacumbas;
 * - o NINHO DOS RATOS (a câmara do Rato-Rei): a sala redonda das quatro colunas, cheia de sucata roída. Dela, uma
 *   escada sobe de volta para o Arquivo, no fundo das catacumbas (o caminho da cena c4-luz-violeta);
 * - o TÚNEL DOS GLADIADORES (a cena c6-nomes): entre o túnel de baixo (o que vem do alçapão do Ludus) e a arena, com
 *   a parede dos nomes, a armadura velha do Brutus e o portão de grade da arena.
 * As falas daqui são RASCUNHO (o Lucas reescreve).
 */

type Movel = SalaRoma['moveis'][number];
const solidos = (g: Uint8Array, w: number, moveis: Movel[]) => {
  for (const m of moveis) if (m.tipo !== 'tocha') g[m.y * w + m.x] = SALA.MOVEL;
};

/** O OSSÁRIO: 24 × 15, os nichos de ossos em cima, um pilar de pedra no meio e o ninho de sucata no canto. */
export function salaDoOssario(): SalaRoma {
  const w = 24;
  const h = 15;
  const g = criarGrade(w, h, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  // o pilar de pedra que divide o ossário em dois (em cima)
  retangulo(g, w, 11, 2, 12, 4, SALA.PAREDE);
  const moveis: Movel[] = [
    // os nichos de ossos (os lóculos), dos dois lados do pilar
    ...[2, 3, 4, 5, 6, 7, 8, 9].map((x) => ({ x, y: 2, tipo: 'loculos' as const })),
    ...[14, 15, 16, 17, 18, 19, 20, 21].map((x) => ({ x, y: 2, tipo: 'loculos' as const })),
    // as colunas de ossos
    { x: 4, y: 7, tipo: 'coluna-escura' }, { x: 15, y: 7, tipo: 'coluna-escura' },
    // o ninho dos ratos: sucata, cabos roídos e engrenagens
    { x: 19, y: 8, tipo: 'pilha-sucata' }, { x: 20, y: 8, tipo: 'pilha-sucata' }, { x: 20, y: 9, tipo: 'engrenagens-caixa' },
    // a lamparina de quem desce
    { x: 1, y: 8, tipo: 'lamparina-tumba' },
    { x: 3, y: 1, tipo: 'tocha' }, { x: 8, y: 1, tipo: 'tocha' }, { x: 15, y: 1, tipo: 'tocha' }, { x: 20, y: 1, tipo: 'tocha' },
  ];
  solidos(g, w, moveis);
  return { id: 'catacumbas-ossario', nome: 'O Ossário', estilo: 'catacumbas', embaixo: true, nivel: -1, w, h, grade: g, entrada: [2, 12], moveis };
}

/** O NINHO DOS RATOS: 16 × 11, as quatro colunas (a arena do Rato-Rei) e a sucata roída pelos cantos. */
export function salaDoNinho(): SalaRoma {
  const w = 16;
  const h = 11;
  const g = criarGrade(w, h, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  const moveis: Movel[] = [
    { x: 4, y: 4, tipo: 'coluna-escura' }, { x: 11, y: 4, tipo: 'coluna-escura' }, { x: 4, y: 7, tipo: 'coluna-escura' }, { x: 11, y: 7, tipo: 'coluna-escura' },
    { x: 6, y: 2, tipo: 'pilha-sucata' }, { x: 9, y: 2, tipo: 'pilha-sucata' }, { x: 13, y: 9, tipo: 'pilha-sucata' }, { x: 1, y: 9, tipo: 'engrenagens-caixa' },
    { x: 3, y: 1, tipo: 'tocha' }, { x: 12, y: 1, tipo: 'tocha' },
  ];
  solidos(g, w, moveis);
  return { id: 'catacumbas-ninho', nome: 'O Ninho dos Ratos', estilo: 'catacumbas', embaixo: true, nivel: -2, w, h, grade: g, entrada: [2, 8], moveis };
}

/**
 * O TÚNEL DOS GLADIADORES: 22 × 11 (largo, para a câmera caber atrás do gladiador), a parede dos nomes, a armadura do
 * Brutus e o portão de grade da arena no fim.
 */
export function salaDoTunelDosGladiadores(): SalaRoma {
  const w = 22;
  const h = 11;
  const g = criarGrade(w, h, SALA.PAREDE);
  retangulo(g, w, 1, 2, w - 2, h - 2, SALA.PISO);
  const moveis: Movel[] = [
    // a parede dos nomes: os nomes riscados na pedra
    { x: 3, y: 2, tipo: 'lista-na-parede' }, { x: 4, y: 2, tipo: 'lista-na-parede' }, { x: 5, y: 2, tipo: 'lista-na-parede' },
    { x: 6, y: 2, tipo: 'relevo-na-parede' },
    { x: 7, y: 2, tipo: 'lista-na-parede' }, { x: 8, y: 2, tipo: 'lista-na-parede' }, { x: 9, y: 2, tipo: 'lista-na-parede' },
    // a armadura velha do Brutus (a da luta número 99)
    { x: 12, y: 2, tipo: 'armadura-brutus' },
    { x: 15, y: 2, tipo: 'escudo-na-parede' }, { x: 16, y: 2, tipo: 'suporte-armas' },
    // o portão de grade da arena, no fim do túnel
    { x: 20, y: 5, tipo: 'portao-tunel' },
    // os bancos de espera e as tochas de baixo
    { x: 6, y: 9, tipo: 'banco-espera' }, { x: 13, y: 9, tipo: 'banco-espera' },
    { x: 2, y: 1, tipo: 'tocha' }, { x: 7, y: 1, tipo: 'tocha' }, { x: 13, y: 1, tipo: 'tocha' }, { x: 18, y: 1, tipo: 'tocha' },
  ];
  solidos(g, w, moveis);
  return { id: 'tunel-gladiadores', nome: 'O Túnel dos Gladiadores', estilo: 'celas', embaixo: true, nivel: 1, w, h, grade: g, entrada: [2, 5], moveis };
}

/** As passagens: catacumbas, ossário, ninho e de volta ao Arquivo; e o túnel de baixo até o túnel dos gladiadores. */
export const PASSAGENS_FUNDAS: Passagem[] = [
  { id: 'descida-ossario', tipo: 'descida', a: { andar: 'sala:catacumbas', x: 2, y: 12 }, b: { andar: 'sala:catacumbas-ossario', x: 2, y: 12 } },
  { id: 'tunel-ninho', tipo: 'descida', a: { andar: 'sala:catacumbas-ossario', x: 21, y: 12 }, b: { andar: 'sala:catacumbas-ninho', x: 2, y: 8 } },
  { id: 'escada-ninho-arquivo', tipo: 'escada', a: { andar: 'sala:catacumbas-ninho', x: 13, y: 3 }, b: { andar: 'sala:catacumbas', x: 20, y: 12 } },
];

/** O que olhar (fora das cenas da história). RASCUNHO. */
export const COISAS_FUNDAS: CoisaRoma[] = [
  // RASCUNHO
  { id: 'ossario-nichos', andar: 'sala:catacumbas-ossario', x: 6, y: 3, falas: [{ quem: 'narrador', texto: 'Nichos e mais nichos, cheios de ossos arrumados com cuidado. Em cada um, um nome riscado na pedra. Alguns nomes foram riscados duas vezes.' }] },
  // RASCUNHO
  { id: 'ninho-colunas', andar: 'sala:catacumbas-ninho', x: 7, y: 5, falas: [{ quem: 'narrador', texto: 'Quatro colunas roídas até a metade e, no chão, um círculo limpo no meio da sucata. Alguma coisa grande dormia aqui.' }] },
  // RASCUNHO
  { id: 'tunel-nomes', andar: 'sala:tunel-gladiadores', x: 4, y: 3, falas: [{ quem: 'narrador', texto: 'A parede do túnel, riscada de cima a baixo: nomes, datas, desenhos de espada. Quem passava por aqui para a arena deixava uma marca.' }] },
];
