import { beforeEach, describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CHAVE_TREINOS, contarTreino, falaDoTreino, lerTreinos } from '../src/game/roma/treinos';

describe('os treinos do pátio do Ludus', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_TREINOS));

  it('o boneco, o poste e as pedras de peso são treinos', () => {
    const treinos = romaNova().coisas.filter((c) => c.treino);
    expect(treinos.map((c) => c.treino).sort()).toEqual(['boneco', 'pesos', 'poste']);
  });

  it('o Brutus conta os treinos de cada um, separado', () => {
    expect(lerTreinos()).toEqual({});
    expect(contarTreino('cassius')).toBe(1);
    expect(contarTreino('cassius')).toBe(2);
    expect(contarTreino('helios')).toBe(1);
    expect(lerTreinos()).toEqual({ cassius: 2, helios: 1 });
  });

  it('a fala muda no primeiro treino e a cada cinco', () => {
    expect(falaDoTreino('boneco', 1, 'Cassius')[0]!.texto).toContain('Primeiro treino do Cassius');
    expect(falaDoTreino('pesos', 5, 'Helios')[1]!.texto).toContain('forja');
    for (const f of falaDoTreino('poste', 3, 'Octavius')) expect(f.quem).toBe('brutus');
  });

  it('conta estragada não quebra', () => {
    localStorage.setItem(CHAVE_TREINOS, 'isso não é json');
    expect(lerTreinos()).toEqual({});
    expect(contarTreino('octavius')).toBe(1);
  });
});
