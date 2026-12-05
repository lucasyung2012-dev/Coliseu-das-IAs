import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { deAntes } from '@/game/roma/blocos';
import { novaRoma } from '@/game/roma/romaNova';
import { rotaGps } from '@/game/roma/gps';

describe('o GPS de Roma', () => {
  const ro = romaNova();
  const s = novaRoma(ro);
  it('acha um caminho do começo até o Coliseu', () => {
    const r = rotaGps(ro, s, { x: s.x, y: s.y, andar: 'rua' }, { x: deAntes(176, 80)[0], y: deAntes(176, 80)[1], andar: 'rua' });
    expect(r).not.toBeNull();
    expect(r!.pontos.length).toBeGreaterThan(1);
    const fim = r!.pontos[r!.pontos.length - 1]!;
    expect(Math.hypot(fim.x - deAntes(176, 80)[0], fim.y - deAntes(176, 80)[1])).toBeLessThan(18); // o Coliseu cresceu: o meio dele fica mais longe da praça
  });
  it('marca no subsolo: leva até uma descida', () => {
    const r = rotaGps(ro, s, { x: s.x, y: s.y, andar: 'rua' }, { x: deAntes(100, 62)[0], y: deAntes(100, 62)[1], andar: 'baixo' });
    expect(r?.troca).toBe(true);
  });
});
