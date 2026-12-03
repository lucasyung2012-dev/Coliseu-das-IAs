import { describe, expect, it } from 'vitest';
import { DONO, ESPERA_X, TEMPO_TRANCA, VIDAS, ZONA, mostraTranca, novoJogo, passo, proximaCoisa, sortearFases, tocar, type Jogo } from '@/game/historia/minigames/tunel';

const DT = 1 / 60;

/** Joga bem: troca para o dono da coisa mais perto assim que ela está a `antes` % de chegar; abre a tranca. */
function rodar(antes: number, semente = 1, max = 60 * 200): Jogo {
  let j = novoJogo(0, semente);
  let espera = 0;
  for (let k = 0; k < max && !j.fim; k++) {
    if (j.tranca) {
      espera += DT;
      if (espera > 0.35) {
        j = tocar(j, j.plano[j.fase]!.tranca[j.tranca.feitos]!);
        espera = 0;
      }
    } else {
      const v = proximaCoisa(j);
      if (v && v.x - ZONA < antes && DONO[v.tipo] !== j.frente) j = tocar(j, DONO[v.tipo]);
    }
    j = passo(j, DT);
  }
  return j;
}

describe('O Túnel das Três Trancas', () => {
  it('quem troca a tempo passa as três trancas sem perder coração (em várias tentativas sorteadas)', () => {
    for (let s = 1; s <= 8; s++) {
      const j = rodar(30, s);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('cada tentativa tem outra ordem e outra tranca', () => {
    const vistos = new Set([1, 2, 3, 4, 5].map((s) => JSON.stringify(sortearFases(s).map((f) => [f.coisas.map((c) => c.tipo), f.tranca]))));
    expect(vistos.size).toBe(5);
  });

  it('dá tempo de trocar mesmo nas coisas mais juntas (reação de 0,5 s)', () => {
    for (const f of [1, 2, 3, 4, 5, 6].flatMap((s) => sortearFases(s)))
      for (let k = 1; k < f.coisas.length; k++) {
        const gap = f.coisas[k]!.t - f.coisas[k - 1]!.t;
        expect(gap).toBeGreaterThanOrEqual(0.5 + 0.25);
      }
  });

  it('quem nunca troca perde (na última tranca, onde nada espera)', () => {
    let j = novoJogo(2);
    for (let k = 0; k < 60 * 60 && !j.fim; k++) j = passo(j, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('a tranca: desenho errado começa de novo e custa um coração; a ampulheta também', () => {
    let j = novoJogo();
    j = { ...j, saiu: j.plano[0]!.coisas.length };
    j = passo(j, DT);
    expect(j.tranca).not.toBeNull();
    // o segredo à vista: a tranca ainda não aceita
    j = tocar(j, j.plano[0]!.tranca[0]!);
    expect(j.tranca!.feitos).toBe(0);
    for (let k = 0; k < 60 * (mostraTranca(0) + 0.05); k++) j = passo(j, DT);
    j = tocar(j, j.plano[0]!.tranca[0]!);
    expect(j.tranca!.feitos).toBe(1);
    j = tocar(j, (['cassius', 'octavius', 'helios'] as const).find((q) => q !== j.plano[0]!.tranca[1])!);
    expect(j.tranca!.feitos).toBe(0);
    expect(j.vidas).toBe(VIDAS - 1);
    for (let k = 0; k < 60 * (mostraTranca(0) + TEMPO_TRANCA + 0.1); k++) j = passo(j, DT);
    expect(j.vidas).toBe(VIDAS - 2);
  });

  it('abrir a tranca devolve um coração e começa a próxima fase', () => {
    const j0 = novoJogo();
    let j = { ...j0, vidas: 2, saiu: j0.plano[0]!.coisas.length };
    j = passo(j, DT);
    for (let k = 0; k < 60 * (mostraTranca(0) + 0.05); k++) j = passo(j, DT);
    for (const q of j.plano[0]!.tranca) j = tocar(j, q);
    expect(j.fase).toBe(1);
    expect(j.vidas).toBe(3);
  });

  it('a primeira pedra espera parada até você trocar para o Cassius (ensina jogando)', () => {
    let j = novoJogo();
    expect(j.frente).not.toBe('cassius');
    for (let k = 0; k < 60 * 12; k++) j = passo(j, DT);
    expect(j.vidas).toBe(VIDAS);
    expect(j.esperando).toBe('cassius');
    expect(j.vindo[0]!.x).toBeLessThanOrEqual(ESPERA_X);
    j = tocar(j, 'cassius');
    let segurou = false;
    for (let k = 0; k < 60 * 2; k++) {
      j = passo(j, DT);
      segurou ||= j.resolvidos.some((r) => r.id === 0 && r.certo);
    }
    expect(segurou).toBe(true);
  });
});
