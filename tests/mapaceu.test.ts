import { describe, expect, it } from 'vitest';
import { ALT, BRILHOS, CONSTELACOES, LARG, RODADAS, falsas, novoJogo, passo, verdadeiras, type Jogo } from '@/game/historia/minigames/mapaceu';

const DT = 1 / 60;

describe('O Mapa do Céu', () => {
  it('todas as estrelas cabem no céu e as falsas ficam longe das verdadeiras', () => {
    RODADAS.forEach((R, r) => {
      const v = verdadeiras(r);
      const f = falsas(r);
      expect(f).toHaveLength(R.falsas);
      for (const [x, y] of [...v, ...f]) {
        expect(x).toBeGreaterThan(0.3);
        expect(x).toBeLessThan(LARG - 0.3);
        expect(y).toBeGreaterThan(0.5);
        expect(y).toBeLessThan(ALT - 0.3);
      }
      for (const p of f) for (const q of v) expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThanOrEqual(0.9);
    });
  });

  it('quem acha as estrelas certas lê as três constelações', () => {
    let j = novoJogo();
    let k = 0;
    while (!j.fim && k++ < 60 * 60) {
      const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;
      const falta = Array.from({ length: n }, (_, i) => i).find((i) => !j.achadas.includes(i));
      j = passo(j, k % 30 === 0 && falta !== undefined && j.completouEm === null ? { v: falta } : null, DT);
    }
    expect(j.fim).toBe('ganhou');
    expect(j.brilhos).toBe(BRILHOS);
  });

  it('tocar nas falsas apaga o brilho e perde', () => {
    let j: Jogo = novoJogo();
    for (let k = 0; k < BRILHOS; k++) j = passo(j, { f: k }, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('parado, o Helios dá dica', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 10; k++) j = passo(j, null, DT);
    expect(j.dicas.length).toBe(1);
  });
});
