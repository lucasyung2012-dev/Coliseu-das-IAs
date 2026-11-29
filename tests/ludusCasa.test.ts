import { desafioDoAto, mapaDaCasa, medalhaDoTempo, mundoDaCasa, trofeus } from '@/game/historia/ludusCasa';
import { livre, type Mundo } from '@/game/historia/mundo';
import { cobrarDesafio, criarSaveUnica, ganharMedalha } from '@/game/historia/saves';

/** O Ludus melhor (28/11/2026): a casa cresce com a história. */
const todos = ['almirante-ferrugem', 'cacador-sombras', 'feitor-tambor', 'leao-mecanico', 'pretor-de-aco', 'guardiao-aqueduto', 'sibila-corrompida', 'almirante-aco', 'gigante-sombras', 'censor-tita'];

function alcancaveis(m: Mundo): Set<string> {
  const ok = (x: number, y: number) => y >= 0 && y < m.mapa.length && x >= 0 && x < m.mapa[0]!.length && livre(m, x + 0.5, y + 0.8);
  const visto = new Set<string>([`${m.inicio[0]},${m.inicio[1]}`]);
  const fila: [number, number][] = [m.inicio];
  for (let i = 0; i < fila.length; i++) {
    const [x, y] = fila[i]!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const k = `${x + dx},${y + dy}`;
      if (visto.has(k) || !ok(x + dx, y + dy)) continue;
      visto.add(k);
      fila.push([x + dx, y + dy]);
    }
  }
  return visto;
}

describe('O Ludus melhor', () => {
  it('o mapa tem sempre o mesmo tamanho, em qualquer ato', () => {
    for (const ato of [3, 4, 5, 6]) {
      const m = mapaDaCasa(ato, todos.slice(0, ato * 2));
      for (const l of m) expect(l.length).toBe(m[0]!.length);
    }
  });

  it('dá para chegar perto de tudo: troféus, cantos, boneco, forja, poste, quadro, portão e a saída', () => {
    for (const ato of [3, 4, 5, 6]) {
      const save = criarSaveUnica();
      const m = mundoDaCasa({ ato, vencidos: todos, save });
      const visto = alcancaveis(m);
      const perto = (x: number, y: number) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visto.has(`${x + dx!},${y + dy!}`));
      for (const c of m.coisas) expect(perto(c.x, c.y), `${ato} ${c.id}`).toBe(true);
      for (const p of m.pessoas) for (const [x, y] of p.rota) expect(visto.has(`${x},${y}`), `${ato} ${p.id}`).toBe(true);
      const py = m.mapa.findIndex((l) => l.includes('P'));
      expect(perto(m.mapa[py]!.indexOf('P'), py)).toBe(true);
    }
  });

  it('cada chefão vencido vira um troféu; o resto são pedestais vazios', () => {
    expect(trofeus(todos.slice(0, 4))).toHaveLength(4);
    const m = mapaDaCasa(4, todos.slice(0, 4)).join('');
    expect(m.split('+').length - 1).toBe(4);
    expect(m.split('-').length - 1).toBe(8);
  });

  it('o canto de cada um muda com o ato', () => {
    const save = criarSaveUnica();
    const canto = (ato: number) => mundoDaCasa({ ato, vencidos: [], save }).coisas.find((c) => c.id === 'canto-helios')!.falas[0]!.texto;
    expect(canto(3)).not.toBe(canto(4));
    expect(canto(6)).toMatch(/planetário/);
    expect(mapaDaCasa(3, []).join('')).not.toContain('U');
    expect(mapaDaCasa(4, []).join('')).toContain('U');
  });

  it('quem foi salvo aparece no pátio a partir do ato certo', () => {
    const save = criarSaveUnica();
    const quem = (ato: number) => mundoDaCasa({ ato, vencidos: [], save }).pessoas.map((p) => p.quem);
    expect(quem(3)).not.toContain('livia');
    expect(quem(4)).toContain('livia');
    expect(quem(4)).not.toContain('sibila');
    expect(quem(5)).toContain('sibila');
  });

  it('a medalha do revezamento sai pelo tempo e fica sempre a melhor', () => {
    expect(medalhaDoTempo(40)).toBe(3);
    expect(medalhaDoTempo(60)).toBe(2);
    expect(medalhaDoTempo(120)).toBe(1);
    const s = ganharMedalha(ganharMedalha(criarSaveUnica(), 3), 1);
    expect(s.ludus?.medalha).toBe(3);
  });

  it('o desafio do Brutus dá as peças uma vez só', () => {
    const d = desafioDoAto(3)!;
    let s = criarSaveUnica();
    expect(d.feito(s, [])).toBe(false);
    s = ganharMedalha(s, 1);
    expect(d.feito(s, [])).toBe(true);
    const uma = cobrarDesafio(s, d.id, d.pecas);
    expect(uma.pecas).toBe((s.pecas ?? 0) + d.pecas);
    expect(cobrarDesafio(uma, d.id, d.pecas)).toBe(uma);
    expect(desafioDoAto(6)!.id).toBe('desafio-6');
  });
});

describe('os foragidos de Roma à noite moram no Ludus', () => {
  it('quem foi achado aparece no pátio, em chão livre', async () => {
    const { mundoDaCasa } = await import('@/game/historia/ludusCasa');
    const { criarSaveUnica } = await import('@/game/historia/saves');
    const { livre } = await import('@/game/historia/mundo');
    const save = { ...criarSaveUnica(), capitulo: 4, roma: { foragidos: ['foragido-pavio', 'foragido-tecla', 'foragido-ferrolho', 'foragido-garoa', 'foragido-bigorna', 'foragido-parafusinha'] } };
    const m = mundoDaCasa({ ato: 4, vencidos: [], save });
    const moradores = m.pessoas.filter((p) => p.id.startsWith('morador-'));
    expect(moradores.length).toBe(6);
    for (const p of moradores) expect(livre(m, p.rota[0]![0] + 0.5, p.rota[0]![1] + 0.8), p.id).toBe(true);
    const sem = mundoDaCasa({ ato: 4, vencidos: [], save: { ...save, roma: {} } });
    expect(sem.pessoas.some((p) => p.id.startsWith('morador-'))).toBe(false);
  });
});
