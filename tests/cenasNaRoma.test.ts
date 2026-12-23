import { describe, expect, it } from 'vitest';
import { parte1 } from '@/game/historia/historiaUnica';
import { MAPAS, MUNDOS, mundoDoExplorar } from '@/game/historia/mundos';
import type { Mundo } from '@/game/historia/mundo';
import type { Cena } from '@/game/historia/roteiro';
import { CENAS_NA_ROMA, lugarNaRoma, podeAndarPorRoma } from '@/game/historia/cenasNaRoma';
import { romaNova } from '@/game/roma/criarRoma';
import { SALA, bate, ehSala, novaRoma, type AlvoRoma, type Andar, type Roma, type SalaRoma } from '@/game/roma/romaNova';
import { barreiraDoAlvo, comecoDaCena, foraDaCena, idNaCidade, montarCena, naCena, novaCena, objetivoDaCena, podeSairPelaSala, saidaAberta, tentarSair, verNaCena } from '@/game/roma/cenaNaRoma';
import { comBiblioteca } from '@/game/roma/versoesDosPredios';
import { faseDaBiblioteca } from '@/game/roma/versoes';
import { RONDAS } from '@/game/historia/mundos';
import { obrigatoriosDa, rondasDaCena } from '@/game/roma/cenaNaRoma';
import { escondidoNaRoma, novasRondas, passoRondas, rondaQuePegou, rondasDe, vencerRonda, type EstadoRonda } from '@/game/roma/rondas';

/**
 * AS CENAS DA HISTÓRIA DENTRO DA ROMA 3D (23/12/2026, o Lucas: "um mundo só"). A cena de explorar troca só de TELA
 * (do mapa 2D para a Roma 3D): o id, a ordem, as falas e os pontos obrigatórios continuam os mesmos.
 */
const caps = parte1();
const ro = romaNova();
const cenaPorId = (id: string): Cena => caps.flatMap((c) => c.cenas).find((c) => c.id === id)!;
function mundoDa(id: string): Mundo {
  const c = cenaPorId(id);
  if (c.tipo === 'mundo') return MUNDOS[c.mundo]!;
  if (c.tipo === 'explorar' && c.mapa) return mundoDoExplorar(c, MAPAS[c.mapa]!);
  throw new Error(`a cena ${id} não tem mapa`);
}
const salaDe = (r: Roma, andar: string): SalaRoma => r.salas[andar.slice(5)]!;
const chao = (s: SalaRoma, x: number, y: number) => [SALA.PISO, SALA.TAPETE].includes(s.grade[y * s.w + x] as 1 | 5);
/** O chão de qualquer andar (a sala, a rua do Fórum, o túnel de baixo). */
const chaoEm = (r: Roma, a: Andar, x: number, y: number) => (ehSala(a) ? chao(salaDe(r, a), x, y) : !bate(r, a, x + 0.5, y + 0.5));
const pertoDoChaoEm = (r: Roma, a: Andar, x: number, y: number) => chaoEm(r, a, x, y) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => chaoEm(r, a, x + dx!, y + dy!));

describe('a ordem das cenas (os saves guardam a posição)', () => {
  it('a lista de cenas da história única, ato por ato, é exatamente a de antes', () => {
    expect(caps.map((c) => c.cenas.map((x) => x.id))).toEqual(ORDEM);
  });
  it('as cenas que foram para a Roma 3D continuam no mesmo lugar da lista', () => {
    expect(caps[0]!.cenas.findIndex((c) => c.id === 'c1-estantes')).toBe(4);
    const ultimo = caps[caps.length - 1]!.cenas;
    expect(ultimo.findIndex((c) => c.id === 'f-biblioteca')).toBe(ORDEM[ORDEM.length - 1]!.indexOf('f-biblioteca'));
  });
});

