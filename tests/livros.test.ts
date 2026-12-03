import { describe, expect, it } from 'vitest';
import { AVISO_BRASA, PRATELEIRAS, atento, deBaixo, jogarAte, novoJogo, passo, semOlharBrasa, yDe, type Jogo } from '@/game/historia/minigames/livros';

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
    const l = j.estante.livros[2]!;
    const tb = j.estante.brasas[0]!;
    // pertinho do livro, indo buscá-lo, quando a brasa começa a avisar
    j = { ...j, x: l.c, y: yDe(l.r) + 1, alvo: l.id, t: tb - AVISO_BRASA - 0.01 };
    j = passo(j, null, 0.02);
    expect(j.mira).toEqual({ r: l.r, c: l.c });
    j = { ...j, x: l.c, y: yDe(l.r), alvo: null };
    j = passo(j, null, AVISO_BRASA);
    expect(j.vidas).toBe(2);
    // longe dali, nada acontece
    let k: Jogo = novoJogo(8);
    k = { ...k, x: l.c, y: yDe(l.r) + 1, alvo: l.id, t: tb - AVISO_BRASA - 0.01 };
    k = passo(k, null, 0.02);
    k = { ...k, x: l.c + 2, y: yDe(l.r), alvo: null };
    k = passo(k, null, AVISO_BRASA);
    expect(k.vidas).toBe(3);
  });
});
