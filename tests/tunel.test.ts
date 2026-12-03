import { describe, expect, it } from 'vitest';
import { DONO, DONOS, ESPERA_X, RECARGA, TEMPO_TRANCA, VIDAS, ZONA, daParaPassar, mostraTranca, novoJogo, passo, sabe, sortearFases, tocar, type Jogo, type Quem, type Vindo } from '@/game/historia/minigames/tunel';

const DT = 1 / 60;
type Escolha = (j: Jogo, perto: Vindo, depois: Vindo | undefined) => Quem;

/** Olha adiante: entre os que sabem a coisa mais perto, o que também sabe a seguinte. */
const adiante: Escolha = (_j, v, d) => DONOS[v.tipo].find((q) => d && sabe(q, d.tipo)) ?? DONOS[v.tipo][0]!;
/** Só olha a mais perto: chama o "de sempre" dela. */
const deSempre: Escolha = (_j, v) => DONO[v.tipo];
/** Só olha a mais perto e chama sempre o outro (o segundo que sabe). */
const oOutro: Escolha = (_j, v) => DONOS[v.tipo][DONOS[v.tipo].length - 1]!;

/**
 * Um jogador: troca `atraso` s (mais um erro de até `erro` s) depois que a coisa anterior passou, para quem
 * `escolha` mandar; na tranca, toca um desenho a cada `ritmo` s.
 */
function rodar(escolha: Escolha, semente = 1, { atraso = 0.25, erro = 0, ritmo = 0.4 } = {}): Jogo {
  let j = novoJogo(0, semente);
  let r = semente * 7919 + 3;
  const sorte = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
  let ultimo = 0;
  let meu = atraso;
  let espera = 0;
  for (let k = 0; k < 60 * 300 && !j.fim; k++) {
    if (j.resolvidos.some((x) => x.t > ultimo)) {
      ultimo = Math.max(...j.resolvidos.map((x) => x.t));
      meu = atraso + (sorte() - 0.5) * 2 * erro;
    }
    if (j.tranca) {
      espera += DT;
      if (j.t >= j.tranca.mostraAte && espera > ritmo) {
        j = tocar(j, j.plano[j.fase]!.tranca[j.tranca.feitos]!);
        espera = 0;
      }
    } else {
      const fila = [...j.vindo].sort((a, b) => a.x - b.x);
      const v = fila[0];
      if (v && !sabe(j.frente, v.tipo) && (j.esperando || j.t - ultimo >= meu) && j.t >= j.podeTrocarEm) j = tocar(j, escolha(j, v, fila[1]));
    }
    j = passo(j, DT);
  }
  return j;
}

