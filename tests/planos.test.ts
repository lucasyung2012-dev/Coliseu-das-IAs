import { describe, expect, it } from 'vitest';
import { conferirOrdem, conferirUso, RODADAS, type Rodada1ou3 } from '@/game/historia/minigames/planos';

const r1 = RODADAS[0] as Rodada1ou3;
const r3 = RODADAS[2] as Rodada1ou3;

describe('Mesa do Estrategista', () => {
  it('rodada 1: a ferramenta certa em cada problema passa', () => {
    const res = conferirUso(r1, { deposito: 'chave', lanternas: 'gota', marco: 'ave' });
    expect(res.every((r) => r.ok)).toBe(true);
  });
  it('ferramenta errada dá a frase engraçada daquele erro', () => {
    const res = conferirUso(r1, { deposito: 'fogo', lanternas: 'gota', marco: 'ave' });
    expect(res[0]!.ok).toBe(false);
    expect(res[0]!.texto).toMatch(/fogo/);
  });
  it('toda ferramenta certa está na bandeja', () => {
    for (const r of RODADAS) {
      if (r.tipo !== 'usar') continue;
      for (const p of r.problemas) expect(p.aceita.some((f) => r.bandeja.includes(f))).toBe(true);
    }
  });
  it('rodada 2: a ordem certa passa e há mais de uma', () => {
    expect(conferirOrdem(['chave', 'gota', 'saco', 'ave'])).toBeNull();
    expect(conferirOrdem(['gota', 'chave', 'saco', 'ave'])).toBeNull();
  });
  it('rodada 2: carvão antes da chave ou Marco antes do carvão falham no passo certo', () => {
    expect(conferirOrdem(['saco', 'chave', 'gota', 'ave'])?.passo).toBe(0);
    expect(conferirOrdem(['chave', 'saco', 'gota', 'ave'])?.texto).toMatch(/lanternas/);
    expect(conferirOrdem(['chave', 'gota', 'ave', 'saco'])?.passo).toBe(2);
  });
  it('rodada 3: a ave não pode ir em dois lugares; o barril distrai o guarda', () => {
    const repetida = conferirUso(r3, { guarda: 'ave', sinal: 'ave', navio: 'corda' });
    expect(repetida[1]!.ok).toBe(false);
    const certa = conferirUso(r3, { guarda: 'barril', sinal: 'ave', navio: 'corda' });
    expect(certa.every((r) => r.ok)).toBe(true);
  });
});
