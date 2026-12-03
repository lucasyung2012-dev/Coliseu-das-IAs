import { describe, expect, test } from 'vitest';
import { chave, ladrilhosDaRonda, montarAndar, novoJogo, passo, posicaoDaRonda, type Andar } from '@/game/historia/minigames/labirinto';

/** Anda pelo caminho certo, ladrilho por ladrilho (como um jogador que só segue as penas certas). */
function andarPeloCaminho(a: Andar) {
  let j = novoJogo(a);
  for (let i = 1; i < a.caminho.length && !j.fim; i++) {
    const [x, y] = a.caminho[i]!;
    for (let k = 0; k < 60 && !j.fim; k++) {
      const dx = x + 0.5 - j.x;
      const dy = y + 0.5 - j.y;
      if (Math.hypot(dx, dy) < 0.08) break;
      j = passo(j, { vx: Math.sign(dx) * Math.min(1, Math.abs(dx) * 8), vy: Math.sign(dy) * Math.min(1, Math.abs(dy) * 8) }, 1 / 30);
    }
  }
  return j;
}

describe('o labirinto das penas', () => {
  for (const n of [1, 2, 3] as const)
    test(`andar ${n}: as penas verdadeiras levam à saída, e cada falsa leva a um beco`, () => {
      for (let s = 1; s <= 25; s++) {
        const a = montarAndar(n, s);
        const noCaminho = new Set(a.caminho.map(([x, y]) => chave(x, y)));
        for (const p of a.penas) {
          if (p.tipo === 'verdadeira') expect(noCaminho.has(chave(p.x, p.y))).toBe(true);
          else {
            expect(noCaminho.has(chave(p.x, p.y))).toBe(false);
            expect(p.ramo).toBeDefined();
          }
        }
        // nenhum ladrilho de ramo falso está no caminho certo
        for (const k of a.ramoDe.keys()) expect(noCaminho.has(k)).toBe(false);
        // no andar 1 só tem falsa vermelha; nos outros, a falsa nova aparece
        if (n === 1) expect(a.penas.every((p) => p.tipo === 'verdadeira' || p.tipo === 'vermelha')).toBe(true);
        else expect(a.penas.some((p) => p.tipo === (n === 2 ? 'dois-riscos' : 'virada'))).toBe(true);
      }
    });

  test('quem segue as penas certas sai do andar sem apagar a luz', () => {
    for (const n of [1, 2, 3] as const)
      for (let s = 1; s <= 6; s++) {
        const a = { ...montarAndar(n, s), luzes: [], rondas: [], ratoSeguidor: false };
        const j = andarPeloCaminho(a);
        expect(j.fim).toBe('saiu');
        expect(j.oleo).toBeGreaterThan(20);
        // mas sem folga de sobra: o caminho certo já gasta boa parte do óleo (sem a tocha)
        const semTocha = andarPeloCaminho({ ...a, tochas: [] });
        expect(semTocha.oleo).toBeLessThan(70);
      }
  });

  test('2º e 3º andar: a ronda anda no caminho certo e a lanterna dela manda você de volta', () => {
    for (const n of [2, 3] as const)
      for (let s = 1; s <= 10; s++) {
        const a = montarAndar(n, s);
        expect(a.rondas.length).toBeGreaterThan(0);
        const rd = a.rondas[0]!;
        // há uma boca de beco no trecho dela (para se esconder)
        const trecho = a.caminho.slice(rd.i0, rd.i1 + 1);
        expect(a.penas.some((p) => p.ramo !== undefined && trecho.some(([x, y]) => Math.abs(p.x - x) + Math.abs(p.y - y) === 1))).toBe(true);
        // parado no meio do trecho, ela chega
        const meio = a.caminho[Math.round((rd.i0 + rd.i1) / 2)]!;
        let j = { ...novoJogo({ ...a, luzes: [], ratoSeguidor: false }), x: meio[0] + 0.5, y: meio[1] + 0.5 };
        let visto = false;
        for (let k = 0; k < 30 * 20 && !visto; k++) {
          j = passo(j, { vx: 0, vy: 0 }, 1 / 30);
          visto = j.avisos.some((v) => v.tipo === 'visto');
        }
        expect(visto).toBe(true);
        expect(j.gastos.ronda).toBeGreaterThan(0);
      }
  });

  test('a lanterna da ronda só pega o caminho (a boca do beco é esconderijo)', () => {
    const a = montarAndar(2, 4);
    const rd = a.rondas[0]!;
    for (let t = 0; t < 30; t += 0.25) {
      const luz = ladrilhosDaRonda(a, rd, t);
      const { i } = posicaoDaRonda(rd, t);
      expect(i).toBeGreaterThanOrEqual(rd.i0);
      expect(i).toBeLessThanOrEqual(rd.i1);
      for (const [x, y] of luz) expect(a.ramoDe.has(chave(x, y))).toBe(false);
    }
  });

  test('entrar num ramo falso acorda os ratos, gasta óleo e empurra de volta', () => {
    const a = { ...montarAndar(1, 3), luzes: [] };
    const falsa = a.penas.find((p) => p.tipo !== 'verdadeira')!;
    // põe o gladiador no fundo do ramo falso
    let fundo = [falsa.x, falsa.y];
    for (const [k, [r, d]] of a.ramoDe) if (r === falsa.ramo && d === a.fundoDoRamo[r]) fundo = k.split(',').map(Number);
    let j = { ...novoJogo(a), x: fundo[0]! + 0.5, y: fundo[1]! + 0.5 };
    j = passo(j, { vx: 0, vy: 0 }, 0.05);
    expect(j.ratos).not.toBeNull();
    expect(j.oleo).toBeLessThan(90);
    expect(j.descobertos).toContain(falsa.ramo);
    for (let k = 0; k < 40; k++) j = passo(j, { vx: 0, vy: 0 }, 0.05);
    expect(j.ratos).toBeNull();
    expect(a.ramoDe.has(chave(Math.floor(j.x), Math.floor(j.y)))).toBe(false);
  });

  test('parado, o óleo acaba e a luz apaga', () => {
    let j = novoJogo({ ...montarAndar(1, 2), tochas: [] });
    for (let k = 0; k < 200 && !j.fim; k++) j = passo(j, { vx: 0, vy: 0 }, 0.5);
    expect(j.fim).toBe('apagou');
  });
});
