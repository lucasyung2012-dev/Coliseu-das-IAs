import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { LARGURA, ALTURA, alturaDoPulo, livreRoma, novaRoma, passoRoma, pertoRoma, PULO_MS, pular, RUA, type EstadoRoma } from '../src/game/roma/romaNova';

const dir = { cima: false, baixo: false, esq: false, dir: true };

describe('o pulo valendo no mapa', () => {
  const ro = romaNova();
  const g = ro.grades.rua;
  // uma mureta fininha (um quadradinho) com chão livre dos dois lados
  let ponto: [number, number] | null = null;
  for (let y = 2; y < ALTURA - 2 && !ponto; y++)
    for (let x = 2; x < LARGURA - 3 && !ponto; x++)
      if (g[y * LARGURA + x] === RUA.MURETA && livreRoma(ro, 'rua', x - 0.5, y + 0.8) && livreRoma(ro, 'rua', x + 1.5, y + 0.8) && livreRoma(ro, 'rua', x + 2.5, y + 0.8)) ponto = [x, y];

  const anda = (s: EstadoRoma, ms: number) => {
    for (let t = 0; t < ms; t += 16) s = passoRoma(ro, s, dir, 16, false);
    return s;
  };

  it('existe uma mureta para pular', () => expect(ponto).not.toBeNull());

  it('andando, a mureta segura; pulando, passa por cima e cai do outro lado (nunca dentro)', () => {
    const [x, y] = ponto!;
    const s0: EstadoRoma = { ...novaRoma(ro), x: x - 0.45, y: y + 0.8, dir: 'dir' };
    const andando = anda(s0, 700);
    expect(andando.x).toBeLessThan(x);
    let s = pular(s0);
    s = anda(s, 900);
    expect(s.x).toBeGreaterThan(x + 1);
    expect(livreRoma(ro, 'rua', s.x, s.y)).toBe(true);
  });

  it('caindo em cima da mureta, fica equilibrado lá em cima (no ar), sem entrar nela', () => {
    const [x, y] = ponto!;
    let s: EstadoRoma = { ...novaRoma(ro), x: x - 0.45, y: y + 0.8, dir: 'dir' };
    s = pular(s);
    s = anda(s, 120);
    // para em cima
    for (let t = 0; t < 1500; t += 16) s = passoRoma(ro, s, { cima: false, baixo: false, esq: false, dir: false }, 16, false);
    if (!livreRoma(ro, 'rua', s.x, s.y)) expect(alturaDoPulo(s)).toBeGreaterThan(0.12);
  });

  it('o que está lá no alto só se alcança pulando', () => {
    const altos = ro.coisas.filter((c) => c.noAlto);
    // as 8 curiosidades do alto e a marca da trilha no poste do cais (10/12/2026)
    // (14/12: + 6 curiosidades do alto dos bairros vivos, tests/bairrosVivos.test.ts)
    expect(altos.length).toBe(15);
    for (const c of altos) {
      const s: EstadoRoma = { ...novaRoma(ro), x: c.x + 0.5, y: c.y + 1.4, dir: 'cima' };
      const noChao = pertoRoma(ro, s);
      expect(noChao?.tipo === 'coisa' && noChao.c.id === c.id).toBe(false);
      const noAr = pertoRoma(ro, { ...s, pulo: PULO_MS / 2 });
      expect(noAr?.tipo === 'coisa' && noAr.c.id, c.id).toBe(c.id);
    }
  });
});
