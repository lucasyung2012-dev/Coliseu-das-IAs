import { describe, expect, it } from 'vitest';
import { ALCANCE, CENTRO, ENTRADA, FOLGAS, anguloNoChao, caminho, causa, distancia, novoJogo, passo, podeMandar, podeMeio, retomar, ultimo, type Jogo, type Toque } from '@/game/historia/minigames/espelhospovo';

const DT = 1 / 30;
const CADA = 15; // um toque a cada 0,5 s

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
      // mesmo sem errar nada, leva mais de meio minuto (é o clímax do capítulo)
      expect(j.t).toBeGreaterThan(32);
    }
  });

  it('uma pessoa atenta (mais devagar, erra às vezes) acende a arena na maioria das vezes', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) if (rodar(s, humano(s), 1).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(8);
  });

  it('a partir da segunda volta o eclipse corre mais: nem quem planeja tudo sobra com muito tempo', () => {
    let sobra = 0;
    for (let s = 1; s <= 10; s++) {
      const j = rodar(s, esperto);
      expect(j.fim).toBe('ganhou');
      sobra += 1 - j.eclipse;
    }
    expect(sobra / 10).toBeLessThan(0.5);
    expect(sobra / 10).toBeGreaterThan(0.2);
  });

  it('uma pessoa atenta, voltando do ponto de controle (a volta em que perdeu), acende em até 3 tentativas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) {
      let j = novoJogo(s);
      let ponto: Jogo | null = null;
      let bot = humano(s);
      for (let tent = 1, k = 0; tent <= 3 && k < 400 / DT; k++) {
        const et = j.etapa;
        j = passo(j, bot(j, k), DT);
        if (j.etapa !== et) ponto = j;
        if (j.fim === 'ganhou') {
          ganhou++;
          break;
        }
        if (j.fim === 'perdeu') {
          tent++;
          j = ponto ? retomar(ponto) : novoJogo(s + tent * 100);
          bot = humano(s + tent);
        }
      }
    }
    expect(ganhou).toBeGreaterThanOrEqual(11);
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

  it('não fazer nada: o eclipse fecha (e a causa é a demora)', () => {
    const j = rodar(1, () => null);
    expect(j.fim).toBe('perdeu');
    expect(causa(j)).toBe('lento');
  });

  it('a derrota diz a causa certa: toques errados ou corrente quebrada', () => {
    let x = 7;
    const errado = rodar(2, (jj) => {
      x = (x * 9301 + 49297) % 233280;
      return x % jj.pessoas.length;
    }, 12);
    expect(causa(errado)).toBe('erro');
    const quebrou = rodar(3, semCuidar);
    expect(quebrou.fim).toBe('perdeu');
    expect(causa(quebrou)).toBe('caiu');
  });

  it('todo Coliseu tem caminho nas três voltas (a primeira curta, as outras atravessando a arena)', () => {
    for (let s = 1; s <= 30; s++) {
      const j = novoJogo(s);
      const c0 = caminho(j, ENTRADA);
      expect(c0).not.toBeNull();
      expect(c0!.length).toBeGreaterThanOrEqual(2);
      expect(c0!.length).toBeLessThanOrEqual(5);
    }
  });

  it('voltar ao ponto de controle sempre deixa tempo para as voltas que faltam', () => {
    const j = { ...novoJogo(4), etapa: 2 as const, eclipse: 0.95 };
    expect(retomar(j).eclipse).toBeLessThanOrEqual(1 - FOLGAS[2]! + 1e-9);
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
    expect(j.eclipse - antes).toBeGreaterThan(0.03);
    expect(causa(j)).toBe('lento'); // um toque só ainda não é a causa
    expect(j.corrente).toEqual([ENTRADA]);
  });

  it('cada Coliseu é diferente', () => {
    const c = new Set([1, 2, 3, 4, 5].map((s) => novoJogo(s).pessoas.map((p) => p.coisa[0]).join('') + novoJogo(s).abertura));
    expect(c.size).toBe(5);
  });
});
