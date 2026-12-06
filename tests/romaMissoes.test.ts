import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CHAVE_MISSOES, fazerMissao, falasDaMissao, lerMissoes, MISSOES } from '../src/game/roma/missoes';
import { livreRoma } from '../src/game/roma/romaNova';

describe('as missões dos foragidos', () => {
  const ro = romaNova();
  beforeEach(() => localStorage.removeItem(CHAVE_MISSOES));

  it('cada foragido pede uma coisa, e a coisa está em Roma, num lugar onde dá para chegar', () => {
    expect(MISSOES).toHaveLength(6);
    for (const m of MISSOES) {
      const f = ro.pessoas.find((p) => p.id === m.foragido);
      expect(f, m.foragido).toBeDefined();
      expect(f!.falas.some((x) => x.texto === m.pedido)).toBe(true);
      const c = ro.coisas.find((x) => x.missao === m.foragido);
      expect(c, m.foragido).toBeDefined();
      expect(livreRoma(ro, 'rua', c!.x + 0.5, c!.y + 0.8)).toBe(true);
    }
  });

  it('antes do pedido é só uma coisa estranha; depois, fecha; e fica feita', () => {
    const m = MISSOES[0]!;
    expect(falasDaMissao(m, false, false)[0]!.texto).toBe(m.antes);
    expect(falasDaMissao(m, true, false).map((f) => f.texto)).toEqual(m.feito);
    expect(lerMissoes()).toEqual([]);
    fazerMissao(m.foragido);
    fazerMissao(m.foragido);
    expect(lerMissoes()).toEqual([m.foragido]);
    expect(falasDaMissao(m, true, true)[0]!.texto).toContain('Já foi entregue');
  });

  it('o Ferrolho abre o portão de tranca do Ludus (um caminho que existe)', () => {
    const m = MISSOES.find((x) => x.foragido === 'foragido-ferrolho')!;
    expect(ro.obstaculos.some((o) => o.id === m.abre)).toBe(true);
  });
});
