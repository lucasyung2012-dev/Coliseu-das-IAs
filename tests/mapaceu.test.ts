import { describe, expect, it } from 'vitest';
import { ALT, BRILHOS, CONSTELACOES, LARG, LONGE_V, RODADAS, deriva, distTela, falsas, noCeu, novoJogo, passo, verdadeiras, type Jogo } from '@/game/historia/minigames/mapaceu';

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
      // longe o bastante também na tela do celular (onde a vertical é mais apertada): botões não se encostam
      for (const p of f) for (const q of v) expect(distTela(p, q)).toBeGreaterThanOrEqual(LONGE_V);
    });
  });

  it('na última o céu gira devagar, sem levar estrela para fora', () => {
    const r = RODADAS.length - 1;
    expect(RODADAS[r]!.deriva).toBeGreaterThan(0);
    for (let t = 0; t < 20; t += 0.25) {
      const ang = deriva(r, t);
      for (const p of [...verdadeiras(r), ...falsas(r)]) {
        const [x, y] = noCeu(p, ang);
        expect(x).toBeGreaterThan(0.3);
        expect(x).toBeLessThan(LARG - 0.3);
        expect(y).toBeGreaterThan(0.4);
        expect(y).toBeLessThan(ALT - 0.3);
      }
    }
    expect(Math.max(...Array.from({ length: 40 }, (_, k) => Math.abs(deriva(r, k * 0.5))))).toBeGreaterThan(5);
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
