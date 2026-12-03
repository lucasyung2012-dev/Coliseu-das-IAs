import { describe, expect, it } from 'vitest';
import { BOM, ERROS, ESCONDE_DESDE, N_FRASES, conferir, escondida, montarFrases, novoJogo, passo, tempos, type Jogo } from '@/game/historia/minigames/forja';

const DT = 1 / 60;
function rodar(decide: (j: Jogo) => boolean, semente = 1): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * 300 && !j.fim; k++) j = passo(j, decide(j), DT);
  return j;
}

describe('Martelo a Dois', () => {
  it('quem martela igual ao Brutus endireita a armadura toda (qualquer sorteio)', () => {
    for (const s of [1, 2, 3, 99]) {
      const j = rodar((j) => tempos(j.rodada, j.frases).suas.some((x) => j.t < x && j.t + DT >= x), s);
      expect(j.fim).toBe('ganhou');
      expect(j.erros).toBe(0);
      expect(j.retas).toBe(N_FRASES);
    }
  });

  it('quem não martela esfria o ferro', () => {
    const j = rodar(() => false);
    expect(j.fim).toBe('perdeu');
    expect(j.erros).toBe(ERROS);
  });

  it('martelar sem parar, ou em toda batida, não serve', () => {
    let k = 0;
    expect(rodar(() => ++k % 6 === 0).fim).toBe('perdeu');
    // em toda batida (e meia batida) da sua vez: sobra martelada
    const todaBatida = (meia: boolean) => (j: Jogo) => {
      const tp = tempos(j.rodada, j.frases);
      if (j.t < tp.vez - BOM) return false;
      const passo = meia ? tp.batida / 2 : tp.batida;
      const b = (j.t - tp.vez) / passo;
      return Math.floor(b + DT / passo) > Math.floor(b) || (j.t <= tp.vez && j.t + DT > tp.vez);
    };
    expect(rodar(todaBatida(false)).fim).toBe('perdeu');
    expect(rodar(todaBatida(true)).fim).toBe('perdeu');
  });

  it('martelada a mais deixa torto', () => {
    expect(conferir([1, 2], [1, 1.5, 2]).certo).toBe(false);
    expect(conferir([1, 2], [1 + BOM * 0.8, 2 - BOM * 0.5]).certo).toBe(true);
    expect(conferir([1, 2], [1]).certo).toBe(false);
  });

  it('cada tentativa sorteia as frases; o andamento sobe e as marcas somem nas últimas', () => {
    expect(montarFrases(1)).toEqual(montarFrases(1));
    expect(montarFrases(1)).not.toEqual(montarFrases(2));
    const f = montarFrases(4);
    for (let k = 1; k < f.length; k++) expect(f[k]!.bpm).toBeGreaterThan(f[k - 1]!.bpm);
    expect(f[f.length - 1]!.batidas.length).toBeGreaterThan(f[0]!.batidas.length);
    const j = novoJogo(1);
    expect(escondida(j)).toBe(false);
    expect(escondida({ ...j, rodada: { ...j.rodada, frase: ESCONDE_DESDE } })).toBe(true);
  });

  it('martelar durante a vez do Brutus não conta', () => {
    let j = novoJogo(1);
    const tp = tempos(j.rodada, j.frases);
    while (j.t < tp.brutus[1]!) j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.batidas).toEqual([]);
  });
});
