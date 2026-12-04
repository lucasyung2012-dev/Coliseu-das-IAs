import { describe, expect, it } from 'vitest';
import { automatico, ENTRADAS, ESCUDO, gerarEntradas, novoJogo, passo, POR_FAIXA, sorteador, TOTAL, type Entrada, type Jogo } from '@/game/historia/minigames/trio';

const DT = 1 / 30;
const todos = (j: Jogo): Entrada => ({ escudo: false, armadilha: false, clarao: false, ...automatico(j, 0), ...automatico(j, 1), ...automatico(j, 2) });

describe('A muralha de palha', () => {
  it('são 42 bonecos, 14 por faixa, e a muralha dura uns 45 a 60 s', () => {
    expect(TOTAL).toBe(42);
    expect(ENTRADAS.length).toBe(TOTAL);
    for (const f of [0, 1, 2]) expect(ENTRADAS.filter((e) => e.faixa === f).length).toBe(POR_FAIXA);
    for (const s of [1, 2, 3, 4, 5, 6]) {
      const ult = gerarEntradas(s).at(-1)!.t;
      expect(ult).toBeGreaterThan(42);
      expect(ult).toBeLessThan(58);
    }
  });
  it('jogando bem as três faixas, nenhum passa (em qualquer sorteio)', () => {
    for (let s = 1; s <= 40; s++) {
      let j = novoJogo(s);
      for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, todos(j), DT);
      expect(j.fim).toBe('ganhou');
      expect(j.muros).toEqual([3, 3, 3]);
      expect(j.derrubados).toBe(TOTAL);
    }
  });
  it('cada tentativa sorteia outra muralha (14 por faixa, nunca 3 seguidos na mesma), começando logo', () => {
    const a = gerarEntradas(7);
    const b = gerarEntradas(8);
    expect(a.map((e) => e.faixa).join()).not.toBe(b.map((e) => e.faixa).join());
    for (const s of [1, 2, 3, 4, 5]) {
      const e = gerarEntradas(s);
      for (const f of [0, 1, 2]) expect(e.filter((x) => x.faixa === f).length).toBe(POR_FAIXA);
      for (let k = 2; k < e.length; k++) expect(e[k]!.faixa === e[k - 1]!.faixa && e[k]!.faixa === e[k - 2]!.faixa).toBe(false);
      expect(e[2]!.t).toBeLessThan(4.6);
    }
  });
  it('largando uma faixa, a muralha cai', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...todos(j), clarao: false }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('apertar a armadilha sem parar não funciona (ela precisa armar de novo)', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...todos(j), armadilha: k % 2 === 0 }, DT);
    expect(j.muros[1]).toBeLessThan(3);
  });
  it('apertar S e D sem parar (a cada 0,25 s) perde: errar enrosca a armadilha e cansa o Helios', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...automatico(j, 0), escudo: automatico(j, 0).escudo ?? false, armadilha: k % 8 === 0, clarao: k % 8 === 4 }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('segurar o escudo o tempo todo cansa o Cassius e a faixa de cima cai', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...todos(j), escudo: true }, DT);
    expect(j.fim).toBe('perdeu');
    expect(j.muros[0]).toBe(0);
  });
});

describe('A muralha de palha: gente de verdade', () => {
  /** Um jogador humano: vê com 0,5 s de atraso, erra um pouco o tempo, e lê as dicas (o X, os olhinhos, o fôlego). */
  function humano(semente: number) {
    let j = novoJogo(semente);
    let rnd = semente * 7919;
    const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
    const fila: { t: number; ent: Partial<Entrada> }[] = [];
    let soltaEm = -1;
    let armar = -9;
    let clarear = -9;
    for (let k = 0; k < 30 * 200 && !j.fim; k++) {
      const visto = j; // decide agora, a mão chega 0,5 s depois (com erro)
      const bs = (f: number) => visto.bonecos.filter((b) => b.faixa === f);
      // Cassius: o boneco encostando no escudo, segura até cair (soltando um pouco depois)
      // (aperta quando ele está chegando; solta uns 0,5 s depois de ver ele cair)
      const encostando = bs(0).some((b) => b.x <= 18 + b.vel * (0.15 + r() * 0.2));
      if (encostando && !visto.cansado) soltaEm = visto.t + 0.4 + r() * 0.2;
      // Octavius: prevê quando o boneco vai estar no meio do X
      if (visto.t > armar + 0.5) {
        const b = bs(1).find((b) => b.x > 36.5 && (b.x - 36.5) / b.vel < 1.2);
        if (b && visto.t >= visto.armadilhaPronta - 0.4) {
          armar = visto.t + (b.x - 36.5) / b.vel + (r() - 0.5) * 0.24;
          fila.push({ t: Math.max(visto.t + 0.5, armar), ent: { armadilha: true } });
        }
      }
      // Helios: quando os olhinhos passam do meio, acende (depois de reagir)
      if (visto.t > clarear + 0.6 && visto.t >= visto.claraoPronto - 0.5 && bs(2).some((b) => b.x < 53 && b.x > 24)) {
        clarear = visto.t + 0.5 + r() * 0.2;
        fila.push({ t: clarear, ent: { clarao: true } });
      }
      const ent: Entrada = { escudo: j.t < soltaEm, armadilha: false, clarao: false };
      while (fila.length && fila[0]!.t <= j.t) Object.assign(ent, fila.shift()!.ent);
      fila.sort((a, b) => a.t - b.t);
      j = passo(j, ent, DT);
    }
    return j;
  }
  it('um jogador atento (reação de 0,5 s, errinhos) ganha na maioria das muralhas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) if (humano(s).fim === "ganhou") ganhou++;
    expect(ganhou).toBeGreaterThanOrEqual(15);
  });
  it('quando perde, diz por quê (segurar sempre no vazio: o escudo esquentou)', () => {
    let j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...todos(j), escudo: true }, DT);
    expect(j.causa).toEqual({ faixa: 0, motivo: 'vazio' });
    j = novoJogo(3);
    for (let k = 0; k < 30 * 150 && !j.fim; k++) j = passo(j, { ...todos(j), clarao: false }, DT);
    expect(j.causa).toEqual({ faixa: 2, motivo: 'escuro' });
  });
});