describe('a tabela: cada cena no seu lugar da Roma 3D', () => {
  for (const [id, lugar] of Object.entries(CENAS_NA_ROMA)) {
    it(`${id}: a cena existe, todo ponto tem lugar e tudo cai no chão da sala`, () => {
      const mundo = mundoDa(id);
      const { ro: r } = montarCena(ro, mundo, lugar);
      const a = lugar.salas[0]!;
      if (ehSala(a)) expect(salaDe(r, a)).toBeTruthy();
      expect(chaoEm(r, a, lugar.inicio[0], lugar.inicio[1])).toBe(true);
      expect(naCena(lugar, a, lugar.inicio[0], lugar.inicio[1])).toBe(true);
      for (const p of [...mundo.coisas, ...mundo.pessoas]) {
        const onde = lugar.pontos[p.id];
        expect(onde, `o ponto ${p.id}`).toBeTruthy();
        expect(pertoDoChaoEm(r, a, onde![0], onde![1]), `o ponto ${p.id} perto do chão`).toBe(true);
        expect(naCena(lugar, a, onde![0], onde![1]), `o ponto ${p.id} dentro da cena`).toBe(true);
      }
      for (const [quem, rota] of Object.entries(lugar.rotas ?? {}))
        for (const [x, y] of rota) {
          expect(chaoEm(r, a, x, y), `a rota de ${quem} em ${x},${y}`).toBe(true);
          expect(naCena(lugar, a, x, y), `a rota de ${quem} dentro da cena`).toBe(true);
        }
      if (lugar.saida) {
        const g = r.passagens.find((q) => q.id === lugar.saida!.passagem);
        expect(g && ((lugar.salas as string[]).includes(g.a.andar) || (lugar.salas as string[]).includes(g.b.andar))).toBe(true);
      } else expect(mundo.saida?.rotulo).toBeTruthy();
    });
    it(`${id}: as mesmas falas e os mesmos obrigatórios do mapa 2D`, () => {
      const mundo = mundoDa(id);
      const { ro: r } = montarCena(ro, mundo, lugar);
      for (const c of mundo.coisas) {
        const na3d = r.coisas.find((q) => q.id === idNaCidade(c.id)) ?? r.pessoas.find((q) => q.id === idNaCidade(c.id));
        expect(na3d?.falas).toEqual(c.falas);
      }
      for (const p of mundo.pessoas) expect(r.pessoas.find((q) => q.id === idNaCidade(p.id))?.falas).toEqual(p.falas);
      // nas salas da cena (na rua, dentro dos limites) só tem a gente da cena, nada de missão nem banco de esperar
      expect(r.pessoas.filter((p) => p.rota.some(([x, y]) => naCena(lugar, p.andar, x, y))).every((p) => p.id.startsWith('cena-'))).toBe(true);
      expect(r.descansos.some((d) => naCena(lugar, d.andar ?? 'rua', d.x, d.y))).toBe(false);
      expect(r.coisas.some((c) => naCena(lugar, c.andar, c.x, c.y) && (c.missao || c.historia || c.bauDe))).toBe(false);
    });
  }
  it('cena que não está na tabela continua no mapa 2D', () => {
    expect(lugarNaRoma('o4-feira')).toBeUndefined();
    expect(lugarNaRoma('o1-cais')).toBeUndefined();
    expect(lugarNaRoma(undefined)).toBeUndefined();
  });
  it('a primeira cena do jogo e a última são a mesma Biblioteca (a mesma sala da Roma 3D)', () => {
    expect(CENAS_NA_ROMA['c1-estantes']!.salas[0]).toBe('sala:casa-biblioteca');
    expect(CENAS_NA_ROMA['f-biblioteca']!.salas[0]).toBe('sala:casa-biblioteca');
  });
});

