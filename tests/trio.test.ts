import { describe, expect, it } from 'vitest';
import { automatico, ENTRADAS, gerarEntradas, novoJogo, passo, type Entrada, type Jogo } from '@/game/historia/minigames/trio';

const DT = 1 / 30;
const todos = (j: Jogo): Entrada => ({ escudo: false, armadilha: false, clarao: false, ...automatico(j, 0), ...automatico(j, 1), ...automatico(j, 2) });

describe('A muralha de palha', () => {
  it('são 30 bonecos, 10 por faixa', () => {
    expect(ENTRADAS.length).toBe(30);
    for (const f of [0, 1, 2]) expect(ENTRADAS.filter((e) => e.faixa === f).length).toBe(10);
  });
  it('jogando bem as três faixas, nenhum passa (em qualquer sorteio)', () => {
    for (let s = 1; s <= 40; s++) {
      let j = novoJogo(s);
      for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, todos(j), DT);
      expect(j.fim).toBe('ganhou');
      expect(j.muros).toEqual([3, 3, 3]);
      expect(j.derrubados).toBe(30);
    }
  });
  it('cada tentativa sorteia outra muralha (10 por faixa, nunca 3 seguidos na mesma), começando logo', () => {
    const a = gerarEntradas(7);
    const b = gerarEntradas(8);
    expect(a.map((e) => e.faixa).join()).not.toBe(b.map((e) => e.faixa).join());
    for (const s of [1, 2, 3, 4, 5]) {
      const e = gerarEntradas(s);
      for (const f of [0, 1, 2]) expect(e.filter((x) => x.faixa === f).length).toBe(10);
      for (let k = 2; k < e.length; k++) expect(e[k]!.faixa === e[k - 1]!.faixa && e[k]!.faixa === e[k - 2]!.faixa).toBe(false);
      expect(e[2]!.t).toBeLessThan(4);
    }
  });
  it('largando uma faixa, a muralha cai', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...todos(j), clarao: false }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('apertar a armadilha sem parar não funciona (ela precisa armar de novo)', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...todos(j), armadilha: k % 2 === 0 }, DT);
    expect(j.muros[1]).toBeLessThan(3);
  });
  it('apertar S e D sem parar (a cada 0,25 s) perde: errar enrosca a armadilha e cansa o Helios', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...automatico(j, 0), escudo: automatico(j, 0).escudo ?? false, armadilha: k % 8 === 0, clarao: k % 8 === 4 }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('segurar o escudo o tempo todo cansa o Cassius e a faixa de cima cai', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...todos(j), escudo: true }, DT);
    expect(j.fim).toBe('perdeu');
    expect(j.muros[0]).toBe(0);
  });
});
