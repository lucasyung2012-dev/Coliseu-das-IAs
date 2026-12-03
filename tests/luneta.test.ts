import { describe, expect, it } from 'vitest';
import { ALVOS, GRUPOS, LENTE, MULTA_FALSA, novoJogo, passo, estrelas, type Entrada, type Jogo } from '@/game/historia/minigames/luneta';

const parado: Entrada = { dx: 0, dy: 0, ax: 0, ay: 0 };
const DT = 1 / 30;

/** Um jogador que vai direto para o alvo da vez e segura parado (espera a nuvem passar). */
function jogar(): Jogo {
  let j = novoJogo();
  for (let k = 0; k < 30 * 200 && !j.fim; k++) {
    const g = GRUPOS.find((x) => x.id === ALVOS[j.achados])!;
    const dx = g.x - j.cx;
    const dy = g.y - j.cy;
    const d = Math.hypot(dx, dy);
    j = passo(j, d > 1.5 ? { dx: dx / d, dy: dy / d, ax: 0, ay: 0 } : parado, DT);
  }
  return j;
}

describe('A Luneta', () => {
  it('as estrelas de cada grupo cabem na lente', () => {
    for (const g of GRUPOS) for (const [x, y] of estrelas(g)) expect(Math.hypot(x - g.x, y - g.y)).toBeLessThan(LENTE - 2);
  });
  it('dois grupos nunca cabem juntos no centro da lente', () => {
    for (const a of GRUPOS) for (const b of GRUPOS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(30);
  });
  it('um jogador cuidadoso acha as 4 antes de amanhecer', () => {
    const j = jogar();
    expect(j.fim).toBe('achou');
    expect(j.achados).toBe(4);
  });
  it('focar uma falsa faz a noite andar, e ela não foca de novo', () => {
    const f = GRUPOS.find((g) => g.alvo === null)!;
    let j: Jogo = { ...novoJogo(), cx: f.x, cy: f.y };
    for (let k = 0; k < 30 * 3; k++) j = passo(j, parado, DT);
    // se uma nuvem cobrir bem agora, o teste espera mais
    for (let k = 0; k < 30 * 20 && !j.falsasVistas.length; k++) j = passo(j, parado, DT);
    expect(j.multa).toBe(MULTA_FALSA);
    expect(j.avisos.some((a) => a.tipo === 'falsa')).toBe(true);
    for (let k = 0; k < 30 * 3; k++) j = passo(j, parado, DT);
    expect(j.multa).toBe(MULTA_FALSA);
  });
  it('mexendo a lente, o foco não enche', () => {
    const g = GRUPOS[0]!;
    let j: Jogo = { ...novoJogo(), cx: g.x, cy: g.y };
    for (let k = 0; k < 60; k++) j = passo(j, { dx: k % 2 ? 1 : -1, dy: 0, ax: 0, ay: 0 }, DT);
    expect(j.achados).toBe(0);
  });
  it('sem achar nada, amanhece', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 160 && !j.fim; k++) j = passo(j, { dx: 0, dy: -1, ax: 0, ay: 0 }, DT);
    expect(j.fim).toBe('amanheceu');
  });
});
