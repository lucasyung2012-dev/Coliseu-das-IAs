import { describe, expect, it } from 'vitest';
import { faixaDaCarroca, MENINO, novoJogo, OBSTACULOS, passo, puxao, FAIXAS, type Jogo } from '@/game/historia/minigames/carroca';

const DT = 1 / 30;

function correrBem(j: Jogo): number {
  const livre = (f: number) => !OBSTACULOS.some((o) => o.faixa === f && o.y > j.y - 0.5 && o.y < j.y + 4);
  const alvo = j.carrocaY - j.y < 8 ? faixaDaCarroca(j.t) : j.faixa;
  if (!livre(j.faixa) || alvo !== j.faixa) {
    for (const d of [Math.sign(alvo - j.faixa) || 1, -(Math.sign(alvo - j.faixa) || 1)]) {
      const f = j.faixa + d;
      if (f >= 0 && f < FAIXAS && livre(f)) return d;
    }
  }
  return 0;
}

function jogar(segurarBem: boolean): Jogo {
  let j = novoJogo();
  let ultimaTroca = -1;
  for (let k = 0; k < 30 * 120 && !j.fim; k++) {
    if (j.parte === 'correr') {
      const d = j.t - ultimaTroca > 0.2 ? correrBem(j) : 0;
      if (d) ultimaTroca = j.t;
      j = passo(j, { lado: 0, trocar: d, forca: false }, DT);
    } else {
      const p = puxao(j.t - j.tSegurar);
      // inclina contra o puxão (e contra o ponteiro)
      const lado = segurarBem ? Math.max(-1, Math.min(1, -((p * 0.9) / 1.15 + j.equilibrio * 2))) : 0;
      j = passo(j, { lado, trocar: 0, forca: segurarBem ? Math.abs(j.equilibrio) < 0.4 && j.folego > 0.05 : true }, DT);
    }
  }
  return j;
}

describe('A carroça desgovernada', () => {
  it('sempre sobra uma faixa livre na rua', () => {
    for (const o of OBSTACULOS) {
      const mesmas = OBSTACULOS.filter((x) => Math.abs(x.y - o.y) < 1);
      expect(new Set(mesmas.map((x) => x.faixa)).size).toBeLessThan(FAIXAS);
    }
  });
  it('quem corre bem e segura com equilíbrio para a carroça antes do menino', () => {
    const j = jogar(true);
    expect(j.fim).toBe('parou');
    expect(j.carrocaY).toBeLessThan(MENINO);
  });
  it('só fazendo força, sem se equilibrar, a carroça chega no menino', () => {
    expect(jogar(false).fim).toBe('menino');
  });
  it('inclinar para o lado do puxão estoura o equilíbrio (arrastado)', () => {
    let j: Jogo = { ...novoJogo(), parte: 'segurar', carrocaY: 40, tSegurar: 0 };
    let arrastado = false;
    for (let k = 0; k < 30 * 6 && !arrastado; k++) {
      const p = puxao(j.t - j.tSegurar);
      j = passo(j, { lado: Math.sign(p), trocar: 0, forca: true }, DT);
      arrastado = j.avisos.some((a) => a.tipo === 'arrastado');
    }
    expect(arrastado).toBe(true);
  });
  it('parado no começo, a carroça foge até o menino', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 60 && !j.fim; k++) j = passo(j, { lado: 0, trocar: 0, forca: false }, DT);
    expect(j.fim).toBe('menino');
  });
});