describe('A muralha de palha: o capítulo do Cassius (só o escudo)', () => {
  const comp = (j: Jogo): Entrada => ({ escudo: false, armadilha: false, clarao: false, ...automatico(j, 1), ...automatico(j, 2) });
  it('bater no ritmo de olhos fechados (metrônomo) perde', () => {
    for (const [on, off] of [[0.6, 0.6], [0.7, 0.5], [0.8, 0.8], [1, 1], [1.2, 0.4], [1.6, 0.5], [1.8, 0.3], [2, 0.4], [1.4, 0.3], [2.4, 0.25]] as const) {
      let ganhou = 0;
      for (let s = 1; s <= 20; s++) {
        let j = novoJogo(s, true);
        for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, { ...comp(j), escudo: j.t % (on + off) < on }, DT);
        if (j.fim === 'ganhou') ganhou++;
      }
      expect(ganhou, `metrônomo ${on}/${off}`).toBeLessThanOrEqual(3);
    }
  });
  it.each([0.2, 0.3])('só erguer o escudo depois que o boneco encosta (reação de %s s) perde: o pesado empurra antes', (reacao) => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) {
      let j = novoJogo(s, true);
      let encostouEm = -1;
      for (let k = 0; k < 30 * 200 && !j.fim; k++) {
        const enc = j.bonecos.some((b) => b.faixa === 0 && b.x <= ESCUDO + 0.01);
        if (enc && encostouEm < 0) encostouEm = j.t;
        if (!enc) encostouEm = -1;
        j = passo(j, { ...comp(j), escudo: enc && j.t - encostouEm >= reacao }, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThanOrEqual(2);
  });
  it('quem só levanta o escudo quando o boneco já encostou (meio segundo depois) perde, e a tela diz que foi TARDE', () => {
    let perdeu = 0;
    for (let s = 1; s <= 10; s++) {
      let j = novoJogo(s, true);
      let encostouEm = -1;
      for (let k = 0; k < 30 * 200 && !j.fim; k++) {
        const encostado = j.bonecos.some((b) => b.faixa === 0 && b.x <= ESCUDO + 0.01);
        if (encostado && encostouEm < 0) encostouEm = j.t;
        if (!encostado) encostouEm = -1;
        j = passo(j, { ...comp(j), escudo: encostouEm >= 0 && j.t - encostouEm > 0.5 }, DT);
      }
      if (j.fim === 'perdeu') {
        perdeu++;
        expect(j.causa?.motivo, `semente ${s}`).toBe('tarde');
      }
    }
    expect(perdeu).toBeGreaterThanOrEqual(8);
  });
  it('segurar sempre perde', () => {
    let j = novoJogo(5, true);
    for (let k = 0; k < 30 * 200 && !j.fim; k++) j = passo(j, { ...comp(j), escudo: true }, DT);
    expect(j.fim).toBe('perdeu');
  });
  it('quem olha o boneco chegando e ergue o escudo antes (decide a cada 0,3-0,5 s) ganha quase sempre em até 3 tentativas', () => {
    let ok = 0;
    for (let s = 1; s <= 20; s++) {
      let venceu = false;
      for (let t = 0; t < 3 && !venceu; t++) {
        const r = sorteador(s * 31 + t);
        let j = novoJogo(s * 7 + t, true);
        let segura = false;
        let decide = 0;
        for (let k = 0; k < 30 * 200 && !j.fim; k++) {
          if (j.t >= decide) {
            const enc = j.bonecos.some((b) => b.faixa === 0 && b.x <= ESCUDO + b.vel * 0.55);
            segura = enc && !j.cansado;
            decide = j.t + 0.3 + r() * 0.2;
          }
          j = passo(j, { ...comp(j), escudo: segura }, DT);
        }
        venceu = j.fim === 'ganhou';
      }
      if (venceu) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(16);
  });
});
