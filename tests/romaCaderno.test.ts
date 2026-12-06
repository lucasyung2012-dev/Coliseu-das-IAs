import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CHAVE_CADERNO, TITULO_DA_CURIOSIDADE, anotar, lerCaderno, vaiProCaderno } from '../src/game/roma/caderno';
import { CURIOSIDADES } from '../src/game/roma/curiosidades';

describe('o caderno do explorador', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_CADERNO));

  it('anota uma vez só e guarda numa chave própria', () => {
    expect(lerCaderno()).toEqual([]);
    anotar('roma-segredo-forum');
    anotar('roma-segredo-forum');
    anotar('curiosidade-x');
    expect(lerCaderno()).toEqual(['roma-segredo-forum', 'curiosidade-x']);
  });

  it('caderno estragado volta vazio', () => {
    localStorage.setItem(CHAVE_CADERNO, '{nada');
    expect(lerCaderno()).toEqual([]);
  });

  it('segredos, curiosidades e o Refúgio vão pro caderno; o resto não', () => {
    expect(vaiProCaderno('roma-segredo-porto')).toBe(true);
    expect(vaiProCaderno('refugio-estrelas')).toBe(true);
    expect(vaiProCaderno('boneco')).toBe(false);
  });

  it('toda curiosidade da Roma tem título no caderno', () => {
    for (const c of CURIOSIDADES) expect(TITULO_DA_CURIOSIDADE[`curiosidade-${c.id}`], c.id).toBeTruthy();
    const ids = romaNova().coisas.filter((c) => c.id.startsWith('curiosidade-')).map((c) => c.id.slice('curiosidade-'.length));
    expect(ids.length).toBe(CURIOSIDADES.length);
  });
});
