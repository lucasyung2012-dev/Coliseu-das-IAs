import { describe, expect, it } from 'vitest';
import { LARGURA, VIDAS, avisando, difBraco, iluminado, livre, naSombra, novoJogo, passo, procurando, recomecarTrecho, type Entrada, type Jogo } from '@/game/historia/minigames/farol';

const DT = 1 / 30;
const DIRS: [number, number][] = [[1, 0], [1, -1], [1, 1], [0, -1], [0, 1], [-1, -1], [-1, 1], [-1, 0], [0, 0]];
const alvoX = (j: Jogo) => (j.trechos[j.trecho]!.guincho ? j.trechos[j.trecho]!.guincho!.x + 6 : 170);
const alvoY = (j: Jogo) => (j.trechos[j.trecho]!.guincho ? j.trechos[j.trecho]!.guincho!.y + 6 : j.y);

/** Olha para a frente (como quem vê o facho vindo): testa cada direção por `ver` segundos e vai na que avança sem ser visto. */
function pensar(j: Jogo, ver: number, limite: number): Entrada {
  let melhor: Entrada = { dx: 0, dy: 0 };
  let nota = -Infinity;
  for (const [dx, dy] of DIRS) {
    let x = j;
    let pior = 0;
    for (let k = 0; k < ver / DT && !x.fim; k++) {
      x = passo(x, { dx, dy }, DT);
      if (x.trecho !== j.trecho || x.fim === 'ganhou') break;
      pior = Math.max(pior, x.susp);
      if (x.vistoEm !== null) break;
    }
    const ganhou = x.trecho !== j.trecho || x.fim === 'ganhou';
    const seguro = x.vistoEm === null && pior < limite;
    const d = Math.hypot(alvoX(j) - x.x, (alvoY(j) - x.y) * 0.6);
    const sombra = naSombra(x.trechos[x.trecho]!, x.x, x.y) ? 6 : 0;
    const n = ganhou ? 1e6 : (seguro ? 0 : -1e5) - d + sombra - pior * 30 + (dx === 0 && dy === 0 ? -2 : 0);
    if (n > nota) {
      nota = n;
      melhor = { dx, dy };
    }
  }
  return melhor;
}

