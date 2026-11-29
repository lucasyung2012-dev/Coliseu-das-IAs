import { esconderijoEm, inimigoQueViu, ladrilhoEm, livre, marcarVisto, vencerInimigo, novoMundo, passoMundo, pertoDe, saidaAbertaMundo, type EntradaMundo } from '@/game/historia/mundo';
import { MAPAS, MUNDOS, mundoDoExplorar, mundoDoLudus } from '@/game/historia/mundos';
import { CAPITULOS } from '@/game/historia/roteiro';
import { CAP_SECRETO } from '@/game/historia/roteiro4';

/** O mundo visto de cima (22/11/2026): andar livre, paredes, interagir e a saída. */
const nada: EntradaMundo = { cima: false, baixo: false, esq: false, dir: false };
const m = MUNDOS['biblioteca-noite']!;

describe('o mundo visto de cima', () => {
  it('o mapa é um retângulo, o começo é livre e a saída existe', () => {
    const largura = m.mapa[0]!.length;
    for (const linha of m.mapa) expect(linha.length).toBe(largura);
    const s = novoMundo(m);
    expect(livre(m, s.x, s.y)).toBe(true);
    expect(m.mapa.some((l) => l.includes('P'))).toBe(true);
  });

  it('a rota de cada pessoa só passa por chão', () => {
    for (const p of m.pessoas) {
      for (const [x, y] of p.rota) expect(livre(m, x + 0.5, y + 0.8), `${p.id} em ${x},${y}`).toBe(true);
    }
  });

  it('anda e as paredes seguram (desliza encostado)', () => {
    let s = novoMundo(m);
    const x0 = s.x;
    for (let k = 0; k < 20; k++) s = passoMundo(m, s, { ...nada, dir: true }, 50);
    expect(s.x).toBeGreaterThan(x0 + 2);
    expect(s.dir).toBe('dir');
    // Para baixo até a parede: não atravessa.
    for (let k = 0; k < 80; k++) s = passoMundo(m, s, { ...nada, baixo: true }, 50);
    // Os pés param na beirada da parede de baixo (linha 14), sem entrar nela.
    expect(ladrilhoEm(m, s.x, s.y - 0.05)).not.toBe('#');
    expect(s.y).toBeLessThan(14.05);
    expect(livre(m, s.x, s.y)).toBe(true);
  });

  it('durante a conversa ninguém anda', () => {
    const s = novoMundo(m);
    const r = passoMundo(m, s, { ...nada, dir: true }, 200, true);
    expect(r.x).toBe(s.x);
  });

  it('acha a coisa na frente do gladiador', () => {
    // Em pé embaixo da estante (7, 11), olhando para cima.
    const s = { ...novoMundo(m), x: 7.5, y: 12.8, dir: 'cima' as const };
    const alvo = pertoDe(m, s);
    expect(alvo?.tipo === 'coisa' && alvo.c.id).toBe('estante');
  });

  it('a saída só abre depois de falar com a Lívia', () => {
    const s = novoMundo(m);
    expect(saidaAbertaMundo(m, s)).toBe(false);
    expect(saidaAbertaMundo(m, marcarVisto(s, 'livia'))).toBe(true);
    // Na escada, com a Lívia vista: acaba.
    const naSaida = { ...marcarVisto(s, 'livia'), x: 22.5, y: 13.8 };
    expect(passoMundo(m, naSaida, nada, 20).fim).toBe(true);
    expect(passoMundo(m, { ...s, x: 22.5, y: 13.8 }, nada, 20).fim).toBe(false);
  });

  it('está no capítulo 1 do Cassius', () => {
    expect(CAPITULOS.claude[0]!.cenas.some((c) => c.tipo === 'mundo' && c.mundo === m.id)).toBe(true);
  });
});

