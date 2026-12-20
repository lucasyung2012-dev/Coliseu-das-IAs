import { describe, expect, it } from 'vitest';
import { romaNova } from '@/game/roma/criarRoma';
import { medidas } from '@/features/roma/paredes3d';
import { batalhaDe, caraterDe, decalquesDoPredio, NOMES_DOS_DECALQUES, RECORTES, segredosDosPredios } from '@/features/roma/decalques3d';

/**
 * A CIDADE COM ALMA (20/12/2026): os detalhes colados nas paredes de fora (cartazes, avisos da Lei, grafites,
 * rachaduras, varais, floreiras, marcas de batalha e um segredo por bairro).
 */
const ro = romaNova();

describe('decalques nas paredes', () => {
  it('todo desenho tem lugar no atlas, sem um encostar no outro', () => {
    const rs = NOMES_DOS_DECALQUES.map((n) => RECORTES[n]!);
    for (const r of rs) expect(r.x + r.w).toBeLessThanOrEqual(256);
    for (let i = 0; i < rs.length; i++)
      for (let j = i + 1; j < rs.length; j++) {
        const a = rs[i]!;
        const b = rs[j]!;
        expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y).toBe(false);
      }
  });

  it('cada tipo de lugar tem os seus detalhes', () => {
    const todos = ro.predios.flatMap((p) => decalquesDoPredio(p, null, ro.predios).map((d) => ({ p, d })));
    const de = (f: (n: string) => boolean) => todos.filter((x) => f(x.d.nome));
    expect(de((n) => n.startsWith('luta-')).every((x) => ['arena', 'comum'].includes(caraterDe(x.p)))).toBe(true);
    expect(de((n) => n.startsWith('luta-')).length).toBeGreaterThan(5);
    expect(de((n) => n.startsWith('lei-')).length).toBeGreaterThan(8);
    expect(de((n) => n.startsWith('grafite-') || n === 'tres-estrelas').length).toBeGreaterThan(5);
    expect(de((n) => n === 'varal').length).toBeGreaterThan(4);
    expect(de((n) => n === 'flores').every((x) => caraterDe(x.p) === 'rico')).toBe(true);
    expect(de((n) => n === 'flores').length).toBeGreaterThan(10);
    expect(caraterDe(ro.predios.find((p) => p.id === 'senado')!)).toBe('governo');
    expect(batalhaDe(ro.predios.find((p) => p.id === 'copistas')!)).toBe('queimado');
  });

  it('nada fica em cima de janela ou porta, nem sai da parede', () => {
    for (const p of ro.predios)
      for (const d of decalquesDoPredio(p, null, ro.predios)) {
        if (!d.parede || d.floreira) continue;
        const { larg } = medidas(d.parede);
        expect(d.u!).toBeGreaterThanOrEqual(0.3);
        expect(d.u! + d.w).toBeLessThanOrEqual(larg - 0.3 + 1e-6);
        expect(d.parede.y0 + d.v! + d.h).toBeLessThanOrEqual(d.parede.y1 + 1e-6);
        expect(d.v!).toBeGreaterThanOrEqual(d.parede.chao - d.parede.y0);
      }
  });

  it('nada fica numa parede encostada no vizinho (ninguém veria)', () => {
    const dentro = (x: number, z: number, q: (typeof ro.predios)[number]) => x > q.x && x < q.x + q.w && z > q.y && z < q.y + q.h;
    for (const p of ro.predios)
      for (const d of decalquesDoPredio(p, null, ro.predios)) {
        if (!d.parede) continue;
        const { ux, uz, nx, nz } = medidas(d.parede);
        const x = d.parede.a[0] + ux * (d.u! + d.w / 2) + nx * 0.45;
        const z = d.parede.a[1] + uz * (d.u! + d.w / 2) + nz * 0.45;
        expect(ro.predios.some((q) => q !== p && dentro(x, z, q))).toBe(false);
      }
  });

  it('é sempre igual para o mesmo prédio', () => {
    const p = ro.predios.find((x) => x.id === 'insula-rachada')!;
    expect(JSON.stringify(decalquesDoPredio(p).map((d) => [d.nome, d.u, d.v]))).toBe(JSON.stringify(decalquesDoPredio(p).map((d) => [d.nome, d.u, d.v])));
  });

  it('um segredo por bairro, cada um num prédio só', () => {
    const m = segredosDosPredios(ro.predios);
    expect(m.size).toBeGreaterThanOrEqual(12);
    expect(new Set(m.values()).size).toBe(m.size);
  });
});
