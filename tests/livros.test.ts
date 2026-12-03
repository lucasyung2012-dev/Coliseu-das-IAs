import { describe, expect, it } from 'vitest';
import { AVISO_BRASA, BRASAS, LIVROS, META, PRATELEIRAS, brasaAvisando, disponivel, novoJogo, passo, queimada, yDe, type Jogo } from '@/game/historia/minigames/livros';

const DT = 1 / 60;
/** Cassius atento: busca o livro mais baixo (dourado primeiro) e espera fora da prateleira que pisca. */
function cassius(j: Jogo): number | null {
  if (j.carregando !== null || j.alvo !== null) return null;
  const vivos = LIVROS.filter((l) => disponivel(j, l.id) && !queimada(l.r, j.t + 1.5));
  vivos.sort((a, b) => a.r - b.r || (a.tipo === 'ouro' ? -1 : 0) - (b.tipo === 'ouro' ? -1 : 0));
  const b = brasaAvisando(j);
  const l = vivos.find((l) => !b || l.r !== b.r || Math.abs(l.c - b.c) > 1.2);
  return l ? l.id : null;
}

describe('A Corrente de Livros', () => {
  it('há livros e dourados suficientes', () => {
    expect(LIVROS.filter((l) => l.tipo === 'ouro')).toHaveLength(3);
    expect(LIVROS.length).toBeGreaterThan(META);
    for (const l of LIVROS) expect(l.r).toBeLessThan(PRATELEIRAS);
  });

  it('o Cassius atento salva os dourados e a meta', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, cassius(j), DT);
    expect(j.fim).toBe('ganhou');
  });

  it('parado, o fogo queima tudo e perde', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, null, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('a brasa queima quem está no ponto dela, e só ali', () => {
    const b = BRASAS[0]!;
    let j = { ...novoJogo(), x: b.c, y: yDe(b.r), t: b.t - AVISO_BRASA };
    j = passo(j, null, AVISO_BRASA + 0.01);
    expect(j.vidas).toBe(2);
    let k = { ...novoJogo(), x: b.c + 2, y: yDe(b.r), t: b.t - AVISO_BRASA };
    k = passo(k, null, AVISO_BRASA + 0.01);
    expect(k.vidas).toBe(3);
  });

  it('o Cassius atento não leva brasa nenhuma', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, cassius(j), DT);
    expect(j.vidas).toBe(3);
  });

  it('quem sobe primeiro nas de cima deixa o dourado de baixo queimar', () => {
    let j = novoJogo();
    const deCima = (j: Jogo) => {
      if (j.carregando !== null || j.alvo !== null) return null;
      const l = [...LIVROS].reverse().find((l) => disponivel(j, l.id));
      return l ? l.id : null;
    };
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, deCima(j), DT);
    expect(j.fim).toBe('perdeu');
  });
});
