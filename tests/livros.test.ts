import { describe, expect, it } from 'vitest';
import { AVISO_BRASA, FASE2, FASE3, PRATELEIRAS, QUEIMA_BRASA, atento, deBaixo, fase, fogoNa, humano, jogarAte, novoJogo, passo, semOlharBrasa, yDe, type Jogo } from '@/game/historia/minigames/livros';

const SEMENTES = [1, 2, 3, 42, 777, 2024, 31337, 99999];

describe('A Corrente de Livros', () => {
  it('há livros e dourados suficientes, e cada estante é outra', () => {
    const vistas = new Set<string>();
    for (const s of SEMENTES) {
      const { livros, meta } = novoJogo(s).estante;
      expect(livros.filter((l) => l.tipo === 'ouro')).toHaveLength(3);
      expect(livros.length).toBeGreaterThan(meta);
      for (const l of livros) expect(l.r).toBeLessThan(PRATELEIRAS);
      vistas.add(livros.map((l) => `${l.r}${l.tipo}`).join());
    }
    expect(vistas.size).toBeGreaterThan(4);
  });

  it('o Cassius atento (o que queima antes primeiro, longe da brasa) salva os dourados e a meta', () => {
    for (const s of SEMENTES) expect(jogarAte(novoJogo(s), atento).fim, `semente ${s}`).toBe('ganhou');
  });

  it('gente de verdade (meio segundo para reagir, conta errada às vezes) ganha quase sempre', () => {
    let ganhou = 0;
    const N = 30;
    for (let s = 1; s <= N; s++) if (jogarAte(novoJogo(s * 101), humano(s)).fim === 'ganhou') ganhou++;
    expect(ganhou / N).toBeGreaterThanOrEqual(0.75);
  });

  it('três fases: primeiro só o fogo, depois brasas, no fim o fogo acelera e as brasas vêm mais', () => {
    const e = novoJogo(3).estante;
    expect(fase(1)).toBe(1);
    expect(fase(FASE2 + 1)).toBe(2);
    expect(fase(FASE3 + 1)).toBe(3);
    expect(e.brasas[0]!).toBeGreaterThan(FASE2);
    const gaps = (a: number, b: number) => {
      const ts = e.brasas.filter((t) => t >= a && t < b);
      return (ts[ts.length - 1]! - ts[0]!) / (ts.length - 1);
    };
    expect(gaps(FASE3, 80)).toBeLessThan(gaps(FASE2, FASE3));
    // o fogo sobe mais rápido na fase 3
    const sobe = (t: number) => fogoNa(e, 0, t + 1) - fogoNa(e, 0, t);
    expect(sobe(FASE3 + 2)).toBeGreaterThan(sobe(FASE2 + 2) * 1.2);
  });

  it('pegar sempre o livro de baixo perde', () => {
    for (const s of SEMENTES) expect(jogarAte(novoJogo(s), deBaixo).fim, `semente ${s}`).toBe('perdeu');
  });

  it('ir no que queima antes sem olhar a brasa também perde', () => {
    for (const s of SEMENTES) expect(jogarAte(novoJogo(s), semOlharBrasa).fim, `semente ${s}`).toBe('perdeu');
  });

  it('parado, o fogo queima tudo e perde', () => {
    let j = novoJogo(5);
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, null, 1 / 60);
    expect(j.fim).toBe('perdeu');
  });

  it('a brasa mira o livro que você vai buscar, e queima quem está lá', () => {
    let j: Jogo = novoJogo(8);
    j = { ...j, estante: { ...j.estante, ritmo: [0.05, 0.05, 0.05], mira: j.estante.mira.map(() => true) } };
    const l = j.estante.livros.find((b) => b.r === 3)!;
    const tb = j.estante.brasas[0]!;
    // pertinho do livro, indo buscá-lo, quando a brasa começa a avisar
    j = { ...j, x: l.c, y: yDe(l.r) + 1, alvo: l.id, t: tb - AVISO_BRASA - 0.01 };
    j = passo(j, null, 0.02);
    expect(j.mira).toMatchObject({ r: l.r, c: l.c });
    j = { ...j, x: l.c, y: yDe(l.r), alvo: null };
    j = passo(j, null, AVISO_BRASA);
    expect(j.vidas).toBe(2);
    // ela fica queimando ali um instante (e não acerta duas vezes), depois apaga
    j = passo(j, null, QUEIMA_BRASA / 2);
    expect(j.vidas).toBe(2);
    j = passo(j, null, QUEIMA_BRASA);
    expect(j.mira).toBeNull();
    // longe dali, nada acontece
    let k: Jogo = novoJogo(8);
    k = { ...k, estante: { ...k.estante, ritmo: [0.05, 0.05, 0.05], mira: k.estante.mira.map(() => true) } };
    k = { ...k, x: l.c, y: yDe(l.r) + 1, alvo: l.id, t: tb - AVISO_BRASA - 0.01 };
    k = passo(k, null, 0.02);
    k = { ...k, x: l.c + 2, y: yDe(l.r), alvo: null };
    k = passo(k, null, AVISO_BRASA);
    expect(k.vidas).toBe(3);
  });
});
