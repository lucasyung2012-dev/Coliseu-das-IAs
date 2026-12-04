import { EMOJI_ICONE, textoEmPixel, trocarEmoji } from '@/pixeljsx/emoji';
import { ICONES } from '@/ui/pixel/Icones';

/** Nunca emoji no jogo (29/11/2026): todo emoji vira ícone de pixel. */
describe('emoji vira pixel', () => {
  it('texto sem emoji fica igual', () => {
    expect(textoEmPixel('SALA DO DUELO')).toBe('SALA DO DUELO');
  });
  it('texto com emoji vira pedaços: o ícone e o resto do texto', () => {
    const r = textoEmPixel('🏆 75');
    expect(Array.isArray(r)).toBe(true);
    expect((r as unknown[]).length).toBe(2);
    expect((r as unknown[])[1]).toBe(' 75');
  });
  it('o seletor de emoji (U+FE0F) some junto', () => {
    const r = textoEmPixel('⚔️ LUTAR') as unknown[];
    expect(r.length).toBe(2);
    expect(r[1]).toBe(' LUTAR');
  });
  it('setas e o × também viram pixel (▶ CONTINUAR, ↻ TENTAR DE NOVO, COMBO ×3)', () => {
    for (const t of ['▶ CONTINUAR', '↻ TENTAR DE NOVO', 'COMBO ×3', 'J ou →', 'PULAR ▶▶']) expect(Array.isArray(textoEmPixel(t)), t).toBe(true);
  });
  it('todo emoji do mapa aponta para um ícone que existe', () => {
    for (const [e, nome] of Object.entries(EMOJI_ICONE)) expect(ICONES, `${e} -> ${nome}`).toContain(nome);
  });
  it('não mexe dentro de <option> nem em filho que não é texto', () => {
    const p = { children: '🏆' };
    expect(trocarEmoji('option', p)).toBe(p);
    const n = { children: 3 };
    expect(trocarEmoji('span', n)).toBe(n);
    const sem = { children: ['a', 'b'] };
    expect(trocarEmoji('span', sem)).toBe(sem);
  });
});
