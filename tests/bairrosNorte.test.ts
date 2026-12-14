import { describe, expect, it } from 'vitest';
import { criarRoma } from '@/game/roma/criarRoma';
import { ERROS_RECANTOS } from '@/game/roma/plantasRecantos';
import { PLANTAS_NORTE } from '@/game/roma/plantasNorte';
import { PLANTAS } from '@/game/roma/plantasDaCidade';
import { lancesDaEscada, type Planta } from '@/game/roma/plantas';
import { LARGURA, SALA, baseDe, ruaSolida } from '@/game/roma/romaNova';
import { NADA, OBJETOS, falarCom, pedidosAtivos, type EstadoObjetos } from '@/game/roma/objetosDaHistoria';
import { MARCO_FEDRO_DEVOLVIDO, MARCO_PEDIDO_FEDRO } from '@/game/roma/missaoLivros';

/**
 * O CAMPO NORTE E A RUA DOS LIVROS (14/12/2026): as casas novas da Rua do Teatro e a segunda fileira da Rua dos
 * Livros abrem, com as regras das casas dos recantos; a missão do livro do Fedro anda do começo ao fim; e cada
 * pessoa nova se alcança da rua.
 */
const ro = criarRoma();
const CASAS = Object.keys(PLANTAS_NORTE);
const anda = (v: number) => v === SALA.PISO || v === SALA.TAPETE || v === SALA.SAIDA;
const idsDe = (id: string, pl: Planta) => pl.andares.map((_, k) => (k === 0 ? `casa-${id}` : `casa-${id}-${k}`));

