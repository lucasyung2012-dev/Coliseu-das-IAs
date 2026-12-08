import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { baseDe, solido } from '@/game/roma/romaNova';
import { MORADAS_IMPORTANTES } from '@/game/roma/moradasImportantes';
import { CORTES_DA_CABECA, gradeDaCabeca } from '@/ui/pixel/CabecaPixel';

describe('as cabeças no mapa de Roma (onde mora cada um)', () => {
  const ro = romaNova();
  it('cada cabeça fica na porta do seu prédio, num chão onde dá para andar', () => {
    for (const m of MORADAS_IMPORTANTES) {
      const p = ro.predios.find((q) => q.id === m.predio);
      expect(p, m.predio).toBeDefined();
      expect(p!.porta, m.predio).toBeDefined();
      expect(Math.abs(m.x - p!.porta!), m.nome).toBeLessThanOrEqual(1);
      expect(Math.abs(m.y - baseDe(p!)), m.nome).toBeLessThanOrEqual(1);
      expect(solido(ro, 'rua', m.x, m.y), `${m.nome} em ${m.x},${m.y}`).toBe(false);
    }
  });
  it('ninguém repetido e nenhuma cabeça em cima da outra', () => {
    const ps = MORADAS_IMPORTANTES;
    expect(new Set(ps.map((m) => m.nome)).size).toBe(ps.length);
    for (const a of ps) for (const b of ps) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.nome} x ${b.nome}`).toBeGreaterThanOrEqual(5);
  });
  it('o corte de cada cabeça é pequeno e não vem vazio', () => {
    for (const m of MORADAS_IMPORTANTES) {
      expect(CORTES_DA_CABECA[m.quem]).toBeDefined();
      const { grade } = gradeDaCabeca(m.quem);
      expect(grade.length, m.quem).toBeGreaterThan(5);
      expect(grade.length, m.quem).toBeLessThanOrEqual(22);
      expect(grade.every((l) => l.length === grade[0]!.length)).toBe(true);
    }
  });
});
