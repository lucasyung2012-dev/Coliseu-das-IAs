import { describe, expect, it } from 'vitest';
import { BOM, NOTAS, TRECHOS, novoJogo, passo, type Entrada, type Jogo } from '@/game/historia/minigames/remar';

const DT = 1 / 60;
function rodar(decide: (j: Jogo) => Entrada): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, decide(j), DT);
  return j;
}

describe('O Tambor do Feitor', () => {
  it('as batidas estão em ordem e cada trecho é mais rápido', () => {
    for (let k = 1; k < NOTAS.length; k++) expect(NOTAS[k]!.t).toBeGreaterThanOrEqual(NOTAS[k - 1]!.t);
    for (let k = 1; k < TRECHOS.length; k++) expect(TRECHOS[k]!.bpm).toBeGreaterThan(TRECHOS[k - 1]!.bpm);
  });

  it('quem rema no tempo certo, do lado certo, chega ao fim', () => {
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of NOTAS) {
        if (!feito.has(n.id) && Math.abs(n.t - j.t) < DT / 2 + 0.001) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    });
    expect(j.fim).toBe('ganhou');
    expect(j.acertos).toBe(NOTAS.length);
  });

  it('um pouco atrasado ainda conta (bom)', () => {
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of NOTAS) {
        if (!feito.has(n.id) && j.t >= n.t + BOM * 0.7) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    });
    expect(j.fim).toBe('ganhou');
  });

  it('quem não rema perde', () => {
    expect(rodar(() => ({ e: false, d: false })).fim).toBe('perdeu');
  });

  it('remar sem parar dos dois lados também perde', () => {
    let k = 0;
    expect(rodar(() => ({ e: ++k % 4 === 0, d: k % 4 === 2 })).fim).toBe('perdeu');
  });
});