describe('os mapas das cenas de explorar (os três caminhos e o secreto)', () => {
  const cenas = [...Object.values(CAPITULOS).flat(), CAP_SECRETO]
    .flatMap((cap) => cap.cenas)
    .flatMap((c) => (c.tipo === 'explorar' && c.mapa ? [c] : []));

  it('toda cena de explorar virou mapa (menos a jaula, que é dentro da carroça)', () => {
    const todas = [...Object.values(CAPITULOS).flat(), CAP_SECRETO].flatMap((cap) => cap.cenas);
    const semMapa = todas.flatMap((c) => (c.tipo === 'explorar' && !c.mapa ? [c.id] : []));
    expect(semMapa).toEqual(['c2-jaula']);
    expect(cenas).toHaveLength(22);
  });

  it.each(cenas.map((c) => [c.id, c] as const))('%s: mapa certinho, todos os pontos no mapa e saída', (_, cena) => {
    const layout = MAPAS[cena.mapa!]!;
    expect(layout).toBeDefined();
    const largura = layout.mapa[0]!.length;
    for (const linha of layout.mapa) expect(linha.length).toBe(largura);
    for (const p of cena.pontos) expect(layout.pontos[p.id], `${cena.id}: ${p.id}`).toBeDefined();
    const m = mundoDoExplorar(cena, layout);
    // Cada cena tem a sua saída: um lugar do mapa (com nome) ou o botão de seguir (sem P, e com algo para ver antes).
    expect(m.saida, `${cena.id} sem saída definida`).toBeDefined();
    const temP = m.mapa.some((l) => l.includes('P'));
    expect(temP).toBe(!!m.saida?.estilo);
    if (!temP) expect(cena.pontos.some((p) => p.obrigatorio)).toBe(true);
    expect(m.saida?.rotulo).not.toBe('SAÍDA');
    expect(livre(m, m.inicio[0] + 0.5, m.inicio[1] + 0.8)).toBe(true);
    for (const pessoa of m.pessoas) for (const [x, y] of pessoa.rota) expect(livre(m, x + 0.5, y + 0.8), `${pessoa.id} em ${x},${y}`).toBe(true);
    // O pedaço da chave continua no mapa do final.
    for (const p of cena.pontos) if (p.segredo) expect(m.coisas.find((c) => c.id === p.id)?.segredo).toBe(p.segredo);
  });
});

describe('os inimigos de ronda', () => {
  const cena = CAPITULOS.claude.flatMap((c) => c.cenas).find((c) => c.id === 'c4-tuneis');
  if (!cena || cena.tipo !== 'explorar') throw new Error('sem cena');
  const m = mundoDoExplorar(cena, MAPAS[cena.mapa!]!);
  const rato = m.pessoas.find((p) => p.inimigo)!;
  const comRato = (x: number, y: number, dir: 'esq' | 'dir') => {
    const s = novoMundo(m);
    return { ...s, pessoas: { ...s.pessoas, [rato.id]: { ...s.pessoas[rato.id]!, x: 14.5, y: 6.8, dir } } , x, y };
  };

  it('existe e o inimigo dele está na lista de inimigos', () => {
    expect(rato.inimigo).toBe('rato-engrenagem');
  });

  it('na frente dele, até 3 ladrilhos: ele te vê e CORRE ATRÁS; longe ou atrás: não', () => {
    const viu = passoMundo(m, comRato(16.5, 6.8, 'dir'), nada, 16);
    expect(viu.pessoas[rato.id]!.persegue).toBeDefined();
    expect(inimigoQueViu(m, viu)).toBeNull(); // ver de longe ainda não é duelo
    expect(passoMundo(m, comRato(16.5, 6.8, 'esq'), nada, 16).pessoas[rato.id]!.persegue).toBeUndefined();
    expect(passoMundo(m, comRato(19.5, 6.8, 'dir'), nada, 16).pessoas[rato.id]!.persegue).toBeUndefined();
  });
  it('a ronda corre atrás e pega quem fica parado longe de esconderijo', () => {
    let s = passoMundo(m, comRato(16.5, 6.8, 'dir'), nada, 16);
    for (let k = 0; k < 120 && !inimigoQueViu(m, s); k++) s = passoMundo(m, s, nada, 16);
    expect(inimigoQueViu(m, s)?.pelasCostas).toBe(false);
  });
  it('escondido (parado colado num esconderijo), a ronda perde você', () => {
    // acha um lugar livre colado num esconderijo neste mapa
    let lugar: [number, number] | null = null;
    for (let yy = 1; yy < m.mapa.length && !lugar; yy++) for (let xx = 1; xx < m.mapa[0]!.length && !lugar; xx++) if (livre(m, xx + 0.5, yy + 0.8) && esconderijoEm(m, xx + 0.5, yy + 0.8)) lugar = [xx + 0.5, yy + 0.8];
    expect(lugar).not.toBeNull();
    const [ex, ey] = lugar!;
    const s0 = novoMundo(m);
    const s = { ...s0, x: ex, y: ey, pessoas: { ...s0.pessoas, [rato.id]: { ...s0.pessoas[rato.id]!, x: ex + 3, y: ey, persegue: 99999 } } };
    const r = passoMundo(m, s, nada, 16);
    expect(r.escondido).toBe(true);
    expect(r.pessoas[rato.id]!.persegue).toBeUndefined();
    expect(r.pessoas[rato.id]!.perdeu).toBeDefined();
  });

  it('encostar por trás é ataque surpresa; venceu, ele some', () => {
    const s = comRato(13.9, 6.8, 'dir');
    expect(inimigoQueViu(m, s)?.pelasCostas).toBe(true);
    const depois = vencerInimigo(s, rato.id);
    expect(inimigoQueViu(m, depois)).toBeNull();
    expect(pertoDe(m, { ...depois, dir: 'dir' })?.tipo === 'pessoa').toBe(false);
  });
});

