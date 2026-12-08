import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { SALA } from '@/game/roma/romaNova';

/**
 * As casas com planta (07/12/2026): toda casa tem que dar para andar inteira (todo cômodo, todo andar),
 * as coisas de olhar e de abrir ficam onde o gladiador chega, e nada da história some.
 */
const ro = criarRoma();

describe('plantas das casas', () => {
  for (const [id, pl] of Object.entries(PLANTAS)) {
    it(`${id}: dá para andar a casa inteira`, () => {
      const p = ro.predios.find((q) => q.id === id);
      expect(p, `o prédio ${id} existe`).toBeTruthy();
      expect(p!.tipo).toBe('grande');
      const ids = pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));
      const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
      // anda por todos os andares a partir da porta (as escadas ligam os andares)
      const visto = new Set<string>();
      const fila: [number, number, number][] = [[0, pl.porta, pl.andares[0]!.h - 2]];
      while (fila.length) {
        const [k, x, y] = fila.pop()!;
        const ch = `${k}|${x}|${y}`;
        if (visto.has(ch)) continue;
        const s = ro.salas[ids[k]!]!;
        if (x < 0 || y < 0 || x >= s.w || y >= s.h || !anda(s.grade[y * s.w + x]!)) continue;
        visto.add(ch);
        fila.push([k, x + 1, y], [k, x - 1, y], [k, x, y + 1], [k, x, y - 1]);
        for (const e of pl.escadas ?? [])
          if (x === e.x && y === e.y + 1) for (let j = e.de; j <= e.ate; j++) if (j !== k) fila.push([j, x, y]);
      }
      // todo cômodo tem pelo menos um quadradinho onde se chega
      pl.andares.forEach((a, k) =>
        a.comodos.forEach((c) => {
          let tem = false;
          for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (visto.has(`${k}|${x}|${y}`)) tem = true;
          expect(tem, `${id}: o cômodo "${c.nome}" (andar ${k}) tem que ter chegada`).toBe(true);
        }),
      );
      // o que olhar/abrir fica num chão onde se chega (ou do lado de um)
      const perto = (k: number, x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${k}|${x + dx!}|${y + dy!}`));
      for (const o of pl.olhar ?? []) expect(perto(o.andar, o.x, o.y), `${id}: olhar em ${o.andar},${o.x},${o.y} sem chegada`).toBe(true);
      for (const c of [...(pl.camas ?? []), ...(pl.sentar ?? [])]) expect(perto(c.andar, c.x, c.y), `${id}: cama/assento em ${c.andar},${c.x},${c.y} sem chegada`).toBe(true);
      // a entrada de cada andar é chão
      ids.forEach((sid) => {
        const s = ro.salas[sid]!;
        const [ex, ey] = s.entrada;
        expect(anda(s.grade[ey * s.w + ex]!), `${sid}: entrada ${ex},${ey} tem que ser chão`).toBe(true);
      });
      // os móveis ficam dentro de um cômodo
      pl.andares.forEach((a, k) =>
        a.comodos.forEach((c) =>
          (c.moveis ?? []).forEach(([x, y]) => expect(x >= c.r[0] && x <= c.r[2] && y >= c.r[1] && y <= c.r[3], `${id}: móvel ${x},${y} fora de "${c.nome}" (andar ${k})`).toBe(true)),
        ),
      );
    });
  }

  // 08/12/2026, o Lucas: "Nenhum cômodo pode ficar sem móveis". Todo cômodo (corredor e patamar de escada
  // também) tem pelo menos max(3, área/7) móveis, e cômodo grande (30 quadradinhos ou mais) tem alguma coisa
  // no meio, longe das paredes, para o chão não ficar vazio.
  it('nenhum cômodo fica vazio: móveis que chegam para o tamanho, e coisa no meio dos grandes', () => {
    const vazios: string[] = [];
    for (const [id, pl] of Object.entries(PLANTAS))
      pl.andares.forEach((a, k) =>
        a.comodos.forEach((c) => {
          const [x0, y0, x1, y1] = c.r;
          const area = (x1 - x0 + 1) * (y1 - y0 + 1);
          const ms = (c.moveis ?? []).filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
          // a escada conta como móvel do cômodo onde ela fica
          const esc = (pl.escadas ?? []).filter((e) => k >= e.de && k <= e.ate && e.x >= x0 && e.x <= x1 && e.y >= y0 && e.y <= y1);
          const todos = [...ms.map(([x, y]) => [x, y] as const), ...esc.map((e) => [e.x, e.y] as const)];
          const precisa = Math.max(3, Math.ceil(area / 7));
          if (todos.length < precisa) vazios.push(`${id} "${c.nome}" (andar ${k}): ${todos.length} de ${precisa} móveis`);
          if (area >= 30 && !todos.some(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1)) vazios.push(`${id} "${c.nome}" (andar ${k}): nada no meio`);
        }),
      );
    expect(vazios).toEqual([]);
  });

  it('as coisas que moravam dentro dos prédios com planta continuam existindo, dentro da casa', () => {
    for (const id of Object.keys(PLANTAS)) {
      const p = ro.predios.find((q) => q.id === id)!;
      const naRua = ro.coisas.filter((c) => c.andar === 'rua' && c.x >= p.x && c.x < p.x + p.w && c.y >= p.y && c.y < p.y + p.h - 1);
      expect(naRua.map((c) => c.id), `${id}: nada pode ficar no chão de rua de dentro`).toEqual([]);
    }
  });
});
