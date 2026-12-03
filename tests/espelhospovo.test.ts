import { describe, expect, it } from 'vitest';
import { ALCANCE, CENTRO, ENTRADA, anguloNoChao, caminho, distancia, novoJogo, passo, podeMandar, podeMeio, ultimo, type Jogo, type Toque } from '@/game/historia/minigames/espelhospovo';

const DT = 1 / 30;
const CADA = 27; // um toque a cada 0,9 s (gente pensando)

/** Quem cuida da corrente: primeiro acorda quem está baixando o espelho; depois segue o melhor caminho. */
function esperto(j: Jogo): Toque {
  const dist = Object.entries(j.distraidos).sort((a, b) => b[1] - a[1]);
  if (dist.length) return +dist[0]![0];
  if (j.noMeio) return null;
  // do fim da corrente para trás: o primeiro que ainda tem caminho até o meio
  for (let i = j.corrente.length - 1; i >= 0; i--) {
    const c = caminho(j, j.corrente[i]!, new Set(j.corrente.slice(0, i)));
    if (!c) continue;
    if (i < j.corrente.length - 1) return j.corrente[i]!; // puxa a luz de volta até ele
    return c.length ? c[0]! : 'meio';
  }
  return null;
}
/** Segue o caminho, mas nunca olha quem está se distraindo. */
function semCuidar(j: Jogo): Toque {
  if (j.noMeio) return null;
  const c = caminho(j, ultimo(j), new Set(j.corrente));
  if (!c) return null;
  return c.length ? c[0]! : 'meio';
}
/** Ganancioso: entre quem dá para alcançar, pega o que mais avança na direção da abertura; tenta o meio sempre que pode. */
function guloso(j: Jogo): Toque {
  const dist = Object.entries(j.distraidos).sort((a, b) => b[1] - a[1]);
  if (dist.length) return +dist[0]![0];
  if (j.noMeio) return null;
  const u = ultimo(j);
  if (podeMeio(j, u) === 'ok') return 'meio';
  const dif = (a: number) => Math.abs(Math.atan2(Math.sin(a - j.abertura), Math.cos(a - j.abertura)));
  let melhor: number | null = null;
  for (const p of j.pessoas) {
    if (j.corrente.includes(p.id) || podeMandar(j, u, p.id) !== 'ok') continue;
    if (melhor === null || dif(anguloNoChao(p)) < dif(anguloNoChao(j.pessoas[melhor]!))) melhor = p.id;
  }
  // sem ninguém melhor que ele mesmo: arrisca o meio
  return melhor !== null && dif(anguloNoChao(j.pessoas[melhor]!)) < dif(anguloNoChao(j.pessoas[u]!)) ? melhor : 'meio';
}

/**
 * Gente: leva 1,2 s para escolher o próximo, percebe quem está baixando o espelho depois de meio
 * segundo, e às vezes (1 em 10) toca no vizinho sem querer.
 */
function humano(seed: number) {
  let x = seed * 4099 + 1;
  const r = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  let espera = 0;
  return (j: Jogo, k: number): Toque => {
    if (k % 3) return null; // olha a cada 0,1 s
    espera -= 0.1;
    if (espera > 0) return null;
    const dist = Object.entries(j.distraidos).filter(([, t]) => t >= 0.5).sort((a, b) => b[1] - a[1]);
    if (dist.length) {
      espera = 0.45;
      return +dist[0]![0];
    }
    const t = esperto({ ...j, distraidos: {} });
    if (t === null) return null;
    espera = 1.2;
    if (typeof t === 'number' && r() < 0.1) return (t + (r() < 0.5 ? 1 : j.pessoas.length - 1)) % j.pessoas.length;
    return t;
  };
}

function rodar(semente: number, bot: (j: Jogo, k: number) => Toque, cada = CADA) {
  let j = novoJogo(semente);
  for (let k = 0; k < 120 / DT && !j.fim; k++) j = passo(j, k % cada === 0 ? bot(j, k) : null, DT);
  return j;
}

describe('Os Espelhos do Povo', () => {
  it('quem planeja o caminho e cuida da corrente acende a arena (vários Coliseus)', () => {
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, esperto);
      expect(j.fim).toBe('ganhou');
      expect(j.t).toBeGreaterThan(14);
    }
  });

  it('uma pessoa atenta (mais devagar, erra às vezes) acende a arena na maioria das vezes', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) if (rodar(s, humano(s), 1).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(8);
  });

  it('sem cuidar de quem se distrai, a corrente quebra', () => {
    let perdeu = 0;
    for (let s = 1; s <= 8; s++) if (rodar(s, semCuidar).fim === 'perdeu') perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(6);
  });

  it('ir sempre na direção da abertura, sem planejar, não dá', () => {
    let perdeu = 0;
    for (let s = 1; s <= 10; s++) if (rodar(s, guloso).fim === 'perdeu') perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(7);
  });

  it('tocar em qualquer um faz a luz se perder e o eclipse fechar', () => {
    for (let s = 1; s <= 4; s++) {
      let x = s;
      const j = rodar(s, (jj) => {
        x = (x * 9301 + 49297) % 233280;
        return x % jj.pessoas.length;
      }, 12);
      expect(j.fim).toBe('perdeu');
    }
  });

  it('não fazer nada: o eclipse fecha', () => {
    expect(rodar(1, () => null).fim).toBe('perdeu');
  });

  it('cada coisa tem o seu alcance; quem não tem espelho não reflete; a paliçada só deixa passar pela abertura', () => {
    const j = novoJogo(3);
    const sem = j.pessoas.find((p) => ALCANCE[p.coisa] === 0)!;
    expect(podeMandar(j, ENTRADA, sem.id)).toBe('sem-espelho');
    const longe = j.pessoas.find((p) => ALCANCE[p.coisa] > 0 && distancia(p, j.pessoas[ENTRADA]!) > ALCANCE.bandeja + 5)!;
    expect(podeMandar(j, ENTRADA, longe.id)).toBe('longe');
    const escudo = j.pessoas.find((p) => p.coisa === 'escudo' && p.fila === 1);
    if (escudo) {
      const deFrente = Math.abs(Math.atan2(Math.sin(anguloNoChao(escudo) - j.abertura), Math.cos(anguloNoChao(escudo) - j.abertura))) < 0.5;
      expect(podeMeio(j, escudo.id)).toBe(deFrente ? 'ok' : 'bloqueado');
    }
    expect(distancia(CENTRO, j.pessoas[ENTRADA]!)).toBeGreaterThan(ALCANCE.bandeja);
  });

  it('toque errado: a luz se perde e o eclipse avança', () => {
    let j = novoJogo(2);
    const sem = j.pessoas.find((p) => ALCANCE[p.coisa] === 0)!;
    const antes = j.eclipse;
    j = passo(j, sem.id, DT);
    expect(j.eclipse - antes).toBeGreaterThan(0.04);
    expect(j.corrente).toEqual([ENTRADA]);
  });

  it('cada Coliseu é diferente', () => {
    const c = new Set([1, 2, 3, 4, 5].map((s) => novoJogo(s).pessoas.map((p) => p.coisa[0]).join('') + novoJogo(s).abertura));
    expect(c.size).toBe(5);
  });
});
