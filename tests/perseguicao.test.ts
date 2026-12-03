import { describe, expect, it } from 'vitest';
import { MEDIDA, novoJogo, passo, proximo, TRECHOS, VEL, type Jogo } from '@/game/historia/minigames/perseguicao';

const DT = 1 / 60;

/** Pula/desliza na hora certa para cada obstáculo. */
function jogar(): Jogo {
  let j = novoJogo();
  let pegos = 0;
  for (let k = 0; k < 60 * 120 && !j.fim; k++) {
    const o = proximo(j);
    const v = VEL[j.trecho]!;
    let pular = false;
    let deslizar = false;
    if (o) {
      const d = o.x - j.x;
      if (o.tipo === 'muro') pular = d < v * 0.3 && d > 0;
      if (o.tipo === 'carroca' || o.tipo === 'caixas') deslizar = d < 1 && d > 0;
      if (o.tipo === 'toldo') pular = d < v * 0.459 - 1.6 && d > 0;
    }
    const antes = j.trecho;
    j = passo(j, { pular, deslizar }, DT);
    if (j.avisos.some((a) => a.tipo === 'pego' && a.t === j.t)) pegos++;
    void antes;
  }
  expect(pegos).toBe(0);
  return j;
}

describe('A fuga pela Subura', () => {
  it('obstáculos não ficam colados (dá tempo de reagir)', () => {
    for (const tr of TRECHOS) for (let k = 1; k < tr.length; k++) expect(tr[k]!.x - tr[k - 1]!.x).toBeGreaterThanOrEqual(8);
  });
  it('um jogador certinho foge sem tropeçar', () => {
    const j = jogar();
    expect(j.fim).toBe('fugiu');
  });
  it('sem fazer nada, a Guarda pega (e volta ao começo do trecho)', () => {
    let j = novoJogo();
    let pego = false;
    for (let k = 0; k < 60 * 30 && !pego; k++) {
      j = passo(j, { pular: false, deslizar: false }, DT);
      pego = j.avisos.some((a) => a.tipo === 'pego');
    }
    expect(pego).toBe(true);
    expect(j.x).toBeLessThan(5);
  });
  it('pular na carroça bate nela', () => {
    expect(MEDIDA.carroca.vao).toBeLessThan(1);
  });
});
