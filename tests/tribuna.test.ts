import { describe, expect, it } from 'vitest';
import { PERGUNTAS, TIPOS, VEL, VOZ, YMAX, alvo, novoJogo, pEscudo, passo, type Jogo } from '@/game/historia/minigames/tribuna';

const DT = 1 / 60;

/** Cassius atento: vê o alvo `reacao` segundos depois que a coisa sai e vai para o alvo da próxima a cruzar. */
function rodar(reacao: number | null): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 60 * 200 && !j.fim; k++) {
    let quer: number | null = null;
    if (reacao !== null) {
      const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 >= reacao);
      vistas.sort((a, b) => a.t0 + TIPOS[a.tipo].dur * pEscudo(a.quem) - (b.t0 + TIPOS[b.tipo].dur * pEscudo(b.quem)));
      if (vistas[0]) quer = alvo(vistas[0].tipo, vistas[0].quem);
    }
    j = passo(j, quer, 0, DT);
  }
  return j;
}

describe('O Escudo da Tribuna', () => {
  it('o Cassius atento (reage em 0,35 s) não deixa nada passar', () => {
    const j = rodar(0.35);
    expect(j.fim).toBe('ganhou');
    expect(j.voz).toBe(VOZ);
  });

  it('parado, a Lívia perde a voz', () => {
    expect(rodar(null).fim).toBe('perdeu');
  });

  it('todo alvo cabe na tela e dá tempo de chegar de uma coisa para a outra', () => {
    for (const lista of PERGUNTAS) {
      const cruzam = lista.map((l) => ({ t: l.t + TIPOS[l.tipo].dur * pEscudo(l.quem), y: alvo(l.tipo, l.quem) })).sort((a, b) => a.t - b.t);
      for (const c of cruzam) {
        expect(c.y).toBeGreaterThan(0.03);
        expect(c.y).toBeLessThan(YMAX - 0.02); // o Cassius alcança sem voar até o telhado
      }
      for (let k = 1; k < cruzam.length; k++) {
        const gap = cruzam[k]!.t - cruzam[k - 1]!.t;
        expect(Math.abs(cruzam[k]!.y - cruzam[k - 1]!.y) / VEL).toBeLessThan(gap);
      }
    }
  });

  it('pelas setas também dá para mexer o escudo', () => {
    let j = novoJogo();
    const y = j.y;
    j = passo(j, null, 1, 0.1);
    expect(j.y).toBeGreaterThan(y);
  });
});
