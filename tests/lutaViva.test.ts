import { pausaDoAcerto, piscando, respiraQuadro } from '@/game/acao/animacao';
import { gradeGladiador, VIVO_BALANCA, VIVO_PISCA } from '@/ui/pixel/sprites';

/** A luta viva (20/12/2026): pausa no acerto, respiração em 2 quadros, piscar e a pluma que balança. */
describe('a luta viva', () => {
  it('a pausa no acerto fica curta (40 a 70 ms) e o golpe forte pesa mais', () => {
    for (const v of [1, 5, 9, 13]) {
      expect(pausaDoAcerto('acerto', v)).toBeGreaterThanOrEqual(40);
      expect(pausaDoAcerto('acerto', v)).toBeLessThanOrEqual(70);
    }
    expect(pausaDoAcerto('acerto', 14)).toBeGreaterThan(pausaDoAcerto('acerto', 13));
    expect(pausaDoAcerto('acerto', 20)).toBeLessThanOrEqual(100);
    expect(pausaDoAcerto('dano', 3)).toBe(0);
    expect(pausaDoAcerto('dano', 10)).toBeGreaterThan(0);
    expect(pausaDoAcerto('perfeito', 10)).toBe(0);
  });
  it('a respiração tem 2 quadros e o piscar é raro', () => {
    const quadros = new Set(Array.from({ length: 100 }, (_, n) => respiraQuadro(n * 0.05)));
    expect([...quadros].sort()).toEqual([0, 1]);
    const fechado = Array.from({ length: 2000 }, (_, n) => piscando(n * 0.01)).filter(Boolean).length;
    expect(fechado).toBeGreaterThan(0);
    expect(fechado / 2000).toBeLessThan(0.08);
  });
  it('o quadro vivo muda o desenho sem mudar o tamanho (pisca muda o rosto, balança muda o alto)', () => {
    for (const ia of ['claude', 'chatgpt', 'gemini'] as const) {
      const base = gradeGladiador(ia);
      const pisca = gradeGladiador(ia, 0, 'normal', undefined, VIVO_PISCA);
      const balanca = gradeGladiador(ia, 0, 'normal', undefined, VIVO_BALANCA);
      for (const g of [pisca, balanca]) {
        expect(g).toHaveLength(base.length);
        for (const l of g) expect(l.length).toBe(base[0]!.length);
      }
      expect(pisca.join('\n')).not.toBe(base.join('\n'));
      expect(balanca.join('\n')).not.toBe(base.join('\n'));
      // o corpo (da cintura para baixo) não mexe
      expect(balanca.slice(20).join('\n')).toBe(base.slice(20).join('\n'));
    }
  });
});
