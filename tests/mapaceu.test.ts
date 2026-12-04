import { describe, expect, it } from 'vitest';
import { AVISO_ESPELHO, BRILHOS, CONSTELACOES, ESPELHO_MIN, PERTO, PRIMEIRO_ESPELHO, RODADAS, deriva, diferencaEspelho, dist, livre, montarCeu, noCeu, novoJogo, passo, tamanho, temEspelho, type Jogo, type Ponto } from '@/game/historia/minigames/mapaceu';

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
          expect(c.falsas.length - c.espelho).toBeGreaterThanOrEqual(Math.floor(R.falsas * (R.deriva ? 0.6 : 0.8)));
          // girando, uma estrela pode se esconder atrás do muro, mas fica à vista quase sempre (certas e falsas)
          for (const p of todas) {
            let vista = 0;
            for (let t = 0; t < 12.56; t += 0.1) if (livre(noCeu(p, deriva(r, t), a), a)) vista++;
            expect(vista / 126).toBeGreaterThan(0.6);
          }
          for (const p of todas) expect(livre(p, a)).toBe(true);
          // (duas da própria constelação, ou do espelho, podem ficar mais juntas: as duas são certas)
          const nv = c.verdadeiras.length;
          for (let i = 0; i < todas.length; i++) for (let k = i + 1; k < todas.length; k++) expect(dist(todas[i]!, todas[k]!)).toBeGreaterThanOrEqual(k < nv || (i >= nv && k < nv + c.espelho) ? 0.55 : PERTO - 1e-9);
        });
  });

  it('nas que giram, as certas também se escondem às vezes (sumir não entrega a falsa)', () => {
    let escondeu = 0;
    let total = 0;
    for (const a of TELAS)
      for (let s = 1; s <= 6; s++)
        for (const r of [3, 4]) {
          const c = montarCeu(r, s, a);
          total++;
          if (c.verdadeiras.some((p) => Array.from({ length: 126 }, (_, k) => k * 0.1).some((t) => !livre(noCeu(p, deriva(r, t), a), a)))) escondeu++;
        }
    expect(escondeu / total).toBeGreaterThan(0.6);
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

  it('parado, o Helios dá dica: a primeira de graça, as outras gastam brilho', () => {
    let j = novoJogo(1);
    for (let k = 0; k < 60 * 10; k++) j = passo(j, null, DT);
    expect(j.dicas.length).toBe(1);
    expect(j.brilhos).toBe(BRILHOS);
    for (let k = 0; k < 60 * 13; k++) j = passo(j, null, DT);
    expect(j.dicas.length).toBe(2);
    expect(j.brilhos).toBe(BRILHOS - 1);
    expect(j.erro).toBe('dicas');
  });

  it('quem só espera as dicas do Helios e toca nelas perde', () => {
    let j = novoJogo(2);
    for (let k = 0; k < 60 * 400 && !j.fim; k++) {
      const dica = j.dicas.find((d) => !j.achadas.includes(d));
      j = passo(j, dica !== undefined && j.completouEm === null ? { v: dica } : null, DT);
    }
    expect(j.fim).toBe('perdeu');
    expect(j.erro).toBe('dicas');
  });

  it('gente atenta (demora de 2 a 8 s por estrela, às vezes erra) lê o céu na maioria das noites', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) {
      let r = s * 7919 + 1;
      const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
      let j = novoJogo(s);
      let proxima = 2 + sorte() * 6;
      for (let k = 0; k < 60 * 600 && !j.fim; k++) {
        let toque: { v: number } | { f: number } | null = null;
        if (j.completouEm === null && j.t >= proxima) {
          const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;
          const falta = Array.from({ length: n }, (_, i) => i).find((i) => !j.achadas.includes(i))!;
          toque = sorte() < 0.05 ? { f: 0 } : { v: falta };
          proxima = j.t + 2 + sorte() * 6;
        }
        if (j.completouEm !== null) proxima = j.t + 2 + sorte() * 6;
        j = passo(j, toque, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(34);
  });

  it('o espelho que vai ao céu fica bem longe de todo giro da verdadeira (dá para ver que é do avesso)', () => {
    RODADAS.forEach((R, r) => {
      if (!temEspelho(r)) return;
      expect(diferencaEspelho(CONSTELACOES[R.c]!.pontos, 0.25)).toBeGreaterThanOrEqual(ESPELHO_MIN);
      for (const a of TELAS) expect(montarCeu(r, 4, a).espelho).toBe(CONSTELACOES[R.c]!.pontos.length);
    });
    // as três do fim têm espelho, e as simétricas (que girando viram o avesso) não poderiam ter
    expect([2, 3, 4].every(temEspelho)).toBe(true);
    expect(PRIMEIRO_ESPELHO).toBe(2);
    expect(diferencaEspelho(CONSTELACOES[0]!.pontos)).toBeLessThan(ESPELHO_MIN);
    // e o desenho de antes (asas cruzando no meio do pescoço) seria barrado
    expect(diferencaEspelho([[0.5, 0], [0.5, 0.35], [0.45, 1], [0, 0.5], [1, 0.25]])).toBeLessThan(ESPELHO_MIN);
  });

  it('a rodada guarda quando começou (o aviso do espelho riscado aparece no começo dela)', () => {
    let j = novoJogo(5, PRIMEIRO_ESPELHO - 1);
    let k = 0;
    while (j.rodada < PRIMEIRO_ESPELHO && k++ < 60 * 60) {
      const n = CONSTELACOES[RODADAS[j.rodada]!.c]!.pontos.length;
      const falta = Array.from({ length: n }, (_, i) => i).find((i) => !j.achadas.includes(i));
      j = passo(j, k % 30 === 0 && falta !== undefined && j.completouEm === null ? { v: falta } : null, DT);
    }
    expect(j.rodada).toBe(PRIMEIRO_ESPELHO);
    expect(j.t - j.inicio).toBeLessThan(AVISO_ESPELHO);
    expect(novoJogo(1, PRIMEIRO_ESPELHO).inicio).toBe(0);
  });

  it('a estrela do espelho conta como o erro do espelho', () => {
    const j = passo(novoJogo(1), { f: 0, espelho: true }, DT);
    expect(j.erro).toBe('espelho');
  });
});
