import { describe, expect, it } from 'vitest';
import { FASES, GIRO, girar, giraveisDe, montarFase, resolvido, solucoes, tracar } from '@/game/historia/minigames/espelhos';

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

describe('Feixe de Sol', () => {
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
          expect(m.limite - m.minimo).toBeLessThanOrEqual(4);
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
});