describe('a Biblioteca que muda com a história', () => {
  const linhaDe = (id: string): [number, number] => {
    for (let k = 0; k < caps.length; k++) {
      const i = caps[k]!.cenas.findIndex((c) => c.id === id);
      if (i >= 0) return [k + 1, i];
    }
    throw new Error(id);
  };
  it('escolhe a versão pelo ponto da história', () => {
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-treino-paginas'))).toBe('antes');
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-estantes'))).toBe('antes');
    expect(faseDaBiblioteca(caps, ...linhaDe('c1-salao'))).toBe('obra');
    expect(faseDaBiblioteca(caps, 3, 0)).toBe('obra');
    expect(faseDaBiblioteca(caps, 4, 2)).toBe('obra');
    expect(faseDaBiblioteca(caps, ...linhaDe('f-biblioteca'))).toBe('reaberta');
    expect(faseDaBiblioteca(caps, caps.length + 1, 0)).toBe('reaberta');
    // sem as cenas da Biblioteca (os caminhos antigos), a de sempre
    expect(faseDaBiblioteca([], 1, 0)).toBe('obra');
  });
  const tipos = (r: Roma) => new Set(salaDe(r, 'sala:casa-biblioteca').moveis.map((m) => m.tipo));
  it('em obra é a de sempre; antes do fogo e reaberta não têm o fogo nem o andaime', () => {
    expect(comBiblioteca(ro, 'obra')).toBe(ro);
    expect(tipos(ro).has('estante-queimada')).toBe(true);
    expect(tipos(ro).has('andaime')).toBe(true);
    for (const v of ['antes', 'reaberta'] as const) {
      const r = comBiblioteca(ro, v);
      for (const t of ['estante-queimada', 'andaime', 'viga-queimada', 'cinzas', 'livros-queimados']) expect(tipos(r).has(t as never), `${v} sem ${t}`).toBe(false);
      // as mesmas salas (os mesmos ids): a porta da rua, as escadas e o caderno continuam certos
      expect(Object.keys(r.salas).filter((k) => k.startsWith('casa-biblioteca')).sort()).toEqual(Object.keys(ro.salas).filter((k) => k.startsWith('casa-biblioteca')).sort());
      expect(r.passagens.filter((g) => g.id.startsWith('escada-biblioteca-')).map((g) => g.id).sort()).toEqual(ro.passagens.filter((g) => g.id.startsWith('escada-biblioteca-')).map((g) => g.id).sort());
      // nenhum texto de olhar repetido e nenhum fala do Aulo consertando
      const textos = r.coisas.filter((c) => c.andar === 'sala:casa-biblioteca' && c.id.startsWith('planta-biblioteca-')).map((c) => c.falas[0]!.texto);
      expect(new Set(textos).size).toBe(textos.length);
      expect(textos.some((t) => /FALTAM 41 ESTANTES|andaime do Aulo/.test(t))).toBe(false);
    }
    expect(comBiblioteca(ro, 'reaberta').predios.find((p) => p.id === 'biblioteca')?.reaberta).toBe(true);
    expect(comBiblioteca(ro, 'antes').predios.find((p) => p.id === 'biblioteca')?.reaberta).toBeFalsy();
  });
  it('em toda versão, todo chão do térreo se alcança da porta da rua', () => {
    for (const v of ['antes', 'obra', 'reaberta'] as const) {
      const s = salaDe(comBiblioteca(ro, v), 'sala:casa-biblioteca');
      const anda = (x: number, y: number) => [SALA.PISO, SALA.TAPETE, SALA.SAIDA].includes(s.grade[y * s.w + x] as 1);
      const visto = new Set<number>();
      const fila: [number, number][] = [[s.entrada[0], s.entrada[1]]];
      while (fila.length) {
        const [x, y] = fila.pop()!;
        if (x < 0 || y < 0 || x >= s.w || y >= s.h || visto.has(y * s.w + x) || !anda(x, y)) continue;
        visto.add(y * s.w + x);
        fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      let soltos = 0;
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (anda(x, y) && !visto.has(y * s.w + x)) soltos++;
      expect(soltos, v).toBe(0);
    }
  });
  it('a cena do Ato 1 abre na Biblioteca antes do fogo; a do fim, na reaberta', () => {
    const a = montarCena(ro, mundoDa('c1-estantes'), CENAS_NA_ROMA['c1-estantes']!).ro;
    const f = montarCena(ro, mundoDa('f-biblioteca'), CENAS_NA_ROMA['f-biblioteca']!).ro;
    expect(tipos(a).has('estante-queimada')).toBe(false);
    expect(tipos(a).has('janela-arco')).toBe(true);
    expect(tipos(f).has('estante-nova')).toBe(true);
    expect(f.predios.find((p) => p.id === 'biblioteca')?.reaberta).toBe(true);
  });
});

describe('o modo foragido (presa no prédio da cena)', () => {
  const lugar = CENAS_NA_ROMA['c1-estantes']!;
  const mundo = mundoDa('c1-estantes');
  const r = montarCena(ro, mundo, lugar).ro;
  const s = comecoDaCena({ ...novaRoma(r), quem: 'cassius' }, lugar);
  it('começa dentro da Biblioteca, de noite, sozinho', () => {
    expect(s.andar).toBe('sala:casa-biblioteca');
    expect(lugar.foragido).toBe(true);
    expect(lugar.noite).toBe(true);
  });
  it('a porta da rua e a escada de cima ficam fechadas, com o porquê; a escada do porão é a saída', () => {
    const porta: AlvoRoma = { tipo: 'porta', predio: r.predios.find((p) => p.id === 'biblioteca')! };
    expect(barreiraDoAlvo(lugar, s, porta)).toEqual({ tipo: 'fechado', texto: lugar.porque.rua });
    const cima = r.passagens.find((g) => g.id === 'escada-biblioteca-0')!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'passagem', g: cima, sobe: true })).toEqual({ tipo: 'fechado', texto: lugar.porque.outras });
    const porao = r.passagens.find((g) => g.id === 'escada-biblioteca-0-2')!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'passagem', g: porao, sobe: false })).toEqual({ tipo: 'saida' });
    // falar com gente e olhar coisas segue normal
    const livia = r.pessoas.find((p) => p.id === idNaCidade('livia'))!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'pessoa', p: livia })).toBeNull();
  });
  it('pisar na saída da sala (a porta da rua) não leva para a cidade', () => {
    const sala = salaDe(r, 'sala:casa-biblioteca');
    let porta: [number, number] = [0, 0];
    for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (sala.grade[y * sala.w + x] === SALA.SAIDA) porta = [x, y];
    const naPorta = { ...s, x: porta[0] + 0.5, y: porta[1] + 0.5 };
    expect(podeSairPelaSala(r, lugar, naPorta)).toEqual({ pode: false, para: 'rua' });
  });
  it('nunca dá para ANDAR POR ROMA no meio de uma cena da Roma 3D (nem de dia, nem de noite)', () => {
    expect(podeAndarPorRoma(false, 'c1-estantes')).toBe(false);
    expect(podeAndarPorRoma(true, 'c1-estantes')).toBe(false);
    expect(podeAndarPorRoma(true, 'f-biblioteca')).toBe(false);
    // fora delas, as regras de sempre: só depois do Encontro
    expect(podeAndarPorRoma(true, 'h5-oraculo')).toBe(true);
    expect(podeAndarPorRoma(false, 'o1-cais')).toBe(false);
  });
});

