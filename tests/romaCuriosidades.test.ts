import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CURIOSIDADES } from '../src/game/roma/curiosidades';
import { aindaLa, DIA, falasDaCoisa, livreRoma, novaRoma, pertoRoma } from '../src/game/roma/romaNova';

describe('os easter eggs de Roma', () => {
  const ro = romaNova();
  const achadas = ro.coisas.filter((c) => c.id.startsWith('curiosidade-'));

  it('todos estão na cidade, escondidos (sem "!") e num lugar onde dá para chegar', () => {
    expect(achadas).toHaveLength(CURIOSIDADES.length);
    for (const c of achadas) {
      expect(c.escondida).toBe(true);
      expect(livreRoma(ro, 'rua', c.x + 0.5, c.y + 0.8), c.id).toBe(true);
    }
  });

  it('os da noite só existem de noite', () => {
    const voz = achadas.find((c) => c.id === 'curiosidade-editor-voz')!;
    const s = novaRoma(ro);
    expect(aindaLa(voz, { ...s, relogio: DIA * 0.2 })).toBe(false);
    expect(aindaLa(voz, { ...s, relogio: DIA * 0.8 })).toBe(true);
    const de = { ...s, x: voz.x + 0.5, y: voz.y + 1.6, dir: 'cima' as const };
    expect(pertoRoma(ro, { ...de, relogio: DIA * 0.2 })?.tipo === 'coisa' && (pertoRoma(ro, { ...de, relogio: DIA * 0.2 }) as { c: { id: string } }).c.id === voz.id).toBe(false);
  });

  it('o muro de recados das Termas muda a cada dia da semana', () => {
    const muro = achadas.find((c) => c.id === 'curiosidade-editor-boato')!;
    const textos = new Set([0, 1, 2, 3, 4, 5, 6].map((d) => falasDaCoisa(muro, { achados: [], relogio: DIA * d + 10 })[0]!.texto));
    expect(textos.size).toBe(7);
  });
});
