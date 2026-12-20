import { describe, expect, it } from 'vitest';
import { batidaNaDefesa, poseDefesa } from '@/features/acao/levantarDefesa';

describe('levantar a defesa em quadros', () => {
  it('sobe em 4 quadros em ~120 ms e fica firme', () => {
    const ks = [0, 0.031, 0.061, 0.091, 0.2].map((a) => poseDefesa(a, 0, true, -9)!.k);
    expect(ks).toEqual([0.12, 0.42, 0.78, 1, 1]);
    expect(poseDefesa(0.05, 0, true, -9)!.fase).toBe('subindo');
  });
  it('o brilho passa no bronze depois de subir e some', () => {
    expect(poseDefesa(0.13, 0, true, -9)!.reflexo).toBe(0);
    expect(poseDefesa(0.3, 0, true, -9)!.reflexo).toBe(5);
    expect(poseDefesa(1, 0, true, -9)!.reflexo).toBeUndefined();
  });
  it('abaixa em 2 quadros ao soltar e depois some', () => {
    expect(poseDefesa(1.01, 0, false, 1)!.k).toBe(0.55);
    expect(poseDefesa(1.06, 0, false, 1)!.k).toBe(0.15);
    expect(poseDefesa(1.2, 0, false, 1)).toBeNull();
    expect(poseDefesa(0.5, 0, false, 1)).toBeNull();
  });
  it('recua 1 quadro quando o golpe bate; perfeito ganha', () => {
    expect(batidaNaDefesa([{ tipo: 'bloqueio', t: 1 }], 1.02)).toBe('bloqueio');
    expect(batidaNaDefesa([{ tipo: 'bloqueio', t: 1 }, { tipo: 'perfeito', t: 1 }], 1.02)).toBe('perfeito');
    expect(batidaNaDefesa([{ tipo: 'bloqueio', t: 1 }], 1.2)).toBeNull();
  });
});