describe('a saída da cena (o roteiro segue uma vez só)', () => {
  it('na Biblioteca do Ato 1: só com a Lívia achada, e uma vez', () => {
    const mundo = mundoDa('c1-estantes');
    const lugar = CENAS_NA_ROMA['c1-estantes']!;
    let e = novaCena(mundo);
    expect(saidaAberta(mundo, e)).toBe(false);
    expect(tentarSair(mundo, e).sai).toBe(false);
    e = verNaCena(verNaCena(e, 'estante'), 'mesa');
    expect(tentarSair(mundo, e).sai).toBe(false);
    expect(objetivoDaCena(mundo, lugar, e)).toBe(mundo.objetivo);
    e = verNaCena(e, 'livia');
    expect(objetivoDaCena(mundo, lugar, e)).toContain('ESCADA DAS CATACUMBAS');
    let chamou = 0;
    const sair = () => {
      const r = tentarSair(mundo, e);
      e = r.e;
      if (r.sai) chamou++;
    };
    sair();
    sair();
    sair();
    expect(chamou).toBe(1);
  });
  it('voltando pelo CONTINUAR, o que já tinha sido visto continua visto (e o que não é da cena some)', () => {
    const mundo = mundoDa('c1-estantes');
    expect(novaCena(mundo, ['livia', 'nada-disso', 'livia']).vistos).toEqual(['livia']);
    expect(tentarSair(mundo, novaCena(mundo, ['livia'])).sai).toBe(true);
  });
  it('no fim: precisa falar com a Lívia antes de FECHAR O LIVRO', () => {
    const mundo = mundoDa('f-biblioteca');
    expect(mundo.saida?.rotulo).toBe('FECHAR O LIVRO');
    expect(tentarSair(mundo, novaCena(mundo, ['brutus', 'fio'])).sai).toBe(false);
    expect(tentarSair(mundo, novaCena(mundo, ['livia'])).sai).toBe(true);
  });
});

