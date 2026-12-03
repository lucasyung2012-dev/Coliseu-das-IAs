import { describe, expect, it } from 'vitest';
import { ALCANCE_MAX, ALCANCE_MIN, NIVEIS, VENTO_FORCA, VOO, acesa, forcaDa, novoJogo, ondeCai, passo, pronto, telhados, type Jogo } from '@/game/historia/minigames/saltos';

const DT = 1 / 60;
/** Helios atento: solta quando o pulo cai no meio do próximo telhado e a lanterna vai estar apagada. */
function helios(j: Jogo): boolean {
  if (!pronto(j)) return false;
  if (j.carga === null) {
    const prox = telhados(j)[j.telhado + 1]!;
    // espera a lanterna: só começa a carregar se ela vai estar apagada quando ele chegar
    if (prox.lanterna) {
      for (let dt = 0.2; dt < 1.6; dt += 0.05) if (acesa(prox, j.t + dt + VOO)) return false;
    }
    return true;
  }
  const prox = telhados(j)[j.telhado + 1]!;
  const cai = ondeCai(j, forcaDa(j.carga));
  return !(cai > prox.x + 0.4 && cai < prox.x + prox.w - 0.4);
}

describe('Os Saltos do Helios', () => {
  it('todo vão dá para pular (nem curto nem longo demais)', () => {
    for (const ts of Object.values(NIVEIS)) {
      for (let k = 0; k + 1 < ts.length; k++) {
        const de = ts[k]!.x + ts[k]!.w - 0.35 + (ts[k]!.vento ?? 0) * VENTO_FORCA;
        expect(ts[k + 1]!.x - de).toBeGreaterThan(ALCANCE_MIN + 0.3);
        expect(ts[k + 1]!.x + Math.min(1.2, ts[k + 1]!.w / 2) - de).toBeLessThan(ALCANCE_MAX - 0.3);
      }
    }
  });

  for (const nivel of [1, 2, 3]) {
    it(`o Helios atento atravessa o nível ${nivel} sem cair`, () => {
      let j = novoJogo(nivel);
      for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, helios(j), DT);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(3);
    });
  }

  it('segurar sempre o mesmo tempo não passa: cada vão pede uma força', () => {
    for (const nivel of [1, 2, 3]) {
      for (let hold = 0.1; hold < 2.5; hold += 0.05) {
        let j = novoJogo(nivel);
        for (let k = 0; k < 60 * 120 && !j.fim && j.vidas === 3; k++) j = passo(j, j.carga !== null ? j.carga < hold : pronto(j), DT);
        expect(j.telhado).toBeLessThan(5);
      }
    }
  });

  it('pulo fraco cai no vão e tira um coração', () => {
    let j = novoJogo(1);
    j = passo(j, true, 0.05);
    j = passo(j, false, DT);
    for (let k = 0; k < 120; k++) j = passo(j, false, DT);
    expect(j.vidas).toBe(2);
    expect(j.telhado).toBe(0);
  });
});
