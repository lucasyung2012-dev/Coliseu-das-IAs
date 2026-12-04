import { describe, expect, test } from 'vitest';
import {
  anguloDoHeroi as anguloDoHeroiTeste,
  barcoDoHeroi,
  estadoDoBarco,
  marcaAcesa,
  naPrancha,
  norm,
  novoJogo,
  N_ANEIS,
  podeEntrar,
  passo,
  pousaria,
  sortearAneis,
  type Entrada,
  type Jogo,
} from '@/game/historia/minigames/naumaquia';

const DT = 1 / 30;
const nada: Entrada = { andar: 0, dentro: false, fora: false };
const SEMENTES = [1, 2, 3, 7, 42, 99, 1234, 98765];
const LIMITE = 30 * 150;

/** Roda um robô até acabar (ou o tempo acabar). */
function jogar(semente: number, robo: (j: Jogo, n: number) => Entrada): Jogo {
  let j = novoJogo(semente);
  for (let n = 0; n < LIMITE && !j.fim; n++) j = passo(j, robo(j, n), DT);
  return j;
}

/** Simula andando para um lado e diz em quantos quadros dá para pular com segurança (ou Infinity). */
function quandoDa(j: Jogo, andar: number, para: number): number {
  let s = j;
  for (let n = 0; n < 36; n++) {
    if (pousaria(s, para)) return n;
    s = passo(s, { ...nada, andar }, DT);
    if (s.anel !== j.anel || s.fim) return Infinity;
  }
  return Infinity;
}

/** O atento: olha os barcos chegando, pula quando o barco vai estar lá, sai do barco que borbulha. */
const atento = (j: Jogo): Entrada => {
  if (j.pulo) return nada;
  if (pousaria(j)) return { ...nada, dentro: true };
  const meu = barcoDoHeroi(j);
  const perigo = meu && estadoDoBarco(meu, j.t) !== 'boia';
  if (perigo && pousaria(j, j.anel - 1, 4, 0.6)) return { ...nada, fora: true };
  // anda para o lado em que o próximo barco chega antes (ou fica parado)
  const opcoes = [0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel + 1) }));
  if (perigo) opcoes.push(...[0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel - 1) + 2 })));
  opcoes.sort((x, y) => x.n - y.n);
  return { ...nada, andar: opcoes[0]!.n < Infinity ? opcoes[0]!.a : 0 };
};

/** Um jogador de verdade: antecipa o barco, mas pula com um atraso de até 0,35 s; nota o barco borbulhando meio segundo depois. */
function humano(sem: number): Jogo {
  let r = sem * 31 + 7;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let j = novoJogo(sem);
  let pend: { at: number; e: Entrada } | null = null;
  let viuAviso = -1;
  for (let n = 0; n < 30 * 180 && !j.fim; n++) {
    let e = nada;
    if (pend && j.t >= pend.at) {
      e = pend.e;
      pend = null;
    } else if (!pend && !j.pulo) {
      const meu = barcoDoHeroi(j);
      const avisa = meu && estadoDoBarco(meu, j.t) !== 'boia';
      if (avisa && viuAviso < 0) viuAviso = j.t;
      if (!avisa) viuAviso = -1;
      const notou = avisa && j.t - viuAviso > 0.5;
      const atraso = Math.max(0, (rnd() - 0.5) * 0.7);
      if (pousaria(j, j.anel + 1, 6, 1.6)) pend = { at: j.t + atraso, e: { ...nada, dentro: true } };
      else if (notou && pousaria(j, j.anel - 1, 6, 0.8)) pend = { at: j.t + atraso, e: { ...nada, fora: true } };
      else {
        const opcoes = [0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel + 1) }));
        if (notou) opcoes.push(...[0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel - 1) + 2 })));
        opcoes.sort((x, y) => x.n - y.n);
        e = { ...nada, andar: opcoes[0]!.n < Infinity ? opcoes[0]!.a : 0 };
      }
    }
    j = passo(j, e, DT);
  }
  return j;
}


/**
 * O jogador comum (o do autor): erra o momento do pulo para os dois lados (adiantado ou atrasado
 * até `erro` segundos), nota o barco borbulhando meio segundo depois e anda até o barco que chega.
 */
