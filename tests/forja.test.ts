import { describe, expect, it } from 'vitest';
import { BOM, ERROS, FRASES, conferir, novoJogo, passo, tempos, type Jogo } from '@/game/historia/minigames/forja';

const DT = 1 / 60;
function rodar(decide: (j: Jogo) => boolean): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 60 * 200 && !j.fim; k++) j = passo(j, decide(j), DT);
  return j;
}

describe('Martelo a Dois', () => {
  it('quem martela igual ao Brutus endireita a armadura toda', () => {
    const j = rodar((j) => tempos(j.rodada).suas.some((s) => j.t < s && j.t + DT >= s));
    expect(j.fim).toBe('ganhou');
    expect(j.erros).toBe(0);
    expect(j.retas).toBe(FRASES.length);
  });

  it('quem não martela esfria o ferro', () => {
    const j = rodar(() => false);
    expect(j.fim).toBe('perdeu');
    expect(j.erros).toBe(ERROS);
  });

  it('martelada a mais deixa torto', () => {
    expect(conferir([1, 2], [1, 1.5, 2]).certo).toBe(false);
    expect(conferir([1, 2], [1 + BOM * 0.8, 2 - BOM * 0.5]).certo).toBe(true);
    expect(conferir([1, 2], [1]).certo).toBe(false);
  });

  it('martelar durante a vez do Brutus não conta', () => {
    let j = novoJogo();
    const tp = tempos(j.rodada);
    while (j.t < tp.brutus[1]!) j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.batidas).toEqual([]);
  });
});