function alcanceDaRua() {
  const rua = ro.grades.rua;
  const W = LARGURA;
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

describe('as casas do Campo Norte e da Rua dos Livros', () => {
  it('são as onze, valem na cidade, e o montador não achou nada de errado', () => {
    expect(CASAS.sort()).toEqual(['livros-cartas', 'livros-estantes', 'livros-iluminuras', 'livros-papiros', 'livros-sebo', 'norte-bastidores', 'norte-figurinos', 'norte-oferendas', 'norte-taberna', 'obra-barracao', 'copistas-alojamento'].sort());
    for (const id of CASAS) expect(PLANTAS[id], id).toBe(PLANTAS_NORTE[id]);
    expect(ERROS_RECANTOS).toEqual([]);
  });

  it('nenhum térreo repete o desenho de outra casa da cidade', () => {
    const desenho = (pl: Planta) => pl.andares[0]!.comodos.map((c) => c.r.join(',')).join('|');
    const outros = new Map(Object.entries(PLANTAS).filter(([id]) => !CASAS.includes(id)).map(([id, pl]) => [desenho(pl), id]));
    const meus = CASAS.map((id) => desenho(PLANTAS_NORTE[id]!));
    expect(new Set(meus).size).toBe(meus.length);
    for (const id of CASAS) expect(outros.get(desenho(PLANTAS_NORTE[id]!)), id).toBeUndefined();
  });

  it('cada porta abre da rua, e a frente da porta se alcança andando', () => {
    const chega = alcanceDaRua();
    for (const id of CASAS) {
      const p = ro.predios.find((q) => q.id === id)!;
      expect(p, id).toBeTruthy();
      expect(p.tipo, id).toBe('grande');
      expect(p.sala, id).toBe(`casa-${id}`);
      expect(chega(p.porta!, baseDe(p)), `${id}: a frente da porta`).toBe(true);
    }
  });

  for (const id of CASAS) {
    it(`${id}: casa de verdade, e todo chão livre se alcança da porta`, () => {
      const pl = PLANTAS_NORTE[id]!;
      const a = pl.andares[0]!;
      expect(a.w * a.h).toBeGreaterThanOrEqual(780);
      expect(a.comodos.length).toBeGreaterThanOrEqual(7);
      const nomes = pl.andares.flatMap((an) => an.comodos.map((c) => c.nome)).join(' | ');
      for (const r of [/quarto/, /cozinha/, /sala/, /lavatório|latrina/]) expect(nomes).toMatch(r);
      expect((pl.olhar ?? []).filter((o) => o.escondida).length, 'um segredo escondido').toBeGreaterThanOrEqual(1);
      const ids = idsDe(id, pl);
      const visto = new Set<string>();
      const fila: [number, number, number][] = [[0, pl.porta, a.h - 2]];
      while (fila.length) {
        const [k, x, y] = fila.pop()!;
        const ch = `${k}|${x}|${y}`;
        if (visto.has(ch)) continue;
        const s = ro.salas[ids[k]!]!;
        if (x < 0 || y < 0 || x >= s.w || y >= s.h || !anda(s.grade[y * s.w + x]!)) continue;
        visto.add(ch);
        fila.push([k, x + 1, y], [k, x - 1, y], [k, x, y + 1], [k, x, y - 1]);
        for (const e of pl.escadas ?? []) if (x === e.x && y === e.y + 1) for (const [p, q] of lancesDaEscada(e)) if (p === k || q === k) fila.push([p === k ? q : p, x, y]);
      }
      const presos: string[] = [];
      pl.andares.forEach((an, k) => {
        const s = ro.salas[ids[k]!]!;
        for (const c of an.comodos)
          for (let y = c.r[1]; y <= c.r[3]; y++) for (let x = c.r[0]; x <= c.r[2]; x++) if (anda(s.grade[y * s.w + x]!) && !visto.has(`${k}|${x}|${y}`)) presos.push(`${k}:${x},${y}`);
      });
      expect(presos.slice(0, 8)).toEqual([]);
    });
  }

  it('os bastidores descem pelo alçapão do palco até o porão das máquinas', () => {
    const pl = PLANTAS_NORTE['norte-bastidores']!;
    expect(pl.andares[1]!.nivel).toBe(-1);
    expect(pl.escadas?.length).toBe(1);
  });
});

describe('a missão do livro do Fedro', () => {
  const fala = (quem: string, e: EstadoObjetos) => falarCom(quem, e, 'cassius');

  it('a Sulpícia pede, a Fábia dá, o Silvano costura e a Sulpícia dá o cartão', () => {
    expect(fala('fabia', NADA), 'a Fábia não fala do livro antes do pedido').toBeNull();
    expect(fala('silvano', NADA)).toBeNull();
    const r1 = fala('sulpicia', NADA)!;
    expect(r1.e.marcos).toContain(MARCO_PEDIDO_FEDRO);
    expect(pedidosAtivos(r1.e).map((p) => p.id)).toContain('fedro');
    expect(fala('sulpicia', r1.e), 'pedido feito: as falas de sempre').toBeNull();
    const r2 = fala('fabia', r1.e)!;
    expect(r2.e.tem).toContain('fabulas-queimadas');
    const r3 = fala('silvano', r2.e)!;
    expect(r3.e.tem).toContain('fabulas-costuradas');
    expect(r3.e.tem).not.toContain('fabulas-queimadas');
    const r4 = fala('sulpicia', r3.e)!;
    expect(r4.e.tem).toContain('cartao-de-leitor');
    expect(r4.e.marcos).toContain(MARCO_FEDRO_DEVOLVIDO);
    expect(pedidosAtivos(r4.e).map((p) => p.id)).not.toContain('fedro');
    for (const q of ['sulpicia', 'fabia', 'silvano']) expect(fala(q, r4.e), `${q} depois do fim`).toBeNull();
    for (const r of [r1, r2, r3, r4]) for (const f of r.falas) expect(f.texto.length).toBeGreaterThan(0);
  });

  it('os objetos novos existem na mochila, com desenho', () => {
    for (const id of ['fabulas-queimadas', 'fabulas-costuradas', 'cartao-de-leitor']) {
      expect(OBJETOS[id], id).toBeTruthy();
      expect(OBJETOS[id]!.icone.length).toBeGreaterThan(0);
    }
  });

  it('as três pessoas da missão estão na cidade', () => {
    for (const id of ['sulpicia', 'fabia', 'silvano']) expect(ro.pessoas.some((p) => p.id === id), id).toBe(true);
  });
});
