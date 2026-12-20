import { describe, expect, it } from 'vitest';
import { rotuloDaCena } from '@/game/historia/nomesCenas';
import { parte1 } from '@/game/historia/historiaUnica';

describe('rótulo das cenas no modo teste', () => {
  it('diz o tipo em português, sem o id', () => {
    const todas = parte1().flatMap((a) => a.cenas);
    for (const c of todas) {
      const r = rotuloDaCena(c);
      expect(r).not.toContain(c.id);
      expect(r).not.toMatch(/cutscene/);
    }
  });
  it('luta diz contra quem e minigame diz o nome', () => {
    expect(rotuloDaCena({ tipo: 'luta', id: 'x', lugar: 'titulo', inimigo: 'incinerador' })).toBe('Luta: Incinerador');
    expect(rotuloDaCena({ tipo: 'desafio', id: 'y', lugar: 'titulo', desafio: 'forja' })).toBe('Minigame: Martelo a Dois');
  });
  it('filme mostra o começo do texto, curto', () => {
    const r = rotuloDaCena({ tipo: 'cutscene', id: 'z', quadros: [{ lugar: 'titulo', texto: 'Era uma vez uma cidade muito grande e muito antiga' }] });
    expect(r.startsWith('Filme: "Era uma vez')).toBe(true);
    expect(r.length).toBeLessThan(48);
  });
});
