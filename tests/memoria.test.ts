import { describe, expect, it } from 'vitest';
import { FINTAS, GOLPES, MODOS, TAMANHOS, VIDAS, montar, mostrando, novoJogo, passo, reais, resposta, tempoToque, type Golpe, type Jogo } from '@/game/historia/minigames/memoria';

const DT = 1 / 60;
function rodar(decide: (j: Jogo, k: number) => Golpe | null, semente = 1): Jogo {
  let j = novoJogo(semente);
  for (let k = 0; k < 60 * 300 && !j.fim; k++) j = passo(j, decide(j, k), DT);
  return j;
}

describe('A Memória dos Golpes', () => {
  it('as sequências têm o tamanho certo, nunca 3 iguais seguidos e as fintas certas', () => {
    for (const s of [1, 2, 3, 50, 777]) {
      montar(s).forEach((l, r) => {
        const v = reais(l);
        expect(v).toHaveLength(TAMANHOS[r]!);
        expect(l.filter((x) => x.finta)).toHaveLength(FINTAS[r]!);
        expect(l[0]!.finta || l[l.length - 1]!.finta).toBe(false);
        for (let k = 2; k < v.length; k++) expect(v[k] === v[k - 1] && v[k] === v[k - 2]).toBe(false);
      });
    }
  });

  it('cada tentativa sorteia outras sequências (a mesma semente repete)', () => {
    expect(montar(1)).toEqual(montar(1));
    expect(montar(1)).not.toEqual(montar(2));
  });

  it('quem repete certo (e ignora as fintas) passa as cinco rodadas sem errar', () => {
    for (const s of [1, 2, 3, 4]) {
      const j = rodar((j, k) => (j.etapa === 'vez' && k % 30 === 0 ? resposta(j.sequencias[j.rodada]!, j.rodada)[j.resposta.length]! : null), s);
      expect(j.fim).toBe('ganhou');
      expect(j.vidas).toBe(VIDAS);
    }
  });

  it('um jogador de verdade (0,6 s por golpe, erra às vezes) ganha na maioria dos sorteios', () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) {
      let r = s * 577 + 9;
      const sorte = () => ((r = (r * 9301 + 49297) % 233280), r / 233280);
      const j = rodar((j, k) => {
        if (j.etapa !== 'vez' || k % 36 !== 0) return null;
        const certo = resposta(j.sequencias[j.rodada]!, j.rodada)[j.resposta.length]!;
        return sorte() < 0.03 ? GOLPES[(GOLPES.indexOf(certo) + 1) % 4]! : certo;
      }, s);
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeGreaterThanOrEqual(16);
  });

  it('na rodada ao contrário, quem repete na ordem erra (e a causa diz isso)', () => {
    const k = MODOS.indexOf('reverso');
    expect(k).toBeGreaterThan(0);
    const j = rodar((j, f) => (j.etapa === 'vez' && f % 30 === 0 ? reais(j.sequencias[j.rodada]!)[j.resposta.length]! : null));
    expect(j.fim).toBe('perdeu');
    expect(j.rodada).toBe(k);
    expect(j.causa).toBe('ordem');
  });

  it('quem demora perde com a causa certa', () => {
    expect(rodar(() => null).causa).toBe('demorou');
  });

  it('quem repete tudo, fintas inclusive, perde no fim', () => {
    const tudo = (j: Jogo) => (MODOS[j.rodada] === 'reverso' ? [...j.sequencias[j.rodada]!].reverse() : j.sequencias[j.rodada]!);
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 30 === 0 ? tudo(j)[j.resposta.length]!.g : null));
    expect(j.fim).toBe('perdeu');
    expect(j.rodada).toBeGreaterThanOrEqual(3);
    expect(j.causa).toBe('finta');
  });

  it('quem demora demais em cada golpe perde nas rodadas rápidas', () => {
    expect(tempoToque(4, false)).toBeLessThan(tempoToque(0, false));
    const j = rodar((j, k) => (j.etapa === 'vez' && k % 110 === 0 ? resposta(j.sequencias[j.rodada]!, j.rodada)[j.resposta.length]! : null));
    expect(j.fim).toBe('perdeu');
  });

  it('quem aperta qualquer coisa perde; quem não aperta nada também', () => {
    expect(rodar((j, k) => (j.etapa === 'vez' && k % 20 === 0 ? GOLPES[k % 4]! : null)).fim).toBe('perdeu');
    expect(rodar(() => null).fim).toBe('perdeu');
  });

  it('o Brutus mostra todos os golpes da rodada, um por vez', () => {
    let j = novoJogo(1);
    let n = 0;
    let antes: unknown = null;
    while (j.etapa === 'mostra') {
      j = passo(j, null, DT);
      const m = mostrando(j);
      if (m && m !== antes) n++;
      antes = m;
    }
    expect(n).toBe(j.sequencias[0]!.length);
    expect(j.etapa).toBe('vez');
  });
});
