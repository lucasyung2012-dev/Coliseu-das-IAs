import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { CHEFOES_LUDUS, livreRoma } from '../src/game/roma/romaNova';
import { comVitorias } from '../src/game/roma/vitoriasLudus';
import { pecasDaRevanche, type SaveHistoria } from '../src/game/historia/saves';

describe('o fundo do Ludus: troféus e sala das batalhas', () => {
  const ro = romaNova();
  const v = { vencidos: ['almirante-ferrugem', 'leao-mecanico'], notas: { 'leao-mecanico': 6 }, engrenagensHoje: ['leao-mecanico'], raras: [] };
  const r2 = comVitorias(ro, v);

  it('cada chefão tem um pedestal e um mosaico; só os vencidos aparecem', () => {
    const tipos = r2.moveis.map((m) => m.tipo);
    expect(tipos).toContain('trofeu-almirante-ferrugem');
    expect(tipos).toContain('mosaico-leao-mecanico');
    expect(tipos).not.toContain('trofeu-nucleo');
    expect(tipos.filter((t) => t === 'pedestal')).toHaveLength(14);
    expect(tipos.filter((t) => t === 'mosaico-pano')).toHaveLength(14);
    expect(r2.moveis).toHaveLength(ro.moveis.length);
    for (const id of CHEFOES_LUDUS) {
      expect(r2.coisas.some((c) => c.id === `trofeu-${id}`)).toBe(true);
      expect(r2.coisas.some((c) => c.id === `mosaico-${id}`)).toBe(true);
    }
  });

  it('só o mosaico de quem foi vencido revive a luta; o troféu fala a nota', () => {
    expect(r2.coisas.find((c) => c.id === 'mosaico-leao-mecanico')!.reviver).toBe('leao-mecanico');
    expect(r2.coisas.find((c) => c.id === 'mosaico-censor-tita')!.reviver).toBeUndefined();
    expect(r2.coisas.find((c) => c.id === 'trofeu-leao-mecanico')!.falas.map((f) => f.texto).join(' ')).toContain('6 DE 7');
  });

  it('dá para chegar do lado de cada pedestal e de cada mosaico', () => {
    for (const c of r2.coisas.filter((k) => CHEFOES_LUDUS.some((id) => k.id === `trofeu-${id}` || k.id === `mosaico-${id}`))) {
      const lado = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => livreRoma(ro, 'rua', c.x + dx! + 0.5, c.y + dy! + 0.5));
      expect(lado, c.id).toBe(true);
    }
  });

  it('reviver: engrenagens só uma vez por dia de verdade, sem mexer no save de antes', () => {
    const s = { id: 'x', pecas: 3 } as SaveHistoria;
    const a = pecasDaRevanche(s, 'leao-mecanico', 5, '2026-12-06');
    expect(a.pecas).toBe(8);
    expect(s.pecas).toBe(3);
    expect(pecasDaRevanche(a, 'leao-mecanico', 5, '2026-12-06').pecas).toBe(8);
    expect(pecasDaRevanche(a, 'pretor-de-aco', 5, '2026-12-06').pecas).toBe(13);
    expect(pecasDaRevanche(a, 'leao-mecanico', 5, '2026-12-07').pecas).toBe(13);
    expect(pecasDaRevanche(a, 'leao-mecanico', 0, '2026-12-07')).toBe(a);
  });
});
