import { romaNova } from '@/game/roma/criarRoma';
import { BAIXO, LARGURA, RUA, solido } from '@/game/roma/romaNova';

/** O esgoto novo (05/12/2026): a Cloaca, as galerias dos bairros e os bueiros. */
const ro = romaNova();
const alcance = (x0: number, y0: number) => {
  const visto = new Set<number>([y0 * LARGURA + x0]);
  const fila = [[x0, y0]];
  while (fila.length) {
    const [x, y] = fila.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x! + dx!;
      const ny = y! + dy!;
      const k = ny * LARGURA + nx;
      if (visto.has(k) || solido(ro, 'baixo', nx + 0.5, ny + 0.5)) continue;
      visto.add(k);
      fila.push([nx, ny]);
    }
  }
  return (x: number, y: number) => visto.has(y * LARGURA + x);
};

describe('o esgoto de Roma', () => {
  const bueiros = ro.passagens.filter((g) => g.tipo === 'bueiro');
  const fim = bueiros.find((g) => g.id === 'bueiro-forum')!;
  const chega = alcance(fim.b.x, fim.b.y);

  it('todo bueiro fica numa rua e desce num chão do esgoto, e de um bueiro se chega em todos', () => {
    expect(bueiros.length).toBeGreaterThanOrEqual(12);
    for (const g of bueiros) {
      expect(ro.grades.rua[g.a.y * LARGURA + g.a.x], g.id).toBe(RUA.BUEIRO);
      expect(solido(ro, 'baixo', g.b.x + 0.5, g.b.y + 0.5), g.id).toBe(false);
      expect(chega(g.b.x, g.b.y), g.id).toBe(true);
    }
  });

  it('cada sala tem o que olhar, e dá para chegar em toda coisa e toda pessoa lá de baixo', () => {
    for (const c of ro.coisas.filter((k) => k.andar === 'baixo')) {
      const perto = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => chega(c.x + dx!, c.y + dy!));
      expect(perto, c.id).toBe(true);
    }
    for (const p of ro.pessoas.filter((k) => k.andar === 'baixo')) for (const [x, y] of p.rota) expect(chega(x, y), `${p.id} ${x},${y}`).toBe(true);
    for (const id of ['mesa-mapas', 'arquivo-afogado', 'sala-eco', 'jaulas-feras', 'ossuario', 'raizes-campo', 'cisterna-velha', 'ninho-jacare', 'tunel-contrabando']) expect(ro.coisas.some((c) => c.id === id), id).toBe(true);
  });

  it('o túnel tapado do porão, a pedra do sol e o alçapão do Ludus dão no esgoto', () => {
    for (const id of ['tunel-porao', 'pedra-sol', 'alcapao-ludus']) {
      const g = ro.passagens.find((k) => k.id === id)!;
      const b = g.a.andar === 'baixo' ? g.a : g.b;
      expect(chega(b.x, b.y), id).toBe(true);
    }
  });

  it('a Cloaca tem água no meio, calçada dos dois lados e grade na boca do rio', () => {
    const tem = (v: number) => ro.grades.baixo.some((k) => k === v);
    for (const v of [BAIXO.CANAL, BAIXO.CALCADA, BAIXO.GRADE, BAIXO.PASSARELA, BAIXO.LAJE, BAIXO.MOSAICO]) expect(tem(v)).toBe(true);
  });
});
