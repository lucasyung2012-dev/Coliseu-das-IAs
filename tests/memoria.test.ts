import { describe, expect, it } from 'vitest';
import { FINTAS, GOLPES, TAMANHOS, VIDAS, montar, mostrando, novoJogo, passo, reais, tempoToque, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';

const DT = 1 / 60;
function rodar(decide: (j: Jogo, k: number) => Golpe | null, semente = 1): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * 300 && !j.fim; k++) j = passo(j, decide(j, k), DT);
  return j;
}

describe('A Memória dos Golpes', () => {
  it('as sequências têm o tamanho certo, nunca 3 iguais seguidos e as fintas certas', () => {
    for (const s of [1, 2, 3, 50, 777]) {
      montar(s).forEach((l, r) => {
        const v = reais(l);
        expect(v).toHaveLength(TAMANHOS[r]!);
        expect(l.filter((x) => x.finta)).toHaveLength(FINTAS[r]!);
        expect(l[0]!.finta || l[l.length - 1]!.finta).toBe(false);
        for (let k = 2; k < v.length; k++) expect(v[k] === v[k - 1] && v[k] === v[k - 2]).toBe(false);
      });
    }
  });

  it('cada tentativa sorteia outras sequências (a mesma semente repete)', () => {
    expect(montar(1)).toEqual(montar(1));
    expect(montar(1)).not.toEqual(montar(2));
  });

  it('quem repete certo (e ignora as fintas) passa as cinco rodadas sem errar', () => {
    for (const s of [1, 2, 3, 4]) {
      const j = rodar((j, k) => (j.etapa === 'vez' && k % 30 === 0 ? reais(j.sequencias[j.rodada]!)[j.resposta.length]! : null), s);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('quem repete tudo, fintas inclusive, perde no fim', () => {
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 30 === 0 ? j.sequencias[j.rodada]![j.resposta.length]!.g : null));
    expect(j.fim).toBe('perdeu');
    expect(j.rodada).toBeGreaterThanOrEqual(3);
  });

  it('quem demora demais em cada golpe perde nas rodadas rápidas', () => {
    expect(tempoToque(4, false)).toBeLessThan(tempoToque(0, false));
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 110 === 0 ? reais(j.sequencias[j.rodada]!)[j.resposta.length]! : null));
    expect(j.fim).toBe('perdeu');
  });

  it('quem aperta qualquer coisa perde; quem não aperta nada também', () => {
    expect(rodar((j, k) => (j.etapa === 'vez' && k % 20 === 0 ? GOLPES[k % 4]! : null)).fim).toBe('perdeu');
    expect(rodar(() => null).fim).toBe('perdeu');
  });

  it('o Brutus mostra todos os golpes da rodada, um por vez', () => {
    let j = novoJogo(1);
    let n = 0;
    let antes: unknown = null;
    while (j.etapa === 'mostra') {
      j = passo(j, null, DT);
      const m = mostrando(j);
      if (m && m !== antes) n++;
      antes = m;
    }
    expect(n).toBe(j.sequencias[0]!.length);
    expect(j.etapa).toBe('vez');
  });
});
