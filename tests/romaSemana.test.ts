import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { falaDoDesmaio } from '../src/game/roma/desmaio';
import { acordarNoLudus, DIA, eMadrugada, horaDe, livreRoma, nomeDoDia, novaRoma } from '../src/game/roma/romaNova';

describe('a semana romana e a madrugada', () => {
  const ro = romaNova();

  it('sete dias com o nome dos astros, e depois volta', () => {
    expect(nomeDoDia(0)).toBe('DIA DO SOL');
    expect(nomeDoDia(DIA * 2 + 10)).toBe('DIA DE MARTE');
    expect(nomeDoDia(DIA * 7)).toBe('DIA DO SOL');
  });

  it('a madrugada é o fim da noite', () => {
    expect(eMadrugada(DIA * 0.5)).toBe(false);
    expect(eMadrugada(DIA * 0.95)).toBe(true);
    expect(horaDe(DIA * 0.95)).toBe('noite');
  });

  it('desmaiou: acorda de manhã no Ludus, na frente da própria cama, no dia seguinte', () => {
    for (const quem of ['cassius', 'octavius', 'helios'] as const) {
      const s = { ...novaRoma(ro), quem, relogio: DIA * 3 + DIA * 0.95 };
      const a = acordarNoLudus(s);
      expect(a.andar).toBe('sala:celas');
      expect(livreRoma(ro, a.andar, a.x, a.y), quem).toBe(true);
      expect(horaDe(a.relogio)).toBe('manha');
      expect(nomeDoDia(a.relogio)).toBe('DIA DE JÚPITER');
    }
  });

  it('o Brutus conta onde achou, diferente a cada dia', () => {
    const a = falaDoDesmaio(1, 'Cassius');
    const b = falaDoDesmaio(2, 'Cassius');
    expect(a[0]!.texto).toContain('Cassius');
    expect(a[1]!.texto).not.toBe(b[1]!.texto);
  });
});
