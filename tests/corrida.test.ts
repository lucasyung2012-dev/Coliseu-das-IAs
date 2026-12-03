import { describe, expect, it } from 'vitest';
import { VEL_COISA, VEL, VIDAS, novoJogo, passo, type Jogo } from '@/game/historia/minigames/corrida';

const DT = 1 / 60;

/** Octavius atento: olha a pose do Brutus e reage quando a coisa está a `antes` segundos de chegar. */
function rodar(reage: boolean): Jogo {
  let j = novoJogo();
  let abaixa = false;
  for (let k = 0; k < 60 * 120 && !j.fim; k++) {
    let pular = false;
    abaixa = false;
    if (reage) {
      for (const v of j.voando) {
        const chega = (v.x - j.x) / (VEL_COISA[v.tipo] + VEL);
        if (v.tipo === 'barril' && chega < 0.3 && chega > 0.05) pular = true;
        if (v.tipo === 'saco' && chega < 0.4) abaixa = true;
      }
    }
    j = passo(j, { pular, abaixar: abaixa }, DT);
  }
  return j;
}

describe('A Corrida do Pátio', () => {
  it('quem pula o barril e abaixa do saco chega no Brutus sem tropeçar', () => {
    const j = rodar(true);
    expect(j.fim).toBe('ganhou');
    expect(j.vidas).toBe(VIDAS);
  });

  it('quem só corre tropeça e perde', () => {
    expect(rodar(false).fim).toBe('perdeu');
  });

  it('pular no saco machuca (ele voa na altura da cabeça)', () => {
    let j: Jogo = { ...novoJogo(), voando: [{ id: 0, tipo: 'saco', x: 2 }], proximaEm: 99 };
    j = passo(j, { pular: true, abaixar: false }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: false }, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });

  it('abaixado o barril pega', () => {
    let j: Jogo = { ...novoJogo(), voando: [{ id: 0, tipo: 'barril', x: 2 }], proximaEm: 99 };
    for (let k = 0; k < 30; k++) j = passo(j, { pular: false, abaixar: true }, DT);
    expect(j.vidas).toBe(VIDAS - 1);
  });
});