describe('o pátio do Ludus visto de cima', () => {
  const ludus = CAPITULOS.claude.flatMap((c) => c.cenas).find((c) => c.tipo === 'ludus');
  it('todo mundo da cena está no pátio, em chão livre, e o boneco e a forja existem', () => {
    if (!ludus || ludus.tipo !== 'ludus') throw new Error('sem Ludus');
    const m = mundoDoLudus(ludus.conversas, ludus.lugar, ludus.objetivo);
    expect(m.pessoas).toHaveLength(ludus.conversas.length);
    for (const p of m.pessoas) for (const [x, y] of p.rota) expect(livre(m, x + 0.5, y + 0.8), `${p.id} em ${x},${y}`).toBe(true);
    expect(m.coisas.map((c) => c.id).sort()).toEqual(['boneco', 'forja']);
    expect(livre(m, m.inicio[0] + 0.5, m.inicio[1] + 0.8)).toBe(true);
    const largura = m.mapa[0]!.length;
    for (const linha of m.mapa) expect(linha.length).toBe(largura);
  });
});

describe('o passeio com joystick (29/11/2026)', () => {
  it('anda na direção exata do joystick, e mais devagar com o dedo perto do meio', () => {
    const s0 = novoMundo(m);
    const forte = passoMundo(m, s0, { ...nada, vx: 1, vy: 0 }, 200);
    const fraco = passoMundo(m, s0, { ...nada, vx: 0.25, vy: 0 }, 200);
    expect(forte.x).toBeGreaterThan(s0.x);
    expect(fraco.x - s0.x).toBeLessThan(forte.x - s0.x);
    expect(fraco.x).toBeGreaterThan(s0.x);
    expect(forte.andando).toBe(true);
  });
  it('joystick no meio: fica parado', () => {
    const s0 = novoMundo(m);
    const s = passoMundo(m, s0, { ...nada, vx: 0, vy: 0 }, 200);
    expect(s.x).toBe(s0.x);
    expect(s.y).toBe(s0.y);
  });
});

describe('o olho pintado (29/11/2026)', () => {
  it('cada lugar do Ato 4 tem um olho pintado num chão livre, colado na parede', () => {
    for (const id of ['c4-tuneis', 'o4-feira', 'h4-canal', 'h5-oraculo']) {
      const cena = [...CAPITULOS.claude, ...CAPITULOS.chatgpt, ...CAPITULOS.gemini].flatMap((c) => c.cenas).find((c) => c.id === id);
      if (!cena || cena.tipo !== 'explorar') throw new Error(`sem cena ${id}`);
      const mm = mundoDoExplorar(cena, MAPAS[cena.mapa!]!);
      const olho = mm.coisas.find((c) => c.id === 'olho-pintado');
      expect(olho, id).toBeDefined();
      expect(livre(mm, olho!.x + 0.5, olho!.y + 0.8), id).toBe(true);
      expect(livre(mm, olho!.x + 0.5, olho!.y - 0.2), id).toBe(false); // pintado em cima de algo sólido
    }
  });
});
