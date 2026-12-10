import { describe, expect, it } from 'vitest';
import { CENAS_CIDADE, cenaAqui } from '@/game/roma/cenas';
import { romaNova } from '@/game/roma/criarRoma';
import { livreRoma } from '@/game/roma/romaNova';

describe('cenas da cidade', () => {
  it('começa perto do bairro, uma vez só, e não na sala', () => {
    const c = CENAS_CIDADE[0]!;
    expect(cenaAqui(c.perto[0], c.perto[1], 'rua', [])?.id).toBe(c.id);
    expect(cenaAqui(c.perto[0], c.perto[1], 'rua', [c.id])).toBeNull();
    expect(cenaAqui(c.perto[0], c.perto[1], 'sala:porao', [])).toBeNull();
  });
  it('cada cena tem rua livre dentro do raio (dá para chegar) e não começa no início', () => {
    const ro = romaNova();
    expect(cenaAqui(ro.inicio[0] + 0.5, ro.inicio[1] + 0.8, 'rua', [])).toBeNull();
    for (const c of CENAS_CIDADE) {
      let achou = false;
      for (let y = -c.raio; y <= c.raio && !achou; y++)
        for (let x = -c.raio; x <= c.raio && !achou; x++)
          if (Math.hypot(x, y) < c.raio && livreRoma(ro, c.andar ?? 'rua', c.perto[0] + x + 0.5, c.perto[1] + y + 0.8)) achou = true;
      expect(achou, c.id).toBe(true);
    }
  });
});
