import { describe, expect, it } from 'vitest';
import { AMORTECE, ANDA, G, INCLINA, VELA, VIDAS, ZONA_GATO, balancinho, bandeira, cordaAtual, gato, novoJogo, panoEm, passo, ventoEm, type Entrada, type Jogo } from '@/game/historia/minigames/varal';

const DT = 1 / 60;

/** Escolhe o lado de inclinar que deixa a aceleração mais perto da desejada. */
function inclinar(j: Jogo, vento: number, alvo: number): -1 | 0 | 1 {
  const a = 7 * (alvo - j.th) - 4.5 * j.w;
  let melhor: -1 | 0 | 1 = 0;
  let erro = Infinity;
  for (const u of [-1, 0, 1] as const) {
    const acc = G * j.th + vento + INCLINA * u + balancinho(j.t, true) - AMORTECE * j.w;
    if (Math.abs(acc - a) < erro) {
      erro = Math.abs(acc - a);
      melhor = u;
    }
  }
  return melhor;
}

/** O equilibrista: lê a bandeira, pende contra o vento antes de a rajada chegar, espera o lençol e o gato. */
function esperto(pre = true) {
  let fimUltima = -99;
  return (j: Jogo): Entrada => {
    if (j.caindo || j.noTelhado > 0) return { lado: 0, andar: false };
    const c = cordaAtual(j);
    const b = bandeira(j);
    if (b && b.falta < 0) fimUltima = j.tc + b.falta + b.dur;
    const pano = panoEm(c, j.x);
    const mult = pano ? VELA : 1;
    let alvo = 0;
    if (b && b.falta < (pre ? 0.42 : 0)) {
      const W = b.forca * mult;
      if (W > INCLINA * 0.9) alvo = (-b.lado * (W - INCLINA * 0.9)) / G;
    }
    const lado = inclinar(j, ventoEm(j.rajadas, j.tc) * mult, alvo);
    // andar: não com o corpo muito torto, não entrar no lençol com vento perto, não na ponta do gato
    let andar = Math.abs(j.th) < 0.5;
    const prox = c.panos.find((p) => p.tipo === 'lencol' && p.x - p.w / 2 - 0.15 > j.x - 0.01);
    if (prox && !pano && prox.x - prox.w / 2 - 0.15 - j.x < 0.35) {
      const logoDepois = !b && j.tc - fimUltima < 0.8 && j.tc - fimUltima > 0.1;
      if (!logoDepois) andar = false;
    }
    if (pano && b && b.falta < 1) andar = Math.abs(j.th) < 0.5; // já dentro: sai logo
    if (c.gato && j.x < c.L - ZONA_GATO && c.L - ZONA_GATO - j.x < 0.35) {
      const g = gato(j);
      const tempo = (ZONA_GATO + 0.15) / ANDA + 0.25;
      if (!(g.fase === 'espera' && g.proximo - j.tc > tempo) && !(g.fase === 'bote' && g.p > 0.95)) andar = false;
    }
    return { lado, andar };
  };
}

/** Só reage: inclina contra o lado para onde está pendendo, e anda sempre. */
const reage = (j: Jogo): Entrada => ({ lado: j.th > 0.04 ? -1 : j.th < -0.04 ? 1 : 0, andar: true });

/** Gente de verdade: decide com o que viu um pouco antes (atraso de n quadros). */
function atrasado(bot: (j: Jogo) => Entrada, n: number) {
  const fila: Entrada[] = [];
  return (j: Jogo): Entrada => {
    fila.push(bot(j));
    return fila.length > n ? fila.shift()! : { lado: 0, andar: false };
  };
}

function rodar(semente: number, bot: (j: Jogo) => Entrada, max = 240) {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * max && !j.fim; k++) j = passo(j, bot(j), DT);
  return j;
}

describe('O Varal do Vento', () => {
  it('quem lê a bandeira e espera o lençol e o gato atravessa os quatro varais (várias noites)', () => {
    let vidas = 0;
    let tempo = 0;
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, esperto());
      expect(j.fim).toBe('ganhou');
      vidas += j.vidas;
      tempo += j.t;
    }
    expect(vidas).toBeGreaterThanOrEqual(12 * VIDAS - 2);
    // uma travessia leva perto de um minuto
    expect(tempo / 12).toBeGreaterThan(35);
    expect(tempo / 12).toBeLessThan(110);
  });

  it('dá para jogar com o atraso de gente de verdade (0,18 s)', () => {
    let ganhou = 0;
    for (let s = 1; s <= 12; s++) if (rodar(s, atrasado(esperto(), 11)).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(9);
  });

  it('nem o melhor reflexo basta: sem pender contra o vento ANTES, perde corações (e quase sempre o jogo)', () => {
    let perdeu = 0;
    let vidas = 0;
    for (let s = 1; s <= 12; s++) {
      const j = rodar(s, esperto(false));
      if (j.fim === 'perdeu') perdeu++;
      vidas += Math.max(0, j.vidas);
    }
    expect(perdeu).toBeGreaterThanOrEqual(6);
    expect(vidas).toBeLessThanOrEqual(12);
  });

  it('só reagir ao balanço (sem olhar a bandeira) não aguenta as rajadas fortes', () => {
    for (let s = 1; s <= 8; s++) expect(rodar(s, reage).fim).toBe('perdeu');
  });

  it('não fazer nada: o balancinho derruba', () => {
    for (let s = 1; s <= 3; s++) expect(rodar(s, () => ({ lado: 0, andar: false })).fim).toBe('perdeu');
  });

  it('apertar sem parar (esquerda e direita trocando) cai', () => {
    for (let s = 1; s <= 4; s++) {
      let k = 0;
      expect(rodar(s, () => ({ lado: Math.floor(k++ / 12) % 2 ? 1 : -1, andar: true })).fim).toBe('perdeu');
    }
  });

  it('a bandeira avisa antes, e cada noite tem outros ventos', () => {
    const a = novoJogo(1);
    const b = novoJogo(2);
    expect(a.rajadas[0]!.t).not.toBe(b.rajadas[0]!.t);
    const r = a.rajadas[0]!;
    expect(bandeira({ rajadas: a.rajadas, tc: r.t - 2 })).toBeNull();
    expect(bandeira({ rajadas: a.rajadas, tc: r.t - 1 })?.lado).toBe(r.lado);
  });

  it('o gato derruba quem está na ponta na hora do bote', () => {
    let j = novoJogo(5);
    // pula direto para o último varal
    while (j.corda < 3) j = passo({ ...j, x: cordaAtual(j).L - 0.001, th: 0, w: 0 }, { lado: 0, andar: true }, DT);
    const c = cordaAtual(j);
    expect(c.gato).toBe(true);
    j = { ...j, x: c.L - 0.5, tc: j.botes[0]! - 0.01, rajadas: [] };
    const v = j.vidas;
    j = passo(j, { lado: 0, andar: false }, DT);
    expect(j.vidas).toBe(v - 1);
  });
});