/** BFS numa grade de 2: o primeiro passo até o ponto mais perto que satisfaz `ok`. */
function rumo(j: Jogo, ok: (x: number, y: number) => boolean, maxDist = 999): { x: number; y: number } | null {
  const tr = j.trechos[j.trecho]!; const S = 2;
  const sx = Math.round(j.x / S), sy = Math.round(j.y / S);
  const key = (a: number, b: number) => a * 1000 + b;
  const prev = new Map<number, number>([[key(sx, sy), -1]]);
  const q: [number, number, number][] = [[sx, sy, 0]];
  while (q.length) {
    const [a, b, d] = q.shift()!;
    if (d * S > maxDist) break;
    if (ok(a * S, b * S) && (a !== sx || b !== sy)) {
      let k = key(a, b); let first = k;
      while (prev.get(k)! !== key(sx, sy)) { first = prev.get(k)!; k = first; if (k === -1) break; }
      return { x: Math.floor(first / 1000) * S, y: (first % 1000) * S };
    }
    for (const [da, db] of [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const na = a + da!, nb = b + db!;
      if (prev.has(key(na, nb)) || na * S > LARGURA + 2 || !livre(tr, na * S, nb * S)) continue;
      prev.set(key(na, nb), key(a, b)); q.push([na, nb, d + 1]);
    }
  }
  return null;
}
const meta = (j: Jogo) => (x: number, y: number) => { const g = j.trechos[j.trecho]!.guincho; return g ? x > g.x - 4 && x < g.x + g.w + 4 && y > g.y - 4 && y < g.y + g.h + 4 : x >= LARGURA - 3; };
/** Gente de verdade: vê a tela com `reacao` s de atraso; lâmpada piscando ou facho procurando: vai para a sombra mais perto e espera;
 *  senão anda para o guincho e vira estátua quando o braço rápido está para passar por cima. */
function gente(reacao: number, erro: number, seed: number, estatua = true) {
  let s = seed * 7919 + 1; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const hist: Jogo[] = []; let plano: Entrada = { dx: 0, dy: 0 }; let prox = 0;
  return (j: Jogo): Entrada => {
    hist.push(j); if (hist.length > 60) hist.shift();
    if (j.t < prox) return plano;
    prox = j.t + 0.15 + r() * 0.1;
    const o = hist[Math.max(0, hist.length - 1 - Math.round(reacao * 30))]!;
    if (o.trecho !== j.trecho || j.vistoEm !== null) return (plano = { dx: 0, dy: 0 });
    const tr = j.trechos[j.trecho]!;
    const perigo = avisando(tr, o.tTrecho) || procurando(tr, o.tTrecho);
    const sombra = naSombra(tr, j.x, j.y);
    let alvo: { x: number; y: number } | null = null;
    if (perigo) {
      if (sombra) return (plano = { dx: 0, dy: 0 });
      alvo = rumo(j, (x, y) => naSombra(tr, x, y) && naSombra(tr, x + 2, y) && naSombra(tr, x - 2, y) && naSombra(tr, x, y + 2) && naSombra(tr, x, y - 2));
    } else {
      // o braço rápido vem aí (perto, vindo na minha direção)? estátua até passar
      const d = difBraco(tr, o.ang, j.x, j.y);
      const d2 = difBraco(tr, hist[Math.max(0, hist.length - 1 - Math.round(reacao * 30) - 3)]!.ang, j.x, j.y);
      const vindo = Math.abs(d) < Math.abs(d2);
      if (estatua && !sombra && Math.abs(d) < 45 && (vindo || Math.abs(d) < 14)) return (plano = { dx: 0, dy: 0 });
      alvo = rumo(j, meta(j));
    }
    if (!alvo) return (plano = { dx: 0, dy: 0 });
    return (plano = { dx: alvo.x - j.x + (r() - 0.5) * erro, dy: alvo.y - j.y + (r() - 0.5) * erro });
  };
}

function jogar(j: Jogo, bot: (j: Jogo, k: number) => Entrada, max = 30 * 300): Jogo {
  for (let k = 0; k < max && !j.fim; k++) j = passo(j, bot(j, k), DT);
  return j;
}

describe('A luz do farol', () => {
  it('quem olha o facho e anda de sombra em sombra chega no guincho (em qualquer sorteio)', () => {
    let ok = 0;
    for (let s = 1; s <= 20; s++) {
      let dir: Entrada = { dx: 0, dy: 0 };
      const j = jogar(novoJogo(s), (j, k) => (k % 3 === 0 ? (dir = pensar(j, 1.4, 0.7)) : dir));
      if (j.fim === 'ganhou' && j.vidas >= VIDAS - 1) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(19);
  });

  it('gente de verdade (0,5 s de reação, erra o passo; lâmpada piscando: vai para a sombra) ganha de primeira, em 60-100 s', () => {
    let primeira = 0;
    const tempos: number[] = [];
    for (let s = 1; s <= 20; s++) {
      let j = novoJogo(s * 13);
      const bot = gente(0.5, 2, s);
      let k = 0;
      for (; k < 30 * 300 && !j.fim; k++) j = passo(j, bot(j), DT);
      if (j.fim === 'ganhou') {
        primeira++;
        tempos.push(k * DT);
      }
    }
    expect(primeira).toBeGreaterThanOrEqual(18);
    tempos.sort((a, b) => a - b);
    const mediana = tempos[Math.floor(tempos.length / 2)]!;
    expect(mediana).toBeGreaterThan(45);
    expect(mediana).toBeLessThan(100);
  });

  it('só obedecer a lâmpada (sem nunca olhar o facho) não basta: no último cais o vigia quase não avisa', () => {
    let limpo = 0;
    let perdidos = 0;
    for (let s = 1; s <= 30; s++) {
      let j = novoJogo(s * 17);
      const bot = gente(0.5, 2, s, false);
      for (let k = 0; k < 30 * 300 && !j.fim; k++) j = passo(j, bot(j), DT);
      perdidos += VIDAS - j.vidas;
      if (j.fim === 'ganhou' && j.vidas === VIDAS) limpo++;
    }
    expect(limpo).toBeLessThanOrEqual(13); // menos da metade sai sem perder coração
    expect(perdidos / 30).toBeGreaterThanOrEqual(1);
  });

  it('gente mais lenta (0,65 s, erra mais) ganha em até 3 tentativas', () => {
    let ok = 0;
    for (let s = 1; s <= 20; s++) {
      let j = novoJogo(s * 13);
      let tent = 0;
      const bot = gente(0.65, 4, s);
      for (let k = 0; k < 30 * 600 && j.fim !== 'ganhou'; k++) {
        if (j.fim === 'perdeu') {
          if (++tent >= 3) break;
          j = recomecarTrecho(j, s * 31 + tent);
        }
        j = passo(j, bot(j), DT);
      }
      if (j.fim === 'ganhou') ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(18);
  });

  it('parado no aberto, a primeira ou segunda procura acha você', () => {
    const tempos: number[] = [];
    for (let s = 1; s <= 20; s++) {
      let j = { ...novoJogo(s), x: 60, y: 30 };
      let k = 0;
      for (; k < 30 * 90 && j.vidas === VIDAS; k++) j = passo(j, { dx: 0, dy: 0 }, DT);
      tempos.push(k * DT);
    }
    tempos.sort((a, b) => a - b);
    expect(tempos[Math.floor(tempos.length / 2)]!).toBeLessThan(15);
  });

  it('andar sempre para a direita, sem olhar o facho, perde', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) if (jogar(novoJogo(s), () => ({ dx: 1, dy: 0 })).fim !== 'ganhou') perdeu++;
    expect(perdeu).toBe(20);
  });

  it('andar direto até a saída (contornando tudo, sem olhar o facho) não ganha em 3 tentativas', () => {
    let ganhou = 0;
    for (let s = 1; s <= 20; s++) {
      let j = novoJogo(s * 17);
      let tent = 0;
      let dir: Entrada = { dx: 1, dy: 0 };
      for (let k = 0; k < 30 * 400 && j.fim !== 'ganhou'; k++) {
        if (j.fim === 'perdeu') {
          if (++tent >= 3) break;
          j = recomecarTrecho(j, s * 31 + tent);
        }
        if (k % 3 === 0) {
          const p = rumo(j, meta(j));
          dir = p ? { dx: p.x - j.x, dy: p.y - j.y } : { dx: 1, dy: 0 };
        }
        j = passo(j, dir, DT);
      }
      if (j.fim === 'ganhou') ganhou++;
    }
    expect(ganhou).toBeLessThanOrEqual(2);
  });

  it('só virar estátua quando a luz chega (sem procurar sombra) perde', () => {
    let inteiro = 0;
    for (let s = 1; s <= 20; s++) {
      const j = jogar(novoJogo(s), (j) => {
        const tr = j.trechos[j.trecho]!;
        if (iluminado(tr, j.ang, j.x, j.y)) return { dx: 0, dy: 0 };
        // anda para a direita, contornando o que estiver na frente
        if (livre(tr, j.x + 1, j.y)) return { dx: 1, dy: (alvoY(j) - j.y) * 0.05 };
        return { dx: 0, dy: j.y < 62 ? -1 : 1 };
      });
      if (j.fim === 'ganhou') inteiro++;
    }
    expect(inteiro).toBeLessThanOrEqual(2);
  });

  it('as sombras ficam do lado de longe do farol, e a rede faz sombra curta', () => {
    const j = novoJogo(1);
    const tr = j.trechos[0]!;
    const o = tr.obstaculos.find((x) => x.tipo === 'caixote' && x.x > 40)!;
    const cx = o.x + o.w / 2;
    const cy = o.y + o.h / 2;
    const dx = cx - tr.farol.x;
    const dy = cy - tr.farol.y;
    const d = Math.hypot(dx, dy);
    expect(naSombra(tr, cx + (dx / d) * (o.h + 4), cy + (dy / d) * (o.h + 4))).toBe(true);
    expect(naSombra(tr, cx - (dx / d) * (o.h + 4), cy - (dy / d) * (o.h + 4))).toBe(false);
    expect(naSombra(tr, cx + (dx / d) * 30, cy + (dy / d) * 30)).toBe(false);
  });

  it('cada tentativa sorteia outro facho', () => {
    expect(JSON.stringify(novoJogo(1).trechos[1]!.programa)).not.toBe(JSON.stringify(novoJogo(2).trechos[1]!.programa));
  });
});
