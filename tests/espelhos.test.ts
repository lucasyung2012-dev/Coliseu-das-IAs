import { describe, expect, it } from 'vitest';
import { FASES, girar, resolver, resolvido, tracar } from '@/game/historia/minigames/espelhos';

describe('Feixe de Sol', () => {
  for (const n of [1, 2, 3]) {
    for (const f of FASES[n]!) {
      it(`${f.nome}: começa desarrumada e tem solução`, () => {
        expect(resolvido(f.grade, f.fontes)).toBe(false);
        const r = resolver(f);
        expect(r.solucoes).toBeGreaterThan(0);
        expect(r.minimo).toBeGreaterThanOrEqual(n === 1 ? 3 : 6);
        // tocar a esmo não resolve: poucas das combinações acendem tudo
        if (f !== FASES[1]![0]) expect(r.solucoes / r.combinacoes).toBeLessThan(0.01);
      });
      it(`${f.nome}: usa espelhos parafusados`, () => {
        expect(f.grade.join('')).toMatch(/[fg]/);
      });
    }
  }
  it('o cristal divide a luz em duas', () => {
    const t = tracar(['..A', '...', 'p..'], [{ x: -1, y: 2, dir: 'd' }]);
    // reto até a borda + para cima até o A? (o A está na coluna 2; o cristal manda para cima na coluna 0)
    expect(t.segmentos.length).toBeGreaterThanOrEqual(3);
  });
  it('espelho deitado na direção da luz deixa passar; de frente, para', () => {
    expect(tracar(['.-A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(1);
    expect(tracar(['.|A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(0);
  });
  it('pedra bloqueia e girar troca / por \\', () => {
    expect(tracar(['.#A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(0);
    expect(girar(['/'], 0, 0)).toEqual(['-']);
    expect(girar(['-'], 0, 0)).toEqual(['\\']);
    expect(girar(['|'], 0, 0)).toEqual(['/']);
    expect(girar(['f'], 0, 0)).toEqual(['f']);
  });
});
