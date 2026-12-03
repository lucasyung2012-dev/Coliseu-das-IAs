import { describe, expect, test } from 'vitest';
import { chave, ladrilhosDaRonda, montarAndar, novoJogo, passo, posicaoDaRonda, type Andar, type Jogo } from '@/game/historia/minigames/labirinto';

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
        expect(semTocha.oleo).toBeLessThan(n === 3 ? 80 : 70); // o 3º tem um pouco mais (a ronda dupla e o rato)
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
    expect(j.empurrao).not.toBeNull();
    expect(j.oleo).toBeLessThan(90);
    expect(j.descobertos).toContain(falsa.ramo);
    for (let k = 0; k < 40; k++) j = passo(j, { vx: 0, vy: 0 }, 0.05);
    expect(j.empurrao).toBeNull();
    expect(a.ramoDe.has(chave(Math.floor(j.x), Math.floor(j.y)))).toBe(false);
  });

  test('parado, o óleo acaba e a luz apaga', () => {
    let j = novoJogo({ ...montarAndar(1, 2), tochas: [] });
    for (let k = 0; k < 200 && !j.fim; k++) j = passo(j, { vx: 0, vy: 0 }, 0.5);
    expect(j.fim).toBe('apagou');
  });
});

describe('o labirinto: justo para gente (rodada 4)', () => {
  /** O jogador humano: segue as penas certas, para ~0,5 s em cada encruzilhada (lendo as penas) e,
   *  olhando ~1,2 s à frente, espera a lanterna passar, ou se enfia na boca de um beco, ou recua. */
  function humano(a: Andar) {
    const DT = 1 / 30;
    const rumo = (j: Jogo, alvo: [number, number]) => {
      const dx = alvo[0] + 0.5 - j.x;
      const dy = alvo[1] + 0.5 - j.y;
      return { vx: Math.sign(dx) * Math.min(1, Math.abs(dx) * 8), vy: Math.sign(dy) * Math.min(1, Math.abs(dy) * 8) };
    };
    const seguro = (j: Jogo, alvo: [number, number] | null, h: number) => {
      let k = j;
      for (let t = 0; t < h; t += DT) {
        const r = k.gastos.ronda + k.gastos.ratos;
        k = passo(k, alvo ? rumo(k, alvo) : { vx: 0, vy: 0 }, DT);
        if (k.gastos.ronda + k.gastos.ratos > r) return false;
      }
      return true;
    };
    let j = novoJogo(a);
    let pausa = 0;
    const lidas = new Set<number>();
    for (let n = 0; n < 30 * 240 && !j.fim; n++) {
      const tx = Math.floor(j.x);
      const ty = Math.floor(j.y);
      let i = a.caminho.findIndex(([x, y]) => x === tx && y === ty);
      if (j.empurrao || i < 0) {
        // fora do caminho (na boca do beco): volta para o caminho quando for seguro
        const perto = a.caminho.find(([x, y]) => Math.abs(x - tx) + Math.abs(y - ty) === 1) ?? null;
        j = passo(j, perto && seguro(j, perto, 1.2) ? rumo(j, perto) : { vx: 0, vy: 0 }, DT);
        continue;
      }
      if (!lidas.has(i) && a.penas.some((q) => Math.abs(q.x - tx) + Math.abs(q.y - ty) === 1 && q.ramo !== undefined)) {
        lidas.add(i);
        pausa = 0.5;
      }
      if (pausa > 0) {
        pausa -= DT;
        if (seguro(j, null, 0.6)) {
          j = passo(j, { vx: 0, vy: 0 }, DT);
          continue;
        }
        pausa = 0;
      }
      const frente = a.caminho[Math.min(i + 1, a.caminho.length - 1)]!;
      const tras = a.caminho[Math.max(0, i - 1)]!;
      const boca = a.penas.find((q) => q.ramo !== undefined && Math.abs(q.x - tx) + Math.abs(q.y - ty) === 1 && a.fundoDoRamo[q.ramo]! >= 1);
      const opcoes: ([number, number] | null)[] = [frente, null, ...(boca ? [[boca.x, boca.y] as [number, number]] : []), tras];
      const escolha = opcoes.find((o) => seguro(j, o, 1.2));
      j = passo(j, escolha === undefined ? rumo(j, tras) : escolha ? rumo(j, escolha) : { vx: 0, vy: 0 }, DT);
    }
    return j;
  }
  test('quem lê as penas e espera a ronda passa cada andar na maioria das vezes', () => {
    for (const n of [1, 2, 3] as const) {
      let ok = 0;
      for (let s = 1; s <= 20; s++) {
        const j = humano(montarAndar(n, s * 31));
        if (j.fim === 'saiu') ok++;
        else if (process.env.DBG) console.log('FALHA', n, s, j.fim, j.t.toFixed(1), JSON.stringify(j.gastos));
      }
      if (process.env.DBG) console.log('ANDAR', n, ok);
      expect(ok, `andar ${n}`).toBeGreaterThanOrEqual(16);
    }
  });
});

