import { describe, expect, it } from 'vitest';
import { CARGA, LARGURA, X_MAX, X_MIN, alcance, forcaDa, gerarFrota, novoJogo, passo, voo, type Entrada, type Jogo } from '@/game/historia/minigames/canhoes';

/** Artilheiro atento: abaixa quando vem bala; solta o tiro quando a bala vai cair onde o navio vai estar. */
function artilheiro(j: Jogo): Entrada {
  const vindo = j.balas.some((b) => b.de !== 'nos' && j.t - b.t0 > b.dura - 0.45);
  if (vindo) return { fogo: false, abaixar: true };
  if (j.carga === null) return { fogo: true, abaixar: false };
  const f = forcaDa(j.carga);
  const bom = j.navios.some((n) => {
    if (n.afundando) return false;
    const onde = n.x + n.vx * voo(f);
    return onde > X_MIN && onde < X_MAX && Math.abs(onde - alcance(f)) < LARGURA[n.tam] / 4;
  });
  return { fogo: !bom && j.carga < CARGA * 6, abaixar: false };
}

describe('A Bordada', () => {
  it('a força vai e volta', () => {
    expect(forcaDa(0)).toBe(0);
    expect(forcaDa(CARGA)).toBeCloseTo(1);
    expect(forcaDa(CARGA * 1.5)).toBeCloseTo(0.5);
  });

  it('o artilheiro atento afunda os 5 navios (em qualquer frota sorteada)', () => {
    for (let s = 1; s <= 25; s++) {
      let j = novoJogo(s);
      for (let k = 0; k < 60 * 240 && !j.fim; k++) j = passo(j, artilheiro(j), 1 / 60);
      expect(j.fim).toBe('ganhou');
      expect(j.casco).toBeGreaterThan(1);
    }
  });

  it('cada tentativa sorteia outra frota; os navios ficam na tela e nunca se encostam', () => {
    expect(JSON.stringify(gerarFrota(3))).not.toBe(JSON.stringify(gerarFrota(4)));
    for (let s = 1; s <= 10; s++) {
      let j = novoJogo(s);
      for (let k = 0; k < 60 * 90 && !j.fim; k++) {
        j = passo(j, artilheiro(j), 1 / 60);
        const vivos = j.navios.filter((n) => !n.afundando);
        for (const n of vivos) expect(n.x > X_MIN - 2 && n.x < X_MAX + 2).toBe(true);
        for (const a of vivos) for (const b of vivos) if (a.id < b.id) expect(Math.abs(a.x - b.x)).toBeGreaterThan((LARGURA[a.tam] + LARGURA[b.tam]) / 2 - 1);
      }
    }
  });

  it('a bala na água diz se foi curta ou longa', () => {
    let j = novoJogo(2);
    // tiro fraquinho: cai antes de qualquer navio
    j = passo(j, { fogo: true, abaixar: false }, 0.05);
    j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    for (let k = 0; k < 90; k++) j = passo(j, { fogo: false, abaixar: true }, 1 / 60);
    expect(j.avisos.find((a) => a.tipo === 'agua')?.erro).toBe('curto');
  });

  it('quem nunca abaixa perde o casco', () => {
    let j = novoJogo(1);
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, { fogo: false, abaixar: false }, 1 / 60);
    expect(j.fim).toBe('perdeu');
  });

  it('abaixado não dá para carregar', () => {
    let j = novoJogo();
    j = passo(j, { fogo: true, abaixar: true }, 0.1);
    expect(j.carga).toBeNull();
  });
});
