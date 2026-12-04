import { describe, expect, it } from 'vitest';
import { FASES, FOLGA, GIRO, faltaNoMinimo, girar, giraveisDe, montarFase, resolvido, solucoes, tracar } from '@/game/historia/minigames/espelhos';

/** Pontuação do que se vê: alvos acesos e o tamanho da luz. */
const ve = (g: string[], f: Parameters<typeof tracar>[1]) => {
  const t = tracar(g, f);
  return t.acesos.size * 1000 + t.segmentos.reduce((a, [x1, y1, x2, y2]) => a + Math.abs(x2 - x1) + Math.abs(y2 - y1), 0);
};

/** Bot "segue a luz": no primeiro espelho que a luz toca, gira até a luz ir mais longe; depois o próximo. */
function seguirLuz(grade: string[], fontes: Parameters<typeof tracar>[1], limite: number): boolean {
  let g = grade;
  let toques = 0;
  const feitos = new Set<string>();
  while (toques < limite) {
    if (resolvido(g, fontes)) return true;
    // os espelhos que giram, na ordem em que a luz passa
    const t = tracar(g, fontes);
    const naLuz = giraveisDe(g).filter(([x, y]) => !feitos.has(`${x},${y}`) && t.segmentos.some(([x1, y1, x2, y2]) => Math.min(x1, x2) <= x + 0.5 && x + 0.5 <= Math.max(x1, x2) && Math.min(y1, y2) <= y + 0.5 && y + 0.5 <= Math.max(y1, y2)));
    const alvo = naLuz[0];
    if (!alvo) return false;
    const antes = ve(g, fontes);
    let melhorou = false;
    for (let k = 0; k < 3 && toques < limite; k++) {
      g = girar(g, alvo[0], alvo[1]);
      toques++;
      if (ve(g, fontes) > antes) {
        melhorou = true;
        break;
      }
    }
    if (!melhorou && toques < limite) {
      g = girar(g, alvo[0], alvo[1]);
      toques++;
    }
    feitos.add(`${alvo[0]},${alvo[1]}`);
  }
  return resolvido(g, fontes);
}

const poe = (g: string[], x: number, y: number, c: string) => g.map((l, k) => (k === y ? l.slice(0, x) + c + l.slice(x + 1) : l));
/** Os espelhos que giram, na ordem em que a luz passa por eles. */
function naOrdemDaLuz(g: string[], fontes: Parameters<typeof tracar>[1]): string[] {
  const out: string[] = [];
  for (const [x1, y1, x2, y2] of tracar(g, fontes).segmentos) {
    const n = Math.round(Math.abs(x2 - x1) + Math.abs(y2 - y1));
    for (let i = 0; i <= n; i++) {
      const cx = Math.floor(x1 + (n ? ((x2 - x1) * i) / n : 0));
      const cy = Math.floor(y1 + (n ? ((y2 - y1) * i) / n : 0));
      const k = `${cx},${cy}`;
      if ((GIRO as readonly string[]).includes(g[cy]?.[cx] ?? '') && !out.includes(k)) out.push(k);
    }
  }
  return out;
}
/**
 * Uma pessoa atenta, sem saber a solução: segue a luz e, para o próximo espelho no caminho, imagina
 * as 4 posições olhando 2 espelhos adiante (onde a luz vai parar, perto do alvo?). Às vezes (15%)
 * gira uma vez a mais e desfaz (o giro gasto não volta). Se a luz morre num beco, volta um espelho.
 */
function pessoa(n: number, idx: number, semente: number): boolean {
  let x = semente * 7919 + 3;
  const r = () => ((x = (x * 16807) % 2147483647) / 2147483647);
  const m = montarFase(n, idx, semente);
  const alvos: [number, number][] = [];
  m.grade.forEach((l, y) => [...l].forEach((c, xx) => c === 'A' && alvos.push([xx, y])));
  const nota = (g: string[]) => {
    const t = tracar(g, m.fontes);
    if (t.acesos.size === t.alvos) return 1e6;
    const [, , ex, ey] = t.segmentos.at(-1)!;
    return t.acesos.size * 100 - Math.min(...alvos.map(([ax, ay]) => Math.abs(ax + 0.5 - ex) + Math.abs(ay + 0.5 - ey)));
  };
  const olhar = (g: string[], fundo: number, pula: Set<string>): number => {
    const base = nota(g);
    if (!fundo || base >= 1e6) return base;
    const prox = naOrdemDaLuz(g, m.fontes).find((k) => !pula.has(k));
    if (!prox) return base;
    const [px, py] = prox.split(',').map(Number) as [number, number];
    const p2 = new Set(pula).add(prox);
    return Math.max(...GIRO.map((c) => olhar(poe(g, px, py, c), fundo - 1, p2)));
  };
  let g = m.grade;
  let gastos = 0;
  const pilha: string[] = [];
  const tentados = new Map<string, Set<string>>();
  for (let it = 0; it < 60 && gastos <= m.limite; it++) {
    if (resolvido(g, m.fontes)) return gastos <= m.limite;
    let frente = naOrdemDaLuz(g, m.fontes).find((k) => !pilha.includes(k));
    if (!frente) frente = pilha.pop();
    if (!frente) break;
    const [fx, fy] = frente.split(',').map(Number) as [number, number];
    const ja = tentados.get(frente) ?? new Set<string>();
    tentados.set(frente, ja);
    const cur = g[fy]![fx]!;
    let melhor: string | null = null;
    let mv = -Infinity;
    for (let d = 0; d < 4; d++) {
      const c = GIRO[(GIRO.indexOf(cur as (typeof GIRO)[number]) + d) % 4]!;
      if (ja.has(c)) continue;
      const v = olhar(poe(g, fx, fy, c), 2, new Set([...pilha, frente])) - d * 0.01;
      if (v > mv) [mv, melhor] = [v, c];
    }
    if (!melhor) {
      ja.clear();
      pilha.pop();
      continue;
    }
    ja.add(melhor);
    const d = (GIRO.indexOf(melhor as (typeof GIRO)[number]) - GIRO.indexOf(cur as (typeof GIRO)[number]) + 4) % 4;
    gastos += d + (d > 0 && r() < 0.15 ? 1 : 0);
    g = poe(g, fx, fy, melhor);
    if (!pilha.includes(frente)) pilha.push(frente);
  }
  return resolvido(g, m.fontes) && gastos <= m.limite;
}