describe('O Túnel das Três Trancas', () => {
  it('quem olha adiante passa as três trancas sem perder coração (várias tentativas)', () => {
    for (let s = 1; s <= 10; s++) {
      const j = rodar(adiante, s);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('gente atenta (troca 0,5 s depois, errando um pouco) ganha na maioria das tentativas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 40; s++) if (rodar(adiante, s, { atraso: 0.5, erro: 0.12, ritmo: 0.7 }).fim === 'ganhou') ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(36);
  });

  it('quem só troca para o dono da coisa mais perto perde (as armadilhas do Brutus)', () => {
    for (const [escolha, atraso] of [[deSempre, 0.25], [deSempre, 0.35], [oOutro, 0.3]] as const) {
      let ganhou = 0;
      for (let s = 1; s <= 40; s++) if (rodar(escolha, s, { atraso }).fim === 'ganhou') ganhou++;
      expect(ganhou).toBeLessThanOrEqual(8);
    }
  });

  it('toda sequência sorteada dá para passar trocando meio segundo depois', () => {
    for (let s = 1; s <= 60; s++) sortearFases(s).forEach((f, k) => expect(daParaPassar(f, k === 0 ? 'octavius' : 'cassius', 0.5)).toBe(true));
  });

  it('cada tentativa tem outra ordem e outra tranca; as fases 2 e 3 têm coisas de dois', () => {
    const vistos = new Set([1, 2, 3, 4, 5].map((s) => JSON.stringify(sortearFases(s).map((f) => [f.coisas.map((c) => c.tipo), f.tranca]))));
    expect(vistos.size).toBe(5);
    for (let s = 1; s <= 10; s++) {
      const [f1, f2, f3] = sortearFases(s);
      expect(f1!.coisas.some((c) => DONOS[c.tipo].length > 1)).toBe(false);
      expect(f2!.coisas.some((c) => c.tipo === 'morcego')).toBe(true);
      expect(f3!.coisas.some((c) => c.tipo === 'caixote')).toBe(true);
    }
  });

  it('a dica sabe quando foi a armadilha (coisa de dois e logo a de um deles)', () => {
    let j: Jogo = { ...novoJogo(1, 5), frente: 'helios', saiu: 99, vindo: [{ id: 150, tipo: 'rato', x: ZONA + 0.1 }], resolvidos: [{ id: 149, tipo: 'morcego', t: 0, certo: true, quem: 'helios' }] };
    j = passo(j, 1 / 60);
    expect(j.erro).toMatchObject({ tipo: 'errado', coisa: 'rato', armadilha: true });
    let k: Jogo = { ...novoJogo(1, 5), frente: 'helios', saiu: 99, vindo: [{ id: 150, tipo: 'rato', x: ZONA + 0.1 }], resolvidos: [] };
    k = passo(k, 1 / 60);
    expect(k.erro).toMatchObject({ tipo: 'errado', coisa: 'rato', armadilha: false });
  });

  it('trocar cansa: a segunda troca logo em seguida não sai', () => {
    let j = novoJogo(2, 1);
    j = tocar(j, 'octavius');
    expect(j.frente).toBe('octavius');
    j = passo(j, 0.3);
    j = tocar(j, 'helios');
    expect(j.frente).toBe('octavius');
    for (let k = 0; k < 60 * RECARGA; k++) j = passo(j, DT);
    j = tocar(j, 'helios');
    expect(j.frente).toBe('helios');
  });

  it('quem nunca troca perde (na última tranca, onde nada espera)', () => {
    let j = novoJogo(2);
    for (let k = 0; k < 60 * 60 && !j.fim; k++) j = passo(j, DT);
    expect(j.fim).toBe('perdeu');
  });

  it('quem troca sem parar perde', () => {
    let j = novoJogo(0, 3);
    const q: Quem[] = ['cassius', 'octavius', 'helios'];
    for (let k = 0; k < 60 * 200 && !j.fim; k++) {
      if (!j.tranca && k % 20 === 0) j = tocar(j, q[(k / 20) % 3]!);
      if (j.tranca && j.t >= j.tranca.mostraAte && k % 30 === 0) j = tocar(j, j.plano[j.fase]!.tranca[j.tranca.feitos]!);
      j = passo(j, DT);
    }
    expect(j.fim).toBe('perdeu');
  });

  it('a tranca: desenho errado começa de novo e custa um coração; a ampulheta também', () => {
    let j = novoJogo();
    j = { ...j, saiu: j.plano[0]!.coisas.length };
    j = passo(j, DT);
    expect(j.tranca).not.toBeNull();
    j = tocar(j, j.plano[0]!.tranca[0]!);
    expect(j.tranca!.feitos).toBe(0);
    for (let k = 0; k < 60 * (mostraTranca(0) + 0.05); k++) j = passo(j, DT);
    j = tocar(j, j.plano[0]!.tranca[0]!);
    expect(j.tranca!.feitos).toBe(1);
    j = tocar(j, (['cassius', 'octavius', 'helios'] as const).find((q) => q !== j.plano[0]!.tranca[1])!);
    expect(j.tranca!.feitos).toBe(0);
    expect(j.vidas).toBe(VIDAS - 1);
    expect(j.erro).toEqual({ tipo: 'tranca-errada' });
    for (let k = 0; k < 60 * (mostraTranca(0) + TEMPO_TRANCA + 0.1); k++) j = passo(j, DT);
    expect(j.vidas).toBe(VIDAS - 2);
    expect(j.erro).toEqual({ tipo: 'tranca-tempo' });
  });

  it('abrir a tranca devolve um coração e começa a próxima fase', () => {
    const j0 = novoJogo();
    let j = { ...j0, vidas: 2, saiu: j0.plano[0]!.coisas.length };
    j = passo(j, DT);
    for (let k = 0; k < 60 * (mostraTranca(0) + 0.05); k++) j = passo(j, DT);
    for (const q of j.plano[0]!.tranca) j = tocar(j, q);
    expect(j.fase).toBe(1);
    expect(j.vidas).toBe(3);
  });

  it('a primeira pedra espera parada até você trocar para o Cassius (ensina jogando)', () => {
    let j = novoJogo();
    expect(j.frente).not.toBe('cassius');
    for (let k = 0; k < 60 * 12; k++) j = passo(j, DT);
    expect(j.vidas).toBe(VIDAS);
    expect(j.esperando).toBe('cassius');
    expect(j.vindo[0]!.x).toBeLessThanOrEqual(ESPERA_X);
    j = tocar(j, 'cassius');
    let segurou = false;
    for (let k = 0; k < 60 * 2; k++) {
      j = passo(j, DT);
      segurou ||= j.resolvidos.some((r) => r.id === 0 && r.certo);
    }
    expect(segurou).toBe(true);
  });
});
