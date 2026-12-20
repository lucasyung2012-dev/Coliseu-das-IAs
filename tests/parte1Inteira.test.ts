import { parte1, heroiDaCena, ajustarUnica, chefoesVencidos, semTroca } from '@/game/historia/historiaUnica';
import { NOMES, proximaCena, type Cena } from '@/game/historia/roteiro';
import { INIMIGOS } from '@/game/historia/inimigos';
import { CHEFES } from '@/game/historia/chefoesDefs';
import { CHEFOES_MAPA } from '@/game/historia/chefaoMapa';
import { MAPAS, MUNDOS, mundoDoExplorar } from '@/game/historia/mundos';
import { livre, type Mundo } from '@/game/historia/mundo';
import { FASES } from '@/game/historia/fases';
import { CARTOES_TEMPO } from '@/game/historia/cartoesTempo';
import { PROFESSOR_DA_CENA } from '@/game/historia/professores';
import { estadoRoma, bairrosParaPassear } from '@/game/historia/roma';
import { comLembranca } from '@/game/historia/lembrancas';
import { avancarSave, criarSaveUnica, aprender, ganharEquipamento, type SaveHistoria } from '@/game/historia/saves';
import { capitulosDoSave, saveCompleto } from '@/game/historia/roteiro4';

/**
 * A PARTE 1 INTEIRA, DO COMEÇO AO FIM (20/12/2026, árvore: "Ninguém jogou a Parte 1 do começo ao fim").
 * Um robô que "joga" a história única cena por cena, do jeito que o jogo avança (proximaCena + avancarSave),
 * e confere que nada trava: cada cena abre, cada luta tem inimigo, cada minigame existe, todo mundo que fala
 * existe e o save chega aos créditos.
 */

/** Os minigames que a tela da história sabe abrir (TelaDesafio em ColiseuHistoria.tsx). */
const MINIGAMES = new Set([
  'esconder-livros', 'trio-meio', 'trio-escuro', 'varal', 'pedras-aqueduto', 'farol', 'chamines', 'roda-sol', 'espelhos-povo', 'comporta',
  'furtivo', 'ritmo', 'proteger', 'armadilhas', 'forja', 'memoria', 'corrida', 'torre', 'revezamento', 'trio', 'remar', 'tempestade',
  'telescopio', 'saltos', 'espelhos', 'mapa-ceu', 'enigmas', 'perseguicao', 'canhoes', 'estrelas', 'barcos', 'ler-marcas', 'escolher-plano', 'segurar-carroca',
]);

const atos = parte1();
const todas = atos.flatMap((a, i) => a.cenas.map((c, j) => ({ c, ato: i + 1, j })));

/** Todos os valores de uma chave, em qualquer lugar dentro de x. */
function valores(x: unknown, chave: string, achados: unknown[] = []): unknown[] {
  if (Array.isArray(x)) for (const y of x) valores(y, chave, achados);
  else if (x && typeof x === 'object')
    for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
      if (k === chave) achados.push(v);
      valores(v, chave, achados);
    }
  return achados;
}

