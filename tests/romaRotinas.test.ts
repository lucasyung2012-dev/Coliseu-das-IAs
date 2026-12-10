import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { DIA, novaRoma, presente } from '../src/game/roma/romaNova';
import { NETO_DA_PESSOA } from '../src/game/roma/netosDaCasa';

describe('as rotinas de todo mundo', () => {
  const ro = romaNova();
  const s0 = novaRoma(ro);
  const em = (f: number) => ({ ...s0, relogio: DIA * f });
  const naRua = (f: number) => ro.pessoas.filter((p) => p.andar === 'rua' && presente(p, em(f)));

  it('de manhã a rua enche; de noite esvazia (mas não fica vazia)', () => {
    const manha = naRua(0.15).length;
    const tarde = naRua(0.5).length;
    const noite = naRua(0.8).length;
    expect(manha).toBeGreaterThan(noite);
    expect(tarde).toBeGreaterThan(noite);
    expect(noite).toBeGreaterThan(15);
  });

  it('criança de rua dorme em casa de noite; guarda faz a ronda sempre', () => {
    const noite = naRua(0.8);
    const criancasNaRua = ro.pessoas.filter((p) => p.andar === 'rua' && p.quem === 'crianca' && p.turno?.length === 2);
    expect(criancasNaRua.length).toBeGreaterThan(5);
    for (const c of criancasNaRua) expect(noite).not.toContain(c);
    for (const g of ro.pessoas.filter((p) => p.quem === 'guarda')) expect(presente(g, em(0.8))).toBe(true);
  });

  it('o Brutus e quem está numa sala ficam o dia todo', () => {
    const brutus = ro.pessoas.find((p) => p.id === 'brutus')!;
    for (const f of [0.1, 0.5, 0.8]) expect(presente(brutus, em(f))).toBe(true);
    // (menos os netos da Dona Calpúrnia: de manhã e de noite cada um está num cômodo; de tarde, no mercado)
    for (const p of ro.pessoas.filter((x) => x.andar !== 'rua' && !x.soNoite && !NETO_DA_PESSOA[x.id])) expect(presente(p, em(0.8)), p.id).toBe(true);
  });
});
