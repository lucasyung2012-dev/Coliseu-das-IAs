import { describe, expect, it } from 'vitest';
import { BRILHOS, CONSTELACOES, PERTO, RODADAS, deriva, dist, livre, montarCeu, noCeu, novoJogo, passo, tamanho, type Jogo, type Ponto } from '@/game/historia/minigames/mapaceu';

const DT = 1 / 60;
// celular deitado (iPhone 15 Plus), iPad 10 e computador
const TELAS = [380 / 814, 740 / 1180, 0.56];

describe('O Mapa do Céu', () => {
  it('as estrelas cabem na tela (também girando), longe umas das outras e dos personagens', () => {
    for (const a of TELAS)
      for (let s = 1; s <= 6; s++)
        RODADAS.forEach((R, r) => {
          const c = montarCeu(r, s, a);
          const todas = [...c.verdadeiras, ...c.falsas];
          expect(c.falsas.length - c.espelho).toBeGreaterThanOrEqual(Math.floor(R.falsas * 0.8));
          // a constelação (e o espelho) ficam sempre à vista; as outras podem se esconder atrás do muro
          for (let t = 0; t < 14; t += 0.5)
            for (const p of [...c.verdadeiras, ...c.falsas.slice(0, c.espelho)]) expect(livre(noCeu(p, deriva(r, t), a), a)).toBe(true);
          for (const p of todas) expect(livre(p, a)).toBe(true);
          // (duas da própria constelação, ou do espelho, podem ficar mais juntas: as duas são certas)
          const nv = c.verdadeiras.length;
          for (let i = 0; i < todas.length; i++) for (let k = i + 1; k < todas.length; k++) expect(dist(todas[i]!, todas[k]!)).toBeGreaterThanOrEqual(k < nv || (i >= nv && k < nv + c.espelho) ? 0.55 : PERTO - 1e-9);
        });
  });

  it('o espelho é o desenho do avesso: nenhum giro faz ele virar a constelação', () => {
    const c = montarCeu(2, 3, 0.56);
    expect(c.espelho).toBe(CONSTELACOES[RODADAS[2]!.c]!.pontos.length);
    // a "mão" do desenho: o sinal da área (orientação) dos três primeiros pontos é o contrário
    const area = ([a, b, d]: Ponto[]) => (b![0] - a![0]) * (d![1] - a![1]) - (b![1] - a![1]) * (d![0] - a![0]);
    expect(Math.sign(area(c.verdadeiras.slice(0, 3)))).toBe(-Math.sign(area(c.falsas.slice(0, 3))));
  });

  it('as verdadeiras não são maiores que as falsas (o mesmo sorteio de tamanho)', () => {
    let somaV = 0;
    let somaF = 0;
    let nV = 0;
    let nF = 0;
    for (let s = 1; s <= 30; s++)
      RODADAS.forEach((_, r) => {
        const c = montarCeu(r, s, 0.56);
        c.verdadeiras.forEach((_, k) => ((somaV += tamanho(s, r, k)), nV++));
        c.falsas.forEach((_, k) => ((somaF += tamanho(s, r, 100 + k)), nF++));
      });
    expect(Math.abs(somaV / nV - somaF / nF)).toBeLessThan(0.8);
  });

  it('cada noite é diferente, e o céu gira bastante nas últimas', () => {
    const giros = new Set([1, 2, 3, 4].map((s) => Math.round(montarCeu(0, s, 0.56).giro)));
    expect(giros.size).toBe(4);
    const r = RODADAS.length - 1;
    expect(Math.max(...Array.from({ length: 40 }, (_, k) => Math.abs(deriva(r, k * 0.25))))).toBeGreaterThan(25);
  });

  it('quem acha as estrelas certas lê as cinco constelações', () => {
    let j = novoJogo(5);
    let k = 0;
    while (!j.fim && k++ < 60 * 120) {
      const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;
      const falta = Array.from({ length: n }, (_, i) => i).find((i) => !j.achadas.includes(i));
      j = passo(j, k % 30 === 0 && falta !== undefined && j.completouEm === null ? { v: falta } : null, DT);
    }
    expect(j.fim).toBe('ganhou');
    expect(j.brilhos).toBe(BRILHOS);
  });

  it('tocar nas falsas apaga o brilho e perde', () => {
    let j: Jogo = novoJogo(1);
    for (let k = 0; k < BRILHOS; k++) j = passo(j, { f: k }, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('parado, o Helios dá dica', () => {
    let j = novoJogo(1);
    for (let k = 0; k < 60 * 10; k++) j = passo(j, null, DT);
    expect(j.dicas.length).toBe(1);
  });
});
