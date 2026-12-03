import { describe, expect, it } from 'vitest';
import { TIPOS, VIDAS, balanco, ronda, nivelQueCede, novoJogo, passo, pende, tipoAtual, type Jogo } from '@/game/historia/minigames/torre';

const DT = 1 / 60;

/** Octavius pensando: solta quando o lugar deixa a torre mais reta. */
function esperto(j: Jogo): boolean {
  if (j.caindo || ronda(j.t) === 'luz') return false;
  const x = balanco(j);
  const topo = j.pilha[j.pilha.length - 1]!;
  if (Math.abs(x - topo.x) > topo.w / 2 - 0.05) return false;
  const pilha = [...j.pilha, { tipo: tipoAtual(j), x, ...TIPOS[tipoAtual(j)] }];
  return nivelQueCede(pilha) < 0 && Math.abs(pende(pilha)) < 0.3;
}

describe('A Torre de Caixotes', () => {
  it('quem solta na hora certa chega na janela sem derrubar nada', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, esperto(j), DT);
    expect(j.fim).toBe('ganhou');
    expect(j.vidas).toBe(VIDAS);
  });

  it('quem solta sem olhar (sempre num ritmo fixo) derruba a torre', () => {
    let j = novoJogo();
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, k % 47 === 0, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('peso passando da beirada derruba a parte de cima; no meio, fica de pé', () => {
    const base = novoJogo().pilha[0]!;
    expect(nivelQueCede([base, { tipo: 'normal', x: 0.6, w: 1.1, peso: 1 }, { tipo: 'normal', x: 1.3, w: 1.1, peso: 1 }])).toBe(0);
    expect(nivelQueCede([base, { tipo: 'normal', x: 0.6, w: 1.1, peso: 1 }, { tipo: 'normal', x: 0.2, w: 1.1, peso: 1 }])).toBe(-1);
  });

  it('numa torre torta, o balanço do Octavius derruba a parte de cima', () => {
    let j = novoJogo();
    j = { ...j, pilha: [...j.pilha, { tipo: 'normal', x: 0.8, w: 1.1, peso: 1 }] };
    for (let k = 0; k < 60 * 5 && j.vidas === VIDAS; k++) j = passo(j, false, DT);
    expect(j.vidas).toBe(VIDAS - 1);
    expect(j.pilha.length).toBe(1);
  });

  it('soltar com a luz do guarda na porta custa um coração', () => {
    let j = novoJogo();
    while (ronda(j.t) !== 'luz') j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.vidas).toBe(VIDAS - 1);
    expect(j.pilha.length).toBe(1);
  });
});
