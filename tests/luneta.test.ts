import { describe, expect, it } from 'vitest';
import { ALVOS, DESVIO, FORMAS, LENTE, MULTA_FALSA, alvoDaVez, estrelas, novoJogo, passo, sorteio, type Entrada, type Grupo, type Jogo } from '@/game/historia/minigames/luneta';

const parado: Entrada = { dx: 0, dy: 0, ax: 0, ay: 0 };
const DT = 1 / 30;
const SEMENTES = [1, 2, 3, 42, 777, 2024, 31337, 99999];

/** Vai até o grupo e segura parado (espera a nuvem passar). */
function irE(j: Jogo, g: Grupo): Entrada {
  const dx = g.x - j.cx;
  const dy = g.y - j.cy;
  const d = Math.hypot(dx, dy);
  return d > 1.5 ? { dx: dx / d, dy: dy / d, ax: 0, ay: 0 } : parado;
}

/** Quem compara com o mapa: vai direto na certa. */
function atento(semente: number): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, irE(j, alvoDaVez(j)), DT);
  return j;
}

/** Quem chuta: sabe o canto, mas foca os quatro grupos numa ordem qualquer. */
function chutando(semente: number, sorte: number): Jogo {
  const rnd = sorteio(sorte);
  let j = novoJogo(semente);
  let alvo: Grupo | null = null;
  for (let k = 0; k < 30 * 200 && !j.fim; k++) {
    if (!alvo || j.falsasVistas.includes(alvo.id) || alvo.de !== j.achados) {
      const opcoes = j.ceu.grupos.filter((g) => g.de === j.achados && !j.falsasVistas.includes(g.id));
      alvo = opcoes[Math.floor(rnd() * opcoes.length)]!;
    }
    j = passo(j, irE(j, alvo), DT);
  }
  return j;
}

/** Um jogador de verdade: procura um pouco (3-6 s por constelação), mira com o dedo meio torto,
 *  e às vezes confunde a parecida (mais nas últimas, que são mais sutis). Leva 0,5 s para reagir. */
function humano(semente: number): Jogo {
  const rnd = sorteio(semente * 7 + 3);
  const erra = [0.1, 0.15, 0.2, 0.3];
  let j = novoJogo(semente);
  let alvo: Grupo | null = null;
  let procurandoAte = 3 + rnd() * 3;
  let esperaAte = 0;
  let mira: [number, number] = [0, 0];
  for (let k = 0; k < 30 * 200 && !j.fim; k++) {
    if (j.t < procurandoAte) {
      // procurando: passeia pelo céu
      j = passo(j, { dx: Math.cos(j.t), dy: Math.sin(j.t * 0.7) * 0.5, ax: 0, ay: 0 }, DT);
      continue;
    }
    if (!alvo || j.falsasVistas.includes(alvo.id) || alvo.de !== j.achados) {
      if (alvo && alvo.de !== j.achados) procurandoAte = j.t + 0.5 + 2 + rnd() * 3;
      const opcoes = j.ceu.grupos.filter((g) => g.de === j.achados && !j.falsasVistas.includes(g.id));
      const real = opcoes.find((g) => !g.falsa)!;
      const falsas = opcoes.filter((g) => g.falsa);
      alvo = falsas.length && rnd() < erra[j.achados]! ? falsas[Math.floor(rnd() * falsas.length)]! : real;
      mira = [(rnd() - 0.5) * 6, (rnd() - 0.5) * 6];
      esperaAte = j.t + 0.5;
      if (j.t < procurandoAte) continue;
    }
    if (j.t < esperaAte) {
      j = passo(j, parado, DT);
      continue;
    }
    j = passo(j, irE(j, { ...alvo, x: alvo.x + mira[0], y: alvo.y + mira[1] }), DT);
  }
  return j;
}

