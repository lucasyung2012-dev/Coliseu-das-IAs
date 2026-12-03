import { describe, expect, it } from 'vitest';
import { antesDaParte, apagadasEm, executar, feitosAoComecar, guardaEm, montarRodada, PARTES, solucoes, type Plano, type Rodada } from '@/game/historia/minigames/planos';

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
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: ['deposito', null, null, null], antes: antesDaParte(0) };
    const res = executar(r, ['chave', 'gota', 'saco', null]);
    expect(res.ok).toBe(false);
    expect(res.passos[0]!.falha).toBe('guarda');
    expect(executar(r, [null, 'chave', 'gota', 'saco']).ok).toBe(true);
  });
  it('carvão antes da chave: trancado; antes do balde: as lanternas veem', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: [null, null, null, null], antes: antesDaParte(0) };
    expect(executar(r, ['saco', 'chave', 'gota', null]).passos[0]!.falha).toBe('trancado');
    expect(executar(r, ['chave', 'saco', 'gota', null]).passos[1]!.falha).toBe('luz');
  });
  it('parte 2: o carvão antes do recado da Bússola: o porão está fechado (cedo)', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 5, guarda: [null, null, null, null, null], antes: antesDaParte(1) };
    expect(executar(r, ['chave', 'gota', 'saco', 'ave', null]).passos[2]!.falha).toBe('cedo');
    expect(executar(r, ['chave', 'gota', 'ave', 'saco', null]).ok).toBe(true);
    expect(executar(r, ['ave', 'chave', 'gota', 'saco', null]).ok).toBe(true);
  });
  it('o balde só apaga as lanternas por duas vagas (o acendedor volta)', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 5, guarda: [null, null, null, null, null], antes: antesDaParte(1) };
    expect(apagadasEm(['gota', 'chave', 'ave', 'saco', null], 2)).toBe(true);
    expect(apagadasEm(['gota', 'chave', 'ave', 'saco', null], 3)).toBe(false);
    expect(executar(r, ['gota', 'chave', 'ave', 'saco', null]).passos[3]!.falha).toBe('luz');
    expect(executar(r, ['chave', 'ave', 'gota', 'saco', null]).ok).toBe(true);
  });
  it('o carvão e a Bússola não ficam sempre por último (há vaga livre e ordens diferentes)', () => {
    const ultimos = new Set<string>();
    for (let s = 1; s <= 30; s++) {
      const r = montarRodada(1, s);
      for (const p of solucoes(r)) ultimos.add(String(p.findIndex((f) => f === 'saco')) + '/' + String(p.findIndex((f) => f === 'ave')));
    }
    expect(ultimos.size).toBeGreaterThan(4);
  });
  it('o barril tira o guarda do guincho na vaga seguinte; a corrente só depois do leme amarrado', () => {
    const r: Rodada = { ferramentas: ['barril', 'corrente', 'corda', 'ave'], vagas: 5, guarda: ['guincho', 'guincho', 'guincho', 'guincho', 'guincho'], antes: antesDaParte(2) };
    const plano: Plano = ['corda', 'barril', 'corrente', 'ave', null];
    expect(guardaEm(r, plano, 2)).toBeNull();
    expect(guardaEm(r, plano, 3)).toBe('guincho');
    expect(executar(r, plano).ok).toBe(true);
    expect(executar(r, ['corda', 'corrente', 'barril', 'ave', null]).passos[1]!.falha).toBe('guarda');
    expect(executar(r, ['barril', 'corrente', 'corda', 'ave', null]).passos[1]!.falha).toBe('cedo');
  });
  it('a gaivota também não pousa no Esperança com o guarda lá', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco', 'ave'], vagas: 6, guarda: ['esperanca', null, null, null, null, null], antes: antesDaParte(1) };
    expect(executar(r, ['ave', 'chave', 'gota', 'saco', null, null]).passos[0]!.falha).toBe('guarda');
    expect(executar(r, [null, 'ave', 'chave', 'gota', 'saco', null]).ok).toBe(true);
  });
  it('decorar um plano não serve: nenhum plano fixo resolve muitas noites, e a parte 3 varia', () => {
    for (let n = 0; n < PARTES; n++) {
      const conta = new Map<string, number>();
      const N = 120;
      for (let s = 1; s <= N; s++) for (const p of solucoes(montarRodada(n, s * 7 + 1))) conta.set(p.join(), (conta.get(p.join()) ?? 0) + 1);
      const maior = Math.max(...conta.values());
      expect(maior / N, `parte ${n + 1}`).toBeLessThan(n === 0 ? 0.5 : 0.45);
      expect(conta.size, `parte ${n + 1}`).toBeGreaterThanOrEqual(n === 0 ? 6 : 10);
    }
  });
  it('quem lê o mapa (guarda e fichas) resolve toda parte de primeira; o chute raramente', () => {
    // o "humano" monta a solução lendo tudo; o chute escolhe uma ordem que respeita as fichas mas ignora o guarda
    let chute = 0;
    for (let s = 1; s <= 60; s++)
      for (let n = 0; n < PARTES; n++) {
        const r = montarRodada(n, s);
        expect(executar(r, solucoes(r)[0]!).ok).toBe(true);
        const livres = solucoes({ ...r, guarda: r.guarda.map(() => null) });
        if (executar(r, livres[s % livres.length]!).ok) chute++;
      }
    expect(chute / (60 * PARTES)).toBeLessThan(0.15);
  });
  it('falta ferramenta na linha: o plano não fecha', () => {
    const r: Rodada = { ferramentas: ['chave', 'gota', 'saco'], vagas: 4, guarda: [null, null, null, null], antes: antesDaParte(0) };
    expect(executar(r, ['chave', 'gota', null, null]).ok).toBe(false);
  });
  it('cada parte começa com o mapa sem as próprias ferramentas feitas (a parte 2 refaz porta, lanternas e carvão)', () => {
    expect([...feitosAoComecar(0)]).toEqual([]);
    expect([...feitosAoComecar(1)]).toEqual([]);
    const p3 = feitosAoComecar(2);
    expect([...p3].sort()).toEqual(['chave', 'gota', 'saco']);
    for (let n = 0; n < PARTES; n++) for (const f of montarRodada(n, 5).ferramentas) expect(feitosAoComecar(n).has(f)).toBe(false);
  });
});
