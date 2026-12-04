import { describe, expect, it } from 'vitest';
import {
  ALCAPAO,
  AVISO_BRASA,
  AVISO_MIN,
  FASE2,
  FASE3,
  PRATELEIRAS,
  QUEIMA_BRASA,
  RAIO_BRASA,
  atento,
  deBaixo,
  fase,
  fogoNa,
  humano,
  jogarAte,
  novoJogo,
  ourosDepoisCima,
  ourosDepoisCimaDesvia,
  passo,
  semOlharBrasa,
  soTremendo,
  ourosDepoisQueimaSemBrasa,
  yDe,
  type Jogo,
} from '@/game/historia/minigames/livros';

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
    expect(ganhou / N).toBeGreaterThanOrEqual(0.8);
  });

  it('dura uns 50 a 70 segundos, com uns 15 de fase 3', () => {
    const ts: number[] = [];
    for (let s = 1; s <= 20; s++) {
      const j = jogarAte(novoJogo(s * 101), humano(s));
      if (j.fim === 'ganhou') ts.push(j.t);
    }
    ts.sort((a, b) => a - b);
    const meio = ts[ts.length >> 1]!;
    expect(meio).toBeGreaterThan(50);
    expect(meio).toBeLessThan(70);
    expect(meio - FASE3).toBeGreaterThan(12);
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

  it('pegar sempre o livro de cima (onde o fogo chega primeiro) perde', () => {
    for (const s of SEMENTES) expect(jogarAte(novoJogo(s), deBaixo).fim, `semente ${s}`).toBe('perdeu');
  });

  it('regra fixa "dourados primeiro, depois o de cima" perde, nem fugindo da brasa (é preciso ler o fogo de cada coluna)', () => {
    for (const s of SEMENTES) {
      expect(jogarAte(novoJogo(s), ourosDepoisCima).fim, `semente ${s}`).toBe('perdeu');
      expect(jogarAte(novoJogo(s), ourosDepoisCimaDesvia).fim, `semente ${s}`).toBe('perdeu');
    }
  });

  it('ir no que queima antes sem olhar a brasa também perde', () => {
    for (const s of SEMENTES) expect(jogarAte(novoJogo(s), semOlharBrasa).fim, `semente ${s}`).toBe('perdeu');
  });

  it('só correr atrás do livro tremendo, ou dourados e depois o que queima antes sem olhar a brasa, também perde', () => {
    for (let s = 1; s <= 40; s++) {
      const j = novoJogo(s * 313);
      expect(jogarAte(j, soTremendo).fim, `semente ${s}`).toBe('perdeu');
      expect(jogarAte(j, ourosDepoisQueimaSemBrasa).fim, `semente ${s}`).toBe('perdeu');
    }
  });

  it('parado, o fogo queima tudo e perde', () => {
    let j = novoJogo(5);
    for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, null, 1 / 60);
    expect(j.fim).toBe('perdeu');
  });

  it('a brasa mira o livro que você vai buscar e cai bem quando você chegaria: quem não troca leva', () => {
    const base: Jogo = novoJogo(8);
    const calmo: Jogo = { ...base, estante: { ...base.estante, ritmo: [0.05, 0.05, 0.05], mira: base.estante.mira.map(() => true) } };
    const l = calmo.estante.livros.find((b) => b.r === 0)!;
    const tb = calmo.estante.brasas[0]!;
    // saindo do alçapão para buscar um livro lá em cima, quando a brasa começa a avisar
    let j: Jogo = { ...calmo, t: tb - AVISO_BRASA - 0.01, alvo: l.id };
    j = passo(j, null, 0.02);
    expect(j.mira).toMatchObject({ r: l.r, c: l.c });
    expect(j.mira!.cai - j.mira!.de).toBeGreaterThanOrEqual(AVISO_MIN - 0.2);
    // não trocou de livro: a brasa cai em cima dele e perde um coração
    let teimoso = j;
    for (let k = 0; k < 120 && teimoso.vidas === 3; k++) teimoso = passo(teimoso, null, 1 / 30);
    expect(teimoso.vidas).toBe(2);
    expect(teimoso.carregando).toBeNull();
    // ela fica queimando um instante (e não acerta duas vezes), depois apaga
    teimoso = passo(teimoso, null, QUEIMA_BRASA / 2);
    expect(teimoso.vidas).toBe(2);
    teimoso = passo(teimoso, null, QUEIMA_BRASA);
    expect(teimoso.mira).toBeNull();
    // trocou de livro (um embaixo, longe dali) depois de meio segundo: nada acontece
    const outro = calmo.estante.livros.find((b) => b.r === PRATELEIRAS - 1 && Math.abs(b.c - l.c) > 2)!;
    let esperto = j;
    for (let k = 0; k < 15; k++) esperto = passo(esperto, null, 1 / 30);
    for (let k = 0; k < 120; k++) esperto = passo(esperto, k === 0 ? outro.id : null, 1 / 30);
    expect(esperto.vidas).toBe(3);
  });

  it('quem leva um livro não se queima, e a brasa não mira o caminho até o alçapão', () => {
    for (const s of SEMENTES) {
      let j = novoJogo(s);
      const h = humano(s);
      while (!j.fim) {
        const antes = j;
        j = passo(j, h(j), 1 / 30);
        if (j.mira && !antes.mira && antes.carregando !== null) {
          // a brasa nova nunca cai no caminho de quem está levando um livro
          const caminho = Array.from({ length: 21 }, (_, k) => ({ x: j.x + (ALCAPAO.x - j.x) * (k / 20), y: j.y + (ALCAPAO.y - j.y) * (k / 20) }));
          expect(caminho.some((p) => Math.abs(p.y - yDe(j.mira!.r)) < 0.55 && Math.abs(p.x - j.mira!.c) < RAIO_BRASA), `semente ${s}`).toBe(false);
        }
        if (j.vidas < antes.vidas) expect(antes.carregando).toBeNull();
      }
    }
  });
});
