import { describe, expect, it } from 'vitest';
import { gerarTrechos, MEDIDA, novoJogo, passo, PEGOS_MAX, proximo, TRECHOS, VEL, type Jogo } from '@/game/historia/minigames/perseguicao';

const DT = 1 / 60;

/** Pula/desliza na hora certa para cada obstáculo. */
function jogar(semente = 1, atraso = 0): Jogo {
  let j = novoJogo(semente);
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
      if (o.tipo === 'toldo') pular = d < v * 0.459 - 1.6 - atraso * v && d > 0;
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
  it('um jogador certinho foge sem tropeçar (em quaisquer becos sorteados)', () => {
    for (let s = 1; s <= 30; s++) expect(jogar(s).fim).toBe('fugiu');
  });
  it('o toldo tem uma janela de pulo razoável (cedo ou tarde um pouco ainda quica)', () => {
    for (const atraso of [-0.12, 0.12]) for (let s = 1; s <= 10; s++) expect(jogar(s, atraso).fim).toBe('fugiu');
  });
  it('cada tentativa sorteia outros becos', () => {
    expect(JSON.stringify(gerarTrechos(4))).not.toBe(JSON.stringify(gerarTrechos(5)));
    for (let s = 1; s <= 40; s++)
      for (const tr of gerarTrechos(s)) {
        expect(tr.some((o) => o.tipo === 'toldo')).toBe(true);
        for (let k = 1; k < tr.length; k++) expect(tr[k]!.x - tr[k - 1]!.x).toBeGreaterThanOrEqual(tr[k - 1]!.tipo === 'toldo' ? 20 : 8);
      }
  });
  it('se a Guarda alcançar 3 vezes, acabou', () => {
    let j = novoJogo(2);
    for (let k = 0; k < 60 * 200 && !j.fim; k++) j = passo(j, { pular: false, deslizar: false }, DT);
    expect(j.fim).toBe('pego');
    expect(j.pegos).toBe(PEGOS_MAX);
  });
  it('sem fazer nada, a Guarda pega (e volta ao começo do trecho)', () => {
    let j = novoJogo(1);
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
