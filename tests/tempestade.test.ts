import { describe, expect, it } from 'vitest';
import { ESTACOES, novoJogo, ONDAS, passo, PERTO, type Jogo } from '@/game/historia/minigames/tempestade';

const DT = 1 / 30;

function jogar(): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 30 * 90 && !j.fim; k++) {
    const proximas = [ONDAS[j.proxOnda], ONDAS[j.proxOnda + 1]].filter(Boolean).flatMap((o) => o!.alvos);
    const faltam = [...new Set(proximas)].filter((i) => !j.amarradas[i]);
    let alvo = faltam.sort((a, b) => Math.abs(ESTACOES[a]!.x - j.x) - Math.abs(ESTACOES[b]!.x - j.x))[0];
    if (alvo === undefined) alvo = 1;
    const dx = ESTACOES[alvo]!.x - j.x;
    const pertoDele = Math.abs(dx) < PERTO - 1.5;
    const barril = j.barris.some((b) => Math.abs(b.x - j.x) < 7 && Math.sign(j.x - b.x) === Math.sign(b.v) && Math.abs(b.v) > 4);
    j = passo(j, { andar: pertoDele ? 0 : Math.sign(dx), amarrar: pertoDele && faltam.length > 0, pular: barril }, DT);
  }
  return j;
}

describe('A tempestade', () => {
  it('quem amarra as cordas certas aguenta todas as ondas', () => {
    const j = jogar();
    expect(j.fim).toBe('aguentou');
    expect(j.casco).toBeGreaterThanOrEqual(3);
  });
  it('sem amarrar nada, o navio afunda', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 90 && !j.fim; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.fim).toBe('afundou');
  });
  it('corda amarrada segura a onda e depois arrebenta', () => {
    let j: Jogo = { ...novoJogo(), amarradas: [true, false, false, false] };
    for (let k = 0; k < 30 * 6.2; k++) j = passo(j, { andar: 0, amarrar: false, pular: false }, DT);
    expect(j.casco).toBe(5);
    expect(j.amarradas[0]).toBe(false);
  });
});
