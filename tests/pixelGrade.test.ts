import { describe, expect, it } from 'vitest';
import { larguraInteira } from '@/ui/pixel/PixelInteiro';
import { degraus } from '@/ui/pixel/BarraPixel';

describe('uma grade só (pixel inteiro)', () => {
  it('a largura vira múltiplo inteiro das colunas', () => {
    expect(larguraInteira(200, 46)).toBe(184); // 4,3x -> 4x
    expect(larguraInteira(184, 46)).toBe(184);
    expect(larguraInteira(170, 46)).toBe(184); // 3,7x: o 3x encolheria demais, usa o 4x
    expect(larguraInteira(30, 46)).toBe(46); // nunca menos que 1x
  });
  it('o retrato não passa do dobro do pixel do cenário', () => {
    expect(larguraInteira(170, 17, 1, 6)).toBe(102); // daria 10x; o limite é 6 px
    expect(larguraInteira(170, 46, 1, 6)).toBe(184); // o limite não atrapalha quem já é menor
  });
  it('conta os pixels de verdade da tela (devicePixelRatio)', () => {
    expect((larguraInteira(100, 46, 2) * 2) % 46).toBe(0);
  });
  it('as barras são tons duros, sem degradê', () => {
    const g = degraus('#4ad46a');
    // cada tom começa onde o anterior acaba (parada repetida = corte seco)
    expect(g).toMatch(/0 22%, #4ad46a 22% 62%, .* 62% 100%/);
  });
});
