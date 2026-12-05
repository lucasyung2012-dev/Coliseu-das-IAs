import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { FORAGIDOS } from '@/game/historia/ruas';
import { aindaLa, livreRoma, novaRoma, pertoRoma, presente, relogioAte, type EstadoRoma } from '@/game/roma/romaNova';

const ro = romaNova();

describe('Roma nova: foragidos e segredos', () => {
  it('os 6 foragidos estão na cidade, cada um num chão livre', () => {
    const fg = ro.pessoas.filter((p) => p.soNoite);
    expect(fg.map((p) => p.id).sort()).toEqual(FORAGIDOS.map((f) => f.id).sort());
    for (const p of fg) expect(livreRoma(ro, 'rua', p.rota[0]![0] + 0.5, p.rota[0]![1] + 0.8), p.id).toBe(true);
  });
  it('um segredo em cada bairro, com o id da Roma antiga', () => {
    const seg = ro.coisas.filter((c) => c.segredo);
    expect(seg.length).toBe(9);
    for (const c of seg) expect(c.id).toMatch(/^roma-segredo-/);
  });
  it('foragido só aparece à noite e some depois de achado', () => {
    const p = ro.pessoas.find((k) => k.soNoite)!;
    const dia = novaRoma(ro);
    expect(presente(p, dia)).toBe(false);
    const noite = { ...dia, relogio: relogioAte(0, 'noite') + 1000 };
    expect(presente(p, noite)).toBe(true);
    expect(presente(p, { ...noite, achados: [p.id] })).toBe(false);
  });
  it('dá para conversar com o foragido de noite (de frente)', () => {
    const p = ro.pessoas.find((k) => k.soNoite)!;
    const [x, y] = p.rota[0]!;
    const base: EstadoRoma = { ...novaRoma(ro), relogio: relogioAte(0, 'noite') + 1000 };
    const lados = [
      { x: x + 0.5, y: y + 1.8, dir: 'cima' as const },
      { x: x + 0.5, y: y - 0.2, dir: 'baixo' as const },
      { x: x - 0.5, y: y + 0.8, dir: 'dir' as const },
      { x: x + 1.5, y: y + 0.8, dir: 'esq' as const },
    ];
    const achou = lados.some((l) => {
      const alvo = pertoRoma(ro, { ...base, ...l });
      return alvo?.tipo === 'pessoa' && alvo.p.id === p.id;
    });
    expect(achou).toBe(true);
  });
  it('segredo achado some', () => {
    const c = ro.coisas.find((k) => k.segredo)!;
    expect(aindaLa(c, { achados: [] })).toBe(true);
    expect(aindaLa(c, { achados: [c.id] })).toBe(false);
  });
});
