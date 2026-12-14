import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { FAIXAS_SOLIDAS } from '@/game/roma/mapaNovo';

/**
 * A FAIXA ATRÁS DOS PRÉDIOS (14/12/2026). No passo 6b do mapa, a faixa embaixo do telhado de cada prédio vira o
 * chão que está logo atrás dela. Se logo atrás tem uma coisa que não se atravessa (uma coluna de pérgola, uma
 * árvore, um banco), a faixa inteira vira uma fileira dela, escondida embaixo do telhado: uma parede que
 * ninguém vê. O mapa anota cada caso (FAIXAS_SOLIDAS); aqui se confere que nos bairros do Campo Norte, da Rua
 * dos Livros e do Campo de Marte não tem nenhum. (Os outros bairros têm os deles: ficam para quem cuida deles.)
 */
const BAIRROS: [string, number, number, number, number][] = [
  ['Campo Norte', 78, 34, 186, 64],
  ['Rua dos Livros', 112, 64, 186, 92],
  ['Campo de Marte', 64, 64, 112, 112],
];

describe('a faixa atrás dos prédios', () => {
  it('nos bairros do norte, nenhuma faixa vira uma fileira de coisa que não se atravessa', () => {
    criarRoma();
    const meus = FAIXAS_SOLIDAS.filter((f) => {
      const m = /: (\d+),(\d+) virou/.exec(f);
      if (!m) return false;
      const [x, y] = [Number(m[1]), Number(m[2])];
      return BAIRROS.some(([, x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    });
    expect(meus).toEqual([]);
  });

  it('o mapa anota os casos (o teste acima confere alguma coisa de verdade)', () => {
    criarRoma();
    expect(Array.isArray(FAIXAS_SOLIDAS)).toBe(true);
    for (const f of FAIXAS_SOLIDAS) expect(f).toMatch(/^[\w-]+: \d+,\d+ virou \d+/);
  });
});
