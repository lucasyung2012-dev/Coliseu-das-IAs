import { describe, expect, it } from 'vitest';
import { casa, jogar, lanceDoComputador, lanceValido, lancesDe, novaPartida, tabuleiroInicial, todosOsLances, type Partida, type Peca, type Tabuleiro } from '@/game/roma/xadrez';

/** Um tabuleiro vazio com as peças dadas ([x, y, peça]). */
function com(...ps: [number, number, Peca][]): Tabuleiro {
  const t: Tabuleiro = Array.from({ length: 64 }, () => null);
  for (const [x, y, p] of ps) t[y * 8 + x] = p;
  return t;
}
const destinos = (t: Tabuleiro, x: number, y: number) => lancesDe(t, x, y).map((l) => l.para.join(',')).sort();
const B = (tipo: Peca['tipo']): Peca => ({ tipo, cor: 'branco' });
const P = (tipo: Peca['tipo']): Peca => ({ tipo, cor: 'preto' });

describe('o xadrez da mesa (20/12/2026)', () => {
  it('começa com 32 peças no lugar e o branco joga primeiro, com 20 lances', () => {
    const t = tabuleiroInicial();
    expect(t.filter(Boolean)).toHaveLength(32);
    expect(casa(t, 4, 7)).toEqual(B('rei'));
    expect(casa(t, 3, 0)).toEqual(P('rainha'));
    expect(novaPartida().vez).toBe('branco');
    expect(todosOsLances(t, 'branco')).toHaveLength(20);
    expect(todosOsLances(t, 'preto')).toHaveLength(20);
  });

  it('o peão anda um ou dois na primeira vez, e come na diagonal', () => {
    const t = tabuleiroInicial();
    expect(destinos(t, 4, 6)).toEqual(['4,4', '4,5']);
    const t2 = com([3, 4, B('peao')], [4, 3, P('torre')], [3, 3, P('peao')]);
    expect(destinos(t2, 3, 4)).toEqual(['4,3']);
  });

  it('o cavalo pula, a torre anda reto até bater e o bispo na diagonal', () => {
    expect(destinos(tabuleiroInicial(), 1, 7)).toEqual(['0,5', '2,5']);
    const t = com([0, 0, B('torre')], [0, 3, P('peao')], [2, 0, B('rei')]);
    expect(destinos(t, 0, 0)).toEqual(['0,1', '0,2', '0,3', '1,0']);
    const tb = com([3, 3, B('bispo')]);
    expect(lancesDe(tb, 3, 3)).toHaveLength(13);
    const tr = com([3, 3, B('rainha')]);
    expect(lancesDe(tr, 3, 3)).toHaveLength(27);
  });

  it('só vale o lance da peça da vez, do jeito que ela anda', () => {
    const pt = novaPartida();
    expect(lanceValido(pt, { de: [4, 6], para: [4, 4] })).toBe(true);
    expect(lanceValido(pt, { de: [4, 6], para: [4, 3] })).toBe(false);
    expect(lanceValido(pt, { de: [4, 1], para: [4, 3] })).toBe(false);
    const depois = jogar(pt, { de: [4, 6], para: [4, 4] });
    expect(depois.vez).toBe('preto');
    expect(casa(depois.t, 4, 4)).toEqual(B('peao'));
    expect(casa(depois.t, 4, 6)).toBeNull();
  });

  it('quem come o rei ganha (e depois disso nada mais vale)', () => {
    const pt: Partida = { t: com([4, 7, B('rei')], [4, 0, P('rei')], [4, 5, B('torre')]), vez: 'branco', vencedor: null, comidas: [] };
    const fim = jogar(pt, { de: [4, 5], para: [4, 0] });
    expect(fim.vencedor).toBe('branco');
    expect(fim.comidas).toEqual([P('rei')]);
    expect(lanceValido(fim, { de: [4, 7], para: [4, 6] })).toBe(false);
    expect(lanceDoComputador(fim)).toBeNull();
  });

  it('o peão que chega do outro lado vira rainha', () => {
    const pt: Partida = { t: com([0, 1, B('peao')], [7, 7, B('rei')], [7, 0, P('rei')]), vez: 'branco', vencedor: null, comidas: [] };
    expect(casa(jogar(pt, { de: [0, 1], para: [0, 0] }).t, 0, 0)).toEqual(B('rainha'));
  });

  it('o computador come a peça mais valiosa que puder', () => {
    const pt: Partida = { t: com([3, 3, P('rainha')], [3, 6, B('peao')], [6, 3, B('torre')], [0, 0, P('rei')], [7, 6, B('rei')]), vez: 'preto', vencedor: null, comidas: [] };
    const l = lanceDoComputador(pt, () => 0)!;
    expect(l.para).toEqual([6, 3]);
  });

  it('sem nada para comer, o computador joga sempre um lance que vale, até o fim da partida', () => {
    let s = 7;
    const sorte = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    let pt = novaPartida();
    for (let k = 0; k < 400 && !pt.vencedor; k++) {
      const l = lanceDoComputador(pt, sorte)!;
      expect(lanceValido(pt, l)).toBe(true);
      pt = jogar(pt, l);
    }
    // duas máquinas fraquinhas jogando uma contra a outra acabam comendo um rei
    expect(pt.vencedor).not.toBeNull();
  });
});
