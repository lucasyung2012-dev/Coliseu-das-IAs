import { describe, expect, it } from 'vitest';
import { DUR_NOITE, VIDAS, escondido, naSombra, novoJogo, noFeixe, passo, sombra, type Jogo } from '@/game/historia/minigames/chamines';

const DT = 1 / 30;
type Lado = -1 | 0 | 1;

/** Olha o futuro: tenta sequências curtas (direita, parado, esquerda) e fica com a que anda mais sem ser visto. */
function esperto(j: Jogo): Lado {
  const SEG = 9; // passos por pedaço (0.3 s)
  let melhor = -Infinity;
  let escolha: Lado = 0;
  const opcoes: Lado[] = [1, 0, -1];
  for (const a of opcoes)
    for (const b of opcoes)
      for (const c of opcoes)
        for (const d of opcoes) {
          let s = j;
          let ruim = 0;
          for (const l of [a, b, c, d]) {
            for (let k = 0; k < SEG && !s.fim; k++) {
              s = passo(s, l, DT);
              if (s.exposto > 0) ruim += 1;
            }
          }
          const nota = s.x * 3 - (VIDAS - s.vidas) * 1000 - ruim * 5 + (s.fim === 'ganhou' ? 1e4 : 0) + (escondido(s) ? 2 : 0);
          if (nota > melhor) {
            melhor = nota;
            escolha = a;
          }
        }
  return escolha;
}

/** Reage: se a luz está perto e ele está fora da sombra, corre para a sombra mais perto; senão anda. */
function reage(j: Jogo): Lado {
  if (Math.abs(j.feixe.x - j.x) < 3.5 && !escondido(j)) {
    let alvo = j.x + 99;
    for (const c of j.chamines) {
      const [a, b] = sombra(c, j.t);
      const m = (a + b) / 2;
      if (Math.abs(m - j.x) < Math.abs(alvo - j.x)) alvo = m;
    }
    return alvo > j.x ? 1 : -1;
  }
  if (Math.abs(j.feixe.x - j.x) < 3.5) return 0;
  return 1;
}

function rodar(semente: number, bot: (j: Jogo, k: number) => Lado, cada = 1) {
  let j = novoJogo(semente);
  let l: Lado = 0;
  for (let k = 0; k < (DUR_NOITE + 5) / DT && !j.fim; k++) {
    if (k % cada === 0) l = bot(j, k);
    j = passo(j, l, DT);
  }
  return j;
}

describe('As Sombras das Chaminés', () => {
  it('quem lê a lua e a lanterna chega na Lumen (várias noites)', () => {
    let vidasPerdidas = 0;
    for (let s = 1; s <= 6; s++) {
      const j = rodar(s, esperto, 9);
      expect(j.fim).toBe('ganhou');
      vidasPerdidas += VIDAS - j.vidas;
      expect(j.t).toBeGreaterThan(40);
    }
    expect(vidasPerdidas).toBeLessThanOrEqual(2);
  });

  it('andar sempre em frente é ser visto', () => {
    for (let s = 1; s <= 6; s++) expect(rodar(s, () => 1).fim).toBe('perdeu');
  });

  it('ficar parado também não dá (a sombra vai embora e amanhece)', () => {
    for (let s = 1; s <= 4; s++) expect(rodar(s, () => 0).fim).toBe('perdeu');
  });

  it('só reagir quando a luz chega perto não basta', () => {
    let perdeu = 0;
    for (let s = 1; s <= 8; s++) if (rodar(s, reage).fim === 'perdeu') perdeu++;
    expect(perdeu).toBeGreaterThanOrEqual(6);
  });

  it('andar e parar num ritmo fixo é ser visto', () => {
    for (let s = 1; s <= 4; s++) expect(rodar(s, (_, k) => (Math.floor(k / 45) % 2 ? 0 : 1)).fim).toBe('perdeu');
  });

  it('a sombra anda com a lua: comprida para a frente, curta no alto, comprida para trás', () => {
    const c = { x: 10, w: 1, h: 2 };
    const [a0, b0] = sombra(c, 0);
    const [a1, b1] = sombra(c, 32);
    const [a2, b2] = sombra(c, 63);
    expect(b0 - 10).toBeGreaterThan(4);
    expect(b1 - a1).toBeLessThan(2);
    expect(10 - a2).toBeGreaterThan(4);
    expect(a0).toBeCloseTo(9.3);
    expect(b2).toBeCloseTo(10.7);
  });

  it('na luz, fora da sombra, é visto; na sombra ou com a lua coberta, não', () => {
    let j = novoJogo(3);
    const c = j.chamines[2]!;
    // fora de qualquer sombra, com a lanterna parada em cima
    const fora = c.x - c.w / 2 - 0.6;
    j = { ...j, t: 32, x: fora, feixe: { x: fora, alvo: fora, vel: 0, pausa: 9, olhaEm: null } };
    expect(naSombra(j, fora, 32)).toBe(false);
    expect(noFeixe(j)).toBe(true);
    for (let k = 0; k < 20; k++) j = passo(j, 0, DT);
    expect(j.vidas).toBe(VIDAS - 1);
    // com uma nuvem na frente da lua, a lanterna não vê
    let n = novoJogo(3);
    n = { ...n, t: 32, x: fora, feixe: { x: fora, alvo: fora, vel: 0, pausa: 9, olhaEm: null }, nuvens: [{ t0: 31, dur: 5 }] };
    for (let k = 0; k < 40; k++) n = passo(n, 0, DT);
    expect(n.vidas).toBe(VIDAS);
  });

  it('cada noite é diferente', () => {
    const noites = new Set([1, 2, 3, 4, 5].map((s) => novoJogo(s).chamines.map((c) => c.x.toFixed(1)).join()));
    expect(noites.size).toBe(5);
  });
});
