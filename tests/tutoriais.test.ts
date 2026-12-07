import { describe, expect, it } from 'vitest';
import { andarAula, aulaAcabou, AULA_ONDAS, AULA_LUTA, AULA_ENGRENAGEM } from '@/game/historia/tutoriais';
import { montarOndas } from '@/game/historia/ondasColiseu';
import { criarSaveUnica } from '@/game/historia/saves';
import type { EstadoAcao } from '@/game/acao/motor';

const base = (): EstadoAcao => montarOndas({ ...criarSaveUnica(), teste: true }, 'cassius', 0);

describe('tutoriais', () => {
  it('a aula das ondas começa na onda de treino e passa quando o jogador anda', () => {
    const s0 = base();
    let a = andarAula(AULA_ONDAS, null, s0);
    expect(a?.passo).toBe(0);
    // parado: não passa antes do tempo
    a = andarAula(AULA_ONDAS, a, { ...s0, t: s0.t + 2 });
    expect(a?.passo).toBe(0);
    // andou para o fundo: passa (depois de dar tempo de ler)
    const andou = { ...s0, t: s0.t + 3, heroi: { ...s0.heroi, z: (s0.heroi.z ?? 0) - 3 } };
    a = andarAula(AULA_ONDAS, a, andou);
    expect(a?.passo).toBe(1);
  });
  it('um passo sem fazer nada passa sozinho depois do tempo, e a aula acaba', () => {
    const s0 = base();
    let a = andarAula(AULA_LUTA, null, s0);
    let t = s0.t;
    for (let k = 0; k < 20 && !aulaAcabou(AULA_LUTA, a); k++) {
      t += 20;
      a = andarAula(AULA_LUTA, a, { ...s0, t });
    }
    expect(aulaAcabou(AULA_LUTA, a)).toBe(true);
  });
  it('a aula da engrenagem só começa quando cai uma engrenagem', () => {
    const s0 = base();
    expect(andarAula(AULA_ENGRENAGEM, null, { ...s0, pecas: [] })).toBeNull();
    expect(andarAula(AULA_ENGRENAGEM, null, { ...s0, pecas: [{ id: 1, x: 1, y: 1, vx: 0, vy: 0 }] })?.passo).toBe(0);
  });
});