describe('a Parte 1 inteira, cena por cena', () => {
  it('tem seis atos e mais de cem cenas, sem id repetido', () => {
    expect(atos.length).toBe(6);
    expect(todas.length).toBeGreaterThan(100);
    const ids = todas.map((x) => x.c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('cada cena tem o que precisa para abrir (nenhuma tela em branco)', () => {
    const ruins: string[] = [];
    for (const { c } of todas) {
      if (c.tipo === 'cutscene' && c.quadros.length === 0) ruins.push(`${c.id}: cutscene sem quadros`);
      if (c.tipo === 'conversa' && c.falas.length === 0) ruins.push(`${c.id}: conversa sem falas`);
      if (c.tipo === 'luta') {
        if (!INIMIGOS[c.inimigo]) ruins.push(`${c.id}: inimigo ${c.inimigo} não existe`);
        if (c.noMapa && !CHEFOES_MAPA[c.inimigo]) ruins.push(`${c.id}: chefão no mapa ${c.inimigo} não existe`);
        if (CHEFES[c.inimigo] && !INIMIGOS[CHEFES[c.inimigo]!.inimigo]) ruins.push(`${c.id}: chefão ${c.inimigo} sem duelo`);
      }
      if (c.tipo === 'desafio' && !MINIGAMES.has(c.desafio)) ruins.push(`${c.id}: minigame ${c.desafio} não existe`);
      if (c.tipo === 'mundo' && !MUNDOS[c.mundo]) ruins.push(`${c.id}: mundo ${c.mundo} não existe`);
      if (c.tipo === 'fase' && !FASES[c.fase]) ruins.push(`${c.id}: fase ${c.fase} não existe`);
      if (c.tipo === 'explorar') {
        if (c.mapa && !MAPAS[c.mapa]) ruins.push(`${c.id}: mapa ${c.mapa} não existe (cai no explorar antigo)`);
        if (c.pontos.length === 0) ruins.push(`${c.id}: explorar sem pontos`);
      }
      if (c.tipo === 'escolha' && c.opcoes.length < 2) ruins.push(`${c.id}: escolha com menos de duas opções`);
    }
    expect(ruins).toEqual([]);
  });

  it('as fases abertas pedem no máximo o que dá para pegar, e a saída fica dentro da fase', () => {
    for (const { c } of todas) {
      if (c.tipo !== 'fase') continue;
      const f = FASES[c.fase]!;
      expect(f.precisa, c.id).toBeLessThanOrEqual(f.coletaveis.length);
      expect(f.saida.x, c.id).toBeGreaterThan(0);
      expect(f.telas.length, c.id).toBeGreaterThan(0);
    }
  });

  it('todo treino tem um objetivo que a luta de ação sabe contar (senão o treino nunca acaba)', () => {
    // EVENTOS_DO_TREINO em src/features/acao/LutaAcaoHistoria.tsx
    const conta = ['pagina', 'bloqueio', 'luz', 'reflexo', 'tropeco', 'esquiva', 'riposta', 'quebra', 'especial', 'muralha', 'planob', 'eclipse', 'citacao', 'arremate', 'lampejo', 'revezamento'];
    for (const { c } of todas) if (c.tipo === 'luta' && c.treino) expect(conta, c.id).toContain(c.treino.evento);
  });

  it('no Ato 6 não aparece o aviso de que só agora dá para trocar de gladiador (já dá desde o Ato 3)', () => {
    const a6 = JSON.stringify(atos[5]!.cenas);
    expect(a6).not.toMatch(/Daqui para a frente, você troca de gladiador/);
  });

  it('os explorar com mapa montam o mundo sem quebrar', () => {
    for (const { c } of todas) {
      if (c.tipo !== 'explorar' || !c.mapa) continue;
      const mapa = MAPAS[c.mapa]!;
      expect(() => mundoDoExplorar(c, mapa), c.id).not.toThrow();
    }
  });

  it('todos os inimigos de ronda dos mapas e das fases existem', () => {
    const faltam: string[] = [];
    for (const { c } of todas) {
      const mundo = c.tipo === 'mundo' ? MUNDOS[c.mundo] : c.tipo === 'explorar' && c.mapa ? mundoDoExplorar(c, MAPAS[c.mapa]!) : c.tipo === 'fase' ? FASES[c.fase] : undefined;
      for (const i of valores(mundo, 'inimigo')) if (typeof i === 'string' && !INIMIGOS[i]) faltam.push(`${c.id}: ${i}`);
    }
    expect(faltam).toEqual([]);
  });

  it('ninguém fala sem existir (todo "quem" tem nome e retrato)', () => {
    const faltam = new Set<string>();
    for (const { c } of todas) {
      for (const q of valores(c, 'quem')) if (typeof q === 'string' && !(q in NOMES)) faltam.add(`${c.id}: ${q}`);
      if (c.tipo === 'luta' || c.tipo === 'desafio' || c.tipo === 'mundo' || c.tipo === 'explorar') {
        const extra = c.tipo === 'mundo' ? MUNDOS[c.mundo] : c.tipo === 'explorar' && c.mapa ? mundoDoExplorar(c, MAPAS[c.mapa]!) : undefined;
        for (const q of valores(extra, 'quem')) if (typeof q === 'string' && !(q in NOMES)) faltam.add(`${c.id} (mapa): ${q}`);
      }
    }
    expect([...faltam]).toEqual([]);
  });

  it('nenhuma fala vazia', () => {
    const vazias: string[] = [];
    for (const { c } of todas) for (const t of valores(c, 'texto')) if (typeof t !== 'string' || !t.trim()) vazias.push(c.id);
    expect(vazias).toEqual([]);
  });

  it('nenhum texto para o jogador com "Subura" ou nome de marca', () => {
    const ruins: string[] = [];
    for (const { c } of todas) for (const t of valores(c, 'texto')) if (typeof t === 'string' && /Subura|ChatGPT|Claude|Gemini/.test(t)) ruins.push(`${c.id}: ${t.slice(0, 60)}`);
    for (const a of atos) if (/Subura|ChatGPT|Claude|Gemini/.test(a.titulo + a.lugar)) ruins.push(a.titulo);
    expect(ruins).toEqual([]);
  });

  it('cenas de rota (so) só aparecem depois da escolha que as abre', () => {
    for (const a of atos) {
      const escolhas = new Map<string, Set<string>>();
      for (const c of a.cenas) {
        if (c.so) expect(escolhas.get(c.so.escolha)?.has(c.so.valor), `${c.id} pede ${c.so.escolha}=${c.so.valor}`).toBe(true);
        if (c.tipo === 'escolha') escolhas.set(c.id, new Set(c.opcoes.map((o) => o.valor)));
      }
    }
  });

  it('os cartões de tempo e os professores apontam para cenas que existem', () => {
    const ids = new Set(todas.map((x) => x.c.id));
    for (const k of CARTOES_TEMPO) expect(ids.has(k.antesDe), k.antesDe).toBe(true);
    for (const id of Object.keys(PROFESSOR_DA_CENA)) expect(ids.has(id), id).toBe(true);
  });

  it('cada cena tem um dos três como gladiador', () => {
    for (const { c } of todas) expect(['cassius', 'octavius', 'helios'], c.id).toContain(heroiDaCena(c));
  });

  it('os golpes obrigatórios são ensinados antes das lutas em que o Brutus cobra', () => {
    const ordem = todas.map((x) => x.c);
    const ensina = (t: string) => ordem.findIndex((c) => c.tipo === 'luta' && c.aprende === t);
    // o quebra-guarda (Ato 4) vem antes dos chefões do Ato 5
    const q = ensina('quebra-guarda');
    expect(q).toBeGreaterThan(-1);
    const jogos = ordem.findIndex((c) => c.id === 'u5-corte-0');
    expect(q).toBeLessThan(jogos);
  });
});

/** Por onde os pés do gladiador conseguem andar (de 0,25 em 0,25 ladrilho), a partir do começo. */
function alcancaveis(m: Mundo): [number, number][] {
  const passo = 0.25;
  const chave = (x: number, y: number) => `${Math.round(x / passo)},${Math.round(y / passo)}`;
  const ini: [number, number] = [m.inicio[0] + 0.5, m.inicio[1] + 0.8];
  const vistos = new Set([chave(...ini)]);
  const fila = [ini];
  const saida: [number, number][] = [];
  while (fila.length) {
    const [x, y] = fila.shift()!;
    saida.push([x, y]);
    for (const [dx, dy] of [[passo, 0], [-passo, 0], [0, passo], [0, -passo]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      const k = chave(nx, ny);
      if (vistos.has(k) || !livre(m, nx, ny)) continue;
      vistos.add(k);
      fila.push([nx, ny]);
    }
  }
  return saida;
}

describe('os mapas da Parte 1 têm saída e dá para chegar em tudo que é obrigatório', () => {
  const mapas = todas.flatMap(({ c }) => (c.tipo === 'mundo' && MUNDOS[c.mundo] ? [{ id: c.id, m: MUNDOS[c.mundo]! }] : c.tipo === 'explorar' && c.mapa ? [{ id: c.id, m: mundoDoExplorar(c, MAPAS[c.mapa]!) }] : []));
  it.each(mapas.map((x) => [x.id, x.m] as const))('%s', (_id, m) => {
    const portas = m.mapa.flatMap((l, y) => l.split('').flatMap((t, x) => (t === 'P' ? [[x, y] as const] : [])));
    // sem porta no mapa, o botão de seguir só aparece se o mapa tiver "saida"
    expect(portas.length > 0 || !!m.saida, 'mapa sem saída e sem botão').toBe(true);
    const pes = alcancaveis(m);
    const perto = (x: number, y: number) => pes.some(([px, py]) => Math.hypot(px - x, py - 0.3 - y) < 1.25 + 0.6);
    for (const c of m.coisas.filter((c) => c.obrigatorio)) expect(perto(c.x + 0.5, c.y + 0.5), `não dá para chegar em ${c.id}`).toBe(true);
    for (const p of m.pessoas.filter((p) => p.obrigatorio)) expect(p.rota.some(([x, y]) => perto(x + 0.5, y + 0.5)), `não dá para chegar em ${p.id}`).toBe(true);
    if (portas.length) expect(portas.some(([x, y]) => pes.some(([px, py]) => Math.floor(px) === x && Math.floor(py - 0.1) === y)), 'não dá para chegar na porta').toBe(true);
  });
});

describe('um save novo joga a Parte 1 do começo ao fim', () => {
  it('avança cena por cena (como o jogo faz) e chega aos créditos, sem travar', () => {
    let s: SaveHistoria = criarSaveUnica(new Date('2026-12-20T10:00:00Z'));
    const vistas: string[] = [];
    let passos = 0;
    while (!saveCompleto(s)) {
      expect(passos++, 'o save travou num laço').toBeLessThan(2000);
      const cap = capitulosDoSave(s)[s.capitulo - 1]!;
      const talvez: Cena | undefined = cap.cenas[s.cena];
      expect(talvez, `ato ${s.capitulo} cena ${s.cena} não existe`).toBeDefined();
      const cena = talvez as Cena;
      vistas.push(cena.id);
      // as funções que o jogo chama em toda cena não podem quebrar
      expect(() => estadoRoma(s.capitulo, s.cena)).not.toThrow();
      expect(() => bairrosParaPassear(estadoRoma(s.capitulo, s.cena))).not.toThrow();
      expect(() => chefoesVencidos(s.capitulo, s.cena)).not.toThrow();
      semTroca(cena);
      if (cena.tipo === 'conversa') {
        const lem = comLembranca(s, cena, heroiDaCena(cena) as 'cassius');
        if (lem.id) s = { ...s, lembrou: [...(s.lembrou ?? []), lem.id] };
        if (cena.presente) s = ganharEquipamento(s, cena.presente);
      }
      if (cena.tipo === 'luta' && cena.aprende) s = aprender(s, cena.aprende);
      // como o jogo: escolhe a primeira opção na escolha
      if (cena.tipo === 'escolha') s = { ...s, escolhas: { ...s.escolhas, [cena.id]: cena.opcoes[0]!.valor } };
      // o save gravado é o que volta (ajustarUnica roda ao abrir): não pode mudar a cena
      expect(ajustarUnica(s), `ajustar mexeu no save em ${cena.id}`).toEqual(s);
      const i = proximaCena(cap, s.cena, s.escolhas);
      s = i >= cap.cenas.length ? avancarSave(s, s.capitulo + 1, 0) : avancarSave(s, s.capitulo, i);
    }
    expect(vistas[0]).toBe('c1-treino-paginas');
    expect(vistas[vistas.length - 1]).toBe('u6-cano');
    expect(s.capitulo).toBe(7);
    expect(s.concluidos).toEqual([1, 2, 3, 4, 5, 6]);
    expect(s.tecnicas ?? []).toEqual(expect.arrayContaining(['quebra-guarda']));
    expect(s.equipamento ?? []).toEqual(expect.arrayContaining(['elmo-brutus']));
    // nenhuma cena sem rota ficou de fora
    const semRota = todas.filter((x) => !x.c.so).map((x) => x.c.id);
    for (const id of semRota) expect(vistas, id).toContain(id);
  });

  it('o save gravado no meio da Parte 1 abre na mesma cena (ajustarUnica não pula)', () => {
    for (const { ato, j, c } of todas) {
      const s = { ...criarSaveUnica(), capitulo: ato, cena: j };
      const r = ajustarUnica(s);
      expect(capitulosDoSave(r)[r.capitulo - 1]?.cenas[r.cena]?.id, c.id).toBe(c.id);
    }
  });
});