describe('as cenas do Cassius na Roma 3D (catacumbas, Fórum e o túnel dos gladiadores)', () => {
  const CASSIUS = ['c4-tuneis', 'c4-ossario', 'c4-gavetas', 'c5-povo', 'c6-nomes'];
  const OBRIGATORIOS: Record<string, string[]> = { 'c4-tuneis': ['copista'], 'c4-ossario': ['pegadas', 'bilhete', 'ninho'], 'c4-gavetas': ['maquina'], 'c5-povo': ['estatua'], 'c6-nomes': ['portao'] };
  const SALA_DA_CENA: Record<string, string> = { 'c4-tuneis': 'sala:catacumbas', 'c4-ossario': 'sala:catacumbas-ossario', 'c4-gavetas': 'sala:catacumbas', 'c5-povo': 'rua', 'c6-nomes': 'sala:tunel-gladiadores' };
  it('as cinco cenas estão na tabela, cada uma no seu lugar', () => {
    for (const id of CASSIUS) expect(CENAS_NA_ROMA[id]?.salas[0], id).toBe(SALA_DA_CENA[id]);
  });
  it('os pontos obrigatórios são os mesmos do mapa 2D (nenhum a mais, nenhum a menos)', () => {
    for (const id of CASSIUS) {
      const mundo = mundoDa(id);
      expect(obrigatoriosDa(mundo).sort(), id).toEqual([...OBRIGATORIOS[id]!].sort());
      // e todo ponto do mapa 2D (as coisas, a gente, o olho pintado, a pista e as rondas) está na cena 3D
      const r = montarCena(ro, mundo, CENAS_NA_ROMA[id]!).ro;
      for (const p of [...mundo.coisas, ...mundo.pessoas]) expect(r.coisas.some((c) => c.id === idNaCidade(p.id)) || r.pessoas.some((q) => q.id === idNaCidade(p.id)), `${id} ${p.id}`).toBe(true);
    }
  });
  it('a saída de cada uma: a passagem certa (ou o botão), e só com os obrigatórios vistos, uma vez só', () => {
    const SAI: Record<string, string | null> = { 'c4-tuneis': 'descida-ossario', 'c4-ossario': 'tunel-ninho', 'c4-gavetas': null, 'c5-povo': null, 'c6-nomes': 'tunel-arena' };
    for (const id of CASSIUS) {
      const mundo = mundoDa(id);
      const lugar = CENAS_NA_ROMA[id]!;
      expect(lugar.saida?.passagem ?? null, id).toBe(SAI[id]);
      let e = novaCena(mundo);
      expect(tentarSair(mundo, e).sai).toBe(false);
      // os não obrigatórios sozinhos não abrem a saída
      for (const p of [...mundo.coisas, ...mundo.pessoas]) if (!OBRIGATORIOS[id]!.includes(p.id)) e = verNaCena(e, p.id);
      expect(tentarSair(mundo, e).sai, id).toBe(false);
      for (const o of OBRIGATORIOS[id]!) e = verNaCena(e, o);
      let vezes = 0;
      for (let k = 0; k < 3; k++) {
        const r = tentarSair(mundo, e);
        e = r.e;
        if (r.sai) vezes++;
      }
      expect(vezes, id).toBe(1);
    }
  });
  it('presas no lugar: as outras escadas e passagens ficam fechadas (com o porquê); a saída é a saída', () => {
    for (const id of CASSIUS) {
      const lugar = CENAS_NA_ROMA[id]!;
      const r = montarCena(ro, mundoDa(id), lugar).ro;
      const s = comecoDaCena({ ...novaRoma(r), quem: 'cassius' }, lugar);
      for (const g of r.passagens.filter((q) => (lugar.salas as string[]).includes(q.a.andar) || (lugar.salas as string[]).includes(q.b.andar))) {
        const lado = (lugar.salas as string[]).includes(g.a.andar) ? g.a : g.b;
        if (!naCena(lugar, lado.andar, lado.x, lado.y)) continue;
        const b = barreiraDoAlvo(lugar, { andar: lado.andar }, { tipo: 'passagem', g, sobe: true });
        if (g.id === lugar.saida?.passagem) expect(b, `${id} ${g.id}`).toEqual({ tipo: 'saida' });
        else expect(b, `${id} ${g.id}`).toEqual({ tipo: 'fechado', texto: lugar.porque.outras });
      }
      expect(s.andar).toBe(lugar.salas[0]);
      // nenhuma delas é foragida (são do Ato 4 e do Ato 5, com o grupo junto): só o herói da cena, presa no lugar
      expect(lugar.foragido).toBeFalsy();
      expect(podeAndarPorRoma(true, id)).toBe(false);
    }
  });
  it('as catacumbas e o túnel são de noite; o Fórum é ao meio-dia (de dia)', () => {
    for (const id of ['c4-tuneis', 'c4-ossario', 'c4-gavetas', 'c6-nomes']) expect(CENAS_NA_ROMA[id]!.noite, id).toBe(true);
    expect(CENAS_NA_ROMA['c5-povo']!.noite).toBeFalsy();
  });
  it('o Fórum: só a praça (fora dela, volta), e as portas dos prédios ficam fechadas', () => {
    const lugar = CENAS_NA_ROMA['c5-povo']!;
    const r = montarCena(ro, mundoDa('c5-povo'), lugar).ro;
    const s = comecoDaCena({ ...novaRoma(r), quem: 'cassius' }, lugar);
    expect(foraDaCena(lugar, s)).toBe(false);
    expect(foraDaCena(lugar, { andar: 'rua', x: 100.5, y: 128.8 })).toBe(true);
    expect(foraDaCena(lugar, { andar: 'rua', x: 145.5, y: 140.8 })).toBe(true);
    const senado = r.predios.find((p) => p.id === 'senado')!;
    expect(barreiraDoAlvo(lugar, s, { tipo: 'porta', predio: senado })).toEqual({ tipo: 'fechado', texto: lugar.porque.rua });
    // o povo de sempre da praça sai (só a gente da cena); o de fora da praça continua lá
    expect(r.pessoas.some((p) => p.id === 'tibulo')).toBe(false);
    expect(r.pessoas.length).toBeGreaterThan(100);
    // a vendedora (um ponto da barraca no mapa 2D) fica em pé, com as mesmas falas
    const vendedora = r.pessoas.find((p) => p.id === idNaCidade('vendedora'))!;
    expect(vendedora.falas).toEqual(mundoDa('c5-povo').coisas.find((c) => c.id === 'vendedora')!.falas);
  });
  it('os lugares novos: catacumbas, ossário, ninho e de volta ao Arquivo; e o túnel dos gladiadores, entre o túnel de baixo e a arena', () => {
    const passa = (id: string) => ro.passagens.find((g) => g.id === id)!;
    expect([passa('descida-ossario').a.andar, passa('descida-ossario').b.andar]).toEqual(['sala:catacumbas', 'sala:catacumbas-ossario']);
    expect([passa('tunel-ninho').a.andar, passa('tunel-ninho').b.andar]).toEqual(['sala:catacumbas-ossario', 'sala:catacumbas-ninho']);
    expect([passa('escada-ninho-arquivo').a.andar, passa('escada-ninho-arquivo').b.andar]).toEqual(['sala:catacumbas-ninho', 'sala:catacumbas']);
    // em cada sala nova, todo chão se alcança de cada ponta de passagem (nada preso)
    for (const nome of ['catacumbas', 'catacumbas-ossario', 'catacumbas-ninho', 'tunel-gladiadores']) {
      const sala = ro.salas[nome]!;
      const anda = (x: number, y: number) => [SALA.PISO, SALA.TAPETE].includes(sala.grade[y * sala.w + x] as 1);
      for (const g of ro.passagens.filter((q) => q.a.andar === `sala:${nome}` || q.b.andar === `sala:${nome}`)) {
        const pe = g.a.andar === `sala:${nome}` ? g.a : g.b;
        expect(anda(pe.x, pe.y), `${nome} ${g.id}`).toBe(true);
        const visto = new Set<number>();
        const fila: [number, number][] = [[pe.x, pe.y]];
        while (fila.length) {
          const [x, y] = fila.pop()!;
          if (x < 0 || y < 0 || x >= sala.w || y >= sala.h || visto.has(y * sala.w + x) || !anda(x, y)) continue;
          visto.add(y * sala.w + x);
          fila.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        }
        let soltos = 0;
        for (let y = 0; y < sala.h; y++) for (let x = 0; x < sala.w; x++) if (anda(x, y) && !visto.has(y * sala.w + x)) soltos++;
        expect(soltos, `${nome} ${g.id}`).toBe(0);
      }
    }
  });
});

