import { describe, expect, it } from 'vitest';
import { romaNova } from '../src/game/roma/criarRoma';
import { abrirObstaculo, fechadoEm, novaRoma, passagemLivre, pertoRoma, solido, tamanhoDo, trocarHeroi, HEROIS, type Andar, type EstadoRoma, type Roma } from '../src/game/roma/romaNova';

/** Tudo o que dá para alcançar andando (e usando as passagens livres), a partir do começo. */
function alcance(r: Roma, s: EstadoRoma): Set<string> {
  const visto = new Set<string>();
  const fila: [Andar, number, number][] = [['rua', r.inicio[0], r.inicio[1]]];
  const livre = (a: Andar, x: number, y: number) => !solido(r, a, x, y) && !fechadoEm(r, s, a, x + 0.5, y + 0.8);
  const portas = new Map<string, [Andar, number, number][]>();
  const liga = (a: Andar, x: number, y: number, b: [Andar, number, number]) => {
    const k = `${a}|${x}|${y}`;
    portas.set(k, [...(portas.get(k) ?? []), b]);
  };
  for (const g of r.passagens) {
    if (!passagemLivre(r, s, g)) continue;
    liga(g.a.andar, g.a.x, g.a.y, [g.b.andar, g.b.x, g.b.y]);
    liga(g.b.andar, g.b.x, g.b.y, [g.a.andar, g.a.x, g.a.y]);
  }
  for (const p of r.predios) if (p.sala && p.porta !== undefined && r.salas[p.sala]) {
    const sala = r.salas[p.sala]!;
    liga('rua', p.porta, p.y + p.h, [`sala:${sala.id}`, sala.entrada[0], sala.entrada[1]]);
    liga(`sala:${sala.id}`, sala.entrada[0], sala.entrada[1], ['rua', p.porta, p.y + p.h]);
  }
  // 10/12: as portas de dentro (a do prédio com planta que leva à sala dos atos, a ala, e a de volta)
  for (const [id, sala] of Object.entries(r.salas)) for (const q of sala.portas ?? []) liga(`sala:${id}`, q.x, q.y, [q.para.andar, q.para.x, q.para.y]);
  while (fila.length) {
    const [a, x, y] = fila.pop()!;
    const k = `${a}|${x}|${y}`;
    if (visto.has(k)) continue;
    visto.add(k);
    const [w, h] = tamanhoDo(r, a);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || !livre(a, nx, ny)) continue;
      fila.push([a, nx, ny]);
    }
    for (const b of portas.get(k) ?? []) fila.push(b);
  }
  return visto;
}

const perto = (vis: Set<string>, a: Andar, x: number, y: number) => {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (vis.has(`${a}|${x + dx}|${y + dy}`)) return true;
  return false;
};

describe('abrir caminho', () => {
  const r = romaNova();

  it('cada gladiador tem três caminhos, e cada caminho é de verdade', () => {
    for (const h of HEROIS) expect(r.obstaculos.filter((o) => o.quem === h)).toHaveLength(3);
    for (const o of r.obstaculos) {
      expect(!!o.fecha || !!o.passagem, o.id).toBe(true);
      if (o.passagem) expect(r.passagens.some((g) => g.id === o.passagem), o.id).toBe(true);
    }
  });

  it('com tudo fechado, só fica de fora o que está guardado atrás de um caminho', () => {
    const s = novaRoma(r);
    const vis = alcance(r, s);
    const guardado = new Set(r.obstaculos.flatMap((o) => o.guarda ?? []));
    const fora = r.coisas.filter((c) => !perto(vis, c.andar, c.x, c.y)).map((c) => c.id).filter((id) => !guardado.has(id));
    expect(fora).toEqual([]);
    const pessoasFora = r.pessoas.filter((p) => !perto(vis, p.andar, p.rota[0]![0], p.rota[0]![1])).map((p) => p.id);
    expect(pessoasFora).toEqual([]);
    // e cada caminho se alcança com ele fechado
    for (const o of r.obstaculos) expect(perto(vis, o.andar, o.x, o.y) || perto(vis, o.andar, o.x, o.y + 1) || perto(vis, o.andar, o.x - 1, o.y), o.id).toBe(true);
  });

  it('com tudo aberto, o que estava guardado aparece', () => {
    const s = { ...novaRoma(r), abertos: r.obstaculos.map((o) => o.id) };
    const vis = alcance(r, s);
    for (const id of r.obstaculos.flatMap((o) => o.guarda ?? [])) {
      const c = r.coisas.find((k) => k.id === id);
      expect(c && perto(vis, c.andar, c.x, c.y), id).toBe(true);
    }
  });

  it('o gladiador errado não abre; o certo abre e fica aberto', () => {
    const o = r.obstaculos.find((k) => k.quem === 'octavius')!;
    let s = novaRoma(r);
    const errado = abrirObstaculo(s, o);
    expect(errado.abriu).toBe(false);
    expect(errado.falas.length).toBeGreaterThan(1);
    s = trocarHeroi(s);
    expect(s.quem).toBe('octavius');
    const certo = abrirObstaculo(s, o);
    expect(certo.abriu).toBe(true);
    expect(certo.s.abertos).toContain(o.id);
    expect(trocarHeroi(trocarHeroi(certo.s)).quem).toBe('cassius');
  });

  it('na frente do caminho fechado, o botão mostra o caminho (e a passagem só depois de abrir)', () => {
    const o = r.obstaculos.find((k) => k.id === 'pedra-observatorio')!;
    const s: EstadoRoma = { ...novaRoma(r), x: o.x + 0.5, y: o.y + 1.8, dir: 'cima' };
    expect(pertoRoma(r, s)?.tipo).toBe('obstaculo');
    const depois = { ...s, abertos: [o.id], x: o.x + 0.5, y: o.y + 0.7 };
    const alvo = pertoRoma(r, depois);
    expect(alvo?.tipo).toBe('passagem');
  });
});
