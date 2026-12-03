import { describe, expect, test } from 'vitest';
import { ANEIS, anguloDoHeroi, barcoEm, estadoDoBarco, novoJogo, passo, pousaria as sombra, PULO_DURA, type Entrada, type Jogo } from '@/game/historia/minigames/naumaquia';

const DT = 1 / 30;
const nada: Entrada = { andar: 0, dentro: false, fora: false };

/** Pular agora daria certo? (olha onde o barco vai estar quando o pulo terminar) */
function pousaria(j: Jogo) {
  const para = j.anel + 1;
  if (para >= ANEIS.length) return true;
  const t = j.t + PULO_DURA + DT;
  const b = barcoEm(ANEIS[para]!, anguloDoHeroi(j), t, 4);
  if (!b) return false;
  const barco = ANEIS[para]!.barcos[b.i]!;
  // e o barco não vai afundar logo depois
  for (let s = 0; s < 1.4; s += 0.1) if (estadoDoBarco(barco, t + s) === 'afundado') return false;
  return true;
}

describe('os anéis da naumaquia', () => {
  test('quem espera o barco passar chega ao barco do campeão', () => {
    let j = novoJogo();
    for (let n = 0; n < 30 * 120 && !j.fim; n++) {
      // no barco que vai afundar, pula para fora
      const anel = ANEIS[j.anel];
      const perigo = anel && j.barco && !j.pulo && estadoDoBarco(anel.barcos[j.barco.i]!, j.t) === 'avisa';
      const ent = !j.pulo && pousaria(j) ? { ...nada, dentro: true } : perigo && !j.pulo ? { ...nada, fora: true } : nada;
      j = passo(j, ent, DT);
    }
    expect(j.fim).toBe('chegou');
    expect(j.vidas).toBe(3);
  });

  test('pular na água (sem barco) custa uma chance e volta para a beira', () => {
    let j = novoJogo();
    // espera até não ter barco nenhum na frente
    while (pousaria(j)) j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, nada, DT);
    expect(j.vidas).toBe(2);
    expect(j.anel).toBe(-1);
  });

  test('o barco do 3º anel afunda e leva quem ficar nele', () => {
    const b = ANEIS[2]!.barcos[0]!;
    const estados = new Set<string>();
    for (let t = 0; t < 10; t += 0.1) estados.add(estadoDoBarco(b, t));
    expect([...estados].sort()).toEqual(['afundado', 'avisa', 'boia']);
  });

  test('quem pula só quando a sombra fica dourada (pousaria = sim) chega lá', () => {
    let j = novoJogo();
    for (let n = 0; n < 30 * 120 && !j.fim; n++) {
      const anel = ANEIS[j.anel];
      const perigo = anel && j.barco && !j.pulo && estadoDoBarco(anel.barcos[j.barco.i]!, j.t) === 'avisa';
      const ent = !j.pulo && sombra(j) === 'sim' ? { ...nada, dentro: true } : perigo && !j.pulo ? { ...nada, fora: true } : nada;
      j = passo(j, ent, DT);
    }
    expect(j.fim).toBe('chegou');
    expect(j.vidas).toBe(3);
  });

  test('pular quando a sombra não está dourada cai na água', () => {
    let j = novoJogo();
    while (sombra(j) !== 'nao') j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, nada, DT);
    expect(j.vidas).toBe(2);
  });
});
