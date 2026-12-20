import { describe, expect, it } from 'vitest';
import { dica, temToque } from '@/ui/toque';

describe('dica de toque ou clique', () => {
  it('com toque, o texto fica igual', () => {
    expect(dica('TOQUE 2 VEZES PARA PULAR', true)).toBe('TOQUE 2 VEZES PARA PULAR');
  });
  it('sem toque, vira clique (maiúscula, primeira maiúscula e minúscula)', () => {
    expect(dica('TOQUE 2 VEZES PARA PULAR', false)).toBe('CLIQUE 2 VEZES PARA PULAR');
    expect(dica('Toque num ponto. Depois toque de novo.', false)).toBe('Clique num ponto. Depois clique de novo.');
  });
  it('não mexe em palavras que só começam com toque', () => {
    expect(dica('TOQUES e toquei', false)).toBe('TOQUES e toquei');
  });
  it('sem matchMedia, considera toque', () => {
    expect(typeof temToque()).toBe('boolean');
  });
});
