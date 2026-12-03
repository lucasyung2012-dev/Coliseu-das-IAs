import { describe, expect, it } from 'vitest';
import { ACERTOS_PERDOA, BOM, ERROS, FIM_ENSAIO, INICIO_TRECHO, NOTAS, TRECHOS, causa, gerarNotas, novoJogo, passo, trechoEm, type Entrada, type Jogo } from '@/game/historia/minigames/remar';

const DT = 1 / 60;
function rodar(decide: (j: Jogo) => Entrada, semente = 1): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * 120 && !j.fim; k++) j = passo(j, decide(j), DT);
  return j;
}

describe('O Tambor do Feitor', () => {
  it('as batidas estão em ordem e cada trecho é mais rápido', () => {
    for (let k = 1; k < NOTAS.length; k++) expect(NOTAS[k]!.t).toBeGreaterThanOrEqual(NOTAS[k - 1]!.t);
    for (let k = 1; k < TRECHOS.length; k++) expect(TRECHOS[k]!.bpm).toBeGreaterThan(TRECHOS[k - 1]!.bpm);
  });

  it('cada tentativa o Feitor toca outro ritmo, e quem rema no tempo vence em qualquer um', () => {
    expect(
      gerarNotas(2)
        .map((n) => n.lado + n.t.toFixed(2))
        .join(),
    ).not.toBe(
      gerarNotas(3)
        .map((n) => n.lado + n.t.toFixed(2))
        .join(),
    );
    for (let s = 2; s <= 12; s++) {
      const notas = gerarNotas(s);
      const feito = new Set<number>();
      const j = rodar((j) => {
        const ent = { e: false, d: false };
        for (const n of notas) {
          if (!feito.has(n.id) && Math.abs(n.t - j.t) < DT / 2 + 0.001) {
            feito.add(n.id);
            ent[n.lado] = true;
          }
        }
        return ent;
      }, s);
      expect(j.fim).toBe('ganhou');
      expect(j.acertos).toBe(notas.length);
    }
  });

  it('um ritmo decorado de outra tentativa não serve', () => {
    const notas = gerarNotas(5);
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of notas) {
        if (!feito.has(n.id) && Math.abs(n.t - j.t) < DT / 2 + 0.001) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    }, 6);
    expect(j.fim).toBe('perdeu');
  });

  it('quem rema no tempo certo, do lado certo, chega ao fim', () => {
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of NOTAS) {
        if (!feito.has(n.id) && Math.abs(n.t - j.t) < DT / 2 + 0.001) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    });
    expect(j.fim).toBe('ganhou');
    expect(j.acertos).toBe(NOTAS.length);
  });

  it('um pouco atrasado ainda conta (bom)', () => {
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of NOTAS) {
        if (!feito.has(n.id) && j.t >= n.t + BOM * 0.7) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    });
    expect(j.fim).toBe('ganhou');
  });

  it('quem não rema perde', () => {
    expect(rodar(() => ({ e: false, d: false })).fim).toBe('perdeu');
  });

  it('remar sem parar dos dois lados também perde', () => {
    let k = 0;
    expect(rodar(() => ({ e: ++k % 4 === 0, d: k % 4 === 2 })).fim).toBe('perdeu');
  });

  it('o compasso de ensaio não conta erro', () => {
    let j = novoJogo(1);
    let k = 0;
    while (j.t < FIM_ENSAIO - 0.05) j = passo(j, { e: ++k % 7 === 0, d: false }, DT);
    expect(j.erros).toBe(0);
    expect(j.fim).toBeNull();
    expect(NOTAS.filter((n) => n.ensaio).length).toBeGreaterThan(0);
  });

  it('errou quatro, vai limpar o casco: perder 4 batidas seguidas perde o jogo', () => {
    const j = rodar(() => ({ e: false, d: false }));
    expect(j.fim).toBe('perdeu');
    expect(j.erros).toBe(ERROS);
    const primeira = NOTAS.find((n) => !n.ensaio)!;
    expect(j.t).toBeLessThan(primeira.t + 6);
  });

  it('uma boa sequência apaga uma marca de erro', () => {
    const feito = new Set<number>();
    let pulou = 0;
    let menor = 99;
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of NOTAS) {
        if (feito.has(n.id) || Math.abs(n.t - j.t) >= DT / 2 + 0.001) continue;
        feito.add(n.id);
        // perde 3 batidas do primeiro trecho de verdade, depois rema tudo certo
        if (!n.ensaio && pulou < 3) {
          pulou++;
          continue;
        }
        ent[n.lado] = true;
      }
      if (pulou === 3) menor = Math.min(menor, j.erros);
      return ent;
    });
    expect(j.fim).toBe('ganhou');
    expect(j.erros).toBe(0);
    expect(ACERTOS_PERDOA).toBeGreaterThan(4);
    expect(menor).toBeLessThanOrEqual(3);
  });

  /** Remador humano: cada remada sai com um erro de tempo sorteado (até `erro` s) e às vezes esquece uma batida. */
  function humano(semente: number, erro: number, esquece = 0.03) {
    let a = semente;
    const r = () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648);
    const quando = new Map<number, number>();
    const feito = new Set<number>();
    return (j: Jogo): Entrada => {
      const ent = { e: false, d: false };
      for (const n of j.notas) {
        if (n.t - j.t > 0.5) break;
        if (feito.has(n.id)) continue;
        if (!quando.has(n.id)) quando.set(n.id, r() < esquece ? Infinity : n.t + (r() * 2 - 1) * erro);
        if (j.t >= quando.get(n.id)!) {
          feito.add(n.id);
          ent[n.lado] = true;
        }
      }
      return ent;
    };
  }

  it('um remador humano (erra o tempo em até 0,15 s e esquece 3% das batidas) chega ao fim quase sempre', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(humano(s * 7, 0.15), s).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(30);
  });

  it('sempre um pouco atrasado (0,12 s) também chega', () => {
    for (let s = 1; s <= 10; s++) {
      const notas = gerarNotas(s);
      const feito = new Set<number>();
      const j = rodar((j) => {
        const ent = { e: false, d: false };
        for (const n of notas) if (!feito.has(n.id) && j.t >= n.t + 0.12) (feito.add(n.id), (ent[n.lado] = true));
        return ent;
      }, s);
      expect(j.fim).toBe('ganhou');
    }
  });

  it('perdeu? a nova tentativa começa no trecho em que estava', () => {
    // rema certo até o trecho 3 e então para
    const notas = gerarNotas(4);
    const feito = new Set<number>();
    const j = rodar((j) => {
      const ent = { e: false, d: false };
      for (const n of notas) if (n.trecho < 2 && !feito.has(n.id) && Math.abs(n.t - j.t) < DT / 2 + 0.001) (feito.add(n.id), (ent[n.lado] = true));
      return ent;
    }, 4);
    expect(j.fim).toBe('perdeu');
    expect(causa(j)).toBe('perdeu');
    const desde = trechoEm(j.t);
    expect(desde).toBe(2);
    const n = novoJogo(9, desde);
    expect(n.t).toBeLessThan(INICIO_TRECHO[2]!);
    expect(n.t).toBeGreaterThan(INICIO_TRECHO[1]!);
    expect(n.notas.every((x) => x.trecho >= 2)).toBe(true);
    expect(trechoEm(n.t + 2)).toBe(2);
  });

  it('remar a esmo é "fora do tempo"', () => {
    let k = 0;
    const j = rodar(() => ({ e: ++k % 9 === 0, d: k % 9 === 4 }));
    expect(j.fim).toBe('perdeu');
    expect(causa(j)).toBe('fora');
  });
});
