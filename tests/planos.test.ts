import { describe, expect, it } from 'vitest';
import { executar, guardaEm, montarRodada, PARTES, solucoes, type Plano, type Rodada } from '@/game/historia/minigames/planos';

describe('Mesa do Estrategista: o plano na linha do tempo', () => {
  it('toda parte sorteada tem solução, poucas, e o jeito óbvio falha', () => {
    for (let n = 0; n < PARTES; n++)
      for (let s = 1; s <= 30; s++) {
        const r = montarRodada(n, s);
        const sol = solucoes(r);
        expect(sol.length).toBeGreaterThan(0);
        expect(sol.length).toBeLessThanOrEqual(4);
        const obvio: Plano = Array.from({ length: r.vagas }, (_, k) => r.ferramentas[k] ?? null);
        expect(executar(r, obvio).ok).toBe(false);
      }
  });
  it('a ronda muda de uma noite para outra', () => {
    const rondas = new Set(Array.from({ length: 10 }, (_, s) => montarRodada(1, s + 1).guarda.join(',')));
    expect(rondas.size).toBeGreaterThan(4);
  });
  it('agir onde o guarda está naquela vaga: pego', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: ['deposito', null, null, null] };
    const res = executar(r, ['chave', 'gota', 'saco', null]);
    expect(res.ok).toBe(false);
    expect(res.passos[0]!.falha).toBe('guarda');
    expect(executar(r, [null, 'chave', 'gota', 'saco']).ok).toBe(true);
  });
  it('carvão antes da chave: trancado; antes do balde: as lanternas veem', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: [null, null, null, null] };
    expect(executar(r, ['saco', 'chave', 'gota', null]).passos[0]!.falha).toBe('trancado');
    expect(executar(r, ['chave', 'saco', 'gota', null]).passos[1]!.falha).toBe('luz');
  });
  it('avisar o Marco antes do carvão a bordo: cedo demais', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 5, guarda: [null, null, null, null, null] };
    expect(executar(r, ['chave', 'gota', 'ave', 'saco', null]).passos[2]!.falha).toBe('cedo');
  });
  it('o barril tira o guarda do guincho na vaga seguinte; a corrente só depois do leme amarrado', () => {
    const r: Rodada = { ferramentas: ['barril', 'corrente', 'corda', 'ave'], vagas: 5, guarda: ['guincho', 'guincho', 'guincho', 'guincho', 'guincho'] };
    const plano: Plano = ['corda', 'barril', 'corrente', 'ave', null];
    expect(guardaEm(r, plano, 2)).toBeNull();
    expect(guardaEm(r, plano, 3)).toBe('guincho');
    expect(executar(r, plano).ok).toBe(true);
    expect(executar(r, ['corda', 'corrente', 'barril', 'ave', null]).passos[1]!.falha).toBe('guarda');
    expect(executar(r, ['barril', 'corrente', 'corda', 'ave', null]).passos[1]!.falha).toBe('cedo');
  });
  it('falta ferramenta na linha: o plano não fecha', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: [null, null, null, null] };
    expect(executar(r, ['chave', 'gota', null, null]).ok).toBe(false);
  });
});