describe('o labirinto (rodada 5): as penas importam, e o rato não pune quem espera', () => {
  const DT = 1 / 30;
  const ir = (j: Jogo, alvo: [number, number]) => {
    for (let k = 0; k < 90 && !j.fim && !j.empurrao; k++) {
      const dx = alvo[0] + 0.5 - j.x;
      const dy = alvo[1] + 0.5 - j.y;
      if (Math.hypot(dx, dy) < 0.08) break;
      j = passo(j, { vx: Math.sign(dx) * Math.min(1, Math.abs(dx) * 8), vy: Math.sign(dy) * Math.min(1, Math.abs(dy) * 8) }, DT);
    }
    while (j.empurrao && !j.fim) j = passo(j, { vx: 0, vy: 0 }, DT);
    return j;
  };
  /** Anda pelo caminho; em cada encruzilhada, escolhe uma boca ao acaso (sem ler a pena). */
  function chute(a: Andar, semente: number) {
    let r = semente;
    const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff), r / 0x7fffffff);
    let j = novoJogo(a);
    for (let i = 1; i < a.caminho.length && !j.fim; i++) {
      const [x, y] = a.caminho[i - 1]!;
      const bocas = a.penas.filter((p) => Math.abs(p.x - x) + Math.abs(p.y - y) === 1);
      if (bocas.length > 1) {
        const b = bocas[Math.floor(rnd() * bocas.length)]!;
        if (b.ramo !== undefined) {
          // entra no ramo falso até os ratos acordarem (e eles empurram de volta)
          let fundo: [number, number] = [b.x, b.y];
          for (const [k, [rr, d]] of a.ramoDe) if (rr === b.ramo && d === Math.min(2, a.fundoDoRamo[b.ramo]!)) fundo = k.split(',').map(Number) as [number, number];
          j = ir(ir(j, [b.x, b.y]), fundo);
          if (!j.fim) j = ir(j, [x, y]);
        }
      }
      if (!j.fim) j = ir(j, a.caminho[i]!);
    }
    return j;
  }
  test('2º andar: quem chuta a boca (sem ler as penas) apaga a luz na maioria; quem lê, sai', () => {
    let chutou = 0;
    let leu = 0;
    for (let s = 1; s <= 30; s++) {
      const a = { ...montarAndar(2, s * 13), rondas: [], luzes: [] };
      if (chute(a, s).fim === 'saiu') chutou++;
      if (andarPeloCaminho(a).fim === 'saiu') leu++;
    }
    expect(leu).toBe(30);
    expect(chutou).toBeLessThanOrEqual(15);
  });
  test('3º andar: com a lamparina forte, o rato fica longe (dá para esperar a ronda); com pouco óleo, ele morde', () => {
    const a = { ...montarAndar(3, 5), rondas: [], luzes: [], tochas: [] };
    // anda um pouco e espera parado 8 s com óleo alto: nenhuma mordida
    let j = novoJogo(a);
    for (let i = 1; i < 8; i++) j = ir(j, a.caminho[i]!);
    j = { ...j, t: 7, oleo: 90 };
    for (let k = 0; k < 30 * 8; k++) j = passo({ ...j, oleo: 90 }, { vx: 0, vy: 0 }, DT);
    expect(j.gastos.mordida).toBe(0);
    // com pouco óleo, parado: ele chega e morde
    for (let k = 0; k < 30 * 8; k++) j = passo({ ...j, oleo: 30 }, { vx: 0, vy: 0 }, DT);
    expect(j.gastos.mordida).toBeGreaterThan(0);
  });
});

