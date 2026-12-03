import { describe, expect, it } from 'vitest';
import { COLS, LINHAS, TRECHOS, caminho, totalOndas, novoJogo, ondaAtual, passo, temEspeto, type Direcao, type Jogo } from '@/game/historia/minigames/armadilhas';

const DT = 1 / 60;

/** Joga com um tempo de reação (segundos) entre ver o chão acender e começar a pular. */
function rodar(reacao: number | null, usaPlaca = false): Jogo {
  let j = novoJogo();
  let viuEm = -1;
  let ondaVista = '';
  for (let k = 0; k < 60 * 200 && !j.fim; k++) {
    let dir: Direcao = null;
    if (reacao !== null && j.fase === 'aviso') {
      const p = ondaAtual(j).p;
      if (ondaVista !== `${j.trecho}-${j.onda}`) {
        ondaVista = `${j.trecho}-${j.onda}`;
        viuEm = j.t;
      }
      if (j.t - viuEm >= reacao) dir = caminho(p, j.c, j.r)[0] ?? null;
    }
    j = passo(j, dir, DT);
  }
  void usaPlaca;
  return j;
}

describe('A Dança dos Espetos', () => {
  it('toda onda deixa placa livre e nenhuma está a mais de 2 pulos', () => {
    for (const tr of TRECHOS)
      for (const o of tr.ondas) {
        expect(o.p).toHaveLength(COLS * LINHAS);
        for (let r = 0; r < LINHAS; r++) for (let c = 0; c < COLS; c++) expect(caminho(o.p, c, r).length).toBeLessThanOrEqual(2);
        expect([...o.p].some((x) => x === '.')).toBe(true);
      }
  });

  it('quem reage em 0,4 s passa sem levar espeto', () => {
    const j = rodar(0.4);
    expect(j.fim).toBe('ganhou');
    expect(j.vidas).toBe(3);
  });

  it('parado no meio, leva espeto e perde', () => {
    const j = rodar(null);
    expect(j.fim).toBe('perdeu');
  });

  it('16 ondas, e tentar de novo começa no trecho em que perdeu', () => {
    expect(totalOndas).toBe(16);
    const j = novoJogo(2);
    expect(j.trecho).toBe(2);
    expect(j.onda).toBe(0);
  });

  it('ficar na placa acesa machuca', () => {
    let j = novoJogo();
    while (j.fase !== 'sobe') j = passo(j, null, DT);
    // a primeira onda é a linha do meio: o herói começa nela
    expect(temEspeto(ondaAtual(j).p, 1, 1)).toBe(true);
    expect(j.vidas).toBe(2);
  });
});
