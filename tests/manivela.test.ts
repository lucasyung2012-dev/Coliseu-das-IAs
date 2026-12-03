import { describe, expect, it } from 'vitest';
import { causa, dentro, ESQUENTA, FREIA, gerar, novoJogo, passo, VEL_MAX, type Jogo, type Variante } from '@/game/historia/minigames/manivela';

const DT = 1 / 30;
const embalo = VEL_MAX / FREIA; // segundos até parar

function rodar(j0: Jogo, bot: (j: Jogo, t: number) => boolean) {
  let j = j0;
  for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, bot(j, j.t + DT), DT);
  return j;
}

/** O jogador atento: gira só quando o barulho cobre até o embalo acabar, nunca com o vigia,
 *  e deixa passar onda quando a engrenagem está quente (guarda calor para o embalo). */
const atento = (j: Jogo, t: number) => {
  const p = j.padrao;
  const girando = j.vel > 5;
  const cobre = dentro(p.cobre, t) && dentro(p.cobre, t + embalo + 0.05);
  const semVigia = !dentro(p.vigia, t) && !dentro(p.vigia, t + embalo + 0.05);
  const folga = j.calor + ESQUENTA * (embalo + 0.1) < 0.97;
  // só começa uma onda se ela ainda tem tempo de valer a pena e a engrenagem está fria
  const comeca = girando || (j.calor < 0.45 && p.cobre.some((w) => t >= w.ini && w.fim - t > 0.75));
  return cobre && semVigia && folga && comeca;
};
/** O robô da faixa: gira sempre que um bloco azul está embaixo do agora (sem olhar o calor). */
const faixa = (j: Jogo, t: number) => dentro(j.padrao.cobre, t) && !dentro(j.padrao.vigia, t);

describe('A manivela', () => {
  for (const v of ['onda', 'tum'] as Variante[]) {
    it(`${v}: o jogador atento termina sem ser pego (várias sementes) e rápido`, () => {
      for (let s = 1; s <= 25; s++) {
        const j = rodar(novoJogo(v, 8, s), atento);
        expect(j.fim, `semente ${s}`).toBe('feito');
        expect(j.t).toBeLessThan(45);
      }
    });
    it(`${v}: o robô que gira em todo bloco azul é pego (a engrenagem estala ou o embalo range)`, () => {
      let pegos = 0;
      for (let s = 1; s <= 25; s++) if (rodar(novoJogo(v, 8, s), faixa).fim === 'pego') pegos++;
      expect(pegos).toBe(25);
    });
    it(`${v}: quem solta antes do fim mas ignora o calor também é pego (quase sempre)`, () => {
      const semCalor = (j: Jogo, t: number) => faixa(j, t) && dentro(j.padrao.cobre, t + embalo + 0.05) && !dentro(j.padrao.vigia, t + embalo + 0.05);
      let pegos = 0;
      for (let s = 1; s <= 30; s++) if (rodar(novoJogo(v, 8, s), semCalor).fim === 'pego') pegos++;
      expect(pegos).toBeGreaterThanOrEqual(25);
    });
    it(`${v}: girando sem parar, é pego`, () => {
      const j = rodar(novoJogo(v, 8, 3), () => true);
      expect(j.fim).toBe('pego');
      expect(causa(j)).not.toBe('estalo');
    });
  }
  it('o padrão muda a cada semente (e é igual para a mesma semente)', () => {
    expect(gerar('onda', 1).cobre[2]).not.toEqual(gerar('onda', 2).cobre[2]);
    expect(gerar('tum', 5)).toEqual(gerar('tum', 5));
  });
});

describe('A manivela: a engrenagem esquenta', () => {
  it('girando sem parar dentro do barulho, ela estala (e o estalo faz barulho)', () => {
    let j = novoJogo('onda', 8, 1);
    j = { ...j, padrao: { cobre: [{ ini: 0, fim: 99 }], vigia: [], falsas: [] } };
    j = rodar(j, () => true);
    expect(j.fim).toBe('pego');
    expect(causa(j)).toBe('estalo');
  });
  it('parada, ela esfria', () => {
    let j = { ...novoJogo('tum', 8, 1), calor: 0.8 };
    for (let k = 0; k < 30; k++) j = passo(j, false, DT);
    expect(j.calor).toBeLessThan(0.55);
  });
  it('o porto tem ondas duplas e ondas falsas (fora das ondas de verdade)', () => {
    const p = gerar('onda', 7);
    const vaos = p.cobre.slice(1).map((w, k) => w.ini - p.cobre[k]!.fim);
    expect(vaos.some((v) => v < 0.7)).toBe(true);
    expect(p.falsas.length).toBeGreaterThan(3);
    for (const f of p.falsas) expect(dentro(p.cobre, f)).toBe(false);
  });
});
