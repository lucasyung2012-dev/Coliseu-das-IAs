import { EXPRESSOES, type Expressao } from '@/ui/pixel/expressoes';
import { GLADIADORES_HD } from '@/ui/pixel/gladiadoresHD';
import { gradeGladiador } from '@/ui/pixel/sprites';

/** Os gladiadores detalhados e as expressões (28/11/2026). */
describe('os gladiadores detalhados', () => {
  it('têm 46 × 52 (o dobro da grade antiga), todas as linhas do mesmo tamanho', () => {
    for (const ia of ['claude', 'chatgpt', 'gemini'] as const) {
      const g = gradeGladiador(ia);
      expect(g).toHaveLength(52);
      for (const l of g) expect(l.length).toBe(46);
      expect(GLADIADORES_HD[ia]).toHaveLength(50);
    }
  });
  it('não têm mais bochecha rosada (o Lucas pediu cara de gladiador, não fofinha)', () => {
    for (const ia of ['claude', 'chatgpt', 'gemini'] as const) expect(gradeGladiador(ia).join('')).not.toContain('R');
  });
  it('cada expressão muda o rosto de cada um', () => {
    const todas = Object.keys(EXPRESSOES) as Expressao[];
    expect(todas).toHaveLength(9);
    for (const ia of ['claude', 'chatgpt', 'gemini'] as const) {
      const rostos = new Set(todas.map((e) => gradeGladiador(ia, 0, e).join('\n')));
      expect(rostos.size).toBe(9);
    }
  });
  it('os olhos têm 3 pixels de largura, com o branco e a pupila', () => {
    const g = gradeGladiador('claude').join('\n');
    expect(g).toContain('WKK');
  });
});
