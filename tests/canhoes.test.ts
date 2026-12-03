import { describe, expect, it } from 'vitest';
import { CARGA, LARGURA, alcance, forcaDa, novoJogo, passo, voo, type Entrada, type Jogo } from '@/game/historia/minigames/canhoes';

/** Artilheiro atento: abaixa quando vem bala; solta o tiro quando a bala vai cair onde o navio vai estar. */
function artilheiro(j: Jogo): Entrada {
  const vindo = j.balas.some((b) => b.de !== 'nos' && j.t - b.t0 > b.dura - 0.45);
  if (vindo) return { fogo: false, abaixar: true };
  if (j.carga === null) return { fogo: true, abaixar: false };
  const f = forcaDa(j.carga);
  const bom = j.navios.some((n) => {
    if (n.afundando) return false;
    const onde = n.x + n.vx * voo(f);
    return onde > 30 && onde < 104 && Math.abs(onde - alcance(f)) < LARGURA[n.tam] / 4;
  });
  return { fogo: !bom && j.carga < CARGA * 6, abaixar: false };
}

describe('A Bordada', () => {
  it('a força vai e volta', () => {
    expect(forcaDa(0)).toBe(0);
    expect(forcaDa(CARGA)).toBeCloseTo(1);
    expect(forcaDa(CARGA * 1.5)).toBeCloseTo(0.5);
  });

  it('o artilheiro atento afunda os 5 navios', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 240 && !j.fim; k++) j = passo(j, artilheiro(j), 1 / 60);
    expect(j.fim).toBe('ganhou');
    expect(j.casco).toBeGreaterThan(1);
  });

  it('quem nunca abaixa perde o casco', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    expect(j.fim).toBe('perdeu');
  });

  it('abaixado não dá para carregar', () => {
    let j = novoJogo();
    j = passo(j, { fogo: true, abaixar: true }, 0.1);
    expect(j.carga).toBeNull();
  });
});