describe('as rondas na Roma 3D (as mesmas do mapa 2D)', () => {
  it('as cenas com ronda levam as mesmas rondas (o mesmo inimigo) para a Roma 3D', () => {
    for (const id of ['c4-tuneis', 'c4-ossario', 'c4-gavetas']) {
      const mundo = mundoDa(id);
      const r = montarCena(ro, mundo, CENAS_NA_ROMA[id]!).ro;
      const na3d = rondasDe(r).map((p) => [p.id, p.inimigo]);
      expect(na3d.sort(), id).toEqual((RONDAS[id] ?? []).map((x) => [idNaCidade(x.id), x.inimigo]).sort());
      expect(rondasDaCena(mundo).sort()).toEqual((RONDAS[id] ?? []).map((x) => x.id).sort());
      // a ronda não conversa (não é alvo) e não segura o passo
      const ronda = rondasDe(r)[0]!;
      expect(ronda.falas).toEqual([]);
    }
  });
  const lugar = CENAS_NA_ROMA['c4-ossario']!;
  const r = montarCena(ro, mundoDa('c4-ossario'), lugar).ro;
  const rondas = rondasDe(r);
  const andar = lugar.salas[0]!;
  const longe = { x: 3.5, y: 10.8, andar, escondido: false };
  const rodar = (est: Record<string, EstadoRonda>, h: typeof longe, ms: number, t0 = 0) => {
    let e = est;
    let t = t0;
    for (let k = 0; k < ms / 50; k++) {
      t += 50;
      e = passoRondas(r, rondas, e, h, t, 50);
    }
    return { e, t };
  };
  it('vai e volta na rota, parando nas pontas', () => {
    const id = rondas[0]!.id;
    const { e } = rodar(novasRondas(rondas), longe, 4000);
    expect(e[id]!.x).toBeGreaterThan(5);
    expect(e[id]!.dir).toBe('dir');
    const volta = rodar(e, longe, 14000, 4000).e;
    expect(volta[id]!.x).toBeLessThan(e[id]!.x + 12);
  });
  it('viu o gladiador na frente: corre atrás e encosta (ele te viu); por trás, ATAQUE SURPRESA', () => {
    const id = rondas[0]!.id;
    const comeco = novasRondas(rondas);
    const at = { ...comeco[id]!, dir: 'dir' as const, esperaAte: 99999 };
    // na frente dela, a dois passos
    const frente = { x: at.x + 2, y: at.y, andar, escondido: false };
    let e = passoRondas(r, rondas, { [id]: at }, frente, 100, 50);
    expect(e[id]!.persegue).toBeDefined();
    e = rodar(e, frente, 1500, 100).e;
    const pegou = rondaQuePegou(rondas, e, frente);
    expect(pegou).toEqual({ id, inimigo: 'rato-engrenagem', pelasCostas: false });
    // encostando por trás (ela olhando para o outro lado, sem correr)
    const atras = { x: at.x - 0.5, y: at.y, andar, escondido: false };
    expect(rondaQuePegou(rondas, { [id]: at }, atras)).toEqual({ id, inimigo: 'rato-engrenagem', pelasCostas: true });
  });
  it('escondido (parado, colado num móvel), ela passa e não vê; correndo atrás, perde ele de longe', () => {
    const id = rondas[0]!.id;
    // colado na coluna de ossos (4,7), parado
    expect(escondidoNaRoma(r, andar, 5.5, 7.8, false)).toBe(true);
    expect(escondidoNaRoma(r, andar, 5.5, 7.8, true)).toBe(false);
    expect(escondidoNaRoma(r, andar, 8.5, 9.8, false)).toBe(false);
    const at = { ...novasRondas(rondas)[id]!, x: 3.5, y: 7.8, dir: 'dir' as const, esperaAte: 99999 };
    const escondido = { x: 5.5, y: 7.8, andar, escondido: true };
    expect(passoRondas(r, rondas, { [id]: at }, escondido, 100, 50)[id]!.persegue).toBeUndefined();
    expect(rondaQuePegou(rondas, { [id]: { ...at, x: 5.2 } }, escondido)).toBeNull();
    const correndo = { ...at, persegue: 5000 };
    const fugiu = passoRondas(r, rondas, { [id]: correndo }, { x: 20.5, y: 10.8, andar, escondido: false }, 200, 50);
    expect(fugiu[id]!.persegue).toBeUndefined();
    expect(fugiu[id]!.perdeu).toBeDefined();
  });
  it('vencida, some e não pega mais (e o CONTINUAR lembra)', () => {
    const id = rondas[0]!.id;
    const e = vencerRonda(novasRondas(rondas), id);
    expect(e[id]!.vencida).toBe(true);
    const h = { x: e[id]!.x, y: e[id]!.y, andar, escondido: false };
    expect(rondaQuePegou(rondas, e, h)).toBeNull();
    expect(novasRondas(rondas, [id])[id]!.vencida).toBe(true);
  });
});

