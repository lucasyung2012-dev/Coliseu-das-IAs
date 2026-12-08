import { criarRoma } from '@/game/roma/criarRoma';
import { costa } from '@/game/roma/geografia';
import { ALTURA, LARGURA, RUA, baseDe, ruaSolida } from '@/game/roma/romaNova';

/**
 * OS RECANTOS (08/12/2026, o Lucas no Argileto: "por que aqui tá fechado?"). Dentro da cidade não sobra
 * nenhum bloco de névoa: cada vazio virou um lugar, e tudo o que se anda nele chega nas ruas de verdade.
 */
const ro = criarRoma();
const rua = ro.grades.rua;
const W = LARGURA;
const H = ALTURA;

/** Os pedaços de névoa que não encostam na beira do mapa (o mar entre os molhes não conta: é água). */
function nevoaFechada(min: number) {
  const visto = new Uint8Array(W * H);
  const pedacos: { n: number; x: number; y: number }[] = [];
  const nevoa = (k: number) => rua[k] === RUA.FORA && !((k / W | 0) + 0.5 > costa((k % W) + 0.5));
  for (let k = 0; k < W * H; k++) {
    if (visto[k] || !nevoa(k)) continue;
    visto[k] = 1;
    const fila = [k];
    let n = 0;
    let beira = false;
    while (fila.length) {
      const q = fila.pop()!;
      n++;
      const x = q % W;
      const y = (q / W) | 0;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) beira = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (visto[j] || !nevoa(j)) continue;
        visto[j] = 1;
        fila.push(j);
      }
    }
    if (!beira && n >= min) pedacos.push({ n, x: k % W, y: (k / W) | 0 });
  }
  return pedacos;
}

/** Até onde se chega andando pela rua, saindo do começo. */
function alcance() {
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
  return (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && chega[y * W + x] === 1;
}

describe('os recantos: nenhum bloco fechado dentro da cidade', () => {
  it('não sobra nenhum pedaço de névoa de 12 quadradinhos ou mais cercado pela cidade', () => {
    expect(nevoaFechada(12)).toEqual([]);
  });

  const chega = alcance();
  const perto = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => chega(x + dx!, y + dy!));

  it('o Argileto tem lugar dos dois lados: o Largo da Fonte a oeste e o Beco das Bancas a leste', () => {
    expect(chega(205, 111)).toBe(true); // o Largo da Fonte
    expect(chega(230, 115)).toBe(true); // o Beco das Bancas
    // e dá para atravessar do Argileto para os dois sem dar a volta
    expect(chega(211, 111)).toBe(true);
    expect(chega(216, 116)).toBe(true);
  });

  it('cada casa nova tem a porta virada para uma rua onde se chega andando', () => {
    const casas = ro.predios.filter((p) => p.id.startsWith('recanto-'));
    expect(casas.length).toBeGreaterThan(20);
    for (const p of casas) expect(chega(p.porta!, baseDe(p)), p.id).toBe(true);
    const fachadas = casas.map((p) => JSON.stringify(p.estilo));
    expect(new Set(fachadas).size).toBe(fachadas.length);
  });

  it('cada coisa para olhar nos recantos fica num lugar onde se chega (nenhum canto preso)', () => {
    const coisas = ro.coisas.filter((c) => c.id.startsWith('recanto-'));
    expect(coisas.length).toBeGreaterThan(15);
    for (const c of coisas) expect(perto(c.x, c.y), `${c.id} em ${c.x},${c.y}`).toBe(true);
    for (const c of coisas) for (const f of c.falas) expect(f.texto.toLowerCase()).not.toContain('subura');
  });
});
