import { describe, expect, it } from 'vitest';
import { GOLPES, SEQUENCIAS, TAMANHOS, VIDAS, mostrando, novoJogo, passo, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';

const DT = 1 / 60;
function rodar(decide: (j: Jogo, k: number) => Golpe | null): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 60 * 300 && !j.fim; k++) j = passo(j, decide(j, k), DT);
  return j;
}

describe('A Memória dos Golpes', () => {
  it('as sequências têm o tamanho certo e nunca 3 iguais seguidos', () => {
    SEQUENCIAS.forEach((s, r) => {
      expect(s).toHaveLength(TAMANHOS[r]!);
      for (let k = 2; k < s.length; k++) expect(s[k] === s[k - 1] && s[k] === s[k - 2]).toBe(false);
    });
  });

  it('quem repete certo passa as cinco rodadas sem errar', () => {
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 20 === 0 ? SEQUENCIAS[j.rodada]![j.resposta.length]! : null));
    expect(j.fim).toBe('ganhou');
    expect(j.vidas).toBe(VIDAS);
  });

  it('quem aperta qualquer coisa perde', () => {
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 20 === 0 ? GOLPES[k % 4]! : null));
    expect(j.fim).toBe('perdeu');
  });

  it('quem não aperta nada também perde (demorou demais)', () => {
    expect(rodar(() => null).fim).toBe('perdeu');
  });

  it('o Brutus mostra todos os golpes da rodada, um por vez', () => {
    let j = novoJogo();
    const vistos: Golpe[] = [];
    let antes: Golpe | null = null;
    while (j.etapa === 'mostra') {
      j = passo(j, null, DT);
      const m = mostrando(j);
      if (m && m !== antes) vistos.push(m);
      antes = m;
    }
    // golpes iguais seguidos aparecem como dois (há um respiro entre eles)
    expect(vistos.length).toBeGreaterThanOrEqual(new Set(SEQUENCIAS[0]).size);
    expect(j.etapa).toBe('vez');
  });
});
