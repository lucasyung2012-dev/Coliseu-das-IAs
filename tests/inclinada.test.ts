import { describe, expect, it } from 'vitest';
import { caixaVisivel, criarInclinacao, LINHA_DO_HEROI, nevoa, projetar } from '@/features/roma/inclinada';

describe('câmera inclinada de Roma', () => {
  const k = criarInclinacao([100, 50], 16, 10);
  it('a linha do gladiador não mexe e o fundo encolhe e sobe', () => {
    const heroi = projetar(k, 108, 50 + 10 * LINHA_DO_HEROI);
    expect(heroi.s).toBeCloseTo(1);
    expect(heroi.u).toBeCloseTo(8);
    const longe = projetar(k, 108, 45);
    expect(longe.s).toBeLessThan(1);
    expect(longe.v).toBeLessThan(heroi.v);
    const perto = projetar(k, 108, 59);
    expect(perto.s).toBeGreaterThan(1);
  });
  it('o chão vai até a névoa, acima da linha do gladiador, e cobre a tela até embaixo', () => {
    expect(k.fimDoChao).toBeGreaterThan(0.1);
    expect(k.fimDoChao).toBeLessThan(LINHA_DO_HEROI);
    const [, y0, , y1] = caixaVisivel(k);
    expect(projetar(k, 108, y1).v).toBeGreaterThan(10);
    expect(nevoa(k, y0)).toBe(0);
    expect(nevoa(k, 56)).toBe(1);
  });
});
