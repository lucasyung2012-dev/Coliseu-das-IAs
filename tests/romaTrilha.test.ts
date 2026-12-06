import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { ORDEM_DA_TRILHA, PISTA_DA_TRILHA } from '../src/game/roma/escondidos';
import { falasDaCoisa, livreRoma } from '../src/game/roma/romaNova';

describe('a trilha das estrelas', () => {
  const ro = romaNova();

  it('os nove segredos, em corrente: cada um tem o desenho do próximo', () => {
    expect(ORDEM_DA_TRILHA).toHaveLength(9);
    for (const b of ORDEM_DA_TRILHA) {
      const c = ro.coisas.find((x) => x.id === `roma-segredo-${b}`);
      expect(c, b).toBeDefined();
      expect(c!.falas.at(-1)!.texto).toContain(PISTA_DA_TRILHA[b]!);
    }
  });

  it('o Refúgio só abre com as nove marcas achadas', () => {
    const r = ro.coisas.find((c) => c.id === 'refugio-estrelas')!;
    expect(r.andar).toBe('baixo');
    // dá para chegar perto da pedra
    expect([[1, 0], [0, 1], [0, -1], [1, 1]].some(([dx, dy]) => livreRoma(ro, 'baixo', r.x + dx! + 0.5, r.y + dy! + 0.8))).toBe(true);
    const quase = ORDEM_DA_TRILHA.slice(0, 8).map((b) => `roma-segredo-${b}`);
    expect(falasDaCoisa(r, { achados: quase, relogio: 0 })[0]!.texto).toContain('nove buraquinhos');
    expect(falasDaCoisa(r, { achados: [...quase, 'roma-segredo-aqueduto'], relogio: 0 })[1]!.texto).toContain('REFÚGIO');
  });
});