function comum(sem: number, erro = 0.2): Jogo {
  let r = (sem * 7919 + 13) % 2147483646 + 1;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let j = novoJogo(sem * 104729);
  let desvio = (rnd() * 2 - 1) * erro;
  let viuAviso = -1;
  for (let n = 0; n < 30 * 240 && !j.fim; n++) {
    let e = nada;
    if (!j.pulo && j.t >= j.imuneAte) {
      const meu = barcoDoHeroi(j);
      const avisa = meu && estadoDoBarco(meu, j.t) !== 'boia';
      if (avisa && viuAviso < 0) viuAviso = j.t;
      if (!avisa) viuAviso = -1;
      const notou = avisa && j.t - viuAviso > 0.5;
      // o que ele acha que vai acontecer (com o erro de julgamento deste pulo)
      const visto = { ...j, t: j.t + desvio };
      if (pousaria(visto, j.anel + 1, 4, 0.8)) {
        e = { ...nada, dentro: true };
        desvio = (rnd() * 2 - 1) * erro;
      } else if ((notou || (j.anel >= 0 && !podeEntrar(j))) && j.anel >= 0 && pousaria(visto, j.anel - 1, 4, 0.8)) {
        e = { ...nada, fora: true };
        desvio = (rnd() * 2 - 1) * erro;
      } else if (n % 6 === 0) {
        const opcoes = [0, -1, 1].map((a) => ({ a, n: quandoDa(j, a, j.anel + 1) }));
        opcoes.sort((x, y) => x.n - y.n);
        e = { ...nada, andar: opcoes[0]!.n < Infinity ? opcoes[0]!.a : 0 };
      }
    }
    j = passo(j, e, DT);
  }
  return j;
}

