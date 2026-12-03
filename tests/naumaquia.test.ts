import { describe, expect, test } from 'vitest';
import {
  barcoDoHeroi,
  estadoDoBarco,
  marcaAcesa,
  novoJogo,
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

describe('os anéis da naumaquia', () => {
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

  test('pular na água custa uma chance e volta para a beira', () => {
    let j = novoJogo(3);
    while (marcaAcesa(j)) j = passo(j, nada, DT);
    j = passo(j, { ...nada, dentro: true }, DT);
    for (let k = 0; k < 30; k++) j = passo(j, nada, DT);
    expect(j.vidas).toBe(2);
    expect(j.anel).toBe(-1);
  });
});
