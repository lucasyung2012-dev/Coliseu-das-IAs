import { describe, expect, it } from 'vitest';
import { BOM, ERROS, ESCONDE_DESDE, N_FRASES, conferir, escondida, montarFrases, novoJogo, passo, pontoDeControle, tempos, type Jogo } from '@/game/historia/minigames/forja';

const DT = 1 / 60;
function rodar(decide: (j: Jogo) => boolean, semente = 1): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * 300 && !j.fim; k++) j = passo(j, decide(j), DT);
  return j;
}

describe('Martelo a Dois', () => {
  it('quem martela igual ao Brutus endireita a armadura toda (qualquer sorteio)', () => {
    for (const s of [1, 2, 3, 99]) {
      const j = rodar((j) => tempos(j.rodada, j.frases).suas.some((x) => j.t < x && j.t + DT >= x), s);
      expect(j.fim).toBe('ganhou');
      expect(j.erros).toBe(0);
      expect(j.retas).toBe(N_FRASES);
    }
  });

  it('quem não martela esfria o ferro', () => {
    const j = rodar(() => false);
    expect(j.fim).toBe('perdeu');
    expect(j.erros).toBe(ERROS);
  });

  it('martelar sem parar, ou em toda batida, não serve', () => {
    let k = 0;
    expect(rodar(() => ++k % 6 === 0).fim).toBe('perdeu');
    // em toda batida (e meia batida) da sua vez: sobra martelada
    const todaBatida = (meia: boolean) => (j: Jogo) => {
      const tp = tempos(j.rodada, j.frases);
      if (j.t < tp.vez - BOM) return false;
      const passo = meia ? tp.batida / 2 : tp.batida;
      const b = (j.t - tp.vez) / passo;
      return Math.floor(b + DT / passo) > Math.floor(b) || (j.t <= tp.vez && j.t + DT > tp.vez);
    };
    expect(rodar(todaBatida(false)).fim).toBe('perdeu');
    expect(rodar(todaBatida(true)).fim).toBe('perdeu');
  });

  it('o erro diz o que foi: a mais, faltando ou fora do tempo', () => {
    expect(conferir([1, 2], [1, 1.5, 2]).erro).toBe('mais');
    expect(conferir([1, 2], [1]).erro).toBe('menos');
    expect(conferir([1, 2], [1, 2.4]).erro).toBe('tempo');
    expect(conferir([1, 2], [1, 2.05]).erro).toBe(null);
  });

  it('um jogador de verdade (erra o tempo em até 0,09 s) endireita a armadura na maioria dos sorteios', () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) {
      let r = s * 733 + 1;
      const sorte = () => ((r = (r * 9301 + 49297) % 233280), r / 233280);
      // cada marca vira uma martelada com um errinho de tempo
      const planos = new Map<string, number[]>();
      const j = rodar((j) => {
        const tp = tempos(j.rodada, j.frases);
        const chave = `${j.rodada.frase}-${j.rodada.inicio}`;
        if (!planos.has(chave)) planos.set(chave, tp.suas.map((x) => x + (sorte() * 2 - 1) * 0.09));
        return planos.get(chave)!.some((x) => j.t < x && j.t + DT >= x);
      }, s);
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(17);
  });

  it('martelada a mais deixa torto', () => {
    expect(conferir([1, 2], [1, 1.5, 2]).certo).toBe(false);
    expect(conferir([1, 2], [1 + BOM * 0.8, 2 - BOM * 0.5]).certo).toBe(true);
    expect(conferir([1, 2], [1]).certo).toBe(false);
  });

  it('cada tentativa sorteia as frases; o andamento sobe e as marcas somem nas últimas', () => {
    expect(montarFrases(1)).toEqual(montarFrases(1));
    expect(montarFrases(1)).not.toEqual(montarFrases(2));
    const f = montarFrases(4);
    for (let k = 1; k < f.length; k++) expect(f[k]!.bpm).toBeGreaterThan(f[k - 1]!.bpm);
    expect(f[f.length - 1]!.batidas.length).toBeGreaterThan(f[0]!.batidas.length);
    const j = novoJogo(1);
    expect(escondida(j)).toBe(false);
    expect(escondida({ ...j, rodada: { ...j.rodada, frase: ESCONDE_DESDE } })).toBe(true);
  });

  it('martelar durante a vez do Brutus não conta', () => {
    let j = novoJogo(1);
    const tp = tempos(j.rodada, j.frases);
    while (j.t < tp.brutus[1]!) j = passo(j, false, DT);
    j = passo(j, true, DT);
    expect(j.batidas).toEqual([]);
  });

  it('na sua vez cada batida inteira dá um tique (a marcação nunca some)', () => {
    let j = novoJogo(5, ESCONDE_DESDE);
    const tp = tempos(j.rodada, j.frases);
    let tiques = 0;
    while (j.t < tp.fim) {
      j = passo(j, false, DT);
      tiques += j.avisos.filter((a) => a.tipo === 'tique' && a.t === j.t).length;
    }
    expect(tiques).toBe(Math.floor(tp.ultima) + 1);
  });

  it('perder nas frases escondidas recomeça da 4ª frase (ponto de controle)', () => {
    const j = novoJogo(3);
    expect(pontoDeControle(j)).toBe(0);
    expect(pontoDeControle({ ...j, retas: ESCONDE_DESDE + 1 })).toBe(ESCONDE_DESDE);
    const n = novoJogo(3, ESCONDE_DESDE);
    expect(n.retas).toBe(ESCONDE_DESDE);
    expect(n.rodada.frase).toBe(ESCONDE_DESDE);
    expect(escondida(n)).toBe(true);
  });
});