const ORDEM: string[][] = [["c1-treino-paginas","u1-olho","c1-plano","c1-abertura","c1-estantes","c1-depois-treino","c1-luta1","u1-corte-1","o1-abertura","o1-cais","o1-decisao","o1-planos","o1-treino-tropeco","o1-depois-treino","u1-corte-2","h1-abertura","h1-observatorio","h1-telescopio","h1-ataque","h1-luta1","u1-corte-3","c1-esconder","c1-alcapao","c1-luta2","c1-salao","c1-luta3","u1-corte-4","o1-noite","o1-farol","o1-luta1","o1-gaivota","o1-luta2","u1-corte-5","h1-mapas","h1-luta2","h1-pretorianos","h1-luta3","h1-cupula","h1-lente","u1-corte-6","c1-escada","c1-luta4","c1-volta-salao","c1-luta5","c1-fornalha-chega","c1-chefao","c1-fim","u1-corte-7","o1-guincho","o1-luta3","o1-gira","o1-alarme","o1-barcos","o1-luta4","o1-abordagem","o1-chefao","o1-fim","u1-corte-8","h1-treino-luz","h1-depois-treino","h1-luta4","h1-profecia","h1-luta5","h1-eclipse-chega","h1-chefao","h1-fim","u1-gancho"],["u2-corte-0","h2-abertura","h2-saltos","h2-luta1","h2-janelas","h2-luta2","u2-corte-1","c2-abertura","c2-fio","c2-jaula","c2-fuga","c2-luta1","c2-beco","c2-fuga-mercado","c2-luta2","u2-corte-2","o2-porao","o2-remar","o2-pistao","o2-planejar","o2-motim","o2-luta1","o2-cozinha","o2-luta2","u2-corte-3","h2-lanterna","h2-sombras","h2-luta3","h2-duvida","h2-luta4","h2-saltos2","h2-luta5","h2-telhados","h2-cacador","h2-chefao","h2-fim","u2-corte-4","c2-carroca","c2-menino-salvo","c2-luta3","c2-capturado","c2-arena","c2-luta4","c2-fim","u2-corte-5","o2-escada","o2-convés","o2-conves-fase","o2-luta3","o2-tempestade","o2-luta4","o2-feitor","o2-chefao","o2-naufragio","u2-gancho"],["u3-corte-0","c3-chegada","u3-cela","u3-desconfianca","c3-forja","u3-estatua","u3-trio","u3-ludus","u3-polux","u3-gancho"],["u4-corte-0","c4-ludus","c4-descida","c4-alagados","c4-luta-ratos","c4-tuneis","c4-marcas","c4-luta-patrulha","c4-furtivo","c4-ossario","c4-luta-rato-rei","c4-luz-violeta","c4-luta-sargento","c4-gavetas","c4-arquivista-entra","u4-cata-chefe","c4-chefao","c4-virada","u4-cata-fim","u4-corte-1","o4-tunel","o4-selos","u4-sub-chega","o4-feira","o4-rota","o4-fase-telhados","o4-a1","o4-a-gato","o4-a2","o4-a-vista","o4-a3","o4-fase-esgoto","o4-b1","o4-b-agua","o4-b2","o4-b-ninho","o4-b3","o4-fase-feira","o4-c1","o4-c-multidao","o4-c2","o4-c-povo","o4-c3","o4-cofre","o4-guarda","o4-cobrador","u4-sub-chefe","o4-chefao","o4-fuga","o4-fim","u4-sub-fim","u4-corte-2","h4-abertura","u4-aq-chega","h4-canal","h4-luta1","h4-sibila-lenda","h4-luta2","h4-espelhos","h4-luta3","h4-arco-quebrado","h4-saltos","h4-luta4","h4-zelador","h4-luta5","h4-canal-fase","h4-guardiao","u4-aq-chefe","h4-chefao","h4-fim","u4-aq-fim","u4-corte-3","h5-sibila","u4-templo-chega","h5-enigmas","h5-luta1","h5-oraculo","h5-luta2","h5-profecia","h5-luta3","h5-duvida","h5-luta4","h5-visoes","h5-sumo","h5-luta5","h5-corrompida","u4-templo-chefe","h5-chefao","h5-fim","u4-postos","u4-corte-4","o5-frota","o5-caio","o5-tripulacao","o5-estrelas","o5-sentinela","o5-abordagem","o5-abordagem-fase","o5-imediato","o5-canhoes","o5-marujo","o5-almirante","o5-chefao","u4-corte-5","c5-plano","c5-ludus","c5-ludus-treino","c5-povo","c5-caminho","c5-forum","c5-onda1","c5-murmurio","c5-onda2","c5-marinha","c5-proteger","c5-onda3","c5-cancao","c5-onda4","c5-decuriao","c5-onda5","c5-pretor","c5-chefao","c5-fim","u4-gancho"],["u5-corte-0","c6-ludus","c6-nomes","c6-tunel","c6-retiario","c6-censor-irrita","c6-armadilhas","c6-mirmilao","c6-intervalo","c6-dimaquero","c6-leao","c6-chefao","c6-fim","u5-corte-1","o6-ludus","o6-arena","o6-jangada","o6-naumaquia","o6-tritao","o6-barcos","o6-mergulhador","o6-gaivota","o6-campeao","o6-caio","o6-elite","o6-leviata","o6-chefao","o6-fim","u5-corte-2","h6-ludus","h6-arena","h6-arena-olhar","h6-luta1","h6-escuridao","h6-luta2","h6-espelhos","h6-luta3","h6-tunel","h6-luta4","h6-lumen","h6-luta5","h6-eclipse-fase","h6-gigante","h6-chefao","h6-fim","u5-gancho"],["f-tunel","f-tita","f-chefao","f-desfecho","s-abertura","s-tres-juntos","s-ludus","s-trio","s-descida","s-hipogeu","s-sombra-cassius","s-copias","s-comporta","s-sombra-octavius","s-galeria","s-sombra-helios","s-porta-nucleo","s-plano","s-guardiao","s-nucleo-acorda","s-censor-azul","s-nucleo","s-desfecho","s-coliseu-livre","s-creditos","u6-meses","f-biblioteca","u6-creditos","u6-cano"]];
