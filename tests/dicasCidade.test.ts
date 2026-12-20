import { describe, expect, it, beforeEach } from 'vitest';
import { CHAVE_DICAS, dicaJaVista, guardarDicaVista, objetivoDaHistoria } from '@/game/roma/dicasCidade';
import { golpeLonge, pertoDoInimigo } from '@/game/historia/golpeLonge';
import type { EstadoAcao } from '@/game/acao/motor';

describe('dicas da cidade', () => {
  beforeEach(() => localStorage.removeItem(CHAVE_DICAS));
  it('aparece uma vez só', () => {
    expect(dicaJaVista()).toBe(false);
    guardarDicaVista();
    expect(dicaJaVista()).toBe(true);
  });
  it('objetivo curto do próximo lugar da história', () => {
    expect(objetivoDaHistoria('ludus')).toBe('VÁ AO LUDUS');
    expect(objetivoDaHistoria('subura')).toBe('VÁ À BAIXADA');
    expect(objetivoDaHistoria(null)).toBeNull();
    expect(objetivoDaHistoria('lugar-que-nao-existe')).toBeNull();
    // nunca o nome antigo da Baixada
    for (const l of ['forum', 'subura', 'coliseu', 'ludus', 'observatorio', 'aqueduto', 'templo', 'biblioteca', 'porto', 'catacumbas']) expect(objetivoDaHistoria(l)).not.toMatch(/SUBURA/i);
  });
});

describe('golpe de longe no treino do Brutus', () => {
  const estado = (hx: number, ix: number, golpe: boolean, acertou: string[] = []) =>
    ({ heroi: { x: hx, golpe: golpe ? { momento: 'seq1', t: 0, acertou, caiu: false } : null }, inimigos: [{ x: ix, vida: 100 }] }) as unknown as Pick<EstadoAcao, 'heroi' | 'inimigos'>;
  it('golpe longe aponta para o inimigo', () => {
    expect(golpeLonge(estado(3, 9, true))).toBe(1);
    expect(golpeLonge(estado(9, 3, true))).toBe(-1);
  });
  it('perto, sem golpe ou acertando: nada', () => {
    expect(golpeLonge(estado(3, 4.5, true))).toBeNull();
    expect(golpeLonge(estado(3, 9, false))).toBeNull();
    expect(golpeLonge(estado(3, 9, true, ['x']))).toBeNull();
  });
  it('chegou perto', () => {
    expect(pertoDoInimigo(estado(3, 4.5, false))).toBe(true);
    expect(pertoDoInimigo(estado(3, 9, false))).toBe(false);
  });
});
