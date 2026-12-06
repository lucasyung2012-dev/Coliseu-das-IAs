import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { BOATOS, DURA, nasTermas, PAPO, papoAgora } from '../src/game/roma/conversas';
import { DIA, novaRoma, passoRoma, type EstadoRoma } from '../src/game/roma/romaNova';

const parado = { cima: false, baixo: false, esq: false, dir: false };

describe('as pessoas conversando entre si', () => {
  const ro = romaNova();

  it('as falas são curtas (cabem num balão)', () => {
    for (const [a, b] of [...PAPO, ...BOATOS]) {
      expect(a.length).toBeLessThan(70);
      expect(b.length).toBeLessThan(70);
    }
  });

  it('em algum lugar da cidade, duas pessoas conversam; nas Termas é boato', () => {
    let s: EstadoRoma = { ...novaRoma(ro), relogio: DIA * 0.2 };
    let achou = 0;
    let boato = 0;
    // anda o tempo e procura conversa perto de cada pessoa
    for (let t = 0; t < 40; t++) {
      for (let k = 0; k < 10; k++) s = passoRoma(ro, s, parado, 50, true);
      for (const p of ro.pessoas.filter((x) => x.andar === 'rua')) {
        const at = s.pessoas[p.id];
        if (!at) continue;
        const papo = papoAgora(ro, { ...s, x: at.x, y: at.y, tempo: Math.floor(s.tempo / DURA) * DURA + 100 });
        if (papo) {
          achou++;
          if (papo.boato) boato++;
          expect(papo.fala).toBe(papo.a);
        }
      }
    }
    expect(achou).toBeGreaterThan(0);
    expect(boato).toBeGreaterThan(0);
  });

  it('a área das Termas', () => {
    const t = ro.predios.find((p) => p.id === 'taberna-vapor')!;
    expect(nasTermas(ro, t.x + 1, t.y + t.h + 1)).toBe(true);
    expect(nasTermas(ro, 5, 5)).toBe(false);
  });
});
