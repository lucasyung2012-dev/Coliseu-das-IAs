import { DANO_FORTE, DURA, ESPERA_SOM, MURMURIO_CADA, novaPlateia, OLA_DEPOIS, passoPlateia, reacaoAgora, type EntradaPlateia, type EstadoPlateia } from '@/game/acao/plateia';

/** A PLATEIA DO COLISEU (10/12/2026): os eventos da luta viram reações e sons. */
type Ev = EntradaPlateia['eventos'][number];
let seq = 0;
const ev = (tipo: string, t: number, valor?: number): Ev => ({ id: ++seq, tipo, t, ...(valor !== undefined ? { valor } : {}) });
const passo = (p: EstadoPlateia, t: number, extra: Partial<EntradaPlateia> = {}) => passoPlateia(p, { t, eventos: [], proximaOndaEm: null, combo: 0, ...extra });

describe('A plateia do Coliseu', () => {
  beforeEach(() => {
    seq = 0;
  });

  it('começa murmurando, e o murmúrio de fundo volta sozinho', () => {
    const p = novaPlateia();
    expect(reacaoAgora(p, 0)).toBe('murmura');
    expect(passo(p, 0).sons).toEqual(['murmurio']);
    expect(passo(p, 1).sons).toEqual([]);
    expect(passo(p, MURMURIO_CADA + 0.01).sons).toEqual(['murmurio']);
  });

  it('defesa perfeita: a plateia vibra e grita', () => {
    const p = novaPlateia();
    passo(p, 0);
    const s = passo(p, 1, { eventos: [ev('perfeito', 1)] });
    expect(s.sons).toContain('grito');
    expect(s.gritos).toEqual(['uhu']);
    expect(reacaoAgora(p, 1.2)).toBe('vibra');
    expect(reacaoAgora(p, 1 + DURA.vibra + 0.01)).toBe('murmura');
  });

  it('um inimigo caiu: um "viva" curto; dois caindo juntos: o grito grande', () => {
    const p = novaPlateia();
    passo(p, 0);
    expect(passo(p, 1, { eventos: [ev('caiu', 1)] }).sons).toContain('viva');
    expect(reacaoAgora(p, 1.1)).toBe('vibra');
    // o segundo cai logo depois (já passou o tempo de espera entre gritos)
    const s = passo(p, 1 + ESPERA_SOM, { eventos: [ev('caiu', 1 + ESPERA_SOM)] });
    expect(s.sons).toContain('grito');
  });

  it('apanhou forte: "ohhh"; apanhar pouco não faz nada', () => {
    const p = novaPlateia();
    passo(p, 0);
    expect(passo(p, 1, { eventos: [ev('dano', 1, DANO_FORTE - 1)] }).sons).toEqual([]);
    const s = passo(p, 2, { eventos: [ev('dano', 2, DANO_FORTE)] });
    expect(s.sons).toEqual(['oh']);
    expect(s.gritos).toEqual(['oh']);
    expect(reacaoAgora(p, 2.1)).toBe('oh');
  });

  it('um grito não emenda no outro', () => {
    const p = novaPlateia();
    passo(p, 0);
    expect(passo(p, 1, { eventos: [ev('especial', 1)] }).sons).toContain('grito');
    expect(passo(p, 1.3, { eventos: [ev('perfeito', 1.3)] }).sons).not.toContain('grito');
    expect(passo(p, 1 + ESPERA_SOM + 0.1, { eventos: [ev('perfeito', 2.2)] }).sons).toContain('grito');
  });

  it('a onda acabou: palmas na hora e a ola logo depois (uma vez por onda)', () => {
    const p = novaPlateia();
    passo(p, 0);
    const s = passo(p, 5, { proximaOndaEm: 7.2 });
    expect(s.sons).toContain('aplausos');
    expect(reacaoAgora(p, 5.1)).toBe('aplaude');
    expect(passo(p, 5.2, { proximaOndaEm: 7.2 }).sons).not.toContain('aplausos');
    const o = passo(p, 5 + OLA_DEPOIS, { proximaOndaEm: 7.2 });
    expect(o.sons).toContain('ola');
    expect(reacaoAgora(p, 6)).toBe('ola');
    expect(p.olas).toBe(1);
    // a ola dura e não é cortada por um "ohhh" nem por um lance bonito
    passo(p, 7.5, { eventos: [ev('dano', 7.5, 40), ev('perfeito', 7.5)] });
    expect(reacaoAgora(p, 7.6)).toBe('ola');
    // a próxima onda começa e acaba: outra ola
    passo(p, 8, { proximaOndaEm: null });
    passo(p, 20, { proximaOndaEm: 22 });
    passo(p, 20 + OLA_DEPOIS, { proximaOndaEm: 22 });
    expect(p.olas).toBe(2);
  });

  it('o chefão entrou: todo mundo de pé e a arena ruge (uma vez por chefão)', () => {
    const p = novaPlateia();
    passo(p, 0);
    const s = passo(p, 3, { chefao: 'leviata' });
    expect(s.sons).toContain('rugido');
    expect(s.gritos).toContain('chefao');
    expect(reacaoAgora(p, 3.5)).toBe('empe');
    // um "ohhh" não derruba quem está de pé
    passo(p, 4, { chefao: 'leviata', eventos: [ev('dano', 4, 30)] });
    expect(reacaoAgora(p, 4.1)).toBe('empe');
    expect(passo(p, 9, { chefao: 'leviata' }).sons).not.toContain('rugido');
    expect(passo(p, 30, { chefao: 'nucleo' }).sons).toContain('rugido');
  });

  it('o combo de 10 em 10: festa (uma vez por dezena)', () => {
    const p = novaPlateia();
    passo(p, 0);
    expect(passo(p, 1, { combo: 9 }).sons).not.toContain('grito');
    expect(passo(p, 2, { combo: 10 }).sons).toContain('grito');
    expect(passo(p, 4, { combo: 11 }).sons).not.toContain('grito');
    expect(passo(p, 6, { combo: 20 }).sons).toContain('grito');
    // o combo zerou e subiu de novo: festeja de novo
    passo(p, 8, { combo: 0 });
    expect(passo(p, 10, { combo: 10 }).sons).toContain('grito');
  });

  it('a luta recomeçou (o tempo voltou): a plateia volta do zero', () => {
    const p = novaPlateia();
    passo(p, 0);
    passo(p, 30, { chefao: 'leviata' });
    passo(p, 0.1);
    expect(reacaoAgora(p, 0.2)).toBe('murmura');
    expect(passo(p, 1, { chefao: 'leviata' }).sons).toContain('rugido');
  });

  it('não reage duas vezes ao mesmo evento', () => {
    const p = novaPlateia();
    passo(p, 0);
    const e = ev('dano', 1, 30);
    expect(passo(p, 1, { eventos: [e] }).sons).toContain('oh');
    expect(passo(p, 3, { eventos: [e] }).sons).not.toContain('oh');
  });
});
