import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { novaRoma } from '@/game/roma/romaNova';
import { rotaGps } from '@/game/roma/gps';

describe('o GPS de Roma', () => {
  const ro = romaNova();
  const s = novaRoma(ro);
  it('acha um caminho do começo até o Coliseu', () => {
    const r = rotaGps(ro, s, { x: s.x, y: s.y, andar: 'rua' }, { x: 176, y: 80, andar: 'rua' });
    expect(r).not.toBeNull();
    expect(r!.pontos.length).toBeGreaterThan(1);
    const fim = r!.pontos[r!.pontos.length - 1]!;
    expect(Math.hypot(fim.x - 176, fim.y - 80)).toBeLessThan(14);
  });
  it('marca no subsolo: leva até uma descida', () => {
    const r = rotaGps(ro, s, { x: s.x, y: s.y, andar: 'rua' }, { x: 100, y: 62, andar: 'baixo' });
    expect(r?.troca).toBe(true);
  });
});
