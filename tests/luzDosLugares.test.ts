import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { chamaDoMovel, claridade, ESCURO, fontesDaSala, fontesDoEsgoto, fundoDoLugar, lugarDe } from '../src/features/roma/luz3d';
import { LUZ } from '../src/features/roma/sombras3d';
import * as THREE from 'three';

/**
 * A LUZ DOS LUGARES ESCUROS (20/12/2026): porão e esgoto escuros de verdade, casa por dentro um pouco mais escura
 * que a rua, as chamas que já são móveis acendem, e o escuro nunca some com o gladiador.
 */
describe('a luz dos lugares', () => {
  const ro = romaNova();
  const salas = Object.values(ro.salas);

  it('porão, esgoto e catacumba são escuros; a casa por dentro é mais escura que a rua, em toda hora', () => {
    for (const l of ['porao', 'catacumba', 'oraculo'] as const) expect(claridade(fundoDoLugar(l, 'manha'))).toBeLessThan(0.45);
    // o esgoto já tem a névoa escura dele (Mundo3D.tsx): o filtro escurece menos lá
    expect(claridade(fundoDoLugar('esgoto', 'manha'))).toBeLessThan(0.6);
    for (const h of ['manha', 'tarde', 'noite'] as const) {
      const rua = claridade(new THREE.Color(LUZ[h]));
      const casa = claridade(fundoDoLugar('casa', h));
      expect(casa).toBeLessThan(rua);
      expect(casa).toBeGreaterThan(rua * 0.6);
    }
  });

  it('nunca escuro demais: mesmo o mais escuro fica acima de ~28% (e o gladiador ganha brilho em volta)', () => {
    for (const l of ESCURO) expect(claridade(fundoDoLugar(l, 'noite'))).toBeGreaterThan(0.28);
  });

  it('cada sala sabe que lugar é (o esgoto, o porão do Fórum, as casas)', () => {
    expect(lugarDe('baixo')).toBe('esgoto');
    expect(lugarDe('rua')).toBe('rua');
    const porao = salas.find((s) => s.estilo === 'porao');
    if (porao) expect(lugarDe(`sala:${porao.id}`, porao)).toBe('porao');
    const casa = salas.find((s) => s.estilo === 'casa' && (s.nivel ?? 0) === 0)!;
    expect(lugarDe(`sala:${casa.id}`, casa)).toBe('casa');
    const adega = salas.find((s) => s.estilo === 'casa' && (s.nivel ?? 0) < 0);
    if (adega) expect(lugarDe(`sala:${adega.id}`, adega)).toBe('porao');
  });

  it('tochas, lamparinas, velas e fornos acendem; mesa e cama não', () => {
    for (const t of ['tocha', 'lamparina-pendurada', 'castical', 'velas-chao', 'forno-pao', 'fogao', 'braseiro', 'lampiao', 'lareira-taverna']) expect(chamaDoMovel(t), t).not.toBeNull();
    for (const t of ['mesa', 'cama-hospedaria', 'barril', 'estante']) expect(chamaDoMovel(t), t).toBeNull();
  });

  it('todo lugar escuro tem luz: as chamas dele ou as tochas de parede (poucas, longe umas das outras)', () => {
    for (const sala of salas) {
      const l = lugarDe(`sala:${sala.id}`, sala);
      if (!ESCURO.has(l)) continue;
      const f = fontesDaSala(sala, l);
      expect(f.length, sala.id).toBeGreaterThan(0);
      const tochas = f.filter((q) => q.tocha);
      expect(tochas.length, sala.id).toBeLessThanOrEqual(5);
      for (const a of tochas) for (const b of tochas) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z), sala.id).toBeGreaterThanOrEqual(5.9);
    }
  });

  it('o esgoto acende as lamparinas desenhadas nas paredes e umas tochas a mais, sem exagero', () => {
    const f = fontesDoEsgoto(ro);
    expect(f.filter((q) => !q.tocha).length).toBeGreaterThan(10);
    const tochas = f.filter((q) => q.tocha);
    expect(tochas.length).toBeGreaterThan(5);
    expect(tochas.length).toBeLessThan(f.length);
  });
});
