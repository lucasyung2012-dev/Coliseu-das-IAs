import { describe, expect, it } from 'vitest';
import { VIDAS, iluminado, livre, naSombra, novoJogo, passo, recomecarTrecho, type Entrada, type Jogo } from '@/game/historia/minigames/farol';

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

  it('um jogador de verdade (decide a cada 0,3 s olhando a tela de 0,5 s atrás) chega em até 3 tentativas por trecho', () => {
    let ok = 0;
    for (let s = 1; s <= 20; s++) {
      let j = novoJogo(s);
      let tentativas = 0;
      const fila: Entrada[] = [];
      let dir: Entrada = { dx: 0, dy: 0 };
      for (let k = 0; k < 30 * 600 && j.fim !== 'ganhou'; k++) {
        if (j.fim === 'perdeu') {
          tentativas++;
          j = recomecarTrecho(j, s * 31 + tentativas);
        }
        if (k % 9 === 0) fila.push(pensar(j, 1.6, 0.5));
        if (k % 9 === 0 && fila.length > 2) dir = fila.shift()!;
        j = passo(j, dir, DT);
      }
      if (j.fim === 'ganhou' && tentativas <= 2) ok++;
    }
    expect(ok).toBeGreaterThanOrEqual(17);
  });

  it('andar sempre para a direita, sem olhar o facho, perde', () => {
    let perdeu = 0;
    for (let s = 1; s <= 20; s++) if (jogar(novoJogo(s), () => ({ dx: 1, dy: 0 })).fim !== 'ganhou') perdeu++;
    expect(perdeu).toBe(20);
  });

  it('só virar estátua quando a luz chega (sem procurar sombra) é pego (perde coração na maioria das vezes)', () => {
    let inteiro = 0;
    for (let s = 1; s <= 20; s++) {
      const j = jogar(novoJogo(s), (j) => {
        const tr = j.trechos[j.trecho]!;
        if (iluminado(tr, j.tTrecho, j.x, j.y)) return { dx: 0, dy: 0 };
        // anda para a direita, contornando o que estiver na frente
        if (livre(tr, j.x + 1, j.y)) return { dx: 1, dy: (alvoY(j) - j.y) * 0.05 };
        return { dx: 0, dy: j.y < 62 ? -1 : 1 };
      });
      if (j.fim === 'ganhou' && j.vidas === VIDAS) inteiro++;
    }
    expect(inteiro).toBeLessThanOrEqual(10);
  });

  it('as sombras ficam do lado de longe do farol, e a rede faz sombra curta', () => {
    const j = novoJogo(1);
    const tr = j.trechos[0]!;
    const o = tr.obstaculos.find((x) => x.tipo === 'caixote')!;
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
