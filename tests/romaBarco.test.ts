import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { PARADAS, chegarDeBarco, tempoDeBarco } from '../src/game/roma/barco';
import { DIA, MADRUGADA, RUA, LARGURA, fracaoDoDia, livreRoma, novaRoma, pertoRoma, type EstadoRoma } from '../src/game/roma/romaNova';

const base = { andar: 'rua', x: 0, y: 0, relogio: 0 } as unknown as EstadoRoma;

describe('o barco pelo rio', () => {
  it('quatro paradas: desce no chão, com o barco na água do lado', () => {
    const r = romaNova();
    expect(PARADAS.map((p) => p.id)).toEqual(['campo', 'ilha', 'boario', 'ostia']);
    for (const p of PARADAS) {
      expect(livreRoma(r, 'rua', p.x + 0.5, p.y + 0.8), p.id).toBe(true);
      expect(Math.hypot(p.barco.x - p.x, p.barco.y - p.y)).toBeLessThanOrEqual(1);
    }
    expect(r.grades.rua[96 * LARGURA + 61]).toBe(RUA.RIO);
    expect(r.grades.rua[96 * LARGURA + 65]).toBe(RUA.CAIS);
  });

  it('chegando na parada, o botão é do barco', () => {
    const r = romaNova();
    for (const p of PARADAS) {
      const dir = p.barco.x < p.x ? 'esq' : p.barco.x > p.x ? 'dir' : 'baixo';
      const a = pertoRoma(r, { ...novaRoma(r), dir, x: p.x + 0.5, y: p.y + 0.8, relogio: DIA * 0.1 });
      expect(a?.tipo === 'coisa' && a.c.barco, p.id).toBe(p.id);
    }
  });

  it('mais longe, mais tempo; e nunca chega na madrugada', () => {
    expect(tempoDeBarco('campo', 'ostia')).toBeGreaterThan(tempoDeBarco('ilha', 'boario'));
    const s = chegarDeBarco({ ...base, relogio: DIA * 0.1 }, 'campo', 'ostia');
    expect(s.x).toBe(42.5);
    expect(s.relogio).toBeGreaterThan(DIA * 0.1);
    const tarde = chegarDeBarco({ ...base, relogio: DIA * 0.92 }, 'campo', 'ostia');
    expect(fracaoDoDia(tarde.relogio)).toBeLessThan(MADRUGADA);
  });
});