describe('os anéis da naumaquia', () => {
  test('o jogador comum (erra o pulo em até 0,2 s para os dois lados) chega em até 3 tentativas', () => {
    const jogadores = 40;
    let chegaram = 0;
    let vitorias = 0;
    for (let p = 0; p < jogadores; p++) {
      let ok = false;
      for (let tent = 0; tent < 3; tent++) {
        const v = comum(p * 3 + tent + 1).fim === 'chegou';
        if (v) vitorias++;
        if (v && !ok) ok = true;
      }
      if (ok) chegaram++;
    }
    expect(vitorias / (jogadores * 3)).toBeGreaterThan(0.4);
    expect(chegaram / jogadores).toBeGreaterThanOrEqual(0.8);
  });

  test('um jogador atento (antecipa, mas com atraso e erro) chega quase sempre', () => {
    let v = 0;
    for (let s = 1; s <= 30; s++) if (humano(s).fim === 'chegou') v++;
    expect(v).toBeGreaterThanOrEqual(24);
  });
  test('cada tentativa é outra arena', () => {
    const a = sortearAneis(1);
    const b = sortearAneis(2);
    expect(a.map((x) => x.vel)).not.toEqual(b.map((x) => x.vel));
    expect(a.map((x) => x.barcos.length + ':' + Math.round(x.barcos[0]!.a0))).not.toEqual(b.map((x) => x.barcos.length + ':' + Math.round(x.barcos[0]!.a0)));
  });

  test('barcos de todos os anéis afundam (e borbulham antes)', () => {
    const aneis = sortearAneis(5);
    for (const anel of aneis) {
      const estados = new Set<string>();
      for (const b of anel.barcos) for (let t = 0; t < 60; t += 0.1) estados.add(estadoDoBarco(b, t));
      expect([...estados].sort()).toEqual(['afundado', 'avisa', 'boia']);
    }
  });

  test('quem lê os barcos chegando chega ao barco do campeão', () => {
    let ganhou = 0;
    for (const s of SEMENTES) if (jogar(s, atento).fim === 'chegou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(7);
  });

  test('quem pula só porque a marca acendeu cai na água', () => {
    let ganhou = 0;
    for (const s of SEMENTES) {
      const j = jogar(s, (j) => {
        if (j.pulo) return nada;
        const meu = barcoDoHeroi(j);
        if (meu && estadoDoBarco(meu, j.t) === 'avisa') return { ...nada, fora: true };
        return marcaAcesa(j) ? { ...nada, dentro: true } : nada;
      });
      if (j.fim === 'chegou') ganhou++;
    }
    expect(ganhou).toBeLessThanOrEqual(1);
  });

  test('apertar pular sem parar cai na água', () => {
    let ganhou = 0;
    for (const s of SEMENTES) if (jogar(s, () => ({ ...nada, dentro: true })).fim === 'chegou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(1);
  });

  test('pular num ritmo fixo cai na água', () => {
    let ganhou = 0;
    for (const s of SEMENTES) if (jogar(s, (_j, n) => (n % 40 === 0 ? { ...nada, dentro: true } : nada)).fim === 'chegou') ganhou++;
    expect(ganhou).toBeLessThanOrEqual(1);
  });

  test('é uma travessia longa: nem o atento chega em menos de 10 s, e o jogador de verdade leva quase um minuto', () => {
    // (o barco da bandeira do 1º anel já vem chegando: o atento não espera meia volta no começo)
    const ts = SEMENTES.map((s) => jogar(s, atento)).filter((j) => j.fim === 'chegou').map((j) => j.t);
    expect(Math.min(...ts)).toBeGreaterThan(10);
    const hs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => humano(s)).filter((j) => j.fim === 'chegou').map((j) => j.t).sort((a, b) => a - b);
    expect(hs[Math.floor(hs.length / 2)]!).toBeGreaterThan(30);
  });

  test('o barco da bandeira do 1º anel já vem chegando: ninguém espera meia volta no começo', () => {
    for (let s = 1; s <= 30; s++) {
      const j = novoJogo(s * 101);
      const a = j.aneis[0]!;
      const b = a.barcos.find((x) => x.bandeira)!;
      // quantos graus faltam para o meio do barco chegar em você (a 90), andando a favor do anel
      const falta = norm((90 - (b.a0 + b.tam / 2)) * Math.sign(a.vel));
      expect(falta).toBeGreaterThanOrEqual(39);
      expect(falta).toBeLessThanOrEqual(101);
    }
  });

  test('sem pisar no barco da bandeira, não dá para pular para o próximo anel', () => {
    let j = novoJogo(11);
    const b = j.aneis[0]!.barcos.findIndex((x) => !x.bandeira);
    j = { ...j, anel: 0, barco: { i: b, dentro: 10 }, melhor: -1 };
    expect(podeEntrar(j)).toBe(false);
    j = passo(j, { ...nada, dentro: true }, DT);
    expect(j.pulo).toBe(null);
    expect(j.avisos.some((a) => a.tipo === 'trancado')).toBe(true);
    expect(pousaria(j)).toBe(false);
  });

  test('o ponto de controle: caindo, você volta para o último anel tomado (não para a beira)', () => {
    let j = novoJogo(12);
    const fb = j.aneis[1]!.barcos.findIndex((x) => x.bandeira);
    j = { ...j, anel: 1, barco: { i: fb, dentro: 8 }, melhor: 1 };
    // pula para o anel 2 onde não tem barco nenhum
    while (pousaria(j, 2, -20, 0) || !podeEntrar(j)) j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 30 && j.vidas === 3; k++) j = passo(j, nada, DT);
    expect(j.vidas).toBe(2);
    expect(j.anel).toBe(1);
  });

  test('o barco do campeão só se sobe pela prancha', () => {
    let j = novoJogo(13);
    j = { ...j, anel: N_ANEIS - 1, barco: { i: 0, dentro: 5 }, melhor: N_ANEIS - 1 };
    // espera a prancha ficar bem longe e pula
    while (estadoDoBarco(j.aneis[N_ANEIS - 1]!.barcos[0]!, j.t) !== 'boia' || naPrancha(anguloDoHeroiTeste(j), j.t + 0.5, -40)) j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 20; k++) j = passo(j, nada, DT);
    expect(j.fim).not.toBe('chegou');
    expect(j.vidas).toBe(2);
  });

  test('pular na água custa uma chance e volta para a beira', () => {
    let j = novoJogo(3);
    while (marcaAcesa(j)) j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, nada, DT);
    expect(j.vidas).toBe(2);
    expect(j.anel).toBe(-1);
  });
});
