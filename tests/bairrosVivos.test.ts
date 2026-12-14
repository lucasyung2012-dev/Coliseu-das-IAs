import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { ERROS_RECANTOS } from '@/game/roma/plantasRecantos';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { PLANTAS_BAIRROS_VIVOS } from '@/game/roma/plantasBairrosVivos';
import { CURIOSIDADES } from '@/game/roma/curiosidades';
import { TAREFAS } from '@/game/roma/bairrosVivos';
import { LARGURA, RUA, SALA, baseDe, falasDaCoisa, ruaSolida } from '@/game/roma/romaNova';
import { movel3d } from '@/features/roma/moveis3d';

/**
 * OS BAIRROS VIVOS (14/12/2026): Termas, Via Ápia, Palatino, arredores do Coliseu, Ludus, Fórum e Baixada
 * ganharam gente com rotina, coisas do ofício, casas de abrir (a Rua do Fornalheiro, atrás das termas) e uma
 * tarefa pequena por bairro: achar três curiosidades que contam a mesma história.
 */
const ro = criarRoma();
const W = LARGURA;
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;

function alcanceDaRua() {
  const rua = ro.grades.rua;
  const H = rua.length / W;
  const chega = new Uint8Array(W * H);
  const [x0, y0] = ro.inicio;
  const fila = [y0 * W + x0];
  chega[fila[0]!] = 1;
  while (fila.length) {
    const q = fila.pop()!;
    const x = q % W;
    const y = (q / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (chega[j] || ruaSolida(rua[j]!)) continue;
      chega[j] = 1;
      fila.push(j);
    }
  }
  return (x: number, y: number) => chega[y * W + x] === 1;
}
const chega = alcanceDaRua();
const perto = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => chega(x + dx!, y + dy!));

describe('os bairros vivos', () => {
  it('o montador das plantas não achou nada de errado', () => {
    expect(ERROS_RECANTOS).toEqual([]);
  });

  it('as casas da Rua do Fornalheiro abrem da rua, cada uma com a sua planta', () => {
    const ids = Object.keys(PLANTAS_BAIRROS_VIVOS);
    expect(ids.length).toBe(6);
    const desenhos = new Set<string>();
    for (const id of ids) {
      expect(PLANTAS[id], id).toBe(PLANTAS_BAIRROS_VIVOS[id]);
      const p = ro.predios.find((q) => q.id === id)!;
      expect(p, id).toBeTruthy();
      expect(p.sala, id).toBe(`casa-${id}`);
      const [x, y] = [p.porta!, baseDe(p)];
      expect(ro.grades.rua[y * W + x], `${id}: a frente da porta`).not.toBe(RUA.FORA);
      expect(chega(x, y), `${id}: chega-se na porta (${x},${y})`).toBe(true);
      const pl = PLANTAS_BAIRROS_VIVOS[id]!;
      desenhos.add(pl.andares[0]!.comodos.map((c) => c.r.join(',')).join('|'));
      const s = ro.salas[`casa-${id}`]!;
      expect(anda(s.grade[(pl.andares[0]!.h - 2) * s.w + pl.porta]!), `${id}: entra-se pela porta`).toBe(true);
    }
    expect(desenhos.size).toBe(ids.length);
  });

  it('toda gente nova, coisa nova e tarefa fica onde se chega andando', () => {
    const erros: string[] = [];
    for (const p of ro.pessoas) if (/^(igneo|rustico|prisca|aquila|galla|popilia|fabia-banquete|hostilio|lucia-banquete|rosea|tiburcio|sergia|valeria|nico-exvotos|livio-agua|lepido|nono|druso|galateia|pupo|tiria|diao|lino-areia|atico|hilario|vipsania|terencio|sabina-forum|ninfa|poncio|tuco|bia)$/.test(p.id) && p.andar === 'rua') for (const [x, y] of p.rota) if (!perto(x, y)) erros.push(`${p.id} ${x},${y}`);
    for (const c of ro.coisas) if (/^(vivo-|tarefa-)/.test(c.id) && c.andar === 'rua' && !perto(c.x, c.y)) erros.push(`${c.id} ${c.x},${c.y}`);
    expect(erros).toEqual([]);
  });

  it('cada tarefa: fechada até achar as três curiosidades, que existem e estão na cidade', () => {
    expect(TAREFAS.length).toBe(7);
    const ids = new Set(CURIOSIDADES.map((c) => c.id));
    for (const t of TAREFAS) {
      const c = ro.coisas.find((q) => q.id === t.id)!;
      expect(c, t.id).toBeTruthy();
      expect(t.achar.length).toBe(3);
      for (const a of t.achar) {
        expect(ids.has(a.replace(/^curiosidade-/, '')) || ids.has(a), a).toBe(true);
        expect(ro.coisas.some((q) => q.id === a || q.id === `curiosidade-${a}`), a).toBe(true);
      }
      const fechada = falasDaCoisa(c, {} as never);
      const aberta = falasDaCoisa(c, { achados: c.fechadaAte!.achados } as never);
      expect(fechada).not.toEqual(aberta);
    }
  });

  describe('os móveis da rua têm 3D', () => {
    beforeAll(() => {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    });
    afterAll(() => vi.restoreAllMocks());
    it('todo enfeite "movel" vira um modelo', () => {
      const ms = ro.enfeites.filter((e) => e.tipo === 'movel');
      expect(ms.length).toBeGreaterThan(5);
      for (const e of ms) expect(movel3d(e.modelo!, 0, 0, 0, 0, Math.max(1, (e.ate ?? e.x + 1) - e.x), 1), `${e.id} ${e.modelo}`).toBeTruthy();
    });
  });
});
