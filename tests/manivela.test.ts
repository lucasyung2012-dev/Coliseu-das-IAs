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

describe('A manivela: a engrenagem esquenta', () => {
  it('girando sem parar dentro do barulho, ela estala (e o estalo faz barulho)', () => {
    let j = novoJogo('onda');
    j = { ...j, t: 100 };
    let estalou = false;
    for (let k = 0; k < 30 * 3 && !estalou; k++) {
      j = passo({ ...j, barulho: 0 }, true, DT);
      estalou = j.avisos.some((a) => a.tipo === 'estalo');
    }
    expect(estalou).toBe(true);
  });
  it('parada, ela esfria', () => {
    let j = { ...novoJogo('tum'), calor: 0.8 };
    for (let k = 0; k < 30; k++) j = passo(j, false, DT);
    expect(j.calor).toBeLessThan(0.5);
  });
  it('o porto tem ondas duplas (vão curto entre duas) e ondas falsas', () => {
    const c = PADROES.onda.cobre;
    const vaos = c.slice(1).map((w, k) => w.ini - c[k]!.fim);
    expect(vaos.some((v) => v < 0.7)).toBe(true);
    expect(PADROES.onda.falsas.length).toBeGreaterThan(3);
    for (const f of PADROES.onda.falsas) expect(dentro(c, f)).toBe(false);
  });
});
