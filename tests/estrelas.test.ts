import { describe, expect, it } from 'vitest';
import { CEU, MIRA, ROCHA_LARGURA, TRECHOS, alvo, dif, novoJogo, passo, type Jogo } from '@/game/historia/minigames/estrelas';

/** Piloto atento: vira para a estrela, mas sai de lado quando uma rocha está perto. */
function piloto(j: Jogo): number {
  const est = alvo(j);
  const tr = TRECHOS[j.trecho]!;
  const rocha = tr.rochas.find((r, k) => !j.rochasFeitas.includes(k) && r.p - j.p < 3 && r.p > j.p);
  let quero = est.az;
  if (rocha) quero = est.az + rocha.desvio + (rocha.desvio >= 0 ? -1 : 1) * (ROCHA_LARGURA + 3);
  const e = dif(quero, j.rumo);
  return Math.abs(e) < 1.5 ? 0 : Math.sign(e);
}

describe('Rota de Óstia', () => {
  it('as estrelas dos trechos existem e as rochas ficam perto da rota', () => {
    for (const t of TRECHOS) {
      expect(CEU[t.estrela]).toBeTruthy();
      for (const r of t.rochas) expect(Math.abs(r.desvio)).toBeLessThan(MIRA);
    }
  });

  it('o piloto atento chega a Óstia sem afundar', () => {
    let j = novoJogo();
    let bateu = 0;
    for (let k = 0; k < 20 * 60 * 4 && !j.fim; k++) {
      j = passo(j, { leme: piloto(j), sinal: false }, 1 / 60);
      if (j.avisos.some((a) => a.tipo === 'bateu' && a.t === j.t)) bateu++;
    }
    expect(j.fim).toBe('chegou');
    expect(bateu).toBe(0);
    expect(j.t).toBeLessThan(120);
  });

  it('quem segue reto bate nas rochas e volta ao começo do trecho', () => {
    let j = novoJogo();
    let afundou = false;
    for (let k = 0; k < 60 * 200 && !afundou; k++) {
      // vira para a estrela e nunca desvia
      const e = dif(alvo(j).az, j.rumo);
      j = passo(j, { leme: Math.abs(e) < 1.5 ? 0 : Math.sign(e), sinal: false }, 1 / 60);
      afundou = j.avisos.some((a) => a.tipo === 'afundou');
    }
    expect(afundou).toBe(true);
  });

  it('o sinal só volta depois da recarga', () => {
    let j = novoJogo();
    const pronto = j.prontoEm;
    j = passo(j, { leme: 0, sinal: true }, 0.1);
    expect(j.prontoEm).toBe(pronto);
  });

  it('dif dá a menor volta', () => {
    expect(dif(170, -170)).toBe(-20);
    expect(dif(-170, 170)).toBe(20);
  });
});
