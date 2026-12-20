import { describe, expect, it } from 'vitest';
import { cartasDaEscolha, ESCOLHAS_BARALHO, lerPlacar, nomeDaEscolha, PLACAR_VAZIO, salvarPlacar, somarResultado } from '@/game/duelo/doisJogadores';
import { baralhoInicial, ESTILOS, TAMANHO_BARALHO } from '@/game/duelo/motor';

function armazem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

describe('Duelo de 2 jogadores: escolha justa e placar da sessão', () => {
  it('os dois jogadores têm as mesmas escolhas de baralho, todas com 8 cartas', () => {
    expect(ESCOLHAS_BARALHO).toContain('salvo');
    for (const e of ESCOLHAS_BARALHO) {
      const cartas = cartasDaEscolha(e, null, 'claude');
      expect(cartas).toHaveLength(TAMANHO_BARALHO);
      expect(new Set(cartas).size).toBe(TAMANHO_BARALHO);
      expect(nomeDaEscolha(e).length).toBeGreaterThan(0);
    }
  });

  it('"montado na Sala" usa o baralho salvo; sem baralho salvo, o inicial da IA', () => {
    const salvo = [...ESTILOS.artilharia.cartas];
    expect(cartasDaEscolha('salvo', salvo, 'chatgpt')).toEqual(salvo);
    expect(cartasDaEscolha('salvo', ['lixo'], 'chatgpt')).toEqual(baralhoInicial('chatgpt'));
    expect(cartasDaEscolha('muralha', salvo, 'chatgpt')).toEqual(ESTILOS.muralha.cartas);
  });

  it('o placar soma vitórias de cada um e empates, e se guarda na sessão', () => {
    let p = somarResultado(PLACAR_VAZIO, 'eu');
    p = somarResultado(p, 'rival');
    p = somarResultado(p, 'eu');
    p = somarResultado(p, null);
    expect(p).toEqual({ j1: 2, j2: 1, empates: 1 });
    const a = armazem();
    salvarPlacar(p, a);
    expect(lerPlacar(a)).toEqual(p);
  });

  it('placar estragado ou vazio volta a zero', () => {
    const a = armazem();
    expect(lerPlacar(a)).toEqual(PLACAR_VAZIO);
    a.setItem('coliseu.duelo2j.placar', '{oops');
    expect(lerPlacar(a)).toEqual(PLACAR_VAZIO);
    a.setItem('coliseu.duelo2j.placar', JSON.stringify({ j1: -3, j2: 'x', empates: 2.7 }));
    expect(lerPlacar(a)).toEqual({ j1: 0, j2: 0, empates: 2 });
  });
});