describe('A Luneta', () => {
  it('um jogador de verdade (procura, erra a mira e às vezes a parecida) acha as quatro quase sempre', () => {
    let v = 0;
    const ts: number[] = [];
    for (let s = 1; s <= 40; s++) {
      const j = humano(s);
      if (j.fim !== 'achou') console.log('perdeu', s, j.achados, j.falsasVistas.length, j.cx.toFixed(0), j.cy.toFixed(0), j.multa);
      if (j.fim === 'achou') {
        v++;
        ts.push(j.t);
      }
    }
    expect(v).toBeGreaterThanOrEqual(32);
    // e leva um tempo razoável (nem 15 s, nem a noite toda)
    expect(Math.min(...ts)).toBeGreaterThan(20);
    console.log("luneta humano", v, Math.round(Math.min(...ts)), Math.round(Math.max(...ts)));
  });
  it('as parecidas ficam mais sutis a cada constelação (a última é a mais difícil)', () => {
    for (let de = 1; de < ALVOS; de++) expect(DESVIO[de]![1]).toBeLessThanOrEqual(DESVIO[de - 1]![0]);
  });
  it('as estrelas de cada grupo cabem na lente, e dois grupos nunca cabem juntos no centro', () => {
    for (const s of SEMENTES) {
      const { grupos } = novoJogo(s).ceu;
      for (const g of grupos) for (const [x, y] of estrelas(g)) expect(Math.hypot(x - g.x, y - g.y)).toBeLessThan(LENTE - 2);
      for (const a of grupos) for (const b of grupos) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(30);
    }
  });
  it('cada constelação tem três parecidas do lado, cada uma com uma estrela fora do lugar', () => {
    for (const s of SEMENTES) {
      const { grupos } = novoJogo(s).ceu;
      for (let de = 0; de < ALVOS; de++) {
        const daqui = grupos.filter((g) => g.de === de);
        expect(daqui.filter((g) => !g.falsa)).toHaveLength(1);
        expect(daqui.filter((g) => g.falsa)).toHaveLength(3);
        const real = daqui.find((g) => !g.falsa)!;
        for (const g of daqui) {
          expect(Math.hypot(g.x - real.x, g.y - real.y)).toBeLessThan(70);
          if (g.falsa) {
            const fora = g.forma.filter(([x, y], k) => Math.hypot(x - FORMAS[de]![k]![0], y - FORMAS[de]![k]![1]) > 0.2);
            expect(fora).toHaveLength(1);
          }
        }
      }
    }
  });
  it('cada noite o céu é outro', () => {
    const a = novoJogo(1).ceu.grupos.filter((g) => !g.falsa).map((g) => Math.round(g.x));
    const b = novoJogo(2).ceu.grupos.filter((g) => !g.falsa).map((g) => Math.round(g.x));
    expect(a).not.toEqual(b);
  });
  it('quem compara com o mapa acha as 4 antes de amanhecer', () => {
    for (const s of SEMENTES) {
      const j = atento(s);
      expect(j.fim, `semente ${s}`).toBe('achou');
    }
  });
  it('quem chuta (sabe o canto, mas não compara) quase sempre perde a noite', () => {
    let ganhou = 0;
    let n = 0;
    for (const s of SEMENTES) for (let sorte = 1; sorte <= 5; sorte++, n++) if (chutando(s, sorte * 13).fim === 'achou') ganhou++;
    expect(ganhou / n).toBeLessThan(0.15);
  });
  it('focar uma falsa faz a noite andar, e ela não foca de novo', () => {
    let j = novoJogo(9);
    const f = j.ceu.grupos.find((g) => g.de === 0 && g.falsa)!;
    j = { ...j, cx: f.x, cy: f.y };
    for (let k = 0; k < 30 * 20 && !j.falsasVistas.length; k++) j = passo(j, parado, DT);
    expect(j.multa).toBe(MULTA_FALSA);
    expect(j.avisos.some((a) => a.tipo === 'falsa')).toBe(true);
    for (let k = 0; k < 30 * 3; k++) j = passo(j, parado, DT);
    expect(j.multa).toBe(MULTA_FALSA);
  });
  it('mexendo a lente, o foco não enche', () => {
    let j = novoJogo(4);
    const g = alvoDaVez(j);
    j = { ...j, cx: g.x, cy: g.y };
    for (let k = 0; k < 60; k++) j = passo(j, { dx: k % 2 ? 1 : -1, dy: 0, ax: 0, ay: 0 }, DT);
    expect(j.achados).toBe(0);
  });
  it('sem achar nada, amanhece', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 160 && !j.fim; k++) j = passo(j, { dx: 0, dy: -1, ax: 0, ay: 0 }, DT);
    expect(j.fim).toBe('amanheceu');
  });
});
