import { describe, expect, it } from 'vitest';
import { NIVEIS, ONDAS, TIPOS, VOZ, cruza, montarOnda, novoJogo, pEscudo, passo, viagem, type Jogo } from '@/game/historia/minigames/tribuna';

const DT = 1 / 60;
const cruzaV = (j: Jogo, v: Jogo['voando'][number]) => v.t0 + TIPOS[v.tipo].dur * pEscudo(v.quem);

/** Roda o jogo inteiro com um "jogador" que escolhe o degrau a cada quadro. */
function rodar(semente: number, escolhe: (j: Jogo) => number): Jogo {
  let j = novoJogo(0, semente);
  for (let k = 0; k < 60 * 240 && !j.fim; k++) j = passo(j, escolhe(j), DT);
  return j;
}
/** Cassius atento: vê o alvo `reacao` segundos depois que a coisa sai e vai para o da próxima a cruzar. */
const atento = (reacao: number) => (j: Jogo) => {
  const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 >= reacao).sort((a, b) => cruzaV(j, a) - cruzaV(j, b));
  return vistas[0] ? vistas[0].nivel : j.nivel;
};

describe('O Escudo da Tribuna', () => {
  it('o Cassius atento (reage em 0,3 s) não deixa nada passar, em qualquer sorteio', () => {
    for (const s of [1, 2, 3, 42, 999, 123456]) {
      const j = rodar(s, atento(0.3));
      expect(j.fim, `semente ${s}`).toBe('ganhou');
      expect(j.voz).toBe(VOZ);
    }
  });

  it('parado num degrau só (qualquer um), a Lívia perde a voz', () => {
    for (const n of [0, 1, 2, 3]) expect(rodar(5, () => n).fim).toBe('perdeu');
  });

  it('quem só corre para o alvo mais novo (e não o que cruza primeiro) se perde nas duplas', () => {
    let perdeu = 0;
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const j = rodar(s, (j) => {
        const vistas = j.voando.filter((v) => !v.passou && j.t - v.t0 >= 0.2);
        return vistas.length ? vistas[vistas.length - 1]!.nivel : j.nivel;
      });
      if (j.fim === 'perdeu' || j.voz < VOZ) perdeu++;
    }
    expect(perdeu).toBeGreaterThanOrEqual(4);
  });

  it('cada tentativa sorteia outra onda; a mesma semente repete', () => {
    expect(montarOnda(1, 0)).toEqual(montarOnda(1, 0));
    expect(montarOnda(1, 0)).not.toEqual(montarOnda(2, 0));
  });

  it('os alvos usam os quatro degraus (o chão também) e sempre dá tempo de um para o outro', () => {
    for (const s of [1, 7, 33, 2024]) {
      ONDAS.forEach((_, k) => {
        const onda = montarOnda(s, k);
        const usados = new Set(onda.map((l) => l.nivel));
        if (k > 0) expect(usados.size).toBeGreaterThanOrEqual(3);
        const c = onda.map((l) => ({ t: cruza(l), n: l.nivel })).sort((a, b) => a.t - b.t);
        for (let i = 1; i < c.length; i++) expect(c[i]!.t - c[i - 1]!.t).toBeGreaterThan(viagem(c[i - 1]!.n, c[i]!.n) + 0.2);
        for (const l of onda) expect(l.t).toBeGreaterThanOrEqual(0);
      });
    }
  });

  it('o Cassius sempre pisa num degrau: pula para o que você escolhe', () => {
    let j = novoJogo(0, 1);
    expect(j.y).toBe(NIVEIS[0]);
    for (let k = 0; k < 30; k++) j = passo(j, 2, DT);
    expect(j.y).toBeCloseTo(NIVEIS[2]!, 5);
  });
});
