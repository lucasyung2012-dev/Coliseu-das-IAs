import { describe, expect, it } from 'vitest';
import { automatico, ENTRADAS, novoJogo, passo, type Entrada, type Jogo } from '@/game/historia/minigames/trio';

const DT = 1 / 30;
const todos = (j: Jogo): Entrada => ({ escudo: false, armadilha: false, clarao: false, ...automatico(j, 0), ...automatico(j, 1), ...automatico(j, 2) });

describe('A muralha de palha', () => {
  it('são 30 bonecos, 10 por faixa', () => {
    expect(ENTRADAS.length).toBe(30);
    for (const f of [0, 1, 2]) expect(ENTRADAS.filter((e) => e.faixa === f).length).toBe(10);
  });
  it('jogando bem as três faixas, nenhum passa', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, todos(j), DT);
    expect(j.fim).toBe('ganhou');
    expect(j.muros).toEqual([3, 3, 3]);
    expect(j.derrubados).toBe(30);
  });
  it('largando uma faixa, a muralha cai', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...todos(j), clarao: false }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('apertar a armadilha sem parar não funciona (ela precisa armar de novo)', () => {
    let j = novoJogo();
    for (let k = 0; k < 30 * 120 && !j.fim; k++) j = passo(j, { ...todos(j), armadilha: k % 2 === 0 }, DT);
    expect(j.muros[1]).toBeLessThan(3);
  });
});
