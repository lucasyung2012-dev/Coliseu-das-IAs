import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { APELIDO, brutusJaMostrou, cenaDaLicao, licaoAqui, LICOES, MARCA_BATALHAS } from '../src/game/roma/licoesDoBrutus';
import { cenaAqui } from '../src/game/roma/cenas';
import { LUDUS_CAIXA } from '../src/game/roma/ludus';
import { livreRoma } from '../src/game/roma/romaNova';
import { parte1 } from '../src/game/historia/historiaUnica';
import { criarSaveUnica } from '../src/game/historia/saves';

describe('o Brutus ensina no Ludus (forja, habilidades, sala das batalhas)', () => {
  const ro = romaNova();
  const dentro = ([x, y]: [number, number]) => x > LUDUS_CAIXA.x0 && x < LUDUS_CAIXA.x1 && y > LUDUS_CAIXA.y0 && y < LUDUS_CAIXA.y1;

  it('três lições, cada uma dentro do Ludus, num chão onde dá para pisar', () => {
    expect(LICOES.map((l) => l.id)).toEqual(['brutus-forja', 'brutus-habilidades', 'brutus-batalhas']);
    for (const l of LICOES) {
      expect(dentro(l.perto), l.id).toBe(true);
      expect(dentro(l.foco), l.id).toBe(true);
      expect(livreRoma(ro, 'rua', l.perto[0] + 0.5, l.perto[1] + 0.8), l.id).toBe(true);
    }
    expect(livreRoma(ro, 'rua', MARCA_BATALHAS.x + 0.5, MARCA_BATALHAS.y + 0.8)).toBe(true);
  });

  it('o Brutus chama cada um pelo apelido, e quem está andando responde', () => {
    for (const h of ['cassius', 'octavius', 'helios'] as const) {
      for (const l of LICOES) {
        const c = cenaDaLicao(l, h);
        expect(c.falas[0]!.quem).toBe('brutus');
        expect(c.falas[0]!.texto).toContain(APELIDO[h]);
        expect(c.falas.some((f) => f.quem === h)).toBe(true);
        expect(c.falas.at(-1)!.quem).toBe('brutus');
      }
    }
    expect(APELIDO).toEqual({ cassius: 'Lata de Biblioteca', octavius: 'Tagarela', helios: 'Vidente' });
  });

  it('as lições falam do que o jogo faz de verdade (preços da árvore, uma vez por dia)', () => {
    const textos = LICOES.flatMap((l) => cenaDaLicao(l, 'cassius').falas.map((f) => f.texto)).join(' ');
    expect(textos).toContain('15 peças');
    expect(textos).toContain('35');
    expect(textos).toContain('70');
    expect(textos).toContain('uma vez por dia');
    expect(textos).toContain('Mestre Taurino');
  });

  it('uma de cada vez, na ordem, e só perto do lugar', () => {
    const [forja, hab, bat] = LICOES;
    expect(licaoAqui(forja!.perto[0], forja!.perto[1], 'rua', [], 'helios', true)!.id).toBe('brutus-forja');
    // a das habilidades só depois da forja
    expect(licaoAqui(hab!.perto[0], hab!.perto[1], 'rua', [], 'helios', true)).toBeNull();
    expect(licaoAqui(hab!.perto[0], hab!.perto[1], 'rua', ['brutus-forja'], 'helios', true)!.id).toBe('brutus-habilidades');
    expect(licaoAqui(bat!.perto[0], bat!.perto[1], 'rua', ['brutus-forja', 'brutus-habilidades'], 'octavius', true)!.id).toBe('brutus-batalhas');
    expect(licaoAqui(bat!.perto[0], bat!.perto[1], 'rua', LICOES.map((l) => l.id), 'octavius', true)).toBeNull();
    // longe, dentro de casa, ou antes da história mostrar o Ludus: nada
    expect(licaoAqui(100, 100, 'rua', [], 'cassius', true)).toBeNull();
    expect(licaoAqui(forja!.perto[0], forja!.perto[1], 'sala:forja', [], 'cassius', true)).toBeNull();
    expect(licaoAqui(forja!.perto[0], forja!.perto[1], 'rua', [], 'cassius', false)).toBeNull();
  });

  it('não briga com a cena da chegada ao Ludus (ela vem primeiro, no portão)', () => {
    const forja = LICOES[0]!;
    expect(cenaAqui(forja.perto[0], forja.perto[1], 'rua', [])?.id).not.toBe('brutus-forja');
    expect(cenaAqui(291, 140, 'rua', [])?.id).toBe('ludus');
    expect(licaoAqui(291, 140, 'rua', [], 'cassius', true)).toBeNull();
  });

  it('libera depois que o Brutus mostra o Ludus no Ato 3 (no protótipo, sempre)', () => {
    const onde = parte1()[2]!.cenas.findIndex((c) => c.id === 'u3-ludus');
    const s = criarSaveUnica();
    expect(brutusJaMostrou(undefined)).toBe(true);
    expect(brutusJaMostrou({ ...s, capitulo: 1, cena: 0 })).toBe(false);
    expect(brutusJaMostrou({ ...s, capitulo: 3, cena: onde })).toBe(false);
    expect(brutusJaMostrou({ ...s, capitulo: 3, cena: onde + 1 })).toBe(true);
    expect(brutusJaMostrou({ ...s, capitulo: 5, cena: 0 })).toBe(true);
  });
});