describe('Feixe de Sol', () => {
  FASES[1]!.forEach((f, idx) => {
    it(`${f.nome}: uma pessoa atenta (sem saber a solução, errando às vezes) acende na maioria das vezes`, () => {
      let ganhou = 0;
      for (let s = 1; s <= 40; s++) if (pessoa(1, idx, s)) ganhou++;
      expect(ganhou).toBeGreaterThanOrEqual(28);
    });
  });
  it('a forja tem 8 desenhos por fase e a fase 2 é a do sol subindo', () => {
    expect(FASES[1]!.map((f) => f.variantes.length)).toEqual([8, 8]);
    expect(FASES[1]![1]!.nome).toBe('O SOL SOBE');
  });
  it('o que falta no mínimo conta com o DESFAZER (voltar a uma grade de antes não gasta giro)', () => {
    const m = montarFase(1, 0, 5);
    const [x, y] = giraveisDe(m.grade)[0]!;
    const g1 = girar(m.grade, x, y);
    expect(faltaNoMinimo([m.grade, g1], m.sols)).toBeLessThanOrEqual(faltaNoMinimo([g1], m.sols));
    expect(faltaNoMinimo([m.grade], m.sols)).toBe(m.minimo);
  });

  for (const n of [1, 2, 3]) {
    FASES[n]!.forEach((f, idx) => {
      it(`${f.nome}: cada variante tem uma solução só e usa espelhos parafusados`, () => {
        for (const v of f.variantes) {
          expect(solucoes(v).length).toBe(1);
          expect(v.grade.join('')).toMatch(/[fg]/);
        }
      });
      it(`${f.nome}: começa desarrumada, longe da solução, com poucos giros de folga`, () => {
        for (const s of [1, 2, 3, 4, 5, 6, 7, 8]) {
          const m = montarFase(n, idx, s);
          expect(resolvido(m.grade, m.fontes)).toBe(false);
          expect(m.minimo).toBeGreaterThanOrEqual(Math.max(3, giraveisDe(m.grade).length));
          expect(m.limite - m.minimo).toBe(FOLGA[n]);
          expect(m.limite - m.minimo).toBeLessThanOrEqual(5);
        }
      });
      it(`${f.nome}: girar só seguindo a luz (sem planejar) não chega lá com os giros contados`, () => {
        let ganhou = 0;
        for (let s = 1; s <= 20; s++) {
          const m = montarFase(n, idx, s);
          if (seguirLuz(m.grade, m.fontes, m.limite)) ganhou++;
        }
        expect(ganhou).toBeLessThanOrEqual(2);
      });
      it(`${f.nome}: quem planeja (vai direto à solução) chega dentro dos giros`, () => {
        const m = montarFase(n, idx, 9);
        const sol = m.sols[0]!;
        let g = m.grade;
        let toques = 0;
        giraveisDe(g).forEach(([x, y], k) => {
          while (g[y]![x] !== GIRO[sol[k]!]) {
            g = girar(g, x, y);
            toques++;
          }
        });
        expect(resolvido(g, m.fontes)).toBe(true);
        expect(toques).toBe(m.minimo);
        expect(toques).toBeLessThanOrEqual(m.limite);
      });
    });
  }
  it('a variante e o começo mudam com a semente', () => {
    const a = new Set(Array.from({ length: 8 }, (_, s) => montarFase(2, 0, s + 1).grade.join('|')));
    expect(a.size).toBeGreaterThan(4);
  });
  it('o cristal divide a luz em duas', () => {
    const t = tracar(['..A', '...', 'p..'], [{ x: -1, y: 2, dir: 'd' }]);
    expect(t.segmentos.length).toBeGreaterThanOrEqual(3);
  });
  it('espelho deitado na direção da luz deixa passar; de frente, para', () => {
    expect(tracar(['.-A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(1);
    expect(tracar(['.|A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(0);
  });
  it('pedra bloqueia e girar troca / por \\', () => {
    expect(tracar(['.#A'], [{ x: -1, y: 0, dir: 'd' }]).acesos.size).toBe(0);
    expect(girar(['/'], 0, 0)).toEqual(['-']);
    expect(girar(['-'], 0, 0)).toEqual(['\\']);
    expect(girar(['|'], 0, 0)).toEqual(['/']);
    expect(girar(['f'], 0, 0)).toEqual(['f']);
  });
  it('a forja (nível 1) nunca pede mais de 10 toques no mínimo: os giros cabem no topo (<= 15)', () => {
    for (const idx of [0, 1])
      for (let s = 0; s < 400; s++) {
        const m = montarFase(1, idx, s * 2654435.761);
        expect(m.minimo).toBeLessThanOrEqual(10);
        expect(m.limite).toBeLessThanOrEqual(15);
      }
  });
});

describe('o Feixe de Sol: a segunda fase não é mais fácil', () => {
  it('na forja, a fase 2 pede pelo menos os toques da fase 1', () => {
    for (let s = 1; s <= 120; s++) expect(montarFase(1, 1, s).minimo).toBeGreaterThanOrEqual(montarFase(1, 0, s).minimo);
  });
});
