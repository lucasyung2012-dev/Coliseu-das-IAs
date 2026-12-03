import { describe, expect, it } from 'vitest';
import { dentro, FREIA, novoJogo, PADROES, passo, VEL_MAX, type Variante } from '@/game/historia/minigames/manivela';

const DT = 1 / 30;
const embalo = VEL_MAX / FREIA; // segundos até parar

/** Gira só quando o barulho cobre (e vai durar o embalo), e nunca com o vigia perto. */
function jogar(v: Variante) {
  let j = novoJogo(v);
  const p = PADROES[v];
  for (let k = 0; k < 30 * 200 && !j.fim; k++) {
    const t = j.t + DT;
    const seguro = dentro(p.cobre, t + embalo) && dentro(p.cobre, t) && !dentro(p.vigia, t + embalo) && !dentro(p.vigia, t);
    j = passo(j, seguro, DT);
  }
  return j;
}

describe('A manivela', () => {
  for (const v of ['onda', 'tum'] as Variante[]) {
    it(`${v}: girando só com o barulho cobrindo, termina sem ser pego`, () => {
      const j = jogar(v);
      expect(j.fim).toBe('feito');
      expect(j.barulho).toBeLessThan(0.5);
    });
    it(`${v}: girando sem parar, é pego`, () => {
      let j = novoJogo(v);
      for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, true, DT);
      expect(j.fim).toBe('pego');
    });
  }
});
