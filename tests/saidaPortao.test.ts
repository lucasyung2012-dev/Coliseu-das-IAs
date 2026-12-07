import { DURA_SAIDA, poseDaSaida, poseDoGesto, SAIDAS } from '@/game/acao/saidaPortao';
import { LISTA_DAS_ONDAS } from '@/game/historia/ondasColiseu';

describe('A saída pelo portão nas Ondas', () => {
  it('cada um dos 96 tem a sua saída, e não há duas iguais', () => {
    const vistas = new Map<string, string>();
    for (const id of LISTA_DAS_ONDAS) {
      const s = SAIDAS[id];
      expect(s, id).toBeDefined();
      const chave = `${s!.jeito}/${s!.gesto}/${s!.efeito}`;
      expect(vistas.get(chave), `${id} igual a ${vistas.get(chave)}`).toBeUndefined();
      vistas.set(chave, id);
    }
  });
  it('a pose começa lá dentro, termina no lugar, e nunca vira NaN', () => {
    for (const j of Object.keys(DURA_SAIDA) as (keyof typeof DURA_SAIDA)[]) {
      expect(poseDaSaida(j, 1).anda).toBeCloseTo(1, 1);
      expect(Math.abs(poseDaSaida(j, 1).alto)).toBeLessThan(0.2);
      for (let p = 0; p <= 1; p += 0.05) for (const v of Object.values(poseDaSaida(j, p))) expect(Number.isFinite(v)).toBe(true);
    }
    for (const s of Object.values(SAIDAS)) for (let g = 0; g <= 1; g += 0.1) for (const v of Object.values(poseDoGesto(s.gesto, g, 1))) expect(Number.isFinite(v)).toBe(true);
  });
});
